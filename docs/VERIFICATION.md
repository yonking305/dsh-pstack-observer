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

## Full-screen workbench

The workbench is now the only rendered product surface. The previous request-first redesign remains visible inside it, with a run picker and integrated scoped back control replacing the removed lower explorer.

Current changes:

- Removed the entire light-themed body below the workbench: scoped context bar, “Sessions & timeline” heading, six-cell metrics, rail, detail header, agent tabs, skill/tool panels, plan panel, and timeline. No `<header>` is rendered either.
- Removed the `main` and `sidebar.panellist` registrations, so DSH no longer shows a「pstack 观察器」row in the left menu. The conversation tab is the only entry; cross-project run selection stays in the top run picker.
- Removed the page width cap and reduced outer padding. `.pso-page` and `.pso-shell` fill the available plugin viewport height; the dark workbench flexes to fill it. The console uses the remaining height, and Supporting skills anchors to the bottom when vertical room allows.
- The top Your request title becomes a native dark-theme run selector when more than one pstack run exists. It lists all cross-project runs and replaces the removed rail. Choosing another run updates request, plan, review, playbook hits, and verified output.
- In a conversation-scoped tab, choosing another run from the picker enters all-runs mode and shows a compact「回到当前对话」button in the status controls. Going back restores the conversation with no footer below the panel.
- A non-pstack conversation shows a dark in-workbench empty state with its id and「查看全部运行」action. A truly global zero-run index also shows a dark in-panel empty state. Both keep the workbench filling the viewport.
- The Host API, index, tool, and underlying retained component code were not changed for this refinement. Fine-grained per-tool timeline detail remains available through `pstack_observe`.

Final browser verification used the updated Client after removing the sidebar and main registrations, in local Chrome with the fresh real four-run snapshot. Because the harness now mounts only the conversation view, all checks also confirm the workbench works without either removed entry. Fifteen checks passed:

- at 1440×900 the page equals the viewport; the workbench is 1416×880 at x=12, y=10, and no removed legacy section exists in the DOM or visible text;
- the console fills vertically below the request, Verified work stays on the right, and Supporting skills anchors near the bottom of the full-height panel;
- the run picker exposes four real runs and selecting `下单支付和订单发货` updates the request title, project, and observed hits (`figure-it-out`, `feature`);
- at 1440×1100 the workbench stretches to 1080 px high with no page overflow;
- at 1280, 900, and 480 px the workbench fills the available width with zero horizontal overflow; content taller than the viewport scrolls inside the plugin page only;
- a pstack root conversation opens in conversation mode on its own run with no footer; choosing another run shows the compact back button and going back restores the original run;
- a non-pstack conversation shows only the dark in-panel empty state; view-all opens the workbench without leaving the panel and back restores the empty state;
- no browser runtime errors occurred.

Screenshots come from the temporary React 19 harness, not the native Desktop window. The live plugin was recomposed with `plugin_manager set_plugin` returning `application: applied`. As before, native screenshots remain unavailable under the no-approval Computer Use policy.

## Host composer handoff

DSH 0.3.0-rc.3 always renders the conversation composer seat after the active view. Its official custom-view hook `data-conversation-composer-overlay` only makes the composer float above the view; it does not remove it. To hide the bottom task bar, input, and token status while pstack is active, the view's own style element now contains:

- `[data-conversation-content]:has(.pso-page) [data-composer-seat] { display: none !important; }`
- `[data-conversation-content]:has(.pso-page) [data-conversation-scroll] { overflow: hidden !important; scrollbar-gutter: auto !important; }`

The rules are inside the dynamically rendered pstack style tag. They only exist while the pstack conversation view is mounted; switching to Chat or Trajectory unmounts them with the component, so the host composer is untouched on every other tab. The workbench page is also a flex-growing child so it takes all reclaimed height and keeps its own overflow scroller.

Verification used a temporary host DOM transcribed from the installed `ConversationContent.tsx`: a full-height `[data-conversation-content]` containing `[data-conversation-scroll]`, the view area with the actual compiled Client, and a 152 px `[data-composer-seat]` fake footer. Six checks passed at 1440×900:

- with the pstack view mounted, the composer seat computed to `display: none` and measured 0×0;
- the actual page and workbench grew to fill the entire 900 px host instead of the previous 748 px area above the composer: workbench was 1416×880 at x=12, y=10, with its footer still anchored at the bottom;
- the host scroll container computed to `overflow-y: hidden` and `scrollbar-gutter: auto`, with no page overflow and no second gutter;
- the real client reported no runtime errors;
- after unmounting the plugin subtree, its style element was gone and the host composer returned to `display: flex` at 152 px high.

The existing direct conversation-view regressions were rerun unchanged after this CSS change and stayed green: 15/15 full-screen and interaction checks, 9/9 playbook-hit checks, static audit with only `conversation.view` registered, and the Host suite. This is a scoped DOM handoff verified in Chrome, not a native Desktop screenshot. If a future DSH release renames the composer/scroll data attributes, this rule must be updated or the composer will simply remain visible; no backend or data behavior depends on it.

## Per-request playbook hits

`Choose a playbook` now has a catalog of exactly the 22 playbook files installed under `poteto-mode/playbooks`, plus the separate fallback `figure-it-out`. The client catalog was compared with the installed filenames: 22 unique names, exact match, no missing or extra entries.

The panel projects evidence from the latest user turn in the selected root's `timeline`:

- Only a successful (`status === 'ok'`) `read` of `playbooks/<id>.md`, successful `read` of `figure-it-out/SKILL.md`, successful `skill` call named `figure-it-out`, or explicit `/figure-it-out` invocation counts.
- Failed reads, mentions in task descriptions or shell commands, whole-run summary counts, older turns and subagent timelines do not count.
- Hits are deduplicated by entry and ordered by first successful open. Multiple different entries can appear for one request.
- If there is no successful hit yet, the panel shows an empty state and no playbook names from the catalog. The footer still states the 22 + 1 catalog size.
- Bottom `Project playbooks` remains the explicit whole-run aggregate and is not presented as current-request evidence.

Real log findings from this machine:

- The current guide conversation's latest turn had no direct playbook evidence, so the default panel correctly showed the empty state even though the whole-run aggregate contained many historical reads.
- In the `下单支付和订单发货` run, historical turn 15 (user asked to build transactions and learn pstack) successfully opened `figure-it-out/SKILL.md` first, then `poteto-mode/playbooks/feature.md` about 9 seconds later. Both appear in observed order when that turn is treated as current.
- In the `我的模块` run, historical turn 1 successfully opened `bug-fix.md`, then `opening-a-pr.md` about 2 minutes later. This is the nested terminal playbook case and appears as two non-fallback hits.
- The currently latest turns of the four indexed runs had no direct playbook evidence. The normal normative routing in poteto-mode tells the agent to match a task to a playbook and fall back to figure-it-out; a turn can nevertheless record several successful opens through fallback exploration, nested playbooks such as opening-a-pr, reference reading, or re-routing. Reads prove observed opens, not a final hidden routing label.

Browser verification used the actual updated Client and a fresh read-only snapshot of all four real runs. Nine checks passed:

- default newest run showed the empty state with the 22 + 1 catalog description and no unhit names;
- a historical real turn with both fallback and feature evidence showed exactly `figure-it-out` (cyan, fallback tag) then `feature` (amber, playbook tag), with local times and turn 15 / 2 matched;
- the `bug-fix → opening-a-pr` real turn showed exactly those two rows in order;
- a run with only older-turn evidence showed the empty state again;
- two hit rows stayed inside the workbench at 480 px with zero horizontal overflow;
- no browser runtime errors occurred.

For the two historical multi-hit UI cases the temporary harness exposed only that real turn's timeline as the selected detail, so the panel could be exercised as it looked when that turn was current. Recorded timestamps are shown in Asia/Shanghai local time. The nine hit checks were repeated against the final full-screen build using the new top run picker and passed 9/9, including both two-hit cases and the 480 px layout. The static audit passed with 247 matching keys per locale, 14 explicitly typed buttons, and no unsafe HTML injection.

## Chinese title and description refresh

The Simplified Chinese workbench no longer leaves its main module headings in English. Each module now has a Chinese title and a separate descriptive line that explains what the section shows:

- 你的请求 · 当前选中运行的目标与首条用户消息
- 选择流程手册 · 只显示当前请求实际命中的入口
- 计划与委派 · 技能树、最新计划与真实子代理数量
- 审查与验证 · 只展示观察到的统计，不宣称全部通过
  - 质询审查 · interrogate 观察次数
  - 测试校验 · 成功调用、错误调用与子代理收尾情况
  - 指标测量 · 每个回合观察到的工具调用量
- 已验证工作 · 运行真实状态与最后一条可见的助手输出
- 项目流程手册 · 整次运行中观察到的流程手册读取
- 角色模型配置 · 用 setup-pstack 配置各角色模型与推理强度
- 支撑技能 · 与 poteto-mode 一起加载的辅助技能

The hit tag `PLAYBOOK` in the Chinese locale is now `流程手册`; the fallback tag remains `兜底`. Proper names stay intact inside descriptions and nodes: poteto-mode, architect, arena, swarm, interrogate, how, why, unslop, setup-pstack, skill paths, and playbook ids. The English locale remains English. Metric axis labels and the empty-run selector hint were also localized or corrected for the current layout.

Verification: `node --check client.js` passed. The static audit passed with 247 matching keys per locale and 16 explicitly typed buttons. The simulated DSH host regression passed 6/6 with the updated render, including the composer still hidden while this view is mounted and restored on unmount. The fresh Chinese screenshot `docs/assets/workbench-preview.png` was updated from that render and reviewed: all workbench headings and mini-headings are Chinese, each has a description, and the long count text beside 质询审查 fits at 1440 px.

## Custom dropdown controls

The active workbench no longer renders a native `<select>`. The run picker is now a reusable `WbDropdown` component used through the top request bar. It keeps the native white system menu out of the UI and replaces it with a dark blueprint popup rendered inside the workbench.

Design and behavior:

- The trigger is a dark outlined pill with a status dot, the selected run title, and a rotating cyan chevron. Running uses a cyan dot; ended uses a muted dot.
- The menu is a 368 px capped dark glass panel, at most viewport width minus 56 px. It has a cyan section label, a run count, rounded option rows, selected amber border/fill with a check mark in the option marker, hover/active blue highlight, and title + project + status metadata per run.
- While the menu is open, the clipped request bar temporarily releases its `clip-path` and raises its z-index so the popup can overhang the console without being clipped. Workbench outer clipping stays intact.
- Pointer opening/closing, outside `pointerdown`, Escape, Tab, ArrowUp/ArrowDown wrapping, Home/End, Enter/Space selection, and focus return to the trigger are implemented. The trigger exposes `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, and `data-run-id`.
- Motion is limited to a short fade/translate and chevron rotation, disabled under `prefers-reduced-motion`.

Real React 19 browser verification in the simulated DSH host passed 17 checks. The native select count inside the workbench was zero. At 1440 px the menu opened at 368×259, overhanging 231 px below the request bar, remained fully hit-testable above the console, and rendered four options in real overview order: the active root with amber selection and check, then three ended runs with muted status metadata. ArrowDown, End, Home, Enter, Escape, Tab, outside pointer dismissal, mouse option selection and keyboard opening all behaved; selecting the second run updated the request, verified output and hit list; selecting `我的模块` displayed `bug-fix` + `opening-a-pr`. On a non-pstack conversation the menu opened with no false selected option, and choosing a run entered all-runs mode with the compact back control. At 480 px the open menu fit at x=39..407 with zero horizontal overflow or workbench escape. Host composer hiding stayed active while the menu was open. Browser runtime errors: none.

After this refinement the other suites were rerun against the same final client and passed: host composer handoff 6/6, full-screen/run-picker interaction 15/15, per-request playbook hits 9/9, static audit with 247 matching locale keys and 16 explicitly typed buttons. The README preview now shows the custom menu open over the workbench. Screenshots are from the temporary Chrome host harness, not the native Desktop window.

## Guide migration

- Markdown and HTML moved from the lab root to `guide/`.
- Theme source, generator, Markdown checker, HTML checker, browser checker and reports moved with them.
- All generator and checker paths were updated; rebuild, content checks and Chrome checks passed from the new location.
- Historical `.audit` decision logs for the previous documentation run remain in the lab root; product and build sources live in the plugin project.

## Per-conversation view tab

The Client registers only `conversation.view` id `pstack`, order `60`, label `pstack`. The static audit recorded exactly that one slot registration and verified the removed `main` and `sidebar.panellist` entries are absent. The live Host recomposed the updated plugin with `plugin_manager set_plugin` returning `application: applied`, `warnings: []`.

Current full-screen behavior verified in the 15-check browser run:

- a pstack root conversation opens the full-screen workbench directly on its own run; the top title picker shows that run and there is no separate context strip below the panel;
- choosing another run from the picker switches to all-runs mode and exposes the compact back control inside the status utility;
- going back restores the conversation's own run and removes the back control;
- a non-pstack conversation shows a dark in-workbench empty state with its own id and a「查看全部运行」action, without presenting other runs as its data;
- view-all falls back to the cross-project run and going back restores the in-panel empty state;
- no browser runtime or console errors occurred.

Earlier verification also established that child conversations map to their root run, automatic refresh keeps the scoped selection, conversation scope does not overwrite the global last-selected localStorage value, and the tab registration is available in every conversation. Native Desktop screenshot control remained unavailable under the no-approval policy; the live recomposition result plus the actual Client browser harness are the verification surfaces.
