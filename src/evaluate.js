import { createHash } from 'node:crypto'
import { performance } from 'node:perf_hooks'
import { isDeepStrictEqual } from 'node:util'
import { createFireworks } from '@ai-sdk/fireworks'
import { generateText } from 'ai'

const defaultInstructions = 'Return only a valid JSON value that answers the user request. Do not use Markdown fences or add commentary.'

/** Parse a labelled JSONL dataset without requiring models. */
export function parseDataset(dataset) {
  const ids = new Set()
  const cases = []
  for (const [index, line] of dataset.toString('utf8').split(/\r?\n/).entries()) {
    if (!line.trim()) continue
    const location = `Dataset line ${index + 1}`
    let example
    try {
      example = JSON.parse(line)
    } catch {
      throw new Error(`${location} is not valid JSON.`)
    }
    if (!example || typeof example !== 'object' || Array.isArray(example)
      || typeof example.id !== 'string' || !example.id.trim()
      || typeof example.input !== 'string' || !example.input.trim()
      || !Object.hasOwn(example, 'expected')) {
      throw new Error(`${location} must contain non-empty id and input strings and an expected JSON value.`)
    }
    if (ids.has(example.id)) throw new Error(`${location} has a duplicate case ID.`)
    ids.add(example.id)
    cases.push(example)
  }
  if (cases.length === 0) throw new Error('The dataset has no examples.')
  return {
    cases,
    datasetSha256: createHash('sha256').update(dataset).digest('hex'),
  }
}

export function prepareEvaluation(dataset, models, maxOutputTokens) {
  if (models.length === 0 || models.some(model => !model.trim()) || new Set(models).size !== models.length) {
    throw new Error('Supply at least one unique model ID with --model.')
  }
  if (!Number.isSafeInteger(maxOutputTokens) || maxOutputTokens < 1) {
    throw new Error('--max-output-tokens must be a positive integer.')
  }

  const { cases, datasetSha256 } = parseDataset(dataset)
  return {
    cases,
    models,
    maxOutputTokens,
    datasetSha256,
  }
}

export function describeEvaluation(experiment) {
  return {
    datasetSha256: experiment.datasetSha256,
    caseCount: experiment.cases.length,
    models: experiment.models,
    requests: experiment.models.length * experiment.cases.length,
    maxOutputTokens: experiment.maxOutputTokens,
    retries: 0,
  }
}

function score(text, expected) {
  let actual
  try {
    actual = JSON.parse(text)
  } catch {
    return 'invalid_json'
  }
  return isDeepStrictEqual(actual, expected) ? 'passed' : 'mismatch'
}

async function evaluateCase(model, example, maxOutputTokens, signal) {
  const start = performance.now()
  const elapsed = () => Math.round(performance.now() - start)
  try {
    const result = await generateText({
      model,
      system: defaultInstructions,
      prompt: example.input,
      maxOutputTokens,
      maxRetries: 0,
      timeout: 45_000,
      abortSignal: signal,
    })
    return {
      id: example.id,
      status: score(result.text, example.expected),
      finishReason: result.finishReason,
      latencyMs: elapsed(),
      inputTokens: result.usage.inputTokens ?? null,
      outputTokens: result.usage.outputTokens ?? null,
    }
  } catch (error) {
    signal?.throwIfAborted()
    const statusCode = Number.isInteger(error?.statusCode) ? error.statusCode : null
    return {
      id: example.id,
      status: 'request_error',
      statusCode,
      latencyMs: elapsed(),
      inputTokens: null,
      outputTokens: null,
    }
  }
}

export async function evaluate(experiment, { apiKey, fetch, signal, onProgress } = {}) {
  if (!apiKey?.trim()) throw new Error('Set FIREWORKS_API_KEY before running an evaluation.')
  const fireworks = createFireworks({ apiKey, fetch })
  const results = []
  const total = experiment.models.length * experiment.cases.length
  let done = 0

  for (const modelId of experiment.models) {
    const model = fireworks(modelId)
    const cases = []
    for (const example of experiment.cases) {
      signal?.throwIfAborted()
      cases.push(await evaluateCase(model, example, experiment.maxOutputTokens, signal))
      done += 1
      onProgress?.({ done, total, model: modelId, caseId: example.id })
    }
    const passed = cases.filter(example => example.status === 'passed').length
    const errors = cases.filter(example => example.status === 'request_error').length
    const tokenTotal = key => {
      const measured = cases.filter(example => example[key] !== null)
      return measured.length ? measured.reduce((total, example) => total + example[key], 0) : null
    }

    results.push({
      model: modelId,
      passed,
      requestErrors: errors,
      passRate: passed / cases.length,
      meanLatencyMs: Math.round(cases.reduce((total, example) => total + example.latencyMs, 0) / cases.length),
      inputTokens: tokenTotal('inputTokens'),
      outputTokens: tokenTotal('outputTokens'),
      cases,
    })
  }
  return { ...describeEvaluation(experiment), scorer: 'json-exact-v1', results }
}
