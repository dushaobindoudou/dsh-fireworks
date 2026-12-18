/**
 * dsh-fireworks — host Remote namespace `fireworks` + background runner.
 *
 * The panel calls `connection.rpc.call('/api', 'fireworks/<method>', …)`; the
 * agent tools call the same pure helpers directly. Business failures are
 * plain `{ error: { code, message } }` return values — never thrown across
 * the wire — so the panel can render the failure instead of losing the page.
 *
 * Method surface:
 *  - status      — key presence, SDK, dataset/run counters, latest run
 *  - datasets    — JSONL sample sets in the workbench home (valid or broken)
 *  - dataset     — one sample set, full case preview
 *  - saveDataset — create a sample set from pasted JSONL (never overwritten)
 *  - models      — curated Fireworks model catalog (IDs stay editable)
 *  - preview     — request count / output budget before spending anything
 *  - run         — start a background evaluation; returns a run id at once
 *  - runStatus   — progress / final report for the running evaluation
 *  - cancelRun   — abort the running evaluation
 *  - runs        — finished reports
 *  - report      — one report with per-case scores
 *  - exportReport— markdown / csv / json into exports/
 *  - recentExports — newest export artifacts
 *  - verify      — one live request against one model (接入验证)
 *
 * @module lib/remote.js
 */

import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { createFireworks } from '@ai-sdk/fireworks'
import { generateText } from 'ai'
import { performance } from 'node:perf_hooks'
import { describeEvaluation, evaluate, prepareEvaluation } from '../src/evaluate.js'
import {
  createDataset,
  defaultHome,
  ensureHome,
  exportRun,
  homePaths,
  listDatasets,
  listRuns,
  newRunId,
  readDataset,
  readRun,
  recentExports,
  sanitizeDatasetName,
  writeRun,
} from './home.js'

let protocol = null
try {
  protocol = await import('@deepseek-ai/dsh-typert-protocol')
} catch {
  protocol = null
}

const ServiceBase = protocol?.TypertRemoteService ?? class { constructor(ctx, name) { this.ctx = ctx; this.name = name } }
const RemoteMark = protocol?.Remote ?? (() => () => {})

/** One `request` field per method; no-argument methods ignore it. */
export const FIREWORKS_REMOTE_METHODS = [
  'status', 'capabilities', 'datasets', 'dataset', 'saveDataset', 'models',
  'preview', 'run', 'runStatus', 'cancelRun', 'runs', 'report',
  'exportReport', 'recentExports', 'verify',
]

/**
 * Curated serverless IDs. Fireworks accounts differ in what they can call,
 * so the UI keeps the ID editable and the response tells the truth: a failed
 * request is a failed request, never a hidden fallback.
 */
export const MODEL_CATALOG = [
  { id: 'accounts/fireworks/models/deepseek-v3p1', label: 'DeepSeek V3.1', family: 'DeepSeek', note: '通用对话 / 结构化输出' },
  { id: 'accounts/fireworks/models/deepseek-r1-0528', label: 'DeepSeek R1 0528', family: 'DeepSeek', note: '推理型任务，延迟更高' },
  { id: 'accounts/fireworks/models/kimi-k2-instruct', label: 'Kimi K2 Instruct', family: 'Moonshot', note: '长上下文指令跟随' },
  { id: 'accounts/fireworks/models/glm-4p5', label: 'GLM 4.5', family: 'Zhipu', note: '中文场景 / 工具调用' },
  { id: 'accounts/fireworks/models/qwen3-235b-a22b', label: 'Qwen3 235B A22B', family: 'Qwen', note: '中文与多语言' },
  { id: 'accounts/fireworks/models/llama-v3p3-70b-instruct', label: 'Llama 3.3 70B', family: 'Llama', note: '英文基线' },
  { id: 'accounts/fireworks/models/gpt-oss-120b', label: 'GPT-OSS 120B', family: 'OpenAI OSS', note: '通用开源基线' },
  { id: 'accounts/fireworks/models/minimax-m2', label: 'MiniMax M2', family: 'MiniMax', note: 'Agent / 多轮任务' },
]

export const CAPABILITIES = [
  { id: 'dataset', group: 'evaluate', name: '样本集', tool: 'fireworks_dataset_list', desc: '带标签 JSONL：id / input / expected，工作台内可预览与新建。', needs: 'none' },
  { id: 'preview', group: 'evaluate', name: '请求预览', tool: 'fireworks_evaluate', desc: '先算请求数、输出预算与样本哈希，不产生 API 调用。', needs: 'none' },
  { id: 'run', group: 'evaluate', name: '多模型对比', tool: 'fireworks_evaluate', desc: '每个样本 × 每个模型各请求一次，记录逐条结果、延迟与 token。', needs: 'key' },
  { id: 'report', group: 'evaluate', name: '评测报告', tool: 'fireworks_report_get', desc: '通过率、请求错误、逐条矩阵，可导出 Markdown / CSV / JSON。', needs: 'run' },
  { id: 'verify', group: 'access', name: '接入验证', tool: 'fireworks_verify_model', desc: '单条真实请求：返回文本、延迟与 token，确认模型与凭据可用。', needs: 'key' },
  { id: 'settings', group: 'access', name: 'DSH 模型配置', tool: null, desc: '在 设置 → 模型 → 添加供应商 里选择 Fireworks，填入自己的 API Key。', needs: 'none' },
  { id: 'skill', group: 'access', name: '工作流 Skill', tool: 'fireworks-workbench', desc: '对话里按同样的评测口径执行，报告与面板共用。', needs: 'none' },
]

export class FireworksRemote extends ServiceBase {
  constructor(ctx, controller) {
    super(ctx, 'fireworks')
    this.controller = controller
    this.running = null
  }

  /** Broadcast a workbench change so an open panel refreshes instead of polling. */
  notify(reason, detail = {}) {
    try {
      if (typeof this.ctx?.emit === 'function') this.ctx.emit('fireworks/changed', { reason, at: Date.now(), ...detail })
    } catch { /* host without an event bus */ }
  }

  home() {
    return this.controller.homeDir || defaultHome()
  }

  apiKey() {
    const configKey = typeof this.controller.apiKey === 'string' ? this.controller.apiKey.trim() : ''
    if (configKey) return { value: configKey, source: 'config' }
    const envName = this.controller.apiKeyEnv || 'FIREWORKS_API_KEY'
    const envKey = String(process.env[envName] ?? '').trim()
    if (envKey) return { value: envKey, source: 'env' }
    return { value: null, source: null }
  }

  async status() {
    const home = this.home()
    const paths = await ensureHome(home)
    const key = this.apiKey()
    const datasets = await listDatasets(home).catch(() => ({ datasets: [] }))
    const runs = await listRuns(home, { limit: 5 }).catch(() => ({ runs: [], total: 0 }))
    const exports = await recentExports(home).catch(() => ({ files: [] }))
    return {
      home,
      paths: { datasets: paths.datasets, runs: paths.runs, exports: paths.exports },
      key: { present: Boolean(key.value), source: key.source, env: this.controller.apiKeyEnv || 'FIREWORKS_API_KEY' },
      sdk: { available: true, version: 'ai 7.1.3' },
      datasets: {
        total: datasets.datasets.length,
        valid: datasets.datasets.filter((row) => row.valid).length,
        cases: datasets.datasets.reduce((sum, row) => sum + (row.valid ? row.cases : 0), 0),
      },
      runs: { total: runs.total ?? runs.runs.length, latest: runs.runs[0] ?? null },
      exports: { total: exports.files.length, latest: exports.files[0] ?? null },
      running: this.running ? { id: this.running.id, status: this.running.status, progress: this.running.progress } : null,
      models: this.models(),
    }
  }

  capabilities() {
    const key = this.apiKey()
    const flags = {
      keyReady: Boolean(key.value),
      homeReady: true,
    }
    return { flags, items: CAPABILITIES }
  }

  models() {
    return { items: MODEL_CATALOG, custom: true, note: '模型 ID 可直接编辑；以下为常用参考，是否可调用以你的 Fireworks 账号为准。' }
  }

  async datasets() {
    return listDatasets(this.home())
  }

  async dataset(request = {}) {
    return readDataset(this.home(), request)
  }

  async saveDataset(request = {}) {
    const result = await createDataset(this.home(), request)
    if (!result.error) this.notify('dataset', { name: result.name })
    return result
  }

  /** Shared validation for preview and run. */
  async _prepare(request = {}) {
    const name = sanitizeDatasetName(request.dataset)
    if (!name) return { error: { code: 'DATASET_REQUIRED', message: '先选择一个样本集。' } }
    const listed = await listDatasets(this.home())
    const row = listed.datasets.find((item) => item.name === name)
    if (!row) return { error: { code: 'DATASET_NOT_FOUND', message: `找不到样本集 ${name}。` } }
    if (!row.valid) return { error: row.error ?? { code: 'DATASET_INVALID', message: '样本集无法解析。' } }
    let buffer
    try {
      buffer = await fs.readFile(join(homePaths(this.home()).datasets, name))
    } catch (error) {
      return { error: { code: 'DATASET_UNREADABLE', message: String(error?.message ?? error) } }
    }
    const rawModels = Array.isArray(request.models) ? request.models : []
    const models = [...new Set(rawModels.map((model) => String(model ?? '').trim()).filter(Boolean))]
    if (!models.length) return { error: { code: 'MODELS_REQUIRED', message: '至少选择一个模型（可填自定义模型 ID）。' } }
    if (models.length > 8) return { error: { code: 'TOO_MANY_MODELS', message: '一次最多比较 8 个模型。' } }
    if (models.some((model) => model.length > 200)) return { error: { code: 'MODEL_INVALID', message: '模型 ID 过长。' } }
    const maxOutputTokens = Math.min(4096, Math.max(1, Number(request.maxOutputTokens) || 256))
    let experiment
    try {
      experiment = prepareEvaluation(buffer, models, maxOutputTokens)
    } catch (error) {
      return { error: { code: 'DATASET_INVALID', message: String(error?.message ?? error) } }
    }
    return { experiment, dataset: { name, path: row.path, caseCount: row.cases, sha256: row.sha256 } }
  }

  async preview(request = {}) {
    const prepared = await this._prepare(request)
    if (prepared.error) return prepared
    const preview = describeEvaluation(prepared.experiment)
    return {
      ...preview,
      dataset: prepared.dataset.name,
      requests: preview.requests,
      enabled: Boolean(this.apiKey().value),
      keySource: this.apiKey().source,
    }
  }

  async run(request = {}) {
    if (this.running && this.running.status === 'running') {
      return { error: { code: 'RUN_IN_PROGRESS', message: `已有评测在跑（${this.running.id}），先等待或取消。` } }
    }
    const key = this.apiKey()
    if (!key.value) {
      return { error: { code: 'KEY_MISSING', message: `未检测到 FIREWORKS_API_KEY。请在启动 DSH 的 Shell 里设置 ${this.controller.apiKeyEnv || 'FIREWORKS_API_KEY'} 后重启。` } }
    }
    const prepared = await this._prepare(request)
    if (prepared.error) return prepared
    const experiment = prepared.experiment
    const controller = new AbortController()
    const run = {
      id: newRunId(),
      createdAt: Date.now(),
      status: 'running',
      dataset: prepared.dataset,
      models: experiment.models,
      maxOutputTokens: experiment.maxOutputTokens,
      requests: experiment.models.length * experiment.cases.length,
      progress: { done: 0, total: experiment.models.length * experiment.cases.length, model: experiment.models[0], caseId: null },
      controller,
    }
    this.running = run
    this._execute(run, experiment, key.value)
    return { ok: true, id: run.id, status: 'running', total: run.progress.total, dataset: run.dataset, models: run.models }
  }

  async _execute(run, experiment, apiKey) {
    try {
      const report = await evaluate(experiment, {
        apiKey,
        signal: run.controller.signal,
        onProgress: (progress) => {
          if (this.running?.id === run.id) {
            run.progress = { ...progress, percent: progress.total ? Math.round((progress.done / progress.total) * 100) : 0 }
            run.updatedAt = Date.now()
          }
        },
      })
      if (this.running?.id !== run.id || run.controller.signal.aborted) return
      const finished = {
        id: run.id,
        createdAt: run.createdAt,
        finishedAt: Date.now(),
        status: 'done',
        dataset: { name: run.dataset.name, caseCount: run.dataset.caseCount, sha256: experiment.datasetSha256 },
        models: experiment.models,
        maxOutputTokens: experiment.maxOutputTokens,
        requests: report.requests,
        retries: 0,
        scorer: report.scorer,
        results: report.results,
      }
      run.report = finished
      run.status = 'done'
      run.progress = { ...run.progress, done: run.progress.total, percent: 100 }
      await writeRun(this.home(), finished)
      this.notify('run', { id: run.id })
    } catch (error) {
      if (run.controller.signal.aborted) {
        run.status = 'cancelled'
        run.error = { code: 'RUN_CANCELLED', message: '评测已取消。' }
      } else {
        run.status = 'failed'
        run.error = { code: 'RUN_FAILED', message: String(error?.message ?? error) }
      }
      this.notify('run', { id: run.id, status: run.status })
    }
  }

  async runStatus(request = {}) {
    const id = request.id
    if (!this.running || (id && this.running.id !== id)) {
      if (id) return { error: { code: 'RUN_NOT_FOUND', message: '这次运行不在内存中；已完成的报告在「报告」页。' } }
      return { running: null }
    }
    const run = this.running
    return {
      id: run.id,
      status: run.status,
      dataset: run.dataset,
      models: run.models,
      progress: run.progress,
      error: run.error ?? null,
      summary: run.report
        ? {
            meanPassRate: run.report.results.reduce((sum, item) => sum + item.passRate, 0) / run.report.results.length,
            best: [...run.report.results].sort((a, b) => b.passRate - a.passRate)[0] ?? null,
            resultCount: run.report.results.length,
          }
        : null,
    }
  }

  async cancelRun(request = {}) {
    if (!this.running || this.running.status !== 'running') {
      return { error: { code: 'NO_RUNNING_EVALUATION', message: '当前没有正在跑的评测。' } }
    }
    if (request.id && request.id !== this.running.id) {
      return { error: { code: 'RUN_ID_MISMATCH', message: '运行 ID 与当前评测不一致。' } }
    }
    this.running.controller.abort(new Error('cancel requested'))
    return { ok: true, id: this.running.id }
  }

  async runs(request = {}) {
    return listRuns(this.home(), request)
  }

  async report(request = {}) {
    return readRun(this.home(), request.id)
  }

  async exportReport(request = {}) {
    const result = await exportRun(this.home(), request)
    if (!result.error) this.notify('export', { path: result.path })
    return result
  }

  async recentExports() {
    return recentExports(this.home())
  }

  /** Single live request: the honest way to prove a model + key work. */
  async verify(request = {}) {
    const key = this.apiKey()
    if (!key.value) {
      return { error: { code: 'KEY_MISSING', message: `未检测到 ${this.controller.apiKeyEnv || 'FIREWORKS_API_KEY'}，无法发起真实验证。` } }
    }
    const modelId = String(request.model ?? '').trim()
    if (!modelId) return { error: { code: 'MODEL_REQUIRED', message: '先填入要验证的模型 ID。' } }
    const prompt = String(request.prompt ?? '').trim()
    if (!prompt) return { error: { code: 'PROMPT_REQUIRED', message: '验证内容不能为空。' } }
    if (prompt.length > 4000) return { error: { code: 'PROMPT_TOO_LONG', message: '验证内容请控制在 4000 字符以内。' } }
    const maxOutputTokens = Math.min(1024, Math.max(1, Number(request.maxOutputTokens) || 256))
    const started = performance.now()
    try {
      const fireworks = createFireworks({ apiKey: key.value })
      const result = await generateText({
        model: fireworks(modelId),
        ...(request.json ? { system: 'Return only a valid JSON value. Do not use Markdown fences or add commentary.' } : {}),
        prompt,
        maxOutputTokens,
        maxRetries: 0,
        timeout: 30_000,
      })
      return {
        ok: true,
        model: modelId,
        text: result.text,
        finishReason: result.finishReason,
        latencyMs: Math.round(performance.now() - started),
        inputTokens: result.usage.inputTokens ?? null,
        outputTokens: result.usage.outputTokens ?? null,
        at: Date.now(),
      }
    } catch (error) {
      return {
        error: {
          code: 'VERIFY_FAILED',
          message: String(error?.message ?? error).slice(0, 300),
          statusCode: Number.isInteger(error?.statusCode) ? error.statusCode : null,
        },
        model: modelId,
        latencyMs: Math.round(performance.now() - started),
      }
    }
  }
}

/** Apply one `@Remote(method)` marker without decorator syntax. */
function markRemoteMethod(prototype, method) {
  if (!protocol) return
  const decorator = RemoteMark(method)
  decorator(undefined, {
    name: method,
    private: false,
    static: false,
    addInitializer(fn) { fn.call(Object.create(prototype)) },
  })
}

for (const method of FIREWORKS_REMOTE_METHODS) markRemoteMethod(FireworksRemote.prototype, method)

/**
 * Strict-registry contribution claiming `fireworks/*` (same rationale as
 * dsh-douyin: identity-free and independent of module copies).
 */
export function fireworksTypertContribution() {
  return {
    package: 'dsh-fireworks',
    face: 'host',
    schemas: [],
    invocations: FIREWORKS_REMOTE_METHODS.map((method) => ({
      id: `dsh-fireworks#fireworks/${method}`,
      service: 'fireworks',
      namespace: 'fireworks',
      method,
      invocation: { kind: 'direct' },
      parameters: [
        { name: 'request', wire: 'request', source: 'json', codec: { mode: 'src-json' } },
      ],
      result: { mode: 'src-json' },
    })),
  }
}

/**
 * @param {object} ctx Cordis context (or a test double with get/reflect).
 * @param {object} controller live plugin state (homeDir/apiKey/apiKeyEnv/…).
 * @returns {FireworksRemote|null}
 */
export function installFireworksRemote(ctx, controller) {
  if (ctx === undefined || ctx === null || ctx.reflect === undefined) return null
  const service = new FireworksRemote(ctx, controller)
  const typert = typeof ctx.get === 'function' ? ctx.get('typert') : undefined
  if (typert !== undefined && typeof typert.register === 'function') {
    const disposeClaim = typert.register(fireworksTypertContribution())
    if (typeof disposeClaim === 'function') {
      ctx.effect(() => disposeClaim, 'dsh-fireworks: typert strict claim')
    }
  }
  return service
}
