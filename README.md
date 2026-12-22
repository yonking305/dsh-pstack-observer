# pstack 观察器 · dsh-pstack-observer

一个只读的 DeepSeek Harness 侧栏插件，用来观察 **任意项目** 里的 pstack 运行：哪个会话正在跑、用了哪些工具和技能、读过哪些 playbook、当前计划是什么、每个子代理做了什么，以及按时间顺序展开的完整过程。

它在原 `dsh-tsv-viewer` 项目上升级而成，包名、插件 ID、侧栏标题、HTTP 路由、工具名和项目目录都已改为 `pstack-observer` / `dsh-pstack-observer`。旧的 TSV 表格与 `tsv_view` 工具已由观察器取代。

![pstack 工作台首屏，使用真实会话投影渲染](docs/assets/workbench-preview.png)

## 工作台首屏

打开插件后，第一屏是深海军蓝的 pstack 工作台。最初的独立标题栏已去掉，**Your request** 现在是工作台最上方的第一个模块；下面的三栏、产出卡和底部模块仍按参考图组织，数字与文案来自真实观察数据：

- **Your request 顶部模块**：当前选中运行的标题、项目，以及主会话第一条真实用户请求的预览。宽屏时标题、运行信息和请求预览横向排列；较窄时预览换到下一行，手机宽度时各元素依次纵向排列。原来的刷新、实时索引状态、运行数、更新时间和 4 秒自动刷新提示收进这个模块右侧的紧凑状态区，不再单独占一行 header。
- **Choose a playbook**：目录是 22 个真实 playbook 加 1 个独立的兜底入口 `figure-it-out`。面板不再按四类铺开，只显示**当前请求**（最新的用户轮次）里观察到命中的入口。普通 playbook 用琥珀色行，兜底入口用青色行，并显示首次成功打开的本地时间与命中数。没有命中时只显示明确的空状态，不把其他轮次或子代理的读取算进来。
- **命中的判定与多次命中**：只统计主会话在该轮次里成功完成的直接证据，包括 `read` 打开 `poteto-mode/playbooks/<name>.md`、`read` 打开 `figure-it-out/SKILL.md`、`skill` 调用 `figure-it-out`，以及显式 `/figure-it-out` 调用。同一入口重复读取只列一次，多个不同入口按首次打开时间排序。一次请求可以出现多个命中，例如 `bug-fix` 末尾继续打开 `opening-a-pr`，或先查看兜底入口再打开具体 playbook。日志不能证明模型心里最终“只选了哪一个”，所以这里展示的是实际打开过的证据。
- **Plan and delegate**：`poteto-mode → architect → arena / swarm` 的委派树。节点只在对应技能实际被观察到时点亮并显示次数；下面是最新 `todo_write` 计划与真实子代理完成数。
- **Review and verify**：`interrogate` 观察次数、成功与错误工具调用、回合数，以及按回合汇总的 Measure 柱状图。`Verified work` 只有在运行收尾时才显示收尾状态；存在工具错误时标明「有错误待复核」，不把运行中或错误当成验证通过。
- **Project playbooks 与 setup-pstack**：前者展示当前运行实际读取到的 playbook；后者说明模型与推理强度按角色配置，并显示 `setup-pstack` 被观察到的次数，不伪造配置值。
- **Supporting skills**：`how`、`why`、`unslop` 的真实观察次数，使用最多者以琥珀色强调。

三栏控制台现在直接位于顶部请求模块下方，并占据主要宽度；**Verified work** 保留在右侧，用琥珀色箭头与产出对应。底部的 **Project playbooks** 仍展示整次运行聚合到的历史读取，与 Choose a playbook 的当前请求口径分开。工作台之下保留原来的「会话与运行轨迹」区域，继续提供跨项目运行列表、子代理标签、技能与工具分布、计划和时间线。工作台使用固定的深色蓝图配色；下方探索区仍跟随 DSH 主题令牌。

## 你会看到什么

- **跨项目运行列表**：从本机 DSH 会话日志中自动发现 pstack 根会话，按最近活动排序，显示项目、时间、状态、工具数、技能数、子代理数。支持按标题、项目、工具名、技能名搜索，以及按项目过滤。
- **实时运行概览**：运行数、项目数、运行中、工具调用、子代理、去重技能数。页面可见时每 4 秒增量刷新，只重读发生变化的会话文件；首次打开会建立内存索引，本机 257 个文件实测约 7 秒，之后增量刷新约 10 至 40 毫秒。
- **主会话与每个子代理**：每个代理显示状态、preset、调用数；点击标签可单独查看该代理自己的技能、工具分布、计划和过程，同时保留整次运行的聚合统计。
- **技能面板**：区分 `pstack` 与外部技能，并标记技能是怎么出现的：模式注入、斜杠调用、`skill` 工具或读取 `SKILL.md` 文件。聚合视图还会显示每个技能被多少个代理使用。
- **工具分布与时间线**：原始工具名、调用次数、错误数；`pstack_*` 工具、技能读取和委派调用有独立标记。时间线按回合展示用户消息、助手可见回复、工具调用、状态和耗时，可展开工具参数与结果预览。
- **最新计划与 playbook**：显示最近一次 `todo_write` 的计划状态，以及读取过的 pstack playbook 名称。
- 完整中英文界面、窄宽度自动重排、键盘可达控件与减少动效支持。

## 使用

**每个对话里的入口。** DSH 的每个对话顶部视图标签栏都有 **pstack**，位置在原有的「对话、轨迹、Git、上下文、编队、Agent Bridge」之后。

1. 在当前对话直接点击顶部的 **pstack** 标签，工作台会打开并自动定位到这个对话自己的 pstack 运行，不需要在运行列表里寻找。
2. 如果当前对话是 pstack 子代理，标签会映射到所属的 root 运行，并在下方选中这个子代理。
3. 如果当前对话还没有使用 pstack，工作台显示明确的空状态，不把其他对话的数据冒充成当前对话；点击「查看全部运行」可临时切到跨项目观察。
4. 在对话标签里点击其他运行会进入全部运行模式，顶部出现「回到当前对话」。这个临时选择不会覆盖侧栏全局观察器记住的上次运行。

**侧栏全局入口。** 也可以打开 DSH 左侧栏，选择 **pstack 观察器**（英文界面为 **pstack observer**），查看跨项目的全部 pstack 运行。

1. 首次进入等待扫描完成。选中任意一次运行，在右侧查看主会话。
2. 点击子代理标签查看它的独立过程；用搜索与项目下拉框缩小运行列表。
3. 时间线默认展示前 240 项，可切换“全部 / 工具 / 对话”，或用“显示更多”继续展开。工具行可展开原始参数与输出预览。
4. 观察器只读。它不会修改会话、技能、工作区或 pstack 配置。

本机 Desktop 已安装为 `dsh-pstack-observer@0.2.0`，旧 `dsh-tsv-viewer` bundle 已移除。迁移到另一台机器时，通过 DSH 插件管理的本地目录安装入口选择本项目目录。

## 给 agent 的只读工具

插件同时注册 `pstack_observe`，让任意会话里的 agent 查询观察结果：

| 参数 | 类型 | 作用 |
|---|---|---|
| `sessionId` | string，可选 | 省略时返回全部 pstack 运行的 Markdown 表；提供时返回该 root 或子代理的详情 |
| `project` | string，可选 | 概览中按项目路径或名称做大小写不敏感的子串过滤 |
| `limit` | integer，可选 | 详情时间线的最大条数，范围 1 至 300，默认 50 |

该工具并发安全、无网络访问。未知 `sessionId` 在工具中返回说明性 Markdown，不抛异常。

## 数据从哪里来

唯一事实来源是本机追加写入的 DSH v4 会话日志：

```text
$DSH_HOME/sessions/<workspace-key>/<session-id>/session.v4.jsonl.zstd
```

- 每个文件是按 zstd 帧拼接的 JSONL。观察器按帧结构扫描边界，忽略正在写入或崩溃留下的不完整尾帧。
- Header 提供 `id`、`cwd`、`createdAt`、`parentSession`、`delegationDepth`、`agentPreset`。子代理是同工作区的兄弟目录，通过 `parentSession` 归属到根运行。
- 只投影观察需要的字段：工具调用、结果状态、可见回复、用户指令、技能观察、playbook、计划、回合与状态。**不发送 reasoning 块、token 流、图片或原始事件行。**
- 对话框文本截断到 1200 字符，工具输入与输出各 1600 字符，工具摘要 180 字符，超过时标记 `clipped`。这些只是预览，不是完整日志导出。
- 索引驻留 Host 内存，按文件 `mtimeMs + size` 缓存；非 pstack 会话只保留 header 与否定分类，不保留转录或投影。重启 DSH 后首次打开会重新建立索引。
- Host 路由只接受 session id 查表，不接受任意文件路径；所有 JSON 响应 `cache-control: no-store`。

更完整的数据形状、路由与选择理由见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。

## pstack 运行如何识别

一个根会话被视为 pstack 运行，当它自己的投影显示以下任一证据：

- 系统消息注入了 `poteto-mode` 或 pstack 相关 `<skill_content>`；
- 实际调用了 `pstack_*` 工具，例如 `pstack_subagent`、`pstack_roles`、`pstack_models`、`pstack_interrupt`；
- 调用了由 `dsh-pstack` 路径加载或属于已知 pstack 命名的技能。

技能观察有四类来源：模式注入、`skill-invocation`、`skill` 工具调用、读取 `SKILL.md` 的 `read` 调用。读取 `poteto-mode/playbooks/<name>.md` 记为对应 playbook。技能分类优先使用加载路径中的 `dsh-pstack` 或 `/pstack/skills/`，没有路径时回退到内置 pstack 技能名集合。

## HTTP 接口

由 Host 注册，供 Client 读取：

| 方法与路径 | 结果 |
|---|---|
| `GET /api/pstack-observer/overview` | `{ok:true,value:SessionOverview}`，首次构建索引，之后用缓存 |
| `GET /api/pstack-observer/overview?refresh=1` | 强制增量 stat 扫描，只解码变化文件 |
| `GET /api/pstack-observer/session?id=<id>` | root 或后代代理的 `AgentInsight`；未知 id 为 404，缺失 id 为 400 |

## 已知边界

- 当前只索引 DSH 的 v4、zstd 压缩会话文件；未来格式版本、旧版迁移文件或其他 harness 的日志不会被解析。
- 状态 `running` 依据未闭合的回合或子代理活动推导。进程异常退出而没有写入 `turn/end` 时，历史会话可能仍显示 running，观察器不修改日志来“修正”它。
- `pstack` 标记表示来源属于 `dsh-pstack` 安装或已知 pstack 名称，包括它随包提供的 `deslop`、`control-ui` 等技能；外部同名技能可能被保守归入 pstack。
- 读取 `SKILL.md` 只证明代理查阅过该技能文件，不等于正式调用；界面用来源标签区分。路径加载证据比静态名称更可靠。
- 工具参数、输出和对话预览可能含用户自己的工作区文本，请只在本机 DSH 页面查看。观察器不发起外部网络请求。

## 使用指南

指南已迁入本项目的 `guide/`：

- [pstack 使用指南（HTML 单文件）](guide/pstack-使用指南.html)
- [pstack 使用指南（Markdown）](guide/pstack-使用指南.md)

重建与校验：

```sh
python3 guide/build.py
python3 guide/check-markdown.py
python3 guide/check-html.py
node guide/check-browser.mjs
```

## 开发与测试

没有构建步骤，插件运行只依赖 Node 内置模块和 React（由 DSH Client 提供）。

```sh
node --test test.mjs
ELECTRON_RUN_AS_NODE=1 "$DSH_NODE_EXECUTABLE" --test test.mjs
```

测试全部使用合成会话夹具，不把真实用户会话写入仓库。当前套件覆盖多帧 zstd 与残缺尾帧、事件投影、技能四类来源、根与多级子代理归属、跨项目聚合、增量缓存只读重解、HTTP 错误与 `pstack_observe` 工具边界。

## 许可证

MIT，见 [LICENSE](LICENSE)。
