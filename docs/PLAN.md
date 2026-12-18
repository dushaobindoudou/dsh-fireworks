# dsh-fireworks 模型工作台

`dsh-fireworks` 是独立的 npm 包和 DSH bundle，面向需要用自己的 Fireworks 账号选型、验证和部署模型的开发者。

## 已交付（0.2.0）

- CLI、Skill 与 DSH Web 工作台共用同一套评测流程和本地工作区。
- 工作台覆盖概览、对比、样本、报告、接入五个页签，注册 `main`、`settings.section`、`sidebar.panellist`。
- 对比先预览请求数与输出预算，确认后在宿主后台运行并轮询进度；缺 Key 时可预览、浏览与导出报告。
- 8 个 Agent 工具复用同一 Remote；报告不保存样本原文。
- 详细架构与验证方法见 [WORKBENCH.md](WORKBENCH.md)。

## 交付顺序

1. **可复跑的选型**。以有标签的 JSONL 样本比较 Fireworks 模型，记录逐条诊断、通过率、延迟和 token 用量。CLI 与 DSH Skill 共用评测流程。模型接入沿用 DSH 的原生配置。
2. **可视化接入与只读管理**。在 DSH 内连接账号、查看已有部署和状态、加入模型、试跑并查看用量。先验证目标 DSH 版本保存单条 provider 的接口和 Fireworks 凭据的权限范围。
3. **部署闭环**。生成计划、确认费用与目标、创建测试部署、恢复异步状态和回测，验收后由用户决定是否切换。
4. **微调闭环**。仅在基线不能满足已定义的验收目标时准备 SFT。使用 Fireworks 官方 Training API 和 Python SDK，保留训练与留出集的版本、作业 ID、checkpoint 和回测结果。

## 首个版本

- `evaluate` 使用用户提供的带标签 JSONL 运行一个或多个模型。逐条比较 JSON 值，忽略对象键顺序，保留数组顺序。记录样本文件 SHA-256、模型 ID、逐条状态、通过率、延迟和 token 用量。
- 风险控制来自评测输入。明确指定样本与模型，默认限制单次请求输出，无自动重试，执行前可预览请求数。报告只包含必要的诊断字段。
- npm 同时提供独立 CLI 与供 DSH 安装的 Skill。DSH 会话推理继续使用原生 Fireworks 路由。评测复用 Vercel [AI SDK Fireworks provider](https://ai-sdk.dev/providers/ai-sdk-providers/fireworks)。训练使用 [Fireworks 官方 SFT 配方](https://docs.fireworks.ai/fine-tuning/training-api/cookbook/sft)。
- 验收包括使用本地 mock 验证真实 SDK 调用、逐条评分和输出，随后安装 npm tarball 及 DSH bundle，验证 Skill 可见。真实账号试验使用非敏感样本和明确的模型及规模。

接口参考见 [DSH 模型配置](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/providers.md)、[Fireworks 部署 API](https://docs.fireworks.ai/api-reference/create-deployment)和 [Fireworks 训练后评估](https://docs.fireworks.ai/fine-tuning/evaluating-fine-tuned-models)。
