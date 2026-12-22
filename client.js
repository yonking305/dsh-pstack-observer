window.__ModuleLoader__.load({
  id: 'dsh-pstack-observer',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState } = React;

    const NS = 'pstack-observer';
    const ROOT_KEY = 'dsh-pstack-observer:root';
    const REFRESH_MS = 4000;
    const TIMELINE_PAGE = 240;
    const OVERVIEW_URL = '/api/pstack-observer/overview';
    const SESSION_URL = '/api/pstack-observer/session';
    let wbDropdownSeq = 0;

    // ---------------------------------------------------------------------
    // Copy: every user-facing string lives here, in both languages.
    // ---------------------------------------------------------------------

    const messages = {
      en: {
        title: 'pstack observer',
        subtitle: 'Watch pstack runs across projects — skills, tools and timeline',
        viewTab: 'pstack',
        wbAutoShort: 'Auto 4s',
        wbRunPicker: 'Select a pstack run to inspect',
        wbRunMenuTitle: 'Switch run',
        wbRunMenuCount: '{n} pstack runs',
        scopedCurrent: 'Current conversation',
        scopedExploreAll: 'View all runs',
        scopedBack: 'Back to this conversation',
        scopedEmptyTitle: 'This conversation has not used pstack yet',
        scopedEmptyBody: 'This tab is available in every conversation. It shows pstack evidence for the current conversation; no poteto-mode, pstack tool, or pstack skill has been observed here yet.',
        scopedEmptyId: 'Conversation {id}',
        autoHint: 'Auto-refresh every 4s while this page is visible',
        updatedAt: 'Updated {time}',
        refresh: 'Refresh',
        refreshing: 'Refreshing…',
        refreshTitle: 'Rescan sessions and refresh now',
        loadingFirstTitle: 'Scanning local sessions…',
        loadingFirstBody: 'The first open builds an index of pstack sessions and can take a few seconds. Later refreshes only re-read files that changed.',
        errTitle: 'Could not load pstack runs',
        errRefreshTitle: 'Refresh failed — showing the last data',
        errNetwork: 'Could not reach the observer service.',
        errUnknown: 'Unknown error.',
        errNotFound: 'Session not found. It may have been removed, or it is not indexed yet.',
        errInvalid: 'The request was not valid.',
        errBadPayload: 'The observer returned data the client could not read.',
        retry: 'Retry',
        metricsLabel: 'pstack run totals',
        metricRuns: 'Runs',
        metricProjects: 'Projects',
        metricRunning: 'Running',
        metricToolCalls: 'Tool calls',
        metricSubagents: 'Subagents',
        metricSkills: 'Skills',
        railTitle: 'Run sessions',
        searchLabel: 'Search run sessions',
        searchPlaceholder: 'Search title, project, tool or skill…',
        clearSearch: 'Clear search',
        projectFilterLabel: 'Filter by project',
        allProjects: 'All projects',
        projectOption: '{name} · {runs} runs',
        shownCount: 'Showing {shown} of {total} runs',
        totalCount: '{total} runs',
        clearFilters: 'Clear filters',
        sessionsNavLabel: 'pstack run sessions',
        statusRunning: 'Running',
        statusEnded: 'Ended',
        sessionMetaTools: 'tools {n}',
        sessionMetaSkills: 'skills {n}',
        sessionMetaAgents: 'agents {n}',
        untitledRun: 'Untitled run',
        projectFallback: 'No project',
        listEmptyTitle: 'No runs match',
        listEmptyBody: 'Try another project or search term.',
        emptyTitle: 'No pstack runs found yet',
        emptyBody: 'The observer lists only pstack sessions: runs that activate pstack mode, call a pstack_* tool, or load a pstack skill. Run pstack in any project and it will show up here.',
        emptyIndex: 'Scanned {files} session files · decoded {indexed} · {errors} files failed to read',
        indexFoot: 'Index: {files} files · decoded {indexed} · {errors} errors',
        selectRunHint: 'Select a run on the left to inspect it.',
        detailLabel: 'Run details',
        runDetailLabel: 'Selected run overview',
        agentMain: 'Main session',
        agentSub: 'Subagent',
        rootIdLabel: 'Root session ID',
        agentIdLabel: 'Agent session ID',
        copy: 'Copy',
        copied: 'Copied',
        copyFailed: 'Copy failed',
        copyRootAria: 'Copy root session ID',
        copyAgentAria: 'Copy agent session ID',
        presetLabel: 'Preset',
        presetNone: 'not set',
        createdLabel: 'Created',
        lastActiveLabel: 'Last active',
        durationLabel: 'Duration',
        pstackModeOn: 'pstack mode active',
        pstackModeOff: 'No pstack mode injection',
        pstackToolsLabel: 'pstack tools',
        runStatsLabel: 'Whole run · including subagents',
        agentStatsLabel: 'This subagent only',
        selfStatsLabel: 'Main session only',
        statTurns: 'Turns',
        statToolCalls: 'Tool calls',
        statToolErrors: 'Tool errors',
        statAssistant: 'Assistant messages',
        statUser: 'User messages',
        statSkills: 'Skills',
        statSubagents: 'Subagents',
        statDuration: 'Duration',
        agentTabsLabel: 'Agent sessions in this run',
        tabCalls: '{n} calls',
        scopeLabel: 'Scope',
        scopeRun: 'Whole run (with subagents)',
        scopeSelf: 'Main session only',
        skillsTitle: 'Skills',
        skillsScopeRun: 'Whole run · includes subagents',
        skillsScopeSelf: 'This agent',
        skillsEmptyRun: 'No skill loads were detected in this run.',
        skillsEmptyAgent: 'This agent loaded no skills.',
        skillViaAria: 'Loaded via: {via}',
        viaMode: 'Mode injection',
        viaInvocation: 'Slash invocation',
        viaSkillTool: 'Skill tool',
        viaFileRead: 'File read',
        viaUnknown: 'Other',
        skillCount: '×{n}',
        skillAgents: '{n} agents',
        playbooksTitle: 'Playbooks',
        toolsTitle: 'Tool calls',
        toolsScopeRun: 'Whole run · includes subagents',
        toolsScopeSelf: 'This agent',
        toolsEmptyRun: 'No tool calls were recorded in this run.',
        toolsEmptyAgent: 'This agent made no tool calls.',
        toolErrors: '{n} err',
        toolErrorsTitle: '{n} errors',
        badgePstack: 'pstack',
        badgeDelegate: 'delegate',
        badgeSkill: 'skill',
        badgeSkillName: 'skill · {skill}',
        planTitle: 'Latest plan',
        planProgress: '{done}/{total} done',
        todoPending: 'Pending',
        todoInProgress: 'In progress',
        todoCompleted: 'Completed',
        timelineTitle: 'Timeline',
        timelineFilterLabel: 'Filter timeline',
        filterAll: 'All',
        filterTools: 'Tools',
        filterDialog: 'Dialog',
        timelineEmpty: 'No timeline events have been recorded for this session.',
        timelineFilterEmpty: 'No events match this filter.',
        timelineClearFilter: 'Show all events',
        timelineShowing: 'Showing {shown} of {filtered} rows · {total} events',
        showMore: 'Show more',
        showMoreCount: '{n} more',
        showMoreAria: 'Show {n} more timeline events',
        clipped: 'text truncated',
        turnLabel: 'Turn {n}',
        turnOpen: 'in progress',
        turnStatusRunning: 'running',
        turnStatusCompleted: 'completed',
        turnStatusEnded: 'ended',
        roleUser: 'User',
        roleAssistant: 'Assistant',
        toolStatusRunning: 'running',
        toolStatusOk: 'ok',
        toolStatusError: 'error',
        toolInput: 'Input',
        toolOutput: 'Output',
        toolOutputMissing: 'No output preview was recorded.',
        emptyValue: '(empty)',
        emptyMessage: '(no text)',
        detailLoading: 'Loading session details…',
        detailErrorTitle: 'Could not load session details',
        detailStaleTitle: 'Detail refresh failed — showing the previous data',
        wbHeaderLabel: 'Workbench status and refresh',
        wbStatusLive: 'Live index',
        wbStatusScanning: 'Scanning sessions',
        wbStatusError: 'Data source issue',
        wbStatusEmpty: 'No runs yet',
        wbStatusStale: 'Showing last data',
        wbRunsLine: '{runs} runs · {running} running',
        wbUpdatedNever: 'Not updated yet',
        wbRegionLabel: 'pstack workbench',
        wbRequestTitle: 'Your request',
        wbRequestSub: 'The first user message of the selected run',
        wbRequestNoRun: 'No run selected yet',
        wbRequestNoRunHint: 'Pick a run from the list below to preview its request here.',
        wbRequestWaiting: 'Reading the request…',
        wbRequestNoUser: 'No visible user message was recorded for this run.',
        wbVerifiedTitle: 'Verified work',
        wbVerifiedSub: 'Real status and the last visible assistant output',
        wbVerifiedRunning: 'In progress',
        wbVerifiedEnded: 'Wrapped up',
        wbVerifiedReview: 'Ended · errors need review',
        wbVerifiedRunningReview: 'In progress · errors need review',
        wbVerifiedNoOutput: 'No visible assistant output yet.',
        wbVerifiedEmpty: 'Waiting for run data…',
        wbDetailWaiting: 'Loading run detail…',
        wbDetailError: 'Run detail could not be loaded.',
        wbVerifiedLast: 'Last assistant output',
        wbVerifiedErrors: '{n} tool errors',
        wbChooseTitle: 'Choose a playbook',
        wbChooseSub: 'Only entries hit by the current request · 22 playbooks + 1 fallback',
        wbChooseFooter: '22 playbooks + 1 fallback · other turns and subagents are not counted',
        wbChooseDetail: 'Matched in this request',
        wbHitsCount: '{n} matched',
        wbHitsTurn: 'Turn {turn}',
        wbHitPlaybook: 'playbook',
        wbHitFallback: 'fallback',
        wbHitAt: 'opened {time}',
        wbHitsNoneTitle: 'No playbook hit observed for this request yet',
        wbHitsNoneHint: 'Only successful opens from this request appear here. Other turns and subagents are excluded.',
        wbHitsLoading: 'Waiting for evidence from this request…',
        wbHitsDetailError: 'Could not read this request’s hit evidence',
        wbHitsNoRun: 'No run selected yet',
        wbDelegateTitle: 'Plan and delegate',
        wbDelegateSub: 'Skill tree, latest plan and real subagent count',
        wbPlanLabel: 'Latest plan',
        wbPlanMore: '+{n} more',
        wbTodoEmpty: 'No todo plan was recorded for this run.',
        wbSubagentCount: '{n} subagents',
        wbSubagentEnded: '{done}/{total} wrapped up',
        wbReviewTitle: 'Review and verify',
        wbReviewSub: 'Observed stats only, never a guaranteed pass',
        wbInterrogate: 'interrogate',
        wbObserved: '{n} observed',
        wbBarOk: 'OK calls',
        wbBarErrors: 'Error calls',
        wbBarTurns: 'Turns',
        wbTest: 'Test',
        wbMeasure: 'Measure',
        wbTestOk: 'OK tool calls',
        wbTestErrors: 'Error tool calls',
        wbTestSubagents: 'Subagents ended',
        wbTestSub: 'Successful calls, errors, and subagent completion',
        wbMeasureNote: 'Real count: tool calls per turn from rootDetail.timeline',
        wbMeasureSub: 'Observed tool calls per turn',
        wbMeasureEmpty: 'No timeline to measure yet.',
        wbMeasureAria: 'Turn {turn}: {n} tool calls',
        wbMeasureChartAria: 'Tool calls per turn, last {shown} of {total} turns: {values}',
        wbMeasureAxis: 'Turn {first} – {last}',
        wbMeasureTail: 'last {shown} of {total} turns',
        wbStatsWaiting: 'Waiting for stats…',
        wbProjectTitle: 'Project playbooks',
        wbProjectSub: 'Playbook reads observed in this run',
        wbProjectEmpty: 'No playbook reads observed in this run.',
        wbProjectPath: '.agents/playbooks/',
        wbSetupTitle: 'setup-pstack',
        wbSetupSub: 'Model and reasoning effort per role',
        wbSetupNote: 'Description only, no live config values are shown.',
        wbSetupObserved: 'Observed {n} times',
        wbSetupNever: 'Not observed in this run',
        wbSupportTitle: 'Supporting skills',
        wbSupportSub: 'Loaded alongside poteto-mode',
        wbSupportTop: 'Most observed in this run',
        wbSupportAria: '{name}: {n} observations',
        wbTimes: '×{n}',
        wbSessionHeading: 'Sessions & timeline',
        wbSessionHeadingEn: 'Runs · rail · detail · timeline',
        wbReviewLabel: 'Review and verification stats',
        wbDelegateLabel: 'Skill tree, plan and subagents',
        wbChooseLabel: 'Playbooks hit by the current request',
        wbSupportLabel: 'Supporting skills',
        wbProjectLabel: 'Project playbooks',
        wbSetupLabel: 'setup-pstack description',
      },
      zh: {
        title: 'pstack 观察器',
        subtitle: '跨项目观察 pstack 运行 · 技能、工具与时间线',
        viewTab: 'pstack',
        wbAutoShort: '4s 自动',
        wbRunPicker: '选择要观察的 pstack 运行',
        wbRunMenuTitle: '切换运行',
        wbRunMenuCount: '{n} 个 pstack 运行',
        scopedCurrent: '当前对话',
        scopedExploreAll: '查看全部运行',
        scopedBack: '回到当前对话',
        scopedEmptyTitle: '当前对话还没有使用 pstack',
        scopedEmptyBody: '这个标签在每个对话里都可用。它只展示当前对话里的 pstack 证据；目前还没有观察到 poteto-mode、pstack 工具或 pstack 技能。',
        scopedEmptyId: '对话 {id}',
        autoHint: '每 4 秒自动刷新 · 仅在页面可见时',
        updatedAt: '更新于 {time}',
        refresh: '刷新',
        refreshing: '刷新中…',
        refreshTitle: '立即重新扫描并刷新',
        loadingFirstTitle: '正在扫描本机会话…',
        loadingFirstBody: '首次打开需要为 pstack 会话建立索引，可能需要几秒；之后的刷新只重新读取发生变化的文件。',
        errTitle: '加载 pstack 运行失败',
        errRefreshTitle: '刷新失败，当前显示的是上一次的数据',
        errNetwork: '无法连接观察服务。',
        errUnknown: '未知错误。',
        errNotFound: '找不到该会话，可能已被删除，或尚未进入索引。',
        errInvalid: '请求无效。',
        errBadPayload: '观察服务返回了无法识别的数据。',
        retry: '重试',
        metricsLabel: 'pstack 运行总览指标',
        metricRuns: '运行数',
        metricProjects: '项目数',
        metricRunning: '运行中',
        metricToolCalls: '工具调用',
        metricSubagents: '子代理',
        metricSkills: '技能',
        railTitle: '运行会话',
        searchLabel: '搜索运行会话',
        searchPlaceholder: '搜索标题、项目、工具或技能…',
        clearSearch: '清除搜索',
        projectFilterLabel: '按项目过滤',
        allProjects: '全部项目',
        projectOption: '{name} · {runs} 次运行',
        shownCount: '显示 {shown} / {total} 次运行',
        totalCount: '{total} 次运行',
        clearFilters: '清除筛选',
        sessionsNavLabel: 'pstack 运行会话列表',
        statusRunning: '运行中',
        statusEnded: '已结束',
        sessionMetaTools: '工具 {n}',
        sessionMetaSkills: '技能 {n}',
        sessionMetaAgents: '代理 {n}',
        untitledRun: '未命名运行',
        projectFallback: '未知项目',
        listEmptyTitle: '没有匹配的运行',
        listEmptyBody: '换一个项目或搜索词试试。',
        emptyTitle: '还没有发现 pstack 运行',
        emptyBody: '观察台只列出 pstack 会话：激活 pstack 模式、调用 pstack_* 工具或加载 pstack 技能的运行。在任意项目运行一次 pstack，它就会出现在这里。',
        emptyIndex: '已扫描 {files} 个会话文件 · 已解码 {indexed} 个 · {errors} 个文件读取失败',
        indexFoot: '索引：{files} 个文件 · 已解码 {indexed} 个 · {errors} 个错误',
        selectRunHint: '从左侧选择一次运行查看详情。',
        detailLabel: '运行详情',
        runDetailLabel: '当前选中的运行',
        agentMain: '主会话',
        agentSub: '子代理',
        rootIdLabel: 'root 会话 ID',
        agentIdLabel: '当前代理 ID',
        copy: '复制',
        copied: '已复制',
        copyFailed: '复制失败',
        copyRootAria: '复制 root 会话 ID',
        copyAgentAria: '复制当前代理 ID',
        presetLabel: 'Preset',
        presetNone: '未指定',
        createdLabel: '创建',
        lastActiveLabel: '最后活动',
        durationLabel: '耗时',
        pstackModeOn: 'pstack 模式已激活',
        pstackModeOff: '未检测到 pstack 模式注入',
        pstackToolsLabel: 'pstack 工具',
        runStatsLabel: '整次运行 · 含子代理',
        agentStatsLabel: '该子代理自身',
        selfStatsLabel: '主会话自身',
        statTurns: '轮次',
        statToolCalls: '工具调用',
        statToolErrors: '工具错误',
        statAssistant: '助手消息',
        statUser: '用户消息',
        statSkills: '技能',
        statSubagents: '子代理',
        statDuration: '耗时',
        agentTabsLabel: '本次运行的代理会话',
        tabCalls: '{n} 次调用',
        scopeLabel: '统计范围',
        scopeRun: '整次运行（含子代理）',
        scopeSelf: '主会话自身',
        skillsTitle: '技能',
        skillsScopeRun: '整次运行 · 含子代理',
        skillsScopeSelf: '当前代理',
        skillsEmptyRun: '整次运行没有检测到技能加载。',
        skillsEmptyAgent: '该代理没有加载技能。',
        skillViaAria: '加载方式：{via}',
        viaMode: '模式注入',
        viaInvocation: '斜杠调用',
        viaSkillTool: 'skill 工具',
        viaFileRead: '文件读取',
        viaUnknown: '其他方式',
        skillCount: '×{n}',
        skillAgents: '{n} 个代理',
        playbooksTitle: 'Playbook',
        toolsTitle: '工具调用分布',
        toolsScopeRun: '整次运行 · 含子代理',
        toolsScopeSelf: '当前代理',
        toolsEmptyRun: '整次运行没有工具调用记录。',
        toolsEmptyAgent: '该代理没有工具调用记录。',
        toolErrors: '错误 {n}',
        toolErrorsTitle: '{n} 次错误',
        badgePstack: 'pstack',
        badgeDelegate: '委派',
        badgeSkill: '技能',
        badgeSkillName: '技能 · {skill}',
        planTitle: '最新计划',
        planProgress: '{done}/{total} 已完成',
        todoPending: '待办',
        todoInProgress: '进行中',
        todoCompleted: '已完成',
        timelineTitle: '时间线',
        timelineFilterLabel: '筛选时间线',
        filterAll: '全部',
        filterTools: '工具',
        filterDialog: '对话',
        timelineEmpty: '这个会话还没有可显示的时间线事件。',
        timelineFilterEmpty: '当前筛选条件下没有事件。',
        timelineClearFilter: '查看全部事件',
        timelineShowing: '显示 {shown} / {filtered} 条 · 共 {total} 条事件',
        showMore: '显示更多',
        showMoreCount: '还有 {n} 条',
        showMoreAria: '再显示 {n} 条时间线事件',
        clipped: '内容已截断',
        turnLabel: 'Turn {n}',
        turnOpen: '进行中',
        turnStatusRunning: '进行中',
        turnStatusCompleted: '已完成',
        turnStatusEnded: '已结束',
        roleUser: '用户',
        roleAssistant: '助手',
        toolStatusRunning: '运行中',
        toolStatusOk: '成功',
        toolStatusError: '错误',
        toolInput: '输入',
        toolOutput: '输出',
        toolOutputMissing: '没有记录到输出预览。',
        emptyValue: '（空）',
        emptyMessage: '（无文本）',
        detailLoading: '正在加载会话详情…',
        detailErrorTitle: '无法加载会话详情',
        detailStaleTitle: '详情刷新失败，显示的是上一次的数据',
        wbHeaderLabel: '工作台实时状态与刷新',
        wbStatusLive: '实时索引',
        wbStatusScanning: '正在扫描会话',
        wbStatusError: '数据源异常',
        wbStatusEmpty: '暂无运行',
        wbStatusStale: '显示上次数据',
        wbRunsLine: '{runs} 次运行 · {running} 运行中',
        wbUpdatedNever: '尚未更新',
        wbRegionLabel: 'pstack 工作台',
        wbRequestTitle: '你的请求',
        wbRequestSub: '当前选中运行的目标与首条用户消息',
        wbRequestNoRun: '尚未选择运行',
        wbRequestNoRunHint: '从顶部运行下拉框选择一次运行，这里会显示它的请求预览。',
        wbRequestWaiting: '正在读取请求…',
        wbRequestNoUser: '这次运行没有记录到可见的用户消息。',
        wbVerifiedTitle: '已验证工作',
        wbVerifiedSub: '运行真实状态与最后一条可见的助手输出',
        wbVerifiedRunning: '进行中',
        wbVerifiedEnded: '已收尾',
        wbVerifiedReview: '已收尾 · 有错误待复核',
        wbVerifiedRunningReview: '进行中 · 有错误待复核',
        wbVerifiedNoOutput: '还没有可见的助手输出。',
        wbVerifiedEmpty: '等待运行数据…',
        wbDetailWaiting: '正在读取运行详情…',
        wbDetailError: '运行详情加载失败，可重试或查看下方提示。',
        wbVerifiedLast: '最后一条助手输出',
        wbVerifiedErrors: '工具错误 {n}',
        wbChooseTitle: '选择流程手册',
        wbChooseSub: '只显示当前请求实际命中的入口 · 22 个 playbook + 1 个兜底',
        wbChooseFooter: '22 个流程手册 + 1 个兜底入口 · 不计入其他轮次或子代理',
        wbChooseDetail: '当前请求命中',
        wbHitsCount: '命中 {n} 个',
        wbHitsTurn: '第 {turn} 轮',
        wbHitPlaybook: '流程手册',
        wbHitFallback: '兜底',
        wbHitAt: '{time} 打开',
        wbHitsNoneTitle: '当前请求还没有观察到 playbook 命中',
        wbHitsNoneHint: '这里只显示当前请求里成功打开的入口，不混入其他轮次或子代理。',
        wbHitsLoading: '等待当前请求的工具证据…',
        wbHitsDetailError: '无法读取当前请求的命中证据',
        wbHitsNoRun: '尚未选择运行',
        wbDelegateTitle: '计划与委派',
        wbDelegateSub: '技能树、最新计划与真实子代理数量',
        wbPlanLabel: '最新计划',
        wbPlanMore: '还有 {n} 项',
        wbTodoEmpty: '这次运行还没有 todo 计划。',
        wbSubagentCount: '{n} 个子代理',
        wbSubagentEnded: '{done}/{total} 已收尾',
        wbReviewTitle: '审查与验证',
        wbReviewSub: '只展示观察到的统计，不宣称全部通过',
        wbInterrogate: '质询审查',
        wbObserved: 'interrogate · 观察 {n} 次',
        wbBarOk: '成功调用',
        wbBarErrors: '错误调用',
        wbBarTurns: '回合',
        wbTest: '测试校验',
        wbMeasure: '指标测量',
        wbTestOk: '成功工具调用',
        wbTestErrors: '错误工具调用',
        wbTestSubagents: '已收尾子代理',
        wbTestSub: '成功调用、错误调用与子代理收尾情况',
        wbMeasureNote: '真实统计：按回合汇总 rootDetail.timeline 中的工具调用',
        wbMeasureSub: '每个回合观察到的工具调用量',
        wbMeasureEmpty: '还没有可统计的时间线。',
        wbMeasureAria: '第 {turn} 回合：{n} 次工具调用',
        wbMeasureChartAria: '按回合统计工具调用，最近 {shown} / {total} 个回合：{values}',
        wbMeasureAxis: '第 {first} – {last} 回合',
        wbMeasureTail: '最近 {shown} / {total} 个回合',
        wbStatsWaiting: '等待统计…',
        wbProjectTitle: '项目流程手册',
        wbProjectSub: '整次运行中观察到的流程手册读取',
        wbProjectEmpty: '这次运行没有观察到 playbook 读取。',
        wbProjectPath: '.agents/playbooks/',
        wbSetupTitle: '角色模型配置',
        wbSetupSub: '用 setup-pstack 配置各角色模型与推理强度',
        wbSetupNote: '纯说明 · 不展示或伪造当前配置值',
        wbSetupObserved: '已观察 {n} 次',
        wbSetupNever: '本次运行未观察到',
        wbSupportTitle: '支撑技能',
        wbSupportSub: '与 poteto-mode 一起加载的辅助技能',
        wbSupportTop: '本次运行使用最多',
        wbSupportAria: '{name}：观察 {n} 次',
        wbTimes: '×{n}',
        wbSessionHeading: '会话与运行轨迹',
        wbSessionHeadingEn: 'Sessions & timeline',
        wbReviewLabel: '审查与验证统计',
        wbDelegateLabel: '技能树、计划与子代理',
        wbChooseLabel: '当前请求命中的 playbook',
        wbSupportLabel: '支撑技能',
        wbProjectLabel: '项目 playbook',
        wbSetupLabel: 'setup-pstack 说明',
      },
    };

    // ---------------------------------------------------------------------
    // Styles. Only DSH alias tokens carry color; the prefix pso- is unique.
    // ---------------------------------------------------------------------

    const css = `
.pso-page {
  --pso-accent: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary));
  --pso-font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  box-sizing: border-box;
  flex: 1 1 auto;
  height: 100%;
  min-height: 0;
  width: 100%;
  overflow: auto;
  padding: 10px 12px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.pso-page *, .pso-page *::before, .pso-page *::after { box-sizing: border-box; }
.pso-page h1, .pso-page h2, .pso-page h3, .pso-page p, .pso-page ol, .pso-page ul { margin: 0; }
.pso-page code { font-family: var(--pso-font-mono); }
.pso-shell { display: flex; flex-direction: column; width: 100%; max-width: none; min-height: 100%; margin: 0 auto; container: pso / inline-size; }
.pso-sr { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
.pso-page :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; border-radius: 4px; }
/* Host hand-off: only while this view is mounted, hide the conversation composer and keep scrolling inside the workbench. The rules disappear with this style element when another view is selected. */
[data-conversation-content]:has(.pso-page) [data-composer-seat] { display: none !important; }
[data-conversation-content]:has(.pso-page) [data-conversation-scroll] { overflow: hidden !important; scrollbar-gutter: auto !important; }

/* Header */
.pso-head { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 10px 20px; padding-bottom: 12px; }
.pso-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.pso-logo { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 9px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, var(--dsw-alias-border-l1)); }
.pso-app-title { font-size: 17px; line-height: 1.3; font-weight: 650; letter-spacing: .01em; color: var(--dsw-alias-label-primary); }
.pso-app-subtitle { margin-top: 2px; font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-secondary); }
.pso-head-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; }
.pso-head-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 1px; font-size: 11px; line-height: 1.45; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-auto-hint { display: inline-flex; align-items: center; gap: 5px; }
.pso-auto-dot { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-success-primary) 18%, transparent); }
.pso-updated { font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }

.pso-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; font-weight: 550; white-space: nowrap; cursor: pointer; transition: background-color .15s ease, border-color .15s ease; }
.pso-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-layer-2))); border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2)); }
.pso-btn:disabled { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); cursor: default; opacity: .78; }
.pso-btn-small { height: 26px; padding: 0 9px; font-size: 11.5px; }
.pso-link-btn { border: 0; background: transparent; padding: 0; color: var(--dsw-alias-brand-primary); font: inherit; font-size: 11px; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; white-space: nowrap; }
.pso-link-btn:hover { text-decoration-thickness: 2px; }

/* Metrics */
.pso-metrics { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1px; margin-top: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; overflow: hidden; background: var(--dsw-alias-border-l1); }
.pso-metric { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 8px 13px 9px; background: var(--dsw-alias-bg-layer-1); }
.pso-metric-label { font-size: 11px; line-height: 1.4; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-metric-value { display: flex; align-items: center; gap: 6px; font-size: 19px; line-height: 1.25; font-weight: 650; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-primary); }
.pso-metric-live .pso-metric-value { color: var(--dsw-alias-state-success-primary); }

/* Alerts, first load */
.pso-alert { display: flex; align-items: flex-start; gap: 10px; margin-top: 12px; padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); }
.pso-alert-icon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; margin-top: 1px; border-radius: 50%; font-size: 12px; font-weight: 700; line-height: 1; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 16%, transparent); color: var(--dsw-alias-state-error-primary); }
.pso-alert-body { flex: 1 1 auto; min-width: 0; }
.pso-alert-title { display: block; font-size: 12.5px; font-weight: 650; line-height: 1.45; color: var(--dsw-alias-label-primary); }
.pso-alert-text { margin-top: 2px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.pso-alert .pso-btn { flex: none; }
.pso-main .pso-alert { margin-top: 0; }
.pso-firstload { display: flex; align-items: center; gap: 14px; margin-top: 12px; padding: 22px 20px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.pso-firstload-title { display: block; font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.pso-firstload-body { margin-top: 4px; max-width: 72ch; font-size: 12.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.pso-spinner { flex: none; display: inline-block; width: 18px; height: 18px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent); border-top-color: var(--dsw-alias-brand-primary); animation: pso-spin .8s linear infinite; }
.pso-spin { animation: pso-spin .9s linear infinite; }
@keyframes pso-spin { to { transform: rotate(360deg); } }
@keyframes pso-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
@keyframes pso-breathe { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }

/* Status dots */
.pso-dot { flex: none; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-dot-running, .pso-dot-ok { background: var(--dsw-alias-state-success-primary); }
.pso-dot-error { background: var(--dsw-alias-state-error-primary); }
.pso-dot-ended { background: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-pulse { animation: pso-pulse 1.6s ease-in-out infinite; }

/* Two-pane layout */
.pso-layout { display: grid; grid-template-columns: minmax(248px, 300px) minmax(0, 1fr); align-items: start; gap: 14px; margin-top: 12px; }
.pso-rail { position: sticky; top: 12px; display: flex; flex-direction: column; min-width: 0; max-height: calc(100vh - 24px); border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; overflow: hidden; background: var(--dsw-alias-bg-layer-1); }
.pso-rail-head { flex: none; display: flex; flex-direction: column; gap: 8px; padding: 10px 10px 9px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.pso-rail-title-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pso-rail-title { font-size: 12.5px; font-weight: 650; letter-spacing: .01em; color: var(--dsw-alias-label-primary); }
.pso-count-pill { flex: none; padding: 1px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.5; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-search-wrap { position: relative; display: flex; align-items: center; min-width: 0; }
.pso-search-icon { position: absolute; left: 8px; top: 50%; transform: translateY(-50%); display: inline-flex; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); pointer-events: none; }
.pso-search { width: 100%; height: 30px; padding: 0 28px 0 27px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
.pso-search::placeholder { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-search:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.pso-search::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; display: none; }
.pso-search-clear { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; }
.pso-search-clear:hover { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-label-primary); }
.pso-select { width: 100%; height: 28px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 11.5px; }
.pso-filter-state { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.pso-sessions { flex: 1 1 auto; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; list-style: none; margin: 0; padding: 4px; scrollbar-width: thin; }
.pso-sessions > li { flex: none; min-width: 0; }
.pso-session { display: flex; flex-direction: column; gap: 4px; width: 100%; min-width: 0; padding: 7px 8px 8px; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; }
.pso-session:hover { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.pso-session[aria-current="true"], .pso-session[aria-current="true"]:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1)); box-shadow: inset 3px 0 0 var(--dsw-alias-brand-primary); }
.pso-session-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; min-width: 0; }
.pso-session-title { flex: 1 1 auto; min-width: 0; font-size: 12.5px; font-weight: 600; line-height: 1.4; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pso-session-live { flex: none; display: inline-flex; align-items: center; gap: 4px; padding-top: 1px; font-size: 10px; font-weight: 600; line-height: 1.5; color: var(--dsw-alias-state-success-primary); white-space: nowrap; }
.pso-session-project { display: flex; align-items: center; gap: 6px; min-width: 0; }
.pso-project-chip { flex: none; max-width: 55%; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-session-path { flex: 1 1 auto; min-width: 0; font-family: var(--pso-font-mono); font-size: 10.5px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-session-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); font-variant-numeric: tabular-nums; }
.pso-session-preset { font-family: var(--pso-font-mono); font-size: 10px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.pso-rail-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 20px 14px; text-align: center; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.pso-rail-empty-title { font-size: 12.5px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.pso-rail-foot { flex: none; padding: 6px 10px; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); overflow-wrap: anywhere; }

.pso-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }

/* Detail header */
.pso-detail-head { min-width: 0; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.pso-dh-top { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
.pso-dh-badges { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; }
.pso-brand-tag { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border: 1px solid color-mix(in srgb, var(--pso-accent) 30%, transparent); border-radius: 5px; background: color-mix(in srgb, var(--pso-accent) 12%, transparent); color: var(--pso-accent); font-family: var(--pso-font-mono); font-size: 10.5px; font-weight: 600; line-height: 1.6; letter-spacing: .02em; }
.pso-status { display: inline-flex; align-items: center; gap: 5px; padding: 1px 8px 1px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); font-size: 11px; font-weight: 600; line-height: 1.6; white-space: nowrap; }
.pso-status-running { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, transparent); }
.pso-status-ended { color: var(--dsw-alias-label-secondary); }
.pso-kind { padding: 0 7px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 999px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.7; white-space: nowrap; }
.pso-run-title { margin: 0; font-size: 18px; line-height: 1.35; font-weight: 650; letter-spacing: 0; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.pso-run-project { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; margin-top: 4px; min-width: 0; }
.pso-project-name { font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.pso-project-path { min-width: 0; font-family: var(--pso-font-mono); font-size: 11px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.pso-id-rows { display: flex; flex-direction: column; gap: 3px; margin-top: 8px; }
.pso-id-row { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; min-width: 0; }
.pso-k { flex: none; font-size: 10.5px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); white-space: nowrap; }
.pso-id { min-width: 0; max-width: 100%; padding: 1px 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 5px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: var(--pso-font-mono); font-size: 11.5px; overflow-wrap: anywhere; word-break: break-all; }
.pso-copy { flex: none; display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 5px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 11px; white-space: nowrap; cursor: pointer; }
.pso-copy:hover { border-color: var(--dsw-alias-brand-primary); }
.pso-copy-feedback { font-size: 10.5px; color: var(--dsw-alias-state-success-primary); }
.pso-copy-feedback-fail { color: var(--dsw-alias-state-error-primary); }
.pso-meta-row { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 8px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.pso-meta-item { display: inline-flex; align-items: baseline; gap: 5px; min-width: 0; }
.pso-meta-value { color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.pso-pstack-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l2); }
.pso-mode { display: inline-flex; align-items: center; gap: 5px; padding: 1px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; font-size: 10.5px; line-height: 1.7; white-space: nowrap; }
.pso-mode::before { content: ""; flex: none; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.pso-mode-on { color: var(--dsw-alias-state-success-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 35%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 7%, transparent); }
.pso-mode-off { color: var(--dsw-alias-label-secondary); }
.pso-pstack-tools { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; min-width: 0; }
.pso-pstack-tool { padding: 0 5px; border: 1px solid color-mix(in srgb, var(--pso-accent) 22%, transparent); border-radius: 4px; background: color-mix(in srgb, var(--pso-accent) 9%, transparent); color: var(--dsw-alias-label-primary); font-family: var(--pso-font-mono); font-size: 10.5px; overflow-wrap: anywhere; }

/* Stats strip */
.pso-stats { display: flex; flex-direction: column; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.pso-stats-row { padding: 8px 12px 10px; min-width: 0; }
.pso-stats-row + .pso-stats-row { border-top: 1px solid var(--dsw-alias-border-l1); }
.pso-stats-label { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-size: 10.5px; font-weight: 600; letter-spacing: .03em; color: var(--dsw-alias-label-secondary); }
.pso-stats-label::before { content: ""; flex: none; width: 3px; height: 10px; border-radius: 2px; background: var(--dsw-alias-brand-primary); }
.pso-stats-row + .pso-stats-row .pso-stats-label::before { background: var(--pso-accent); }
.pso-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(88px, 1fr)); gap: 6px 12px; }
.pso-stat { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.pso-stat-value { font-size: 15px; line-height: 1.35; font-weight: 650; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-stat-label { font-size: 10.5px; line-height: 1.4; color: var(--dsw-alias-label-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-stat-error .pso-stat-value { color: var(--dsw-alias-state-error-primary); }

/* Agent tabs */
.pso-agent-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.pso-agent-tab { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0; max-width: 300px; padding: 6px 10px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; transition: border-color .15s ease, background-color .15s ease; }
.pso-agent-tab:hover { border-color: var(--dsw-alias-border-l3, var(--dsw-alias-border-l2)); background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.pso-agent-tab[aria-pressed="true"] { border-color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1)); box-shadow: inset 0 -2px 0 var(--dsw-alias-brand-primary); }
.pso-agent-tab-top { display: flex; align-items: center; gap: 5px; min-width: 0; max-width: 100%; }
.pso-agent-tab-name { min-width: 0; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-agent-tab-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 5px; font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.pso-preset { font-family: var(--pso-font-mono); font-size: 10px; overflow-wrap: anywhere; }
.pso-sep { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }

/* Segmented controls */
.pso-scope-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
.pso-scope-label { font-size: 10.5px; font-weight: 600; letter-spacing: .03em; color: var(--dsw-alias-label-secondary); }
.pso-seg { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 2px; padding: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); }
.pso-seg-btn { display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; white-space: nowrap; cursor: pointer; }
.pso-seg-btn:hover { color: var(--dsw-alias-label-primary); }
.pso-seg-btn[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-1); border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.pso-seg-count { font-size: 10px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }

/* Panels */
.pso-panels { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); align-items: start; gap: 12px; }
.pso-panel { min-width: 0; padding: 10px 12px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
.pso-panel-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px 8px; margin-bottom: 8px; }
.pso-panel-title-wrap { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 6px; min-width: 0; }
.pso-panel-title { margin: 0; font-size: 13px; font-weight: 650; letter-spacing: .01em; color: var(--dsw-alias-label-primary); }
.pso-panel-sub { font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.pso-panel-count { flex: none; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.6; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-empty-inline { padding: 12px 10px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 7px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5; text-align: center; }

/* Skills */
.pso-skill-list { display: flex; flex-direction: column; gap: 5px; list-style: none; margin: 0; padding: 0; }
.pso-skill { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; min-width: 0; padding: 6px 8px 6px 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-2); }
.pso-skill-pstack { border-color: color-mix(in srgb, var(--pso-accent) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--pso-accent) 7%, var(--dsw-alias-bg-layer-1)); box-shadow: inset 3px 0 0 var(--pso-accent); }
.pso-skill-main { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; min-width: 0; }
.pso-skill-name { min-width: 0; font-family: var(--pso-font-mono); font-size: 12.5px; font-weight: 650; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.pso-skill-stats { display: inline-flex; align-items: center; gap: 8px; margin-left: auto; flex: none; font-size: 10.5px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pso-skill-count { font-size: 11.5px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.pso-skill-agents { padding: 0 5px; border: 1px solid color-mix(in srgb, var(--pso-accent) 24%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--pso-accent) 10%, transparent); color: var(--dsw-alias-label-secondary); line-height: 1.6; }
.pso-badge { display: inline-flex; align-items: center; flex: none; max-width: 100%; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-family: var(--pso-font-mono); font-size: 10px; font-weight: 600; line-height: 1.65; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-badge-pstack { color: var(--pso-accent); border-color: color-mix(in srgb, var(--pso-accent) 34%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--pso-accent) 10%, transparent); }
.pso-badge-skill { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent); white-space: normal; overflow-wrap: anywhere; }
.pso-badge-delegate { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-label-primary) 26%, var(--dsw-alias-border-l1)); }
.pso-via { flex: none; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.65; white-space: nowrap; }
.pso-playbooks { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l2); font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.pso-playbooks-label { font-weight: 600; letter-spacing: .02em; }
.pso-playbook { display: inline-flex; align-items: center; gap: 4px; min-width: 0; padding: 0 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); }
.pso-playbook code { font-size: 10.5px; overflow-wrap: anywhere; }
.pso-playbook-count { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }

/* Tools */
.pso-tool-list { display: flex; flex-direction: column; gap: 2px; list-style: none; margin: 0; padding: 0; }
.pso-tool-row { display: grid; grid-template-columns: minmax(120px, 210px) minmax(40px, 1fr) auto; align-items: center; gap: 4px 10px; min-width: 0; padding: 3px 0; }
.pso-tool-id { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 5px; min-width: 0; }
.pso-tool-row-name { min-width: 0; font-family: var(--pso-font-mono); font-size: 11.5px; font-weight: 550; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.pso-tool-row-pstack .pso-tool-row-name { color: var(--pso-accent); font-weight: 650; }
.pso-tool-track { height: 6px; min-width: 30px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 12%, transparent); overflow: hidden; }
.pso-tool-bar { display: block; height: 100%; min-width: 2px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent); }
.pso-tool-row-pstack .pso-tool-bar { background: var(--pso-accent); }
.pso-tool-num { display: inline-flex; align-items: center; justify-content: flex-end; gap: 5px; min-width: 0; }
.pso-tool-count { font-size: 12px; font-weight: 650; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-primary); }
.pso-tool-row-pstack .pso-tool-count { color: var(--pso-accent); }
.pso-tool-errors { padding: 0 5px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 10px; font-weight: 600; line-height: 1.65; white-space: nowrap; }

/* Plan */
.pso-plan-progress { height: 4px; margin-bottom: 8px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 12%, transparent); overflow: hidden; }
.pso-plan-progress-bar { display: block; height: 100%; border-radius: 999px; background: var(--dsw-alias-state-success-primary); }
.pso-plan-list { display: flex; flex-direction: column; gap: 4px; list-style: none; margin: 0; padding: 0; }
.pso-todo { display: flex; align-items: flex-start; gap: 7px; min-width: 0; padding: 2px 0; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-primary); }
.pso-status-glyph { flex: none; margin-top: 2px; }
.pso-todo-text { min-width: 0; overflow-wrap: anywhere; }
.pso-todo-completed { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-todo-completed .pso-todo-text { text-decoration: line-through; text-decoration-thickness: 1px; }
.pso-todo-completed .pso-status-glyph { color: var(--dsw-alias-state-success-primary); }
.pso-todo-in_progress { font-weight: 600; }
.pso-todo-in_progress .pso-status-glyph { color: var(--dsw-alias-brand-primary); }
.pso-todo-pending .pso-status-glyph { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }

/* Timeline */
.pso-tl-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 10px; margin-bottom: 8px; }
.pso-tl-count { font-size: 10.5px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); font-variant-numeric: tabular-nums; }
.pso-timeline { display: flex; flex-direction: column; gap: 5px; list-style: none; margin: 0; padding: 0; }
.pso-ev { display: grid; grid-template-columns: 56px minmax(0, 1fr); align-items: start; gap: 0 8px; min-width: 0; }
.pso-ev-time { padding-top: 8px; font-family: var(--pso-font-mono); font-size: 10px; line-height: 1.5; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-ev-turn { display: block; padding-top: 6px; }
.pso-turn { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font-size: 10.5px; color: var(--dsw-alias-label-secondary); }
.pso-turn-line { flex: 1 1 16px; min-width: 10px; height: 1px; background: var(--dsw-alias-border-l1); }
.pso-turn-label { font-size: 11px; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; white-space: nowrap; color: var(--dsw-alias-label-secondary); }
.pso-turn-status { font-size: 10px; font-weight: 600; white-space: nowrap; }
.pso-turn-dur, .pso-turn-time { font-family: var(--pso-font-mono); font-size: 10px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-turn-dur { color: var(--dsw-alias-label-secondary); }
.pso-turn-time { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-turn-reason { font-size: 10px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); overflow-wrap: anywhere; }
.pso-tone-run, .pso-tone-ok { color: var(--dsw-alias-state-success-primary); }
.pso-tone-error { color: var(--dsw-alias-state-error-primary); }
.pso-tone-muted { color: var(--dsw-alias-label-secondary); }
.pso-tone-warn { color: var(--dsw-alias-state-warn-primary); }

.pso-msg { min-width: 0; padding: 6px 9px 7px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-2); }
.pso-msg-user { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-1)); }
.pso-msg-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 6px; margin-bottom: 3px; font-size: 10.5px; line-height: 1.45; color: var(--dsw-alias-label-secondary); }
.pso-role { font-weight: 650; letter-spacing: .02em; }
.pso-msg-user .pso-role { color: var(--dsw-alias-brand-primary); }
.pso-msg-assistant .pso-role { color: var(--dsw-alias-label-primary); }
.pso-msg-turn { color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-clipped { margin-left: auto; padding: 0 6px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 34%, transparent); border-radius: 999px; color: var(--dsw-alias-state-warn-primary); font-size: 10px; line-height: 1.6; white-space: nowrap; }
.pso-msg-text { font-size: 12.5px; line-height: 1.55; color: var(--dsw-alias-label-primary); white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; }

.pso-ev-card { min-width: 0; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); overflow: hidden; }
.pso-ev-card-pstack { border-color: color-mix(in srgb, var(--pso-accent) 42%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--pso-accent) 6%, var(--dsw-alias-bg-layer-1)); box-shadow: inset 3px 0 0 var(--pso-accent); }
.pso-ev-card-skill:not(.pso-ev-card-pstack) { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 40%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, var(--dsw-alias-bg-layer-1)); box-shadow: inset 3px 0 0 var(--dsw-alias-state-warn-primary); }
.pso-ev-card-error { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1)); }
.pso-ev-head { display: flex; flex-wrap: wrap; align-items: center; gap: 3px 6px; width: 100%; min-width: 0; padding: 5px 8px 5px 9px; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; }
.pso-ev-card-pstack .pso-ev-head { padding-left: 11px; }
.pso-ev-head-btn { cursor: pointer; }
.pso-ev-head-btn:hover { background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)); }
.pso-ev-name { min-width: 0; font-family: var(--pso-font-mono); font-size: 11.5px; font-weight: 650; color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
.pso-ev-card-pstack .pso-ev-name { color: var(--pso-accent); }
.pso-ev-status { font-size: 10px; font-weight: 600; white-space: nowrap; }
.pso-spacer { flex: 1 1 auto; }
.pso-ev-dur { margin-left: auto; font-family: var(--pso-font-mono); font-size: 10px; color: var(--dsw-alias-label-secondary); white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-ev-dur + .pso-chev { margin-left: 0; }
.pso-chev { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); transition: transform .15s ease; }
.pso-chev-open { transform: rotate(90deg); }
.pso-ev-summary { flex: 1 1 100%; display: block; padding-left: 13px; font-size: 11px; line-height: 1.45; color: var(--dsw-alias-label-secondary); white-space: pre-wrap; overflow-wrap: anywhere; }
.pso-ev-detail { display: flex; flex-direction: column; gap: 7px; padding: 7px 9px 8px; border-top: 1px dashed var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.pso-ev-block { min-width: 0; }
.pso-ev-block-title { margin-bottom: 3px; font-size: 10px; font-weight: 650; letter-spacing: .04em; text-transform: uppercase; color: var(--dsw-alias-label-secondary); }
.pso-pre { margin: 0; padding: 6px 8px; max-height: 280px; overflow: auto; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font-family: var(--pso-font-mono); font-size: 11px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; tab-size: 2; }
.pso-ev-note { font-size: 10.5px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }
.pso-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 22px 12px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 8px; text-align: center; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.pso-more { width: fit-content; margin: 8px auto 0; }

/* Loading skeleton and page-level empty state */
.pso-loading-panel { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.pso-skel-body { flex: 1 1 100%; display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
.pso-skel-line { height: 11px; border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 12%, transparent); animation: pso-breathe 1.6s ease-in-out infinite; }
.pso-skel-w40 { width: 40%; }
.pso-skel-w70 { width: 70%; }
.pso-skel-w55 { width: 55%; }
.pso-skel-block { height: 120px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-label-secondary) 10%, transparent); animation: pso-breathe 1.6s ease-in-out infinite; }
.pso-empty-state { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-top: 12px; padding: 32px 22px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); text-align: center; }
.pso-empty-mark { display: inline-flex; align-items: center; justify-content: center; width: 42px; height: 42px; margin-bottom: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.pso-empty-state h2 { font-size: 15px; font-weight: 650; color: var(--dsw-alias-label-primary); }
.pso-empty-state p { max-width: 64ch; font-size: 12.5px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
.pso-empty-state .pso-empty-meta { font-size: 11px; color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary)); }

/* Narrow hosts: stack the rail above the detail pane */
@container pso (max-width: 980px) {
  .pso-panels { grid-template-columns: minmax(0, 1fr); }
}
@container pso (max-width: 900px) {
  .pso-layout { grid-template-columns: minmax(0, 1fr); }
  .pso-rail { position: static; max-height: none; }
  .pso-sessions { max-height: 280px; }
  .pso-head-meta { align-items: flex-start; }
  .pso-metrics { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@container pso (max-width: 620px) {
  .pso-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pso-agent-tab { max-width: 100%; }
  .pso-ev { grid-template-columns: 48px minmax(0, 1fr); gap: 0 6px; }
}
@container pso (max-width: 480px) {
  .pso-tool-row { grid-template-columns: minmax(0, 1fr) auto; }
  .pso-tool-id { grid-column: 1; grid-row: 1; }
  .pso-tool-num { grid-column: 2; grid-row: 1; }
  .pso-tool-track { grid-column: 1 / -1; grid-row: 2; }
  .pso-ev { grid-template-columns: minmax(0, 1fr); gap: 0; }
  .pso-ev-time { padding: 0 0 2px 0; line-height: 1.2; }
  .pso-run-title { font-size: 16px; }
  .pso-skill-stats { margin-left: 0; }
}
@media (max-width: 640px) {
  .pso-page { padding: 12px 12px 32px; }
}
@media (prefers-reduced-motion: reduce) {
  .pso-spinner, .pso-spin, .pso-pulse, .pso-skel-line, .pso-skel-block { animation: none !important; }
  .pso-chev, .pso-btn, .pso-agent-tab { transition: none; }
}

/* ===== pstack workbench: dark blueprint console on the first screen =====
   The workbench keeps its own fixed navy/neon palette so a light host theme
   never washes it out. Everything below the divider keeps the alias tokens. */
.pso-wb-cut {
  --wb-cut: 12px;
  position: relative;
  isolation: isolate;
  background: var(--wb-edge, #2c5c99);
  clip-path: polygon(var(--wb-cut) 0, calc(100% - var(--wb-cut)) 0, 100% var(--wb-cut), 100% calc(100% - var(--wb-cut)), calc(100% - var(--wb-cut)) 100%, var(--wb-cut) 100%, 0 calc(100% - var(--wb-cut)), 0 var(--wb-cut));
}
.pso-wb-cut::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 1px;
  background: var(--wb-fill, #091c37);
  clip-path: polygon(var(--wb-cut) 0, calc(100% - var(--wb-cut)) 0, 100% var(--wb-cut), 100% calc(100% - var(--wb-cut)), calc(100% - var(--wb-cut)) 100%, var(--wb-cut) 100%, 0 calc(100% - var(--wb-cut)), 0 var(--wb-cut));
  pointer-events: none;
}
.pso-wb {
  --wb-panel: #091c37;
  --wb-panel-2: #0c2648;
  --wb-ink: #e9f3ff;
  --wb-ink-2: #a9c6e8;
  --wb-ink-3: #7f9fc6;
  --wb-cyan: #55d8ff;
  --wb-blue: #3d8bff;
  --wb-amber: #ffb74d;
  --wb-green: #4fe3a4;
  --wb-red: #ff7c7c;
  --wb-line: #1f4c85;
  --wb-mono: ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  --wb-display: ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', 'Nunito', 'Varela Round', 'Segoe UI', system-ui, sans-serif;
  --wb-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
  --wb-cut: 26px;
  --wb-edge: #234d84;
  --wb-fill: radial-gradient(900px 420px at 16% -12%, rgba(46, 124, 255, .30), transparent 68%), radial-gradient(760px 380px at 92% 0%, rgba(34, 178, 255, .15), transparent 70%), repeating-linear-gradient(0deg, transparent 0 29px, rgba(70, 130, 210, .085) 29px 30px), repeating-linear-gradient(90deg, transparent 0 29px, rgba(70, 130, 210, .085) 29px 30px), linear-gradient(180deg, #081c36 0%, #041120 100%);
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  color: var(--wb-ink);
  font-family: var(--wb-sans);
  padding: 15px 22px 20px;
  color-scheme: dark;
  filter: drop-shadow(0 16px 36px rgba(2, 9, 22, .42));
}
.pso-wb :focus-visible { outline: 2px solid var(--wb-cyan); outline-offset: 2px; border-radius: 2px; }

/* Request bar: the first module is the conversation request; compact live controls sit at its edge. */
.pso-wb-requestbar {
  --wb-cut: 16px;
  --wb-edge: #2b6aa8;
  --wb-fill: linear-gradient(90deg, rgba(15, 48, 88, .98) 0%, rgba(10, 34, 65, .98) 48%, rgba(7, 25, 49, .98) 100%);
  display: grid;
  grid-template-columns: auto minmax(170px, 230px) minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px 18px;
  min-width: 0;
  padding: 13px 17px 13px 15px;
  filter: drop-shadow(0 0 18px rgba(34, 112, 206, .18));
}
.pso-wb-reqhead { display: flex; align-items: center; gap: 10px; min-width: 0; }
.pso-wb-requestbar .pso-wb-sidetitle { font-size: 25px; line-height: 1.05; white-space: nowrap; }
.pso-wb-requestbar .pso-wb-sidesub { margin-top: 4px; }
.pso-wb-requestbar .pso-wb-reqmeta { padding-left: 16px; border-left: 1px solid rgba(77, 146, 230, .24); }
.pso-wb-requestbar .pso-wb-reqtitle { font-size: 13px; -webkit-line-clamp: 2; }
.pso-wb-reqpick { position: relative; display: block; min-width: 0; max-width: 100%; }
.pso-wb-runpick { position: relative; min-width: 0; width: 100%; }
.pso-wb-runtrigger { display: flex; align-items: center; gap: 7px; width: 100%; min-width: 0; margin: 0; padding: 5px 8px; border: 1px solid rgba(85, 216, 255, .26); border-radius: 7px; background: linear-gradient(180deg, rgba(18, 54, 98, .72) 0%, rgba(8, 30, 58, .78) 100%); color: var(--wb-ink); font: inherit; font-size: 13px; font-weight: 650; line-height: 1.35; text-align: left; cursor: pointer; box-shadow: inset 0 1px 0 rgba(155, 217, 255, .07); transition: border-color .16s ease, background .16s ease, box-shadow .16s ease, color .16s ease; }
.pso-wb-runtrigger:hover { border-color: rgba(85, 216, 255, .55); background: linear-gradient(180deg, rgba(23, 67, 119, .82) 0%, rgba(9, 37, 70, .86) 100%); color: #ffffff; }
.pso-wb-runpick.is-open .pso-wb-runtrigger { border-color: var(--wb-cyan); color: #ffffff; box-shadow: 0 0 0 2px rgba(85, 216, 255, .12), 0 0 14px rgba(85, 216, 255, .16); }
.pso-wb-runpickdot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--wb-cyan); box-shadow: 0 0 6px rgba(85, 216, 255, .75); }
.pso-wb-runpickdot.is-ended { background: var(--wb-ink-3); box-shadow: none; }
.pso-wb-runpicktext { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wb-runchev { flex: none; display: inline-flex; align-items: center; justify-content: center; color: var(--wb-cyan); transform: rotate(90deg); transition: transform .18s ease, color .18s ease; }
.pso-wb-runpick.is-open .pso-wb-runchev { transform: rotate(-90deg); color: #ffffff; }
@keyframes pso-wb-menu-in { from { opacity: 0; transform: translateY(-4px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
.pso-wb-menu { position: absolute; z-index: 80; top: calc(100% + 9px); left: 0; width: min(368px, calc(100vw - 56px)); padding: 8px; border: 1px solid #2d69ab; border-radius: 11px; background: radial-gradient(420px 180px at 8% 0%, rgba(49, 132, 224, .24), transparent 68%), linear-gradient(180deg, #0c294e 0%, #071a34 100%); box-shadow: 0 22px 52px rgba(1, 8, 20, .68), 0 0 0 1px rgba(7, 20, 40, .85), inset 0 1px 0 rgba(154, 220, 255, .14); transform-origin: top left; animation: pso-wb-menu-in .14s ease-out; }
.pso-wb-menuhead { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 4px; padding: 2px 5px 8px; border-bottom: 1px solid rgba(85, 145, 215, .2); }
.pso-wb-menutitle { font-size: 10px; font-weight: 700; letter-spacing: .12em; line-height: 1.4; color: var(--wb-cyan); text-transform: uppercase; }
.pso-wb-menucount { font-family: var(--wb-mono); font-size: 9.5px; line-height: 1.4; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wb-menuoptions { display: flex; flex-direction: column; gap: 2px; max-height: min(46vh, 340px); overflow-y: auto; scrollbar-width: thin; scrollbar-color: #2d69ab transparent; }
.pso-wb-option { display: flex; align-items: center; gap: 9px; width: 100%; min-width: 0; margin: 0; padding: 8px 9px; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--wb-ink-2); font-family: var(--wb-sans); text-align: left; cursor: pointer; transition: background .12s ease, border-color .12s ease, color .12s ease; }
.pso-wb-option:hover, .pso-wb-option.is-active { background: rgba(41, 112, 190, .22); border-color: rgba(85, 216, 255, .16); color: #f3f9ff; }
.pso-wb-option.is-selected { color: #ffe8b8; background: linear-gradient(90deg, rgba(107, 74, 23, .52) 0%, rgba(57, 42, 17, .22) 100%); border-color: rgba(255, 183, 77, .24); }
.pso-wb-option.is-selected.is-active { border-color: rgba(255, 183, 77, .55); background: linear-gradient(90deg, rgba(119, 82, 25, .62) 0%, rgba(70, 49, 18, .32) 100%); }
.pso-wb-optionmark { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 17px; height: 17px; border: 1.5px solid #416b9d; border-radius: 50%; background: rgba(5, 20, 40, .32); color: var(--wb-amber); }
.pso-wb-option.is-selected .pso-wb-optionmark { border-color: var(--wb-amber); background: rgba(255, 183, 77, .12); box-shadow: 0 0 8px rgba(255, 183, 77, .26); }
.pso-wb-option.is-active:not(.is-selected) .pso-wb-optionmark { border-color: var(--wb-cyan); }
.pso-wb-optiontext { display: flex; flex: 1 1 auto; flex-direction: column; gap: 3px; min-width: 0; }
.pso-wb-optionlabel { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; font-weight: 650; line-height: 1.35; color: inherit; }
.pso-wb-optionmeta { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 8px; min-width: 0; font-size: 10px; line-height: 1.35; color: var(--wb-ink-3); }
.pso-wb-optionproject { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wb-optionstatus { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.pso-wb-optionstatusdot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.pso-wb-optionstatus.is-running { color: var(--wb-green); }
.pso-wb-optionstatus.is-ended { color: var(--wb-ink-3); }
/* The request bar uses a clipped outline; while its menu is open, free the clipping box so the custom popup can overhang into the console. */
.pso-wb-requestbar:has(.pso-wb-menu) { z-index: 30; clip-path: none; border-radius: 13px; }
.pso-wb-requestbar:has(.pso-wb-menu)::before { clip-path: none; border-radius: 12px; }
.pso-wb-requestbar .pso-wb-reqproject { margin-top: 5px; font-size: 11px; }
.pso-wb-requestbar .pso-wb-preview { padding: 9px 11px; font-size: 11.5px; line-height: 1.58; background: linear-gradient(90deg, rgba(4, 18, 36, .76) 0%, rgba(6, 24, 46, .58) 100%); border-color: rgba(75, 142, 219, .32); }
.pso-wb-requestbar .pso-wb-reqpreview .pso-wb-previewtext { -webkit-line-clamp: 2; }
.pso-wb-requtility { display: flex; flex-direction: column; align-items: flex-end; gap: 7px; min-width: 0; padding-left: 15px; border-left: 1px solid rgba(77, 146, 230, .24); }
.pso-wb-utilrow { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; gap: 4px 10px; min-width: 0; }
.pso-wb-status { display: inline-flex; align-items: center; gap: 6px; font-weight: 650; white-space: nowrap; color: var(--wb-green); }
.pso-wb-status-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 3px rgba(79, 227, 164, .13), 0 0 9px rgba(79, 227, 164, .7); }
.pso-wb-status-scanning, .pso-wb-status-stale { color: var(--wb-amber); }
.pso-wb-status-scanning .pso-wb-status-dot { animation: pso-pulse 1.6s ease-in-out infinite; box-shadow: 0 0 8px rgba(255, 183, 77, .7); }
.pso-wb-status-error { color: var(--wb-red); }
.pso-wb-status-error .pso-wb-status-dot { box-shadow: 0 0 0 3px rgba(255, 124, 124, .13), 0 0 9px rgba(255, 124, 124, .65); }
.pso-wb-status-empty { color: var(--wb-ink-2); }
.pso-wb-status-empty .pso-wb-status-dot { background: var(--wb-ink-3); box-shadow: none; }
.pso-wb-runs { white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--wb-ink-2); }
.pso-wb-updated { white-space: nowrap; font-family: var(--wb-mono); font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--wb-ink-3); }
.pso-wb-autohint { display: inline-flex; align-items: center; gap: 6px; font-size: 10.5px; line-height: 1.4; color: var(--wb-ink-3); }
.pso-wb-autodot { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--wb-green); box-shadow: 0 0 6px rgba(79, 227, 164, .8); }
.pso-wb-refresh { --wb-cut: 6px; --wb-edge: #3a74b8; --wb-fill: linear-gradient(180deg, rgba(24, 65, 116, .95) 0%, rgba(9, 32, 62, .96) 100%); display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 27px; padding: 0 11px; border: 0; margin: 0; font-family: var(--wb-sans); font-size: 11.5px; font-weight: 650; line-height: 1; color: var(--wb-ink); white-space: nowrap; cursor: pointer; appearance: none; -webkit-appearance: none; transition: color .15s ease; }
.pso-wb-refresh:hover:not(:disabled) { --wb-edge: var(--wb-cyan); color: #ffffff; }
.pso-wb-refresh:disabled { color: var(--wb-ink-3); cursor: default; }
.pso-wb-refresh:focus-visible { outline-offset: -3px; --wb-edge: var(--wb-cyan); }
.pso-wb-backbtn { --wb-cut: 6px; --wb-edge: var(--wb-cyan); --wb-fill: linear-gradient(180deg, rgba(16, 67, 106, .96) 0%, rgba(8, 36, 64, .98) 100%); display: inline-flex; align-items: center; justify-content: center; height: 27px; padding: 0 10px; border: 0; margin: 0; font-family: var(--wb-sans); font-size: 10.5px; font-weight: 650; line-height: 1; color: #dff8ff; white-space: nowrap; cursor: pointer; }
.pso-wb-backbtn:hover { --wb-edge: #9fe9ff; color: #ffffff; }
.pso-wb-backbtn:focus-visible { outline-offset: -3px; }

/* Full-height dark empty state inside the workbench */
.pso-wb-empty { --wb-cut: 16px; --wb-edge: #2b5f9f; --wb-fill: linear-gradient(180deg, rgba(10, 32, 61, .96) 0%, rgba(5, 21, 42, .98) 100%); flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; margin-top: 12px; padding: 34px 24px; text-align: center; }
.pso-wb-emptyicon { color: var(--wb-cyan); filter: drop-shadow(0 0 8px rgba(85, 216, 255, .35)); }
.pso-wb-emptytitle { font-family: var(--wb-display); font-size: 24px; font-weight: 800; line-height: 1.2; color: #f3f9ff; }
.pso-wb-emptybody { max-width: 64ch; margin: 0; font-size: 12px; line-height: 1.65; color: var(--wb-ink-2); }
.pso-wb-emptyid { margin: 0; font-family: var(--wb-mono); font-size: 10.5px; line-height: 1.5; color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wb-emptybtn { --wb-cut: 7px; --wb-edge: var(--wb-cyan); --wb-fill: linear-gradient(180deg, rgba(20, 79, 118, .98) 0%, rgba(8, 40, 70, .98) 100%); display: inline-flex; align-items: center; justify-content: center; height: 32px; margin: 5px 0 0; padding: 0 16px; border: 0; font-family: var(--wb-sans); font-size: 12px; font-weight: 700; line-height: 1; color: #e6faff; cursor: pointer; }
.pso-wb-emptybtn:hover { --wb-edge: #9fe9ff; color: #ffffff; }
.pso-wb-emptybtn:focus-visible { outline-offset: -3px; }

/* Flow row: the console, then the verified output it produced */
.pso-wb-flow { display: grid; flex: 1 1 auto; grid-template-columns: minmax(0, 1fr) 24px minmax(164px, 210px); align-items: center; margin-top: 12px; }
.pso-wb-arrow { align-self: center; justify-self: stretch; display: flex; align-items: center; justify-content: center; min-width: 0; }
.pso-wb-arrow svg { display: block; width: 23px; height: 23px; }
.pso-wb-arrow-out { color: var(--wb-amber); filter: drop-shadow(0 0 6px rgba(255, 183, 77, .45)); }

/* Side flow cards */
.pso-wb-side { --wb-cut: 14px; --wb-edge: #2b5f9f; --wb-fill: linear-gradient(180deg, rgba(13, 40, 76, .97) 0%, rgba(7, 23, 45, .98) 100%); display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 14px 13px 13px; filter: drop-shadow(0 0 16px rgba(31, 101, 190, .16)); }
.pso-wb-sidehead { display: flex; align-items: flex-start; gap: 9px; min-width: 0; }
.pso-wb-doc { flex: none; display: inline-flex; width: 34px; height: 34px; }
.pso-wb-doc svg { display: block; width: 100%; height: 100%; }
.pso-wb-doc-cyan, .pso-wb-doc-running { color: var(--wb-cyan); filter: drop-shadow(0 0 6px rgba(85, 216, 255, .32)); }
.pso-wb-doc-ended { color: var(--wb-green); filter: drop-shadow(0 0 6px rgba(79, 227, 164, .4)); }
.pso-wb-doc-review { color: var(--wb-amber); filter: drop-shadow(0 0 6px rgba(255, 183, 77, .38)); }
.pso-wb-doc-idle { color: var(--wb-ink-3); }
.pso-wb-sideh { min-width: 0; }
.pso-wb-sidetitle { margin: 0; font-family: var(--wb-display); font-size: 22px; font-weight: 800; line-height: 1.08; letter-spacing: -.01em; color: #f3f9ff; overflow-wrap: anywhere; }
.pso-wb-sidesub { margin: 3px 0 0; font-size: 10px; line-height: 1.42; color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wb-reqmeta { min-width: 0; }
.pso-wb-reqtitle { font-size: 12.5px; font-weight: 650; line-height: 1.42; color: var(--wb-ink); overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.pso-wb-reqproject { display: flex; align-items: center; gap: 5px; margin-top: 4px; min-width: 0; font-size: 10.5px; line-height: 1.4; color: var(--wb-ink-2); }
.pso-wb-reqproject-dot { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--wb-cyan); box-shadow: 0 0 5px rgba(85, 216, 255, .8); }
.pso-wb-reqproject-name { min-width: 0; overflow-wrap: anywhere; }
.pso-wb-preview { margin: 0; padding: 8px 9px; font-size: 11px; line-height: 1.55; color: var(--wb-ink); background: rgba(5, 19, 38, .62); border: 1px solid rgba(61, 112, 178, .34); border-radius: 3px; overflow-wrap: anywhere; word-break: break-word; min-width: 0; }
.pso-wb-previewtext { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5; overflow: hidden; overflow-wrap: anywhere; word-break: break-word; white-space: normal; }
.pso-wb-reqpreview .pso-wb-previewtext, .pso-wb-verpreview .pso-wb-previewtext { -webkit-line-clamp: 6; }
.pso-wb-preview.is-placeholder { color: var(--wb-ink-3); }
.pso-wb-vstatus { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; max-width: 100%; padding: 3px 9px 3px 8px; font-size: 11px; line-height: 1.45; font-weight: 650; border: 1px solid transparent; border-radius: 3px; }
.pso-wb-vstatus-running { color: var(--wb-cyan); background: rgba(85, 216, 255, .08); border-color: rgba(85, 216, 255, .32); }
.pso-wb-vstatus-ended { color: var(--wb-green); background: rgba(79, 227, 164, .08); border-color: rgba(79, 227, 164, .32); }
.pso-wb-vstatus-review { color: var(--wb-amber); background: rgba(255, 183, 77, .08); border-color: rgba(255, 183, 77, .36); }
.pso-wb-vstatus-idle { color: var(--wb-ink-3); background: rgba(124, 156, 194, .06); border-color: rgba(124, 156, 194, .22); }
.pso-wb-vdot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.pso-wb-vstatus-running .pso-wb-vdot { animation: pso-pulse 1.6s ease-in-out infinite; box-shadow: 0 0 6px currentColor; }
.pso-wb-vlabel { min-width: 0; overflow-wrap: anywhere; }
.pso-wb-verrors { align-self: flex-start; font-size: 10px; font-weight: 650; line-height: 1.4; letter-spacing: .02em; color: var(--wb-amber); }
.pso-wb-vout { min-width: 0; }
.pso-wb-voutcap { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; margin-bottom: 4px; font-size: 10px; letter-spacing: .05em; text-transform: uppercase; line-height: 1.4; color: var(--wb-ink-3); }
.pso-wb-vtime { font-family: var(--wb-mono); font-size: 10px; letter-spacing: 0; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--wb-ink-3); }

/* Central console */
.pso-wb-console { --wb-cut: 16px; --wb-edge: #2f66a8; --wb-fill: linear-gradient(180deg, rgba(10, 31, 59, .97) 0%, rgba(5, 21, 42, .98) 100%); display: flex; flex-direction: column; align-self: stretch; min-width: 0; padding: 15px 18px 14px; box-shadow: inset 0 1px 0 rgba(105, 180, 255, .12); }
.pso-wb-cols { display: grid; flex: 1 1 auto; grid-template-columns: minmax(0, .95fr) minmax(0, 1.02fr) minmax(0, 1.03fr); align-items: stretch; gap: 0 16px; }
.pso-wb-choose, .pso-wb-delegate, .pso-wb-review { min-width: 0; }
.pso-wb-delegate, .pso-wb-review { border-left: 1px solid rgba(82, 136, 204, .28); padding-left: 16px; }
.pso-wb-colhead { margin-bottom: 9px; }
.pso-wb-h3 { margin: 0; font-size: 15px; line-height: 1.25; font-weight: 750; letter-spacing: .01em; color: #f2f8ff; white-space: nowrap; }
.pso-wb-hsub { margin: 3px 0 0; font-size: 10.5px; line-height: 1.42; color: var(--wb-ink-3); overflow-wrap: anywhere; }

/* Choose a playbook: only entries observed in the current request */
.pso-wb-hitlist { list-style: none; display: flex; flex-direction: column; gap: 7px; margin: 0; padding: 0; }
.pso-wb-hit { --wb-cut: 8px; --wb-edge: var(--wb-amber); --wb-fill: linear-gradient(180deg, #64461a 0%, #3d2a0c 100%); display: flex; align-items: center; gap: 9px; min-height: 38px; min-width: 0; padding: 7px 11px; color: #fff1d6; filter: drop-shadow(0 0 9px rgba(255, 183, 77, .26)); }
.pso-wb-hit.is-fallback { --wb-edge: var(--wb-cyan); --wb-fill: linear-gradient(180deg, rgba(20, 79, 118, .98) 0%, rgba(8, 40, 70, .98) 100%); color: #dff8ff; filter: drop-shadow(0 0 9px rgba(85, 216, 255, .24)); }
.pso-wb-hitring { flex: none; position: relative; width: 15px; height: 15px; border-radius: 50%; border: 2px solid currentColor; }
.pso-wb-hitring::after { content: ""; position: absolute; inset: 2px; border-radius: 50%; background: currentColor; box-shadow: 0 0 6px currentColor; }
.pso-wb-hit.is-fallback .pso-wb-hitring { border-radius: 4px; }
.pso-wb-hit.is-fallback .pso-wb-hitring::after { border-radius: 1px; }
.pso-wb-hitname { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--wb-mono); font-size: 13px; font-weight: 700; line-height: 1.4; letter-spacing: .005em; }
.pso-wb-hittag { flex: none; padding: 1px 6px; border: 1px solid currentColor; border-radius: 2px; font-size: 9.5px; font-weight: 700; line-height: 1.5; letter-spacing: .05em; text-transform: uppercase; opacity: .82; }
.pso-wb-hittime { flex: none; font-family: var(--wb-mono); font-size: 9.5px; line-height: 1.4; color: currentColor; opacity: .72; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-wb-hitmeta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; padding-top: 8px; border-top: 1px dashed rgba(88, 138, 200, .32); min-width: 0; font-family: var(--wb-mono); font-size: 10px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wb-hitcount { color: #ffd48f; font-weight: 650; white-space: nowrap; }
.pso-wb-hitempty { display: flex; flex-direction: column; gap: 5px; padding: 11px 12px; border: 1px dashed rgba(88, 138, 200, .38); border-radius: 4px; background: rgba(6, 24, 46, .48); }
.pso-wb-hitemptytitle { display: flex; align-items: center; gap: 8px; font-size: 11.5px; font-weight: 650; line-height: 1.45; color: var(--wb-ink-2); }
.pso-wb-hitemptydot { flex: none; width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid var(--wb-ink-3); }
.pso-wb-hitemptyhint { margin: 0; font-size: 10px; line-height: 1.55; color: var(--wb-ink-3); }
.pso-wb-choosefoot { margin: 9px 0 0; font-size: 10px; line-height: 1.45; color: var(--wb-ink-3); letter-spacing: .01em; }

/* Plan and delegate: skill tree, latest plan, subagents */
.pso-wb-tree { display: flex; flex-direction: column; align-items: center; padding-top: 1px; }
.pso-wb-rootrow { display: flex; align-items: center; gap: 6px; min-width: 0; }
.pso-wb-rootmark { flex: none; width: 9px; height: 9px; transform: rotate(45deg); background: var(--wb-blue); box-shadow: 0 0 8px rgba(61, 139, 255, .7); }
.pso-wb-rootrow.is-off .pso-wb-rootmark { background: rgba(61, 139, 255, .15); box-shadow: inset 0 0 0 1px rgba(61, 139, 255, .6); }
.pso-wb-nodename { font-family: var(--wb-mono); font-size: 11px; line-height: 1.4; font-weight: 650; color: var(--wb-ink); white-space: nowrap; }
.pso-wb-rootrow .pso-wb-nodename, .pso-wb-leaflabel .pso-wb-nodename { color: var(--wb-cyan); }
.pso-wb-archrow .pso-wb-nodename { color: var(--wb-amber); }
.pso-wb-nodecount { font-family: var(--wb-mono); font-size: 10px; font-weight: 500; color: var(--wb-ink-2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-wb-rootrow.is-off .pso-wb-nodename, .pso-wb-arch.is-off .pso-wb-nodename, .pso-wb-leaf.is-off .pso-wb-nodename { color: var(--wb-ink-3); opacity: .85; }
.pso-wb-rootrow.is-off .pso-wb-nodecount, .pso-wb-arch.is-off .pso-wb-nodecount, .pso-wb-leaf.is-off .pso-wb-nodecount { color: var(--wb-ink-3); opacity: .85; }
.pso-wb-connector { display: block; width: 1px; height: 7px; background: #3a6ba6; }
.pso-wb-arch { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.pso-wb-archbox { display: block; width: 22px; height: 22px; border-radius: 5px; background: linear-gradient(180deg, #ffd58f 0%, #f59e0b 100%); box-shadow: 0 0 0 1px rgba(255, 214, 143, .75), 0 0 16px rgba(255, 183, 77, .65); }
.pso-wb-arch.is-off .pso-wb-archbox { background: rgba(255, 183, 77, .08); box-shadow: inset 0 0 0 1px rgba(255, 183, 77, .45); }
.pso-wb-archrow { display: flex; align-items: center; gap: 5px; }
.pso-wb-branch { display: block; width: 64%; height: 14px; margin-top: 1px; background: linear-gradient(#3a6ba6, #3a6ba6) 50% 0 / 1px 7px no-repeat, linear-gradient(#3a6ba6, #3a6ba6) 25% 7px / 1px 7px no-repeat, linear-gradient(#3a6ba6, #3a6ba6) 75% 7px / 1px 7px no-repeat, linear-gradient(#3a6ba6, #3a6ba6) 25% 7px / 50% 1px no-repeat; }
.pso-wb-leaves { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; gap: 8px; width: 100%; }
.pso-wb-leaf { display: flex; flex-direction: column; align-items: center; gap: 5px; min-width: 0; }
.pso-wb-arena { display: grid; grid-template-columns: repeat(3, 16px); grid-auto-rows: 16px; gap: 5px; }
.pso-wb-arena-cell { display: block; border-radius: 3px; background: rgba(26, 60, 104, .8); box-shadow: inset 0 0 0 1px rgba(70, 130, 214, .38); }
.pso-wb-leaf.is-on .pso-wb-arena-cell { background: linear-gradient(180deg, #4f93ff 0%, #1f5fc9 100%); box-shadow: inset 0 0 0 1px rgba(142, 194, 255, .75), 0 0 10px rgba(61, 139, 255, .28); }
.pso-wb-swarm { display: block; width: 78px; height: 54px; overflow: visible; }
.pso-wb-swarm line { stroke: #3e70ab; stroke-width: 1.5; }
.pso-wb-swarm circle { fill: #0a2445; stroke: #3d8bff; stroke-width: 1.6; }
.pso-wb-leaf.is-on .pso-wb-swarm line { stroke: rgba(85, 216, 255, .6); }
.pso-wb-leaf.is-on .pso-wb-swarm circle { fill: rgba(85, 216, 255, .2); stroke: var(--wb-cyan); filter: drop-shadow(0 0 4px rgba(85, 216, 255, .75)); }
.pso-wb-leaflabel { display: flex; align-items: center; gap: 5px; }
.pso-wb-plan { width: 100%; margin-top: 8px; padding-top: 7px; border-top: 1px dashed rgba(88, 138, 200, .34); min-width: 0; }
.pso-wb-plan-head { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 7px; }
.pso-wb-plan-title { font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; line-height: 1.4; color: var(--wb-ink-3); }
.pso-wb-plan-prog { margin-left: auto; font-family: var(--wb-mono); font-size: 10px; color: var(--wb-amber); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pso-wb-plan-more { font-size: 10px; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wb-todos { list-style: none; margin: 5px 0 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.pso-wb-todo { display: flex; align-items: flex-start; gap: 6px; min-width: 0; font-size: 11px; line-height: 1.45; color: var(--wb-ink); }
.pso-wb-todoglyph { flex: none; margin-top: 2px; }
.pso-wb-todotext { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wb-todo-completed { color: var(--wb-ink-3); }
.pso-wb-todo-completed .pso-wb-todoglyph { color: var(--wb-green); }
.pso-wb-todo-in_progress { color: var(--wb-ink); }
.pso-wb-todo-in_progress .pso-wb-todoglyph { color: var(--wb-cyan); }
.pso-wb-todo-pending .pso-wb-todoglyph { color: var(--wb-ink-3); }
.pso-wb-plan-empty { margin-top: 5px; font-size: 10.5px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wb-plan-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 6px; margin-top: 6px; font-size: 10px; line-height: 1.4; color: var(--wb-ink-2); font-variant-numeric: tabular-nums; }
.pso-wb-footsep { color: var(--wb-ink-3); }

/* Review and verify: observed bars, Test, Measure */
.pso-wb-interrogate { --wb-cut: 6px; --wb-edge: rgba(255, 183, 77, .62); --wb-fill: linear-gradient(180deg, #2a2110 0%, #1a150a 100%); display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 0 7px; padding: 3px 10px; min-width: 0; }
.pso-wb-intname { font-family: var(--wb-mono); font-size: 12px; font-weight: 650; letter-spacing: .01em; color: var(--wb-amber); white-space: nowrap; }
.pso-wb-intcount { font-family: var(--wb-mono); font-size: 10px; color: var(--wb-ink-2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-wb-bars { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; min-width: 0; }
.pso-wb-bar { display: grid; grid-template-columns: minmax(0, 86px) minmax(24px, 1fr) auto; align-items: center; gap: 6px; font-size: 10px; line-height: 1.4; color: var(--wb-ink-2); }
.pso-wb-bar-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wb-bar-track { display: block; height: 7px; border-radius: 3px; background: rgba(40, 76, 122, .45); overflow: hidden; }
.pso-wb-bar-fill { display: block; height: 100%; border-radius: 0 3px 3px 0; }
.pso-wb-bar-ok { background: linear-gradient(90deg, #1f8bff, #55d8ff); box-shadow: 0 0 8px rgba(85, 216, 255, .38); }
.pso-wb-bar-err { background: linear-gradient(90deg, #ff5f6d, #ffb74d); }
.pso-wb-bar-turns { background: linear-gradient(90deg, #2f6fe0, #7ea6ff); }
.pso-wb-bar-num { justify-self: end; font-family: var(--wb-mono); font-size: 11px; color: var(--wb-ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pso-wb-note { margin: -2px 0 7px; font-size: 10px; line-height: 1.4; color: var(--wb-ink-3); }
.pso-wb-verifygrid { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr); align-items: start; gap: 10px; min-width: 0; }
.pso-wb-block { min-width: 0; }
.pso-wb-blocktitle { margin: 0; padding-bottom: 3px; border-bottom: 1px solid rgba(82, 136, 204, .3); font-size: 11px; font-weight: 700; line-height: 1.3; letter-spacing: .02em; color: var(--wb-ink); }
.pso-wb-blocksub { margin: 3px 0 5px; font-size: 9.5px; font-weight: 400; line-height: 1.4; color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wb-testlist { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.pso-wb-testrow { display: flex; align-items: center; gap: 5px; min-width: 0; font-size: 10px; line-height: 1.4; color: var(--wb-ink-2); }
.pso-wb-testglyph { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 15px; height: 15px; border-radius: 50%; font-family: var(--wb-sans); font-size: 9px; font-weight: 800; line-height: 1; color: #04101f; background: var(--wb-green); }
.pso-wb-testglyph.is-muted { background: rgba(124, 156, 194, .22); color: var(--wb-ink-3); }
.pso-wb-glyph-ok { background: var(--wb-green); }
.pso-wb-glyph-bad { background: var(--wb-red); }
.pso-wb-glyph-warn { background: var(--wb-amber); }
.pso-wb-testlabel { min-width: 0; flex: 1 1 auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wb-testnum { flex: none; font-family: var(--wb-mono); font-size: 10px; color: var(--wb-ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pso-wb-chart { display: flex; align-items: flex-end; gap: 3px; height: 46px; padding: 3px 3px 0; border-bottom: 1px solid rgba(85, 216, 255, .45); background: repeating-linear-gradient(180deg, transparent 0 14px, rgba(88, 130, 180, .13) 14px 15px); }
.pso-wb-chart-col { flex: 1 1 0; min-width: 2px; max-width: 12px; height: 100%; display: flex; align-items: flex-end; justify-content: center; }
.pso-wb-chart-bar { display: block; width: 100%; border-radius: 2px 2px 0 0; background: linear-gradient(180deg, #79e3ff 0%, #2a78e6 100%); box-shadow: 0 0 7px rgba(85, 216, 255, .35); }
.pso-wb-chart-bar.is-zero { background: rgba(124, 156, 194, .3); box-shadow: none; }
.pso-wb-chart-axis { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 6px; margin-top: 3px; font-family: var(--wb-mono); font-size: 9.5px; line-height: 1.4; color: var(--wb-ink-3); white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-wb-chart-tail { color: var(--wb-ink-3); }
.pso-wb-measure-note { margin-top: 4px; font-size: 9.5px; line-height: 1.45; color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wb-measure-empty { padding: 8px 0; font-size: 10px; line-height: 1.45; color: var(--wb-ink-3); }

/* Bottom strip: project playbooks + setup-pstack, then supporting skills */
.pso-wb-strip { display: grid; grid-template-columns: minmax(0, 1.06fr) minmax(0, .94fr); align-items: start; gap: 0 16px; margin: 11px 0; padding-top: 10px; border-top: 1px solid rgba(82, 136, 204, .3); }
.pso-wb-cell { display: flex; align-items: flex-start; gap: 9px; min-width: 0; }
.pso-wb-cell + .pso-wb-cell { border-left: 1px solid rgba(82, 136, 204, .26); padding-left: 15px; }
.pso-wb-cellicon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 31px; height: 31px; border-radius: 6px; color: var(--wb-cyan); background: rgba(26, 74, 134, .35); box-shadow: inset 0 0 0 1px rgba(85, 216, 255, .28); }
.pso-wb-cellicon svg { display: block; width: 20px; height: 20px; }
.pso-wb-cellbody { flex: 1 1 auto; min-width: 0; }
.pso-wb-cell-title { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 7px; font-size: 13px; font-weight: 700; line-height: 1.3; color: #f2f8ff; }
.pso-wb-cell-sub { margin-top: 2px; font-size: 10px; line-height: 1.45; color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wb-path { font-family: var(--wb-mono); font-size: 10px; color: var(--wb-cyan); }
.pso-wb-chipcount { flex: none; font-family: var(--wb-mono); font-size: 9.5px; font-weight: 500; line-height: 1.6; padding: 0 6px; color: var(--wb-amber); border: 1px solid rgba(255, 183, 77, .36); border-radius: 999px; white-space: nowrap; }
.pso-wb-setupnote { margin-top: 2px; font-size: 9.5px; line-height: 1.4; color: var(--wb-ink-3); }
.pso-wb-projectchips { list-style: none; display: flex; flex-wrap: wrap; gap: 3px 4px; margin: 5px 0 0; padding: 0; }
.pso-wb-projectchip { display: inline-flex; align-items: center; gap: 4px; min-width: 0; padding: 0 5px; font-family: var(--wb-mono); font-size: 10px; line-height: 1.65; color: var(--wb-ink); background: rgba(20, 64, 116, .55); box-shadow: inset 0 0 0 1px rgba(86, 142, 214, .32); border-radius: 3px; white-space: nowrap; }
.pso-wb-chipname { max-width: 160px; overflow: hidden; text-overflow: ellipsis; }
.pso-wb-chipnum { color: var(--wb-amber); font-weight: 600; }
.pso-wb-projectempty { margin-top: 4px; font-size: 10px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wb-support { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 14px; margin-top: auto; padding-top: 10px; border-top: 1px solid rgba(82, 136, 204, .3); }
.pso-wb-supporthead { flex: 0 0 auto; min-width: 0; }
.pso-wb-supporttitle { margin: 0; font-family: var(--wb-display); font-size: 19px; font-weight: 800; line-height: 1.15; letter-spacing: -.005em; color: #f2f8ff; white-space: nowrap; }
.pso-wb-supportsub { margin: 2px 0 0; font-size: 10px; line-height: 1.4; color: var(--wb-ink-3); }
.pso-wb-supportlist { list-style: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; flex: 1 1 360px; min-width: 0; margin: 0 0 0 4px; padding: 0 0 0 14px; border-left: 1px solid rgba(82, 136, 204, .26); }
.pso-wb-supportlist > li { flex: 1 1 100px; display: flex; min-width: 0; max-width: 190px; }
.pso-wb-supportitem { --wb-cut: 8px; --wb-edge: #2d64a6; --wb-fill: linear-gradient(180deg, rgba(18, 52, 94, .9) 0%, rgba(8, 28, 54, .92) 100%); flex: 1 1 auto; display: flex; align-items: center; justify-content: center; gap: 7px; min-width: 0; height: 36px; padding: 0 11px; font-size: 12.5px; font-weight: 650; color: var(--wb-cyan); }
.pso-wb-supportitem svg { flex: none; width: 17px; height: 17px; color: inherit; }
.pso-wb-supportname { font-family: var(--wb-mono); font-size: 12px; white-space: nowrap; }
.pso-wb-supportcount { font-family: var(--wb-mono); font-size: 10px; font-weight: 500; color: var(--wb-ink-2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.pso-wb-supportitem.is-top { --wb-edge: var(--wb-amber); --wb-fill: linear-gradient(180deg, #64461a 0%, #3b2a0c 100%); color: #ffe9bd; filter: drop-shadow(0 0 10px rgba(255, 183, 77, .28)); }
.pso-wb-supportitem.is-top .pso-wb-supportcount { color: #ffd48f; }
.pso-wb-supportitem.is-off { color: #9db9db; }

/* Divider heading back into the original, host-themed session browser */
.pso-sessions-head { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 10px; margin: 18px 0 10px; }
.pso-sessions-title { margin: 0; font-size: 16px; font-weight: 650; line-height: 1.35; letter-spacing: .01em; color: var(--dsw-alias-label-primary); }
.pso-sessions-eyebrow { font-size: 11px; line-height: 1.4; letter-spacing: .04em; color: var(--dsw-alias-label-secondary); }
.pso-sessions-head::after { content: ""; flex: 1 1 60px; align-self: center; height: 1px; background: var(--dsw-alias-border-l1); }
.pso-scoped-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 6px 12px; margin-top: 12px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.pso-scoped-context { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 6px; min-width: 0; }
.pso-scoped-pill { display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-weight: 600; }
.pso-scoped-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.pso-scoped-id { overflow: hidden; max-width: 46ch; font-family: var(--pso-font-mono); font-size: 10.5px; color: var(--dsw-alias-label-secondary); text-overflow: ellipsis; white-space: nowrap; }
.pso-scoped-empty { margin-top: 24px; }

@container pso (max-width: 1280px) {
  .pso-wb-requestbar { grid-template-columns: auto minmax(0, 1fr) auto; }
  .pso-wb-reqhead { grid-column: 1; grid-row: 1; }
  .pso-wb-requestbar .pso-wb-reqmeta { grid-column: 2; grid-row: 1; }
  .pso-wb-requestbar .pso-wb-requtility { grid-column: 3; grid-row: 1; }
  .pso-wb-requestbar .pso-wb-reqpreview { grid-column: 1 / -1; grid-row: 2; }
  .pso-wb-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 18px; }
  .pso-wb-review { grid-column: 1 / -1; border-left: 0; padding-left: 0; border-top: 1px dashed rgba(88, 138, 200, .3); padding-top: 12px; }
  .pso-wb-verifygrid { grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); }
  .pso-wb-hittime { display: none; }
}
@container pso (max-width: 760px) {
  .pso-wb { --wb-cut: 18px; padding: 13px 14px 16px; }
  .pso-wb-requestbar { grid-template-columns: minmax(0, 1fr) auto; gap: 10px 14px; padding: 12px 13px; }
  .pso-wb-reqhead { grid-column: 1; grid-row: 1; }
  .pso-wb-requestbar .pso-wb-requtility { grid-column: 2; grid-row: 1; }
  .pso-wb-requestbar .pso-wb-reqmeta { grid-column: 1 / -1; grid-row: 2; padding: 9px 0 0; border-left: 0; border-top: 1px solid rgba(77, 146, 230, .24); }
  .pso-wb-requestbar .pso-wb-reqpreview { grid-column: 1 / -1; grid-row: 3; }
  .pso-wb-cols { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .pso-wb-delegate { border-left: 0; padding-left: 0; border-top: 1px dashed rgba(88, 138, 200, .3); padding-top: 12px; }
  .pso-wb-flow { grid-template-columns: minmax(0, 1fr); }
  .pso-wb-arrow { display: none; }
  .pso-wb-console { grid-column: 1; grid-row: 1; }
  .pso-wb-verified { grid-column: 1; grid-row: 2; }
  .pso-wb-strip { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .pso-wb-cell + .pso-wb-cell { border-left: 0; padding-left: 0; border-top: 1px dashed rgba(88, 138, 200, .3); padding-top: 9px; }
  .pso-wb-supportlist { flex-basis: 100%; margin-left: 0; padding-left: 0; border-left: 0; }
}
@container pso (max-width: 520px) {
  .pso-wb-requestbar { grid-template-columns: minmax(0, 1fr); }
  .pso-wb-reqhead { grid-column: 1; grid-row: 1; }
  .pso-wb-requestbar .pso-wb-requtility { grid-column: 1; grid-row: 2; align-items: flex-start; padding: 8px 0 0; border-left: 0; border-top: 1px dashed rgba(77, 146, 230, .24); }
  .pso-wb-requestbar .pso-wb-utilrow { justify-content: flex-start; }
  .pso-wb-requestbar .pso-wb-reqmeta { grid-column: 1; grid-row: 3; }
  .pso-wb-requestbar .pso-wb-reqpreview { grid-column: 1; grid-row: 4; }
  .pso-wb-requestbar .pso-wb-reqpreview .pso-wb-previewtext { -webkit-line-clamp: 3; }
  .pso-wb-verifygrid { grid-template-columns: minmax(0, 1fr); }
  .pso-wb-supportlist > li { flex-basis: 100%; max-width: none; }
  .pso-wb-supporttitle { font-size: 17px; }
}
@media (prefers-reduced-motion: reduce) {
  .pso-wb-status-dot, .pso-wb-vdot { animation: none !important; }
  .pso-wb-menu { animation: none; }
  .pso-wb-refresh, .pso-wb-runtrigger, .pso-wb-runchev, .pso-wb-option { transition: none; }
}
`;

    // ---------------------------------------------------------------------
    // Pure helpers. Data crosses one boundary (HTTP / localStorage); the
    // components below trust the shapes the contract defines.
    // ---------------------------------------------------------------------

    const EMPTY = [];

    function asArray(value) {
      return Array.isArray(value) ? value : EMPTY;
    }

    function num(value) {
      const n = Number(value);
      return Number.isFinite(n) ? n : 0;
    }

    function text(value) {
      if (value === null || value === undefined) return '';
      return typeof value === 'string' ? value : String(value);
    }

    function fmt(template, vars) {
      let out = text(template);
      if (!vars) return out;
      const keys = Object.keys(vars);
      for (let i = 0; i < keys.length; i += 1) {
        out = out.split('{' + keys[i] + '}').join(String(vars[keys[i]]));
      }
      return out;
    }

    function formatNumber(value) {
      const n = num(value);
      try {
        return n.toLocaleString();
      } catch (error) {
        return String(n);
      }
    }

    function pad2(n) {
      return n < 10 ? '0' + n : String(n);
    }

    function validDate(value) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return null;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatClock(value) {
      const date = validDate(value);
      if (!date) return '—';
      return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
    }

    function formatDateTime(value) {
      const date = validDate(value);
      if (!date) return '—';
      return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate())
        + ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
    }

    function formatShortDateTime(value) {
      const date = validDate(value);
      if (!date) return '—';
      return pad2(date.getMonth() + 1) + '-' + pad2(date.getDate()) + ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
    }

    function toIso(value) {
      const date = validDate(value);
      return date ? date.toISOString() : undefined;
    }

    function formatDuration(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) return '—';
      if (ms < 1000) return Math.round(ms) + ' ms';
      if (ms < 60000) return (ms / 1000).toFixed(ms < 10000 ? 2 : 1) + ' s';
      const totalSec = Math.round(ms / 1000);
      if (totalSec < 3600) {
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return s ? m + 'm ' + pad2(s) + 's' : m + 'm';
      }
      const hours = Math.floor(totalSec / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      return minutes ? hours + 'h ' + minutes + 'm' : hours + 'h';
    }

    function shortId(value) {
      const id = text(value);
      return id.length > 8 ? id.slice(0, 8) : id || '—';
    }

    function viaLabel(t, via) {
      if (via === 'mode') return t('viaMode');
      if (via === 'invocation') return t('viaInvocation');
      if (via === 'skill-tool') return t('viaSkillTool');
      if (via === 'file-read') return t('viaFileRead');
      return t('viaUnknown');
    }

    function sortTools(list) {
      return asArray(list).filter(Boolean).slice().sort(function (a, b) {
        const diff = num(b.count) - num(a.count);
        if (diff !== 0) return diff;
        return text(a.name).localeCompare(text(b.name));
      });
    }

    function sortSkills(list) {
      return asArray(list).filter(Boolean).slice().sort(function (a, b) {
        const pa = a.pstack ? 0 : 1;
        const pb = b.pstack ? 0 : 1;
        if (pa !== pb) return pa - pb;
        const diff = num(b.count) - num(a.count);
        if (diff !== 0) return diff;
        return text(a.name).localeCompare(text(b.name));
      });
    }

    // ---------------------------------------------------------------------
    // Workbench helpers. Pure projections of the frozen overview summary and
    // rootDetail shapes. Nothing here invents a count or a pass.
    // ---------------------------------------------------------------------

    // The 22 real playbook files under poteto-mode/playbooks. figure-it-out
    // is the separate fallback entry, not a 23rd playbook.
    const PLAYBOOK_NAMES = Object.freeze([
      'authoring-a-skill', 'autonomous-run', 'autopilot-full', 'autopilot-stack',
      'babysit', 'bug-fix', 'eval', 'feature', 'hillclimb', 'investigation',
      'multi-phase-plan', 'opening-a-pr', 'pause-safely', 'perf-issue', 'prototype',
      'refactoring', 'runtime-forensics', 'session-pickup', 'shipping',
      'trace-forensics', 'visual-parity', 'worktree-cleanup',
    ]);
    const FALLBACK_ENTRY = 'figure-it-out';
    const PLAYBOOK_PATH_RE = /(?:^|\/)poteto-mode\/playbooks\/([a-z0-9-]+)\.md$/i;
    const FALLBACK_PATH_RE = /(?:^|\/)figure-it-out\/SKILL\.md$/i;

    const SUPPORT_SKILLS = ['how', 'why', 'unslop'];

    function parseToolInput(value) {
      const raw = text(value).trim();
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (error) {
        return {};
      }
    }

    // Only successful, direct evidence from the latest user turn counts:
    // a successful read of playbooks/<id>.md, or use of the figure-it-out
    // fallback. Whole-run playbook counts include other turns and subagents.
    function currentRequestPlaybookHits(timeline) {
      const list = asArray(timeline);
      let userEvent = null;
      for (let i = 0; i < list.length; i += 1) {
        const event = list[i];
        if (event && event.kind === 'user' && typeof event.turn === 'number') userEvent = event;
      }
      if (!userEvent) return { turn: null, hits: [] };
      const turn = userEvent.turn;
      const hits = [];
      const seen = new Set();
      const add = function (id, kind, event, via) {
        if (seen.has(id)) return;
        seen.add(id);
        hits.push({ id: id, kind: kind, fallback: kind === 'fallback', at: num(event.at), via: via });
      };
      if (/^\/figure-it-out(?:\s|$)/i.test(text(userEvent.text).trim())) {
        add(FALLBACK_ENTRY, 'fallback', userEvent, 'invocation');
      }
      for (let i = 0; i < list.length; i += 1) {
        const event = list[i];
        if (!event || event.kind !== 'tool' || event.turn !== turn || event.status !== 'ok') continue;
        const name = text(event.name).toLowerCase();
        const args = parseToolInput(event.input);
        if (name === 'read') {
          const filePath = text(args.file_path || args.path).replace(/\\/g, '/');
          const playbook = PLAYBOOK_PATH_RE.exec(filePath);
          if (playbook) {
            const id = playbook[1].toLowerCase();
            if (PLAYBOOK_NAMES.indexOf(id) !== -1) add(id, 'playbook', event, 'read');
            continue;
          }
          if (FALLBACK_PATH_RE.test(filePath)) add(FALLBACK_ENTRY, 'fallback', event, 'read');
        } else if (name === 'skill') {
          const skillName = text(args.name || event.skill).trim().toLowerCase();
          if (skillName === FALLBACK_ENTRY) add(FALLBACK_ENTRY, 'fallback', event, 'skill');
        }
      }
      return { turn: turn, hits: hits };
    }

    function skillCount(skills, name) {
      const target = text(name).toLowerCase();
      let total = 0;
      const list = asArray(skills);
      for (let i = 0; i < list.length; i += 1) {
        const skill = list[i];
        if (skill && text(skill.name).toLowerCase() === target) total += num(skill.count);
      }
      return total;
    }

    function firstUserEvent(timeline) {
      const list = asArray(timeline);
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].kind === 'user') return list[i];
      }
      return null;
    }

    function lastAssistantEvent(timeline) {
      const list = asArray(timeline);
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const ev = list[i];
        if (ev && ev.kind === 'assistant' && text(ev.text).trim() !== '') return ev;
      }
      return null;
    }

    function toolCallsByTurn(timeline) {
      const list = asArray(timeline);
      const map = new Map();
      for (let i = 0; i < list.length; i += 1) {
        const ev = list[i];
        if (!ev || (ev.kind !== 'turn' && ev.kind !== 'tool')) continue;
        if (typeof ev.turn !== 'number' || !Number.isFinite(ev.turn)) continue;
        let entry = map.get(ev.turn);
        if (!entry) {
          entry = { turn: ev.turn, count: 0 };
          map.set(ev.turn, entry);
        }
        if (ev.kind === 'tool') entry.count += 1;
      }
      return Array.from(map.values()).sort(function (a, b) { return a.turn - b.turn; });
    }

    function subagentRefs(summary, rootDetail) {
      if (rootDetail && Array.isArray(rootDetail.subagents)) return rootDetail.subagents;
      return summary ? asArray(summary.agents) : EMPTY;
    }

    function subagentSummary(summary, rootDetail) {
      const refs = subagentRefs(summary, rootDetail);
      let ended = 0;
      for (let i = 0; i < refs.length; i += 1) {
        if (refs[i] && refs[i].status !== 'running') ended += 1;
      }
      let total = refs.length;
      const reported = summary && summary.stats ? num(summary.stats.subagents) : 0;
      if (total === 0 && reported > 0) total = reported;
      return { total: total, ended: ended };
    }

    // Resolve a DSH conversation id to its pstack workspace. A conversation
    // can be a root run or one of its subagents. Non-pstack conversations
    // return null so the per-conversation tab can show an honest empty state.
    function conversationTargetFor(sessions, conversationId) {
      if (!conversationId) return null;
      const list = asArray(sessions);
      for (let i = 0; i < list.length; i += 1) {
        const session = list[i];
        if (!session) continue;
        if (session.id === conversationId) return { rootId: session.id, agentId: session.id };
        const agents = asArray(session.agents);
        for (let j = 0; j < agents.length; j += 1) {
          if (agents[j] && agents[j].id === conversationId) {
            return { rootId: session.id, agentId: conversationId };
          }
        }
      }
      return null;
    }

    function readStoredRoot() {
      try {
        return window.localStorage.getItem(ROOT_KEY) || '';
      } catch (error) {
        return '';
      }
    }

    function storeRoot(id) {
      try {
        if (id) window.localStorage.setItem(ROOT_KEY, id);
        else window.localStorage.removeItem(ROOT_KEY);
      } catch (error) {
        // storage is optional
      }
    }

    function badPayload() {
      const failure = new Error('invalid payload');
      failure.code = 'pso/bad-payload';
      return failure;
    }

    async function readEnvelope(response) {
      let body = null;
      try {
        body = await response.json();
      } catch (error) {
        body = null;
      }
      const envelopeError = body && typeof body === 'object' && body.error && typeof body.error === 'object' ? body.error : null;
      if (!response.ok || !body || body.ok !== true) {
        if (envelopeError) {
          const failure = new Error(text(envelopeError.message) || ('HTTP ' + response.status));
          failure.code = text(envelopeError.code);
          failure.status = response.status;
          throw failure;
        }
        if (!response.ok) {
          const failure = new Error('HTTP ' + response.status);
          failure.code = '';
          failure.status = response.status;
          throw failure;
        }
        throw badPayload();
      }
      if (!body.value || typeof body.value !== 'object') throw badPayload();
      return body.value;
    }

    function describeError(t, error) {
      const err = error || {};
      const code = text(err.code);
      if (code === 'pstack-observer/not-found') return t('errNotFound');
      if (code === 'pstack-observer/bad-request' || code === 'pstack-observer/invalid-id' || code === 'pstack-observer/missing-id') return t('errInvalid');
      if (code === 'pso/bad-payload') return t('errBadPayload');
      if (err.status) return text(err.message) || ('HTTP ' + err.status);
      if (code) return text(err.message) || t('errUnknown');
      return t('errNetwork');
    }

    async function copyText(value) {
      const payload = text(value);
      if (!payload) return false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(payload);
          return true;
        }
      } catch (error) {
        // fall back to execCommand below
      }
      try {
        const area = document.createElement('textarea');
        area.value = payload;
        area.setAttribute('readonly', 'readonly');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
        document.body.removeChild(area);
        return !!ok;
      } catch (error) {
        return false;
      }
    }

    // ---------------------------------------------------------------------
    // Icons. Inline SVG only, always aria-hidden.
    // ---------------------------------------------------------------------

    function IconMark(props) {
      const size = typeof props.size === 'number' ? props.size : 18;
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M4 7l8-4 8 4-8 4-8-4z' }),
        h('path', { d: 'M4 12l8 4 8-4' }),
        h('path', { d: 'M4 17l8 4 8-4', opacity: 0.6 }));
    }

    function IconRefresh(props) {
      return h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', className: props.spin ? 'pso-spin' : undefined, 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M13.2 6.4A5.6 5.6 0 1 0 13.6 9' }),
        h('path', { d: 'M13.4 2.8v3.8H9.6' }));
    }

    function IconSearch() {
      return h('svg', { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false' },
        h('circle', { cx: 6.8, cy: 6.8, r: 4.3 }),
        h('path', { d: 'M10 10l3.4 3.4' }));
    }

    function IconClose() {
      return h('svg', { width: 11, height: 11, viewBox: '0 0 12 12', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M3 3l6 6M9 3l-6 6' }));
    }

    function IconChevron() {
      return h('svg', { width: 11, height: 11, viewBox: '0 0 12 12', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { d: 'M4 2.5L7.5 6 4 9.5' }));
    }

    function StatusGlyph(props) {
      const status = props.status === 'completed' ? 'completed' : (props.status === 'in_progress' ? 'in_progress' : 'pending');
      const common = { width: 14, height: 14, viewBox: '0 0 16 16', className: 'pso-status-glyph', 'aria-hidden': true, focusable: 'false' };
      if (status === 'completed') {
        return h('svg', common,
          h('circle', { cx: 8, cy: 8, r: 6.5, fill: 'currentColor' }),
          h('path', { d: 'M4.9 8.2l2.1 2.1 4.1-4.6', fill: 'none', stroke: 'var(--dsw-alias-bg-layer-1)', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }));
      }
      if (status === 'in_progress') {
        return h('svg', common,
          h('circle', { cx: 8, cy: 8, r: 5.75, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 }),
          h('path', { d: 'M8 2.25a5.75 5.75 0 0 1 0 11.5z', fill: 'currentColor' }));
      }
      return h('svg', common, h('circle', { cx: 8, cy: 8, r: 5.75, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 }));
    }

    // ---------------------------------------------------------------------
    // Presentational components.
    // ---------------------------------------------------------------------

    function WorkbenchUtility(props) {
      const t = props.t;
      const data = props.overviewData || null;
      const loading = !!props.loading;
      const totals = data && data.totals ? data.totals : null;
      let statusKey = 'wbStatusLive';
      let tone = 'live';
      if (props.hasError) {
        statusKey = data ? 'wbStatusStale' : 'wbStatusError';
        tone = data ? 'stale' : 'error';
      } else if (!data) {
        statusKey = loading ? 'wbStatusScanning' : 'wbStatusEmpty';
        tone = loading ? 'scanning' : 'empty';
      } else if (num(totals && totals.runs) === 0) {
        statusKey = 'wbStatusEmpty';
        tone = 'empty';
      }
      const generatedAt = props.generatedAt;
      return h('div', { className: 'pso-wb-requtility', role: 'group', 'aria-label': t('wbHeaderLabel'), title: t('autoHint') },
        h('div', { className: 'pso-wb-utilrow' },
          h('span', { className: 'pso-wb-status pso-wb-status-' + tone },
            h('span', { className: 'pso-wb-status-dot', 'aria-hidden': 'true' }),
            t(statusKey)),
          h('span', { className: 'pso-wb-updated', title: generatedAt ? formatDateTime(generatedAt) : undefined },
            generatedAt ? fmt(t('updatedAt'), { time: formatClock(generatedAt) }) : t('wbUpdatedNever'))),
        h('div', { className: 'pso-wb-utilrow' },
          totals
            ? h('span', { className: 'pso-wb-runs' }, fmt(t('wbRunsLine'), { runs: formatNumber(totals.runs), running: formatNumber(totals.running) }))
            : null,
          h('span', { className: 'pso-wb-autohint', title: t('autoHint') },
            h('span', { className: 'pso-wb-autodot', 'aria-hidden': 'true' }),
            t('wbAutoShort')),
          props.isScoped && props.exploreAll
            ? h('button', { type: 'button', className: 'pso-wb-backbtn pso-wb-cut', onClick: props.onBackToConversation }, t('scopedBack'))
            : null,
          h('button', {
            type: 'button',
            className: 'pso-wb-refresh pso-wb-cut',
            onClick: props.onRefresh,
            disabled: loading,
            'aria-busy': loading ? 'true' : undefined,
            title: t('refreshTitle'),
          },
          h(IconRefresh, { spin: loading }),
          h('span', null, loading ? t('refreshing') : t('refresh')))));
    }

    function Metrics(props) {
      const t = props.t;
      const totals = props.totals || {};
      const items = [
        { key: 'runs', label: t('metricRuns'), value: num(totals.runs) },
        { key: 'projects', label: t('metricProjects'), value: num(totals.projects) },
        { key: 'running', label: t('metricRunning'), value: num(totals.running), live: true },
        { key: 'toolCalls', label: t('metricToolCalls'), value: num(totals.toolCalls) },
        { key: 'subagents', label: t('metricSubagents'), value: num(totals.subagents) },
        { key: 'skills', label: t('metricSkills'), value: num(totals.skills) },
      ];
      return h('div', { className: 'pso-metrics', role: 'group', 'aria-label': t('metricsLabel') },
        items.map(function (item) {
          return h('div', { key: item.key, className: 'pso-metric' + (item.live && item.value > 0 ? ' pso-metric-live' : '') },
            h('span', { className: 'pso-metric-label' }, item.label),
            h('span', { className: 'pso-metric-value' },
              item.live && item.value > 0 ? h('span', { className: 'pso-dot pso-dot-running pso-pulse', 'aria-hidden': 'true' }) : null,
              formatNumber(item.value)));
        }));
    }

    function ErrorAlert(props) {
      const t = props.t;
      return h('div', { className: 'pso-alert' + (props.compact ? ' pso-alert-compact' : ''), role: 'alert' },
        h('span', { className: 'pso-alert-icon', 'aria-hidden': 'true' }, '!'),
        h('div', { className: 'pso-alert-body' },
          h('strong', { className: 'pso-alert-title' }, props.title),
          h('div', { className: 'pso-alert-text' }, describeError(t, props.error))),
        props.onRetry ? h('button', { type: 'button', className: 'pso-btn pso-btn-small', onClick: props.onRetry }, t('retry')) : null);
    }

    function FirstLoading(props) {
      const t = props.t;
      return h('div', { className: 'pso-firstload', role: 'status', 'aria-live': 'polite' },
        h('span', { className: 'pso-spinner', 'aria-hidden': 'true' }),
        h('div', null,
          h('strong', { className: 'pso-firstload-title' }, t('loadingFirstTitle')),
          h('p', { className: 'pso-firstload-body' }, t('loadingFirstBody'))));
    }

    function DetailSkeleton(props) {
      return h('div', { className: 'pso-panel pso-loading-panel', role: 'status', 'aria-live': 'polite' },
        h('span', { className: 'pso-spinner', 'aria-hidden': 'true' }),
        h('span', null, props.t('detailLoading')),
        h('div', { className: 'pso-skel-body', 'aria-hidden': 'true' },
          h('div', { className: 'pso-skel-line pso-skel-w40' }),
          h('div', { className: 'pso-skel-line pso-skel-w70' }),
          h('div', { className: 'pso-skel-line pso-skel-w55' }),
          h('div', { className: 'pso-skel-block' })));
    }

    function SessionItem(props) {
      const t = props.t;
      const session = props.session || {};
      const project = session.project || {};
      const stats = session.stats || {};
      const running = session.status === 'running';
      const selected = !!props.selected;
      const title = text(session.title) || t('untitledRun');
      return h('button', {
        type: 'button',
        className: 'pso-session',
        'aria-current': selected ? 'true' : undefined,
        title: title,
        onClick: function () { props.onSelect(session.id); },
      },
      h('span', { className: 'pso-session-top' },
        h('span', { className: 'pso-session-title' }, title),
        running ? h('span', { className: 'pso-session-live' }, h('span', { className: 'pso-dot pso-dot-running pso-pulse', 'aria-hidden': 'true' }), t('statusRunning')) : null),
      h('span', { className: 'pso-session-project' },
        h('span', { className: 'pso-project-chip' }, text(project.name) || t('projectFallback')),
        h('span', { className: 'pso-session-path', title: text(project.path) }, text(project.path) || '—')),
      h('span', { className: 'pso-session-meta' },
        h('span', null, formatShortDateTime(session.lastEventAt)),
        h('span', null, fmt(t('sessionMetaTools'), { n: formatNumber(stats.toolCalls) })),
        h('span', null, fmt(t('sessionMetaSkills'), { n: formatNumber(stats.skills) })),
        num(stats.subagents) > 0 ? h('span', null, fmt(t('sessionMetaAgents'), { n: formatNumber(stats.subagents) })) : null,
        session.agentPreset ? h('span', { className: 'pso-session-preset' }, text(session.agentPreset)) : null));
    }

    function Rail(props) {
      const t = props.t;
      const sessions = props.sessions;
      const filtered = props.filteredSessions;
      const projects = props.projects;
      const query = props.query;
      const projectFilter = props.projectFilter;
      const active = query.trim() !== '' || projectFilter !== 'all';
      const index = props.index || {};
      const list = filtered.length
        ? h('ul', { className: 'pso-sessions', role: 'list', 'aria-label': t('sessionsNavLabel') },
          filtered.map(function (session) {
            return h('li', { key: session.id },
              h(SessionItem, { t: t, session: session, selected: session.id === props.selectedRootId, onSelect: props.onSelect }));
          }))
        : h('div', { className: 'pso-rail-empty' },
          h('strong', { className: 'pso-rail-empty-title' }, t('listEmptyTitle')),
          h('span', null, t('listEmptyBody')),
          active ? h('button', { type: 'button', className: 'pso-btn pso-btn-small', onClick: props.onClearFilters }, t('clearFilters')) : null);
      return h('aside', { className: 'pso-rail' },
        h('div', { className: 'pso-rail-head' },
          h('div', { className: 'pso-rail-title-row' },
            h('h2', { className: 'pso-rail-title' }, t('railTitle')),
            h('span', { className: 'pso-count-pill' }, fmt(t('totalCount'), { total: formatNumber(sessions.length) }))),
          h('div', { className: 'pso-search-wrap' },
            h('span', { className: 'pso-search-icon' }, h(IconSearch)),
            h('input', {
              type: 'search',
              className: 'pso-search',
              value: query,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchLabel'),
              autoComplete: 'off',
              autoCorrect: 'off',
              autoCapitalize: 'off',
              spellCheck: false,
              onChange: function (event) { props.onQueryChange(event.target.value); },
            }),
            query ? h('button', { type: 'button', className: 'pso-search-clear', 'aria-label': t('clearSearch'), title: t('clearSearch'), onClick: function () { props.onQueryChange(''); } }, h(IconClose)) : null),
          h('select', {
            className: 'pso-select',
            value: projectFilter,
            'aria-label': t('projectFilterLabel'),
            onChange: function (event) { props.onProjectFilterChange(event.target.value); },
          },
          h('option', { value: 'all' }, t('allProjects')),
          projects.map(function (project, i) {
            const path = text(project && project.path);
            return h('option', { key: path || ('project-' + i), value: path },
              fmt(t('projectOption'), { name: text(project && project.name) || path || t('projectFallback'), runs: formatNumber(project && project.runs) }));
          })),
          active ? h('div', { className: 'pso-filter-state' },
            h('span', null, fmt(t('shownCount'), { shown: formatNumber(filtered.length), total: formatNumber(sessions.length) })),
            h('button', { type: 'button', className: 'pso-link-btn', onClick: props.onClearFilters }, t('clearFilters'))) : null),
        list,
        h('div', { className: 'pso-rail-foot' },
          fmt(t('indexFoot'), { files: formatNumber(index.files), indexed: formatNumber(index.indexed), errors: formatNumber(index.errors) })));
    }

    function CopyRow(props) {
      const t = props.t;
      const state = props.copied === props.target ? 'ok' : (props.copied === (props.target + ':fail') ? 'fail' : '');
      return h('div', { className: 'pso-id-row' },
        h('span', { className: 'pso-k' }, props.label),
        h('code', { className: 'pso-id', title: props.id }, props.id),
        h('button', {
          type: 'button',
          className: 'pso-copy',
          'aria-label': props.target === 'root' ? t('copyRootAria') : t('copyAgentAria'),
          onClick: function () { props.onCopy(props.id, props.target); },
        }, t('copy')),
        state ? h('span', { className: 'pso-copy-feedback' + (state === 'fail' ? ' pso-copy-feedback-fail' : ''), role: 'status', 'aria-live': 'polite' }, state === 'ok' ? t('copied') : t('copyFailed')) : null);
    }

    function DetailHeader(props) {
      const t = props.t;
      const summary = props.summary;
      const detail = props.detail;
      const rootId = props.rootId;
      const activeAgentId = props.activeAgentId;
      const isChild = !!activeAgentId && activeAgentId !== rootId;
      const project = summary && summary.project ? summary.project : null;
      let title = '';
      if (isChild) {
        title = (detail ? (text(detail.name) || text(detail.label)) : '') || (detail ? text(detail.title) : '') || shortId(activeAgentId);
      } else {
        title = (detail ? text(detail.title) : '') || (summary ? text(summary.title) : '') || shortId(rootId);
      }
      const status = isChild
        ? (detail ? (detail.status === 'running' ? 'running' : 'ended') : '')
        : ((detail && (detail.status === 'running' || detail.status === 'ended')) ? detail.status : (summary ? (summary.status === 'running' ? 'running' : 'ended') : ''));
      const preset = (detail ? text(detail.agentPreset) : '') || (isChild ? '' : (summary ? text(summary.agentPreset) : ''));
      const createdAt = detail && typeof detail.createdAt === 'number' ? detail.createdAt : (summary ? summary.createdAt : 0);
      const lastEventAt = detail && typeof detail.lastEventAt === 'number' ? detail.lastEventAt : (summary ? summary.lastEventAt : 0);
      const durationMs = detail && typeof detail.durationMs === 'number' ? detail.durationMs : (summary ? summary.durationMs : null);
      const pstack = (detail && detail.pstack) || (isChild ? null : (summary && summary.pstack)) || null;
      const pstackTools = pstack ? asArray(pstack.tools) : EMPTY;
      const cwd = project ? '' : (detail ? text(detail.cwd) : (summary ? text(summary.cwd) : ''));
      const metaRow = h('div', { className: 'pso-meta-row' },
        h('span', { className: 'pso-meta-item' }, h('span', { className: 'pso-k' }, t('presetLabel')), h('span', { className: 'pso-meta-value' }, preset || t('presetNone'))),
        h('span', { className: 'pso-meta-item' }, h('span', { className: 'pso-k' }, t('createdLabel')), h('span', { className: 'pso-meta-value', title: formatDateTime(createdAt) }, formatDateTime(createdAt))),
        h('span', { className: 'pso-meta-item' }, h('span', { className: 'pso-k' }, t('lastActiveLabel')), h('span', { className: 'pso-meta-value', title: formatDateTime(lastEventAt) }, formatDateTime(lastEventAt))),
        h('span', { className: 'pso-meta-item' }, h('span', { className: 'pso-k' }, t('durationLabel')), h('span', { className: 'pso-meta-value' }, formatDuration(durationMs))));
      return h('section', { className: 'pso-detail-head', 'aria-label': t('runDetailLabel') },
        h('div', { className: 'pso-dh-top' },
          h('div', { className: 'pso-dh-badges' },
            h('span', { className: 'pso-brand-tag' }, h(IconMark, { size: 12 }), 'pstack'),
            status ? h('span', { className: 'pso-status pso-status-' + status },
              h('span', { className: 'pso-dot pso-dot-' + (status === 'running' ? 'running pso-pulse' : 'ended'), 'aria-hidden': 'true' }),
              status === 'running' ? t('statusRunning') : t('statusEnded')) : null,
            h('span', { className: 'pso-kind' }, isChild ? t('agentSub') : t('agentMain')))),
        h('h2', { className: 'pso-run-title' }, title),
        project
          ? h('div', { className: 'pso-run-project' },
            h('span', { className: 'pso-project-name' }, text(project.name) || t('projectFallback')),
            h('span', { className: 'pso-project-path' }, text(project.path)))
          : (cwd ? h('div', { className: 'pso-run-project' }, h('span', { className: 'pso-project-path' }, cwd)) : null),
        h('div', { className: 'pso-id-rows' },
          h(CopyRow, { t: t, label: t('rootIdLabel'), id: rootId, target: 'root', copied: props.copied, onCopy: props.onCopy }),
          isChild ? h(CopyRow, { t: t, label: t('agentIdLabel'), id: activeAgentId, target: 'agent', copied: props.copied, onCopy: props.onCopy }) : null),
        metaRow,
        pstack ? h('div', { className: 'pso-pstack-row' },
          h('span', { className: 'pso-mode ' + (pstack.modeActive ? 'pso-mode-on' : 'pso-mode-off') }, pstack.modeActive ? t('pstackModeOn') : t('pstackModeOff')),
          pstackTools.length ? h('span', { className: 'pso-pstack-tools' },
            h('span', { className: 'pso-k' }, t('pstackToolsLabel')),
            pstackTools.map(function (name, i) { return h('code', { key: text(name) + ':' + i, className: 'pso-pstack-tool' }, text(name)); })) : null) : null);
    }

    function statCell(label, value, error) {
      return { label: label, value: value, error: !!error };
    }

    function StatsStrip(props) {
      const t = props.t;
      const summary = props.summary;
      const detail = props.detail;
      const isChild = !!props.isChild;
      const rows = [];
      if (summary && summary.stats) {
        const s = summary.stats;
        rows.push({
          key: 'run',
          label: t('runStatsLabel'),
          cells: [
            statCell(t('statTurns'), formatNumber(s.turns)),
            statCell(t('statToolCalls'), formatNumber(s.toolCalls)),
            statCell(t('statToolErrors'), formatNumber(s.toolErrors), num(s.toolErrors) > 0),
            statCell(t('statAssistant'), formatNumber(s.assistantMessages)),
            statCell(t('statUser'), formatNumber(s.userMessages)),
            statCell(t('statSkills'), formatNumber(s.skills)),
            statCell(t('statSubagents'), formatNumber(s.subagents)),
            statCell(t('statDuration'), formatDuration(summary.durationMs)),
          ],
        });
      }
      if (detail && detail.counts && (isChild || !summary)) {
        const c = detail.counts;
        rows.push({
          key: 'agent',
          label: t(isChild ? 'agentStatsLabel' : 'selfStatsLabel'),
          cells: [
            statCell(t('statTurns'), formatNumber(c.turns)),
            statCell(t('statToolCalls'), formatNumber(c.toolCalls)),
            statCell(t('statToolErrors'), formatNumber(c.toolErrors), num(c.toolErrors) > 0),
            statCell(t('statAssistant'), formatNumber(c.assistantMessages)),
            statCell(t('statUser'), formatNumber(c.userMessages)),
            statCell(t('statSkills'), formatNumber(asArray(detail.skills).length)),
            statCell(t('statDuration'), formatDuration(detail.durationMs)),
          ],
        });
      }
      if (!rows.length) return null;
      return h('section', { className: 'pso-stats', 'aria-label': t('detailLabel') },
        rows.map(function (row) {
          return h('div', { key: row.key, className: 'pso-stats-row' },
            h('div', { className: 'pso-stats-label' }, row.label),
            h('div', { className: 'pso-stats-grid' },
              row.cells.map(function (cell, i) {
                return h('div', { key: i, className: 'pso-stat' + (cell.error ? ' pso-stat-error' : '') },
                  h('span', { className: 'pso-stat-value' }, cell.value),
                  h('span', { className: 'pso-stat-label' }, cell.label));
              })));
        }));
    }

    function AgentTabs(props) {
      const t = props.t;
      const rootId = props.rootId;
      const summary = props.summary;
      const rootDetail = props.rootDetail;
      const refs = rootDetail ? asArray(rootDetail.subagents) : (summary ? asArray(summary.agents) : EMPTY);
      const tabs = [];
      const seen = {};
      seen[rootId] = true;
      const mainOwnCalls = rootDetail && rootDetail.counts ? num(rootDetail.counts.toolCalls) : (summary && summary.stats ? num(summary.stats.toolCalls) : 0);
      tabs.push({
        id: rootId,
        name: t('agentMain'),
        preset: (rootDetail ? text(rootDetail.agentPreset) : '') || (summary ? text(summary.agentPreset) : ''),
        status: (rootDetail && rootDetail.status === 'running') || (!rootDetail && summary && summary.status === 'running') ? 'running' : 'ended',
        toolCalls: mainOwnCalls,
      });
      for (let i = 0; i < refs.length; i += 1) {
        const ref = refs[i];
        if (!ref || !ref.id || seen[ref.id]) continue;
        seen[ref.id] = true;
        tabs.push({
          id: ref.id,
          name: text(ref.name) || text(ref.label) || shortId(ref.id),
          preset: text(ref.agentPreset),
          status: ref.status === 'running' ? 'running' : 'ended',
          toolCalls: num(ref.toolCalls),
        });
      }
      return h('div', { className: 'pso-agent-tabs', role: 'group', 'aria-label': t('agentTabsLabel') },
        tabs.map(function (tab) {
          const selected = tab.id === props.activeAgentId;
          const running = tab.status === 'running';
          return h('button', {
            key: tab.id,
            type: 'button',
            className: 'pso-agent-tab',
            'aria-pressed': selected,
            title: tab.name + ' · ' + tab.id,
            onClick: function () { props.onSelect(tab.id); },
          },
          h('span', { className: 'pso-agent-tab-top' },
            h('span', { className: 'pso-dot ' + (running ? 'pso-dot-running pso-pulse' : 'pso-dot-ended'), 'aria-hidden': 'true' }),
            h('span', { className: 'pso-agent-tab-name' }, tab.name)),
          h('span', { className: 'pso-agent-tab-meta' },
            h('span', null, running ? t('statusRunning') : t('statusEnded')),
            tab.preset ? h('span', { className: 'pso-sep', 'aria-hidden': 'true' }, '·') : null,
            tab.preset ? h('span', { className: 'pso-preset' }, tab.preset) : null,
            h('span', { className: 'pso-sep', 'aria-hidden': 'true' }, '·'),
            h('span', null, fmt(t('tabCalls'), { n: formatNumber(tab.toolCalls) }))));
        }));
    }

    function SkillPanel(props) {
      const t = props.t;
      const scope = props.scope;
      const items = useMemo(function () { return sortSkills(props.skills); }, [props.skills]);
      const playbooks = useMemo(function () { return asArray(props.playbooks).filter(Boolean); }, [props.playbooks]);
      const body = items.length
        ? h('ul', { className: 'pso-skill-list' }, items.map(function (skill, index) {
          const name = text(skill.name) || '—';
          const via = asArray(skill.via);
          return h('li', { key: name + ':' + index, className: 'pso-skill' + (skill.pstack ? ' pso-skill-pstack' : '') },
            h('div', { className: 'pso-skill-main' },
              h('code', { className: 'pso-skill-name' }, name),
              skill.pstack ? h('span', { className: 'pso-badge pso-badge-pstack' }, t('badgePstack')) : null,
              via.map(function (v, vi) {
                const label = viaLabel(t, v);
                return h('span', { key: String(v) + ':' + vi, className: 'pso-via', title: fmt(t('skillViaAria'), { via: label }) }, label);
              })),
            h('div', { className: 'pso-skill-stats' },
              typeof skill.agents === 'number' && Number.isFinite(skill.agents)
                ? h('span', { className: 'pso-skill-agents' }, fmt(t('skillAgents'), { n: formatNumber(skill.agents) }))
                : null,
              h('span', { className: 'pso-skill-count' }, fmt(t('skillCount'), { n: formatNumber(skill.count) }))));
        }))
        : h('div', { className: 'pso-empty-inline' }, t(scope === 'run' ? 'skillsEmptyRun' : 'skillsEmptyAgent'));
      return h('section', { className: 'pso-panel pso-skills', 'aria-label': t('skillsTitle') },
        h('div', { className: 'pso-panel-head' },
          h('div', { className: 'pso-panel-title-wrap' },
            h('h3', { className: 'pso-panel-title' }, t('skillsTitle')),
            h('span', { className: 'pso-panel-sub' }, t(scope === 'run' ? 'skillsScopeRun' : 'skillsScopeSelf'))),
          h('span', { className: 'pso-panel-count' }, formatNumber(items.length))),
        body,
        playbooks.length ? h('div', { className: 'pso-playbooks' },
          h('span', { className: 'pso-playbooks-label' }, t('playbooksTitle')),
          playbooks.map(function (pb, i) {
            const name = text(pb && pb.name) || '—';
            return h('span', { key: name + ':' + i, className: 'pso-playbook' },
              h('code', null, name),
              h('span', { className: 'pso-playbook-count' }, fmt(t('skillCount'), { n: formatNumber(pb && pb.count) })));
          })) : null);
    }

    function ToolPanel(props) {
      const t = props.t;
      const scope = props.scope;
      const tools = useMemo(function () { return sortTools(props.tools); }, [props.tools]);
      let maxCount = 1;
      for (let i = 0; i < tools.length; i += 1) maxCount = Math.max(maxCount, num(tools[i].count));
      const body = tools.length
        ? h('ul', { className: 'pso-tool-list' }, tools.map(function (tool, index) {
          const name = text(tool.name) || '—';
          const count = num(tool.count);
          const errors = num(tool.errors);
          const pstack = name.indexOf('pstack_') === 0;
          const delegate = name === 'pstack_subagent' || name === 'connector_subagent';
          const pct = Math.max(2, Math.round((count / maxCount) * 100));
          return h('li', { key: name + ':' + index, className: 'pso-tool-row' + (pstack ? ' pso-tool-row-pstack' : '') },
            h('div', { className: 'pso-tool-id' },
              h('code', { className: 'pso-tool-row-name' }, name),
              pstack ? h('span', { className: 'pso-badge pso-badge-pstack' }, t('badgePstack')) : null,
              delegate ? h('span', { className: 'pso-badge pso-badge-delegate' }, t('badgeDelegate')) : null),
            h('div', { className: 'pso-tool-track', 'aria-hidden': 'true' },
              h('span', { className: 'pso-tool-bar', style: { width: pct + '%' } })),
            h('div', { className: 'pso-tool-num' },
              h('span', { className: 'pso-tool-count' }, formatNumber(count)),
              errors > 0 ? h('span', { className: 'pso-tool-errors', title: fmt(t('toolErrorsTitle'), { n: formatNumber(errors) }) }, fmt(t('toolErrors'), { n: formatNumber(errors) })) : null));
        }))
        : h('div', { className: 'pso-empty-inline' }, t(scope === 'run' ? 'toolsEmptyRun' : 'toolsEmptyAgent'));
      return h('section', { className: 'pso-panel pso-tools', 'aria-label': t('toolsTitle') },
        h('div', { className: 'pso-panel-head' },
          h('div', { className: 'pso-panel-title-wrap' },
            h('h3', { className: 'pso-panel-title' }, t('toolsTitle')),
            h('span', { className: 'pso-panel-sub' }, t(scope === 'run' ? 'toolsScopeRun' : 'toolsScopeSelf'))),
          h('span', { className: 'pso-panel-count' }, formatNumber(tools.length))),
        body);
    }

    function PlanPanel(props) {
      const t = props.t;
      const todos = asArray(props.todos).filter(Boolean);
      if (!todos.length) return null;
      let done = 0;
      for (let i = 0; i < todos.length; i += 1) if (todos[i].status === 'completed') done += 1;
      const total = todos.length;
      const pct = Math.max(0, Math.min(100, Math.round((done / total) * 100)));
      return h('section', { className: 'pso-panel pso-plan', 'aria-label': t('planTitle') },
        h('div', { className: 'pso-panel-head' },
          h('div', { className: 'pso-panel-title-wrap' },
            h('h3', { className: 'pso-panel-title' }, t('planTitle'))),
          h('span', { className: 'pso-panel-count' }, fmt(t('planProgress'), { done: formatNumber(done), total: formatNumber(total) }))),
        h('div', { className: 'pso-plan-progress', 'aria-hidden': 'true' },
          h('span', { className: 'pso-plan-progress-bar', style: { width: pct + '%' } })),
        h('ol', { className: 'pso-plan-list' }, todos.map(function (todo, index) {
          const status = todo.status === 'completed' ? 'completed' : (todo.status === 'in_progress' ? 'in_progress' : 'pending');
          const statusText = t(status === 'completed' ? 'todoCompleted' : (status === 'in_progress' ? 'todoInProgress' : 'todoPending'));
          return h('li', { key: index, className: 'pso-todo pso-todo-' + status },
            h(StatusGlyph, { status: status }),
            h('span', { className: 'pso-sr' }, statusText + ': '),
            h('span', { className: 'pso-todo-text' }, text(todo.content)));
        })));
    }

    // ---------------------------------------------------------------------
    // Timeline. Its filter, render limit and expanded tool set live here and
    // reset only when the parent remounts it (agent switch), so the 4s
    // refresh never collapses what the reader opened.
    // ---------------------------------------------------------------------

    function passesFilter(ev, filter) {
      if (!ev) return false;
      if (ev.kind === 'turn') return true;
      if (filter === 'tools') return ev.kind === 'tool';
      if (filter === 'dialog') return ev.kind === 'user' || ev.kind === 'assistant';
      return ev.kind === 'tool' || ev.kind === 'user' || ev.kind === 'assistant';
    }

    function TurnRow(props) {
      const t = props.t;
      const ev = props.ev;
      const status = ev.status === 'ended' ? 'ended' : (ev.status === 'running' ? 'running' : 'completed');
      const tone = status === 'running' ? 'run' : (status === 'ended' ? 'warn' : 'muted');
      const statusKey = status === 'running' ? 'turnStatusRunning' : (status === 'ended' ? 'turnStatusEnded' : 'turnStatusCompleted');
      const duration = typeof ev.endedAt === 'number' && typeof ev.at === 'number' ? formatDuration(ev.endedAt - ev.at) : t('turnOpen');
      return h('li', { className: 'pso-ev pso-ev-turn' },
        h('div', { className: 'pso-turn' },
          h('span', { className: 'pso-turn-line', 'aria-hidden': 'true' }),
          h('span', { className: 'pso-turn-label' }, fmt(t('turnLabel'), { n: ev.turn === undefined || ev.turn === null ? '?' : formatNumber(ev.turn) })),
          h('span', { className: 'pso-turn-status pso-tone-' + tone }, t(statusKey)),
          h('span', { className: 'pso-turn-dur' }, duration),
          h('span', { className: 'pso-turn-time' }, formatClock(ev.at)),
          ev.reason ? h('span', { className: 'pso-turn-reason' }, text(ev.reason)) : null,
          h('span', { className: 'pso-turn-line', 'aria-hidden': 'true' })));
    }

    function MessageRow(props) {
      const t = props.t;
      const ev = props.ev;
      const isUser = ev.kind === 'user';
      const bodyText = text(ev.text);
      return h('li', { className: 'pso-ev pso-ev-msg' },
        h('time', { className: 'pso-ev-time', dateTime: toIso(ev.at), title: formatDateTime(ev.at) }, formatClock(ev.at)),
        h('div', { className: 'pso-msg ' + (isUser ? 'pso-msg-user' : 'pso-msg-assistant') },
          h('div', { className: 'pso-msg-meta' },
            h('span', { className: 'pso-role' }, isUser ? t('roleUser') : t('roleAssistant')),
            ev.turn !== undefined && ev.turn !== null ? h('span', { className: 'pso-msg-turn' }, fmt(t('turnLabel'), { n: formatNumber(ev.turn) })) : null,
            ev.clipped ? h('span', { className: 'pso-clipped' }, t('clipped')) : null),
          h('div', { className: 'pso-msg-text' }, bodyText || t('emptyMessage'))));
    }

    function ToolEventRow(props) {
      const t = props.t;
      const ev = props.ev;
      const expanded = !!props.expanded;
      const name = text(ev.name) || 'tool';
      const isPstack = ev.pstack === true || name.indexOf('pstack_') === 0;
      const skillName = text(ev.skill);
      const isSkill = name === 'skill' || skillName !== '';
      const isDelegate = name === 'pstack_subagent' || name === 'connector_subagent';
      const status = ev.status === 'error' ? 'error' : (ev.status === 'ok' ? 'ok' : 'running');
      const input = typeof ev.input === 'string' ? ev.input : (ev.input === null || ev.input === undefined ? '' : String(ev.input));
      const hasOutput = typeof ev.output === 'string';
      const output = hasOutput ? ev.output : '';
      const canExpand = input.length > 0 || hasOutput;
      const duration = typeof ev.durationMs === 'number' && Number.isFinite(ev.durationMs) ? formatDuration(ev.durationMs) : '';
      const summary = text(ev.summary);
      const statusKey = status === 'error' ? 'toolStatusError' : (status === 'ok' ? 'toolStatusOk' : 'toolStatusRunning');
      const tone = status === 'error' ? 'error' : (status === 'ok' ? 'ok' : 'run');
      const parts = [
        h('span', { key: 'dot', className: 'pso-dot pso-dot-' + status + (status === 'running' ? ' pso-pulse' : ''), 'aria-hidden': 'true' }),
        h('code', { key: 'name', className: 'pso-ev-name' }, name),
        isPstack ? h('span', { key: 'pstack', className: 'pso-badge pso-badge-pstack' }, t('badgePstack')) : null,
        isSkill ? h('span', { key: 'skill', className: 'pso-badge pso-badge-skill' }, skillName ? fmt(t('badgeSkillName'), { skill: skillName }) : t('badgeSkill')) : null,
        isDelegate ? h('span', { key: 'delegate', className: 'pso-badge pso-badge-delegate' }, t('badgeDelegate')) : null,
        h('span', { key: 'status', className: 'pso-ev-status pso-tone-' + tone }, t(statusKey)),
        h('span', { key: 'spacer', className: 'pso-spacer', 'aria-hidden': 'true' }),
        duration ? h('span', { key: 'dur', className: 'pso-ev-dur' }, duration) : null,
        canExpand ? h('span', { key: 'chev', className: 'pso-chev' + (expanded ? ' pso-chev-open' : ''), 'aria-hidden': 'true' }, h(IconChevron)) : null,
      ];
      if (summary) parts.push(h('span', { key: 'summary', className: 'pso-ev-summary' }, summary));
      const head = canExpand
        ? h('button', { type: 'button', className: 'pso-ev-head pso-ev-head-btn', 'aria-expanded': expanded, onClick: props.onToggle }, parts)
        : h('div', { className: 'pso-ev-head' }, parts);
      let detail = null;
      if (expanded && canExpand) {
        const blocks = [];
        if (input.length > 0) {
          blocks.push(h('div', { key: 'input', className: 'pso-ev-block' },
            h('div', { className: 'pso-ev-block-title' }, t('toolInput')),
            h('pre', { className: 'pso-pre' }, input)));
        }
        if (hasOutput) {
          blocks.push(h('div', { key: 'output', className: 'pso-ev-block' },
            h('div', { className: 'pso-ev-block-title' }, t('toolOutput')),
            h('pre', { className: 'pso-pre' }, output.length > 0 ? output : t('emptyValue'))));
        } else {
          blocks.push(h('div', { key: 'note', className: 'pso-ev-note' }, t('toolOutputMissing')));
        }
        detail = h('div', { className: 'pso-ev-detail' }, blocks);
      }
      const cardClass = 'pso-ev-card'
        + (isPstack ? ' pso-ev-card-pstack' : '')
        + (isSkill ? ' pso-ev-card-skill' : '')
        + (status === 'error' ? ' pso-ev-card-error' : '');
      return h('li', { className: 'pso-ev pso-ev-tool' },
        h('time', { className: 'pso-ev-time', dateTime: toIso(ev.at), title: formatDateTime(ev.at) }, formatClock(ev.at)),
        h('div', { className: cardClass }, head, detail));
    }

    function EventRow(props) {
      const ev = props.ev;
      if (!ev) return null;
      if (ev.kind === 'turn') return h(TurnRow, props);
      if (ev.kind === 'user' || ev.kind === 'assistant') return h(MessageRow, props);
      return null;
    }

    function Timeline(props) {
      const t = props.t;
      const events = props.events;
      const agentId = props.agentId;
      const [filter, setFilter] = useState('all');
      const [limit, setLimit] = useState(TIMELINE_PAGE);
      const [expandedTools, setExpandedTools] = useState(function () { return new Set(); });

      const changeFilter = useCallback(function (next) {
        setFilter(next);
        setLimit(TIMELINE_PAGE);
      }, []);
      const showMore = useCallback(function () {
        setLimit(function (value) { return value + TIMELINE_PAGE; });
      }, []);
      const toggleTool = useCallback(function (key) {
        setExpandedTools(function (prev) {
          const next = new Set(prev);
          if (next.has(key)) next.delete(key);
          else next.add(key);
          return next;
        });
      }, []);

      const counts = useMemo(function () {
        let turns = 0;
        let tools = 0;
        let dialog = 0;
        for (let i = 0; i < events.length; i += 1) {
          const ev = events[i];
          if (!ev) continue;
          if (ev.kind === 'turn') turns += 1;
          else if (ev.kind === 'tool') tools += 1;
          else if (ev.kind === 'user' || ev.kind === 'assistant') dialog += 1;
        }
        return { all: turns + tools + dialog, tools: turns + tools, dialog: turns + dialog };
      }, [events]);

      const rows = useMemo(function () {
        const out = [];
        for (let i = 0; i < events.length; i += 1) {
          const ev = events[i];
          if (passesFilter(ev, filter)) out.push({ ev: ev, index: i });
        }
        return out;
      }, [events, filter]);

      const visible = rows.slice(0, limit);
      const remaining = rows.length - visible.length;
      const buttons = [
        { value: 'all', label: t('filterAll'), count: counts.all },
        { value: 'tools', label: t('filterTools'), count: counts.tools },
        { value: 'dialog', label: t('filterDialog'), count: counts.dialog },
      ];
      const head = h('div', { className: 'pso-tl-head' },
        h('div', { className: 'pso-panel-title-wrap' },
          h('h3', { className: 'pso-panel-title' }, t('timelineTitle')),
          h('span', { className: 'pso-tl-count' }, fmt(t('timelineShowing'), { shown: formatNumber(visible.length), filtered: formatNumber(rows.length), total: formatNumber(counts.all) }))),
        h('div', { className: 'pso-seg', role: 'group', 'aria-label': t('timelineFilterLabel') },
          buttons.map(function (b) {
            return h('button', {
              key: b.value,
              type: 'button',
              className: 'pso-seg-btn',
              'aria-pressed': filter === b.value,
              onClick: function () { changeFilter(b.value); },
            },
            h('span', null, b.label),
            h('span', { className: 'pso-seg-count' }, formatNumber(b.count)));
          })));

      let body = null;
      if (!counts.all) {
        body = h('div', { className: 'pso-empty' }, t('timelineEmpty'));
      } else if (!rows.length) {
        body = h('div', { className: 'pso-empty' },
          h('span', null, t('timelineFilterEmpty')),
          h('button', { type: 'button', className: 'pso-btn pso-btn-small', onClick: function () { changeFilter('all'); } }, t('timelineClearFilter')));
      } else {
        const list = h('ol', { key: 'list', className: 'pso-timeline' }, visible.map(function (row) {
          const ev = row.ev;
          const key = row.index + ':' + text(ev.kind) + ':' + (text(ev.callId) || text(ev.at));
          if (ev.kind === 'tool') {
            const toolKey = agentId + ':' + (text(ev.callId) || (text(ev.at) + ':' + row.index));
            return h(ToolEventRow, {
              key: key,
              t: t,
              ev: ev,
              expanded: expandedTools.has(toolKey),
              onToggle: function () { toggleTool(toolKey); },
            });
          }
          return h(EventRow, { key: key, t: t, ev: ev });
        }));
        const more = remaining > 0
          ? h('button', {
            key: 'more',
            type: 'button',
            className: 'pso-btn pso-more',
            'aria-label': fmt(t('showMoreAria'), { n: formatNumber(Math.min(TIMELINE_PAGE, remaining)) }),
            onClick: showMore,
          }, t('showMore'), h('span', { className: 'pso-seg-count' }, fmt(t('showMoreCount'), { n: formatNumber(remaining) })))
          : null;
        body = [list, more];
      }
      return h('section', { className: 'pso-panel pso-tl', 'aria-label': t('timelineTitle') }, head, body);
    }

    // ---------------------------------------------------------------------
    // Workbench icons. Inline SVG only, always aria-hidden.
    // ---------------------------------------------------------------------

    function IconDoc(props) {
      const size = props && props.size ? props.size : 24;
      return h('svg', { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { key: 'sheet', d: 'M12 4h17l8 8v32H12z' }),
        h('path', { key: 'fold', d: 'M29 4v9h8' }),
        h('path', { key: 'prompt', d: 'M18 22l5 4-5 4' }),
        h('path', { key: 'under', d: 'M26 30h5' }),
        h('path', { key: 'line1', d: 'M18 37h13' }),
        h('path', { key: 'line2', d: 'M18 41h8' }));
    }

    function IconVerifiedDoc(props) {
      const size = props && props.size ? props.size : 34;
      const tone = props && props.tone ? props.tone : '';
      let badge = null;
      if (tone === 'ended') {
        badge = h('g', { key: 'badge' },
          h('circle', { key: 'fill', cx: 32, cy: 33, r: 10, fill: 'var(--wb-panel)' }),
          h('circle', { key: 'ring', cx: 32, cy: 33, r: 8 }),
          h('path', { key: 'tick', d: 'M28.2 33.2l2.7 2.7 5-5.7' }));
      } else if (tone === 'review') {
        badge = h('g', { key: 'badge' },
          h('circle', { key: 'fill', cx: 32, cy: 33, r: 10, fill: 'var(--wb-panel)' }),
          h('circle', { key: 'ring', cx: 32, cy: 33, r: 8 }),
          h('path', { key: 'stem', d: 'M32 28.6v5.2' }),
          h('circle', { key: 'dot', cx: 32, cy: 37.6, r: 1.1, fill: 'currentColor', stroke: 'none' }));
      } else if (tone === 'running') {
        badge = h('g', { key: 'badge' },
          h('circle', { key: 'fill', cx: 32, cy: 33, r: 10, fill: 'var(--wb-panel)' }),
          h('circle', { key: 'ring', cx: 32, cy: 33, r: 8 }),
          h('path', { key: 'hand', d: 'M32 28.4v5l3.2 2' }));
      }
      return h('svg', { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { key: 'sheet', d: 'M12 4h17l8 8v32H12z' }),
        h('path', { key: 'fold', d: 'M29 4v9h8' }),
        h('path', { key: 'l1', d: 'M18 17h9' }),
        h('path', { key: 'l2', d: 'M18 23h7' }),
        badge);
    }

    function IconSupportHow() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false' },
        h('rect', { key: 'r', x: 3.5, y: 3.5, width: 17, height: 17, rx: 2.5 }),
        h('path', { key: 'a', d: 'M7.5 8.5h9M7.5 12h9M7.5 15.5h5.5' }));
    }

    function IconSupportWhy() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' },
        h('rect', { key: 'top', x: 9, y: 2.5, width: 6, height: 5, rx: 1 }),
        h('rect', { key: 'l', x: 2.5, y: 16.5, width: 6, height: 5, rx: 1 }),
        h('rect', { key: 'r', x: 15.5, y: 16.5, width: 6, height: 5, rx: 1 }),
        h('path', { key: 'link', d: 'M12 7.5v3.5M5.5 16.5V13h13v3.5' }));
    }

    function IconSupportUnslop() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false' },
        h('rect', { key: 'a', x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.4 }),
        h('rect', { key: 'b', x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.4 }),
        h('rect', { key: 'c', x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.4 }),
        h('rect', { key: 'd', x: 13.5, y: 13.5, width: 7, height: 7, rx: 1.4 }));
    }

    function IconSliders() {
      return h('svg', { width: 24, height: 24, viewBox: '0 0 28 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { key: 'l1', d: 'M3 6h22' }),
        h('circle', { key: 'k1', cx: 10, cy: 6, r: 2.6, fill: 'var(--wb-panel)' }),
        h('path', { key: 'l2', d: 'M3 12h22' }),
        h('circle', { key: 'k2', cx: 18, cy: 12, r: 2.6, fill: 'var(--wb-panel)' }),
        h('path', { key: 'l3', d: 'M3 18h22' }),
        h('circle', { key: 'k3', cx: 8, cy: 18, r: 2.6, fill: 'var(--wb-panel)' }));
    }

    function IconWbArrow() {
      return h('svg', { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' },
        h('path', { key: 'shaft', d: 'M2.5 12h17' }),
        h('path', { key: 'head', d: 'M14 6.5L19.5 12 14 17.5' }));
    }

    function WbTodoGlyph(props) {
      const status = props.status;
      const common = { className: 'pso-wb-todoglyph', width: 12, height: 12, viewBox: '0 0 16 16', 'aria-hidden': true, focusable: 'false' };
      if (status === 'completed') {
        return h('svg', common,
          h('circle', { key: 'c', cx: 8, cy: 8, r: 6.5, fill: 'currentColor' }),
          h('path', { key: 't', d: 'M4.8 8.2l2.2 2.2 4.2-4.8', fill: 'none', stroke: 'var(--wb-panel)', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }));
      }
      if (status === 'in_progress') {
        return h('svg', common,
          h('circle', { key: 'c', cx: 8, cy: 8, r: 5.8, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }),
          h('path', { key: 'h', d: 'M8 2.2a5.8 5.8 0 0 1 0 11.6z', fill: 'currentColor' }));
      }
      return h('svg', common, h('circle', { key: 'c', cx: 8, cy: 8, r: 5.8, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6 }));
    }

    // ---------------------------------------------------------------------
    // Workbench components. Each one reads only the props its parent derived
    // from the real overview summary and rootDetail.
    // ---------------------------------------------------------------------

    function WbDropdown(props) {
      const t = props.t;
      const options = asArray(props.options).filter(Boolean);
      const rootRef = useRef(null);
      const triggerRef = useRef(null);
      const listIdRef = useRef('');
      if (!listIdRef.current) listIdRef.current = 'wb-options-' + (++wbDropdownSeq);
      const listId = listIdRef.current;
      const selectedIndex = options.findIndex(function (option) { return String(option.value) === String(props.value); });
      const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
      const selectedLabel = selected ? selected.label : (props.placeholder || '');
      const [open, setOpen] = useState(false);
      const [activeIndex, setActiveIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0);
      const optionId = function (index) { return listId + '-opt-' + index; };

      useEffect(function () {
        if (!open) return undefined;
        const onPointerDown = function (event) {
          const root = rootRef.current;
          if (root && event.target instanceof Node && !root.contains(event.target)) setOpen(false);
        };
        const onKeyDown = function (event) {
          if (event.key !== 'Escape') return;
          setOpen(false);
          if (triggerRef.current) triggerRef.current.focus();
        };
        const onResize = function () { setOpen(false); };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        window.addEventListener('resize', onResize);
        return function () {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('resize', onResize);
        };
      }, [open]);

      useEffect(function () {
        if (!open || activeIndex < 0) return;
        const node = document.getElementById(optionId(activeIndex));
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' });
      }, [open, activeIndex, listId]);

      const moveActive = function (step) {
        const len = options.length;
        if (!len) return;
        setActiveIndex(function (current) {
          const base = current >= 0 && current < len ? current : 0;
          return (base + step + len) % len;
        });
      };
      const choose = function (option) {
        if (!option) return;
        setOpen(false);
        if (String(option.value) !== String(props.value) && props.onChange) props.onChange(option.value);
        if (triggerRef.current) triggerRef.current.focus();
      };
      const onTriggerKeyDown = function (event) {
        const key = event.key;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          event.preventDefault();
          if (!open) {
            setActiveIndex(selectedIndex >= 0 ? selectedIndex : (key === 'ArrowUp' && options.length ? options.length - 1 : 0));
            setOpen(true);
          } else {
            moveActive(key === 'ArrowDown' ? 1 : -1);
          }
        } else if (open && key === 'Home') {
          event.preventDefault();
          setActiveIndex(0);
        } else if (open && key === 'End') {
          event.preventDefault();
          setActiveIndex(Math.max(0, options.length - 1));
        } else if (open && (key === 'Enter' || key === ' ')) {
          event.preventDefault();
          choose(options[activeIndex]);
        } else if (open && key === 'Tab') {
          setOpen(false);
        }
      };
      const triggerStatus = selected && selected.status === 'running' ? '' : ' is-ended';
      return h('div', { className: 'pso-wb-runpick' + (open ? ' is-open' : ''), ref: rootRef },
        h('button', {
          type: 'button',
          ref: triggerRef,
          className: 'pso-wb-runtrigger',
          'aria-haspopup': 'listbox',
          'aria-expanded': open,
          'aria-controls': listId,
          'aria-activedescendant': open && options[activeIndex] ? optionId(activeIndex) : undefined,
          'aria-label': props.label + ': ' + selectedLabel,
          'data-run-id': selected ? String(selected.value) : '',
          title: selectedLabel,
          onClick: function () {
            if (open) {
              setOpen(false);
            } else {
              setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
              setOpen(true);
            }
          },
          onKeyDown: onTriggerKeyDown,
        },
        h('span', { className: 'pso-wb-runpickdot' + triggerStatus, 'aria-hidden': 'true' }),
        h('span', { className: 'pso-wb-runpicktext' }, selectedLabel),
        h('span', { className: 'pso-wb-runchev', 'aria-hidden': 'true' }, h(IconChevron))),
        open
          ? h('div', { className: 'pso-wb-menu' },
            h('div', { className: 'pso-wb-menuhead' },
              h('span', { className: 'pso-wb-menutitle' }, t('wbRunMenuTitle')),
              h('span', { className: 'pso-wb-menucount' }, fmt(t('wbRunMenuCount'), { n: formatNumber(options.length) }))),
            h('div', { className: 'pso-wb-menuoptions', role: 'listbox', id: listId, 'aria-label': props.label },
              options.map(function (option, index) {
                const isSelected = String(option.value) === String(props.value);
                const isActive = index === activeIndex;
                const statusLabel = option.status === 'running' ? t('statusRunning') : (option.status === 'ended' ? t('statusEnded') : '');
                return h('button', {
                  key: String(option.value),
                  id: optionId(index),
                  type: 'button',
                  role: 'option',
                  tabIndex: -1,
                  'aria-selected': isSelected,
                  className: 'pso-wb-option' + (isSelected ? ' is-selected' : '') + (isActive ? ' is-active' : ''),
                  title: option.label,
                  onMouseEnter: function () { setActiveIndex(index); },
                  onClick: function () { choose(option); },
                },
                h('span', { className: 'pso-wb-optionmark', 'aria-hidden': 'true' },
                  isSelected
                    ? h('svg', { width: 11, height: 11, viewBox: '0 0 12 12', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' },
                      h('path', { d: 'M2.2 6.3L4.8 8.9 9.8 3.4' }))
                    : null),
                h('span', { className: 'pso-wb-optiontext' },
                  h('span', { className: 'pso-wb-optionlabel' }, option.label),
                  option.meta || statusLabel
                    ? h('span', { className: 'pso-wb-optionmeta' },
                      option.meta ? h('span', { className: 'pso-wb-optionproject' }, option.meta) : null,
                      statusLabel
                        ? h('span', { className: 'pso-wb-optionstatus is-' + option.status },
                          h('span', { className: 'pso-wb-optionstatusdot', 'aria-hidden': 'true' }),
                          statusLabel)
                        : null)
                    : null));
              })))
          : null);
    }

    function RequestCard(props) {
      const t = props.t;
      const summary = props.summary || null;
      const detail = props.rootDetail || null;
      const title = summary ? (text(summary.title) || t('untitledRun')) : t('wbRequestNoRun');
      const project = summary && summary.project
        ? (text(summary.project.name) || text(summary.project.path) || t('projectFallback'))
        : '—';
      let preview = '';
      let placeholder = false;
      if (!summary) {
        preview = t('wbRequestNoRunHint');
        placeholder = true;
      } else if (!detail) {
        preview = props.detailError ? t('wbDetailError') : t('wbRequestWaiting');
        placeholder = true;
      } else {
        const userEvent = firstUserEvent(detail.timeline);
        if (!userEvent) {
          preview = t('wbRequestNoUser');
          placeholder = true;
        } else {
          preview = text(userEvent.text) || t('emptyMessage');
        }
      }
      const runs = asArray(props.runs);
      const selectedId = text(props.selectedRootId);
      const runPicker = runs.length > 1
        ? h('div', { className: 'pso-wb-reqpick' }, h(WbDropdown, {
          t: t,
          label: t('wbRunPicker'),
          value: selectedId,
          placeholder: t('wbRequestNoRun'),
          options: runs.map(function (run) {
            const projectName = run.project ? (text(run.project.name) || text(run.project.path) || t('projectFallback')) : '';
            return {
              value: run.id,
              label: text(run.title) || t('untitledRun'),
              meta: projectName,
              status: run.status === 'running' ? 'running' : 'ended',
            };
          }),
          onChange: function (value) {
            if (props.onSelectRun) props.onSelectRun(value);
          },
        }))
        : h('div', { className: 'pso-wb-reqtitle', title: title }, title);
      return h('section', { className: 'pso-wb-requestbar pso-wb-cut', 'aria-label': t('wbRequestTitle') },
        h('div', { className: 'pso-wb-reqhead' },
          h('span', { className: 'pso-wb-doc pso-wb-doc-cyan', 'aria-hidden': 'true' }, h(IconDoc, { size: 34 })),
          h('div', { className: 'pso-wb-sideh' },
            h('h2', { className: 'pso-wb-sidetitle' }, t('wbRequestTitle')),
            h('p', { className: 'pso-wb-sidesub' }, t('wbRequestSub')))),
        h('div', { className: 'pso-wb-reqmeta' },
          runPicker,
          h('div', { className: 'pso-wb-reqproject' },
            h('span', { className: 'pso-wb-reqproject-dot', 'aria-hidden': 'true' }),
            h('span', { className: 'pso-wb-reqproject-name', title: summary && summary.project ? text(summary.project.path) : undefined }, project))),
        h('blockquote', { className: 'pso-wb-preview pso-wb-reqpreview' + (placeholder ? ' is-placeholder' : '') }, h('span', { className: 'pso-wb-previewtext' }, preview)),
        h(WorkbenchUtility, {
          t: t,
          overviewData: props.overviewData,
          generatedAt: props.generatedAt,
          loading: props.loading,
          hasError: props.hasError,
          onRefresh: props.onRefresh,
          isScoped: props.isScoped,
          exploreAll: props.exploreAll,
          onBackToConversation: props.onBackToConversation,
        }));
    }

    function VerifiedCard(props) {
      const t = props.t;
      const summary = props.summary || null;
      const detail = props.rootDetail || null;
      let status = '';
      if (detail && (detail.status === 'running' || detail.status === 'ended')) status = detail.status;
      else if (summary) status = summary.status === 'running' ? 'running' : 'ended';
      const errors = summary && summary.stats
        ? num(summary.stats.toolErrors)
        : (summary && detail && detail.counts ? num(detail.counts.toolErrors) : 0);
      let tone = 'idle';
      let labelKey = 'wbVerifiedEmpty';
      if (status === 'running') {
        tone = errors > 0 ? 'review' : 'running';
        labelKey = errors > 0 ? 'wbVerifiedRunningReview' : 'wbVerifiedRunning';
      } else if (status === 'ended') {
        tone = errors > 0 ? 'review' : 'ended';
        labelKey = errors > 0 ? 'wbVerifiedReview' : 'wbVerifiedEnded';
      }
      const last = detail ? lastAssistantEvent(detail.timeline) : null;
      let output = '';
      let placeholder = false;
      if (!summary) {
        output = '—';
        placeholder = true;
      } else if (!detail) {
        output = props.detailError ? t('wbDetailError') : t('wbDetailWaiting');
        placeholder = true;
      } else if (!last) {
        output = t('wbVerifiedNoOutput');
        placeholder = true;
      } else {
        output = text(last.text);
      }
      return h('aside', { className: 'pso-wb-side pso-wb-verified pso-wb-cut', 'aria-label': t('wbVerifiedTitle') },
        h('div', { className: 'pso-wb-sidehead' },
          h('span', { className: 'pso-wb-doc pso-wb-doc-' + tone, 'aria-hidden': 'true' }, h(IconVerifiedDoc, { size: 34, tone: tone })),
          h('div', { className: 'pso-wb-sideh' },
            h('h2', { className: 'pso-wb-sidetitle' }, t('wbVerifiedTitle')),
            h('p', { className: 'pso-wb-sidesub' }, t('wbVerifiedSub')))),
        h('div', { className: 'pso-wb-vstatus pso-wb-vstatus-' + tone },
          h('span', { className: 'pso-wb-vdot', 'aria-hidden': 'true' }),
          h('span', { className: 'pso-wb-vlabel' }, t(labelKey))),
        errors > 0 ? h('div', { className: 'pso-wb-verrors' }, fmt(t('wbVerifiedErrors'), { n: formatNumber(errors) })) : null,
        h('div', { className: 'pso-wb-vout' },
          h('div', { className: 'pso-wb-voutcap' },
            h('span', null, t('wbVerifiedLast')),
            last && typeof last.at === 'number'
              ? h('time', { className: 'pso-wb-vtime', dateTime: toIso(last.at) }, formatClock(last.at))
              : null),
          h('blockquote', { className: 'pso-wb-preview pso-wb-verpreview' + (placeholder ? ' is-placeholder' : '') }, h('span', { className: 'pso-wb-previewtext' }, output))));
    }

    function PlaybookChooser(props) {
      const t = props.t;
      const hits = asArray(props.hits);
      let body;
      if (hits.length) {
        body = h('ol', { className: 'pso-wb-hitlist', 'aria-label': t('wbChooseDetail') }, hits.map(function (hit) {
          const fallback = hit.kind === 'fallback';
          return h('li', { key: hit.id, className: 'pso-wb-cut pso-wb-hit' + (fallback ? ' is-fallback' : ''), 'data-playbook': hit.id },
            h('span', { className: 'pso-wb-hitring', 'aria-hidden': 'true' }),
            h('span', { className: 'pso-wb-hitname' }, hit.id),
            h('span', { className: 'pso-wb-hittag' }, fallback ? t('wbHitFallback') : t('wbHitPlaybook')),
            hit.at
              ? h('time', {
                className: 'pso-wb-hittime',
                dateTime: toIso(hit.at),
                title: fmt(t('wbHitAt'), { time: formatClock(hit.at) }),
              }, formatClock(hit.at))
              : null);
        }));
      } else {
        let titleKey = 'wbHitsNoneTitle';
        let hintKey = 'wbHitsNoneHint';
        if (!props.hasRun) {
          titleKey = 'wbHitsNoRun';
          hintKey = '';
        } else if (!props.hasDetail) {
          titleKey = props.detailError ? 'wbHitsDetailError' : 'wbHitsLoading';
          hintKey = '';
        }
        body = h('div', { className: 'pso-wb-hitempty', role: 'status' },
          h('div', { className: 'pso-wb-hitemptytitle' },
            h('span', { className: 'pso-wb-hitemptydot', 'aria-hidden': 'true' }),
            t(titleKey)),
          hintKey ? h('p', { className: 'pso-wb-hitemptyhint' }, t(hintKey)) : null);
      }
      return h('section', { className: 'pso-wb-choose', 'aria-label': t('wbChooseLabel') },
        h('div', { className: 'pso-wb-colhead' },
          h('h3', { className: 'pso-wb-h3' }, t('wbChooseTitle')),
          h('p', { className: 'pso-wb-hsub' }, t('wbChooseSub'))),
        body,
        hits.length
          ? h('div', { className: 'pso-wb-hitmeta' },
            h('span', null, props.turn !== null ? fmt(t('wbHitsTurn'), { turn: formatNumber(props.turn) }) : ''),
            h('span', { className: 'pso-wb-hitcount' }, fmt(t('wbHitsCount'), { n: formatNumber(hits.length) })))
          : null,
        h('p', { className: 'pso-wb-choosefoot' }, t('wbChooseFooter')));
    }

    function DelegateTree(props) {
      const t = props.t;
      const skills = props.skills || EMPTY;
      const detail = props.rootDetail || null;
      const rootCount = skillCount(skills, 'poteto-mode');
      const architect = skillCount(skills, 'architect');
      const arena = skillCount(skills, 'arena');
      const swarm = skillCount(skills, 'swarm');
      const countText = function (n) { return fmt(t('wbTimes'), { n: formatNumber(n) }); };
      const todos = detail ? asArray(detail.todos).filter(Boolean) : EMPTY;
      let done = 0;
      for (let i = 0; i < todos.length; i += 1) if (todos[i].status === 'completed') done += 1;
      const shownTodos = todos.slice(0, 3);
      const agents = subagentSummary(props.summary, detail);
      let planBody = null;
      if (shownTodos.length) {
        planBody = h('ol', { className: 'pso-wb-todos' }, shownTodos.map(function (todo, index) {
          const status = todo.status === 'completed' ? 'completed' : (todo.status === 'in_progress' ? 'in_progress' : 'pending');
          const statusText = t(status === 'completed' ? 'todoCompleted' : (status === 'in_progress' ? 'todoInProgress' : 'todoPending'));
          return h('li', { key: index, className: 'pso-wb-todo pso-wb-todo-' + status },
            h(WbTodoGlyph, { status: status }),
            h('span', { className: 'pso-sr' }, statusText + ': '),
            h('span', { className: 'pso-wb-todotext' }, text(todo.content)));
        }));
      } else {
        const emptyKey = (!props.summary && !detail) ? 'wbRequestNoRun' : (!detail ? (props.detailError ? 'wbDetailError' : 'wbDetailWaiting') : 'wbTodoEmpty');
        planBody = h('div', { className: 'pso-wb-plan-empty' }, t(emptyKey));
      }
      return h('section', { className: 'pso-wb-delegate', 'aria-label': t('wbDelegateLabel') },
        h('div', { className: 'pso-wb-colhead' },
          h('h3', { className: 'pso-wb-h3' }, t('wbDelegateTitle')),
          h('p', { className: 'pso-wb-hsub' }, t('wbDelegateSub'))),
        h('div', { className: 'pso-wb-tree' },
          h('div', { className: 'pso-wb-rootrow' + (rootCount > 0 ? ' is-on' : ' is-off') },
            h('span', { className: 'pso-wb-rootmark', 'aria-hidden': 'true' }),
            h('span', { className: 'pso-wb-nodename' }, 'poteto-mode'),
            h('span', { className: 'pso-wb-nodecount' }, countText(rootCount))),
          h('span', { className: 'pso-wb-connector', 'aria-hidden': 'true' }),
          h('div', { className: 'pso-wb-arch' + (architect > 0 ? ' is-on' : ' is-off') },
            h('span', { className: 'pso-wb-archbox', 'aria-hidden': 'true' }),
            h('div', { className: 'pso-wb-archrow' },
              h('span', { className: 'pso-wb-nodename' }, 'architect'),
              h('span', { className: 'pso-wb-nodecount' }, countText(architect)))),
          h('span', { className: 'pso-wb-branch', 'aria-hidden': 'true' }),
          h('div', { className: 'pso-wb-leaves' },
            h('div', { className: 'pso-wb-leaf' + (arena > 0 ? ' is-on' : ' is-off') },
              h('div', { className: 'pso-wb-arena', 'aria-hidden': 'true' },
                [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (cell) {
                  return h('span', { key: 'cell-' + cell, className: 'pso-wb-arena-cell' });
                })),
              h('div', { className: 'pso-wb-leaflabel' },
                h('span', { className: 'pso-wb-nodename' }, 'arena'),
                h('span', { className: 'pso-wb-nodecount' }, countText(arena)))),
            h('div', { className: 'pso-wb-leaf' + (swarm > 0 ? ' is-on' : ' is-off') },
              h('svg', { className: 'pso-wb-swarm', width: 78, height: 54, viewBox: '0 0 88 60', 'aria-hidden': true, focusable: 'false' },
                h('line', { key: 'l1', x1: 44, y1: 14, x2: 14, y2: 44 }),
                h('line', { key: 'l2', x1: 44, y1: 14, x2: 44, y2: 44 }),
                h('line', { key: 'l3', x1: 44, y1: 14, x2: 74, y2: 44 }),
                h('circle', { key: 'n0', cx: 44, cy: 12, r: 7 }),
                h('circle', { key: 'n1', cx: 14, cy: 46, r: 7 }),
                h('circle', { key: 'n2', cx: 44, cy: 46, r: 7 }),
                h('circle', { key: 'n3', cx: 74, cy: 46, r: 7 })),
              h('div', { className: 'pso-wb-leaflabel' },
                h('span', { className: 'pso-wb-nodename' }, 'swarm'),
                h('span', { className: 'pso-wb-nodecount' }, countText(swarm)))))),
        h('div', { className: 'pso-wb-plan' },
          h('div', { className: 'pso-wb-plan-head' },
            h('span', { className: 'pso-wb-plan-title' }, t('wbPlanLabel')),
            todos.length
              ? h('span', { className: 'pso-wb-plan-prog' }, fmt(t('planProgress'), { done: formatNumber(done), total: formatNumber(todos.length) }))
              : null,
            todos.length > shownTodos.length
              ? h('span', { className: 'pso-wb-plan-more' }, fmt(t('wbPlanMore'), { n: formatNumber(todos.length - shownTodos.length) }))
              : null),
          planBody,
          h('div', { className: 'pso-wb-plan-foot' },
            h('span', null, fmt(t('wbSubagentCount'), { n: formatNumber(agents.total) })),
            agents.total > 0 ? h('span', { className: 'pso-wb-footsep', 'aria-hidden': 'true' }, '·') : null,
            agents.total > 0
              ? h('span', null, fmt(t('wbSubagentEnded'), { done: formatNumber(agents.ended), total: formatNumber(agents.total) }))
              : null)));
    }

    function ReviewVerify(props) {
      const t = props.t;
      const stats = props.summary && props.summary.stats ? props.summary.stats : null;
      const okCalls = stats ? Math.max(0, num(stats.toolCalls) - num(stats.toolErrors)) : 0;
      const errorCalls = stats ? num(stats.toolErrors) : 0;
      const turnCount = stats ? num(stats.turns) : 0;
      const interrogate = skillCount(props.skills || EMPTY, 'interrogate');
      const agents = subagentSummary(props.summary, props.rootDetail);
      const maxValue = Math.max(okCalls, errorCalls, turnCount, 1);
      const barWidth = function (value) { return value > 0 ? Math.max(5, Math.round((value / maxValue) * 100)) : 0; };
      const bars = [
        { key: 'ok', label: t('wbBarOk'), value: okCalls, cls: 'pso-wb-bar-ok' },
        { key: 'errors', label: t('wbBarErrors'), value: errorCalls, cls: 'pso-wb-bar-err' },
        { key: 'turns', label: t('wbBarTurns'), value: turnCount, cls: 'pso-wb-bar-turns' },
      ];
      const turnList = asArray(props.turns);
      const lastTurns = turnList.slice(-10);
      let chart = null;
      if (!lastTurns.length) {
        chart = h('div', { className: 'pso-wb-measure-empty' }, t('wbMeasureEmpty'));
      } else {
        let chartMax = 1;
        for (let i = 0; i < lastTurns.length; i += 1) chartMax = Math.max(chartMax, num(lastTurns[i].count));
        const values = lastTurns.map(function (item) { return 'T' + item.turn + '=' + item.count; }).join(', ');
        chart = [
          h('div', {
            key: 'chart',
            className: 'pso-wb-chart',
            role: 'img',
            'aria-label': fmt(t('wbMeasureChartAria'), { shown: formatNumber(lastTurns.length), total: formatNumber(turnList.length), values: values }),
          }, lastTurns.map(function (item) {
            const count = num(item.count);
            const height = count > 0 ? Math.max(10, Math.round((count / chartMax) * 100)) : 0;
            return h('span', {
              key: item.turn,
              className: 'pso-wb-chart-col',
              title: fmt(t('wbMeasureAria'), { turn: formatNumber(item.turn), n: formatNumber(count) }),
            }, h('span', { className: 'pso-wb-chart-bar' + (count > 0 ? '' : ' is-zero'), style: { height: count > 0 ? height + '%' : '2px' } }));
          })),
          h('div', { key: 'axis', className: 'pso-wb-chart-axis' },
            h('span', null, fmt(t('wbMeasureAxis'), { first: formatNumber(lastTurns[0].turn), last: formatNumber(lastTurns[lastTurns.length - 1].turn) })),
            turnList.length > lastTurns.length
              ? h('span', { className: 'pso-wb-chart-tail' }, fmt(t('wbMeasureTail'), { shown: formatNumber(lastTurns.length), total: formatNumber(turnList.length) }))
              : null),
        ];
      }
      const okTone = stats && okCalls > 0 ? ' pso-wb-glyph-ok' : ' is-muted';
      const errTone = errorCalls > 0 ? ' pso-wb-glyph-bad' : ' is-muted';
      const subTone = agents.ended > 0
        ? (agents.ended >= agents.total ? ' pso-wb-glyph-ok' : ' pso-wb-glyph-warn')
        : ' is-muted';
      return h('section', { className: 'pso-wb-review', 'aria-label': t('wbReviewLabel') },
        h('div', { className: 'pso-wb-colhead' },
          h('h3', { className: 'pso-wb-h3' }, t('wbReviewTitle')),
          h('p', { className: 'pso-wb-hsub' }, t('wbReviewSub'))),
        h('div', { className: 'pso-wb-interrogate pso-wb-cut' },
          h('span', { className: 'pso-wb-intname' }, t('wbInterrogate')),
          h('span', { className: 'pso-wb-intcount' }, fmt(t('wbObserved'), { n: formatNumber(interrogate) }))),
        h('div', { className: 'pso-wb-bars' },
          bars.map(function (bar) {
            return h('div', { key: bar.key, className: 'pso-wb-bar' },
              h('span', { className: 'pso-wb-bar-label', title: bar.label }, bar.label),
              h('span', { className: 'pso-wb-bar-track', 'aria-hidden': 'true' },
                h('span', { className: 'pso-wb-bar-fill ' + bar.cls, style: { width: barWidth(bar.value) + '%' } })),
              h('span', { className: 'pso-wb-bar-num' }, formatNumber(bar.value)));
          })),
        stats ? null : h('div', { className: 'pso-wb-note' }, t('wbStatsWaiting')),
        h('div', { className: 'pso-wb-verifygrid' },
          h('div', { className: 'pso-wb-block' },
            h('div', { className: 'pso-wb-blocktitle' }, t('wbTest')),
            h('p', { className: 'pso-wb-blocksub' }, t('wbTestSub')),
            h('ul', { className: 'pso-wb-testlist' },
              h('li', { className: 'pso-wb-testrow' },
                h('span', { className: 'pso-wb-testglyph' + okTone, 'aria-hidden': 'true' }, '✓'),
                h('span', { className: 'pso-wb-testlabel', title: t('wbTestOk') }, t('wbTestOk')),
                h('span', { className: 'pso-wb-testnum' }, formatNumber(okCalls))),
              h('li', { className: 'pso-wb-testrow' },
                h('span', { className: 'pso-wb-testglyph' + errTone, 'aria-hidden': 'true' }, '✗'),
                h('span', { className: 'pso-wb-testlabel', title: t('wbTestErrors') }, t('wbTestErrors')),
                h('span', { className: 'pso-wb-testnum' }, formatNumber(errorCalls))),
              h('li', { className: 'pso-wb-testrow' },
                h('span', { className: 'pso-wb-testglyph' + subTone, 'aria-hidden': 'true' }, '✓'),
                h('span', { className: 'pso-wb-testlabel', title: t('wbTestSubagents') }, t('wbTestSubagents')),
                h('span', { className: 'pso-wb-testnum' }, formatNumber(agents.ended) + '/' + formatNumber(agents.total))))),
          h('div', { className: 'pso-wb-block' },
            h('div', { className: 'pso-wb-blocktitle' }, t('wbMeasure')),
            h('p', { className: 'pso-wb-blocksub' }, t('wbMeasureSub')),
            chart,
            h('div', { className: 'pso-wb-measure-note' }, t('wbMeasureNote')))));
    }

    function ProjectStrip(props) {
      const t = props.t;
      const list = asArray(props.playbooks).filter(Boolean).slice().sort(function (a, b) {
        const diff = num(b.count) - num(a.count);
        if (diff !== 0) return diff;
        return text(a.name).localeCompare(text(b.name));
      });
      const shown = list.slice(0, 24);
      let content = null;
      if (shown.length) {
        content = h('ul', { className: 'pso-wb-projectchips' }, shown.map(function (pb, i) {
          const name = text(pb.name) || '—';
          return h('li', { key: name + ':' + i, className: 'pso-wb-projectchip' },
            h('span', { className: 'pso-wb-chipname' }, name),
            h('span', { className: 'pso-wb-chipnum' }, fmt(t('wbTimes'), { n: formatNumber(pb.count) })));
        }));
      } else {
        content = h('div', { className: 'pso-wb-projectempty' }, props.summary ? t('wbProjectEmpty') : t('wbRequestNoRun'));
      }
      return h('div', { className: 'pso-wb-cell', role: 'group', 'aria-label': t('wbProjectLabel') },
        h('span', { className: 'pso-wb-cellicon', 'aria-hidden': 'true' }, h(IconDoc, { size: 20 })),
        h('div', { className: 'pso-wb-cellbody' },
          h('div', { className: 'pso-wb-cell-title' }, t('wbProjectTitle')),
          h('div', { className: 'pso-wb-cell-sub' },
            h('code', { className: 'pso-wb-path' }, t('wbProjectPath')),
            ' · ',
            t('wbProjectSub')),
          content,
          list.length > shown.length
            ? h('div', { className: 'pso-wb-projectempty' }, '+' + formatNumber(list.length - shown.length))
            : null));
    }

    function SetupCard(props) {
      const t = props.t;
      const count = num(props.count);
      return h('div', { className: 'pso-wb-cell', role: 'group', 'aria-label': t('wbSetupLabel') },
        h('span', { className: 'pso-wb-cellicon', 'aria-hidden': 'true' }, h(IconSliders, {})),
        h('div', { className: 'pso-wb-cellbody' },
          h('div', { className: 'pso-wb-cell-title' },
            h('span', null, t('wbSetupTitle')),
            h('span', { className: 'pso-wb-chipcount' }, count > 0 ? fmt(t('wbSetupObserved'), { n: formatNumber(count) }) : t('wbSetupNever'))),
          h('div', { className: 'pso-wb-cell-sub' }, t('wbSetupSub')),
          h('div', { className: 'pso-wb-setupnote' }, t('wbSetupNote'))));
    }

    function SupportingSkills(props) {
      const t = props.t;
      const skills = props.skills || EMPTY;
      let topName = '';
      let topCount = 0;
      for (let i = 0; i < SUPPORT_SKILLS.length; i += 1) {
        const count = skillCount(skills, SUPPORT_SKILLS[i]);
        if (count > topCount) {
          topCount = count;
          topName = SUPPORT_SKILLS[i];
        }
      }
      return h('ul', { className: 'pso-wb-supportlist', 'aria-label': t('wbSupportLabel') },
        SUPPORT_SKILLS.map(function (name) {
          const count = skillCount(skills, name);
          const top = count > 0 && name === topName;
          const icon = name === 'how' ? IconSupportHow : (name === 'why' ? IconSupportWhy : IconSupportUnslop);
          return h('li', { key: name },
            h('span', {
              className: 'pso-wb-supportitem pso-wb-cut' + (top ? ' is-top' : '') + (count === 0 ? ' is-off' : ''),
              title: top ? t('wbSupportTop') : undefined,
              'aria-label': fmt(t('wbSupportAria'), { name: name, n: formatNumber(count) }),
            },
            h(icon, {}),
            h('span', { className: 'pso-wb-supportname' }, name),
            h('span', { className: 'pso-wb-supportcount' }, fmt(t('wbTimes'), { n: formatNumber(count) }))));
        }));
    }

    function Workbench(props) {
      const t = props.t;
      const summary = props.summary || null;
      const detail = props.rootDetail || null;
      const skills = useMemo(function () { return summary ? asArray(summary.skills) : EMPTY; }, [summary]);
      const playbooks = useMemo(function () { return summary ? asArray(summary.playbooks) : EMPTY; }, [summary]);
      const runs = useMemo(function () { return props.overviewData ? asArray(props.overviewData.sessions) : EMPTY; }, [props.overviewData]);
      const turns = useMemo(function () { return detail ? toolCallsByTurn(detail.timeline) : EMPTY; }, [detail]);
      const requestHits = useMemo(function () { return currentRequestPlaybookHits(detail ? detail.timeline : null); }, [detail]);
      const setupCount = skillCount(skills, 'setup-pstack');
      const waiting = !!props.scopedMissing || !!props.noRuns;
      let body;
      if (waiting) {
        const scoped = !!props.scopedMissing;
        body = h('div', { className: 'pso-wb-empty pso-wb-cut', role: 'status' },
          h('span', { className: 'pso-wb-emptyicon', 'aria-hidden': 'true' }, h(IconMark, { size: 34 })),
          h('h2', { className: 'pso-wb-emptytitle' }, t(scoped ? 'scopedEmptyTitle' : 'emptyTitle')),
          h('p', { className: 'pso-wb-emptybody' }, t(scoped ? 'scopedEmptyBody' : 'emptyBody')),
          scoped ? h('p', { className: 'pso-wb-emptyid' }, fmt(t('scopedEmptyId'), { id: props.conversationId })) : null,
          scoped
            ? h('button', { type: 'button', className: 'pso-wb-emptybtn pso-wb-cut', onClick: props.onExploreAll }, t('scopedExploreAll'))
            : null);
      } else {
        body = h('div', { className: 'pso-wb-flow' },
          h('div', { className: 'pso-wb-console pso-wb-cut' },
            h('div', { className: 'pso-wb-cols' },
              h(PlaybookChooser, { t: t, hits: requestHits.hits, turn: requestHits.turn, hasRun: !!summary, hasDetail: !!detail, detailError: !!props.detailError }),
              h(DelegateTree, { t: t, skills: skills, summary: summary, rootDetail: detail, detailError: !!props.detailError }),
              h(ReviewVerify, { t: t, skills: skills, summary: summary, rootDetail: detail, turns: turns })),
            h('div', { className: 'pso-wb-strip' },
              h(ProjectStrip, { t: t, summary: summary, playbooks: playbooks }),
              h(SetupCard, { t: t, count: setupCount })),
            h('div', { className: 'pso-wb-support' },
              h('div', { className: 'pso-wb-supporthead' },
                h('h3', { className: 'pso-wb-supporttitle' }, t('wbSupportTitle')),
                h('p', { className: 'pso-wb-supportsub' }, t('wbSupportSub'))),
              h(SupportingSkills, { t: t, skills: skills }))),
          h('span', { className: 'pso-wb-arrow pso-wb-arrow-out', 'aria-hidden': 'true' }, h(IconWbArrow)),
          h(VerifiedCard, { t: t, summary: summary, rootDetail: detail, detailError: !!props.detailError }));
      }
      return h('section', { className: 'pso-wb pso-wb-cut', 'aria-label': t('wbRegionLabel') },
        h(RequestCard, {
          t: t,
          summary: summary,
          rootDetail: detail,
          detailError: !!props.detailError,
          overviewData: props.overviewData,
          generatedAt: props.generatedAt,
          loading: props.loading,
          hasError: props.hasError,
          onRefresh: props.onRefresh,
          runs: runs,
          selectedRootId: props.selectedRootId,
          onSelectRun: props.onSelectRun,
          isScoped: props.isScoped,
          exploreAll: props.exploreAll,
          onBackToConversation: props.onBackToConversation,
        }),
        body);
    }

    // ---------------------------------------------------------------------
    // Observer: owns data fetching, selection and refresh. One AbortController
    // per channel guards unmount; a per-agent sequence number makes late
    // responses harmless after a selection change.
    // ---------------------------------------------------------------------

    function Observer(props) {
      const t = props.t || function (key) { return key; };
      const conversationId = text(props.conversationSessionId);
      const isScoped = conversationId !== '';

      const bootRef = useRef(null);
      if (bootRef.current === null) bootRef.current = { rootId: isScoped ? '' : readStoredRoot() };
      const bootRoot = bootRef.current.rootId;

      const [overview, setOverview] = useState(function () { return { data: null, loading: true, error: null }; });
      const [details, setDetails] = useState(function () { return {}; });
      const [selectedRootId, setSelectedRootId] = useState(bootRoot);
      const [activeAgentId, setActiveAgentId] = useState(bootRoot);
      const [exploreAll, setExploreAll] = useState(!isScoped);
      const [query, setQuery] = useState('');
      const [projectFilter, setProjectFilter] = useState('all');
      const [scope, setScope] = useState('run');
      const [copied, setCopied] = useState('');

      const pageRef = useRef(null);
      const rootIdRef = useRef(bootRoot);
      const agentIdRef = useRef(bootRoot);
      const scopedAppliedRef = useRef('');
      const overviewCtrlRef = useRef(null);
      const overviewSeqRef = useRef(0);
      const detailCtrlRef = useRef(null);
      if (detailCtrlRef.current === null) detailCtrlRef.current = new Map();
      const detailSeqRef = useRef(null);
      if (detailSeqRef.current === null) detailSeqRef.current = new Map();
      const copyTimerRef = useRef(0);
      const overviewDataRef = useRef(null);
      overviewDataRef.current = overview.data;

      const loadOverview = useCallback(function (options) {
        if (overviewCtrlRef.current) return;
        const refresh = !!(options && options.refresh);
        const controller = new AbortController();
        overviewCtrlRef.current = controller;
        const seq = ++overviewSeqRef.current;
        setOverview(function (prev) { return { data: prev.data, loading: true, error: null }; });
        fetch(OVERVIEW_URL + (refresh ? '?refresh=1' : ''), {
          cache: 'no-store',
          signal: controller.signal,
          headers: { accept: 'application/json' },
        })
          .then(readEnvelope)
          .then(function (value) {
            if (overviewSeqRef.current !== seq) return;
            setOverview({ data: value, loading: false, error: null });
          })
          .catch(function (error) {
            if (error && error.name === 'AbortError') return;
            if (overviewSeqRef.current !== seq) return;
            setOverview(function (prev) { return { data: prev.data, loading: false, error: error || { message: 'error' } }; });
          })
          .then(function () {
            if (overviewCtrlRef.current === controller) overviewCtrlRef.current = null;
          });
      }, []);

      const loadDetail = useCallback(function (agentId) {
        if (!agentId) return;
        const controllers = detailCtrlRef.current;
        if (controllers.has(agentId)) return;
        const seqs = detailSeqRef.current;
        const seq = (seqs.get(agentId) || 0) + 1;
        seqs.set(agentId, seq);
        const controller = new AbortController();
        controllers.set(agentId, controller);
        setDetails(function (prev) {
          const current = prev[agentId] || { data: null, loading: false, error: null };
          const next = Object.assign({}, prev);
          next[agentId] = { data: current.data || null, loading: true, error: null };
          return next;
        });
        fetch(SESSION_URL + '?id=' + encodeURIComponent(agentId), {
          cache: 'no-store',
          signal: controller.signal,
          headers: { accept: 'application/json' },
        })
          .then(readEnvelope)
          .then(function (value) {
            if (seqs.get(agentId) !== seq) return;
            setDetails(function (prev) {
              const next = Object.assign({}, prev);
              next[agentId] = { data: value, loading: false, error: null };
              return next;
            });
          })
          .catch(function (error) {
            if (error && error.name === 'AbortError') return;
            if (seqs.get(agentId) !== seq) return;
            setDetails(function (prev) {
              const current = prev[agentId] || { data: null, loading: false, error: null };
              const next = Object.assign({}, prev);
              next[agentId] = { data: current.data || null, loading: false, error: error || { message: 'error' } };
              return next;
            });
          })
          .then(function () {
            if (controllers.get(agentId) === controller) controllers.delete(agentId);
          });
      }, []);

      const abortAll = useCallback(function () {
        if (overviewCtrlRef.current) {
          overviewCtrlRef.current.abort();
          overviewCtrlRef.current = null;
        }
        detailCtrlRef.current.forEach(function (controller) { controller.abort(); });
        detailCtrlRef.current.clear();
      }, []);

      const applyRoot = useCallback(function (nextId, nextAgentId) {
        const id = nextId || '';
        const agent = nextAgentId || id;
        rootIdRef.current = id;
        agentIdRef.current = agent;
        setSelectedRootId(id);
        setActiveAgentId(agent);
        if (!isScoped) storeRoot(id);
        setScope('run');
        if (agent && agent !== id) loadDetail(agent);
      }, [isScoped, loadDetail]);

      const selectRoot = useCallback(function (id) {
        if (!id) return;
        if (isScoped && !exploreAll) setExploreAll(true);
        if (rootIdRef.current === id) {
          if (agentIdRef.current !== id) {
            agentIdRef.current = id;
            setActiveAgentId(id);
          }
          loadDetail(id);
          return;
        }
        rootIdRef.current = id;
        agentIdRef.current = id;
        setSelectedRootId(id);
        setActiveAgentId(id);
        if (!isScoped) storeRoot(id);
        setScope('run');
      }, [isScoped, exploreAll, loadDetail]);

      const selectAgent = useCallback(function (agentId) {
        if (!agentId) return;
        if (agentIdRef.current !== agentId) {
          agentIdRef.current = agentId;
          setActiveAgentId(agentId);
        }
        loadDetail(agentId);
      }, [loadDetail]);

      const handleCopy = useCallback(function (value, target) {
        if (!value) return;
        copyText(value).then(function (ok) {
          setCopied(ok ? target : target + ':fail');
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
          copyTimerRef.current = setTimeout(function () {
            copyTimerRef.current = 0;
            setCopied('');
          }, ok ? 1600 : 2200);
        });
      }, []);

      const clearFilters = useCallback(function () {
        setQuery('');
        setProjectFilter('all');
      }, []);
      const backToConversation = useCallback(function () {
        scopedAppliedRef.current = '';
        setExploreAll(false);
      }, []);
      const exploreAllRuns = useCallback(function () {
        setExploreAll(true);
      }, []);

      // Mount: first overview (plain, builds the index). Unmount: abort and
      // drop timers; the abort also makes React strict-mode remounts clean.
      useEffect(function () {
        loadOverview({ refresh: false });
      }, [loadOverview]);

      useEffect(function () {
        return function () {
          abortAll();
          if (copyTimerRef.current) {
            clearTimeout(copyTimerRef.current);
            copyTimerRef.current = 0;
          }
        };
      }, [abortAll]);

      // A conversation-scoped tab starts on its own conversation. Switching
      // to another conversation resets any temporary "view all runs" choice.
      useEffect(function () {
        scopedAppliedRef.current = '';
        setExploreAll(!isScoped);
      }, [conversationId, isScoped]);

      // Visible-only auto refresh. Each channel skips while its own request
      // is still running, so slow hosts never accumulate overlapping polls.
      useEffect(function () {
        function tick() {
          if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
          loadOverview({ refresh: true });
          const active = agentIdRef.current;
          if (active) loadDetail(active);
          const root = rootIdRef.current;
          if (root && root !== active) loadDetail(root);
        }
        const timer = window.setInterval(tick, REFRESH_MS);
        function onVisibility() {
          if (document.visibilityState === 'visible') tick();
        }
        document.addEventListener('visibilitychange', onVisibility);
        return function () {
          window.clearInterval(timer);
          document.removeEventListener('visibilitychange', onVisibility);
        };
      }, [loadOverview, loadDetail]);

      // Conversation tabs lock onto their own conversation. The global
      // observer, or a scoped tab after choosing "view all runs", keeps a
      // still-existing selection or falls back to the newest run.
      useEffect(function () {
        if (!overview.data) return;
        const list = asArray(overview.data.sessions);
        if (isScoped && !exploreAll) {
          const target = conversationTargetFor(list, conversationId);
          if (target) {
            if (rootIdRef.current !== target.rootId || scopedAppliedRef.current !== conversationId) {
              scopedAppliedRef.current = conversationId;
              applyRoot(target.rootId, target.agentId);
            }
          } else if (rootIdRef.current || agentIdRef.current) {
            scopedAppliedRef.current = '';
            rootIdRef.current = '';
            agentIdRef.current = '';
            setSelectedRootId('');
            setActiveAgentId('');
            setScope('run');
          }
          return;
        }
        const current = rootIdRef.current;
        if (current) {
          for (let i = 0; i < list.length; i += 1) {
            if (list[i] && list[i].id === current) return;
          }
        }
        let next = '';
        for (let i = 0; i < list.length; i += 1) {
          if (list[i] && typeof list[i].id === 'string' && list[i].id) { next = list[i].id; break; }
        }
        if (next !== current) applyRoot(next);
      }, [overview.data, applyRoot, isScoped, exploreAll, conversationId]);

      // Fetch the root detail exactly when the overview first arrives or the
      // selected root changes. Later overview polls do not re-trigger it.
      const overviewReady = !!overview.data;
      useEffect(function () {
        if (!overviewReady) return;
        const id = selectedRootId;
        if (!id) return;
        const list = asArray(overviewDataRef.current && overviewDataRef.current.sessions);
        let present = false;
        for (let i = 0; i < list.length; i += 1) {
          if (list[i] && list[i].id === id) { present = true; break; }
        }
        if (present) loadDetail(id);
      }, [overviewReady, selectedRootId, loadDetail]);

      useEffect(function () {
        if (projectFilter === 'all') return;
        const list = asArray(overview.data && overview.data.projects);
        let found = false;
        for (let i = 0; i < list.length; i += 1) {
          if (list[i] && text(list[i].path) === projectFilter) { found = true; break; }
        }
        if (!found) setProjectFilter('all');
      }, [overview.data, projectFilter]);

      // A new run starts at the top of its detail pane.
      useEffect(function () {
        if (pageRef.current) pageRef.current.scrollTop = 0;
      }, [selectedRootId]);

      const overviewData = overview.data;
      const sessions = useMemo(function () { return asArray(overviewData && overviewData.sessions); }, [overviewData]);
      const projects = useMemo(function () { return asArray(overviewData && overviewData.projects); }, [overviewData]);
      const sessionById = useMemo(function () {
        const map = new Map();
        for (let i = 0; i < sessions.length; i += 1) {
          const session = sessions[i];
          if (session && session.id) map.set(session.id, session);
        }
        return map;
      }, [sessions]);

      const deferredQuery = typeof React.useDeferredValue === 'function' ? React.useDeferredValue(query) : query;
      const normalizedQuery = deferredQuery.trim().toLowerCase();
      const filteredSessions = useMemo(function () {
        const q = normalizedQuery;
        const out = [];
        for (let i = 0; i < sessions.length; i += 1) {
          const session = sessions[i];
          if (!session) continue;
          if (projectFilter !== 'all' && (!session.project || text(session.project.path) !== projectFilter)) continue;
          if (!q) { out.push(session); continue; }
          let hit = false;
          const fields = [session.title, session.project && session.project.name, session.project && session.project.path, session.agentPreset];
          for (let f = 0; f < fields.length && !hit; f += 1) {
            if (typeof fields[f] === 'string' && fields[f].toLowerCase().indexOf(q) !== -1) hit = true;
          }
          const tools = asArray(session.tools);
          for (let toolIndex = 0; toolIndex < tools.length && !hit; toolIndex += 1) {
            if (tools[toolIndex] && text(tools[toolIndex].name).toLowerCase().indexOf(q) !== -1) hit = true;
          }
          const skills = asArray(session.skills);
          for (let skillIndex = 0; skillIndex < skills.length && !hit; skillIndex += 1) {
            if (skills[skillIndex] && text(skills[skillIndex].name).toLowerCase().indexOf(q) !== -1) hit = true;
          }
          if (hit) out.push(session);
        }
        return out;
      }, [sessions, projectFilter, normalizedQuery]);

      const selectedSummary = selectedRootId ? (sessionById.get(selectedRootId) || null) : null;
      const rootEntry = selectedRootId ? (details[selectedRootId] || null) : null;
      const rootDetail = rootEntry && rootEntry.data ? rootEntry.data : null;
      const rootDetailError = !!(rootEntry && rootEntry.error);
      const activeEntry = activeAgentId ? (details[activeAgentId] || null) : null;
      const activeDetail = activeEntry && activeEntry.data ? activeEntry.data : null;
      const activeLoading = !!(activeEntry && activeEntry.loading);
      const activeError = activeEntry && activeEntry.error ? activeEntry.error : null;
      const timelineEvents = useMemo(function () { return activeDetail ? asArray(activeDetail.timeline) : EMPTY; }, [activeDetail]);

      const retryOverview = useCallback(function () {
        loadOverview({ refresh: true });
        if (!overviewDataRef.current) return;
        const active = agentIdRef.current;
        if (active) loadDetail(active);
        const root = rootIdRef.current;
        if (root && root !== active) loadDetail(root);
      }, [loadOverview, loadDetail]);
      const retryActive = useCallback(function () {
        const id = agentIdRef.current;
        if (id) loadDetail(id);
      }, [loadDetail]);

      const scopedTarget = isScoped ? conversationTargetFor(sessions, conversationId) : null;
      const scopedMissing = isScoped && !exploreAll && !!overviewData && !scopedTarget;
      const noRuns = !!overviewData && sessions.length === 0;

      return h('div', {
        className: 'pso-page',
        ref: pageRef,
        'data-workbench-mode': isScoped ? (exploreAll ? 'all-runs' : 'conversation') : 'global',
      },
      h('style', null, css),
      h('div', { className: 'pso-shell' },
        h(Workbench, {
          key: 'workbench',
          t: t,
          overviewData: overviewData,
          generatedAt: overviewData ? overviewData.generatedAt : 0,
          loading: !!overview.loading,
          hasError: !!overview.error,
          onRefresh: retryOverview,
          summary: selectedSummary,
          rootDetail: rootDetail,
          detailError: rootDetailError,
          selectedRootId: selectedRootId,
          onSelectRun: selectRoot,
          isScoped: isScoped,
          exploreAll: exploreAll,
          conversationId: conversationId,
          scopedMissing: scopedMissing,
          noRuns: noRuns,
          onExploreAll: exploreAllRuns,
          onBackToConversation: backToConversation,
        }),
        overview.error
          ? h(ErrorAlert, { key: 'error', t: t, compact: !!overviewData, title: t(overviewData ? 'errRefreshTitle' : 'errTitle'), error: overview.error, onRetry: retryOverview })
          : null));
    }

    return {
      name: 'pstack-observer',
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, messages), 'pstack-observer: dictionaries');
        const t = ctx.locale.bind(NS);
        const ConversationPanel = (props) => h(Observer, Object.assign({}, props, { t, conversationSessionId: props.sessionId }));
        ctx.slots.inject('conversation.view', () => ctx.slots.register({
          name: 'conversation.view', id: 'pstack', order: 60, label: () => t('viewTab'), locale: NS,
        }, ConversationPanel));
      },
    };
  },
});
