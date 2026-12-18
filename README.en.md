# dsh-fireworks

[![腾讯 WorkBuddy](https://raw.githubusercontent.com/dushaobindoudou/dsh-plugin/main/assets/tencent-promo/tencent-workbuddy.png)](https://curl.qcloud.com/kmsgnXbm) [![腾讯云国际站](https://raw.githubusercontent.com/dushaobindoudou/dsh-plugin/main/assets/tencent-promo/tencent-cloud.png)](https://curl.qcloud.com/LwGF7bzd)

[简体中文](README.md) · [npm](https://www.npmjs.com/package/dsh-fireworks) · [Workbench](docs/WORKBENCH.en.md) · [Workbench (中文)](docs/WORKBENCH.md) · [Changelog](CHANGELOG.md)

Compare Fireworks AI models on your own labelled examples inside DeepSeek Harness (DSH), then use the evidence to pick a model for DSH. The package ships a visual workbench, a standalone CLI evaluator, and the `fireworks-workbench` DSH Skill. All three share the same datasets, reports and scoring rules.

## Use in DSH

Node.js 22 or later. Verified with DSH `0.2.2-rc.5`.

```sh
dsh plugin --profile web add dsh-fireworks
```

Restart DSH Web, then:

1. **Fireworks 工作台** appears under the sidebar's global panels.
2. Settings gains a **Fireworks** section with key state, dataset count, report count and the workspace path.
3. The first launch seeds `tickets.jsonl` with two labelled cases, so you can preview request counts without spending a call.

Live evaluation and single-model verification need `FIREWORKS_API_KEY` in the shell that starts DSH. The key is never written to reports, logs or the UI.

```sh
export FIREWORKS_API_KEY=...
```

The workbench has five tabs:

- **Overview** — model / dataset / report / key status, the evaluation loop, and the best model from the latest run.
- **Compare** — choose a dataset and models, preview request count and output budget, then run in the background with progress, cancellation, a per-case matrix and exports.
- **Datasets** — browse, preview and create JSONL datasets; every row is validated before saving.
- **Reports** — report list, model summary, per-case results and exports.
- **Connect** — one real single-model request, plus the three steps for adding Fireworks as a DSH model provider.

Agent tools cover the same ground: status, datasets, preview, evaluation, reports, export and verification. They share one Remote and the same local workspace as the panel.

The workbench follows DSH appearance and language with no second set of switches:

- DSH switches light / dark / system in **Settings → General** and the panel recolors immediately. Every color reads a `--dsw-*` token; the plugin stores no theme state.
- DSH switches Chinese / English and the top bar, tabs, modals, toasts, Agent prompt and settings page refresh in place, with no reload. Dictionaries ship both `zh` and `en`; other locales fall back to English.
- The brand mark is the official Fireworks spark (indigo `#5019C5`), available as `icon.svg` / `icon.png`.

## Local workspace

Default `~/.dsh-fireworks`, overridable with `DSH_FIREWORKS_HOME`:

```
~/.dsh-fireworks/
├── datasets/   # labelled JSONL
├── runs/       # reports, without sample text
└── exports/    # markdown / csv / json
```

Reports keep scores, latency, tokens and a dataset hash, never the `input` / `expected` text. See the [workbench guide](docs/WORKBENCH.en.md) for slots, Remote methods and the tool list.

## Compare from the CLI

Use Node.js 22 or later. Each JSONL row contains a unique `id`, a text `input`, and an `expected` JSON value. Copy the [sample cases](examples/tickets.jsonl) to `tickets.jsonl` or supply your own dataset.

```sh
npx dsh-fireworks evaluate --dataset tickets.jsonl \
  --model accounts/fireworks/models/MODEL_A \
  --model accounts/fireworks/models/MODEL_B --preview
```

Replace the example model IDs with Fireworks models your account can invoke. Remove `--preview` with `FIREWORKS_API_KEY` set in your environment to run the evaluation. Each case is sent once per model, its response is parsed as JSON, and the scorer compares it to the expected value. Object key order is ignored. Array order and value types matter.

The report includes the dataset hash, model IDs, pass rates, case outcomes, request latency and measured tokens. `--output report.json` saves to a new file. A completed run with request failures returns code 2 and still produces a report.

## Development

```sh
npm ci
npm test
```

`lib/client.js` is a hand-written lazy CJS client module; `lib/remote.js` exposes the typert Remote and `lib/tools.js` the eight Agent tools. The [workbench guide](docs/WORKBENCH.en.md) documents the DSH slot registrations and the isolated-profile verification flow. The [project plan](docs/PLAN.md) covers deployment management, cost confirmation and SFT with the official Fireworks Training SDK.
