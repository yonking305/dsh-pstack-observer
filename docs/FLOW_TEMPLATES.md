# 流程样板索引

这里是使用当前工作台视觉语言制作的隔离交互原型截图，用来确认 22 个 playbook 的流程差异，以及没有合适 playbook 时的兜底路径和直接调用技能的展示方式。图中会话、命令、数字、日志和证据全部是合成示例；**产品代码尚未实现这些流程模板**，当前插件仍只根据实际观察到的会话证据生成工作流。

四张常用样板和一张详情抽屉的说明见 [README 的「流程样板提案」](README.md#流程样板提案尚未实现)。

额外两张抽屉样板展示条件方法与测量裁决如何拆到节点详情：

![Feature 分派实现抽屉：展示 arena 作为条件方法](assets/flow-templates/feature-drawer.png)

![性能优化对比裁决抽屉：展示 verdict 解释与 benchmark-checklist](assets/flow-templates/perf-drawer.png)

## 只读调查与诊断

这些问题默认停在解释或有引用的诊断，不顺手改代码、不开 PR。

### 05 · Investigation

阅读相关代码，动机问题调用 `why`，交付带引用的事实、推断或取舍建议。结论指向改动时交回用户重新路由。

![Investigation 流程样板](assets/flow-templates/investigation.png)

### 06 · Runtime forensics

对活进程取 CPU profile、heap snapshot 或 CDP trace，缩减到关键证据，必要时插探针证实机制，再映射源码。默认只诊断，原因明确后交回 Bug fix 或 Perf issue。

![Runtime forensics 流程样板](assets/flow-templates/runtime-forensics.png)

### 07 · Trace forensics

读取已经存在的 cpuprofile、trace、spindump 或 heap snapshot，先转成可查询形状，再找热点帧、阻塞原因或 retainer chain。有前后配对捕获才确认，否则只报告 artifact 支持的最强假设。

![Trace forensics 流程样板](assets/flow-templates/trace-forensics.png)

## 持续改进与设计验证

### 08 · Hillclimb

冻结单一指标、方向、目标加最少尝试次数，先证明测量工具敏感并校准，再用 `decision.tsv` 记录每轮。一次只改变一个假设，超过噪声且回归门通过才保留，否则完整回滚；平台期换方法，不放宽目标。

![Hillclimb 流程样板](assets/flow-templates/hillclimb.png)

### 09 · Prototype

先明确原型要回答哪个决定，在隔离 scratch 目录用最轻技术搭一次性原型，把备选放同一切换器，用截图、交互、计时或输出观察后再推荐。输出是决定和证据，不是生产代码。

![Prototype 流程样板](assets/flow-templates/prototype.png)

### 10 · Visual parity

迁移前冻结真实组件各状态的截图基线，禁止改 harness、基线或组件结构凑 diff；共享原语先迁，一次一个组件，逐组件图像 diff 必须为零。非零就回到该组件修正。

![Visual parity 流程样板](assets/flow-templates/visual-parity.png)

## 技能与评估

### 11 · Authoring a skill

明确技能要改变哪个决策，用直接、精简的指令写或改 SKILL.md，校验 frontmatter、引用与交叉链接，结构性技能按需写测试，最后用 opening-a-pr 交付。纯主观技能不为走流程硬造测试。

![Authoring a skill 流程样板](assets/flow-templates/authoring-a-skill.png)

### 12 · Eval

预注册变体、任务、检查、排除规则和 promote 阈值，建消毒目录与自然提示，并行运行候选并按需多次试验。确定性检查优先，主观维度再盲审，从真实 transcript 核查依从与污染，最后给出 promote、trim 或 reject 建议。它不是功能验收或性能基准。

![Eval 流程样板](assets/flow-templates/eval.png)

## PR 运维与自主交付

### 13 · Babysit

先声明 `drive`、`threads-only` 或 `check`；按冲突、review 线程、CI 的顺序看守。只修 diff 自己的真实问题并推 commit，flaky 给一次 fresh build；冲突交 owner，从不合并、rebase、retarget 或 force-push。

![Babysit 流程样板](assets/flow-templates/babysit.png)

### 14 · Shipping

取得明确落地授权后，每个 PR 由没写代码的 verifier 实跑并给出 PASS、PASS+NOTES 或 FAIL。核对 verdict 是否仍覆盖当前 patch，只合栈底起的连续已验证段，自底向上一次合一个并回读，到 ceiling 停止。

![Shipping 流程样板](assets/flow-templates/shipping.png)

### 15 · Opening a PR

在独立 worktree 从 trunk 整理小而有顺序的提交，提交前 deslop；写不超过 40 行的 ready PR 简报，按 Why、What changed、Scope、Tradeoffs、Blast Radius、Verification 排序。开好即结束，不自动 babysit。

![Opening a PR 流程样板](assets/flow-templates/opening-a-pr.png)

### 16 · Autonomous run

把完成条件写成可证伪退出谓词，选唤醒机制；每轮最小改动、在真实产物上验证，推进才提交，否则丢弃并记录。用 `show-me-your-work` 记录决策，平台期换方法，只交回不可逆、真实偏好或真实死路。

![Autonomous run 流程样板](assets/flow-templates/autonomous-run.png)

### 17 · Autopilot-full

先尊重 operator gates；每个 PR 一个 owner 从 trunk 并行构建，code-ready 后才进入独立 swarm 与 live lane 验证。root 审计回执与门禁，放松门禁需 fresh countersign；owner 只合当前 trunk 上已验证的代码，root 周期审计直到队列清空。

![Autopilot-full 流程样板](assets/flow-templates/autopilot-full.png)

### 18 · Autopilot-stack

沿用 Autopilot-full 的 owner、独立验证与 root 审计，但到每个 PR 已验证且当前 head green 就停，把清单交给 operator，不合并。只有确实依赖父 PR 才堆栈，交接后无明确 go 不再 push。

![Autopilot-stack 流程样板](assets/flow-templates/autopilot-stack.png)

## 接手、暂停、计划与清理

### 19 · Session pickup

定位旧 transcript、分支或云代理线索，重建分支、工作树、todo 与决策，对比已完成和待办，不重做已完成工作。继承的通过声明必须在真实产物复核，然后把剩余工作路由给匹配 playbook。

![Session pickup 流程样板](assets/flow-templates/session-pickup.png)

### 20 · Pause safely

用户明确说暂停或上下文将压缩、重启离线时，停在原子步骤边界，取消嵌套子代理，不新开 PR 或 push；把未提交改动做 wip commit，并写上下文外的恢复说明。报告停点，不冒充最终交付。

![Pause safely 流程样板](assets/flow-templates/pause-safely.png)

### 21 · Multi-phase plan

一两个文件的小改跳过计划。多阶段任务先用原型解决开放问题，再写落地顺序、依赖图、每 PR 可碰文件与唯一改动，为每个 PR 写 unit、live、perf 三类验证框。交回后停，等明确 go 才实现。

![Multi-phase plan 流程样板](assets/flow-templates/multi-phase-plan.png)

### 22 · Worktree cleanup

先记录磁盘并跑审计脚本，分桶只是建议；结合 pinned 与活跃会话、必要时派子代理读真实记录核对。clean、merged、不在用可清；wip 或在用暂停展示证据。过程不可逆，逐路径清理后复测磁盘并报告保留原因。

![Worktree cleanup 流程样板](assets/flow-templates/worktree-cleanup.png)

## 没有 Playbook 时

### 23 · 兜底技能 `figure-it-out`

不是第 23 个 playbook。没有更窄模板匹配时，先交付一条可审计、按风险定严谨度的自定义工作流：Phase A 画框并写可证伪谓词，Phase B 先搭验证工具和旧基线再拆原子单元，Phase C 每个单元都是实验，Phase D 记决策轨迹，Phase E 在真实产品对整体验收并把重复纠正编码成检查。

![figure-it-out 兜底自定义流程样板](assets/flow-templates/figure-it-out.png)

### 24 · 独立技能 `interrogate`

用户直接点名技能时没有经过 `poteto-mode` 选择 playbook，主线就是技能本身。`/interrogate` 确定 diff 范围，让多个只读对抗者找问题，主线程逐条重跑复现命令，只保留可复现且违背用户意图的缺陷，交付 Intent、Findings、Dropped，不修改代码。其他独立技能若本次没有实际读取或调用就不出现在流程里；未参与的技能只留在技能库。

![直接调用 interrogate 的独立技能样板](assets/flow-templates/skill-interrogate.png)
