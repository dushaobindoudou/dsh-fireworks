import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  createDataset,
  ensureHome,
  exportRun,
  listDatasets,
  readDataset,
  readRun,
  writeRun,
} from '../lib/home.js'
import { FireworksRemote } from '../lib/remote.js'
import { buildToolDefinitions } from '../lib/tools.js'

const ctx = {
  reflect: { provide() {} },
  get() {},
  emit() {},
  effect(fn) { return fn() },
}

async function withHome(fn) {
  const home = await mkdtemp(join(tmpdir(), 'dsh-fireworks-'))
  try {
    await ensureHome(home)
    await fn(home)
  } finally {
    await rm(home, { recursive: true, force: true })
  }
}

test('a fresh home seeds one runnable dataset and lists it as valid', async () => {
  await withHome(async (home) => {
    const listed = await listDatasets(home)
    assert.ok(listed.datasets.length >= 1)
    const seed = listed.datasets.find((row) => row.name === 'tickets.jsonl')
    assert.equal(seed.valid, true)
    assert.equal(seed.cases, 2)
    assert.match(seed.sha256, /^[a-f0-9]{64}$/)
    const detail = await readDataset(home, { name: 'tickets.jsonl' })
    assert.equal(detail.rows.length, 2)
    assert.equal(detail.rows[0].expected.category, '账单')
  })
})

test('created datasets are validated, never overwrite, and surface parse errors', async () => {
  await withHome(async (home) => {
    const created = await createDataset(home, {
      name: 'refund cases',
      content: '{"id":"a","input":"refund?","expected":{"category":"billing"}}\n',
    })
    assert.equal(created.error, undefined)
    assert.equal(created.name, 'refund cases.jsonl')
    assert.equal(created.cases, 1)

    const again = await createDataset(home, { name: 'refund cases', content: '{"id":"a","input":"x","expected":1}' })
    assert.equal(again.error.code, 'DATASET_EXISTS')

    const bad = await createDataset(home, { name: 'bad', content: '{"id":"a"}\n' })
    assert.equal(bad.error.code, 'DATASET_INVALID')
    assert.match(bad.error.message, /line 1/)

    const noName = await createDataset(home, { name: '   ', content: '{"id":"a","input":"x","expected":1}' })
    assert.equal(noName.error.code, 'DATASET_NAME_REQUIRED')
  })
})

test('report export writes markdown / csv / json with scores but no sample text', async () => {
  await withHome(async (home) => {
    const now = Date.now()
    const report = {
      id: '20261209-120000-abcd',
      createdAt: now - 60_000,
      finishedAt: now,
      status: 'done',
      dataset: { name: 'tickets.jsonl', caseCount: 2, sha256: 'a'.repeat(64) },
      models: ['accounts/fireworks/models/a', 'accounts/fireworks/models/b'],
      maxOutputTokens: 128,
      requests: 4,
      scorer: 'json-exact-v1',
      results: [
        { model: 'accounts/fireworks/models/a', passed: 2, requestErrors: 0, passRate: 1, meanLatencyMs: 800, inputTokens: 20, outputTokens: 8, cases: [
          { id: 'invoice', status: 'passed', latencyMs: 700, inputTokens: 10, outputTokens: 4 },
          { id: 'timeout', status: 'passed', latencyMs: 900, inputTokens: 10, outputTokens: 4 },
        ] },
        { model: 'accounts/fireworks/models/b', passed: 1, requestErrors: 1, passRate: 0.5, meanLatencyMs: 1200, inputTokens: 10, outputTokens: 4, cases: [
          { id: 'invoice', status: 'invalid_json', latencyMs: 1000, inputTokens: 10, outputTokens: 4 },
          { id: 'timeout', status: 'request_error', statusCode: 429, latencyMs: 1400, inputTokens: null, outputTokens: null },
        ] },
      ],
    }
    await writeRun(home, report)
    const read = await readRun(home, report.id)
    assert.equal(read.summary.bestModel.passRate, 1)
    assert.equal(read.results[1].cases[1].statusCode, 429)

    const md = await exportRun(home, { id: report.id, format: 'markdown' })
    assert.equal(md.error, undefined)
    const mdText = await readFile(md.path, 'utf8')
    assert.match(mdText, /Fireworks 模型评测/)
    assert.match(mdText, /deepseek|models\/a/)
    assert.match(mdText, /request_error/)
    assert.doesNotMatch(mdText, /本月账单被重复扣费/)

    const csv = await exportRun(home, { id: report.id, format: 'csv' })
    const csvText = await readFile(csv.path, 'utf8')
    assert.equal(csvText.trim().split('\n').length, 5)

    const json = await exportRun(home, { id: report.id, format: 'json' })
    assert.equal(JSON.parse(await readFile(json.path, 'utf8')).id, report.id)
  })
})

test('preview is honest about requests and refuses without a dataset or models', async () => {
  await withHome(async (home) => {
    const remote = new FireworksRemote(ctx, { homeDir: home })
    const missing = await remote.preview({ dataset: 'tickets.jsonl', models: [] })
    assert.equal(missing.error.code, 'MODELS_REQUIRED')

    const unknown = await remote.preview({ dataset: 'nope.jsonl', models: ['m'] })
    assert.equal(unknown.error.code, 'DATASET_NOT_FOUND')

    const value = await remote.preview({ dataset: 'tickets.jsonl', models: ['accounts/fireworks/models/a', 'accounts/fireworks/models/b'], maxOutputTokens: 96 })
    assert.equal(value.requests, 4)
    assert.equal(value.caseCount, 2)
    assert.equal(value.maxOutputTokens, 96)
    assert.equal(value.enabled, false)
    assert.match(value.datasetSha256, /^[a-f0-9]{64}$/)
  })
})

test('status and verification never leak a configured key', async () => {
  await withHome(async (home) => {
    const remote = new FireworksRemote(ctx, { homeDir: home, apiKey: 'super-secret-key' })
    const status = await remote.status()
    assert.equal(status.key.present, true)
    assert.equal(status.key.source, 'config')
    assert.doesNotMatch(JSON.stringify(status), /super-secret-key/)

    const noKey = new FireworksRemote(ctx, { homeDir: home })
    const verified = await noKey.verify({ model: 'accounts/fireworks/models/a', prompt: 'hi' })
    assert.equal(verified.error.code, 'KEY_MISSING')
  })
})

test('tools preview by default and share the remote namespace', async () => {
  await withHome(async (home) => {
    const remote = new FireworksRemote(ctx, { homeDir: home })
    const tools = buildToolDefinitions(remote)
    const names = tools.map((tool) => tool.name)
    assert.ok(names.includes('fireworks_evaluate'))
    assert.ok(names.includes('fireworks_report_get'))
    const evaluateTool = tools.find((tool) => tool.name === 'fireworks_evaluate')
    const value = await evaluateTool.execute({ dataset: 'tickets.jsonl', models: ['accounts/fireworks/models/a'] })
    assert.equal(value.preview, true)
    assert.equal(value.requests, 2)
    assert.match(value.text, /预览/)
  })
})
