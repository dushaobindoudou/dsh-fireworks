# Fireworks Workbench

[English](WORKBENCH.en.md) | [简体中文](WORKBENCH.md)

Since `dsh-fireworks` 0.2.0, the package ships a panel inside DSH Web alongside the CLI and Skill. The panel, Skill and Agent tools all read and write one local evaluation workspace.

## Layout

The top bar is 44 px, matching DSH chrome. Surfaces, labels, borders and status colors all read `--dsw-alias-*`; the plugin never owns theme state. When DSH switches light / dark / system in **Settings → General**, the workbench follows `body[data-ds-dark-theme]` immediately. Brand color is limited to the official Fireworks mark, the hero's 2 px rule and the progress bar.

| Tab | Purpose |
| --- | --- |
| Overview | Workspace status, four tiles (models / datasets / reports / key), the evaluation loop, and the best model from the latest run. |
| Compare | Pick a dataset, output cap and model chips, plus custom model IDs. `preview` shows the request count and budget; run only after confirmation. Progress can be polled and cancelled. |
| Datasets | Dataset list, per-row preview and JSONL creation; rows are validated host-side before saving. |
| Reports | Report list on the left, model summary and per-case matrix on the right; export as Markdown / CSV / JSON. Stacks vertically on narrow screens. |
| Connect | One real single-model request, plus the three steps for adding Fireworks under **Settings → Models → Add provider**. |

Registered DSH slots:

| Slot | Purpose |
| --- | --- |
| `main` | Main workbench panel, key `fireworks-workbench` |
| `settings.section` | The `Fireworks` settings page showing key state, datasets, reports, capabilities and workspace; the label follows the active locale |
| `sidebar.panellist` | Fixed entry in the sidebar's global panels |

The active tab and the selected panel are remembered in `sessionStorage`, so a reload keeps the current page. Language and color scheme are not stored by the plugin.

## Language and theme

The workbench has no language or theme switch of its own; it follows DSH:

- **Language**: dictionaries are registered with `ctx.locale.register('settings.fireworks', { zh, en })`, and a stable translator comes from `ctx.locale.bind`. The top bar, five tabs, modals, toasts, Agent prompt and settings page refresh in place when DSH changes language, with no reload. Both dictionaries carry the same keys; other DSH locales fall back to English through the official chain.
- **Light / dark**: no theme state in React and no `prefers-color-scheme` listener. Every color comes from a `--dsw-*` token. DSH applies `light` / `dark` / `system` to `body[data-ds-dark-theme]`; the plugin only consumes the result. Primary buttons use `--dsw-alias-button-primary-fill` with `--dsw-alias-label-primary-foreground`, so dark mode flips to a light fill with dark text.
- **Brand**: `icon.svg` / `icon.png` use the official Fireworks spark mark (indigo `#5019C5` tile, white spark). Brand color appears only on the mark, the hero rule and the progress bar.

## Local workspace

Default `~/.dsh-fireworks`, overridable with `DSH_FIREWORKS_HOME`:

```
~/.dsh-fireworks/
├── datasets/   # labelled JSONL
├── runs/       # report JSON, without sample text
└── exports/    # markdown / csv / json
```

The first launch seeds `tickets.jsonl` from `examples/tickets.jsonl`, so the panel opens with two previewable cases. Dataset parsing reuses the CLI's `parseDataset`, keeping the panel, Skill and CLI on one contract.

Reports keep only id, status, latency, tokens, pass rate and a sample hash; they never store the `input` / `expected` text.

## Data flow

```
Panel / Agent tools
      │
      ▼
FireworksRemote (typert Remote)
      │  status / preview / run / runStatus / report / export ...
      ▼
lib/home.js + src/evaluate.js
      │
      ▼
~/.dsh-fireworks  +  Fireworks API
```

`run` returns a `runId` immediately and evaluates in the host process; the client polls `runStatus` every 1.4 s. Business failures return `{ error: { code, message } }` instead of throwing across the wire. The API key is read only from the shell that starts DSH (default `FIREWORKS_API_KEY`, configurable). The status method reports presence and source, never the key.

## Agent tools

The plugin registers eight tools that share the Remote with the panel:

- `fireworks_workbench_status`
- `fireworks_dataset_list`
- `fireworks_dataset_save`
- `fireworks_evaluate` (preview by default; `preview: false` sends real requests)
- `fireworks_report_list`
- `fireworks_report_get`
- `fireworks_report_export`
- `fireworks_verify_model`

`fireworks_verify_model` sends one real request to confirm that a model ID and credential work on the DSH host.

## Local verification

```sh
npm test
```

For UI checks, use an isolated profile so the daily DSH setup is untouched:

```sh
DSH_HOME=/tmp/dsh-ui-home \
DSH_FIREWORKS_HOME=/tmp/dsh-fw-ui \
dsh --profile dev --port 7801 --no-open
```

If the isolated profile only has `dsh-base`, add `@deepseek-ai/dsh-web-app` to `dsh.profile.bundles` in `profiles/dev/package.json`; otherwise no web server starts. With web-app present, do not append the `web` subcommand.

Live evaluation needs `FIREWORKS_API_KEY`. Without a key you can still verify status, datasets, request preview, report browsing and export; runs and single-model verification return `KEY_MISSING`.

## Known limits

- The bundled model catalog is a shortcut list of common serverless models; callability depends on the Fireworks account.
- Scoring is exact JSON matching. Object key order is ignored; array order and value types matter.
- Deployment management, cost estimation and fine-tuning are out of scope for now; they live in later stages of `docs/PLAN.md`.
