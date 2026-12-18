/**
 * dsh-fireworks — client half (web).
 *
 * The Fireworks Workbench panel: Overview / Compare / Datasets / Reports / Verify, mounted into the
 * host `main` slot with a 44px topbar and segmented tabs, exactly like the
 * DSH shell chrome (reference: dsh-jobs / dsh-douyin).
 *
 * Every number and row comes from the host `fireworks` Remote namespace — the
 * same home the agent tools write. No mock data, no hidden fallback: a failed
 * request renders as an error, an empty library renders as an empty state.
 *
 * Colors come exclusively from `--dsw-alias-*` tokens, so light/dark follows
 * the host theme. The official Fireworks indigo is used only for the brand
 * mark and a 2px hairline in the hero, never as a replacement for a token.
 */
window.__ModuleLoader__.load({
  id: 'dsh-fireworks',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    const React = require('react');
    const h = React.createElement;

    const NS = 'settings.fireworks';
    const PANEL_KEY = 'fireworks-workbench';
    const TAB_STORAGE_KEY = 'dsh-fireworks.tab.v1';
    const PANEL_STORAGE_KEY = 'dsh-fireworks.panel-selected.v1';
    const COMPARE_STORAGE_KEY = 'dsh-fireworks.compare.v1';

    /* ────────────────────────────────────────────────────────────────
     * Copy (zh default, en fallback through the host locale service)
     * ──────────────────────────────────────────────────────────────── */
    const DICTS = {
      zh: {
        tab: 'Fireworks 工作台',
        title: 'Fireworks 工作台',
        intro: '用自己的带标签样本比较 Fireworks 模型：先预览请求预算，再跑真实评测，最后在 DSH 里验证接入。数据全部留在本机工作目录。',
        workbench: 'Fireworks 工作台',
        navOverview: '概览',
        navCompare: '对比',
        navDatasets: '样本',
        navReports: '报告',
        navVerify: '接入',
        apiKey: 'API Key',
        keyReady: 'API Key 已就绪',
        keyMissing: '缺少 API Key',
        keyFromEnv: '来自环境变量',
        keyFromConfig: '来自插件配置',
        keyEnvHint: '在启动 DSH 的 Shell 里设置 {env}，再重启 dsh web。',
        workHome: '工作目录',
        keyEnv: 'API Key 环境变量',
        requests: '请求数',
        sdk: 'Fireworks SDK',
        samples: '样本',
        cases: '条样本',
        filesHint: '{files} 个文件 · {cases} 条样本',
        runs: '评测',
        latest: '最近',
        never: '还没有',
        refresh: '刷新',
        loading: '正在读取工作台…',
        loadError: '读取失败',
        callFailed: '请求失败',
        connectionNotReady: '连接服务尚未就绪',
        unexpectedResponse: '响应异常',
        retry: '重试',
        openWorkbench: '打开工作台',
        overviewTitle: '用你的样本，选对模型',
        overviewSub: '评测回答「哪个模型在我的任务上更靠谱」，接入验证回答「这个模型和凭据在 DSH 里能不能跑」。',
        newEval: '新建评测',
        viewReport: '查看报告',
        goVerify: '接入验证',
        workflow: '评测闭环',
        step1: '选样本',
        step1Hint: '带标签 JSONL，每行 id / input / expected',
        step2: '预览预算',
        step2Hint: '算请求数与输出上限，不花一次调用',
        step3: '跑对比',
        step3Hint: '逐条记录通过率、延迟与 token',
        step4: '复跑验收',
        step4Hint: '留出样本在真实 DSH 会话里验证',
        latestRun: '最近一次评测',
        bestModel: '最佳模型',
        meanPass: '平均通过率',
        requestErrors: '请求错误',
        noRuns: '还没有完成的评测',
        noRunsHint: '从「对比」页开始：选一个样本集和至少一个模型，先预览，再运行。',
        dataset: '样本集',
        datasetSelect: '样本集',
        datasetEmpty: '还没有可用的样本集',
        datasetEmptyHint: '在「样本」页新建，或把 JSONL 放到工作目录的 datasets/ 下。',
        datasetCount: '可用 {valid} / 共 {total}',
        valid: '可解析',
        invalid: '不可用',
        samplePreview: '样本预览',
        input: '输入 input',
        expected: '期望 expected',
        id: 'id',
        newDataset: '新建样本集',
        datasetName: '名称',
        datasetNamePlaceholder: '例如 tickets-v2',
        datasetContent: 'JSONL 内容',
        datasetHint: '每行一个 JSON 对象：唯一 id、字符串 input、JSON 类型的 expected。',
        save: '保存样本集',
        saved: '已保存',
        saveFailed: '保存失败',
        close: '关闭',
        models: '模型',
        modelsHint: '点选常用模型，或直接填入你账号可用的模型 ID。是否可调用以 Fireworks 返回为准。',
        customModel: '自定义模型 ID',
        addModel: '添加',
        remove: '移除',
        selectAtLeastOne: '至少选择一个模型',
        tooManyModels: '一次最多比较 8 个模型',
        outputBudget: '输出上限',
        outputBudgetUnit: 'tokens / 请求',
        requestCount: '{models} 模型 × {cases} 样本 = {requests} 次请求',
        startEval: '开始评测',
        previewOnly: '先预览，再运行',
        previewing: '预览中…',
        previewNote: '这里只统计请求数与输出上限，不产生任何 API 调用。',
        previewFailed: '预览失败',
        budgetCap: '预算上限',
        runNeedsKey: '缺少 API Key。可以预览；配置 Key 并重启 DSH 后才能运行。',
        confirmTitle: '确认评测参数',
        confirmBody: '将发出 {requests} 次请求，每次最多 {tokens} tokens。会产生 Fireworks 调用费用，报告只保存分数与用量，不保存样本原文。',
        confirmStart: '确认运行',
        cancel: '取消',
        running: '评测进行中',
        progressDone: '{done} / {total}',
        currentModel: '当前模型',
        cancelRun: '取消评测',
        cancelled: '评测已取消',
        runFailed: '评测失败',
        startFailed: '评测未启动',
        result: '评测结果',
        winner: '最佳',
        passRate: '通过率',
        latency: '平均延迟',
        tokensIn: '输入 tokens',
        tokensOut: '输出 tokens',
        errors: '请求错误',
        perCase: '逐条结果',
        passed: '通过',
        mismatch: '不匹配',
        requestError: '请求错误',
        noResults: '还没有结果',
        export: '导出',
        exportMd: 'Markdown',
        exportCsv: 'CSV',
        exportJson: 'JSON',
        exported: '已导出',
        exportFailed: '导出失败',
        reportId: '报告 ID',
        createdAt: '时间',
        openReport: '打开报告',
        reportTitle: '评测报告',
        reports: '报告',
        reportEmpty: '选一份报告查看逐条结果',
        reportEmptyHint: '左侧列出本机 runs/ 目录里的历史评测。',
        scorer: '评分口径',
        maxTokensLabel: '单条输出上限',
        datasetSha: '样本 sha256',
        verifyTitle: '接入验证',
        verifySub: '一条真实请求，证明模型 ID 与 API Key 在 DSH 宿主机上可用。验证通过后，到 设置 → 模型 → 添加供应商 选择 Fireworks 并填入自己的 Key。',
        prompt: '验证内容',
        promptPlaceholder: '例如：返回一个 JSON 对象 {"ok":true}',
        jsonMode: '要求只返回 JSON',
        send: '发送验证请求',
        verifying: '请求中…',
        verifyResult: '模型返回',
        verifyFailed: '验证失败',
        configureTitle: '接入 DSH',
        configureStep1: '设置 → 模型 → 添加模型供应商',
        configureStep2: '供应商选择 Fireworks，填入自己的 API Key',
        configureStep3: '给模型起名并选择模型 ID，保存后新建会话试跑',
        noKeyBanner: '未检测到 {env}。工作台仍可浏览样本与历史报告，但真实评测与验证需要它。',
        statusReady: '随时可用',
        statusNeedKey: '需 API Key',
        statusNeedRun: '需先有报告',
        settingsTitle: 'Fireworks 工作台',
        settingsIntro: '本机评测工作台：带标签样本、模型对比、报告导出与 DSH 接入验证。面板与 Agent 工具共用同一份数据。',
        refreshStatus: '刷新状态',
        capabilities: '能力目录',
        groupEvaluate: '评测层 · 本地样本与对比',
        groupAccess: '接入层 · DSH 模型与验证',
        openPanel: '打开工作台面板',
        runsTotal: '报告数',
        exportsTotal: '导出文件',
        keyMissingShort: '未配置',
        bySource: '来源',
        noData: '暂无数据',
        confirmDelete: '删除',
        emptyReportList: '还没有报告',
        settingsTab: 'Fireworks',
        capDatasetName: '样本集',
        capDatasetDesc: '带标签 JSONL：id / input / expected，工作台内可预览与新建。',
        capPreviewName: '请求预览',
        capPreviewDesc: '先算请求数、输出预算与样本哈希，不产生 API 调用。',
        capRunName: '多模型对比',
        capRunDesc: '每个样本 × 每个模型各请求一次，记录逐条结果、延迟与 token。',
        capReportName: '评测报告',
        capReportDesc: '通过率、请求错误、逐条矩阵，可导出 Markdown / CSV / JSON。',
        capVerifyName: '接入验证',
        capVerifyDesc: '单条真实请求：返回文本、延迟与 token，确认模型与凭据可用。',
        capSettingsName: 'DSH 模型配置',
        capSettingsDesc: '在 设置 → 模型 → 添加供应商 里选择 Fireworks，填入自己的 API Key。',
        capSkillName: '工作流 Skill',
        capSkillDesc: '对话里按同样的评测口径执行，报告与面板共用。',
        errDatasetRequired: '先选择一个样本集。',
        errDatasetNotFound: '找不到这个样本集。',
        errDatasetInvalid: '样本集无法解析。',
        errDatasetUnreadable: '样本集读不出来。',
        errModelsRequired: '至少选择一个模型，或填入自定义模型 ID。',
        errTooManyModels: '一次最多比较 8 个模型。',
        errModelInvalid: '模型 ID 过长。',
        errRunInProgress: '已有评测在跑，先等待或取消。',
        errKeyMissing: '缺少 FIREWORKS_API_KEY，请在启动 DSH 的 Shell 里设置后重启。',
        errRunCancelled: '评测已取消。',
        errRunFailed: '评测失败。',
        errRunNotFound: '这次运行不在内存中；已完成的报告在「报告」页。',
        errNoRunning: '当前没有正在跑的评测。',
        errRunIdMismatch: '运行 ID 与当前评测不一致。',
        errModelRequired: '先填入要验证的模型 ID。',
        errPromptRequired: '验证内容不能为空。',
        errPromptTooLong: '验证内容请控制在 4000 字符以内。',
        errUnknown: '操作失败。',

        eyebrow: 'Fireworks · DSH 工作台',
        agentEval: '让 Agent 评测',
        agentExplain: '让 Agent 解读',
        modelCount: '{models} 个模型',
        datasetListCount: '{count} 个 · {cases} 条样本',
        nameRequired: '请填写样本集名称',
        contentRequired: '样本内容为空',
        modelRequired: '请填写模型 ID',
        promptRequired: '请填写验证内容',
        previewLimit: '只显示前 {shown} 条，完整样本在工作目录 datasets/{name}。',
        emptyResponse: '（空返回）',
        copiedContent: '已复制返回内容',
        copyFailed: '复制失败',
        copy: '复制',
        sendAgain: '再发一次',
        runningToast: '评测运行中 · {requests} 次请求',
        defaultVerifyPrompt: '返回一个 JSON 对象 {"ok":true}，不要输出其他内容。',
        agentPromptStatus: '使用 fireworks-workbench：先调用 fireworks_workbench_status 看工作台状态。',
        agentPromptDataset: '样本集：{dataset}。',
        agentPromptNoDataset: '还没有样本集，先用 fireworks_dataset_save 建一个小的带标签 JSONL 样本集。',
        agentPromptNext: '然后调用 fireworks_evaluate 做一次预览（默认只预览，不发请求），汇报模型数、样本数、请求数和输出上限。等我确认后再真正执行，并解释最佳模型和失败样本。',
        agentPromptNoChat: '宿主没有提供对话入口，请在左侧新建会话后再试。',
      },
      en: {
        tab: 'Fireworks Workbench',
        title: 'Fireworks Workbench',
        intro: 'Compare Fireworks models on your own labelled samples: preview the request budget, run the real evaluation, then verify the model inside DSH. Everything stays in a local workbench home.',
        workbench: 'Fireworks Workbench',
        navOverview: 'Overview',
        navCompare: 'Compare',
        navDatasets: 'Datasets',
        navReports: 'Reports',
        navVerify: 'Verify',
        apiKey: 'API Key',
        keyReady: 'API key ready',
        keyMissing: 'API key missing',
        keyFromEnv: 'from environment',
        keyFromConfig: 'from plugin config',
        keyEnvHint: 'Set {env} in the shell that starts DSH, then restart dsh web.',
        workHome: 'Workbench home',
        keyEnv: 'API key env var',
        requests: 'Requests',
        sdk: 'Fireworks SDK',
        samples: 'Samples',
        cases: 'cases',
        filesHint: '{files} files · {cases} cases',
        runs: 'Runs',
        latest: 'Latest',
        never: 'none yet',
        refresh: 'Refresh',
        loading: 'Reading the workbench…',
        loadError: 'Load failed',
        callFailed: 'Request failed',
        connectionNotReady: 'Connection service is not ready',
        unexpectedResponse: 'Unexpected response',
        retry: 'Retry',
        openWorkbench: 'Open workbench',
        overviewTitle: 'Pick the model that fits your task',
        overviewSub: 'Evaluation answers “which model is reliable on my task”; verification answers “does this model and key run inside DSH”.',
        newEval: 'New evaluation',
        viewReport: 'View report',
        goVerify: 'Verify access',
        workflow: 'Evaluation loop',
        step1: 'Pick samples',
        step1Hint: 'Labelled JSONL with id / input / expected',
        step2: 'Preview budget',
        step2Hint: 'Requests and output cap, zero calls',
        step3: 'Run comparison',
        step3Hint: 'Pass rate, latency and tokens per case',
        step4: 'Re-run holdout',
        step4Hint: 'Verify the winner in a real DSH session',
        latestRun: 'Latest evaluation',
        bestModel: 'Best model',
        meanPass: 'Mean pass rate',
        requestErrors: 'Request errors',
        noRuns: 'No finished evaluation yet',
        noRunsHint: 'Start on Compare: pick one dataset and one model, preview first, then run.',
        dataset: 'Dataset',
        datasetSelect: 'Dataset',
        datasetEmpty: 'No usable dataset',
        datasetEmptyHint: 'Create one on Datasets, or put JSONL files under datasets/ in the workbench home.',
        datasetCount: '{valid} usable / {total} total',
        valid: 'usable',
        invalid: 'broken',
        samplePreview: 'Sample preview',
        input: 'input',
        expected: 'expected',
        id: 'id',
        newDataset: 'New dataset',
        datasetName: 'Name',
        datasetNamePlaceholder: 'e.g. tickets-v2',
        datasetContent: 'JSONL content',
        datasetHint: 'One JSON object per line: unique id, string input, JSON expected.',
        save: 'Save dataset',
        saved: 'Saved',
        saveFailed: 'Save failed',
        close: 'Close',
        models: 'Models',
        modelsHint: 'Pick from the common list or paste a model ID your account can call. The Fireworks response is the source of truth.',
        customModel: 'Custom model ID',
        addModel: 'Add',
        remove: 'Remove',
        selectAtLeastOne: 'Select at least one model',
        tooManyModels: 'At most 8 models per comparison',
        outputBudget: 'Output cap',
        outputBudgetUnit: 'tokens / request',
        requestCount: '{models} models × {cases} cases = {requests} requests',
        startEval: 'Start evaluation',
        previewOnly: 'Preview first, then run',
        previewing: 'Previewing…',
        previewNote: 'Only counts requests and output budget. No API call is made.',
        previewFailed: 'Preview failed',
        budgetCap: 'Budget cap',
        runNeedsKey: 'API Key missing. Preview works; configure the key and restart DSH to run.',
        confirmTitle: 'Confirm evaluation',
        confirmBody: 'This sends {requests} requests, each capped at {tokens} tokens. It costs Fireworks usage. The report keeps scores and usage, never the sample text.',
        confirmStart: 'Run now',
        cancel: 'Cancel',
        running: 'Evaluation running',
        progressDone: '{done} / {total}',
        currentModel: 'Current model',
        cancelRun: 'Cancel run',
        cancelled: 'Evaluation cancelled',
        runFailed: 'Evaluation failed',
        startFailed: 'Evaluation did not start',
        result: 'Results',
        winner: 'Best',
        passRate: 'Pass rate',
        latency: 'Mean latency',
        tokensIn: 'Input tokens',
        tokensOut: 'Output tokens',
        errors: 'Request errors',
        perCase: 'Per-case results',
        passed: 'passed',
        mismatch: 'mismatch',
        requestError: 'request error',
        noResults: 'No results yet',
        export: 'Export',
        exportMd: 'Markdown',
        exportCsv: 'CSV',
        exportJson: 'JSON',
        exported: 'Exported',
        exportFailed: 'Export failed',
        reportId: 'Report ID',
        createdAt: 'Time',
        openReport: 'Open report',
        reportTitle: 'Evaluation report',
        reports: 'Reports',
        reportEmpty: 'Select a report to see per-case scores',
        reportEmptyHint: 'The left list shows finished runs under runs/.',
        scorer: 'Scorer',
        maxTokensLabel: 'Max output',
        datasetSha: 'Dataset sha256',
        verifyTitle: 'Verify access',
        verifySub: 'One live request that proves the model ID and API key work on the DSH host. After that, add Fireworks under Settings → Models → Add provider.',
        prompt: 'Prompt',
        promptPlaceholder: 'e.g. Return a JSON object {"ok":true}',
        jsonMode: 'Require JSON only',
        send: 'Send verification',
        verifying: 'Sending…',
        verifyResult: 'Model output',
        verifyFailed: 'Verification failed',
        configureTitle: 'Connect to DSH',
        configureStep1: 'Settings → Models → Add model provider',
        configureStep2: 'Choose Fireworks and paste your API key',
        configureStep3: 'Name the model, choose its ID, then start a fresh session',
        noKeyBanner: '{env} is not set. You can still browse datasets and reports; live evaluation and verification need it.',
        statusReady: 'ready',
        statusNeedKey: 'API key required',
        statusNeedRun: 'report required',
        settingsTitle: 'Fireworks Workbench',
        settingsIntro: 'Local evaluation workbench: labelled samples, model comparison, report export and DSH access verification. The panel and agent tools share one home.',
        refreshStatus: 'Refresh status',
        capabilities: 'Capabilities',
        groupEvaluate: 'Evaluate · local samples & comparison',
        groupAccess: 'Access · DSH models & verification',
        openPanel: 'Open the workbench panel',
        runsTotal: 'Reports',
        exportsTotal: 'Exports',
        keyMissingShort: 'not set',
        bySource: 'source',
        noData: 'No data',
        confirmDelete: 'Delete',
        emptyReportList: 'No reports yet',
        settingsTab: 'Fireworks',
        capDatasetName: 'Datasets',
        capDatasetDesc: 'Labelled JSONL with id / input / expected; preview and create datasets in the workbench.',
        capPreviewName: 'Request preview',
        capPreviewDesc: 'Count requests, output budget and dataset hash without any API call.',
        capRunName: 'Model comparison',
        capRunDesc: 'One request per case per model, recording each result, latency and tokens.',
        capReportName: 'Evaluation reports',
        capReportDesc: 'Pass rate, request errors and a per-case matrix; export Markdown / CSV / JSON.',
        capVerifyName: 'Access verification',
        capVerifyDesc: 'One live request returning text, latency and tokens to confirm the model and credential.',
        capSettingsName: 'DSH model setup',
        capSettingsDesc: 'Choose Fireworks under Settings → Models → Add provider and paste your API key.',
        capSkillName: 'Workflow Skill',
        capSkillDesc: 'Run the same evaluation contract in chat; reports are shared with the panel.',
        errDatasetRequired: 'Choose a dataset first.',
        errDatasetNotFound: 'That dataset was not found.',
        errDatasetInvalid: 'The dataset could not be parsed.',
        errDatasetUnreadable: 'The dataset could not be read.',
        errModelsRequired: 'Choose at least one model, or enter a custom model ID.',
        errTooManyModels: 'Compare at most 8 models at a time.',
        errModelInvalid: 'The model ID is too long.',
        errRunInProgress: 'An evaluation is already running; wait or cancel it first.',
        errKeyMissing: 'FIREWORKS_API_KEY is missing. Set it in the shell that starts DSH, then restart.',
        errRunCancelled: 'The evaluation was cancelled.',
        errRunFailed: 'The evaluation failed.',
        errRunNotFound: 'This run is no longer in memory; finished reports are under Reports.',
        errNoRunning: 'No evaluation is running.',
        errRunIdMismatch: 'The run ID does not match the active evaluation.',
        errModelRequired: 'Enter the model ID to verify.',
        errPromptRequired: 'The verification prompt cannot be empty.',
        errPromptTooLong: 'Keep the verification prompt under 4000 characters.',
        errUnknown: 'The operation failed.',

        eyebrow: 'Fireworks · DSH Workbench',
        agentEval: 'Ask the agent to evaluate',
        agentExplain: 'Ask the agent to explain',
        modelCount: '{models} models',
        datasetListCount: '{count} datasets · {cases} cases',
        nameRequired: 'Enter a dataset name',
        contentRequired: 'Dataset content is empty',
        modelRequired: 'Enter a model ID',
        promptRequired: 'Enter a verification prompt',
        previewLimit: 'Showing the first {shown}; the full file is datasets/{name}.',
        emptyResponse: '(empty response)',
        copiedContent: 'Copied the response',
        copyFailed: 'Copy failed',
        copy: 'Copy',
        sendAgain: 'Send again',
        runningToast: 'Evaluation running · {requests} requests',
        defaultVerifyPrompt: 'Return one JSON object {"ok":true} and nothing else.',
        agentPromptStatus: 'Use fireworks-workbench: first call fireworks_workbench_status to inspect the workbench.',
        agentPromptDataset: 'Dataset: {dataset}.',
        agentPromptNoDataset: 'There is no dataset yet. Create a small labelled JSONL dataset with fireworks_dataset_save first.',
        agentPromptNext: 'Then call fireworks_evaluate for a preview (the default sends no requests), and report the model count, case count, request count and output budget. Wait for my confirmation before running, then explain the best model and failing cases.',
        agentPromptNoChat: 'The host did not provide a chat entry. Create a session in the sidebar and try again.',
      },
    };

    /* ────────────────────────────────────────────────────────────────
     * Styles — tokens only for chrome; flame gradient only as brand accent.
     * ──────────────────────────────────────────────────────────────── */
    const CSS = `
.fw-root{position:relative;flex:1;min-width:0;min-height:0;height:100%;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family,inherit);font-size:13px;-webkit-font-smoothing:antialiased}
.fw-root *{box-sizing:border-box}
.fw-root button,.fw-root input,.fw-root select,.fw-root textarea{font:inherit}
.fw-root :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.fw-topbar{position:relative;z-index:3;flex:none;height:44px;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);min-width:0}
.fw-brand{display:inline-flex;align-items:center;gap:8px;flex:none;font-size:13.5px;font-weight:600;letter-spacing:-.01em}
.fw-logo{display:inline-flex;align-items:center;justify-content:center;flex:none;background:#5019C5;color:#fff;box-shadow:inset 0 0 0 1px color-mix(in srgb,#fff 18%,transparent)}
.fw-logo svg{display:block}
.fw-spacer{flex:1;min-width:8px}
.fw-status{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11.5px;cursor:pointer;white-space:nowrap}
.fw-status:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.fw-dot{width:6px;height:6px;border-radius:50%;flex:none;background:var(--dsw-alias-label-tertiary,#9ca3af)}
.fw-dot.is-ok{background:var(--dsw-alias-state-success-primary,#16a34a)}
.fw-dot.is-warn{background:var(--dsw-alias-state-warn-primary,#d97706)}
.fw-dot.is-err{background:var(--dsw-alias-state-error-primary,#dc2626)}
.fw-tabs{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);flex:none;max-width:100%;overflow-x:auto;scrollbar-width:none}
.fw-tabs::-webkit-scrollbar{display:none}
.fw-tab{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background .12s,color .12s}
.fw-tab:hover{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.fw-tab.is-on{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1)}
.fw-tab .fw-count{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10px;font-variant-numeric:tabular-nums}
.fw-ghost{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:28px;padding:0 9px;border-radius:6px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;cursor:pointer;white-space:nowrap}
.fw-ghost:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.fw-main{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.fw-page{flex:1;min-height:0;overflow-y:auto;padding:18px 20px 32px}
.fw-inner{max-width:1160px;margin:0 auto;width:100%}
.fw-banner{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:12px;color:var(--dsw-alias-label-primary)}
.fw-banner.is-warn{color:var(--dsw-alias-state-warn-primary,#d97706)}
.fw-banner.is-err{color:var(--dsw-alias-state-error-primary,#dc2626)}
.fw-banner .fw-btn{height:24px;font-size:11px}
.fw-hero{position:relative;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;padding:22px 24px 20px;background:radial-gradient(120% 130% at 100% 0%,color-mix(in srgb,#5019c5 10%,transparent) 0%,transparent 58%),radial-gradient(110% 120% at 0% 100%,color-mix(in srgb,#7c4dff 8%,transparent) 0%,transparent 62%),var(--dsw-alias-bg-layer-1)}
.fw-hero:before{content:"";position:absolute;inset:0 0 auto 0;height:2px;background:linear-gradient(90deg,#5019c5,#7c4dff)}
.fw-hero-row{display:flex;align-items:flex-start;gap:24px;flex-wrap:wrap}
.fw-hero-copy{flex:1 1 420px;min-width:0}
.fw-eyebrow{display:inline-flex;align-items:center;gap:6px;height:20px;padding:0 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1));color:var(--dsw-alias-brand-primary);font-size:10.5px;font-weight:600;letter-spacing:.02em;margin-bottom:10px}
.fw-hero h1{margin:0 0 7px;font-size:22px;line-height:1.28;letter-spacing:-.02em;font-weight:650}
.fw-hero p{margin:0;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary);max-width:560px}
.fw-hero-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px}
.fw-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:10px;margin-top:14px}
.fw-tile{display:flex;flex-direction:column;gap:5px;padding:13px 15px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base)}
.fw-tile-k{font-size:11px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:5px}
.fw-tile-v{font-size:19px;font-weight:650;letter-spacing:-.01em;font-variant-numeric:tabular-nums;line-height:1.15}
.fw-tile-s{font-size:11px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}
.fw-sec{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:22px 0 10px;flex-wrap:wrap}
.fw-sec h2{margin:0;font-size:13px;font-weight:600}
.fw-sec .fw-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
.fw-card{display:flex;flex-direction:column;gap:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:16px}
.fw-card.is-flat{background:var(--dsw-alias-bg-base)}
.fw-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.fw-card-title{display:flex;flex-direction:column;gap:3px;min-width:0}
.fw-card-title b{font-size:13px;font-weight:600}
.fw-card-title span{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.fw-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:30px;padding:0 12px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12.5px;font-weight:500;cursor:pointer;white-space:nowrap;transition:background .12s,border-color .12s,opacity .12s}
.fw-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.fw-btn:disabled{opacity:.5;cursor:not-allowed}
.fw-btn.is-primary{background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary));border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff)}
.fw-btn.is-primary:hover:not(:disabled){filter:brightness(1.06)}
.fw-btn.is-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary)}
.fw-btn.is-ghost:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.fw-btn.is-sm{height:24px;padding:0 8px;font-size:11.5px;border-radius:5px}
.fw-btn.is-danger{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 35%,var(--dsw-alias-border-l1))}
.fw-btn.is-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 10%,transparent)}
.fw-input,.fw-select,.fw-textarea{width:100%;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:12.5px;outline:none}
.fw-input,.fw-select{height:32px;padding:0 10px}
.fw-select{padding-right:26px;cursor:pointer}
.fw-textarea{padding:10px;line-height:1.65;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px}
.fw-input:focus,.fw-select:focus,.fw-textarea:focus{border-color:var(--dsw-alias-brand-primary)}
.fw-field{display:flex;flex-direction:column;gap:6px}
.fw-field label{font-size:11.5px;font-weight:500;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;justify-content:space-between;gap:8px}
.fw-field label > span:first-child{white-space:nowrap;flex:none}
.fw-field label .fw-hint{flex:1 1 auto;text-align:right}
.fw-field .fw-hint{font-size:11px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));line-height:1.5}
.fw-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.fw-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.fw-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:48px 24px;text-align:center;color:var(--dsw-alias-label-secondary)}
.fw-empty b{font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary)}
.fw-empty span{font-size:12.5px;line-height:1.6;max-width:390px}
.fw-empty .fw-btn{margin-top:4px}
.fw-chip{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;cursor:pointer;white-space:nowrap}
.fw-chip:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.fw-chip.is-on{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-primary);font-weight:500}
.fw-chip.is-static{cursor:default}
.fw-model-box{display:flex;flex-wrap:wrap;gap:6px;min-height:34px;align-items:center;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base)}
.fw-model-tag{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 7px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:11px;color:var(--dsw-alias-label-primary);max-width:100%}
.fw-model-tag span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fw-model-tag button{border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;padding:0;line-height:0}
.fw-model-tag button:hover{color:var(--dsw-alias-label-primary)}
.fw-catalog{display:flex;flex-wrap:wrap;gap:6px}
.fw-catalog .fw-chip{height:26px;font-size:11px}
.fw-table{width:100%;border-collapse:collapse;font-size:12.5px}
.fw-table th{text-align:left;padding:7px 9px;font-size:11px;font-weight:500;color:var(--dsw-alias-label-secondary);border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
.fw-table td{padding:9px;border-bottom:1px solid var(--dsw-alias-border-l1);vertical-align:middle}
.fw-table tr:hover td{background:var(--dsw-alias-interactive-bg-hover)}
.fw-table .fw-num{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.fw-table .fw-model-cell{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;word-break:break-all}
.fw-bar{position:relative;height:6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;min-width:70px}
.fw-bar i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:var(--dsw-alias-state-success-primary,#16a34a)}
.fw-bar.is-warn i{background:var(--dsw-alias-state-warn-primary,#d97706)}
.fw-bar.is-bad i{background:var(--dsw-alias-state-error-primary,#dc2626)}
.fw-pass{display:flex;align-items:center;gap:8px}
.fw-pass b{font-size:14px;font-variant-numeric:tabular-nums;font-weight:650;min-width:44px}
.fw-rate{font-size:14px;font-variant-numeric:tabular-nums;font-weight:650}
.fw-rate.is-warn{color:var(--dsw-alias-state-warn-primary,#d97706)}
.fw-rate.is-bad{color:var(--dsw-alias-state-error-primary,#dc2626)}
.fw-rate.is-best{color:var(--dsw-alias-state-success-primary,#16a34a)}
.fw-runbar{display:flex;flex-direction:column;gap:7px;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base)}
.fw-runbar-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.fw-runbar-head b{font-size:12.5px}
.fw-progress{height:6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
.fw-progress i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#5019c5,#7c4dff);transition:width .3s ease}
.fw-runmeta{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.fw-result-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:20px 0 10px}
.fw-result-head h2{margin:0;font-size:13.5px;font-weight:600}
.fw-result-grid{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.fw-result-card{display:flex;flex-direction:column;gap:9px;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.fw-result-card.is-best{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 4%,var(--dsw-alias-bg-layer-1))}
.fw-result-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.fw-result-model{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;font-weight:600;word-break:break-all;line-height:1.45}
.fw-badge{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:999px;font-size:10.5px;white-space:nowrap;border:1px solid transparent}
.fw-badge.is-best{color:var(--dsw-alias-state-success-primary,#16a34a);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 30%,transparent)}
.fw-badge.is-ok{color:var(--dsw-alias-state-success-primary,#16a34a);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 10%,transparent)}
.fw-badge.is-warn{color:var(--dsw-alias-state-warn-primary,#d97706);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d97706) 12%,transparent)}
.fw-badge.is-err{color:var(--dsw-alias-state-error-primary,#dc2626);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 12%,transparent)}
.fw-badge.is-muted{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.fw-metrics{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.fw-metrics b{color:var(--dsw-alias-label-primary);font-weight:600}
.fw-matrix-wrap{overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);max-height:420px}
.fw-matrix{width:100%;border-collapse:separate;border-spacing:0;font-size:12px;min-width:460px}
.fw-matrix th{position:sticky;top:0;z-index:2;background:var(--dsw-alias-bg-layer-1);text-align:left;padding:8px 10px;font-size:11px;font-weight:500;color:var(--dsw-alias-label-secondary);border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
.fw-matrix th:first-child{left:0;z-index:3}
.fw-matrix td{padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);text-align:center;font-variant-numeric:tabular-nums}
.fw-matrix td:first-child{position:sticky;left:0;z-index:1;background:var(--dsw-alias-bg-base);text-align:left;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px}
.fw-matrix tr:last-child td{border-bottom:0}
.fw-cell{display:inline-flex;align-items:center;justify-content:center;width:34px;height:22px;border-radius:5px;font-size:11px;font-weight:600}
.fw-cell.is-pass{color:var(--dsw-alias-state-success-primary,#16a34a);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#16a34a) 12%,transparent)}
.fw-cell.is-mismatch{color:var(--dsw-alias-state-warn-primary,#d97706);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d97706) 13%,transparent)}
.fw-cell.is-error{color:var(--dsw-alias-state-error-primary,#dc2626);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 12%,transparent)}
.fw-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
.fw-step{display:flex;gap:9px;padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base)}
.fw-step b{display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10.5px;flex:none;font-variant-numeric:tabular-nums}
.fw-step div{display:flex;flex-direction:column;gap:2px;min-width:0}
.fw-step strong{font-size:11.5px;font-weight:600}
.fw-step span{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.45}
.fw-split{flex:1;min-height:0;display:flex;overflow:hidden}
.fw-list-pane{width:330px;min-width:250px;max-width:42%;flex:none;border-right:1px solid var(--dsw-alias-border-l1);overflow-y:auto;background:var(--dsw-alias-bg-base)}
.fw-detail-pane{flex:1;min-width:0;overflow-y:auto;padding:18px 20px 28px}
.fw-run-row{display:flex;flex-direction:column;gap:3px;padding:11px 14px;border-bottom:1px solid var(--dsw-alias-border-l1);border-left:2px solid transparent;cursor:pointer}
.fw-run-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.fw-run-row.is-on{background:var(--dsw-alias-bg-layer-1);border-left-color:var(--dsw-alias-brand-primary)}
.fw-run-row b{font-size:11.5px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fw-run-row span{font-size:11px;color:var(--dsw-alias-label-secondary);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.fw-run-row em{font-style:normal;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.fw-report-table{table-layout:fixed}
.fw-report-table td:nth-child(1),.fw-report-table th:nth-child(1){width:34%}
.fw-report-table td:nth-child(2),.fw-report-table th:nth-child(2){width:12%}
.fw-report-table td:nth-child(3),.fw-report-table th:nth-child(3){width:16%}
.fw-report-table td:nth-child(4),.fw-report-table th:nth-child(4){width:13%}
.fw-report-table td:nth-child(5),.fw-report-table th:nth-child(5){width:13%}
.fw-report-table td:nth-child(6),.fw-report-table th:nth-child(6){width:12%}
.fw-run-row .fw-run-best{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:150px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.fw-modal-mask{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(0,0,0,.42)}
.fw-modal{width:min(560px,100%);max-height:min(86vh,780px);display:flex;flex-direction:column;border-radius:12px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 24px 60px rgba(0,0,0,.3);overflow:hidden}
.fw-modal.is-wide{width:min(760px,100%)}
.fw-modal-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.fw-modal-head b{font-size:13px;font-weight:600}
.fw-modal-body{padding:14px 16px 18px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;min-height:0}
.fw-modal-foot{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:11px 16px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.fw-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.fw-icon-btn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.fw-toast{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);z-index:9999;max-width:min(520px,90%);padding:8px 13px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);font-size:12px;box-shadow:0 10px 28px rgba(0,0,0,.2)}
.fw-toast.is-err{color:var(--dsw-alias-state-error-primary,#dc2626);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#dc2626) 35%,var(--dsw-alias-border-l1))}
.fw-key-box{display:flex;flex-direction:column;gap:6px;padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.fw-key-box code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);padding:1px 5px;border-radius:4px}
.fw-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 18px;font-size:11.5px}
.fw-kv div{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px solid var(--dsw-alias-border-l1);min-width:0}
.fw-kv span{color:var(--dsw-alias-label-secondary);white-space:nowrap}
.fw-kv b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right}
.fw-output{white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.6;padding:11px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);max-height:320px;overflow:auto}
.fw-code{white-space:pre-wrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.55;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:9px 10px;max-height:260px;overflow:auto}
.fw-cap-row{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1)}
.fw-cap-main{display:flex;flex-direction:column;gap:2px;min-width:0}
.fw-cap-main b{font-size:12px;font-weight:600}
.fw-cap-main span{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.fw-cap-main em{font-style:normal;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}
.fw-close{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.fw-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.fw-note{font-size:11px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));line-height:1.55}
.fw-divider{height:1px;background:var(--dsw-alias-border-l1);margin:2px 0}
@media (max-width:880px){
 .fw-topbar{gap:8px;padding:0 10px}
 .fw-brand .fw-brand-label{display:none}
}
@media (max-width:780px){
 .fw-split{flex-direction:column;overflow-y:auto}
 .fw-list-pane{width:100%;min-width:0;max-width:none;max-height:196px;border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}
 .fw-detail-pane{flex:none;overflow:visible;padding:14px 16px 24px}
 .fw-list-foot{display:none}
}
@media (max-width:600px){
 .fw-table th:nth-child(4),.fw-table td:nth-child(4),.fw-table th:nth-child(5),.fw-table td:nth-child(5){display:none}
}
@media (max-width:640px){
 .fw-status span{display:none}
 .fw-ghost span{display:none}
}
`;

    /* ────────────────────────────────────────────────────────────────
     * Icons — Lucide-style strokes, currentColor so tokens keep working.
     * ──────────────────────────────────────────────────────────────── */
    const ICONS = {
      overview: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
      compare: '<path d="M4 20V9"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20V7"/><path d="M2 20h20"/>',
      dataset: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
      report: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z"/><path d="M14 2.5V8h5.5"/><path d="M8.5 13h7"/><path d="M8.5 17h7"/><path d="M11 9H8.5"/>',
      verify: '<path d="M13 2 4.5 13.5h6L10 22l8.5-11.5h-6Z"/>',
      refresh: '<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.5 3.5V9H15"/>',
      play: '<path d="M6 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 6 4.5Z" fill="currentColor" stroke="none"/>',
      stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
      chat: '<path d="M20.5 14.5a2.5 2.5 0 0 1-2.5 2.5H8l-4.5 4V5A2.5 2.5 0 0 1 6 2.5h12a2.5 2.5 0 0 1 2.5 2.5Z"/><path d="M8.5 9h7"/><path d="M8.5 13h4.5"/>',
      plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/>',
      close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      arrow: '<path d="M5 12h13"/><path d="m13 6 6 6-6 6"/>',
      download: '<path d="M21 15.5v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M12 15V3"/>',
      copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5.5 15H4.8A2.3 2.3 0 0 1 2.5 12.7V5.3A2.3 2.3 0 0 1 4.8 3h7.4a2.3 2.3 0 0 1 2.3 2.3v.7"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/>',
      key: '<circle cx="8" cy="15" r="4.5"/><path d="m11.5 11.5 8-8"/><path d="m17 3 3 3"/><path d="m14.5 6.5 2.5 2.5"/>',
      folder: '<path d="M3 7.5A2 2 0 0 1 5 5.5h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
      flame: '<path d="M12 2c1.5 3.4 3.1 5 4.6 6.5A8.5 8.5 0 0 1 20 15a8 8 0 0 1-16 0c0-2.6 1.2-4.8 3-6.6.6-.6 1.3-1.4 2.1-2.6.3 1.4.9 2.4 1.7 3 .2-2 .2-4.4-1.8-7.2Z"/>',
      alert: '<path d="M12 2.5 22 20H2Z"/><path d="M12 8.5v4.5"/><path d="M12 16.5h.01"/>',
      spark: '<path d="M12 3l1.9 5.1a3 3 0 0 0 1.8 1.8L21 12l-5.3 2.1a3 3 0 0 0-1.8 1.8L12 21l-1.9-5.1a3 3 0 0 0-1.8-1.8L3 12l5.3-2.1a3 3 0 0 0 1.8-1.8Z"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16.5 9 5 9-5"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 0 4 18.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>',
    };

    const Icon = (name, size, extra) =>
      h('svg', {
        width: size === undefined ? 15 : size,
        height: size === undefined ? 15 : size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        className: 'fw-ic' + (extra ? ' ' + extra : ''),
        dangerouslySetInnerHTML: { __html: ICONS[name] || '' },
      });

    /** Flame mark: abstract spark, single gradient, no remote asset. */
    const BrandMark = ({ size }) => {
      const px = size === undefined ? 20 : size;
      return h('span', {
        className: 'fw-logo',
        style: { width: px, height: px, borderRadius: Math.max(5, Math.round(px * 0.28)) },
        'aria-hidden': 'true',
      },
        h('svg', { width: Math.round(px * 0.66), height: Math.round(px * 0.66), viewBox: '0 0 24 24' },
          h('path', {
            d: 'M14.8 5l-2.801 6.795L9.195 5H7.397l3.072 7.428a1.64 1.64 0 003.038.002L16.598 5H14.8zm1.196 10.352l5.124-5.244-.699-1.669-5.596 5.739a1.664 1.664 0 00-.343 1.807 1.642 1.642 0 001.516 1.012L16 17l8-.02-.699-1.669-7.303.041h-.002zM2.88 10.104l.699-1.669 5.596 5.739c.468.479.603 1.189.343 1.807a1.643 1.643 0 01-1.516 1.012l-8-.018-.002.002.699-1.669 7.303.042-5.122-5.246z',
            fill: 'currentColor',
          }),
        )
      );
    };

    const NAV = [
      { id: 'overview', key: 'navOverview', icon: 'overview' },
      { id: 'compare', key: 'navCompare', icon: 'compare' },
      { id: 'datasets', key: 'navDatasets', icon: 'dataset' },
      { id: 'reports', key: 'navReports', icon: 'report' },
      { id: 'verify', key: 'navVerify', icon: 'verify' },
    ];

    const MODELS_FALLBACK = [
      'accounts/fireworks/models/deepseek-v3p1',
      'accounts/fireworks/models/qwen3-235b-a22b',
    ];

    /* ────────────────────────────────────────────────────────────────
     * Small helpers
     * ──────────────────────────────────────────────────────────────── */
    const fmtTime = (ms) => {
      if (!ms) return '';
      const d = new Date(ms);
      const p = (n) => String(n).padStart(2, '0');
      return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
    };
    const fmtDay = (ms) => {
      if (!ms) return '';
      const d = new Date(ms);
      const p = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    };
    const fmtClock = (ms) => {
      if (!ms) return '';
      const d = new Date(ms);
      const p = (n) => String(n).padStart(2, '0');
      return `${p(d.getHours())}:${p(d.getMinutes())}`;
    };
    const fmtBytes = (n) => {
      const value = Number(n) || 0;
      if (value >= 1024 * 1024) return (value / 1024 / 1024).toFixed(1) + ' MB';
      if (value >= 1024) return (value / 1024).toFixed(1) + ' KB';
      return value + ' B';
    };
    const pct = (value) => Math.round((Number(value) || 0) * 100) + '%';
    const shortModel = (id) => String(id ?? '').split('/').pop() || String(id ?? '');
    const errText = (err) => String(err && err.message ? err.message : err);
    const rateTone = (value) => (value >= 0.8 ? '' : value >= 0.5 ? ' is-warn' : ' is-bad');

    const copyText = (text) => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
        return Promise.reject(new Error('clipboard unavailable'));
      } catch (err) { return Promise.reject(err); }
    };

    const resultTone = (status) => (status === 'passed' ? 'is-pass' : status === 'request_error' ? 'is-error' : 'is-mismatch');

    /* ────────────────────────────────────────────────────────────────
     * Panel
     * ──────────────────────────────────────────────────────────────── */
    let connectionSvc = null;
    let layoutSvc = null;
    let uiSvc = null;
    let eventSvc = null;

    const callRemote = async (method, request) => {
      if (connectionSvc === null) throw new Error('connection-not-ready');
      const envelope = await connectionSvc.rpc.call('/api', 'fireworks/' + method, {
        args: { request: request === undefined ? null : request },
      });
      if (envelope && envelope.ok === false) throw new Error(envelope.error?.message || 'call-failed');
      if (envelope && envelope.ok === true) return envelope.value;
      throw new Error('unexpected-response');
    };

    const subscribeChange = (cb) => {
      const svc = eventSvc;
      if (svc === null || typeof svc.$on !== 'function') return () => {};
      const off = svc.$on('fireworks/changed', (payload) => cb(payload));
      return typeof off === 'function' ? off : () => {};
    };

    const openChat = (prompt) => {
      const svc = uiSvc;
      if (svc === null || typeof svc.startSession !== 'function') return false;
      try {
        svc.startSession(undefined, { prompt, whenDraftExists: 'append' });
        return true;
      } catch (err) { return false; }
    };

    const openPanel = () => {
      if (layoutSvc !== null && typeof layoutSvc.selectPanel === 'function') {
        try { layoutSvc.selectPanel(PANEL_KEY); return; } catch (err) { /* fall through */ }
      }
    };

    const Modal = ({ title, onClose, children, foot, wide, closeLabel }) =>
      h('div', { className: 'fw-modal-mask', onClick: (e) => { e.stopPropagation(); } },
        h('div', { className: 'fw-modal' + (wide ? ' is-wide' : ''), role: 'dialog', 'aria-modal': 'true', onClick: (e) => e.stopPropagation() },
          h('div', { className: 'fw-modal-head' },
            h('b', null, title),
            h('button', { className: 'fw-icon-btn', onClick: onClose, title: closeLabel || 'Close', 'aria-label': closeLabel || 'Close' }, Icon('close', 15))),
          h('div', { className: 'fw-modal-body' }, children),
          foot ? h('div', { className: 'fw-modal-foot' }, foot) : null));

    const EmptyState = ({ title, hint, children }) =>
      h('div', { className: 'fw-empty' },
        h('b', null, title),
        h('span', null, hint),
        children || null);

    const StatTile = ({ label, value, hint, icon }) =>
      h('div', { className: 'fw-tile' },
        h('span', { className: 'fw-tile-k' }, icon ? Icon(icon, 12) : null, label),
        h('span', { className: 'fw-tile-v' }, value),
        hint ? h('span', { className: 'fw-tile-s' }, hint) : null);

    /** Interactive state for the compare form survives a tab switch. */
    const readCompareDraft = () => {
      try {
        const raw = window.sessionStorage.getItem(COMPARE_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        return {
          dataset: typeof parsed.dataset === 'string' ? parsed.dataset : '',
          models: Array.isArray(parsed.models) ? parsed.models.filter((m) => typeof m === 'string') : [],
          maxOutputTokens: Number(parsed.maxOutputTokens) || 256,
        };
      } catch (err) { return null; }
    };

    const saveCompareDraft = (draft) => {
      try { window.sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(draft)); } catch (err) { /* private mode */ }
    };

    /* ────────────────────────────────────────────────────────────────
     * Overview
     * ──────────────────────────────────────────────────────────────── */
    const OverviewTab = ({ t, status, datasets, reports, run, onGo, onChat }) => {
      const s = status || {};
      const keyReady = Boolean(s.key && s.key.present);
      const validDatasets = (datasets && datasets.datasets || []).filter((row) => row.valid);
      const latest = reports && reports.runs && reports.runs[0];
      const totalRuns = s.runs?.total ?? (reports?.total || 0);
      return h('div', { className: 'fw-page' }, h('div', { className: 'fw-inner' },
        h('div', { className: 'fw-hero' },
          h('div', { className: 'fw-hero-row' },
            h('div', { className: 'fw-hero-copy' },
              h('span', { className: 'fw-eyebrow' }, h(BrandMark, { size: 12 }), t('eyebrow')),
              h('h1', null, t('overviewTitle')),
              h('p', null, t('overviewSub')),
              h('div', { className: 'fw-hero-actions' },
                h('button', { className: 'fw-btn is-primary', onClick: () => onGo('compare') }, Icon('play', 13), t('newEval')),
                latest ? h('button', { className: 'fw-btn', onClick: () => onGo('reports') }, Icon('report', 13), t('viewReport')) : null,
                h('button', { className: 'fw-btn is-ghost', onClick: onChat }, Icon('chat', 13), t('agentEval'))))),
        h('div', { className: 'fw-tiles' },
          h(StatTile, { label: t('models'), value: String((s.models?.items || []).length || '—'), hint: 'Fireworks serverless', icon: 'layers' }),
          h(StatTile, { label: t('samples'), value: String(validDatasets.reduce((sum, row) => sum + (row.cases || 0), 0)), hint: t('datasetCount').replace('{valid}', String(validDatasets.length)).replace('{total}', String((datasets?.datasets || []).length)), icon: 'dataset' }),
          h(StatTile, { label: t('runs'), value: String(totalRuns), hint: latest ? `${t('latest')} ${fmtTime(latest.createdAt)}` : t('never'), icon: 'report' }),
          h(StatTile, { label: t('apiKey'), value: keyReady ? t('keyReady') : t('keyMissing'), hint: keyReady ? (s.key.source === 'env' ? t('keyFromEnv') : t('keyFromConfig')) : s.key?.env, icon: 'key' })),
        h('div', { className: 'fw-sec' }, h('h2', null, t('workflow')), h('span', { className: 'fw-meta' }, t('previewOnly'))),
        h('div', { className: 'fw-steps' },
          h('div', { className: 'fw-step' }, h('b', null, '1'), h('div', null, h('strong', null, t('step1')), h('span', null, t('step1Hint')))),
          h('div', { className: 'fw-step' }, h('b', null, '2'), h('div', null, h('strong', null, t('step2')), h('span', null, t('step2Hint')))),
          h('div', { className: 'fw-step' }, h('b', null, '3'), h('div', null, h('strong', null, t('step3')), h('span', null, t('step3Hint')))),
          h('div', { className: 'fw-step' }, h('b', null, '4'), h('div', null, h('strong', null, t('step4')), h('span', null, t('step4Hint'))))),
        run && run.status === 'running'
          ? h('div', { className: 'fw-card', style: { marginTop: 14 } },
              h('div', { className: 'fw-card-head' },
                h('div', { className: 'fw-card-title' }, h('b', null, t('running')), h('span', null, `${run.progress?.done || 0} / ${run.progress?.total || 0} · ${shortModel(run.progress?.model)}`)),
                h('button', { className: 'fw-btn is-sm', onClick: () => onGo('compare') }, t('navCompare'))),
              h('div', { className: 'fw-progress' }, h('i', { style: { width: (run.progress?.percent || 0) + '%' } })))
          : latest
            ? h('div', { className: 'fw-card', style: { marginTop: 14 } },
                h('div', { className: 'fw-card-head' },
                  h('div', { className: 'fw-card-title' },
                    h('b', null, t('latestRun')),
                    h('span', null, `${latest.dataset?.name || '—'} · ${t('modelCount').replace('{models}', String(latest.models?.length || 0))} · ${fmtDay(latest.createdAt)} ${fmtClock(latest.createdAt)}`)),
                  h('div', { className: 'fw-row' },
                    h('span', { className: 'fw-badge is-best' }, t('bestModel') + ' ' + shortModel(latest.bestModel?.model)),
                    h('span', { className: 'fw-badge is-muted' }, pct(latest.bestModel?.passRate)),
                    h('button', { className: 'fw-btn is-sm', onClick: () => onGo('reports') }, t('openReport')))),
                h('div', { className: 'fw-kv' },
                  h('div', null, h('span', null, t('bestModel')), h('b', null, shortModel(latest.bestModel?.model))),
                  h('div', null, h('span', null, t('meanPass')), h('b', null, pct(latest.meanPassRate))),
                  h('div', null, h('span', null, t('requestErrors')), h('b', null, String(latest.requestErrors)))),
                h('div', { className: 'fw-row' },
                  h('button', { className: 'fw-btn is-sm', onClick: () => onGo('reports') }, Icon('report', 12), t('reportTitle')),
                  h('button', { className: 'fw-btn is-sm is-ghost', onClick: () => onGo('datasets') }, Icon('dataset', 12), t('dataset'))))
            : h('div', { className: 'fw-card', style: { marginTop: 14 } },
                h(EmptyState, { title: t('noRuns'), hint: t('noRunsHint') },
                  h('button', { className: 'fw-btn is-primary', onClick: () => onGo('compare') }, Icon('play', 12), t('newEval')))))));
    };

    /* ────────────────────────────────────────────────────────────────
     * Compare
     * ──────────────────────────────────────────────────────────────── */
    const CompareTab = ({ t, status, datasets, run, lastReport, onStart, onPreview, onCancel, onExport, onToast, onGo }) => {
      const draft = readCompareDraft();
      const [dataset, setDataset] = React.useState(draft?.dataset || '');
      const [models, setModels] = React.useState(draft?.models || []);
      const [maxTokens, setMaxTokens] = React.useState(draft?.maxOutputTokens || 256);
      const [custom, setCustom] = React.useState('');
      const [confirm, setConfirm] = React.useState(false);
      const [preview, setPreview] = React.useState(null);
      const [previewing, setPreviewing] = React.useState(false);
      const [busy, setBusy] = React.useState(false);
      const keyReady = Boolean(status?.key?.present);
      const validDatasets = (datasets?.datasets || []).filter((row) => row.valid);
      const catalog = (status?.models?.items || []).map((item) => item.id);
      const available = catalog.length ? catalog : MODELS_FALLBACK;
      const datasetRow = validDatasets.find((row) => row.name === dataset) || null;
      const cases = datasetRow?.cases || 0;
      const requests = cases * models.length;

      React.useEffect(() => {
        if (!dataset && validDatasets.length) setDataset(validDatasets[0].name);
      }, [dataset, validDatasets.length]);

      React.useEffect(() => {
        if (!models.length) setModels(available.slice(0, 1));
      }, [models.length, available.join('|')]);

      React.useEffect(() => { saveCompareDraft({ dataset, models, maxOutputTokens: maxTokens }); }, [dataset, models, maxTokens]);

      const addModel = (id) => {
        const value = String(id || '').trim();
        if (!value) return;
        if (models.includes(value)) return;
        if (models.length >= 8) { onToast(t('tooManyModels'), true); return; }
        setModels([...models, value]);
      };
      const removeModel = (id) => setModels(models.filter((model) => model !== id));

      const openConfirm = async () => {
        setPreviewing(true);
        try {
          const value = await onPreview({ dataset, models, maxOutputTokens: maxTokens });
          if (value && value.error) { onToast(t('previewFailed') + '：' + errorText(t, value.error), true); return; }
          setPreview(value || null);
          setConfirm(true);
        } catch (err) {
          onToast(t('previewFailed') + '：' + errText(err), true);
        } finally { setPreviewing(false); }
      };

      const start = async () => {
        setConfirm(false);
        setBusy(true);
        try {
          await onStart({ dataset, models, maxOutputTokens: maxTokens });
        } finally { setBusy(false); }
      };

      const report = lastReport;
      const bestRate = report ? Math.max(...report.results.map((item) => item.passRate)) : 0;
      const caseIds = report ? [...new Set(report.results.flatMap((item) => item.cases.map((row) => row.id)))] : [];

      return h('div', { className: 'fw-page' }, h('div', { className: 'fw-inner' },
        h('div', { className: 'fw-card is-flat' },
          h('div', { className: 'fw-card-head' },
            h('div', { className: 'fw-card-title' },
              h('b', null, t('navCompare')),
              h('span', null, t('modelsHint'))),
            h('div', { className: 'fw-row' },
              h('button', { className: 'fw-ghost', onClick: () => onGo('datasets') }, Icon('dataset', 13), t('dataset')),
              keyReady ? h('span', { className: 'fw-badge is-ok' }, Icon('check', 10), t('keyReady')) : h('span', { className: 'fw-badge is-warn' }, Icon('key', 10), t('keyMissing')))),
          h('div', { className: 'fw-grid' },
            h('div', { className: 'fw-field' },
              h('label', null, h('span', null, t('datasetSelect')),
                h('span', { className: 'fw-hint' }, datasetRow ? `${datasetRow.cases} ${t('cases')}` : t('datasetEmpty'))),
              validDatasets.length
                ? h('select', { className: 'fw-select', value: dataset, onChange: (e) => setDataset(e.target.value) },
                    validDatasets.map((row) => h('option', { key: row.name, value: row.name }, `${row.name} · ${row.cases} ${t('cases')}`)))
                : h('div', { className: 'fw-row' },
                    h('button', { className: 'fw-btn is-sm', onClick: () => onGo('datasets') }, Icon('plus', 12), t('newDataset'))),
              h('span', { className: 'fw-hint' }, t('datasetHint'))),
            h('div', { className: 'fw-field' },
              h('label', null, h('span', null, t('outputBudget')), h('span', { className: 'fw-hint' }, t('outputBudgetUnit'))),
              h('input', {
                className: 'fw-input', type: 'number', min: 1, max: 4096, value: maxTokens,
                onChange: (e) => setMaxTokens(Math.min(4096, Math.max(1, Number(e.target.value) || 1))),
              }),
              h('span', { className: 'fw-hint' }, t('requestCount').replace('{models}', String(models.length)).replace('{cases}', String(cases)).replace('{requests}', String(requests))))),
          h('div', { className: 'fw-field' },
            h('label', null, h('span', null, t('models')),
              h('span', { className: 'fw-hint' }, `${models.length} / 8`)),
            h('div', { className: 'fw-model-box' },
              models.length
                ? models.map((id) => h('span', { className: 'fw-model-tag', key: id, title: id },
                    Icon('layers', 10), h('span', null, shortModel(id)),
                    h('button', { onClick: () => removeModel(id), title: t('remove') + ' ' + id, 'aria-label': t('remove') }, Icon('close', 10))))
                : h('span', { className: 'fw-hint', style: { padding: '0 4px' } }, t('selectAtLeastOne'))),
            h('div', { className: 'fw-catalog' },
              available.map((id) => h('button', {
                key: id, className: 'fw-chip' + (models.includes(id) ? ' is-on' : ''),
                onClick: () => (models.includes(id) ? removeModel(id) : addModel(id)), title: id,
              }, Icon(models.includes(id) ? 'check' : 'plus', 11), shortModel(id))))),
          h('div', { className: 'fw-row' },
            h('input', {
              className: 'fw-input', style: { flex: '1 1 280px', maxWidth: 420 }, value: custom,
              placeholder: t('customModel'), onChange: (e) => setCustom(e.target.value),
              onKeyDown: (e) => { if (e.key === 'Enter') { addModel(custom); setCustom(''); } },
            }),
            h('button', { className: 'fw-btn', onClick: () => { addModel(custom); setCustom(''); } }, Icon('plus', 12), t('addModel'))),
          h('div', { className: 'fw-row' },
            h('button', {
              className: 'fw-btn is-primary', disabled: !dataset || !models.length || Boolean(run && run.status === 'running') || busy || previewing,
              onClick: openConfirm,
            }, Icon('play', 13), previewing ? t('previewing') : t('startEval')),
            h('span', { className: 'fw-hint' }, t('previewOnly')))),

        run && run.status === 'running'
          ? h('div', { className: 'fw-runbar', style: { marginTop: 12 } },
              h('div', { className: 'fw-runbar-head' },
                h('b', null, t('running')),
                h('button', { className: 'fw-btn is-sm is-ghost', onClick: onCancel }, Icon('stop', 11), t('cancelRun'))),
              h('div', { className: 'fw-progress' }, h('i', { style: { width: (run.progress?.percent || 0) + '%' } })),
              h('div', { className: 'fw-runmeta' },
                h('span', null, t('progressDone').replace('{done}', String(run.progress?.done || 0)).replace('{total}', String(run.progress?.total || 0))),
                h('span', null, t('currentModel') + '：' + shortModel(run.progress?.model)),
                h('span', null, `${run.progress?.percent || 0}%`)))
          : null,

        run && run.status !== 'running' && run.status !== 'done'
          ? h('div', { className: 'fw-banner is-err', style: { marginTop: 12, borderRadius: 10, border: '1px solid var(--dsw-alias-border-l1)' } },
              Icon('alert', 13), ' ', run.status === 'cancelled' ? t('cancelled') : t('runFailed') + '：' + (errorText(t, run.error)))
          : null,

        report
          ? h('div', null,
              h('div', { className: 'fw-result-head' },
                h('h2', null, t('result'), ' · ', report.dataset?.name || ''),
                h('div', { className: 'fw-row' },
                  h('button', { className: 'fw-btn is-sm', onClick: () => onExport(report.id, 'markdown') }, Icon('download', 11), t('exportMd')),
                  h('button', { className: 'fw-btn is-sm', onClick: () => onExport(report.id, 'csv') }, Icon('download', 11), t('exportCsv')),
                  h('button', { className: 'fw-btn is-sm', onClick: () => onExport(report.id, 'json') }, Icon('download', 11), t('exportJson')))),
              h('div', { className: 'fw-result-grid' },
                report.results.map((item) => h('div', { key: item.model, className: 'fw-result-card' + (item.passRate === bestRate ? ' is-best' : '') },
                  h('div', { className: 'fw-result-top' },
                    h('span', { className: 'fw-result-model' }, item.model),
                    item.passRate === bestRate ? h('span', { className: 'fw-badge is-best' }, t('winner')) : null),
                  h('div', { className: 'fw-pass' },
                    h('b', null, pct(item.passRate)),
                    h('div', { className: 'fw-bar' + rateTone(item.passRate) }, h('i', { style: { width: pct(item.passRate) } }))),
                  h('div', { className: 'fw-metrics' },
                    h('span', null, t('latency') + ' ', h('b', null, item.meanLatencyMs + ' ms')),
                    h('span', null, t('tokensIn') + ' ', h('b', null, item.inputTokens ?? '—')),
                    h('span', null, t('tokensOut') + ' ', h('b', null, item.outputTokens ?? '—')),
                    h('span', null, t('errors') + ' ', h('b', null, String(item.requestErrors))))))),
              h('div', { className: 'fw-sec' }, h('h2', null, t('perCase')),
                h('span', { className: 'fw-meta' }, `${caseIds.length} ${t('cases')} · ${report.scorer || 'json-exact-v1'} · sha ${String(report.dataset?.sha256 || '').slice(0, 10)}…`)),
              h('div', { className: 'fw-matrix-wrap' },
                h('table', { className: 'fw-matrix' },
                  h('thead', null, h('tr', null,
                    h('th', null, 'id'),
                    report.results.map((item) => h('th', { key: item.model, title: item.model }, shortModel(item.model))))),
                  h('tbody', null, caseIds.map((caseId) => h('tr', { key: caseId },
                    h('td', null, caseId),
                    report.results.map((item) => {
                      const row = item.cases.find((c) => c.id === caseId);
                      const status = row ? row.status : 'missing';
                      const label = status === 'passed' ? '✓' : status === 'request_error' ? '!' : status === 'invalid_json' ? 'JSON' : '✗';
                      return h('td', { key: item.model, title: row ? `${status}${row.statusCode ? ' · ' + row.statusCode : ''} · ${row.latencyMs} ms` : 'missing' },
                        h('span', { className: 'fw-cell ' + resultTone(status) }, label));
                    })))))))
          : null,

        confirm
          ? h(Modal, {
              title: t('confirmTitle'), closeLabel: t('close'),
              onClose: () => setConfirm(false),
              foot: h(React.Fragment, null,
                h('button', { className: 'fw-btn', onClick: () => setConfirm(false) }, t('cancel')),
                h('button', { className: 'fw-btn is-primary', disabled: !keyReady || busy, onClick: start }, Icon('play', 12), t('confirmStart'))),
            },
            h('div', { className: 'fw-note' }, t('previewNote')),
            !keyReady ? h('div', { className: 'fw-banner is-warn', style: { borderRadius: 8 } }, Icon('key', 13), ' ', t('runNeedsKey')) : null,
            h('div', { className: 'fw-kv' },
              h('div', null, h('span', null, t('dataset')), h('b', null, preview?.dataset || dataset)),
              h('div', null, h('span', null, t('cases')), h('b', null, String(preview?.caseCount ?? cases))),
              h('div', null, h('span', null, t('models')), h('b', null, models.map(shortModel).join(' / '))),
              h('div', null, h('span', null, t('requests')), h('b', null, String(preview?.requests ?? requests))),
              h('div', null, h('span', null, t('maxTokensLabel')), h('b', null, `${maxTokens} tokens`)),
              h('div', null, h('span', null, t('budgetCap')), h('b', null, `${(preview?.requests ?? requests) * maxTokens} tokens`)),
              h('div', null, h('span', null, 'sha256'), h('b', { title: preview?.datasetSha256 || '' }, (preview?.datasetSha256 || '—').slice(0, 18) + '…')),
              h('div', null, h('span', null, t('scorer')), h('b', null, 'json-exact-v1'))))
          : null));
    };

    /* ────────────────────────────────────────────────────────────────
     * Datasets
     * ──────────────────────────────────────────────────────────────── */
    const DatasetsTab = ({ t, datasets, onReload, onChat, onToast, onGo }) => {
      const [preview, setPreview] = React.useState(null);
      const [creating, setCreating] = React.useState(false);
      const [name, setName] = React.useState('');
      const [content, setContent] = React.useState('');
      const [saving, setSaving] = React.useState(false);
      const [error, setError] = React.useState(null);
      const rows = (datasets && datasets.datasets) || [];

      const openPreview = async (row) => {
        try {
          const detail = await callRemote('dataset', { name: row.name, limit: 20 });
          if (detail.error) { onToast(errorText(t, detail.error), true); return; }
          setPreview(detail);
        } catch (err) { onToast(errText(err), true); }
      };

      const save = async () => {
        setError(null);
        if (!name.trim()) { setError(t('nameRequired')); return; }
        if (!content.trim()) { setError(t('contentRequired')); return; }
        setSaving(true);
        try {
          const result = await callRemote('saveDataset', { name, content });
          if (result.error) { setError(errorText(t, result.error)); return; }
          onToast(`${t('saved')}：${result.name} · ${result.cases} ${t('cases')}`);
          setCreating(false);
          setName('');
          setContent('');
          onReload();
        } catch (err) { setError(errText(err)); } finally { setSaving(false); }
      };

      return h('div', { className: 'fw-page' }, h('div', { className: 'fw-inner' },
        h('div', { className: 'fw-card-head', style: { marginBottom: 12 } },
          h('div', { className: 'fw-card-title' },
            h('b', null, t('dataset')),
            h('span', null, `${t('datasetListCount').replace('{count}', String(rows.length)).replace('{cases}', String(rows.filter((row) => row.valid).reduce((sum, row) => sum + (row.cases || 0), 0)))}${datasets?.dir ? ' · ' + datasets.dir : ''}`)),
          h('div', { className: 'fw-row' },
            h('button', { className: 'fw-btn', onClick: onReload }, Icon('refresh', 12), t('refresh')),
            h('button', { className: 'fw-btn is-primary', onClick: () => setCreating(true) }, Icon('plus', 12), t('newDataset')))),
        rows.length
          ? h('div', { className: 'fw-grid' },
              rows.map((row) => h('div', { key: row.name, className: 'fw-card' },
                h('div', { className: 'fw-card-head' },
                  h('div', { className: 'fw-card-title', style: { minWidth: 0 } },
                    h('b', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, row.name),
                    h('span', null, row.valid ? `${row.cases} ${t('cases')} · ${fmtBytes(row.bytes)} · ${fmtTime(row.mtime)}` : (row.error?.message || t('invalid')))),
                  row.valid ? h('span', { className: 'fw-badge is-ok' }, t('valid')) : h('span', { className: 'fw-badge is-err' }, t('invalid'))),
                row.valid ? h('div', { className: 'fw-code' },
                  (row.sample || []).slice(0, 2).map((item) => h('div', { key: item.id }, h('span', { style: { color: 'var(--dsw-alias-label-secondary)' } }, item.id + ' · '), item.input))) : null,
                h('div', { className: 'fw-row' },
                  h('button', { className: 'fw-btn is-sm', disabled: !row.valid, onClick: () => openPreview(row) }, Icon('search', 11), t('samplePreview')),
                  h('button', {
                    className: 'fw-btn is-sm is-primary', disabled: !row.valid,
                    onClick: () => { try { window.sessionStorage.setItem('dsh-fireworks.compare.v1', JSON.stringify({ dataset: row.name, models: [], maxOutputTokens: 256 })); } catch (err) { /* private */ } onGo('compare'); },
                  }, Icon('play', 11), t('startEval'))))))
          : h('div', { className: 'fw-card is-flat' }, h(EmptyState, { title: t('datasetEmpty'), hint: t('datasetEmptyHint') },
              h('button', { className: 'fw-btn is-primary', onClick: () => setCreating(true) }, Icon('plus', 12), t('newDataset')))),
        creating
          ? h(Modal, {
              title: t('newDataset'), closeLabel: t('close'),
              onClose: () => setCreating(false),
              wide: true,
              foot: h(React.Fragment, null,
                h('button', { className: 'fw-btn', onClick: () => setCreating(false) }, t('cancel')),
                h('button', { className: 'fw-btn is-primary', disabled: saving, onClick: save }, saving ? '…' : t('save'))),
            },
            error ? h('div', { className: 'fw-banner is-err', style: { borderRadius: 8, border: '1px solid var(--dsw-alias-border-l1)' } }, Icon('alert', 12), ' ', error) : null,
            h('div', { className: 'fw-field' },
              h('label', null, h('span', null, t('datasetName'))),
              h('input', { className: 'fw-input', value: name, placeholder: t('datasetNamePlaceholder'), onChange: (e) => setName(e.target.value) })),
            h('div', { className: 'fw-field' },
              h('label', null, h('span', null, t('datasetContent')), h('span', { className: 'fw-hint' }, t('datasetHint'))),
              h('textarea', {
                className: 'fw-textarea', rows: 12, value: content,
                placeholder: '{"id":"case-1","input":"…","expected":{"ok":true}}',
                onChange: (e) => setContent(e.target.value),
              })))
          : null,
        preview
          ? h(Modal, {
              title: t('samplePreview') + ' · ' + preview.name,
              onClose: () => setPreview(null),
              wide: true,
              foot: h('button', { className: 'fw-btn', onClick: () => setPreview(null) }, t('close')),
            },
            h('div', { className: 'fw-row' },
              h('span', { className: 'fw-badge is-muted' }, String(preview.cases) + ' ' + t('cases')),
              h('span', { className: 'fw-badge is-muted' }, 'sha ' + String(preview.sha256 || '').slice(0, 12) + '…')),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
              preview.rows.map((row) => h('div', { key: row.id, className: 'fw-card is-flat', style: { padding: 12 } },
                h('div', { className: 'fw-row', style: { justifyContent: 'space-between' } },
                  h('b', { style: { fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace', fontSize: 11.5 } }, row.id),
                  h('span', { className: 'fw-badge is-muted' }, 'JSON')),
                h('div', { className: 'fw-field' },
                  h('label', null, t('input')),
                  h('div', { className: 'fw-output' }, String(row.input))),
                h('div', { className: 'fw-field' },
                  h('label', null, t('expected')),
                  h('div', { className: 'fw-code' }, JSON.stringify(row.expected, null, 2)))))),
            h('div', { className: 'fw-note' }, preview.cases > preview.rows.length ? t('previewLimit').replace('{shown}', String(preview.rows.length)).replace('{name}', preview.name) : ''))
          : null));
    };

    /* ────────────────────────────────────────────────────────────────
     * Reports
     * ──────────────────────────────────────────────────────────────── */
    const ReportsTab = ({ t, reports, onReload, onExport, onChat }) => {
      const [selected, setSelected] = React.useState(null);
      const [report, setReport] = React.useState(null);
      const [loading, setLoading] = React.useState(false);
      const [error, setError] = React.useState(null);
      const rows = (reports && reports.runs) || [];

      React.useEffect(() => {
        if (selected || !rows.length) return;
        setSelected(rows[0].id);
      }, [rows.length]);

      React.useEffect(() => {
        if (!selected) { setReport(null); return; }
        let alive = true;
        setLoading(true);
        setError(null);
        callRemote('report', { id: selected })
          .then((value) => { if (!alive) return; if (value.error) setErrorerrorText(t, value.error); else setReport(value); })
          .catch((err) => { if (alive) setError(errText(err)); })
          .finally(() => { if (alive) setLoading(false); });
        return () => { alive = false; };
      }, [selected]);

      const caseIds = report ? [...new Set(report.results.flatMap((item) => item.cases.map((row) => row.id)))] : [];
      const bestRate = report ? Math.max(...report.results.map((item) => item.passRate)) : 0;

      if (!rows.length) {
        return h('div', { className: 'fw-page' }, h('div', { className: 'fw-inner' },
          h('div', { className: 'fw-card is-flat' },
            h('div', { className: 'fw-card-head' },
              h('div', { className: 'fw-card-title' }, h('b', null, t('reports')), h('span', null, t('noRunsHint'))),
              h('button', { className: 'fw-btn is-sm', onClick: onReload }, Icon('refresh', 11), t('refresh'))),
            h(EmptyState, { title: t('reportEmpty'), hint: t('reportEmptyHint') }))));
      }

      return h('div', { className: 'fw-split' },
        h('div', { className: 'fw-list-pane' },
          h('div', { className: 'fw-card-head', style: { padding: '10px 12px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } },
            h('div', { className: 'fw-card-title' }, h('b', null, t('reports')), h('span', null, `${rows.length} · ${reports?.dir || ''}`)),
            h('button', { className: 'fw-icon-btn', title: t('refresh'), onClick: onReload }, Icon('refresh', 14))),
          rows.length
            ? rows.map((row) => h('div', {
                key: row.id, className: 'fw-run-row' + (selected === row.id ? ' is-on' : ''),
                onClick: () => setSelected(row.id),
              },
                h('b', null, row.id),
                h('span', null, row.dataset?.name || '—',
                  h('span', { className: 'fw-badge is-muted' }, t('modelCount').replace('{models}', String(row.models?.length || 0))),
                  row.bestModel?.model ? h('span', { className: 'fw-run-best' }, shortModel(row.bestModel.model)) : null,
                  h('em', null, pct(row.bestModel?.passRate)),
                  h('span', null, fmtTime(row.createdAt)))))
            : h('div', { className: 'fw-empty', style: { padding: '40px 16px' } }, h('b', null, t('emptyReportList')), h('span', null, t('noRunsHint'))),
          rows.length ? h('div', { className: 'fw-list-foot', style: { padding: '10px 12px' } },
            h('button', { className: 'fw-btn is-sm is-ghost', onClick: onChat }, Icon('chat', 11), t('agentExplain'))) : null),
        h('div', { className: 'fw-detail-pane' },
          error ? h('div', { className: 'fw-banner is-err', style: { borderRadius: 8, border: '1px solid var(--dsw-alias-border-l1)' } }, Icon('alert', 12), ' ', error) : null,
          loading ? h('div', { className: 'fw-empty' }, h('span', null, t('loading'))) : null,
          !loading && !report ? h(EmptyState, { title: t('reportEmpty'), hint: t('reportEmptyHint') }) : null,
          report
            ? h('div', { className: 'fw-inner' },
                h('div', { className: 'fw-card-head' },
                  h('div', { className: 'fw-card-title' },
                    h('b', { style: { fontFamily: 'ui-monospace,SFMono-Regular,Menlo,monospace' } }, report.id),
                    h('span', null, `${report.dataset?.name || '—'} · ${fmtDay(report.createdAt)} ${fmtClock(report.createdAt)} · ${report.dataset?.caseCount} ${t('cases')}`)),
                  h('div', { className: 'fw-row' },
                    h('button', { className: 'fw-btn is-sm', onClick: () => onExport(report.id, 'markdown') }, Icon('download', 11), t('exportMd')),
                    h('button', { className: 'fw-btn is-sm', onClick: () => onExport(report.id, 'csv') }, Icon('download', 11), t('exportCsv')),
                    h('button', { className: 'fw-btn is-sm', onClick: () => onExport(report.id, 'json') }, Icon('download', 11), t('exportJson')))),
                h('div', { className: 'fw-kv', style: { marginTop: 12 } },
                  h('div', null, h('span', null, t('scorer')), h('b', null, report.scorer || 'json-exact-v1')),
                  h('div', null, h('span', null, t('datasetSha')), h('b', null, String(report.dataset?.sha256 || '').slice(0, 16) + '…')),
                  h('div', null, h('span', null, t('outputBudget')), h('b', null, `${report.maxOutputTokens} tokens`)),
                  h('div', null, h('span', null, t('requests')), h('b', null, String(report.requests)))),
                h('div', { className: 'fw-result-head' }, h('h2', null, t('result'))),
                h('table', { className: 'fw-table fw-report-table' },
                  h('thead', null, h('tr', null,
                    h('th', null, t('models')), h('th', null, t('passRate')), h('th', null, t('latency')),
                    h('th', null, t('tokensIn')), h('th', null, t('tokensOut')), h('th', null, t('errors')))),
                  h('tbody', null, report.results.map((item) => h('tr', { key: item.model },
                    h('td', { className: 'fw-model-cell', title: item.model }, h('b', null, shortModel(item.model)), item.passRate === bestRate ? h('span', { className: 'fw-badge is-best', style: { marginLeft: 6 } }, t('winner')) : null),
                    h('td', null, h('b', { className: 'fw-rate' + rateTone(item.passRate) }, pct(item.passRate))),
                    h('td', { className: 'fw-num' }, item.meanLatencyMs + ' ms'),
                    h('td', { className: 'fw-num' }, String(item.inputTokens ?? '—')),
                    h('td', { className: 'fw-num' }, String(item.outputTokens ?? '—')),
                    h('td', { className: 'fw-num' }, String(item.requestErrors))))),
                h('div', { className: 'fw-sec' }, h('h2', null, t('perCase')), h('span', { className: 'fw-meta' }, caseIds.length + ' ' + t('cases'))),
                h('div', { className: 'fw-matrix-wrap' },
                  h('table', { className: 'fw-matrix' },
                    h('thead', null, h('tr', null, h('th', null, 'id'),
                      report.results.map((item) => h('th', { key: item.model, title: item.model }, shortModel(item.model))))),
                    h('tbody', null, caseIds.map((caseId) => h('tr', { key: caseId },
                      h('td', null, caseId),
                      report.results.map((item) => {
                        const row = item.cases.find((c) => c.id === caseId);
                        const status = row ? row.status : 'missing';
                        return h('td', { key: item.model, title: row ? `${status} · ${row.latencyMs} ms` : 'missing' },
                          h('span', { className: 'fw-cell ' + resultTone(status) }, status === 'passed' ? '✓' : status === 'request_error' ? '!' : status === 'invalid_json' ? 'JSON' : '✗'));
                      }))))))))
            : null));
    };

    /* ────────────────────────────────────────────────────────────────
     * Verify
     * ──────────────────────────────────────────────────────────────── */
    const VerifyTab = ({ t, status, modelsCatalog, onToast }) => {
      const [model, setModel] = React.useState('');
      const [prompt, setPrompt] = React.useState('');
      const [json, setJson] = React.useState(true);
      const [maxTokens, setMaxTokens] = React.useState(256);
      const [busy, setBusy] = React.useState(false);
      const [result, setResult] = React.useState(null);
      const [error, setError] = React.useState(null);
      const keyReady = Boolean(status?.key?.present);
      const items = modelsCatalog || [];

      React.useEffect(() => {
        if (!model && items.length) setModel(items[0].id);
      }, [model, items.length]);

      const send = async () => {
        setError(null);
        setResult(null);
        if (!model.trim()) { setError(t('modelRequired')); return; }
        const promptText = prompt.trim() || t('defaultVerifyPrompt');
        setBusy(true);
        try {
          const value = await callRemote('verify', { model, prompt: promptText, maxOutputTokens: maxTokens, json });
          if (value.error) setErrorerrorText(t, value.error); else setResult(value);
        } catch (err) { setError(errText(err)); } finally { setBusy(false); }
      };

      return h('div', { className: 'fw-page' }, h('div', { className: 'fw-inner' },
        h('div', { className: 'fw-card' },
          h('div', { className: 'fw-card-head' },
            h('div', { className: 'fw-card-title' }, h('b', null, t('verifyTitle')), h('span', null, t('verifySub'))),
            keyReady ? h('span', { className: 'fw-badge is-ok' }, t('keyReady')) : h('span', { className: 'fw-badge is-warn' }, t('keyMissing'))),
          h('div', { className: 'fw-field' },
            h('label', null, h('span', null, t('models'))),
            h('select', { className: 'fw-select', value: model, onChange: (e) => setModel(e.target.value) },
              items.map((item) => h('option', { key: item.id, value: item.id }, `${item.label} · ${item.id}`))),
            h('span', { className: 'fw-hint' }, t('modelsHint'))),
          h('div', { className: 'fw-field' },
            h('label', null, h('span', null, t('prompt'))),
            h('textarea', { className: 'fw-textarea', rows: 4, value: prompt, onChange: (e) => setPrompt(e.target.value), placeholder: t('defaultVerifyPrompt') })),
          h('div', { className: 'fw-row' },
            h('label', { className: 'fw-chip' + (json ? ' is-on' : ''), onClick: () => setJson(!json) },
              Icon(json ? 'check' : 'spark', 11), t('jsonMode')),
            h('span', { className: 'fw-hint' }, t('outputBudget')),
            h('input', { className: 'fw-input', style: { width: 96 }, type: 'number', min: 1, max: 1024, value: maxTokens, onChange: (e) => setMaxTokens(Math.min(1024, Math.max(1, Number(e.target.value) || 1))) }),
            h('button', { className: 'fw-btn is-primary', disabled: busy || !keyReady, onClick: send },
              Icon('verify', 13), busy ? t('verifying') : t('send')))),
        error ? h('div', { className: 'fw-banner is-err', style: { marginTop: 12, borderRadius: 10, border: '1px solid var(--dsw-alias-border-l1)' } }, Icon('alert', 13), ' ', t('verifyFailed') + '：' + error) : null,
        result
          ? h('div', { className: 'fw-card', style: { marginTop: 12 } },
              h('div', { className: 'fw-card-head' },
                h('div', { className: 'fw-card-title' }, h('b', null, t('verifyResult')), h('span', null, `${result.model} · ${result.latencyMs} ms`)),
                h('div', { className: 'fw-row' },
                  h('span', { className: 'fw-badge is-ok' }, Icon('check', 10), (result.finishReason || 'stop')),
                  h('span', { className: 'fw-badge is-muted' }, `in ${result.inputTokens ?? '—'} / out ${result.outputTokens ?? '—'}`))),
              h('div', { className: 'fw-output' }, result.text || t('emptyResponse')),
              result.error ? null : h('div', { className: 'fw-row' },
                h('button', { className: 'fw-btn is-sm', onClick: () => copyText(result.text || '').then(() => onToast(t('copiedContent'))).catch(() => onToast(t('copyFailed'), true)) }, Icon('copy', 11), t('copy')),
                h('button', { className: 'fw-btn is-sm is-ghost', onClick: () => send() }, Icon('refresh', 11), t('sendAgain'))))
          : null,
        h('div', { className: 'fw-sec' }, h('h2', null, t('configureTitle'))),
        h('div', { className: 'fw-card is-flat' },
          h('div', { className: 'fw-steps' },
            h('div', { className: 'fw-step' }, h('b', null, '1'), h('div', null, h('strong', null, t('configureStep1')))),
            h('div', { className: 'fw-step' }, h('b', null, '2'), h('div', null, h('strong', null, t('configureStep2')))),
            h('div', { className: 'fw-step' }, h('b', null, '3'), h('div', null, h('strong', null, t('configureStep3'))))))));
    };

    /* ────────────────────────────────────────────────────────────────
     * Settings page
     * ──────────────────────────────────────────────────────────────── */
    const CAP_LABEL = {
      dataset: { name: 'capDatasetName', desc: 'capDatasetDesc' },
      preview: { name: 'capPreviewName', desc: 'capPreviewDesc' },
      run: { name: 'capRunName', desc: 'capRunDesc' },
      report: { name: 'capReportName', desc: 'capReportDesc' },
      verify: { name: 'capVerifyName', desc: 'capVerifyDesc' },
      settings: { name: 'capSettingsName', desc: 'capSettingsDesc' },
      skill: { name: 'capSkillName', desc: 'capSkillDesc' },
    };
    const capText = (t, item, field) => {
      const keys = CAP_LABEL[item.id];
      return keys && keys[field] ? t(keys[field]) : item[field];
    };

    const SettingsPage = ({ t, close }) => {
      const [status, setStatus] = React.useState(null);
      const [caps, setCaps] = React.useState(null);
      const [loading, setLoading] = React.useState(true);
      const [error, setError] = React.useState(null);

      const load = React.useCallback(async () => {
        setLoading(true);
        try {
          const [s, c] = await Promise.all([callRemote('status'), callRemote('capabilities')]);
          setStatus(s);
          setCaps(c);
          setError(null);
        } catch (err) { setError(errText(err)); } finally { setLoading(false); }
      }, []);
      React.useEffect(() => { load(); }, [load]);

      const s = status || {};
      const keyOk = Boolean(s.key && s.key.present);
      const items = caps?.items || [];
      const groups = [
        { id: 'evaluate', label: t('groupEvaluate') },
        { id: 'access', label: t('groupAccess') },
      ];
      const tone = (needs) => (needs === 'key' && !keyOk ? 'is-warn' : 'is-muted');
      const needLabel = (needs) => (needs === 'none' ? t('statusReady') : needs === 'key' ? (keyOk ? t('statusReady') : t('statusNeedKey')) : t('statusNeedRun'));

      return h('div', { className: 'fw-root', style: { height: 'auto', minHeight: '100%' } },
        h('div', { className: 'fw-page', style: { paddingTop: 16 } }, h('div', { style: { maxWidth: 760 } },
          h('div', { className: 'fw-card-head' },
            h('div', { className: 'fw-card-title' }, h('b', { style: { fontSize: 15 } }, t('settingsTitle')), h('span', null, t('settingsIntro'))),
            h('div', { className: 'fw-row' },
              h('button', { className: 'fw-btn is-sm', onClick: load, disabled: loading }, Icon('refresh', 11), t('refreshStatus')),
              h('button', { className: 'fw-btn is-sm is-primary', onClick: openPanel }, Icon('arrow', 11), t('openPanel')))),
          error ? h('div', { className: 'fw-banner is-err', style: { marginTop: 10, borderRadius: 8, border: '1px solid var(--dsw-alias-border-l1)' } }, Icon('alert', 12), ' ', error) : null,
          loading && !status ? h('div', { className: 'fw-empty' }, h('span', null, t('loading'))) : null,
          status ? h(React.Fragment, null,
            h('div', { className: 'fw-tiles', style: { marginTop: 12 } },
              h(StatTile, { label: t('apiKey'), value: keyOk ? t('keyReady') : t('keyMissing'), hint: keyOk ? (s.key.source === 'env' ? t('keyFromEnv') : t('keyFromConfig')) : s.key?.env, icon: 'key' }),
              h(StatTile, { label: t('samples'), value: String(s.datasets?.valid ?? 0), hint: t('filesHint').replace('{files}', String(s.datasets?.total ?? 0)).replace('{cases}', String(s.datasets?.cases ?? 0)), icon: 'dataset' }),
              h(StatTile, { label: t('runsTotal'), value: String(s.runs?.total ?? 0), hint: s.runs?.latest ? fmtTime(s.runs.latest.createdAt) : t('never'), icon: 'report' }),
              h(StatTile, { label: t('exportsTotal'), value: String(s.exports?.total ?? 0), hint: s.exports?.latest?.name || t('noData'), icon: 'download' })),
            h('div', { className: 'fw-sec' }, h('h2', null, t('capabilities'))),
            groups.map((group) => h('div', { key: group.id, style: { marginBottom: 12 } },
              h('div', { className: 'fw-meta', style: { marginBottom: 6, fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' } }, group.label),
              h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                items.filter((item) => item.group === group.id).map((item) => h('div', { key: item.id, className: 'fw-cap-row' },
                  h('div', { className: 'fw-cap-main' },
                    h('b', null, capText(t, item, 'name')),
                    h('span', null, capText(t, item, 'desc')),
                    item.tool ? h('em', null, item.tool) : null),
                  h('span', { className: 'fw-badge ' + tone(item.needs) }, needLabel(item.needs))))))),
            h('div', { className: 'fw-kv', style: { marginTop: 16 } },
              h('div', null, h('span', null, t('workHome')), h('b', { title: s.home }, s.home)),
              h('div', null, h('span', null, t('sdk')), h('b', null, s.sdk?.version || '—')),
              h('div', null, h('span', null, t('keyEnv')), h('b', null, s.key?.env || 'FIREWORKS_API_KEY'))),
            h('div', { className: 'fw-note', style: { marginTop: 10 } }, t('settingsIntro')))
          : null)));
    };

    /* ────────────────────────────────────────────────────────────────
     * Workbench shell
     * ──────────────────────────────────────────────────────────────── */
    const ERROR_KEY = {
      DATASET_REQUIRED: 'errDatasetRequired',
      DATASET_NOT_FOUND: 'errDatasetNotFound',
      DATASET_INVALID: 'errDatasetInvalid',
      DATASET_UNREADABLE: 'errDatasetUnreadable',
      MODELS_REQUIRED: 'errModelsRequired',
      TOO_MANY_MODELS: 'errTooManyModels',
      MODEL_INVALID: 'errModelInvalid',
      RUN_IN_PROGRESS: 'errRunInProgress',
      KEY_MISSING: 'errKeyMissing',
      RUN_CANCELLED: 'errRunCancelled',
      RUN_FAILED: 'errRunFailed',
      RUN_NOT_FOUND: 'errRunNotFound',
      NO_RUNNING_EVALUATION: 'errNoRunning',
      RUN_ID_MISMATCH: 'errRunIdMismatch',
      MODEL_REQUIRED: 'errModelRequired',
      PROMPT_REQUIRED: 'errPromptRequired',
      PROMPT_TOO_LONG: 'errPromptTooLong',
    };
    const errorText = (t, error) => {
      const key = error && ERROR_KEY[error.code];
      if (key) return t(key);
      return String((error && (error.message || error.code)) || t('errUnknown'));
    };

    const WorkbenchPanel = ({ t }) => {
      const initialTab = () => {
        try {
          const saved = window.sessionStorage.getItem(TAB_STORAGE_KEY);
          if (saved && NAV.some((item) => item.id === saved)) return saved;
        } catch (err) { /* private mode */ }
        return 'overview';
      };
      const [tab, setTabState] = React.useState(initialTab);
      const [status, setStatus] = React.useState(null);
      const [datasets, setDatasets] = React.useState(null);
      const [reports, setReports] = React.useState(null);
      const [run, setRun] = React.useState(null);
      const [lastReport, setLastReport] = React.useState(null);
      const [loading, setLoading] = React.useState(true);
      const [error, setError] = React.useState(null);
      const [toast, setToast] = React.useState(null);

      const setTab = React.useCallback((id) => {
        setTabState(id);
        try { window.sessionStorage.setItem(TAB_STORAGE_KEY, id); } catch (err) { /* private */ }
      }, []);

      const showToast = React.useCallback((text, isErr) => {
        setToast({ text, err: Boolean(isErr) });
        setTimeout(() => setToast((cur) => (cur && cur.text === text ? null : cur)), 3400);
      }, []);

      const loadAll = React.useCallback(async () => {
        try {
          const [s, d, r] = await Promise.all([
            callRemote('status'),
            callRemote('datasets'),
            callRemote('runs', { limit: 30 }),
          ]);
          setStatus(s);
          setDatasets(d);
          setReports(r);
          if (s.running && s.running.status === 'running') {
            setRun((cur) => cur || { id: s.running.id, status: 'running', progress: s.running.progress });
          }
          setError(null);
        } catch (err) {
          setError(errText(err));
        } finally {
          setLoading(false);
        }
      }, []);

      const reloadDatasets = React.useCallback(async () => {
        try { setDatasets(await callRemote('datasets')); } catch (err) { showToast(errText(err), true); }
      }, [showToast]);

      const reloadReports = React.useCallback(async () => {
        try { setReports(await callRemote('runs', { limit: 30 })); } catch (err) { showToast(errText(err), true); }
      }, [showToast]);

      React.useEffect(() => { loadAll(); }, [loadAll]);

      React.useEffect(() => {
        const off = subscribeChange(() => { loadAll(); });
        const onFocus = () => { loadAll(); };
        window.addEventListener('focus', onFocus);
        document.addEventListener('visibilitychange', onFocus);
        return () => {
          off();
          window.removeEventListener('focus', onFocus);
          document.removeEventListener('visibilitychange', onFocus);
        };
      }, [loadAll]);

      const runId = run?.id;
      const runState = run?.status;
      React.useEffect(() => {
        if (!runId || runState !== 'running') return undefined;
        let alive = true;
        const tick = async () => {
          try {
            const value = await callRemote('runStatus', { id: runId });
            if (!alive) return;
            if (value.error) { setRun((cur) => ({ ...(cur || {}), id: runId, status: 'failed', error: value.error })); return; }
            setRun(value);
            if (value.status !== 'running') {
              await reloadReports();
              await loadAll();
              if (value.status === 'done') {
                const full = await callRemote('report', { id: runId });
                if (alive && !full.error) setLastReport(full);
                if (alive) showToast(t('result') + '：' + pct(value.summary?.best?.passRate));
              }
            }
          } catch (err) {
            if (alive) showToast(errText(err), true);
          }
        };
        const timer = setInterval(tick, 1400);
        tick();
        return () => { alive = false; clearInterval(timer); };
      }, [runId, runState, loadAll, reloadReports, showToast, t]);

      const previewRun = React.useCallback(async (form) => {
        try { return await callRemote('preview', form); } catch (err) { showToast(errText(err), true); return { error: { message: errText(err) } }; }
      }, [showToast]);

      const startRun = React.useCallback(async (form) => {
        try {
          const value = await callRemote('run', form);
          if (value.error) { showToast(t('startFailed') + '：' + errorText(t, value.error), true); return false; }
          setLastReport(null);
          setRun({ id: value.id, status: 'running', dataset: value.dataset, models: value.models, progress: { done: 0, total: value.total, model: value.models?.[0], percent: 0 } });
          showToast(t('runningToast').replace('{requests}', String(value.total)));
          return true;
        } catch (err) { showToast(errText(err), true); return false; }
      }, [showToast, t]);

      const cancelRun = React.useCallback(async () => {
        if (!run?.id) return;
        try {
          const value = await callRemote('cancelRun', { id: run.id });
          if (value.error) showToast(errorText(t, value.error), true);
        } catch (err) { showToast(errText(err), true); }
      }, [run?.id, showToast]);

      const exportReport = React.useCallback(async (id, format) => {
        try {
          const value = await callRemote('exportReport', { id, format });
          if (value.error) { showToast(t('exportFailed') + '：' + errorText(t, value.error), true); return; }
          showToast(t('exported') + '：' + value.path);
          try { await copyText(value.path); } catch (err) { /* clipboard may be blocked */ }
          await loadAll();
        } catch (err) { showToast(errText(err), true); }
      }, [loadAll, showToast, t]);

      const chatPrompt = React.useCallback(() => {
        const ds = (datasets?.datasets || []).find((row) => row.valid)?.name;
        const prompt = [
          t('agentPromptStatus'),
          ds ? t('agentPromptDataset').replace('{dataset}', ds) : t('agentPromptNoDataset'),
          t('agentPromptNext'),
        ].join(' ');
        if (!openChat(prompt)) showToast(t('agentPromptNoChat'), true);
      }, [datasets, showToast, t]);

      const keyReady = Boolean(status?.key?.present);
      const validDatasets = (datasets?.datasets || []).filter((row) => row.valid);
      const datasetCount = datasets?.datasets?.length || 0;
      const runTotal = reports?.total || status?.runs?.total || 0;

      const body = tab === 'overview'
        ? h(OverviewTab, { t, status, datasets, reports, run, onGo: setTab, onChat: chatPrompt })
        : tab === 'compare'
          ? h(CompareTab, {
              t, status, datasets, run, lastReport,
              onStart: startRun, onPreview: previewRun, onCancel: cancelRun, onExport: exportReport, onToast: showToast, onGo: setTab,
            })
          : tab === 'datasets'
            ? h(DatasetsTab, { t, datasets, onReload: reloadDatasets, onChat: chatPrompt, onToast: showToast, onGo: setTab })
            : tab === 'reports'
              ? h(ReportsTab, { t, reports, onReload: reloadReports, onExport: exportReport, onChat: chatPrompt })
              : h(VerifyTab, { t, status, modelsCatalog: status?.models?.items || [], onToast: showToast });

      return h('div', { className: 'fw-root' },
        h('div', { className: 'fw-topbar' },
          h('div', { className: 'fw-brand' },
            h(BrandMark, { size: 20 }),
            h('span', { className: 'fw-brand-label' }, t('workbench'))),
          h('button', {
            className: 'fw-status', title: keyReady ? t('keyReady') : t('keyMissing'), onClick: () => setTab('verify'),
          },
            h('i', { className: 'fw-dot ' + (keyReady ? 'is-ok' : 'is-warn') }),
            h('span', null, keyReady ? t('keyReady') : t('keyMissing'))),
          h('div', { className: 'fw-spacer' }),
          h('div', { className: 'fw-tabs', role: 'tablist' },
            NAV.map((item) => h('button', {
              key: item.id, role: 'tab', className: 'fw-tab' + (tab === item.id ? ' is-on' : ''),
              'aria-selected': tab === item.id ? 'true' : 'false', title: t(item.key), onClick: () => setTab(item.id),
            },
              Icon(item.icon, 13),
              h('span', null, t(item.key)),
              item.id === 'datasets' && datasetCount ? h('span', { className: 'fw-count' }, String(datasetCount)) : null,
              item.id === 'reports' && runTotal ? h('span', { className: 'fw-count' }, String(runTotal)) : null))),
          h('button', { className: 'fw-ghost', onClick: chatPrompt, title: t('agentEval'), 'aria-label': t('agentEval'), style: { padding: '0 7px' } }, Icon('chat', 13))),
        error
          ? h('div', { className: 'fw-banner is-err' },
              h('span', null, t('loadError') + '：' + error),
              h('button', { className: 'fw-btn is-sm', onClick: loadAll }, t('retry')))
          : null,
        !keyReady && status
          ? h('div', { className: 'fw-banner is-warn' },
              h('span', null, t('noKeyBanner').replace('{env}', status.key?.env || 'FIREWORKS_API_KEY')),
              h('button', { className: 'fw-btn is-sm', onClick: () => setTab('verify') }, t('goVerify')))
          : null,
        loading && !status
          ? h('div', { className: 'fw-empty' }, h('span', null, t('loading')))
          : h('div', { className: 'fw-main' }, body),
        toast ? h('div', { className: 'fw-toast' + (toast.err ? ' is-err' : '') }, toast.text) : null);
    };

    const MainPage = (props) => h(WorkbenchPanel, { t: props && props.t ? props.t : activeT });

    const PanelIcon = () => h(BrandMark, { size: 18 });

    /* ────────────────────────────────────────────────────────────────
     * Registration
     * ──────────────────────────────────────────────────────────────── */
    let activeT = (key) => DICTS.zh[key] || key;

    const inject = ['connection', 'slots', 'locale', 'layout'];

    function apply(c) {
      connectionSvc = c.get('connection');
      const slots = c.get('slots');
      if (slots === undefined) return;
      layoutSvc = c.get('layout') || c.layout || null;
      uiSvc = c.get('uiWorkspace') || c.uiWorkspace || c.get('workspace') || null;
      eventSvc = c.get('remote') || c.remote || null;

      c.effect(() => {
        const styleEl = document.createElement('style');
        styleEl.setAttribute('data-dsh-plugin', 'dsh-fireworks');
        styleEl.textContent = CSS;
        document.head.appendChild(styleEl);
        return () => { styleEl.remove(); };
      }, 'dsh-fireworks: styles');

      const locale = c.get('locale');
      if (locale !== undefined && typeof locale.register === 'function') {
        c.effect(() => locale.register(NS, DICTS), 'fireworks: dictionaries');
      }
      const bound = (locale !== undefined && typeof locale.bind === 'function') ? locale.bind(NS) : null;
      const label = bound === null ? (key) => DICTS.zh[key] || key : bound;
      activeT = label;

      c.effect(() => slots.inject('settings.section', () => slots.register(
        { name: 'settings.section', id: 'fireworks', order: 22, label: () => label('settingsTab'), locale: NS },
        (props) => h(SettingsPage, { t: props.t === undefined ? label : props.t, close: props.close }),
      )), 'fireworks: settings section');

      c.effect(() => slots.inject('main', () => slots.register(
        { name: 'main', key: PANEL_KEY, locale: NS },
        (props) => h(MainPage, props || {}),
      )), 'fireworks: workbench main panel');

      c.effect(() => slots.inject('sidebar.panellist', () => slots.register(
        { name: 'sidebar.panellist', id: PANEL_KEY, order: 26, locale: NS, label: () => label('tab') },
        () => h(PanelIcon, {}),
      )), 'fireworks: sidebar panel entry');

      if (layoutSvc !== null && layoutSvc.panelInfo && typeof layoutSvc.panelInfo.subscribe === 'function') {
        c.effect(() => {
          let remember = false;
          try { remember = window.sessionStorage.getItem(PANEL_STORAGE_KEY) === '1'; } catch (err) { /* private */ }
          let ready = false;
          const sync = () => {
            if (!ready) return;
            try {
              const snapshot = layoutSvc.panelInfo.getSnapshot();
              window.sessionStorage.setItem(PANEL_STORAGE_KEY, snapshot && snapshot.activePanelId === PANEL_KEY ? '1' : '0');
            } catch (err) { /* private */ }
          };
          const off = layoutSvc.panelInfo.subscribe(sync);
          const frame = requestAnimationFrame(() => {
            ready = true;
            const snapshot = layoutSvc.panelInfo.getSnapshot();
            if (remember && snapshot && snapshot.activePanelId === null) {
              try { layoutSvc.selectPanel(PANEL_KEY); } catch (err) { /* host rejected */ }
            }
            sync();
          });
          return () => { cancelAnimationFrame(frame); off(); };
        }, 'fireworks: panel restore');
      }

    }

    exports.apply = apply;
    exports.inject = inject;
    exports.NS = NS;
    exports.locales = DICTS;
    return module.exports;
  },
});
