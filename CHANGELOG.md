# 版本记录

## 0.2.0

- 新增 DSH Web 工作台：44px 顶栏、概览/对比/样本/报告/接入五个页签，设置页与侧边栏入口，跟随宿主浅色/深色主题。
- 新增本地工作区 `~/.dsh-fireworks`（可由 `DSH_FIREWORKS_HOME` 覆盖），首次启动播种两条可预览样本。
- 新增 `FireworksRemote`：状态、样本、预览、后台评测、进度轮询、取消、报告与导出、单模型验证。
- 新增 8 个 Agent 工具，和面板共用 Remote；`fireworks_evaluate` 默认只预览。
- 对比页先预览请求数与输出预算，再确认运行；缺少 Key 时仍可预览和浏览历史报告。
- 报告只保存分数、延迟、token 与样本哈希，不保存样本原文。
- 工作台文案随 DSH locale 即时切换，字典提供完整 `zh` / `en`，其他语言回退英文。
- 浅色/深色/跟随系统完全交给宿主主题；表面与状态色读取 `--dsw-*` token，主按钮使用官方 `button-primary-fill` / `label-primary-foreground` 配对。
- 品牌标记换成 Fireworks 官方靛紫火花图标（`#5019C5`），提供 `icon.svg` 与 `icon.png`。
- 补工作台文档（中英文）、插件图标与 0.2.0 测试。

## 0.1.1

- GitHub 和 npm 展示中文优先的项目介绍、安装指南和评测示例，保留英文 README。
- 随包分发的 Fireworks 工作台 Skill 改用中文指引。
- 补齐 DSH、DeepSeek Harness、Cordis 和模型评测的发现关键词。

## 0.1.0

- 发布独立的 `dsh-fireworks` CLI 和 DSH bundle。
- 支持带标签的 JSONL 样本、模型对比、请求预览和逐条评测报告。
- 提供 `fireworks-workbench` Skill。
