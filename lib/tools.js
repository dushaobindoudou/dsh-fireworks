/**
 * dsh-fireworks — agent tools.
 *
 * The tools are the conversation half of the same workbench the panel renders:
 * they call the live Remote service (same home, same runner, same reports), so
 * a chat-driven evaluation shows up in the panel and vice versa.
 *
 * Spending rule: `fireworks_evaluate` previews unless the caller explicitly
 * passes `preview: false`. A live run sends one request per sample per model.
 *
 * @module lib/tools.js
 */

/** DSH tool output must be lossless JSON (no undefined / NaN / Infinity). */
export function losslessJson(value) {
  return JSON.parse(JSON.stringify(value, (_key, item) => {
    if (typeof item === 'number' && !Number.isFinite(item)) return null
    return item
  }))
}

function errorText(result, fallback) {
  return result?.error?.message ? `${fallback}：${result.error.message}` : fallback
}

function text(value) {
  return [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }]
}

const outputSchema = { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => text(value?.text ?? JSON.stringify(value)) }

export function buildToolDefinitions(remote) {
  const models = remote.models().items.map((item) => item.id)
  return [
    {
      name: 'fireworks_workbench_status',
      description: '读取 Fireworks 工作台状态：API Key 是否就绪、样本集数量、历史评测、最近一次报告、工作目录。不发起任何 API 调用。',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
      output: outputSchema,
      timeoutMs: 20_000,
      async execute() {
        const value = losslessJson(await remote.status())
        return {
          ...value,
          text: [
            `工作目录：${value.home}`,
            `API Key：${value.key.present ? `已配置（${value.key.source}）` : `未配置，需 ${value.key.env}`}`,
            `样本集：${value.datasets.valid}/${value.datasets.total} 可用，共 ${value.datasets.cases} 条样本`,
            `历史评测：${value.runs.total} 份${value.runs.latest ? `，最近 ${value.runs.latest.id}（最佳 ${value.runs.latest.bestModel?.model ?? '—'} ${Math.round((value.runs.latest.bestModel?.passRate ?? 0) * 100)}%）` : ''}`,
          ].join('\n'),
        }
      },
    },
    {
      name: 'fireworks_dataset_list',
      description: '列出工作台里的带标签样本集（JSONL：每行 id / input / expected）。返回样本条数、哈希、是否可解析；坏文件也列出并说明原因。',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
      output: outputSchema,
      timeoutMs: 20_000,
      async execute() {
        const value = losslessJson(await remote.datasets())
        return {
          ...value,
          text: value.datasets.length
            ? value.datasets.map((row) => `${row.name} · ${row.valid ? `${row.cases} 条` : '不可用'} · ${Math.round(row.bytes / 1024)} KB`).join('\n')
            : '还没有样本集。可以在面板「样本」页新建，或保存 JSONL 到工作台的 datasets/ 目录。',
        }
      },
    },
    {
      name: 'fireworks_dataset_save',
      description: '把带标签 JSONL 保存成工作台里的新样本集。每行必须包含唯一 id、input、expected。不会覆盖同名文件。',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: '样本集名称，例如 tickets-v2；同名已存在时返回错误' },
          content: { type: 'string', description: '完整 JSONL 文本' },
        },
        required: ['name', 'content'],
        additionalProperties: false,
      },
      output: outputSchema,
      timeoutMs: 30_000,
      async execute(args) {
        const value = losslessJson(await remote.saveDataset(args ?? {}))
        if (value.error) return { ...value, text: errorText(value, '保存失败') }
        return { ...value, text: `已保存 ${value.name}：${value.cases} 条样本。` }
      },
    },
    {
      name: 'fireworks_evaluate',
      description: '用带标签样本比较 Fireworks 模型。默认只做预览（请求数、输出预算、样本哈希），不产生 API 调用；用户确认后才传 preview=false 真正执行。真实评测对每个样本、每个模型各发一次请求，会产生费用。',
      parameters: {
        type: 'object',
        properties: {
          dataset: { type: 'string', description: '样本集名称（来自 fireworks_dataset_list）' },
          models: { type: 'array', items: { type: 'string' }, description: 'Fireworks 模型 ID，1–8 个；必须是该账号实际可调用的模型' },
          maxOutputTokens: { type: 'integer', minimum: 1, maximum: 4096, description: '每次请求的输出上限，默认 256' },
          preview: { type: 'boolean', description: '默认 true 只预览；传 false 才发起真实评测' },
          wait: { type: 'boolean', description: '预览为 false 时是否等到评测结束再返回，默认 true' },
        },
        required: ['dataset', 'models'],
        additionalProperties: false,
      },
      output: outputSchema,
      timeoutMs: 900_000,
      async execute(args) {
        const request = args ?? {}
        if (request.preview !== false) {
          const value = losslessJson(await remote.preview(request))
          if (value.error) return { ...value, text: errorText(value, '无法预览') }
          return {
            ...value,
            preview: true,
            text: `预览：${value.models.length} 个模型 × ${value.caseCount} 条样本 = ${value.requests} 次请求，每次输出上限 ${value.maxOutputTokens} tokens。样本 sha256 ${String(value.datasetSha256).slice(0, 12)}…。确认后传 preview=false 才会真正调用 Fireworks。`,
          }
        }
        const started = losslessJson(await remote.run(request))
        if (started.error) return { ...started, text: errorText(started, '评测未启动') }
        if (request.wait === false) {
          return { ...started, text: `评测已启动（${started.id}），共 ${started.total} 次请求。用 fireworks_report_list 查看结果。` }
        }
        const deadline = Date.now() + 840_000
        let status = null
        while (Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 1_500))
          status = await remote.runStatus({ id: started.id })
          if (status?.error) return { ...status, text: errorText(status, '读取运行状态失败') }
          if (status.status !== 'running') break
        }
        if (!status || status.status === 'running') return { ...status, text: `评测 ${started.id} 仍在运行，稍后用 fireworks_report_list 查看。` }
        if (status.status !== 'done') return { ...status, text: `评测${status.status === 'cancelled' ? '已取消' : '失败'}：${status.error?.message ?? ''}` }
        const best = status.summary?.best
        return {
          ...losslessJson(status),
          text: `评测完成：最佳 ${best?.model ?? '—'} 通过率 ${Math.round((best?.passRate ?? 0) * 100)}%，平均通过率 ${Math.round((status.summary?.meanPassRate ?? 0) * 100)}%。报告 ID ${status.id}。`,
        }
      },
    },
    {
      name: 'fireworks_report_list',
      description: '列出已完成的评测报告（摘要：样本集、模型、通过率、请求错误、时间）。',
      parameters: {
        type: 'object',
        properties: { limit: { type: 'integer', minimum: 1, maximum: 50, description: '返回条数，默认 20' } },
        additionalProperties: false,
      },
      output: outputSchema,
      timeoutMs: 20_000,
      async execute(args) {
        const value = losslessJson(await remote.runs(args ?? {}))
        return {
          ...value,
          text: value.runs.length
            ? value.runs.map((run) => `${run.id} · ${run.dataset?.name ?? '—'} · ${run.models.length} 模型 · 最佳 ${Math.round((run.bestModel?.passRate ?? 0) * 100)}% · ${new Date(run.createdAt).toLocaleString('zh-CN')}`).join('\n')
            : '还没有完成的评测报告。',
        }
      },
    },
    {
      name: 'fireworks_report_get',
      description: '读取一份评测报告的逐条结果（通过 / 不匹配 / 请求错误、延迟、token）。报告不包含样本原文。',
      parameters: {
        type: 'object',
        properties: { id: { type: 'string', description: '报告 ID（来自 fireworks_report_list）' } },
        required: ['id'],
        additionalProperties: false,
      },
      output: outputSchema,
      timeoutMs: 20_000,
      async execute(args) {
        const value = losslessJson(await remote.report(args ?? {}))
        if (value.error) return { ...value, text: errorText(value, '读取报告失败') }
        const rows = (value.results ?? []).map((item) => `${item.model}：${item.passed}/${value.dataset.caseCount} 通过（${Math.round(item.passRate * 100)}%），平均 ${item.meanLatencyMs} ms，请求错误 ${item.requestErrors}`)
        return { ...value, text: rows.join('\n') }
      },
    },
    {
      name: 'fireworks_report_export',
      description: '把评测报告导出为 Markdown / CSV / JSON，写到工作台的 exports/ 目录，返回绝对路径。',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '报告 ID' },
          format: { type: 'string', enum: ['markdown', 'csv', 'json'], description: '导出格式，默认 markdown' },
        },
        required: ['id'],
        additionalProperties: false,
      },
      output: outputSchema,
      timeoutMs: 30_000,
      async execute(args) {
        const value = losslessJson(await remote.exportReport(args ?? {}))
        if (value.error) return { ...value, text: errorText(value, '导出失败') }
        return { ...value, text: `已导出 ${value.format} → ${value.path}` }
      },
    },
    {
      name: 'fireworks_verify_model',
      description: '用一条真实请求验证某个 Fireworks 模型与凭据是否可用，返回模型原文、延迟和 token。只发一次请求，可作为接入 DSH 前的自检。',
      parameters: {
        type: 'object',
        properties: {
          model: { type: 'string', description: `模型 ID，例如 ${models[0]}` },
          prompt: { type: 'string', description: '验证内容，例如「返回 {"ok":true}」' },
          maxOutputTokens: { type: 'integer', minimum: 1, maximum: 1024, description: '输出上限，默认 256' },
          json: { type: 'boolean', description: '是否要求只返回 JSON，默认 false' },
        },
        required: ['model', 'prompt'],
        additionalProperties: false,
      },
      output: outputSchema,
      timeoutMs: 60_000,
      async execute(args) {
        const value = losslessJson(await remote.verify(args ?? {}))
        if (value.error) return { ...value, text: errorText(value, '验证失败') }
        return { ...value, text: `${value.model} 返回（${value.latencyMs} ms，输入 ${value.inputTokens ?? '—'} / 输出 ${value.outputTokens ?? '—'} tokens）：\n${value.text}` }
      },
    },
  ]
}
