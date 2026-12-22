# pstack 观察器 · dsh-pstack-observer

一个只读的 DeepSeek Harness 插件，用全屏工作台观察 **任意项目** 里的 pstack 运行：当前请求是什么、命中了哪些 playbook、计划和委派树、审查与验证信号，以及已验证产出。它也提供 `pstack_observe` 只读工具查询更细的会话、技能、工具和过程。

它在原 `dsh-tsv-viewer` 项目上升级而成，包名、插件 ID、对话标签名、HTTP 路由、工具名和项目目录都已改为 `pstack-observer` / `dsh-pstack-observer`。旧的 TSV 表格与 `tsv_view` 工具已由观察器取代。

![pstack 工作台首屏，使用真实会话投影渲染](docs/assets/workbench-preview.png)

## 全屏工作台

打开插件后，深海军蓝的 pstack 工作台会填满整个对话区域，是唯一的主界面。原来下方浅色的「当前对话」条、「会话与运行轨迹」标题、六格指标、运行列表、详情面板和时间线都已移除。选中 pstack 标签时，DSH 宿主的底部任务栏、输入框和 token 状态条也会隐藏，腾出的高度全部交给工作台；切回「对话」「轨迹」等其他标签后输入区自动恢复。桌面高度足够时整页无纵向滚动；较窄或较矮时只在插件页内纵向滚动。

![全屏 pstack 工作台，使用真实会话投影渲染](docs/assets/workbench-preview.png)

模块结构仍来自真实观察数据：

- **你的请求**：描述是「当前选中运行的目标与首条用户消息」。显示当前运行的标题、项目，以及主会话第一条真实用户请求的预览。标题位置是深蓝当前工作流标题牌：带运行状态点和当前会话对应的 pstack 工作流标题，不可展开、不会展示其他会话的工作流或全局运行数量。右侧紧凑状态区显示实时索引、更新时间和 4 秒自动刷新提示，并保留手动刷新按钮。宽屏时标题、运行信息、请求预览和状态控制横向排列；较窄时依次换行，手机宽度纵向排列。
- **选择流程手册**：描述是「只显示当前请求实际命中的入口」。目录是 22 个真实 playbook 加 1 个独立兜底 `figure-it-out`。只显示**当前请求**（最新用户轮次）里观察到命中的入口。普通 playbook 用琥珀色行，兜底入口用青色行，显示首次成功打开的本地时间与命中数。没有命中时只显示明确空态，不显示未命中的名字，也不混入其他轮次或子代理的读取。
- **命中的判定与多次命中**：只统计主会话在该轮次里成功完成的直接证据，包括 `read` 打开 `poteto-mode/playbooks/<name>.md`、`read` 打开 `figure-it-out/SKILL.md`、`skill` 调用 `figure-it-out`，以及显式 `/figure-it-out` 调用。同一入口重复读取只列一次，多个入口按首次打开时间排序。一次请求可以出现多个命中，例如 `bug-fix` 末尾继续打开 `opening-a-pr`，或先查看兜底入口再打开具体 playbook。日志不能证明模型最终“只选了哪一个”，所以这里展示实际打开过的证据。
- **计划与委派**：描述是「技能树、最新计划与真实子代理数量」。展示 `poteto-mode → architect → arena / swarm` 的委派树。节点只在对应技能实际被观察到时点亮并显示次数；下面是最新 `todo_write` 计划与真实子代理完成数。
- **审查与验证**：描述是「只展示观察到的统计，不宣称全部通过」。包含带中文标题与说明的「质询审查」「测试校验」「指标测量」：`interrogate` 观察次数、成功与错误工具调用、回合数，以及按回合汇总的工具调用柱状图。`已验证工作` 只有在运行收尾时才显示收尾状态；存在工具错误时标明「有错误待复核」，不把运行中或错误当成验证通过。
- **项目流程手册与角色模型配置**：前者描述整次运行观察到的流程手册读取，与「选择流程手册」的当前请求口径分开；后者用 `setup-pstack` 说明各角色模型与推理强度配置，并显示被观察到的次数，不伪造配置值。
- **支撑技能**：描述是「与 poteto-mode 一起加载的辅助技能」。显示 `how`、`why`、`unslop` 的真实观察次数，使用最多者以琥珀色强调。
- **中文标题口径**：中文界面的模块标题、子标题都使用中文主标题加一句描述。`poteto-mode`、`architect`、`arena`、`swarm`、`interrogate`、`how`、`why`、`unslop`、`setup-pstack` 和 playbook 名称是产品标识，仍保留原名或作为技术说明出现。英文界面仍保持英文。

三栏控制台位于顶部请求模块下方，并占据主要宽度；**已验证工作** 在右侧，用琥珀色箭头与产出对应。宽屏时底部「项目流程手册」与「支撑技能」固定在深色面板底部，使用多出来的高度；窄屏时依内容长度向下排列。

部分原本只在下方探索区可见的细粒度数据，例如逐条工具参数与输出、每个子代理自己的工具分布、完整时间线，仍可通过 `pstack_observe` 只读工具获取。界面本身只保留全屏工作台。

## 当前会话作用域

工作台只展示当前对话自己的工作流，不提供跨会话切换：

- 插件的唯一入口是每个对话顶部的 **pstack** 标签，打开后以该对话的 `sessionId` 查询自己的 pstack 工作流。
- 主会话对话直接显示自己的 root 工作流；子代理对话映射到所属 root 并显示该工作流的聚合数据。
- 只有一个工作流可展示，所以原来的运行下拉、菜单、切换箭头和「回到当前对话」均已移除，标题改为静态工作流牌。工作台 DOM 中不再渲染原生或自定义下拉选择器。
- 顶部不再显示全局「4 次运行」之类的汇总数字。其他会话的标题、项目数据和工作流不会出现在当前工作台。
- 非 pstack 对话只显示被动的深色空状态与当前对话 ID，没有「查看全部运行」按钮，也不会拿其他对话的数据填充模块。
- 需要观察另一个对话时，切换到那个对话并点击它自己的 **pstack** 标签。`pstack_observe` 工具仍然独立提供跨项目查询，但它返回给 agent 的内容不显示在工作台里。

## 使用

**每个对话里的入口。** DSH 的每个对话顶部视图标签栏都有 **pstack**，位置在原有的「对话、轨迹、Git、上下文、编队、Agent Bridge」之后。

1. 在当前对话直接点击顶部的 **pstack** 标签，全屏工作台会打开并自动定位到这个对话自己的 pstack 运行，不需要在运行列表里寻找。
2. 如果当前对话是 pstack 子代理，标签会映射到所属的 root 运行，工作台展示整次运行的数据。
3. 工作台只显示当前对话自己的工作流。顶部是静态工作流标题牌，没有运行下拉或跨会话切换按钮，也不显示全局运行数量。
4. 如果当前对话还没有使用 pstack，工作台内只显示被动的深色空状态与对话 ID，不显示其他对话的数据，也不提供「查看全部运行」。
5. 插件不再向 DSH 左侧菜单添加「pstack 观察器」。入口只在每个对话顶部的 **pstack** 标签里；要看别的工作流，请切换到那个对话的 pstack 标签。观察器只读，不会修改会话、技能、工作区或 pstack 配置。

pstack 标签是观察视图，不提供输入框。需要继续发消息或调用斜杠命令时，切回「对话」标签即可。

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
