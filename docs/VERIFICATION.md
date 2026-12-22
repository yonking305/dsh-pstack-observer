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

The first screen was rebuilt around the requested blueprint workbench modules while retaining the session explorer below. Only `client.js` changed for the feature; the Host schema, routes, tool, and index stayed the same.

- `node --check client.js` passed. The `/deslop` scan found no debug markers, placeholder tags, broad bypass casts, or unsafe HTML injection.
- The adapted static check verified 239 matching keys per locale, consistent placeholders, all `t()` keys present, 15 button declarations with `type="button"`, no `innerHTML` / `dangerouslySetInnerHTML` / `eval`, and no literal colors outside the scoped workbench palette.
- Adapted render tests passed 36 groups. They cover the old explorer panels plus the new request/verified cards, 22-playbook grouping, category switching, tree nodes, review signals, supporting skills, loading/error/empty states, and English copy.
- Real React 19 in local Chrome, using a real read-only projection of this machine's observer index, passed geometry and interaction checks at 1440, 1366, 1280, 1180, 1024, 900, 768, and 480 px. No element escaped the workbench or overlapped another module; page scroll width equalled viewport width at every tested width.
- At 1440×900 the workbench measured about 1392×721 and the explorer began below the first screen. At 900 px the console moves to a full row, with request and verified cards arranged below it.
- Clicking Bugs changed the pressed category and displayed real observed counts for `bug-fix`, `runtime-forensics`, `trace-forensics`, `perf-issue`, and `hillclimb`. Switching runs updated the request card. Category selection survived automatic refresh.
- Automatic refresh advanced from 4 to 8 fetches without unmounting the timeline. Manual refresh issued `overview?refresh=1` and the selected root detail request. Keyboard Tab focus showed a visible cyan outline. Browser runtime errors were none.
- The screenshot used in the README is `docs/assets/workbench-preview.png`, captured from the actual updated Client with real session data. Temporary harness files live under `/tmp`, not in the package.

Computer Use consent for the running Desktop application timed out under the no-approval policy, so the native window was still not driven or captured directly. The updated local plugin file was recomposed with `plugin_manager set_plugin` returning `application: applied`; exact native-window colors and fonts remain a user spot-check.

The earlier explorer verification still applies to the retained sections: module registration, four cross-project runs, active-root selection, tool expansion, timeline filtering, subagent detail switching, search empty state, and no browser errors.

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
