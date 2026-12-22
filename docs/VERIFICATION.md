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
- Live Client slot inventory for `sidebar.panellist` shows occupant `pstack-observer`, id `pstack-observer`, order 30, active.
- All theme tokens used by the Client exist in the live theme or have a live fallback. The only optional tokens are the business accent and two tertiary surface aliases.

## Workbench redesign

The first screen is a blueprint workbench driven by the real observer projection, with the existing session explorer retained below. The Host schema, routes, tool, and index did not change.

The current request-first refinement:

- Removed the separate `WorkbenchHeader`: there is no `<header>`, no large `poteto-mode` title row, and no client badge row in the rendered workbench.
- `Your request` is the first child of the workbench and spans its top edge. At wide widths its heading, run metadata, request preview, and live utility share one row. At 1280 px and below the preview moves to a full-width second row; at 760 px and below the utility and metadata reflow; at 520 px and below every part stacks vertically.
- Refresh, live/stale/scanning status, run count, generated time, and the short auto-refresh hint are retained in the compact utility area inside the request module.
- The console now follows the request bar directly and uses the freed width. `Verified work` remains to its right with the amber output arrow at wide widths, and moves below the console at 760 px and below.
- All playbook, delegation tree, review signals, project strip, setup card, supporting skills, scoped-tab logic, explorer, and timeline component logic is unchanged.

Current verification:

- `node --check client.js` passed. The static audit passed with 242 matching keys per locale, consistent placeholders, all `t()` keys present, 16 button declarations with explicit `type="button"`, no unsafe HTML injection, and no literal colors outside the scoped workbench palette.
- Real React 19 in local Chrome, using the actual updated Client and the real read-only session snapshot, passed 19 checks. The checks assert there is no rendered `<header>` or old title node, `Your request` is the first workbench child, its heading/meta/preview/utility are visible, the request bar spans the top, and the console and verified card follow below.
- At 1440×1000 the workbench measured 1392×699. The request bar was 1348×82 at the top, the console started immediately below at 1114 pixels wide, and the verified card was 210 pixels wide on the right. Everything remained inside the workbench.
- At 1280 px the workbench was 1232×1050 with a 1188×146 request bar, 954-pixel console, and 210-pixel verified card. At 900 px it was 852×1240 with an 808-pixel request bar, 574-pixel console, and 210-pixel verified card. At 480 px the request bar became a 428×284 stacked block, followed by the console and verified card. All tested widths had zero page overflow and no module escaped the workbench.
- Existing conversation-tab behavior stayed green in the same run: root conversation selection, non-pstack empty state, subagent mapping, view-all and return, auto-refresh selection stability, global selection isolation, and no browser runtime errors.
- The README preview `docs/assets/workbench-preview.png` was replaced with the actual new request-first Client render. Temporary harness files live under `/tmp`, not in the package.

Computer Use consent for the running Desktop application timed out under the no-approval policy, so the native window was not driven or captured directly. The updated local plugin file was recomposed with `plugin_manager set_plugin` returning `application: applied`. The earlier explorer verification still applies to the retained sections: module registration, four cross-project runs, active-root selection, tool expansion, timeline filtering, subagent detail switching, search empty state, and no browser errors.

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

For the two historical multi-hit UI cases the temporary harness exposed only that real turn's timeline as the selected detail, so the panel could be exercised as it looked when that turn was current. Recorded timestamps are shown in Asia/Shanghai local time. The existing request-first layout and conversation-tab browser regression also passed 19/19, and the static audit passed. The README preview was refreshed from the fresh snapshot's default current state.

## Guide migration

- Markdown and HTML moved from the lab root to `guide/`.
- Theme source, generator, Markdown checker, HTML checker, browser checker and reports moved with them.
- All generator and checker paths were updated; rebuild, content checks and Chrome checks passed from the new location.
- Historical `.audit` decision logs for the previous documentation run remain in the lab root; product and build sources live in the plugin project.

## Per-conversation view tab

The Client now registers `conversation.view` id `pstack`, order `60`, label `pstack`, alongside `main` and `sidebar.panellist`. The live Host recomposed the updated plugin with `plugin_manager set_plugin` returning `application: applied`, `warnings: []`.

The unchanged updated Client was bundled with React 19 and exercised in local Chrome against the same real session snapshot. Thirteen checks passed:

- registration options are id `pstack`, order `60`, label `pstack`, locale `pstack-observer`;
- the global main observer still opens on the newest run and shows no scoped-context bar;
- a pstack root conversation opens directly on its own run and shows its conversation id in the context bar;
- conversation scope leaves the global last-selected localStorage value untouched;
- after an automatic refresh interval, the scoped tab still shows the same conversation's run and has issued the incremental requests;
- choosing another run from the rail switches to explore-all mode and exposes the back control;
- going back restores the conversation's own run;
- a non-pstack conversation shows the scoped empty state with its own id and a view-all action, and no other run is presented as its data;
- view-all falls back to the global cross-project run list, then back returns to the empty state;
- a subagent conversation maps to its root run, selects the child agent tab, and keeps the child id in the context bar;
- at 900 px the scoped tab has no horizontal overflow;
- no browser runtime or console errors occurred.

The retained workbench regressions also passed: static checks, 36 render groups, and the Host test suite. Native Desktop screenshot control remained unavailable under the no-approval policy; the live slot/recomposition result plus the actual Client browser harness are the verification surfaces.
