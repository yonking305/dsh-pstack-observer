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

    // ---------------------------------------------------------------------
    // Copy: every user-facing string lives here, in both languages.
    // ---------------------------------------------------------------------

    const messages = {
      en: {
        title: 'pstack observer',
        subtitle: 'Watch pstack runs across projects — skills, tools and timeline',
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
      },
      zh: {
        title: 'pstack 观察器',
        subtitle: '跨项目观察 pstack 运行 · 技能、工具与时间线',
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
  height: 100%;
  width: 100%;
  overflow: auto;
  padding: 20px 24px 48px;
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
.pso-shell { width: 100%; max-width: 1440px; margin: 0 auto; container: pso / inline-size; }
.pso-sr { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
.pso-page :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; border-radius: 4px; }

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

    function Header(props) {
      const t = props.t;
      const loading = !!props.loading;
      return h('header', { className: 'pso-head' },
        h('div', { className: 'pso-brand' },
          h('span', { className: 'pso-logo' }, h(IconMark, { size: 18 })),
          h('div', null,
            h('h1', { className: 'pso-app-title' }, t('title')),
            h('p', { className: 'pso-app-subtitle' }, t('subtitle')))),
        h('div', { className: 'pso-head-actions' },
          h('div', { className: 'pso-head-meta' },
            h('span', { className: 'pso-auto-hint' }, h('span', { className: 'pso-auto-dot', 'aria-hidden': 'true' }), t('autoHint')),
            props.generatedAt
              ? h('span', { className: 'pso-updated', title: formatDateTime(props.generatedAt) }, fmt(t('updatedAt'), { time: formatClock(props.generatedAt) }))
              : null),
          h('button', { type: 'button', className: 'pso-btn', onClick: props.onRefresh, disabled: loading, 'aria-busy': loading ? 'true' : undefined, title: t('refreshTitle') },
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
    // Observer: owns data fetching, selection and refresh. One AbortController
    // per channel guards unmount; a per-agent sequence number makes late
    // responses harmless after a selection change.
    // ---------------------------------------------------------------------

    function Observer(props) {
      const t = props.t || function (key) { return key; };

      const bootRef = useRef(null);
      if (bootRef.current === null) bootRef.current = { rootId: readStoredRoot() };
      const bootRoot = bootRef.current.rootId;

      const [overview, setOverview] = useState(function () { return { data: null, loading: true, error: null }; });
      const [details, setDetails] = useState(function () { return {}; });
      const [selectedRootId, setSelectedRootId] = useState(bootRoot);
      const [activeAgentId, setActiveAgentId] = useState(bootRoot);
      const [query, setQuery] = useState('');
      const [projectFilter, setProjectFilter] = useState('all');
      const [scope, setScope] = useState('run');
      const [copied, setCopied] = useState('');

      const pageRef = useRef(null);
      const rootIdRef = useRef(bootRoot);
      const agentIdRef = useRef(bootRoot);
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

      const applyRoot = useCallback(function (nextId) {
        const id = nextId || '';
        rootIdRef.current = id;
        agentIdRef.current = id;
        setSelectedRootId(id);
        setActiveAgentId(id);
        storeRoot(id);
        setScope('run');
      }, []);

      const selectRoot = useCallback(function (id) {
        if (!id) return;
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
        storeRoot(id);
        setScope('run');
      }, [loadDetail]);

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

      // Keep a still-existing selection; otherwise fall back to the newest
      // run (sessions are newest lastEventAt first).
      useEffect(function () {
        if (!overview.data) return;
        const list = asArray(overview.data.sessions);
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
      }, [overview.data, applyRoot]);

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

      const body = [];
      if (overviewData) {
        body.push(h(Metrics, { key: 'metrics', t: t, totals: overviewData.totals || {} }));
        if (sessions.length === 0) {
          const index = overviewData.index || {};
          body.push(h('div', { key: 'empty', className: 'pso-empty-state' },
            h('span', { className: 'pso-empty-mark' }, h(IconMark, { size: 22 })),
            h('h2', null, t('emptyTitle')),
            h('p', null, t('emptyBody')),
            h('p', { className: 'pso-empty-meta' }, fmt(t('emptyIndex'), { files: formatNumber(index.files), indexed: formatNumber(index.indexed), errors: formatNumber(index.errors) }))));
        } else {
          const mainParts = [];
          if (!selectedRootId) {
            mainParts.push(h('div', { key: 'hint', className: 'pso-empty-state' }, h('p', null, t('selectRunHint'))));
          } else {
            const isChild = activeAgentId !== selectedRootId;
            mainParts.push(h(DetailHeader, { key: 'head', t: t, summary: selectedSummary, detail: activeDetail, rootId: selectedRootId, activeAgentId: activeAgentId, copied: copied, onCopy: handleCopy }));
            mainParts.push(h(StatsStrip, { key: 'stats', t: t, summary: selectedSummary, detail: activeDetail, isChild: isChild }));
            mainParts.push(h(AgentTabs, { key: 'tabs', t: t, rootId: selectedRootId, summary: selectedSummary, rootDetail: rootDetail, activeAgentId: activeAgentId, onSelect: selectAgent }));
            if (activeError) {
              mainParts.push(h(ErrorAlert, { key: 'err', t: t, compact: !!activeDetail, title: t(activeDetail ? 'detailStaleTitle' : 'detailErrorTitle'), error: activeError, onRetry: retryActive }));
            }
            if (activeDetail) {
              const isRootView = activeAgentId === selectedRootId;
              const useRun = isRootView && scope === 'run' && !!selectedSummary;
              const skillList = useRun ? asArray(selectedSummary.skills) : asArray(activeDetail.skills);
              const toolList = useRun ? asArray(selectedSummary.tools) : asArray(activeDetail.tools);
              const playbookList = useRun ? asArray(selectedSummary.playbooks) : asArray(activeDetail.playbooks);
              const panelScope = useRun ? 'run' : 'agent';
              if (isRootView) {
                mainParts.push(h('div', { key: 'scope', className: 'pso-scope-bar' },
                  h('span', { className: 'pso-scope-label' }, t('scopeLabel')),
                  h('div', { className: 'pso-seg', role: 'group', 'aria-label': t('scopeLabel') },
                    h('button', { type: 'button', className: 'pso-seg-btn', 'aria-pressed': scope === 'run', onClick: function () { setScope('run'); } }, t('scopeRun')),
                    h('button', { type: 'button', className: 'pso-seg-btn', 'aria-pressed': scope === 'self', onClick: function () { setScope('self'); } }, t('scopeSelf')))));
              }
              mainParts.push(h('div', { key: 'panels', className: 'pso-panels' },
                h(SkillPanel, { t: t, skills: skillList, playbooks: playbookList, scope: panelScope }),
                h(ToolPanel, { t: t, tools: toolList, scope: panelScope })));
              const plan = h(PlanPanel, { key: 'plan', t: t, todos: activeDetail.todos });
              if (plan) mainParts.push(plan);
              mainParts.push(h(Timeline, { key: activeAgentId, t: t, events: timelineEvents, agentId: activeAgentId }));
            } else if (!activeError) {
              mainParts.push(h(DetailSkeleton, { key: 'loading', t: t }));
            }
          }
          body.push(h('div', { key: 'layout', className: 'pso-layout' },
            h(Rail, {
              t: t,
              sessions: sessions,
              filteredSessions: filteredSessions,
              projects: projects,
              query: query,
              projectFilter: projectFilter,
              selectedRootId: selectedRootId,
              index: overviewData.index || {},
              onQueryChange: setQuery,
              onProjectFilterChange: setProjectFilter,
              onClearFilters: clearFilters,
              onSelect: selectRoot,
            }),
            h('main', { className: 'pso-main', 'aria-label': t('detailLabel'), 'aria-busy': activeLoading && activeDetail ? 'true' : undefined }, mainParts)));
        }
      }

      return h('div', { className: 'pso-page', ref: pageRef },
        h('style', null, css),
        h('div', { className: 'pso-shell' },
          h(Header, { t: t, generatedAt: overviewData ? overviewData.generatedAt : 0, loading: !!overview.loading, onRefresh: retryOverview }),
          overview.error
            ? h(ErrorAlert, { t: t, compact: !!overviewData, title: t(overviewData ? 'errRefreshTitle' : 'errTitle'), error: overview.error, onRetry: retryOverview })
            : null,
          !overviewData && !overview.error ? h(FirstLoading, { t: t }) : null,
          body));
    }

    function PanelIcon() {
      return h('span', { 'aria-hidden': 'true', style: { display: 'inline-flex' } }, h(IconMark, { size: 20 }));
    }

    return {
      name: 'pstack-observer',
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, messages), 'pstack-observer: dictionaries');
        const t = ctx.locale.bind(NS);
        const Panel = (props) => h(Observer, Object.assign({}, props, { t }));
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: NS, locale: NS }, Panel));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: NS, order: 30, label: () => t('title'), locale: NS,
        }, PanelIcon));
      },
    };
  },
});
