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
    const GUIDE_URL = '/api/pstack-observer/guide';
    const OPEN_GUIDE_BROWSER_URL = '/api/pstack-observer/guide/open';
    const FILE_PREVIEW_URL = '/api/pstack-observer/file';
    const SKIN_STORAGE_KEY = 'pstack-observer-skin';
    const WORKFLOW_SKINS = [
      { id: 'blueprint', nameKey: 'wfSkinBlueprint', descKey: 'wfSkinBlueprintDesc', swatch: ['#081c36', '#55d8ff', '#ffb74d'], theme: 'dark' },
      { id: 'jade', nameKey: 'wfSkinJade', descKey: 'wfSkinJadeDesc', swatch: ['#071c18', '#64ead3', '#f4c56a'], theme: 'dark' },
      { id: 'dusk', nameKey: 'wfSkinDusk', descKey: 'wfSkinDuskDesc', swatch: ['#1b1116', '#ffab85', '#ffd166'], theme: 'dark' },
      { id: 'daylight', nameKey: 'wfSkinDaylight', descKey: 'wfSkinDaylightDesc', swatch: ['#f7f1e3', '#0e6f8a', '#c08a2e'], theme: 'light' },
    ];
    const DSH_SESSION_PRESETS = [
      { id: 'standard', group: 'dsh', nameKey: 'wfPresetStandardName', descKey: 'wfPresetStandardDesc' },
      { id: 'chat', group: 'dsh', nameKey: 'wfPresetChatName', descKey: 'wfPresetChatDesc' },
      { id: 'ptc', group: 'dsh', nameKey: 'wfPresetPtcName', descKey: 'wfPresetPtcDesc' },
      { id: 'minimal', group: 'dsh', nameKey: 'wfPresetMinimalName', descKey: 'wfPresetMinimalDesc' },
      { id: 'cordis', group: 'dsh', nameKey: 'wfPresetCordisName', descKey: 'wfPresetCordisDesc' },
      { id: 'poteto-agent', group: 'pstack', nameKey: 'wfPresetPotetoName', descKey: 'wfPresetPotetoDesc' },
      { id: 'comment-sicko', group: 'pstack', nameKey: 'wfPresetCommentName', descKey: 'wfPresetCommentDesc' },
      { id: 'readonly', group: 'pstack', nameKey: 'wfPresetReadonlyName', descKey: 'wfPresetReadonlyDesc' },
    ];

    function wfReadStoredSkin() {
      try {
        const saved = window.localStorage.getItem(SKIN_STORAGE_KEY);
        for (let i = 0; i < WORKFLOW_SKINS.length; i += 1) if (WORKFLOW_SKINS[i].id === saved) return saved;
      } catch (err) { /* storage may be unavailable; keep the default skin */ }
      return 'blueprint';
    }

    function wfGuideHtmlForSkin(html, skin) {
      const raw = text(html);
      if (!raw) return '';
      let chosen = WORKFLOW_SKINS[0];
      for (let i = 0; i < WORKFLOW_SKINS.length; i += 1) if (WORKFLOW_SKINS[i].id === skin) { chosen = WORKFLOW_SKINS[i]; break; }
      const tagged = '<html lang="zh-CN" data-theme="' + chosen.theme + '" data-skin="' + chosen.id + '" data-embedded="true">';
      const replaced = raw.replace(/<html lang="zh-CN" data-theme="light">/, tagged);
      return replaced === raw ? raw.replace(/<html\b[^>]*>/, tagged) : replaced;
    }

    // ---------------------------------------------------------------------
    // Copy: every user-facing string lives here, in both languages.
    // ---------------------------------------------------------------------

    const messages = {
      en: {
        title: 'pstack observer',
        subtitle: 'Watch pstack runs across projects — skills, tools and timeline',
        viewTab: 'pstack',
        wbAutoShort: 'Auto 4s',
        scopedCurrent: 'Current conversation',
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
        wbUpdatedNever: 'Not updated yet',
        wbRegionLabel: 'pstack workbench',
        wbRequestTitle: 'Your request',
        wbRequestSub: 'The first user message of the selected run',
        wbRequestNoRun: 'No workflow in this conversation',
        wbRequestNoRunHint: 'This conversation has not produced a pstack workflow yet. Only this conversation is shown.',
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
        wfRequestsLabel: 'Needs and discussions',
        wfRequestsSub: 'Clarifying questions join the next action; inquiry-only threads stay discussions, not work requests',
        wfRequestsCount: '{n} needs / groups',
        wfRequestShort: 'Need #{n}',
        wfDeliveryTitle: 'Delivery summary',
        wfDeliverySub: 'Structured from the last visible assistant reply for this requirement. Wording is preserved, not rewritten.',
        wfDeliveryFinalBadge: 'Final reply',
        wfDeliveryProgressBadge: 'Latest progress',
        wfDeliveryRunningNote: 'The turn is still running. This is the latest visible assistant reply, not a final delivery summary yet.',
        wfDeliveryClippedNote: 'The stored final reply is clipped to {n} visible characters; only that visible part is shown.',
        wfDeliverySource: 'Source',
        wfPreviewOpen: 'Preview file',
        wfPreviewImageLabel: 'Image: {name}',
        wfPreviewLoading: 'Loading preview…',
        wfPreviewClose: 'Close preview',
        wfPreviewErrorTitle: 'Preview unavailable',
        wfPreviewUnavailable: 'File preview is unavailable for this session.',
        wfPreviewDecodeError: 'The image could not be decoded.',
        wfRequirementInputsMerged: '{n} inputs merged',
        wfRequirementInputsSingle: '1 input',
        wfWhyRequirementMerged: 'This requirement merges {n} related inputs from {turns} into one workflow: earlier questions remain clarifications, and the final action request drives execution.',
        wfWhyRequirementSingle: 'Only one user input was observed for this requirement.',
        wfRequirementTitle: 'Requirement synthesis',
        wfRequirementSub: 'Related inputs for the same need are shown in order, in the user’s own words. Nothing is paraphrased or guessed.',
        wfRequirementCountMerged: '{n} inputs merged',
        wfRequirementCountSingle: '1 input',
        wfRequirementClarifyTag: 'Clarification',
        wfRequirementClarifyCount: '{n} related input(s) before the action',
        wfRequirementQuestionBadge: 'question / clarification',
        wfRequirementPrimaryTag: 'Final action request',
        wfRequirementSignalChip: 'observed: {signal}',
        wfRequirementDirectiveChip: 'explicit action wording',
        wfRequirementBasisTitle: 'Why these inputs belong together',
        wfRequirementBasisMerged: 'The {n} earlier question(s) did not independently trigger delivery, so they stay as context for this single requirement. The last input is the action request, backed by an explicit directive or observable work signals. Only visible inputs are grouped; hidden intent is not inferred.',
        wfRequirementBasisSingle: 'Only one related input was observed, so no other turns were merged into this requirement.',
        wfSignalArtifact: 'file changes',
        wfSignalDelivery: 'git delivery',
        wfSignalDispatch: 'delegated work',
        wfSignalVerify: 'verification actions',
        wfSignalConfig: 'configuration changes',
        wfRequestClarifyTag: '+{n} Qs',
        wfRequestContextTitle: '{n} clarifying question(s) in {turns} precede this work',
        wfRequestContextShort: '{n} clarifying question(s)',
        wfDiscussionContext: '{turns} are consecutive questions grouped as one discussion; no workflow was generated.',
        wfContextLine: 'Clarified by {turns}; those questions and this work count as one requirement.',
        wfDiscussionTag: 'Inquiry',
        wfRequestInquiryCount: '{n} question(s)',
        wfDiscussionNoWork: 'Inquiry only · no work request',
        wfDiscussionHeading: 'Inquiry and clarification',
        wfDiscussionHeadingSub: 'Questions do not generate a workflow. Consecutive questions are kept as one discussion group.',
        wfDiscussionKicker: 'DISCUSSION GROUP · {n} question(s) combined',
        wfDiscussionTitle: 'This thread asks, it does not assign work',
        wfDiscussionBody: 'No file changes, delegation, verification, or delivery work actions were observed. The {n} consecutive question(s) here stay one pre-requirement discussion group, with no invented verification or finish nodes.',
        wfQaQuestion: 'USER',
        wfQaAnswer: 'View the answer excerpt from that turn',
        wfDiscussionFoot: 'Inquiry turns are not separate work needs. A workflow starts when an action request or actual work signal is observed.',
        wfPresetInfoButton: 'View DSH session preset reference',
        wfPresetInfoLink: 'preset notes ›',
        wfRequestNow: 'Latest request',
        wfRequestRunning: 'running',
        wfRequestEnded: 'ended',
        wfSkinButton: 'Switch workbench skin',
        wfSkinMenuLabel: 'Workbench skin',
        wfSkinMenuSub: 'The embedded user guide follows the same skin.',
        wfSkinBlueprint: 'Deep Blueprint',
        wfSkinBlueprintDesc: 'Deep navy · electric cyan',
        wfSkinJade: 'Pine Jade',
        wfSkinJadeDesc: 'Forest ink · jade glow',
        wfSkinDusk: 'Terracotta Dusk',
        wfSkinDuskDesc: 'Warm charcoal · coral light',
        wfSkinDaylight: 'Daylight Paper',
        wfSkinDaylightDesc: 'Warm paper · ink-teal accents',
        wfSkinSelected: 'Current skin',
        wfGuideButton: 'Open user guide',
        wfGuideTitle: 'User guide',
        wfGuideSubtitle: 'pstack field manual · embedded page',
        wfGuideLoading: 'Loading the user guide…',
        wfGuideError: 'The user guide could not be loaded.',
        wfGuideRetry: 'Retry',
        wfGuideClose: 'Close user guide',
        wfTitle: 'Workflow overview',
        wfSubtitle: 'See the full path first, then open node details',
        wfFromTo: 'From request to finish',
        wfFromToSub: 'Follow the arrows from left to right. Middle lanes are real delegated branches; their verification evidence flows into the join.',
        wfOverviewBadge: 'Overview',
        wfWorking: 'Running',
        wfEndedTop: 'Wrapped up',
        wfKickerStart: 'Start',
        wfSelected: 'Selected',
        wfNowAt: 'Current position',
        wfStartTitle: 'User requirement',
        wfEnterMode: 'enters poteto-mode',
        wfEnterWork: 'current request enters workflow',
        wfMainOwner: 'main session',
        wfPresetRefTitle: 'DSH session preset reference',
        wfPresetRefSub: 'agentPreset selects persona, tools, and permissions. It is not a pstack model-routing role.',
        wfPresetRefCurrentValue: 'Current: {preset}',
        wfPresetRefCurrent: 'Current',
        wfPresetGroupDsh: 'Shipped with DSH Desktop',
        wfPresetGroupDshSub: '5 Web app presets',
        wfPresetGroupPstack: 'Registered by pstack',
        wfPresetGroupPstackSub: '3 delegation presets added by dsh-pstack',
        wfPresetRefGeneral: 'general is not a global preset. It is the default pstack_subagent option that joins the parent preset and inherits its tools.',
        wfPresetModelTitle: 'pstack model-routing roles (configured separately)',
        wfPresetModelText: 'feature, refactoring · bug-fix · perf-issue · hillclimb · judgment and prose · arena runners · arena cross-judge pool · swarm workers · interrogate reviewers',
        wfPresetStandardName: 'Default coding agent',
        wfPresetStandardDesc: 'Full persona and tools: file read/write, shell, search, skills, plans, goals, todos, web, and subagents.',
        wfPresetChatName: 'Chat only',
        wfPresetChatDesc: 'Only web search and fetch are exposed. No file or shell tools.',
        wfPresetPtcName: 'Programmatic tool calling',
        wfPresetPtcDesc: 'Keeps full task capability, but tools are used through a programmatic calling entry instead of direct calls.',
        wfPresetMinimalName: 'Minimal mode',
        wfPresetMinimalDesc: 'Only the filesystem and a persistent shell remain. No web or subagent tools.',
        wfPresetCordisName: 'DSH and Cordis plugin development',
        wfPresetCordisDesc: 'Full coding tools plus Cordis, plugin management, and skill filesystem tools for developing DSH plugins.',
        wfPresetPotetoName: 'pstack implementation agent',
        wfPresetPotetoDesc: 'Follows poteto-mode discipline for one implementation task. Can write files and delegate within a bounded depth.',
        wfPresetCommentName: 'Comment review',
        wfPresetCommentDesc: 'Reports comments to delete and symbols that need refactoring to remove the need for explanation. Primarily a read-only report.',
        wfPresetReadonlyName: 'Read-only research',
        wfPresetReadonlyDesc: 'Collects evidence and reports only. File edits and shell writes are rejected.',
        wfRouteTitle: 'Mode and session preset',
        wfRouteGeneric: 'Mode and routing',
        wfModeActiveText: 'poteto-mode active',
        wfModeInactiveText: 'no mode injection observed',
        wfRouteDone: '✓ identified',
        wfPlanTitle: 'Execution plan',
        wfDesignTitle: 'Architecture design',
        wfPlanDone: '✓ observed',
        wfPlanRunning: '◌ updating',
        wfWorkRunning: '◌ running',
        wfWorkEnded: '✓ wrapped up',
        wfToolsCount: '{n} tool calls',
        wfGateTitle: 'Verification and evidence',
        wfGateRunning: '◌ verifying',
        wfGateDone: '✓ {n} observed',
        wfGateFailed: '✗ failed action',
        wfGateNone: '○ no evidence yet',
        wfGateNoneHint: 'No Test, Interrogate, or Measure activity observed yet.',
        wfOutcomeOk: 'command succeeded',
        wfOutcomeRunning: 'running',
        wfOutcomeError: 'failed',
        wfToolOk: 'ok',
        wfKeyToolsTitle: 'Key evidence and outputs',
        wfKeyToolsSub: 'Only actions that shaped the result. Full calls stay available on demand.',
        wfSkillEvidenceTitle: 'Skill evidence',
        wfSkillEvidenceSub: 'Only actual invocations stand out. Skill docs that were merely read stay at the end.',
        wfActionArtifactsTitle: 'Files changed and produced',
        wfActionArtifactsWhy: 'Writes implementation, docs, or generated artifacts to files so the work produces a concrete deliverable.',
        wfActionArtifactsResult: 'Updated {n} file(s): {files}',
        wfActionArtifactsMore: '+{n} more',
        wfActionArtifactsOps: 'Completed {n} script or file operation(s)',
        wfActionDeliveryTitle: 'Commit, push, and release',
        wfActionDeliveryWhy: 'Turns verified changes into a deliverable version in git or a release channel.',
        wfActionDeliveryCommit: 'commit {hash} · {message}',
        wfActionDeliveryPush: 'pushed to remote',
        wfActionDeliveryResult: 'Completed git or release actions',
        wfActionDispatchTitle: 'Delegation and collaboration',
        wfActionDispatchWhy: 'Hands independent subtasks to subagents so they can proceed in parallel.',
        wfActionDispatchResult: 'Delegated: {names}',
        wfActionConfigTitle: 'Plan, goal, and configuration updates',
        wfActionConfigWhy: 'Updates the execution plan, goal state, or plugin configuration.',
        wfActionTodoResult: 'Plan updated · {done}/{total} todos completed',
        wfActionPluginResult: 'Plugin change applied ({action})',
        wfActionGoalResult: 'Goal state updated ({status})',
        wfActionGoalUpdated: 'Goal state updated',
        wfActionVerifyTitle: 'Verification and checks',
        wfActionVerifyWhy: 'Runs tests, checks, or builds to confirm the change works.',
        wfActionVerifyResult: '{ok} succeeded · {running} running · {failed} failed',
        wfActionResearchTitle: 'Research and reading',
        wfActionResearchWhy: 'Reads code, rules, or runs analysis commands to provide the basis for decisions and edits.',
        wfActionResearchResult: 'Consulted {files} file source(s) · {n} total calls',
        wfActionResearchNoFiles: 'Ran {n} read, search, or analysis call(s)',
        wfActionWhyLabel: 'Why',
        wfActionResultLabel: 'Output',
        wfActionErrorsTitle: 'Tool failures recorded',
        wfActionErrorsWhy: 'These calls returned errors and may affect the result or need later review.',
        wfActionErrorsExample: 'Example: {message}',
        wfRawDetail: 'View related calls and recorded I/O',
        wfRawShown: 'Showing {shown} of {total}',
        wfOtherCalls: 'Other supporting calls',
        wfOtherCallsSub: 'Reads, searches, and analysis · collapsed by default',
        wfKeySkillsInvoked: 'Actually invoked',
        wfKeySkillsSlash: 'Slash invocation',
        wfKeySkillsLoaded: 'Skill content loaded',
        wfKeySkillsUse: 'Loaded explicitly to guide and constrain this request.',
        wfKeySkillsRelated: 'Other key actions in this node: {actions}',
        wfKeySkillsWhyTool: 'Explicitly loaded through the skill tool for this work.',
        wfKeySkillsWhySlash: 'Explicitly invoked by the user with a slash command.',
        wfSkillFailedBadge: 'read failed',
        wfKeySkillsReadBadge: 'read only',
        wfSkillFailedReadsTitle: 'Skill-doc reads failed · {n} attempt(s)',
        wfSkillFailedReadsNote: 'The path did not exist or the read failed. These attempts are not counted as read skills and are not actual invocations. The original failed paths remain under the recorded failures below.',
        wfSkillReadFailureReason: 'path missing or unreadable',
        wfKeySkillsReadSummary: 'Also read {n} skill docs',
        wfKeySkillsReadNote: 'File reads only. This does not count as invoking a skill.',
        wfKeySkillsReadNone: 'No explicit skill or slash invocation observed. Only file reads are listed below; they do not count as actually invoked.',
        wfKeySkillsNone: 'No invoked or read skill was observed for this node.',
        wfStatSkillsInvoked: 'Skills invoked',
        wfStatSkillsReadNote: '{n} docs read only',

        wfJoinTitle: 'Evidence join',
        wfJoinRunning: '◌ verification running',
        wfJoinFailed: '✗ failed action found',
        wfJoinEvidence: '✓ evidence collected',
        wfJoinNone: '○ no verification evidence yet',
        wfJoinOkRow: '{n} commands succeeded',
        wfJoinRunRow: '{n} verifications running',
        wfJoinErrRow: '{n} verification actions failed',
        wfJoinNoneRow: 'no verification action observed',
        wfEndTitle: 'Workflow finish',
        wfEndReached: '✓ wrapped up',
        wfEndWaiting: '◌ still running',
        wfEndEndedMeta: 'ended · {duration}',
        wfEndRunningMeta: 'waiting for this request to finish',
        wfEndErrors: '{n} tool errors',
        wfDispatchNote: 'Fork · main session delegated {n} parallel subagents',
        wfDirectNote: 'Main session executes and verifies directly',
        wfLegendDone: 'completed or wrapped up',
        wfLegendActive: 'running or verifying',
        wfLegendWaiting: 'waiting or unknown',
        wfLegendFailed: 'failed action',
        wfLegendSolid: 'path progressed',
        wfLegendDashed: 'still running or waiting',
        wfTipBold: 'Click a node',
        wfTipRest: 'to inspect real tools, skills, and evidence',
        wfDetailLabel: 'Workflow node details',
        wfClose: 'Close node details',
        wfCrumbOverview: 'Workflow overview',
        wfCrumbNode: 'Node details',
        wfUpstreamLabel: 'Upstream',
        wfDownstreamLabel: 'Downstream',
        wfStartedLabel: 'Started',
        wfUpdatedLabel: 'Latest output',
        wfDurationLabel: 'Duration',
        wfOwnerLabel: 'Owner',
        wfPresetLabel: 'DSH preset',
        wfStatTools: 'Tool calls',
        wfStatSkills: 'Skills observed',
        wfStatEvidence: 'Verification evidence',
        wfStatBranches: 'Parallel branches',
        wfStatErrors: 'Tool errors',
        wfEvidenceTitle: 'Verification actions and evidence',
        wfEvidenceSub: 'Real commands, status, duration, and output summary observed in this node',
        wfGateRecorded: '✓ verification recorded',
        wfGatePending: '◌ evidence still pending',
        wfGateFailedMixed: '✗ failure or reproduced defect',
        wfMethodTestRow: 'Test · {n} actions',
        wfMethodStatusPending: 'verdict pending',
        wfInterrogateShortPending: 'report pending',
        wfMeasureShortPending: 'verdict pending',
        wfVerdictShortFaster: 'faster',
        wfVerdictShortSlower: 'slower',
        wfVerdictShortNoDifference: 'no measurable diff.',
        wfVerdictShortInconclusive: 'inconclusive',
        wfMethodStatusIdle: 'not observed',
        wfMethodPendingReport: 'observed call · report pending',
        wfMethodPendingVerdict: 'observed call · verdict pending',
        wfMethodFindings: '{n} reproduced finding(s)',
        wfMethodNoFindings: '0 reproduced findings',
        wfVerdictFaster: 'faster',
        wfVerdictSlower: 'slower',
        wfVerdictNoDifference: 'no measurable difference',
        wfVerdictInconclusive: 'inconclusive · insufficient evidence',
        wfPortfolioTitle: 'Verification methods and evidence',
        wfPortfolioSub: 'Test checks behavior. Interrogate tries to reproduce defects. Measure vets the numbers. Each method keeps its own unit of evidence.',
        wfPortfolioObserved: '{n} method(s) observed',
        wfMethodTestTitle: 'Behavior verification',
        wfMethodInterrogateTitle: 'Adversarial review',
        wfMethodMeasureTitle: 'Measurement and numbers',
        wfMethodTestDesc: 'Tests and explicit checks show whether behavior matches the requirements.',
        wfMethodInterrogateDesc: 'Adversaries try to break the change. Only findings reproduced by a real run survive.',
        wfMethodMeasureDesc: 'A benchmark verdict is reported with its metric, runs, range, limiter, errors, and work counts.',
        wfMethodIdleTest: 'No test, check, or build command was observed for this node. This is not evidence that behavior passes.',
        wfMethodIdleInterrogate: 'No Interrogate invocation or report was observed for this node. This does not mean the review passed.',
        wfMethodIdleMeasure: 'No Measure invocation or report was observed. A task with no numeric performance claim does not need this evidence.',
        wfMethodInvocations: '{n} observed call(s)',
        wfMethodSlash: 'slash invocation',
        wfMethodPendingInterrogate: 'An Interrogate call was observed, but no parseable report with Intent, Findings, and Dropped is available yet.',
        wfMethodPendingMeasure: 'A measurement skill call was observed, but the report has no clear verdict yet.',
        wfMethodStructuredNote: 'Derived only from the visible assistant report excerpt; raw tool logs remain the source of truth.',
        wfInterrogateIntent: 'Intent',
        wfInterrogateFindings: 'Findings',
        wfInterrogateDropped: 'Dropped',
        wfInterrogateNoFindings: 'no verified findings',
        wfInterrogateUnparsed: 'A report excerpt was found, but its findings could not be parsed into complete sections.',
        wfInterrogateDroppedNone: 'No dropped items were listed.',
        wfMeasureVerdict: 'Verdict',
        wfMeasureFields: 'Reported measurement details',
        wfMeasureMetric: 'Metric',
        wfMeasureResult: 'Result',
        wfMeasureRuns: 'Runs',
        wfMeasureRange: 'Range',
        wfMeasureLimiter: 'Limiter',
        wfMeasureErrors: 'Errors',
        wfMeasureWork: 'Work count',
        wfMeasureUnit: 'Unit',
        wfMeasureFieldsMissing: 'The report did not include labeled measurement details. Expand the report excerpt to inspect what was actually recorded.',
        wfReportExcerpt: 'View report excerpt',
        wfStatFindings: 'reproduced findings',
        wfStatDropped: 'dropped items',
        wfStatInvocations: 'observed calls',
        wfWhyPortfolioGate: 'Group {owner} verification by method. Test covers behavior checks, Interrogate keeps reproduced findings, and Measure records a measurement verdict; each method keeps its own evidence unit.',
        wfWhyPortfolioJoin: 'Join the verification evidence from {branches} branch(es) by method. Test counts behavior checks and assertions, Interrogate keeps only findings proven by a run, and Measure records a verdict. The three are never combined into one pass rate.',
        wfEvidenceWhyLabel: 'Why run it',
        wfEvidenceReadLabel: 'How to read the result',
        wfEvidenceArtifactLabel: 'Output and side effects',
        wfEvidenceRawLabel: 'Raw output excerpt',
        wfEvidenceRawLines: '{n} recorded lines',
        wfKindSyntax: 'Syntax check',
        wfKindTest: 'Automated tests',
        wfKindLint: 'Static analysis',
        wfKindBuild: 'Build or type check',
        wfKindCheck: 'Verification command',
        wfWhySyntaxCheck: 'Check first that the relevant source files are accepted by the parser, so syntax errors do not leak into later verification.',
        wfWhyRunTests: 'Run the test suite to check that this change preserves existing behavior and that the target scenario really passes.',
        wfWhyLint: 'Run static analysis to find style, type, or potential defect problems before delivery.',
        wfWhyBuild: 'Build or type-check the project to confirm the change produces usable output and remains consistent with its types and dependencies.',
        wfWhyVerifyCheck: 'Run a check script or verification command to confirm the target behavior matches expectations.',
        wfReadRunning: 'The command is still running. Only process output has been recorded so far, so it cannot count as passed yet.',
        wfReadTestsFail: 'Ran {total} test(s): {pass} passed and {fail} failed. At least one assertion failed, so this verification round does not hold and needs a fix and rerun.',
        wfReadFailedNames: 'Failed items: {names}.',
        wfReadErrorGeneric: 'The tool reported failure or the output contains failure markers: {message}. Fix and rerun before treating this as evidence.',
        wfReadTestsAll: 'Ran {total} test(s): {pass} passed and 0 failed. Every recorded test in this suite passed.',
        wfReadSyntaxPass: 'Syntax check passed. No parse errors were found.',
        wfReadSyntaxPassWarn: 'Syntax check passed. The output contains {n} warning(s); they are informational notices, not a failure of this check.',
        wfReadOkWarn: 'The command finished successfully with {n} warning(s) and no failure marker. It shows this step completed, not by itself how many requirements passed.',
        wfReadBuildOk: 'Build or type check finished successfully with no error marker.',
        wfReadOkGeneric: 'The command finished successfully with no failure marker. It shows this step completed; judge the business meaning from its output.',
        wfArtifactRunning: 'The command has not finished, so final artifacts are not known yet.',
        wfArtifactModified: 'The command includes a scripted edit, file write, or output redirection, so it may have changed workspace or temporary files. Besides the check result, inspect the generated files and workspace diff.',
        wfArtifactTest: 'No deliverable files are produced. The verification artifacts are the test result, pass/fail counts, and failed item names.',
        wfArtifactSyntax: 'No build output is generated. The artifact is the syntax-check result and any parser warnings.',
        wfArtifactBuild: 'Build directories or type-check reports may be generated. Inspect the raw output and workspace changes for exact files.',
        wfArtifactCheck: 'This usually leaves project files unchanged. The artifact is the script exit result and its logged output.',
        wfEvidenceNote: 'These are observed verification actions, not an automatic business acceptance verdict.',
        wfOutcomeLabel: 'Outcome',
        wfVerifier: 'Observed in',
        wfNoEvidenceDetail: 'No verification command was observed in this node yet. This stays unverified rather than being treated as passed.',
        wfToolsTitle: 'Concrete tool calls',
        wfToolsSub: 'Tools actually executed in this node. Expand a row for recorded input and output excerpts',
        wfInputLabel: 'Recorded input',
        wfOutputLabel: 'Recorded output excerpt',
        wfNoOutput: 'No output preview recorded yet.',
        wfNoTools: 'No tool calls were recorded for this node.',
        wfSkillsTitle: 'Skills and mode',
        wfSkillsSub: 'Mode detection and skill observations attached to this node',
        wfNoSkills: 'No skill observation is attached directly to this node.',
        wfSkillMode: 'mode active',
        wfSkillViaMode: 'mode injection',
        wfSkillViaInvocation: 'slash invocation',
        wfSkillViaTool: 'skill tool',
        wfSkillViaRead: 'file read only',
        wfWhyTitle: 'Why this step exists',
        wfWhySub: 'Derived from task labels, visible outputs, and observed evidence. Hidden reasoning is not read.',
        wfObservedTag: 'observed evidence',
        wfInferredTag: 'inferred from evidence',
        wfReadOnly: 'Read-only projection of this conversation log',
        wfNoCandidates: 'No verification actions observed',
        wfPriorEvidence: 'Evidence',
        wfSources: 'Sources',
        wfAt: 'at {time}',
        wfWhyStart: 'This is the first visible user message of the current request.',
        wfWhyRouteActive: 'poteto-mode injection was observed in this conversation. The main session uses DSH session preset {preset}, which selects its persona, tools, and permissions. pstack model-routing roles are configured separately.',
        wfWhyRouteInactive: 'No poteto-mode injection was observed. The current DSH session preset is {preset}; this workflow is described from its observed tools and skills.',
        wfWhyRouteHits: 'Playbooks opened during this request: {names}.',
        wfWhyPlanArchitect: 'The architect skill was invoked in this request to shape the data and boundaries before implementation.',
        wfWhyPlanTodo: 'The main session wrote an execution plan with {n} todos.',
        wfWhyWorkChild: 'The main session delegated this task with label: {label}',
        wfWhyWorkRoot: 'No subagent was spawned for this request, so the work and verification are attributed directly to the main session.',
        wfWhyGate: 'This node summarizes verification-like commands actually recorded for {owner}. It shows evidence, not an automatic pass verdict.',
        wfWhyGateNone: 'No Test, Interrogate, or Measure activity has been recorded for {owner} yet; all three methods remain unverified.',
        wfWhyJoin: 'The join groups verification actions from {branches} branch(es): {ok} succeeded, {running} still running, {failed} failed.',
        wfWhyEndRunning: 'The root conversation is still running, so the finish node has not been reached.',
        wfWhyEndEnded: 'The root conversation ended. This means the session wrapped up; it does not by itself prove every acceptance criterion passed.',
        wfWhyTurnEnded: 'This user request has finished. The turn wrapped up, but that alone does not prove every acceptance criterion passed.',
        wfEmptyNoNarrative: 'No additional narrative was recorded for this node.',
        wfTplViewTemplate: 'Template flow',
        wfTplViewObserved: 'Observed run',
        wfTplTemplateOwner: 'Template',
        wfTplObservedStatus: 'Observed',
        wfTplRunningStatus: 'Running',
        wfTplErrorStatus: 'Has errors',
        wfTplNotObserved: 'Not observed',
        wfTplRelatedCalls: 'related calls',
        wfTplTemplateTag: 'Template requirement',
        wfTplThisStep: 'What this step requires',
        wfTplThisStepSub: 'Playbook guidance, not a claim about this run',
        wfTplObservedTitle: 'Observed related actions',
        wfTplObservedNote: 'Mapped by tool type, skill name and time proximity. It locates evidence; it is not a compliance verdict.',
        wfTplNoObservedEvidence: 'No tool action in this request maps directly to this phase. Absence here does not prove the step did not happen or failed.',
        wfTplObservedMore: '{total} related actions in total; showing the latest {shown}.',
        wfTplPortfolioToggle: 'Expand method evidence summary',
        wfTplExpectedEvidence: 'Expected evidence shape',
        wfTplExpectedTag: 'template example · not observed',
        wfTplMethodsTitle: 'Methods and skills',
        wfTplMethodsSub: 'Template methods with what this run actually invoked or read',
        wfTplSkillInvoked: 'invoked',
        wfTplSkillRead: 'doc read only',
        wfTplSkillFailed: 'read failed',
        wfTplSkillNone: 'not observed',
        wfTplSkillConditional: 'condition not met',
        wfTplPrinciplesTitle: 'Principle checkpoints',
        wfTplPrinciplesSub: 'Separates template requirements from actual reads, visible statements and node evidence; not an automatic compliance certificate.',
        wfTplStateEvidence: 'With evidence',
        wfTplStateStated: 'Stated',
        wfTplStateRead: 'Read',
        wfTplStateRequired: 'Required',
        wfTplActualPrefix: 'Observed: ',
        wfTplExpectedPrefix: 'Template expectation: ',
        wfTplProofEvidence: '{n} related action(s) mapped to this node and the visible response names this principle.',
        wfTplProofStated: 'The visible response names this principle; specific compliance is not automatically judged.',
        wfTplProofRead: 'Read or invoked {name}; no visible response was found naming its use.',
        wfTplProofRequired: 'No read, statement or directly related evidence observed in this request.',
        wfTplOutsideTitle: 'Other observed activity',
        wfTplOutsideSub: 'Observed tool calls and skills not mapped to template phases, kept for audit.',
        wfTplSourcePlaybook: 'Playbook template',
        wfTplSourceFallback: 'Fallback workflow',
        wfTplSourceFallbackDefault: 'Fallback workflow · no playbook matched',
        wfTplSourceStandalone: 'Standalone skill',
        wfTplRailActualTag: 'Observed in this run',
        wfTplRailNone: 'Not observed',
        wfTplRailCount: '{n} related action(s)',
        wfTplRailVerdictReady: 'Before/after activity observed',
        wfTplRailVerdictWait: 'Awaiting before/after evidence',
        wfTplTip: 'Template phases describe what the workflow expects; without a matching playbook, figure-it-out is the fallback. Node status uses observed tool and skill evidence. Unmatched does not mean unexecuted.',
      },
      zh: {
        title: 'pstack 观察器',
        subtitle: '跨项目观察 pstack 运行 · 技能、工具与时间线',
        viewTab: 'pstack',
        wbAutoShort: '4s 自动',
        scopedCurrent: '当前对话',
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
        wbUpdatedNever: '尚未更新',
        wbRegionLabel: 'pstack 工作台',
        wbRequestTitle: '你的请求',
        wbRequestSub: '当前选中运行的目标与首条用户消息',
        wbRequestNoRun: '当前会话没有工作流',
        wbRequestNoRunHint: '当前会话还没有产生 pstack 工作流，这里只显示当前会话的数据。',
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
        wfRequestsLabel: '会话需求与讨论',
        wfRequestsSub: '连续追问合并到下一个动作需求；纯咨询单独成组，不生成工作流',
        wfRequestsCount: '{n} 项需求与讨论',
        wfRequestShort: '需求 #{n}',
        wfDeliveryTitle: '交付摘要',
        wfDeliverySub: '取自本轮最终可见的助手回复，只整理结构，不改写内容。',
        wfDeliveryFinalBadge: '最终回复',
        wfDeliveryProgressBadge: '最新进展',
        wfDeliveryRunningNote: '回合仍在运行，下面是当前可见的最新助手回复，还不是最终交付摘要。',
        wfDeliveryClippedNote: '日志中保存的最终回复已截断到可见的 {n} 个字符，这里只展示可见部分。',
        wfDeliverySource: '来源',
        wfPreviewOpen: '预览文件',
        wfPreviewImageLabel: '图片：{name}',
        wfPreviewLoading: '正在加载预览…',
        wfPreviewClose: '关闭预览',
        wfPreviewErrorTitle: '无法预览',
        wfPreviewUnavailable: '当前会话无法打开文件预览。',
        wfPreviewDecodeError: '图片无法解码。',
        wfRequirementInputsMerged: '归并 {n} 条输入',
        wfRequirementInputsSingle: '1 条输入',
        wfWhyRequirementMerged: '该需求将 {turns} 共 {n} 条相关输入归并为一个工作流：前面的提问作为澄清，最后的动作要求驱动执行。',
        wfWhyRequirementSingle: '当前需求只观察到一条用户输入。',
        wfRequirementTitle: '需求整理',
        wfRequirementSub: '把同一个需求的相关输入按时间列在一起。下面都是用户原话，不改写，也不猜测隐藏意图。',
        wfRequirementCountMerged: '{n} 条输入归并为一个需求',
        wfRequirementCountSingle: '1 条输入',
        wfRequirementClarifyTag: '前置澄清',
        wfRequirementClarifyCount: '动作前的 {n} 条相关输入',
        wfRequirementQuestionBadge: '提问 / 澄清',
        wfRequirementPrimaryTag: '最终动作要求',
        wfRequirementSignalChip: '观察到{signal}',
        wfRequirementDirectiveChip: '明确动作指令',
        wfRequirementBasisTitle: '归并依据',
        wfRequirementBasisMerged: '动作前的 {n} 条提问没有独立触发交付，因此作为同一个需求的前置澄清保留；最后一条是动作要求，依据是明确指令或可观察的工作信号。这里只整理可见输入，不推断隐藏意图。',
        wfRequirementBasisSingle: '当前只观察到一条相关输入，没有并入其他回合。',
        wfSignalArtifact: '文件改动',
        wfSignalDelivery: '提交或交付',
        wfSignalDispatch: '任务派发',
        wfSignalVerify: '验证动作',
        wfSignalConfig: '配置变更',
        wfRequestClarifyTag: '+{n} 问',
        wfRequestContextTitle: '{turns} 的 {n} 条前置提问属于同一需求',
        wfRequestContextShort: '{n} 条前置提问',
        wfDiscussionContext: '{turns} 的连续提问合并为一个讨论组，没有生成工作流。',
        wfContextLine: '由 {turns} 的提问澄清后进入这次工作；这些提问与本次工作合并为同一个需求。',
        wfDiscussionTag: '咨询',
        wfRequestInquiryCount: '{n} 条提问',
        wfDiscussionNoWork: '仅咨询 · 不构成工作需求',
        wfDiscussionHeading: '咨询与澄清',
        wfDiscussionHeadingSub: '提问不生成工作流；连续的询问合并为一个讨论组。',
        wfDiscussionKicker: '讨论组 · 合并 {n} 条提问',
        wfDiscussionTitle: '这段是在询问，不是在派活',
        wfDiscussionBody: '没有观察到文件改动、任务派发、验证或交付等需要执行的工作动作。这里把 {n} 条连续提问归为一个需求前的咨询组，不画出虚拟的验收或收尾节点。',
        wfQaQuestion: '问',
        wfQaAnswer: '查看当时的回答摘要',
        wfDiscussionFoot: '咨询回合不计算为独立工作需求；真正出现动作指令或可观察的工作信号时，才生成工作流。',
        wfPresetInfoButton: '查看 DSH 会话预设说明',
        wfPresetInfoLink: '预设说明 ›',
        wfRequestNow: '最新请求',
        wfRequestRunning: '进行中',
        wfRequestEnded: '已结束',
        wfSkinButton: '切换工作台皮肤',
        wfSkinMenuLabel: '工作台皮肤',
        wfSkinMenuSub: '内嵌使用指南会跟随同一皮肤。',
        wfSkinBlueprint: '深海蓝图',
        wfSkinBlueprintDesc: '深海军蓝 · 冷青霓虹',
        wfSkinJade: '松石墨玉',
        wfSkinJadeDesc: '墨绿底色 · 松石高光',
        wfSkinDusk: '赤陶暮光',
        wfSkinDuskDesc: '暖炭底色 · 珊瑚光泽',
        wfSkinDaylight: '晨光素纸',
        wfSkinDaylightDesc: '暖纸底色 · 墨青强调',
        wfSkinSelected: '当前皮肤',
        wfGuideButton: '打开使用指南',
        wfGuideTitle: '使用指南',
        wfGuideSubtitle: 'pstack 使用指南 · 内嵌页面',
        wfGuideLoading: '正在加载使用指南…',
        wfGuideError: '使用指南加载失败。',
        wfGuideRetry: '重试',
        wfGuideClose: '关闭使用指南',
        wfTitle: '工作流纵览',
        wfSubtitle: '先看全路径，再按需展开节点细节',
        wfFromTo: '从请求到收尾',
        wfFromToSub: '沿箭头从左向右读总路径。中间泳道是实际派发的并行分支，验证证据汇入验收汇合。',
        wfOverviewBadge: '纵览',
        wfWorking: '运行中',
        wfEndedTop: '已收尾',
        wfKickerStart: '起点',
        wfSelected: '已选中',
        wfNowAt: '当前停留',
        wfStartTitle: '用户需求',
        wfEnterMode: '进入 poteto-mode',
        wfEnterWork: '当前请求进入工作流',
        wfMainOwner: '主会话',
        wfPresetRefTitle: 'DSH 会话预设说明',
        wfPresetRefSub: 'agentPreset 决定会话的人格、工具与权限，不是 pstack 的模型路由角色。',
        wfPresetRefCurrentValue: '当前：{preset}',
        wfPresetRefCurrent: '当前',
        wfPresetGroupDsh: 'DSH 自带预设',
        wfPresetGroupDshSub: 'Web 组合随包提供 · 5 个',
        wfPresetGroupPstack: 'pstack 增加的预设',
        wfPresetGroupPstackSub: 'dsh-pstack 注册 · 3 个',
        wfPresetRefGeneral: 'general 不是全局预设，而是 pstack_subagent 的默认选项：加入父代理的预设并继承其工具。',
        wfPresetModelTitle: 'pstack 模型路由角色（另行配置）',
        wfPresetModelText: 'feature, refactoring · bug-fix · perf-issue · hillclimb · judgment and prose · arena runners · arena cross-judge pool · swarm workers · interrogate reviewers',
        wfPresetStandardName: '默认完整编码代理',
        wfPresetStandardDesc: '人格与工具齐全：文件读写、Shell、搜索、技能、计划、目标、待办、网页与子代理。',
        wfPresetChatName: '纯聊天模式',
        wfPresetChatDesc: '只开放网页搜索与抓取，不提供文件与 Shell 工具。',
        wfPresetPtcName: '程序化工具调用',
        wfPresetPtcDesc: '保留完整任务能力，但工具通过程序化调用入口使用，而不是逐个直接调用。',
        wfPresetMinimalName: '极简模式',
        wfPresetMinimalDesc: '只保留文件系统与持久 Shell 等最小能力，没有网页与子代理等完整工具面。',
        wfPresetCordisName: 'DSH 与 Cordis 插件开发',
        wfPresetCordisDesc: '完整编码工具之外增加 Cordis、插件管理与技能文件系统等工具，主要面向 DSH 插件开发。',
        wfPresetPotetoName: 'pstack 实现代理',
        wfPresetPotetoDesc: '遵循 poteto-mode 纪律完成单个任务。可写文件，具备 Shell、搜索、待办等工具，并可在限制深度内继续派发。',
        wfPresetCommentName: '注释审查',
        wfPresetCommentDesc: '报告应删除的注释和需通过重构消除解释需求的符号。以只读报告为主，主要靠人格与工具配置约束。',
        wfPresetReadonlyName: '只读研究',
        wfPresetReadonlyDesc: '只收集证据与汇报，文件编辑和 Shell 写入都会被拒绝。',
        wfRouteTitle: '模式识别与会话预设',
        wfRouteGeneric: '模式与路由',
        wfModeActiveText: 'poteto-mode 已激活',
        wfModeInactiveText: '未观察到模式注入',
        wfRouteDone: '✓ 已识别',
        wfPlanTitle: '制定执行计划',
        wfDesignTitle: '架构设计',
        wfPlanDone: '✓ 已观察',
        wfPlanRunning: '◌ 更新中',
        wfWorkRunning: '◌ 运行中',
        wfWorkEnded: '✓ 已收尾',
        wfToolsCount: '{n} 次工具调用',
        wfGateTitle: '验收与核实',
        wfGateRunning: '◌ 验证中',
        wfGateDone: '✓ 已观察 {n} 条',
        wfGateFailed: '✗ 有失败动作',
        wfGateNone: '○ 尚无验证证据',
        wfGateNoneHint: '尚未观察到 Test、Interrogate 或 Measure 动作。',
        wfOutcomeOk: '命令成功',
        wfOutcomeRunning: '运行中',
        wfOutcomeError: '失败',
        wfToolOk: '成功',
        wfKeyToolsTitle: '关键证据与产出',
        wfKeyToolsSub: '只突出影响结果的动作，完整调用默认收起、按需查看',
        wfSkillEvidenceTitle: '技能证据',
        wfSkillEvidenceSub: '只突出实际调用，仅查阅说明的技能收在末尾',
        wfActionArtifactsTitle: '文件改动与产出',
        wfActionArtifactsWhy: '把实现、文档或生成的产物写入文件，形成可检查的交付物。',
        wfActionArtifactsResult: '更新 {n} 个文件：{files}',
        wfActionArtifactsMore: '另 {n} 个',
        wfActionArtifactsOps: '完成 {n} 次脚本或文件操作',
        wfActionDeliveryTitle: '提交、推送与发布',
        wfActionDeliveryWhy: '把完成的改动提交、推送或发布为可交付版本。',
        wfActionDeliveryCommit: '提交 {hash} · {message}',
        wfActionDeliveryPush: '已推送到远程',
        wfActionDeliveryResult: '已完成提交或发布动作',
        wfActionDispatchTitle: '派发与协作',
        wfActionDispatchWhy: '把独立子任务交给子代理并行处理。',
        wfActionDispatchResult: '已派发：{names}',
        wfActionConfigTitle: '计划、目标与配置更新',
        wfActionConfigWhy: '更新执行计划、目标状态或插件配置。',
        wfActionTodoResult: '计划已更新 · {done}/{total} 项已完成',
        wfActionPluginResult: '插件变更已生效（{action}）',
        wfActionGoalResult: '目标状态已更新（{status}）',
        wfActionGoalUpdated: '目标状态已更新',
        wfActionVerifyTitle: '验证与检查结果',
        wfActionVerifyWhy: '运行测试、检查或构建，确认改动是否有效。',
        wfActionVerifyResult: '{ok} 次成功 · {running} 次运行中 · {failed} 次失败',
        wfActionResearchTitle: '调研与读取',
        wfActionResearchWhy: '读取代码、规则或执行分析命令，为后续判断和修改提供依据。',
        wfActionResearchResult: '查阅 {files} 个文件来源 · 共 {n} 次调用',
        wfActionResearchNoFiles: '执行 {n} 次读取、搜索或分析调用',
        wfActionWhyLabel: '原因',
        wfActionResultLabel: '产出',
        wfActionErrorsTitle: '记录到的失败动作',
        wfActionErrorsWhy: '这些调用返回错误，可能影响结果或需要后续复核。',
        wfActionErrorsExample: '例如：{message}',
        wfRawDetail: '查看相关调用与记录的输入输出',
        wfRawShown: '已列 {shown} / {total} 条',
        wfOtherCalls: '其他辅助调用',
        wfOtherCallsSub: '读取、搜索与分析记录 · 默认收起',
        wfKeySkillsInvoked: '实际调用',
        wfKeySkillsSlash: '斜杠调用',
        wfKeySkillsLoaded: '技能内容已加载',
        wfKeySkillsUse: '显式加载技能，用来约束和指导本轮操作。',
        wfKeySkillsRelated: '同节点关键动作：{actions}',
        wfKeySkillsWhyTool: '本轮通过 skill 工具显式加载该技能。',
        wfKeySkillsWhySlash: '用户在请求中通过斜杠命令显式调用该技能。',
        wfSkillFailedBadge: '读取失败',
        wfKeySkillsReadBadge: '仅查阅',
        wfSkillFailedReadsTitle: '技能文档读取失败 · {n} 次',
        wfSkillFailedReadsNote: '这些路径不存在或读取失败，因此既不计入已查阅技能，也不算实际调用。原始失败路径保留在下方的「记录到的失败动作」。',
        wfSkillReadFailureReason: '路径不存在或不可读',
        wfKeySkillsReadSummary: '另查阅 {n} 份技能说明',
        wfKeySkillsReadNote: '仅文件读取，不代表实际调用',
        wfKeySkillsReadNone: '没有观察到通过 skill 工具或斜杠实际调用技能；下面只列出文件查阅，不计为实际调用。',
        wfKeySkillsNone: '该节点没有观察到实际调用或查阅技能。',
        wfStatSkillsInvoked: '实际调用技能',
        wfStatSkillsReadNote: '{n} 份仅查阅',

        wfJoinTitle: '证据汇合',
        wfJoinRunning: '◌ 验证进行中',
        wfJoinFailed: '✗ 有失败动作',
        wfJoinEvidence: '✓ 已汇集证据',
        wfJoinNone: '○ 尚无核实证据',
        wfJoinOkRow: '{n} 条命令成功',
        wfJoinRunRow: '{n} 条验证运行中',
        wfJoinErrRow: '{n} 条验证动作失败',
        wfJoinNoneRow: '尚无验证动作',
        wfEndTitle: '工作流收尾',
        wfEndReached: '✓ 已收尾',
        wfEndWaiting: '◌ 仍在运行',
        wfEndEndedMeta: '已结束 · {duration}',
        wfEndRunningMeta: '等待当前请求收尾',
        wfEndErrors: '{n} 次工具错误',
        wfDispatchNote: '分叉点 · 主会话派发 {n} 个并行子代理',
        wfDirectNote: '主会话直接执行与验收',
        wfLegendDone: '已完成或收尾',
        wfLegendActive: '运行中或验证中',
        wfLegendWaiting: '待验证或等待',
        wfLegendFailed: '动作失败',
        wfLegendSolid: '已推进路径',
        wfLegendDashed: '仍在运行或等待',
        wfTipBold: '点击节点',
        wfTipRest: '查看真实工具、技能与证据',
        wfDetailLabel: '工作流节点详情',
        wfClose: '关闭节点详情',
        wfCrumbOverview: '工作流纵览',
        wfCrumbNode: '节点详情',
        wfUpstreamLabel: '上游',
        wfDownstreamLabel: '下游',
        wfStartedLabel: '开始',
        wfUpdatedLabel: '最近输出',
        wfDurationLabel: '耗时',
        wfOwnerLabel: '负责代理',
        wfPresetLabel: 'DSH 会话预设',
        wfStatTools: '工具调用',
        wfStatSkills: '观察到的技能',
        wfStatEvidence: '核实证据',
        wfStatBranches: '并行分支',
        wfStatErrors: '工具错误',
        wfEvidenceTitle: '验证动作与证据',
        wfEvidenceSub: '实际执行的命令、状态、耗时与输出摘要',
        wfGateRecorded: '✓ 已记录核实',
        wfGatePending: '◌ 核实待补证据',
        wfGateFailedMixed: '✗ 有失败或已复现缺陷',
        wfMethodTestRow: 'Test · {n} 次动作',
        wfMethodStatusPending: '待明确 verdict',
        wfInterrogateShortPending: '待报告',
        wfMeasureShortPending: '待结论',
        wfVerdictShortFaster: '更快',
        wfVerdictShortSlower: '更慢',
        wfVerdictShortNoDifference: '无显著差异',
        wfVerdictShortInconclusive: '证据不足',
        wfMethodStatusIdle: '未观察到',
        wfMethodPendingReport: '观察到调用 · 待报告',
        wfMethodPendingVerdict: '观察到调用 · 待结论',
        wfMethodFindings: '{n} 项已复现',
        wfMethodNoFindings: '0 项可复现',
        wfVerdictFaster: 'faster · 更快',
        wfVerdictSlower: 'slower · 更慢',
        wfVerdictNoDifference: 'no measurable difference · 无可测差异',
        wfVerdictInconclusive: 'inconclusive · 证据不足',
        wfPortfolioTitle: '核实方法与证据',
        wfPortfolioSub: 'Test 看行为是否符合预期，Interrogate 看能否复现缺陷，Measure 看数字是否可信。三种方法各按自己的单位记录。',
        wfPortfolioObserved: '已观察 {n} 种方法',
        wfMethodTestTitle: '行为验证',
        wfMethodInterrogateTitle: '对抗审查',
        wfMethodMeasureTitle: '测量与数字',
        wfMethodTestDesc: '测试与明确的检查命令用来确认行为是否符合需求。',
        wfMethodInterrogateDesc: '对抗者尝试打破改动，只有真实运行复现的 finding 才会保留。',
        wfMethodMeasureDesc: '测量结论必须交代指标、run 数、范围、limiter、错误与工作计数。',
        wfMethodIdleTest: '该节点没有观察到测试、检查或构建命令，这不等于行为已经通过。',
        wfMethodIdleInterrogate: '该节点没有观察到 Interrogate 调用或报告，这不等于审查通过。',
        wfMethodIdleMeasure: '没有观察到 Measure 调用或报告。没有数字性能声明的任务不需要补这项证据。',
        wfMethodInvocations: '观察到 {n} 次调用',
        wfMethodSlash: '斜杠调用',
        wfMethodPendingInterrogate: '观察到 Interrogate 调用，但还没有可解析的完整报告（Intent、Findings、Dropped）。',
        wfMethodPendingMeasure: '观察到测量技能调用，但报告里还没有明确的 verdict。',
        wfMethodStructuredNote: '这里只解析可见的助手报告摘要，原始工具日志才是事实来源。',
        wfInterrogateIntent: 'Intent · 审查意图',
        wfInterrogateFindings: 'Findings · 已复现缺陷',
        wfInterrogateDropped: 'Dropped · 被丢弃意见',
        wfInterrogateNoFindings: 'no verified findings · 没有经运行证实的缺陷',
        wfInterrogateUnparsed: '找到了报告摘要，但无法把发现解析成完整章节。',
        wfInterrogateDroppedNone: '报告没有列出被丢弃的意见。',
        wfMeasureVerdict: 'Verdict · 测量结论',
        wfMeasureFields: '报告中的测量要点',
        wfMeasureMetric: '指标',
        wfMeasureResult: '结果或前后对比',
        wfMeasureRuns: '运行次数',
        wfMeasureRange: '范围',
        wfMeasureLimiter: '限制因素',
        wfMeasureErrors: '错误计数',
        wfMeasureWork: '工作计数',
        wfMeasureUnit: '单位',
        wfMeasureFieldsMissing: '报告没有提供带标签的测量细节，可展开原始报告摘要核对实际记录。',
        wfReportExcerpt: '查看报告摘要',
        wfStatFindings: '已复现缺陷',
        wfStatDropped: '丢弃意见',
        wfStatInvocations: '观察到调用',
        wfWhyPortfolioGate: '{owner} 的核实证据按方法归组：Test 看行为检查，Interrogate 只保留可复现的 finding，Measure 记录测量 verdict；每种方法保留自己的证据单位。',
        wfWhyPortfolioJoin: '汇合 {branches} 个分支的核实证据并按方法分组：Test 统计行为检查与断言结果，Interrogate 只保留运行证实的 finding，Measure 记录测量 verdict；三者不合成一个通过率。',
        wfEvidenceWhyLabel: '为什么执行',
        wfEvidenceReadLabel: '结果怎么读',
        wfEvidenceArtifactLabel: '产出与影响',
        wfEvidenceRawLabel: '原始输出摘要',
        wfEvidenceRawLines: '记录 {n} 行',
        wfKindSyntax: '语法检查',
        wfKindTest: '自动化测试',
        wfKindLint: '静态检查',
        wfKindBuild: '构建或类型检查',
        wfKindCheck: '验证命令',
        wfWhySyntaxCheck: '先检查相关源码能否被解析器正常接受，避免把语法错误带入后续验证。',
        wfWhyRunTests: '运行测试套件，检查本轮改动是否保持既有行为，并确认目标场景真的通过。',
        wfWhyLint: '运行静态检查，找出风格、类型或潜在缺陷问题，再决定是否交付。',
        wfWhyBuild: '执行构建或类型检查，确认改动能够生成可用结果，并且类型与依赖保持一致。',
        wfWhyVerifyCheck: '运行检查脚本或验证命令，确认目标行为符合预期。',
        wfReadRunning: '命令仍在执行，目前只记录到过程输出，还不能算作通过证据。',
        wfReadTestsFail: '共运行 {total} 项测试，通过 {pass} 项，失败 {fail} 项。至少有一项断言未通过，因此这一轮验证不成立，需要修复后重跑。',
        wfReadFailedNames: '失败项：{names}。',
        wfReadErrorGeneric: '命令报告失败或输出含失败标记：{message}。需要修复并重跑，才能作为通过证据。',
        wfReadTestsAll: '共运行 {total} 项测试，通过 {pass} 项，失败 0 项。本次测试套件记录到的测试全部通过。',
        wfReadSyntaxPass: '语法检查通过，没有发现解析错误。',
        wfReadSyntaxPassWarn: '语法检查通过，没有发现解析错误。输出中有 {n} 条警告，它们只是提示信息，不是本次检查的失败原因。',
        wfReadOkWarn: '命令成功结束，输出含 {n} 条警告但没有失败标记。它表明这一步执行完成，不代表业务验收自动通过。',
        wfReadBuildOk: '构建或类型检查成功结束，没有检测到错误标记。',
        wfReadOkGeneric: '命令成功结束，没有检测到失败标记。它表明这一步执行完成，具体业务含义仍需结合输出判断。',
        wfArtifactRunning: '命令尚未结束，最终产物还无法确定。',
        wfArtifactModified: '命令包含脚本修改、文件写入或输出重定向，可能改写了工作区或临时文件；除检查结果外，还应查看实际 diff 与生成文件。',
        wfArtifactTest: '不生成交付文件；验收产物是测试结果、通过数量与失败项名称。',
        wfArtifactSyntax: '不生成构建产物；产出是语法检查是否通过以及相应的解析器警告。',
        wfArtifactBuild: '可能生成构建目录或类型检查报告；具体文件以原始输出与工作区变更为准。',
        wfArtifactCheck: '通常不修改项目文件；产出是检查脚本的退出结果与日志输出。',
        wfEvidenceNote: '这些是观察到的验证动作，不等同于自动判定的业务验收结论。',
        wfOutcomeLabel: '结果',
        wfVerifier: '观察位置',
        wfNoEvidenceDetail: '该节点目前还没有观察到验证命令。它会保持未验证，不会被当作通过。',
        wfToolsTitle: '具体工具调用',
        wfToolsSub: '节点内实际执行的工具。展开可查看记录的输入与输出摘要',
        wfInputLabel: '记录的输入',
        wfOutputLabel: '记录的输出摘要',
        wfNoOutput: '尚未记录到输出预览。',
        wfNoTools: '该节点没有记录到工具调用。',
        wfSkillsTitle: '技能与模式',
        wfSkillsSub: '与该节点关联的模式检测和技能观察',
        wfNoSkills: '该节点没有直接关联的技能观察。',
        wfSkillMode: '模式已激活',
        wfSkillViaMode: '模式注入',
        wfSkillViaInvocation: '斜杠调用',
        wfSkillViaTool: 'skill 工具',
        wfSkillViaRead: '仅文件读取',
        wfWhyTitle: '为什么走这一步',
        wfWhySub: '依据来自任务标签、可见输出和观察证据，不读取隐藏推理',
        wfObservedTag: '观察证据',
        wfInferredTag: '据证据推断',
        wfReadOnly: '当前会话日志的只读投影',
        wfNoCandidates: '未观察到验证动作',
        wfPriorEvidence: '依据',
        wfSources: '来源',
        wfAt: '时间 {time}',
        wfWhyStart: '这是当前请求的第一条可见用户消息。',
        wfWhyRouteActive: '该会话检测到 poteto-mode 模式注入。主会话使用 DSH 的会话预设 {preset}，它决定会话挂载的人格、工具与权限；pstack 的模型路由角色由 models.json 单独配置。',
        wfWhyRouteInactive: '未检测到 poteto-mode 模式注入。当前 DSH 会话预设为 {preset}，此流程依据实际观察到的工具与技能描述。',
        wfWhyRouteHits: '当前请求打开过的流程手册：{names}。',
        wfWhyPlanArchitect: '当前请求调用了 architect 技能，在实现前先梳理数据形状与边界。',
        wfWhyPlanTodo: '主会话写入了包含 {n} 个条目的执行计划。',
        wfWhyWorkChild: '主会话派发该子代理时的任务标签是：{label}',
        wfWhyWorkRoot: '当前请求没有派生子代理，执行与验证直接归属主会话。',
        wfWhyGate: '该节点汇总 {owner} 实际记录的验证类命令，只展示证据，不自动判定通过。',
        wfWhyGateNone: '{owner} 尚未观察到 Test、Interrogate 或 Measure 动作，三种方法都保持未核实状态。',
        wfWhyJoin: '汇合节点汇总 {branches} 条分支的验证动作：{ok} 条成功，{running} 条运行中，{failed} 条失败。',
        wfWhyEndRunning: '根会话仍在运行，因此还没有到达收尾节点。',
        wfWhyEndEnded: '根会话已经结束，代表会话收尾；这本身不证明每一条验收判据都已通过。',
        wfWhyTurnEnded: '当前用户请求的回合已经结束，代表这一请求收尾；这本身不证明每一条验收判据都已通过。',
        wfEmptyNoNarrative: '该节点没有更多记录到的说明。',
        wfTplViewTemplate: '流程模板',
        wfTplViewObserved: '实际观测',
        wfTplTemplateOwner: '流程模板',
        wfTplObservedStatus: '已观察',
        wfTplRunningStatus: '进行中',
        wfTplErrorStatus: '有错误',
        wfTplNotObserved: '未观察到',
        wfTplRelatedCalls: '相关动作',
        wfTplTemplateTag: '模板要求',
        wfTplThisStep: '这一步要求做什么',
        wfTplThisStepSub: '来自 Playbook 模板，不是对本次运行的结论',
        wfTplObservedTitle: '本次观测到的相关动作',
        wfTplObservedNote: '按工具类型、技能名与时间接近度归类，只用于定位证据，不是流程合规判定。',
        wfTplNoObservedEvidence: '当前请求没有工具动作直接归到这一阶段。未匹配不代表没有执行或失败，只表示这里没有可归类的直接证据。',
        wfTplObservedMore: '共 {total} 条相关动作，这里显示最近 {shown} 条。',
        wfTplPortfolioToggle: '展开方法与证据汇总',
        wfTplExpectedEvidence: '期望留下的证据形态',
        wfTplExpectedTag: '模板示例 · 非本次观测',
        wfTplMethodsTitle: '方法与技能',
        wfTplMethodsSub: '模板要求的方法，以及本次实际调用或读取的情况',
        wfTplSkillInvoked: '已调用',
        wfTplSkillRead: '仅查阅文档',
        wfTplSkillFailed: '读取失败',
        wfTplSkillNone: '未观察到',
        wfTplSkillConditional: '条件未触发',
        wfTplPrinciplesTitle: '原则作用点',
        wfTplPrinciplesSub: '区分模板要求、实际读取、可见回复说明和节点证据；不自动认证全部遵守。',
        wfTplStateEvidence: '有证据',
        wfTplStateStated: '已说明',
        wfTplStateRead: '已读取',
        wfTplStateRequired: '流程要求',
        wfTplActualPrefix: '本次观测：',
        wfTplExpectedPrefix: '模板期望：',
        wfTplProofEvidence: '本节点有 {n} 条相关动作，且可见回复提到该原则。',
        wfTplProofStated: '可见回复提到该原则；未自动判定具体遵守。',
        wfTplProofRead: '读取或调用了 {name}；未见可见回复明确说明应用。',
        wfTplProofRequired: '本次请求未观察到读取、说明或直接相关证据。',
        wfTplOutsideTitle: '流程外实际活动',
        wfTplOutsideSub: '未归入模板阶段的工具调用与技能，保留供核对。',
        wfTplSourcePlaybook: 'Playbook 模板',
        wfTplSourceFallback: '兜底工作流',
        wfTplSourceFallbackDefault: '未命中 Playbook，使用兜底工作流',
        wfTplSourceStandalone: '独立技能',
        wfTplRailActualTag: '本次记录',
        wfTplRailNone: '未观察到',
        wfTplRailCount: '{n} 条相关动作',
        wfTplRailVerdictReady: '已记录前后相关动作',
        wfTplRailVerdictWait: '等待前后证据',
        wfTplTip: '模板阶段说明流程要求；未命中 Playbook 时使用 figure-it-out 兜底。节点状态依据本回合可见工具与技能证据，未匹配不等于未执行。',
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
  --wb-cyan-rgb: 85,216,255;
  --wb-green-rgb: 84,227,168;
  --wb-amber-rgb: 255,183,77;
  --wb-red-rgb: 255,128,128;
  --wb-violet-rgb: 170,165,255;
  --wb-deep-rgb: 6,24,44;
  --wb-shadow-rgb: 6,24,44;
  --wb-surface-rgb: 11,36,63;
  --wb-accent-deep-rgb: 24,86,130;
  --wb-glow-rgb: 55,137,224;
  --wb-edge-rgb: 102,150,210;
  --wb-highlight-rgb: 160,215,255;
  --wb-ink-bright: #f5faff;
  --wb-cyan-soft: #bfeaff;
  --wb-surface-deep: #06152a;
  --wb-surface: #071a33;
  --wb-surface-2: #0a2446;
  --wb-surface-3: #0c2c52;
  --wb-edge-strong: #2b6baa;
  --wb-edge-bright: #3e84d4;
  --wb-guide-bg: #071a30;
  --wb-done-bg-rgb: 10,45,54;
  --wb-wire-cyan: #49c9e9;
  --wb-wire-green: #54e3a8;
  --wb-wire-amber: #ffb74d;
  --wb-wire-dim: #789ac4;
  --wb-wire-violet: #aaa5ff;
  --wb-wire-red: #ff8080;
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
.pso-wb-runstatic { display: flex; align-items: center; gap: 7px; min-width: 0; max-width: 100%; padding: 5px 8px; border: 1px solid rgba(85, 216, 255, .22); border-radius: 7px; background: linear-gradient(180deg, rgba(18, 54, 98, .62) 0%, rgba(8, 30, 58, .7) 100%); color: var(--wb-ink); font-size: 13px; font-weight: 650; line-height: 1.35; box-shadow: inset 0 1px 0 rgba(155, 217, 255, .06); }
.pso-wb-runstaticdot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--wb-cyan); box-shadow: 0 0 6px rgba(85, 216, 255, .75); }
.pso-wb-runstaticdot.is-ended { background: var(--wb-ink-3); box-shadow: none; }
.pso-wb-runstatictext { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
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

/* Full-height dark empty state inside the workbench */
.pso-wb-empty { --wb-cut: 16px; --wb-edge: #2b5f9f; --wb-fill: linear-gradient(180deg, rgba(10, 32, 61, .96) 0%, rgba(5, 21, 42, .98) 100%); flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; margin-top: 12px; padding: 34px 24px; text-align: center; }
.pso-wb-emptyicon { color: var(--wb-cyan); filter: drop-shadow(0 0 8px rgba(85, 216, 255, .35)); }
.pso-wb-emptytitle { font-family: var(--wb-display); font-size: 24px; font-weight: 800; line-height: 1.2; color: #f3f9ff; }
.pso-wb-emptybody { max-width: 64ch; margin: 0; font-size: 12px; line-height: 1.65; color: var(--wb-ink-2); }
.pso-wb-emptyid { margin: 0; font-family: var(--wb-mono); font-size: 10.5px; line-height: 1.5; color: var(--wb-ink-3); overflow-wrap: anywhere; }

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

/* ===== Workbench skins. Only the active workflow surface remaps; status semantics stay distinct. ===== */
.pso-wb[data-skin="jade"] {
  --wb-panel: #071d18;
  --wb-panel-2: #0b2b24;
  --wb-ink: #e8fff8;
  --wb-ink-2: #a9d9cd;
  --wb-ink-3: #78aea2;
  --wb-cyan: #64ead3;
  --wb-blue: #2db9a5;
  --wb-amber: #f4c56a;
  --wb-green: #7de5a8;
  --wb-red: #ff9292;
  --wb-line: #1b5b50;
  --wb-cyan-rgb: 100,234,211;
  --wb-green-rgb: 125,229,168;
  --wb-amber-rgb: 244,197,106;
  --wb-red-rgb: 255,146,146;
  --wb-violet-rgb: 183,177,255;
  --wb-deep-rgb: 4,20,17;
  --wb-shadow-rgb: 4,20,17;
  --wb-surface-rgb: 8,38,32;
  --wb-accent-deep-rgb: 17,78,68;
  --wb-glow-rgb: 45,185,165;
  --wb-edge-rgb: 105,170,155;
  --wb-highlight-rgb: 179,255,236;
  --wb-ink-bright: #f0fff9;
  --wb-cyan-soft: #c6fff2;
  --wb-surface-deep: #03120e;
  --wb-surface: #061a16;
  --wb-surface-2: #0a2721;
  --wb-surface-3: #0e342c;
  --wb-edge-strong: #1e7465;
  --wb-edge-bright: #35a893;
  --wb-guide-bg: #071610;
  --wb-done-bg-rgb: 8,49,42;
  --wb-wire-cyan: #5fe6d0;
  --wb-wire-green: #7de5a8;
  --wb-wire-amber: #f4c56a;
  --wb-wire-dim: #7fa79b;
  --wb-wire-violet: #b7b1ff;
  --wb-wire-red: #ff9292;
  --wb-edge: #174f44;
  --wb-fill: radial-gradient(900px 420px at 16% -12%, rgba(46, 191, 156, .24), transparent 68%), radial-gradient(760px 380px at 92% 0%, rgba(111, 214, 156, .13), transparent 70%), repeating-linear-gradient(0deg, transparent 0 29px, rgba(94, 177, 155, .07) 29px 30px), repeating-linear-gradient(90deg, transparent 0 29px, rgba(94, 177, 155, .07) 29px 30px), linear-gradient(180deg, #061c17 0%, #020f0c 100%);
}
.pso-wb[data-skin="dusk"] {
  --wb-panel: #1a1116;
  --wb-panel-2: #28181f;
  --wb-ink: #fff1e8;
  --wb-ink-2: #e1c5b9;
  --wb-ink-3: #b08f84;
  --wb-cyan: #ffab85;
  --wb-blue: #dc8c78;
  --wb-amber: #ffd166;
  --wb-green: #8ee0b0;
  --wb-red: #ff7b8a;
  --wb-line: #64343f;
  --wb-cyan-rgb: 255,171,133;
  --wb-green-rgb: 142,224,176;
  --wb-amber-rgb: 255,209,102;
  --wb-red-rgb: 255,123,138;
  --wb-violet-rgb: 201,178,255;
  --wb-deep-rgb: 18,11,15;
  --wb-shadow-rgb: 18,11,15;
  --wb-surface-rgb: 37,23,29;
  --wb-accent-deep-rgb: 101,55,55;
  --wb-glow-rgb: 220,124,101;
  --wb-edge-rgb: 190,138,132;
  --wb-highlight-rgb: 255,222,204;
  --wb-ink-bright: #fff8f2;
  --wb-cyan-soft: #ffd9c6;
  --wb-surface-deep: #10090d;
  --wb-surface: #1a1015;
  --wb-surface-2: #26161d;
  --wb-surface-3: #331d24;
  --wb-edge-strong: #8e4e52;
  --wb-edge-bright: #d17d6f;
  --wb-guide-bg: #170f0d;
  --wb-done-bg-rgb: 34,58,50;
  --wb-wire-cyan: #ffab85;
  --wb-wire-green: #8ee0b0;
  --wb-wire-amber: #ffd166;
  --wb-wire-dim: #bd9488;
  --wb-wire-violet: #c9b2ff;
  --wb-wire-red: #ff7b8a;
  --wb-edge: #572a36;
  --wb-fill: radial-gradient(900px 420px at 16% -12%, rgba(255, 131, 102, .22), transparent 68%), radial-gradient(760px 380px at 92% 0%, rgba(244, 128, 158, .12), transparent 70%), repeating-linear-gradient(0deg, transparent 0 29px, rgba(235, 157, 131, .06) 29px 30px), repeating-linear-gradient(90deg, transparent 0 29px, rgba(235, 157, 131, .06) 29px 30px), linear-gradient(180deg, #21141a 0%, #0f080c 100%);
}
/* ===== Daylight skin: the one light workbench. Warm paper fills, ink-teal
   accents; shadows get their own dark RGB because --wb-deep-rgb now names paper. ===== */
.pso-wb[data-skin="daylight"] {
  --wb-panel: #f7f1e3;
  --wb-panel-2: #ece3d0;
  --wb-ink: #2a2418;
  --wb-ink-2: #4f4638;
  --wb-ink-3: #6b614f;
  --wb-cyan: #0b6880;
  --wb-blue: #1f5f96;
  --wb-amber: #85560d;
  --wb-green: #196b4a;
  --wb-red: #a12636;
  --wb-violet: #55409a;
  --wb-line: #c9bda2;
  --wb-cyan-rgb: 11,104,128;
  --wb-green-rgb: 25,107,74;
  --wb-amber-rgb: 133,86,13;
  --wb-red-rgb: 161,38,54;
  --wb-violet-rgb: 85,64,154;
  --wb-deep-rgb: 236,227,208;
  --wb-shadow-rgb: 74,54,22;
  --wb-surface-rgb: 251,246,234;
  --wb-accent-deep-rgb: 190,222,226;
  --wb-glow-rgb: 32,140,150;
  --wb-edge-rgb: 128,124,104;
  --wb-highlight-rgb: 255,252,244;
  --wb-ink-bright: #1c1811;
  --wb-cyan-soft: #08506a;
  --wb-surface-deep: #e6dcc4;
  --wb-surface: #f4ecd9;
  --wb-surface-2: #fbf6ea;
  --wb-surface-3: #fffaf0;
  --wb-edge-strong: #b7a985;
  --wb-edge-bright: #8aa6a0;
  --wb-guide-bg: #f7f1e3;
  --wb-done-bg-rgb: 214,235,218;
  --wb-wire-cyan: #0b6880;
  --wb-wire-green: #196b4a;
  --wb-wire-amber: #85560d;
  --wb-wire-dim: #7a705e;
  --wb-wire-violet: #55409a;
  --wb-wire-red: #a12636;
  --wb-edge: #c9bda2;
  --wb-fill: radial-gradient(900px 420px at 16% -12%, rgba(255, 252, 240, .9), transparent 68%), radial-gradient(760px 380px at 92% 0%, rgba(186, 222, 216, .45), transparent 70%), repeating-linear-gradient(0deg, transparent 0 29px, rgba(146, 124, 84, .08) 29px 30px), repeating-linear-gradient(90deg, transparent 0 29px, rgba(146, 124, 84, .08) 29px 30px), linear-gradient(180deg, #fbf5e7 0%, #efe5cd 100%);
  color-scheme: light;
  filter: drop-shadow(0 16px 36px rgba(74, 54, 22, .22));
}
/* ===== Workflow overview & node inspector ===== */
.pso-wf { gap: 11px; padding: 15px 18px 13px; }
.pso-wf *, .pso-wf *::before, .pso-wf *::after { box-sizing: border-box; }
.pso-wf h1, .pso-wf h2, .pso-wf h3, .pso-wf p, .pso-wf ol, .pso-wf ul { margin: 0; }
.pso-wf-requests { flex: none; display: flex; align-items: center; gap: 11px; min-width: 0; min-height: 52px; padding: 7px 10px 7px 13px; border: 1px solid rgba(var(--wb-surface-rgb), .5); border-radius: 10px; background: linear-gradient(90deg, rgba(var(--wb-deep-rgb), .92), rgba(var(--wb-deep-rgb), .86)); box-shadow: inset 0 1px 0 rgba(var(--wb-highlight-rgb), .06); }
.pso-wf-requests-label { flex: none; display: flex; flex-direction: column; gap: 2px; padding-right: 12px; border-right: 1px solid rgba(var(--wb-edge-rgb), .3); }
.pso-wf-requests-label strong { display: flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700; line-height: 1.35; color: var(--wb-ink); white-space: nowrap; }
.pso-wf-requests-label strong b { padding: 1px 6px; border: 1px solid rgba(var(--wb-cyan-rgb), .24); border-radius: 999px; color: var(--wb-cyan); background: rgba(var(--wb-accent-deep-rgb), .16); font: 600 8.8px/1.45 var(--wb-mono); }
.pso-wf-requests-label small { font-size: 8.8px; line-height: 1.4; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-reqrail { display: flex; align-items: center; gap: 6px; flex: 1 1 auto; min-width: 0; overflow-x: auto; overflow-y: hidden; padding: 2px 1px 12px; scrollbar-width: thin; scrollbar-color: var(--wb-edge-strong) transparent; overscroll-behavior-x: contain; }
.pso-wf-reqchip { flex: none; display: inline-flex; align-items: center; gap: 6px; max-width: 228px; padding: 5px 9px; margin: 0; border: 1px solid rgba(var(--wb-edge-rgb), .28); border-radius: 6px; background: rgba(var(--wb-surface-rgb), .62); color: var(--wb-ink-2); font-family: var(--wb-sans); cursor: pointer; transition: border-color .14s ease, background .14s ease, color .14s ease; }
.pso-wf-reqchip:hover { border-color: rgba(var(--wb-cyan-rgb), .52); color: var(--wb-cyan-soft); background: rgba(var(--wb-accent-deep-rgb), .72); }
.pso-wf-reqchip.is-selected { border-color: rgba(var(--wb-amber-rgb), .68); background: linear-gradient(180deg, rgba(99,69,23,.62), rgba(54,38,14,.58)); color: #fff0d2; box-shadow: 0 0 0 2px rgba(var(--wb-amber-rgb), .07); }
.pso-wf-reqid { flex: none; font: 600 8.6px/1.4 var(--wb-mono); color: var(--wb-ink-3); }
.pso-wf-reqchip.is-selected .pso-wf-reqid { color: #ffd58f; }
.pso-wf-reqtext { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.3px; line-height: 1.45; }
.pso-wf-reqdot { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--wb-green); box-shadow: 0 0 5px rgba(var(--wb-green-rgb), .6); }
.pso-wf-reqdot.is-running { background: var(--wb-amber); box-shadow: 0 0 5px rgba(var(--wb-amber-rgb), .75); }
.pso-wf-hero { display: grid; grid-template-columns: minmax(220px, 290px) minmax(0, 1fr) auto; align-items: center; gap: 18px; padding: 12px 18px 12px 16px; border: 1px solid var(--wb-edge-strong); border-radius: 12px; background: linear-gradient(90deg, rgba(var(--wb-surface-rgb), .97), rgba(var(--wb-surface-rgb), .97) 48%, rgba(var(--wb-deep-rgb), .97)); box-shadow: inset 0 1px 0 rgba(var(--wb-highlight-rgb), .09), 0 12px 30px rgba(var(--wb-shadow-rgb), .22); }
.pso-wf-hero-brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
.pso-wf-hero-icon { width: 38px; height: 38px; flex: none; color: var(--wb-cyan); filter: drop-shadow(0 0 8px rgba(var(--wb-cyan-rgb), .36)); }
.pso-wf-hero-icon svg { width: 100%; height: 100%; }
.pso-wf-hero h1 { font-family: var(--wb-display); font-size: 26px; line-height: 1.1; font-weight: 800; letter-spacing: .015em; color: var(--wb-ink-bright); }
.pso-wf-hero-brand p { margin-top: 4px; font-size: 11px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wf-hero-request { min-width: 0; padding-left: 18px; border-left: 1px solid rgba(var(--wb-edge-rgb), .25); }
.pso-wf-hero-top { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; min-width: 0; }
.pso-wf-chip { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 3px 8px; border: 1px solid rgba(var(--wb-cyan-rgb), .26); border-radius: 6px; background: rgba(var(--wb-surface-rgb), .56); color: var(--wb-ink); font-size: 11.5px; font-weight: 650; }
.pso-wf-chip span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wf-hero-top small { font-size: 10.5px; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--wb-cyan); box-shadow: 0 0 7px rgba(var(--wb-cyan-rgb), .8); }
.pso-wf-dot.is-green { background: var(--wb-green); box-shadow: 0 0 7px rgba(var(--wb-green-rgb), .8); }
.pso-wf-dot.is-amber { background: var(--wb-amber); box-shadow: 0 0 7px rgba(var(--wb-amber-rgb), .8); }
.pso-wf-hero-preview { margin-top: 6px; font-size: 11.5px; line-height: 1.5; color: var(--wb-ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wf-hero-preview code { margin-right: 4px; font-family: var(--wb-mono); font-size: 10.5px; color: var(--wb-cyan-soft); }
.pso-wf-hero-status { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; padding-left: 16px; border-left: 1px solid rgba(var(--wb-edge-rgb), .25); min-width: 0; }
.pso-wf-live { display: inline-flex; align-items: center; gap: 7px; color: var(--wb-green); font-size: 12px; font-weight: 650; white-space: nowrap; }
.pso-wf-live.is-amber { color: var(--wb-amber); }
.pso-wf-pulse { width: 7px; height: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 3px rgba(var(--wb-green-rgb), .13), 0 0 9px currentColor; }
.pso-wf-live.is-amber .pso-wf-pulse { box-shadow: 0 0 0 3px rgba(var(--wb-amber-rgb), .12), 0 0 8px rgba(var(--wb-amber-rgb), .75); }
.pso-wf-statusline { font: 10px/1.45 var(--wb-mono); color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-statusline b { color: var(--wb-ink-2); font-weight: 500; }

.pso-wf-flow { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; padding: 15px 18px 11px; border: 1px solid var(--wb-edge); border-radius: 12px; background: linear-gradient(180deg, rgba(var(--wb-deep-rgb), .92), rgba(var(--wb-deep-rgb), .94)); box-shadow: inset 0 1px 0 rgba(var(--wb-highlight-rgb), .07), 0 12px 30px rgba(var(--wb-shadow-rgb), .22); }
.pso-wf-flow::before { content: ""; position: absolute; left: 22px; top: -1px; width: 84px; height: 1px; background: linear-gradient(90deg, transparent, var(--wb-cyan), transparent); opacity: .68; }
.pso-wf-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; }
.pso-wf-head h2 { font-size: 19px; line-height: 1.25; font-weight: 760; color: var(--wb-ink-bright); letter-spacing: .01em; }
.pso-wf-head p { margin-top: 4px; font-size: 11px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-wf-tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; padding-top: 2px; }
.pso-wf-overall { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid rgba(var(--wb-amber-rgb), .26); border-radius: 7px; background: rgba(105,72,22,.2); color: #ffe4b5; font-size: 10px; white-space: nowrap; }
.pso-wf-overall b { color: var(--wb-amber); font-family: var(--wb-mono); font-weight: 650; }
.pso-wf-modebadge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid rgba(var(--wb-cyan-rgb), .3); border-radius: 7px; background: rgba(var(--wb-accent-deep-rgb), .18); color: var(--wb-cyan); font-size: 10px; font-weight: 650; white-space: nowrap; }
.pso-wf-scroll { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; overflow-x: auto; overflow-y: visible; margin-top: 7px; padding-bottom: 2px; scrollbar-width: thin; scrollbar-color: var(--wb-edge-strong) transparent; }
.pso-wf-canvas { position: relative; flex: none; width: 1320px; margin: auto; }
.pso-wf-wires { position: absolute; inset: 0; width: 1320px; overflow: visible; pointer-events: none; z-index: 1; }
.pso-wf-stage-label { position: absolute; top: 0; display: flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 650; color: var(--wb-ink-2); white-space: nowrap; }
.pso-wf-stage-label b { padding: 2px 5px; border: 1px solid rgba(var(--wb-cyan-rgb), .24); border-radius: 4px; background: rgba(var(--wb-accent-deep-rgb), .16); color: var(--wb-cyan); font: 600 9px/1.25 var(--wb-mono); letter-spacing: .04em; }
.pso-wf-vline { position: absolute; top: 29px; bottom: 44px; width: 1px; background: repeating-linear-gradient(180deg, rgba(var(--wb-highlight-rgb), .18) 0 3px, transparent 3px 9px); }
.pso-wf-forknote { position: absolute; z-index: 3; padding: 2px 8px; border: 1px solid rgba(var(--wb-cyan-rgb), .24); border-radius: 999px; background: rgba(var(--wb-surface-rgb), .88); color: var(--wb-cyan-soft); font-size: 9px; line-height: 1.55; white-space: nowrap; box-shadow: 0 5px 16px rgba(var(--wb-shadow-rgb), .25); }
.pso-wf-forknote b { color: var(--wb-cyan); font-weight: 650; }
.pso-wf-forkdot { position: absolute; z-index: 3; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%; border: 1px solid rgba(var(--wb-cyan-rgb), .55); background: var(--wb-surface-2); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 4px rgba(var(--wb-cyan-rgb), .06); }
.pso-wf-forkdot i, .pso-wf-forkdot i::before, .pso-wf-forkdot i::after { display: block; width: 3px; height: 3px; border-radius: 50%; background: var(--wb-cyan); }
.pso-wf-forkdot i { position: relative; } .pso-wf-forkdot i::before, .pso-wf-forkdot i::after { content: ""; position: absolute; top: 0; } .pso-wf-forkdot i::before { left: -6px; } .pso-wf-forkdot i::after { left: 6px; opacity: .55; }
.pso-wf-node { position: absolute; z-index: 2; display: block; overflow: visible; min-width: 0; margin: 0; padding: 9px 11px 9px; text-align: left; border-radius: 11px; border: 1px solid var(--wb-edge-strong); background: linear-gradient(160deg, rgba(var(--wb-surface-rgb), .98), rgba(var(--wb-deep-rgb), .98)); color: var(--wb-ink); font-family: var(--wb-sans); box-shadow: 0 10px 24px rgba(var(--wb-shadow-rgb), .3), inset 0 1px 0 rgba(var(--wb-highlight-rgb), .08); cursor: pointer; transition: transform .14s ease, box-shadow .14s ease, border-color .14s ease; }
.pso-wf-node::before { content: ""; position: absolute; left: 11px; right: 11px; top: 0; height: 1px; background: rgba(var(--wb-highlight-rgb), .16); }
.pso-wf-node:hover { z-index: 6; transform: translateY(-2px); border-color: rgba(var(--wb-cyan-rgb), .78); box-shadow: 0 0 0 2px rgba(var(--wb-cyan-rgb), .11), 0 14px 28px rgba(var(--wb-shadow-rgb), .42), inset 0 1px 0 rgba(var(--wb-highlight-rgb), .12); }
.pso-wf-node:focus-visible { z-index: 7; outline: 2px solid var(--wb-cyan); outline-offset: 3px; }
.pso-wf-node.is-done { border-color: rgba(var(--wb-green-rgb), .42); background: linear-gradient(160deg, rgba(var(--wb-done-bg-rgb), .95), rgba(var(--wb-surface-rgb), .98)); box-shadow: 0 10px 24px rgba(var(--wb-shadow-rgb), .3), inset 0 1px 0 rgba(var(--wb-green-rgb), .08); }
.pso-wf-node.is-done::before { background: linear-gradient(90deg, transparent, rgba(var(--wb-green-rgb), .65), transparent); }
.pso-wf-node.is-active { border-color: rgba(var(--wb-amber-rgb), .8); background: linear-gradient(160deg, rgba(68,48,20,.97), rgba(var(--wb-surface-rgb), .98)); box-shadow: 0 0 0 3px rgba(var(--wb-amber-rgb), .07), 0 0 22px rgba(var(--wb-amber-rgb), .12), 0 10px 24px rgba(var(--wb-shadow-rgb), .32); }
.pso-wf-node.is-active::before { background: linear-gradient(90deg, transparent, rgba(var(--wb-amber-rgb), .85), transparent); }
.pso-wf-node.is-waiting { border-style: dashed; border-color: rgba(var(--wb-edge-rgb), .45); background: linear-gradient(160deg, rgba(var(--wb-surface-rgb), .78), rgba(var(--wb-deep-rgb), .82)); box-shadow: 0 8px 20px rgba(var(--wb-shadow-rgb), .22); }
.pso-wf-node.is-waiting::before { display: none; }
.pso-wf-node.is-error { border-color: rgba(var(--wb-red-rgb), .58); background: linear-gradient(160deg, rgba(75,32,44,.78), rgba(26,24,41,.96)); }
.pso-wf-node.is-error::before { background: linear-gradient(90deg, transparent, rgba(var(--wb-red-rgb), .72), transparent); }
.pso-wf-node.is-neutral { border-color: rgba(var(--wb-cyan-rgb), .46); background: linear-gradient(160deg, rgba(var(--wb-surface-rgb), .94), rgba(var(--wb-deep-rgb), .97)); }
.pso-wf-node.is-start { border-color: rgba(var(--wb-cyan-rgb), .64); background: linear-gradient(160deg, rgba(var(--wb-accent-deep-rgb), .97), rgba(var(--wb-deep-rgb), .98)); }
.pso-wf-node.is-review { border-color: rgba(var(--wb-violet-rgb), .46); background: linear-gradient(160deg, rgba(var(--wb-surface-rgb), .94), rgba(var(--wb-surface-rgb), .97)); }
.pso-wf-node.is-review::before { background: linear-gradient(90deg, transparent, rgba(var(--wb-violet-rgb), .7), transparent); }
.pso-wf-node.is-selected { z-index: 8; border-color: var(--wb-cyan); box-shadow: 0 0 0 2px var(--wb-cyan), 0 0 0 6px rgba(var(--wb-cyan-rgb), .14), 0 0 30px rgba(var(--wb-cyan-rgb), .2), 0 12px 28px rgba(var(--wb-shadow-rgb), .38); }
.pso-wf-node.is-selected::after { content: attr(data-selected-label); position: absolute; right: 7px; top: -17px; padding: 1px 6px; border: 1px solid rgba(var(--wb-cyan-rgb), .5); border-radius: 999px; background: var(--wb-surface-3); color: var(--wb-cyan-soft); font: 600 8px/1.45 var(--wb-mono); letter-spacing: .04em; white-space: nowrap; }
.pso-wf-kicker { display: flex; align-items: center; gap: 5px; min-width: 0; font: 600 9px/1.35 var(--wb-mono); color: var(--wb-ink-3); letter-spacing: .025em; }
.pso-wf-kicker .owner { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wf-kicker .sep { flex: none; width: 1px; height: 8px; background: rgba(var(--wb-edge-rgb), .35); }
.pso-wf-kicker .state { margin-left: auto; white-space: nowrap; color: var(--wb-green); }
.pso-wf-kicker .state.is-active { color: var(--wb-amber); } .pso-wf-kicker .state.is-waiting { color: var(--wb-ink-3); } .pso-wf-kicker .state.is-error { color: var(--wb-red); } .pso-wf-kicker .state.is-neutral { color: var(--wb-cyan); }
.pso-wf-node-title { margin-top: 4px; font-size: 14px; line-height: 1.28; font-weight: 720; letter-spacing: .01em; color: var(--wb-ink-bright); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wf-node-meta { margin-top: 3px; font-size: 9.8px; line-height: 1.45; color: var(--wb-ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wf-node-meta b { color: var(--wb-ink-2); font-weight: 500; }
.pso-wf-node-chips { margin-top: 6px; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; max-height: 42px; overflow: hidden; }
.pso-wf-chip-x { display: inline-flex; align-items: center; gap: 3px; max-width: 100%; padding: 1px 5px; border: 1px solid rgba(var(--wb-edge-rgb), .3); border-radius: 4px; background: rgba(var(--wb-surface-rgb), .38); color: var(--wb-ink-2); font: 600 8.8px/1.45 var(--wb-mono); white-space: nowrap; }
.pso-wf-chip-x.is-green { color: var(--wb-green); border-color: rgba(var(--wb-green-rgb), .28); background: rgba(33,112,90,.16); } .pso-wf-chip-x.is-amber { color: var(--wb-amber); border-color: rgba(var(--wb-amber-rgb), .32); background: rgba(113,76,22,.22); } .pso-wf-chip-x.is-cyan { color: var(--wb-cyan); border-color: rgba(var(--wb-cyan-rgb), .28); background: rgba(var(--wb-accent-deep-rgb), .18); } .pso-wf-chip-x.is-violet { color: var(--wb-violet, #aaa5ff); border-color: rgba(var(--wb-violet-rgb), .3); background: rgba(83,72,155,.18); }
.pso-wf-feature { display: inline-flex; align-items: center; gap: 5px; margin-top: 4px; flex-wrap: wrap; }
.pso-wf-feature b { padding: 1px 6px; border: 1px solid rgba(var(--wb-amber-rgb), .38); border-radius: 4px; background: linear-gradient(180deg, rgba(108,75,23,.55), rgba(65,44,15,.4)); color: #ffe7b7; font: 700 9.5px/1.45 var(--wb-mono); }
.pso-wf-node.center { text-align: center; } .pso-wf-node.center .pso-wf-kicker { justify-content: center; } .pso-wf-node.center .pso-wf-kicker .state { margin-left: 0; } .pso-wf-node.center .pso-wf-node-meta { white-space: normal; }
.pso-wf-starticon { width: 23px; height: 23px; margin: 0 auto 3px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid rgba(var(--wb-cyan-rgb), .5); background: rgba(var(--wb-accent-deep-rgb), .2); color: var(--wb-cyan); }
.pso-wf-starticon svg { width: 12px; height: 12px; }
.pso-wf-endicon { width: 28px; height: 28px; margin: 0 auto 3px; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 1.5px dashed rgba(var(--wb-edge-rgb), .56); color: var(--wb-ink-3); font: 600 14px/1 var(--wb-mono); background: rgba(var(--wb-surface-rgb), .34); }
.pso-wf-checks { margin-top: 5px; display: flex; flex-direction: column; gap: 3px; pointer-events: none; }
.pso-wf-checkrow { display: flex; align-items: center; gap: 4px; min-width: 0; padding: 2px 5px; border-radius: 3px; background: rgba(var(--wb-deep-rgb), .45); font-size: 9px; line-height: 1.4; color: var(--wb-ink-2); }
.pso-wf-checkrow .mark { flex: none; font: 700 8.5px/1.4 var(--wb-mono); }
.pso-wf-checkrow .label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wf-checkrow .res { margin-left: auto; flex: none; font: 600 8.3px/1.4 var(--wb-mono); white-space: nowrap; color: var(--wb-green); }
.pso-wf-checkrow.is-ok .mark, .pso-wf-checkrow.is-ok .res { color: var(--wb-green); } .pso-wf-checkrow.is-active .mark, .pso-wf-checkrow.is-active .res { color: var(--wb-amber); } .pso-wf-checkrow.is-waiting .mark, .pso-wf-checkrow.is-waiting .res { color: var(--wb-ink-3); } .pso-wf-checkrow.is-error .mark, .pso-wf-checkrow.is-error .res { color: var(--wb-red); }
.pso-wf-emptymsg { margin-top: 5px; padding: 5px 6px; border: 1px dashed rgba(var(--wb-edge-rgb), .28); border-radius: 4px; font-size: 8.8px; line-height: 1.45; color: var(--wb-ink-3); white-space: normal; }
.pso-wf-nowflag { position: absolute; z-index: 4; display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px; border: 1px solid rgba(var(--wb-amber-rgb), .35); border-radius: 999px; background: rgba(71,48,17,.94); color: #ffe1a6; font-size: 8.8px; font-weight: 600; white-space: nowrap; pointer-events: none; box-shadow: 0 4px 14px rgba(0,0,0,.25); }
.pso-wf-nowflag .pso-wf-pulse { width: 4px; height: 4px; box-shadow: 0 0 5px rgba(var(--wb-amber-rgb), .8); }
.pso-wf-loading { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; margin-top: 11px; padding: 30px; border: 1px dashed rgba(var(--wb-edge-rgb), .3); border-radius: 12px; color: var(--wb-ink-3); font-size: 12px; text-align: center; }
.pso-wf-loading strong { color: var(--wb-ink-2); font-size: 14px; }
.pso-wf-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 8px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .26); }
.pso-wf-legend { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 12px; font-size: 9.8px; color: var(--wb-ink-3); }
.pso-wf-legend > span { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.pso-wf-lgdot { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid currentColor; display: inline-block; }
.pso-wf-lgdot.is-done { background: var(--wb-green); border-color: var(--wb-green); } .pso-wf-lgdot.is-active { background: var(--wb-amber); border-color: var(--wb-amber); } .pso-wf-lgdot.is-waiting { border-style: dashed; color: var(--wb-ink-3); } .pso-wf-lgdot.is-error { background: var(--wb-red); border-color: var(--wb-red); }
.pso-wf-lgline { width: 21px; height: 1px; background: var(--wb-cyan); position: relative; display: inline-block; } .pso-wf-lgline::after { content: ""; position: absolute; right: -1px; top: -3px; border-left: 5px solid var(--wb-cyan); border-top: 3px solid transparent; border-bottom: 3px solid transparent; }
.pso-wf-lgline.is-dash { background: repeating-linear-gradient(90deg, var(--wb-amber) 0 4px, transparent 4px 7px); } .pso-wf-lgline.is-dash::after { border-left-color: var(--wb-amber); }
.pso-wf-tip { display: flex; align-items: center; gap: 6px; font-size: 10px; color: var(--wb-ink-2); white-space: nowrap; } .pso-wf-tip b { color: var(--wb-cyan); font-weight: 650; }
.pso-wf-scrim { position: absolute; inset: 0; z-index: 20; background: radial-gradient(ellipse at 25% 45%, rgba(var(--wb-deep-rgb), .08), rgba(var(--wb-deep-rgb), .4)); border: 0; padding: 0; cursor: default; }
.pso-wf-drawer { position: absolute; z-index: 25; top: 12px; right: 12px; bottom: 12px; width: 540px; max-width: calc(100% - 24px); display: flex; flex-direction: column; padding: 15px 18px 12px; overflow: hidden; border: 1px solid var(--wb-edge-bright); border-radius: 15px; background: radial-gradient(420px 230px at 15% 0%, rgba(var(--wb-surface-rgb), .2), transparent 72%), linear-gradient(180deg, var(--wb-surface-2) 0%, var(--wb-surface) 46%, var(--wb-surface-deep) 100%); color: var(--wb-ink); font-family: var(--wb-sans); box-shadow: -20px 0 60px rgba(var(--wb-shadow-rgb), .68), inset 0 0 0 1px rgba(var(--wb-cyan-rgb), .1), inset 0 1px 0 rgba(var(--wb-highlight-rgb), .14); }
.pso-wf-drawer::before { content: ""; position: absolute; left: 24px; right: 24px; top: 0; height: 2px; background: linear-gradient(90deg, transparent, var(--wb-amber) 30%, var(--wb-cyan) 72%, transparent); opacity: .72; }
.pso-wf-drawer-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 23px; }
.pso-wf-crumb { display: flex; align-items: center; gap: 5px; font-size: 10px; color: var(--wb-ink-3); }
.pso-wf-crumb b { color: var(--wb-cyan); font-weight: 600; } .pso-wf-crumb .sep { opacity: .55; }
.pso-wf-close { width: 25px; height: 25px; display: inline-flex; align-items: center; justify-content: center; padding: 0; border: 1px solid rgba(var(--wb-edge-rgb), .3); border-radius: 7px; color: var(--wb-ink-2); font: 400 16px/1 var(--wb-sans); background: rgba(var(--wb-deep-rgb), .6); cursor: pointer; }
.pso-wf-close:hover { border-color: rgba(var(--wb-cyan-rgb), .56); color: #fff; }
.pso-wf-drawer-head { display: flex; align-items: flex-start; gap: 11px; margin-top: 8px; }
.pso-wf-drawer-icon { flex: none; width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 10px; border: 1px solid rgba(var(--wb-amber-rgb), .46); color: var(--wb-amber); background: rgba(112,75,21,.24); }
.pso-wf-drawer-icon svg { width: 21px; height: 21px; }
.pso-wf-drawer-icon.is-done { color: var(--wb-green); border-color: rgba(var(--wb-green-rgb), .38); background: rgba(30,108,84,.18); } .pso-wf-drawer-icon.is-waiting { color: var(--wb-ink-2); border-color: rgba(var(--wb-edge-rgb), .4); background: rgba(var(--wb-surface-rgb), .3); } .pso-wf-drawer-icon.is-error { color: var(--wb-red); border-color: rgba(var(--wb-red-rgb), .4); background: rgba(110,40,52,.22); } .pso-wf-drawer-icon.is-neutral { color: var(--wb-cyan); border-color: rgba(var(--wb-cyan-rgb), .38); background: rgba(var(--wb-accent-deep-rgb), .2); }
.pso-wf-drawer-copy { min-width: 0; flex: 1; }
.pso-wf-drawer h2 { font-family: var(--wb-display); font-size: 22px; line-height: 1.2; font-weight: 780; color: var(--wb-ink-bright); overflow-wrap: anywhere; }
.pso-wf-drawer-sub { margin-top: 4px; font-size: 10px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wf-drawer-sub b { color: var(--wb-cyan); font: 500 9.5px var(--wb-mono); }
.pso-wf-drawer-status { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 6px; margin-top: 8px; }
.pso-wf-statuspill { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 999px; font-size: 9.8px; font-weight: 650; white-space: nowrap; color: var(--wb-green); border: 1px solid rgba(var(--wb-green-rgb), .3); background: rgba(33,112,90,.16); }
.pso-wf-statuspill.is-active { color: #ffe0a3; border-color: rgba(var(--wb-amber-rgb), .36); background: rgba(115,78,23,.28); } .pso-wf-statuspill.is-waiting { color: var(--wb-ink-2); border-color: rgba(var(--wb-edge-rgb), .35); background: rgba(var(--wb-surface-rgb), .25); } .pso-wf-statuspill.is-error { color: var(--wb-red); border-color: rgba(var(--wb-red-rgb), .36); background: rgba(110,40,52,.22); } .pso-wf-statuspill.is-neutral { color: var(--wb-cyan); border-color: rgba(var(--wb-cyan-rgb), .3); background: rgba(var(--wb-accent-deep-rgb), .18); }
.pso-wf-infopill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border: 1px solid rgba(var(--wb-edge-rgb), .26); border-radius: 5px; background: rgba(var(--wb-deep-rgb), .48); color: var(--wb-ink-3); font-size: 9.2px; white-space: nowrap; }
.pso-wf-infopill b { color: var(--wb-ink-2); font: 500 9.2px var(--wb-mono); }
.pso-wf-path { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; margin-top: 8px; padding: 6px 8px; border: 1px solid rgba(var(--wb-edge-rgb), .22); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .48); font-size: 9.2px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-wf-path b { color: var(--wb-ink-2); font-weight: 550; } .pso-wf-path .arrow { color: var(--wb-cyan); opacity: .8; }
.pso-wf-stats { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 6px; margin-top: 8px; }
.pso-wf-stat { display: flex; align-items: center; gap: 7px; min-width: 0; padding: 7px 8px; border: 1px solid rgba(var(--wb-edge-rgb), .23); border-radius: 7px; background: rgba(var(--wb-deep-rgb), .52); }
.pso-wf-stat-num { flex: none; font: 700 18px/1 var(--wb-mono); color: var(--wb-green); }
.pso-wf-stat.is-active .pso-wf-stat-num { color: var(--wb-amber); } .pso-wf-stat.is-cyan .pso-wf-stat-num { color: var(--wb-cyan); } .pso-wf-stat.is-error .pso-wf-stat-num { color: var(--wb-red); }
.pso-wf-stat-copy { min-width: 0; } .pso-wf-stat-copy strong { display: block; font-size: 9.2px; font-weight: 600; color: var(--wb-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .pso-wf-stat-copy small { display: block; margin-top: 2px; font-size: 8.2px; color: var(--wb-ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wf-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding-right: 3px; margin-top: 2px; scrollbar-width: thin; scrollbar-color: var(--wb-edge-strong) transparent; }
.pso-wf-section { margin-top: 11px; }
.pso-wf-sechead { display: flex; align-items: flex-start; justify-content: space-between; gap: 9px; margin-bottom: 6px; }
.pso-wf-sechead h3 { font-size: 12.5px; line-height: 1.35; font-weight: 700; color: var(--wb-ink-bright); }
.pso-wf-sechead p { margin-top: 2px; font-size: 9px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wf-seccount { flex: none; padding: 1px 6px; border: 1px solid rgba(var(--wb-cyan-rgb), .24); border-radius: 999px; color: var(--wb-cyan); font: 500 8.8px/1.55 var(--wb-mono); background: rgba(var(--wb-accent-deep-rgb), .15); white-space: nowrap; }
.pso-wf-seccount.is-active { color: var(--wb-amber); border-color: rgba(var(--wb-amber-rgb), .3); background: rgba(112,75,21,.18); }
.pso-wf-checkrow.is-method-test .label { color: rgb(var(--wb-cyan-rgb)); font-weight: 650; }
.pso-wf-checkrow.is-method-interrogate .label { color: rgb(var(--wb-violet-rgb)); font-weight: 650; }
.pso-wf-checkrow.is-method-measure .label { color: rgb(var(--wb-amber-rgb)); font-weight: 650; }
.pso-wf-portfolio .pso-wf-methods { margin-top: 6px; }
.pso-wf-methodoverview { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; margin: 6px 0 8px; }
.pso-wf-methodtile { --method-rgb: var(--wb-cyan-rgb); min-width: 0; padding: 5px 6px; border: 1px solid rgba(var(--method-rgb), .25); border-top: 2px solid rgb(var(--method-rgb)); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .34); }
.pso-wf-methodtile.is-interrogate { --method-rgb: var(--wb-violet-rgb); }
.pso-wf-methodtile.is-measure { --method-rgb: var(--wb-amber-rgb); }
.pso-wf-methodtile.is-idle { --method-rgb: var(--wb-edge-rgb); border-top-color: var(--wb-edge); }
.pso-wf-methodtile .name { display: flex; align-items: center; gap: 4px; font: 700 8.8px/1.4 var(--wb-mono); color: rgb(var(--method-rgb)); white-space: nowrap; }
.pso-wf-methodtile .name i { font-style: normal; display: grid; place-items: center; width: 14px; height: 14px; border: 1px solid rgba(var(--method-rgb), .4); border-radius: 3px; font-size: 8px; }
.pso-wf-methodtile strong { display: block; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 600 8.7px/1.5 var(--wb-mono); color: var(--wb-ink); }
.pso-wf-methodtile.is-idle strong { color: var(--wb-ink-3); font-weight: 400; }
.pso-wf-methodtile.is-error strong { color: var(--wb-red); }
.pso-wf-methodtile.is-active strong { color: var(--wb-amber); }
.pso-wf-methodtile.is-done strong { color: var(--wb-green); }
.pso-wf-methods { display: flex; flex-direction: column; gap: 8px; }
.pso-wf-method { --method-rgb: var(--wb-cyan-rgb); position: relative; border: 1px solid rgba(var(--wb-edge-rgb), .26); border-left: 3px solid rgb(var(--method-rgb)); border-radius: 8px; background: rgba(var(--wb-surface-rgb), .42); overflow: hidden; }
.pso-wf-method.is-test { --method-rgb: var(--wb-cyan-rgb); }
.pso-wf-method.is-interrogate { --method-rgb: var(--wb-violet-rgb); }
.pso-wf-method.is-measure { --method-rgb: var(--wb-amber-rgb); }
.pso-wf-method.is-idle { --method-rgb: var(--wb-edge-rgb); border-style: dashed; border-left-style: solid; background: rgba(var(--wb-deep-rgb), .26); }
.pso-wf-methodhead { display: flex; align-items: flex-start; gap: 8px; padding: 8px 9px; background: linear-gradient(90deg, rgba(var(--method-rgb), .085), transparent 70%); }
.pso-wf-methodmark { flex: none; width: 24px; height: 24px; display: grid; place-items: center; border-radius: 6px; border: 1px solid rgba(var(--method-rgb), .38); background: rgba(var(--method-rgb), .1); color: rgb(var(--method-rgb)); font: 800 10px/1 var(--wb-mono); }
.pso-wf-methodcopy { flex: 1; min-width: 0; }
.pso-wf-methodname { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 6px; }
.pso-wf-methodname strong { font-size: 11.4px; line-height: 1.3; font-weight: 760; letter-spacing: .01em; color: rgb(var(--method-rgb)); }
.pso-wf-methodname span { font-size: 8.9px; font-weight: 600; color: var(--wb-ink-2); }
.pso-wf-methodcopy p { margin: 2px 0 0; font-size: 8.8px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-wf-methodstate { flex: none; padding: 1px 6px; border-radius: 999px; border: 1px solid rgba(var(--wb-edge-rgb), .3); background: rgba(var(--wb-deep-rgb), .35); color: var(--wb-ink-3); font: 600 8.4px/1.55 var(--wb-mono); white-space: nowrap; }
.pso-wf-methodstate.is-done { color: var(--wb-green); border-color: rgba(var(--wb-green-rgb), .28); background: rgba(var(--wb-green-rgb), .08); }
.pso-wf-methodstate.is-active { color: var(--wb-amber); border-color: rgba(var(--wb-amber-rgb), .3); background: rgba(var(--wb-amber-rgb), .08); }
.pso-wf-methodstate.is-error { color: var(--wb-red); border-color: rgba(var(--wb-red-rgb), .32); background: rgba(var(--wb-red-rgb), .09); }
.pso-wf-methodbody { padding: 0 9px 9px; }
.pso-wf-methodnote { padding: 7px 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .24); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .3); font-size: 9px; line-height: 1.55; color: var(--wb-ink-2); }
.pso-wf-methodcalls { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 6px; margin-bottom: 6px; font-size: 8.6px; color: var(--wb-ink-3); }
.pso-wf-methodcalls code { padding: 1px 4px; border-radius: 3px; background: rgba(var(--wb-deep-rgb), .45); color: var(--wb-ink-2); font: 8.2px/1.5 var(--wb-mono); }
.pso-wf-report { display: flex; flex-direction: column; gap: 6px; }
.pso-wf-report + .pso-wf-report { margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(var(--wb-edge-rgb), .16); }
.pso-wf-reportblock { padding: 6px 8px; border: 1px solid rgba(var(--wb-edge-rgb), .16); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .3); }
.pso-wf-reportlabel { margin-bottom: 2px; font-size: 8.5px; font-weight: 680; letter-spacing: .02em; color: rgb(var(--method-rgb)); }
.pso-wf-reportblock p { margin: 0; font-size: 9.3px; line-height: 1.58; color: var(--wb-ink); overflow-wrap: anywhere; }
.pso-wf-reportlist { display: flex; flex-direction: column; gap: 3px; margin: 0; padding-left: 15px; font-size: 9.2px; line-height: 1.55; color: var(--wb-ink); }
.pso-wf-reportlist li { padding-left: 1px; overflow-wrap: anywhere; }
.pso-wf-reportlist li::marker { color: rgb(var(--method-rgb)); }
.pso-wf-reportlist.is-dropped { color: var(--wb-ink-2); }
.pso-wf-reportblock p.pso-wf-nofindings { color: var(--wb-green); font-weight: 600; }
.pso-wf-methodhint { margin: 5px 0 0; font-size: 8.5px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-wf-reportraw-wrap { margin-top: 5px; }
.pso-wf-reportraw { border: 1px solid rgba(var(--wb-edge-rgb), .22); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .32); overflow: hidden; }
.pso-wf-reportraw summary { list-style: none; cursor: pointer; padding: 5px 7px; font-size: 8.8px; line-height: 1.5; font-weight: 600; color: var(--wb-ink-2); }
.pso-wf-reportraw summary::-webkit-details-marker { display: none; }
.pso-wf-reportraw summary::before { content: "▸ "; color: rgb(var(--method-rgb)); }
.pso-wf-reportraw[open] summary::before { content: "▾ "; }
.pso-wf-reportraw summary:hover { color: rgb(var(--method-rgb)); }
.pso-wf-reportraw[open] summary { border-bottom: 1px solid rgba(var(--wb-edge-rgb), .18); }
.pso-wf-reportraw pre { margin: 0; padding: 7px 8px; max-height: 190px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; background: rgba(var(--wb-deep-rgb), .45); color: var(--wb-ink-2); font: 9px/1.58 var(--wb-mono); }
.pso-wf-measureverdict { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px 8px; padding: 7px 8px; border: 1px solid rgba(var(--wb-green-rgb), .24); border-radius: 6px; background: rgba(var(--wb-green-rgb), .07); }
.pso-wf-measureverdict span { font-size: 8.5px; letter-spacing: .02em; color: var(--wb-ink-2); }
.pso-wf-measureverdict strong { font: 700 10.5px/1.45 var(--wb-mono); color: var(--wb-green); text-align: right; }
.pso-wf-measureverdict.is-inconclusive { border-color: rgba(var(--wb-amber-rgb), .3); background: rgba(var(--wb-amber-rgb), .08); }
.pso-wf-measureverdict.is-inconclusive strong { color: var(--wb-amber); }
.pso-wf-measurefields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; margin: 6px 0 0; }
.pso-wf-measurefield { min-width: 0; padding: 5px 7px; border: 1px solid rgba(var(--wb-edge-rgb), .15); border-radius: 5px; background: rgba(var(--wb-deep-rgb), .32); }
.pso-wf-measurefield dt { font-size: 8.3px; line-height: 1.4; font-weight: 600; color: var(--wb-ink-3); }
.pso-wf-measurefield dd { margin: 1px 0 0; font-size: 9.1px; line-height: 1.5; color: var(--wb-ink); overflow-wrap: anywhere; }
.pso-wf-presetstatus { display: inline-flex; align-items: center; gap: 5px; margin: -1px -4px; padding: 1px 4px; border: 1px solid transparent; border-radius: 4px; background: none; color: var(--wb-ink-3); font: inherit; cursor: pointer; white-space: nowrap; }
.pso-wf-presetstatus:hover, .pso-wf-presetstatus.is-open { border-color: rgba(var(--wb-cyan-rgb), .28); background: rgba(var(--wb-accent-deep-rgb), .22); color: var(--wb-ink-2); }
.pso-wf-presetlink { color: var(--wb-cyan); font-weight: 600; }
.pso-wf-contextline { display: inline-flex; align-items: center; margin-top: 3px; padding: 1px 6px; border: 1px solid rgba(var(--wb-violet-rgb), .24); border-radius: 4px; background: rgba(var(--wb-violet-rgb), .07); color: rgb(var(--wb-violet-rgb)); font-size: 8.8px; line-height: 1.5; }
.pso-wf-contextline.is-discussion { border-color: rgba(var(--wb-violet-rgb), .24); background: rgba(var(--wb-violet-rgb), .07); color: rgb(var(--wb-violet-rgb)); }
.pso-wf-reqtags { flex: none; display: inline-flex; align-items: center; }
.pso-wf-reqtags em { font-style: normal; padding: 1px 4px; border: 1px solid rgba(var(--wb-violet-rgb), .28); border-radius: 3px; background: rgba(var(--wb-violet-rgb), .06); color: rgb(var(--wb-violet-rgb)); font: 600 7.8px/1.35 var(--wb-mono); white-space: nowrap; }
.pso-wf-reqchip:not(.is-discussion) .pso-wf-reqtags em { border-color: rgba(var(--wb-cyan-rgb), .25); background: rgba(var(--wb-cyan-rgb), .06); color: var(--wb-cyan); }
.pso-wf-overall.is-discussion { border-color: rgba(var(--wb-violet-rgb), .3); background: rgba(var(--wb-violet-rgb), .08); color: rgb(var(--wb-violet-rgb)); }
.pso-wf-discussion { display: flex; flex-direction: column; gap: 14px; max-width: 900px; margin: 6px auto 0; padding: 4px 8px 20px; }
.pso-wf-discussion-head { display: flex; align-items: flex-start; gap: 14px; padding: 18px 20px; border: 1px solid rgba(var(--wb-violet-rgb), .3); border-left: 3px solid rgb(var(--wb-violet-rgb)); border-radius: 12px; background: linear-gradient(120deg, rgba(var(--wb-violet-rgb), .12), rgba(var(--wb-surface-rgb), .58)); }
.pso-wf-discussion-icon { flex: none; width: 46px; height: 46px; display: grid; place-items: center; border: 1px solid rgba(var(--wb-violet-rgb), .34); border-radius: 12px; background: rgba(var(--wb-violet-rgb), .1); color: rgb(var(--wb-violet-rgb)); }
.pso-wf-discussion-icon svg { width: 24px; height: 24px; }
.pso-wf-discussion-copy { min-width: 0; }
.pso-wf-discussion-kicker { display: block; font: 650 9px/1.5 var(--wb-mono); letter-spacing: .08em; color: rgb(var(--wb-violet-rgb)); }
.pso-wf-discussion-copy h2 { margin: 4px 0 5px; font-size: 22px; line-height: 1.35; font-weight: 760; color: var(--wb-ink); }
.pso-wf-discussion-copy p { margin: 0; max-width: 720px; font-size: 11.2px; line-height: 1.68; color: var(--wb-ink-2); }
.pso-wf-discussion-list { display: flex; flex-direction: column; gap: 9px; }
.pso-wf-qa { padding: 11px 14px; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-radius: 9px; background: rgba(var(--wb-surface-rgb), .5); }
.pso-wf-qa-head { display: flex; align-items: center; gap: 6px; font: 9px/1.4 var(--wb-mono); color: var(--wb-ink-3); }
.pso-wf-qa-head .who { padding: 1px 6px; border: 1px solid rgba(var(--wb-violet-rgb), .3); border-radius: 999px; background: rgba(var(--wb-violet-rgb), .08); color: rgb(var(--wb-violet-rgb)); font-weight: 700; }
.pso-wf-qa-head b { color: var(--wb-cyan); font-weight: 600; }
.pso-wf-qa-head time { margin-left: auto; }
.pso-wf-qa-question { margin: 5px 0 0; font-size: 12.2px; line-height: 1.65; color: var(--wb-ink); overflow-wrap: anywhere; }
.pso-wf-qa-answer { margin-top: 7px; padding-top: 6px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .22); }
.pso-wf-qa-answer summary { cursor: pointer; font-size: 9.2px; line-height: 1.5; font-weight: 600; color: var(--wb-cyan); }
.pso-wf-qa-answer p { margin: 6px 0 0; font-size: 10.2px; line-height: 1.66; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-seccount.is-context { border-color: rgba(var(--wb-violet-rgb), .3); background: rgba(var(--wb-violet-rgb), .07); color: rgb(var(--wb-violet-rgb)); }
.pso-wf-delivery .pso-wf-sechead p { max-width: 38em; }
.pso-wf-delivery-note { margin-top: 6px; padding: 6px 8px; border: 1px solid rgba(var(--wb-amber-rgb), .3); border-radius: 6px; background: rgba(var(--wb-amber-rgb), .07); font-size: 9px; line-height: 1.55; color: var(--wb-amber); }
.pso-wf-delivery-note.is-clipped { border-color: rgba(var(--wb-red-rgb), .28); background: rgba(var(--wb-red-rgb), .06); color: var(--wb-red); }
.pso-wf-delivery-intro { margin-top: 7px; padding: 8px 9px; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-left: 3px solid var(--wb-cyan); border-radius: 6px 8px 8px 6px; background: rgba(var(--wb-surface-rgb), .42); }
.pso-wf-delivery-intro .pso-wf-md-p { font-size: 10.1px; color: var(--wb-ink); }
.pso-wf-delivery-sections { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.pso-wf-delivery-section { --delivery-rgb: var(--wb-cyan-rgb); border: 1px solid rgba(var(--wb-edge-rgb), .24); border-left: 3px solid rgb(var(--delivery-rgb)); border-radius: 8px; background: rgba(var(--wb-surface-rgb), .36); overflow: hidden; }
.pso-wf-delivery-section.is-verify { --delivery-rgb: var(--wb-green-rgb); }
.pso-wf-delivery-section.is-run { --delivery-rgb: var(--wb-amber-rgb); }
.pso-wf-delivery-section.is-done { --delivery-rgb: var(--wb-cyan-rgb); }
.pso-wf-delivery-section.is-design { --delivery-rgb: var(--wb-violet-rgb); }
.pso-wf-delivery-section.is-warn { --delivery-rgb: var(--wb-amber-rgb); }
.pso-wf-delivery-sectionhead { display: flex; align-items: center; gap: 6px; padding: 7px 9px; background: linear-gradient(90deg, rgba(var(--delivery-rgb), .1), transparent 75%); }
.pso-wf-delivery-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: rgb(var(--delivery-rgb)); box-shadow: 0 0 8px rgba(var(--delivery-rgb), .45); }
.pso-wf-delivery-sectionhead h4 { margin: 0; font-size: 10.4px; line-height: 1.4; font-weight: 720; letter-spacing: .02em; color: rgb(var(--delivery-rgb)); }
.pso-wf-delivery-body { display: flex; flex-direction: column; gap: 5px; min-width: 0; padding: 7px 9px 9px; border-top: 1px solid rgba(var(--delivery-rgb), .13); }
.pso-wf-md-p { margin: 0; font-size: 9.5px; line-height: 1.68; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-md-list { display: flex; flex-direction: column; gap: 4px; margin: 0; padding-left: 16px; font-size: 9.4px; line-height: 1.64; color: var(--wb-ink-2); }
.pso-wf-md-list li { padding-left: 1px; overflow-wrap: anywhere; }
.pso-wf-md-list li::marker { color: rgb(var(--delivery-rgb)); }
.pso-wf-md-list strong { color: var(--wb-ink); font-weight: 680; }
.pso-wf-mdcode-inline { padding: 1px 3px; border: 1px solid rgba(var(--wb-cyan-rgb), .14); border-radius: 3px; background: rgba(var(--wb-deep-rgb), .46); color: var(--wb-cyan-soft); font: 8.7px/1.4 var(--wb-mono); overflow-wrap: anywhere; }
.pso-wf-mdref { color: var(--wb-cyan-soft); font-weight: 560; border-bottom: 1px dotted rgba(var(--wb-cyan-rgb), .45); cursor: help; overflow-wrap: anywhere; }
.pso-wf-mdref.is-media { color: var(--wb-amber); border-bottom-color: rgba(var(--wb-amber-rgb), .4); }
.pso-wf-mdref.is-url { font-family: var(--wb-mono); font-size: 8.7px; }
.pso-wf-mdref.is-preview, .pso-wf-mdcode-inline.is-preview { cursor: pointer; text-align: left; }
button.pso-wf-mdref { appearance: none; margin: 0; padding: 0; border: 0; border-bottom: 1px dotted rgba(var(--wb-cyan-rgb), .45); background: transparent; font: inherit; }
button.pso-wf-mdref:hover { color: var(--wb-ink-bright); border-bottom-color: var(--wb-cyan); }
button.pso-wf-mdcode-inline { appearance: none; font: 8.7px/1.4 var(--wb-mono); }
button.pso-wf-mdcode-inline:hover { color: var(--wb-ink-bright); border-color: rgba(var(--wb-cyan-rgb), .55); background: rgba(var(--wb-cyan-rgb), .12); }
.pso-wf-preview-scrim { position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(3, 10, 20, .66); backdrop-filter: blur(3px); }
.pso-wf-preview { width: min(960px, 100%); height: min(760px, calc(100vh - 32px)); display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--wb-edge-bright); border-radius: 14px; background: linear-gradient(180deg, var(--wb-surface-2), var(--wb-surface-deep)); color: var(--wb-ink); font-family: var(--wb-sans); box-shadow: 0 30px 90px rgba(0, 0, 0, .55); }
.pso-wf-preview-head { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-bottom: 1px solid rgba(var(--wb-edge-rgb), .28); }
.pso-wf-preview-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1; }
.pso-wf-preview-copy strong { font-size: 13px; color: var(--wb-ink-bright); overflow-wrap: anywhere; }
.pso-wf-preview-copy code { font: 9px/1.5 var(--wb-mono); color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wf-preview-close { flex: none; width: 28px; height: 28px; border: 1px solid rgba(var(--wb-edge-rgb), .4); border-radius: 8px; background: rgba(var(--wb-surface-rgb), .45); color: var(--wb-ink); font-size: 18px; line-height: 1; cursor: pointer; }
.pso-wf-preview-close:hover { border-color: var(--wb-cyan); color: var(--wb-ink-bright); }
.pso-wf-preview-body { flex: 1; min-height: 0; overflow: auto; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(var(--wb-deep-rgb), .48); }
.pso-wf-preview-img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px; box-shadow: 0 10px 30px rgba(0, 0, 0, .32); background: #111; }
.pso-wf-preview-pdf { width: 100%; height: 100%; min-height: 520px; border: 0; border-radius: 6px; background: #fff; }
.pso-wf-preview-text { align-self: stretch; width: 100%; margin: 0; padding: 12px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-radius: 8px; background: rgba(var(--wb-deep-rgb), .6); color: var(--wb-ink); font: 10px/1.62 var(--wb-mono); }
.pso-wf-preview-msg { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 24px; text-align: center; color: var(--wb-ink-2); font-size: 11px; }
.pso-wf-preview-msg strong { color: var(--wb-red); font-size: 12px; }
.pso-wf-preview-msg span { color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-wf-md-code { margin: 0; padding: 7px 8px; max-width: 100%; overflow-x: auto; white-space: pre-wrap; overflow-wrap: anywhere; border: 1px solid rgba(var(--wb-edge-rgb), .2); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .5); color: var(--wb-ink); font: 9px/1.62 var(--wb-mono); }
.pso-wf-md-tablewrap { max-width: 100%; overflow-x: auto; border: 1px solid rgba(var(--wb-edge-rgb), .22); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .28); }
.pso-wf-md-table { width: 100%; border-collapse: collapse; font-size: 9px; line-height: 1.52; }
.pso-wf-md-table th { padding: 5px 7px; text-align: left; font-weight: 680; color: var(--wb-ink-2); background: rgba(var(--wb-accent-deep-rgb), .26); border-bottom: 1px solid rgba(var(--wb-edge-rgb), .22); white-space: nowrap; }
.pso-wf-md-table td { padding: 5px 7px; vertical-align: top; color: var(--wb-ink-2); border-top: 1px solid rgba(var(--wb-edge-rgb), .15); overflow-wrap: anywhere; }
.pso-wf-md-table tr:first-child td { border-top: 0; }
.pso-wf-md-table td:last-child { color: var(--wb-ink); }
.pso-wf-md-table .pso-wf-mdcode-inline { white-space: nowrap; }
.pso-wf-delivery-source { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 8px; margin-top: 8px; padding-top: 6px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .24); font-size: 8.4px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-wf-delivery-source code { font: 8.3px/1.5 var(--wb-mono); color: var(--wb-ink-2); overflow-wrap: anywhere; }

.pso-wf-requirement .pso-wf-req-flow { margin-top: 6px; }
.pso-wf-req-flow { display: flex; flex-direction: column; gap: 6px; }
.pso-wf-req-context { display: flex; flex-direction: column; gap: 5px; padding: 7px 8px; border: 1px solid rgba(var(--wb-violet-rgb), .23); border-radius: 8px; background: rgba(var(--wb-violet-rgb), .04); }
.pso-wf-req-grouphead { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; margin-bottom: 2px; font: 8.6px/1.5 var(--wb-mono); color: var(--wb-ink-3); }
.pso-wf-req-grouphead b { color: var(--wb-ink-2); font-weight: 600; }
.pso-wf-req-grouphead small { color: var(--wb-ink-3); font-size: 8.3px; }
.pso-wf-req-tag { flex: none; padding: 1px 6px; border-radius: 999px; font: 700 8.3px/1.5 var(--wb-sans); letter-spacing: .01em; }
.pso-wf-req-tag.is-clarify { border: 1px solid rgba(var(--wb-violet-rgb), .34); background: rgba(var(--wb-violet-rgb), .1); color: rgb(var(--wb-violet-rgb)); }
.pso-wf-req-tag.is-primary { border: 1px solid rgba(var(--wb-cyan-rgb), .34); background: rgba(var(--wb-cyan-rgb), .09); color: var(--wb-cyan); }
.pso-wf-req-item { padding: 5px 7px; border-left: 2px solid rgba(var(--wb-violet-rgb), .48); border-radius: 0 5px 5px 0; background: rgba(var(--wb-deep-rgb), .32); }
.pso-wf-req-itemhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.pso-wf-req-itemhead span { font-size: 8.2px; color: var(--wb-ink-3); }
.pso-wf-req-item p { margin: 3px 0 0; font-size: 10px; line-height: 1.64; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-req-primary { padding: 8px 9px; border: 1px solid rgba(var(--wb-cyan-rgb), .3); border-left: 3px solid var(--wb-cyan); border-radius: 6px 8px 8px 6px; background: linear-gradient(100deg, rgba(var(--wb-accent-deep-rgb), .35), rgba(var(--wb-surface-rgb), .46)); }
.pso-wf-req-primary p { margin: 4px 0 0; font-size: 11.2px; line-height: 1.66; font-weight: 560; color: var(--wb-ink); overflow-wrap: anywhere; }
.pso-wf-req-basis-signal { padding: 1px 5px; border: 1px solid rgba(var(--wb-green-rgb), .23); border-radius: 4px; background: rgba(var(--wb-green-rgb), .06); color: var(--wb-green); font: 600 8px/1.45 var(--wb-mono); }
.pso-wf-req-basis { margin-top: 7px; padding: 7px 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .24); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .24); }
.pso-wf-req-basis strong { display: block; margin-bottom: 2px; font-size: 8.8px; color: var(--wb-ink-2); }
.pso-wf-req-basis p { margin: 0; font-size: 9px; line-height: 1.6; color: var(--wb-ink-2); }
.pso-wf-evidences { display: flex; flex-direction: column; gap: 6px; }
.pso-wf-ev { border: 1px solid rgba(var(--wb-green-rgb), .24); border-radius: 7px; padding: 7px 8px; background: linear-gradient(90deg, rgba(var(--wb-done-bg-rgb), .58), rgba(var(--wb-deep-rgb), .5)); }
.pso-wf-ev.is-active { border-color: rgba(var(--wb-amber-rgb), .44); background: linear-gradient(180deg, rgba(55,42,20,.53), rgba(var(--wb-deep-rgb), .58)); } .pso-wf-ev.is-error { border-color: rgba(var(--wb-red-rgb), .42); background: linear-gradient(180deg, rgba(69,34,44,.5), rgba(var(--wb-deep-rgb), .58)); } .pso-wf-ev.is-waiting { border-style: dashed; border-color: rgba(var(--wb-edge-rgb), .38); background: rgba(var(--wb-surface-rgb), .48); }
.pso-wf-ev-head { display: flex; align-items: center; gap: 5px; min-width: 0; }
.pso-wf-ev-mark { flex: none; width: 16px; height: 16px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; color: var(--wb-green); font: 700 9px/1 var(--wb-mono); background: rgba(var(--wb-green-rgb), .12); }
.pso-wf-ev.is-active .pso-wf-ev-mark { color: var(--wb-amber); background: rgba(var(--wb-amber-rgb), .12); } .pso-wf-ev.is-error .pso-wf-ev-mark { color: var(--wb-red); background: rgba(var(--wb-red-rgb), .12); } .pso-wf-ev.is-waiting .pso-wf-ev-mark { color: var(--wb-ink-3); background: rgba(var(--wb-edge-rgb), .1); }
.pso-wf-ev-id { font: 600 9px/1.4 var(--wb-mono); color: var(--wb-ink-3); flex: none; }
.pso-wf-ev-title { font-size: 10.5px; line-height: 1.45; font-weight: 650; color: var(--wb-ink-bright); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wf-ev-badge { margin-left: auto; flex: none; padding: 1px 5px; border-radius: 3px; font-size: 8.6px; font-weight: 650; white-space: nowrap; color: var(--wb-green); background: rgba(var(--wb-green-rgb), .1); }
.pso-wf-ev.is-active .pso-wf-ev-badge { color: var(--wb-amber); background: rgba(var(--wb-amber-rgb), .1); } .pso-wf-ev.is-error .pso-wf-ev-badge { color: var(--wb-red); background: rgba(var(--wb-red-rgb), .1); } .pso-wf-ev.is-waiting .pso-wf-ev-badge { color: var(--wb-ink-3); background: rgba(var(--wb-edge-rgb), .1); }
.pso-wf-cmd { display: flex; align-items: center; gap: 5px; min-width: 0; margin-top: 5px; padding: 4px 6px; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-radius: 4px; background: rgba(var(--wb-deep-rgb), .6); font: 9px/1.45 var(--wb-mono); }
.pso-wf-cmd .prompt { color: var(--wb-cyan); } .pso-wf-cmd code { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wb-cyan-soft); } .pso-wf-cmd .out { flex: none; color: var(--wb-green); font-weight: 600; white-space: nowrap; }
.pso-wf-ev.is-active .pso-wf-cmd .out { color: var(--wb-amber); } .pso-wf-ev.is-error .pso-wf-cmd .out { color: var(--wb-red); } .pso-wf-ev.is-waiting .pso-wf-cmd .out { color: var(--wb-ink-3); }
.pso-wf-evmeta { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 7px; margin-top: 4px; font-size: 8.6px; line-height: 1.45; color: var(--wb-ink-3); } .pso-wf-evmeta b { color: var(--wb-ink-2); font-weight: 500; }
.pso-wf-ev-head { align-items: flex-start; }
.pso-wf-ev-mark { margin-top: 1px; }
.pso-wf-ev-title { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: anywhere; line-height: 1.45; }
.pso-wf-ev-kind { flex: none; padding: 1px 5px; border: 1px solid rgba(var(--wb-cyan-rgb), .24); border-radius: 4px; color: var(--wb-cyan-soft); background: rgba(var(--wb-accent-deep-rgb), .25); font: 600 8.2px/1.5 var(--wb-sans); white-space: nowrap; }
.pso-wf-ev.is-active .pso-wf-ev-kind { color: #ffe0a3; border-color: rgba(var(--wb-amber-rgb), .32); background: rgba(112,75,21,.2); }
.pso-wf-ev.is-error .pso-wf-ev-kind { color: #ffd9d9; border-color: rgba(var(--wb-red-rgb), .3); background: rgba(110,40,52,.2); }
.pso-wf-ev.is-waiting .pso-wf-ev-kind { color: var(--wb-ink-2); border-color: rgba(var(--wb-edge-rgb), .28); background: rgba(var(--wb-surface-rgb), .45); }
.pso-wf-ev-explain { display: flex; flex-direction: column; gap: 5px; margin-top: 6px; padding: 7px 8px; border: 1px solid rgba(var(--wb-edge-rgb), .22); border-radius: 6px; background: rgba(var(--wb-surface-rgb), .42); }
.pso-wf-ev-note { display: grid; grid-template-columns: 66px minmax(0, 1fr); gap: 6px; align-items: start; }
.pso-wf-ev-note .lbl { padding-top: 1px; font-size: 8.6px; line-height: 1.55; font-weight: 680; color: var(--wb-cyan-soft); white-space: normal; overflow-wrap: anywhere; }
.pso-wf-ev-note.is-read .lbl { color: var(--wb-green); }
.pso-wf-ev.is-error .pso-wf-ev-note.is-read .lbl { color: var(--wb-red); }
.pso-wf-ev.is-active .pso-wf-ev-note.is-read .lbl { color: var(--wb-amber); }
.pso-wf-ev-note.is-artifact .lbl { color: var(--wb-amber); }
.pso-wf-ev-note p { margin: 0; font-size: 9.4px; line-height: 1.6; color: var(--wb-ink); overflow-wrap: anywhere; }
.pso-wf-ev-note.is-artifact p { color: var(--wb-ink-2); }
.pso-wf-evraw { margin-top: 6px; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-radius: 6px; background: rgba(var(--wb-surface-rgb), .46); overflow: hidden; }
.pso-wf-evraw summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 8px; cursor: pointer; color: var(--wb-ink-2); font-size: 9px; line-height: 1.5; font-weight: 600; }
.pso-wf-evraw summary::-webkit-details-marker { display: none; }
.pso-wf-evraw summary > span::before { content: "▸ "; color: var(--wb-cyan); }
.pso-wf-evraw[open] summary > span::before { content: "▾ "; }
.pso-wf-evraw summary:hover { color: var(--wb-cyan-soft); }
.pso-wf-evraw summary small { font: 8.3px/1.5 var(--wb-mono); font-weight: 400; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-evraw[open] summary { border-bottom: 1px solid rgba(var(--wb-edge-rgb), .2); }
.pso-wf-evraw .pso-wf-term { margin-top: 0; border: 0; border-radius: 0; background: transparent; }
.pso-wf-term { margin-top: 5px; border: 1px solid rgba(var(--wb-edge-rgb), .25); border-radius: 5px; overflow: hidden; background: var(--wb-surface-deep); }
.pso-wf-termhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 7px; border-bottom: 1px solid rgba(var(--wb-edge-rgb), .18); background: rgba(var(--wb-surface-rgb), .58); color: var(--wb-ink-3); font: 8.6px/1.5 var(--wb-mono); }
.pso-wf-term pre { margin: 0; padding: 5px 7px 6px; max-height: 92px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; font: 8.8px/1.55 var(--wb-mono); color: var(--wb-ink-2); }
.pso-wf-evnote { margin-top: 5px; font-size: 8.8px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wf-tool { border: 1px solid rgba(var(--wb-edge-rgb), .21); border-radius: 5px; background: rgba(var(--wb-deep-rgb), .48); }
.pso-wf-tool + .pso-wf-tool { margin-top: 4px; }
.pso-wf-tool summary { list-style: none; display: grid; grid-template-columns: 46px 54px minmax(0,1fr) auto; align-items: center; gap: 5px; padding: 5px 6px; cursor: pointer; }
.pso-wf-tool summary::-webkit-details-marker { display: none; }
.pso-wf-tool summary time { font: 8.6px/1.4 var(--wb-mono); color: var(--wb-ink-3); }
.pso-wf-toolname { padding: 1px 4px; border-radius: 3px; text-align: center; color: var(--wb-cyan-soft); font: 600 8.6px/1.45 var(--wb-mono); background: rgba(var(--wb-accent-deep-rgb), .27); border: 1px solid rgba(var(--wb-cyan-rgb), .16); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pso-wf-tooldesc { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wb-ink-2); font: 9px/1.45 var(--wb-mono); }
.pso-wf-toolstate { display: inline-flex; align-items: center; gap: 4px; font: 600 8.6px/1.4 var(--wb-mono); color: var(--wb-green); white-space: nowrap; } .pso-wf-toolstate.is-active { color: var(--wb-amber); } .pso-wf-toolstate.is-error { color: var(--wb-red); } .pso-wf-toolstate.is-waiting { color: var(--wb-ink-3); }
.pso-wf-toolbody { padding: 4px 7px 7px; border-top: 1px solid rgba(var(--wb-edge-rgb), .18); }
.pso-wf-toolbody label { display: block; margin: 5px 0 2px; font-size: 8.4px; font-weight: 600; letter-spacing: .04em; color: var(--wb-ink-3); }
.pso-wf-toolbody pre { margin: 0; padding: 5px 6px; max-height: 105px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; border: 1px solid rgba(var(--wb-edge-rgb), .2); border-radius: 4px; background: rgba(var(--wb-deep-rgb), .7); color: var(--wb-ink-2); font: 8.6px/1.55 var(--wb-mono); }
.pso-wf-noitem { padding: 7px 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .3); border-radius: 6px; font-size: 9px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-wf-skillwrap { display: flex; flex-wrap: wrap; gap: 4px; }
.pso-wf-skill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; border: 1px solid rgba(var(--wb-edge-rgb), .28); border-radius: 4px; background: rgba(var(--wb-surface-rgb), .46); color: var(--wb-ink-2); font: 500 8.8px/1.5 var(--wb-mono); }
.pso-wf-skill b { color: var(--wb-cyan); font-weight: 650; } .pso-wf-skill.is-file { border-color: rgba(var(--wb-amber-rgb), .24); } .pso-wf-skill.is-file b { color: var(--wb-amber); }
.pso-wf-why { display: grid; grid-template-columns: 21px minmax(0,1fr); gap: 7px; padding: 7px 8px; border: 1px solid rgba(var(--wb-cyan-rgb), .22); border-radius: 7px; background: linear-gradient(90deg, rgba(var(--wb-surface-rgb), .5), rgba(var(--wb-deep-rgb), .45)); }
.pso-wf-why + .pso-wf-why { margin-top: 5px; }
.pso-wf-whyq { width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid rgba(var(--wb-cyan-rgb), .38); color: var(--wb-cyan); font: 700 9.5px/1 var(--wb-mono); background: rgba(var(--wb-accent-deep-rgb), .19); }
.pso-wf-why strong { display: block; font-size: 9.8px; line-height: 1.45; color: var(--wb-ink-bright); font-weight: 650; }
.pso-wf-why p { margin-top: 2px; font-size: 9.2px; line-height: 1.55; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-whysrc { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 6px; margin-top: 4px; font-size: 8.4px; color: var(--wb-ink-3); }
.pso-wf-whysrc .tagx { padding: 1px 5px; border: 1px solid rgba(var(--wb-green-rgb), .25); border-radius: 3px; background: rgba(33,112,90,.15); color: var(--wb-green); font: 500 8.2px/1.45 var(--wb-mono); white-space: nowrap; } .pso-wf-whysrc .tagx.is-amber { color: #ffdfa6; border-color: rgba(var(--wb-amber-rgb), .28); background: rgba(112,75,21,.19); } .pso-wf-whysrc code { font-family: var(--wb-mono); color: var(--wb-cyan-soft); }
.pso-wf-actions { display: flex; flex-direction: column; gap: 6px; }
.pso-wf-action { position: relative; padding: 8px 9px 7px 10px; border: 1px solid rgba(var(--wb-edge-rgb), .26); border-left: 2px solid var(--wb-cyan); border-radius: 7px; background: linear-gradient(105deg, rgba(var(--wb-surface-rgb), .62), rgba(var(--wb-deep-rgb), .5)); }
.pso-wf-action.is-verify { border-color: rgba(var(--wb-green-rgb), .27); border-left-color: var(--wb-green); background: linear-gradient(105deg, rgba(var(--wb-done-bg-rgb), .58), rgba(var(--wb-deep-rgb), .5)); }
.pso-wf-action.is-delivery { border-color: rgba(var(--wb-violet-rgb), .3); border-left-color: #aaa5ff; background: linear-gradient(105deg, rgba(var(--wb-surface-rgb), .55), rgba(var(--wb-deep-rgb), .5)); }
.pso-wf-action.is-dispatch, .pso-wf-action.is-config { border-color: rgba(var(--wb-amber-rgb), .28); border-left-color: var(--wb-amber); background: linear-gradient(105deg, rgba(65,46,21,.48), rgba(var(--wb-deep-rgb), .5)); }
.pso-wf-action.is-research { border-left-color: var(--wb-cyan); }
.pso-wf-action.is-error { border-color: rgba(var(--wb-red-rgb), .34); border-left-color: var(--wb-red); background: linear-gradient(105deg, rgba(76,32,43,.45), rgba(var(--wb-deep-rgb), .5)); }
.pso-wf-actionhead { display: flex; align-items: center; gap: 6px; min-width: 0; }
.pso-wf-actionmark { flex: none; width: 19px; height: 19px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(var(--wb-cyan-rgb), .34); border-radius: 5px; color: var(--wb-cyan); background: rgba(var(--wb-accent-deep-rgb), .2); font: 700 10px/1 var(--wb-mono); }
.pso-wf-action.is-verify .pso-wf-actionmark { color: var(--wb-green); border-color: rgba(var(--wb-green-rgb), .32); background: rgba(30,108,84,.18); }
.pso-wf-action.is-delivery .pso-wf-actionmark { color: #b9b5ff; border-color: rgba(var(--wb-violet-rgb), .34); background: rgba(80,72,155,.2); }
.pso-wf-action.is-dispatch .pso-wf-actionmark, .pso-wf-action.is-config .pso-wf-actionmark { color: var(--wb-amber); border-color: rgba(var(--wb-amber-rgb), .32); background: rgba(112,75,21,.2); }
.pso-wf-action.is-error .pso-wf-actionmark { color: var(--wb-red); border-color: rgba(var(--wb-red-rgb), .36); background: rgba(110,40,52,.22); }
.pso-wf-actionhead h4 { margin: 0; min-width: 0; font-size: 10.8px; line-height: 1.4; font-weight: 700; color: var(--wb-ink-bright); letter-spacing: .015em; }
.pso-wf-actionbadge { margin-left: auto; flex: none; max-width: 48%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 1px 5px; border: 1px solid rgba(var(--wb-edge-rgb), .25); border-radius: 4px; color: var(--wb-ink-3); background: rgba(var(--wb-deep-rgb), .45); font: 500 8px/1.5 var(--wb-mono); }
.pso-wf-actionline, .pso-wf-actionresult, .pso-wf-skillline, .pso-wf-skillresult { display: grid; grid-template-columns: 27px minmax(0,1fr); align-items: start; gap: 4px; margin-top: 4px; }
.pso-wf-action .lbl, .pso-wf-skillcards .lbl { padding-top: 1px; font-size: 8.4px; font-weight: 650; line-height: 1.55; letter-spacing: .03em; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-actionline p { margin: 0; font-size: 9.3px; line-height: 1.55; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-actionresult { margin-top: 5px; padding-top: 5px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .22); }
.pso-wf-actionresult .lbl { color: var(--wb-green); }
.pso-wf-actionresult p { margin: 0; padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(var(--wb-green-rgb), .18); background: rgba(var(--wb-done-bg-rgb), .55); color: #d7f8e9; font-size: 9.4px; line-height: 1.55; font-weight: 500; overflow-wrap: anywhere; }
.pso-wf-action.is-error .pso-wf-actionresult .lbl { color: var(--wb-red); } .pso-wf-action.is-error .pso-wf-actionresult p { color: #ffd9d9; border-color: rgba(var(--wb-red-rgb), .25); background: rgba(68,27,38,.45); }
.pso-wf-action.is-delivery .pso-wf-actionresult .lbl { color: #b9b5ff; } .pso-wf-action.is-delivery .pso-wf-actionresult p { color: #e4e2ff; border-color: rgba(var(--wb-violet-rgb), .23); background: rgba(var(--wb-surface-rgb), .42); }
.pso-wf-action.is-dispatch .pso-wf-actionresult .lbl, .pso-wf-action.is-config .pso-wf-actionresult .lbl { color: var(--wb-amber); } .pso-wf-action.is-dispatch .pso-wf-actionresult p, .pso-wf-action.is-config .pso-wf-actionresult p { color: #ffeaca; border-color: rgba(var(--wb-amber-rgb), .21); background: rgba(62,44,18,.37); }
.pso-wf-action.is-research .pso-wf-actionresult .lbl { color: var(--wb-cyan-soft); } .pso-wf-action.is-research .pso-wf-actionresult p { color: var(--wb-cyan-soft); border-color: rgba(var(--wb-edge-rgb), .22); background: rgba(var(--wb-surface-rgb), .42); }
.pso-wf-actionraw { margin-top: 6px; padding-top: 2px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .22); }
.pso-wf-actionraw summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 1px 1px; cursor: pointer; color: var(--wb-ink-3); font-size: 8.6px; line-height: 1.5; }
.pso-wf-actionraw summary::-webkit-details-marker { display: none; }
.pso-wf-actionraw summary span::before { content: "▸ "; color: var(--wb-cyan); } .pso-wf-actionraw[open] summary span::before { content: "▾ "; }
.pso-wf-actionraw summary:hover { color: var(--wb-cyan); } .pso-wf-actionraw summary small { font: 8px/1.5 var(--wb-mono); color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-rawlist { margin-top: 4px; }
.pso-wf-aux { margin-top: 7px; padding: 0 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .32); border-radius: 7px; background: rgba(var(--wb-deep-rgb), .42); }
.pso-wf-aux summary, .pso-wf-skilldocs summary { list-style: none; display: flex; align-items: center; flex-wrap: wrap; gap: 3px 6px; padding: 7px 0; cursor: pointer; }
.pso-wf-aux summary::-webkit-details-marker, .pso-wf-skilldocs summary::-webkit-details-marker { display: none; }
.pso-wf-auxplus { flex: none; width: 15px; height: 15px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(var(--wb-edge-rgb), .35); border-radius: 4px; color: var(--wb-cyan); font: 600 10px/1 var(--wb-mono); background: rgba(var(--wb-accent-deep-rgb), .4); }
.pso-wf-aux[open] .pso-wf-auxplus, .pso-wf-skilldocs[open] .pso-wf-auxplus { transform: rotate(45deg); }
.pso-wf-aux summary strong, .pso-wf-skilldocs summary strong { font-size: 9.6px; line-height: 1.45; font-weight: 650; color: var(--wb-ink-2); }
.pso-wf-aux summary:hover strong, .pso-wf-skilldocs summary:hover strong { color: var(--wb-cyan); }
.pso-wf-auxcount { padding: 0 5px; border-radius: 999px; background: rgba(var(--wb-surface-rgb), .3); color: var(--wb-ink-2); font: 600 8px/1.55 var(--wb-mono); }
.pso-wf-aux summary small, .pso-wf-skilldocs summary small { margin-left: auto; font-size: 8.3px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wf-auxbody { padding: 4px 0 6px; border-top: 1px solid rgba(var(--wb-edge-rgb), .18); }
.pso-wf-skillcards { display: flex; flex-direction: column; gap: 5px; }
.pso-wf-skillcard { padding: 7px 9px 8px; border: 1px solid rgba(var(--wb-edge-rgb), .3); border-left: 2px solid var(--wb-cyan); border-radius: 7px; background: linear-gradient(105deg, rgba(var(--wb-surface-rgb), .58), rgba(var(--wb-deep-rgb), .48)); }
.pso-wf-skillcardhead { display: flex; align-items: center; gap: 6px; min-width: 0; }
.pso-wf-skillname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wb-cyan-soft); font: 650 11px/1.45 var(--wb-mono); }
.pso-wf-skillvia { flex: none; padding: 1px 5px; border: 1px solid rgba(var(--wb-violet-rgb), .32); border-radius: 4px; color: #c4c0ff; background: rgba(75,68,145,.25); font: 600 8px/1.45 var(--wb-mono); }
.pso-wf-skillcount { margin-left: auto; flex: none; padding: 1px 5px; border-radius: 4px; color: var(--wb-green); background: rgba(33,112,90,.2); font: 600 8.4px/1.45 var(--wb-mono); }
.pso-wf-skillline p { margin: 0; font-size: 9.3px; line-height: 1.55; color: var(--wb-ink-2); }
.pso-wf-skillresult { margin-top: 5px; padding-top: 5px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .22); }
.pso-wf-skillresult .lbl { color: var(--wb-green); }
.pso-wf-skillresult p { margin: 0; padding: 2px 6px; border: 1px solid rgba(var(--wb-green-rgb), .18); border-radius: 4px; background: rgba(var(--wb-done-bg-rgb), .5); color: #d7f8e9; font-size: 9.3px; line-height: 1.55; }
.pso-wf-skilldocs { margin-top: 7px; padding: 0 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .3); border-radius: 7px; background: rgba(var(--wb-deep-rgb), .4); }
.pso-wf-skilldocs summary small { margin-left: 0; flex-basis: 100%; padding-left: 21px; }
.pso-wf-skilldocs[open] summary { border-bottom: 1px solid rgba(var(--wb-edge-rgb), .2); }
.pso-wf-skilldocs .pso-wf-skillwrap { padding: 7px 0 8px; }
.pso-wf-skillevidence .pso-wf-noitem { margin-bottom: 0; }
.pso-wf-skill i { font-style: normal; padding: 0 3px; border: 1px solid rgba(var(--wb-amber-rgb), .24); border-radius: 3px; background: rgba(var(--wb-amber-rgb), .07); color: var(--wb-amber); font: 600 7.6px/1.45 var(--wb-mono); }
.pso-wf-skill.is-principle { border-color: rgba(var(--wb-violet-rgb), .34); background: rgba(var(--wb-violet-rgb), .07); }
.pso-wf-skill.is-principle b { color: rgb(var(--wb-violet-rgb)); }
.pso-wf-skill.is-principle i { border-color: rgba(var(--wb-violet-rgb), .28); background: rgba(var(--wb-violet-rgb), .08); color: rgb(var(--wb-violet-rgb)); }
.pso-wf-skill.is-failed { border-color: rgba(var(--wb-red-rgb), .36); background: rgba(var(--wb-red-rgb), .07); }
.pso-wf-skill.is-failed b { color: var(--wb-red); }
.pso-wf-skill.is-failed i { border-color: rgba(var(--wb-red-rgb), .3); background: rgba(var(--wb-red-rgb), .08); color: var(--wb-red); }
.pso-wf-skillfailures { margin-top: 7px; padding: 7px 8px; border: 1px dashed rgba(var(--wb-red-rgb), .34); border-radius: 7px; background: rgba(var(--wb-red-rgb), .045); }
.pso-wf-skillfailureshead { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 7px; }
.pso-wf-skillfailureshead strong { font-size: 9.2px; line-height: 1.45; font-weight: 680; color: var(--wb-red); }
.pso-wf-skillfailureshead small { margin-left: auto; font: 8.2px/1.45 var(--wb-mono); color: var(--wb-ink-3); }
.pso-wf-skillfailuresnote { margin: 3px 0 6px; font-size: 8.8px; line-height: 1.55; color: var(--wb-ink-2); }
.pso-wf-skillfailures .pso-wf-skillwrap { padding: 0; }
.pso-wf > .pso-wf-hero { position: relative; padding-right: 98px; }
.pso-wf-guidebtn, .pso-wf-skinbtn { width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center; padding: 0; border: 1px solid rgba(var(--wb-cyan-rgb), .4); border-radius: 8px; background: linear-gradient(180deg, rgba(var(--wb-accent-deep-rgb), .85), rgba(var(--wb-surface-rgb), .9)); color: var(--wb-cyan-soft); cursor: pointer; box-shadow: inset 0 1px 0 rgba(var(--wb-highlight-rgb), .12), 0 5px 14px rgba(var(--wb-shadow-rgb), .25); transition: transform .14s ease, border-color .14s ease, color .14s ease, box-shadow .14s ease; }
.pso-wf-guidebtn svg, .pso-wf-skinbtn svg { width: 19px; height: 19px; display: block; }
.pso-wf-guidebtn:hover, .pso-wf-skinbtn:hover { color: #fff; border-color: var(--wb-cyan); transform: translateY(-1px); box-shadow: 0 0 0 3px rgba(var(--wb-cyan-rgb), .1), 0 6px 16px rgba(var(--wb-shadow-rgb), .32); }
.pso-wf-guidebtn[aria-expanded="true"], .pso-wf-skinbtn[aria-expanded="true"] { color: #ffe1a6; border-color: rgba(var(--wb-amber-rgb), .65); background: rgba(86,59,22,.72); }
.pso-wf-guidebtn:focus-visible, .pso-wf-skinbtn:focus-visible { outline: 2px solid var(--wb-cyan); outline-offset: 2px; }
.pso-wf-guide-scrim { position: absolute; inset: 0; z-index: 30; padding: 0; border: 0; background: radial-gradient(ellipse at 18% 42%, rgba(var(--wb-deep-rgb), .16), rgba(var(--wb-deep-rgb), .52)); cursor: default; }
.pso-wf-guide { position: absolute; z-index: 35; top: 12px; right: 12px; bottom: 12px; width: min(1040px, calc(100% - 24px)); display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--wb-edge-bright); border-radius: 15px; background: var(--wb-surface); color: var(--wb-ink); font-family: var(--wb-sans); box-shadow: -24px 0 70px rgba(var(--wb-shadow-rgb), .72), inset 0 1px 0 rgba(var(--wb-highlight-rgb), .14); animation: pso-wf-guide-in .2s ease-out; }
@keyframes pso-wf-guide-in { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
.pso-wf-guidehead { flex: none; display: flex; align-items: center; gap: 9px; min-height: 48px; padding: 8px 11px 8px 14px; border-bottom: 1px solid rgba(var(--wb-edge-rgb), .32); background: radial-gradient(420px 100px at 12% 0%, rgba(var(--wb-surface-rgb), .2), transparent 75%), linear-gradient(90deg, var(--wb-surface-3), var(--wb-surface-2)); }
.pso-wf-guidehead-icon { flex: none; width: 29px; height: 29px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid rgba(var(--wb-cyan-rgb), .34); border-radius: 8px; color: var(--wb-cyan); background: rgba(var(--wb-accent-deep-rgb), .22); }
.pso-wf-guidehead-icon svg { width: 17px; height: 17px; }
.pso-wf-guidehead-copy { flex: 1 1 auto; min-width: 0; display: flex; align-items: baseline; gap: 8px; }
.pso-wf-guidehead-copy strong { flex: none; font-size: 13px; line-height: 1.4; font-weight: 720; letter-spacing: .03em; color: var(--wb-ink-bright); }
.pso-wf-guidehead-copy small { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9px; color: var(--wb-ink-3); }
.pso-wf-guideclose { flex: none; width: 27px; height: 27px; display: inline-flex; align-items: center; justify-content: center; padding: 0; border: 1px solid rgba(var(--wb-edge-rgb), .34); border-radius: 7px; background: rgba(var(--wb-deep-rgb), .6); color: var(--wb-ink-2); font: 400 17px/1 var(--wb-sans); cursor: pointer; }
.pso-wf-guideclose:hover { color: #fff; border-color: rgba(var(--wb-cyan-rgb), .6); }
.pso-wf-guideclose:focus-visible { outline: 2px solid var(--wb-cyan); outline-offset: 2px; }
.pso-wf-guidebody { position: relative; flex: 1 1 auto; min-height: 0; display: flex; background: var(--wb-guide-bg); }
.pso-wf-guideframe { flex: 1 1 auto; display: block; width: 100%; height: 100%; min-height: 0; border: 0; background: var(--wb-guide-bg); }
.pso-wf-guidemsg { flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 28px; text-align: center; font-size: 12px; line-height: 1.6; color: var(--wb-ink-2); background: radial-gradient(460px 260px at 25% 0%, rgba(var(--wb-surface-rgb), .18), transparent 72%), linear-gradient(180deg, var(--wb-surface-2), var(--wb-surface-deep)); }
.pso-wf-guidemsg.is-error { color: #ffd9d9; }
.pso-wf-guidemsg button { padding: 5px 13px; border: 1px solid rgba(var(--wb-cyan-rgb), .42); border-radius: 6px; background: rgba(var(--wb-accent-deep-rgb), .24); color: var(--wb-cyan); font: inherit; cursor: pointer; }
.pso-wf-guidemsg button:hover { border-color: var(--wb-cyan); color: #fff; }
.pso-wf-hero-actions { position: absolute; z-index: 40; top: 12px; right: 13px; display: flex; align-items: center; gap: 6px; }
.pso-wf.is-detail-open .pso-wf-hero-actions { z-index: 1; }
.pso-wf-skinbtn { flex: none; }
.pso-wf-skin-dismiss { position: absolute; inset: 0; z-index: 30; padding: 0; border: 0; background: rgba(1, 8, 18, .22); cursor: default; }
.pso-wf-skinmenu { position: absolute; z-index: 45; top: 65px; right: 30px; width: 312px; padding: 10px; border: 1px solid var(--wb-edge-bright); border-radius: 12px; background: radial-gradient(260px 120px at 88% 0%, rgba(var(--wb-glow-rgb), .18), transparent 74%), linear-gradient(180deg, var(--wb-surface-2), var(--wb-surface-deep)); box-shadow: 0 18px 46px rgba(0, 4, 12, .55), inset 0 1px 0 rgba(var(--wb-highlight-rgb), .14); }
.pso-wf-skinmenuhead { display: flex; flex-direction: column; gap: 2px; padding: 1px 3px 9px; }
.pso-wf-skinmenuhead strong { font-size: 11.5px; line-height: 1.45; font-weight: 700; color: var(--wb-ink-bright); letter-spacing: .02em; }
.pso-wf-skinmenuhead small { font-size: 9px; line-height: 1.45; color: var(--wb-ink-3); }
.pso-wf-skinoptions { display: flex; flex-direction: column; gap: 5px; }
.pso-wf-skinoption { display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px 8px; margin: 0; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-radius: 8px; background: rgba(var(--wb-surface-rgb), .55); color: var(--wb-ink-2); font-family: var(--wb-sans); text-align: left; cursor: pointer; transition: border-color .14s ease, background .14s ease, transform .14s ease; }
.pso-wf-skinoption:hover { border-color: var(--wb-cyan); background: rgba(var(--wb-accent-deep-rgb), .34); transform: translateX(-1px); }
.pso-wf-skinoption.is-selected { border-color: rgba(var(--wb-amber-rgb), .66); background: linear-gradient(90deg, rgba(var(--wb-amber-rgb), .15), rgba(var(--wb-surface-rgb), .55)); box-shadow: inset 2px 0 0 var(--wb-amber); }
.pso-wf-skinoption:focus-visible { outline: 2px solid var(--wb-cyan); outline-offset: 1px; }
.pso-wf-skinswatch { position: relative; flex: none; width: 38px; height: 34px; overflow: hidden; border: 1px solid rgba(var(--wb-highlight-rgb), .28); border-radius: 7px; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .22); }
.pso-wf-skinswatch i { position: absolute; left: 6px; bottom: 6px; width: 13px; height: 5px; border-radius: 999px; box-shadow: 0 0 7px rgba(255, 255, 255, .25); }
.pso-wf-skinswatch b { position: absolute; right: 6px; top: 6px; width: 9px; height: 9px; border-radius: 50%; box-shadow: 0 0 0 2px rgba(5, 18, 32, .68); }
.pso-wf-skinoptioncopy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.pso-wf-skinoptioncopy strong { font-size: 10.6px; line-height: 1.45; font-weight: 680; color: var(--wb-ink-bright); letter-spacing: .015em; }
.pso-wf-skinoptioncopy small { font-size: 8.7px; line-height: 1.45; color: var(--wb-ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pso-wf-skincheck { flex: none; width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; color: var(--wb-amber); background: rgba(var(--wb-amber-rgb), .14); border: 1px solid rgba(var(--wb-amber-rgb), .38); font: 700 9px/1 var(--wb-mono); }
.pso-wf-presetref { padding: 0; }
.pso-wf-presetgroup { margin-top: 7px; }
.pso-wf-presetgrouphead { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 2px 4px; }
.pso-wf-presetgrouphead strong { font-size: 9.8px; line-height: 1.45; font-weight: 680; color: var(--wb-cyan-soft); letter-spacing: .02em; }
.pso-wf-presetgrouphead small { font-size: 8.3px; line-height: 1.4; color: var(--wb-ink-3); white-space: nowrap; }
.pso-wf-presetlist { display: flex; flex-direction: column; gap: 4px; }
.pso-wf-preset { padding: 6px 8px 7px 9px; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-left: 2px solid rgba(var(--wb-edge-rgb), .48); border-radius: 7px; background: rgba(var(--wb-surface-rgb), .48); }
.pso-wf-preset.is-current { border-color: rgba(var(--wb-amber-rgb), .62); border-left-color: var(--wb-amber); background: linear-gradient(95deg, rgba(var(--wb-amber-rgb), .14), rgba(var(--wb-surface-rgb), .5) 72%); box-shadow: 0 0 0 2px rgba(var(--wb-amber-rgb), .05); }
.pso-wf-presethead { display: flex; align-items: center; gap: 6px; min-width: 0; }
.pso-wf-presetid { flex: none; padding: 1px 5px; border: 1px solid rgba(var(--wb-cyan-rgb), .24); border-radius: 4px; background: rgba(var(--wb-accent-deep-rgb), .3); color: var(--wb-cyan-soft); font: 600 8.7px/1.45 var(--wb-mono); }
.pso-wf-preset.is-current .pso-wf-presetid { color: #ffe1a6; border-color: rgba(var(--wb-amber-rgb), .36); background: rgba(105,72,22,.28); }
.pso-wf-presetname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.1px; line-height: 1.45; font-weight: 650; color: var(--wb-ink-bright); }
.pso-wf-presetcurrent { margin-left: auto; flex: none; padding: 1px 6px; border: 1px solid rgba(var(--wb-amber-rgb), .4); border-radius: 999px; color: #ffe0a3; background: rgba(var(--wb-amber-rgb), .12); font-size: 8.2px; line-height: 1.5; font-weight: 650; white-space: nowrap; }
.pso-wf-preset p { margin: 3px 0 0; font-size: 9.1px; line-height: 1.55; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-presetnotes { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
.pso-wf-presetnotes p { margin: 0; padding: 6px 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .27); border-radius: 6px; background: rgba(var(--wb-surface-rgb), .38); font-size: 8.8px; line-height: 1.55; color: var(--wb-ink-2); overflow-wrap: anywhere; }
.pso-wf-presetnotes p.is-model { border-style: solid; border-left: 2px solid var(--wb-cyan); border-radius: 2px 6px 6px 2px; background: rgba(var(--wb-accent-deep-rgb), .16); }
.pso-wf-presetnotes strong { font-weight: 680; color: var(--wb-cyan-soft); }
.pso-wf-drawerfoot { margin-top: 7px; padding-top: 7px; display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .25); font-size: 8.8px; color: var(--wb-ink-3); }
@media (min-width: 1620px) {
  .pso-wf.is-detail-open > .pso-wf-flow .pso-wf-canvas { transform: translateX(-60px) scale(.96); transform-origin: left center; }
}
@media (max-width: 1050px) {
  .pso-wf-hero { grid-template-columns: 1fr auto; }
  .pso-wf-hero-brand { grid-column: 1; } .pso-wf-hero-status { grid-column: 2; grid-row: 1; }
  .pso-wf-hero-request { grid-column: 1 / -1; padding: 9px 0 0; border-left: 0; border-top: 1px solid rgba(var(--wb-edge-rgb), .25); }
}
@media (max-width: 680px) {
  .pso-wf { padding: 12px 11px 10px; }
  .pso-wf-hero { grid-template-columns: 1fr; gap: 9px; padding: 12px 13px; }
  .pso-wf-hero-status { grid-column: 1; grid-row: auto; align-items: flex-start; padding: 0; border-left: 0; }
  .pso-wf-hero-request { padding-top: 8px; }
  .pso-wf-head { flex-direction: column; gap: 8px; } .pso-wf-tools { justify-content: flex-start; }
  .pso-wf-foot { align-items: flex-start; flex-direction: column; gap: 6px; }
  .pso-wf-tip { white-space: normal; }
  .pso-wf-drawer { width: auto; left: 8px; right: 8px; top: 8px; bottom: 8px; max-width: none; padding: 13px 13px 10px; }
  .pso-wf-guide { width: calc(100% - 16px); left: 8px; right: 8px; top: 8px; bottom: 8px; border-radius: 11px; }
  .pso-wf-guidehead-copy small { display: none; }
  .pso-wf > .pso-wf-hero { padding-right: 92px; }
  .pso-wf-skinmenu { top: 62px; right: 24px; width: min(312px, calc(100% - 48px)); }
  .pso-wf-presetgrouphead { flex-wrap: wrap; gap: 1px 6px; }
  .pso-wf-presetname { white-space: normal; }
  .pso-wf-methodhead { flex-wrap: wrap; }
  .pso-wf-methodstate { margin-left: 32px; }
  .pso-wf-methodoverview { grid-template-columns: minmax(0, 1fr); }
  .pso-wf-methodtile { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .pso-wf-methodtile strong { margin-top: 0; white-space: normal; text-align: right; }
  .pso-wf-measurefields { grid-template-columns: minmax(0, 1fr); }
  .pso-wf-discussion-head { padding: 13px 12px; gap: 10px; }
  .pso-wf-discussion-icon { width: 36px; height: 36px; }
  .pso-wf-discussion-copy h2 { font-size: 18px; }
}

@media (prefers-reduced-motion: reduce) {
  .pso-wf-guide { animation: none !important; }
  .pso-wb-status-dot, .pso-wb-vdot { animation: none !important; }
  .pso-wb-refresh { transition: none; }
}
.pso-wf-viewtoggle { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border: 1px solid rgba(var(--wb-edge-rgb), .32); border-radius: 7px; background: rgba(var(--wb-deep-rgb), .58); }
.pso-wf-viewbtn { height: 22px; padding: 0 8px; border: 0; border-radius: 5px; background: transparent; color: var(--wb-ink-3); font: 600 9.5px/1 var(--wb-sans); cursor: pointer; white-space: nowrap; }
.pso-wf-viewbtn:hover { color: var(--wb-ink); }
.pso-wf-viewbtn.is-selected { background: rgba(var(--wb-accent-deep-rgb), .66); color: var(--wb-cyan); box-shadow: inset 0 0 0 1px rgba(var(--wb-cyan-rgb), .24); }
.pso-tpl-canvas .pso-wf-node { padding: 11px 12px 10px; }
.pso-tpl-canvas .pso-wf-node.is-active { border-color: rgba(var(--wb-amber-rgb), .74); }
.pso-tpl-loop-label { position: absolute; z-index: 4; transform: translateX(-50%); padding: 3px 10px; border: 1px solid rgba(var(--wb-amber-rgb), .38); border-radius: 999px; background: rgba(36, 29, 19, .97); color: #ffe0a6; font-size: 9px; line-height: 1.45; white-space: nowrap; box-shadow: 0 4px 15px rgba(var(--wb-shadow-rgb), .4); }
.pso-tpl-rail { position: absolute; left: 12px; right: 12px; z-index: 3; display: flex; flex-direction: column; gap: 7px; padding: 10px 12px 11px; border: 1px solid rgba(var(--wb-edge-rgb), .32); border-radius: 10px; background: linear-gradient(180deg, rgba(var(--wb-surface-rgb), .72), rgba(var(--wb-deep-rgb), .65)); box-shadow: inset 0 1px 0 rgba(var(--wb-highlight-rgb), .055), 0 10px 24px rgba(var(--wb-shadow-rgb), .2); }
.pso-tpl-railhead { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; }
.pso-tpl-railtitle { display: flex; align-items: center; gap: 7px; min-width: 0; font-size: 10.5px; line-height: 1.35; font-weight: 720; letter-spacing: .02em; color: var(--wb-ink-bright); }
.pso-tpl-railtitle::before { content: ""; flex: none; width: 14px; height: 1px; background: currentColor; opacity: .65; }
.pso-tpl-railtag { flex: none; padding: 1px 6px; border: 1px solid rgba(var(--tone-rgb, var(--wb-cyan-rgb)), .34); border-radius: 999px; background: rgba(var(--tone-rgb, var(--wb-cyan-rgb)), .07); color: rgb(var(--tone-rgb, var(--wb-cyan-rgb))); font: 600 8.2px/1.5 var(--wb-sans); white-space: nowrap; }
.pso-tpl-tone.is-violet { --tone-rgb: var(--wb-violet-rgb); } .pso-tpl-tone.is-green { --tone-rgb: var(--wb-green-rgb); } .pso-tpl-tone.is-amber { --tone-rgb: var(--wb-amber-rgb); } .pso-tpl-tone.is-red { --tone-rgb: var(--wb-red-rgb); } .pso-tpl-tone.is-cyan { --tone-rgb: var(--wb-cyan-rgb); } .pso-tpl-tone.is-neutral { --tone-rgb: var(--wb-edge-rgb); }
.pso-tpl-cmp { display: grid; grid-template-columns: minmax(0, 1fr) 238px minmax(0, 1fr); gap: 12px; align-items: stretch; }
.pso-tpl-evcard { --tone-rgb: var(--wb-cyan-rgb); display: flex; flex-direction: column; justify-content: center; min-width: 0; padding: 8px 11px 8px 12px; border: 1px solid rgba(var(--tone-rgb), .26); border-left: 3px solid rgb(var(--tone-rgb)); border-radius: 7px; background: linear-gradient(90deg, rgba(var(--tone-rgb), .085), rgba(var(--wb-surface-rgb), .28) 72%); }
.pso-tpl-evlabel { font-size: 8.9px; line-height: 1.45; font-weight: 620; color: rgb(var(--tone-rgb)); }
.pso-tpl-evvalue { margin-top: 2px; font-family: var(--wb-display); font-size: 19px; line-height: 1.22; font-weight: 780; color: var(--wb-ink-bright); overflow-wrap: anywhere; }
.pso-tpl-evmeta { margin-top: 3px; font-size: 8.8px; line-height: 1.48; color: var(--wb-ink-3); overflow-wrap: anywhere; }
.pso-tpl-bridge { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; min-width: 0; padding: 3px 5px; text-align: center; }
.pso-tpl-bridgearrow { color: var(--wb-amber); font: 700 17px/1 var(--wb-mono); letter-spacing: -.06em; }
.pso-tpl-bridge strong { font-size: 10.2px; line-height: 1.45; font-weight: 680; color: var(--wb-ink-bright); }
.pso-tpl-bridge small { max-width: 218px; font-size: 8.6px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-tpl-verdict { --tone-rgb: var(--wb-green-rgb); display: inline-flex; align-items: center; margin-top: 2px; padding: 2px 8px; border: 1px solid rgba(var(--tone-rgb), .34); border-radius: 999px; background: rgba(var(--tone-rgb), .09); color: rgb(var(--tone-rgb)); font: 700 9px/1.5 var(--wb-mono); white-space: nowrap; }
.pso-tpl-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
.pso-tpl-branchcard { padding: 8px 10px 9px; border: 1px dashed rgba(var(--tone-rgb), .42); border-radius: 8px; background: linear-gradient(110deg, rgba(var(--tone-rgb), .085), rgba(var(--wb-surface-rgb), .3)); }
.pso-tpl-cardhead { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 7px; }
.pso-tpl-badge { flex: none; padding: 1px 6px; border: 1px solid rgba(var(--tone-rgb), .4); border-radius: 4px; background: rgba(var(--tone-rgb), .09); color: rgb(var(--tone-rgb)); font: 650 8.2px/1.5 var(--wb-mono); }
.pso-tpl-cardtitle { font-size: 10.7px; line-height: 1.4; font-weight: 700; color: var(--wb-ink-bright); }
.pso-tpl-cardbody { margin-top: 4px; font-size: 9.2px; line-height: 1.58; color: var(--wb-ink-2); }
.pso-tpl-cardchips { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
.pso-tpl-cardchips span { padding: 1px 5px; border: 1px solid rgba(var(--tone-rgb), .22); border-radius: 3px; background: rgba(var(--wb-deep-rgb), .4); color: var(--wb-ink-2); font: 600 8px/1.5 var(--wb-mono); }
.pso-tpl-cardnote { margin-top: 4px; font-size: 8.6px; line-height: 1.5; color: var(--wb-ink-3); }
.pso-tpl-detail { min-width: 0; }
.pso-tpl-source { margin-top: 9px; padding: 6px 8px; border: 1px dashed rgba(var(--wb-cyan-rgb), .32); border-radius: 6px; background: rgba(var(--wb-accent-deep-rgb), .18); color: var(--wb-cyan-soft); font-size: 8.9px; line-height: 1.55; }
.pso-tpl-summary { padding: 8px 9px; border: 1px solid rgba(var(--wb-edge-rgb), .23); border-left: 3px solid var(--wb-cyan); border-radius: 6px 8px 8px 6px; background: rgba(var(--wb-surface-rgb), .42); color: var(--wb-ink); font-size: 10.2px; line-height: 1.66; }
.pso-tpl-actions { display: flex; flex-direction: column; gap: 4px; margin: 7px 0 0; padding-left: 17px; color: var(--wb-ink-2); font-size: 9.4px; line-height: 1.62; }
.pso-tpl-actions li::marker { color: var(--wb-cyan); }
.pso-tpl-obswrap { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.pso-tpl-more { margin-bottom: 2px; color: var(--wb-ink-3); font-size: 8.7px; line-height: 1.5; }
.pso-tpl-portfoliowrap { margin-top: 8px; border: 1px solid rgba(var(--wb-edge-rgb), .24); border-radius: 7px; background: rgba(var(--wb-deep-rgb), .26); }
.pso-tpl-portfoliowrap > summary { padding: 7px 9px; cursor: pointer; color: var(--wb-cyan-soft); font-size: 9.5px; font-weight: 650; }
.pso-tpl-portfoliowrap[open] > summary { border-bottom: 1px solid rgba(var(--wb-edge-rgb), .22); }
.pso-tpl-guidewrap { margin-top: 8px; border: 1px dashed rgba(var(--wb-edge-rgb), .26); border-radius: 6px; background: rgba(var(--wb-deep-rgb), .24); }
.pso-tpl-guidewrap summary { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; cursor: pointer; color: var(--wb-ink-2); font-size: 9.2px; list-style: none; }
.pso-tpl-guidewrap summary::-webkit-details-marker { display: none; }
.pso-tpl-guidewrap summary strong { font-weight: 650; color: var(--wb-ink); }
.pso-tpl-guidewrap summary span { color: var(--wb-amber); font-size: 8.4px; }
.pso-tpl-guide { display: flex; flex-direction: column; gap: 5px; padding: 0 8px 8px; }
.pso-tpl-guideitem { display: grid; grid-template-columns: 104px minmax(0, 1fr); gap: 2px 8px; padding: 5px 6px; border-left: 2px solid rgba(var(--wb-edge-rgb), .55); background: rgba(var(--wb-surface-rgb), .24); }
.pso-tpl-guideitem span { color: var(--wb-ink-3); font-size: 8.6px; line-height: 1.5; }
.pso-tpl-guideitem strong { color: var(--wb-ink-2); font-size: 9px; font-weight: 620; line-height: 1.5; overflow-wrap: anywhere; }
.pso-tpl-guideitem small { grid-column: 2; color: var(--wb-ink-3); font-size: 8.3px; line-height: 1.45; overflow-wrap: anywhere; }
.pso-tpl-skills { display: flex; flex-direction: column; gap: 5px; }
.pso-tpl-skill { display: grid; grid-template-columns: minmax(0, auto) auto; align-items: center; justify-content: space-between; gap: 3px 8px; padding: 6px 8px; border: 1px solid rgba(var(--wb-edge-rgb), .22); border-radius: 6px; background: rgba(var(--wb-surface-rgb), .36); }
.pso-tpl-skill code { justify-self: start; padding: 1px 5px; border: 1px solid rgba(var(--wb-cyan-rgb), .22); border-radius: 4px; background: rgba(var(--wb-accent-deep-rgb), .22); color: var(--wb-cyan-soft); font: 600 9px/1.55 var(--wb-mono); overflow-wrap: anywhere; }
.pso-tpl-skill .role { padding: 1px 6px; border: 1px solid rgba(var(--wb-violet-rgb), .28); border-radius: 999px; background: rgba(var(--wb-violet-rgb), .07); color: rgb(var(--wb-violet-rgb)); font: 600 8.1px/1.5 var(--wb-sans); white-space: nowrap; }
.pso-tpl-skill p { grid-column: 1 / -1; color: var(--wb-ink-2); font-size: 8.9px; line-height: 1.58; }
.pso-tpl-skill[data-skill-state="invoked"] .role { border-color: rgba(var(--wb-green-rgb), .3); background: rgba(var(--wb-green-rgb), .08); color: var(--wb-green); }
.pso-tpl-skill[data-skill-state="failed"] .role { border-color: rgba(var(--wb-red-rgb), .3); background: rgba(var(--wb-red-rgb), .08); color: var(--wb-red); }
.pso-tpl-principles { display: flex; flex-direction: column; gap: 6px; }
.pso-tpl-principle { padding: 8px 9px; border: 1px solid rgba(var(--wb-violet-rgb), .24); border-left: 3px solid rgb(var(--wb-violet-rgb)); border-radius: 6px 8px 8px 6px; background: linear-gradient(90deg, rgba(var(--wb-violet-rgb), .065), rgba(var(--wb-surface-rgb), .3)); }
.pso-tpl-phead { display: flex; align-items: center; flex-wrap: wrap; gap: 3px 6px; }
.pso-tpl-pname { color: rgb(var(--wb-violet-rgb)); font: 700 10.2px/1.45 var(--wb-mono); }
.pso-tpl-pzh { color: var(--wb-ink-3); font-size: 8.8px; line-height: 1.45; }
.pso-tpl-pstate { margin-left: auto; padding: 1px 6px; border: 1px solid transparent; border-radius: 999px; font: 600 8.1px/1.5 var(--wb-sans); white-space: nowrap; }
.pso-tpl-pstate.is-evidence { border-color: rgba(var(--wb-green-rgb), .3); background: rgba(var(--wb-green-rgb), .08); color: var(--wb-green); }
.pso-tpl-pstate.is-stated { border-color: rgba(var(--wb-cyan-rgb), .3); background: rgba(var(--wb-cyan-rgb), .08); color: var(--wb-cyan); }
.pso-tpl-pstate.is-read { border-color: rgba(var(--wb-violet-rgb), .3); background: rgba(var(--wb-violet-rgb), .08); color: rgb(var(--wb-violet-rgb)); }
.pso-tpl-pstate.is-required { border-color: rgba(var(--wb-amber-rgb), .3); background: rgba(var(--wb-amber-rgb), .08); color: var(--wb-amber); }
.pso-tpl-pclaim { margin-top: 4px; color: var(--wb-ink); font-size: 9.6px; line-height: 1.62; }
.pso-tpl-pproof, .pso-tpl-pexpect { margin-top: 4px; padding-top: 4px; border-top: 1px dashed rgba(var(--wb-edge-rgb), .22); color: var(--wb-ink-2); font-size: 8.8px; line-height: 1.55; }
.pso-tpl-pproof b { margin-right: 4px; color: var(--wb-green); font-weight: 620; }
.pso-tpl-pexpect b { margin-right: 4px; color: var(--wb-amber); font-weight: 620; }

/* ===== Daylight overrides. The palette above flips every token-driven surface;
   these rules undo the literals that were tuned for the dark skins only. ===== */
.pso-wb[data-skin="daylight"] .pso-wf-scrim { background: radial-gradient(ellipse at 25% 45%, rgba(var(--wb-shadow-rgb), .05), rgba(var(--wb-shadow-rgb), .26)); }
.pso-wb[data-skin="daylight"] .pso-wf-guide-scrim { background: radial-gradient(ellipse at 18% 42%, rgba(var(--wb-shadow-rgb), .08), rgba(var(--wb-shadow-rgb), .3)); }
.pso-wb[data-skin="daylight"] .pso-wf-skin-dismiss { background: rgba(var(--wb-shadow-rgb), .14); }

/* Workbench modules. */
.pso-wb[data-skin="daylight"] .pso-wb-requestbar { --wb-edge: #c3b18a; --wb-fill: linear-gradient(90deg, #fbf6ea 0%, #f8f1e1 48%, #f3ead7 100%); filter: drop-shadow(0 8px 18px rgba(var(--wb-shadow-rgb), .14)); }
.pso-wb[data-skin="daylight"] .pso-wb-requestbar .pso-wb-reqmeta,
.pso-wb[data-skin="daylight"] .pso-wb-requestbar .pso-wb-requtility { border-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-runstatic { background: linear-gradient(180deg, #fffaf0 0%, #f3ead6 100%); border-color: rgba(var(--wb-cyan-rgb), .32); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7); }
.pso-wb[data-skin="daylight"] .pso-wb-runstaticdot { box-shadow: 0 0 0 2px rgba(var(--wb-cyan-rgb), .14); }
.pso-wb[data-skin="daylight"] .pso-wb-status-dot { box-shadow: 0 0 0 3px rgba(var(--wb-green-rgb), .16), 0 0 6px rgba(var(--wb-green-rgb), .3); }
.pso-wb[data-skin="daylight"] .pso-wb-status-scanning .pso-wb-status-dot { box-shadow: 0 0 6px rgba(var(--wb-amber-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-status-error .pso-wb-status-dot { box-shadow: 0 0 0 3px rgba(var(--wb-red-rgb), .14), 0 0 6px rgba(var(--wb-red-rgb), .3); }
.pso-wb[data-skin="daylight"] .pso-wb-autodot { box-shadow: 0 0 5px rgba(var(--wb-green-rgb), .4); }
.pso-wb[data-skin="daylight"] .pso-wb-reqproject-dot { box-shadow: 0 0 0 2px rgba(var(--wb-cyan-rgb), .14); }
.pso-wb[data-skin="daylight"] .pso-wb-refresh { --wb-edge: #b9a884; --wb-fill: linear-gradient(180deg, #fffaf0 0%, #f1e7d2 100%); }
.pso-wb[data-skin="daylight"] .pso-wb-refresh:hover:not(:disabled) { color: var(--wb-ink-bright); }
.pso-wb[data-skin="daylight"] .pso-wb-empty { --wb-edge: #c3b18a; --wb-fill: linear-gradient(180deg, #fcf7eb 0%, #f3ead7 100%); }
.pso-wb[data-skin="daylight"] .pso-wb-emptyicon,
.pso-wb[data-skin="daylight"] .pso-wb-doc-cyan,
.pso-wb[data-skin="daylight"] .pso-wb-doc-running,
.pso-wb[data-skin="daylight"] .pso-wb-doc-ended,
.pso-wb[data-skin="daylight"] .pso-wb-doc-review,
.pso-wb[data-skin="daylight"] .pso-wb-arrow-out { filter: drop-shadow(0 1px 1px rgba(var(--wb-shadow-rgb), .18)); }
.pso-wb[data-skin="daylight"] .pso-wb-side { --wb-edge: #c3b18a; --wb-fill: linear-gradient(180deg, #fbf6ea 0%, #f3ead7 100%); filter: drop-shadow(0 6px 14px rgba(var(--wb-shadow-rgb), .12)); }
.pso-wb[data-skin="daylight"] .pso-wb-emptybody,
.pso-wb[data-skin="daylight"] .pso-wb-emptyid { color: var(--wb-ink-2); }
.pso-wb[data-skin="daylight"] .pso-wb-emptytitle,
.pso-wb[data-skin="daylight"] .pso-wb-sidetitle,
.pso-wb[data-skin="daylight"] .pso-wb-h3,
.pso-wb[data-skin="daylight"] .pso-wb-cell-title,
.pso-wb[data-skin="daylight"] .pso-wb-supporttitle { color: var(--wb-ink-bright); }
.pso-wb[data-skin="daylight"] .pso-wb-preview { background: #f8f1e1; border-color: rgba(var(--wb-edge-rgb), .34); }
.pso-wb[data-skin="daylight"] .pso-wb-requestbar .pso-wb-preview { background: linear-gradient(90deg, #f3ead7 0%, #faf4e6 100%); border-color: rgba(var(--wb-edge-rgb), .32); }
.pso-wb[data-skin="daylight"] .pso-wb-vstatus-running { background: rgba(var(--wb-cyan-rgb), .1); border-color: rgba(var(--wb-cyan-rgb), .4); }
.pso-wb[data-skin="daylight"] .pso-wb-vstatus-ended { background: rgba(var(--wb-green-rgb), .1); border-color: rgba(var(--wb-green-rgb), .4); }
.pso-wb[data-skin="daylight"] .pso-wb-vstatus-review { background: rgba(var(--wb-amber-rgb), .1); border-color: rgba(var(--wb-amber-rgb), .42); }
.pso-wb[data-skin="daylight"] .pso-wb-vstatus-idle { background: rgba(var(--wb-edge-rgb), .08); border-color: rgba(var(--wb-edge-rgb), .3); }
.pso-wb[data-skin="daylight"] .pso-wb-console { --wb-edge: #c3b18a; --wb-fill: linear-gradient(180deg, #fcf7eb 0%, #f4ebd8 100%); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .7); }
.pso-wb[data-skin="daylight"] .pso-wb-delegate,
.pso-wb[data-skin="daylight"] .pso-wb-review { border-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-hit { --wb-edge: #b8892f; --wb-fill: linear-gradient(180deg, #fdf3d8 0%, #f6e4b8 100%); color: #4a3208; filter: drop-shadow(0 3px 6px rgba(var(--wb-shadow-rgb), .12)); }
.pso-wb[data-skin="daylight"] .pso-wb-hit.is-fallback { --wb-edge: var(--wb-cyan); --wb-fill: linear-gradient(180deg, #e8f4f2 0%, #cfe7e4 100%); color: #0a3f4c; filter: drop-shadow(0 3px 6px rgba(var(--wb-shadow-rgb), .12)); }
.pso-wb[data-skin="daylight"] .pso-wb-hitmeta { border-top-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-hitcount { color: var(--wb-amber); }
.pso-wb[data-skin="daylight"] .pso-wb-hitempty { border-color: rgba(var(--wb-edge-rgb), .38); background: rgba(var(--wb-deep-rgb), .5); }
.pso-wb[data-skin="daylight"] .pso-wb-rootmark { box-shadow: 0 0 0 2px rgba(31, 95, 150, .16); }
.pso-wb[data-skin="daylight"] .pso-wb-rootrow.is-off .pso-wb-rootmark { background: rgba(31, 95, 150, .14); box-shadow: inset 0 0 0 1px rgba(31, 95, 150, .5); }
.pso-wb[data-skin="daylight"] .pso-wb-archbox { box-shadow: 0 0 0 1px rgba(180, 120, 20, .6), 0 3px 8px rgba(var(--wb-shadow-rgb), .18); }
.pso-wb[data-skin="daylight"] .pso-wb-arch.is-off .pso-wb-archbox { background: rgba(var(--wb-amber-rgb), .12); box-shadow: inset 0 0 0 1px rgba(var(--wb-amber-rgb), .4); }
.pso-wb[data-skin="daylight"] .pso-wb-arena-cell { background: rgba(var(--wb-edge-rgb), .16); box-shadow: inset 0 0 0 1px rgba(var(--wb-edge-rgb), .28); }
.pso-wb[data-skin="daylight"] .pso-wb-leaf.is-on .pso-wb-arena-cell { background: linear-gradient(180deg, #2c8ea3 0%, #0b6880 100%); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .5), 0 2px 6px rgba(11, 104, 128, .25); }
.pso-wb[data-skin="daylight"] .pso-wb-swarm circle { fill: #fbf6ea; stroke: #1f5f96; }
.pso-wb[data-skin="daylight"] .pso-wb-leaf.is-on .pso-wb-swarm line { stroke: rgba(var(--wb-cyan-rgb), .7); }
.pso-wb[data-skin="daylight"] .pso-wb-leaf.is-on .pso-wb-swarm circle { fill: rgba(var(--wb-cyan-rgb), .2); filter: none; }
.pso-wb[data-skin="daylight"] .pso-wb-plan { border-top-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-interrogate { --wb-edge: rgba(var(--wb-amber-rgb), .6); --wb-fill: linear-gradient(180deg, #fdf3d8 0%, #f7e8c4 100%); }
.pso-wb[data-skin="daylight"] .pso-wb-bar-track { background: rgba(var(--wb-edge-rgb), .18); }
.pso-wb[data-skin="daylight"] .pso-wb-blocktitle { border-bottom-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-testglyph { color: #fffaf0; }
.pso-wb[data-skin="daylight"] .pso-wb-testglyph.is-muted { background: rgba(var(--wb-edge-rgb), .25); color: var(--wb-ink-3); }
.pso-wb[data-skin="daylight"] .pso-wb-chart { border-bottom-color: rgba(var(--wb-cyan-rgb), .4); background: repeating-linear-gradient(180deg, transparent 0 14px, rgba(var(--wb-edge-rgb), .16) 14px 15px); }
.pso-wb[data-skin="daylight"] .pso-wb-chart-bar.is-zero { background: rgba(var(--wb-edge-rgb), .22); }
.pso-wb[data-skin="daylight"] .pso-wb-strip { border-top-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-cell + .pso-wb-cell { border-color: rgba(var(--wb-edge-rgb), .3); }
.pso-wb[data-skin="daylight"] .pso-wb-cellicon { background: rgba(var(--wb-cyan-rgb), .1); box-shadow: inset 0 0 0 1px rgba(var(--wb-cyan-rgb), .25); }
.pso-wb[data-skin="daylight"] .pso-wb-chipcount { border-color: rgba(var(--wb-amber-rgb), .4); }
.pso-wb[data-skin="daylight"] .pso-wb-projectchip { background: rgba(var(--wb-accent-deep-rgb), .55); border-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-support { border-top-color: rgba(var(--wb-edge-rgb), .35); }
.pso-wb[data-skin="daylight"] .pso-wb-supportlist { border-left-color: rgba(var(--wb-edge-rgb), .3); }
.pso-wb[data-skin="daylight"] .pso-wb-supportitem { --wb-edge: #b8a683; --wb-fill: linear-gradient(180deg, #fbf6ea 0%, #f2e9d4 100%); }
.pso-wb[data-skin="daylight"] .pso-wb-supportitem.is-top { --wb-edge: var(--wb-amber); --wb-fill: linear-gradient(180deg, #fdf3d8 0%, #f6e4b8 100%); color: #4a3208; filter: drop-shadow(0 2px 5px rgba(var(--wb-shadow-rgb), .12)); }
.pso-wb[data-skin="daylight"] .pso-wb-supportitem.is-top .pso-wb-supportcount { color: var(--wb-amber); }
.pso-wb[data-skin="daylight"] .pso-wb-supportitem.is-off { color: var(--wb-ink-3); }

/* Workflow overview, node states and the request rail. */
.pso-wb[data-skin="daylight"] .pso-wf-requests { border-color: rgba(var(--wb-edge-rgb), .4); }
.pso-wb[data-skin="daylight"] .pso-wf-hero-icon { filter: drop-shadow(0 1px 2px rgba(var(--wb-shadow-rgb), .16)); }
.pso-wb[data-skin="daylight"] .pso-wf-vline { background: repeating-linear-gradient(180deg, rgba(var(--wb-edge-rgb), .5) 0 3px, transparent 3px 9px); }
.pso-wb[data-skin="daylight"] .pso-wf-reqchip.is-selected { background: linear-gradient(180deg, #fbeed2, #f4e1b8); color: #4a3208; }
.pso-wb[data-skin="daylight"] .pso-wf-reqchip.is-selected .pso-wf-reqid { color: var(--wb-amber); }
.pso-wb[data-skin="daylight"] .pso-wf-overall { background: rgba(var(--wb-amber-rgb), .1); color: #6f4a0c; }
.pso-wb[data-skin="daylight"] .pso-wf-node.is-active { background: linear-gradient(160deg, #fdf1d2, #faf3e2); }
.pso-wb[data-skin="daylight"] .pso-wf-node.is-error { background: linear-gradient(160deg, #fbe4e2, #f9efdc); }
.pso-wb[data-skin="daylight"] .pso-wf-chip-x.is-green { background: rgba(var(--wb-green-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-chip-x.is-amber { background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-chip-x.is-violet { color: var(--wb-violet); background: rgba(var(--wb-violet-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-feature b { background: linear-gradient(180deg, #fdf1d2, #f7e5bd); color: #5a3c08; }
.pso-wb[data-skin="daylight"] .pso-wf-nowflag { background: #fff4d6; color: #5a3c08; box-shadow: 0 4px 14px rgba(var(--wb-shadow-rgb), .18); }
.pso-wb[data-skin="daylight"] .pso-wf-close:hover { color: var(--wb-ink-bright); }
.pso-wb[data-skin="daylight"] .pso-wf-drawer-icon { background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-drawer-icon.is-done { background: rgba(var(--wb-green-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-drawer-icon.is-error { background: rgba(var(--wb-red-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-statuspill { background: rgba(var(--wb-green-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-statuspill.is-active { color: #6f4a0c; background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-statuspill.is-error { background: rgba(var(--wb-red-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-seccount.is-active { background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-ev.is-active { background: linear-gradient(180deg, rgba(253, 240, 208, .9), rgba(var(--wb-surface-rgb), .8)); }
.pso-wb[data-skin="daylight"] .pso-wf-ev.is-error { background: linear-gradient(180deg, rgba(251, 230, 226, .9), rgba(var(--wb-surface-rgb), .8)); }
.pso-wb[data-skin="daylight"] .pso-wf-ev.is-active .pso-wf-ev-kind { color: #6f4a0c; background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-ev.is-error .pso-wf-ev-kind { color: var(--wb-red); background: rgba(var(--wb-red-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-whysrc .tagx { background: rgba(var(--wb-green-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-whysrc .tagx.is-amber { color: #6f4a0c; background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-delivery { border-left-color: var(--wb-violet); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-dispatch,
.pso-wb[data-skin="daylight"] .pso-wf-action.is-config { background: linear-gradient(105deg, rgba(253, 240, 208, .8), rgba(var(--wb-surface-rgb), .5)); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-error { background: linear-gradient(105deg, rgba(251, 228, 224, .8), rgba(var(--wb-surface-rgb), .5)); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-verify .pso-wf-actionmark { background: rgba(var(--wb-green-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-delivery .pso-wf-actionmark { color: var(--wb-violet); background: rgba(var(--wb-violet-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-dispatch .pso-wf-actionmark,
.pso-wb[data-skin="daylight"] .pso-wf-action.is-config .pso-wf-actionmark { background: rgba(var(--wb-amber-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-error .pso-wf-actionmark { background: rgba(var(--wb-red-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-actionresult p { color: #17402e; }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-error .pso-wf-actionresult p { color: var(--wb-red); background: rgba(var(--wb-red-rgb), .08); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-delivery .pso-wf-actionresult .lbl { color: var(--wb-violet); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-delivery .pso-wf-actionresult p { color: var(--wb-ink); background: rgba(var(--wb-violet-rgb), .06); }
.pso-wb[data-skin="daylight"] .pso-wf-action.is-dispatch .pso-wf-actionresult p,
.pso-wb[data-skin="daylight"] .pso-wf-action.is-config .pso-wf-actionresult p { color: #5a3c08; background: rgba(var(--wb-amber-rgb), .08); }
.pso-wb[data-skin="daylight"] .pso-wf-skillvia { color: var(--wb-violet); background: rgba(var(--wb-violet-rgb), .1); }
.pso-wb[data-skin="daylight"] .pso-wf-skillcount { background: rgba(var(--wb-green-rgb), .12); }
.pso-wb[data-skin="daylight"] .pso-wf-skillresult p { color: #17402e; }

/* Guide buttons, skin menu and template overlays. */
.pso-wb[data-skin="daylight"] .pso-wf-guidebtn:hover,
.pso-wb[data-skin="daylight"] .pso-wf-skinbtn:hover { color: var(--wb-ink-bright); }
.pso-wb[data-skin="daylight"] .pso-wf-guidebtn[aria-expanded="true"],
.pso-wb[data-skin="daylight"] .pso-wf-skinbtn[aria-expanded="true"] { color: #5a3c08; background: #f7e4ba; }
.pso-wb[data-skin="daylight"] .pso-wf-guideclose:hover { color: var(--wb-ink-bright); }
.pso-wb[data-skin="daylight"] .pso-wf-guidemsg.is-error { color: var(--wb-red); }
.pso-wb[data-skin="daylight"] .pso-wf-guidemsg button:hover { color: var(--wb-ink-bright); }
.pso-wb[data-skin="daylight"] .pso-wf-skinmenu { box-shadow: 0 18px 46px rgba(var(--wb-shadow-rgb), .3), inset 0 1px 0 rgba(255, 255, 255, .7); }
.pso-wb[data-skin="daylight"] .pso-wf-skinswatch { border-color: rgba(var(--wb-shadow-rgb), .32); }
.pso-wb[data-skin="daylight"] .pso-wf-preset.is-current .pso-wf-presetid { color: #6f4a0c; background: rgba(var(--wb-amber-rgb), .14); }
.pso-wb[data-skin="daylight"] .pso-wf-presetcurrent { color: #6f4a0c; }
.pso-wb[data-skin="daylight"] .pso-tpl-loop-label { background: #fff4d6; color: #5a3c08; }
.pso-wb[data-skin="daylight"] .pso-wf-methodtile.is-idle .name,
.pso-wb[data-skin="daylight"] .pso-wf-methodtile.is-idle strong,
.pso-wb[data-skin="daylight"] .pso-wf-method.is-idle .pso-wf-methodname strong { color: var(--wb-ink-3); }
.pso-wb[data-skin="daylight"] .pso-wf-method.is-idle .pso-wf-methodmark { color: var(--wb-ink-3); border-color: rgba(var(--wb-edge-rgb), .5); }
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

    function recoverClippedString(raw, key) {
      const marker = '"' + key + '"';
      let from = 0;
      while (from < raw.length) {
        const idx = raw.indexOf(marker, from);
        if (idx === -1) return null;
        let cursor = idx + marker.length;
        while (cursor < raw.length && /\s/.test(raw[cursor])) cursor += 1;
        if (raw[cursor] !== ':') { from = idx + marker.length; continue; }
        cursor += 1;
        while (cursor < raw.length && /\s/.test(raw[cursor])) cursor += 1;
        if (raw[cursor] !== '"') { from = idx + marker.length; continue; }
        cursor += 1;
        let out = '';
        for (; cursor < raw.length; cursor += 1) {
          const ch = raw[cursor];
          if (ch === '\\') {
            if (cursor + 1 >= raw.length) break;
            out += ch + raw[cursor + 1];
            cursor += 1;
          } else if (ch === '"') break;
          else out += ch;
        }
        try { return JSON.parse('"' + out + '"'); } catch (error) {
          return out.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
        }
      }
      return null;
    }

    function parseToolInput(value) {
      const raw = text(value).trim();
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (error) {
        if (raw.charAt(0) !== '{') return {};
        // DSH clips long tool inputs (about 1600 characters) in its read model.
        // Recover complete leading fields or the visible command prefix instead
        // of discarding the whole input just because its JSON tail was cut off.
        const recovered = {};
        const keys = ['description', 'command', 'cmd', 'file_path', 'path', 'pattern', 'query', 'prompt', 'input', 'name'];
        for (let i = 0; i < keys.length; i += 1) {
          const found = recoverClippedString(raw, keys[i]);
          if (found !== null) recovered[keys[i]] = found;
        }
        return recovered;
      }
    }

    const WF_SHELL_READ_COMMANDS = ['awk', 'bat', 'cat', 'head', 'less', 'more', 'nl', 'sed', 'tail'];

    function wfShellSegments(command) {
      const source = typeof command === 'string' ? command : '';
      const segments = [];
      let current = '';
      let quote = '';
      for (let i = 0; i < source.length; i += 1) {
        const ch = source[i];
        if (quote) {
          current += ch;
          if (ch === quote && source[i - 1] !== '\\') quote = '';
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          current += ch;
          continue;
        }
        if ((ch === '&' || ch === '|') && source[i + 1] === ch) {
          segments.push(current);
          current = '';
          i += 1;
          continue;
        }
        if (ch === ';' || ch === '\n' || ch === '|') {
          segments.push(current);
          current = '';
          continue;
        }
        current += ch;
      }
      if (current.trim()) segments.push(current);
      return segments;
    }

    function wfShellTokens(segment) {
      const tokens = [];
      let current = '';
      let quote = '';
      for (let i = 0; i < segment.length; i += 1) {
        const ch = segment[i];
        if (quote) {
          if (ch === quote) quote = '';
          else if (ch === '\\' && quote === '"' && i + 1 < segment.length) {
            current += segment[i + 1];
            i += 1;
          } else current += ch;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (/\s/.test(ch)) {
          if (current) {
            tokens.push(current);
            current = '';
          }
          continue;
        }
        if (ch === '\\' && i + 1 < segment.length) {
          current += segment[i + 1];
          i += 1;
          continue;
        }
        if (ch === '>' || ch === '<') {
          if (current) {
            tokens.push(current);
            current = '';
          }
          tokens.push(ch);
          continue;
        }
        current += ch;
      }
      if (current) tokens.push(current);
      return tokens;
    }

    function wfNormalizePosixPath(value) {
      const parts = [];
      const pieces = value.split('/');
      for (let i = 0; i < pieces.length; i += 1) {
        const part = pieces[i];
        if (!part || part === '.') continue;
        if (part === '..') parts.pop();
        else parts.push(part);
      }
      return (value.charAt(0) === '/' ? '/' : '') + parts.join('/');
    }

    function wfShellReadPaths(command) {
      const paths = [];
      let cwd = '';
      const segments = wfShellSegments(command);
      for (let si = 0; si < segments.length; si += 1) {
        const tokens = wfShellTokens(segments[si].trim());
        if (!tokens.length) continue;
        if (tokens[0] === 'cd' && tokens[1]) {
          const target = tokens[1];
          if (!/[$`*?]/.test(target)) {
            const normalized = target.replace(/\\/g, '/');
            cwd = normalized.charAt(0) === '/' ? wfNormalizePosixPath(normalized)
              : (cwd ? wfNormalizePosixPath(cwd + '/' + normalized) : wfNormalizePosixPath(normalized));
          }
          continue;
        }
        let readerIndex = -1;
        for (let ti = 0; ti < tokens.length; ti += 1) {
          const base = tokens[ti].split('/').pop();
          if (WF_SHELL_READ_COMMANDS.indexOf(base) !== -1) { readerIndex = ti; break; }
        }
        if (readerIndex === -1) continue;
        const readerName = tokens[readerIndex].split('/').pop();
        let outputTarget = false;
        let skipOptionValue = false;
        let skipScript = readerName === 'awk' || readerName === 'sed';
        for (let i = readerIndex + 1; i < tokens.length; i += 1) {
          const token = tokens[i];
          if (skipOptionValue) {
            skipOptionValue = false;
            continue;
          }
          if (/^\d+$/.test(token) && (tokens[i + 1] === '>' || tokens[i + 1] === '>>')) continue;
          if (token === '>' || token === '>>') {
            outputTarget = true;
            continue;
          }
          if (token === '<') {
            outputTarget = false;
            continue;
          }
          if (outputTarget || token.charAt(0) === '-' || /[$`*?]/.test(token)) {
            if (readerName === 'sed' && (token === '-e' || token === '-f')) {
              skipOptionValue = true;
              skipScript = false;
            }
            continue;
          }
          if (skipScript) {
            skipScript = false;
            continue;
          }
          const normalized = token.replace(/\\/g, '/');
          if (normalized.charAt(0) === '/') paths.push(wfNormalizePosixPath(normalized));
          else if (cwd) paths.push(wfNormalizePosixPath(cwd + '/' + normalized));
          else paths.push(wfNormalizePosixPath(normalized));
        }
      }
      return paths;
    }

    // Only successful, direct evidence from the selected requirement turn counts:
    // a successful read of playbooks/<id>.md through the read tool or a shell
    // reader, or use of the figure-it-out fallback. Whole-run playbook counts
    // include other turns and subagents.
    function currentRequestPlaybookHits(timeline, selectedTurn) {
      const list = asArray(timeline);
      let turn = typeof selectedTurn === 'number' ? selectedTurn : null;
      let userEvent = null;
      if (turn === null) {
        for (let i = 0; i < list.length; i += 1) {
          const event = list[i];
          if (event && event.kind === 'user' && typeof event.turn === 'number') {
            turn = event.turn;
            userEvent = event;
          }
        }
      } else {
        for (let i = 0; i < list.length; i += 1) {
          const event = list[i];
          if (event && event.kind === 'user' && event.turn === turn) {
            userEvent = event;
            break;
          }
        }
      }
      if (turn === null) return { turn: null, hits: [] };
      const hits = [];
      const seen = new Set();
      const add = function (id, kind, event, via) {
        if (seen.has(id)) return;
        seen.add(id);
        hits.push({ id: id, kind: kind, fallback: kind === 'fallback', at: num(event.at), via: via });
      };
      if (userEvent && /^\/figure-it-out(?:\s|$)/i.test(text(userEvent.text).trim())) {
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
        } else if (name === 'bash') {
          const paths = wfShellReadPaths(text(args.command || args.cmd));
          for (let pi = 0; pi < paths.length; pi += 1) {
            const playbook = PLAYBOOK_PATH_RE.exec(paths[pi]);
            if (playbook) {
              const id = playbook[1].toLowerCase();
              if (PLAYBOOK_NAMES.indexOf(id) !== -1) add(id, 'playbook', event, 'bash-read');
              continue;
            }
            if (FALLBACK_PATH_RE.test(paths[pi])) add(FALLBACK_ENTRY, 'fallback', event, 'bash-read');
          }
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
          h('span', { className: 'pso-wb-autohint', title: t('autoHint') },
            h('span', { className: 'pso-wb-autodot', 'aria-hidden': 'true' }),
            t('wbAutoShort')),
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
      const workflowTitle = summary
        ? h('div', { className: 'pso-wb-runstatic', title: title },
          h('span', { className: 'pso-wb-runstaticdot' + (summary.status === 'running' ? '' : ' is-ended'), 'aria-hidden': 'true' }),
          h('span', { className: 'pso-wb-runstatictext' }, title))
        : h('div', { className: 'pso-wb-reqtitle', title: title }, title);
      return h('section', { className: 'pso-wb-requestbar pso-wb-cut', 'aria-label': t('wbRequestTitle') },
        h('div', { className: 'pso-wb-reqhead' },
          h('span', { className: 'pso-wb-doc pso-wb-doc-cyan', 'aria-hidden': 'true' }, h(IconDoc, { size: 34 })),
          h('div', { className: 'pso-wb-sideh' },
            h('h2', { className: 'pso-wb-sidetitle' }, t('wbRequestTitle')),
            h('p', { className: 'pso-wb-sidesub' }, t('wbRequestSub')))),
        h('div', { className: 'pso-wb-reqmeta' },
          workflowTitle,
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

    // ---------------------------------------------------------------------
    // Workflow overview projection. Pure projections of rootDetail, the
    // current user turn, and child AgentInsight records loaded via the
    // existing session endpoint. No verdict is invented.
    // ---------------------------------------------------------------------

    function wfToolLabel(event) {
      const args = parseToolInput(event && event.input);
      const summary = text(event && event.summary).replace(/\s+/g, ' ').trim();
      if (summary && summary.charAt(0) !== '{') return summary;
      const detail = text(args.description || args.command || args.cmd || args.query || args.file_path || args.path || args.subject || args.name || '');
      return detail.replace(/\s+/g, ' ').trim().slice(0, 160) || text(event && event.name) || 'tool';
    }

    function wfToolCommand(event) {
      const args = parseToolInput(event && event.input);
      return text(args.command || args.cmd || args.description || event && event.summary || '').replace(/\s+/g, ' ').trim();
    }

    function wfOutputIndicatesTestRun(output) {
      const value = text(output).replace(/\u001b\[[0-9;]*m/g, '');
      if (!value) return false;
      if (/(?:^|\n)\s*(?:#|ℹ)\s*(?:tests|pass|fail)\s+\d+/i.test(value)) return true;
      if (/(?:^|\n)\s*Tests:\s+.*(?:\d+\s+(?:passed|failed)|passed|failed)/i.test(value)) return true;
      if (/(?:^|\n)\s*Test Files\s+\d+\s+(?:passed|failed)/i.test(value)) return true;
      if (/(?:^|\n)\s*Ran\s+\d+\s+tests?\s+in\s+/i.test(value)) return true;
      if (/(?:^|\n)\s*(?:not ok\s+\d+\s*-|\u2716\s+|FAILED\s+\S+)/.test(value)) return true;
      if (/\b(?:AssertionError|ERR_ASSERTION|failing tests\s*:)/.test(value)) return true;
      return false;
    }

    function wfIsVerification(event) {
      if (!event || event.kind !== 'tool') return false;
      const name = text(event.name).toLowerCase();
      if (/test|verify|check|lint/.test(name) && name !== 'bash' && name !== 'shell') return true;
      const args = parseToolInput(event.input);
      const command = text(args.command || args.cmd || '');
      if (wfOutputIndicatesTestRun(event.output)) return true;
      if (!command) return false;
      const segmentPattern = /(?:^|[\n;&|]\s*|[\n;&|])(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*(?:npx\s+|pnpm\s+exec\s+|pnpm\s+|yarn\s+|bun\s+)?(?:node|nodejs)\s+--(?:test|experimental-test|check)|(?:^|[\n;&|]\s*|[\n;&|])(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*(?:npx\s+|pnpm\s+exec\s+|pnpm\s+|yarn\s+|bun\s+)?(?:"?\$\{?[A-Z_][A-Z0-9_]*\}?"?|node|nodejs)\s+--test|(?:npx\s+|pnpm\s+exec\s+|pnpm\s+|yarn\s+|bun\s+)?(?:playwright\s+test|cypress\s+run|jest|vitest(?:\s+run)?|mocha|pytest|tsc(?:\s|$)|eslint|ruff(?:\s+check)?|mypy|shellcheck|go\s+(?:test|build)|cargo\s+(?:test|check|build)|dotnet\s+test|make\s+(?:test|check))|(?:npm|pnpm|yarn|bun)(?:\s+run)?\s+(?:test|check|lint|build|typecheck|verify)(?:\s|$)|(?:node|nodejs|python[0-9.]*|bash|sh)\s+\S*(?:\/|^)(?:check|verify|test)[A-Za-z0-9._-]*\.(?:m?js|cjs|ts|py|sh)(?:\s|$)/i;
      return segmentPattern.test(command);
    }

    function wfParseOutcome(output) {
      const textValue = text(output);
      const totalMatch = /(?:#|ℹ)\s*tests\s+(\d+)/i.exec(textValue);
      const taps = /(?:#|ℹ)\s*pass\s+(\d+)[\s\S]{0,140}?(?:#|ℹ)\s*fail\s+(\d+)/i.exec(textValue);
      if (taps) {
        const pass = Number(taps[1]); const fail = Number(taps[2]);
        return { pass: pass, fail: fail, total: totalMatch ? Number(totalMatch[1]) : pass + fail };
      }
      const generic = /(\d+)\s+passed(?:[\s\S]{0,40}?(\d+)\s+failed)?/i.exec(textValue);
      if (generic) {
        const pass = Number(generic[1]); const fail = generic[2] !== undefined ? Number(generic[2]) : 0;
        return { pass: pass, fail: fail, total: pass + fail };
      }
      return null;
    }

    function wfEvidenceTone(event) {
      if (!event) return 'done';
      if (event.status === 'running') return 'active';
      if (event.status === 'error') return 'error';
      const output = text(event.output);
      const parsed = wfParseOutcome(output);
      if (parsed && parsed.fail > 0) return 'error';
      if (!parsed && /(?:✖|✗|failing tests\s*:|\b[1-9]\d*\s+failed\b|AssertionError|ERR_ASSERTION)/i.test(output)) return 'error';
      return 'done';
    }

    function wfVerificationOutcome(event, t) {
      if (!event) return t('wfOutcomeOk');
      if (event.status === 'running') return t('wfOutcomeRunning');
      if (event.status === 'error') return t('wfOutcomeError');
      const parsed = wfParseOutcome(event.output);
      if (parsed) return parsed.pass + ' ✓' + (parsed.fail > 0 || /failed/i.test(text(event.output)) ? ' · ' + parsed.fail + ' ✗' : '');
      if (wfEvidenceTone(event) === 'error') return t('wfOutcomeError');
      return t('wfOutcomeOk');
    }

    function wfVerificationKind(event) {
      const args = parseToolInput(event && event.input);
      const command = text(args.command || args.cmd || '');
      const description = text(args.description || event && event.summary || '');
      const haystack = command + ' ' + description;
      if (/node\s+--check\b|py_compile|--noEmit|syntax[- ]check/i.test(haystack)) return 'syntax';
      if (wfOutputIndicatesTestRun(event && event.output)) return 'test';
      if (/(?:^|[\s;&|])(?:node\s+--test|npm\s+(?:run\s+)?test|pnpm\s+(?:run\s+)?test|yarn\s+(?:run\s+)?test|bun\s+test|pytest|jest|vitest|mocha|go\s+test|cargo\s+test|dotnet\s+test)\b|--test\b|\b(?:run|rerun)\b[^.\n]{0,40}\btests?\b/i.test(haystack)) return 'test';
      if (/\b(?:eslint|ruff|mypy|shellcheck|pylint|stylelint|lint)\b/i.test(haystack)) return 'lint';
      if (/\b(?:tsc|tsc\s+--noEmit|build|compile|webpack|vite\s+build|rollup)\b/i.test(haystack)) return 'build';
      return 'check';
    }

    function wfVerificationKindLabel(kind, t) {
      if (kind === 'syntax') return t('wfKindSyntax');
      if (kind === 'test') return t('wfKindTest');
      if (kind === 'lint') return t('wfKindLint');
      if (kind === 'build') return t('wfKindBuild');
      return t('wfKindCheck');
    }

    function wfVerificationPurpose(kind, t) {
      if (kind === 'syntax') return t('wfWhySyntaxCheck');
      if (kind === 'test') return t('wfWhyRunTests');
      if (kind === 'lint') return t('wfWhyLint');
      if (kind === 'build') return t('wfWhyBuild');
      return t('wfWhyVerifyCheck');
    }

    function wfFailedTestNames(output) {
      const names = [];
      const lines = text(output).replace(/\u001b\[[0-9;]*m/g, '').split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        let match = /^\s*not ok\s+\d+\s*[-–—]?\s*(.+?)\s*$/.exec(lines[i]);
        if (!match) match = /^\s*✖\s+(.+?)(?:\s+\(\d+(?:\.\d+)?\s*(?:ms|s)\))?\s*$/.exec(lines[i]);
        if (!match) match = /^\s*FAILED\s+(.+?)(?:\s+-\s+.*)?\s*$/.exec(lines[i]);
        if (!match) continue;
        const name = match[1].trim();
        if (name && names.indexOf(name) === -1) names.push(name);
      }
      return names.slice(0, 3);
    }

    function wfVerificationExplanation(event, tone, kind, t) {
      const output = text(event && event.output).replace(/\u001b\[[0-9;]*m/g, '');
      const args = parseToolInput(event && event.input);
      const command = text(args.command || args.cmd || '');
      const parsed = wfParseOutcome(output);
      const warnings = (output.match(/Warning:/g) || []).length;
      let read = '';
      if (tone === 'active' || event.status === 'running') {
        read = t('wfReadRunning');
      } else if (tone === 'error') {
        if (parsed && parsed.fail > 0) {
          read = fmt(t('wfReadTestsFail'), { total: parsed.total, pass: parsed.pass, fail: parsed.fail });
          const names = wfFailedTestNames(output);
          if (names.length) read += ' ' + fmt(t('wfReadFailedNames'), { names: names.join('；') });
        } else {
          const lines = output.split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
          let failure = '';
          for (let i = 0; i < lines.length; i += 1) {
            if (/(?:^|\s)(?:✖|✗|not ok\b|FAILED\b)|AssertionError|ERR_ASSERTION|\btest at .*:\d+:\d+/i.test(lines[i])) { failure = lines[i]; break; }
          }
          const rawMessage = failure || wfOutputGist(event, 150) || t('wfOutcomeError');
          const gist = rawMessage.length > 150 ? rawMessage.slice(0, 149) + '…' : rawMessage;
          read = fmt(t('wfReadErrorGeneric'), { message: gist });
        }
      } else if (parsed) {
        if (parsed.fail > 0) {
          read = fmt(t('wfReadTestsFail'), { total: parsed.total, pass: parsed.pass, fail: parsed.fail });
          const names = wfFailedTestNames(output);
          if (names.length) read += ' ' + fmt(t('wfReadFailedNames'), { names: names.join('；') });
        } else {
          read = fmt(t('wfReadTestsAll'), { total: parsed.total, pass: parsed.pass });
        }
      } else if (kind === 'syntax') {
        read = warnings > 0 ? fmt(t('wfReadSyntaxPassWarn'), { n: warnings }) : t('wfReadSyntaxPass');
      } else if (kind === 'build') {
        read = warnings > 0 ? fmt(t('wfReadOkWarn'), { n: warnings }) : t('wfReadBuildOk');
      } else if (warnings > 0) {
        read = fmt(t('wfReadOkWarn'), { n: warnings });
      } else {
        read = t('wfReadOkGeneric');
      }
      const writesFiles = /\b(?:write_text|writeFileSync|writeFile\s*\(|sed\s+-i|tee\s+|mkdir\s+|mv\s+|cp\s+|rm\s+)\b|>\s*[^&\s]+/.test(command);
      let artifact = '';
      if (tone === 'active' || event.status === 'running') artifact = t('wfArtifactRunning');
      else if (writesFiles) artifact = t('wfArtifactModified');
      else if (kind === 'test') artifact = t('wfArtifactTest');
      else if (kind === 'syntax') artifact = t('wfArtifactSyntax');
      else if (kind === 'build') artifact = t('wfArtifactBuild');
      else artifact = t('wfArtifactCheck');
      return { read: read, artifact: artifact, warnings: warnings, parsed: parsed };
    }

    function wfSkillInvocations(events, names) {
      const wanted = names.map(function (name) { return name.toLowerCase(); });
      const list = [];
      for (let i = 0; i < events.length; i += 1) {
        const ev = events[i];
        if (!ev || ev.kind !== 'tool' || text(ev.name).toLowerCase() !== 'skill') continue;
        const args = parseToolInput(ev.input);
        const name = text(args.name || args.skill || ev.summary).trim().toLowerCase();
        if (wanted.indexOf(name) !== -1) list.push({ name: name, at: num(ev.at), event: ev });
      }
      return list;
    }

    function wfReportMessage(messages, afterAt) {
      let found = null;
      for (let i = 0; i < messages.length; i += 1) {
        const ev = messages[i];
        if (!ev || ev.kind !== 'assistant') continue;
        if (num(ev.at) < afterAt) continue;
        const value = text(ev.text).trim();
        if (value) found = value;
      }
      return found;
    }

    function wfReportSections(raw) {
      const value = text(raw).replace(/\r\n/g, '\n');
      const labels = ['Intent', 'Findings', 'Dropped'];
      const found = {};
      const header = /\b(Intent|Findings|Dropped)\b\s*[:：]?/gi;
      let match;
      while ((match = header.exec(value)) !== null) {
        const key = match[1].toLowerCase();
        if (!found[key]) found[key] = { start: match.index, end: match.index + match[0].length };
      }
      const entries = Object.keys(found).map(function (key) { return { key: key, value: found[key] }; }).sort(function (a, b) { return a.value.start - b.value.start; });
      const sections = {};
      for (let i = 0; i < entries.length; i += 1) {
        const next = i + 1 < entries.length ? entries[i + 1].value.start : value.length;
        sections[entries[i].key] = value.slice(entries[i].value.end, next).trim();
      }
      return { text: value, labels: entries.map(function (item) { return item.key; }), sections: sections };
    }

    function wfTopBulletItems(section) {
      const lines = text(section).split(/\r?\n/);
      const items = [];
      let minIndent = null;
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const match = /^(\s*)(?:[-*•]|\d+[.)])\s+(.+)$/.exec(line);
        if (!match) continue;
        const indent = match[1].replace(/\t/g, '  ').length;
        if (minIndent === null || indent < minIndent) minIndent = indent;
        if (indent === minIndent) {
          const cleaned = match[2].replace(/\*\*|__|`/g, '').trim();
          if (cleaned) items.push(cleaned);
        }
      }
      return items;
    }

    function wfParseInterrogateReport(raw) {
      if (!raw) return null;
      const parsed = wfReportSections(raw);
      if (parsed.labels.length < 2) return { raw: parsed.text, structured: false, complete: false, intent: '', findings: null, dropped: null };
      const complete = parsed.labels.indexOf('intent') !== -1 && parsed.labels.indexOf('findings') !== -1 && parsed.labels.indexOf('dropped') !== -1;
      const findingsText = text(parsed.sections.findings);
      const noVerified = /no verified findings|无已证(?:实的)?\s*findings|没有可复现(?:的)?\s*finding/i.test(findingsText + ' ' + findingsText);
      let findings = wfTopBulletItems(findingsText);
      if (noVerified && !findings.length) findings = [];
      else if (!findings.length && findingsText && !/^(?:none|nil|n\/a|—|-)$/i.test(findingsText.trim())) findings = null;
      else if (!findings.length) findings = [];
      const dropped = wfTopBulletItems(text(parsed.sections.dropped));
      return {
        raw: parsed.text,
        structured: true,
        complete: complete,
        intent: text(parsed.sections.intent).replace(/\s+/g, ' ').trim(),
        findings: findings,
        dropped: dropped,
        noVerified: noVerified,
      };
    }

    function wfNormalizeVerdict(value) {
      const v = text(value).toLowerCase().replace(/[‐‑‒–—]/g, '-').replace(/\s+/g, ' ').trim().replace(/[.。]+$/, '');
      if (v === 'faster' || v === 'slower' || v === 'no measurable difference' || v === 'inconclusive') return v;
      if (/^no[- ]?measurable[- ]?difference\b/.test(v)) return 'no measurable difference';
      return '';
    }

    function wfParseMeasureReport(raw) {
      if (!raw) return null;
      const value = text(raw).replace(/\r\n/g, '\n');
      const fields = {};
      const lineRe = /^\s*(?:[-*]\s*)?(?:\*\*)?([A-Za-z][A-Za-z -]{1,24}?)(?:\*\*)?\s*[:：]\s*(.+?)\s*$/gm;
      let match;
      while ((match = lineRe.exec(value)) !== null) {
        const key = match[1].toLowerCase().replace(/\s+/g, ' ').trim();
        if (!fields[key]) fields[key] = match[2].replace(/^\*\*|\*\*$/g, '').trim();
      }
      let verdict = wfNormalizeVerdict(fields.verdict || '');
      if (!verdict) {
        const first = value.split(/\r?\n/).map(function (line) { return line.replace(/^[\s>#*\-]+/, '').trim(); }).filter(Boolean)[0] || '';
        verdict = wfNormalizeVerdict(first.split(/[—–:,。.]/)[0] || '');
      }
      if (!verdict) return { raw: value, structured: false, verdict: '', fields: fields };
      const aliases = {
        metric: ['metric', '指标', 'measure', '声明'],
        result: ['result', 'before/after', 'baseline → after', '基线 → 修改后', '结果'],
        runs: ['runs', 'run count', '运行次数'],
        range: ['range', '范围'],
        limiter: ['limiter', '限制因素'],
        errors: ['errors', 'error count', '错误', '错误计数'],
        work: ['work', 'work count', '工作计数'],
        unit: ['unit', '单位'],
      };
      const picked = {};
      for (const key of Object.keys(aliases)) {
        for (let i = 0; i < aliases[key].length; i += 1) {
          if (fields[aliases[key][i]]) { picked[key] = fields[aliases[key][i]]; break; }
        }
      }
      return { raw: value, structured: true, verdict: verdict, fields: picked };
    }

    function wfBuildPortfolio(input, t) {
      const events = asArray(input.events);
      const messages = asArray(input.messages);
      const candidates = input.candidates || wfBuildEvidence(events, t);
      const counts = wfToneCounts(candidates);
      const testTone = wfGateTone(counts, candidates.length);

      const slash = /^\/([A-Za-z][A-Za-z0-9_-]*)(?:\s|$)/.exec(text(input.requestText).trim());
      const slashName = slash ? slash[1].toLowerCase() : '';
      const interInv = wfSkillInvocations(events, ['interrogate']);
      const interObserved = interInv.length > 0 || slashName === 'interrogate';
      let interrogateReport = null;
      if (interObserved) {
        const afterAt = interInv.length ? interInv[0].at : num(input.requestAt);
        const raw = wfReportMessage(messages, afterAt);
        interrogateReport = wfParseInterrogateReport(raw);
      }
      let interrogateTone = 'idle';
      if (interObserved) {
        if (interrogateReport && interrogateReport.structured && Array.isArray(interrogateReport.findings)) interrogateTone = interrogateReport.findings.length > 0 ? 'error' : 'done';
        else interrogateTone = 'active';
      }

      const measureNames = ['benchmark-checklist', 'explain-the-number'];
      const measureInv = wfSkillInvocations(events, measureNames);
      const measureSlash = measureNames.indexOf(slashName) !== -1;
      const measureObserved = measureInv.length > 0 || measureSlash;
      let measureReport = null;
      if (measureObserved) {
        const afterAt = measureInv.length ? measureInv[0].at : num(input.requestAt);
        const raw = wfReportMessage(messages, afterAt);
        measureReport = wfParseMeasureReport(raw);
      }
      let measureTone = 'idle';
      if (measureObserved) {
        if (measureReport && measureReport.structured) measureTone = measureReport.verdict === 'inconclusive' ? 'active' : 'done';
        else measureTone = 'active';
      }

      const observedTones = [];
      if (candidates.length) observedTones.push(testTone);
      if (interObserved) observedTones.push(interrogateTone);
      if (measureObserved) observedTones.push(measureTone);
      let tone = 'waiting';
      if (observedTones.indexOf('error') !== -1) tone = 'error';
      else if (observedTones.indexOf('active') !== -1) tone = 'active';
      else if (observedTones.length) tone = 'done';

      return {
        test: { observed: candidates.length > 0, candidates: candidates, counts: counts, tone: testTone },
        interrogate: { observed: interObserved, invocations: interInv, slash: slashName === 'interrogate', slashName: slashName === 'interrogate' ? 'interrogate' : '', report: interrogateReport, tone: interrogateTone },
        measure: { observed: measureObserved, invocations: measureInv, slash: measureSlash, slashName: measureSlash ? slashName : '', report: measureReport, tone: measureTone },
        tone: tone,
        observedCount: (candidates.length ? 1 : 0) + (interObserved ? 1 : 0) + (measureObserved ? 1 : 0),
      };
    }

    function wfMergePortfolios(list, t) {
      const merged = {
        test: { observed: false, candidates: [], counts: { ok: 0, running: 0, failed: 0 }, tone: 'waiting' },
        interrogate: { observed: false, invocations: [], slash: false, report: null, reports: [], tone: 'idle' },
        measure: { observed: false, invocations: [], slash: false, report: null, reports: [], tone: 'idle' },
        tone: 'waiting', observedCount: 0,
      };
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i]; if (!p) continue;
        for (let j = 0; j < p.test.candidates.length; j += 1) merged.test.candidates.push(p.test.candidates[j]);
        if (p.interrogate.observed) { merged.interrogate.observed = true; merged.interrogate.invocations = merged.interrogate.invocations.concat(p.interrogate.invocations); merged.interrogate.slash = merged.interrogate.slash || p.interrogate.slash; merged.interrogate.slashName = merged.interrogate.slashName || p.interrogate.slashName || ''; if (p.interrogate.report) merged.interrogate.reports.push(p.interrogate.report); }
        if (p.measure.observed) { merged.measure.observed = true; merged.measure.invocations = merged.measure.invocations.concat(p.measure.invocations); merged.measure.slash = merged.measure.slash || p.measure.slash; merged.measure.slashName = merged.measure.slashName || p.measure.slashName || ''; if (p.measure.report) merged.measure.reports.push(p.measure.report); }
      }
      merged.test.counts = wfToneCounts(merged.test.candidates);
      merged.test.observed = merged.test.candidates.length > 0;
      merged.test.tone = wfGateTone(merged.test.counts, merged.test.candidates.length);
      merged.interrogate.report = merged.interrogate.reports.length ? merged.interrogate.reports[merged.interrogate.reports.length - 1] : null;
      merged.measure.report = merged.measure.reports.length ? merged.measure.reports[merged.measure.reports.length - 1] : null;
      if (merged.interrogate.observed) {
        merged.interrogate.tone = 'active';
        for (let i = merged.interrogate.reports.length - 1; i >= 0; i -= 1) {
          const r = merged.interrogate.reports[i];
          if (r.structured && Array.isArray(r.findings)) { merged.interrogate.tone = r.findings.length > 0 ? 'error' : 'done'; break; }
        }
      }
      if (merged.measure.observed) {
        merged.measure.tone = 'active';
        for (let i = merged.measure.reports.length - 1; i >= 0; i -= 1) {
          const r = merged.measure.reports[i];
          if (r.structured && r.verdict) { merged.measure.tone = r.verdict === 'inconclusive' ? 'active' : 'done'; break; }
        }
      }
      const tones = [];
      if (merged.test.observed) tones.push(merged.test.tone);
      if (merged.interrogate.observed) tones.push(merged.interrogate.tone);
      if (merged.measure.observed) tones.push(merged.measure.tone);
      merged.tone = tones.indexOf('error') !== -1 ? 'error' : (tones.indexOf('active') !== -1 ? 'active' : (tones.length ? 'done' : 'waiting'));
      merged.observedCount = (merged.test.observed ? 1 : 0) + (merged.interrogate.observed ? 1 : 0) + (merged.measure.observed ? 1 : 0);
      return merged;
    }

    function wfVerdictLabel(verdict, t) {
      if (verdict === 'faster') return t('wfVerdictFaster');
      if (verdict === 'slower') return t('wfVerdictSlower');
      if (verdict === 'no measurable difference') return t('wfVerdictNoDifference');
      if (verdict === 'inconclusive') return t('wfVerdictInconclusive');
      return text(verdict) || t('wfMethodStatusPending');
    }

    function wfVerdictShort(verdict, t) {
      if (verdict === 'faster') return t('wfVerdictShortFaster');
      if (verdict === 'slower') return t('wfVerdictShortSlower');
      if (verdict === 'no measurable difference') return t('wfVerdictShortNoDifference');
      if (verdict === 'inconclusive') return t('wfVerdictShortInconclusive');
      return t('wfMethodStatusPending');
    }

    function wfInterrogateSummary(method, t) {
      if (!method.observed) return t('wfMethodStatusIdle');
      const reports = method.reports && method.reports.length ? method.reports : (method.report ? [method.report] : []);
      let structured = 0; let findings = 0; let known = false;
      for (let i = 0; i < reports.length; i += 1) {
        const r = reports[i];
        if (r.structured && Array.isArray(r.findings)) { structured += 1; findings += r.findings.length; known = true; }
      }
      if (!reports.length) return t('wfMethodPendingReport');
      if (!structured) return t('wfMethodPendingReport');
      if (!known) return t('wfMethodPendingReport');
      if (findings > 0) return fmt(t('wfMethodFindings'), { n: findings });
      return t('wfMethodNoFindings');
    }

    function wfMeasureSummary(method, t) {
      if (!method.observed) return t('wfMethodStatusIdle');
      const reports = method.reports && method.reports.length ? method.reports : (method.report ? [method.report] : []);
      if (!reports.length) return t('wfMethodPendingVerdict');
      for (let i = reports.length - 1; i >= 0; i -= 1) if (reports[i].structured && reports[i].verdict) return wfVerdictLabel(reports[i].verdict, t);
      return t('wfMethodPendingVerdict');
    }

    function wfMeasureShort(method, t) {
      if (!method.observed) return t('wfMethodStatusIdle');
      const reports = method.reports && method.reports.length ? method.reports : (method.report ? [method.report] : []);
      if (!reports.length) return t('wfMeasureShortPending');
      for (let i = reports.length - 1; i >= 0; i -= 1) if (reports[i].structured && reports[i].verdict) return wfVerdictShort(reports[i].verdict, t);
      return t('wfMeasureShortPending');
    }

    function wfInterrogateShort(method, t) {
      if (!method.observed) return t('wfMethodStatusIdle');
      const reports = method.reports && method.reports.length ? method.reports : (method.report ? [method.report] : []);
      let structured = false; let findings = 0;
      for (let i = 0; i < reports.length; i += 1) if (reports[i].structured && Array.isArray(reports[i].findings)) { structured = true; findings += reports[i].findings.length; }
      if (!structured) return t('wfInterrogateShortPending');
      return findings > 0 ? fmt(t('wfMethodFindings'), { n: findings }) : t('wfMethodNoFindings');
    }

    function wfPortfolioRows(portfolio, t) {
      const rows = [];
      if (portfolio.test.observed) {
        const c = portfolio.test.counts;
        const mark = c.failed > 0 ? '✗' : (c.running > 0 ? '◌' : '✓');
        const parts = [];
        if (c.ok) parts.push(c.ok + ' ✓');
        if (c.running) parts.push(c.running + ' ◌');
        if (c.failed) parts.push(c.failed + ' ✗');
        rows.push({ method: 'test', tone: portfolio.test.tone, mark: mark, label: fmt(t('wfMethodTestRow'), { n: portfolio.test.candidates.length }), result: parts.join(' · ') });
      }
      if (portfolio.interrogate.observed) {
        const m = portfolio.interrogate;
        const reports = m.reports && m.reports.length ? m.reports : (m.report ? [m.report] : []);
        let findings = 0; let structured = false;
        for (let i = 0; i < reports.length; i += 1) if (reports[i].structured && Array.isArray(reports[i].findings)) { structured = true; findings += reports[i].findings.length; }
        rows.push({ method: 'interrogate', tone: m.tone, mark: findings > 0 ? '!' : (structured ? '✓' : '◌'), label: 'Interrogate', result: wfInterrogateShort(m, t) });
      }
      if (portfolio.measure.observed) {
        const m = portfolio.measure;
        rows.push({ method: 'measure', tone: m.tone, mark: m.tone === 'done' ? '✓' : '◌', label: 'Measure', result: wfMeasureShort(m, t) });
      }
      if (!rows.length) rows.push({ method: 'none', tone: 'waiting', mark: '○', label: t('wfJoinNoneRow'), result: '' });
      return rows;
    }

    function wfPortfolioOverview(portfolio, t) {
      const parts = [];
      if (portfolio.test.observed) {
        const c = portfolio.test.counts;
        parts.push('Test ' + [c.ok ? c.ok + ' ✓' : '', c.running ? c.running + ' ◌' : '', c.failed ? c.failed + ' ✗' : ''].filter(Boolean).join(' '));
      }
      if (portfolio.interrogate.observed) parts.push('Interrogate ' + wfInterrogateShort(portfolio.interrogate, t));
      if (portfolio.measure.observed) parts.push('Measure ' + wfMeasureShort(portfolio.measure, t));
      return parts.length ? parts.join(' · ') : t('wfJoinNone');
    }

    function wfPortfolioState(t, portfolio) {
      if (portfolio.tone === 'active') {
        if (portfolio.test.observed && portfolio.test.counts.running > 0) return t('wfGateRunning');
        return t('wfGatePending');
      }
      if (portfolio.tone === 'error') {
        if (portfolio.test.counts.failed > 0 && portfolio.interrogate.tone !== 'error') return t('wfGateFailed');
        return t('wfGateFailedMixed');
      }
      if (portfolio.tone === 'done') return t('wfGateRecorded');
      return t('wfGateNone');
    }

    function wfPortfolioSources(portfolio) {
      const out = [];
      const test = portfolio.test;
      if (test && test.observed) for (let i = 0; i < test.candidates.length; i += 1) out.push(text(test.candidates[i].event.name) + ' @ ' + formatClock(test.candidates[i].at));
      const add = function (method, name) {
        if (!method || !method.observed) return;
        if (method.slash) out.push('/' + (method.slashName || name) + ' @ request');
        for (let i = 0; i < method.invocations.length; i += 1) out.push('skill:' + method.invocations[i].name + ' @ ' + formatClock(method.invocations[i].at));
      };
      add(portfolio.interrogate, 'interrogate');
      add(portfolio.measure, 'benchmark-checklist');
      return out.length ? out.join(', ') : 'timeline';
    }

    function wfBaseName(value) {
      const normalized = text(value).replace(/\\/g, '/').replace(/^['"]|['"]$/g, '');
      const parts = normalized.split('/').filter(Boolean);
      return parts.length ? parts[parts.length - 1] : normalized;
    }

    function wfExtractFiles(event) {
      const args = parseToolInput(event && event.input);
      const names = [];
      const add = function (value) {
        const base = wfBaseName(value);
        if (base && base.length < 120 && names.indexOf(base) === -1) names.push(base);
      };
      const direct = args.file_path || args.path || args.filename || args.file;
      if (typeof direct === 'string') add(direct);
      const patch = text(args.input);
      if (patch) {
        const re = /^\*\*\* (?:Update|Add|Delete) File:\s*(.+)$/gm;
        let match;
        while ((match = re.exec(patch)) !== null) add(match[1].trim());
      }
      const output = text(event && event.output);
      if (output) {
        const reOut = /^[MAD]\s+(.+)$/gm;
        let match;
        while ((match = reOut.exec(output)) !== null) add(match[1].trim());
      }
      return names;
    }

    function wfOutputGist(event, max) {
      const raw = text(event && event.output).replace(/\u001b\[[0-9;]*m/g, '');
      const lines = raw.split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
      if (!lines.length) return '';
      const chosen = lines[0];
      const limit = max || 130;
      return chosen.length > limit ? chosen.slice(0, limit - 1) + '…' : chosen;
    }

    function wfClassifyEvent(event) {
      const name = text(event && event.name).toLowerCase();
      const args = parseToolInput(event && event.input);
      if (/^(apply_patch|write|edit|multiedit|create_file|delete_file|notebook_edit|str_replace_editor)$/.test(name)) return 'artifact';
      if (/^(pstack_subagent|connector_subagent|subagent|task)$/.test(name)) return 'dispatch';
      if (/^(todo_write|update_goal)$/.test(name)) return 'config';
      if (name === 'plugin_manager') {
        const action = text(args.action || '').trim();
        return /^(?:list_|get_|describe_|inspect|discover)/.test(action) || !action ? 'research' : 'config';
      }
      if (wfIsVerification(event)) return 'verify';
      if (/^(bash|shell|exec|terminal|powershell|run_command)$/.test(name)) {
        const command = text(args.command || args.cmd || '');
        const description = text(args.description || event.summary || '');
        if (/\bgit\b[^\n]{0,140}\b(commit|push)\b|gh\s+pr\s+(create|merge)|git\s+push|(?:npm|pnpm)\s+publish/i.test(command) || /^(commit|push|publish|release|deploy|merge pull request)\b/i.test(description)) return 'delivery';
        if (/\b(?:write_text|writeFileSync|writeFile\s*\(|sed\s+-i|tee\s+|cp\s+|mv\s+|rm\s+)/.test(command)) return 'artifact';
      }
      return 'research';
    }

    function wfToolMix(events) {
      const counts = {};
      for (let i = 0; i < events.length; i += 1) {
        const name = text(events[i].name) || 'tool';
        counts[name] = (counts[name] || 0) + 1;
      }
      return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 3).map(function (name) { return name + ' ×' + counts[name]; }).join(' · ');
    }

    function wfDeliveryOutcome(events, t) {
      const pieces = []; let pushed = false;
      for (let i = 0; i < events.length; i += 1) {
        const ev = events[i];
        const args = parseToolInput(ev.input);
        const out = text(ev.output);
        const command = text(args.command || '');
        const commit = /\[[^\]\n]+\s+([0-9a-f]{7,})\]\s*([^\n]+)/i.exec(out);
        if (commit && pieces.indexOf(fmt(t('wfActionDeliveryCommit'), { hash: commit[1], message: commit[2].trim().slice(0, 70) })) === -1) pieces.push(fmt(t('wfActionDeliveryCommit'), { hash: commit[1], message: commit[2].trim().slice(0, 70) }));
        if (/->\s*[\w/-]+|To\s+https?:\/\/|Everything up-to-date|remote sha/i.test(out) || /\bgit\s+push\b/.test(command)) pushed = true;
      }
      if (pushed) pieces.push(t('wfActionDeliveryPush'));
      return pieces.length ? pieces.join(' · ') : t('wfActionDeliveryResult');
    }

    function wfConfigOutcome(event, t) {
      const name = text(event.name).toLowerCase();
      const args = parseToolInput(event.input);
      if (name === 'todo_write') {
        const todos = asArray(args.todos);
        let done = 0;
        for (let i = 0; i < todos.length; i += 1) if (todos[i] && todos[i].status === 'completed') done += 1;
        return fmt(t('wfActionTodoResult'), { done: done, total: todos.length });
      }
      if (name === 'plugin_manager') {
        let parsed = null;
        try { parsed = JSON.parse(text(event.output)); } catch (err) { parsed = null; }
        const action = text(args.action || (parsed && parsed.action) || '').trim();
        if (action) return fmt(t('wfActionPluginResult'), { action: action });
        const gist = wfOutputGist(event, 90);
        return gist || t('wfToolOk');
      }
      if (name === 'update_goal') {
        let parsed = null;
        try { parsed = JSON.parse(text(event.output)); } catch (err) { parsed = null; }
        const goal = parsed && (parsed.goal || parsed);
        const status = goal && goal.status ? text(goal.status) : '';
        return status ? fmt(t('wfActionGoalResult'), { status: status }) : t('wfActionGoalUpdated');
      }
      return t('wfToolOk');
    }

    function wfBuildKeyActions(events, t) {
      const groups = { artifact: [], delivery: [], dispatch: [], config: [], verify: [], research: [] };
      for (let i = 0; i < events.length; i += 1) groups[wfClassifyEvent(events[i])].push(events[i]);
      const actions = [];
      const highKinds = ['artifact', 'delivery', 'dispatch', 'config', 'verify'];
      let hasHigh = false;
      for (let i = 0; i < highKinds.length; i += 1) if (groups[highKinds[i]].length) hasHigh = true;

      if (groups.artifact.length) {
        const fileCounts = {};
        let okCount = 0; let failedCount = 0;
        for (let i = 0; i < groups.artifact.length; i += 1) {
          const ev = groups.artifact[i];
          if (ev.status === 'error') { failedCount += 1; continue; }
          okCount += 1;
          const found = wfExtractFiles(ev);
          for (let j = 0; j < found.length; j += 1) fileCounts[found[j]] = (fileCounts[found[j]] || 0) + 1;
        }
        const files = Object.keys(fileCounts).sort(function (a, b) { return fileCounts[b] - fileCounts[a] || a.localeCompare(b); });
        let result;
        if (files.length) {
          const shown = files.slice(0, 4);
          const extra = files.length - shown.length;
          result = fmt(t('wfActionArtifactsResult'), { n: files.length, files: shown.join('、') + (extra > 0 ? ' · ' + fmt(t('wfActionArtifactsMore'), { n: extra }) : '') });
        } else if (okCount > 0) result = fmt(t('wfActionArtifactsOps'), { n: okCount });
        else result = t('wfOutcomeError');
        actions.push({ key: 'artifact', tone: failedCount > 0 && okCount === 0 ? 'error' : 'artifact', title: t('wfActionArtifactsTitle'), why: t('wfActionArtifactsWhy'), result: result, badge: wfToolMix(groups.artifact), events: groups.artifact });
      }
      if (groups.delivery.length) {
        const whyList = [];
        for (let i = 0; i < groups.delivery.length; i += 1) {
          const args = parseToolInput(groups.delivery[i].input);
          const desc = text(args.description || '');
          if (desc && whyList.indexOf(desc) === -1) whyList.push(desc);
        }
        actions.push({ key: 'delivery', tone: 'delivery', title: t('wfActionDeliveryTitle'), why: whyList.length ? whyList.slice(0, 2).join('；') : t('wfActionDeliveryWhy'), result: wfDeliveryOutcome(groups.delivery, t), badge: wfToolMix(groups.delivery), events: groups.delivery });
      }
      if (groups.dispatch.length) {
        const names = [];
        for (let i = 0; i < groups.dispatch.length; i += 1) {
          const args = parseToolInput(groups.dispatch[i].input);
          const started = /started subagent\s+([A-Za-z0-9._-]+)/i.exec(text(groups.dispatch[i].output));
          const n = text(args.name || args.label || args.description || (started && started[1]) || '').trim();
          if (n && names.indexOf(n) === -1) names.push(n);
        }
        actions.push({ key: 'dispatch', tone: 'dispatch', title: t('wfActionDispatchTitle'), why: t('wfActionDispatchWhy'), result: names.length ? fmt(t('wfActionDispatchResult'), { names: names.slice(0, 4).join('、') }) : wfOutputGist(groups.dispatch[groups.dispatch.length - 1], 100) || t('wfToolOk'), badge: wfToolMix(groups.dispatch), events: groups.dispatch });
      }
      if (groups.config.length) {
        const results = []; let latestTodo = null;
        for (let i = 0; i < groups.config.length; i += 1) {
          const ev = groups.config[i];
          if (text(ev.name).toLowerCase() === 'todo_write') { latestTodo = ev; continue; }
          const item = wfConfigOutcome(ev, t);
          if (item && results.indexOf(item) === -1) results.push(item);
        }
        if (latestTodo) {
          const todoResult = wfConfigOutcome(latestTodo, t);
          if (todoResult && results.indexOf(todoResult) === -1) results.push(todoResult);
        }
        actions.push({ key: 'config', tone: 'config', title: t('wfActionConfigTitle'), why: t('wfActionConfigWhy'), result: results.slice(0, 3).join('；'), badge: wfToolMix(groups.config), events: groups.config });
      }
      if (groups.verify.length) {
        const counts = wfToneCounts(wfBuildEvidence(groups.verify, t));
        actions.push({ key: 'verify', tone: 'verify', title: t('wfActionVerifyTitle'), why: t('wfActionVerifyWhy'), result: fmt(t('wfActionVerifyResult'), { ok: counts.ok, running: counts.running, failed: counts.failed }), badge: wfToolMix(groups.verify), events: groups.verify });
      }

      let researchRendered = false;
      if (!hasHigh && groups.research.length) {
        researchRendered = true;
        const files = [];
        for (let i = 0; i < groups.research.length; i += 1) {
          const ev = groups.research[i];
          if (ev.name !== 'read') continue;
          const found = wfExtractFiles(ev);
          for (let j = 0; j < found.length; j += 1) if (files.indexOf(found[j]) === -1) files.push(found[j]);
        }
        let result;
        if (files.length) result = fmt(t('wfActionResearchResult'), { files: files.slice(0, 5).join('、') + (files.length > 5 ? ' · +' + (files.length - 5) : ''), n: groups.research.length });
        else result = fmt(t('wfActionResearchNoFiles'), { n: groups.research.length });
        actions.push({ key: 'research', tone: 'research', title: t('wfActionResearchTitle'), why: t('wfActionResearchWhy'), result: result, badge: wfToolMix(groups.research), events: groups.research });
      }

      const errorEvents = [];
      for (let i = 0; i < events.length; i += 1) if (events[i].status === 'error') errorEvents.push(events[i]);
      if (errorEvents.length) {
        const sample = wfOutputGist(errorEvents[errorEvents.length - 1], 115) || t('wfOutcomeError');
        actions.push({ key: 'errors', tone: 'error', title: fmt(t('wfActionErrorsTitle'), { n: errorEvents.length }), why: t('wfActionErrorsWhy'), result: fmt(t('wfActionErrorsExample'), { message: sample }), badge: wfToolMix(errorEvents), events: errorEvents });
      }
      return { actions: actions, otherEvents: researchRendered ? [] : groups.research };
    }

    function wfSkillDocPath(value) {
      const path = text(value).replace(/\\/g, '/');
      // A real pstack skill lives at skills/<name>/SKILL.md (or worker.md).
      // A nested path like skills/poteto-mode/<name>/SKILL.md is a common wrong
      // lookup: keep it as an attempted read of <name> under its parent.
      const nested = /(?:^|\/)skills?\/([^/]+)\/([^/]+)\/(?:SKILL|worker)\.md$/i.exec(path);
      if (nested) return { name: nested[2], parent: nested[1], nested: true, path: path };
      const flat = /(?:^|\/)skills?\/([^/]+)\/(?:SKILL|worker)\.md$/i.exec(path);
      if (flat) return { name: flat[1], parent: '', nested: false, path: path };
      return null;
    }

    function wfDeriveSkillEvidence(events, t) {
      const invokedMap = {}; const readMap = {}; const failedMap = {};
      for (let i = 0; i < events.length; i += 1) {
        const ev = events[i];
        if (!ev || ev.kind !== 'tool') continue;
        const args = parseToolInput(ev.input);
        const name = text(ev.name).toLowerCase();
        if (name === 'skill') {
          const skillName = text(args.name || args.skill || ev.summary).trim();
          if (!skillName) continue;
          if (!invokedMap[skillName]) invokedMap[skillName] = { name: skillName, count: 0, events: [], ok: 0, via: 'tool', why: t('wfKeySkillsWhyTool'), result: t('wfKeySkillsLoaded') };
          invokedMap[skillName].count += 1;
          invokedMap[skillName].events.push(ev);
          if (ev.status === 'ok') invokedMap[skillName].ok += 1;
        } else if (name === 'read') {
          const doc = wfSkillDocPath(args.file_path || args.path || ev.summary);
          if (!doc) continue;
          const failed = ev.status === 'error' || /^(?:Error:\s*)?(?:cannot read|ENOENT)\b/i.test(text(ev.output));
          if (failed) {
            if (!failedMap[doc.name]) failedMap[doc.name] = { name: doc.name, count: 0, parent: doc.parent, nested: doc.nested, paths: [], reason: t('wfSkillReadFailureReason') };
            failedMap[doc.name].count += 1;
            if (doc.path && failedMap[doc.name].paths.indexOf(doc.path) === -1) failedMap[doc.name].paths.push(doc.path);
          } else {
            if (!readMap[doc.name]) readMap[doc.name] = { name: doc.name, count: 0, ok: 0 };
            readMap[doc.name].count += 1;
            readMap[doc.name].ok += 1;
          }
        }
      }
      const invoked = Object.keys(invokedMap).map(function (key) { return invokedMap[key]; });
      invoked.sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); });
      const readOnly = Object.keys(readMap).map(function (key) { return readMap[key]; });
      readOnly.sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); });
      const failedReads = Object.keys(failedMap).map(function (key) { return failedMap[key]; });
      failedReads.sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); });
      let readCount = 0;
      for (let i = 0; i < readOnly.length; i += 1) readCount += readOnly[i].count;
      let failedReadCount = 0;
      for (let i = 0; i < failedReads.length; i += 1) failedReadCount += failedReads[i].count;
      return { invoked: invoked, readOnly: readOnly, readCount: readCount, failedReads: failedReads, failedReadCount: failedReadCount };
    }

    function wfDeriveRootSkillEvidence(events, t, requestText, rootDetail) {
      const evidence = wfDeriveSkillEvidence(events, t);
      const slash = /^\/([A-Za-z][A-Za-z0-9_-]*)(?:\s|$)/.exec(text(requestText).trim());
      if (slash) {
        const known = asArray(rootDetail && rootDetail.skills).some(function (item) { return item && item.name === slash[1]; });
        if (known) {
          let found = null;
          for (let i = 0; i < evidence.invoked.length; i += 1) if (evidence.invoked[i].name === slash[1]) found = evidence.invoked[i];
          if (found) { found.via = 'slash'; found.count += 1; found.why = t('wfKeySkillsWhySlash'); }
          else evidence.invoked.push({ name: slash[1], count: 1, events: [], ok: 1, via: 'slash', why: t('wfKeySkillsWhySlash'), result: t('wfKeySkillsLoaded') });
        }
      }
      return evidence;
    }

    function wfLatestTurn(timeline) {
      const list = asArray(timeline);
      let user = null;
      for (let i = 0; i < list.length; i += 1) {
        const ev = list[i];
        if (ev && ev.kind === 'user' && typeof ev.turn === 'number') user = ev;
      }
      if (!user) return { turn: null, user: null, turnItem: null };
      let turnItem = null;
      for (let i = 0; i < list.length; i += 1) {
        const ev = list[i];
        if (ev && ev.kind === 'turn' && ev.turn === user.turn) turnItem = ev;
      }
      return { turn: user.turn, user: user, turnItem: turnItem };
    }

    function wfTurnInfo(timeline, turnNumber) {
      const list = asArray(timeline);
      let user = null; let turnItem = null;
      for (let i = 0; i < list.length; i += 1) {
        const ev = list[i];
        if (!ev) continue;
        if (ev.kind === 'user' && ev.turn === turnNumber && !user) user = ev;
        if (ev.kind === 'turn' && ev.turn === turnNumber) turnItem = ev;
      }
      return { turn: typeof turnNumber === 'number' ? turnNumber : null, user: user, turnItem: turnItem };
    }

    function wfLooksLikeActionRequest(raw) {
      const value = text(raw).replace(/\s+/g, ' ').trim();
      if (!value) return false;
      if (/^(?:请帮我|请|麻烦你|麻烦|给我|替我|把|将|给|再|先|继续|按|按照|照着|就按|开始|实现|修改|改|修|加|增加|添加|删|删除|更新|替换|生成|写|做|优化|检查|处理|调整|支持|补|去掉|隐藏|重做|做成|改成|换成|运行|执行|跑|提交|推送|发布|部署)/.test(value)) return true;
      if (/(?:帮我|麻烦你|请你|替我|给我)[\s\S]{0,24}(?:改|修|加|做|写|实现|处理|更新|优化|检查|生成|增加|删除|调整|支持|去掉|隐藏)/.test(value)) return true;
      if (/(?:需要|应该|必须|务必|能不能|能否|可以)(?:修改|改|修|加|实现|更新|优化|处理|调整|支持|补|删|去掉|隐藏)/.test(value)) return true;
      if (/(?:按这个做|按这个实现|就这样做|照着做|照做|开始做|实现一下|改一下|改下|修一下|修下|加一下|加上|隐藏掉)/.test(value)) return true;
      return false;
    }

    function wfTurnActionSignal(timeline, turn) {
      const events = asArray(timeline).filter(function (ev) { return ev && ev.turn === turn && ev.kind === 'tool'; });
      for (let i = 0; i < events.length; i += 1) {
        const ev = events[i];
        const kind = wfClassifyEvent(ev);
        if (kind === 'artifact' || kind === 'delivery' || kind === 'dispatch' || kind === 'verify') return kind;
        if (kind === 'config' && text(ev.name).toLowerCase() === 'plugin_manager') return 'config';
      }
      return '';
    }

    function wfBuildRequestIndex(timeline, t) {
      const list = asArray(timeline);
      const seen = new Set(); const utterances = [];
      for (let i = 0; i < list.length; i += 1) {
        const ev = list[i];
        if (!ev || ev.kind !== 'user' || typeof ev.turn !== 'number' || seen.has(ev.turn)) continue;
        seen.add(ev.turn);
        const raw = text(ev.text).replace(/\s+/g, ' ').trim();
        const info = wfTurnInfo(list, ev.turn);
        const signal = wfTurnActionSignal(list, ev.turn);
        const action = !!signal || wfLooksLikeActionRequest(raw);
        utterances.push({
          turn: ev.turn, at: num(ev.at), endedAt: info.turnItem && info.turnItem.endedAt ? num(info.turnItem.endedAt) : 0,
          text: raw || t('emptyMessage'), running: !!(info.turnItem && info.turnItem.status === 'running'),
          user: ev, turnItem: info.turnItem, kind: action ? 'action' : 'inquiry', signal: signal,
        });
      }
      const units = []; let pending = [];
      const buildMember = function (item, role) {
        return { turn: item.turn, at: item.at, text: item.text, role: role, signal: item.signal || '' };
      };
      const pushAction = function (action) {
        const members = pending.concat([action]);
        const turns = members.map(function (item) { return item.turn; });
        units.push({
          id: 'request-' + action.turn, turn: action.turn, at: pending.length ? pending[0].at : action.at,
          endedAt: action.endedAt, text: action.text, title: action.text, kind: 'action', signal: action.signal,
          turns: turns, inquiryTurns: pending.map(function (item) { return item.turn; }), contextCount: pending.length,
          inputs: members.map(function (item) { return buildMember(item, item.kind === 'action' ? 'primary' : 'clarify'); }),
          running: action.running, user: action.user, turnItem: action.turnItem,
        });
        pending = [];
      };
      for (let i = 0; i < utterances.length; i += 1) {
        const item = utterances[i];
        if (item.kind === 'action') pushAction(item);
        else pending.push(item);
      }
      if (pending.length) {
        const anchor = pending[pending.length - 1];
        units.push({
          id: 'discussion-' + anchor.turn, turn: anchor.turn, at: pending[0].at, endedAt: anchor.endedAt,
          text: pending[0].text, title: pending[0].text, kind: 'discussion', signal: '',
          turns: pending.map(function (item) { return item.turn; }), inquiryTurns: pending.map(function (item) { return item.turn; }), contextCount: pending.length,
          running: pending.some(function (item) { return item.running; }), user: anchor.user, turnItem: anchor.turnItem,
          questions: pending.map(function (item) { return { turn: item.turn, at: item.at, text: item.text }; }),
          inputs: pending.map(function (item) { return buildMember(item, 'inquiry'); }),
        });
      }
      return units;
    }

    function wfBuildEvidence(events, t) {
      const list = [];
      for (let i = 0; i < events.length; i += 1) {
        const ev = events[i];
        if (!wfIsVerification(ev)) continue;
        const tone = wfEvidenceTone(ev);
        const kind = wfVerificationKind(ev);
        const explanation = wfVerificationExplanation(ev, tone, kind, t);
        list.push({
          id: ev.callId || ('ev-' + i),
          index: list.length + 1,
          event: ev,
          tone: tone,
          kind: kind,
          kindLabel: wfVerificationKindLabel(kind, t),
          purpose: wfVerificationPurpose(kind, t),
          readNote: explanation.read,
          artifactNote: explanation.artifact,
          title: wfToolLabel(ev),
          command: wfToolCommand(ev) || wfToolLabel(ev),
          outcome: wfVerificationOutcome(ev, t),
          at: num(ev.at),
          durationMs: num(ev.durationMs),
        });
      }
      return list;
    }

    function wfToneCounts(candidates) {
      let ok = 0; let running = 0; let failed = 0;
      for (let i = 0; i < candidates.length; i += 1) {
        const tone = candidates[i].tone;
        if (tone === 'active') running += 1;
        else if (tone === 'error') failed += 1;
        else ok += 1;
      }
      return { ok: ok, running: running, failed: failed };
    }

    function wfGateTone(counts, total) {
      if (!total) return 'waiting';
      if (counts.running > 0) return 'active';
      if (counts.failed > 0) return 'error';
      return 'done';
    }

    function wfGateState(t, tone, total) {
      if (tone === 'active') return t('wfGateRunning');
      if (tone === 'error') return t('wfGateFailed');
      if (tone === 'done') return fmt(t('wfGateDone'), { n: formatNumber(total) });
      return t('wfGateNone');
    }

    const FLOW_TEMPLATES_URL = '/api/pstack-observer/flow-templates';

    function wfTemplateSkillAliases(rawName) {
      return text(rawName).split(/\s*\/\s*/).map(function (item) { return item.trim(); }).filter(Boolean);
    }

    function wfTemplateSkillMatches(expected, actual) {
      const want = text(expected).toLowerCase();
      const got = text(actual).toLowerCase();
      if (!want || !got) return false;
      if (want === got) return true;
      if (want.indexOf('<app>') !== -1) {
        const prefix = want.split('<app>')[0];
        return prefix.length > 1 && got.indexOf(prefix) === 0;
      }
      return false;
    }

    function wfTemplateExpectedSkills(node) {
      const out = [];
      const rows = asArray(node && node.proto && node.proto.skills);
      for (let i = 0; i < rows.length; i += 1) {
        const aliases = wfTemplateSkillAliases(rows[i].name);
        for (let j = 0; j < aliases.length; j += 1) if (out.indexOf(aliases[j]) === -1) out.push(aliases[j]);
      }
      return out;
    }

    function wfTemplateSkillState(expectedName, observedSkills) {
      if (!observedSkills) return { kind: 'none', count: 0 };
      const match = function (row) { return wfTemplateSkillMatches(expectedName, row.name); };
      const invoked = observedSkills.invoked.find(match);
      if (invoked) return { kind: 'invoked', count: invoked.count, name: invoked.name };
      const read = observedSkills.readOnly.find(match);
      if (read) return { kind: 'read', count: read.count, name: read.name };
      const failed = observedSkills.failedReads.find(match);
      if (failed) return { kind: 'failed', count: failed.count, name: failed.name };
      return { kind: 'none', count: 0 };
    }

    function wfTemplatePrincipleId(name) {
      const raw = text(name);
      if (raw === 'Sequence Work into Verifiable Units') return 'principle-sequence-verifiable-units';
      return 'principle-' + raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }

    function wfTemplateEventInfo(entry) {
      const ev = entry.ev;
      const args = parseToolInput(ev.input);
      const name = text(ev.name).toLowerCase();
      const argsPath = text(args.file_path || args.path || '').replace(/\\/g, '/');
      const doc = name === 'read' ? wfSkillDocPath(argsPath || ev.summary) : null;
      const skillName = name === 'skill' ? text(args.name || args.skill || ev.summary).trim() : '';
      const classified = wfClassifyEvent(ev);
      let kind = classified;
      if (name === 'skill') kind = 'skill';
      else if (name === 'todo_write') kind = 'plan';
      else if (name === 'read_image' || /screenshot|snapshot|image.?diff|pixelmatch|playwright|control-ui/i.test(name + ' ' + text(args.description || ''))) kind = 'visual';
      else if (/^pstack_subagent$|^connector_subagent$|^subagent$|^task$/.test(name)) kind = 'dispatch';
      else if (/^send_message$/.test(name)) kind = 'dispatch';
      else if (/control-ui|control-cli|playwright/i.test(name)) kind = 'visual';
      const metaRead = !!doc || PLAYBOOK_PATH_RE.test(argsPath) || FALLBACK_PATH_RE.test(argsPath);
      const hay = [name, ev.summary, ev.input, ev.output, args.command, args.description, args.pattern, args.query].filter(Boolean).join(' ').toLowerCase();
      return { entry: entry, ev: ev, name: name, kind: kind, skillName: skillName, doc: doc, metaRead: metaRead, hay: hay };
    }

    function wfTemplateEventScore(template, rawNode, nodeIndex, info, context) {
      const icon = text(rawNode.icon);
      const title = text(rawNode.title);
      const kind = info.kind;
      let score = 0;
      if ((template.id === 'feature' || template.id === 'prototype') && icon === 'search' && kind === 'research' && info.at > context.firstActionAt) return 0;
      if (info.skillName) {
        const aliases = wfTemplateExpectedSkills(rawNode);
        for (let i = 0; i < aliases.length; i += 1) {
          if (wfTemplateSkillMatches(aliases[i], info.skillName)) { score += 12; break; }
        }
        if (template.id === 'skill-interrogate' && info.skillName.toLowerCase() === 'interrogate' && nodeIndex === 0) score += 7;
        if (/^(?:why|how)$/i.test(info.skillName) && (icon === 'search' || info.skillName.toLowerCase() === 'why' && title.indexOf('动机') !== -1)) score += 5;
        if (/^architect$/i.test(info.skillName) && (icon === 'structure' || icon === 'fix')) score += 3;
        if (/^benchmark-checklist$/i.test(info.skillName) && (icon === 'measure' || icon === 'compare')) score += 7;
        if (/^show-me-your-work$/i.test(info.skillName) && /决策|日志|轨迹/.test(title)) score += 8;
        if (/^interrogate$/i.test(info.skillName) && /审查|评审/.test(title)) score += 6;
        if (/^opening-a-pr$/i.test(info.skillName) && icon === 'deliver') score += 8;
        if (/^(?:deslop|no-comments)$/i.test(info.skillName) && (icon === 'fix' || icon === 'deliver')) score += 4;
        if (/^(?:control-ui|control-cli)$/i.test(info.skillName) && (icon === 'verify' || icon === 'measure' || icon === 'compare')) score += 5;
        if (/^(?:arena|swarm)$/i.test(info.skillName) && (icon === 'split' || icon === 'verify' || /并行|候选|验证/.test(title))) score += 5;
        if (/^tdd$/i.test(info.skillName) && (icon === 'verify' || icon === 'bug' || icon === 'commit' || icon === 'fix')) score += 3;
      }
      const implementationNode = /实现|构建|修复|迁移|实验|owner/.test(title) && (icon === 'split' || icon === 'fix' || icon === 'migrate');
      if (!info.entry.root && kind === 'research' && implementationNode) score += 4;
      if (kind === 'artifact' && implementationNode) score += 5;
      if (kind === 'research') {
        if (icon === 'search') score += 3;
        if (icon === 'structure' && /追踪|定位|源码|整理|重建|加载|设计/.test(title)) score += 2;
        if (icon === 'route' && /参考|找|选择|决定/.test(title)) score += 1;
        if (template.id === 'worktree-cleanup' && /df\s+-h|git\s+worktree|worktree|审计/i.test(info.hay) && icon === 'measure') score += 5;
        if (template.id === 'trace-forensics' && icon === 'migrate' && /sqlite|query|parse|profile|trace|heap/i.test(info.hay)) score += 4;
        if (template.id === 'runtime-forensics' && icon === 'search' && /profile|heap|trace|cdp|spawn|process|pid/i.test(info.hay)) score += 4;
        if (template.id === 'session-pickup' && /git\s+(log|diff|status|branch|worktree)/i.test(info.hay) && icon === 'structure') score += 5;
        if (template.id === 'worktree-cleanup' && icon === 'search' && /pinned|active|chat|verify-recent|transcript/i.test(info.hay)) score += 4;
      } else if (kind === 'artifact') {
        if (icon === 'fix' || icon === 'subtract' || icon === 'migrate') score += 4;
        else if (icon === 'structure' || icon === 'commit') score += 2;
        else if (icon === 'bug') score += 1;
        if (template.id === 'authoring-a-skill' && icon === 'fix' && /SKILL\.md|skill/i.test(info.hay)) score += 4;
        if (template.id === 'opening-a-pr' && icon === 'structure' && /git\s+worktree|git\s+rebase|git\s+checkout|git\s+commit/i.test(info.hay)) score += 4;
        if (template.id === 'opening-a-pr' && /deslop|clean.?up/i.test(info.hay) && icon === 'fix') score += 5;
        if (template.id === 'prototype' && /\/tmp\/|scratch/i.test(info.hay) && icon === 'fix') score += 4;
        if (template.id === 'visual-parity' && icon === 'migrate') score += 5;
        if (template.id === 'worktree-cleanup' && icon === 'commit' && /rm\s+-rf|git\s+worktree\s+remove|git\s+worktree\s+prune/i.test(info.hay)) score += 13;
      } else if (kind === 'dispatch') {
        if (icon === 'split') score += 7;
        if (/并行|owner|对抗者|分派|委派|候选/.test(title)) score += 4;
        if (template.id === 'eval' && icon === 'split') score += 4;
      } else if (kind === 'verify') {
        if (icon === 'verify') score += 5;
        if (icon === 'measure' || icon === 'compare') score += 4;
        if (icon === 'pin' || icon === 'bug' || icon === 'commit') score += 3;
        if (/实验|修复|探针|验证|复验|复核/.test(title) && icon === 'fix') score += 3;
        if (template.id === 'hillclimb' && (icon === 'measure' || icon === 'compare' || icon === 'fix')) score += 1;
        if (template.id === 'autopilot-full' && icon === 'review' && /审计|门禁/.test(title)) score += 1;
      } else if (kind === 'delivery') {
        if (icon === 'deliver') score += 7;
        if (icon === 'commit') score += 4;
        if (icon === 'migrate' || icon === 'pin') score += 3;
        if (template.id === 'autopilot-full' && icon === 'review' && /审计|回执|门禁/.test(title)) score += 1;
      } else if (kind === 'plan') {
        if (icon === 'plan') score += 6;
        if (icon === 'pin' || icon === 'structure') score += 2;
        if (template.id === 'multi-phase-plan' && icon === 'compare') score += 5;
        if (template.id === 'feature' && icon === 'plan') score += 3;
      } else if (kind === 'visual') {
        if (icon === 'verify') score += 5;
        if (icon === 'pin' || icon === 'measure' || icon === 'compare') score += 3;
        if (icon === 'fix' && template.id === 'prototype') score += 1;
      }
      if (info.name === 'read' && /\.(?:png|jpg|jpeg|webp)$/i.test(text(parseToolInput(info.ev.input).file_path || ''))) {
        if (icon === 'verify' || icon === 'pin') score += 2;
      }
      if (info.metaRead) {
        let matchedDoc = false;
        if (info.doc) {
          const aliases = wfTemplateExpectedSkills(rawNode);
          for (let di = 0; di < aliases.length; di += 1) {
            if (wfTemplateSkillMatches(aliases[di], info.doc.name)) { matchedDoc = true; break; }
          }
        }
        score = matchedDoc ? Math.max(score, 8) : 0;
      }
      if (template.id === 'opening-a-pr' && kind === 'artifact' && icon === 'fix' && !/deslop|clean.?up/i.test(info.hay)) score = 0;
      if (template.id === 'skill-interrogate' && kind === 'verify' && icon === 'verify') score += 2;
      if (template.id === 'skill-interrogate' && kind === 'delivery' && icon === 'deliver') score += 2;
      return Math.max(0, score);
    }

    function wfBuildTemplateProjection(params) {
      const t = params.t;
      const catalog = asArray(params.catalog);
      if (!catalog.length) return null;
      const hitResult = params.hitResult;
      const rootSkills = params.rootSkillEvidence;
      const byId = new Map();
      for (let i = 0; i < catalog.length; i += 1) if (catalog[i] && catalog[i].id) byId.set(catalog[i].id, catalog[i]);
      let def = null; let source = null;
      const hits = asArray(hitResult && hitResult.hits);
      for (let i = 0; i < hits.length && !def; i += 1) if (byId.has(hits[i].id)) { def = byId.get(hits[i].id); source = { kind: hits[i].kind, id: hits[i].id, at: hits[i].at, via: hits[i].via }; }
      if (!def && rootSkills) {
        const invoked = asArray(rootSkills.invoked);
        for (let i = 0; i < invoked.length && !def; i += 1) {
          const name = text(invoked[i].name).toLowerCase();
          if (!name || name === 'poteto-mode' || name.indexOf('principle-') === 0) continue;
          const candidate = 'skill-' + name.replace(/_/g, '-');
          if (byId.has(candidate)) { def = byId.get(candidate); source = { kind: 'standalone-skill', id: candidate, at: invoked[i].events && invoked[i].events[0] ? invoked[i].events[0].at : params.requestAt, via: invoked[i].via, skillName: invoked[i].name }; }
        }
      }
      if (!def && byId.has(FALLBACK_ENTRY)) {
        def = byId.get(FALLBACK_ENTRY);
        source = { kind: 'fallback-default', id: FALLBACK_ENTRY, at: params.requestAt, via: 'default' };
      }
      if (!def) return null;

      const pool = [];
      for (let i = 0; i < params.rootTools.length; i += 1) pool.push({ ev: params.rootTools[i], owner: params.ownerMain, root: true, childId: '' });
      for (let ci = 0; ci < params.childInsights.length; ci += 1) {
        const child = params.childInsights[ci];
        const owner = text(child.name) || text(child.label) || child.id;
        const childEvents = asArray(child.timeline).filter(function (ev) { return ev && ev.kind === 'tool'; });
        for (let ei = 0; ei < childEvents.length; ei += 1) pool.push({ ev: childEvents[ei], owner: owner, root: false, childId: child.id });
      }
      pool.sort(function (a, b) { return num(a.ev.at) - num(b.ev.at); });
      const infos = [];
      for (let i = 0; i < pool.length; i += 1) {
        const info = wfTemplateEventInfo(pool[i]);
        infos.push(info);
      }
      const times = infos.map(function (info) { return num(info.ev.at, params.requestAt); });
      const firstAt = times.length ? Math.min.apply(null, times) : params.requestAt;
      const lastAt = times.length ? Math.max.apply(null, times) : params.requestEndAt;
      const span = Math.max(1, lastAt - firstAt);
      let firstActionAt = Infinity;
      for (let ai = 0; ai < infos.length; ai += 1) {
        if (infos[ai].kind === 'artifact' || infos[ai].kind === 'dispatch' || infos[ai].kind === 'delivery') firstActionAt = Math.min(firstActionAt, num(infos[ai].ev.at, params.requestAt));
      }
      const scoreContext = Object.assign({}, params, { firstActionAt: firstActionAt });
      const matches = def.nodes.map(function () { return []; });
      const matchedEntries = def.nodes.map(function () { return []; });
      const assigned = new Set();
      const count = def.nodes.length;
      for (let ii = 0; ii < infos.length; ii += 1) {
        const info = infos[ii];
        const at = num(info.ev.at, params.requestAt);
        info.at = at;
        const progress = Math.max(0, Math.min(1, (at - firstAt) / span));
        let bestScore = 0; const best = [];
        for (let ni = 0; ni < count; ni += 1) {
          const score = wfTemplateEventScore(def, def.nodes[ni], ni, info, scoreContext);
          if (score > bestScore) { bestScore = score; best.length = 0; best.push(ni); }
          else if (score > 0 && score === bestScore) best.push(ni);
        }
        if (!bestScore || !best.length) continue;
        let chosen = best[0];
        if (best.length > 1) {
          let bestDist = Infinity;
          for (let bi = 0; bi < best.length; bi += 1) {
            const pos = count > 1 ? best[bi] / (count - 1) : 0;
            const dist = Math.abs(pos - progress);
            if (dist < bestDist) { bestDist = dist; chosen = best[bi]; }
          }
        }
        matches[chosen].push(info);
        matchedEntries[chosen].push(info.entry);
        assigned.add(info);
      }
      const outsideEvents = infos.filter(function (info) { return !assigned.has(info) && !info.metaRead; }).map(function (info) { return info.ev; });

      const skillEvidence = params.skillEvidence;
      const assistantText = params.assistantText.toLowerCase();
      const expectedAll = [];
      for (let ni = 0; ni < def.nodes.length; ni += 1) {
        const aliases = wfTemplateExpectedSkills(def.nodes[ni]);
        for (let ai = 0; ai < aliases.length; ai += 1) if (expectedAll.indexOf(aliases[ai].toLowerCase()) === -1) expectedAll.push(aliases[ai].toLowerCase());
      }
      if (def.id === 'skill-interrogate') expectedAll.push('interrogate');
      const outsideSkills = [];
      if (skillEvidence) {
        for (let i = 0; i < skillEvidence.invoked.length; i += 1) {
          const row = skillEvidence.invoked[i];
          const nm = text(row.name);
          if (!nm || nm === 'poteto-mode' || nm.indexOf('principle-') === 0) continue;
          let expected = false;
          for (let ai = 0; ai < expectedAll.length; ai += 1) if (wfTemplateSkillMatches(expectedAll[ai], nm)) { expected = true; break; }
          if (!expected) outsideSkills.push({ name: nm, kind: 'invoked', count: row.count });
        }
        for (let i = 0; i < skillEvidence.readOnly.length; i += 1) {
          const row = skillEvidence.readOnly[i];
          const nm = text(row.name);
          if (!nm || nm === 'poteto-mode' || nm.indexOf('principle-') === 0) continue;
          let expected = false;
          for (let ai = 0; ai < expectedAll.length; ai += 1) if (wfTemplateSkillMatches(expectedAll[ai], nm)) { expected = true; break; }
          if (!expected) outsideSkills.push({ name: nm, kind: 'read', count: row.count });
        }
        for (let i = 0; i < skillEvidence.failedReads.length; i += 1) {
          const row = skillEvidence.failedReads[i];
          const nm = text(row.name);
          if (!nm || nm.indexOf('principle-') === 0) continue;
          let expected = false;
          for (let ai = 0; ai < expectedAll.length; ai += 1) if (wfTemplateSkillMatches(expectedAll[ai], nm)) { expected = true; break; }
          if (!expected) outsideSkills.push({ name: nm, kind: 'failed', count: row.count });
        }
      }

      const dedupedOutside = [];
      const outsideRank = { invoked: 3, read: 2, failed: 1 };
      for (let i = 0; i < outsideSkills.length; i += 1) {
        const row = outsideSkills[i];
        const same = dedupedOutside.find(function (x) { return x.name.toLowerCase() === row.name.toLowerCase(); });
        if (!same) dedupedOutside.push({ name: row.name, kind: row.kind, count: row.count });
        else if ((outsideRank[row.kind] || 0) > (outsideRank[same.kind] || 0)) { same.kind = row.kind; same.count = row.count; }
        else if (same.kind === row.kind) same.count += row.count;
      }
      const columns = count === 6 ? { xs: [12, 234, 456, 678, 900, 1122], width: 192 }
        : (function () {
          const gap = 34;
          const width = Math.min(232, Math.floor((1320 - 24 - gap * (count - 1)) / count));
          const total = count * width + (count - 1) * gap;
          const start = Math.round((1320 - total) / 2);
          const xs = [];
          for (let i = 0; i < count; i += 1) xs.push(start + i * (width + gap));
          return { xs: xs, width: width };
        })();
      const observedPrivilege = {
        invoked: skillEvidence ? skillEvidence.invoked : [],
        readOnly: skillEvidence ? skillEvidence.readOnly : [],
        failedReads: skillEvidence ? skillEvidence.failedReads : [],
      };
      const nodes = def.nodes.map(function (raw, i) {
        const list = matches[i];
        const allEntries = matchedEntries[i];
        const displayList = list.slice(-8);
        const events = displayList.map(function (info) { return info.ev; }).filter(Boolean);
        const owners = [];
        for (let li = 0; li < list.length; li += 1) if (list[li].entry.owner && owners.indexOf(list[li].entry.owner) === -1) owners.push(list[li].entry.owner);
        const runningMatch = list.some(function (info) { return info.ev.status === 'running'; });
        const errorMatch = list.some(function (info) { return info.ev.status === 'error'; });
        const okMatch = list.some(function (info) { return info.ev.status === 'ok'; });
        let tone = 'waiting'; let state = t('wfTplNotObserved');
        if (list.length) {
          if (runningMatch) { tone = 'active'; state = t('wfTplRunningStatus'); }
          else if (errorMatch && !okMatch) { tone = 'error'; state = t('wfTplErrorStatus'); }
          else { tone = 'done'; state = t('wfTplObservedStatus'); }
        }
        const skillStates = asArray(raw.proto && raw.proto.skills).map(function (row) {
          const aliases = wfTemplateSkillAliases(row.name);
          let best = { kind: 'none', count: 0 };
          for (let ai = 0; ai < aliases.length; ai += 1) {
            const st = wfTemplateSkillState(aliases[ai], observedPrivilege);
            if (st.kind !== 'none') { best = st; break; }
          }
          return { raw: row, state: best, conditional: /条件|可选|按需/.test(text(row.role)) };
        });
        const principles = asArray(raw.proto && raw.proto.principles).map(function (row) {
          const id = wfTemplatePrincipleId(row.name);
          const invoked = observedPrivilege.invoked.some(function (x) { return text(x.name).toLowerCase() === id; });
          const read = observedPrivilege.readOnly.some(function (x) { return text(x.name).toLowerCase() === id; });
          const stated = assistantText.indexOf(text(row.name).toLowerCase()) !== -1 || assistantText.indexOf(id) !== -1;
          let stateName = 'required';
          if (stated && list.length > 0) stateName = 'evidence';
          else if (stated) stateName = 'stated';
          else if (invoked || read) stateName = 'read';
          return { raw: row, state: stateName, id: id, seenEvidence: invoked || read, stated: stated, matched: list.length };
        });
        const evidenceCount = new Set();
        for (let li = 0; li < list.length; li += 1) evidenceCount.add(list[li].ev.callId || li);
        return {
          id: 'tpl-' + def.id + '-' + (i + 1), kind: 'template', tone: tone, accent: '', icon: raw.icon || 'work',
          title: raw.title, kickerLabel: owners.length ? owners.slice(0, 2).join(' + ') : t('wfTplTemplateOwner'), kickerState: state, stateTone: tone,
          meta: raw.meta || '', chips: raw.chips || [], startedAt: list.length ? num(list[0].ev.at) : 0, endedAt: list.length ? num(list[list.length - 1].ev.at) : 0, durationMs: 0,
          owner: owners.length ? owners.slice(0, 2).join(' + ') : t('wfTplTemplateOwner'), preset: def.id, events: [], candidates: [], skills: [], stats: [], rationale: [],
          upstream: i === 0 ? [] : [def.nodes[i - 1].title], downstream: i === count - 1 ? [] : [def.nodes[i + 1].title],
          template: {
            def: def, source: source, raw: raw, guide: raw.proto || {}, observedEvents: events, observedInfos: displayList, observedTotal: list.length, owners: owners, status: tone,
            skillStates: skillStates, principles: principles, outsideEvents: i === count - 1 ? outsideEvents : [], outsideSkills: i === count - 1 ? dedupedOutside : [],
            portfolio: (iconIn(raw.icon, ['verify', 'measure', 'compare']) && params.portfolio && params.portfolio.observedCount) ? params.portfolio : null,
            delivery: i === count - 1 ? params.delivery : null,
          },
          rect: { x: columns.xs[i], y: 128, w: columns.width, h: 132 },
        };
      });
      const nodeById = {};
      for (let i = 0; i < nodes.length; i += 1) nodeById[nodes[i].id] = nodes[i];
      const rail = wfBuildTemplateRail(def, nodes, t);
      return {
        def: def, source: source, nodes: nodes, nodeById: nodeById,
        layout: {
          width: 1320, height: 474, nodeY: 128, nodeH: 132, railY: 316, centers: columns.xs.map(function (x) { return x + columns.width / 2; }),
          stages: def.stages.map(function (label, i) { return { number: String(i + 1).padStart(2, '0'), label: label, left: columns.xs[i] }; }),
          loop: def.loop || null, railLinks: def.railLinks || [], rail: rail,
        },
        outsideEvents: outsideEvents, outsideSkills: dedupedOutside,
        totalNodes: nodes.length, observedNodes: nodes.filter(function (n) { return n.template.observedEvents.length > 0; }).length,
      };
    }

    function iconIn(icon, list) { return list.indexOf(icon) !== -1; }

    function wfBuildTemplateRail(def, nodes, t) {
      const source = def.rail;
      if (!source) return null;
      if (source.kind !== 'compare') return source;
      const beforeIndex = def.id === 'bug-fix' ? 0 : (def.id === 'perf-issue' ? 0 : 0);
      const afterIndex = def.id === 'bug-fix' || def.id === 'perf-issue' ? 3 : Math.max(0, nodes.length - 1);
      const beforeNode = nodes[Math.min(beforeIndex, nodes.length - 1)];
      const afterNode = nodes[Math.min(afterIndex, nodes.length - 1)];
      const totalFor = function (node) { return node && node.template ? num(node.template.observedTotal) : 0; };
      const metaFor = function (node) {
        const list = node && node.template ? node.template.observedEvents : [];
        if (!totalFor(node)) return t('wfTplNotObserved');
        const owners = node.template.owners.length ? node.template.owners.join(' / ') : t('wfTplTemplateOwner');
        return owners + ' · ' + formatClock(num(list[0] && list[0].at));
      };
      const statusTone = function (node) {
        if (!node || !node.template || !totalFor(node)) return 'neutral';
        return node.template.status === 'done' ? 'green' : (node.template.status === 'active' ? 'amber' : (node.template.status === 'error' ? 'red' : 'neutral'));
      };
      const before = { tone: statusTone(beforeNode), label: source.before.label, value: totalFor(beforeNode) ? fmt(t('wfTplRailCount'), { n: totalFor(beforeNode) }) : t('wfTplRailNone'), meta: metaFor(beforeNode) };
      const after = { tone: statusTone(afterNode), label: source.after.label, value: totalFor(afterNode) ? fmt(t('wfTplRailCount'), { n: totalFor(afterNode) }) : t('wfTplRailNone'), meta: metaFor(afterNode) };
      const both = totalFor(beforeNode) > 0 && totalFor(afterNode) > 0;
      return {
        kind: 'compare', title: source.title, tag: t('wfTplRailActualTag'), tagTone: both ? 'green' : 'amber', tone: both ? 'green' : 'amber',
        before: before, after: after,
        bridge: { label: source.bridge.label, meta: source.bridge.meta, verdict: both ? t('wfTplRailVerdictReady') : t('wfTplRailVerdictWait'), verdictTone: both ? 'green' : 'amber' },
      };
    }

    function wfBuildTemplateUnionEvidence(rootMessages, rootTools, childInsights, t, requestText, rootDetail) {
      const allEvents = rootTools.slice();
      const allMessages = asArray(rootMessages).slice();
      for (let ci = 0; ci < childInsights.length; ci += 1) {
        const child = childInsights[ci];
        const evs = asArray(child.timeline);
        for (let ei = 0; ei < evs.length; ei += 1) {
          if (!evs[ei]) continue;
          if (evs[ei].kind === 'tool') allEvents.push(evs[ei]);
          else if (evs[ei].kind === 'assistant') allMessages.push(evs[ei]);
        }
      }
      const skillEvidence = wfDeriveRootSkillEvidence(allEvents, t, requestText, rootDetail);
      let assistantText = '';
      for (let i = 0; i < allMessages.length; i += 1) assistantText += '\n' + text(allMessages[i].deliveryText !== undefined ? allMessages[i].deliveryText : allMessages[i].text);
      return { skillEvidence: skillEvidence, assistantText: assistantText };
    }

    function WorkflowTemplateGlyph(props) {
      const kind = props.kind;
      const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };
      if (kind === 'bug') return h('svg', common, h('path', { d: 'M9 8h6v8a3 3 0 01-6 0z' }), h('path', { d: 'M9 11H5m4 4H6m9-4h4m-4 4h3M9 8L7 6m8 2l2-2' }));
      if (kind === 'search') return h('svg', common, h('circle', { cx: 10.5, cy: 10.5, r: 6.5 }), h('path', { d: 'M15.5 15.5L21 21' }));
      if (kind === 'fix') return h('svg', common, h('path', { d: 'M14.7 6.3a4 4 0 01-5 5L5 16l3 3 4.7-4.7a4 4 0 015-5L15 12l-3-3z' }));
      if (kind === 'commit') return h('svg', common, h('circle', { cx: 7, cy: 6, r: 2 }), h('path', { d: 'M7 8v10M7 12h5a4 4 0 000-8h-1' }));
      if (kind === 'deliver') return h('svg', common, h('path', { d: 'M5 15v4h14v-4M12 16V3M8 7l4-4 4 4' }));
      if (kind === 'structure') return h('svg', common, h('rect', { x: 4, y: 4, width: 6, height: 6, rx: 1 }), h('rect', { x: 14, y: 14, width: 6, height: 6, rx: 1 }), h('path', { d: 'M10 7h4v10' }));
      if (kind === 'split') return h('svg', common, h('path', { d: 'M12 5v5M6 19v-3a1 1 0 011-1h10a1 1 0 011 1v3M12 10L6 15M12 10l6 5' }));
      if (kind === 'pin') return h('svg', common, h('circle', { cx: 12, cy: 12, r: 8 }), h('circle', { cx: 12, cy: 12, r: 3 }), h('path', { d: 'M12 2v3M12 19v3M2 12h3M19 12h3' }));
      if (kind === 'subtract') return h('svg', common, h('rect', { x: 4, y: 4, width: 16, height: 16, rx: 3 }), h('path', { d: 'M8 12h8' }));
      if (kind === 'migrate') return h('svg', common, h('path', { d: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4' }));
      if (kind === 'measure') return h('svg', common, h('circle', { cx: 12, cy: 12, r: 8 }), h('path', { d: 'M12 7v5l3 2M8 3h8' }));
      if (kind === 'compare') return h('svg', common, h('path', { d: 'M5 19V9M10 19V5M15 19v-7M20 19V8' }));
      return h('svg', common, h('circle', { cx: 12, cy: 12, r: 8 }), h('circle', { cx: 12, cy: 12, r: 3 }));
    }

    function WorkflowTemplateWires(props) {
      const model = props.model;
      const L = model.layout;
      const colors = { cyan: 'var(--wb-wire-cyan)', green: 'var(--wb-wire-green)', amber: 'var(--wb-wire-amber)', violet: 'var(--wb-wire-violet)', red: 'var(--wb-wire-red)', dim: 'var(--wb-wire-dim)' };
      const paths = [];
      const add = function (key, d, color, dash, width, marker) {
        paths.push(h('path', { key: key, d: d, fill: 'none', stroke: colors[color], strokeWidth: width || 2, strokeDasharray: dash ? '4 5' : undefined, markerEnd: marker === false ? undefined : 'url(#tpl-arrow-' + color + ')' }));
      };
      const cy = L.nodeY + L.nodeH / 2;
      for (let i = 0; i < model.nodes.length - 1; i += 1) {
        const from = model.nodes[i]; const to = model.nodes[i + 1];
        let color = 'dim';
        if (from.template && from.template.status === 'done') color = 'cyan';
        if (to.template && to.template.status === 'done') color = 'green';
        else if (to.template && to.template.status === 'active') color = 'amber';
        else if (to.template && to.template.status === 'error') color = 'red';
        add('main-' + i, 'M' + (from.rect.x + from.rect.w) + ' ' + cy + ' H' + (to.rect.x - 7), color, false, 2);
      }
      if (L.loop) {
        const fromX = L.centers[L.loop.from]; const toX = L.centers[L.loop.to]; const bottom = L.nodeY + L.nodeH; const y = bottom + 24;
        if (L.loop.from === L.loop.to) {
          add('loop', 'M' + (fromX + 42) + ' ' + bottom + ' V' + (y - 8) + ' Q' + (fromX + 42) + ' ' + y + ' ' + (fromX + 34) + ' ' + y + ' H' + (fromX - 34) + ' Q' + (fromX - 42) + ' ' + y + ' ' + (fromX - 42) + ' ' + (y - 8) + ' V' + (bottom + 6), 'amber', true, 1.8);
        } else {
          add('loop', 'M' + fromX + ' ' + bottom + ' V' + (y - 8) + ' Q' + fromX + ' ' + y + ' ' + (fromX - 8) + ' ' + y + ' H' + (toX + 8) + ' Q' + toX + ' ' + y + ' ' + toX + ' ' + (y - 8) + ' V' + (bottom + 6), 'amber', true, 1.8);
        }
      }
      for (let i = 0; i < (L.railLinks || []).length; i += 1) {
        const link = L.railLinks[i]; const bottom = L.nodeY + L.nodeH;
        add('rail-link-' + i, 'M' + link.x + ' ' + bottom + ' V' + L.railY, 'violet', true, 1.4, false);
      }
      return h('svg', { className: 'pso-wf-wires', viewBox: '0 0 ' + L.width + ' ' + L.height, style: { height: L.height + 'px', width: L.width + 'px' }, 'aria-hidden': 'true', focusable: 'false' },
        h('defs', null, Object.keys(colors).map(function (name) {
          return h('marker', { key: name, id: 'tpl-arrow-' + name, viewBox: '0 0 10 10', refX: 8.6, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
            h('path', { d: 'M1 1L9 5L1 9', fill: 'none', stroke: colors[name], strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }));
        })), paths);
    }

    function WorkflowTemplateRail(props) {
      const rail = props.rail;
      if (!rail) return null;
      if (rail.kind === 'compare') {
        return h('div', { className: 'pso-tpl-rail pso-tpl-tone is-' + (rail.tone || 'amber'), 'data-template-rail': 'compare', style: { top: 316 + 'px' } },
          h('div', { className: 'pso-tpl-railhead' }, h('span', { className: 'pso-tpl-railtitle' }, rail.title), h('span', { className: 'pso-tpl-railtag pso-tpl-tone is-' + (rail.tagTone || 'green') }, rail.tag)),
          h('div', { className: 'pso-tpl-cmp' },
            h('div', { className: 'pso-tpl-evcard pso-tpl-tone is-' + rail.before.tone }, h('span', { className: 'pso-tpl-evlabel' }, rail.before.label), h('strong', { className: 'pso-tpl-evvalue' }, rail.before.value), h('span', { className: 'pso-tpl-evmeta' }, rail.before.meta)),
            h('div', { className: 'pso-tpl-bridge' }, h('span', { className: 'pso-tpl-bridgearrow', 'aria-hidden': 'true' }, '────▶'), h('strong', null, rail.bridge.label), h('small', null, rail.bridge.meta), rail.bridge.verdict ? h('span', { className: 'pso-tpl-verdict pso-tpl-tone is-' + (rail.bridge.verdictTone || 'green') }, rail.bridge.verdict) : null),
            h('div', { className: 'pso-tpl-evcard pso-tpl-tone is-' + rail.after.tone }, h('span', { className: 'pso-tpl-evlabel' }, rail.after.label), h('strong', { className: 'pso-tpl-evvalue' }, rail.after.value), h('span', { className: 'pso-tpl-evmeta' }, rail.after.meta))));
      }
      return h('div', { className: 'pso-tpl-rail', 'data-template-rail': 'cards', style: { top: 316 + 'px' } },
        h('div', { className: 'pso-tpl-railhead' }, h('span', { className: 'pso-tpl-railtitle' }, rail.title), h('span', { className: 'pso-tpl-railtag pso-tpl-tone is-' + (rail.tagTone || 'violet') }, rail.tag)),
        h('div', { className: 'pso-tpl-cards' }, asArray(rail.items).map(function (item, i) {
          return h('div', { key: i, className: 'pso-tpl-branchcard pso-tpl-tone is-' + (item.tone || 'violet') },
            h('div', { className: 'pso-tpl-cardhead' }, h('span', { className: 'pso-tpl-badge' }, item.badge), h('strong', { className: 'pso-tpl-cardtitle' }, item.title)),
            h('p', { className: 'pso-tpl-cardbody' }, item.body),
            asArray(item.chips).length ? h('div', { className: 'pso-tpl-cardchips' }, item.chips.map(function (chip) { return h('span', { key: chip }, chip); })) : null,
            item.note ? h('p', { className: 'pso-tpl-cardnote' }, item.note) : null);
        })));
    }

    function WorkflowTemplateDetails(props) {
      const t = props.t; const node = props.node; const tpl = node.template; const guide = tpl.guide;
      const stateLabel = { evidence: t('wfTplStateEvidence'), stated: t('wfTplStateStated'), read: t('wfTplStateRead'), required: t('wfTplStateRequired') };
      const skillLabel = { invoked: t('wfTplSkillInvoked'), read: t('wfTplSkillRead'), failed: t('wfTplSkillFailed'), none: t('wfTplSkillNone') };
      const proofText = function (row) {
        if (row.state === 'evidence') return fmt(t('wfTplProofEvidence'), { n: row.matched });
        if (row.state === 'stated') return t('wfTplProofStated');
        if (row.state === 'read') return fmt(t('wfTplProofRead'), { name: row.id });
        return t('wfTplProofRequired');
      };
      const observed = tpl.observedInfos;
      const sourceKind = tpl.source ? tpl.source.kind : '';
      const sourceText = sourceKind === 'fallback-default'
        ? t('wfTplSourceFallbackDefault') + ' · ' + tpl.def.id
        : sourceKind === 'standalone-skill'
          ? t('wfTplSourceStandalone') + ' · ' + tpl.def.id
          : (tpl.def.kindLabel === '兜底技能' ? t('wfTplSourceFallback') : t('wfTplSourcePlaybook')) + ' · ' + tpl.def.id;
      return h('div', { className: 'pso-tpl-detail', 'data-template-id': tpl.def.id },
        h('div', { className: 'pso-tpl-source', 'data-template-source': sourceKind || 'template' }, sourceText),
        h('section', { className: 'pso-wf-section', 'data-template-section': 'requirement' },
          h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfTplThisStep')), h('p', null, t('wfTplThisStepSub'))), h('span', { className: 'pso-wf-seccount' }, t('wfTplTemplateTag'))),
          h('div', { className: 'pso-tpl-summary' }, guide.summary),
          asArray(guide.actions).length ? h('ul', { className: 'pso-tpl-actions' }, guide.actions.map(function (item, i) { return h('li', { key: i }, item); })) : null),
        h('section', { className: 'pso-wf-section', 'data-template-section': 'observed' },
          h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfTplObservedTitle')), h('p', null, t('wfTplObservedNote'))), h('span', { className: 'pso-wf-seccount' }, formatNumber(tpl.observedTotal) + ' ' + t('wfTplRelatedCalls'))),
          tpl.observedTotal > observed.length ? h('div', { className: 'pso-tpl-more' }, fmt(t('wfTplObservedMore'), { total: formatNumber(tpl.observedTotal), shown: formatNumber(observed.length) })) : null,
          observed.length ? h('div', { className: 'pso-tpl-obswrap' }, observed.map(function (info, i) { return h(WorkflowToolRow, { key: info.ev.callId || i, t: t, event: info.ev, index: i }); }))
            : h('div', { className: 'pso-wf-noitem' }, t('wfTplNoObservedEvidence')),
          tpl.portfolio ? h('details', { className: 'pso-tpl-portfoliowrap' }, h('summary', null, t('wfTplPortfolioToggle')), h(WorkflowPortfolioEvidence, { t: t, portfolio: tpl.portfolio, owner: node.kickerLabel })) : null),
        asArray(guide.evidence).length ? h('details', { className: 'pso-tpl-guidewrap' },
          h('summary', null, h('strong', null, t('wfTplExpectedEvidence')), h('span', null, t('wfTplExpectedTag'))),
          h('div', { className: 'pso-tpl-guide' }, guide.evidence.map(function (item, i) {
            return h('div', { key: i, className: 'pso-tpl-guideitem' }, h('span', null, item.label), h('strong', null, item.value), item.note ? h('small', null, item.note) : null);
          }))) : null,
        asArray(guide.skills).length ? h('section', { className: 'pso-wf-section', 'data-template-section': 'skills' },
          h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfTplMethodsTitle')), h('p', null, t('wfTplMethodsSub'))), h('span', { className: 'pso-wf-seccount' }, guide.skills.length + ' 项')),
          h('div', { className: 'pso-tpl-skills' }, tpl.skillStates.map(function (row, i) {
            const st = row.state;
            const display = st.kind === 'none' && row.conditional ? t('wfTplSkillConditional') : skillLabel[st.kind] || t('wfTplSkillNone');
            return h('div', { key: i, className: 'pso-tpl-skill', 'data-skill-state': st.kind },
              h('code', null, row.raw.name), h('span', { className: 'role' }, row.raw.role + ' · ' + display + (st.count ? ' ×' + st.count : '')), h('p', null, row.raw.note));
          }))) : null,
        asArray(guide.principles).length ? h('section', { className: 'pso-wf-section', 'data-template-section': 'principles' },
          h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfTplPrinciplesTitle')), h('p', null, t('wfTplPrinciplesSub'))), h('span', { className: 'pso-wf-seccount' }, guide.principles.length + ' 条')),
          h('div', { className: 'pso-tpl-principles' }, tpl.principles.map(function (row, i) {
            return h('article', { key: i, className: 'pso-tpl-principle', 'data-principle-state': row.state },
              h('div', { className: 'pso-tpl-phead' }, h('span', { className: 'pso-tpl-pname' }, row.raw.name), h('span', { className: 'pso-tpl-pzh' }, row.raw.zh), h('span', { className: 'pso-tpl-pstate is-' + row.state }, stateLabel[row.state] || row.state)),
              h('p', { className: 'pso-tpl-pclaim' }, row.raw.claim),
              h('div', { className: 'pso-tpl-pproof' }, h('b', null, t('wfTplActualPrefix')), proofText(row)),
              h('div', { className: 'pso-tpl-pexpect' }, h('b', null, t('wfTplExpectedPrefix')), row.raw.proof));
          }))) : null,
        tpl.outsideEvents.length || tpl.outsideSkills.length ? h('section', { className: 'pso-wf-section', 'data-template-section': 'outside' },
          h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfTplOutsideTitle')), h('p', null, t('wfTplOutsideSub'))), h('span', { className: 'pso-wf-seccount' }, formatNumber(tpl.outsideEvents.length + tpl.outsideSkills.length))),
          tpl.outsideSkills.length ? h('div', { className: 'pso-tpl-skills' }, tpl.outsideSkills.map(function (row, i) {
            return h('div', { key: 's-' + i, className: 'pso-tpl-skill', 'data-skill-state': row.kind }, h('code', null, row.name), h('span', { className: 'role' }, skillLabel[row.kind] + ' ×' + row.count));
          })) : null,
          tpl.outsideEvents.length ? h('div', { className: 'pso-tpl-obswrap' }, tpl.outsideEvents.slice(-20).map(function (ev, i) { return h(WorkflowToolRow, { key: ev.callId || i, t: t, event: ev, index: i }); })) : null) : null,
        tpl.delivery ? h(WorkflowDeliverySummary, { t: t, delivery: tpl.delivery, sessionId: props.sessionId }) : null);
    }

    function wfBuildModel(props, t, turnOverride, activeUnit) {
      const rootDetail = props.rootDetail || null;
      if (!rootDetail) return null;
      const summary = props.summary || {};
      const generatedAt = num(props.generatedAt) || Date.now();
      const timeline = asArray(rootDetail.timeline);
      const latestAll = wfLatestTurn(timeline);
      const latest = typeof turnOverride === 'number' ? wfTurnInfo(timeline, turnOverride) : latestAll;
      const turn = latest.turn;
      const requestEvents = turn === null ? timeline : timeline.filter(function (ev) { return ev && ev.turn === turn; });
      const rootTools = requestEvents.filter(function (ev) { return ev && ev.kind === 'tool'; });
      const requestAt = activeUnit ? num(activeUnit.at, latest.user ? num(latest.user.at, rootDetail.createdAt) : num(rootDetail.createdAt)) : (latest.user ? num(latest.user.at, rootDetail.createdAt) : num(rootDetail.createdAt));
      const requestEndAt = latest.turnItem && latest.turnItem.endedAt ? num(latest.turnItem.endedAt) : num(rootDetail.lastEventAt, requestAt);
      const requestText = activeUnit ? activeUnit.text : (latest.user ? (text(latest.user.text) || t('emptyMessage')) : t('wfDirectNote'));
      const rootMessages = requestEvents.filter(function (ev) { return ev && ev.kind === 'assistant'; });
      const rootPortfolio = wfBuildPortfolio({ events: rootTools, candidates: wfBuildEvidence(rootTools, t), messages: rootMessages, requestText: requestText, requestAt: requestAt }, t);
      const running = latest.turnItem ? latest.turnItem.status === 'running' : (latest.turn === latestAll.turn && rootDetail.status === 'running');
      const elapsedMs = Math.max(0, (running ? generatedAt : requestEndAt) - requestAt);
      const assistantEvents = requestEvents.filter(function (ev) { return ev && ev.kind === 'assistant'; });
      const finalAssistant = assistantEvents.length ? assistantEvents[assistantEvents.length - 1] : null;
      const fullDelivery = finalAssistant ? (finalAssistant.deliveryText !== undefined ? finalAssistant.deliveryText : finalAssistant.text) : '';
      const delivery = finalAssistant && text(fullDelivery).trim() ? {
        text: text(fullDelivery), clipped: finalAssistant.deliveryText !== undefined ? !!finalAssistant.deliveryClipped : !!finalAssistant.clipped,
        at: num(finalAssistant.at, requestEndAt), turn: finalAssistant.turn !== undefined ? finalAssistant.turn : turn,
        step: finalAssistant.step !== undefined ? finalAssistant.step : '?', running: running, final: !running,
      } : null;
      const preset = text(summary.agentPreset || rootDetail.agentPreset) || 'standard';
      const modeActive = !!(rootDetail.pstack && rootDetail.pstack.modeActive) || !!(summary.pstack && summary.pstack.modeActive);
      const hitResult = currentRequestPlaybookHits(timeline, turn);
      const hitNames = hitResult.hits.map(function (hit) { return hit.id; });
      const ownerMain = t('wfMainOwner');

      const requirementInputs = activeUnit && activeUnit.inputs && activeUnit.inputs.length
        ? activeUnit.inputs.map(function (item) { return { turn: item.turn, at: item.at, text: item.text, role: item.role, signal: text(item.signal) }; })
        : [{ turn: turn, at: requestAt, text: requestText, role: 'primary', signal: activeUnit ? text(activeUnit.signal) : '' }];
      const primaryInput = requirementInputs.filter(function (item) { return item.role === 'primary'; }).slice(-1)[0] || requirementInputs[requirementInputs.length - 1];
      const clarificationInputs = requirementInputs.filter(function (item) { return item.role === 'clarify'; });
      const requirement = {
        inputs: requirementInputs, primary: primaryInput, clarifications: clarificationInputs,
        merged: requirementInputs.length > 1, count: requirementInputs.length,
        turns: requirementInputs.map(function (item) { return item.turn; }),
        signal: primaryInput ? primaryInput.signal : '',
      };
      const startNode = {
        id: 'start', kind: 'start', tone: 'done', accent: '',
        title: t('wfStartTitle'), kickerLabel: '', kickerState: '● ' + t('wfKickerStart'), stateTone: 'done', custom: 'start',
        meta: (requirement.merged ? fmt(t('wfRequirementInputsMerged'), { n: requirementInputs.length }) : t('wfRequirementInputsSingle')) + ' · ' + formatClock(requestAt), startedAt: requestAt, endedAt: requestAt, durationMs: 0,
        owner: ownerMain, preset: preset, events: [], candidates: [], skills: [], stats: [], chips: [], requirement: requirement,
        rationale: [{ title: t('wfStartTitle'), text: requirement.merged ? fmt(t('wfWhyRequirementMerged'), { n: requirementInputs.length, turns: requirementInputs.map(function (item) { return '#' + item.turn; }).join('、') }) : t('wfWhyRequirementSingle'), tag: t('wfObservedTag'), sources: requirementInputs.map(function (item) { return 'user/message · #' + item.turn + ' @ ' + formatClock(item.at); }).join(', ') }],
        upstream: [], downstream: [],
      };

      const routeNode = {
        id: 'route', kind: 'route', tone: modeActive ? 'done' : 'neutral', accent: '',
        title: modeActive ? t('wfRouteTitle') : t('wfRouteGeneric'),
        kickerLabel: ownerMain, kickerState: modeActive ? t('wfRouteDone') : t('wfPlanDone'), stateTone: modeActive ? 'done' : 'neutral',
        meta: (modeActive ? t('wfModeActiveText') : t('wfModeInactiveText')) + ' · ' + preset,
        featureNames: hitNames,
        startedAt: hitResult.hits.length ? hitResult.hits[0].at : requestAt, endedAt: hitResult.hits.length ? hitResult.hits[hitResult.hits.length - 1].at : requestAt,
        durationMs: 0, owner: ownerMain, preset: preset, events: [], candidates: [],
        skills: asArray(rootDetail.skills).filter(function (skill) { return skill && (skill.name === 'poteto-mode' || hitNames.indexOf(skill.name) !== -1); }),
        stats: [], chips: [],
        rationale: [{
          title: t('wfRouteTitle'),
          text: (modeActive ? fmt(t('wfWhyRouteActive'), { preset: preset }) : fmt(t('wfWhyRouteInactive'), { preset: preset })) + (hitNames.length ? ' ' + fmt(t('wfWhyRouteHits'), { names: hitNames.join(', ') }) : ''),
          tag: modeActive ? t('wfObservedTag') : t('wfInferredTag'),
          sources: (modeActive ? 'system/message · poteto-mode' : 'session projection') + (hitResult.hits.length ? ' · ' + hitResult.hits.map(function (hit) { return hit.id + ' @ ' + formatClock(hit.at); }).join(', ') : ''),
        }],
        upstream: [t('wfStartTitle')], downstream: [],
      };


      const presetInfoNode = Object.assign({}, routeNode, { id: 'preset-info', rect: null, virtual: true });

      if (activeUnit && activeUnit.kind === 'discussion') {
        const items = asArray(activeUnit.turns).map(function (turnNo) {
          let question = ''; let answer = ''; let at = requestAt;
          for (let i = 0; i < timeline.length; i += 1) {
            const ev = timeline[i];
            if (!ev || ev.turn !== turnNo) continue;
            if (ev.kind === 'user' && !question) { question = text(ev.text).replace(/\s+/g, ' ').trim(); at = num(ev.at, at); }
            if (ev.kind === 'assistant') { const piece = text(ev.text).trim(); if (piece) answer = piece; }
          }
          answer = answer.replace(/\s+/g, ' ').trim();
          if (answer.length > 300) answer = answer.slice(0, 299) + '…';
          return { turn: turnNo, at: at, question: question || t('emptyMessage'), answer: answer };
        });
        return {
          id: rootDetail.id, title: text(summary.title) || text(rootDetail.title) || rootDetail.id,
          project: summary.project ? (text(summary.project.name) || text(summary.project.path) || '') : '',
          running: activeUnit.running, modeActive: modeActive, preset: preset, turn: turn,
          requestAt: requestAt, requestText: requestText, elapsedMs: elapsedMs,
          branches: [], nodes: [], nodeById: {}, layout: null, joinCounts: { ok: 0, running: 0, failed: 0 }, evidenceTotal: 0,
          portfolio: null, playbookHits: hitNames, presetInfo: presetInfoNode,
          discussion: { turns: asArray(activeUnit.turns), questions: activeUnit.questions || [], items: items },
          contextTurns: asArray(activeUnit.turns), generatedAt: generatedAt,
        };
      }

      const childInsights = [];
      const refs = asArray(rootDetail.subagents);
      for (let i = 0; i < refs.length; i += 1) {
        const ref = refs[i];
        if (!ref || !ref.id) continue;
        const entry = props.details && props.details[ref.id];
        const insight = entry && entry.data ? entry.data : null;
        if (!insight) continue;
        const createdAt = num(insight.createdAt);
        if (latest.user && createdAt && createdAt < requestAt - 1000) continue;
        if (latest.user && createdAt && latest.turnItem && latest.turnItem.endedAt && createdAt > num(latest.turnItem.endedAt) + 1500) continue;
        childInsights.push(insight);
      }
      childInsights.sort(function (a, b) { return num(a.createdAt) - num(b.createdAt); });
      let turnErrors = 0;
      for (let i = 0; i < rootTools.length; i += 1) if (rootTools[i].status === 'error') turnErrors += 1;
      for (let i = 0; i < childInsights.length; i += 1) turnErrors += num(childInsights[i].counts && childInsights[i].counts.toolErrors);

      const branches = [];
      if (childInsights.length === 0) {
        const candidates = rootPortfolio.test.candidates;
        const counts = rootPortfolio.test.counts;
        const gateTone = rootPortfolio.tone;
        const childRunning = running;
        const rootSkillEvidence = wfDeriveRootSkillEvidence(rootTools, t, requestText, rootDetail);
        const rootKeyEvidence = wfBuildKeyActions(rootTools, t);
        const rootCounts = {};
        for (let ti = 0; ti < rootTools.length; ti += 1) { const tn = text(rootTools[ti].name); if (tn) rootCounts[tn] = (rootCounts[tn] || 0) + 1; }
        const rootChips = Object.keys(rootCounts).sort(function (a, b) { return rootCounts[b] - rootCounts[a]; }).slice(0, 2).map(function (tn) { return { text: tn + ' ×' + formatNumber(rootCounts[tn]), tone: 'cyan' }; });
        const work = {
          id: 'branch-root-work', kind: 'work', tone: childRunning ? 'active' : 'done', accent: '',
          title: t('wfMainOwner'), kickerLabel: ownerMain, kickerState: childRunning ? t('wfWorkRunning') : t('wfWorkEnded'), stateTone: childRunning ? 'active' : 'done',
          meta: preset + ' · ' + fmt(t('wfToolsCount'), { n: formatNumber(rootTools.length) }),
          startedAt: requestAt, endedAt: requestEndAt, durationMs: elapsedMs,
          owner: ownerMain, preset: preset, events: rootTools, candidates: [], skills: [],
          skillEvidence: rootSkillEvidence, keyActions: rootKeyEvidence.actions, otherEvents: rootKeyEvidence.otherEvents, stats: [
            { num: rootTools.length, label: t('wfStatTools'), note: preset, tone: 'cyan' },
            { num: rootSkillEvidence.invoked.length, label: t('wfStatSkillsInvoked'), note: rootSkillEvidence.readOnly.length ? fmt(t('wfStatSkillsReadNote'), { n: formatNumber(rootSkillEvidence.readOnly.length) }) : '', tone: '' },
            { num: turnErrors, label: t('wfStatErrors'), note: '', tone: turnErrors > 0 ? 'error' : '' },
          ], chips: rootChips,
          rationale: [{ title: t('wfMainOwner'), text: t('wfWhyWorkRoot'), tag: t('wfObservedTag'), sources: 'root session · ' + formatClock(requestAt) }],
          upstream: t('wfRouteTitle'), downstream: [t('wfGateTitle')], isRoot: true,
        };
        const gate = {
          id: 'branch-root-gate', kind: 'gate', tone: gateTone, accent: '', title: t('wfGateTitle'),
          kickerLabel: ownerMain, kickerState: wfPortfolioState(t, rootPortfolio), stateTone: gateTone,
          startedAt: candidates.length ? candidates[0].at : requestEndAt, endedAt: candidates.length ? num(candidates[candidates.length - 1].event.at) : requestEndAt,
          owner: ownerMain, preset: preset, events: candidates.map(function (c) { return c.event; }), candidates: candidates, portfolio: rootPortfolio, portfolioRows: wfPortfolioRows(rootPortfolio, t), skills: [], chips: [],
          stats: [
            { num: counts.ok, label: t('wfOutcomeOk'), note: t('wfStatEvidence'), tone: '' },
            { num: counts.running, label: t('wfOutcomeRunning'), note: t('wfStatEvidence'), tone: 'active' },
            { num: counts.failed, label: t('wfOutcomeError'), note: t('wfStatEvidence'), tone: 'error' },
          ],
          rationale: [{ title: t('wfGateTitle') + ' · ' + ownerMain, text: rootPortfolio.observedCount ? fmt(t('wfWhyPortfolioGate'), { owner: ownerMain }) : fmt(t('wfWhyGateNone'), { owner: ownerMain }), tag: t('wfObservedTag'), sources: wfPortfolioSources(rootPortfolio) }],
          upstream: [work.title], downstream: [t('wfJoinTitle')], isRoot: true,
        };
        branches.push({ key: 'root', owner: ownerMain, work: work, gate: gate });
      } else {
        for (let i = 0; i < childInsights.length; i += 1) {
          const child = childInsights[i];
          const childEvents = asArray(child.timeline).filter(function (ev) { return ev && ev.kind === 'tool'; });
          const owner = text(child.name) || text(child.label) || child.id;
          const label = text(child.label) || text(child.name) || owner;
          const childRunning = child.status === 'running';
          const isReview = child.agentPreset === 'cordis' || /review|audit|judge/i.test(owner + ' ' + label);
          const errors = num(child.counts && child.counts.toolErrors);
          const startedAt = num(child.createdAt);
          const endedAt = childRunning ? generatedAt : num(child.lastEventAt, startedAt);
          const durationMs = Math.max(0, endedAt - startedAt);
          const topTools = asArray(child.tools).slice(0, 2);
          const candidates = wfBuildEvidence(childEvents, t);
          const counts = wfToneCounts(candidates);
          const childMessages = asArray(child.timeline).filter(function (ev) { return ev && ev.kind === 'assistant'; });
          const childPortfolio = wfBuildPortfolio({ events: childEvents, candidates: candidates, messages: childMessages, requestText: '', requestAt: startedAt }, t);
          const gateTone = childPortfolio.tone;
          const childSkillEvidence = wfDeriveSkillEvidence(childEvents, t);
          const childKeyEvidence = wfBuildKeyActions(childEvents, t);
          const work = {
            id: 'branch-' + i + '-work', kind: 'work', tone: childRunning ? 'active' : 'done', accent: isReview ? 'review' : '',
            title: label, kickerLabel: owner, kickerState: childRunning ? t('wfWorkRunning') : t('wfWorkEnded'), stateTone: childRunning ? 'active' : 'done',
            meta: (text(child.agentPreset) || 'agent') + ' · ' + fmt(t('wfToolsCount'), { n: formatNumber(childEvents.length) }),
            startedAt: startedAt, endedAt: endedAt, durationMs: durationMs,
            owner: owner, preset: text(child.agentPreset) || 'agent', events: childEvents, candidates: [], skills: [],
            skillEvidence: childSkillEvidence, keyActions: childKeyEvidence.actions, otherEvents: childKeyEvidence.otherEvents,
            stats: [
              { num: childEvents.length, label: t('wfStatTools'), note: topTools.length ? topTools.map(function (tool) { return tool.name; }).join(', ') : '', tone: 'cyan' },
              { num: childSkillEvidence.invoked.length, label: t('wfStatSkillsInvoked'), note: childSkillEvidence.readOnly.length ? fmt(t('wfStatSkillsReadNote'), { n: formatNumber(childSkillEvidence.readOnly.length) }) : '', tone: '' },
              { num: errors, label: t('wfStatErrors'), note: '', tone: errors > 0 ? 'error' : '' },
            ],
            chips: topTools.map(function (tool) { return { text: tool.name + ' ×' + formatNumber(tool.count), tone: isReview ? 'violet' : 'cyan' }; }),
            rationale: [{ title: label, text: fmt(t('wfWhyWorkChild'), { label: label }), tag: t('wfObservedTag'), sources: 'pstack_subagent label · ' + formatClock(startedAt) }],
            upstream: t('wfRouteTitle'), downstream: [t('wfGateTitle')],
          };
          const gate = {
            id: 'branch-' + i + '-gate', kind: 'gate', tone: gateTone, accent: isReview ? 'review' : '', title: t('wfGateTitle'),
            kickerLabel: owner, kickerState: wfPortfolioState(t, childPortfolio), stateTone: gateTone,
            startedAt: candidates.length ? candidates[0].at : endedAt, endedAt: candidates.length ? num(candidates[candidates.length - 1].event.at) : endedAt,
            owner: owner, preset: text(child.agentPreset) || 'agent', events: candidates.map(function (c) { return c.event; }), candidates: candidates, portfolio: childPortfolio, portfolioRows: wfPortfolioRows(childPortfolio, t), skills: [], chips: [],
            stats: [
              { num: counts.ok, label: t('wfOutcomeOk'), note: t('wfStatEvidence'), tone: '' },
              { num: counts.running, label: t('wfOutcomeRunning'), note: t('wfStatEvidence'), tone: 'active' },
              { num: counts.failed, label: t('wfOutcomeError'), note: t('wfStatEvidence'), tone: 'error' },
            ],
            rationale: [{ title: t('wfGateTitle') + ' · ' + owner, text: childPortfolio.observedCount ? fmt(t('wfWhyPortfolioGate'), { owner: owner }) : fmt(t('wfWhyGateNone'), { owner: owner }), tag: t('wfObservedTag'), sources: wfPortfolioSources(childPortfolio) }],
            upstream: [label], downstream: [t('wfJoinTitle')], childId: child.id,
          };
          branches.push({ key: 'child-' + i, owner: owner, preset: work.preset, work: work, gate: gate, child: child });
        }
      }

      // Plan / design is shown only when actually observed in this request.
      const architectTools = rootTools.filter(function (ev) {
        const name = text(ev.name).toLowerCase();
        const args = parseToolInput(ev.input);
        if (name === 'skill' && text(args.name).toLowerCase() === 'architect') return true;
        if (name === 'read') {
          const path = text(args.file_path || args.path).replace(/\\/g, '/');
          return /(?:^|\/)architect\/SKILL\.md$/i.test(path);
        }
        return false;
      });
      const todoTools = rootTools.filter(function (ev) { return text(ev.name) === 'todo_write'; });
      const planEvents = architectTools.concat(todoTools);
      let planNode = null;
      if (planEvents.length) {
        planEvents.sort(function (a, b) { return num(a.at) - num(b.at); });
        const architectObserved = architectTools.length > 0;
        const active = planEvents.some(function (ev) { return ev.status === 'running'; });
        const todosCount = asArray(rootDetail.todos).length;
        const whyParts = [];
        if (architectObserved) whyParts.push(t('wfWhyPlanArchitect'));
        if (todoTools.length) whyParts.push(fmt(t('wfWhyPlanTodo'), { n: formatNumber(todosCount) }));
        planNode = {
          id: 'plan', kind: 'plan', tone: active ? 'active' : 'done', accent: '', title: architectObserved ? t('wfDesignTitle') : t('wfPlanTitle'),
          kickerLabel: ownerMain, kickerState: active ? t('wfPlanRunning') : t('wfPlanDone'), stateTone: active ? 'active' : 'done',
          meta: architectObserved ? 'architect' + (todoTools.length ? ' · todo_write ×' + todoTools.length : '') : 'todo_write ×' + todoTools.length,
          startedAt: num(planEvents[0].at), endedAt: num(planEvents[planEvents.length - 1].at), durationMs: 0,
          owner: ownerMain, preset: preset, events: planEvents, candidates: [], skills: asArray(rootDetail.skills).filter(function (skill) { return skill && skill.name === 'architect'; }),
          stats: [
            { num: planEvents.length, label: t('wfStatTools'), note: architectObserved ? 'architect' : 'todo_write', tone: 'cyan' },
            { num: todosCount, label: t('wfPlanTitle'), note: '', tone: '' },
          ],
          chips: [architectObserved ? { text: 'architect', tone: 'violet' } : null, todoTools.length ? { text: 'todo_write ×' + todoTools.length, tone: 'cyan' } : null].filter(Boolean),
          rationale: [{ title: planNodeTitle(architectObserved, t), text: whyParts.join(' '), tag: t('wfObservedTag'), sources: planEvents.map(function (ev) { return text(ev.name) + ' @ ' + formatClock(ev.at); }).join(', ') }],
          upstream: [routeNode.title], downstream: branches.map(function (b) { return b.work.title; }),
        };
      }
      function planNodeTitle(arch, tt) { return arch ? tt('wfDesignTitle') : tt('wfPlanTitle'); }

      const mergedPortfolio = childInsights.length === 0 ? rootPortfolio : wfMergePortfolios([rootPortfolio].concat(branches.map(function (b) { return b.gate.portfolio; })), t);
      const allCandidates = mergedPortfolio.test.candidates;
      const totalCounts = mergedPortfolio.test.counts;
      const joinTone = mergedPortfolio.tone;
      const joinState = wfPortfolioState(t, mergedPortfolio);
      const joinRows = wfPortfolioRows(mergedPortfolio, t);
      const joinNode = {
        id: 'join', kind: 'join', tone: joinTone, accent: '', title: t('wfJoinTitle'), kickerLabel: t('wfStatEvidence'), kickerState: joinState, stateTone: joinTone,
        meta: fmt(t('wfPortfolioObserved'), { n: mergedPortfolio.observedCount }),
        startedAt: allCandidates.length ? allCandidates[0].at : requestEndAt, endedAt: generatedAt,
        owner: t('wfOverviewBadge'), preset: preset, events: allCandidates.map(function (c) { return c.event; }), candidates: allCandidates, portfolio: mergedPortfolio, portfolioRows: joinRows, skills: [], chips: [],
        joinRows: joinRows,
        stats: [
          { num: totalCounts.ok, label: t('wfOutcomeOk'), note: t('wfStatEvidence'), tone: '' },
          { num: totalCounts.running, label: t('wfOutcomeRunning'), note: t('wfStatEvidence'), tone: 'active' },
          { num: totalCounts.failed, label: t('wfOutcomeError'), note: t('wfStatEvidence'), tone: 'error' },
        ],
        rationale: [{ title: t('wfJoinTitle'), text: fmt(t('wfWhyPortfolioJoin'), { branches: formatNumber(branches.length) }), tag: t('wfObservedTag'), sources: wfPortfolioSources(mergedPortfolio) }],
        upstream: branches.map(function (b) { return b.owner + ' · ' + t('wfGateTitle'); }), downstream: [t('wfEndTitle')],
      };

      const errors = turnErrors;
      const endTone = running ? 'waiting' : (errors > 0 ? 'active' : 'done');
      const endNode = {
        id: 'end', kind: 'end', tone: endTone, accent: '', title: t('wfEndTitle'), kickerLabel: '', kickerState: running ? t('wfEndWaiting') : t('wfEndReached'), stateTone: endTone, custom: 'end',
        meta: running ? t('wfEndRunningMeta') : fmt(t('wfEndEndedMeta'), { duration: formatDuration(elapsedMs) }),
        startedAt: requestAt, endedAt: running ? generatedAt : requestEndAt, durationMs: elapsedMs,
        owner: ownerMain, preset: preset, events: [], candidates: [], skills: [], delivery: delivery, chips: errors > 0 ? [{ text: fmt(t('wfEndErrors'), { n: formatNumber(errors) }), tone: 'amber' }] : [],
        stats: [
          { num: branches.length, label: t('wfStatBranches'), note: '', tone: 'cyan' },
          { num: errors, label: t('wfStatErrors'), note: '', tone: errors > 0 ? 'error' : '' },
        ],
        rationale: [{ title: t('wfEndTitle'), text: running ? t('wfWhyEndRunning') : t('wfWhyTurnEnded'), tag: running ? t('wfInferredTag') : t('wfObservedTag'), sources: 'turn status · ' + (running ? 'running' : 'ended') }],
        upstream: [t('wfJoinTitle')], downstream: [],
      };

      startNode.downstream = planNode ? [planNode.title] : branches.map(function (b) { return b.work.title; });

      const nodes = [startNode];
      if (planNode) nodes.push(planNode);
      for (let i = 0; i < branches.length; i += 1) { nodes.push(branches[i].work); nodes.push(branches[i].gate); }
      nodes.push(joinNode); nodes.push(endNode);
      const nodeById = {};
      for (let i = 0; i < nodes.length; i += 1) nodeById[nodes[i].id] = nodes[i];
      nodeById[presetInfoNode.id] = presetInfoNode;

      // Fixed internal canvas coordinate system, scrollable horizontally on narrow hosts.
      const rowH = 128, rowGap = 16, top = 100, bottom = 46;
      const branchCount = branches.length;
      const branchBlock = branchCount * rowH + Math.max(0, branchCount - 1) * rowGap;
      const mainY = top + Math.round(branchBlock / 2);
      const mapH = top + branchBlock + bottom;
      const busX = 360;
      const branchCenters = [];
      for (let i = 0; i < branchCount; i += 1) branchCenters.push(top + i * (rowH + rowGap) + rowH / 2);
      const stages = [];
      let stageNo = 1;
      const pushStage = function (left, label) { stages.push({ left: left, number: String(stageNo++).padStart(2, '0'), label: label }); };
      pushStage(10, t('wfKickerStart'));
      if (planNode) pushStage(154, t('wfDesignTitle'));
      pushStage(408, t('wfStatBranches'));
      pushStage(626, t('wfGateTitle'));
      pushStage(846, t('wfJoinTitle'));
      pushStage(1022, t('wfEndTitle'));
      const layout = {
        width: 1160, height: mapH, busX: busX, mainY: mainY, top: top, bottom: bottom,
        start: { x: 10, y: mainY - 56, w: 108, h: 112 },
        route: null,
        plan: planNode ? { x: 154, y: mainY - 55, w: 164, h: 110 } : null,
        branches: branches.map(function (b, i) { return {
          work: { x: 404, y: branchCenters[i] - 50, w: 192, h: 100 },
          gate: { x: 626, y: branchCenters[i] - 64, w: 208, h: 128 },
          centerY: branchCenters[i],
        }; }),
        join: { x: 846, y: mainY - 75, w: 164, h: 150 },
        end: { x: 1022, y: mainY - 66, w: 104, h: 132 },
        forkNote: { x: 404, y: top - 30 },
        forkDot: { x: busX, y: mainY },
        stages: stages,
        dividers: [144, 344, 608, 836, 1016],
      };

      startNode.rect = layout.start;
      if (planNode) planNode.rect = layout.plan;
      for (let i = 0; i < branches.length; i += 1) {
        branches[i].work.rect = layout.branches[i].work;
        branches[i].gate.rect = layout.branches[i].gate;
      }
      joinNode.rect = layout.join;
      endNode.rect = layout.end;

      let templateModel = null;
      if (asArray(props.flowTemplates).length) {
        const union = wfBuildTemplateUnionEvidence(rootMessages, rootTools, childInsights, t, requestText, rootDetail);
        templateModel = wfBuildTemplateProjection({
          t: t, catalog: props.flowTemplates, hitResult: hitResult, rootSkillEvidence: union.skillEvidence,
          assistantText: union.assistantText, skillEvidence: union.skillEvidence,
          rootTools: rootTools, childInsights: childInsights, requestText: requestText,
          requestAt: requestAt, requestEndAt: requestEndAt, running: running, delivery: delivery,
          portfolio: mergedPortfolio, ownerMain: ownerMain,
        });
      }

      return {
        id: rootDetail.id, title: text(summary.title) || text(rootDetail.title) || rootDetail.id,
        project: summary.project ? (text(summary.project.name) || text(summary.project.path) || '') : '',
        running: running, modeActive: modeActive, preset: preset, turn: turn,
        requestAt: requestAt, requestText: requestText, elapsedMs: elapsedMs,
        branches: branches, nodes: nodes, nodeById: nodeById, layout: layout,
        joinCounts: totalCounts, evidenceTotal: allCandidates.length, portfolio: mergedPortfolio,
        playbookHits: hitNames, presetInfo: presetInfoNode, requirement: requirement,
        contextTurns: activeUnit ? asArray(activeUnit.inquiryTurns) : [], unitKind: 'action',
        generatedAt: generatedAt, template: templateModel,
      };
    }

    function WorkflowGlyph(props) {
      const kind = props.kind;
      if (['bug', 'search', 'fix', 'commit', 'deliver', 'structure', 'split', 'pin', 'subtract', 'migrate', 'measure', 'compare'].indexOf(kind) !== -1) {
        return h(WorkflowTemplateGlyph, { kind: kind });
      }
      const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };
      if (kind === 'start') return h('svg', common, h('path', { d: 'M12 3v16M7 9l5-5 5 5' }), h('path', { d: 'M5 20h14' }));
      if (kind === 'route') return h('svg', common, h('path', { d: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z' }), h('path', { d: 'M5 17a3 3 0 013-3h11' }));
      if (kind === 'plan') return h('svg', common, h('path', { d: 'M4 18V6M4 18h16' }), h('path', { d: 'M8 14l3-4 3 2 5-6' }));
      if (kind === 'work') return h('svg', common, h('path', { d: 'M14.7 6.3a4 4 0 01-5 5L5 16l3 3 4.7-4.7a4 4 0 015-5L15 12l-3-3z' }));
      if (kind === 'gate') return h('svg', common, h('path', { d: 'M12 3l7 4v5c0 4.5-2.7 7.6-7 9-4.3-1.4-7-4.5-7-9V7z' }), h('path', { d: 'M8.5 12l2.3 2.3 4.8-5' }));
      if (kind === 'join') return h('svg', common, h('path', { d: 'M6 4v6a6 6 0 006 6 6 6 0 016-6V4' }), h('path', { d: 'M12 16v5' }), h('path', { d: 'M8 21h8' }));
      return h('svg', common, h('circle', { cx: 12, cy: 12, r: 8 }), h('circle', { cx: 12, cy: 12, r: 3 }));
    }

    function WorkflowWires(props) {
      const model = props.model;
      const L = model.layout;
      const paths = [];
      const colors = { cyan: 'var(--wb-wire-cyan)', green: 'var(--wb-wire-green)', amber: 'var(--wb-wire-amber)', dim: 'var(--wb-wire-dim)', violet: 'var(--wb-wire-violet)', red: 'var(--wb-wire-red)' };
      const add = function (key, d, color, marker, dash) {
        paths.push(h('path', { key: key, d: d, fill: 'none', stroke: colors[color], strokeWidth: marker ? 2.1 : 2, strokeDasharray: dash ? '5 5' : undefined, markerEnd: marker ? 'url(#wf-arrow-' + color + ')' : undefined }));
      };
      const start = L.start; const plan = L.plan; const join = L.join; const end = L.end;
      if (plan) {
        add('start-plan', 'M' + (start.x + start.w) + ' ' + L.mainY + ' H' + (plan.x - 7), 'cyan', 'cyan', false);
        add('plan-bus', 'M' + (plan.x + plan.w) + ' ' + L.mainY + ' H' + L.busX, 'cyan', null, false);
      } else {
        add('start-bus', 'M' + (start.x + start.w) + ' ' + L.mainY + ' H' + L.busX, 'cyan', null, false);
      }
      if (L.branches.length > 1) add('bus', 'M' + L.busX + ' ' + L.branches[0].centerY + ' V' + L.branches[L.branches.length - 1].centerY, 'cyan', null, false);
      for (let i = 0; i < model.branches.length; i += 1) {
        const b = model.branches[i]; const r = L.branches[i];
        const workColor = b.work.accent === 'review' ? 'violet' : 'cyan';
        add('fork-' + i, 'M' + L.busX + ' ' + r.centerY + ' H' + (r.work.x - 7), workColor, workColor, false);
        const gateColor = b.gate.tone === 'done' ? 'green' : (b.gate.tone === 'active' ? 'amber' : (b.gate.tone === 'error' ? 'red' : 'dim'));
        add('work-gate-' + i, 'M' + (r.work.x + r.work.w) + ' ' + r.centerY + ' H' + (r.gate.x - 7), gateColor, gateColor, b.gate.tone === 'waiting');
        const gx = r.gate.x + r.gate.w; const jy = L.mainY;
        const curve = r.centerY === jy ? 'M' + gx + ' ' + jy + ' H' + (join.x - 7) : 'M' + gx + ' ' + r.centerY + ' C' + (gx + 14) + ' ' + r.centerY + ' ' + (join.x - 16) + ' ' + jy + ' ' + (join.x - 7) + ' ' + jy;
        add('gate-join-' + i, curve, gateColor, gateColor, b.gate.tone === 'waiting');
      }
      const endColor = model.nodeById.end.tone === 'done' ? 'green' : (model.nodeById.end.tone === 'active' ? 'amber' : 'dim');
      add('join-end', 'M' + (join.x + join.w) + ' ' + L.mainY + ' H' + (end.x - 6), endColor, endColor, model.nodeById.end.tone !== 'done');
      return h('svg', { className: 'pso-wf-wires', viewBox: '0 0 ' + L.width + ' ' + L.height, style: { height: L.height + 'px', width: L.width + 'px' }, 'aria-hidden': 'true', focusable: 'false' },
        h('defs', null, Object.keys(colors).map(function (name) {
          return h('marker', { key: name, id: 'wf-arrow-' + name, viewBox: '0 0 10 10', refX: 8.6, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
            h('path', { d: 'M1 1L9 5L1 9', fill: 'none', stroke: colors[name], strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }));
        })), paths);
    }

    function WorkflowNode(props) {
      const t = props.t; const node = props.node; const r = node.rect;
      const tone = node.tone || 'neutral';
      const cls = 'pso-wf-node is-' + tone + (node.accent ? ' is-' + node.accent : '') + (node.custom === 'start' ? ' is-start' : '') + (props.selected ? ' is-selected' : '') + (node.custom ? ' center' : '');
      const style = { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' };
      const body = [];
      if (props.now) body.push(h('span', { key: 'now', className: 'pso-wf-nowflag', style: { top: '-18px', right: '0' } }, h('span', { className: 'pso-wf-pulse', 'aria-hidden': 'true' }), t('wfNowAt') + ' · ' + node.kickerState));
      if (node.custom === 'start') {
        body.push(h('span', { key: 'si', className: 'pso-wf-starticon', 'aria-hidden': 'true' }, h(WorkflowGlyph, { kind: 'start' })));
        body.push(h('div', { key: 'k', className: 'pso-wf-kicker' }, h('span', { className: 'state is-done' }, node.kickerState)));
        body.push(h('div', { key: 't', className: 'pso-wf-node-title' }, node.title));
        body.push(h('div', { key: 'm', className: 'pso-wf-node-meta' }, formatClock(node.startedAt), h('br'), node.meta.replace(' · ' + formatClock(node.startedAt), '')));
        return h('button', { key: node.id, type: 'button', style: style, className: cls, 'data-node-id': node.id, 'data-selected-label': t('wfSelected'), 'aria-haspopup': 'dialog', 'aria-expanded': !!props.selected, onClick: function () { props.onSelect(node.id); } }, body);
      }
      body.push(h('div', { key: 'k', className: 'pso-wf-kicker' },
        node.kickerLabel ? h('span', { className: 'owner' }, node.kickerLabel) : null,
        node.kickerLabel ? h('span', { className: 'sep', 'aria-hidden': 'true' }) : null,
        h('span', { className: 'state is-' + (node.stateTone || tone) }, node.kickerState)));
      if (node.custom === 'end') {
        body.push(h('span', { key: 'ei', className: 'pso-wf-endicon', 'aria-hidden': 'true' }, '◎'));
        body.push(h('div', { key: 't', className: 'pso-wf-node-title' }, node.title));
        body.push(h('div', { key: 'm', className: 'pso-wf-node-meta' }, node.meta));
        if (node.chips && node.chips.length) body.push(h('div', { key: 'c', className: 'pso-wf-node-chips', style: { justifyContent: 'center' } }, node.chips.map(function (chip, i) { return h('span', { key: i, className: 'pso-wf-chip-x is-' + chip.tone }, chip.text); })));
        return h('button', { key: node.id, type: 'button', style: style, className: cls, 'data-node-id': node.id, 'data-selected-label': t('wfSelected'), 'aria-haspopup': 'dialog', 'aria-expanded': !!props.selected, onClick: function () { props.onSelect(node.id); } }, body);
      }
      body.push(h('div', { key: 't', className: 'pso-wf-node-title' }, node.title));
      if (node.featureNames && node.featureNames.length) {
        body.push(h('div', { key: 'f', className: 'pso-wf-feature' }, node.featureNames.map(function (name) { return h('b', { key: name }, name); })));
      }
      if (node.meta) body.push(h('div', { key: 'm', className: 'pso-wf-node-meta' }, node.meta));
      if (node.chips && node.chips.length) body.push(h('div', { key: 'c', className: 'pso-wf-node-chips' }, node.chips.map(function (chip, i) { return h('span', { key: i, className: 'pso-wf-chip-x is-' + chip.tone }, chip.text); })));
      if (node.kind === 'gate') {
        const rows = asArray(node.portfolioRows);
        if (rows.length) {
          body.push(h('div', { key: 'checks', className: 'pso-wf-checks is-methods' }, rows.slice(0, 3).map(function (row, i) {
            return h('div', { key: row.method + '-' + i, className: 'pso-wf-checkrow is-' + row.tone + ' is-method-' + row.method, 'data-method': row.method },
              h('span', { className: 'mark' }, row.mark),
              h('span', { className: 'label' }, row.label),
              h('span', { className: 'res' }, row.result));
          })));
        } else {
          body.push(h('div', { key: 'empty', className: 'pso-wf-emptymsg' }, t('wfGateNoneHint')));
        }
      }
      if (node.kind === 'join') {
        body.push(h('div', { key: 'checks', className: 'pso-wf-checks is-methods' }, node.joinRows.map(function (row, i) {
          return h('div', { key: row.method + '-' + i, className: 'pso-wf-checkrow is-' + row.tone + ' is-method-' + row.method, 'data-method': row.method },
            h('span', { className: 'mark' }, row.mark), h('span', { className: 'label' }, row.label), h('span', { className: 'res' }, row.result));
        })));
      }
      return h('button', { key: node.id, type: 'button', style: style, className: cls, 'data-node-id': node.id, 'data-selected-label': t('wfSelected'), 'aria-haspopup': 'dialog', 'aria-expanded': !!props.selected, title: node.title, onClick: function () { props.onSelect(node.id); } }, body);
    }

    function wfViaText(t, via) {
      return asArray(via).map(function (v) {
        if (v === 'mode') return t('wfSkillViaMode');
        if (v === 'invocation') return t('wfSkillViaInvocation');
        if (v === 'skill-tool') return t('wfSkillViaTool');
        if (v === 'file-read') return t('wfSkillViaRead');
        return text(v);
      }).filter(Boolean).join(' / ');
    }

    function WorkflowToolRow(props) {
      const t = props.t; const ev = props.event; const i = props.index;
      const evTone = ev.status === 'running' ? 'active' : (ev.status === 'error' ? 'error' : 'done');
      const mark = ev.status === 'running' ? '◌' : (ev.status === 'error' ? '✗' : '✓');
      const label = wfToolLabel(ev);
      const duration = ev.durationMs !== undefined ? ' · ' + formatDuration(num(ev.durationMs)) : '';
      const input = text(ev.input) || '—';
      const output = text(ev.output);
      return h('details', { key: ev.callId || i, className: 'pso-wf-tool' },
        h('summary', null,
          h('time', null, formatClock(ev.at)),
          h('span', { className: 'pso-wf-toolname' }, ev.name || 'tool'),
          h('span', { className: 'pso-wf-tooldesc', title: label }, label),
          h('span', { className: 'pso-wf-toolstate is-' + evTone }, mark + ' ' + (ev.status === 'running' ? t('wfOutcomeRunning') : (ev.status === 'error' ? t('wfOutcomeError') : t('wfToolOk'))) + duration)),
        h('div', { className: 'pso-wf-toolbody' },
          h('label', null, t('wfInputLabel')), h('pre', null, input),
          h('label', null, t('wfOutputLabel')), h('pre', null, output || t('wfNoOutput'))));
    }

    function WorkflowRawCalls(props) {
      const t = props.t; const events = asArray(props.events); const limit = props.limit || 30;
      const shown = events.length > limit ? events.slice(-limit) : events;
      return h('details', { className: 'pso-wf-actionraw' },
        h('summary', null,
          h('span', null, t('wfRawDetail')),
          h('small', null, shown.length < events.length ? fmt(t('wfRawShown'), { shown: shown.length, total: events.length }) : formatNumber(events.length))),
        h('div', { className: 'pso-wf-rawlist' }, shown.map(function (ev, i) { return h(WorkflowToolRow, { key: ev.callId || i, t: t, event: ev, index: i }); })));
    }

    function WorkflowKeyActions(props) {
      const t = props.t; const node = props.node; const events = asArray(node.events); const actions = asArray(node.keyActions);
      const other = asArray(node.otherEvents);
      const marks = { artifact: '◆', delivery: '↑', dispatch: '⑂', config: '⚙', verify: '✓', research: '◎', error: '!' };
      return h('section', { className: 'pso-wf-section' },
        h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfKeyToolsTitle')), h('p', null, t('wfKeyToolsSub'))), h('span', { className: 'pso-wf-seccount' }, formatNumber(events.length) + ' ' + t('wfStatTools'))),
        actions.length ? h('div', { className: 'pso-wf-actions' }, actions.map(function (action) {
          return h('article', { key: action.key, className: 'pso-wf-action is-' + action.tone, 'data-action': action.key },
            h('div', { className: 'pso-wf-actionhead' },
              h('span', { className: 'pso-wf-actionmark', 'aria-hidden': 'true' }, marks[action.key] || '•'),
              h('h4', null, action.title),
              h('span', { className: 'pso-wf-actionbadge' }, action.badge)),
            h('div', { className: 'pso-wf-actionline' }, h('span', { className: 'lbl' }, t('wfActionWhyLabel')), h('p', null, action.why)),
            h('div', { className: 'pso-wf-actionresult' }, h('span', { className: 'lbl' }, t('wfActionResultLabel')), h('p', null, action.result)),
            action.events && action.events.length ? h(WorkflowRawCalls, { t: t, events: action.events, limit: 24 }) : null);
        })) : h('div', { className: 'pso-wf-noitem' }, t('wfNoTools')),
        other.length ? h('details', { className: 'pso-wf-aux' },
          h('summary', null,
            h('span', { className: 'pso-wf-auxplus', 'aria-hidden': 'true' }, '+'),
            h('strong', null, t('wfOtherCalls')),
            h('span', { className: 'pso-wf-auxcount' }, formatNumber(other.length)),
            h('small', null, t('wfOtherCallsSub'))),
          h('div', { className: 'pso-wf-auxbody' }, other.slice(-30).map(function (ev, i) { return h(WorkflowToolRow, { key: ev.callId || i, t: t, event: ev, index: i }); }))) : null);
    }

    function WorkflowSkillEvidence(props) {
      const t = props.t; const node = props.node;
      const evidence = node.skillEvidence || { invoked: [], readOnly: [], readCount: 0, failedReads: [], failedReadCount: 0 };
      const invoked = asArray(evidence.invoked); const readOnly = asArray(evidence.readOnly); const failedReads = asArray(evidence.failedReads);
      return h('section', { className: 'pso-wf-section pso-wf-skillevidence', 'data-skill-evidence': '1' },
        h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfSkillEvidenceTitle')), h('p', null, t('wfSkillEvidenceSub'))),
          h('span', { className: 'pso-wf-seccount' + (invoked.length ? ' is-active' : '') }, invoked.length ? formatNumber(invoked.length) + ' ' + t('wfKeySkillsInvoked') : fmt(t('wfKeySkillsReadSummary'), { n: formatNumber(readOnly.length) }))),
        invoked.length ? h('div', { className: 'pso-wf-skillcards' }, invoked.map(function (skill) {
          const related = asArray(node.keyActions).filter(function (action) { return /^(artifact|delivery|verify|dispatch)$/.test(action.key); }).map(function (action) { return action.title; });
          const skillOutcome = skill.result + ' · ' + (related.length ? fmt(t('wfKeySkillsRelated'), { actions: related.join('、') }) : t('wfKeySkillsUse'));
          return h('article', { key: skill.name, className: 'pso-wf-skillcard', 'data-skill': skill.name },
            h('div', { className: 'pso-wf-skillcardhead' },
              h('span', { className: 'pso-wf-skillname' }, skill.name),
              h('span', { className: 'pso-wf-skillvia' }, skill.via === 'slash' ? t('wfKeySkillsSlash') : 'skill'),
              h('span', { className: 'pso-wf-skillcount' }, '×' + formatNumber(skill.count))),
            h('div', { className: 'pso-wf-skillline' }, h('span', { className: 'lbl' }, t('wfActionWhyLabel')), h('p', null, skill.why)),
            h('div', { className: 'pso-wf-skillresult' }, h('span', { className: 'lbl' }, t('wfActionResultLabel')), h('p', null, skillOutcome)));
        })) : h('div', { className: 'pso-wf-noitem' }, readOnly.length ? t('wfKeySkillsReadNone') : t('wfKeySkillsNone')),
        readOnly.length ? h('details', { className: 'pso-wf-skilldocs', open: true, 'data-skill-docs': '1' },
          h('summary', null,
            h('span', { className: 'pso-wf-auxplus', 'aria-hidden': 'true' }, '+'),
            h('strong', null, fmt(t('wfKeySkillsReadSummary'), { n: formatNumber(readOnly.length) })),
            h('small', null, t('wfKeySkillsReadNote'))),
          h('div', { className: 'pso-wf-skillwrap' }, readOnly.map(function (skill) {
            return h('span', { key: skill.name, className: 'pso-wf-skill is-file' + (/^principle-/.test(skill.name) ? ' is-principle' : ''), 'data-skill-read': skill.name, title: t('wfKeySkillsReadNote') },
              h('b', null, skill.name), h('i', null, t('wfKeySkillsReadBadge')), ' ×' + formatNumber(skill.count));
          }))) : null,
        failedReads.length ? h('div', { className: 'pso-wf-skillfailures', 'data-skill-failures': '1' },
          h('div', { className: 'pso-wf-skillfailureshead' }, h('strong', null, fmt(t('wfSkillFailedReadsTitle'), { n: formatNumber(evidence.failedReadCount || failedReads.length) })), h('small', null, t('wfSkillReadFailureReason'))),
          h('p', { className: 'pso-wf-skillfailuresnote' }, t('wfSkillFailedReadsNote')),
          h('div', { className: 'pso-wf-skillwrap' }, failedReads.map(function (skill) {
            return h('span', { key: skill.name, className: 'pso-wf-skill is-failed', 'data-skill-failed': skill.name, title: asArray(skill.paths).join('\n') || t('wfSkillReadFailureReason') }, h('b', null, skill.name), h('i', null, t('wfSkillFailedBadge')), ' ×' + formatNumber(skill.count));
          }))) : null);
    }

    function WorkflowPresetReference(props) {
      const t = props.t; const current = text(props.current) || 'standard';
      const groups = [
        { key: 'dsh', title: 'wfPresetGroupDsh', sub: 'wfPresetGroupDshSub' },
        { key: 'pstack', title: 'wfPresetGroupPstack', sub: 'wfPresetGroupPstackSub' },
      ];
      return h('section', { className: 'pso-wf-section pso-wf-presetref', 'data-preset-reference': 'true' },
        h('div', { className: 'pso-wf-sechead' },
          h('div', null, h('h3', null, t('wfPresetRefTitle')), h('p', null, t('wfPresetRefSub'))),
          h('span', { className: 'pso-wf-seccount is-active' }, fmt(t('wfPresetRefCurrentValue'), { preset: current }))),
        groups.map(function (group) {
          const items = DSH_SESSION_PRESETS.filter(function (item) { return item.group === group.key; });
          return h('div', { key: group.key, className: 'pso-wf-presetgroup', 'data-preset-group': group.key },
            h('div', { className: 'pso-wf-presetgrouphead' }, h('strong', null, t(group.title)), h('small', null, t(group.sub))),
            h('div', { className: 'pso-wf-presetlist' }, items.map(function (item) {
              const active = item.id === current;
              return h('article', { key: item.id, className: 'pso-wf-preset' + (active ? ' is-current' : ''), 'data-preset-row': item.id },
                h('div', { className: 'pso-wf-presethead' },
                  h('code', { className: 'pso-wf-presetid' }, item.id),
                  h('span', { className: 'pso-wf-presetname' }, t(item.nameKey)),
                  active ? h('span', { className: 'pso-wf-presetcurrent' }, t('wfPresetRefCurrent')) : null),
                h('p', null, t(item.descKey)));
            })));
        }),
        h('div', { className: 'pso-wf-presetnotes' },
          h('p', null, t('wfPresetRefGeneral')),
          h('p', { className: 'is-model' }, h('strong', null, t('wfPresetModelTitle')), ' ', t('wfPresetModelText'))));
    }

    function wfEvidenceCard(cand, t, owner, listIndex) {
      const mark = cand.tone === 'active' ? '◌' : (cand.tone === 'error' ? '✗' : '✓');
      const ev = cand.event;
      const output = text(ev && ev.output);
      const rawLines = output ? output.split(/\r?\n/).filter(function (line) { return line.trim().length > 0; }).length : 0;
      const taken = ev && (ev.durationMs || ev.at) ? formatDuration(num(ev.durationMs)) : '';
      return h('article', { key: (cand.id || 'ev') + '-' + String(listIndex === undefined ? cand.index : listIndex), className: 'pso-wf-ev is-' + cand.tone, 'data-evidence': 'EV-0' + cand.index, 'data-evidence-kind': cand.kind },
        h('div', { className: 'pso-wf-ev-head' }, h('span', { className: 'pso-wf-ev-mark' }, mark), h('span', { className: 'pso-wf-ev-id' }, 'EV-0' + cand.index), h('span', { className: 'pso-wf-ev-kind' }, cand.kindLabel), h('span', { className: 'pso-wf-ev-title', title: cand.title }, cand.title), h('span', { className: 'pso-wf-ev-badge' }, cand.outcome)),
        h('div', { className: 'pso-wf-cmd' }, h('span', { className: 'prompt' }, '$'), h('code', { title: cand.command }, cand.command), h('span', { className: 'out' }, cand.outcome)),
        h('div', { className: 'pso-wf-evmeta' }, h('span', null, t('wfVerifier') + ' ', h('b', null, text(ev && ev.name) + (owner ? ' · ' + owner : ''))), h('span', null, formatClock(cand.at)), taken ? h('span', null, taken) : null),
        h('div', { className: 'pso-wf-ev-explain' },
          h('div', { className: 'pso-wf-ev-note is-purpose' }, h('span', { className: 'lbl' }, t('wfEvidenceWhyLabel')), h('p', null, cand.purpose)),
          h('div', { className: 'pso-wf-ev-note is-read' }, h('span', { className: 'lbl' }, t('wfEvidenceReadLabel')), h('p', null, cand.readNote)),
          h('div', { className: 'pso-wf-ev-note is-artifact' }, h('span', { className: 'lbl' }, t('wfEvidenceArtifactLabel')), h('p', null, cand.artifactNote))),
        output ? h('details', { className: 'pso-wf-evraw' },
          h('summary', null, h('span', null, t('wfEvidenceRawLabel')), h('small', null, fmt(t('wfEvidenceRawLines'), { n: rawLines }) + ' · ' + formatClock(ev && ev.at))),
          h('div', { className: 'pso-wf-term' }, h('pre', null, output))) : null);
    }

    function WorkflowPortfolioEvidence(props) {
      const t = props.t; const portfolio = props.portfolio; const owner = props.owner;
      const reportDetails = function (raw) {
        return h('details', { className: 'pso-wf-reportraw' }, h('summary', null, t('wfReportExcerpt')), h('pre', null, raw));
      };
      const methodArticle = function (key, letter, name, full, desc, status, tone, observed, body) {
        return h('article', { key: key, className: 'pso-wf-method is-' + key + ' is-' + tone, 'data-method': key },
          h('div', { className: 'pso-wf-methodhead' },
            h('span', { className: 'pso-wf-methodmark', 'aria-hidden': 'true' }, letter),
            h('div', { className: 'pso-wf-methodcopy' },
              h('div', { className: 'pso-wf-methodname' }, h('strong', null, name), h('span', null, full)),
              h('p', null, desc)),
            h('span', { className: 'pso-wf-methodstate is-' + tone }, status)),
          h('div', { className: 'pso-wf-methodbody' }, body));
      };
      const invocationLine = function (method, skill) {
        const count = method.invocations.length + (method.slash ? 1 : 0);
        if (!count) return null;
        const names = method.invocations.map(function (item) { return 'skill:' + item.name + ' @ ' + formatClock(item.at); });
        if (method.slash) names.unshift('/' + (method.slashName || skill) + ' @ ' + t('wfMethodSlash'));
        return h('div', { key: 'invocations', className: 'pso-wf-methodcalls' }, h('span', null, fmt(t('wfMethodInvocations'), { n: count })), names.map(function (name, i) { return h('code', { key: i }, name); }));
      };

      const test = portfolio.test;
      const testSummary = test.observed ? [test.counts.ok ? test.counts.ok + ' ✓' : '', test.counts.running ? test.counts.running + ' ◌' : '', test.counts.failed ? test.counts.failed + ' ✗' : ''].filter(Boolean).join(' · ') : t('wfMethodStatusIdle');
      const testBody = test.observed
        ? h('div', { className: 'pso-wf-evidences' }, test.candidates.map(function (cand, index) { return wfEvidenceCard(cand, t, owner, index); }))
        : h('div', { className: 'pso-wf-methodnote' }, t('wfMethodIdleTest'));
      const testCard = methodArticle('test', 'T', 'Test', t('wfMethodTestTitle'), t('wfMethodTestDesc'), testSummary, test.observed ? test.tone : 'idle', test.observed, testBody);

      const inter = portfolio.interrogate;
      const interReports = inter.reports && inter.reports.length ? inter.reports : (inter.report ? [inter.report] : []);
      const interTone = inter.observed ? inter.tone : 'idle';
      const interParts = [];
      if (!inter.observed) interParts.push(h('div', { key: 'idle', className: 'pso-wf-methodnote' }, t('wfMethodIdleInterrogate')));
      else {
        interParts.push(invocationLine(inter, 'interrogate'));
        if (!interReports.length) interParts.push(h('div', { key: 'pending', className: 'pso-wf-methodnote' }, t('wfMethodPendingInterrogate')));
        let hasStructured = false;
        interReports.forEach(function (report, index) {
          if (!report) return;
          const parts = [];
          if (report.structured) {
            hasStructured = true;
            if (report.intent) parts.push(h('div', { key: 'intent', className: 'pso-wf-reportblock' }, h('div', { className: 'pso-wf-reportlabel' }, t('wfInterrogateIntent')), h('p', null, report.intent)));
            if (Array.isArray(report.findings)) parts.push(h('div', { key: 'findings', className: 'pso-wf-reportblock' }, h('div', { className: 'pso-wf-reportlabel' }, t('wfInterrogateFindings')), report.findings.length ? h('ul', { className: 'pso-wf-reportlist' }, report.findings.map(function (item, i) { return h('li', { key: i }, item); })) : h('p', { className: 'pso-wf-nofindings' }, t('wfInterrogateNoFindings'))));
            if (Array.isArray(report.dropped)) parts.push(h('div', { key: 'dropped', className: 'pso-wf-reportblock' }, h('div', { className: 'pso-wf-reportlabel' }, t('wfInterrogateDropped')), report.dropped.length ? h('ul', { className: 'pso-wf-reportlist is-dropped' }, report.dropped.map(function (item, i) { return h('li', { key: i }, item); })) : h('p', null, t('wfInterrogateDroppedNone'))));
            if (!report.complete) parts.push(h('p', { key: 'incomplete', className: 'pso-wf-methodhint' }, t('wfInterrogateUnparsed')));
          } else {
            parts.push(h('div', { key: 'unparsed', className: 'pso-wf-methodnote' }, t('wfMethodPendingInterrogate')));
          }
          if (report.raw) parts.push(h('div', { key: 'raw', className: 'pso-wf-reportraw-wrap' }, reportDetails(report.raw)));
          interParts.push(h('div', { key: 'report-' + index, className: 'pso-wf-report' }, parts));
        });
        if (hasStructured) interParts.push(h('p', { key: 'hint', className: 'pso-wf-methodhint' }, t('wfMethodStructuredNote')));
      }
      const interCard = methodArticle('interrogate', 'I', 'Interrogate', t('wfMethodInterrogateTitle'), t('wfMethodInterrogateDesc'), wfInterrogateSummary(inter, t), interTone, inter.observed, interParts.filter(Boolean));

      const measure = portfolio.measure;
      const measureReports = measure.reports && measure.reports.length ? measure.reports : (measure.report ? [measure.report] : []);
      const measureTone = measure.observed ? measure.tone : 'idle';
      const measureParts = [];
      const fieldOrder = ['metric', 'result', 'unit', 'runs', 'range', 'limiter', 'errors', 'work'];
      const fieldLabels = { metric: 'wfMeasureMetric', result: 'wfMeasureResult', unit: 'wfMeasureUnit', runs: 'wfMeasureRuns', range: 'wfMeasureRange', limiter: 'wfMeasureLimiter', errors: 'wfMeasureErrors', work: 'wfMeasureWork' };
      if (!measure.observed) measureParts.push(h('div', { key: 'idle', className: 'pso-wf-methodnote' }, t('wfMethodIdleMeasure')));
      else {
        measureParts.push(invocationLine(measure, 'benchmark-checklist'));
        if (!measureReports.length) measureParts.push(h('div', { key: 'pending', className: 'pso-wf-methodnote' }, t('wfMethodPendingMeasure')));
        let hasStructured = false;
        measureReports.forEach(function (report, index) {
          if (!report) return;
          const parts = [];
          if (report.structured) {
            hasStructured = true;
            parts.push(h('div', { key: 'verdict', className: 'pso-wf-measureverdict is-' + (report.verdict === 'inconclusive' ? 'inconclusive' : 'concluded') },
              h('span', null, t('wfMeasureVerdict')),
              h('strong', null, wfVerdictLabel(report.verdict, t))));
            const fields = report.fields || {};
            const present = fieldOrder.filter(function (key) { return fields[key]; });
            if (present.length) parts.push(h('dl', { key: 'fields', className: 'pso-wf-measurefields' }, present.map(function (key) { return h('div', { key: key, className: 'pso-wf-measurefield' }, h('dt', null, t(fieldLabels[key])), h('dd', null, fields[key])); })));
            else parts.push(h('p', { key: 'missing', className: 'pso-wf-methodhint' }, t('wfMeasureFieldsMissing')));
          } else {
            parts.push(h('div', { key: 'pending', className: 'pso-wf-methodnote' }, t('wfMethodPendingMeasure')));
          }
          if (report.raw) parts.push(h('div', { key: 'raw', className: 'pso-wf-reportraw-wrap' }, reportDetails(report.raw)));
          measureParts.push(h('div', { key: 'report-' + index, className: 'pso-wf-report' }, parts));
        });
        if (hasStructured) measureParts.push(h('p', { key: 'hint', className: 'pso-wf-methodhint' }, t('wfMethodStructuredNote')));
      }
      const measureCard = methodArticle('measure', 'M', 'Measure', t('wfMethodMeasureTitle'), t('wfMethodMeasureDesc'), wfMeasureSummary(measure, t), measureTone, measure.observed, measureParts.filter(Boolean));

      const tiles = [
        { key: 'test', letter: 'T', name: 'Test', tone: test.observed ? test.tone : 'idle', summary: testSummary },
        { key: 'interrogate', letter: 'I', name: 'Interrogate', tone: interTone, summary: wfInterrogateShort(inter, t) },
        { key: 'measure', letter: 'M', name: 'Measure', tone: measureTone, summary: wfMeasureShort(measure, t) },
      ];
      return h('section', { className: 'pso-wf-section pso-wf-portfolio', 'data-portfolio': 'methods' },
        h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfPortfolioTitle')), h('p', null, t('wfPortfolioSub'))), h('span', { className: 'pso-wf-seccount' + (portfolio.tone === 'active' ? ' is-active' : '') }, fmt(t('wfPortfolioObserved'), { n: portfolio.observedCount }))),
        h('div', { className: 'pso-wf-methodoverview' }, tiles.map(function (tile) {
          return h('div', { key: tile.key, className: 'pso-wf-methodtile is-' + tile.key + ' is-' + tile.tone, 'data-method-tile': tile.key },
            h('span', { className: 'name' }, h('i', { 'aria-hidden': 'true' }, tile.letter), tile.name),
            h('strong', null, tile.summary));
        })),
        h('div', { className: 'pso-wf-methods' }, [testCard, interCard, measureCard]),
        h('div', { className: 'pso-wf-evnote' }, t('wfEvidenceNote')));
    }

    const WF_PREVIEW_IMAGE_RE = /\.(?:png|jpe?g|webp|gif|svg|bmp|ico|avif)$/i;
    const WF_PREVIEW_PDF_RE = /\.pdf$/i;
    const WF_PREVIEW_TEXT_RE = /\.(?:txt|text|md|markdown|jsonl?|csv|tsv|log|xml|ya?ml|toml|ini|conf|css|m?js|cjs|jsx|tsx?|html?|vue|svelte|py|rb|go|rs|java|kt|swift|c|h|cpp|hpp|cs|php|sh|zsh|bash|sql|graphql|gql)$/i;

    function wfPreviewKind(filePath) {
      const value = text(filePath).trim();
      if (!/^(?:\/|[A-Za-z]:[\\/])/.test(value)) return '';
      if (WF_PREVIEW_IMAGE_RE.test(value)) return 'image';
      if (WF_PREVIEW_PDF_RE.test(value)) return 'pdf';
      if (WF_PREVIEW_TEXT_RE.test(value)) return 'text';
      return '';
    }

    function wfPreviewTarget(raw) {
      const value = text(raw).trim();
      return wfPreviewKind(value) ? value : '';
    }

    function wfMdInline(raw, prefix, t, onPreview) {
      const value = text(raw);
      const out = [];
      const pattern = /!\[([^\]]*)\]\((?:<([^>]+)>|([^)]+))\)|\[([^\]]+)\]\((?:<([^>]+)>|([^)]+))\)|`([^`]+)`|\*\*([^*]+)\*\*|<(https?:\/\/[^>]+)>/g;
      const previewButton = function (key, target, className, children) {
        const label = t('wfPreviewOpen');
        return h('button', {
          key: key, type: 'button', className: className + ' is-preview',
          title: label + ' · ' + target, 'aria-label': label + ' · ' + target, 'data-preview-path': target,
          onClick: function () { onPreview(target); },
        }, children);
      };
      let last = 0; let match; let index = 0;
      while ((match = pattern.exec(value)) !== null) {
        if (match.index > last) out.push(value.slice(last, match.index));
        const key = prefix + '-' + (index++);
        if (match[1] !== undefined) {
          const target = match[2] || match[3] || '';
          if (onPreview && wfPreviewTarget(target)) {
            out.push(previewButton(key, target, 'pso-wf-mdref is-media', fmt(t('wfPreviewImageLabel'), { name: match[1] || wfBaseName(target) })));
          } else {
            out.push(h('span', { key: key, className: 'pso-wf-mdref is-media', title: target }, '图片：' + (match[1] || wfBaseName(target))));
          }
        } else if (match[4] !== undefined) {
          const target = match[5] || match[6] || '';
          if (onPreview && wfPreviewTarget(target)) out.push(previewButton(key, target, 'pso-wf-mdref', match[4]));
          else if (/^(?:https?:|mailto:)/i.test(target)) out.push(h('a', { key: key, className: 'pso-wf-mdref', href: target, target: '_blank', rel: 'noopener noreferrer', title: target }, match[4]));
          else out.push(h('span', { key: key, className: 'pso-wf-mdref', title: target }, match[4]));
        } else if (match[7] !== undefined) {
          if (onPreview && wfPreviewTarget(match[7])) out.push(previewButton(key, match[7], 'pso-wf-mdcode-inline', match[7]));
          else out.push(h('code', { key: key, className: 'pso-wf-mdcode-inline' }, match[7]));
        } else if (match[8] !== undefined) {
          out.push(h('strong', { key: key }, match[8]));
        } else if (match[9] !== undefined) {
          out.push(h('a', { key: key, className: 'pso-wf-mdref is-url', href: match[9], target: '_blank', rel: 'noopener noreferrer', title: match[9] }, match[9]));
        }
        last = pattern.lastIndex;
      }
      if (last < value.length) out.push(value.slice(last));
      return out;
    }

    function wfParseDeliveryMarkdown(raw) {
      const lines = text(raw).replace(/\r\n/g, '\n').split('\n');
      const intro = []; const sections = []; let current = { title: '', blocks: intro };
      const pushBlock = function (block) {
        if (!block) return;
        const blocks = current.blocks;
        if (block.type === 'list' && blocks.length && blocks[blocks.length - 1].type === 'list') blocks[blocks.length - 1].items = blocks[blocks.length - 1].items.concat(block.items);
        else blocks.push(block);
      };
      const isStart = function (line) {
        return /^\s*#{1,6}\s+/.test(line) || /^```/.test(line) || /^\s*[-*]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line) || /^\s*\|/.test(line);
      };
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        if (!line.trim()) continue;
        const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
        if (heading) {
          current = { title: heading[2], blocks: [] };
          sections.push(current);
          continue;
        }
        if (/^```/.test(line)) {
          const code = [];
          i += 1;
          while (i < lines.length && !/^```/.test(lines[i])) { code.push(lines[i]); i += 1; }
          pushBlock({ type: 'code', text: code.join('\n') });
          continue;
        }
        if (/^\s*\|/.test(line)) {
          const table = [];
          while (i < lines.length && /^\s*\|/.test(lines[i])) { table.push(lines[i]); i += 1; }
          i -= 1;
          const cells = function (row) { return row.trim().replace(/^\||\|$/g, '').split('|').map(function (cell) { return cell.trim(); }); };
          const rows = table.filter(function (row) { return !/^\s*\|?\s*:?-{2,}/.test(row); }).map(cells);
          if (rows.length) pushBlock({ type: 'table', head: rows[0], rows: rows.slice(1) });
          continue;
        }
        const listMatch = /^\s*(?:[-*]|\d+[.)])\s+(.+)$/.exec(line);
        if (listMatch) {
          const items = [];
          while (i < lines.length) {
            const m = /^\s*(?:[-*]|\d+[.)])\s+(.+)$/.exec(lines[i]);
            if (!m) break;
            items.push(m[1]);
            i += 1;
          }
          i -= 1;
          pushBlock({ type: 'list', items: items });
          continue;
        }
        const para = [line.trim()];
        while (i + 1 < lines.length && lines[i + 1].trim() && !isStart(lines[i + 1])) { i += 1; para.push(lines[i].trim()); }
        pushBlock({ type: 'para', text: para.join(' ') });
      }
      return { intro: intro, sections: sections };
    }

    function wfDeliveryTone(title) {
      const value = text(title);
      if (/验证|核实|测试|verification|verify|test/i.test(value)) return 'verify';
      if (/立即运行|运行|启动|使用|run|start|usage/i.test(value)) return 'run';
      if (/已实现|完成|交付|implement|deliver|result/i.test(value)) return 'done';
      if (/取舍|设计|决策|trade|design/i.test(value)) return 'design';
      if (/注意|限制|上线|warning|limit|note/i.test(value)) return 'warn';
      return 'plain';
    }

    function WorkflowDeliverySummary(props) {
      const t = props.t; const delivery = props.delivery; const parsed = wfParseDeliveryMarkdown(delivery.text);
      const sessionId = text(props.sessionId);
      const [preview, setPreview] = useState(null);
      const previewSeqRef = useRef(0);
      const previewUrlRef = useRef('');
      const clearPreviewUrl = function () {
        if (!previewUrlRef.current) return;
        try { URL.revokeObjectURL(previewUrlRef.current); } catch (err) { /* ignore revoked URL */ }
        previewUrlRef.current = '';
      };
      const closePreview = useCallback(function () {
        previewSeqRef.current += 1;
        clearPreviewUrl();
        setPreview(null);
      }, []);
      useEffect(function () {
        return function () {
          previewSeqRef.current += 1;
          clearPreviewUrl();
        };
      }, []);
      useEffect(function () {
        if (!preview) return undefined;
        const onKey = function (event) {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          closePreview();
        };
        document.addEventListener('keydown', onKey, true);
        return function () { document.removeEventListener('keydown', onKey, true); };
      }, [preview, closePreview]);
      const openPreview = useCallback(function (rawPath) {
        const filePath = wfPreviewTarget(rawPath);
        if (!filePath) return;
        const kind = wfPreviewKind(filePath);
        const name = wfBaseName(filePath);
        const seq = ++previewSeqRef.current;
        clearPreviewUrl();
        if (!sessionId) {
          setPreview({ path: filePath, name: name, kind: kind, status: 'error', error: t('wfPreviewUnavailable'), url: '', text: '' });
          return;
        }
        setPreview({ path: filePath, name: name, kind: kind, status: 'loading', error: '', url: '', text: '' });
        fetch(FILE_PREVIEW_URL + '?id=' + encodeURIComponent(sessionId) + '&path=' + encodeURIComponent(filePath), { cache: 'no-store' })
          .then(function (response) {
            if (!response.ok) {
              return response.text().then(function (body) {
                let message = 'HTTP ' + response.status;
                try {
                  const payload = JSON.parse(body);
                  if (payload && payload.error && payload.error.message) message = payload.error.message;
                } catch (err) { /* keep HTTP status */ }
                throw new Error(message);
              });
            }
            if (kind === 'text') return response.text().then(function (content) { return { text: content }; });
            return response.blob().then(function (blob) { return { url: URL.createObjectURL(blob) }; });
          })
          .then(function (result) {
            if (previewSeqRef.current !== seq) {
              if (result.url) {
                try { URL.revokeObjectURL(result.url); } catch (err) { /* ignore stale URL */ }
              }
              return;
            }
            if (result.url) previewUrlRef.current = result.url;
            setPreview(function (prev) {
              return prev ? Object.assign({}, prev, { status: 'ready', url: result.url || '', text: result.text || '', error: '' }) : prev;
            });
          })
          .catch(function (error) {
            if (previewSeqRef.current !== seq) return;
            setPreview(function (prev) {
              return prev ? Object.assign({}, prev, { status: 'error', error: text(error && error.message) || 'preview failed' }) : prev;
            });
          });
      }, [sessionId, t]);
      const inline = function (value, key) { return wfMdInline(value, key, t, openPreview); };
      const renderBlocks = function (blocks, prefix) {
        return asArray(blocks).map(function (block, i) {
          const key = prefix + '-' + i;
          if (block.type === 'para') return h('p', { key: key, className: 'pso-wf-md-p' }, inline(block.text, key));
          if (block.type === 'code') return h('pre', { key: key, className: 'pso-wf-md-code' }, h('code', null, block.text));
          if (block.type === 'list') return h('ul', { key: key, className: 'pso-wf-md-list' }, block.items.map(function (item, j) { return h('li', { key: key + '-' + j }, inline(item, key + '-' + j)); }));
          if (block.type === 'table') return h('div', { key: key, className: 'pso-wf-md-tablewrap' }, h('table', { className: 'pso-wf-md-table' },
            h('thead', null, h('tr', null, block.head.map(function (cell, j) { return h('th', { key: j }, inline(cell, key + '-h' + j)); }))),
            h('tbody', null, block.rows.map(function (row, r) { return h('tr', { key: r }, block.head.map(function (_unused, j) { return h('td', { key: j }, inline(row[j] || '', key + '-' + r + '-' + j)); })); }))));
          return null;
        });
      };
      const clippedChars = text(delivery.text).length;
      const section = h('section', { className: 'pso-wf-section pso-wf-delivery', 'data-delivery': delivery.final ? 'final' : 'progress', 'data-delivery-clipped': delivery.clipped ? '1' : '0' },
        h('div', { className: 'pso-wf-sechead' },
          h('div', null, h('h3', null, t('wfDeliveryTitle')), h('p', null, t('wfDeliverySub'))),
          h('span', { className: 'pso-wf-seccount' + (delivery.final ? ' is-active' : '') }, delivery.final ? t('wfDeliveryFinalBadge') : t('wfDeliveryProgressBadge'))),
        delivery.running ? h('div', { className: 'pso-wf-delivery-note is-running' }, t('wfDeliveryRunningNote')) : null,
        delivery.clipped ? h('div', { className: 'pso-wf-delivery-note is-clipped' }, fmt(t('wfDeliveryClippedNote'), { n: formatNumber(clippedChars) })) : null,
        parsed.intro.length ? h('div', { className: 'pso-wf-delivery-intro' }, renderBlocks(parsed.intro, 'intro')) : null,
        parsed.sections.length ? h('div', { className: 'pso-wf-delivery-sections' }, parsed.sections.map(function (section, i) {
          const tone = wfDeliveryTone(section.title);
          return h('article', { key: 'section-' + i, className: 'pso-wf-delivery-section is-' + tone, 'data-delivery-section': section.title },
            h('div', { className: 'pso-wf-delivery-sectionhead' }, h('span', { className: 'pso-wf-delivery-dot', 'aria-hidden': 'true' }), h('h4', null, section.title)),
            h('div', { className: 'pso-wf-delivery-body' }, renderBlocks(section.blocks, 'section-' + i)));
        })) : null,
        h('div', { className: 'pso-wf-delivery-source' }, h('span', null, t('wfDeliverySource')), h('code', null, 'assistant/message · #' + String(delivery.turn === undefined || delivery.turn === null ? '–' : delivery.turn).padStart(2, '0') + ' · step ' + delivery.step + ' · ' + formatClock(delivery.at))));
      const modal = preview ? h('div', { className: 'pso-wf-preview-scrim', onClick: closePreview },
        h('section', {
          className: 'pso-wf-preview', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('wfPreviewOpen') + ': ' + preview.name,
          'data-preview-kind': preview.kind, 'data-preview-status': preview.status,
          onClick: function (event) { event.stopPropagation(); },
        },
        h('header', { className: 'pso-wf-preview-head' },
          h('div', { className: 'pso-wf-preview-copy' }, h('strong', null, preview.name), h('code', null, preview.path)),
          h('button', {
            type: 'button', className: 'pso-wf-preview-close', autoFocus: true,
            onClick: closePreview, 'aria-label': t('wfPreviewClose'), title: t('wfPreviewClose'),
          }, '×')),
        h('div', { className: 'pso-wf-preview-body' },
          preview.status === 'loading' ? h('div', { className: 'pso-wf-preview-msg', role: 'status' }, t('wfPreviewLoading'))
            : preview.status === 'error' ? h('div', { className: 'pso-wf-preview-msg is-error', role: 'alert' },
              h('strong', null, t('wfPreviewErrorTitle')), h('span', null, preview.error))
              : preview.kind === 'image' ? h('img', {
                className: 'pso-wf-preview-img', src: preview.url, alt: preview.name,
                onError: function () {
                  setPreview(function (prev) { return prev ? Object.assign({}, prev, { status: 'error', error: t('wfPreviewDecodeError') }) : prev; });
                },
              })
                : preview.kind === 'pdf' ? h('iframe', { className: 'pso-wf-preview-pdf', src: preview.url, title: preview.name })
                  : h('pre', { className: 'pso-wf-preview-text' }, preview.text)))) : null;
      return h(React.Fragment, null, section, modal);
    }

    function WorkflowRequirement(props) {
      const t = props.t; const req = props.requirement;
      const signalLabel = function (signal) {
        if (signal === 'artifact') return t('wfSignalArtifact');
        if (signal === 'delivery') return t('wfSignalDelivery');
        if (signal === 'dispatch') return t('wfSignalDispatch');
        if (signal === 'verify') return t('wfSignalVerify');
        if (signal === 'config') return t('wfSignalConfig');
        return '';
      };
      const primarySignal = signalLabel(req.signal);
      const stamp = function (item) { return '#' + String(item.turn).padStart(2, '0') + ' · ' + formatClock(item.at); };
      return h('section', { className: 'pso-wf-section pso-wf-requirement', 'data-requirement': req.merged ? 'merged' : 'single' },
        h('div', { className: 'pso-wf-sechead' },
          h('div', null, h('h3', null, t('wfRequirementTitle')), h('p', null, t('wfRequirementSub'))),
          h('span', { className: 'pso-wf-seccount' + (req.merged ? ' is-context' : '') }, req.merged ? fmt(t('wfRequirementCountMerged'), { n: req.count }) : t('wfRequirementCountSingle'))),
        h('div', { className: 'pso-wf-req-flow' },
          req.clarifications.length ? h('div', { className: 'pso-wf-req-context', 'data-requirement-role': 'clarification' },
            h('div', { className: 'pso-wf-req-grouphead' }, h('span', { className: 'pso-wf-req-tag is-clarify' }, t('wfRequirementClarifyTag')), h('small', null, fmt(t('wfRequirementClarifyCount'), { n: req.clarifications.length }))),
            req.clarifications.map(function (item) {
              return h('article', { key: item.turn, className: 'pso-wf-req-item is-clarify', 'data-requirement-input': item.turn, 'data-role': 'clarify' },
                h('div', { className: 'pso-wf-req-itemhead' }, h('b', null, stamp(item)), h('span', null, t('wfRequirementQuestionBadge'))),
                h('p', null, item.text));
            })) : null,
          h('div', { className: 'pso-wf-req-primary', 'data-requirement-role': 'primary', 'data-requirement-input': req.primary.turn },
            h('div', { className: 'pso-wf-req-grouphead' },
              h('span', { className: 'pso-wf-req-tag is-primary' }, t('wfRequirementPrimaryTag')),
              h('b', null, stamp(req.primary)),
              h('span', { className: 'pso-wf-req-basis-signal' }, primarySignal ? fmt(t('wfRequirementSignalChip'), { signal: primarySignal }) : t('wfRequirementDirectiveChip'))),
            h('p', null, req.primary.text))),
        h('div', { className: 'pso-wf-req-basis' },
          h('strong', null, t('wfRequirementBasisTitle')),
          h('p', null, req.merged ? fmt(t('wfRequirementBasisMerged'), { n: req.clarifications.length }) : t('wfRequirementBasisSingle'))));
    }

    function WorkflowDrawer(props) {
      const t = props.t; const node = props.node; const model = props.model;
      const closeRef = useRef(null);
      useEffect(function () { if (closeRef.current) closeRef.current.focus(); }, [node.id]);
      const tone = node.tone || 'neutral';
      const stats = asArray(node.stats);
      const candidates = asArray(node.candidates);
      const events = asArray(node.events);
      const skills = asArray(node.skills);
      const showEvidence = !node.template && (node.kind === 'gate' || node.kind === 'join');
      const keyToolNode = node.kind === 'work' && Array.isArray(node.keyActions);
      const keySkillNode = node.kind === 'work' && !!node.skillEvidence;
      const showTools = !node.template && !showEvidence && (node.kind === 'work' || node.kind === 'plan' || events.length > 0);
      const showSkills = !node.template && (keySkillNode || node.kind === 'plan' || node.kind === 'route');
      const upstream = typeof node.upstream === 'string' ? [node.upstream] : asArray(node.upstream);
      const downstream = typeof node.downstream === 'string' ? [node.downstream] : asArray(node.downstream);
      const subtitleParts = [node.owner, node.preset].filter(Boolean);
      const toneText = wfGateState ? node.kickerState : node.kickerState;
      return h('aside', { className: 'pso-wf-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('wfDetailLabel') + ': ' + node.title },
        h('div', { className: 'pso-wf-drawer-top' },
          h('div', { className: 'pso-wf-crumb' }, h('b', null, t('wfCrumbOverview')), h('span', { className: 'sep' }, '›'), h('span', null, node.title), h('span', { className: 'sep' }, '›'), h('span', null, t('wfCrumbNode'))),
          h('button', { ref: closeRef, type: 'button', className: 'pso-wf-close', 'aria-label': t('wfClose'), title: t('wfClose'), onClick: props.onClose }, '×')),
        h('div', { className: 'pso-wf-drawer-head' },
          h('span', { className: 'pso-wf-drawer-icon is-' + tone, 'aria-hidden': 'true' }, h(WorkflowGlyph, { kind: node.icon || node.kind })),
          h('div', { className: 'pso-wf-drawer-copy' },
            h('h2', null, node.title),
            h('p', { className: 'pso-wf-drawer-sub' }, (node.template ? t('wfTplTemplateOwner') + ' ' : t('wfOwnerLabel') + ' '), h('b', null, subtitleParts.join(' · '))))),
        h('div', { className: 'pso-wf-drawer-status' },
          h('span', { className: 'pso-wf-statuspill is-' + tone }, node.kickerState),
          node.startedAt ? h('span', { className: 'pso-wf-infopill' }, t('wfStartedLabel') + ' ', h('b', null, formatClock(node.startedAt))) : null,
          node.durationMs ? h('span', { className: 'pso-wf-infopill' }, t('wfDurationLabel') + ' ', h('b', null, formatDuration(node.durationMs))) : null,
          node.preset ? h('span', { className: 'pso-wf-infopill' }, (node.template ? t('wfTplViewTemplate') + ' ' : t('wfPresetLabel') + ' '), h('b', null, node.preset)) : null),
        h('div', { className: 'pso-wf-path' },
          upstream.length ? h('span', null, t('wfUpstreamLabel') + ' ', h('b', null, upstream.join('、'))) : null,
          upstream.length && downstream.length ? h('span', { className: 'arrow' }, '→') : null,
          downstream.length ? h('span', null, t('wfDownstreamLabel') + ' ', h('b', null, downstream.join('、'))) : null,
          !upstream.length && !downstream.length ? h('span', null, node.meta || '') : null),
        stats.length ? h('div', { className: 'pso-wf-stats' }, stats.slice(0, 3).map(function (stat, i) {
          return h('div', { key: i, className: 'pso-wf-stat' + (stat.tone ? ' is-' + stat.tone : '') },
            h('span', { className: 'pso-wf-stat-num' }, formatNumber(stat.num)),
            h('span', { className: 'pso-wf-stat-copy' }, h('strong', null, stat.label), stat.note ? h('small', null, stat.note) : null));
        })) : null,
        h('div', { className: 'pso-wf-body' },
          node.kind === 'end' && node.delivery ? h(WorkflowDeliverySummary, { t: t, delivery: node.delivery, sessionId: model.id }) : null,
          node.kind === 'start' && node.requirement ? h(WorkflowRequirement, { t: t, requirement: node.requirement }) : null,
          node.kind === 'route' ? h(WorkflowPresetReference, { t: t, current: node.preset }) : null,
          node.template ? h(WorkflowTemplateDetails, { t: t, node: node, sessionId: model.id }) : null,
          showEvidence ? h(WorkflowPortfolioEvidence, { t: t, portfolio: node.portfolio, owner: node.owner }) : null,
          keyToolNode ? h(WorkflowKeyActions, { t: t, node: node }) : (
                      showTools ? h('section', { className: 'pso-wf-section' },
            h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfToolsTitle')), h('p', null, t('wfToolsSub'))), h('span', { className: 'pso-wf-seccount' }, events.length + ' ' + t('wfStatTools'))),
            events.length ? h('div', null, events.map(function (ev, i) {
              const evTone = ev.status === 'running' ? 'active' : (ev.status === 'error' ? 'error' : 'done');
              const mark = ev.status === 'running' ? '◌' : (ev.status === 'error' ? '✗' : '✓');
              const label = wfToolLabel(ev);
              const duration = ev.durationMs !== undefined ? ' · ' + formatDuration(num(ev.durationMs)) : '';
              const input = text(ev.input) || '—';
              const output = text(ev.output);
              return h('details', { key: ev.callId || i, className: 'pso-wf-tool' },
                h('summary', null,
                  h('time', null, formatClock(ev.at)),
                  h('span', { className: 'pso-wf-toolname' }, ev.name || 'tool'),
                  h('span', { className: 'pso-wf-tooldesc', title: label }, label),
                  h('span', { className: 'pso-wf-toolstate is-' + evTone }, mark + ' ' + (ev.status === 'running' ? t('wfOutcomeRunning') : (ev.status === 'error' ? t('wfOutcomeError') : t('wfToolOk'))) + duration)),
                h('div', { className: 'pso-wf-toolbody' },
                  h('label', null, t('wfInputLabel')), h('pre', null, input),
                  h('label', null, t('wfOutputLabel')), h('pre', null, output || t('wfNoOutput'))));
            })) : h('div', { className: 'pso-wf-noitem' }, t('wfNoTools'))) : null),
          keySkillNode ? h(WorkflowSkillEvidence, { t: t, node: node }) : (
                      showSkills ? h('section', { className: 'pso-wf-section' },
            h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfSkillsTitle')), h('p', null, t('wfSkillsSub'))), h('span', { className: 'pso-wf-seccount' }, formatNumber(skills.length + (node.kind === 'route' && model.modeActive ? 1 : 0)) + ' ' + t('wfStatSkills'))),
            (skills.length || (node.kind === 'route' && model.modeActive)) ? h('div', { className: 'pso-wf-skillwrap' },
              node.kind === 'route' && model.modeActive ? h('span', { key: 'mode', className: 'pso-wf-skill' }, h('b', null, 'poteto-mode'), ' ×1 · ' + t('wfSkillMode')) : null,
              skills.map(function (skill) {
                const onlyFile = asArray(skill.via).length === 1 && skill.via[0] === 'file-read';
                return h('span', { key: skill.name, className: 'pso-wf-skill' + (onlyFile ? ' is-file' : '') }, h('b', null, skill.name), ' ×' + formatNumber(skill.count), skill.via ? ' · ' + wfViaText(t, skill.via) : '');
              })) : h('div', { className: 'pso-wf-noitem' }, t('wfNoSkills'))) : null),
          node.template ? null : h('section', { className: 'pso-wf-section' },
            h('div', { className: 'pso-wf-sechead' }, h('div', null, h('h3', null, t('wfWhyTitle')), h('p', null, t('wfWhySub'))), h('span', { className: 'pso-wf-seccount' }, formatNumber(asArray(node.rationale).length) + ' ' + t('wfPriorEvidence'))),
            asArray(node.rationale).map(function (why, i) {
              return h('div', { key: i, className: 'pso-wf-why' },
                h('span', { className: 'pso-wf-whyq', 'aria-hidden': 'true' }, '?'),
                h('div', null, h('strong', null, why.title), h('p', null, why.text), why.sources ? h('div', { className: 'pso-wf-whysrc' }, h('span', { className: 'tagx' + (why.tag === t('wfInferredTag') ? ' is-amber' : '') }, why.tag), h('code', null, why.sources)) : null));
            }))),
        h('div', { className: 'pso-wf-drawerfoot' }, h('span', null, node.template ? t('wfTplTip') : t('wfReadOnly')), h('span', { className: 'mono' }, node.kind === 'gate' || node.kind === 'join' ? t('wfEvidenceNote') : '')));
    }

    function WorkflowBoard(props) {
      const t = props.t;
      const requests = useMemo(function () { return props.rootDetail ? wfBuildRequestIndex(props.rootDetail.timeline, t) : EMPTY; }, [props.rootDetail, t]);
      const [selectedTurn, setSelectedTurn] = useState(null);
      const latestTurn = requests.length ? requests[requests.length - 1].turn : null;
      let activeTurn = latestTurn;
      if (selectedTurn !== null) {
        for (let i = 0; i < requests.length; i += 1) if (requests[i].turn === selectedTurn) { activeTurn = selectedTurn; break; }
      }
      let activeRequest = requests.length ? requests[requests.length - 1] : null;
      for (let i = 0; i < requests.length; i += 1) if (requests[i].turn === activeTurn) { activeRequest = requests[i]; break; }
      const model = useMemo(function () { return wfBuildModel(props, t, activeTurn, activeRequest); }, [props.summary, props.rootDetail, props.details, props.generatedAt, props.flowTemplates, t, activeTurn]);
      const [selectedId, setSelectedId] = useState(null);
      const [viewMode, setViewMode] = useState('template');
      const [guideOpen, setGuideOpen] = useState(false);
      const [guide, setGuide] = useState({ status: 'idle', html: '', error: '' });
      const [skin, setSkin] = useState(wfReadStoredSkin);
      const [skinOpen, setSkinOpen] = useState(false);
      const railRef = useRef(null);
      const guideButtonRef = useRef(null);
      const guideCloseRef = useRef(null);
      const guideWasOpen = useRef(false);
      const skinButtonRef = useRef(null);
      const skinMenuRef = useRef(null);
      const skinWasOpen = useRef(false);
      const guideTicketRef = useRef(0);
      const guideAbortRef = useRef(null);
      const guideFrameRef = useRef(null);
      const guideLaunchTicketRef = useRef(0);
      const loadGuide = useCallback(function () {
        const ticket = ++guideTicketRef.current;
        if (guideAbortRef.current) { try { guideAbortRef.current.abort(); } catch (err) { /* ignore stale abort */ } }
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        guideAbortRef.current = controller;
        setGuide(function (prev) { return { status: 'loading', html: prev.html || '', error: '' }; });
        fetch(GUIDE_URL, { cache: 'no-store', signal: controller ? controller.signal : undefined })
          .then(function (response) {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.text();
          })
          .then(function (html) {
            if (ticket !== guideTicketRef.current) return;
            setGuide({ status: 'ready', html: html, error: '' });
          })
          .catch(function (error) {
            if (ticket !== guideTicketRef.current) return;
            if (error && error.name === 'AbortError') return;
            setGuide({ status: 'error', html: '', error: text(error && error.message) || 'unknown error' });
          });
      }, []);
      const openGuide = useCallback(function () {
        setSelectedId(null);
        setSkinOpen(false);
        setGuideOpen(true);
        if (guide.status === 'idle' || guide.status === 'error') loadGuide();
      }, [guide.status, loadGuide]);
      const closeGuide = useCallback(function () { setGuideOpen(false); }, []);
      const toggleSkinMenu = useCallback(function () {
        setSelectedId(null);
        setSkinOpen(function (open) { return !open; });
      }, []);
      const chooseSkin = useCallback(function (id) {
        if (!WORKFLOW_SKINS.some(function (item) { return item.id === id; })) return;
        setSkin(id);
        setSkinOpen(false);
        try { window.localStorage.setItem(SKIN_STORAGE_KEY, id); } catch (err) { /* preference stays in memory when storage is unavailable */ }
      }, []);
      const requestGuideBrowser = useCallback(function (requestedSkin) {
        const ticket = ++guideLaunchTicketRef.current;
        const reply = function (ok) {
          if (ticket !== guideLaunchTicketRef.current) return;
          const frame = guideFrameRef.current;
          if (frame && frame.contentWindow) frame.contentWindow.postMessage({ type: 'pstack-guide-browser-result', ok: !!ok }, '*');
        };
        const chosen = WORKFLOW_SKINS.some(function (item) { return item.id === requestedSkin; }) ? requestedSkin : 'blueprint';
        fetch(OPEN_GUIDE_BROWSER_URL, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ skin: chosen }),
        })
          .then(function (response) {
            return response.json().catch(function () { return null; }).then(function (payload) {
              if (!response.ok || !payload || !payload.ok) {
                const message = payload && payload.error && payload.error.message ? payload.error.message : 'HTTP ' + response.status;
                throw new Error(message);
              }
              return payload;
            });
          })
          .then(function () { reply(true); })
          .catch(function () { reply(false); });
      }, []);
      useEffect(function () {
        setSelectedTurn(null);
        setSelectedId(null);
        setViewMode('template');
      }, [props.summary && props.summary.id, props.conversationId]);
      useEffect(function () {
        setViewMode('template');
      }, [activeTurn]);
      useEffect(function () {
        return function () {
          guideTicketRef.current += 1;
          if (guideAbortRef.current) { try { guideAbortRef.current.abort(); } catch (err) { /* ignore abort on unmount */ } }
        };
      }, []);
      useEffect(function () {
        if (guideOpen) {
          guideWasOpen.current = true;
          if (guideCloseRef.current) guideCloseRef.current.focus();
        } else if (guideWasOpen.current) {
          guideWasOpen.current = false;
          if (guideButtonRef.current) guideButtonRef.current.focus();
        }
      }, [guideOpen, guide.status]);
      useEffect(function () {
        if (!guideOpen) return undefined;
        const onMessage = function (event) {
          const frame = guideFrameRef.current;
          if (!frame || event.source !== frame.contentWindow) return;
          const data = event.data || {};
          if (data.type === 'pstack-guide-escape') setGuideOpen(false);
          else if (data.type === 'pstack-guide-open-browser') requestGuideBrowser(text(data.skin) || 'blueprint');
        };
        window.addEventListener('message', onMessage);
        return function () { window.removeEventListener('message', onMessage); };
      }, [guideOpen, guide.status, requestGuideBrowser]);
      useEffect(function () {
        if (skinOpen) {
          skinWasOpen.current = true;
          const menu = skinMenuRef.current;
          const selectedOption = menu && menu.querySelector('[aria-pressed="true"]');
          if (selectedOption) selectedOption.focus();
        } else if (skinWasOpen.current) {
          skinWasOpen.current = false;
          if (skinButtonRef.current) skinButtonRef.current.focus();
        }
      }, [skinOpen]);
      useEffect(function () {
        const rail = railRef.current;
        if (!rail) return;
        const target = rail.querySelector('[aria-selected="true"]');
        if (!target) return;
        const tr = target.getBoundingClientRect();
        const rr = rail.getBoundingClientRect();
        if (tr.right > rr.right - 6) rail.scrollLeft += tr.right - rr.right + 6;
        else if (tr.left < rr.left + 6) rail.scrollLeft -= rr.left + 6 - tr.left;
      }, [activeTurn, requests.length]);
      useEffect(function () {
        if (!selectedId) return;
        if (selectedId === 'preset-info') {
          if (!model || !model.nodeById[selectedId]) setSelectedId(null);
          return;
        }
        const lookup = model && model.template && viewMode !== 'observed' && !model.discussion ? model.template.nodeById : (model && model.nodeById);
        if (!lookup || !lookup[selectedId]) setSelectedId(null);
      }, [model, selectedId, viewMode]);
      useEffect(function () {
        if (!selectedId && !guideOpen && !skinOpen) return undefined;
        const onKeyDown = function (event) {
          if (event.key !== 'Escape') return;
          if (guideOpen) setGuideOpen(false);
          else if (skinOpen) setSkinOpen(false);
          else setSelectedId(null);
        };
        document.addEventListener('keydown', onKeyDown);
        return function () { document.removeEventListener('keydown', onKeyDown); };
      }, [selectedId, guideOpen, skinOpen]);
      const waiting = !!props.scopedMissing || !!props.noRuns;
      if (waiting) {
        const scoped = !!props.scopedMissing;
        return h('section', { className: 'pso-wb pso-wb-cut pso-wf', 'data-skin': skin, 'aria-label': t('wbRegionLabel') },
          h('div', { className: 'pso-wb-empty pso-wb-cut', role: 'status' },
            h('span', { className: 'pso-wb-emptyicon', 'aria-hidden': 'true' }, h(IconMark, { size: 34 })),
            h('h2', { className: 'pso-wb-emptytitle' }, t(scoped ? 'scopedEmptyTitle' : 'emptyTitle')),
            h('p', { className: 'pso-wb-emptybody' }, t(scoped ? 'scopedEmptyBody' : 'emptyBody')),
            scoped ? h('p', { className: 'pso-wb-emptyid' }, fmt(t('scopedEmptyId'), { id: props.conversationId })) : null));
      }
      if (!model) {
        return h('section', { className: 'pso-wb pso-wb-cut pso-wf', 'data-skin': skin, 'aria-label': t('wbRegionLabel') },
          h('div', { className: 'pso-wf-loading', role: 'status' }, h('strong', null, props.detailError ? t('wbDetailError') : t('wbDetailWaiting')), h('span', null, t('wfSubtitle'))));
      }
      const templateActive = !!(model.template && viewMode !== 'observed' && !model.discussion);
      const tplModel = model.template || null;
      const selected = selectedId ? (selectedId === 'preset-info' ? model.nodeById[selectedId] : (templateActive ? tplModel.nodeById[selectedId] : model.nodeById[selectedId])) : null;
      const L = templateActive ? tplModel.layout : model.layout;
      const overall = model.discussion ? t('wfDiscussionNoWork') : wfPortfolioOverview(model.portfolio, t);
      const anyChild = model.branches.some(function (b) { return !!b.child; });
      const activeGate = asArray(model.nodes).find(function (n) { return n.kind === 'gate' && n.tone === 'active'; });
      const topLiveTone = model.running ? ' is-amber' : '';
      const templateKind = tplModel ? (tplModel.def.kindLabel || 'Playbook') : '';
      const viewToggle = tplModel ? h('div', { className: 'pso-wf-viewtoggle', role: 'group', 'aria-label': t('wfTplViewTemplate') + ' / ' + t('wfTplViewObserved') },
        h('button', { type: 'button', className: 'pso-wf-viewbtn' + (templateActive ? ' is-selected' : ''), 'aria-pressed': templateActive, 'data-view-mode': 'template', onClick: function () { setViewMode('template'); setSelectedId(null); } }, t('wfTplViewTemplate')),
        h('button', { type: 'button', className: 'pso-wf-viewbtn' + (!templateActive ? ' is-selected' : ''), 'aria-pressed': !templateActive, 'data-view-mode': 'observed', onClick: function () { setViewMode('observed'); setSelectedId(null); } }, t('wfTplViewObserved'))) : null;
      const templateCanvas = templateActive ? h('div', { className: 'pso-wf-canvas pso-tpl-canvas', style: { height: L.height + 'px' }, 'data-template-canvas': tplModel.def.id },
        h(WorkflowTemplateWires, { model: tplModel }),
        asArray(L.stages).map(function (stage) { return h('div', { key: 'stage-' + stage.number, className: 'pso-wf-stage-label', style: { left: stage.left + 'px' } }, h('b', null, stage.number), stage.label); }),
        tplModel.nodes.map(function (node) { return h(WorkflowNode, { key: node.id, t: t, node: node, selected: selectedId === node.id, onSelect: function (id) { setSelectedId(id); } }); }),
        tplModel.def.loop ? h('span', { className: 'pso-tpl-loop-label', style: { left: ((L.centers[tplModel.def.loop.from] + L.centers[tplModel.def.loop.to]) / 2) + 'px', top: (128 + 132 + 13) + 'px' } }, tplModel.def.loop.label) : null,
        h(WorkflowTemplateRail, { rail: L.rail })) : null;
      return h('section', { className: 'pso-wb pso-wb-cut pso-wf' + (selected ? ' is-detail-open' : ''), 'data-skin': skin, 'aria-label': t('wbRegionLabel') },
        h('header', { className: 'pso-wf-hero pso-wb-cut' },
          h('div', { className: 'pso-wf-hero-brand' },
            h('span', { className: 'pso-wf-hero-icon', 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 40 40', fill: 'none' }, h('path', { d: 'M9 5h15l8 8v21H9z', stroke: 'currentColor', strokeWidth: 1.9, strokeLinejoin: 'round' }), h('path', { d: 'M24 5v8h8', stroke: 'currentColor', strokeWidth: 1.9 }), h('path', { d: 'M14 25l3-3-3-3M18 26h7', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }))),
            h('div', null, h('h1', null, t('wfTitle')), h('p', null, t('wfSubtitle')))),
          h('div', { className: 'pso-wf-hero-request' },
            h('div', { className: 'pso-wf-hero-top' }, h('span', { className: 'pso-wf-chip' }, h('span', { className: 'pso-wf-dot' + (model.running ? '' : ' is-green'), 'aria-hidden': 'true' }), h('span', null, model.title)), h('small', null, (model.project ? model.project + ' · ' : '') + t('scopedCurrent'))),
            h('p', { className: 'pso-wf-hero-preview' }, (function () {
              const trimmed = model.requestText.trim();
              const slash = /^(\/[^\s]+)\s*([\s\S]*)$/.exec(trimmed);
              return slash ? [h('code', { key: 'cmd' }, slash[1]), slash[2] || ''] : trimmed;
            })()),
            model.discussion ? h('div', { className: 'pso-wf-contextline is-discussion', 'data-context-turns': model.contextTurns.join(',') }, fmt(t('wfDiscussionContext'), { turns: model.contextTurns.map(function (n) { return '#' + String(n).padStart(2, '0'); }).join('、') })) : (model.contextTurns.length ? h('div', { className: 'pso-wf-contextline', 'data-context-turns': model.contextTurns.join(',') }, fmt(t('wfContextLine'), { turns: model.contextTurns.map(function (n) { return '#' + String(n).padStart(2, '0'); }).join('、') })) : null)),
          h('div', { className: 'pso-wf-hero-status' },
            h('div', { className: 'pso-wf-live' + topLiveTone }, h('span', { className: 'pso-wf-pulse', 'aria-hidden': 'true' }), (model.running ? t('wfWorking') : t('wfEndedTop')) + ' · ' + formatDuration(model.elapsedMs)),
            h('div', { className: 'pso-wf-statusline' }, h('b', null, fmt(t('updatedAt'), { time: formatClock(model.generatedAt) }) + ' · ' + t('autoHint'))),
            h('button', {
              type: 'button', className: 'pso-wf-presetstatus' + (selectedId === 'preset-info' ? ' is-open' : ''), title: t('wfPresetInfoButton'),
              'aria-label': t('wfPresetInfoButton'), 'aria-haspopup': 'dialog', 'aria-expanded': selectedId === 'preset-info', 'data-preset-info': '1',
              onClick: function () { setSelectedId(function (prev) { return prev === 'preset-info' ? null : 'preset-info'; }); },
            }, t('wfPresetLabel') + ' ' + model.preset + ' · ' + (model.modeActive ? t('wfModeActiveText') : t('wfModeInactiveText')) + (model.playbookHits && model.playbookHits.length ? ' · ' + model.playbookHits.join(', ') : ''), h('span', { className: 'pso-wf-presetlink' }, t('wfPresetInfoLink')))),
        h('div', { className: 'pso-wf-hero-actions' },
          h('button', {
            ref: skinButtonRef, type: 'button', className: 'pso-wf-skinbtn', title: t('wfSkinButton'),
            'aria-label': t('wfSkinButton'), 'aria-haspopup': 'true', 'aria-expanded': skinOpen, 'aria-controls': 'wf-skin-menu',
            onClick: toggleSkinMenu,
          }, h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' },
            h('path', { d: 'M12 3a9 9 0 1 0 0 18h1.15a1.85 1.85 0 0 0 1.38-3.08 1.9 1.9 0 0 1 1.43-3.18H18a3 3 0 0 0 3-3.18A9 9 0 0 0 12 3z' }),
            h('circle', { cx: 7.7, cy: 11.1, r: 0.9, fill: 'currentColor', stroke: 'none' }),
            h('circle', { cx: 10.4, cy: 7.6, r: 0.9, fill: 'currentColor', stroke: 'none' }),
            h('circle', { cx: 14.5, cy: 7.5, r: 0.9, fill: 'currentColor', stroke: 'none' })),
          ),
          h('button', {
            ref: guideButtonRef, type: 'button', className: 'pso-wf-guidebtn', title: t('wfGuideButton'),
            'aria-label': t('wfGuideButton'), 'aria-haspopup': 'dialog', 'aria-expanded': guideOpen, 'aria-controls': 'wf-guide-panel',
            onClick: openGuide,
          }, h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' },
            h('path', { d: 'M12 6.6C9.6 5 6.4 4.7 3.4 5.5v13c3-.8 6.2-.5 8.6 1.1 2.4-1.6 5.6-1.9 8.6-1.1v-13c-3-.8-6.2-.5-8.6 1.1z' }),
            h('path', { d: 'M12 6.6v13' }),
            h('path', { d: 'M6.4 9.3c1.2.05 2.3.28 3.2.72M6.4 12.2c1.2.05 2.3.28 3.2.72M17.6 9.3c-1.2.05-2.3.28-3.2.72M17.6 12.2c-1.2.05-2.3.28-3.2.72' })),
          ),
        )),

        requests.length > 1 ? h('nav', { className: 'pso-wf-requests', 'aria-label': t('wfRequestsLabel') },
          h('div', { className: 'pso-wf-requests-label' }, h('strong', null, t('wfRequestsLabel'), h('b', null, fmt(t('wfRequestsCount'), { n: formatNumber(requests.length) }))), h('small', null, t('wfRequestsSub'))),
          h('div', { className: 'pso-wf-reqrail', role: 'tablist', 'aria-label': t('wfRequestsLabel'), ref: railRef },
            requests.map(function (req) {
              const selectedReq = req.turn === activeTurn;
              const isDiscussion = req.kind === 'discussion';
              const shortText = req.text.length > 26 ? req.text.slice(0, 26) + '…' : req.text;
              const idLabel = isDiscussion ? (req.turns.length > 1 ? '#' + String(req.turns[0]).padStart(2, '0') + '–' + String(req.turns[req.turns.length - 1]).padStart(2, '0') : '#' + String(req.turn).padStart(2, '0')) : '#' + String(req.turn).padStart(2, '0');
              return h('button', {
                key: req.id || req.turn, type: 'button', role: 'tab', 'aria-selected': selectedReq,
                className: 'pso-wf-reqchip' + (selectedReq ? ' is-selected' : '') + (isDiscussion ? ' is-discussion' : ''), title: (isDiscussion ? t('wfDiscussionTag') + ' · ' : (req.contextCount ? fmt(t('wfRequestContextTitle'), { n: req.contextCount, turns: req.inquiryTurns.map(function (n) { return '#' + n; }).join('、') }) + ' · ' : '')) + req.text,
                'data-request-turn': req.turn, 'data-request-kind': req.kind || 'action', 'data-request-turns': req.turns.join(','), 'data-context-count': req.contextCount || 0,
                'aria-label': fmt(t('wfRequestShort'), { n: formatNumber(req.turn) }) + ' · ' + req.text + ' · ' + (isDiscussion ? fmt(t('wfDiscussionTag'), {}) + ' · ' + fmt(t('wfRequestInquiryCount'), { n: req.turns.length }) : (req.contextCount ? fmt(t('wfRequestContextShort'), { n: req.contextCount }) + ' · ' : '') + (req.running ? t('wfRequestRunning') : t('wfRequestEnded'))),
                onClick: function () { setSelectedTurn(req.turn === latestTurn ? null : req.turn); setSelectedId(null); },
              },
              h('span', { className: 'pso-wf-reqid' }, idLabel),
              h('span', { className: 'pso-wf-reqtext' }, shortText),
              isDiscussion ? h('span', { className: 'pso-wf-reqtags' }, h('em', null, t('wfDiscussionTag'))) : null,
              !isDiscussion && req.contextCount ? h('span', { className: 'pso-wf-reqtags' }, h('em', null, fmt(t('wfRequestClarifyTag'), { n: req.contextCount }))) : null,
              !isDiscussion ? h('span', { className: 'pso-wf-reqdot' + (req.running ? ' is-running' : ''), 'aria-hidden': 'true' }) : null);
            })))
          : null,
        h('div', { className: 'pso-wf-flow' },
          h('div', { className: 'pso-wf-head' },
            h('div', null, h('h2', null, templateActive ? tplModel.def.heading : (model.discussion ? t('wfDiscussionHeading') : t('wfFromTo'))), h('p', null, templateActive ? tplModel.def.subtitle : (model.discussion ? t('wfDiscussionHeadingSub') : t('wfFromToSub')))),
            h('div', { className: 'pso-wf-tools' }, templateActive ? h('span', { className: 'pso-wf-overall' }, tplModel.def.gateBadge) : h('span', { className: 'pso-wf-overall' + (model.discussion ? ' is-discussion' : '') }, overall), h('span', { className: 'pso-wf-modebadge' }, templateActive ? templateKind + ' · ' + tplModel.def.id : (model.discussion ? t('wfDiscussionTag') : t('wfOverviewBadge'))), viewToggle)),
          h('div', { className: 'pso-wf-scroll' },
            model.discussion ? h('div', { className: 'pso-wf-discussion', 'data-discussion': '1' },
              h('div', { className: 'pso-wf-discussion-head' },
                h('span', { className: 'pso-wf-discussion-icon', 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }, h('path', { d: 'M4 5h16v11H9l-5 4z' }), h('path', { d: 'M8 9h8M8 12h5' }))),
                h('div', { className: 'pso-wf-discussion-copy' },
                  h('span', { className: 'pso-wf-discussion-kicker' }, fmt(t('wfDiscussionKicker'), { n: model.discussion.items.length })),
                  h('h2', null, t('wfDiscussionTitle')),
                  h('p', null, fmt(t('wfDiscussionBody'), { n: model.discussion.items.length })))),
              h('div', { className: 'pso-wf-discussion-list' }, model.discussion.items.map(function (item, i) {
                return h('article', { key: item.turn, className: 'pso-wf-qa', 'data-qa-turn': item.turn },
                  h('div', { className: 'pso-wf-qa-head' }, h('span', { className: 'who' }, t('wfQaQuestion')), h('b', null, '#' + String(item.turn).padStart(2, '0')), h('time', null, formatClock(item.at))),
                  h('p', { className: 'pso-wf-qa-question' }, item.question),
                  item.answer ? h('details', { className: 'pso-wf-qa-answer' }, h('summary', null, t('wfQaAnswer')), h('p', null, item.answer)) : null);
              }))) : templateActive ? templateCanvas : h('div', { className: 'pso-wf-canvas', style: { height: L.height + 'px' } },
              h(WorkflowWires, { model: model }),
              asArray(L.stages).map(function (stage) { return h('div', { key: 'stage-' + stage.number, className: 'pso-wf-stage-label', style: { left: stage.left + 'px' } }, h('b', null, stage.number), stage.label); }),
              asArray(L.dividers).map(function (x, i) { return h('span', { key: 'divider-' + i, className: 'pso-wf-vline', style: { left: x + 'px' } }); }),
              h('span', { className: 'pso-wf-forknote', style: { left: L.forkNote.x + 'px', top: L.forkNote.y + 'px' } }, h('b', null, anyChild ? fmt(t('wfDispatchNote'), { n: formatNumber(model.branches.length) }).split(' · ')[0] : t('wfDirectNote').split(' · ')[0]), ' · ' + (anyChild ? fmt(t('wfDispatchNote'), { n: formatNumber(model.branches.length) }).split(' · ').slice(1).join(' · ') : t('wfDirectNote').split(' · ').slice(1).join(' · '))),
              h('span', { className: 'pso-wf-forkdot', style: { left: L.forkDot.x + 'px', top: L.forkDot.y + 'px' }, 'aria-hidden': 'true' }, h('i')),
              model.nodes.map(function (node) {
                return h(WorkflowNode, { key: node.id, t: t, node: node, selected: selectedId === node.id, now: !!activeGate && activeGate.id === node.id && selectedId !== node.id, onSelect: function (id) { setSelectedId(id); } });
              }))),
          model.discussion ? h('footer', { className: 'pso-wf-foot' }, h('div', { className: 'pso-wf-tip' }, h('b', null, t('wfDiscussionTag')), t('wfDiscussionFoot'))) : h('footer', { className: 'pso-wf-foot' },
            h('div', { className: 'pso-wf-legend' },
              h('span', null, h('i', { className: 'pso-wf-lgdot is-done' }), t('wfLegendDone')),
              h('span', null, h('i', { className: 'pso-wf-lgdot is-active' }), t('wfLegendActive')),
              h('span', null, h('i', { className: 'pso-wf-lgdot is-waiting' }), t('wfLegendWaiting')),
              h('span', null, h('i', { className: 'pso-wf-lgdot is-error' }), t('wfLegendFailed')),
              h('span', null, h('i', { className: 'pso-wf-lgline' }), t('wfLegendSolid')),
              h('span', null, h('i', { className: 'pso-wf-lgline is-dash' }), t('wfLegendDashed'))),
            h('div', { className: 'pso-wf-tip' }, h('b', null, t('wfTipBold')), templateActive ? t('wfTplTip') : t('wfTipRest')))),
        selected ? h('button', { key: 'scrim', type: 'button', className: 'pso-wf-scrim', 'aria-label': t('wfClose'), tabIndex: -1, onClick: function () { setSelectedId(null); } }) : null,
        selected ? h(WorkflowDrawer, { t: t, node: selected, model: model, onClose: function () { setSelectedId(null); } }) : null,
        skinOpen ? h('div', { id: 'wf-skin-menu', ref: skinMenuRef, className: 'pso-wf-skinmenu', role: 'group', 'aria-label': t('wfSkinMenuLabel') },
            h('div', { className: 'pso-wf-skinmenuhead' }, h('strong', null, t('wfSkinMenuLabel')), h('small', null, t('wfSkinMenuSub'))),
            h('div', { className: 'pso-wf-skinoptions' }, WORKFLOW_SKINS.map(function (item) {
              const activeSkin = item.id === skin;
              return h('button', {
                key: item.id, type: 'button', className: 'pso-wf-skinoption' + (activeSkin ? ' is-selected' : ''), 'aria-pressed': activeSkin,
                'data-skin-option': item.id, title: t(item.descKey), onClick: function () { chooseSkin(item.id); },
              },
              h('span', { className: 'pso-wf-skinswatch', 'aria-hidden': 'true', style: { background: 'linear-gradient(135deg, ' + item.swatch[0] + ' 0 50%, ' + item.swatch[1] + ' 50% 100%)' } }, h('i', { style: { background: item.swatch[2] } }), h('b', { style: { background: item.swatch[1] } })),
              h('span', { className: 'pso-wf-skinoptioncopy' }, h('strong', null, t(item.nameKey)), h('small', null, t(item.descKey))),
              activeSkin ? h('span', { className: 'pso-wf-skincheck', 'aria-label': t('wfSkinSelected') }, '✓') : null);
            }))) : null,
        skinOpen ? h('button', { key: 'skin-dismiss', type: 'button', className: 'pso-wf-skin-dismiss', 'aria-label': t('wfSkinButton'), tabIndex: -1, onClick: function () { setSkinOpen(false); } }) : null,
        guideOpen ? h('button', { key: 'guide-scrim', type: 'button', className: 'pso-wf-guide-scrim', 'aria-label': t('wfGuideClose'), tabIndex: -1, onClick: closeGuide }) : null,
        guideOpen ? h('section', { key: 'guide-panel', id: 'wf-guide-panel', className: 'pso-wf-guide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('wfGuideTitle') },
          h('header', { className: 'pso-wf-guidehead' },
            h('span', { className: 'pso-wf-guidehead-icon', 'aria-hidden': 'true' }, h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }, h('path', { d: 'M12 6.6C9.6 5 6.4 4.7 3.4 5.5v13c3-.8 6.2-.5 8.6 1.1 2.4-1.6 5.6-1.9 8.6-1.1v-13c-3-.8-6.2-.5-8.6 1.1z' }), h('path', { d: 'M12 6.6v13' }))),
            h('div', { className: 'pso-wf-guidehead-copy' }, h('strong', null, t('wfGuideTitle')), h('small', null, t('wfGuideSubtitle'))),
            h('button', { ref: guideCloseRef, type: 'button', className: 'pso-wf-guideclose', title: t('wfGuideClose'), 'aria-label': t('wfGuideClose'), onClick: closeGuide }, '×')),
          h('div', { className: 'pso-wf-guidebody' },
            guide.status === 'error'
              ? h('div', { className: 'pso-wf-guidemsg is-error', role: 'alert' }, h('span', null, t('wfGuideError')), guide.error ? h('small', null, guide.error) : null, h('button', { type: 'button', onClick: loadGuide }, t('wfGuideRetry')))
              : guide.html
                ? h('iframe', { ref: guideFrameRef, className: 'pso-wf-guideframe', title: t('wfGuideTitle'), srcDoc: wfGuideHtmlForSkin(guide.html, skin), 'data-guide-frame': '1', 'data-guide-skin': skin })
                : h('div', { className: 'pso-wf-guidemsg', role: 'status' }, h('span', null, t('wfGuideLoading'))))) : null);
    }

    function Workbench(props) {
      const t = props.t;
      const summary = props.summary || null;
      const detail = props.rootDetail || null;
      const skills = useMemo(function () { return summary ? asArray(summary.skills) : EMPTY; }, [summary]);
      const playbooks = useMemo(function () { return summary ? asArray(summary.playbooks) : EMPTY; }, [summary]);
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
          scoped ? h('p', { className: 'pso-wb-emptyid' }, fmt(t('scopedEmptyId'), { id: props.conversationId })) : null);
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
      const [flowTemplates, setFlowTemplates] = useState(EMPTY);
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
      const childIdsRef = useRef([]);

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

      useEffect(function () {
        let active = true;
        const controller = new AbortController();
        fetch(FLOW_TEMPLATES_URL, { cache: 'no-store', signal: controller.signal, headers: { accept: 'application/json' } })
          .then(readEnvelope)
          .then(function (value) {
            if (!active) return;
            setFlowTemplates(asArray(value && value.templates));
          })
          .catch(function (error) {
            if (error && error.name === 'AbortError') return;
            if (active) setFlowTemplates(EMPTY);
          });
        return function () { active = false; controller.abort(); };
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
          const childIds = childIdsRef.current || [];
          for (let i = 0; i < childIds.length; i += 1) loadDetail(childIds[i]);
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
      const childIds = useMemo(function () {
        return rootDetail ? asArray(rootDetail.subagents).map(function (agent) { return agent && agent.id; }).filter(Boolean) : EMPTY;
      }, [rootDetail]);
      childIdsRef.current = childIds;
      useEffect(function () {
        for (let i = 0; i < childIds.length; i += 1) loadDetail(childIds[i]);
      }, [rootDetail, loadDetail]);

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
        h(WorkflowBoard, {
          key: 'workflow',
          t: t,
          overviewData: overviewData,
          generatedAt: overviewData ? overviewData.generatedAt : 0,
          loading: !!overview.loading,
          hasError: !!overview.error,
          onRefresh: retryOverview,
          summary: selectedSummary,
          rootDetail: rootDetail,
          details: details,
          flowTemplates: flowTemplates,
          detailError: rootDetailError,
          conversationId: conversationId,
          scopedMissing: scopedMissing,
          noRuns: noRuns,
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
