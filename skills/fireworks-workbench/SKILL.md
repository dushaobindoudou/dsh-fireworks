---
name: fireworks-workbench
description: Compare Fireworks AI models on labelled JSON examples and verify the selected model in DeepSeek Harness.
---

Use this workflow when the user asks which Fireworks models meet a task's quality, latency or budget requirements.

1. Ask for or identify the user's intended task, model candidates, and approved examples. Each JSONL row needs a unique string `id`, a string `input`, and an `expected` JSON value. Keep separate hold-out examples for final acceptance.
2. Run `dsh-fireworks evaluate --dataset <file> --model <id> --model <id> --preview` with the workspace shell. The command is available after installing the npm CLI with `npm install -g dsh-fireworks`, or via `npx dsh-fireworks`. Use the shell's normal quoting for paths.
3. Run without `--preview` once the user has approved the dataset, models and usage. The CLI reads `FIREWORKS_API_KEY` from its environment. Ask the user to set it in their shell if missing. Keep the value out of the conversation, commands, and reports.
4. Read the JSON report. Compare exact-match rates and request errors separately. Treat tiny sample sizes as exploratory, and token counts as measured for successful SDK responses only. Report model IDs and failed case IDs so the user can rerun the experiment.
5. Guide the user to Settings → Models in their current DSH profile. Add Fireworks, configure the user's credential, and select the chosen model. Run the held-out examples through an actual DSH session before recommending the route for regular use.
