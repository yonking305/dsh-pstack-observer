# pstack 观察器 · dsh-pstack-observer

一个只读的 DeepSeek Harness 插件，用全屏 **工作流纵览** 观察当前对话里的 pstack 运行：从哪里开始、经过哪些主干、派发了哪些并行分支、验收证据汇集到了哪里，以及最终工作流是否已经收尾。点击任意节点可以打开抽屉查看具体工具调用、技能与模式、实际验证命令及原因依据。

它在原 `dsh-tsv-viewer` 项目上升级而成，包名、插件 ID、对话标签名、HTTP 路由、工具名和项目目录都已改为 `pstack-observer` / `dsh-pstack-observer`。旧的 TSV 表格与 `tsv_view` 工具已由观察器取代。

![pstack 工作流纵览，使用真实会话投影与真实子代理数据渲染](docs/assets/workbench-preview.png)

## 纵览流程图

打开插件后，深海军蓝的流程图填满整个插件区域。顶部显示当前会话的工作流标题、当前用户请求、运行状态、已运行时间和模式摘要。流程图按从左到右阅读：

- **起点**：当前请求的首条可见用户消息及时间。
- **模式与路由**：显示实际观察到的 `poteto-mode` 激活状态、主会话 `agentPreset`，以及当前请求成功打开过的 playbook。
- **计划与设计**：只有当当前请求实际调用了 `architect` 或 `todo_write` 时才出现，分别显示架构设计或执行计划证据。
- **并行分支**：按当前请求真正派生的子代理生成泳道。每个子代理显示名称、任务标签、preset、运行或收尾状态、工具总数和主要工具。`cordis` 等审查角色使用紫色区分。
- **验收证据**：每个分支内的验证类工具调用组成该分支的证据节点。只有明确的测试、检查、类型检查、构建、lint 等命令才计入。命令运行中、成功或输出含失败标记分别用琥珀、绿色、红色表示；没有观察到验证命令的分支保持虚线待验证。
- **验收汇合**：汇总全部分支的证据动作数量，显示成功、运行中和失败数量。它是证据的汇合，不自动把业务验收判为通过。
- **工作流收尾**：根会话仍在运行时为虚线等待；根会话结束后才显示已收尾，并展示工具错误数与耗时。会话收尾不等于所有验收判据通过。

线条和节点状态使用统一语义。绿色表示已完成或已收尾，琥珀表示运行中或验证中，灰色虚线表示等待或尚无证据，红色表示检测到失败动作。实线箭头表示已经推进的路径，虚线表示仍在等待的路径。较窄视口下流程图在自身容器内横向滚动，不撑破 DSH 页面。

## 节点详情抽屉

点击任意节点会选中并打开右侧详情抽屉。按 `Esc`、点击关闭按钮或点击遮罩可返回总览。

![点击验收证据节点后的真实详情抽屉](docs/assets/workflow-detail-preview.png)

详情按节点类型展示真实投影：

- **身份与上下文**：节点标题、负责代理、preset、状态、开始时间、耗时、上游与下游路径。
- **验证动作与证据**：验收节点列出实际执行的验证命令、时间、耗时、结果与记录的输出摘要。界面会检测输出里的失败标记与 TAP 通过/失败数量，避免把退出状态看似成功但输出含失败的测试显示成绿色通过。这里只展示观察到的证据，不自动判定业务验收通过。
- **具体工具调用**：工作或计划节点列出实际工具调用。展开任意一行可查看记录的输入 JSON 与输出摘要；没有记录到输出时明确显示占位。
- **技能与模式**：工作节点展示该子代理的技能观察，路由节点展示模式与 playbook 技能证据，并区分模式注入、斜杠调用、`skill` 工具和仅文件查阅。
- **为什么走这一步**：根据任务标签、可见输出、验证动作与路由证据生成简短依据。区分「观察证据」与「据证据推断」，不读取隐藏推理。

当前阶段没有新增结构化验收日志协议，因此界面只展示真实观察到的验证动作与输出，不会伪造 AC 判据或自动给出 PASS 结论。`pstack_observe` 只读工具仍可用于查询完整的会话、技能、工具和受限时间线。

## 当前会话作用域

工作台只展示当前对话自己的工作流，不提供跨会话切换：

- 插件的唯一入口是每个对话顶部的 **pstack** 标签，打开后以该对话的 `sessionId` 查询自己的 pstack 工作流。
- 主会话对话直接显示自己的 root 工作流；子代理对话映射到所属 root 并显示该工作流的聚合数据。
- 只有一个工作流可展示，所以没有运行下拉、菜单、切换箭头或「回到当前对话」。顶部只显示当前工作流标题牌，主体是当前会话的纵览流程图；工作台 DOM 中不渲染原生或自定义下拉选择器。
- 顶部不再显示全局「4 次运行」之类的汇总数字。其他会话的标题、项目数据和工作流不会出现在当前工作台。
- 非 pstack 对话只显示被动的深色空状态与当前对话 ID，没有「查看全部运行」按钮，也不会拿其他对话的数据填充模块。
- 需要观察另一个对话时，切换到那个对话并点击它自己的 **pstack** 标签。`pstack_observe` 工具仍然独立提供跨项目查询，但它返回给 agent 的内容不显示在工作台里。

## 使用

**每个对话里的入口。** DSH 的每个对话顶部视图标签栏都有 **pstack**，位置在原有的「对话、轨迹、Git、上下文、编队、Agent Bridge」之后。

1. 在当前对话直接点击顶部的 **pstack** 标签，全屏工作台会打开并自动定位到这个对话自己的 pstack 运行，不需要在运行列表里寻找。
2. 如果当前对话是 pstack 子代理，标签会映射到所属的 root 运行，工作台展示整次运行的数据。
3. 工作台只显示当前对话自己的工作流，显示为可点击的流程图节点，没有运行下拉或跨会话切换按钮，也不显示全局运行数量。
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
