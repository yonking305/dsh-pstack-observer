# Verification record

Date: 2026-12-21. Running profile: DSH Desktop `desktop`, DSH runtime Node `24.22.3`.

## Automated

| Check | Command | Result |
| --- | --- | --- |
| Backend suite on PATH Node 22.22.3 | `node --test test/*.test.mjs` | 31 pass, 0 fail |
| Backend suite on DSH Node 24.22.3 | `ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" --test test/*.test.mjs` | 31 pass, 0 fail |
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

## Embedded user guide

The guide icon and right-side panel are implemented without changing the guide source. The Host serves the packaged file; the Client loads that text once and renders it in an iframe `srcDoc`.

Host checks now pass 32/32. The plugin registers four effects, three GET routes (`overview`, `session`, `guide`), and the `pstack_observe` tool. The new endpoint test reads the real packaged guide through the handler and verifies status 200, `text/html; charset=utf-8`, `cache-control: no-store`, `x-content-type-options: nosniff`, doctype/title/theme, more than 200 KB of UTF-8 HTML, and no external HTTP stylesheet, script, or image dependency.

Browser verification of the final Client passed 11/11 checks with React 19 and the real guide HTML:

- the hero top-right control is a 32×32 icon-only native `button` with accessible name and tooltip `打开使用指南`, an inline book SVG, `aria-expanded="false"`, and `aria-controls="wf-guide-panel"`;
- clicking opens a labelled modal `dialog` at the workbench's right edge: measured 1040×956 at x=377 in the 1440×1000 viewport, 12 px inset from the workbench. The delayed fetch shows the loading message, the close button receives focus, and exactly one guide request is made;
- once loaded, the iframe title is `pstack 使用指南 · 从原则到验证的现场手册`, language `zh-CN`, heading and 12 chapter TOC entries are present, the guide's desktop sidebar renders at 282 px wide and the main column at 756 px, with no horizontal overflow inside the iframe. The serialized `srcDoc` is about 227 KB of packaged HTML;
- the guide's own inline JavaScript runs inside the panel: clicking its theme toggle changes `data-theme` from `light` to `dark`, updates the label to `日间`, and sets `aria-pressed="true"`;
- Escape closes the panel and returns focus to the guide icon; a scrim click also closes and restores focus;
- reopening uses cached component state, renders the iframe again, and still has only one guide fetch;
- a forced HTTP 500 shows `使用指南加载失败。 · HTTP 500 · 重试`; switching the fixture back to healthy and clicking retry loads the real guide in the same panel;
- at 900 px viewport the panel shrinks to 852 px inside the workbench without document horizontal overflow;
- no browser runtime errors.

`docs/assets/workflow-guide-preview.png` is the actual rendered panel with the guide open over a real-data workflow view.

Regression after adding the guide: core workflow/inspector 14/14, request switching 9/9, and evidence-focused drawer 4/4 still pass. Final static audit reports 428 English and 428 Chinese keys, all 22 `button` occurrences explicitly typed, and no missing CSS classes.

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

The core workflow suite was rerun on final code at 14/14. Request navigation passes 9/9 and real-snapshot branch attribution passes 7/7. Static audit passes with 428 English and 428 Chinese dictionary keys and all 22 buttons explicitly typed `button`; the Host suite is 32/32. Documentation screenshots include `docs/assets/workflow-history-preview.png` for historical selection and `docs/assets/workflow-evidence-preview.png` for the curated evidence drawer.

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

The workflow-board browser run also used only the conversation view with root and real child session ids. Native Desktop screenshot control remained unavailable under the no-approval policy; the actual Client browser harness and live recomposition are the verification surfaces.
