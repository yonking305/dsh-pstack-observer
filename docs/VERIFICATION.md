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

The workbench is the only rendered product surface and is entirely scoped to the conversation that owns the active DSH tab.

- Removed the light-themed explorer below the workbench: context strip, metrics, rail, detail header, tabs, panels, and timeline. The side menu registration is gone too; `conversation.view` is the only slot.
- `.pso-page` and `.pso-shell` fill the available plugin viewport height; the dark workbench flexes into it, with Supporting skills anchored at the bottom when room allows.
- The top request module shows a static dark workflow badge for the current conversation's own run. It is not a dropdown and has no cross-session options. Global run counts were removed from the status utility; it now only carries live/stale status, update time, auto-refresh hint, and refresh.
- A pstack root or child conversation renders only that root workflow. A non-pstack conversation renders a passive dark empty state with its own id. There is no「查看全部运行」or「回到当前对话」control and other run titles never appear in the workbench text.
- Host composer hiding and the dark empty states are unchanged.

Current browser verification used the actual updated Client in the simulated DSH host with the fresh four-run snapshot. The dedicated session-only suite passed 9/9:

- at 1440×900 the root conversation rendered only its own title and data as a static badge, with zero picker/menu/option/native-select nodes, zero return controls, and no other run titles or global count text;
- the page measured 1440×900, the workbench 1416×880 at x=12,y=10, host composer stayed hidden, and there was no overflow;
- after an auto-refresh interval fetch count grew from 2 to 4 while title and scope stayed fixed;
- visiting the `下单支付和订单发货` session directly showed only its title/project and `figure-it-out` + `feature` hits;
- visiting `我的模块` showed only its title and `bug-fix` + `opening-a-pr` hits;
- visiting a subagent conversation mapped to its root workflow with no run list;
- visiting a non-pstack conversation showed only the passive empty state and its own id, with zero buttons in the empty panel, static placeholder「当前会话没有工作流」, no other titles, and no global count;
- at 480 px the session-only workbench fit with zero horizontal overflow;
- no browser runtime errors occurred.

The Host suite (31/31), static audit, playbook-hit suite (9/9), and six-check composer handoff suite all passed on this final client. Screenshots come from the temporary React 19 Chrome harness; live plugin recomposition returned `application: applied`.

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

The six-check composer regression was rerun on the final session-only Client and stayed green. The final session-only browser suite passed 9/9, playbook-hit navigation checks passed 9/9, the static audit confirmed only `conversation.view` is registered, and the Host suite passed 31/31. This is a scoped DOM handoff verified in Chrome, not a native Desktop screenshot. If a future DSH release renames the composer/scroll data attributes, this rule must be updated or the composer will simply remain visible; no backend or data behavior depends on it.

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

For the two historical multi-hit UI cases the temporary harness exposed only that real turn's timeline as the selected detail, so the panel could be exercised as it looked when that turn was current. Recorded timestamps are shown in Asia/Shanghai local time. The nine hit checks were rerun against the final session-only build by navigating directly to each real session id; all 9/9 passed, including both two-hit cases and the 480 px layout. The final static audit passed with 241 matching keys per locale and 12 explicitly typed buttons.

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

Verification: `node --check client.js` passed. The static audit passed with 241 matching keys per locale and 12 explicitly typed buttons. The simulated DSH host regression passed 6/6 with the updated render, including the composer still hidden while this view is mounted and restored on unmount. The fresh Chinese screenshot `docs/assets/workbench-preview.png` was updated from that render and reviewed: all workbench headings and mini-headings are Chinese, each has a description, and the long count text beside 质询审查 fits at 1440 px.

## Guide migration

- Markdown and HTML moved from the lab root to `guide/`.
- Theme source, generator, Markdown checker, HTML checker, browser checker and reports moved with them.
- All generator and checker paths were updated; rebuild, content checks and Chrome checks passed from the new location.
- Historical `.audit` decision logs for the previous documentation run remain in the lab root; product and build sources live in the plugin project.

## Per-conversation view tab

The Client registers only `conversation.view` id `pstack`, order `60`, label `pstack`. The static audit captured exactly that one slot registration and verified no `main` or `sidebar.panellist` entry remains. The live Host recomposed the updated plugin with `plugin_manager set_plugin` returning `application: applied`, `warnings: []`.

Current behavior verified in the nine-check session-only run:

- the tab opens the full-screen workbench directly on that conversation's own pstack root; a child conversation maps to its root;
- the workflow title is static; there is no in-workbench dropdown, menu, option, native select, back control, or passive empty-state action;
- different real sessions, visited as their own conversation tabs, each render only their own titles, project names, and playbook hits; none renders another session's title or workflow data;
- a non-pstack conversation shows only the dark in-panel empty state with its own id and no button to inspect other runs;
- auto-refresh keeps the same session and does not change scope;
- no browser runtime or console errors occurred.

Native Desktop screenshot control remained unavailable under the no-approval policy; the actual Client browser harness and live recomposition are the verification surfaces.
