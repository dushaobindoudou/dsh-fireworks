#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { describeEvaluation, evaluate, prepareEvaluation } from '../src/evaluate.js'

const help = `Usage: dsh-fireworks evaluate --dataset FILE --model ID [--model ID ...] [options]

  --preview                  Show request count and settings without calling Fireworks
  --max-output-tokens N       Maximum output tokens per request (default: 256)
  --output FILE              Save the JSON report to a new file instead of stdout
  --help                     Show usage

Live evaluation requires FIREWORKS_API_KEY. It sends each input to the selected
Fireworks model. Reports contain case IDs, scores, latency and token usage.`

async function main() {
  const [command, ...args] = process.argv.slice(2)
  if (!command || command === '--help') {
    console.log(help)
    return
  }
  if (command !== 'evaluate') throw new Error(`Unknown command: ${command}. See --help.`)

  const { values } = parseArgs({
    args,
    options: {
      dataset: { type: 'string' },
      model: { type: 'string', multiple: true, default: [] },
      output: { type: 'string' },
      'max-output-tokens': { type: 'string', default: '256' },
      preview: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
  })
  if (values.help) {
    console.log(help)
    return
  }
  if (!values.dataset) throw new Error('--dataset is required.')
  if (!/^\d+$/.test(values['max-output-tokens'])) throw new Error('--max-output-tokens must be a positive integer.')

  const dataset = await readFile(values.dataset)
  const experiment = prepareEvaluation(dataset, values.model, Number(values['max-output-tokens']))
  const controller = new AbortController()
  const cancel = () => controller.abort(new Error('Evaluation interrupted.'))
  process.once('SIGINT', cancel)
  try {
    const result = values.preview
      ? describeEvaluation(experiment)
      : await evaluate(experiment, { apiKey: process.env.FIREWORKS_API_KEY, signal: controller.signal })
    const json = JSON.stringify(result, null, 2) + '\n'
    if (values.output) await writeFile(values.output, json, { flag: 'wx', mode: 0o600 })
    else process.stdout.write(json)
    if (result.results?.some(item => item.requestErrors > 0)) process.exitCode = 2
  } finally {
    process.removeListener('SIGINT', cancel)
  }
}

main().catch(error => {
  console.error(`dsh-fireworks: ${error.message}`)
  process.exitCode = 1
})
