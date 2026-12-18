/**
 * dsh-fireworks — local workbench home.
 *
 * Everything the panel and the agent tools share lives here, on plain files:
 *
 *   ~/.dsh-fireworks/
 *   ├── datasets/*.jsonl    labelled samples (id / input / expected)
 *   ├── runs/*.json         finished evaluation reports
 *   └── exports/            markdown / csv / json exports of a run
 *
 * No database and no hidden cache: `cat` / `jq` can inspect every file. The
 * dataset parser is the same `parseDataset` the CLI uses, so the workbench
 * cannot accept a sample the CLI would reject (and the other way round).
 *
 * @module lib/home.js
 */

import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDataset } from '../src/evaluate.js'

const EXAMPLE_DATASET = fileURLToPath(new URL('../examples/tickets.jsonl', import.meta.url))
const DATASET_FILE = /\.jsonl$/i
const SAFE_ID = /^[a-zA-Z0-9_-]+$/
const MAX_DATASET_BYTES = 8 * 1024 * 1024

/** `~/.dsh-fireworks` unless the environment points somewhere else. */
export function defaultHome() {
  return process.env.DSH_FIREWORKS_HOME || join(homedir(), '.dsh-fireworks')
}

export function homePaths(home = defaultHome()) {
  return {
    home,
    datasets: join(home, 'datasets'),
    runs: join(home, 'runs'),
    exports: join(home, 'exports'),
  }
}

/** Create the directory skeleton and seed one runnable sample set. */
export async function ensureHome(home = defaultHome()) {
  const paths = homePaths(home)
  await fs.mkdir(paths.datasets, { recursive: true })
  await fs.mkdir(paths.runs, { recursive: true })
  await fs.mkdir(paths.exports, { recursive: true })
  const existing = await fs.readdir(paths.datasets).catch(() => [])
  if (!existing.some((name) => DATASET_FILE.test(name))) {
    const seed = await fs.readFile(EXAMPLE_DATASET, 'utf8').catch(() => null)
    if (seed) {
      await fs.writeFile(join(paths.datasets, 'tickets.jsonl'), seed, { encoding: 'utf8', flag: 'wx' }).catch(() => {})
    }
  }
  return paths
}

/* ══════════════════════════════════════════════════════════════════════
 * Datasets
 * ══════════════════════════════════════════════════════════════════════ */

/** name → { mtimeMs, size, result } — re-parsed only when the file changes. */
const datasetCache = new Map()

export function sanitizeDatasetName(name) {
  const cleaned = String(name ?? '')
    .normalize('NFKC')
    .replace(/[/\\:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '')
    .slice(0, 60)
  if (!cleaned) return null
  return DATASET_FILE.test(cleaned) ? cleaned : `${cleaned}.jsonl`
}

/** Parse one dataset file with a stat-keyed cache. */
export async function inspectDatasetFile(path) {
  const stat = await fs.stat(path)
  const cached = datasetCache.get(path)
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
    return { ...cached.value, mtime: stat.mtimeMs, bytes: stat.size }
  }
  let value
  if (stat.size > MAX_DATASET_BYTES) {
    value = { valid: false, error: { code: 'DATASET_TOO_LARGE', message: '样本文件超过 8 MB，请拆分后再导入。' } }
  } else {
    try {
      const buffer = await fs.readFile(path)
      const parsed = parseDataset(buffer)
      value = {
        valid: true,
        cases: parsed.cases.length,
        sha256: parsed.datasetSha256,
        sample: parsed.cases.slice(0, 3).map((item) => ({
          id: item.id,
          input: String(item.input).slice(0, 160),
        })),
      }
    } catch (error) {
      value = { valid: false, error: { code: 'DATASET_INVALID', message: String(error?.message ?? error) } }
    }
  }
  datasetCache.set(path, { mtimeMs: stat.mtimeMs, size: stat.size, value })
  return { ...value, mtime: stat.mtimeMs, bytes: stat.size }
}

/** Rows for the datasets tab; newest first, invalid files stay visible. */
export async function listDatasets(home = defaultHome()) {
  const paths = await ensureHome(home)
  const names = (await fs.readdir(paths.datasets)).filter((name) => DATASET_FILE.test(name))
  const rows = []
  for (const name of names) {
    const path = join(paths.datasets, name)
    try {
      const info = await inspectDatasetFile(path)
      rows.push({
        name,
        path,
        bytes: info.bytes,
        mtime: info.mtime,
        valid: info.valid,
        cases: info.cases ?? null,
        sha256: info.sha256 ?? null,
        sample: info.sample ?? [],
        error: info.error ?? null,
      })
    } catch (error) {
      rows.push({ name, path, bytes: 0, mtime: 0, valid: false, cases: null, sha256: null, sample: [], error: { code: 'DATASET_UNREADABLE', message: String(error?.message ?? error) } })
    }
  }
  rows.sort((a, b) => b.mtime - a.mtime)
  return { dir: paths.datasets, datasets: rows }
}

/** Full preview: every case, capped so one huge file cannot flood the panel. */
export async function readDataset(home = defaultHome(), request = {}) {
  const name = sanitizeDatasetName(request.name)
  if (!name) return { error: { code: 'DATASET_NAME_REQUIRED', message: '缺少样本集名称。' } }
  const paths = homePaths(home)
  const path = join(paths.datasets, name)
  if (basename(path) !== name) return { error: { code: 'DATASET_NAME_INVALID', message: '样本集名称不合法。' } }
  let buffer
  try {
    buffer = await fs.readFile(path)
  } catch {
    return { error: { code: 'DATASET_NOT_FOUND', message: `找不到样本集 ${name}。` } }
  }
  try {
    const parsed = parseDataset(buffer)
    const limit = Math.min(50, Math.max(1, Number(request.limit) || 20))
    return {
      name,
      path,
      cases: parsed.cases.length,
      sha256: parsed.datasetSha256,
      limit,
      rows: parsed.cases.slice(0, limit),
    }
  } catch (error) {
    return { error: { code: 'DATASET_INVALID', message: String(error?.message ?? error) } }
  }
}

/** Create a dataset from pasted JSONL. Never overwrites an existing file. */
export async function createDataset(home = defaultHome(), request = {}) {
  const name = sanitizeDatasetName(request.name)
  if (!name) return { error: { code: 'DATASET_NAME_REQUIRED', message: '请填写样本集名称。' } }
  const content = String(request.content ?? '')
  if (!content.trim()) return { error: { code: 'DATASET_EMPTY', message: '样本内容为空。' } }
  if (Buffer.byteLength(content, 'utf8') > MAX_DATASET_BYTES) {
    return { error: { code: 'DATASET_TOO_LARGE', message: '样本内容超过 8 MB。' } }
  }
  let parsed
  try {
    parsed = parseDataset(Buffer.from(content, 'utf8'))
  } catch (error) {
    return { error: { code: 'DATASET_INVALID', message: String(error?.message ?? error) } }
  }
  const paths = await ensureHome(home)
  const path = join(paths.datasets, name)
  try {
    await fs.writeFile(path, content, { encoding: 'utf8', flag: 'wx', mode: 0o600 })
  } catch (error) {
    if (error?.code === 'EEXIST') return { error: { code: 'DATASET_EXISTS', message: `样本集 ${name} 已存在，换个名称再保存。` } }
    return { error: { code: 'DATASET_WRITE_FAILED', message: String(error?.message ?? error) } }
  }
  datasetCache.delete(path)
  return { ok: true, name, path, cases: parsed.cases.length, sha256: parsed.datasetSha256 }
}

/* ══════════════════════════════════════════════════════════════════════
 * Runs
 * ══════════════════════════════════════════════════════════════════════ */

export function newRunId(now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15)
  return `${stamp}-${randomBytes(3).toString('hex')}`
}

/** Persist a finished report atomically (temp file + rename). */
export async function writeRun(home, report) {
  const paths = await ensureHome(home)
  if (!SAFE_ID.test(report.id)) throw new Error('invalid run id')
  const finalPath = join(paths.runs, `${report.id}.json`)
  const tempPath = `${finalPath}.${process.pid}.tmp`
  await fs.writeFile(tempPath, JSON.stringify(report, null, 2), { encoding: 'utf8', mode: 0o600 })
  await fs.rename(tempPath, finalPath)
  return finalPath
}

function summarizeRun(report) {
  const best = [...(report.results ?? [])].sort((a, b) => b.passRate - a.passRate)[0] ?? null
  return {
    id: report.id,
    createdAt: report.createdAt,
    finishedAt: report.finishedAt ?? null,
    status: report.status ?? 'done',
    dataset: report.dataset,
    models: report.models ?? [],
    maxOutputTokens: report.maxOutputTokens,
    requests: report.requests ?? null,
    bestModel: best ? { model: best.model, passRate: best.passRate } : null,
    meanPassRate: (report.results ?? []).length
      ? (report.results.reduce((sum, item) => sum + item.passRate, 0) / report.results.length)
      : null,
    requestErrors: (report.results ?? []).reduce((sum, item) => sum + (item.requestErrors ?? 0), 0),
  }
}

/** Finished runs, newest first. */
export async function listRuns(home = defaultHome(), request = {}) {
  const paths = await ensureHome(home)
  const limit = Math.min(50, Math.max(1, Number(request.limit) || 20))
  const names = (await fs.readdir(paths.runs)).filter((name) => /\.json$/.test(name) && !/\.tmp$/.test(name))
  const rows = []
  for (const name of names) {
    const path = join(paths.runs, name)
    try {
      const report = JSON.parse(await fs.readFile(path, 'utf8'))
      if (!report?.id) continue
      rows.push({ ...summarizeRun(report), path })
    } catch { /* corrupt report: keep the directory usable */ }
  }
  rows.sort((a, b) => b.createdAt - a.createdAt)
  return { dir: paths.runs, total: rows.length, runs: rows.slice(0, limit) }
}

export function safeRunId(id) {
  return typeof id === 'string' && SAFE_ID.test(id) ? id : null
}

/** One report, including the per-case scores (never the sample inputs). */
export async function readRun(home = defaultHome(), id) {
  const runId = safeRunId(id)
  if (!runId) return { error: { code: 'RUN_ID_INVALID', message: '报告 ID 不合法。' } }
  try {
    const report = JSON.parse(await fs.readFile(join(homePaths(home).runs, `${runId}.json`), 'utf8'))
    return { ...report, summary: summarizeRun(report) }
  } catch {
    return { error: { code: 'RUN_NOT_FOUND', message: `找不到报告 ${runId}。` } }
  }
}

/* ══════════════════════════════════════════════════════════════════════
 * Export
 * ══════════════════════════════════════════════════════════════════════ */

const EXPORT_FORMATS = new Set(['markdown', 'csv', 'json'])

function renderMarkdown(report) {
  const lines = []
  const date = new Date(report.createdAt).toISOString()
  lines.push(`# Fireworks 模型评测 · ${report.dataset?.name ?? 'dataset'}`)
  lines.push('')
  lines.push(`- 时间：${date}`)
  lines.push(`- 样本：${report.dataset?.caseCount ?? '?'} 条（sha256 ${String(report.dataset?.sha256 ?? '').slice(0, 12)}…）`)
  lines.push(`- 输出上限：${report.maxOutputTokens} tokens / 请求`)
  lines.push(`- 评分：${report.scorer ?? 'json-exact-v1'}（对象键顺序无关，数组顺序与类型敏感）`)
  lines.push('')
  lines.push('| 模型 | 通过 | 通过率 | 平均延迟 | 输入 tokens | 输出 tokens | 请求错误 |')
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |')
  for (const item of report.results ?? []) {
    lines.push(`| ${item.model} | ${item.passed}/${report.dataset?.caseCount ?? item.cases.length} | ${(item.passRate * 100).toFixed(1)}% | ${item.meanLatencyMs} ms | ${item.inputTokens ?? '—'} | ${item.outputTokens ?? '—'} | ${item.requestErrors} |`)
  }
  const byModel = new Map((report.results ?? []).map((item) => [item.model, item]))
  const caseIds = [...new Set((report.results ?? []).flatMap((item) => item.cases.map((c) => c.id)))]
  if (caseIds.length) {
    lines.push('')
    lines.push('## 逐条结果')
    lines.push('')
    lines.push(`| 样本 | ${(report.results ?? []).map((item) => item.model.split('/').pop()).join(' | ')} |`)
    lines.push(`| --- | ${(report.results ?? []).map(() => '---').join(' | ')} |`)
    for (const caseId of caseIds) {
      const cells = (report.results ?? []).map((item) => {
        const row = item.cases.find((c) => c.id === caseId)
        if (!row) return '—'
        return row.status === 'passed' ? '✓' : row.status === 'request_error' ? `错误 ${row.statusCode ?? ''}`.trim() : '✗'
      })
      lines.push(`| ${caseId} | ${cells.join(' | ')} |`)
    }
  }
  const failures = [...byModel.values()].flatMap((item) => item.cases
    .filter((row) => row.status !== 'passed')
    .map((row) => `- ${item.model} · ${row.id} → ${row.status}${row.statusCode ? ` (${row.statusCode})` : ''}`))
  if (failures.length) {
    lines.push('')
    lines.push('## 失败样本')
    lines.push('')
    lines.push(...failures)
  }
  lines.push('')
  lines.push('> 样本量小时结果只作初筛；token 用量仅统计成功返回并提供 usage 的请求。')
  return lines.join('\n') + '\n'
}

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function renderCsv(report) {
  const rows = [['model', 'case_id', 'status', 'status_code', 'latency_ms', 'input_tokens', 'output_tokens']]
  for (const item of report.results ?? []) {
    for (const row of item.cases ?? []) {
      rows.push([item.model, row.id, row.status, row.statusCode ?? '', row.latencyMs, row.inputTokens ?? '', row.outputTokens ?? ''])
    }
  }
  return rows.map((row) => row.map(csvCell).join(',')).join('\n') + '\n'
}

/** Write md/csv/json into exports/ and return the absolute path. */
export async function exportRun(home = defaultHome(), request = {}) {
  const runId = safeRunId(request.id)
  if (!runId) return { error: { code: 'RUN_ID_INVALID', message: '报告 ID 不合法。' } }
  const format = EXPORT_FORMATS.has(request.format) ? request.format : 'markdown'
  const read = await readRun(home, runId)
  if (read.error) return read
  const paths = await ensureHome(home)
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const extension = format === 'markdown' ? 'md' : format
  const path = join(paths.exports, `fireworks-${runId}.${extension}`)
  const body = format === 'markdown' ? renderMarkdown(read) : format === 'csv' ? renderCsv(read) : JSON.stringify(read, null, 2) + '\n'
  await fs.writeFile(path, body, { encoding: 'utf8', mode: 0o600 })
  return { ok: true, path, format, bytes: Buffer.byteLength(body, 'utf8'), runId, name: basename(path) }
}

/** Newest export artifacts for the report tab. */
export async function recentExports(home = defaultHome(), limit = 8) {
  const paths = await ensureHome(home)
  const names = await fs.readdir(paths.exports).catch(() => [])
  const files = []
  for (const name of names) {
    if (!/\.(md|csv|json)$/i.test(name)) continue
    try {
      const stat = await fs.stat(join(paths.exports, name))
      files.push({ name, path: join(paths.exports, name), bytes: stat.size, mtime: stat.mtimeMs })
    } catch { /* vanished */ }
  }
  files.sort((a, b) => b.mtime - a.mtime)
  return { dir: paths.exports, files: files.slice(0, Math.min(20, Math.max(1, limit))) }
}
