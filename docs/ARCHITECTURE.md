# pstack observer architecture

The package name and project directory are both `dsh-pstack-observer`. A local DSH profile links to this checkout.

## Goal and two shapes

The observer answers two questions from any project: which pstack runs happened, and what each run actually did with tools and skills.

Two shapes were considered:

- **Request-time scanner.** Re-read and decode every session for every API call. Stateless, but the real local set is 255 sessions and about 139 MB compressed. A full cold scan takes tens of seconds with the public zstd API and blocks progress. Rejected.
- **Incremental in-memory index over the append-only session logs.** Per-file cache keyed by `mtimeMs + size`; only changed files are decoded and projected. Session files remain the only source of truth. Selected.

The Host owns the index and the projection. The Client renders only the normalized JSON below. The browser never reads session files or folds raw DSH events.

## Source and decoding

- Default root: `$DSH_HOME/sessions`, with `DSH_HOME` defaulting to `~/.dsh`.
- Layout: `<root>/<workspace-key>/<session-id>/session.v4.jsonl.zstd`. Each file is a concatenated sequence of checksummed zstd frames. An interrupted final frame is ignored until a later refresh has the complete frame.
- Parse the structural zstd frame boundaries; do not split on the magic bytes. Decode each complete frame. Prefer reusing one Node zstd stream handle when the running Node 24+ exposes the same private contract DSH persistence uses; fall back to `zstdDecompressSync(frame)` on other runtimes. A small injectable decoder option is useful for tests.
- First row is the header: `{type:"session",version:4,id,createdAt,cwd?,parentSession?,origin?,delegationDepth,agentPreset?}`. Later rows are `{type,seq,time,data}`.
- Subagent sessions live in sibling directories and point to `parentSession`. A pstack root run is the root plus every descendant session. Children can use `poteto-agent`, `comment-sicko`, `general`/`cordis`, or another preset.
- Only read the files below the configured sessions root. Never scan unrelated home directories.

## Normalized domain model

All timestamps are epoch milliseconds. All text sent to the browser is plain data, never HTML.

```text
SessionStatus = "running" | "ended"
SkillVia = "mode" | "invocation" | "skill-tool" | "file-read"

SkillUse {
  name: string
  pstack: boolean          // loaded from dsh-pstack, or a known pstack skill name
  via: SkillVia[]          // unique, stable order as listed above
  count: number            // number of observations
  firstAt: number
}

ToolCount { name: string; count: number; errors: number }

TimelineEvent =
  | { kind:"turn", at, turn:number, endedAt?:number, status:"running"|"completed"|"ended", reason?:string }
  | { kind:"user", at, turn?:number, text:string, clipped:boolean }
  | { kind:"assistant", at, turn?:number, step?:number, text:string, clipped:boolean }
  | { kind:"tool", at, turn?:number, step?:number, callId:string, name:string,
      summary:string, input:string, output?:string, status:"running"|"ok"|"error",
      durationMs?:number, pstack:boolean, skill?:string }

TodoItem { content:string; status:"pending"|"in_progress"|"completed" }

AgentInsight {
  id: string
  parentSession?: string
  rootSessionId: string
  title: string
  name?: string             // child agent name from subagent/catalog when known
  label?: string            // child label from subagent/catalog when known
  agentPreset?: string
  delegationDepth: number
  cwd: string               // "" when the header has none
  createdAt: number
  lastEventAt: number
  status: SessionStatus
  pstack: { modeActive:boolean; tools:string[] } // sorted unique pstack_* tools actually called
  skills: SkillUse[]
  tools: ToolCount[]         // descending count, then name
  playbooks: { name:string; count:number }[]
  counts: { turns:number; toolCalls:number; toolErrors:number; assistantMessages:number; userMessages:number }
  durationMs: number         // sum of measured turn intervals; running turns count to generatedAt
  todos: TodoItem[]          // latest todo_write snapshot; [] if none
  timeline: TimelineEvent[]  // event order; tool status is backfilled from results
  subagents: SubagentRef[]   // present on roots; [] on children
}

SubagentRef { id:string; name?:string; label?:string; agentPreset?:string; status:SessionStatus; toolCalls:number }

SkillTotal { name:string; pstack:boolean; agents:number; count:number; via:SkillVia[] }

RunSummary {
  id: string                 // root session id
  title: string
  project: { path:string; name:string }
  cwd: string
  agentPreset?: string
  createdAt: number
  lastEventAt: number
  status: SessionStatus
  pstack: { modeActive:boolean; tools:string[] }
  stats: { turns:number; toolCalls:number; toolErrors:number; assistantMessages:number; userMessages:number; skills:number; subagents:number }
  tools: ToolCount[]         // aggregate over root and all descendants
  skills: SkillTotal[]       // aggregate; agents = how many agent sessions used it
  playbooks: { name:string; count:number }[]
  agents: SubagentRef[]      // direct and deeper descendants, root excluded, stable creation order
  durationMs: number
}

SessionOverview {
  generatedAt: number
  index: { files:number; indexed:number; errors:number }
  totals: { runs:number; projects:number; running:number; toolCalls:number; subagents:number; skills:number }
  projects: { path:string; name:string; runs:number; lastEventAt:number }[]
  sessions: RunSummary[]     // newest lastEventAt first
}
```

`SessionOverview` contains pstack roots only. A root is pstack when its own analysis shows pstack mode, a called `pstack_*` tool, or a pstack-classified skill. A child belongs to its nearest root ancestor.

## Projection rules

- Read the header line as metadata. Ignore malformed or torn trailing data without deleting the file.
- Tools: `tool/call` is the event; join `tool/result` by `callId` for `status`, `durationMs`, and bounded `output` preview. `message.isError` marks an error. An unmatched call stays `running`. Keep tool names raw. `pstack=true` when the name starts with `pstack_`.
- Bound text sent to the browser: user/assistant previews 1200 characters, tool `input` and `output` previews 1600 characters each, summary 180 characters. Set `clipped` for dialog text. Never send reasoning blocks, token streams, images, or raw session rows.
- Tool summary: use description/name for `pstack_subagent` and `connector_subagent`; skill name for `skill`; path for `read`/`edit`/`write`; description or first command line for `bash`; concise task/query/path/URL for other tools.
- Skills are deduced from observations, not from the catalog listing:
  - `mode`: `<skill_content name="...">` inside `system/message` text (for example `poteto-mode`).
  - `invocation`: `user/message` with `source.kind === "skill-invocation"` and `source.name`.
  - `skill-tool`: a `skill` tool call; read the name from its JSON arguments. Classify from the tool result when it contains a pstack path, otherwise use the known pstack skill names.
  - `file-read`: a `read` call whose path matches `skills/(vendored/|authored/)?<name>/SKILL.md`; classify from the path.
- A skill is pstack when its loaded path contains `dsh-pstack` or `/pstack/skills/`, or when its name is `poteto-mode` or a known pstack skill name.
- Playbooks: a `read` path matching `poteto-mode/playbooks/<name>.md`, or a shell file read from `cat`, `sed`, `head`, `tail`, `awk`, `less`, `more`, `bat`, or `nl` whose path argument resolves to that file. Relative paths resolve against a preceding `cd` in the same command; variables, globs, and output redirection targets are ignored.
- A pstack tool included in detection includes `pstack_catalog`, `pstack_models`, `pstack_roles`, `pstack_subagent`, `pstack_interrupt` and any future `pstack_*` call.
- Todos: latest `todo/write.data.todos`.
- Turns: pair `turn/start` and `turn/end`; status is `running` while any turn is open. An agent without turn events is running only while it has a pending tool call or a known running child. Root status aggregates descendants. `durationMs` sums closed turn intervals; an open interval ends at `generatedAt`.
- Timeline stays in event order. Add one `turn` item per turn start, then user messages, visible assistant text, and tool calls. Backfill tool results without reordering.
- Decode only what the observer needs; never store raw transcripts in the cache. Store projected `AgentInsight` for pstack sessions and minimal header/negative classification for other files.

## HTTP and tool surface

Host plugin exports `name = "pstack-observer"` and `inject = ["connection", "tools"]`.

- `GET /api/pstack-observer/overview` → `{ok:true,value:SessionOverview}`.
- `GET /api/pstack-observer/overview?refresh=1` → same, forcing an incremental stat scan.
- `GET /api/pstack-observer/session?id=<sessionId>` → root detail: `{ok:true,value:AgentInsight}` including `subagents`.
- `GET /api/pstack-observer/session?id=<childId>` → child detail `{ok:true,value:AgentInsight}` (its `rootSessionId` identifies the root).
- `GET /api/pstack-observer/guide` → packaged self-contained `guide/pstack-使用指南.html`, served as `text/html; charset=utf-8` with `cache-control: no-store` and `x-content-type-options: nosniff`. The handler accepts no request parameters and reads one fixed file resolved from `import.meta.url`. Optional query keys such as `skin` and `mode` are not used by the Host; the guide page reads them for client-side presentation only.
- `GET /api/pstack-observer/flow-templates` → `{ok:true,value:{templates:FlowTemplate[]}}`, the static catalog from `lib/flow-templates.js`: 22 playbook templates, the `figure-it-out` fallback, and the standalone `interrogate` skill template (24 templates, 127 nodes). It returns only packaged template guidance and clearly labeled sample shapes; it never reads a session or presents sample values as observations. Responses are `cache-control: no-store`.
- `GET /api/pstack-observer/file?id=<sessionId>&path=<absolutePath>` streams a read-only preview for a file referenced by visible text or tool evidence in that session tree. Paths must be absolute, free of traversal segments and NUL/newlines, and match an exact path token in the selected session's root or child timeline. Unsupported extensions return 415, unreferenced files 403, missing files 404, symbolic links and non-regular files 403, and files over 25 MiB (2 MiB for text) 413. Images use their image content type, PDF uses `application/pdf`, and text/code formats use `text/plain; charset=utf-8`; responses include `cache-control: no-store`, `x-content-type-options: nosniff`, and SVGs also get a sandboxing CSP.
- `POST /api/pstack-observer/guide/open` accepts JSON `{skin}` and asks the Host guide-browser helper to launch the default browser. Returns `{ok:true,value:{opened:true,skin}}`; launch errors return 503 `pstack-observer/guide-open-failed`. It accepts no filesystem path or target URL from the request.
- Unknown id → HTTP 404 `{ok:false,error:{code:"pstack-observer/not-found",message}}`; missing id → 400.
- All JSON responses `cache-control: no-store`. Overview, session, guide and template routes never accept filesystem paths. The preview route accepts a path only after matching it against the session's visible evidence and applying the file-type, size, traversal and symlink checks above.
- Tool `pstack_observe`: optional `sessionId`, optional `project` substring, optional `limit` 1–300 for timeline rows. Without `sessionId` returns a concise Markdown table of runs. With it returns counts, skills, tools, playbook names and bounded timeline. Read-only and concurrency-safe.

## Client surfaces

- `conversation.view` id `pstack`, order `60`, label `pstack` is the plugin's only slot registration. It adds one tab to every conversation's top View row.
- The host passes that conversation's `sessionId`; the tab resolves it to a pstack root or to a child inside a root and renders the full-screen run-level workbench.
- A non-pstack conversation shows a passive dark in-workbench empty state with its own id. The UI never lists or switches to another conversation's workflow, and shows no global run totals. The single workflow title is a static badge, not a dropdown.
- No `main` or `sidebar.panellist` entry is registered, so the plugin does not add a left-menu row.
- The full-screen surface is a client-side `WorkflowBoard`. `wfBuildRequestIndex` groups user utterances into requirement units instead of exposing every turn as a separate work request. `wfLooksLikeActionRequest` recognizes explicit modification/delivery imperatives; `wfTurnActionSignal` checks strong observable work signals (artifact edits including scripted writes, delegation, verification commands, git delivery, and mutating plugin-manager calls). Research reads, skill-document reads, and explanatory questions alone classify as inquiry. Consecutive inquiries immediately before an action are stored as that action unit's `inquiryTurns`/`contextCount`; trailing inquiries with no following action collapse into one `discussion` unit. Action units keep the action turn as their anchor; a discussion uses its last turn as a stable rail id while retaining all member turns. The model is a pure projection of root insight, selected unit, existing child insights, and the separately fetched read-only template catalog; no storage format was added.
- `Observer` fetches the template catalog once from `FLOW_TEMPLATES_URL`; a failed request leaves action units without a template and the board shows `wfTplUnavailableTitle`. `currentRequestPlaybookHits(timeline, selectedTurn)` reads only the selected requirement's anchor turn; `wfBuildModel` passes the active request turn, while callers with no selected turn fall back to the latest user turn. `wfBuildTemplateProjection` then uses observed evidence for that selected requirement: a successful playbook file read through the `read` tool or a recognized shell reader, an explicit `figure-it-out` read or use, or an explicit standalone `interrogate` invocation. Shell readers resolve relative paths against a preceding `cd`; output redirections and unresolved variables do not count. Reading a playbook for another request or an unrelated skill never selects a template. When none of those match, every action requirement uses the `figure-it-out` template with source kind `fallback-default`; discussion units remain discussion views and never receive a fallback template.
- Template definitions (`lib/flow-templates.js`) own phase titles, order, icons, requirement copy, expected evidence shapes, methods, principle checkpoints, loops, and conditional branch cards. Synthetic sample numbers in the catalog are rendered only under the collapsed `模板示例 · 非本次观测` disclosure. A separately rendered `本次观测` section contains only mapped tool events from the selected request's root and child timelines; missing mappings show `未观察到` with a note that absence is not failure. `WorkflowBoard` renders the matched template for every action unit; a missing catalog shows the template-unavailable state. Template drawers label an automatic fallback as `未命中 Playbook，使用兜底工作流`, distinct from an observed `figure-it-out` read or invocation.
- Template event mapping uses visible tool type, expected skill invocation or matched skill-document reads, explicit `architect`/`arena`/`swarm`/`benchmark-checklist`/`show-me-your-work`/`opening-a-pr` cues, and chronological proximity. Early exploration vectors are restricted to pre-implementation actions where that distinction is known. Up to eight recent related actions are shown per node with the total count and a “latest N” note; further raw actions are never dropped from the underlying session. Template cards show `已观察`, `进行中`, `有错误`, or `未观察到` from matched event states, not from template semantic colors.
- Each template node drawer reports `模板要求`, actual observed tool rows, optional portfolio evidence in a collapsed disclosure, expected sample evidence in its own collapsed disclosure, per-method status (`已调用`, `仅查阅文档`, `读取失败`, `条件未触发`, `未观察到`), and principle state. Principle states distinguish `流程要求` (not observed), `已读取` (matched principle doc read/invocation), `已说明` (visible assistant response names it), and `有证据` (visible response names it and the node has mapped observed actions). These are observed signals, not an automated compliance verdict. Actual invoked or read skills not assigned to any template method are listed on the final node as `流程外实际技能`; unmapped non-meta tool calls remain under `流程外实际活动`.
- Template nodes whose icon is `verify` instead lead with a normalized acceptance receipt built by `wfBuildAcceptanceLedger({ pool, portfolio, t })` from the selected request's root and child tool events plus the parsed Interrogate/Measure reports. `wfAcceptanceCommandKind` uses a stricter shell-segment classifier than the generic portfolio evidence: it parses quoted segments, strips leading assignments and `npx`/`pnpm exec` wrappers, recognizes real test/build/lint/typecheck commands and explicitly executed `check|verify|test|e2e` scripts anywhere in a path, and ignores version/help probes, `node -e`, Python/Node heredocs, documentation greps, and commands that only mention a runner in a filename. Test cases are classified as `test`; build, lint, syntax, and other explicit checks are grouped as `checks`. `wfAcceptanceOutputFailure` reads visible tool output for failure markers even when the shell wrapper ended with status ok due to a pipeline (`| tail`/`| grep`): startup errors, missing native bindings, line-leading exception classes, `error TS\d+`, failing test markers (`×`, `✖`, `✗`, `not ok`, `FAILED`), assertion errors, nonzero explicit exit codes, and similar obvious failures. A failed visible output makes the case and its condition failed instead of green. The receipt remains deliberately conservative: it reports `存在失败回执` when failed receipts were observed and does not attempt to prove that a later passing run superseded an earlier failure.
- `wfBuildAcceptanceLedger` returns one ledger with `state` (`passed|failed|running|insufficient|empty`), verdict copy, counts, `criteria` (`A1..An`), one `evidence` item per criterion (`E-01..`), and normalized `cases` (`C-01..`) containing parsed metrics, summary, raw ANSI-stripped output, exit code when explicitly visible, and criterion/evidence links. State precedence is empty when no criteria exist, failed when any criterion fails, running when any criterion is running, insufficient when any criterion is missing an explicit conclusion or inconclusive, otherwise passed. Interrogate reports count structured reports and reproduced findings; an invocation without a complete structured report stays missing, never zero findings. Measure maps `faster` to proven, `slower` to failed, `no measurable difference` and `inconclusive` to inconclusive, and an unparsed or absent verdict to missing, never automatically passing a business goal.
- `wfAcceptanceActionLabels` derives the visible case title from the verification command's own recognized segments rather than displaying raw tool prose: `npm test`/Vitest/Jest/pytest become `运行自动化测试` (or the English equivalent), browser E2E becomes `运行浏览器端到端测试`, typecheck, build, lint, and explicit check scripts get their own localized labels, and composite commands join ordered unique labels with ` → ` (for example `运行类型检查 → 运行自动化测试 → 构建生产包`). Version/help probes, `node -e`, `-c`, and heredoc bodies are ignored just as in the strict classifier. Each case keeps the collapsed raw summary in `originalTitle` (bounded to 160 chars) and adds `methodLabel` for display (`终端命令` / `验证工具`; localized review/measurement skill labels for Interrogate/Measure). The Chinese Interrogate/Measure group titles are `独立对抗审查` and `性能测量结论`; the English dictionary keeps natural English labels.
- `WorkflowAcceptanceReceipt` renders that ledger in the unchanged 540 px drawer. It shows a verdict card with a per-condition meter, a scope note, criteria cards with proof text and evidence/case chips, and expandable case rows. Clicking any evidence or case chip opens the target case, scrolls it into view, and briefly highlights it; case rows show metrics, the localized case title and method label, linked criteria, call id, and raw output in a dark terminal block (empty output is called out explicitly). Expanding a case also shows one muted `原始工具说明` row with `originalTitle` when it differs from the derived title, and hovering the title keeps the original summary as a tooltip. Local state resets when the selected node changes. The verify-node header swaps the generic observed pill for the receipt verdict, maps its tone to the existing done/active/waiting/error classes, and adds neutral condition and case count pills. Verify nodes render the source line, receipt, optional final delivery summary, and then a collapsed `pso-acc-legacy` disclosure containing the original requirement, observed tool rows, expected evidence, skills, principles, and outside activity sections for traceability. They no longer render the old portfolio disclosure. `measure` and `compare` nodes keep the pre-existing `WorkflowPortfolioEvidence` behavior unchanged.
- The last template node also renders the visible final delivery summary when present. Source, presets, auto-refresh, request-history selection, discussion mode, and the delivery drawer remain governed by the existing client projections.
- Delivery Markdown renders local Markdown images, file links and inline-code absolute paths as preview buttons. Clicking one fetches the Host preview route for the root session id and opens a read-only modal: images render as `<img>`, PDFs in an `<iframe>`, and text/code in a `<pre>`. Blob URLs are revoked on close or unmount, `Esc` and the close button dismiss only the preview layer, and request failures show an inline error instead of a broken media element.
- The action model contains the selected request metadata, observed playbook hits, a virtual `preset-info` node, and one template projection. Mode activation and DSH session preset are compact hero status text; the `预设说明 ›` button opens the virtual preset drawer, and observed playbook hits are appended to the hero status line. The template layout is 1320 px wide with dynamic numbered stages, template wires, node cards, loops, and an optional condition rail. Discussion units return a discussion-only model with no template or preset node.
- The rail renders one chip per unit with `data-request-kind` (`action` or `discussion`), `data-request-turns` membership, and `data-context-count`. Action chips with prerequisite questions show `+N 问`; inquiry-only chips show the turn range and a `咨询` tag, with no running/ended work dot. Labels count needs/discussion groups, not raw messages. Auto-scroll and refresh preservation follow the unit's anchor turn.
- Each action unit stores its member turns, `inquiryTurns`, and `contextCount`; `wfBuildModel` carries `contextTurns` to the hero context line. Template nodes and discussion groups come from the selected request unit.
- Selecting an inquiry-only unit returns a `discussion` model with no template. `WorkflowBoard` renders the grouped `咨询与澄清` view inside the flow region: a violet header explains that no work actions were observed, then each grouped question appears with turn/time and a collapsed answer excerpt. Switching to an action unit renders its normal template; its `contextTurns` produce a hero line stating which earlier questions were clarified into the same need.
- `wfSkillDocPath` accepts successful installed layouts `skills/<name>/SKILL.md` and `worker.md`, and separately detects nested attempted paths `skills/<parent>/<name>/SKILL.md`. `wfDeriveSkillEvidence` counts only successful reads in `readOnly`/`readCount`; error reads or outputs beginning `Error: cannot read`/`ENOENT` go to `failedReads`/`failedReadCount` with name, parent, count, attempted paths, and reason. Failed attempts never inflate read or invocation counts.
- Template skill evidence uses `wfDeriveSkillEvidence` over the selected request's root and child events. Actual `skill` tool calls and matching root slash invocations count as invoked; successful `SKILL.md` or `worker.md` reads stay read-only; failed reads are tracked separately. Template drawers show these states as `已调用`, `仅查阅文档`, `读取失败`, `条件未触发`, or `未观察到`.
- Backend `analyzeSession` keeps the assistant timeline preview clipped at 1,200 chars but tracks the last visible assistant message per turn in `finalAssistantByTurn`. Before returning, only that final item receives `deliveryText` bounded by `INSIGHT_LIMITS.deliveryText = 24000` and `deliveryClipped`. Earlier progress messages have no delivery fields. Reasoning content still never enters the projection, and tool/inputs remain clipped at 1,600. The tool Markdown renderer keeps its existing bounded preview behavior.
- `wfBuildModel` picks the last assistant event of the active requirement and passes `delivery` to `wfBuildTemplateProjection`; only the final template node renders `WorkflowDeliverySummary`. The summary parses the visible Markdown without a third-party library: headings become ordered section cards, paragraphs and bold/list items remain text, fenced code becomes a read-only command block, pipe tables become real tables, and inline bold/code/link/image tokens render as interactive or read-only nodes. It shows running/clipped notices when needed and never executes commands; local files are loaded only through the validated preview route.
- `WorkflowBoard` defaults to each conversation's newest turn and scrolls the request rail to the selected chip. Choosing an older request rebuilds only the selected workflow projection and clears any open node drawer. Auto-refresh keeps an explicitly selected historical turn, while the latest choice follows newly arriving turns. Switching conversation resets selection to latest. Running/ended status, elapsed time, events, verification evidence, and tool-error counts all come from the selected turn and its own children.
- `wfBuildPortfolio` groups verification evidence by method. **Test** candidates come from `wfBuildEvidence` over explicit verification commands. **Interrogate** is observed only from a `skill` invocation named `interrogate` or a root request slash `/interrogate`; reading its docs is not an invocation. **Measure** is observed only from `benchmark-checklist` or `explain-the-number` skill calls or corresponding root slash. The root portfolio covers root events plus the visible assistant report; each child portfolio covers that child's events and report. `wfMergePortfolios` combines the root portfolio and all branch portfolios for the join while keeping each method's own counts, reports, and tone.
- DSH clips tool inputs at roughly 1600 characters. `parseToolInput` falls back to `recoverClippedString` for object-like strings: it scans complete quoted fields (`description`, `command`, `cmd`, `path`, `query`, `input`, etc.) and recovers the visible prefix of an unterminated string, decoding JSON escapes when possible. This keeps command/description discovery working for long shell invocations whose JSON tail was removed.
- `wfIsVerification` checks explicit command patterns after parsing, and also `wfOutputIndicatesTestRun` over actual output: TAP/Node `# tests|pass|fail`, Jest/Vitest summaries, pytest `Ran N tests`, Rust/Go test failure lines, `not ok N -`, `✖`, `FAILED`, `AssertionError`, `ERR_ASSERTION`. When a long command's verification invocation lies beyond the clipped prefix, authentic test-runner output still records it as Test evidence. `wfVerificationKind` classifies such observed test output as `自动化测试`; outcome/count and Chinese explanation use the same real output. This applies equally to root/main-session tools and child tools; pstack origin is not required.
- `wfParseInterrogateReport` extracts Intent, Findings, and Dropped sections from the last visible assistant message after an observed invocation. Findings and dropped items are top-level markdown bullets, so nested repro details are not miscounted as findings. `no verified findings` produces an explicit zero-findings complete result. An invocation without a parseable complete report remains pending, never zero findings or done. The UI labels this as a visible-report interpretation, not an independent rerun by the observer.
- `wfParseMeasureReport` requires a labeled `Verdict:` or a report starting with one of the four canonical verdicts. It extracts labeled Metric/Result/Runs/Range/Limiter/Errors/Work/Unit values. `inconclusive` keeps active/amber tone; all other canonical verdicts count as a recorded measurement, without claiming the business goal was met. An invocation without a verdict stays pending.
- `WorkflowPortfolioEvidence` renders inside the collapsed method-and-evidence disclosure of non-verify measure/compare template nodes. It shows three method tiles plus detailed Test/Interrogate/Measure panels. Test reuses `wfEvidenceCard`; Interrogate displays invocation count, Intent, Findings, Dropped, and report excerpt; Measure displays verdict tone, labeled fields, and report excerpt. Idle notes appear for unobserved methods. Verify nodes use `WorkflowAcceptanceReceipt` instead.
- For Test candidates, verification evidence is detected only from explicit test/check/build/lint execution patterns. A command's displayed tone considers running/error status, TAP or generic passed/failed counts, and failed markers in recorded output. The UI labels these as observed verification actions, not an automated acceptance verdict. Missing evidence stays dashed.
- Clicking a node opens a drawer populated from that node's real tool events, validation evidence, skills, and observed task labels. No hidden reasoning is read or displayed.
- The virtual `preset-info` drawer is opened from the hero `预设说明 ›` control. Mode activation and DSH session preset are compact hero status text, and `WorkflowPresetReference` renders `DSH_SESSION_PRESETS` grouped into five shipped DSH presets and three pstack presets plus the nine separately configured model-routing entries. The hero, drawer status pill, and generic preset label consistently say `DSH 会话预设`.
- The workflow hero's top-right book button calls `GET /api/pstack-observer/guide` and renders the returned trusted package HTML into an iframe with `srcDoc` inside a right-side dialog. Inline guide scripts therefore execute without needing a second route for assets. Loading and error states are owned by `WorkflowBoard`; the loaded HTML stays in component state so reopening does not refetch. Escape, the panel close button, and the scrim dismiss it and restore focus to the icon. Observation stays read-only; only this explicit user action starts a guide HTTP listener and launches the system default browser.
- `WORKFLOW_SKINS` in `client.js` defines four workbench skins, each with its own `theme`: `blueprint` (default), `jade`, and `dusk` are dark; `daylight` is the one light skin (warm paper with ink-teal accents). The chosen id is stored under `pstack-observer-skin`, read when `WorkflowBoard` mounts, applied as `data-skin` on the workbench section, and carried into the guide iframe root. The skin palette is carried by CSS custom properties on `.pso-wb[data-skin]`; workflow surfaces consume semantic RGB/surface tokens so status colors remain meaningful. On daylight `--wb-deep-rgb` names the light paper fill, so shadows read `--wb-shadow-rgb` instead (equal to each dark skin's deep RGB, warm dark brown on daylight); daylight-scoped rules at the end of the workbench CSS undo the remaining dark literals for module fills, selected/active tints, hover text, and glows. The palette button sits left of the guide book button in `.pso-wf-hero-actions`; its menu is a sibling of the hero because the hero itself is clipped by `.pso-wb-cut`. The menu supports focus on the current option, Escape dismissal, click-outside dismissal, and narrow viewport containment.
- `wfGuideHtmlForSkin` rewrites the guide root to `data-theme="<descriptor.theme>" data-skin="<id>" data-embedded="true"` before assigning the iframe `srcDoc`, so a light skin never asks the guide for its dark palette. `guide/assets/style.css` defines matching `blueprint`, `jade`, `dusk`, and `daylight` token blocks, while the original standalone light/dark palette remains the default when no skin is present. Embedded guide pages hide the standalone theme toggle because the workbench controls the skin. The built guide's inline theme script maps skin ids to themes: `?skin=` sets `data-skin` and picks the explicit `?theme=` or the skin's own theme, a server-tagged `data-skin` (the browser hand-off) is honored, and the saved `pstack-guide-theme=dark` choice is ignored while a light skin is active. Without a skin the original standalone toggle and saved-theme behavior are unchanged. A message listener in `WorkflowBoard` closes the panel when the guide forwards an unhandled Escape from inside the focused iframe. For `data-embedded="true"`, `guide/assets/app.js` intercepts all left-clicks on `a[href^="#"]`, cancels native fragment navigation (which would resolve against the parent DSH URL inside a srcdoc iframe), and scrolls the target heading into view inside the iframe using the guide scroll-padding. Keyboard Enter on a search hit uses the same internal scroll path instead of assigning `window.location.hash`; standalone pages keep native hash navigation.
- The guide template appends a colored Chrome-mark anchor (`.browser-open`) at the right of `.topbar-actions` with link semantics, `target="_blank"`, and `rel="noopener noreferrer"`. The template no longer emits the print button and `guide/assets/app.js` has no print listener. The guide HTML stays generated by `guide/build.py` from the edited assets.
- Browser hand-off lives in `lib/guide-browser.js` on the Host because DSH Desktop loads its renderer over `file://` and may deny `window.open` inside an embedded iframe. In embedded mode, `guide/assets/app.js` prevents link navigation, shows `正在打开…` with `aria-busy`, and posts `pstack-guide-open-browser` with the current skin to its parent. `WorkflowBoard` validates the iframe message source, POSTs the skin to `/api/pstack-observer/guide/open`, and posts `pstack-guide-browser-result` back; the guide label becomes `已打开` on success or `打开失败` on failure and resets afterward. A pending click is ignored to avoid duplicate launches.
- `createGuideBrowser` lazily starts a `node:http` server bound only to `127.0.0.1:0`. Each path is `/guide/<random 18-byte base64url token>`; wrong paths and tokens return 404, only GET/HEAD are accepted, and responses are `no-store`/`nosniff`. `GUIDE_SKIN_THEMES` is the single id-to-theme map (`GUIDE_SKINS` is its ordered key list, `guideSkinTheme` resolves with the same defaulting as `normalizeGuideSkin`). The handler reads the one packaged guide and `browserGuideHtml` replaces the root tag with `data-theme="<skin theme>" data-skin="<normalized skin>"` (no `data-embedded`), so the external browser needs no DSH cookie, API bridge, or blob URL. `openInDefaultBrowser` launches `/usr/bin/open <url>` on macOS, `cmd.exe /d /s /c start "" "<url>"` with verbatim arguments on Windows, or `xdg-open <url>` on Linux using a detached, ignored-stdio child process. Exit 0 or a short alive watch counts as launched; spawn errors and non-zero exits reject. Plugin disposal closes the server and its connections.
- A guide already open as a normal browser page uses `location.href` as the ground truth, so its Chrome icon opens another standard browser tab with `window.open(location.href, "_blank")` and an anchor fallback where popups are restricted.
- DSH has no view option to remove the composer, so the mounted view's style element scopes `:has(.pso-page)` to `[data-conversation-content]`: it hides `[data-composer-seat]` and hands scrolling to the workbench. Removing the view removes the rule, restoring the host composer on other conversation tabs.

First overview builds the index. Later forced refreshes stat the tree and only decode changed files. Concurrent calls share one refresh promise. Yield to the event loop between files. A fresh cache should make refresh calls cheap; a cold scan over the local session set must not repeat on every poll.

## Code ownership

- Backend owner: `lib/**`, `index.js`, `test/**`. Pure projection functions exported for tests. Never write into `$DSH_HOME/sessions`. Do not edit `client.js`, locales, package metadata, icon, README, or guide files.
- Client owner: `client.js` only. Use the frozen JSON contract above. React comes from the browser module table; no external imports or network resources. Theme via `--dsw-alias-*` tokens and `ctx.locale`.
- Lead: package rename, Cordis patch, locales, icon, docs and guide migration, install, end-to-end verification, review and final correction.
