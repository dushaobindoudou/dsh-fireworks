# Fireworks 工作台

[English](WORKBENCH.en.md) | 简体中文

`dsh-fireworks` 0.2.0 起，除 CLI 与 Skill 外，还带一个在 DSH Web 内运行的工作台面板。它围绕一个本地评测目录工作，面板、Skill 和 Agent 工具读写同一份样本与报告。

## 界面结构

顶栏固定 44px，与 DSH 主 chrome 对齐；表面、文字、边框和状态色全部读取 `--dsw-alias-*`，不自行维护主题状态。DSH 在「设置 → 通用」切换浅色/深色/跟随系统时，工作台随 `body[data-ds-dark-theme]` 即时换色。品牌色只用于 Fireworks 官方标记、hero 的 2px 细线和进度条，不替代语义 token。

| 页签 | 作用 |
| --- | --- |
| 概览 | 工作台状态、模型/样本/报告/Key 四个指标、评测闭环；最近一次评测直接给出最佳模型。 |
| 对比 | 选样本、输出上限、模型 chips 与自定义模型 ID；先调用 `preview` 看请求数与预算，确认后再真正运行。运行中轮询进度，可取消。 |
| 样本 | 样本集列表、逐条预览、新建 JSONL；保存前在宿主侧校验。 |
| 报告 | 左侧报告列表，右侧模型汇总与逐条矩阵；可导出 Markdown / CSV / JSON。窄屏自动改为上下布局。 |
| 接入 | 单模型真实验证；以及“设置 → 模型 → 添加供应商”的三步接入说明。 |

## 语言与主题

工作台不提供自己的语言或主题开关，完全跟随 DSH：

- **语言**：通过 `ctx.locale.register('settings.fireworks', { zh, en })` 注册字典，并用 `ctx.locale.bind` 取得稳定翻译函数。顶栏、五个页签、弹窗、Toast、Agent 提示和设置页都会在 DSH 切换语言后即时刷新，无需重载。中英文键集合一致；其他 DSH 语言按官方 fallback 链回退到英文。
- **明暗**：不在 React 中保存主题状态，也不监听 `prefers-color-scheme`。所有颜色来自 `--dsw-*` token；DSH 的 `light` / `dark` / `system` 由宿主应用到 `body[data-ds-dark-theme]`，插件只消费结果。主按钮使用 `--dsw-alias-button-primary-fill` 与 `--dsw-alias-label-primary-foreground`，深色下自动变成浅底深字。
- **品牌**：`icon.svg` / `icon.png` 使用 Fireworks 官方火花标记（靛紫 `#5019C5` 底、白色 spark）。品牌色只出现在标记、hero 细线和进度条。

注册的 DSH slot：

| Slot | 用途 |
| --- | --- |
| `main` | 工作台主面板，key `fireworks-workbench` |
| `settings.section` | 设置中的 `Fireworks` 页，显示 Key、样本、报告、能力和工作目录；标签随语言切换 |
| `sidebar.panellist` | 侧边栏“全局面板”中的固定入口 |

顶栏页签与面板选中项分别记忆在 `sessionStorage`，刷新后保持当前页。语言和明暗不写入 `sessionStorage`。

## 本地工作区

默认目录 `~/.dsh-fireworks`，可用 `DSH_FIREWORKS_HOME` 覆盖：

```
~/.dsh-fireworks/
├── datasets/   # 带标签 JSONL
├── runs/       # 评测报告 JSON（不含样本原文）
└── exports/    # markdown / csv / json 导出
```

首次启动会从包内 `examples/tickets.jsonl` 播种 `tickets.jsonl`，因此面板打开即有 2 条可预览样本。样本解析复用 CLI 的 `parseDataset`，面板、Skill 和 CLI 的口径一致。

报告只保存 id、状态、延迟、token、通过率与样本哈希，不保存 `input` / `expected` 原文。

## 数据流

```
面板 / Agent 工具
      │
      ▼
FireworksRemote（typert Remote）
      │  status / preview / run / runStatus / report / export ...
      ▼
lib/home.js + src/evaluate.js
      │
      ▼
~/.dsh-fireworks  +  Fireworks API
```

`run` 立即返回 `runId`，评测在宿主进程后台执行；客户端每 1.4 秒轮询 `runStatus`。业务错误统一返回 `{ error: { code, message } }`，不跨 wire 抛异常。API Key 只从启动 DSH 的 Shell 环境读取（默认 `FIREWORKS_API_KEY`，可用插件配置改变量名），状态接口只返回是否存在及来源，不返回 key 内容。

## Agent 工具

插件向 DSH 注册 8 个工具，和面板共用 Remote：

- `fireworks_workbench_status`
- `fireworks_dataset_list`
- `fireworks_dataset_save`
- `fireworks_evaluate`（默认只预览；`preview: false` 才真正发请求）
- `fireworks_report_list`
- `fireworks_report_get`
- `fireworks_report_export`
- `fireworks_verify_model`

`fireworks_verify_model` 只发一条真实请求，用来确认模型 ID 与凭据在 DSH 宿主机上可用。

## 本地验证

```sh
npm test
```

UI 验证建议用隔离 profile，避免影响日常 DSH：

```sh
DSH_HOME=/tmp/dsh-ui-home \
DSH_FIREWORKS_HOME=/tmp/dsh-fw-ui \
dsh --profile dev --port 7801 --no-open
```

如果隔离 profile 只有 `dsh-base`，需在 `profiles/dev/package.json` 的 `dsh.profile.bundles` 中加入 `@deepseek-ai/dsh-web-app`，否则不会启动 Web 服务。带 web-app 后不要再给命令追加 `web` 子命令。

真实评测需要 `FIREWORKS_API_KEY`。没有 Key 时，工作台状态、样本、请求预览、报告浏览与导出都可验证，运行与单模型验证会明确返回 `KEY_MISSING`。

## 已知边界

- 内置模型目录只是常见 serverless 模型的快捷入口，是否可调用以 Fireworks 账号返回为准。
- 报告评分是 JSON 精确匹配，忽略对象键顺序，数组顺序和类型会影响结果。
- 当前不做部署管理、费用估算和微调；这些在 `docs/PLAN.md` 的后续阶段。
