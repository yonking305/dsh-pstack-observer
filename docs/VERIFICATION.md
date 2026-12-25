# Verification record

Date: 2026-12-23. Running profile: DSH Desktop `desktop`, DSH runtime Node `24.22.3`.

## Automated

| Check | Command | Result |
| --- | --- | --- |
| Backend suite on PATH Node 22.22.3 | `node --test test.mjs` | 37 pass, 0 fail |
| Backend suite on DSH Node 24.22.3 | `ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" --test test.mjs` | 37 pass, 0 fail |
| Guide Markdown | `python3 guide/check-markdown.py` | 17/17 pass, exit 0 |
| Guide HTML completeness | `python3 guide/check-html.py` | 20/20 pass, exit 0 |
| Guide in Chrome | `node guide/check-browser.mjs` | 25/25 pass, exit 0 |

The backend suite uses synthetic fixtures only. It covers frame scanning and torn tails, decoding on both Node runtimes, tool and result pairing, skills from four evidence sources, playbooks, todos, turns, root and descendant grouping, cross-project aggregation, incremental cache invalidation, HTTP errors and tool output bounds.

## Real session index

A read-only run against this machine's `$DSH_HOME/sessions` at the verification point:

- 257 session files indexed, 0 errors.
- 4 pstack root runs across 2 projects: `实验室` and `sam`.
- The active root has 9 subagents, including `poteto-agent`, `cordis`, backend and frontend owners.
- Cold index in DSH Node 24: about 6.6 to 7.4 seconds including projection.
- Incremental refresh after the cache is warm: about 10 to 40 ms when files are unchanged.
- Root detail for the pstack guide session reported 309 tool calls at the early check and 347 later while the session was still running; counts move with the append-only log.
- The installed `pstack_observe` tool was called twice through the live Host. It returned the four-run Markdown table and a bounded root detail with skills, tools, playbooks, nine subagents and timeline rows.

No real session content is copied into the repository tests.

## Installed surface

- `plugin_manager install_bundle` returned `stage: enable`, `bundle: dsh-pstack-observer`, `version: 0.2.0`, `application: applied`, `warnings: []`.
- The old `dsh-tsv-viewer` bundle was removed first so the rename is a real profile change, not only a manifest edit.
- Desktop profile bundles contain `dsh-pstack-observer` linked to this project; the old dependency link is gone.
- The project directory was later renamed from `dsh-tsv-viewer` to `dsh-pstack-observer`; the bundle was removed and reinstalled from the new path, and the profile now links only to the new directory.
- Live Host plugin inventory shows `include:pstack-observer` with module `dsh-pstack-observer`, enabled, active.
- The separate left-menu observer was later removed: Client now registers only `conversation.view` id `pstack`. The static audit captured exactly one registration and confirmed no `main` or `sidebar.panellist` entry remains.
- All theme tokens used by the Client exist in the live theme or have a live fallback. The only optional tokens are the business accent and two tertiary surface aliases.

## Full-screen workflow overview

The current workbench is a real client-side workflow projection plus interactive flow graph. Only `client.js` changed. The Host schema, routes, tool, and append-only log format are unchanged.

- `wfBuildRequestIndex` projects every user event with a turn number; `wfBuildModel` projects the current conversation's root insight, the selected request turn, and child `AgentInsight` records loaded through the existing session endpoint. Child insights are refreshed on each existing poll and filtered to those created inside the selected turn interval.
- Start → mode/route → optional observed architect/todo plan → real child branches or a single main-session branch → verification-evidence gate per branch → evidence join → workflow finish. Trunk plan is omitted when no architect or todo evidence exists in the request.
- Each branch node uses real child name, task label, preset, status, tool count, top tools, skills, and timeline. Review presets such as `cordis` receive a distinct violet accent.
- Verification gates include only explicit test/check/build/lint command patterns. Running, successful, and output-detected failures use amber, green, and red. A branch with no verification command stays dashed and unverified. Join counts are observed actions, not business acceptance verdicts. Finish reflects only whether the root session is still running or ended.
- The overview fills the DSH viewport, hides the host composer through the scoped rule, and scrolls the fixed 1320 px flow canvas inside its own container on narrow hosts.

Verification used the actual updated client bundled with React 19 in Chrome against a fresh real observer snapshot. Three real child insights (`backend-owner`, `frontend-owner`, `trail-reviewer`) were assigned current-turn creation times and one running state in the temporary branch fixture to exercise parallel rendering without modifying any real log. The 13-check workflow suite passed:

- overview renders hero, 10 graph nodes, and three real named branches (plus trunk, join, finish), with no duplicate workflow canvas;
- active `backend-owner` branch shows running amber and real top tools; ended frontend and reviewer branches show their own labels/presets/tools;
- reviewer is styled as review and stays waiting when no verification command exists;
- verification gates show recorded commands and outcomes; failed markers in recorded test output produce red error tone and join reports both successful and failed actions instead of claiming a pass;
- finish stays dashed while root is running and shows real root tool errors;
- page fills 1440×1000 host, workbench measures 1416×980, composer is hidden, canvas stays inside its scroll container with no document overflow;
- no browser runtime errors.

The fixture also confirms no fabricated data: gate commands and outputs come from the real child event logs. `wfIsVerification` was tightened during verification after broad keyword matching falsely counted directory listing and ad hoc node inspection commands. Output inspection then detected failing test markers that the process-layer `status: ok` alone would have shown as green. Both behaviors are now covered.

## Workflow node inspector

Clicking any flow node selects it and opens the right detail drawer. At wide viewports the canvas shifts left to keep the selected node visible; at 1440 the canvas remains unshifted so the start node is never clipped. Escape, close button, and scrim dismiss the drawer and clear selection.

The final 14-check core workflow and inspector suite passed:

- clicking the active backend verification gate opens `验收证据` with owner/preset/status, real evidence cards, actual command lines, durations, recorded output excerpts, and the explicit note that observations are not an automatic pass verdict;
- selecting the backend work node leads with compact evidence groups instead of a flat ledger. Raw tool DOM still exists for on-demand disclosure, but no action or auxiliary group is open by default. Its stats show 80 tool calls, `0 实际调用技能`, `1 份仅查阅`, and 0 tool errors. Rationale still comes from the real task label;
- grouped action cards explain both why and what was produced. The verify group reports observed success/running/failure counts; the artifact group lists updated files;
- expanding one key action and one nested call reveals the recorded input JSON and recorded output excerpt (or an explicit no-output placeholder);
- selecting the route node shows mode and `poteto-mode` skill evidence with observed rationale and no fabricated tool/evidence rows;
- selecting the waiting reviewer gate shows the unverified state and no-evidence explanation;
- at 900 px document width does not overflow and drawer remains inside the workbench; the canvas scrolls internally;
- no browser runtime errors.

Screenshots `docs/assets/workbench-preview.png`, `docs/assets/workflow-detail-preview.png`, and `docs/assets/workflow-evidence-preview.png` come from this implemented UI and fixture. They are local React 19 Chrome captures, not native Desktop screenshots. Native window CUA control remains unavailable under the no-approval policy.

## Evidence-focused tools and skills

The evidence-focused drawer was verified separately with four checks on a rich main-session turn and four checks on a research child branch, all passing with no browser errors.

Historical main-session request `#4` (synthetic branch fixture restores its true main-session-only status) contains 143 tool events. Its drawer now opens on five compact evidence cards rather than 64 rendered tool rows in the visible body:

- `文件改动与产出`: `apply_patch ×7 · bash ×4 · write ×1`, output `更新 12 个文件：ARCHITECTURE.md、build.py、check-browser.mjs、check-html.py · 另 8 个`. File names come from real apply/write inputs and recorded outputs, ranked by frequency.
- `派发与协作`: `pstack_subagent ×2`, output `已派发：backend-owner、frontend-owner`, parsed from real arguments/output.
- `计划、目标与配置更新`: only the latest todo update is shown instead of every intermediate progress, plus real plugin changes and a concise goal-state result. Read-only `list_plugins`/list bundles calls are classified as research, not configuration changes.
- `验证与检查结果`: `bash ×5`, output `5 次成功 · 0 次运行中 · 0 次失败`.
- `记录到的失败动作`: four real errors aggregated with one sanitized error example.

The 113 research/read/search calls are collapsed under `其他辅助调用`. Opening the first evidence group's raw disclosure exposes real recorded calls and their input/output labels; no raw group is open by default.

Skills for the same turn: the old aggregate could show many run-wide read-only skills. Now stats show `2 实际调用技能` and `1 份仅查阅`. Only `computer-use` and `dsh-doc` appear as invocation cards because each has a real `skill` tool event in that turn. Their outcome names the actual related key actions in the same node. The one merely read skill doc sits behind `另查阅 1 份技能说明 · 仅文件读取，不代表实际调用`, collapsed by default.

Research child branch `research-skills` in request `#1` is the stress case: 117 tool calls and 60 distinct skill documents read. Its drawer shows only two key cards (`write ×1 · apply_patch ×1` produced `skills.md`; one real stale-revision error), folds 115 supporting calls, shows `0 实际调用技能`, explicitly says docs read are not invocations, and keeps all 60 names behind a collapsed disclosure. Opening raw evidence still reveals real input/output labels. These behaviors match the principle that the drawer should expose important evidence and outcomes, not a chronological activity log.

## Workbench skins and embedded user guide

The workbench now has three complete skins defined in `client.js`: Deep Blueprint (default), Pine Jade, and Terracotta Dusk. The 32-test Host suite still passes; the guide route continues serving the packaged self-contained HTML with the same headers.

### Skin and browser-action verification

The final Client passed 12/12 Chrome checks with React 19 against the real-data workflow fixture:

- default mount has `data-skin="blueprint"`, the existing navy/cyan palette, a 32×32 palette button at x=1326 and the guide book button at x=1364 in the hero's top-right corner. The palette button has `aria-label` / tooltip `切换工作台皮肤`, `aria-expanded="false"`, `aria-controls="wf-skin-menu"` and an inline SVG;
- clicking the palette opens a 312px labelled group menu fully inside the workbench, focused on the currently selected option. It lists `深海蓝图 / 深海军蓝 · 冷青霓虹`, `松石墨玉 / 墨绿底色 · 松石高光`, `赤陶暮光 / 暖炭底色 · 珊瑚光泽`, each with its gradient swatch and a check for the current skin;
- choosing Pine Jade closes the menu, restores focus, stores `pstack-observer-skin=jade`, and resolves `--wb-cyan` to `#64ead3`, surface RGB to `8,38,32`, hero background to the jade gradient, active branch border to amber, SVG wire cyan to `#5fe6d0`, and guide background token to `#071610`;
- choosing Terracotta Dusk stores `dusk` and resolves `--wb-cyan` to `#ffab85`, surface RGB to `37,23,29`, hero background to warm charcoal, and guide background token to `#170f0d`;
- Escape closes the skin menu and returns focus to the palette button. After a full page reload the persisted dusk choice is restored with the same computed palette;
- at 420px viewport the menu stays within the workbench without document overflow and still exposes all three options;
- no browser runtime errors.

### Guide follows workbench

The same run verifies that embedded guide skin is driven by the workbench:

- after selecting Pine Jade, the reopened iframe has root attributes `data-skin="jade"`, `data-theme="dark"`, `data-embedded="true"` and `data-guide-skin="jade"`. The guide resolves `--paper` to `#061711`, accent to `#64ead3`, body background to `rgb(6,23,17)`, sidebar gradient to pine surfaces, reading-progress bar to the jade-to-gold gradient, and its standalone theme toggle is hidden;
- after switching to Terracotta Dusk and reopening, the guide root switches to `data-skin="dusk"` with `--paper` `#170f0d`, accent `#ffab85`, body background `rgb(23,15,13)`, warm sidebar gradient, and the orange stack card computes to `rgb(255,157,126)`;
- the focused iframe forwards unhandled Escape to the parent and closes the observatory panel. Search still handles its own Escape/close flow;
- no browser runtime errors.

The updated 11-check guide-panel suite passes as well. Default embedded guide is now the dark blueprint palette (`--paper #071a30`, accent `#55d8ff`, body `rgb(7,26,48)`) with its theme toggle hidden; opening search inside the iframe still works from the inline script. Loading, one-time fetch caching, error/retry, focus restoration, scrim/Escape close and 900px panel containment all continue to pass.

### Embedded directory navigation

A real bug was reproduced from the user report: inside the srcdoc iframe, native `<a href="#ch-5">` navigation resolved against the parent DSH page URL, replacing the guide body with the host application's `HARNESS / Loading plugins...` shell. The guide now intercepts fragment links only in embedded mode and scrolls internally.

Seven Chrome checks pass on the rebuilt guide:

- initial embedded guide has title `pstack 使用指南 · 从原则到验证的现场手册`, iframe URL `about:srcdoc`, a live document marker, guide content present, no host loading text, scrollY 0;
- a trusted mouse click on the left TOC `05 24 条原则` link leaves the iframe URL at `about:srcdoc`, the marker alive, the panel open, and scrolls chapter heading `#ch-5` to y=92 (the guide scroll padding) at scrollY 24417. Active chapter becomes `#ch-5`. No host loading shell appears;
- clicking nested `5.1` scrolls `#sec-5-1` to y=92 and marks it current while staying in the same iframe document;
- clicking the sidebar brand returns scrollY to 0 without leaving srcdoc;
- choosing the first full-text search result for `playbook` closes the search dialog, scrolls to `#ch-3` and marks it active while the original document marker stays alive;
- pressing Enter on the first search hit for `验证` uses internal scrolling to `#sec-5-3` instead of assigning iframe `location.hash`, leaving the guide alive and dialog closed;
- no browser runtime errors.

`impl-guide-toc-chapter5.png` from this run shows chapter 5 rendered inside the observatory panel rather than the host loading screen. Standalone guide behavior remains covered by the 25-check guide browser suite, which still passes.

Guide content update: section **2.6 DSH 的会话预设与 pstack 的模型角色不是一回事** was added to the Markdown source and rebuilt into the single-file HTML. It distinguishes the five shipped DSH session presets (`standard`, `chat`, `ptc`, `minimal`, `cordis`) from the three pstack-added presets (`poteto-agent`, `comment-sicko`, `readonly`), explains `general` as an inheritance option rather than a global preset, and separates those eight session presets from the nine model-routing configuration entries returned by `pstack_roles`. The checked Desktop version and package sources are recorded in the guide's version section. Guide validators were updated for the new structure from 55 to 56 subsections and 22 to 24 tables; Markdown passes 17/17, HTML 20/20, browser guide 25/25, and embedded navigation including the new `#sec-2-6` anchor passes 7/7 with the iframe document marker intact.

### Chrome browser action and hidden print

The generated guide keeps its single-file form: Markdown verification passes 17/17, HTML validation 20/20, and the existing standalone guide Chrome regression passes 25/25. The default standalone file still opens in its original light palette with its own light/dark toggle when no workbench skin is present.

The print button remains intentionally hidden: `guide/build.py` does not emit `.print-button`, the generated HTML has no print-button class or `打印或导出 PDF`, and `guide/assets/app.js` has no print listener. Browser-native Ctrl/Cmd+P print styles may remain, but no print control is shown.

The previous embedded `Blob` + `window.open` approach worked in ordinary Chrome but was still ineffective in the user's DSH Desktop host. Installed DSH documentation states that Electron loads its renderer over `file://` and carries `/api` fetch over an IPC bridge; a renderer may deny popups from an embedded iframe. The hand-off therefore moved to the Host:

- the colored Chrome mark and label `浏览器` stay at the right of the guide top bar after Search. In embedded mode `guide/assets/app.js` prevents link navigation, ignores a second click while pending, sets `aria-busy`, shows `正在打开…`, and posts `pstack-guide-open-browser` with the current skin to its parent. It no longer calls `window.open` or `URL.createObjectURL` in that mode;
- `WorkflowBoard` validates the message source, POSTs `{skin}` to `/api/pstack-observer/guide/open`, and sends `pstack-guide-browser-result` back. The guide icon changes to `已打开` for 2.6 seconds on Host success, or `打开失败 · 浏览器打开失败，请重试` for 3.6 seconds on failure; retry works. The panel remains open;
- `lib/guide-browser.js` lazily binds a `node:http` server to `127.0.0.1` on port 0. It serves only `/guide/<random 18-byte base64url token>`; wrong path and token return 404, only GET/HEAD are accepted. The page is the packaged self-contained guide with root rewritten to `data-theme="dark" data-skin="<id>"` and no `data-embedded`, so a normal browser needs no DSH cookie or API bridge. Plugin disposal closes all connections;
- Host browser commands are `/usr/bin/open <url>` for macOS, `cmd.exe /d /s /c start "" "<url>"` with verbatim arguments for Windows, and `xdg-open` on Linux. The child is detached with ignored stdio. Exit code 0 or the alive watch resolves; spawn errors and non-zero exits reject and reach the UI as `打开失败`.

Verification on the final code:

- Host suite passes **37/37**. New tests verify platform command shapes, detached ignored-stdio spawning and non-zero exit rejection with an injected child process, the loopback server serving the dusk guide with the expected root and headers, wrong token/path returning 404, unknown skin normalized to blueprint, package print removal, and 503 `guide-open-failed` when launch rejects;
- embedded renderer Chrome suite passes **7/7**. With `iframe.contentWindow.open` and `URL.createObjectURL` deliberately overridden to count forbidden calls, a trusted-coordinate mouse click on the Chrome icon sends one JSON POST `{skin:"jade"}`, shows pending feedback, produces zero renderer popup/blob calls and zero new page targets, then shows `已打开` and resets to `浏览器`. Forced Host failure shows the retryable state; turning failure off and clicking again succeeds;
- real loopback integration passes **4/4**. A Host helper with a captured launch callback produced `http://127.0.0.1:<port>/guide/e2e-loopback-token?skin=dusk`; headless Chrome loaded the full standalone guide over HTTP with dusk palette, `rgb(23,15,13)` background and no print button. A trusted click on its Chrome icon opened a second real browser tab at the same loopback URL with no runtime errors;
- the generated guide is about 240 KB and all existing content, navigation, skin and browser checks still pass.

`docs/assets/workflow-browser-open-preview.png` shows the embedded guide after a successful Host launch request, with the button reading `已打开`.

The actual macOS `/usr/bin/open` call was not executed by automated tests because it would open a visible desktop application; command selection and child process lifecycle were verified with injected spawn implementations. Windows launcher arguments were verified structurally but not executed on a Windows host. Computer Use access to the running DSH NEXT window timed out without approval, so the final end-to-end confirmation to look for is the system default browser appearing after clicking the Chrome icon in the embedded guide, with the guide button showing `已打开`.

`docs/assets/workflow-skin-menu.png`, `docs/assets/workflow-skin-jade-guide.png`, `docs/assets/workflow-skin-dusk-guide.png`, and the refreshed `docs/assets/workflow-guide-preview.png` are actual captures from this implementation.

### Daylight Paper light skin

The skin registry now carries a `theme` per skin, and `daylight` (晨光素纸) is the light entry. The workbench token block switches `color-scheme: light`; `--wb-deep-rgb` names the light paper fill, so shadows moved to `--wb-shadow-rgb` (equal to each dark skin's previous deep RGB). Daylight-scoped override rules remove the remaining dark literals in module fills, selected/active tints, status pills, evidence and action cards, drawer icons, guide buttons, skin menu, and template overlays. The built guide maps skin ids to themes, honors server-tagged guide roots, and lets a skin own its theme over a saved standalone dark preference.

Verification on the final tree:

- `node --test test.mjs`: 48 passed, 0 failed. New Host tests cover `browserGuideHtml` writing `data-theme="light"` for `daylight` while `blueprint/jade/dusk` stay dark, the `daylight` loopback open route serving the light-tagged guide, and the packaged guide containing the mapping and palette block.
- `python3 guide/build.py` twice produced byte-identical HTML; `npm run guide:check` passed 20/20; `npm run guide:check:browser` passed 25/25 in real Chrome.
- Real client React 19 harness against the real-data workflow fixture passed 14/14 checks in headless Chrome: the four-option menu lists `晨光素纸 / 暖纸底色 · 墨青强调`; choosing it persists `daylight`, resolves `--wb-cyan` to `#0b6880`, surface RGB to `251,246,234`, deep RGB to `236,227,208`, and guide background to `#f7f1e3`; a DOM audit found zero opaque dark boxes across the overview, open skin menu, and all sampled node drawers; blueprints/jade/dusk keep their original computed cyan, surface RGB, guide background, and `color-scheme: dark`; the 420px menu stays inside the workbench; reload restores daylight; no runtime errors.
- The embedded guide under daylight loads with `data-skin="daylight"`, `data-theme="light"`, `data-embedded="true"`, `--paper #f7f1e3`, `--accent #0e6f8a`, body background `rgb(247, 241, 227)`, hidden standalone toggle, and browser link `?mode=browser&skin=daylight`. Opening the standalone guide with `?mode=browser&skin=daylight` while `pstack-guide-theme=dark` was saved still renders light.
- Template harness with persisted daylight skin: all 24 templates, 127 nodes, and 127 node drawers passed layout, selection, and drawer checks with zero issues; the feature template canvas and its drawer passed the no-opaque-dark-box audit with zero runtime errors.
- `docs/assets/workflow-skin-daylight.png` (feature template workbench), `docs/assets/workflow-skin-daylight-guide.png` (workbench with embedded light guide), and the refreshed `docs/assets/workflow-skin-menu.png` (four-option menu) are actual captures from these runs.
- Not covered by automation: real DSH NEXT Electron rendering was not captured; the client was exercised through the React harness that mounts the packaged client module against fixture data.

Final regression after the skin work: core 14/14, request navigation 9/9, evidence drawer 4/4, guide panel 11/11, skins 12/12. Static audit reports 496 English and 496 Chinese keys with all 25 `button` occurrences explicitly typed and no missing CSS classes. Backend tests remain 37/37.

## Delivery summary at workflow end

The workflow ending drawer previously contained only ended status, branch/error counts, and the turn-ended rationale. A real mall delivery showed that DSH's final assistant reply contains the concrete hand-off: run commands, delivered features, verification table, design tradeoffs, and pre-launch warnings. The observer now carries and structures that reply at the end node.

### Backend and frontend

- `INSIGHT_LIMITS.deliveryText = 24000`; only the last visible assistant message per turn receives bounded `deliveryText` and `deliveryClipped`, while normal assistant previews remain 1,200 chars. Reasoning blocks are still excluded. Host tests updated to assert the field and remain 41/41.
- End-node model attaches `delivery` from the final visible assistant event. `WorkflowDeliverySummary` deterministically parses Markdown headings, paragraphs, lists, fenced code, pipe tables, bold, inline code, links, and image references without rewriting text. Sections get semantic accents: run amber, implemented cyan, verification green, design violet, warning amber. Running turns show `最新进展`; stored clipping shows explicit visible-character notice; ended shows `最终回复`. Source is labeled `assistant/message · #turn · step · time`.

### Real-session verification

Regenerated a fresh read-only snapshot of the local `创建小型商城项目` mall session. Final assistant preview is 1,200 chars with `clipped=true`; new `deliveryText` is the full 2,152 chars with `deliveryClipped=false`, covering all five headings. Chrome suite passed **8/8**:

- end drawer title `工作流收尾`, ended status, stats `2 并行分支 / 10 工具错误`, retained turn-ended rationale; new delivery section title `交付摘要`, badge `最终回复`, `data-delivery=final`, not clipped, source `assistant/message · #01 · step 131`;
- intro contains project `山禾选物 SHANHE SELECT`, path name `shanhe-mall`, no cart/order/payment/user-system scope, and image reference label `山禾选物官网首页`;
- sections in original order: `立即运行`(run), `已实现`(done), `验证结果`(verify), `设计取舍`(design), `上线前注意`(warn);
- run card preserves real `cd`/`npm install`/`npm run dev` code block, five bullets including official site URL, `/admin`, demo password `shanhe2026`, production `npm run build && npm start` URL, README reference, plus first-run seed paragraph;
- implemented card has three bold-labeled deliverables covering official site, admin, data/security; no raw `**` or code-fence markers remain in rendered text;
- verification card renders a real two-column/four-row table: `npm run typecheck` through; `npm test` 24/24 API behavior tests; `npm run test:e2e` 8/8 real Chrome E2E on production build; `npm run dev` smoke passed; coverage paragraph references `e2e/mall.spec.ts`;
- design card has five original tradeoff bullets (Foundational Thinking / Model the Domain, Laziness Protocol / Experience First, Test Behavior / Prove It Works / Build the Lever, Sequence Work into Verifiable Units, unslop / technical-writing) with inline code preserved; warning card preserves fictional demo data, Unsplash replacement, `.env.example`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `COOKIE_SECURE=true`, SQLite single instance, and no online deploy;
- long summary scrolls vertically inside drawer with zero horizontal overflow; rationale still says turn end does not prove every acceptance criterion; no browser runtime errors.

Captures `docs/assets/workflow-delivery-summary-preview.png` and `docs/assets/workflow-delivery-summary-details-preview.png` use this actual local session snapshot. Static audit passes with 608 English and 608 Chinese keys, all 26 buttons explicitly typed; Host tests 41/41.

Boundary: `deliveryText` is a bounded copy of visible final assistant prose only. If a very long reply exceeds 24,000 chars the UI explicitly marks clipping; local images and commands are displayed, never executed. This is a structured hand-off view, not independent verification of the claims in the final reply.

## Pstack principle docs: successful reads vs failed path attempts

A real mall-builder session (`创建小型商城项目`, builder child, 203 tools at capture) showed highlighted ENOENT errors reading `skills/poteto-mode/principle-prove-it-works/SKILL.md`, `principle-foundational-thinking/SKILL.md`, and `principle-boundary-discipline/SKILL.md`. Inspecting real logs and installed files showed the principles live flat under `skills/<name>/SKILL.md`; the nested reads failed, then builder successfully re-read prove-it-works, boundary-discipline, and experience-first from the flat paths. These are file reads, not explicit `skill` or slash invocations.

### Implementation

- `wfDeriveSkillEvidence` now parses both flat installed skill docs and nested attempted paths. Successful reads populate `readOnly`; error reads (status error or cannot-read/ENOENT output) populate separate `failedReads`, never incrementing successful read counts.
- Work node drawer shows actual invocation cards only for `skill` tool/slash calls; when none, it states no explicit invocation was observed. Successful read-only docs are expanded by default with names, counts, and amber/violet `仅查阅` badges (`principle-*` violet). Failed attempts appear in a separate red dashed box named `技能文档读取失败`, with count, unreadable reason, original attempted paths in title, and a note that they are neither read docs nor actual invocations. Raw tool failures remain in the generic error group below.

### Verification

Chrome suite on an actual local mall session snapshot from the read-only observer passed **5/5**:

- builder node (203 tools at capture) opens drawer `Build Shanhe mall application`; stats `0 实际调用技能 / 4 份仅查阅`; zero `.pso-wf-skillcard`, explicit no-invocation explanation;
- successful read-only section is open by default; four unique names: `poteto-mode` (two file reads: skill + worker), `principle-prove-it-works`, `principle-boundary-discipline`, `principle-experience-first`; each principle chip has violet `is-principle`, displays `仅查阅 ×1`;
- failed block shows `技能文档读取失败 · 3 次 · 路径不存在或不可读`; three named attempts `principle-prove-it-works`, `principle-foundational-thinking`, `principle-boundary-discipline`, each red `读取失败 ×1`, with original nested `/skills/poteto-mode/.../SKILL.md` path in title; note states not counted as read docs or actual calls;
- raw generic error action still exists (1 card) preserving all failed calls; no browser runtime errors. `docs/assets/workflow-skill-docs-preview.png` is the capture of this real session data.

Final static audit passes with 601 English and 601 Chinese keys, all 26 buttons explicitly typed. Host tests remain 41/41; core workflow regression updated for read-only docs expanded by default.

## Clipped DSH commands and main-session Test evidence

The latest packaging requirement showed 13 root bash calls and `Test · 0` even though DSH visibly reported 41 passing tests. Real session inspection showed the verification event existed in the main-session turn: its `input` was a string truncated at about 1600 characters, ending inside the command, and its real output was `# tests 41 / # pass 41 / # fail 0`. The command tail containing `node --test` was cut off; old `JSON.parse` returned `{}` and old verification detection ignored the event. This was not a pstack-origin filter: root and child tools use the same detector.

### Fix

- Added tolerant `parseToolInput` recovery for clipped JSON objects. It recovers complete leading string fields and the visible command prefix from unterminated strings. This also restores description/command-based artifact and delivery classification for long shell calls.
- Added `wfOutputIndicatesTestRun` using authentic runner output patterns, checked by `wfIsVerification` and `wfVerificationKind` when the command pattern is unavailable. A root/main-session test invocation with clipped input now counts as Test evidence; pstack is not required.
- The evidence card displays the recovered command prefix honestly (not a fabricated full command), keeps the real raw output collapsible, and explains parsed TAP counts.

### Verification

Focused Chrome suite passed **4/4** with a synthetic event matching the real shape: description `Add packaging helper tests and document launch targets and output format`, full command 2649 chars, stored input clipped to 700 chars with invalid JSON and no visible `node --test`, real output `# tests 41 / # pass 41 / # fail 0`.

- overview overall `Test 1 ✓`; root gate class `is-done`, row `Test · 1 次动作 1 ✓`;
- drawer title `验收与核实`, status `✓ 已记录核实`; Test tile done `1 ✓`; Interrogate and Measure tiles idle unobserved;
- exactly one EV card, class `自动化测试`, outcome `41 ✓`, Chinese read note `共运行 41 项测试，通过 41 项，失败 0 项。本次测试套件记录到的测试全部通过。`, artifact note warns script/file writes, raw output contains `# tests 41`;
- recovered command display contains `cat > test/package.test.mjs <<'EOF'` and ends at clipped payload, proving recovery rather than using the synthetic complete command;
- no browser runtime errors. `docs/assets/workflow-clipped-command-preview.png` is the capture. Host suite remains 41/41; code syntax and static audit pass.

Boundary remains: if both command prefix and output are clipped before any identifiable verification marker, the observer still cannot infer that hidden command ran tests. It never upgrades a totally silent event; it only recovers visible metadata or authentic runner output.

## Requirement synthesis at the start node

The start node and drawer were still presenting `用户请求` backed only by the first visible message. They now expose the grouped requirement unit.

### Implementation

- Action units store all member inputs in original order: earlier inquiries with role `clarify`, final action with role `primary`, plus turn/time/text and observed work signal. Start node title is `用户需求`, meta is `归并 N 条输入` or `1 条输入`, and its rationale cites all member turns with timestamps.
- Start drawer renders `需求整理` before rationale: `N 条输入归并为一个需求`; violet `前置澄清` group lists each question with turn, time, role badge `提问 / 澄清`, and exact original text; cyan `最终动作要求` card highlights the primary action input and labels whether it was an explicit directive or backed by observed file changes, delegation, verification, delivery, or configuration change; `归并依据` explains the grouping and states hidden intent is not inferred. Single-input units omit clarification group and show a single-input note.
- No semantic model paraphrases or invents the requirement. Ordering, role labels, and basis signals are deterministic; the displayed requirement content remains the user's own words.

### Verification

- **Multi-input fixture passes 7/7**. Original conversation plus questions #24 pstack verification concepts (one documentation read), #25 how to show it in the flowchart, and action #26 `按这个实现` with an `apply_patch` artifact event.
  - rail has one action unit `turns="24,25,26"`, `contextCount=2`, text includes `按这个实现` and `+2 问`; no standalone discussion;
  - start node reads `● 起点 / 用户需求 / 归并 3 条输入`, not `用户请求`;
  - drawer title `用户需求`, status includes `起点`, section `需求整理`, count `3 条输入归并为一个需求`, subtitle states original words are not rewritten and hidden intent is not guessed;
  - clarification group has exactly two entries in order: #24 original `我记得，pstack 的审查与核实好像有几种，interrogate，Test，Measure` and #25 `那在我这个流程图里怎么体现出来？`, each with its own timestamp and `提问 / 澄清` badge;
  - primary card is #26 original `按这个实现`, labelled `最终动作要求`, with chip `观察到文件改动`;
  - basis states the two earlier questions did not independently trigger delivery and serve as clarification for one requirement, and explicitly says no hidden intent inference; start rationale states `#24、#25、#26 共 3 条相关输入归并为一个工作流` with three `user/message` source entries and timestamps;
  - drawer stays inside viewport, no runtime errors. `docs/assets/workflow-requirement-preview.png` is the actual capture of this fixture.
- **Single-input fixture passes 3/3**: ordinary action #23 shows `用户需求 / 1 条输入`; drawer kind single, count `1 条输入`, no clarification group, primary #23 text `好，那就按这个做` with observed verification signal, basis says only one related input was observed and no other turns merged. No runtime errors.
- Final regression on original fixture after this change: core **14/14**, request navigation **9/9**. Static audit passes with 596 English and 596 Chinese keys, all 26 buttons explicitly typed. Host tests remain 37/37.

## Requirement units, inquiry-only discussions, and route removal

Two late product findings were implemented: the main-session mode/route node always showed the same `standard` preset and added no decision to every graph; and treating every DSH user turn as a work request misrepresented questions and split one need across several clarification turns.

### Implementation

- Removed the mode/route node and its stage from every action graph. The canvas is now 1160 px wide, directly connects start to optional design or the branch bus, and uses dynamic numbered stages. Hero status shows `DSH 会话预设 standard · poteto-mode 已激活 · 预设说明 ›`; clicking the preset button opens the same virtual preset reference drawer with all five DSH and three pstack presets, current highlight, `general` note, and nine model roles. Playbook hits, when observed, appear on the hero line.
- `wfBuildRequestIndex` now emits requirement units. Explicit modifying/delivery text or strong observed work signals (artifact edits, delegation, verification, delivery, mutating plugin manager) make an action unit. Research/read-only and explanatory question turns are inquiries. Consecutive inquiries before an action merge into that action requirement as context; trailing inquiry-only runs merge into one `discussion` unit. Matching is deterministic text/tool heuristics, not semantic certainty from a model.
- Rail chips now represent units: action with context shows `+N 问`; inquiry-only shows ranges like `#24–25` and a `咨询` tag, no work-status dot. Counts reflect needs/discussion groups. Action selection shows hero context such as `由 #21 的提问澄清后进入这次工作；这些提问与本次工作合并为同一个需求。`
- Selecting a discussion renders `咨询与澄清 / 这段是在询问，不是在派活` with a summary that no file-change, delegation, verification, or delivery actions were observed, lists each grouped question with turn/time, and provides collapsed original answer excerpts. It has no canvas, nodes, branches, verification, or finish state.

### Verification

- **New requirement-unit and preset suite passes 10/10**. Fixture: original representative conversation with trailing synthetic inquiry turns #24 (pstack review concepts; one documentation read) and #25 (how to show it in the flow), no action turns after them.
  - rail label `会话需求与讨论 23 项需求与讨论`; chips count is less than raw user turns; original #21 question + #22 action merge into one action chip `turns="21,22"`, `contextCount=1`, `+1 问`; #24–25 become one selected discussion chip with range, first question, and `咨询`;
  - discussion view overall `仅咨询 · 不构成工作需求`, badge `咨询`, heading `咨询与澄清`, kicker `合并 2 条提问`, title and body; no canvas, zero workflow nodes; both questions retained with original answer text available inside collapsed details; foot states inquiry turns are not separate work needs;
  - selecting action #22 shows its hero context `由 #21 的提问澄清后进入这次工作；这些提问与本次工作合并为同一个需求。`;
  - selecting action #23 renders nine nodes (start, three work, three verification gates, join, end), no `route` node or route stage, five dynamic stages `01 起点 / 02 并行分支 / 03 验收与核实 / 04 证据汇合 / 05 工作流收尾`, and `Test 13 ✓ 3 ✗` overall;
  - preset trigger reads `DSH 会话预设 standard · poteto-mode 已激活 预设说明 ›`; clicking opens drawer title `模式识别与会话预设`, status with `DSH 会话预设 standard`, reference title, current `standard`, eight rows in proper groups, `aria-expanded=true`; closing returns to canvas with trigger collapsed; no runtime errors.
- **Ordinary core regression passes 14/14** after updating obsolete route-node assertions: nine nodes, no route node, preset button in hero, the rest of drawer/tool/action/narrow tests unchanged. **Request navigation passes 9/9**: 22 grouped units from the original fixture, latest selected, historical action #18 switches graph/status, preset info opens without switching history, refresh preserves selection, return to #23 restores live branches and nine nodes, narrow rail contained. **Evidence drawer passes 4/4**. Verification-method suite remains **12/12**, cleaned variant **4/4**, pending variant **4/4**. Host tests remain **37/37**.
- Static audit passes with 574 English and 574 Chinese keys, all 26 buttons explicitly typed `button`, and all referenced `pso-` classes defined.

Refreshed captures: `docs/assets/workbench-preview.png` and `docs/assets/workflow-detail-preview.png` from the ordinary fixture; `docs/assets/workflow-history-preview.png` from request navigation; `docs/assets/workflow-discussion-preview.png` from the trailing synthetic inquiry fixture; method/detail previews from their representative synthetic fixture. All synthetic fixtures were restored to the ordinary snapshot after checks.

Boundary: grouping is heuristic. An ambiguous utterance with no imperative wording and no work tools is shown as an inquiry until/unless work signals appear; a question that actually causes substantial work becomes an action unit once such signals are recorded. This avoids inventing work on pure questions but does not claim perfect human intent classification.

## Verification methods: Test, Interrogate, and Measure

The workflow projection now groups verification by method instead of summing every action into one pass count. Test candidates are explicit verification commands. Interrogate and Measure are observed only from actual skill calls or root slash invocation; reading a skill's documentation remains research, not an invocation. Child portfolios cover that child's events; the root portfolio covers root events plus the visible assistant report; the join merges root and branch portfolios with each method's unit intact.

### Implemented behavior

- Gate nodes are titled `验收与核实`; join nodes are titled `证据汇合` and widened from 144 to 164 px. Overview gate/join rows carry method-colored labels: Test cyan with verification-action counts, Interrogate violet with reproduced-finding or pending status, Measure gold with a compact verdict. Unobserved methods are omitted from overview rows, and branches with no observed method remain dashed waiting.
- The join header overall badge reads separate segments, for example `Test 13 ✓ 3 ✗ · Interrogate 2 项已复现 · Measure 证据不足`.
- Drawer header uses `核实方法与证据` and always shows three compact tiles for Test, Interrogate, and Measure. Idle methods show `未观察到` and distinct notes (`不等于行为已经通过`, `不等于审查通过`, or no numeric performance claim needs Measure). Panels use cyan/violet/gold method accents while result tones stay semantic.
- **Test** keeps every EV card with its Chinese category, why/read/artifact explanations, and collapsed raw output.
- **Interrogate** parses visible assistant report sections `Intent`, `Findings`, and `Dropped`. Top-level bullets only are counted; nested repro details are not separate findings. `no verified findings` renders `0 项可复现` with done tone. An invocation without a parseable report renders amber `观察到调用 · 待报告` with no invented findings or dropped counts. Raw report excerpt is collapsed behind `查看报告摘要`; a visible note states raw tool logs remain the source of truth.
- **Measure** parses a labeled `Verdict:` or a report beginning with a canonical verdict and optional labeled Metric/Result/Unit/Runs/Range/Limiter/Errors/Work fields. `inconclusive` stays amber `证据不足`; `faster`, `slower`, and `no measurable difference` render as recorded conclusions without claiming the business target was met. An invocation without a verdict stays `待结论`.

### Verification results

All checks below ran in Chrome with React 19 against bundled current Client code. Interrogate/Measure reports in the fixture are representative synthetic visible assistant excerpts because ordinary sessions in the fixture do not contain these reports; synthetic fixtures were restored before ordinary regression.

- **Main methods suite passes 12/12**:
  - overview gate shows Test `7 次动作 · 4 ✓ · 3 ✗`; join shows three rows: Test `16 次动作 · 13 ✓ · 3 ✗`, Interrogate `2 项已复现`, Measure `证据不足`; join width 164 and within viewport;
  - branch with no observed methods remains waiting `尚无验证证据`;
  - join drawer title `证据汇合`, status `✗ 有失败或已复现缺陷`, and three tiles Test/Interrogate/Measure;
  - Test panel retains 16 EV cards and Chinese explanations;
  - Interrogate panel has violet/red error tone, `2 项已复现`, invocation `skill:interrogate`, parsed Intent, two top-level F-01/F-02 findings with repro details inside each bullet, two dropped reviewer items, collapsed raw report;
  - Measure panel has amber active tone, `inconclusive · 证据不足`, seven labeled fields (metric `export p50 latency`, result `41 ms → 33 ms`, runs `7 per side`, range `32–35 ms`, limiter `not established`, errors `0`, work `120,000 rows`), raw excerpt collapsed;
  - drawer scrolls vertically with zero horizontal overflow; scrolling reaches Interrogate and Measure panels; expanding both raw reports shows original text;
  - waiting branch shows all three tiles/panels idle, zero EV cards, and distinct non-pass notes; no browser runtime errors.
- **Zero-findings / faster variant passes 4/4**: Interrogate shows `0 项可复现` in done tone, visible `no verified findings · 没有经运行证实的缺陷`, retains one dropped list and no findings list; Measure shows `faster · 更快`, concluded styling rather than inconclusive, and seven fields including limiter, runs, errors, work; no runtime errors.
- **Pending-invocation variant passes 4/4**: only `skill:interrogate` observed and no report yields `Interrogate 待报告`, amber tile and panel, pending note with no `pso-wf-report`; Measure remains unobserved idle; no runtime errors.
- **Ordinary regressions** on the original fixture: core workflow/inspector 14/14 after updating obsolete assertions to method titles and rows; curated work drawer 4/4; request navigation 9/9; Chinese EV explanation suite 7/7. Static audit passes with 556 English and 556 Chinese dictionary keys, all 25 buttons explicitly typed, and every referenced `pso-` class defined. Host tests remain 37/37.

Screenshots `docs/assets/workflow-methods-overview-preview.png`, `docs/assets/workflow-methods-detail-preview.png`, and `docs/assets/workflow-methods-reports-preview.png` are captures of the implemented synthetic representative fixture. `docs/assets/workflow-evidence-chinese-preview.png`, `docs/assets/workbench-preview.png`, and `docs/assets/workflow-detail-preview.png` were refreshed from current UI captures.

Boundary: findings, dropped items, verdict, and measurement fields are deterministic parses of the visible assistant report excerpt after an observed skill invocation, not structured records emitted by pstack itself. The observer does not rerun adversaries or validate benchmark methodology; it presents what the report says and keeps missing/unstructured reports pending. There is no new Host route, journal file, or backend storage in this change.

## Chinese verification evidence explanations

Each verification evidence card now includes a deterministic Chinese interpretation derived from its real command, status, and recorded output. `wfVerificationKind` classifies syntax, test, lint, build, or general verification actions; `wfVerificationExplanation` creates the read/artifact notes; `wfParseOutcome` also extracts total test counts; and `wfFailedTestNames` names failed TAP, Node, or pytest items. This is an explanation layer only; raw commands and output remain unchanged and the evidence is still not an automated business verdict.

A focused Chrome suite passed **7/7** using representative synthetic EV events matching the reported screenshot:

- EV-01, `node --check` with two `[UNDICI-EHPA] Warning` lines, is labelled `语法检查`. Its purpose explains parse checking before later verification; the read note says syntax passed, reports two warnings, and states they are informational notices rather than check failures; the artifact note says no build output is generated and the product is the pass result plus parser warnings. Raw output is collapsed and still contains the original warning.
- EV-02, a failed Node test run with `# tests 36`, `# pass 35`, `# fail 1` and `not ok 28`, is labelled `自动化测试` with red tone. Its read note states 36 run, 35 passed, 1 failed, explains that the verification round does not hold, and names the failed `open-guide route launches a token-protected loopback guide in the chosen skin` test. Artifact note distinguishes test-result evidence from deliverable files.
- EV-03, a Python script that rewrites a test assertion and reruns tests with 36 passed and 0 failed, is labelled `自动化测试` with green tone. Its read note reports all 36 tests passed; its artifact note warns that scripted modification or redirection can change workspace or temporary files and points to the actual diff and generated files.
- all three cards show `为什么执行`, `结果怎么读`, and `产出与影响` in the body. All raw outputs are collapsed under `原始输出摘要` with recorded line count and timestamp; expanding EV-02 shows its original `not ok 28` log on demand.
- no browser runtime errors.

`docs/assets/workflow-evidence-chinese-preview.png` captures this implemented drawer using the synthetic representative events. The fixture was restored after the run. Regression on the ordinary fixture: core workflow/inspector 14/14, curated evidence drawer 4/4, and route preset reference 10/10 still pass. Static audit reports 496 English and 496 Chinese keys, all 25 buttons explicitly typed. Host tests remain 37/37.

## Route wording and preset reference

The workflow routing copy now names the root `agentPreset` as a DSH session preset rather than a role. The route node title is `模式识别与会话预设`, the hero statusline reads `DSH 会话预设 standard · poteto-mode 已激活`, and the route rationale states that the DSH session preset selects persona, tools, and permissions while pstack model-routing roles are configured separately in `models.json`.

A focused Chrome suite passed 10/10 checks on the final client:

- initial workbench shows route title `模式识别与会话预设` and hero statusline with `DSH 会话预设 standard`; neither `主会话角色为` nor `角色预设` appears anywhere in the workbench;
- opening the route node shows title `模式识别与会话预设`, subtitle `负责代理 主会话 · standard`, status pill `DSH 会话预设 standard`, and the reference heading `DSH 会话预设说明` with explanation that `agentPreset` is not a pstack model-routing role. The current badge reads `当前：standard`;
- the reference has two groups. `DSH 自带预设 / Web 组合随包提供 · 5 个` lists `standard`, `chat`, `ptc`, `minimal`, `cordis`; `pstack 增加的预设 / dsh-pstack 注册 · 3 个` lists `poteto-agent`, `comment-sicko`, `readonly`. Every row has a non-empty Chinese positioning description;
- exactly one row (`standard`) is highlighted with class `is-current` and one `当前` badge;
- notes explain that `general` is not a global preset but the default `pstack_subagent` option that joins and inherits the parent preset, and list all nine separately configured pstack model-routing entries (`feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`, `judgment and prose`, `arena runners`, `arena cross-judge pool`, `swarm workers`, `interrogate reviewers`);
- the rationale card contains the new wording, `models.json`, and the observed `poteto-mode` evidence. Two skill observations remain visible. No old wording is present in the drawer;
- the reference renders at 499 px wide inside the drawer at x=895 with its full content present; the drawer body scrolls as designed;
- a normal work node shows status `DSH 会话预设 poteto-agent` and does not repeat the full route-only reference;
- no browser runtime errors.

`docs/assets/workflow-route-presets-preview.png` is the actual route-detail capture. Final regressions: core workflow/inspector 14/14, request navigation 9/9, evidence drawer 4/4, route wording/reference 10/10. Static audit passes with 465 English and 465 Chinese keys and all 25 buttons explicitly typed.

## Multiple requests in one conversation

The request rail is verified on both the branch fixture and the unmodified fresh real snapshot.

Nine-check request-switching suite on the final code:

- the real conversation timeline produces 23 request chips with `#23 好，那就按这个做` selected by default, amber running status, and ten nodes for the latest fixture workflow;
- the selected latest chip is scrolled fully into the visible rail; at 900 px the rail stays inside the viewport with no document overflow;
- clicking historical request `#18 你先别做，给我出个效果图` switches the hero preview, green ended status, elapsed time, and graph to that request's main-session-only workflow; no synthetic child branch leaks into it;
- the selected historical chip scrolls fully into view; opening its route drawer shows historical context and closing with Escape does not jump back to latest;
- with the page visible, auto-refresh advances the fetch count from 51 to 73 while `#18`, its preview, and ended status remain selected;
- clicking `#23` returns to the live latest workflow with its own branches;
- no browser runtime errors.

Seven-check real-data attribution run against the untouched fresh observer snapshot, with no shifted timestamps or statuses:

- default latest request `#23` is the running main-session-only workflow;
- request `#1` shows its six real delegated branches: `research-playbooks`, `research-skills`, `research-install`, `research-principles`, `research-parallel`, `verify-guide`;
- request `#2 /show-me-your-work` shows only its real `trail-reviewer` branch;
- request `#4` shows its own real `backend-owner` and `frontend-owner` branches;
- request `#7` shows its own real `workbench-ui` branch;
- returning to `#23` restores the latest workflow;
- no browser runtime errors.

Request-rail scrollbar regression: the rail reserves a 12 px bottom gutter (`padding-bottom: 12px; overflow-y: hidden`) so overlay or classic horizontal scrollbars stay beneath the chips. Five Chrome checks with visible classic scrollbars pass: the client is 41 px tall with an 11 px scrollbar (offset height 52 px); at 1440 the selected chip bottom is y=154 while the rail bottom is y=177, leaving 23 px clear. Selecting historical request `#18` and resizing to 900 px preserve the same 23 px clearance and full chip visibility, with no runtime errors. The existing request-navigation suite also passes 9/9.

The core workflow suite was rerun on final code at 14/14. Request navigation passes 9/9 and real-snapshot branch attribution passes 7/7. Static audit passes with 496 English and 496 Chinese dictionary keys and all 25 buttons explicitly typed `button`; the Host suite is 37/37. Documentation screenshots include `docs/assets/workflow-history-preview.png` for historical selection and `docs/assets/workflow-evidence-preview.png` for the curated evidence drawer.

Earlier verification still applies to unchanged pieces: conversation-only slot registration, scoped session resolution, host composer hiding and restoration, markdown/tool behavior, and the Host test suite of 31 tests. The former card-based Choose/Plan/Review workbench and its dropdown are no longer rendered; their historical notes are superseded by this section.

## Guide migration

- Markdown and HTML moved from the lab root to `guide/`.
- Theme source, generator, Markdown checker, HTML checker, browser checker and reports moved with them.
- All generator and checker paths were updated; rebuild, content checks and Chrome checks passed from the new location.
- Historical `.audit` decision logs for the previous documentation run remain in the lab root; product and build sources live in the plugin project.

## Per-conversation view tab

The Client registers only `conversation.view` id `pstack`, order `60`, label `pstack`. The static audit captured exactly that one slot registration and verified no `main` or `sidebar.panellist` entry remains. The live Host recomposed the updated plugin with `plugin_manager set_plugin` returning `application: applied`, `warnings: []`.

Session scoping is unchanged by the workflow redesign and was previously verified with a nine-check session-only run:

- the tab opens directly on that conversation's own pstack root; a child conversation maps to its root;
- no run picker, menu, native select, back control, or explore-all action exists;
- different real sessions each render only their own title, project, and work-data; none renders another session's title;
- a non-pstack conversation shows only the dark in-panel empty state with its own id;
- auto-refresh keeps the same session and scope;
- no browser runtime errors occurred.

## Source ZIP inside the TXT hand-off

`npm run package:txt` builds the TXT payload directly as a standard ZIP. It no longer calls `npm pack`, produces a TGZ intermediate, or reads `package.json`'s `files` allowlist. The archive contains every tracked or non-ignored project file, including `scripts/`, `.vscode/launch.json`, tests, documentation and assets; Git metadata, dependencies, `dist/`, `.DS_Store` and ignored outputs stay out.

The real command was run and its output verified after stripping the first four bytes:

- macOS `file` identifies the stripped payload as `Zip archive data, at least v2.0 to extract, compression method=deflate`.
- `unzip -t` reports `No errors detected`; Python `zipfile.ZipFile.testzip()` returns `None`.
- The archive has 60 unique entries, matching `git ls-files --cached --others --exclude-standard`. Every entry's bytes equal the corresponding working-tree file, including scripts, tests, configuration and screenshots. UTF-8 filenames, executable bits and path safety were checked, with no `.git/`, `dist/`, `node_modules/` or `.DS_Store` entries.
- Packaging tests cover header wrapping, rejection of gzip and empty payloads, standard ZIP structure with deflated and stored entries, CRC integrity, UTF-8 names, permissions, and exclusion of generated directories.
- Full Host suite passes **43/43** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.

The independent TGZ launch entry remains available through `npm run package:tgz` and was smoke-tested into a temporary output directory, confirming its gzip header and archive listing still work.

The workflow-board browser run also used only the conversation view with root and real child session ids. Native Desktop screenshot control remained unavailable under the no-approval policy; the actual Client browser harness and live recomposition are the verification surfaces.

## Unique filenames for repeat packaging

`npm run package:tgz` and `npm run package:txt` both append a six-digit random number to the filename: `dsh-pstack-observer-<version>-<random>.tgz` or `.txt`. The shared `writeUniquePackage` helper creates files exclusively. TXT uses `wx`; TGZ packs into a temporary directory, copies with `COPYFILE_EXCL`, and removes the temporary directory. When a random suffix collides with an existing file, the write fails with `EEXIST` and the helper retries with another random suffix.

Verification:

- Running `node scripts/package-txt.mjs --output-dir=...` twice produced `dsh-pstack-observer-0.2.0-755585.txt` and `dsh-pstack-observer-0.2.0-287827.txt`. Both files remained present with the same SHA-256, valid `74 78 74 0A` header, and a 91-file inner ZIP.
- Running `node scripts/package-tgz.mjs --output-dir=...` twice produced `dsh-pstack-observer-0.2.0-389088.tgz` and `dsh-pstack-observer-0.2.0-345709.tgz`. Both files remained present, passed `gzip -t`, and listed the package contents with `tar -tzf`.
- `test/package.test.mjs` covers the six-digit filename pattern and a forced suffix collision, confirming the existing package stays untouched while the new write moves to the next suffix.
- Full Host suite passes **47/47** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.

## Real playbook flow templates in the workflow board

The 24 verified prototypes (22 playbooks, `figure-it-out` fallback, standalone `/interrogate`) are now wired into the actual observer without using synthetic values as runtime evidence.

- Host exports `FLOW_TEMPLATES` from `lib/flow-templates.js`: 24 unique templates and 127 nodes. Every node has a summary, action list, expected evidence shape, and valid principle definitions. `GET /api/pstack-observer/flow-templates` returns the catalog with `ok:true`, `cache-control: no-store`; the Host tests cover route registration and catalog counts.
- `wfBuildTemplateProjection` selects only from observed evidence: successful playbook/fallback reads in the active request, or explicit standalone `interrogate` invocation. A real local mall session with the feature playbook now defaults to the six-node feature template: all six stages show `已观察`; the first stage drawer shows 16 mapped root actions, the architect stage shows an actual `read .../skills/architect/SKILL.md` row with method state `仅查阅文档`, and observed skill/principle states are computed from this request's root and child logs. The template view shows 24 actual feature checks passing, including no horizontal overflow in every drawer.
- All 24 templates were rendered against fixtures derived from the same real session (switching the observed playbook/fallback path or direct skill invocation). Browser audit opened **127 nodes and 127 drawers** across **24 templates**: zero layout/clipping/page-overflow issues, zero browser runtime errors. Standalone `interrogate`, `figure-it-out`, and all 22 playbook IDs selected their own template heading and `Playbook/兜底技能/独立技能` badge.
- The `流程模板 / 实际观测` toggle switches back to the legacy observed graph. In the real feature session, observed mode retains the `end` node and the final delivery summary drawer. With the template route forced to fail, the legacy observed graph renders without a template toggle.
- Synthetic template evidence is separated into a collapsed `模板示例·非本次观测` disclosure. `本次观测` lists only actual root/child tool events assigned by documented heuristics (tool type, expected skill call/doc read, time proximity), counts total matches and shows the latest eight with a clearly labeled “latest N” note. `流程外实际活动` lists unmapped calls and skills; absent mappings show `未观察到` rather than a failure. Principle states distinguish template requirement, read, visible statement, and statement plus mapped action, with the caveat that this is not automated compliance certification.
- Full Host suite passes **45/45** under PATH Node `v22.22.3` and DSH Node `v24.22.3`, including new template-catalog invariant tests. README now includes two real-session screenshots (`workflow-template-runtime-preview.png`, `workflow-template-runtime-drawer-preview.png`) and the full 24-flow/127-node documentation is marked as implemented while clearly labeling the embedded prototype screenshots as synthetic examples.

## Shell playbook detection and figure-it-out fallback

The skin request `/poteto-mode dsh-pstack-observer 增加一个浅色皮肤` read `playbooks/feature.md` through a `bash` command (`cd .../poteto-mode && ... && cat playbooks/feature.md`) instead of the `read` tool. The observer previously recognized only `read`, so it showed the legacy observed graph. `readPathsFromShellCommand` now resolves common shell readers and preceding `cd` commands, and `currentRequestPlaybookHits` recognizes those successful reads as playbook evidence.

When no playbook or standalone skill matches, action requests now select `figure-it-out` with source kind `fallback-default`; the old generic observed graph is no longer the fallback. The explicit `流程模板 / 实际观测` toggle still exposes raw evidence, and catalog request failure retains the same resilience path.

Verification:

- The real skin session now reports `playbooks: [{ name: "feature", count: 1 }]`. In the browser harness it opens the six-node `feature` template by default, shows `Playbook · feature`, names the `feature` hit in the preset line, lists `Playbook 模板 · feature` in the drawer, and reports no runtime errors.
- A variant of that real session with the playbook-reading shell command removed opens the five-node `figure-it-out` template by default. Its badge is `兜底技能 · figure-it-out`, no legacy `end` node renders, and the drawer source reads `未命中 Playbook，使用兜底工作流 · figure-it-out`.
- Routing browser checks pass **17/17**, including the fallback assertion and explicit observed-toggle check. The existing real mall feature regression passes **24/24**; the full 24-template audit still opens **127 nodes and 127 drawers** with zero layout issues and zero browser errors; catalog-failure fallback passes **3/3**.
- Host tests cover shell path detection for `cat`, `sed`, `cd`, output redirection, variables, and the session playbook summary. Full Host suite passes **50/50** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.

## Template selection follows the selected request unit

`currentRequestPlaybookHits` previously always inspected the latest user turn, even when the selected requirement chip was an earlier turn. Every chip therefore kept the latest request's playbook and template. It now accepts the active requirement turn, and `wfBuildModel` passes the selected turn; callers without a selection still use the latest turn.

Verification used the real four-request mall session (`session-f75bae42-03b1-49b7-be5d-0e5b35f84291`) in the browser harness:

- The chips select `#01 feature`, `#02 refactoring`, `#03 feature`, and `#04 visual-parity` in order. Each selection updated the template canvas, heading, `Playbook · <id>` badge, preset summary, and drawer source while marking only the clicked chip selected. Switching back to `#02` restored `refactoring`.
- The switching suite passes **18/18** with zero browser runtime errors.
- Existing checks still pass: shell-read feature and fallback routing **17/17**, real mall feature regression **24/24**, 24-template audit **127 nodes and 127 drawers** with zero issues, catalog-failure fallback **3/3**, and Host tests **50/50** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.

## Delivery summary file previews

Delivery-summary Markdown previously rendered local Markdown images, file links and inline-code paths as inert text. The client now turns those file references into preview buttons and opens a modal backed by `GET /api/pstack-observer/file`. The Host route validates the path, file type, size and symlink status, and requires the exact path to appear in the selected session's visible root or child evidence.

Verification used the real prototype delivery in `session-f75bae42-03b1-49b7-be5d-0e5b35f84291`:

- All **12** local file links in that delivery became preview buttons. Clicking `b-error-desktop.png` loaded the real **1440 × 1000** screenshot into the modal, rendered at **934 × 649** inside a **960 × 760** dialog within the viewport, with the drawer still open. Clicking `README.md` showed its **1,457** visible characters as text. Markdown image syntax decoded the real **390 × 844** `a-mobile.png`, inline-code JSON opened as text, and a missing file showed a readable error.
- Closing with the button or `Esc` dismissed only the preview and kept the drawer open. Repeating the image preview under the daylight skin kept the modal readable and loaded.
- Browser preview checks pass **26/26** with zero runtime errors. Host tests pass **52/52** under PATH Node `v22.22.3` and DSH Node `v24.22.3`, covering content types, byte equality, cache/nosniff headers, path traversal, unsupported types, unreferenced files, symlinks, missing files, oversized text and missing query parameters.
- Calling the real Host handler with the real session and screenshot file returned HTTP 200, `image/png`, **234,975** bytes matching disk SHA-256, `no-store` and `nosniff`; `README.md` returned `text/plain; charset=utf-8` with **2,707** bytes matching disk.
- Existing regressions remain green: request switching **18/18**, routing **17/17**, real feature **24/24**, all-template audit **127 nodes and 127 drawers** with zero issues, and catalog-failure fallback **3/3**.
