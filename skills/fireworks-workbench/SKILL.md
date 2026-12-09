---
name: fireworks-workbench
description: 用带标签的 JSON 样本比较 Fireworks AI 模型，解释评测结果，并在 DeepSeek Harness 中验证选定模型。Compare Fireworks models on labelled examples and verify the chosen model in DSH.
---

当用户希望根据质量、延迟或预算选出合适的 Fireworks 模型时，使用以下流程。

1. 确定任务、候选模型和用户选定的样本。每条 JSONL 数据需要唯一的字符串 `id`、字符串 `input` 以及 JSON 类型的 `expected`。另留一批样本用于最终验收。
2. 在当前工作区的 Shell 中运行 `dsh-fireworks evaluate --dataset <文件> --model <模型ID> --model <模型ID> --preview`，预览请求数和输出预算。可通过 `npm install -g dsh-fireworks` 安装 CLI，也可用 `npx dsh-fireworks` 调用。对路径按当前 Shell 的规则引用。
3. 用户确认数据、候选模型和用量后，去掉 `--preview` 执行真实评测。CLI 从运行环境读取 `FIREWORKS_API_KEY`。若环境尚未设置，让用户在 Shell 中配置。凭据值留在本地环境。
4. 读取 JSON 报告，分别比较精确匹配通过率和请求错误。样本量小时，将结果视为初筛。token 数据只统计 SDK 成功返回且提供用量的请求。汇报模型 ID 和失败样本 ID，方便复跑。
5. 指导用户在当前 DSH profile 的「设置 → 模型」添加 Fireworks，配置自己的凭据并选择模型。用真实 DSH 会话跑留出的验收样本，再决定是否推荐为日常路由。
