# dsh-fireworks

[![腾讯 WorkBuddy](https://raw.githubusercontent.com/dushaobindoudou/dsh-plugin/main/assets/tencent-promo/tencent-workbuddy.png)](https://curl.qcloud.com/kmsgnXbm) [![腾讯云国际站](https://raw.githubusercontent.com/dushaobindoudou/dsh-plugin/main/assets/tencent-promo/tencent-cloud.png)](https://curl.qcloud.com/LwGF7bzd)

[English](README.en.md) · [npm](https://www.npmjs.com/package/dsh-fireworks) · [工作台说明](docs/WORKBENCH.md) · [Workbench (EN)](docs/WORKBENCH.en.md) · [项目规划](docs/PLAN.md) · [版本记录](CHANGELOG.md)

在 DeepSeek Harness（DSH）里用自己的带标签样本比较 Fireworks AI 模型，再把选中的模型接入 DSH。包含可视化工作台、独立的评测 CLI 和 `fireworks-workbench` Skill；三处共用同一套样本、报告和评分口径。

## 在 DSH 中使用

需要 Node.js 22 或更新版本，已验证 DSH `0.2.2-rc.5`。

```sh
dsh plugin --profile web add dsh-fireworks
```

重启 DSH Web 后：

1. 侧边栏「全局面板」会出现 **Fireworks 工作台**，点开即可使用。
2. 设置页也会多出 **Fireworks** 分区，显示 Key 状态、样本数、报告数和工作目录。
3. 首次打开会播种一个 2 条样本的 `tickets.jsonl`，可以直接在「对比」里预览请求数，不产生调用。

真实评测和单模型验证需要 `FIREWORKS_API_KEY`。在工作台之外，把 Key 设置在启动 DSH 的 Shell 环境里，然后重启 DSH；Key 不会写入报告、日志或界面。

```sh
export FIREWORKS_API_KEY=...
```

工作台分五个页签：

- **概览**：模型/样本/报告/Key 状态、评测闭环、最近一次评测的最佳模型。
- **对比**：选样本与模型，先预览请求数和输出预算，确认后后台运行；支持进度、取消、逐条矩阵和多格式导出。
- **样本**：浏览、预览、新建 JSONL 样本集；保存前校验每一行。
- **报告**：报告列表、模型汇总、逐条结果与导出。
- **接入**：单模型真实验证，以及接入 DSH 模型供应商的三步说明。

面板里的操作也能交给 Agent：插件注册了 8 个工具，覆盖状态、样本、预览、评测、报告、导出和单模型验证。它们与面板共用同一个 Remote 和本地工作区。

工作台完全跟随 DSH 的外观与语言，不增加第二套开关：

- DSH 在「设置 → 通用」切换浅色 / 深色 / 跟随系统，面板即时换色；所有颜色读取 `--dsw-*` token，插件不保存主题状态。
- DSH 切换中文 / English 后，顶栏、页签、弹窗、Toast、Agent 提示与设置页即时刷新，无需重载；字典同时提供 `zh` 与 `en`，其他语言回退到英文。
- 品牌标记使用 Fireworks 官方火花图标（靛紫 `#5019C5`），见 `icon.svg` / `icon.png`。

## 本地工作区

默认 `~/.dsh-fireworks`，可用 `DSH_FIREWORKS_HOME` 覆盖：

```
~/.dsh-fireworks/
├── datasets/   # 带标签 JSONL
├── runs/       # 评测报告（不含样本原文）
└── exports/    # markdown / csv / json
```

报告只保留分数、延迟、token 和样本哈希，不保存 `input` / `expected` 原文。目录结构、Remote 方法和工具清单见 [工作台说明](docs/WORKBENCH.md)。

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

配置好 `FIREWORKS_API_KEY` 后，去掉 `--preview` 即可执行评测。每个样本对每个候选模型发送一次请求。评分比较模型返回的 JSON 与预期值，对象键顺序不影响评分，数组顺序和数据类型会影响评分。

报告包含样本文件哈希、模型 ID、逐条结果、通过率、延迟和已测量的 token 用量。可以加 `--output report.json` 保存到新文件。若部分请求失败，程序仍会生成报告，退出码为 `2`。

## 项目结构

| 路径 | 用途 |
| --- | --- |
| `index.js` | DSH 插件入口：配置、Skill、Remote 与 Agent 工具注册 |
| `lib/client.js` | Web 工作台：44px 顶栏、五个页签、设置页与侧边栏入口 |
| `lib/remote.js` | 面板与工具共用的 typert Remote |
| `lib/tools.js` | 8 个 Agent 工具 |
| `lib/home.js` | 本地工作区、样本、报告与导出的纯函数 |
| `src/` | Fireworks SDK 评测流程与 `parseDataset` |
| `bin/` | 独立命令行入口 |
| `skills/` | 随 DSH bundle 分发的工作流 |
| `examples/` | 可用于预览的带标签样本 |
| `docs/` | 工作台架构、验证方法与产品规划 |

```sh
npm ci
npm test
```

0.2.0 覆盖 DSH 内的工作台、Remote、Agent 工具与 CLI。后续阶段包括部署管理、费用确认和基于 Fireworks Training SDK 的微调与复评，详见[项目规划](docs/PLAN.md)。
