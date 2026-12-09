# dsh-fireworks

[简体中文](README.md) · [npm](https://www.npmjs.com/package/dsh-fireworks) · [Changelog](CHANGELOG.md)

Compare Fireworks AI models against labelled examples and use the evidence to choose a model for DeepSeek Harness (DSH). This preview includes a standalone evaluator and the `fireworks-workbench` DSH Skill.

## Compare models

Use Node.js 22 or later. Each JSONL row contains a unique `id`, a text `input`, and an `expected` JSON value. Copy the [sample cases](examples/tickets.jsonl) to `tickets.jsonl` or supply your own dataset.

```sh
npx dsh-fireworks evaluate --dataset tickets.jsonl \
  --model accounts/fireworks/models/MODEL_A \
  --model accounts/fireworks/models/MODEL_B --preview
```

Replace the example model IDs with Fireworks models your account can invoke. Remove `--preview` with `FIREWORKS_API_KEY` set in your environment to run the evaluation. Each case is sent once per model, its response is parsed as JSON, and the scorer compares it to the expected value. Object key order is ignored. Array order and value types matter.

The report includes the dataset hash, model IDs, pass rates, case outcomes, request latency and measured tokens. `--output report.json` saves to a new file. A completed run with request failures returns code 2 and still produces a report. Review the report alongside held-out samples when selecting a model.

## Use in DSH

```sh
dsh plugin --profile web add dsh-fireworks
```

Open a fresh DSH session and use the `fireworks-workbench` skill. For live evaluations the Skill uses the CLI and its shell credential. When ready, configure the selected model in DSH Settings → Models → Add model provider → Fireworks using your DSH credential.

## Development

```sh
npm ci
npm test
```

The [project plan](docs/PLAN.md) covers a visual connection workflow, readable deployment status, authorized test deployments, and SFT with the official Fireworks Training SDK.
