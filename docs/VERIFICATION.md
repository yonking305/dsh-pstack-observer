# Verification record

Date: 2026-12-23. Running profile: DSH Desktop `desktop`, DSH runtime Node `24.22.3`.

## Automated

| Check | Command | Result |
| --- | --- | --- |
| Backend suite on PATH Node 22.22.3 | `node --test test.mjs` | 52 pass, 0 fail |
| Backend suite on DSH Node 24.22.3 | `ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" --test test.mjs` | 52 pass, 0 fail |
| Guide Markdown | `python3 guide/check-markdown.py` | 17/17 pass, exit 0 |
| Guide HTML completeness | `python3 guide/check-html.py` | 20/20 pass, exit 0 |
| Guide in Chrome | `node guide/check-browser.mjs` | 25/25 pass, exit 0 |

The backend suite uses synthetic fixtures only. It covers frame scanning and torn tails, decoding on both Node runtimes, tool and result pairing, skills from four evidence sources, playbooks read through the read tool or shell readers, todos, turns, root and descendant grouping, cross-project aggregation, incremental cache invalidation, HTTP errors, tool output bounds, and the validated file-preview route.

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
- Action units render only the matched or fallback template. The former observed-view toggle and legacy generic graph have been removed. With the template route forced to fail, the board shows the template-unavailable state with no canvas or toggle.
- Synthetic template evidence is separated into a collapsed `模板示例·非本次观测` disclosure. `本次观测` lists only actual root/child tool events assigned by documented heuristics (tool type, expected skill call/doc read, time proximity), counts total matches and shows the latest eight with a clearly labeled “latest N” note. `流程外实际活动` lists unmapped calls and skills; absent mappings show `未观察到` rather than a failure. Principle states distinguish template requirement, read, visible statement, and statement plus mapped action, with the caveat that this is not automated compliance certification.
- Full Host suite passes **45/45** under PATH Node `v22.22.3` and DSH Node `v24.22.3`, including new template-catalog invariant tests. README now includes two real-session screenshots (`workflow-template-runtime-preview.png`, `workflow-template-runtime-drawer-preview.png`) and the full 24-flow/127-node documentation is marked as implemented while clearly labeling the embedded prototype screenshots as synthetic examples.

## Shell playbook detection and figure-it-out fallback

The skin request `/poteto-mode dsh-pstack-observer 增加一个浅色皮肤` read `playbooks/feature.md` through a `bash` command (`cd .../poteto-mode && ... && cat playbooks/feature.md`) instead of the `read` tool. The observer previously recognized only `read`, so the request had no playbook hit. `readPathsFromShellCommand` now resolves common shell readers and preceding `cd` commands, and `currentRequestPlaybookHits` recognizes those successful reads as playbook evidence.

When no playbook or standalone skill matches, action requests select `figure-it-out` with source kind `fallback-default`. Catalog request failure shows the template-unavailable state.

Verification:

- The real skin session now reports `playbooks: [{ name: "feature", count: 1 }]`. In the browser harness it opens the six-node `feature` template by default, shows `Playbook · feature`, names the `feature` hit in the preset line, lists `Playbook 模板 · feature` in the drawer, and reports no runtime errors.
- A variant of that real session with the playbook-reading shell command removed opens the five-node `figure-it-out` template. Its badge is `兜底技能 · figure-it-out`, no generic graph node renders, and the drawer source reads `未命中 Playbook，使用兜底工作流 · figure-it-out`.
- Routing browser checks pass **18/18**, including the fallback assertion and removal of the old observed toggle. The real mall feature template and preset regression passes **26/26**; the full 24-template audit opens **127 nodes and 127 drawers** with zero layout issues and zero browser errors; catalog-failure unavailable-state checks pass **4/4**.
- Host tests cover shell path detection for `cat`, `sed`, `cd`, output redirection, variables, and the session playbook summary. Full Host suite passes **52/52** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.

## Template selection follows the selected request unit

`currentRequestPlaybookHits` previously always inspected the latest user turn, even when the selected requirement chip was an earlier turn. Every chip therefore kept the latest request's playbook and template. It now accepts the active requirement turn, and `wfBuildModel` passes the selected turn; callers without a selection still use the latest turn.

Verification used the real four-request mall session (`session-f75bae42-03b1-49b7-be5d-0e5b35f84291`) in the browser harness:

- The chips select `#01 feature`, `#02 refactoring`, `#03 feature`, and `#04 visual-parity` in order. Each selection updated the template canvas, heading, `Playbook · <id>` badge, preset summary, and drawer source while marking only the clicked chip selected. Switching back to `#02` restored `refactoring`.
- The switching suite passes **18/18** with zero browser runtime errors.
- Existing checks still pass: shell-read feature and fallback routing **18/18**, real mall feature template and preset regression **26/26**, 24-template audit **127 nodes and 127 drawers** with zero issues, catalog-failure unavailable-state checks **4/4**, and Host tests **52/52** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.

## Delivery summary file previews

Delivery-summary Markdown previously rendered local Markdown images, file links and inline-code paths as inert text. The client now turns those file references into preview buttons and opens a modal backed by `GET /api/pstack-observer/file`. The Host route validates the path, file type, size and symlink status, and requires the exact path to appear in the selected session's visible root or child evidence.

Verification used the real prototype delivery in `session-f75bae42-03b1-49b7-be5d-0e5b35f84291`:

- All **12** local file links in that delivery became preview buttons. Clicking `b-error-desktop.png` loaded the real **1440 × 1000** screenshot into the modal, rendered at **934 × 649** inside a **960 × 760** dialog within the viewport, with the drawer still open. Clicking `README.md` showed its **1,457** visible characters as text. Markdown image syntax decoded the real **390 × 844** `a-mobile.png`, inline-code JSON opened as text, and a missing file showed a readable error.
- Closing with the button or `Esc` dismissed only the preview and kept the drawer open. Repeating the image preview under the daylight skin kept the modal readable and loaded.
- Browser preview checks pass **26/26** with zero runtime errors. Host tests pass **52/52** under PATH Node `v22.22.3` and DSH Node `v24.22.3`, covering content types, byte equality, cache/nosniff headers, path traversal, unsupported types, unreferenced files, symlinks, missing files, oversized text and missing query parameters.
- Calling the real Host handler with the real session and screenshot file returned HTTP 200, `image/png`, **234,975** bytes matching disk SHA-256, `no-store` and `nosniff`; `README.md` returned `text/plain; charset=utf-8` with **2,707** bytes matching disk.
- Existing regressions remain green: request switching **18/18**, routing **18/18**, real feature **26/26**, all-template audit **127 nodes and 127 drawers** with zero issues, catalog-failure unavailable state **4/4**, and inquiry discussion **4/4**.

## Verification-node acceptance receipts

Verified 2026-12-25 on a production bundle built from `client.js` and driven in Playwright Chromium 149 against a scratch fixture harness outside the repository.

- The acceptance-receipt browser suite passes **101/101** with zero browser runtime errors. It covers the real `创建小型商城项目` snapshot, synthetic pass/fail/running/insufficient/empty states, a complete verification-system fixture, an independent-review finding fixture, English and Chinese dictionaries, localized action titles, composite title order, original-summary traceability, profile case-chip navigation, evidence and case chip navigation, case expand/collapse, legacy appendix expansion, non-verify node preservation, and all four workbench skins.
- On the real mall snapshot, the `feature` node `真实路径验收` (`tpl-feature-5`) shows **2** evidence groups and **13** real observed cases built from its timeline. **8** cases passed and **5** earlier failed attempts are correctly marked failed instead of inheriting a green shell status hidden by a pipeline: `C-01` startup/native-binding error, `C-02` failed-test marker, `C-09` TypeScript errors, and `C-12`/`C-13` browser self-check failures. The receipt therefore shows `存在失败回执` with header counts `0 / 2 条件有证据` and `8 / 13 案例通过`, not a false clean pass. The failed label deliberately says later passing runs were not proven to cover earlier failures. Toolchain inspection, `git init ... vitest.config.ts`, `npx playwright --version`, and `node -e` probes are excluded from the 13 cases.
- Expanding a case from its evidence or case chip reveals metrics, the real command, call ID, and ANSI-stripped raw output. The first real failed case shows the visible `Startup Error` and missing native binding output; a synthetic pipeline case with visible `exit code 0` but a failed assertion is still red and its terminal exit badge uses the red failure style.
- Raw English tool summaries no longer appear as the main case titles in the Chinese receipt. Real and synthetic commands render Chinese action labels such as `运行自动化测试`, `运行类型检查`, `构建生产包`, `运行浏览器端到端测试`, and ordered composite labels like `运行类型检查 → 运行自动化测试 → 构建生产包`. The shell method reads `终端命令` instead of `bash`, and the original English summary remains visible inside each expanded case as `原始工具说明`. English locale still renders equivalent English action labels and `Terminal command`. The composite screenshot-like fixture yields exactly the four expected Chinese titles in order, with its original summary and command preserved in the expanded row, no horizontal overflow, and no runtime errors.
- The user-facing verification profile adds the blast-radius evidence ladder, four layers and the eight-item pre-completion checklist. On the real mall snapshot the profile reports strength **level 5 / app** with the explicit caveat that failed receipts remain to be checked and it is not an all-clear; behavior layer **failure** (6 passed, 2 failed, 8 total test cases), app layer **observed** (2 real-app cases passed, observed skill `control-ui`), numbers layer **not_applicable**, review layer **not_observed**; checklist: goal `manual`, red-before-green `observed` amber (failure seen first), behaviorCheck `observed` amber, realApp `observed`, numbers `not_applicable`, review `not_observed`, gaps `attention` red, formal `not_observed` risk-based.
- The unit-tests-only synthetic pass fixture stops at **level 4 / test**, marks the real-app layer `not_observed`, and gives the checklist real-app gap “最高停在第4级可执行测试，还缺第5级真实应用运行证据”. The incomplete Interrogate + inconclusive Measure fixture stays **level 0 / none** with numbers layer `gap` and explicit missing fields `runs, range, limiter, errors, work`, review `gap`, and numbers/review checklist gaps. The failed fixture reports strength failed red and behavior layer failure; the running fixture reports in-progress amber; the empty fixture omits the profile so the empty state remains lightweight.
- A complete synthetic verification-system fixture reaches **level 5 / app** with all four layers `observed`: behavior 2 passed/0 failed/2 total; app 1 real-app pass with observed verification skills `control-ui` and `verify-mall`; numbers complete with `faster`, metric `p95 latency`, result `940ms -> 510ms`, runs 7, range `500-530ms`, limiter `JSON parsing`, errors 0, work `1000 items` and no missing fields; review `结构化审查报告：0 项可复现问题` with the independence boundary. Checklist: goal `manual`, red-before-green `not_observed`, behaviorCheck/realApp/numbers/review/gaps `observed`, formal `not_observed`. Clicking its profile case chip `C-02` opened and expanded the supporting real-app case. A review-findings fixture marks review layer/checklist failure red with 1 reproduced finding and keeps strength `none`. English profile labels render naturally with no raw keys or Chinese fallback.
- Synthetic fixtures confirm the distinct states: an all-pass request shows `验证通过`, `2 / 2` conditions and `3 / 3` cases with parsed `52 / 52` test counts; a failing test shows `存在失败回执`; a running command shows `验证进行中`; an incomplete Interrogate report plus inconclusive Measure report shows `证据不足` with `缺少回执` and `结论不足`; and a request with no verification receipt shows `尚无验证回执` without fake code badges or cases. English labels render as `Verification passed` / `Failed receipts observed` with no raw locale-key fallback.
- Verify nodes preserve their original template requirement, observed tool rows, expected evidence, skills, principles, and outside sections inside a collapsed `模板要求与原始工具调用` appendix, and the old generic portfolio disclosure is replaced by the receipt. A non-verify `perf-issue` Measure node keeps the original `WorkflowPortfolioEvidence` disclosure and renders no acceptance receipt.
- All **24** templates still render **127 nodes** and **127 drawers** with **0 issues** and **0 browser errors**. Four-skin checks (`blueprint`, `jade`, `dusk`, `daylight`) keep the receipt at drawer width **540 px** with body `scrollWidth = clientWidth = 502` and no horizontal overflow.
- Catalog-failure state remains `流程模板暂不可用` with no template canvas, legacy end node, or view toggle.
- Host tests pass **52/52** on both PATH Node `v22.22.3` and DSH Node `v24.22.3`.

## Legacy generic workflow removal

The old generic observed graph (`from request to finish`), its `流程模板 / 实际观测` toggle, and its dedicated model builder/components/CSS/locale keys were removed. `WorkflowBoard` now renders a matched or fallback template for every action unit, the discussion view for inquiry-only units, and a template-unavailable state when the catalog request fails. There is no legacy canvas path or compatibility shim.

Verification:

- `client.js` dropped from **8,239** to **7,117** lines. The diff removes the old graph builder, wire/node/inspector components, requirement and evidence drawer sections, dead helpers, dead workflow CSS rules, 178 unused locale keys, and 16 obsolete documentation screenshots. No `pso-wf-*` CSS class is left without a JS caller and both locale dictionaries have zero unused keys.
- Template regression **26/26**: real feature template, all six nodes, every drawer, preset reference with 8 rows and `standard` highlighted, and explicit assertions that no toggle, generic `end` node, legacy wire marker, or `从请求到收尾` wording exists.
- All 24 templates still render **127 nodes and 127 drawers** with zero issues and zero browser runtime errors.
- Request switching remains **18/18**, routing is **18/18**, catalog-failure unavailable state is **4/4**, inquiry-only discussion is **4/4**, and file preview remains **26/26**. Host tests pass **52/52** under PATH Node `v22.22.3` and DSH Node `v24.22.3`.
- The daylight README screenshot was recaptured from the template-only UI; all 35 README image links resolve and the removed legacy screenshots are absent.
