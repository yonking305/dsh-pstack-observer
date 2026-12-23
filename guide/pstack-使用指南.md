# pstack 使用指南

> 核对基线：本机 `dsh-pstack 0.6.0` 随包的上游 pstack `0.15.51`，以及 2026-12-21 的 `cursor/plugins` 上游 `main`。数量和名称以此为准。DSH 指 DeepSeek Harness，`dsh-pstack` 是社区移植包，不是 Cursor 或 DeepSeek 的官方发行。文中标为「推断」的做法不是上游承诺。

**先记住一句话。** 用 `/poteto-mode` 起任务，说清目标和可检查的完成标准。需要更高杠杆时，直接点名一个技能，例如 `/architect`、`/interrogate`、`/benchmark-checklist`。不要替它编排全部步骤。

**数量口径。** 提纲写的是「23 个 playbook」。本机 `skills/poteto-mode/playbooks/` 和上游 `main` 都只有 **22 个 playbook 文件**，上游 README 也写 twenty-two。最可能被算作第 23 个的是 `figure-it-out`。它是独立的兜底技能，负责在没有合适 playbook 时先设计一条可审计的工作流，不在 `playbooks/` 目录里。下文按 **22 个 playbook 加 1 个兜底入口**速查，不凑数。

## 目录

1. pstack 是什么
2. 安装与初始化，覆盖 Cursor 之外的 agent
3. 核心用法，22 个 playbook 加 1 个兜底入口
4. 值得单独调用的技能
5. 24 条原则，一套纠偏词汇表
6. 回复与代码的文字风格
7. 子 agent 与并行化
8. 自治与权限边界
9. 验证体系，pstack 的立身之本
10. 典型场景配方
11. 常见坑
12. 版本与资料来源

---

## 一、pstack 是什么

pstack 是 Lauren Tan（poteto）在 Cursor 团队使用并开源的一套 agent 工作流技能。代码在 `cursor/plugins` 仓库的 `pstack/` 目录，许可证是 MIT。它不训练模型，也不替代 Cursor、Claude Code 或 DeepSeek Harness。它把「怎样认真完成一项工程工作」写成 agent 可以读取和执行的 `SKILL.md`、步骤清单、原则、子代理规则和少量脚本。

作者反对把更多代码产出当作目标。README 的原话是，pstack 帮你写得更少，但质量更高。速度来自先深入再并行。一个 agent 的工作能被证明，多个 agent 并行才是加速。没有验证，多开代理只会产出更多待审查的未验证改动。

### 1.1 五个组成部分

| 部分 | 数量 | 作用 |
|---|---:|---|
| `poteto-mode` | 1 个入口技能 | 读任务，选 playbook，把步骤复制进 todo，按步骤路由技能与子代理，组织最终回复 |
| playbook | 22 个 | 某类任务的步骤清单、门禁与交付物。它们不是独立技能，没有 `/bug-fix` 这类斜杠命令 |
| 原则技能 `principle-*` | 24 个 | 简短规则，用来在任务中途精确纠偏。agent 读完整条目后，应说出原则改变了哪一个具体选择 |
| 其他工作技能 | 33 个 | 可单独调用的能力。例如 `architect`、`arena`、`swarm`、`interrogate`、`unslop`、`benchmark-checklist` |
| 子代理定义 | 上游 2 个，DSH 另带 `readonly` | `poteto-agent` 执行实现类委派，`comment-sicko` 审代码注释，`readonly` 做只读研究或裁判 |

入口与元层还有 `poteto-help`、`setup-pstack`。因此 60 个随包技能的构成是 24 个原则技能、3 个入口或元层技能、33 个工作技能。22 个 playbook 不计入这 60 个。DSH 包另外注册了 7 个不属于上游 60 个的技能，见第四节。

### 1.2 一次任务怎么跑

1. 你给目标和可检查的完成标准。比如「重试后用户收到两条通知。先复现，再修复并验证」。
2. `poteto-mode` 匹配一个 playbook，把它的步骤原样抄进 todolist。后续步骤以这张表为骨架。
3. 按步骤需要调用其他技能。跨函数边界先 `architect`，性能数字交给 `benchmark-checklist`，实现委派给 `poteto-agent`，有争议的设计用 `interrogate`。
4. 主线程保留设计、审查、验证和汇总。子代理做可并行的读取、实现或检查。
5. 用真实产物验证。修 bug 要在原来的表面看到复现从失败变为通过。加功能要跑真实用户路径。做性能优化要报告前后数字与限制因素。
6. 按需提交并开 PR，回复给证据、变化、取舍和未决项。

计划不是默认入口。作者认为最好的规格是代码，能跑的原型往往比长计划更有用。跨多个阶段或多个 PR 时，才用 `multi-phase-plan`；没有合适 playbook 的大型跨切面任务，先交给 `figure-it-out` 设计工作流。

### 1.3 它擅长什么，不擅长什么

**擅长。** 给已有代码库修缺陷、加功能、重构、定位性能与运行时问题、做严格审查、搭可重复验证能力，以及把可独立切分的工作并行化。它也提供一套写作和文档清理规则。

**不替你决定产品和权限。** 产品方向、偏好取舍、部署、删除数据、向客户发消息仍需要人。`poteto-mode` 能推动可逆工作，不是绕过审批或沙箱的工具。

**不是自动保证。** 这些技能是写给模型的指令和流程。模型仍可能误读工具或路径。DSH 适配文档明确说，适配能减少误选，不能保证模型永远遵循。证据和复核仍然必要。

---

## 二、安装与初始化，覆盖 Cursor 之外的 agent

先看支持矩阵。上游 pstack 官方只给 Cursor 和 Claude Code 两条路径。DSH 由社区包 `dsh-pstack` 适配。Codex、Gemini CLI、OpenCode 等没有找到 pstack 官方适配或安装命令，只能按 Agent Skills 的发现约定手工移植，并接受能力降级。

| 运行环境 | pstack 支持状态 | 安装入口 | 用户调用名 | 角色模型落点 |
|---|---|---|---|---|
| Cursor | 原生，官方 | `/add-plugin pstack` | `/poteto-mode`、`/setup-pstack` | `~/.cursor/rules/pstack-models.mdc` |
| Claude Code | 官方适配 | `/plugin marketplace add cursor/plugins`，再 `/plugin install pstack@cursor-plugins` | `/pstack:poteto-mode`、`/pstack:setup-pstack` | `~/.claude/rules/pstack-models.md` |
| DeepSeek Harness | 上游没有官方适配，使用社区包 `dsh-pstack 0.6.0` | DSH 插件页，或 `dsh plugin --profile <你的profile> add dsh-pstack` | `/poteto-mode`、`/setup-pstack`、`/poteto-help`，也可用 PStack 技能选择器 | `$DSH_HOME/pstack/models.json` |
| Codex、Gemini CLI、OpenCode | 未发现 pstack 官方适配，自身支持 Agent Skills | 手工移植整套技能并补适配，见 2.4 | 由各工具的技能触发语法决定，不能假定 `/poteto-mode` 可用 | 无 pstack 官方映射 |

### 2.1 Cursor

在 Cursor 聊天框输入，不是 shell：

```text
/add-plugin pstack
```

安装后运行 `/setup-pstack`。它会检测可用模型，询问推理预算，让你确认各角色模型，并写入 `~/.cursor/rules/pstack-models.mdc`。预算档位是 `large`（xhigh）、`medium`（high）、`small`（medium）。不配置时上游默认是代码、散文、判断用 Opus 5.5 xhigh，评审面板与 swarm 使用 high。这些是 Cursor 的模型名和默认值，不是其他 harness 的可用模型。

日常从 `/poteto-mode` 开始。普通 Enter 只把技能附到当前消息。想每轮保持，在 `/` 菜单选 `/poteto-mode` 后按 Mac 的 Option+Enter 或 Windows 的 Alt+Enter，进入 Cursor 的 custom mode。该常开方式用于 Agents Window 和 CLI。

### 2.2 Claude Code

在 Claude Code 会话中执行：

```text
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

Claude Code 给插件命令和 agent 加 `pstack:` 前缀。启动配置用 `/pstack:setup-pstack`，开始任务用 `/pstack:poteto-mode`。它安装的是上游生成的 Claude Code 副本。上游文档 `/pstack/docs/harness/claude-code.md` 是工具名、子代理名和模型名的映射依据，每个会话按它解释技能中的 Cursor 名称。

角色配置写到 `~/.claude/rules/pstack-models.md`，不是 `.mdc`。文件没有 frontmatter，包含注释行、`# budget` 行和每个角色一行。角色行格式是 `<角色名>: <model> <effort>`，例如 `bug-fix: opus xhigh`。Claude Code 的 `model` 只接受它支持的 Claude 模型名。`gemini-*` 等非 Claude slug 应省略模型或用继承父会话，不能原样传给它。`poteto-agent` 定义文件里的 Cursor 模型名也不能直接发给 API。

第三方 marketplace 的自动更新默认关闭。要开启，进入 `/plugin` 的 marketplaces 标签，选 `cursor-plugins`，选择 enable auto-update。手动更新一次用：

```text
claude plugin update pstack@cursor-plugins
```

Claude Code 没有 Cursor 的 Automations、Bugbot、云代理和内置 PR 工具。遇到依赖它们的步骤，技能会写 `Skipped in Claude Code: <step>. <reason>.` 后继续，不算通过。

### 2.3 DeepSeek Harness

`dsh-pstack` 是 leiwang 维护的社区插件。本机包版本 `0.6.0`，内置上游 pstack `0.15.51`。包声明要求 DSH `>=0.3.0-alpha.1`、Node.js `>=24.22.3`。它是独立移植，`setup-pstack` 和若干技能已改写为 DSH 版本，行为以包内副本为准。

**安装。** 在 Web 或 Desktop 打开「插件」页安装 `dsh-pstack`，或在 shell 使用 README 的示例：

```sh
dsh plugin --profile web add dsh-pstack
```

`web` 只是包文档示例中的 profile 名。实际安装要换成你正在用的 profile，例如本机是 `desktop`。`dsh plugin --help` 说明它把参数转交给选定 profile 的 pnpm。安装后新建会话。如果界面要求重启，先重启再验证。本机核对时，PATH 上的 `dsh --version` 显示 `0.2.2-rc.5`，Desktop 应用显示 `2.0.29-next`，两者不是同一个版本口径。优先用插件页安装并以新会话是否加载为准，不要把 CLI 版本号当成 Desktop 运行时版本。

**两个开关。** 在插件页打开「已安装插件」，选择「pstack 工作流」，再打开配置弹窗管理。

| 开关 | 行为 |
|---|---|
| Poteto 工作流 | 每轮把 `poteto-mode` 规则保留在系统提示里，让委派与模型发现使用 pstack 的工具。除内置的极简模式和聊天模式外可用 |
| 智能体团队协作 | 让 `pstack_subagent` 启动的成员出现在共享任务板，可在任务板上跟踪工作。与 Poteto 开关独立 |

当前会话的开关在模型与推理等级菜单里设置。新会话默认值在配置的「通用」页设置。还可为「切换 Poteto 工作流」分配快捷键。配置页的「通用」另有一项限制：开启后，`pstack_subagent` 显式指定的 `provider` 与 `model` 必须是角色模型里配置过的路由。默认关闭。省略两项继承父路由仍然可用。

**配置角色模型。** 有两个入口，写同一个文件。

- GUI：在 pstack 工作流的配置弹窗里打开「角色模型」。为每个角色选提供方、模型、推理强度，保存该行或全部保存。用「调整预算」批量预演和应用档位。恢复继承会删除该角色的配置行。
- 会话内：`/setup-pstack`。它先调用 `pstack_models` 发现路由，用 `pstack_roles` 读取角色名与形状，再读已有 `$DSH_HOME/pstack/models.json`，展示改动并确认，保存后回读核对。DSH 版不会像 Cursor 那样主动询问预算。要改预算预设，用配置页的「调整预算」。

配置文件是 version 2 JSON，默认位于 `$DSH_HOME/pstack/models.json`，未设 `DSH_HOME` 时为 `~/.dsh/pstack/models.json`。`roles` 的键是九个角色名。每个角色的值都是数组。单路由角色是长度 1 的数组，列表角色是有序数组。未配置的角色或显式继承项使用父会话的模型与推理强度。

```json
{
  "version": 2,
  "budget": "medium (high)",
  "roles": {
    "bug-fix": [
      { "kind": "route", "provider": "你的提供方", "model": "你的模型", "effort": "high" }
    ],
    "judgment and prose": [
      { "kind": "inherit", "alias": "inherit-parent" }
    ]
  }
}
```

九个角色是 `feature, refactoring`、`bug-fix`、`perf-issue`、`hillclimb`、`judgment and prose`、`arena runners`、`arena cross-judge pool`、`swarm workers`、`interrogate reviewers`。前五个是单路由，后四个是列表。每次用 `pstack_roles` 查询时，它读取当前 JSON 并给出配置路由、可用 effort、默认 effort 与继承状态。`pstack_models` 只做发现，列出的路由调用时仍可能失败。

**本机快照。** 核对时九个角色全部指向 `deepseek-official / deepseek-flash / high`。这足以运行，但 arena 的多个 runner、cross-judge 和 interrogate 的多个 reviewer 实际都是同一模型。角色槽位数不等于模型多样性。需要独立视角时，按能用的路由配置不同模型。凑不出多厂商裁判时，Arena 允许跳过并说明，不能把同模型的重复当成跨厂商评审。

**DSH 如何映射 Cursor 概念。** 完整表在包内 `dist/pstack/docs/harness/dsh.md`，要点如下。

| Cursor 写法 | DSH 对应 |
|---|---|
| `Task`、`run_in_background` | `pstack_subagent`，一次调用起一个子代理，一条消息里多次调用完成 fan-out。它由插件托管，完成靠通知，不是 background job，不用 `job_output` 等待 |
| `poteto-agent`、`comment-sicko` | `agent_preset` 值，不是 `subagent_type`。`generalPurpose` 映射为 `general`，`readonly` 用只读预设 |
| `resume` | 原生 `send_message`，按 `list_agents` 的名字或 Session id 续；只有永久停止才重新起。`pstack_interrupt` 只请求停止当前回合，不回滚改动 |
| `/loop` | 不存在的 Cursor 命令。DSH 用可用的持续目标、定时任务或后台 watcher。相关可选插件未启用时按跳过说明处理 |
| `/deslop`、`create-skill`、`control-ui`、`control-cli` | DSH 包提供 vendored 的 `deslop`、`writing-for-agents`、`control-ui`、`control-cli` 等。`unslop` 仍只管散文 |
| Cursor 云代理、云 VM | 没有。用本地 worktree 或独立目录、分支隔离。需要云机器本身的步骤跳过 |
| 内置 PR 工具、Bugbot、Automations、Projects | PR 用 `gh`，有 Origin CLI 时按步骤用 `origin pr`。已有 Bugbot 评论按普通 review thread 处理。不能启动或等待 Bugbot、Cursor Automations、持久云 Projects，遇到就写 `Skipped in DeepSeek Harness: <step>. <reason>.` 后继续 |
| 模型规则 `.mdc` | DSH 从不读 `.mdc`。用 `pstack_roles` 与 `models.json` |

被跳过的步骤不是通过。后续若依赖它产出的链接或密钥，要留下占位符并在同一条说明里点名。

**可选配套。** 它们不是 pstack 的前置条件。需要时在配置弹窗的「推荐插件」页或插件页启用：`@deepseek-ai/dsh-experimental-forge-bundle` 提供 worktree 与 PR、检查、diff 面板，GitHub 状态需要已登录的 `gh`；`@deepseek-ai/dsh-experimental-session-search` 搜索同工作目录的历史会话；`@deepseek-ai/dsh-cua-bundle` 做桌面验证；`@deepseek-ai/dsh-experimental-terminal-bundle` 预留持久终端给 CLI 和 TUI 验证；`@deepseek-ai/dsh-experimental-ralph-bundle` 提供每轮新子代理的前台循环。只有明确要求 Ralph 或 fresh-agent 迭代时才用 ralph，不把它当默认自主循环。

### 2.4 Codex、Gemini CLI、OpenCode 与其他 agent

截至 2026-12-21，上游 `pstack/docs/harness/` 只有 `claude-code.md`，没有 Codex、Gemini CLI、OpenCode 的适配或安装文件。DSH 的 `dsh.md` 只存在于社区包。下面区分「目标工具自身的公开能力」和「pstack 官方支持」。前者不等于后者。

| 工具 | 公开的 skills 发现位置 | 显式触发方式 |
|---|---|---|
| Codex | 用户级 `$HOME/.agents/skills`，项目级从当前目录到仓库根的 `.agents/skills` | 用 `/skills` 选择器或 `$` 提及技能。版本更新快，按自己安装版的官方文档核对 |
| Gemini CLI | 用户级 `~/.gemini/skills` 或 `~/.agents/skills`，项目级 `.gemini/skills` 或 `.agents/skills` | 模型调用 `activate_skill`，用户会看到确认提示 |
| OpenCode | 用户级 `~/.config/opencode/skills`，项目级 `.opencode/skills`，也兼容 `.claude/skills` 与 `.agents/skills` | 用 `@skill-id` 提及或由 `skill` 工具加载 |

以上是各工具官方文档在核对日的约定。旧版本可能用别的目录，比如 Codex 曾用 `.codex/skills`。先确认自己装的版本。Gemini CLI 的官方文档横幅还提示部分用户已被迁移到 Antigravity CLI，以你的产品状态为准。

**通用移植法，全部属于推断，没有 pstack 官方支持。**

1. **取上游原始包，不取本机 DSH 改写版。** 从 `cursor/plugins` 的 `pstack/skills/` 取整套目录。DSH 随包的副本已插入 DSH 专属指令，`setup-pstack` 也改成了写 `models.json`。拿它去别的 harness 会误导模型。整套复制还包括 `poteto-mode/playbooks/`、各技能的 `scripts/`、`references/`，以及 `poteto-help` 会引用的 `docs/guide/`。只拿一个 `poteto-mode/SKILL.md` 会断掉大量相对引用。
2. **放到目标工具自动发现的目录。** 例如把每个技能目录原样放到项目 `.agents/skills/<技能名>/` 或用户级目录。保留 `SKILL.md`、附属文件和相对层级。`agents/*.md` 的 Cursor 子代理定义不会被其他工具识别，需要重写为目标的子代理配置，或接受单代理运行。
3. **用自己的适配器替换 Cursor 工具名。** 技能正文大量写 `Task`、`AskQuestion`、子代理字段、`TodoWrite`、`.cursor` 路径、Cursor 模型 slug 与 `/loop`。目标工具需要一份类似 `claude-code.md` 或 `dsh.md` 的映射，告诉模型每个名字在本工具里对应什么，哪些没有就跳过。没有映射时，模型可能调用不存在的 `Task(...)` 或把 Cursor 模型名发给 API。
4. **按目标工具的方式触发。** Cursor 的 `/poteto-mode` 是插件命令，别假定 Codex、Gemini CLI、OpenCode 里也能这样输入。可以用它们的选择器或提及语法，也可以直接要求模型读取随包的 `skills/poteto-mode/SKILL.md` 并照做。`disable-model-invocation: true` 在不同工具里是否被尊重也要实测。
5. **接受降级并做冒烟。** 没有多模型子代理、后台委派、独立裁判或云隔离时，`arena`、`swarm`、`interrogate`、`autopilot` 等会失去核心能力。先只跑一个只读小任务，确认模型读到了规则、没有调用不存在的工具、没有把自述当验证。做不到的能力如实标为缺失，不宣称与 Cursor 等价。

### 2.5 初始化完成的最小验收

- 插件或技能出现在对应工具里。DSH 的插件页能看到「pstack 工作流」，或当前 profile 的依赖含 `dsh-pstack`。Claude Code 用 `/pstack:...` 能识别。
- 新会话能调用帮助与模式。DSH 可先 `/poteto-help`，再 `/setup-pstack`；Claude Code 用带前缀的名字。
- 角色配置已落盘且可回读。Cursor 查 `.mdc` 的角色行与预算。Claude Code 查 `.md`。DSH 让 agent 调 `pstack_roles`，核对 `routes=provider=... model=... reasoning_effort=...` 与选择一致。继承角色应显示 `inherit-parent` 或 `no configured route`。
- 用一个真实但小的任务试运行。比如让 `/poteto-mode` 解释一个函数并说明限制。预期看到 todolist 的第一批条目来自匹配的 playbook，委派走当前 harness 的子代理机制，最终回复带证据。若直接开始写代码，没有步骤表，或调用 Cursor 专属工具，回到安装和适配检查。
- 升级后重做冒烟。DSH 版本配对看 `dsh-pstack` README 的兼容表，本机是 `0.6.0` 对 `0.15.51`。升级可能改变默认值，旧的角色固定值不会自动跟着变，重跑 `/setup-pstack` 或检查角色模型。DSH 旧会话若报 `poteto/mode` 事件相关错误，可用包文档给出的修复入口：在配置弹窗打开「修复」，选择「扫描并修复」，按提示处理后重启。

### 2.6 DSH 的会话预设与 pstack 的模型角色不是一回事

DSH 里有两层经常都被叫作「角色」的东西，选择入口和用途不同。

第一层是 **DSH 会话预设 `agentPreset`**。它写在会话头里，决定这个会话挂载哪套人格、工具和权限组合。工作流观察器写「主会话角色为 `standard`」时，读到的就是这个字段；准确说法应是「主会话预设为 `standard`」。它不是 pstack 的岗位名，也不是 `models.json` 里的模型路由角色。

**DSH 自带预设。** 本机 Desktop `2.0.29-next` 的 Web 组合随包提供五个：

| 预设 ID | 定位 | 工具与用途 |
|---|---|---|
| `standard` | 默认完整编码代理 | 文件读写、Shell、搜索、技能、计划、目标、todo、网页、子代理等工具齐全，适合作为主会话 |
| `chat` | 纯聊天模式 | 只开放网页搜索与抓取，不提供文件与 Shell 工具 |
| `ptc` | Programmatic Tool Calling 模式 | 保留完整任务能力，但工具通过程序化调用入口使用，而不是逐个直接调用 |
| `minimal` | 极简模式 | 只保留文件系统与持久 Shell 等最小能力，没有网页、子代理等完整工具面 |
| `cordis` | DSH 与 Cordis 插件开发模式 | 在完整编码工具之外增加 Cordis、插件管理与技能文件系统等工具，主要面向 DSH 插件开发 |

**pstack 增加的预设。** `dsh-pstack 0.6.0` 另外注册三个会话预设，用于 pstack 自己的委派：

| 预设 ID | 显示名称 | 定位 | 工具与边界 |
|---|---|---|---|
| `poteto-agent` | Implementation agent | 遵循 poteto-mode 纪律完成单个任务的实现代理 | 可写，具备 Shell、文件、搜索、todo、jobs、网页等工具，可在限制深度内继续派发 |
| `comment-sicko` | Comment review | 审查代码注释，报告应删除的注释和需要通过重构消除解释需求的符号 | 文件写与编辑工具关闭，以报告为主。它主要靠人格与工具配置保持只读，不是强制只读沙箱 |
| `readonly` | Read-only research | 只读取证与研究的代理 | 文件写与编辑被关闭，Shell 写入也会被策略拒绝，适合研究、取证与裁判 |

**`general` 不是第八份全局预设。** 它是 `pstack_subagent` 的默认选项，表示子代理加入父代理当前的预设并继承工具。`pstack_subagent` 实际可选的是 `poteto-agent`、`general`、`readonly`、`comment-sicko` 四种；`standard`、`chat`、`ptc`、`minimal`、`cordis` 是 DSH 会话层的预设。本机把 Web 自带的五个与 pstack 增加的三个放在一起，能在会话预设里看到八个 id。其他已安装插件也可能增加预设，最终以当前 DSH 界面里的列表为准。`chat` 与 `minimal` 工具面太窄，不适合运行完整 pstack 工作流。

第二层是 **pstack 模型路由角色**。它只回答「这类任务用哪个提供方、模型和推理强度」，不决定会话挂载什么工具。`pstack_roles` 返回九个配置项：

- `feature, refactoring`（共用同一项实现类配置）
- `bug-fix`
- `perf-issue`
- `hillclimb`
- `judgment and prose`
- `arena runners`
- `arena cross-judge pool`
- `swarm workers`
- `interrogate reviewers`

前五项按单路由使用，后四项是列表角色。它们在 `$DSH_HOME/pstack/models.json` 的 `roles` 里配置，用 `pstack_roles` 回读，不写进 DSH 的 `agentPreset`。本机核对时它们都指向 `deepseek-official / deepseek-flash / high`，这只是当前模型配置快照，不是固定角色定义。

因此，「主会话是 `standard`」和「这次修复按 `bug-fix` 选择模型」可以同时成立：前者决定会话工具，后者决定委派任务的模型路由。核对依据是安装目录里的 `@deepseek-ai/dsh-web-app/presets/*.patch.yml` 与 `dsh-pstack/cordis.patch.yml`，预设名单按本机 Desktop `2.0.29-next` 在 2026-12-23 复核。

---

## 三、核心用法，22 个 playbook 加 1 个兜底入口

playbook 是 `poteto-mode` 内部的步骤清单，不是独立技能。通常你只说任务，例如「这个 PR 有个每 750ms 滚动漂移的 bug，先复现再修复验证」。模式会匹配 `bug-fix`，把步骤抄进 todo。想直接表达意图，也可以用 `poteto-help` 收录的说法，例如 babysit this PR、land the stack、take over this branch、pause safely、run the eval playbook。

只有想覆盖默认选择时才点名具体技能或 playbook。中途换成新任务，说一句 `new task`，避免它把新问题当成上一任务的下一步。只想理解、不许改代码时，明确说 `don't change any code yet`。

### 3.1 速查表

| # | Playbook | 何时用 | 关键动作 | 交付与门禁 |
|---:|---|---|---|---|
| 1 | Investigation (`investigation.md`) | 只读问题，X 怎么工作，两个方案怎么选，are we sure | 追踪涉及的代码，动机问题调用 `why`，给出有依据的解释或取舍表 | 解释或建议，不改代码，不开 PR。若结论指向改动，交回用户重新路由 |
| 2 | Bug fix (`bug-fix.md`) | 行为错了，有可观察缺陷 | 主线程在真实表面复现，用运行时证据二分根因，做证据支持的最小修复，在原表面验证 | 修复与 PR。逐字给出失败复现与修复后通过的输出。失败复现应早于修复进入历史。单元测试不能代替原表面验证 |
| 3 | Perf issue (`perf-issue.md`) | 一次性的、可测量的性能问题 | 取基线 trace，定位已测得的瓶颈，按从便宜到贵的手段修，再取修复后 trace 对比 | 前后数字、差值、artifact 路径、PR。基线和新数字都过 `benchmark-checklist` |
| 4 | Hillclimb (`hillclimb.md`) | 对一个指标持续迭代到预定目标 | 先冻结并校准测量工具，写目标与最少尝试次数。一次只测一个假设，保留超过噪声且回归门通过的改动，否则回滚 | 目标、基线、最终值、迭代统计、`decision.tsv`、PR。每个接受的改动一个 commit。不得为达标放宽谓词 |
| 5 | Runtime forensics (`runtime-forensics.md`) | 活进程正在泄漏、空转、闪烁或卡顿 | 对活进程取 profile、heap 或 trace，缩小到关键证据，必要时插探针确认机制，再映射到源码 | 带引用的诊断和 artifact。默认只诊断不修，无 PR。原因明确后交回 Bug fix 或 Perf issue |
| 6 | Trace forensics (`trace-forensics.md`) | 手里已有 cpuprofile、trace、spindump 或 heap snapshot | 读取已捕获的固定文件，整理成可查询形状，找出热点帧或 retainer chain，归因到源码 | 诊断受 artifact 限制。没有配对捕获确认时只能称最强假设。默认不修，无 PR |
| 7 | Feature (`feature.md`) | 新增行为或改变行为 | 追踪受影响系统，用 `architect` 定数据形状，写吞吐检查点，委派实现，在真实表面验证 | 功能与 PR。主线程拥有设计、审查、验证。实现有多种合法形状时按技能要求走 `arena` |
| 8 | Refactoring (`refactoring.md`) | 只改结构，不改可观察行为，范围聚焦到中等规模 | 先用测试、快照或等价工具钉住当前行为，说出缺失结构，先减后加，小步迁移并验证 | 行为等价的证据、读者负担的变化、PR。无新行为。类型检查和 lint 不是行为契约。大型跨切面结构工作走 `figure-it-out` |
| 9 | Prototype (`prototype.md`) | 一个能用运行回答的设计、布局、交互、时序或方法问题 | 在隔离 scratch 目录做一次性原型，备选放同一 switcher，用截图、计时或输出观察后推荐 | 变体、观察证据、取舍、推荐、scratch 路径。原型是要丢弃的仪器，不进生产代码，通常无测试无抽象 |
| 10 | Visual parity (`visual-parity.md`) | 两套实现要求像素级一致 | 改动前先建截图基线，一次迁一个组件，对基线做图像 diff，非零即失败 | 每组件 diff 结果、基线位置、PR。无基线不许宣称 parity，不改基线或 harness 来凑零差 |
| 11 | Authoring a skill (`authoring-a-skill.md`) | 编写或修改 `SKILL.md` | 用 `writing-for-agents` 或对应工具，校验 frontmatter 与引用，写结构测试，按需评审 | 技能、设计决策、校验说明、PR。只做一次普通任务不要为了它新建技能 |
| 12 | Eval (`eval.md`) | 判断技能或提示改动是否真的改变 agent 行为 | 预注册对照、检查与阈值，盲法与消毒目录，跑候选，确定性检查优先，再用不知情的裁判或人工比较 | 候选记录、评分、是否提升或回退的建议。不是功能验收，也不是性能基准 |
| 13 | Babysit (`babysit.md`) | 已有 PR 或 PR 栈要盯到 merge-ready | 先声明模式：`drive` 循环到可合并，`threads-only` 只处理 review 线程，`check` 一次报告。顺序是冲突、线程、CI | merge-ready 状态或状态报告。从不 merge，不 rebase，不 retarget，不 force-push。冲突或过期 base 报告给 owner 处理 |
| 14 | Shipping (`shipping.md`) | 用户明确要求把已验证的 PR 栈落地 | 每个 PR 由没写这段代码的独立验证者实跑并给 PASS、PASS+NOTES 或 FAIL。只合从栈底连续的已验证段，自底向上一次合一个，合后回读 | 合入结果、每 PR 的 verdict 与出具者、ceiling、停止原因。需明确落地授权，绿 CI 或机器人批准不是 verdict |
| 15 | Autonomous run (`autonomous-run.md`) | 用户离开或明确说别停，要把可检验目标驱到完成 | 先写可检验退出谓词，选唤醒机制，每轮最小改动、验证、保留或回滚，记录决策，平台期换方法 | 退出条件、迭代数、落地与丢弃、最终谓词状态。不为宣布胜利放宽完成标准 |
| 16 | Autopilot-full (`autopilot-full.md`) | 一个明确队列或 PR 集合，授权从构建到合并全自动 | 每 PR 一个 owner，从 trunk 并行构建，code-ready 后由独立 swarm 验证，root 审计回执与门禁，owner 在通过后合并 | 队列各 PR 的状态、verdict、合并结果、countersign、未决 gate。授权只覆盖队列，operator gate 最优先，不得绕过强制审批 |
| 17 | Autopilot-stack (`autopilot-stack.md`) | 同上，但只做到已验证，不合入 | 沿用 Autopilot-full 的 owner、独立验证与审计，到 verified 且 green 就停 | 每个 PR 的 verdict 与可落地清单，交 operator。只有确实建立在另一 PR 上时才堆栈，之后无明确 go 不再 push |
| 18 | Session pickup (`session-pickup.md`) | 接手或恢复前一个代理的在途工作 | 读旧 transcript、决策记录、分支和工作树，重建已完成与待办，确定恢复点，把剩余工作重新路由 | 停点、继承与重做情况、恢复点、结果。旧报告是输入，但继承的通过声明要在真实产物上复核 |
| 19 | Pause safely (`pause-safely.md`) | 用户明确说暂停，或上下文将压缩、即将重启离线 | 停在原子步骤边界，不为暂停新开 PR 或 push，把未提交改动做成清晰的 `wip:` commit，写上下文外的恢复说明 | 循环位置、磁盘状态与路径、commit、树是否干净、恢复第一步。它是暂停不是最终报告。用户说去睡但继续做时不触发 |
| 20 | Multi-phase plan (`multi-phase-plan.md`) | 工作横跨多个阶段或多个堆叠 PR，要先评审计划 | 开放问题先用原型回答。写计划文件，含落地顺序、依赖图、每 PR 可碰文件、一个改动、可见结果及 unit、live、perf 三类验证框 | 计划路径、PR 依赖、需人工 review 的集合、未证明事项。计划是交付物，不实现，交回后停，等 operator 明确 go |
| 21 | Worktree cleanup (`worktree-cleanup.md`) | 磁盘吃紧，worktree 或模拟器堆积 | 先记录 `df`，跑审计脚本按大小、年龄、合并状态、未提交状态与最近使用分桶，核对 pinned 或活跃会话，逐个确认后清理 | 清理前后空间、清理清单、每个保留项一行原因。删除用户状态且没有代码评审兜底，`wip` 与使用中的工作要暂停等决定 |
| 22 | Opening a PR (`opening-a-pr.md`) | 代码或技能交付的最后一步，不单独作任务入口 | 在独立工作树从 trunk 整理小的有序 commit，提交前清理 diff，写符合规范的标题与简报式正文 | ready PR，不建 draft。标题用 `type(scope): subject`，正文最多 40 行，按 Why、What changed、Scope、Tradeoffs、Blast Radius、Verification 排列，空的删，长证据放文件或评论并链接。不自动开始 babysit |

### 3.2 谁调用 `opening-a-pr`

文件自称在每个其他 playbook 末尾调用，逐文件看并非字面成立。Bug fix、Perf issue、Hillclimb、Feature、Refactoring、Visual parity、Authoring a skill 显式调用它；Autopilot-full 与 Autopilot-stack 经每个 owner 间接使用。Investigation、两类 forensics、Prototype、Eval、Babysit、Shipping、Autonomous run、Session pickup、Pause safely、Multi-phase plan、Worktree cleanup 不会调用它。只读诊断、丢弃型原型、计划、PR 运维和磁盘清理本来就不应顺手开一个新 PR。

### 3.3 没有合适 playbook 时，用 `figure-it-out`

大型迁移、跨多个系统的大改动、无人值守数小时、或者没有更窄 playbook 匹配的任务，会路由到独立技能 `figure-it-out`。它先交付一条可审计的工作流，不直接开写。

- 把完成写成可证伪的谓词，量化范围，按风险和不可逆程度选择检查强度。
- 先搭验证工具、记录旧行为基线，再拆原子单元，最不确定的风险先做。
- 每个单元是一个实验。假设、最小改动、在真实产物上测量，前进才保留，否则回滚。结论用 VERIFIED、NOT VERIFIED、INCONCLUSIVE，未决不算通过。
- 用 `show-me-your-work` 记决策，最后对整体验证，把重复纠正变成检查、lint 或脚本。

它不是第 23 个 playbook，但应作为第 23 条常用路由来记。有更窄的 playbook 就用那个，别对琐碎任务上这套重流程。

### 3.4 最容易选错的几组

- **Perf issue 对 Hillclimb。** 一次测量、一次修复、一个 PR 是 Perf issue。对一个指标反复假设、反复测量、逐步保留赢家并冲击预定目标是 Hillclimb。
- **Runtime forensics 对 Trace forensics。** 前者对活进程抓信号并可插探针证明机制。后者只读已有捕获文件，结论受文件限制。两者默认都只诊断。
- **Investigation 对 `/how`、`/why`。** Investigation 是只读调研 playbook，可调用 `why`。`how` 解释当前机制与位置，`why` 从提交和 PR 记录回答动机。它们是技能，不能混算成 playbook。
- **Prototype 对 Arena。** Prototype 在 scratch 做粗糙一次性草图，产出是设计决定。Arena 对同一个非平凡产物并行做多个候选，按 rubric 打分，选底座再嫁接，产出可用的综合产物。
- **Babysit 对 Shipping 对 Autopilot。** Babysit 只把 PR 带到可合并，不合并。Shipping 在明确授权下合入已验证的连续栈段。Autopilot-full 从建到合管理队列，Autopilot-stack 只到验证完成。
- **Pause safely 对 Session pickup。** 前者显式停止并写恢复点，后者接手已有工作并从恢复点继续。说「我去睡了，继续做」是 Autonomous run 的语言，不是暂停。

---

## 四、值得单独调用的技能

熟练使用 pstack 的分水岭，是知道什么时候不该只说「帮我看看」，而该点名一个技能。playbook 管一整类任务的节奏，技能管一种具体能力。

### 4.1 技能地图

本机上游 60 个技能目录分三层。24 个是原则技能，下一节专讲。其余 36 个如下。

| 类别 | 数量 | 技能 |
|---|---:|---|
| 入口与元层 | 3 | `poteto-mode`、`poteto-help`、`setup-pstack` |
| 理解、学习与上下文恢复 | 6 | `how`、`why`、`teach`、`recall`、`ketchup`、`ketchup-video` |
| 目标澄清与表达 | 4 | `in-your-own-words`、`sharpen`、`reframe`、`bro` |
| 设计、并行与审查 | 6 | `architect`、`arena`、`swarm`、`interrogate`、`blast-radius`、`figure-it-out` |
| 构建与清理 | 5 | `tdd`、`unslop`、`technical-writing`、`no-comments`、`typescript-best-practices` |
| 验证与证据 | 7 | `benchmark-checklist`、`create-verification-skill`、`maintain-verification-skill`、`create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart`、`show-me-your-work` |
| 自我改进与维护 | 4 | `reflect`、`correct`、`automate-me`、`no-prose` |
| 特殊情境 | 1 | `make-bot-ui` |

DSH 包另外注册 7 个。5 个来自 vendored：`deslop`、`control-ui`、`control-cli`、`domain-modeling`、`writing-for-agents`；2 个是作者补充：`docs-drift`、`setup-project-docs`。README 命令表里的 `/docs-drift` 与额外技能表里的 `deslop` 属于这 7 个，不是上游 pstack 60 个技能之一。上游文档把 `/deslop`、`control-ui`、`control-cli` 归到 `cursor-team-kit`，DSH 已把所需副本随包提供。

调用机制也影响用法。上游 60 个技能里，59 个带 `disable-model-invocation: true`，唯一没有的是 `setup-pstack`。DSH 另加的 7 个里只有 `setup-project-docs` 带该字段，`deslop`、`control-ui`、`control-cli`、`domain-modeling`、`writing-for-agents`、`docs-drift` 这 6 个没有，仍可能被模型自动选中。对上游 60 个而言，模型通常不会自行从目录里挑，而是由用户用 `/名字` 手势或 PStack 技能选择器注入，或由正在运行的模式读取其 `SKILL.md`。README 明确写只在用户输入时运行的只有四个：`poteto-help`、`in-your-own-words`、`sharpen`、`reframe`。不要把「需手动调用」与「只允许手动」混为一谈。也不是 60 个技能都会被 `poteto-mode` 自动调用，自动使用的主要是 `architect`、`arena`、`swarm`、`interrogate`、`unslop`、`technical-writing`、`tdd`（有条件）、`benchmark-checklist`、`why`、`no-comments`、`show-me-your-work` 等，其余很多是手动工具。

### 4.2 先掌握这 15 个

按学习顺序排列。每个都能直接改变一次任务的质量。

| 顺序 | 技能 | 解决什么问题，产出什么 | 单独调用要点 |
|---:|---|---|---|
| 1 | `setup-pstack` | 把角色、模型、推理强度配对。角色错配会让后续所有委派质量失真 | 首次使用或升级后重跑。DSH 写 `models.json` 并用 `pstack_roles` 回读 |
| 2 | `poteto-help` | 不知道用哪个技能、哪个 playbook、哪条原则时，它给出解释、出处和一段可发送的提示 | `/poteto-help which skill should i use to review this branch?`。它不替你开工 |
| 3 | `sharpen` | 把提示改深而不是改长。先问顶尖专家会做什么、从什么原始材料开始、用什么方法、什么外部证据能证明对 | 发出 `/sharpen 你的原始提示`，把改写后的提示再交给 `/poteto-mode`。可实验决定的让 agent 先原型，产品偏好留给你 |
| 4 | `how` | 解释一个子系统现在怎么运行、类型与所有权在哪、调用流程是什么 | 改不熟的代码前先用。只读，不起草修复 |
| 5 | `why` | 从引入目标的 commit、PR 讨论和后续改动中找设计动机 | 问阈值、回归、为什么不能删。引用作者原话，推断标为推断，记录没答的就说没答 |
| 6 | `teach` | 把 `how` 的机制和 `why` 的原因合成你能真正理解的解释，复杂处逐张图增加 | `/teach me how this PR changes retries. convince me it fixes the cause and not the symptom.` 不是摘要，不改代码 |
| 7 | `architect` | 写代码前追踪涉及的系统，草拟两种不同形状，选一个每个状态有单一所有者、每件事一种做法、调用者要知道最少的设计 | 跨函数边界、改公共 API、重复 workaround 时用。大或有争议时它会转 `arena`。只想先审设计就说 `let me review before proceeding` |
| 8 | `arena` | 同一个设计或代码 brief 并行多个候选，按 3 到 6 条 rubric 评分，异厂商裁判只给建议，主线程读完全部候选后选底座并手工嫁接优点 | 决定重要且难回退时用，如缓存键格式、公共协议、算法形状。贵，要求至少两个 runner，且需要各自隔离的输出位置 |
| 9 | `swarm` | 多个独立切片并行处理，或按预先声明的规则赛跑，每个 worker 报 PASS、ISSUES 或 BLOCKED，最后汇总一份报告 | 用于覆盖矩阵、按包运行检查、按 feature map 实跑验证。缺证据的报告丢弃并重派一次，仍缺记 gap，gap 不算通过 |
| 10 | `interrogate` | 让多个对抗者尝试打破一个改动或设计。每条 finding 必须用真实运行证明，主线程重跑命令后才保留 | `/interrogate review this PR` 或指定整个分支。只报告 Intent、Findings、Dropped，不修代码。风格、命名、纯未来风险不收 |
| 11 | `tdd` | bug 有便宜清晰的本地测试路径时，先写能因正确原因失败的回归测试，再写最小修复让它通过 | 条件性使用。测试路径昂贵、集成重、不稳定或不清楚时，改用最接近的可执行检查，不加坏测试 |
| 12 | `benchmark-checklist` | 报告或相信性能数字前，用七个问题审查：限制因素、两边是否调优、是否越过物理上限、错误计数、重复与离散、端到端重要性、工作是否真发生在计时区 | 产出 faster、slower、no measurable difference 或 inconclusive。后两个不能写成提升。说不出 limiter 或某边未调优时只能 inconclusive |
| 13 | `unslop` | 去掉文字里的 AI 腔、空话、套话、机械格式，同时保留原意和语气 | 回复、README 改动、PR 文案都能用。只管文字，不管代码 |
| 14 | `technical-writing` | 按文档类型组织内容，再让句子对疲惫的工程师一次可读 | 写 README、迁移指南、RFC、PR 描述、commit 前用。先选教程、操作指南、参考或解释四种模式之一，再套 unslop |
| 15 | `create-verification-skill` | 给项目生成一个像用户一样启动、驱动、观察真实 app 的本地验证技能与 feature map，并先实跑证明它能用 | 项目缺少脚本化真实行为验证时用。这是作者认为回报最高的基础设施投资，让 agent 能自己验货 |

### 4.3 候补五强与专项工具

**`recall`。** 从你自己的近期聊天历史、共享记录与当前 git 状态重建一件事的当前状态。输出 Capsule、Threads、Problems、Next move。适合新开会话继续旧主题，不是恢复某个具体 transcript，那是 Session pickup playbook。

**`ketchup`。** 只总结本聊天自你上一条消息后发生了什么，以及每一件等你拍板的事。每个待决项带选择、证据、风险和推荐 pick，目标是只看回复就能决定。`ketchup-video` 做同内容的字幕短视频，但 DSH 不提供视频渲染，需要自备渲染工具链，标准界面只把视频显示为文件卡片。

**`blast-radius`。** 针对看起来小但你不放心的 diff，找出「它之所以安全」的一两个事实，并运行真实代码证明。输出 What it does、The one fact it's safe because of、Risks、Cleared、Before you merge。它关注 diff 外的破坏，`interrogate` 审 diff 内的缺陷。

**`no-comments`。** 让只读的 `comment-sicko` 先审代码注释，报告删除目标与应重构的符号，再在根因处修被接受的项。它保留法律头、外部约束说明、公开 API 文档和确有必要的链接。不是一味删注释。DSH 里它是行为性只读预设，不是强制只读沙箱，仍应在任务里写明边界。

**`show-me-your-work`。** 给长时间或无人值守工作留一份追加只写的 TSV 决策日志，每行含时间、阶段、决策、原因、可解析的证据指针和结果。结束时审计日志与 transcript，并让另一厂商的模型评审。它记录和审计诚实性，不等于产品验证本身。

**验证进阶。** `create-formal-verification-skill` 针对并发、重试、状态机、解析器、unsafe 代码等测试很少到达的高代价属性，选合适的模型检查器、代码级验证器或证明助手，生成项目本地检查。`maintain-formal-verification-skill` 在代码变化后判断验证是仍同步、需更新、发现 bug 还是阻塞。`statechart` 会运行 TLC 或 Lean 审计，再画状态图、未证缺口或最短反例路径。图本身是呈现，Lean 图不替代独立构建或公理检查。`maintain-verification-skill` 定期用源码波加 live pass 维护行为验证技能，只改验证资产，不改产品代码。

**让系统少犯错。** `/reflect` 从一次会话提炼未来仍成立的教训，提出对现有技能的修改，等你批准。`/correct` 找这个仓库里 agent 反复犯的错误类，同一类至少出现两次，然后在架构、类型、lint、测试、文档中最高效的层级修，每个新检查要在旧错误上真的失败。`/automate-me` 挖掘你的工作习惯，生成你自己的 `<name>-mode` 技能。`/no-prose` 审计给 agent 看的 markdown，能编码成类型、lint、测试的规则先编码，幸存文字用盲法消融决定去留。

**按需单点。** `typescript-best-practices` 提供 TypeScript 的详细类型规则，虽有 `paths` 元数据但仍是手动技能，读写 TS 时主动点名。`in-your-own-words` 只让 agent 复述它理解的目标，适合长而乱的需求。`reframe` 从项目出发教你有用的领域术语，再用术语重写问题描述。`bro` 把上一条回复用大白话再说一遍。`figure-it-out` 前文已讲。`make-bot-ui` 依赖 Cursor routines、webhook、外部 bot 与密钥交接，DSH 没有这些能力，基本不能按原文使用。

### 4.4 容易混淆的技能对

- **`how`、`why`、`teach`、`recall`、`ketchup`。** `how` 讲现在的机制，`why` 讲历史动机，`teach` 把两者合成教学，`recall` 从自己的长期记录重建工作状态，`ketchup` 只报告本聊天自你上条消息后的进展与等你决定的事。
- **`arena`、`swarm`、`interrogate`、`blast-radius`。** Arena 做同一产物的多候选并综合，Swarm 做独立切片或赛跑并汇总，Interrogate 对抗找可复现缺陷，Blast-radius 为小 diff 证明 diff 外的安全事实。
- **`reflect`、`correct`、`automate-me`、`no-prose`。** Reflect 改技能库，要批准；correct 改仓库里让错误难再发生的结构；automate-me 固化你的个人工作风格；no-prose 删减 agent 面向的说明文字，先编码再淘汰散文。
- **`unslop`、`deslop`、`no-comments`、`no-prose`、`technical-writing`。** 下一节和第六节给出边界。

---

## 五、24 条原则，一套纠偏词汇表

原则通常不用单独调用。最有效的用法是用名字把 agent 拉回某条它已经读过的规则：在任务中途看到偏差时点名，并说清你希望它改变哪个选择。需要时仍可用 `/principle-<name>` 直接加载一条，例如 `/principle-attack-the-premise`。`poteto-mode` 也要求 agent 在回复里点名影响了决策的原则，并说明它改变了什么。只报名字不算应用。agent 只应引用本次会话读过完整条目的原则。

分组与数量：核心 10 条，架构 6 条，验证 5 条，委派 2 条，元原则 1 条。技能 id 是 `principle-` 加标题的 kebab-case，第 19 条例外，id 是 `principle-sequence-verifiable-units`。

### 5.1 Core，核心 10 条

| # | 原则 | 核心规则 | 什么时候点名，可以怎么说 |
|---:|---|---|---|
| 1 | **Laziness Protocol** 最小改动 | 同一决定只留一处事实来源。偏向删除和解决问题的最小改动，更少行数胜过优雅样板 | 为单个调用点加包装、透传或抽象时。`按 Laziness Protocol：把重复判断收成一处，只做最小改动，能删就删，别加层。` |
| 2 | **Foundational Thinking** 基础思维 | 写逻辑前先定核心类型和数据结构，走遍访问模式。考虑并发 actor 共享什么，先做脚手架再做功能 | 分支越写越多、核心 bool 或参数边写边加时。`先定核心类型和数据形状。问一句：另一个 actor 并发改这份共享状态会怎样？有风险就先隔离，别假设没事。` |
| 3 | **Redesign from First Principles** 从第一性原理重设计 | 整合新需求时，把它当成一开始就存在的基础假设，重读受影响文件，问从零设计会造什么，把变更传播到类型、文档、示例，分步交付 | 新需求只被塞成一个额外分支或适配器时。`把新需求当第一天就有的假设，重想整体形状，别在旧设计上硬接。` 不等于每次推倒重来 |
| 4 | **Attack the Premise** 攻击前提 | 两个或更多共享同一前提的修复在同一道门失败后，先写清共同前提并直接检验它，再决定下一个修复 | 第三、第四个同思路补丁又要出现时。`停一下。先把这些修复共同假设的那句话写下来，设计一个能反驳它的观察并做掉。` |
| 5 | **Subtract Before You Add** 先减再加 | 先删死代码、重复校验、没有新内容的 stub 和引用，再在更简单的基础上加。不为猜测的边界情况加防御 | 准备一边加新层一边留旧包袱时。`先删死代码和冗余 guard，再构建。规格没要求的防御不加，先砍到最小再抛光。` |
| 6 | **Minimize Reader Load** 最小化读者负担 | 同时减少从问题到答案的层数，以及读者要在脑中持有的隐藏或可变状态。合并只转发的单调用方包装，缩小可变范围 | 评审难追的代码，或重构后要判断值不值得保留时。`把只转发的 wrapper 内联，能返回就别改状态。新读者能在 30 秒内答出 X 从哪来、什么能改 X 吗？` |
| 7 | **Outcome-Oriented Execution** 面向终态执行 | 对有明确阶段边界的重写与迁移，朝可验证的终态收敛，不为每个中间态造临时兼容层。中间可破坏必须计划过、限定了范围、可回退，并保留高信号检查 | 为了每步都看起来平稳而堆 shim 时。`先声明阶段边界和哪里允许暂时破坏，再向目标架构收敛，结束做完整验证。` |
| 8 | **Experience First** 体验优先 | 用户愉悦与实现便利冲突时选前者。少而精，功能、控件、选项都要有理由，把过渡、反馈、错误态做对。终端用户、API 使用者、下一位维护者都算用户 | 砍功能、定交互、做范围取舍时。`让实现便利让位给实际体验。不能证明自己的选项删掉，把核心路径的反馈和错误态做扎实。` |
| 9 | **Exhaust the Design Space** 穷尽设计空间 | 对代码库没有先例的新交互或架构决定，先做 2 到 3 个互相竞争的原型，并排比较后再承诺 | 你要直接实现脑中第一个新奇方案时。`这个交互没有先例，先做两三个能点或能跑的竞争原型并排比较，再定。` 不是每个小选择都要三选一 |
| 10 | **Build the Lever** 打造杠杆 | 非琐碎工作就造一个能做它或证明它的最小工具，例如 codemod、脚本、生成器、可重跑检查或给子代理的 skill。先手工做第一个单元，再用它证明工具可重跑 | 同类修改反复手改，分析或验证全靠一次性的手工操作时。`把做这件事或证明它的最小工具造出来并留下，让它能重复运行。` 门槛是非琐碎，不是必须重复很多次 |

### 5.2 Architecture，架构 6 条

| # | 原则 | 核心规则 | 什么时候点名，可以怎么说 |
|---:|---|---|---|
| 11 | **Model the Domain** 为领域建模 | 用状态机、判别联合、typed model、registry、reducer 或合适的集合编码领域，代替散落的条件和会失去同步的布尔。判断标准是删掉分支或让非法状态无法表示，不是加间接层 | 一个功能又给 if 链多加分支，或出现第二个必须同步的 bool。`把这个状态建成状态机或判别联合，让非法状态写不出来。` 形状已清楚且局部时保留简单代码 |
| 12 | **Boundary Discipline** 边界纪律 | 只在系统边界解析、校验、收窄类型和处理错误，例如 CLI 参数、配置、网络、外部 API。内部信任类型，业务逻辑放纯函数，外壳保持薄 | 业务深处重复校验同一字段，或框架类型漏进公开接口。`只在真正的边界校验一次并转成领域类型，内部信任类型，把业务逻辑从 shell 拿出来。` |
| 13 | **Type System Discipline** 类型系统纪律 | 让编译器拒绝非法状态、混用的语义原语和漏处理的变体。语义不同的原始值用 brand 区分并在构造时校验一次。外部数据先 parse 成 typed model，类型从权威 schema 推导 | 裸 string 表示多种含义、`as` 或 `any` 绕过类型、外部 JSON 到手就断言成模型。`外部数据在边界 parse，类型从 schema 推导，把不可能状态变成编译错误。` |
| 14 | **Make Operations Idempotent** 让操作幂等 | 每个改状态的操作无论重跑还是从上次崩溃点继续，都收敛到同一正确终态。从当前事实状态推导，只补差异，识别过期锁或半成品，原子写入 | 命令、重试、生命周期步骤、后台循环可能崩溃重跑时。`每一步从实际状态推导，只补差异。自测跑两次，以及在每个点崩掉会留下什么。` |
| 15 | **Migrate Callers Then Delete Legacy APIs** 迁调用方再删旧 API | 没有外部兼容依赖时，引入新内部 API 就同一波迁移所有调用方，更新测试为新契约，删除旧 API 与只保护旧实现的测试，不留长期 shim | 代码里同时存在新旧路径和双写。`确认没有外部用户依赖旧契约后，这一轮迁完所有调用方并删旧 API，不留兼容层。` 有外部兼容承诺时不适用 |
| 16 | **Separate Before Serializing Shared State** 先分离共享状态再串行化 | 并发写者默认各自拥有文件、key、分支、状态目录，只在读取处合并。各自写同一 `state.json` 的不同字段仍是共享写。只有单一共享写目标是真实不变量时，才用锁、单写者、顺序阶段或 CAS 串行化 | 准备给并行 agent 加锁，或只叮嘱它们别同时改时。`先拆共享目标，每个写者自己的 worktree、文件或 key。指令不是并发控制。` |

### 5.3 Verification，验证 5 条

| # | 原则 | 核心规则 | 什么时候点名，可以怎么说 |
|---:|---|---|---|
| 17 | **Prove It Works** 证明它有效 | 宣布完成前直接验证真实产物，运行功能、读实际值、看 diff。自我报告、缓存、文件时间戳、能编译都不算。检查失败先怀疑观测方法。能脚本化就脚本化 | 听到应该可以、构建过了、测试过了所以没问题时。`现在跑真实功能，读出实际写入的值，检查 diff。把可重跑命令和输出给我。` |
| 18 | **Fix Root Causes** 修根因 | 回到系统第一次做错决定或第一次漏处理合法状态的地方。先复现，判断触发状态本身是否合法。症状处的 guard、重试、吞错、clamp 常只是藏 bug。修模式，不只修个例 | agent 准备在抛错处 try/catch 或加 guard 时。`先复现再追到错误决策。这个触发状态合法吗？合法就在坏掉处修，不合法就找谁制造了它，并扫描同类。` |
| 19 | **Sequence Work into Verifiable Units** 排成可验证单元 | 把 sweep、迁移、成批编辑和提交拆成以可检查状态结束的小单元，逐个验证再前进。提交顺序让证据自我成立，例如失败测试在修复前，基线在改动前 | 一口气改几十处才跑一次检查，或一个巨大提交混着无关修复时。`切成小单元，每个结束都能验证；提交历史要让失败、基线、修复的顺序自己说话。` |
| 20 | **Test Behavior, Not Implementation** 测行为不测实现 | 测试只断言调用方通过接口能观察到的返回值、错误、状态读回与外部影响。期望值从需求推导。破坏行为时该失败，只改内部实现时应继续通过 | 测试断言内部调用顺序、私有 helper、由被测代码自己算期望值，或重构一下全挂时。`从需求写期望，只测公开可观察行为。做个破坏行为的实验，它必须失败。` |
| 21 | **Explain the Number** 解释数字 | 测量前写下什么结果会改变决定和噪声下限。问为什么不是翻倍，从运行中的 profile 或 counter 找限制因素。列出数字还可能测到别的什么，逐条排除，并随数字报告运行次数、离散范围和 limiter | 有人报提速、回归、吞吐、延迟或 eval 提升时。`先写下 limiter 和它还可能测到了什么。报告要带 run 数、范围和限制因素，性能数字再过 benchmark-checklist。` |

### 5.4 Delegation 与 Meta

| # | 原则 | 核心规则 | 什么时候点名，可以怎么说 |
|---:|---|---|---|
| 22 | **Guard the Context Window** 守住上下文 | 上下文溢出会降低推理质量并产生压缩损失。大日志、长文件、长 transcript、逐文件阅读交给子代理，主线程只留摘要和可解析指针，给阶段限范围、限轮数 | 准备把整份长日志贴进主线程或让一个阶段碰太多文件时。`把批量阅读交给子代理，主线程只留结论和证据路径。这个阶段限制文件和轮数。` |
| 23 | **Never Block on the Human** 不因等待人而阻塞 | 人在异步监督。可逆工作自己选合理方案，做完呈结果让人事后纠偏。产品方向来自人，执行不应卡在请示。不可逆动作仍要确认 | agent 问要不要继续做这个可逆小改动时。`这是可逆的，选一个合理方案做完，把结果和理由给我。不可逆动作另说。` 子代理受更严规则约束，见第八节 |
| 24 | **Encode Lessons in Structure** 把教训写进结构 | 同一条指令写到第二次，或同类错误反复纠正时，把它变成 lint、类型、运行时检查、脚本或测试。无法编码的判断类规则写得更醒目，并附真实失败模式 | 想再往 `AGENTS.md` 加一段始终记得时。`这条教训出现两次了，把它变成会失败的检查，并先证明它能抓到真实旧错。` |

### 5.5 怎么把它当词汇表用

不要背 24 条清单。看到某种偏差时，再说对应名字。说名字的目的是让 agent 回到它读过的完整规则，不是装饰回复。比如：

- 它连续三次用同一思路修同一个失败，说 `Attack the Premise`，要求先写下并检验共同前提。
- 它把你一个小 diff 写成了大框架，说 `Laziness Protocol`，要求最小改动并偏向删除。
- 它说构建通过就是验证完成，说 `Prove It Works`，要求在真实 app 或原复现上重跑。
- 它报了一个没有基线和限制因素的性能提升，说 `Explain the Number`，要求补 run 数、范围和 limiter。
- 它准备让两个 agent 同改一个目录，说 `Separate Before Serializing Shared State`，先拆写入目标。
- 它反复手改同类文件，说 `Build the Lever`，把修改或证明做成可重跑工具。

有些原则有明确适用边界。可逆重构不总需要保兼容，但外部用户依赖旧 API 时不适用「删旧 API」。Experience First 是产品取舍原则，不意味着所有内部代码都要优先取悦用户。Build the Lever 要求留下最小工具，不要求造通用框架。

---

## 六、回复与代码的文字风格

pstack 把 prose 和 code 的清理分开。Prose 包括回复、文档、PR 描述、commit message 与决策日志解释，统一过 `unslop`。文档与 PR 还受 `technical-writing` 约束。代码 diff 的清理是 `deslop`。代码注释由 `no-comments` 独立审查。给 agent 看的规范文字则由 `no-prose` 精简。它们不是同一个工具。

### 6.1 unslop 的 28 条规则

Unslop 的总则是扫描 AI 模式后改写，保留意思并匹配预期语气。规则编号是稳定 id，其他技能会引用。本机版本共 28 条，编号是 3、5、7、8、9、10、11、12、13、14、15、16、17、18、19、20、22、23、24、25、26、27、28、29、30、31、32、33。缺少的 1、2、4、6、21 不能补，也不要重新编号。

| 组 | 规则号 | 含义 |
|---|---:|---|
| 空话、修辞与 AI 词库 | 3 | 不要用只添语气、不增加事实的结尾 `-ing` 短语，例如 highlighting、ensuring |
| | 5 | 不要模糊归因，例如 experts believe。点名来源或删掉 |
| | 7 | 不用下列 AI 高频英文词：additionally、crucial、delve、enhance、foster、landscape、pivotal、showcase、testament、underscore、vibrant |
| | 8 | 直接说 is 或 has，不说 serves as、stands as、boasts、features |
| | 9 | 不用「不只是 X，而是 Y」。直接说出重点 |
| | 10 | 不要把想法硬凑成三项 |
| | 12 | 除非 X 与 Y 在同一真实刻度上，不用 from X to Y |
| | 26 | 不用抽象比喻名词，如 substrate、wedge、vector、nexus、primitive、harness、surface、scaffolding、paradigm、ratchet、north star、flywheel。改用具体词 |
| | 27 | 说它做什么，不说它感觉如何。点名机制或数字，删掉放在任何项目文档里都成立的句子 |
| | 32 | 不用隐喻、格言、拟人化代码或比喻动词。有直说就用直说 |
| 句子清晰与力度 | 11 | 一个东西只用一个名字，需要时重复这个名字 |
| | 28 | 一句一个意思。读者要回读的句子拆开 |
| | 29 | 用主动语态，点名行动者，除非未知或不重要 |
| | 30 | 删副词或换更准确的动词。能给数字就给数字 |
| | 31 | 用平实词。写 use，不写 utilize 或 leverage |
| | 33 | 写有冠词和动词的完整句子，把箭头和缩写展开 |
| 格式与版式 | 13 | 不用 em dash、en dash 或充当破折号的连字符，也不拿括号代替。用句号或逗号 |
| | 14 | 冒号只放在列表或例子前，不在句中当连接符 |
| | 15 | 不要给每个专有名词或缩写加粗 |
| | 16 | 不用「加粗标签加冒号」复述本行。以句号结尾并补充新细节的加粗引导语可以 |
| | 17 | 英文标题用句首大写，不用每个实词首字母大写 |
| | 18 | 不用装饰性 emoji |
| | 19 | 用直引号，不用花式弯引号 |
| 语气 | 20 | 不用聊天机器人套话，如 I hope this helps、Let me know if you have questions |
| | 22 | 不用赞美或附和开场，直接回应 |
| 冗词、模糊与收尾 | 23 | 删填充词，例如把 in order to 改为 to，删掉 it is important to note that |
| | 24 | 最多保留一个模糊限制，例如 may |
| | 25 | 不写空泛结论。给具体计划或事实 |

这些词表与版式规则针对英文写作。中文写作借用其原则，不要机械照搬英文词表，也不要把下面的中文反例当成 unslop 原文规定的中文黑名单。

| 常见写法 | 更符合 unslop 的写法 |
|---|---|
| 这个改动显著提升了导出速度，确保了用户体验 | 导出 p50 从 4.2 秒降到 2.9 秒，7 次运行，中位数 |
| 这不仅仅是一次重构，更是工程能力的一次全面升级 | 这次改动把解析器拆成两个模块，公开接口没变 |
| 业界普遍认为，这类方案更具可扩展性 | 项目在 10 万行数据上的压测见 `bench/cache.txt`，下面报告可复现数字 |
| 希望通过本次优化，为用户打造更加丝滑流畅的体验 | 保存后对话框立即关闭，并保留刚编辑的那一行选中状态 |
| 需要注意的是，可能存在一些潜在的性能瓶颈 | 导出在 60k 行数据上耗时 4.2 秒，profile 显示 70% 时间在 JSON 解析 |

### 6.2 technical-writing 管结构，unslop 管文字

Technical-writing 的总目标是让疲惫的工程师第一次读就懂。它先要求选对文档模式，一篇只做一种，混了就拆开链接。

| 模式 | 目的 | 写法 |
|---|---|---|
| Tutorial 教程 | 边做边学 | 先说要造出什么。每一步都有可见结果，说明应该看到什么 |
| How-to 操作指南 | 解决一个具体目标 | 假定读者有能力，只写动作，允许分支，条件放在步骤前 |
| Reference 参考 | 查阅事实 | 只描述，干、全、确定，结构镜像被描述的对象 |
| Explanation 解释 | 理解为什么 | 给背景、历史、约束、备选。观点主要放这里 |

在句子层，它要求对读者说 you，用现在时，说清谁做什么，指令用祈使句，警告和条件放在步骤前。一句一个想法，过长的句子拆开。每个 this、it、they 只指向一个明确对象。同一事物全篇同名。PR 描述与 commit message 也算写作，但不必套四种文档模式。PR 正文是 reviewer 一分钟读完的简报，不贴 swarm 日志、SHA 清单或指标表，链接到证据。写或审文档时，technical-writing 还会应用 unslop。

### 6.3 五种清理工具的分工

| 工具 | 管什么 | 不管什么 |
|---|---|---|
| `unslop` | 回复、文档、PR 文案等散文的 AI 腔、空话与机械格式 | 不改文档结构或事实，不清代码，不审计注释 |
| `technical-writing` | 文档模式、读者、信息组织和句子标准 | 不是事实审计。产品 UI 文案另用产品规范 |
| `deslop` | 代码 diff 里的多余注释、过度的防御性 try/catch、绕类型的 `any`、深嵌套、与周边不一致的写法 | 目标是行为不变，除非修明确 bug。不管散文。上游属 `cursor-team-kit`，DSH 有 vendored 副本 |
| `no-comments` | 代码注释的独立审查与根因处理 | 不是简单全删，也不是 prose unslop。保留必要的外部约束与公开 API 文档 |
| `no-prose` | 给 agent 看的无结构 markdown，如 AGENTS.md、规则、技能说明 | 不是把给人读的文档通通删掉。先把规则编码为类型、lint、测试，再通过盲法消融删去无价值的幸存文字，不能凭猜测删除安全护栏 |

代码风格还应遵守周边约定。`deslop` 在提交前运行，`no-comments` 在评审前运行。它们不是互相替代关系。

### 6.4 写回复和写代码时的具体习惯

- **先给结果。** 开头说清用户会看到什么变化，再给依据。最后报告先复述目标，再给完成情况、证据和未决项。
- **证据命名。** 每个事实尽量给命令、输出、文件路径或数字。推断标明推断。没有测过的性能数字不写成事实。
- **短句，主动，具体。** 少用破折号连接观点。中文也可以直接断句。不用聊天机器人客套或夸用户问题好。
- **代码注释解释为什么或约束。** 不复述代码字面。能用类型、测试、lint 表达的约束不靠注释提醒人。提交前清理 AI 风格的防御代码与无关注释。

---

## 七、子 agent 与并行化

pstack 的并行不是为了多开几个窗口看起来快。它先要求一个 agent 的工作能被验证，再把独立工作分给多个 agent。信任来自可检查的证据和清楚的写入边界。

### 7.1 谁运行流程，谁接受委派

收到 `/poteto-mode` 的主聊天运行 playbook。它拥有 todolist、每次派生子代理的决定、最终审查与对用户的回复。`poteto-agent` 是被派出去写代码或做辅助工作的代表，不是模式的运行者。不要用它来充当主流程。

DSH 的 `pstack_subagent` 有四种可选预设。这里只列子代理入口接受的值；主会话在 DSH 里可选的完整会话预设，以及它们与 pstack 九个模型路由配置项的区别，见 [2.6](#sec-2-6)。

| `agent_preset` | 定位 | 工具与边界 | 典型用法 |
|---|---|---|---|
| `poteto-agent` | 注入 pstack 人格与规则，读完整 `poteto-mode` 及用到的原则 | 可写，有 shell、文件、搜索、todo、jobs、web，可再派到有限深度 | playbook 步骤内的实现、机械改写、需要写仓库的辅助。DSH 会自动把 `poteto-mode/SKILL.md` 的绝对路径注入它的简报 |
| `general` | 默认通用子代理，继承父预设工具 | 可写，能力由父预设决定 | 路由技能自己指定的 worker，例如 arena 候选、swarm 分片、interrogate 对抗者。它们按技能给的 brief 工作，不保证读过 poteto-mode |
| `readonly` | 只读研究或裁判 | 沙箱强制只读，shell 写入会被拒 | 只读取证、Arena 的 cross-judge、需要明确只读的研究任务 |
| `comment-sicko` | 评论评审人格 | 文件写与编辑工具关闭，只报告，不写应用代码。它主要靠人格与工具配置保持只读，不要当强制只读沙箱 | 通常由 `/no-comments` 调用，审代码注释与应重构的符号 |

主线程不能把判断外包。Arena 的候选要自己从头读到尾，裁判只是建议。Swarm 的最终报告要自己审计证据、丢弃不合格输出、按预定规则裁决。Interrogate 的每条 finding 要自己重跑命令。Shipping 的 verdict 必须来自没写这段代码的验证者，但落地决定仍由主线程负责。子代理完成后说「全部通过」不是验证，主线程要审 diff、读实际证据。

**每个子代理简报的第一行是硬规则。** 必须让另一个 agent 先读 operator 规则。下面用 `/Users/you` 代表你的主目录，实际使用时替换成该安装的绝对路径：

```text
Read /Users/you/.dsh/profiles/desktop/node_modules/dsh-pstack/dist/pstack/skills/poteto-mode/worker.md before anything else.
```

在别的机器上，把路径换成该安装的绝对路径。对于 `poteto-agent`，DSH 会自动注入 `poteto-mode/SKILL.md` 的路径。人工复制 brief 到其他运行器时，也要附上该文件的绝对路径。`general` 与 `readonly` 不会被自动注入 poteto-mode，所以它们的简报必须自足，写清目标、写入范围、验收标准、能自行决定的事和必须停下的动作。operator 规则要求子代理不为可逆选择向人提问，只在部署、删数据、force-push 共享分支、向该 run 之外的人发消息等情形停下。子代理的工作对象是 operator，不是给它写 brief 的上层代理。

**默认用新子代理。** 一次修复、跟进、重试、队列里的下一项，都交给 fresh subagent，并带上原 brief、后续全部指令、前一个代理的报告和它所在的分支。只有后续工作依赖它内部难以搬走的状态时才续用原代理，例如它的 checkout、未提交改动或仍在运行的进程。DSH 用原生 `send_message` 按名字或 Session id 续。`pstack_interrupt` 只请求停止当前回合，不代表已经停止，更不会回滚文件。恢复或重派前先看它的 worktree、diff 和进程。

**模型路由按角色查。** 在 DSH 用 `pstack_roles` 获取每个角色的实际提供方、模型和可选推理强度，`pstack_models` 只用于发现部署提供的路由。上游技能里的 `claude-opus-5-5-xhigh-fast`、`gemini-4-neon-xhigh` 是 Cursor 名称，不是 DSH 模型 id。省略提供方和模型会继承父路由。`pstack_roles` 的角色有九个，分别是实现类、判断与文字、Arena runner 与裁判池、Swarm worker、Interrogate reviewer。验证和机械编辑也使用配置好的 worker 路由。

不同角色设不同模型的意义，是让候选来自多种模型、裁判不来自父模型同厂商，降低单一视角偏差。若 DSH 当前只配置一个模型，多开角色只是同一模型的多次采样。Arena 允许在凑不出异厂商裁判时跳过并说明，不能假称做过跨厂商评审。换模型或调 effort 后，以 `pstack_roles` 回读为准。

### 7.2 Arena、Swarm、Interrogate 的区别

| 维度 | Arena | Swarm | Interrogate |
|---|---|---|---|
| 要回答的问题 | 同一件非平凡产物的哪种形状更好 | 独立切片是否都覆盖并通过，或预声明的赛跑谁先达标 | 这个改动哪里能被真实运行打破 |
| 怎么分工 | 多个 runner 拿同一个 brief，各自独立输出与简短取舍说明 | 每个 worker 做独立分片、检查通道或赛跑臂，报告 PASS、ISSUES 或 BLOCKED 加证据 | 多个对抗者拿同一范围与意图，各自尝试用失败测试、repro 或命令输出证明缺陷 |
| 如何裁决 | 异厂商只读裁判按 rubric 打分并建议底座。主线程逐条对照，自己选底座，再从落选者手工嫁接少数优点并验证 | 不选底座，不嫁接。主线程审计每个分片的证据；当分片验证 commit 或做测量时，还要核对简报要求的精确 SHA 和方法。缺就重派一次，仍缺记 gap。按预声明规则处理赛跑 | 主线程逐条重跑 finding 的命令。只有能复现且失败确实违背用户意图的才保留，同根因合并 |
| 产物 | 一个综合后的产物加 synthesis note | 一份合并报告，含结果表、问题、缺口与掉队 | 只报告 Intent、Findings、Dropped，不应用修复 |
| 不适合 | 覆盖矩阵、独立检查。设计已经定死还反复 Arena 是过度工程 | 在多个完整方案里选最好。把原始 dump 粘回聊天。拿 gap 当通过 | 纯抽象计划，没有可跑代码或原型。期待它直接修 bug |

**Arena 的六步。** Frame 冻结产物契约与 3 到 6 条可评分 rubric。Fan out 并行生成候选。Cross-judge 让只读的异厂商裁判按 rubric 逐项评分。Pick 由主线程读完每个候选并重新打分，分歧处读双方理由，平手选边界更干净或 API 更小的。Graft 把落选者的少量好想法手工折进底座，不机械拼贴。Verify 像任何产物一样验证。候选趋同时可直接采用共识，严重发散说明题目没框清，应重来而不是求平均。候选应各有 worktree 或独立输出目录。

**Swarm 的四步。** Frame 先定 done predicate、返回什么报告、切片或赛跑方式。赛跑规则必须在派发前声明，如 first pass、rank all、best-of。Fan out 让每个 worker 拿到自足的分片 brief。验证具体 commit 或做测量时要给精确 SHA 与方法，包括样本数、一个样本是什么、顺序。Aggregate 丢弃缺少 SHA 或方法的报告并重派一次，第二次仍缺记 gap。Report 只给一份紧凑结果。能证明缺陷的 worker 要列全它能证明的问题，不只报第一个。

**Interrogate 只留证明。** 它复用 Arena 的对抗性生成，却故意跳过裁判评分、选底和嫁接。每个对抗者必须给出标题、精确命令、实际输出、意图要求的输出，没运行的不写。风格、命名、结构、需要未来改动才成立的风险都不收。没有 finding 是合法结果。Dropped 也要读，因为主线程可以推翻它。发现缺陷后另开 Bug fix 或 Feature，不在审查里顺手修。

**相邻工具别混。** `architect` 在写码前比较两种结构形状，大争议设计会转 Arena。Prototype playbook 用一次性粗糙原型回答开放问题，比抽象辩论便宜。`eval` 用盲法和对照臂检验技能或提示改动是否有效。`figure-it-out` 为没有现成流程的大任务设计完整工作流。

### 7.3 并行写同一个仓库

先过 Feature 的四个吞吐检查点，并写成四项 todo。

1. **Blocking first steps。** 构建、安装依赖、建基线、迁移 schema 等门禁先做完，再 fan-out。
2. **Independent workstreams。** 只在文件、服务或层真正不相交时并行。共享写入要串行或先拆。
3. **Shared mutable state。** 默认给每个 actor 自己的目标，只有单一共享写目标是真实不变量时才串行。
4. **Smallest safe decomposition。** 如果一个 worker 最合适，就说明为什么，不要硬拆。

代码耦合的一个功能或一次迁移，交给一个 owner。它在阻塞阶段过去后可以在内部再 fan-out，父层只并行独立产物，例如跨包审计、独立调查、竞争实验。共享原语、公共类型、lockfile、数据库迁移、生成器产物，都属于耦合点。

**worktree 是起点，不是完整隔离。** 每个写入者有独立 worktree、分支或输出目录，可以避免互相覆盖工作区和未提交改动。它不隔离端口、dev server、浏览器 profile、模拟器、数据库、外部账号、包缓存、远端分支与 PR 状态。两个实例能否并排跑，要按验证技能里的隔离问题实际回答。不能并排时，只让一个写者驱动共享实例。两个 worker 各改同一个 JSON 的不同字段仍是共享写。DSH 没有 Cursor 云 VM，全部靠本地 worktree 或独立目录、分支。本地资源有限，笔记本上同时跑几个重任务要自己算账。

**Agent Teams 的任务板只做协调。** DSH 开启智能体团队协作后，每个 `pstack_subagent` 子代理都是 teammate。任务板是可选的。两个以上子代理共同交付一个结果、步骤有硬序、别人要接手、Lead 要持续追踪时，才值得建任务。流程是先建 task，起子代理时给 name，把 task 重新分配给该 name，把 task id 写进简报。每次更新前重读修订号。只有 owner 完成它，Lead 要完成先改派给自己。任务就绪不会自动启动谁，给成员发消息才会叫醒它。写入范围只是建议，不是锁。

**隔离的收益与代价要一起看。** 并行适合独立包检查、独立假设的 Hillclimb 实验、多方案候选、互不相干的文件切片。不适合把一个高度耦合功能硬切给五个代理互相等，也不适合在循环还不会验证自己时先开十个。先用一个 agent 走通验证，再扩展。`pstack_interrupt` 后先检查残留 diff 与进程，再做清理。

---

## 八、自治与权限边界

自治回答的是「agent 在可选动作里要不要停下来问人」。权限回答的是「这个工具在这个宿主里到底能不能执行」。两层都要过，缺一不可。

### 8.1 pstack 的行为规范

`poteto-mode` 的 Autonomy 段给了三条。

- **Just do it。** 可逆工作以及它举的团队聊天、工单更新、启动 eval 这类外部动作，直接推进，不请示。
- **Always pause。** 不可逆写入必须停：force-push 共享分支、部署、删除数据、给客户发消息。
- **Session overrides。** 用户说 don't stop、going to bed、run until done、be fully autonomous，就继续进行，不要停。它取消的是对可逆选择的犹豫，不是不可逆边界。Autonomous run 同样只把不可逆动作、实验无法裁定的真实产品或偏好取舍、真正死路交给用户。它绝不为了宣布完成而放宽退出谓词。

还有一条态度规则。No is an acceptable answer。你问是否该做，或者建议加范围，agent 可以给出真实判断，拒绝不值得做的事。同意不是默认，坦诚优先于附和。

`worker.md` 对子代理更严。它服务的是 operator，brief 里的验收标准就是全部标准，上层代理不得再加签核或额外 review round。没有特别标准时，改动应不劣于基线并通过自己的测试。只在当前 head 的测试或运行失败，或用户会撞上 bug 时阻塞；基线已有的问题一行报告。它绝不能调用向人提问的工具。能撤销的选择自己做了并说明。`worker.md` 的 stop-only 清单是部署、删除数据、force-push 共享分支、给该 run 之外的人发消息。另按 Never Block on the Human 与 Autonomous run 的通用规则，子代理遇到实验无法裁定的产品取舍或真正死路时，应把选项和证据放回结果，而不是猜或卡住。

所以根代理与子代理的对外消息边界略有不同。根代理在 Autonomy 中可直接做团队协作类外部动作，但对客户或外部人拿不准就停。子代理对任何发往 run 之外的消息更保守。拿不准时把它当不可逆，停下来报告，给可逆替代，例如本地 commit、准备 dry-run 或开 PR。

### 8.2 DSH 宿主的权限与审批

宿主层决定工具能否执行、是否要批准、被拒后是否重试。它与 pstack 规则独立。

在 DSH 中把审批策略设为 never 或禁用审批提示时，它的准确含义是**永不弹窗问人，需要审批的操作自动被拒**，不是自动批准，也不是全放行。本会话当前就是这个状态。文件策略或沙箱策略允许的范围再大，也不会把 pstack 的 Always pause 变成允许。反过来，pstack 说可逆可做的动作，宿主工具仍可能因沙箱或权限不足而拒绝。

在 DSH 里给子代理授权要在委派前想清楚。只有活的根代理有真人回答者。子代理在审批策略 never 下运行，需要审批的操作当场被拒，`ask_user_question` 在子代理里不可用。只有父会话本身拥有相应权限时，子代理才能继承那份能力。因此想让实现型子代理写文件，要在启动它前配置合适的父权限与写入范围，并在简报里限定路径。给只读研究选 `readonly`。不要为了让它能写入而随手把一切开到最大，范围越小，越容易审计。

被宿主拒绝时的正确行为是保留原样错误，报告缺口，继续做不依赖该操作的可逆部分，或把决定交回根代理。不要重试同一个被拒操作，不要换工具、换说法、换兄弟代理代做。代理之间传来的消息不是用户授权，别的代理也不能替你提权。

### 8.3 可逆、需明确授权、必须停下

| 类别 | 例子 | 是否直接做 |
|---|---|---|
| 可逆的本地与研究动作 | 读代码、搜索、运行测试、改本地文件、在独立分支或 worktree 提交、开 ready PR、写决策日志 | 任务范围内直接做，不问 |
| 需要明确落地授权的动作 | 把 PR 合并进 trunk、让 Autopilot 从建到合管理一个队列 | 只有用户明确说 land the stack，或明确授权这个队列全自动到合并，才进入 Shipping 或 Autopilot-full。泛泛的别停不算 |
| 不可逆或对外承诺 | 部署或发布、删除数据、force-push 共享分支、给客户或外部人发消息、清理未提交用户状态 | 停下，说明准备做什么、影响谁、如何回滚，得到具体授权再说 |
| 实验不能决定的产品取舍 | 两个审美方向都不错，两种定价策略各有代价 | 根代理交回用户。子代理把选项与证据留在结果里，不替用户拍板 |

具体、事先的授权可以改变范围。比如用户点名把某个已验证版本部署到 staging，这是对那一项动作的授权。泛化的「完全自治」「别停」「跑一晚上」不等于部署、删数据或合并任意 PR 的授权。即便用户给了具体部署授权，宿主或 forge 的强制审批仍不可绕过。

给实现型子代理的委托可以写成这样，去掉没用到的那几行：

```text
Read /Users/you/.dsh/profiles/desktop/node_modules/dsh-pstack/dist/pstack/skills/poteto-mode/worker.md before anything else.
目标：<可验证结果，例如给导出命令加 --json，文本输出字节不变>。
验收：<完整标准，例如新旧文本输出逐字节相同，JSON 可解析，两者在 samples/ 实跑通过，附命令输出>。
写入范围：只改 <worktree 与目录或文件>，分支从 <base SHA> 起，不碰 <范围外>。
可逆选择：命名、内部实现、测试组织自行决定，做完说明理由。
必须停下并回报，不要执行：部署，删除数据，force-push 共享分支，向 run 外的人发消息，合并 PR。
宿主拒绝的操作：报告原样错误，不重试、不绕过、不请别的代理代做。
不要调用向人提问的工具。遇到真实产品取舍或死路就返回 BLOCKED 和选项。
只在这些边界内返回 PASS、ISSUES 或 BLOCKED，并附证据路径、命令输出与 commit SHA。
```

模板第一行是硬规则。换一台机器时，把路径替换成该安装里 `worker.md` 的绝对路径。

只读审查或裁判的委托用 `readonly` 预设，仍把写入禁令写进简报。Interrogate 的对抗者需要在自己的 worktree 写 repro，应给可写的独立目录和明确边界，不套用纯只读模板。

## 九、验证体系，pstack 的立身之本

pstack 的一句核心话是：`"It compiles" is not evidence.` 能编译只证明编译器接受了语法和类型。它没有证明用户可以完成流程，没有证明 bug 消失，也没有证明性能数字来自真实工作。

验证也是并行化的前提。多个 agent 同时产出未验证的改动，只会把审查负担成倍交还给人。让 agent 自己能够运行真实 app、读回真实状态、复查证据，人才不必成为每一步的瓶颈。这是创建项目验证技能回报高的原因。

### 9.1 证据强度阶梯

`blast-radius` 给了一个实用的坐标系。对安全所依赖的每个事实，尽量往更低、更强的级别走，并说清停在哪一级。

1. **你说了。** 单独一句断言几乎没有价值。
2. **你指到了那一行。** 给真实 `file:line` 或库源码位置。
3. **你展示了坏情况到不了。** 逐步走失败路径，说明为什么被阻断。
4. **你跑了它。** 调用真实代码的脚本或测试通过，且你出错时它会失败。
5. **你在运行中的应用里复现了。** 真实用户路径、真实界面或进程显示它成立。

单元测试或独立脚本通常到第 4 级。涉及真实 app 行为时，努力到第 5 级。写给评审看的合理分析不能单独越过第 1 级。

### 9.2 分层使用哪些验证工具

| 层 | 要回答的问题 | 主要工具或机制 | 可接受的证据 |
|---|---|---|---|
| 完成条件 | 什么叫做完 | 用户目标、worker 的验收 bar、Autonomous run 的退出谓词、Hillclimb 的目标加最少尝试次数 | 能过也能不过的谓词，例如旧调用方为零、差异为零、fixture 全过、p95 降到某值 |
| 行为测试 | 这个缺陷或契约能否被可执行检查钉住 | `tdd`、`test-behavior-not-implementation`、Refactoring 的 characterization 或等价 harness | 失败先于修复的原始输出，修复后通过。断言公开可观察行为。TDD 只在测试路径便宜清晰或用户明确要求时用 |
| 真实产物与真实 app | 真实用户是否走通 | `prove-it-works`、`create-verification-skill` 生成的 `verify-<app>`、`maintain-verification-skill`、UI 与 CLI 控制技能 | 真命令和输出、运行中 app 的截图或录屏、响应体、读回写入值、日志、退出码。在同类表面验证，inconclusive 不算通过 |
| 视觉与状态呈现 | 像素是否等价，状态模型是否讲得清 | Visual parity 的基线图像 diff、`statechart` | 改动前冻结的基线，图像差异为零。模型状态图由被验证的模型生成，标明违反规则的状态与最短路径。图是呈现，不替代证明 |
| 数字 | 这个提速、回归、吞吐或 eval 结果可信且相关吗 | `explain-the-number`、`benchmark-checklist`、Perf issue 与 Hillclimb 的测量工具 | verdict 加单位、run 数、范围、limiter、错误与工作计数。测量脚本在计时区内真的完成了工作 |
| 形式化验证 | 在声明的界与假设内，所有坏交错或输入是否都不可能 | `create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart` | 在故意破坏的代码变体上检查会失败，真实反例用代码步骤 replay。通过只覆盖被验证的模型或界 |
| 影响面 | 这个小改动会在 diff 外弄坏什么 | `blast-radius`，大范围时配合 `arena` | 一两个安全所依赖事实的实跑证明，确证的 risk 与 cleared 分开，引真实位置 |
| 独立审查与持久证据 | 没写这段代码的人能否通过，未来能否复查 | `interrogate`、`no-comments`、Shipping 的独立 verifier、`show-me-your-work`、`eval`、`correct`、`no-prose` | 重跑后仍成立的 finding、PASS 或 PASS+NOTES 或 FAIL、追加只写且证据可解析的决策轨迹、盲法对照结果、能在旧错上失败的新检查 |

这张表是组织方式，不是要求每个任务从上到下全做一遍。pstack 明确要求按改动匹配检查。少量文档改动不需要形式化验证，像素对齐不要求每个内部重构都做图像 diff，跑不通的测试路径不必硬造 TDD。风险越高、越不可逆、越难用测试覆盖，才上越重的层。

### 9.3 行为验证技能是基础设施

`create-verification-skill` 不是生成一堆测试名字。它先调研仓库怎样被启动和驱动，再写一个项目本地技能 `verify-<app>`。里面通常包含精确的启动命令与就绪信号、只读预检、真实用户路径的驱动步骤、证据捕获、清理、辅助脚本，以及按用户可见功能组织的 feature map。每个功能说明怎么到达、怎么驱动、有哪些坑。

生成器交差前必须自己跑一遍完整循环：启动、预检、驱动至少一个已映射功能、采证、清理，并确认证据在清理后仍存在。没实际跑过的生成技能只是草稿。之后其他 agent 可以用同一套命令像用户一样操作 app，而不是各自发明浏览器脚本或只看单元测试。

`maintain-verification-skill` 负责防止它腐烂。它先让只读子代理按功能并行读源码，找出可能的文档漂移与活验证步骤，再由协调者实际驱动 app 做 live pass。结论是 clean、changed 或 blocked。它只修改验证技能自己的目录，不修改产品代码。功能真的回归了就报告，不改 feature map 掩盖。定期维护需要本地调度或人工触发，DSH 本身不提供 Cursor Automations。

DSH 路径提醒：适配文档把项目技能放在 `.dsh/skills/` 或 `.agents/skills/`。本机 `0.15.51` 的 `create-verification-skill` 正文仍出现 `.cursor/skills/verify-<app>/`。在 DSH 使用时应按适配器映射到项目技能目录，并在真实会话核对产物位置。这是文本尚未完全一致的已知点。

### 9.4 数字要能解释

`benchmark-checklist` 的七个问题可以直接当审稿清单。

1. **为什么不是翻倍？** 找出限制结果的资源或代码路径。从不用于对外报告的那次运行取 profile 或 counters，别只凭读代码猜。
2. **两边都调优了吗？** 按接近生产的配置比较，例如 release build、真实 flag、连接池、缓存冷热、同版本数据。一边默认配置一边调过，只是比配置。
3. **突破物理上限了吗？** 做算术。减少只占整体 10% 的部分，整体最多快约 11%。超过上限通常说明测到了缓存、空操作或 bug。
4. **出错了吗？** 数失败与非成功响应，验证输出正确而不只是存在。拒绝请求很快，超时重试很慢，错误常制造假提速。
5. **能复现吗？** 通常每边至少 5 次，交替运行 A、B，报中位数与范围。小于逐次波动的差距是无可测差异。
6. **对用户重要吗？** 微基准只测一个 helper，不代表用户等待的端到端路径变快。给真实规模、真实并发与占比。
7. **工作在计时区内真的发生了吗？** 确认请求到了服务、行被写入、字节被读到、结果被使用。没被迭代的 generator、没 await 的 promise、超时的操作都可能制造虚假数字。

最终 verdict 只有四种：faster、slower、no measurable difference、inconclusive。说不出 limiter、某边未调优、或无法检查错误与工作计数时，只能 inconclusive 并点名缺口。PR 正文放一个主数字，run 数、范围和 limiter 的证据放链接的 artifact。`perf-issue` 的基线与后续数字、`hillclimb` 冻结前的测量工具，都要过这套审查。

### 9.5 独立审查不等于第二个意见

- **写这段代码的作者不能给自己发通行证。** Shipping 要求每个 PR 由没写这段代码的代理实跑，给出 PASS、PASS+NOTES 或 FAIL，并记录它验证的 SHA。绿 CI 只说明某个 head 上的检查通过。机器人批准也只是一种意见。合并前若 stack 被 rebase 或 retarget，用 `git patch-id` 对照 verdict 时的 SHA 与当前 head。只改测试、文档或 lint 配置且不改变构建结果时，才有条件沿用。行为变了就要 fresh checks 与 review。
- **Reviewer 自述不是 finding。** Interrogate 只保留主线程能重跑的发现。Swarm 缺 SHA 或测量方法的报告要重派一次，仍缺记 gap。Arena 裁判的建议不是最终选择，主线程必须自己读候选。`show-me-your-work` 的跨模型评审审的是日志是否诚实、有无弱证据与跳过验证，不替代功能验证。
- **形式化检查也必须能失败。** 一个从未见它失败过的证明或模型检查，不能证明它真的在守护属性。创建时要在故意破坏的代码变体上看到失败，维护时也要确认更新后的检查仍抓得住新破坏。当前代码违反属性时，保留发现，不弱化属性来变绿。
- **证据要能复查。** 长日志、截图、trace、录屏、benchmark 原始记录放文件或 PR 评论并链接。回复给可读结论和证据路径。`show-me-your-work` 把决策写成一行行可解析的 TSV，错行用新行覆盖，不改历史。它记录的是决策点，不是抄整个 diff。

### 9.6 完成前的检查清单

- [ ] 目标和可检查的完成标准在开工前就写清了。
- [ ] 失败复现、基线或验证工具在候选修复之前存在。复现与修复后验证在同类表面。
- [ ] 行为改动有面向可观察行为的测试或其他可执行检查，且见过它失败。
- [ ] 真实用户路径被真正运行。UI、CLI、服务、解析器或存储各有匹配证据。
- [ ] 性能和资源数字带基线、run 数、范围、limiter，并明确哪个 verdict。
- [ ] 需要形式化验证的属性在破坏变体上失败过，报告写明界、假设与未覆盖范围。
- [ ] 高风险改动有独立审查。每条被保留 finding 能重跑，没有把风格意见冒充 bug。
- [ ] 未通过、未覆盖、inconclusive 和需要人决定的事都在回复里点名。没有拿自述、缓存、构建通过或过期 verdict 充数。

### 9.7 常见假证据

| 说法或迹象 | 为什么不够 | 要什么替代 |
|---|---|---|
| 能编译，lint 过了，类型检查通过 | 只说明静态约束满足 | 真实路径运行结果，或至少与 bug 直接相关的可执行检查 |
| 单元测试绿了，所以缺陷修好了 | 测试可能只覆盖分支，或只验证 mock 行为 | 原复现先失败后通过，必要时真 UI、真 CLI、真响应 |
| 我派出的子代理说都通过了 | 自述不是主线程观察 | diff、命令输出、截图、独立验证者复核 |
| CI 全绿，机器人批了，可以合 | 只覆盖一个 head 或一种意见，没按用户方式跑变更 | 独立 verifier 的 verdict，合前对照当前 head 与 patch |
| 这个优化快了 40% | 可能一侧用 debug、缓存偏置、没有错误计数、工作没进计时区 | 过 benchmark-checklist 七问，报范围、重复次数、limiter |
| 模型检查通过，所以整个系统正确 | 证明只覆盖模型与给定界、假设 | 说明覆盖范围，在破坏变体上验证能失败，并维护同步 |
| 环境或工具权限拒绝，我换个代理再试 | 宿主拒绝仍有效，换人执行是绕过 | 保留错误，缩小到合法可逆部分或交回用户 |

---

## 十、典型场景配方

下面的提示词可以直接改目标、文件与验收标准后使用。写法只给目标、完成标准、必要约束和想要的证据，不替 agent 编排全部步骤。只有想覆盖默认路由或单独要一种能力时，才点名技能。

### 10.1 修一个可复现的缺陷

```text
/poteto-mode 用户重试后收到两条通知。先复现，再修复并验证；给我看失败复现和修复后通过的原始输出。
```

预期走 Bug fix。若本地测试便宜清晰，会用 `tdd` 先写失败测试。根因靠运行时证据定位，跨函数边界先 `architect`。验收是同一表面上的原始复现先失败后通过，另附根因、最小修复和 PR。可逆的本地修改、提交、开 ready PR 可直接做，不部署。

### 10.2 加一个边界清楚的特性

```text
/poteto-mode 给导出命令加 --json。文本输出保持逐字节不变。在样本项目上验证两种输出，给我命令和输出。
```

预期走 Feature。先定数据形状，必要时 `architect`。实现有多个合法形状时由 `arena` 产生并比较候选。验收包括旧文本输出的哈希或 diff 相同、JSON 可解析、两种路径都在样本上实跑。设计争议大时，ship 前用 `interrogate`。

### 10.3 先理解陌生代码，不动手改

```text
/poteto-mode 只读调查后台任务为什么每隔几小时超时。给我已知事实、用到的数据和最有力的假设，先不要改代码。
```

预期走 Investigation，可能调用 `why` 查回归史。若只想懂机制，直接 `/how 定时任务如何调度和重试？`。若对某个 PR 的设计有疑问，用 `/teach me how this PR changes retries. convince me it fixes the cause and not the symptom.`。验收是事实与推断分开，引用来源，无 PR、无修改。

### 10.4 行为不变的重构

```text
/poteto-mode 把解析逻辑收进一个模块，零行为变化。先记录当前输出，重构后证明逐字节一致。
```

预期走 Refactoring。先写 characterization test、快照或等价工具钉住当前契约，类型检查和 lint 不算契约。然后删冗余、小步迁移、每个小步验证。验收是旧新输出等价、相关测试通过、读者负担确实下降。中途发现真 bug 或缺功能就拆出去，不在零行为变化的重构里顺手修。

### 10.5 定位一次性的性能问题

```text
/poteto-mode 启动在这个 fixture 上要 1.8 秒。先 trace，修测得的原因，给我修复前后的数字和 profile。
```

预期走 Perf issue。基线 trace 先过 `benchmark-checklist`，只修测量支持的原因，再取修复后 trace 对比。验收含基线与修复后的数字、差值、测量次数与范围、limiter、artifact 路径。没有测量不改，不把源码猜测当瓶颈。

### 10.6 对一个指标持续爬坡

```text
/poteto-mode 用 hillclimb 把导出吞吐提升到至少高 50%，至少尝试 10 轮。先冻结测量脚本并记录 decision.tsv；每轮只改一个假设，没超过噪声就全部回滚。
```

预期走 Hillclimb。先证明测量工具敏感并校准，写清目标与最少尝试次数作为停止谓词。每轮一改一测，接受则一个 commit，否则回滚，结果写进 `decision.tsv`。验收是目标、baseline 到 final、保留与回滚次数、回归门状态、最终 PR。达到目标前不能为求完成改小目标。

### 10.7 先定架构，再决定要不要实现

```text
/architect 给外部 webhook 做限流。先追踪涉及系统，给两种不同的类型、签名与模块边界形状，再选一个。开放问题用一次性原型回答，先让我看设计。
```

预期走 `architect`。需要观察的布局、时序或方法用 Prototype playbook 在 scratch 做变体，不进生产代码。验收是两种形状及选择理由、原型观察证据。用户明确要先看设计，就停在 review gate，不继续实现。

### 10.8 同一个难题做多方案选型

```text
/arena 为缓存键格式做 5 个候选，各自放独立 worktree。我要看逐项评分、选底理由，以及从落选者嫁接了哪些优点。
```

预期走 Arena 的 Frame、Fan out、Cross-judge、Pick、Graft、Verify。验收是每个候选按 rubric 的评分、裁判建议或跳过原因、主线程自己读完候选后的选择、每处嫁接来源、否决项与最终验证结果。裁判只推荐，不替主线程决定。

### 10.9 对分支做怀疑式审查

```text
/interrogate 审查整个分支，挑剔一点。只报实际的 bug 或行为回归，不要 nitpick，先不要改任何东西。
```

预期走 Interrogate。默认范围是从 merge-base 到工作树的 diff，也可点名 PR 或文件。每个对抗者必须用真实运行证明 finding，主线程重跑命令后才留。验收是 Intent、带精确命令与输出的 Findings、Dropped 及原因。无已证缺陷时写 no verified findings。只报告，不修代码。

### 10.10 多个独立包并行检查

```text
/swarm 对 packages/ 下每个包运行各自的 check.sh，一个包一个 worker，最后只给我一份报告。
```

预期走 Swarm 的独立分片模式，不是 Arena。每份结果含 PASS、ISSUES 或 BLOCKED 与证据，最终是一张结果表、逐条问题、缺口与掉队。涉及具体 commit 或测量时，brief 要给 SHA 和方法。缺证据的报告重派一次，仍缺记 gap，不算通过。

### 10.11 离开电脑，让 agent 自主迁移调用方

```text
/poteto-mode 我去睡了。把每个调用方迁到新解析器，在从 <base> 新建的独立 worktree 里做。
完成标准：旧调用方为零，所有解析器 fixtures 通过，旧 API 删除，最终报告给出证据。
保留决策日志。可逆的实现选择、本地提交和开 ready PR 不用问我，一直做到完成。
不要部署、删数据、force-push 共享分支、合并 PR 或对外发消息；遇到这些停下写清。如果卡了几个小时，停下说明原因。
```

预期由 `figure-it-out` 设计可审计工作流，循环纪律借 Autonomous run。先写可证伪的完成谓词与验证基线，再拆单元。验收是最终谓词状态、迭代数、保留与回滚记录、决策 TSV 路径。DSH 用当前可用的持续目标、定时器或后台 watcher 维持循环，不假定有 `/loop`。离开前先用一个小任务确认 agent 真的能运行验证，而不是只会自称完成。

### 10.12 把 PR 盯到可合并，再按明确授权落地

先让 agent 守 PR，不合并：

```text
/poteto-mode babysit PR 123，把它带到 merge-ready。真实问题修复并推 commit 后再回复，纯噪音给具体反证。不要合并。
```

预期走 Babysit。它先声明 `drive`、`threads-only` 或 `check`，按冲突、review 线程、CI 的顺序处理。验收是 merge-ready 状态或状态报告。它不会 rebase、retarget、force-push 或 merge。冲突需要 owner rebase 时会报告并停。

已确认要合入时，再给具体授权：

```text
/poteto-mode 我明确要求按 Shipping 落地这个已验证的 PR 栈。
```

预期走 Shipping。每个 PR 由独立的 verifier 实跑给 verdict，只从底部合连续已验证的段，合前核对 patch-id 与当前 head，合后回读确认真的 merged 且目标分支正确。验收是落地结果、每个 verdict 的来源、ceiling 与未合原因。泛泛的「看起来不错」不触发合并。

### 10.13 给项目搭可重复的真实行为验证

```text
/create-verification-skill 为这个仓库生成 verify-<app> 技能，让它能像用户一样启动应用、驱动核心工作流，并保存截图、日志和读回的数据作为证据。先调研仓库决定驱动哪一个用户可见功能。
```

预期生成项目本地技能、功能地图与辅助脚本，并自己跑一遍启动、预检、驱动、采证、清理，再确认证据仍在。验收是真实调用与证据，不是只生成了文档。之后在任务里点名使用 `/verify-<app>`。代码变化后运行 `/maintain-verification-skill`。DSH 中按适配器把产物放到项目技能目录，核对实际位置。

### 10.14 写文档、清文案、清代码

```text
/technical-writing 把 v2 配置迁移写成让现有用户能照着做的操作指南，命令和输出必须来自真实运行。
```

随后可单独 `/unslop 审阅这次 README 改动，删空话和套话，保持原意。`。代码提交前用 DSH 的 `deslop` 清理 diff 里的 AI 风格，评审前用 `/no-comments the diff` 审注释。验收是文档模式正确、命令真实可执行、无编造的兼容性结论。`docs-drift` 的报告模式只读，修复模式才改文件。

### 10.15 让仓库不再重复同一种错误

```text
/correct agent 反复新增配置开关却忘记注册到 schema。找出这类错误在仓库里为何一再发生，在最高有效的层级修掉，并证明每个新检查会在过去的真实错误上失败。
```

预期走 `/correct`。它从 commits、reverts、review 评论与规则文件里确认同类至少出现两次，优先用架构消除，其次类型、lint 或 CI、测试，最后才是文档。验收是每类一个 commit、选择的层级与理由、新检查在旧错上失败的证据。`/reflect` 则用于把一次艰难会话的教训回写到技能，修改前等你批准。

---

## 十一、常见坑

| 坑 | 典型症状 | 纠正动作 |
|---|---|---|
| 把 pstack 当自动质量保证 | 装了插件就以为模型不会犯错，回复仍是应该可以 | 它提供流程与检查手段，不改变模型本质。目标、完成标准、真实证据仍要你设定和审阅 |
| 在提示里枚举全部技能与顺序 | 写先 `/architect` 再 `/arena` 再 `/interrogate`，默认 playbook 被搅乱或漏步 | 说目标、完成标准、真实约束和想要的证据。只在想覆盖默认选择或单独调用某技能时点名它 |
| 完成标准空泛或按时长 | 优化一下，写得更好，跑四个小时。最后得到很多动作而不是可检查结果 | 写成能过能不过的谓词，例如旧调用方为零、JSON 可解析、diff 为零、至少提升 50% 且至少 10 次尝试。时长不是完成条件 |
| 先给根因理论，过早锁死第一个设计 | agent 只往你指的方向搜。第一个方案直接进入实现并不断打磨 | 先让它复述问题与目标，再给猜测。设计用原型、`architect` 或 Arena 比较，从运行证据里选 |
| 模式混用 | 想要多方案比稿却用 Swarm 各做一片。想要覆盖矩阵却用 Arena。对纯抽象计划做 Interrogate | Arena 是同题多候选后综合，Swarm 是独立切片或赛跑后汇总，Interrogate 对可运行改动找实证缺陷。Prototype 低成本回答开放问题，`figure-it-out` 设计工作流 |
| 为琐碎改动上重流程 | 改一个明显的拼写错误也做架构评审、形式化验证与多代理辩论 | pstack 主要服务需要严谨的非琐碎任务。按风险匹配检查，简单任务直接做并用最小检查验证 |
| 子代理简报假设它记得父聊天 | 写按刚才说的做，子代理找不到。或直接把整段对话粘进去塞满上下文 | 子代理不共享父对话。简报自足，给目标、范围、文件路径、验收与报告格式。第一行让它读 worker.md。写活用 `poteto-agent` 或按路由技能指定，只读裁判用 `readonly` |
| 多个代理同改一个工作树 | 文件互相覆盖，没人说得清哪些改动是谁的 | 每个写入者自己的 worktree、分支或目录。只读任务可以共享仓库。不要用一句别同时改充当并发控制 |
| 有了 worktree 就以为完全隔离 | 两个代理抢同一端口、数据库、浏览器 profile、模拟器或远端分支 | 先列共享写目标。能拆就拆文件和 key，不能拆就单写者、顺序阶段或锁。worktree 不隔离外部资源 |
| 循环还不会验证就先放飞 | 夜里多开代理，早上得到一堆无人验证的改动 | 先手动走通一次，确认验证技能或测量工具能失败、能看到真实证据，再逐步增加自治与并行 |
| 把 reviewer 自述或绿 CI 当独立验证 | 作者自己说通过，机器人批准，CI 绿了就合。rebase 后继续用旧 verdict | 独立验证者不能是作者。要求真实运行与 verdict。核对它验证的 SHA 与当前 patch。绿 CI 不是 verdict。Interrogate findings 要重跑 |
| 数字不审查 | 热缓存、debug 对 release、一边未调优、只跑一次、只测微基准就报快了 40% | 跑 `benchmark-checklist`。报告 verdict、run 数、范围、limiter、错误与工作计数。重要选项对比不能只做一次 ballpark |
| 测试或形式化工具用错地方 | 每个 bug 都硬造不稳定单测。或所有改动都上 TLA+。或检查从没失败过却称已证明 | TDD 用于便宜清晰的测试路径，否则用最接近的可执行检查。形式化用于测试很少到达的高代价属性，先在破坏变体上证明能失败，范围要诚实 |
| 把自治和审批 never 当完全放行 | 说去睡了或完全自治就部署、删数据、force-push。或把 DSH 的 never 理解成自动批准 | pstack 的 Always pause 仍适用。DSH 的 never 是不弹窗、需要审批就拒绝。泛化自治不等于具体不可逆授权。被宿主拒绝不重试、不换代理绕过 |
| 子代理拿去问人 | 把产品取舍交给子代理看用户想怎样，结果它卡住或擅自决定 | 只有活的根代理有真人回答者。子代理把不可由实验回答的取舍放回结果。可逆选择授权它自决并说明理由 |
| 把上下文塞满 | 主线程直接读巨型日志、整份 transcript、全部候选全文，压缩后丢约束 | 批量阅读交给子代理，主线程要摘要、结论和证据指针。证据放文件或 PR 评论并链接。Arena 选底与 Eval 判定必须由主线程亲自读的部分不能外包 |
| 把 DSH 改写版拿去别的工具，或照抄 Cursor 名称 | 在 Codex 里找 `/poteto-mode`。把 `claude-opus-5-5-xhigh-fast` 当 DSH 模型 id。给 Claude Code 配 `.mdc`。在 DSH 抄 `--profile web` 装错 profile | 其他 harness 用上游原始 `pstack/skills/` 并写适配。DSH 用 `pstack_roles` 和 `models.json`。Claude Code 用 `/pstack:` 前缀与 `rules/pstack-models.md`。安装命令按自己的 profile 与实际版本核对 |
| 角色模型配了就算有多样性 | 九个角色全指向同一模型，却期待跨厂商裁判和不同候选视角 | 用 `pstack_roles` 看实际路由。有多个可用模型时给 runner、裁判池、reviewer、worker 分配真正不同的模型。凑不出异厂商裁判就如实说明跳过 |
| 升级后沿用旧配置与旧路径 | 默认模型变了，旧固定值还生效。DSH 项目里生成到 `.cursor/skills` 没被识别。验证技能与代码漂移 | 升级后重跑 `/setup-pstack` 并回读。DSH 项目技能路径按适配器核对。定期运行维护验证技能，正式验证单独更新并与产品修复分开 |
| 把清理和中断当可逆小事 | 看到 worktree 审计标 safe 就删。`pstack_interrupt` 返回接受就重新派同一分支。把暂停当最终报告 | 清理前核对 pinned 与活跃会话，`wip` 等用户决定，删后报告空间变化。中断只停当前回合，不回滚，先看 diff 与进程。显式暂停要写 `wip:` commit 与恢复说明 |
| 把全部技能当自动能力 | 以为 60 个技能都由 poteto-mode 自动调度，自己从不点名 | 直接补足高杠杆技能，例如 `/interrogate`、`/benchmark-checklist`、`/how`、`/why`、`/teach`、`/sharpen`。不确定就 `/poteto-help` 问哪把工具合适 |

---

## 十二、版本与资料来源

### 12.1 本指南核对的版本

- 本机 `dsh-pstack 0.6.0`，安装在 DSH Desktop 的 `desktop` profile，包内上游 pstack 版本 `0.15.51`。
- 本机 DSH Desktop 为 `dsh-desktop-next 2.0.29-next`。会话预设名单在 2026-12-23 从该版本随包的 `@deepseek-ai/dsh-web-app/presets/*.patch.yml` 与 profile 内 `dsh-pstack/cordis.patch.yml` 核对；模型路由角色快照来自 `pstack_roles`。预设可由其他已安装插件扩充，以当前 DSH 界面为准。
- 上游 `cursor/plugins` 的 `pstack/plugin.json` 在核对日为 `0.15.51`，作者 Lauren Tan，MIT。`dsh-pstack` 作者 leiwang，MIT，社区移植。
- 上游 `pstack/docs/harness/` 在核对日只有 `claude-code.md`。DSH 适配文档来自社区包。Codex、Gemini CLI、OpenCode 的目录说明来自各自公开文档，且可能随版本变化。

数量可以直接从安装目录复核。以本机为例：

```sh
PKG="$HOME/.dsh/profiles/desktop/node_modules/dsh-pstack/dist/pstack"
find "$PKG/skills/poteto-mode/playbooks" -maxdepth 1 -type f -name '*.md' | wc -l  # 22
find "$PKG/skills" -maxdepth 1 -type d -name 'principle-*' | wc -l                 # 24
find "$PKG/skills" -mindepth 1 -maxdepth 1 -type d | wc -l                         # 60
```

### 12.2 主要来源

- [pstack README 与总览](https://github.com/cursor/plugins/tree/main/pstack)
- [pstack plugin.json](https://github.com/cursor/plugins/blob/main/pstack/plugin.json)
- [poteto-mode 规则与技能索引](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/SKILL.md)
- [pstack 官方指南](https://github.com/cursor/plugins/tree/main/pstack/docs/guide)
- [Claude Code 适配表](https://github.com/cursor/plugins/blob/main/pstack/docs/harness/claude-code.md)
- [dsh-pstack 社区仓库](https://github.com/l246804/dsh-pstack)
- 本机随包路径 `~/.dsh/profiles/desktop/node_modules/dsh-pstack/dist/pstack/`，包括 `README.md`、`docs/guide/`、`docs/harness/dsh.md`、`skills/`。DSH 安装与角色部分同时核对了该包的 `README.zh.md`、`package.json`、上游清单 `dist/pstack/plugin.json`、`cordis.patch.yml` 与 `$DSH_HOME/pstack/models.json`。DSH 会话预设另核对了本机应用包内 `@deepseek-ai/dsh-web-app/presets/` 的五个声明，以及 `dsh-pstack/cordis.patch.yml` 注册的三个 pstack 预设。
- 其他 agent 的 skills 目录：[Codex skills](https://developers.openai.com/codex/skills)、[Gemini CLI skills](https://geminicli.com/docs/cli/skills/)、[OpenCode skills](https://opencode.ai/docs/skills/)。这些是目标工具自身的文档，不是 pstack 官方适配。

规则与版本会更新。安装目录里的 `SKILL.md`、playbook 与 `plugin.json` 是最终依据。读指南发现某条命令或数量不符时，先核对版本，再查对应源文件。
