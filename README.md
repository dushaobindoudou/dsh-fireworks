# dsh-fireworks

[English](README.en.md) · [npm](https://www.npmjs.com/package/dsh-fireworks) · [项目规划](docs/PLAN.md) · [版本记录](CHANGELOG.md)

用自己的测试样本比较 Fireworks AI 模型，再把选中的模型接入 DeepSeek Harness（DSH）。项目提供独立的评测 CLI 和 `fireworks-workbench` Skill。评测调用复用 Vercel AI SDK 的 Fireworks provider，DSH 会话沿用内置 Fireworks 路由。

## 在 DSH 中使用

需要 Node.js 22 或更新版本，已验证 DSH `0.2.2-rc.5`。

```sh
dsh plugin --profile web add dsh-fireworks
```

安装后打开新的 DSH 会话，通过 Skill 菜单选择 `fireworks-workbench`，或直接告诉 DSH 你想用哪些样本比较哪些 Fireworks 模型。Skill 会调用命令行工具预览和执行评测。选定模型后，进入「设置 → 模型 → 添加模型供应商」，选择 Fireworks 并填写自己的 API Key。

## 用命令行比较模型

把带标签的样本保存为 `tickets.jsonl`。每行是一个 JSON 对象，包含唯一的 `id`、给模型的 `input` 和用于评分的 `expected`。可以从[工单分类示例](examples/tickets.jsonl)开始。

```json
{"id":"invoice","input":"这条工单是账单问题还是技术问题？只返回包含 category 的 JSON。工单内容：本月账单被重复扣费。","expected":{"category":"账单"}}
```

先预览请求数和每次请求的输出上限。把示例中的模型 ID 换成你的 Fireworks 账号实际可以调用的模型。

```sh
npx dsh-fireworks evaluate --dataset tickets.jsonl \
  --model accounts/fireworks/models/MODEL_A \
  --model accounts/fireworks/models/MODEL_B --preview
```

在运行命令的环境里配置 `FIREWORKS_API_KEY`，去掉 `--preview` 即可执行评测。每个样本对每个候选模型发送一次请求。评分比较模型返回的 JSON 与预期值，对象键顺序不影响评分，数组顺序和数据类型会影响评分。

报告包含样本文件哈希、模型 ID、逐条结果、通过率、延迟和已测量的 token 用量。可以加 `--output report.json` 保存到新文件。若部分请求失败，程序仍会生成报告，退出码为 `2`。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `src/` | Fireworks SDK 评测流程与 DSH Skill 注册 |
| `bin/` | 独立命令行入口 |
| `skills/` | 随 DSH bundle 分发的工作流 |
| `examples/` | 可用于预览的带标签样本 |
| `docs/` | 产品路线与发布验收规划 |

```sh
npm ci
npm test
```

当前版本覆盖 CLI 评测和 Skill。后续将加入 DSH 内的可视化接入、部署查询、测试部署和基于 Fireworks Training SDK 的微调与复评。详见[项目规划](docs/PLAN.md)。
