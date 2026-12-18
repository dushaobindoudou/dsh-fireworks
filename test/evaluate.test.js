import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import test from 'node:test'
import { describeEvaluation, evaluate, prepareEvaluation } from '../src/evaluate.js'
import { apply } from '../index.js'

const dataset = Buffer.from([
  JSON.stringify({ id: 'match', input: 'Classify: refund', expected: { category: 'billing', urgent: false } }),
  JSON.stringify({ id: 'bad-json', input: 'Classify: timeout', expected: { category: 'technical' } }),
  JSON.stringify({ id: 'rate-limit', input: 'Classify: delay', expected: null }),
].join('\n'))

test('evaluates through the Fireworks SDK and reports per-case failures without exposing inputs or credentials', async () => {
  const requests = []
  const result = await evaluate(prepareEvaluation(dataset, ['accounts/fireworks/models/test'], 64), {
    apiKey: 'local-test-key',
    async fetch(url, init) {
      assert.equal(String(url), 'https://api.fireworks.ai/inference/v1/chat/completions')
      assert.equal(new Headers(init.headers).get('authorization'), 'Bearer local-test-key')
      const body = JSON.parse(init.body)
      requests.push(body)
      if (requests.length === 3) {
        return Response.json({ error: { message: 'Rate limited' } }, { status: 429 })
      }
      const content = requests.length === 1 ? '{"urgent":false,"category":"billing"}' : 'not JSON'
      return Response.json({
        id: 'completion',
        choices: [{ index: 0, message: { role: 'assistant', content }, finish_reason: 'stop' }],
        usage: { prompt_tokens: 10, completion_tokens: 4, total_tokens: 14 },
      })
    },
  })
  assert.equal(requests.length, 3)
  assert.equal(requests[0].model, 'accounts/fireworks/models/test')
  assert.equal(requests[0].max_tokens ?? requests[0].max_completion_tokens, 64)
  assert.equal(result.results[0].passRate, 1 / 3)
  assert.equal(result.results[0].inputTokens, 20)
  assert.equal(result.results[0].outputTokens, 8)
  assert.deepEqual(result.results[0].cases.map(item => item.status), ['passed', 'invalid_json', 'request_error'])
  assert.equal(result.results[0].cases[2].statusCode, 429)
  assert.doesNotMatch(JSON.stringify(result), /local-test-key|Classify: refund/)
})

test('validates inputs before running and computes a stable preview', () => {
  assert.throws(() => prepareEvaluation(dataset, ['model', 'model'], 64), /unique model/)
  assert.throws(() => prepareEvaluation(Buffer.from('{'), ['model'], 64), /line 1/)
  assert.throws(() => prepareEvaluation(dataset, ['model'], 0), /positive integer/)
  const preview = describeEvaluation(prepareEvaluation(dataset, ['model-a', 'model-b'], 128))
  assert.equal(preview.requests, 6)
  assert.match(preview.datasetSha256, /^[a-f0-9]{64}$/)
})

test('the CLI previews a comparison using the packaged example', () => {
  const output = execFileSync(process.execPath, [
    'bin/fireworks.js', 'evaluate', '--dataset', 'examples/tickets.jsonl',
    '--model', 'first', '--model', 'second', '--preview',
  ], { encoding: 'utf8' })
  assert.equal(JSON.parse(output).requests, 4)
})

test('the DSH plugin registers a readable bundled Skill', async () => {
  let registration
  const ctx = {
    get(name) { return name === 'skills' ? { registerProvider(factory) { registration = factory() } } : undefined },
    effect(fn) { fn(); return () => {} },
    logger: { info() {}, warn() {} },
  }
  apply(ctx, { homeDir: '/tmp/dsh-fireworks-test-home' })
  const [candidate] = await registration.list()
  const skill = await registration.get(candidate)
  assert.equal(candidate.name, 'fireworks-workbench')
  assert.match(skill.content, /--preview/)
})
