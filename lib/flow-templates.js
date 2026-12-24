/**
 * Static workflow templates for the 22 pstack playbooks plus the figure-it-out
 * fallback and the standalone interrogate skill. These definitions describe
 * expected phases, methods and principle checkpoints. Synthetic sample values
 * are template examples only, never observations from a live session.
 */
export const FLOW_TEMPLATES = [
  {
    "id": "bug-fix",
    "index": "01",
    "label": "修改缺陷",
    "short": "失败 → 修复 → 同表面通过",
    "heading": "从失败复现到同表面通过",
    "subtitle": "先证明缺陷存在，再用运行时证据定位根因；修复后回到原表面，用同一复现步骤对照前后证据。",
    "prompt": "/poteto-mode 用户重试后收到两条通知。先复现，再修复并验证；给我看失败复现和修复后通过的原始输出。",
    "gateBadge": "证据闭环",
    "stages": [
      "复现",
      "定位",
      "修复",
      "复验",
      "提交",
      "交付"
    ],
    "loop": {
      "from": 3,
      "to": 2,
      "label": "未通过 / 不确证 / 错表面 → 回到根因与修复"
    },
    "nodes": [
      {
        "icon": "bug",
        "title": "复现并留证",
        "state": "基线证据",
        "tone": "done",
        "meta": "原表面 · 预期 vs 实际",
        "chips": [
          {
            "text": "先证明它存在",
            "tone": "green"
          },
          {
            "text": "原步骤可重跑",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "先在能观察到缺陷的真实表面自己复现，并把失败状态保存为之后可对比的基线。",
          "actions": [
            "驱动真实用户路径；不能直接触发时，收紧条件、合成触发或插探针直到它发生。",
            "保存预期与实际、触发输入和步骤、环境，以及原始证据的位置。",
            "只有失败基线还不能宣布修复，它先证明缺陷存在，并给修复后留下对照物。"
          ],
          "evidence": [
            {
              "label": "失败基线",
              "value": "重试后通知数 = 2，预期 1",
              "note": "示例状态读回，不是最终结论",
              "tone": "red"
            },
            {
              "label": "证据载体",
              "value": "请求日志 + 通知列表",
              "note": "记录时间、关联 ID 与原始字段",
              "tone": "cyan"
            },
            {
              "label": "复现入口",
              "value": "同一账号、同一步骤、同一脚本",
              "note": "修复后用原复现重跑",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "control-ui / verify-<app>",
              "role": "驱动与采证",
              "note": "项目本地验证技能或控制技能负责启动、驱动、采证和清理。"
            },
            {
              "name": "tdd",
              "role": "条件方法",
              "note": "只有存在便宜清晰的本地测试路径时，才先写会因正确原因失败的回归测试。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "把“我觉得修好了”改成“真实失败证据先出现”；原表面优先于构建和静态检查通过。",
              "proof": "示例：修复前失败输出或截图已保存。"
            },
            {
              "name": "Fix Root Causes",
              "zh": "修根因",
              "state": "required",
              "claim": "复现只是起点；看到抛错位置不等于找到机制，先不要加 guard 压住症状。",
              "proof": "下一步用运行时证据确认机制。"
            }
          ]
        }
      },
      {
        "icon": "search",
        "title": "定位根因机制",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "假设 → 运行时二分",
        "chips": [
          {
            "text": "why",
            "tone": "violet"
          },
          {
            "text": "证据排除假设",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "用运行时证据做二分排除，找到第一次做错决定或漏处理合法状态的位置。",
          "actions": [
            "列出候选假设，用受影响子系统的 trace 和回归史补全假设。",
            "每轮选能最大缩小问题空间的切分，通过日志、探针或调试器取得运行时证据。",
            "确认仍然成立的机制之后，才进入 architect 或实现；猜测不能写成根因。"
          ],
          "evidence": [
            {
              "label": "定位方法",
              "value": "候选假设 → 二分 → 运行时证据",
              "note": "每轮排除明确写出来",
              "tone": "cyan"
            },
            {
              "label": "待证机制",
              "value": "示例：重试时再次入队同一通知",
              "note": "探针或日志确认后才成立",
              "tone": "amber"
            },
            {
              "label": "被排除",
              "value": "“可能是并发竞争”没有运行时证据",
              "note": "保留为未知，不写成结论",
              "tone": "neutral"
            }
          ],
          "skills": [
            {
              "name": "why",
              "role": "路由方法",
              "note": "动机或回归史问题从引入目标的提交、PR 讨论与后续改动中找证据。"
            }
          ],
          "principles": [
            {
              "name": "Fix Root Causes",
              "zh": "修根因",
              "state": "evidence",
              "claim": "把修复指向第一次做错决定的机制，先判断触发状态本身是否合法。",
              "proof": "示例：日志与探针显示重复通知由重试路径再次入队导致。"
            },
            {
              "name": "Attack the Premise",
              "zh": "攻击前提",
              "state": "required",
              "claim": "如果多个共享同一前提的修复反复失败，先写下共同前提并设计能反驳它的观察。",
              "proof": "没有证据的连续补丁不再叠加。"
            }
          ]
        }
      },
      {
        "icon": "fix",
        "title": "最小修复",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "证据支持 · 跨边界先 architect",
        "chips": [
          {
            "text": "architect · 条件",
            "tone": "violet"
          },
          {
            "text": "Laziness Protocol",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "只修运行时证据指向的原因；跨函数边界时先定形状，再让实现发生在受控范围内。",
          "actions": [
            "跨函数边界时先用 architect 定核心类型、所有权和调用边界。",
            "把有具体文件范围和验收标准的实现交给子代理，主线程保留设计、审查和验证。",
            "只保留证据支持的改动；“可能有用”的防线、重构或顺手优化不随修复发货。"
          ],
          "evidence": [
            {
              "label": "修复范围",
              "value": "示例：只改通知任务的幂等判定",
              "note": "不改重试框架，不顺手重构无关路径",
              "tone": "cyan"
            },
            {
              "label": "不进入修复",
              "value": "无证据的“顺手加去重层”",
              "note": "留在假设区，验证后再说",
              "tone": "amber"
            },
            {
              "label": "产出",
              "value": "最小 diff + 可审查的修改理由",
              "note": "每行改动能追溯到运行时证据",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "architect",
              "role": "条件方法",
              "note": "修改跨越函数或模块边界时先定数据形状和边界；范围局部则不为了流程加设计仪式。"
            }
          ],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "只保留最低成本、证据支持的改动；能删重复路径就不新增一层抽象。",
              "proof": "示例说明：修复限制在根因链路，不改变整体重试架构。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "同表面复验",
        "state": "证据门",
        "tone": "done",
        "meta": "原步骤重跑 · 同字段对比",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "不是只跑单测",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "修复是否成立，要看原复现现在是否通过，并和修复前基线对比同一观察字段。",
          "actions": [
            "在原表面重跑原始复现，保持触发输入、环境、操作步骤和观察方法一致。",
            "对比修复前失败与修复后通过的证据；UI 看同一位置，日志看同一字段，性能看同一指标。",
            "不确证、换错表面、或仅附加的单测通过都不能算通过；失败就回到根因或修复。"
          ],
          "evidence": [
            {
              "label": "修复前",
              "value": "FAIL · 通知数 = 2",
              "note": "原复现输出",
              "tone": "red"
            },
            {
              "label": "修复后",
              "value": "PASS · 通知数 = 1",
              "note": "同一复现步骤、同一读回字段",
              "tone": "green"
            },
            {
              "label": "对照条件",
              "value": "同输入 / 同环境 / 同观察面",
              "note": "不确证或错表面不算通过",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "control-ui / verify-<app>",
              "role": "驱动与采证",
              "note": "用同一真实入口重跑，保留更新后的截图、日志或读回值。"
            },
            {
              "name": "tdd",
              "role": "条件补充",
              "note": "已有回归测试的，再跑同一测试；测试是补充证据，不替代原表面。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "把完成标准绑在真实产物上，修复后通过必须能与失败基线直接对照。",
              "proof": "示例：同一脚本修复前 FAIL、修复后 PASS。"
            },
            {
              "name": "Test Behavior, Not Implementation",
              "zh": "测行为不测实现",
              "state": "evidence",
              "claim": "断言用户可观察的通知数和通知内容，而不是内部调用了哪个 helper。",
              "proof": "示例回归断言通知表条数，不锁私有调用顺序。"
            }
          ]
        }
      },
      {
        "icon": "commit",
        "title": "整理证据提交",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "失败复现先于修复进入历史",
        "chips": [
          {
            "text": "tdd · 条件",
            "tone": "violet"
          },
          {
            "text": "可验证提交单元",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "让提交顺序和证据顺序一致：先能失败，再修复，再确认为什么通过。",
          "actions": [
            "便宜清晰的本地测试路径下，让失败回归测试的提交早于修复提交。",
            "每个提交都以可检查状态结束；最小修复与无关清理分开。",
            "测试路径昂贵或不清晰时，不硬造脆弱测试；使用最接近的可执行检查并说明原因。"
          ],
          "evidence": [
            {
              "label": "示例提交顺序",
              "value": "a41c2d 失败复现 → 8be901 最小修复",
              "note": "失败复现早于修复进入历史",
              "tone": "green"
            },
            {
              "label": "提交单元",
              "value": "每个提交都有可检查状态",
              "note": "实现、验证、清理不揉成一大笔",
              "tone": "cyan"
            },
            {
              "label": "跳过条件",
              "value": "不硬造坏测试",
              "note": "记录为什么改用脚本、日志断言或原复现",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "tdd",
              "role": "条件方法",
              "note": "只在便宜清晰或用户明确要求时先写失败测试；不为了走 TDD 强造坏测试。"
            }
          ],
          "principles": [
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "让提交历史自己证明失败、修复和通过的顺序，每个单元结束都可验证。",
              "proof": "示例：失败复现提交早于修复提交。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "Opening a PR",
        "state": "交付步骤",
        "tone": "neutral",
        "meta": "根因 + 最小修复 + 原始输出",
        "chips": [
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          },
          {
            "text": "交付可复查",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "把根因、修复和可复查的支持证据交给审查者与用户，而不是只说“已修复”。",
          "actions": [
            "在独立 worktree 整理小的有序提交，提交前清理 diff，不混入无关改动。",
            "写清什么坏了、根因、最小修复、如何验证，并逐字给出失败复现和修复后通过的输出。",
            "长日志放 artifact 或 PR 评论并链接；打开 ready PR 后不自动开始 babysit。"
          ],
          "evidence": [
            {
              "label": "PR 正文",
              "value": "根因、最小修复、真实证据与限制",
              "note": "只保留有内容的标题项",
              "tone": "cyan"
            },
            {
              "label": "最终回复",
              "value": "逐字给出失败与通过的复现输出",
              "note": "可读结论 + 原始证据路径",
              "tone": "green"
            },
            {
              "label": "边界",
              "value": "开 PR 后不自动 babysit",
              "note": "下一步由用户或新请求触发",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "整理提交并写简洁、可复查的 ready PR；不建 draft，长证据链接化。"
            },
            {
              "name": "deslop",
              "role": "提交前清理",
              "note": "清理 diff 里 AI 风格的冗余注释和防御，保持行为不变。"
            },
            {
              "name": "unslop",
              "role": "回复整理",
              "note": "去掉空话，保留具体根因、修复和证据，不改原意。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "交付材料保留原始输出与证据路径，不只给“通过”的结论。",
              "proof": "示例：最终回复能指向可复查的失败和通过记录。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "compare",
      "title": "同表面证据闭环",
      "tag": "示例证据",
      "tagTone": "green",
      "before": {
        "tone": "red",
        "label": "修复前 · 失败基线",
        "value": "FAIL · 通知数 2",
        "meta": "同一重试动作 · 稳定复现"
      },
      "bridge": {
        "label": "同一复现步骤",
        "meta": "同输入 · 同环境 · 同观察字段",
        "verdict": "同一判据 · 同表面",
        "verdictTone": "green"
      },
      "after": {
        "tone": "green",
        "label": "修复后 · 同表面复验",
        "value": "PASS · 通知数 1",
        "meta": "原始复现重跑 · 读回同一字段"
      }
    }
  },
  {
    "id": "feature",
    "index": "02",
    "label": "新增功能",
    "short": "定形状 → 实现 → 真实路径验收",
    "heading": "从受影响系统到真实路径验收",
    "subtitle": "先定数据形状和并行边界，再分派实现；在真实用户路径验证新行为和旧契约，按需走候选或对抗审查。",
    "prompt": "/poteto-mode 给导出命令加 --json。文本输出保持逐字节不变。在样本项目上验证两种输出，给我命令和输出。",
    "gateBadge": "真实路径",
    "stages": [
      "追踪",
      "定形状",
      "并行检查点",
      "实现",
      "验收",
      "交付"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "追踪受影响系统",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "入口 · 调用链 · 现有契约",
        "chips": [
          {
            "text": "先读机制",
            "tone": "cyan"
          },
          {
            "text": "不先写代码",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "先追踪会受影响的入口、数据流和调用边界，再决定实现形状。",
          "actions": [
            "追 CLI 参数解析、导出 formatter、stdout 和所有受影响消费者。",
            "记下旧行为契约：默认文本输出必须逐字节不变。",
            "不熟悉的子系统可先查 how；动机历史再查 why，视野之外不盲改。"
          ],
          "evidence": [
            {
              "label": "受影响路径",
              "value": "导出命令 → 文本 formatter → stdout",
              "note": "示例链条，从真实代码追踪",
              "tone": "cyan"
            },
            {
              "label": "旧契约",
              "value": "默认文本输出逐字节不变",
              "note": "新功能不能悄悄改变旧路径",
              "tone": "green"
            },
            {
              "label": "新行为",
              "value": "--json 返回可解析 JSON",
              "note": "字段与错误路径符合新数据形状",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "how",
              "role": "可选查阅",
              "note": "解释现有机制与所有权；不是每个 Feature 都必调，由不熟悉程度决定。"
            }
          ],
          "principles": [
            {
              "name": "Foundational Thinking",
              "zh": "基础思维",
              "state": "required",
              "claim": "先看核心类型、数据流和共享状态，再安排实现与并行；不要边写边发现边界。",
              "proof": "示例：先画出导出路径与新旧输出契约。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "先定数据形状",
        "state": "设计步骤",
        "tone": "review",
        "meta": "architect · 单一所有权与边界",
        "chips": [
          {
            "text": "architect",
            "tone": "violet"
          },
          {
            "text": "Model the Domain",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "写逻辑前先用 architect 定核心类型、所有权和边界，让实现有明确形状可接。",
          "actions": [
            "列出受影响的系统与状态，先给出至少两种不同的数据或模块形状。",
            "选择每个状态有单一所有者、调用者知道最少的形状。",
            "把外部输入解析收在边界，内部信任 typed model；设计有争议时可转 arena。"
          ],
          "evidence": [
            {
              "label": "示例形状",
              "value": "ExportFormat = text | json",
              "note": "判别联合让非法格式不可表示",
              "tone": "cyan"
            },
            {
              "label": "模块边界",
              "value": "CLI 参数解析 / 文本 renderer / JSON renderer",
              "note": "formatter 保持纯函数，输出职责分开",
              "tone": "green"
            },
            {
              "label": "取舍",
              "value": "不改变默认文本路径",
              "note": "引入新格式不顺手重写旧输出",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "architect",
              "role": "路由方法",
              "note": "跨函数边界或改公共契约时先定数据形状、所有权与边界；大或有争议的设计转 arena。"
            }
          ],
          "principles": [
            {
              "name": "Model the Domain",
              "zh": "为领域建模",
              "state": "evidence",
              "claim": "把输出格式建成清晰的数据形状和分支，而不是在 formatter 里继续散落 if/else。",
              "proof": "示例：ExportFormat 与两个纯 renderer 组成明确边界。"
            },
            {
              "name": "Foundational Thinking",
              "zh": "基础思维",
              "state": "stated",
              "claim": "在实现前确定核心类型、数据形状和访问模式，让后续实现只是填充。",
              "proof": "示例设计说明：先定模型，再委派编码。"
            }
          ]
        }
      },
      {
        "icon": "plan",
        "title": "写并行检查点",
        "state": "计划步骤",
        "tone": "neutral",
        "meta": "阻塞项 · 切片 · 共享状态 · 最小拆分",
        "chips": [
          {
            "text": "4 项 todo",
            "tone": "cyan"
          },
          {
            "text": "不适用也留项",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "在委派前写清并行边界，决定谁先做、哪些切片独立、什么不能同时写、最小安全拆分是什么。",
          "actions": [
            "把四项写成 todo：阻塞第一步、独立工作流、共享可变状态、最小安全拆分。",
            "不适用也保留条目并写 n/a 原因，不静默删项。",
            "独立切片才并行；共享写先拆目标，只有真实不变量才串行。"
          ],
          "evidence": [
            {
              "label": "阻塞项",
              "value": "数据形状与旧输出契约先冻结",
              "note": "后续实现才能并行",
              "tone": "amber"
            },
            {
              "label": "独立切片",
              "value": "文本兼容验证 / JSON 渲染实现",
              "note": "无文件或状态写冲突才并行",
              "tone": "cyan"
            },
            {
              "label": "共享状态",
              "value": "同一 formatter 文件默认一个写者",
              "note": "写入目标先拆开，不靠口头约定",
              "tone": "violet"
            },
            {
              "label": "最小安全拆分",
              "value": "耦合改动交给一个 owner",
              "note": "不为并行把强耦合功能硬切碎",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Separate Before Serializing Shared State",
              "zh": "先分离共享状态再串行化",
              "state": "evidence",
              "claim": "共享写默认拆成独立目标；只有真实不变量才串行。",
              "proof": "示例：检查点点名共享 formatter 文件并只保留一个写者。"
            },
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "required",
              "claim": "每个切片以可检查状态结束，验证后再开始下一个。",
              "proof": "写进吞吐检查点的阻塞项与验证顺序。"
            }
          ]
        }
      },
      {
        "icon": "split",
        "title": "分派实现",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "子代理 owner · 多合法形状用 arena",
        "chips": [
          {
            "text": "arena · 条件",
            "tone": "violet"
          },
          {
            "text": "主线程审查",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "主线程把有范围的实现委派出去，仍保有数据形状、审查和最终验证；多个合法形状时用 arena 比候选。",
          "actions": [
            "简报明确文件范围、命名数据形状、组织结构和成功标准。",
            "只有实现存在多种合法形状，如错误处理、抽象层或测试结构，才委派 arena 生成候选。",
            "主线程读完全部候选、选底座并手工嫁接，不接受子代理“全部通过”的自述。"
          ],
          "evidence": [
            {
              "label": "简报包含",
              "value": "文件范围 / 数据形状 / 成功标准",
              "note": "子代理不依赖父对话上下文",
              "tone": "cyan"
            },
            {
              "label": "何时 arena",
              "value": "错误表示、抽象层或测试结构有多个合法形状",
              "note": "条件是“多种合法形状”，不是所有 Feature",
              "tone": "violet"
            },
            {
              "label": "主线程保留",
              "value": "读候选 / 选底座 / 审 diff / 真实验证",
              "note": "实现可委派，判断不可外包",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "arena",
              "role": "条件方法",
              "note": "并行候选 → 异厂商只读裁判评分 → 主线程自己选底座并手工嫁接 → 真实验证。"
            }
          ],
          "principles": [
            {
              "name": "Exhaust the Design Space",
              "zh": "穷尽设计空间",
              "state": "required",
              "claim": "实现有多个合法形状时先比较 2–3 个候选，不直接选脑海里第一个方案。",
              "proof": "条件：只在 arena 触发时执行；单一清晰形状不走重流程。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "真实路径验收",
        "state": "证据门",
        "tone": "done",
        "meta": "文本字节不变 · JSON 可解析",
        "chips": [
          {
            "text": "双路径实跑",
            "tone": "green"
          },
          {
            "text": "不是只跑单测",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "在真实用户路径同时验证新能力和旧契约：新格式可用，旧文本输出保持逐字节不变。",
          "actions": [
            "在样本项目真实运行文本和 JSON 两种命令，保留命令、退出码与原始输出。",
            "对文本做修复前后逐字节哈希或 diff 对照；对 JSON 做解析和字段断言。",
            "不确证或错表面不算通过；设计有争议时在交付前补 interrogate。"
          ],
          "evidence": [
            {
              "label": "文本兼容",
              "value": "旧新输出逐字节一致",
              "note": "示例：sha256 相同，或 diff 为空",
              "tone": "green"
            },
            {
              "label": "新能力",
              "value": "--json 可解析且字段符合形状",
              "note": "用户可观察输出，不锁内部 helper",
              "tone": "cyan"
            },
            {
              "label": "真实表面",
              "value": "真实 CLI 退出码 + stdout / stderr",
              "note": "错误路径也保留原始输出",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "control-cli",
              "role": "驱动真实表面",
              "note": "通过真实 CLI 入口驱动并采证；UI 类功能改用 control-ui 或项目验证技能。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "新功能必须真的在真实路径跑通；静态检查或编译通过不能替代用户路径。",
              "proof": "示例：真实 CLI 跑两种输出，保留命令与原始结果。"
            },
            {
              "name": "Test Behavior, Not Implementation",
              "zh": "测行为不测实现",
              "state": "evidence",
              "claim": "断言 CLI 输出、退出码与可解析格式，不绑定私有 helper 的调用次数。",
              "proof": "示例：文本 diff + JSON 解析与字段断言。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "整理提交与交付",
        "state": "交付步骤",
        "tone": "neutral",
        "meta": "小步提交 · 有争议才 interrogate · PR",
        "chips": [
          {
            "text": "interrogate · 条件",
            "tone": "violet"
          },
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "按顺序提交和交付；设计有争议时增加对抗审查，但最终仍落在可复查的 ready PR。",
          "actions": [
            "把实现与验证整理为小而有顺序的提交，每个提交可审查、可回退。",
            "设计或有争议改动在 ship 前走 interrogate；主线程重跑 finding 后只留真实缺陷。",
            "运行 opening-a-pr 写 Why、What changed、Verification 等有内容的标题，展示真实验证。"
          ],
          "evidence": [
            {
              "label": "提交",
              "value": "实现与验证小步可回退",
              "note": "不把无关改动捆进一个提交",
              "tone": "green"
            },
            {
              "label": "评审门",
              "value": "有争议才 interrogate",
              "note": "finding 必须能重跑，纯风格意见不收",
              "tone": "violet"
            },
            {
              "label": "PR",
              "value": "设计取舍 + 双路径真实证据 + 开放问题",
              "note": "空标题删去，长证据链接化",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "interrogate",
              "role": "条件审查",
              "note": "设计有争议或需要找真实 bug 时才在交付前调用；只报告 Intent、Findings、Dropped。"
            },
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "整理提交、清理 diff、写 ready PR，不自动开始 babysit。"
            }
          ],
          "principles": [
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "小步实现和验证，每个提交有明确可检查状态，再进入下一步。",
              "proof": "示例：设计、实现、双路径验证按顺序进入提交历史。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "条件方法与评审门",
      "tag": "按需触发 · 不占主链",
      "tagTone": "violet",
      "items": [
        {
          "tone": "violet",
          "badge": "条件 · arena",
          "title": "实现有多个合法形状时",
          "body": "并行候选 → 异厂商只读裁判按 rubric 评分 → 主线程读完候选选底座、手工嫁接 → 真实验证。",
          "chips": [
            "Frame",
            "Fan out",
            "Cross-judge",
            "Pick",
            "Graft",
            "Verify"
          ],
          "note": "裁判只给建议，最终选择由主线程负责；候选趋同可直接采用共识。"
        },
        {
          "tone": "violet",
          "badge": "条件 · interrogate",
          "title": "设计有争议或风险改动时",
          "body": "对抗者找问题 → 每条 finding 必须能真实运行 → 主线程逐条重跑命令 → 只保留违背用户意图的缺陷。",
          "chips": [
            "Intent",
            "Findings",
            "Dropped"
          ],
          "note": "只报告不修代码；不把风格意见或未来风险当 bug。"
        }
      ]
    },
    "railLinks": [
      {
        "from": 3,
        "x": 774
      },
      {
        "from": 5,
        "x": 1218
      }
    ]
  },
  {
    "id": "refactoring",
    "index": "03",
    "label": "重构",
    "short": "钉基线 → 小步等价 → 保住可读性",
    "heading": "从行为基线到等价交付",
    "subtitle": "只改结构、不改可观察行为：先把旧契约钉住，再先减后加、小步迁移，并证明行为等价且读者负担确实下降。",
    "prompt": "/poteto-mode 把解析逻辑收进一个模块，零行为变化。先记录当前输出，重构后证明逐字节一致。",
    "gateBadge": "行为等价",
    "stages": [
      "钉基线",
      "定目标",
      "做减法",
      "小步迁移",
      "等价复验",
      "交付"
    ],
    "loop": {
      "from": 4,
      "to": 3,
      "label": "仍不等价 → 修正或回退，不进入下一步"
    },
    "nodes": [
      {
        "icon": "pin",
        "title": "钉住行为基线",
        "state": "基线证据",
        "tone": "done",
        "meta": "先记录真实输出，再动结构",
        "chips": [
          {
            "text": "characterization / 快照",
            "tone": "cyan"
          },
          {
            "text": "类型检查不算契约",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "在移动任何结构前，先用测试、快照或等价工具把当前可观察行为钉住。",
          "actions": [
            "追踪受影响子系统的公开契约，写出 characterization test、snapshot 或 equivalence harness。",
            "如果区域没有覆盖，先写 pin 再动结构；基线来自改前的真实旧实现。",
            "类型检查和 lint 只证明静态约束，不能代替行为等价基线。"
          ],
          "evidence": [
            {
              "label": "改前基线",
              "value": "解析器 fixtures 的真实输出 / snapshot",
              "note": "示例基线在旧实现上先跑通并冻结",
              "tone": "green"
            },
            {
              "label": "观察范围",
              "value": "公开可观察输出与状态",
              "note": "不绑定私有 helper 或内部调用顺序",
              "tone": "cyan"
            },
            {
              "label": "不可替代",
              "value": "typecheck / lint 通过 ≠ 行为等价",
              "note": "不把静态检查当行为契约",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "先固定真实旧行为作为可重放基线，之后每一步都用同一真实产物对照。",
              "proof": "示例：改前输出或快照已保存并可重放。"
            },
            {
              "name": "Test Behavior, Not Implementation",
              "zh": "测行为不测实现",
              "state": "evidence",
              "claim": "行为 pin 只观察公开输出与状态，允许内部结构改变。",
              "proof": "示例：基线比较输出/快照，不断言私有函数。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "指出目标形状",
        "state": "设计步骤",
        "tone": "review",
        "meta": "缺什么结构 · 建成今天会怎样",
        "chips": [
          {
            "text": "Model the Domain",
            "tone": "cyan"
          },
          {
            "text": "architect · 条件",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "说清现有代码缺哪种数据形状或边界，以及如果今天从零设计会建成什么样。",
          "actions": [
            "用领域结构表达问题：缺失的分支删除、非法状态不可表示，而不是仅仅换文件名或加间接层。",
            "写明目标模块布局、类型与调用图；形状已经清楚且局部时保留 boring code。",
            "目标形状跨函数边界时，先用 architect 定边界再移动代码。"
          ],
          "evidence": [
            {
              "label": "缺失结构",
              "value": "重复分支与散落的解析类型假设",
              "note": "示例问题：形状不清晰而不是风格不好",
              "tone": "amber"
            },
            {
              "label": "目标形状",
              "value": "模块边界 / 类型 / 调用图",
              "note": "写清什么会变简单、哪些分支会消失",
              "tone": "cyan"
            },
            {
              "label": "不强行建模",
              "value": "局部清楚的 boring code 可以保留",
              "note": "模型要删分支或非法状态，不是只添间接层",
              "tone": "neutral"
            }
          ],
          "skills": [
            {
              "name": "architect",
              "role": "条件方法",
              "note": "目标形状跨函数边界或改公共 API 时先定数据形状与边界；范围局部不需要额外设计仪式。"
            }
          ],
          "principles": [
            {
              "name": "Model the Domain",
              "zh": "为领域建模",
              "state": "evidence",
              "claim": "用模块、类型或判别结构让非法状态不可表示，删掉散落分支。",
              "proof": "示例目标：解析逻辑收进一个拥有明确类型边界的模块。"
            },
            {
              "name": "Redesign from First Principles",
              "zh": "从第一性原理重设计",
              "state": "required",
              "claim": "把目标形状当成从零设计会造什么，而不是在旧结构上硬加适配层。",
              "proof": "先写目标布局与调用图，再决定哪些旧结构删除。"
            }
          ]
        }
      },
      {
        "icon": "subtract",
        "title": "先减后加",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "删死代码 · 收 wrapper · 去冗余",
        "chips": [
          {
            "text": "Subtract Before You Add",
            "tone": "amber"
          },
          {
            "text": "Laziness Protocol",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "增加新形状前先删没有价值的旧负担，让重构建立在更简单的基础上。",
          "actions": [
            "删除死代码、只有单个调用方的 wrapper、冗余校验和孤立引用。",
            "不为猜测的边界情况预先加防御或兼容 shim。",
            "只保留达到目标形状的最小改动；完成即收手，不做“顺手清理”的扩张。"
          ],
          "evidence": [
            {
              "label": "先删除",
              "value": "死代码 / 单调用方 wrapper / 重复校验",
              "note": "精简先于新增结构",
              "tone": "red"
            },
            {
              "label": "不新增",
              "value": "仅为假设需求的防御层或兼容层",
              "note": "没有真实依赖就不保留",
              "tone": "amber"
            },
            {
              "label": "最小形状",
              "value": "达到目标并删掉分支后停止",
              "note": "非目标相关清理另开任务",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Subtract Before You Add",
              "zh": "先减再加",
              "state": "evidence",
              "claim": "先移除旧负担再引入新形状，diff 应先出现有理由的删除。",
              "proof": "示例：目标模块引入前先删重复 helper 与冗余 guard。"
            },
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "选择最小改动达到目标形状，不为“更干净”顺手扩大重构范围。",
              "proof": "示例说明：只搬移解析逻辑，不顺便重写调用方协议。"
            }
          ]
        }
      },
      {
        "icon": "migrate",
        "title": "小步等价迁移",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "每步保基线绿 · 调用方同波迁完",
        "chips": [
          {
            "text": "小步验证",
            "tone": "green"
          },
          {
            "text": "删旧 API 不留 shim",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "用一连串保持行为不变的小步移动结构，每一步都让行为 pin 保持绿色。",
          "actions": [
            "小步移动代码或迁调用方；每步结束先验证，再开始下一步，保持可回退。",
            "内部 API 形状改变时同一波迁完所有调用方，更新契约测试并删除旧 API，不留兼容 shim。",
            "机械编辑可交给子代理，但主线程要抽查真实文件和重命名遗漏的字符串、文档引用。"
          ],
          "evidence": [
            {
              "label": "每一步",
              "value": "行为 pin 保持绿色、可以独立回退",
              "note": "不让基线长时间变红再一次性验证",
              "tone": "green"
            },
            {
              "label": "API 重构",
              "value": "同波迁移所有调用方并删除旧 API",
              "note": "不留双路径或长期 shim",
              "tone": "amber"
            },
            {
              "label": "机械编辑",
              "value": "子代理执行、主线程对照真实文件",
              "note": "重命名检查字符串、prose 与引用",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Migrate Callers Then Delete Legacy APIs",
              "zh": "迁调用方再删旧 API",
              "state": "evidence",
              "claim": "确认没有外部兼容依赖后，同波迁移全部调用方并删旧 API、过时测试与 shim。",
              "proof": "示例：所有解析入口直接指向新模块，旧入口同提交消失。"
            },
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "把重构切成以可检查状态结束的小步，逐小步验证通过再前进。",
              "proof": "示例：每一步行为 pin 都保持绿色。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "等价与收益复验",
        "state": "证据门",
        "tone": "done",
        "meta": "真实产物对比 · 读者负担下降",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "等价 + 可读性",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在真实产物上证明旧新行为等价，同时确认重构确实减少了读者负担；两者缺一都不值得保留。",
          "actions": [
            "重放改前基线并比较旧新输出；较大重构用等价脚本 diff、录制回放或真实表面 smoke。",
            "逐字节或可观察状态保持等价，不通过修改基线来变绿。",
            "确认 diff 降低了读者要追的层数或隐藏状态；如果可读性没有改善，就回退。"
          ],
          "evidence": [
            {
              "label": "行为等价",
              "value": "旧新输出逐字节一致 / 回放通过",
              "note": "示例：fixtures 与快照全部等价",
              "tone": "green"
            },
            {
              "label": "真实产物",
              "value": "等价工具复跑，必要时真实表面 smoke",
              "note": "不是只看类型检查和 lint 通过",
              "tone": "cyan"
            },
            {
              "label": "值得保留",
              "value": "读者更容易追值从哪来、什么能改它",
              "note": "diff 删除重复分支、透传或非法状态",
              "tone": "violet"
            }
          ],
          "skills": [
            {
              "name": "control-ui / verify-<app>",
              "role": "可选抽检",
              "note": "较大重构时可对真实表面做 smoke，补足等价脚本之外的路径。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "行为不变不是“看起来一样”，要在真实产物或等价工具上对照改前基线。",
              "proof": "示例：旧新输出对比与回放通过。"
            },
            {
              "name": "Minimize Reader Load",
              "zh": "最小化读者负担",
              "state": "evidence",
              "claim": "重构的收益是读者少追一层、少持有一份隐藏状态，不只是文件更整齐。",
              "proof": "示例：diff 删除透传 wrapper 与重复分支。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "Opening a PR",
        "state": "交付步骤",
        "tone": "neutral",
        "meta": "先减、再重组、后清理",
        "chips": [
          {
            "text": "小步提交",
            "tone": "cyan"
          },
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "用有序小提交交付等价重构，并把行为证据与读者负担变化写清。",
          "actions": [
            "提交顺序体现先减法、再 reshape、再后续清理，每个提交保持行为等价。",
            "PR 与回复引用改前基线、等价验证结果，以及读者负担如何下降。",
            "只交付等价重构，不顺手夹带新行为、真 bug 修复或无关风格改动。"
          ],
          "evidence": [
            {
              "label": "提交顺序",
              "value": "subtract → reshape → cleanup",
              "note": "每个小步可验证、可追溯",
              "tone": "cyan"
            },
            {
              "label": "PR 证据",
              "value": "旧新行为等价 + 读者负担降低",
              "note": "不把类型检查 / lint 当行为契约",
              "tone": "green"
            },
            {
              "label": "范围",
              "value": "没有新行为",
              "note": "发现真 bug 或新功能拆出去",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "整理小而有顺序的提交、清理 diff、写 ready PR。"
            },
            {
              "name": "deslop",
              "role": "提交前清理",
              "note": "只做风格与冗余清理，不改行为；与结构重构分开提交。"
            }
          ],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "贯穿全程的两条约束",
      "tag": "不是新增阶段",
      "tagTone": "green",
      "items": [
        {
          "tone": "green",
          "badge": "贯穿全程",
          "title": "行为契约基线始终锁住",
          "body": "改前冻结 characterization test / snapshot / equivalence harness；每个小步对比旧新行为，保持绿色才进入下一步。",
          "chips": [
            "改前冻结",
            "每步对比",
            "不改基线"
          ],
          "note": "发现真 bug 或新行为 → 拆出单独任务，不在“零行为变化”的重构里顺手修。"
        },
        {
          "tone": "amber",
          "badge": "保留门",
          "title": "值不值得保留",
          "body": "只有行为等价还不够；diff 必须降低读者负担。若没有让值从哪来、什么能改它更容易追，就回退。",
          "chips": [
            "类型/lint ≠ 契约",
            "读者负担下降",
            "没有新行为"
          ],
          "note": "范围聚焦中等规模重构；大型跨切面结构迁移走 figure-it-out 设计工作流。"
        }
      ]
    }
  },
  {
    "id": "perf-issue",
    "index": "04",
    "label": "性能优化",
    "short": "基线 → 测得原因 → 同条件复测",
    "heading": "从基线 trace 到修复后对比",
    "subtitle": "围绕同一条真实负载和测量方法，先取基线，只修测量指出的原因，再用修复后数字和限制因素裁决。",
    "prompt": "/poteto-mode 启动这个 fixture 要 1.8 秒。先 trace，修测得的原因，给我修复前后的数字和 profile。",
    "gateBadge": "测量驱动",
    "stages": [
      "基线测量",
      "定位瓶颈",
      "修复",
      "后测",
      "对比裁决",
      "交付"
    ],
    "loop": {
      "from": 4,
      "to": 2,
      "label": "inconclusive / 变慢 / 无差异 → 回到假设或修复，不能算提升"
    },
    "nodes": [
      {
        "icon": "measure",
        "title": "取基线 Trace",
        "state": "基线证据",
        "tone": "done",
        "meta": "真实负载 · 先测后改",
        "chips": [
          {
            "text": "benchmark-checklist",
            "tone": "amber"
          },
          {
            "text": "保留 artifact",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "先在与用户问题匹配的真实表面捕获基线 trace 和数字，并用 benchmark-checklist 校验基线是否可信。",
          "actions": [
            "通过匹配控制技能启动真实负载，捕获 profile/trace 并保存原始 artifact。",
            "先写下会改变决定的阈值、噪声下限和 limiter；不清楚的限制因素用运行中的 profile 或 counter 找。",
            "没有基线不改性能；源码直觉不能称作瓶颈或性能上限。"
          ],
          "evidence": [
            {
              "label": "基线数字",
              "value": "p95 1.82 s（示例）",
              "note": "启动 fixture 的真实负载测量",
              "tone": "amber"
            },
            {
              "label": "采样范围",
              "value": "7 次交替 · 1.78–1.90 s",
              "note": "同负载同方法，带离散范围",
              "tone": "cyan"
            },
            {
              "label": "Artifact",
              "value": "baseline-trace.json / profile",
              "note": "报告可复查原始捕获路径",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "benchmark-checklist",
              "role": "测量门",
              "note": "七个问题审查基线：limiter、是否调优、物理上限、错误计数、重复波动、端到端与真实工作。"
            },
            {
              "name": "control-cli / verify-<app>",
              "role": "驱动真实负载",
              "note": "使用能复现用户问题的入口启动、驱动和采证，不用空跑微基准冒充。"
            }
          ],
          "principles": [
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "evidence",
              "claim": "先定义限制因素、噪声和会改变决定的阈值，再报告基线数字。",
              "proof": "示例：1.82 s 带 7 次范围、limiter 和 artifact。"
            }
          ]
        }
      },
      {
        "icon": "search",
        "title": "定位已测瓶颈",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "trace 接地假设 · 不猜上限",
        "chips": [
          {
            "text": "trace → 假设",
            "tone": "cyan"
          },
          {
            "text": "先跑再说",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "从测得的 trace 和受限源码阅读中形成可检验的性能假设，不凭源码猜上限。",
          "actions": [
            "把 profile 中的热点帧或等待路径映射回具体函数、分配与调度位置。",
            "结合真实占比和物理上限算账，判断哪些改动最多能带来多大收益。",
            "假设必须能说明具体机制，例如把阻塞首屏的工作移出启动路径，而不是笼统“试试缓存”。"
          ],
          "evidence": [
            {
              "label": "实测证据",
              "value": "profile 显示冷启动同步解析占主要时间",
              "note": "示例热点来自 trace，不来自猜测",
              "tone": "cyan"
            },
            {
              "label": "假设",
              "value": "把未被使用的工作移出启动路径",
              "note": "按便宜到贵的手段排序",
              "tone": "amber"
            },
            {
              "label": "禁止",
              "value": "只读源码就宣布性能上限",
              "note": "没有测量不改，不把猜测当瓶颈",
              "tone": "red"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "required",
              "claim": "假设要能解释当前数字的限制因素，并用运行中的证据检验，而不是只凭直觉。",
              "proof": "示例：读 trace 中真实热点与占比。"
            }
          ]
        }
      },
      {
        "icon": "fix",
        "title": "按便宜到贵修复",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "由便宜到贵 · 只修测得原因",
        "chips": [
          {
            "text": "architect · 条件",
            "tone": "violet"
          },
          {
            "text": "Laziness Protocol",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "从最便宜且能解决已测瓶颈的手段开始，只改 trace 支持的原因，再记录修复后 trace。",
          "actions": [
            "按顺序尝试：不做无用工作 → 少做 → 做晚一点 → 并发 → 更便宜地做；前一招达到目标就停止。",
            "跨函数边界时先打 architect；委派实现给配置好的性能模型，主线程审查 diff。",
            "每个尝试单独验证，没有证据或没有改善的改动撤回；不叠加“也许有用”的优化。"
          ],
          "evidence": [
            {
              "label": "手段顺序",
              "value": "不做 → 少做 → 延后 → 并发 → 更便宜",
              "note": "先删不产生价值的工作，再优化实现",
              "tone": "cyan"
            },
            {
              "label": "示例改动",
              "value": "跳过没有消费者的启动格式化",
              "note": "只针对 trace 中的同步解析热点",
              "tone": "amber"
            },
            {
              "label": "改动边界",
              "value": "跨函数边界先 architect，提交前审 diff",
              "note": "保持行为正确，不拿性能换回归",
              "tone": "violet"
            }
          ],
          "skills": [
            {
              "name": "architect",
              "role": "条件方法",
              "note": "修复跨越函数边界时先定数据形状和边界，再委派实现。"
            }
          ],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "evidence",
              "claim": "先删除无价值的工作，再考虑如何把剩下的工作变快；不靠加层掩盖浪费。",
              "proof": "示例：移除无效步骤而不是增加缓存。"
            },
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "required",
              "claim": "每个尝试都用真实 trace 和回归门验证，不把“应该更快”当结果。",
              "proof": "修复后重新测量，不只看代码。"
            }
          ]
        }
      },
      {
        "icon": "measure",
        "title": "取修复后 Trace",
        "state": "证据门",
        "tone": "done",
        "meta": "同一 fixture · 同脚本 · 同条件采样",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "同条件重测",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "修复后在同样的真实负载和测量条件下取后测数据，作为与基线配对的证据。",
          "actions": [
            "用同 fixture、同配置、同采样方式和交替测量顺序重新采集 profile 与数字。",
            "保存修复后 artifact；错误计数、实际工作量与输出正确性一并记录。",
            "不确证或换了表面不算通过；若瓶颈没动或出现回归，回到假设或修复。"
          ],
          "evidence": [
            {
              "label": "修复后数字",
              "value": "p95 0.94 s（示例）",
              "note": "同 fixture、同方法测得",
              "tone": "green"
            },
            {
              "label": "采样范围",
              "value": "7 次交替 · 0.91–0.98 s",
              "note": "与基线交替 A/B，避免单边偏置",
              "tone": "cyan"
            },
            {
              "label": "对照条件",
              "value": "同机器 / 同配置 / 同测量方法",
              "note": "保证修复前后数字可比较",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "benchmark-checklist",
              "role": "测量门",
              "note": "后测同样要过检查：错误计数、范围、limiter 和端到端是否重要都要复核。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "不是看改动应该更快，而是在同一真实负载上重新取数和捕获 trace。",
              "proof": "示例：修复后 profile 和原始输出已保存。"
            }
          ]
        }
      },
      {
        "icon": "compare",
        "title": "对比并解释数字",
        "state": "裁决门",
        "tone": "active",
        "meta": "差值 · limiter · 范围 · artifact",
        "chips": [
          {
            "text": "Explain the Number",
            "tone": "amber"
          },
          {
            "text": "benchmark-checklist",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "对比前后 artifact，把数字解释成受证据支持的 verdict；不确证或无差异不能包装成提升。",
          "actions": [
            "解析并对比前后 trace、数字、差值和错误/工作计数，不把存在更快说成端到端更快。",
            "检查限制因素、两边是否调优、是否超过物理上限、重复与离散范围。",
            "结论只能写 faster、slower、no measurable difference 或 inconclusive；inconclusive 不算通过。"
          ],
          "evidence": [
            {
              "label": "Delta",
              "value": "1.82 s → 0.94 s · −48.4%",
              "note": "示例：p95 相对基线的降幅",
              "tone": "green"
            },
            {
              "label": "Runs / range",
              "value": "7 次交替 · 1.78–1.90 s / 0.91–0.98 s",
              "note": "范围与离散度一起报告，不隐藏失败",
              "tone": "cyan"
            },
            {
              "label": "Limiter",
              "value": "冷启动同步解析 CPU",
              "note": "示例解释为什么不是再翻倍",
              "tone": "amber"
            },
            {
              "label": "Verdict",
              "value": "faster",
              "note": "只有证据成立才写 faster；inconclusive 不算提升",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "benchmark-checklist",
              "role": "测量门",
              "note": "七问后再下 verdict；说不出 limiter、某边未调优或无法查错误与工作计数时只能 inconclusive。"
            }
          ],
          "principles": [
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "evidence",
              "claim": "不仅报变快多少，还解释限制因素、离散范围、可能测到的别的东西和真实工作量。",
              "proof": "示例：差值、run 数、范围、limiter 与 artifact 一起展示。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "引用测量交付",
        "state": "交付步骤",
        "tone": "neutral",
        "meta": "PR 带前后数字与 artifact 路径",
        "chips": [
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          },
          {
            "text": "证据可复查",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "把可复查的测量结果带入 PR 和最终回复，让用户能判断收益与限制。",
          "actions": [
            "PR 写清基线、修复后数字、差值、run 数、范围、limiter 和 artifact 路径。",
            "最终回复给出主数字、结论与限制，不把 inconclusive 或单次噪声包装成提升。",
            "只保留经测量验证的改动；失败尝试和回滚不进入成果，但经验留在记录中。"
          ],
          "evidence": [
            {
              "label": "PR 正文",
              "value": "baseline / after / delta / artifact",
              "note": "引用真实测量，不给孤立数字",
              "tone": "cyan"
            },
            {
              "label": "最终回复",
              "value": "基线、修复后数字、差值、limiter",
              "note": "读者能明白为什么数字可信",
              "tone": "green"
            },
            {
              "label": "限制",
              "value": "错误计数、未测范围、inconclusive 如实写",
              "note": "不拿慢在错误或计时区外工作当优化",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "把测量证据放进简洁 PR，长 profile 和日志链接化。"
            },
            {
              "name": "deslop",
              "role": "提交前清理",
              "note": "提交前清理 diff 中无关的风格改动，不改变已验证行为。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "交付引用真实 artifact 和命令结果，避免只报告一句“优化完成”。",
              "proof": "示例：PR 与回复都链接到实际 trace 文件。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "compare",
      "title": "修复前后对照 · 数字必须能解释",
      "tag": "示例数据",
      "tagTone": "amber",
      "tone": "amber",
      "before": {
        "tone": "amber",
        "label": "基线 trace · 修复前",
        "value": "p95 1.82 s",
        "meta": "7 次交替 · 1.78–1.90 s · 同 fixture"
      },
      "bridge": {
        "label": "同一负载与测量方法",
        "meta": "同脚本 · 同采样 · 过 benchmark-checklist",
        "verdict": "faster · −48.4%",
        "verdictTone": "green"
      },
      "after": {
        "tone": "green",
        "label": "修复后 trace · 同条件",
        "value": "p95 0.94 s",
        "meta": "7 次交替 · 0.91–0.98 s · limiter 冷启动同步解析"
      }
    }
  },
  {
    "id": "investigation",
    "index": "05",
    "label": "只读调查",
    "short": "追代码 → 有引用的解释",
    "heading": "先回答问题，不顺手改代码",
    "subtitle": "只读追踪相关代码与动机，交付有引用的解释或取舍建议；结论指向改动时交回用户重新路由。",
    "prompt": "/poteto-mode 只读调查后台任务为什么每隔几小时超时。给我已知事实、用到的数据和最有力的假设，先不要改代码。",
    "gateBadge": "只读交付",
    "stages": [
      "界定问题",
      "追代码与动机",
      "整理事实与假设",
      "交付结论"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "界定问题与范围",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "只读 · 先锁定要回答什么",
        "chips": [
          {
            "text": "只读边界",
            "tone": "cyan"
          },
          {
            "text": "事实 vs 假设",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "把问题收紧成一个可回答的只读调查；不把“帮我看看”自动升级成改动任务。",
          "actions": [
            "列清已知现象、想回答的问题，以及明确不做什么。",
            "把所有结论分为观察事实、推断和待验证假设。"
          ],
          "evidence": [
            {
              "label": "问题",
              "value": "后台任务为什么每隔几小时超时？",
              "note": "示例只读问题，不改生产代码",
              "tone": "cyan"
            },
            {
              "label": "边界",
              "value": "不修改、不开 PR、不派实现任务",
              "note": "如果结论指向修复，交回用户重新路由",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "只回答问题，不顺手改代码、不为了看起来完整新增 PR。",
              "proof": "示例范围明确写为只读调查。"
            }
          ]
        }
      },
      {
        "icon": "search",
        "title": "追相关代码与动机",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "调用链 · 数据/所有权 · why?",
        "chips": [
          {
            "text": "why · 动机问题",
            "tone": "violet"
          },
          {
            "text": "源码引用",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "追踪问题涉及的代码路径，动机或回归问题再调用 why 查提交与 PR 历史。",
          "actions": [
            "沿真实入口追踪数据、所有权与失败路径。",
            "问“为什么这样设计”时查引入它的 commit、PR 讨论及后续改动，并引用作者原话。"
          ],
          "evidence": [
            {
              "label": "机制链",
              "value": "调度入口 → 锁/队列 → 超时处理",
              "note": "示例代码路径，结论附真实 file:line",
              "tone": "cyan"
            },
            {
              "label": "动机证据",
              "value": "引入阈值或重试的提交与 PR 评论",
              "note": "只有动机问题才走 why；推断明确标注",
              "tone": "violet"
            }
          ],
          "skills": [
            {
              "name": "why",
              "role": "路由方法",
              "note": "动机问题从引入目标的提交、PR 讨论和后续改动找原因；引用作者原话，没答的就说没答。"
            }
          ],
          "principles": [
            {
              "name": "Foundational Thinking",
              "zh": "基础思维",
              "state": "required",
              "claim": "先厘清系统结构、数据流和所有权，再回答为什么或提出建议。",
              "proof": "追踪结论能回到具体组件与边界。"
            }
          ]
        }
      },
      {
        "icon": "compare",
        "title": "整理事实与假设",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "事实 · 推断 · 未知分开",
        "chips": [
          {
            "text": "标注来源",
            "tone": "cyan"
          },
          {
            "text": "不把猜测写成结论",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "把观察到的代码事实、据此做的推断和仍未知的部分分开呈现。",
          "actions": [
            "每个关键结论附代码位置或历史记录；不能落地的说法降为假设。",
            "保留反例、未决问题和证据不足处，不用确定性语气掩盖未知。"
          ],
          "evidence": [
            {
              "label": "事实",
              "value": "已确认的入口、调用链与配置值",
              "note": "来自实际读取到的源码或记录",
              "tone": "green"
            },
            {
              "label": "推断",
              "value": "最有力的原因假设及依据",
              "note": "明确标注推断，不写成已证实",
              "tone": "amber"
            },
            {
              "label": "未决",
              "value": "缺少运行时观测的部分",
              "note": "留给用户或下一步调查，不脑补",
              "tone": "neutral"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "解释要落在真实代码位置或历史记录上；不能只给听起来合理的分析。",
              "proof": "示例报告为每个事实附 file:line 和引用。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "交付解释或取舍建议",
        "state": "执行步骤",
        "tone": "done",
        "meta": "Overview / 取舍表 · 无 PR",
        "chips": [
          {
            "text": "可读交付",
            "tone": "cyan"
          },
          {
            "text": "不改代码",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "按问题类型交付清晰解释、建议或方案取舍表，并明确没有实施任何改动。",
          "actions": [
            "解释类回答可按 Overview、Key Concepts、How It Works、Where Things Live、Gotchas 组织。",
            "方案选择类给并排取舍表与推荐；若结论指向改动，交回用户重新路由。"
          ],
          "evidence": [
            {
              "label": "交付物",
              "value": "有依据的 explanation 或 tradeoffs 表",
              "note": "每个关键说法能复查",
              "tone": "green"
            },
            {
              "label": "未做事项",
              "value": "没有代码改动、没有 PR",
              "note": "避免“建议”被误读成已实施",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "unslop",
              "role": "回复整理",
              "note": "去掉套话和空泛修饰，保留事实、证据与限制，不改变技术含义。"
            }
          ],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "只读边界与交付",
      "tag": "没有修改，没有 PR",
      "tagTone": "green",
      "items": [
        {
          "tone": "green",
          "badge": "允许",
          "title": "引用事实与建议",
          "body": "可以调用 why 查历史动机，交付解释、假设或带取舍表的推荐；也可以把明确的建议交回用户决定。",
          "chips": [
            "Overview",
            "Tradeoffs",
            "citations"
          ],
          "note": "结论指向改动时重新路由到对应改动 playbook。"
        },
        {
          "tone": "amber",
          "badge": "禁止顺手",
          "title": "把调查变成实现",
          "body": "不在只读任务里改文件、开 PR 或启动实现子代理；发现真问题先保留证据，不扩大授权。",
          "chips": [
            "no edits",
            "no PR",
            "no silent scope"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "runtime-forensics",
    "index": "06",
    "label": "运行时取证",
    "short": "活进程取信号 → 证明机制",
    "heading": "从活进程里的信号，到带引用的诊断",
    "subtitle": "对泄漏、空转、闪烁或卡顿的真实进程取 profile、heap 或 trace，必要时插探针证实机制；默认只诊断不修。",
    "prompt": "/poteto-mode 这个开发服务器一直在空转，先对活进程取证，确认是谁在循环，先不要修。",
    "gateBadge": "现场诊断",
    "stages": [
      "捕获活信号",
      "缩减证据",
      "探针证实机制",
      "映射源码",
      "交付或转交"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "measure",
        "title": "捕获活进程信号",
        "state": "现场证据",
        "tone": "done",
        "meta": "真实进程 · CPU / heap / trace",
        "chips": [
          {
            "text": "匹配控制技能",
            "tone": "green"
          },
          {
            "text": "不是猜",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "在能体现问题的真实进程上直接捕获信号，留下原始 artifact。",
          "actions": [
            "按问题类型取 CPU profile、heap snapshot 或 CDP trace。",
            "记录运行条件、进程与采集时刻，确保信号来自真实活动而不是静态猜测。"
          ],
          "evidence": [
            {
              "label": "信号类型",
              "value": "CPU profile / heap snapshot / CDP trace",
              "note": "按泄漏、空转或卡顿选择",
              "tone": "cyan"
            },
            {
              "label": "Artifact",
              "value": "原始捕获路径与采集时间",
              "note": "证据必须可复查",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "control-ui / control-cli",
              "role": "驱动与采证",
              "note": "通过匹配表面的控制技能连接真实进程或界面，抓取所需现场信号。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "诊断建立在真实进程捕获的 artifact 上，而不是只读源码的推测。",
              "proof": "示例：真实进程的 profile 文件已保存。"
            }
          ]
        }
      },
      {
        "icon": "search",
        "title": "缩减到 smoking gun",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "大 artifact 交子代理 · 主线程留发现",
        "chips": [
          {
            "text": "Guard Context Window",
            "tone": "cyan"
          },
          {
            "text": "保原始路径",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "把大文件缩减到能指向根因的关键证据，主线程保留结论与指针。",
          "actions": [
            "让子代理解析大 artifact，返回热点函数、retainer chain 或异常循环及行号。",
            "主线程核对缩减结果，不把整份大文件贴进上下文。"
          ],
          "evidence": [
            {
              "label": "缩减发现",
              "value": "热点帧 / retainer chain / 无输入仍在跑的循环",
              "note": "能对应到原始 artifact 位置",
              "tone": "cyan"
            },
            {
              "label": "上下文策略",
              "value": "大文件由子代理解析",
              "note": "主线程只留摘要和可解析指针",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Guard the Context Window",
              "zh": "守住上下文",
              "state": "evidence",
              "claim": "大 profile、heap 或 trace 交给子代理解析，主线程只看缩减发现。",
              "proof": "示例：解析子任务与原始 artifact 指针被保留。"
            }
          ]
        }
      },
      {
        "icon": "fix",
        "title": "用探针证实机制",
        "state": "执行步骤",
        "tone": "review",
        "meta": "必要时注入 instrumentation",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "先证机制再相信",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "在相信假设前，用最小成本的探针确认机制，比如向运行进程注入 instrumentation 或在不重载时验证。",
          "actions": [
            "设计能确认或反驳当前机制假设的观察。",
            "读回探针结果，确认机制成立才进入源码归因；否则回退假设。"
          ],
          "evidence": [
            {
              "label": "探针",
              "value": "CDP eval / 临时日志 / 运行中 instrumentation",
              "note": "只为证实机制，不作为修复",
              "tone": "cyan"
            },
            {
              "label": "机制结果",
              "value": "观察到的调度、分配或重复触发路径",
              "note": "示例：循环因空任务被反复唤醒",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "机制由真实运行的探针结果证实，不靠源码阅读或直觉。",
              "proof": "示例：运行时 instrumentation 捕获到重复调度。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "映射回源码",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "file · symbol · 分配/调度行",
        "chips": [
          {
            "text": "源码引用",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "把现场机制定位回源码位置，形成可验证的诊断结论。",
          "actions": [
            "指出文件、符号及分配或调度的具体行。",
            "区分已证实机制与仍未知部分，不把相关性说成因果。"
          ],
          "evidence": [
            {
              "label": "定位",
              "value": "file:line · symbol · 分配/调度位置",
              "note": "与缩减 artifact 的帧或对象对应",
              "tone": "cyan"
            },
            {
              "label": "剩余未知",
              "value": "尚未确认的边界或依赖",
              "note": "明确写出，不编造",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "交付诊断或转交",
        "state": "执行步骤",
        "tone": "done",
        "meta": "带引用诊断 · 默认不修",
        "chips": [
          {
            "text": "只读",
            "tone": "cyan"
          },
          {
            "text": "可转 Bug fix / Perf issue",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "交付捕获信号、缩减发现、机制证实、源码位置与 artifact 路径；默认不修，原因明确后交回合适 playbook。",
          "actions": [
            "回复包含信号、关键发现、证实方法和原始 artifact 路径。",
            "原因明确后可转交 Bug fix 或 Perf issue；除非用户要求，不自行修改代码。"
          ],
          "evidence": [
            {
              "label": "诊断",
              "value": "信号 → 机制 → 源码位置",
              "note": "每步都有 artifact 或探针支持",
              "tone": "green"
            },
            {
              "label": "下一步",
              "value": "仅交回 Bug fix / Perf issue，不在取证中修复",
              "note": "保持只读终态",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "默认终点是诊断，不是修复",
      "tag": "现场取证 · 需要时插探针",
      "tagTone": "green",
      "items": [
        {
          "tone": "green",
          "badge": "一手证据",
          "title": "活进程捕获 + 探针确认",
          "body": "artifact 来自真实运行中的进程，必要时向运行中对象注入探针读回机制；结论附源码位置。",
          "chips": [
            "profile",
            "heap",
            "CDP trace"
          ],
          "note": "默认不修改生产代码。原因明确后交回 Bug fix 或 Perf issue 修复。"
        },
        {
          "tone": "amber",
          "badge": "不要越界",
          "title": "把猜测或修复塞进取证",
          "body": "源码阅读只能提出候选假设；没有捕获与探针证据不能说已确认机制。",
          "chips": [
            "no fix by default",
            "probe before believing"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "trace-forensics",
    "index": "07",
    "label": "轨迹取证",
    "short": "已有捕获 → 查询归因",
    "heading": "从已有捕获里读出受限于证据的诊断",
    "subtitle": "分析已经存在的 cpuprofile、trace、spindump 或 heap snapshot；结论严格受固定 artifact 约束。",
    "prompt": "/poteto-mode 分析这份已有 cpuprofile 和 heap snapshot，找出泄漏根因和源码位置，先不要改。",
    "gateBadge": "固定证据",
    "stages": [
      "加载捕获",
      "查询化",
      "定位根因",
      "映射源码",
      "核实并交付"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "structure",
        "title": "识别格式并加载",
        "state": "固定证据",
        "tone": "done",
        "meta": "cpuprofile · trace · spindump · heap",
        "chips": [
          {
            "text": "已有 artifact",
            "tone": "cyan"
          },
          {
            "text": "不重新运行现场",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "先确认捕获格式与来源，用合适工具读固定文件，不把分析对象换成实时猜测。",
          "actions": [
            "识别 cpuprofile、trace、spindump 或 heap snapshot 的格式与工具。",
            "大文件解析交子代理，记录原始 artifact 路径与版本。"
          ],
          "evidence": [
            {
              "label": "输入",
              "value": "已存在 artifact + 格式",
              "note": "不为了取证重新跑现场",
              "tone": "cyan"
            },
            {
              "label": "解析方式",
              "value": "对应 DevTools / trace parser / heap 工具",
              "note": "保留原始文件不被改写",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Guard the Context Window",
              "zh": "守住上下文",
              "state": "evidence",
              "claim": "大 artifact 由子代理解析，主线程保留可查询摘要和源文件路径。",
              "proof": "示例：原始捕获由独立解析层处理。"
            }
          ]
        }
      },
      {
        "icon": "migrate",
        "title": "转成可查询形状",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "trace / heap → sqlite / 表格",
        "chips": [
          {
            "text": "先查询再阅读",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "把原始捕获转成可查询的数据形状，再开始读具体热点或节点。",
          "actions": [
            "将 samples、frames、nodes 或 edges 导入 sqlite 或等价查询结构。",
            "先确认行列含义与样本单位，再执行聚合查询。"
          ],
          "evidence": [
            {
              "label": "查询形状",
              "value": "samples / frames / nodes / retainer edges",
              "note": "可按时间、调用栈或对象关系查询",
              "tone": "cyan"
            },
            {
              "label": "聚合结果",
              "value": "最耗时函数或最大保留集合",
              "note": "以原始 artifact 为准",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "search",
        "title": "定位热点或 retainer chain",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "热点调用树 · 对象到 GC root",
        "chips": [
          {
            "text": "查询驱动",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "用查询和调用树找到热点路径、阻塞等待原因或从泄漏对象到 GC root 的保留链。",
          "actions": [
            "CPU 类问题沿调用树找热点帧或等待原因。",
            "内存问题沿 retainer chain 找持有者；spindump 找占着 CPU 或被阻塞的线程及等待原因。"
          ],
          "evidence": [
            {
              "label": "热点/阻塞",
              "value": "占主要时间的帧或等待点",
              "note": "示例查询结果，配对 artifact 可复查",
              "tone": "cyan"
            },
            {
              "label": "泄漏路径",
              "value": "对象 → 持有者链 → GC root",
              "note": "未找到 chain 时明确说缺什么",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "structure",
        "title": "符号映射回源码",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "file · symbol · line",
        "chips": [
          {
            "text": "artifact 自带 symbols",
            "tone": "cyan"
          },
          {
            "text": "没映射不算诊断",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "把热点帧或对象归因回源码位置，只使用 artifact 自带的符号信息。",
          "actions": [
            "将热点帧映射到文件、符号与行号。",
            "没有符号映射的帧不能当最终诊断；能解析就解析，不能就直说 artifact 不携带。"
          ],
          "evidence": [
            {
              "label": "映射结果",
              "value": "file:line · symbol",
              "note": "来源为 artifact 自身符号",
              "tone": "cyan"
            },
            {
              "label": "缺口",
              "value": "无符号/无法归属的帧",
              "note": "保留限制，不假装已归因",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "核实结论并交付",
        "state": "执行步骤",
        "tone": "done",
        "meta": "有配对前后捕获才确认，否则最强假设",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "默认不修",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "有前后配对捕获就 diff 确认；没有配对就只给 artifact 支持的最强假设，并交付引用诊断。",
          "actions": [
            "对比修复前后或对照 artifact，确认假设；只有单一捕获时保持“最强假设”措辞。",
            "回复说明 artifact 与格式、缩减发现、源码位置、路径及是否被配对捕获确认；默认不修。"
          ],
          "evidence": [
            {
              "label": "结论强度",
              "value": "已配对确认 / 最强假设",
              "note": "由是否有配对捕获决定",
              "tone": "green"
            },
            {
              "label": "输出",
              "value": "带引用的诊断 + artifact 路径",
              "note": "需修复时交回 Bug fix 或 Perf issue",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "诊断结论严格受固定 artifact 支持；没有配对捕获就不写已确认原因。",
              "proof": "示例报告明确标出 pairing 状态与来源路径。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "证据强度由捕获本身决定",
      "tag": "artifact 限制结论",
      "tagTone": "amber",
      "items": [
        {
          "tone": "green",
          "badge": "可以确认",
          "title": "有前后配对捕获",
          "body": "对前后 artifact 做 diff，能把热点或泄漏路径与变更对应起来，才报告已确认原因。",
          "chips": [
            "paired captures",
            "diff",
            "source mapping"
          ],
          "note": "映射必须有 artifact 自带符号支持。"
        },
        {
          "tone": "amber",
          "badge": "只能写假设",
          "title": "单一捕获 / 缺符号 / 无对照",
          "body": "没有配对捕获时只能报告 artifact 支持的最强假设，不是已确认根因；无符号映射帧不能充当诊断。",
          "chips": [
            "single capture",
            "strongest hypothesis"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "hillclimb",
    "index": "08",
    "label": "指标爬坡",
    "short": "冻结测具 → 单假设循环 → 达标",
    "heading": "围绕一个指标，一轮只改变一个假设",
    "subtitle": "先冻结测量工具、基线和停止谓词；每个实验只改一处，超过噪声且回归门保持绿色才保留，否则完整回滚。",
    "prompt": "/poteto-mode 用 hillclimb 把导出吞吐提升至少 50%，至少尝试 10 轮。先冻结测量脚本并记录 decision.tsv；每轮只改一个假设。",
    "gateBadge": "迭代实验",
    "stages": [
      "定目标",
      "冻结测具",
      "基线日志",
      "单假设实验",
      "裁决/越过平台",
      "交付"
    ],
    "loop": {
      "from": 4,
      "to": 3,
      "label": "未达目标且仍有便宜假设 → 下一轮；一次一改，保留或全撤"
    },
    "nodes": [
      {
        "icon": "pin",
        "title": "冻结指标与停止谓词",
        "state": "目标门",
        "tone": "review",
        "meta": "单一指标 · 方向 · 目标 + 最少尝试",
        "chips": [
          {
            "text": "目标 + 尝试下限",
            "tone": "amber"
          },
          {
            "text": "不靠幸运早赢",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "先扎根真实负载与架构，固定一个指标、方向及可检查的停止谓词，并把最少尝试次数与目标绑定。",
          "actions": [
            "追目标路径，命名会移动结果的真实工作量维度并选出能复现抱怨的负载。",
            "写下唯一指标、改善方向、目标数值和最少尝试次数；用用户给出的数字。"
          ],
          "evidence": [
            {
              "label": "停止谓词",
              "value": "示例：导出吞吐 ≥ 基线 +50%，且至少 10 轮",
              "note": "目标与最少尝试同时满足才停",
              "tone": "amber"
            },
            {
              "label": "负载依据",
              "value": "真实数据规模/并发/历史状态",
              "note": "不能复现现象就先修 repro，不开始爬坡",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "evidence",
              "claim": "开始前就写清指标方向、目标和会改变决定的阈值，不能边跑边放宽。",
              "proof": "示例停止谓词包含目标与尝试次数下限。"
            }
          ]
        }
      },
      {
        "icon": "measure",
        "title": "校准并冻结测具",
        "state": "测量基线",
        "tone": "done",
        "meta": "证明敏感 · 过 checklist · 冻结",
        "chips": [
          {
            "text": "Build the Lever",
            "tone": "cyan"
          },
          {
            "text": "打印错误与工作量",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "搭一个能区分真实差异的测量工具，用 benchmark-checklist 审查后冻结，防止边测边改尺子。",
          "actions": [
            "运行对比负载，证明它复现目标现象、能区分容易与困难案例，并打印错误计数与实际工作计数。",
            "冻结后一条命令输出稳定指标；先记录基线数值与回归门全绿。"
          ],
          "evidence": [
            {
              "label": "测具敏感度",
              "value": "目标案例现象成立、对照组可区分",
              "note": "不敏感的测具先修",
              "tone": "green"
            },
            {
              "label": "测具输出",
              "value": "中位指标 + 错误数 + 工作量计数",
              "note": "用 benchmark-checklist 冻结",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "benchmark-checklist",
              "role": "测量门",
              "note": "审查 limiter、调优公平、物理上限、错误计数、离散范围、端到端意义与计时区内真实工作。"
            }
          ],
          "principles": [
            {
              "name": "Build the Lever",
              "zh": "打造杠杆",
              "state": "evidence",
              "claim": "把测量做成一条可重复命令并先证明它敏感，而不是手工估数。",
              "proof": "示例：冻结后的 harness 可重复输出同一指标。"
            },
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "evidence",
              "claim": "测具本身要报噪声、错误和工作计数，冻结后不再随结果调整。",
              "proof": "示例：中位数采样并打印边界信息。"
            }
          ]
        }
      },
      {
        "icon": "commit",
        "title": "记录基线与尝试日志",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "baseline + 回归门绿 · decision.tsv",
        "chips": [
          {
            "text": "show-me-your-work",
            "tone": "violet"
          },
          {
            "text": "追加只写",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在任何改动前记录基线指标和回归门通过结果，并用 show-me-your-work 建立每轮尝试的决策日志。",
          "actions": [
            "decision.tsv 至少含 id、假设、改动、before、after、delta、tests、kept/reverted、note。",
            "日志放 gitignored 路径，每次实验前读它；没有成功记录不能覆盖历史。"
          ],
          "evidence": [
            {
              "label": "基线",
              "value": "冻结测具输出的初始指标",
              "note": "同时保存回归门全绿",
              "tone": "green"
            },
            {
              "label": "日志",
              "value": "decision.tsv 表头与当前路径",
              "note": "每行一次尝试，保留或回滚都写",
              "tone": "violet"
            }
          ],
          "skills": [
            {
              "name": "show-me-your-work",
              "role": "决策轨迹",
              "note": "追加只写地记每轮假设、改动、证据与保留/回滚结论，便于复盘和审计。"
            }
          ],
          "principles": []
        }
      },
      {
        "icon": "fix",
        "title": "单假设实验",
        "state": "实验循环",
        "tone": "neutral",
        "meta": "一个假设 · 一个最小改动",
        "chips": [
          {
            "text": "一个提交",
            "tone": "green"
          },
          {
            "text": "不叠未测改动",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "每轮只验证一个由架构模型支持的机制假设：委派有范围改动，测前测后并跑回归门，只有真实推进才保留。",
          "actions": [
            "把改动限制在一个假设和明确文件范围；并行独立假设用各自 worktree，不共享可写状态。",
            "用冻结测具测前后并跑回归门；超过噪声且门绿就保留，否则整笔回滚。",
            "每个接受的修复单独一个 commit，只暂存这次改动文件；无论保留还是回滚都写日志。"
          ],
          "evidence": [
            {
              "label": "单轮记录",
              "value": "假设 → diff → before/after → delta → tests → keep/revert",
              "note": "每轮结束都有检查结果",
              "tone": "cyan"
            },
            {
              "label": "保留条件",
              "value": "变化超过噪声且回归门保持绿色",
              "note": "否则完整回滚，不留“可能有用”的改动",
              "tone": "amber"
            },
            {
              "label": "产出",
              "value": "接受时一个只含改动文件的 commit",
              "note": "拒绝不进入提交历史",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "每轮由冻结测具和回归门实际测量，不从源码推断收益。",
              "proof": "示例：每行 decision.tsv 都有 before/after 与测试结果。"
            },
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "一个假设一个单元，验证通过后才提交或进入下一轮。",
              "proof": "示例：保留的改动各自独立 commit。"
            }
          ]
        }
      },
      {
        "icon": "compare",
        "title": "裁决并越过平台期",
        "state": "循环门",
        "tone": "active",
        "meta": "超噪声才留 · 平台期换法",
        "chips": [
          {
            "text": "保留 / 回滚",
            "tone": "amber"
          },
          {
            "text": "正确性优先",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "按预先冻结的阈值裁决保留或回滚，跨越平台期时换类别、合并近失或更激进探索，但不能放宽停止谓词。",
          "actions": [
            "连续拒绝或停滞时切换假设类别、重读源码、组合近失或尝试更激进方案。",
            "会破坏行为的数字回归必须回滚；保持数字的简化可以留下。",
            "只接受超过噪声且回归门绿的改动；目标达到或剩余想法边际成本不值得时才停。"
          ],
          "evidence": [
            {
              "label": "保留",
              "value": "超过噪声、门绿、清晰可解释的改动",
              "note": "每个通过尝试有独立 commit",
              "tone": "green"
            },
            {
              "label": "回滚",
              "value": "未超噪声、门红或只靠猜测的改动",
              "note": "整笔回滚，不在树上留半成品",
              "tone": "amber"
            },
            {
              "label": "平台动作",
              "value": "换类别 / 合近失 / 重读源码 / 更激进尝试",
              "note": "不降低目标或删失败日志",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "正确性和简洁优先于数字；保持指标且更简单的改动可以留，破坏行为的收益必须撤。",
              "proof": "示例裁决同时检查回归门与可读性。"
            },
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "evidence",
              "claim": "平台期与每轮 delta 都相对冻结基线和噪声范围解释，不挑单次好数字。",
              "proof": "示例日志保留全部 kept/reverted 尝试。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "按接受顺序交付",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "accepted commits 按落地顺序 · PR",
        "chips": [
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          },
          {
            "text": "报告全量迭代",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "只把被接受且按顺序落地的提交整理成交付 PR，并报告目标、baseline→final、迭代统计与下一步最值得试的想法。",
          "actions": [
            "用 opening-a-pr 整理 accepted commits 的顺序与真实测量证据。",
            "回复写清指标目标、baseline 到 final 与百分比变化、迭代次数及 kept/reverted 分布、每条接受修复、decision.tsv 路径和下一步建议。"
          ],
          "evidence": [
            {
              "label": "交付",
              "value": "accepted commits 的 PR + 真实验证",
              "note": "不含已回滚尝试",
              "tone": "green"
            },
            {
              "label": "报告",
              "value": "目标、baseline→final、kept/reverted、decision.tsv、下一想法",
              "note": "用户能复核实验是否真的达标",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "只整理接受并已落地的提交；审查正文引用测量与证据，不自动开始 babysit。"
            }
          ],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "迭代纪律",
      "tag": "每轮一个假设，保留或全撤",
      "tagTone": "amber",
      "items": [
        {
          "tone": "green",
          "badge": "每轮闭环",
          "title": "假设 → 最小改动 → 冻结测具复测",
          "body": "只有超过噪声且回归门保持绿色的改动才进入提交历史；否则整笔回滚并记录原因。",
          "chips": [
            "one change",
            "one measurement",
            "keep / revert"
          ],
          "note": "达到目标前不为宣布完成调低停止谓词。"
        },
        {
          "tone": "violet",
          "badge": "平台与并行",
          "title": "正确性、简洁性优先于数字",
          "body": "平台期换类别、合并近失或更激进探索；独立假设可并行，各自 worktree 与各自写入范围。",
          "chips": [
            "decision.tsv",
            "own worktree",
            "pivot plateau"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "prototype",
    "index": "09",
    "label": "一次性原型",
    "short": "明确决定 → 粗糙观察 → 推荐",
    "heading": "先做一个便宜仪器，回答一个设计决定",
    "subtitle": "不写生产代码、不强加测试与抽象：用隔离 scratch 里的一次性原型和真实观察回答布局、交互、时序或方法取舍。",
    "prompt": "/poteto-mode 用一次性原型比较结算页的两个布局，给我截图、取舍和推荐，原型不要进入生产代码。",
    "gateBadge": "丢弃型仪器",
    "stages": [
      "定决定",
      "找参考",
      "Scratch 原型",
      "观察比较",
      "推荐移交"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "明确要回答的决定",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "布局 / 交互 / 密度或行为取舍",
        "chips": [
          {
            "text": "没有决定就不做",
            "tone": "cyan"
          },
          {
            "text": "先定问题",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "先写清原型要回答的一个设计或行为决定；没有问题就不做原型，直接路由 Feature。",
          "actions": [
            "把问题写成可在变体之间比较的取舍，而不是笼统“做个看看”。",
            "写明决策者、约束与观察后需要选的输出。"
          ],
          "evidence": [
            {
              "label": "要回答的决定",
              "value": "示例：结算页信息密度和首要操作哪个更好？",
              "note": "决定驱动原型范围",
              "tone": "cyan"
            },
            {
              "label": "不做什么",
              "value": "不进入生产代码，不提交实现 PR",
              "note": "原型是仪器不是交付功能",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "route",
        "title": "开放时找参考",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "先例 / moodboard · 方向既定可跳过",
        "chips": [
          {
            "text": "开放设计空间",
            "tone": "cyan"
          },
          {
            "text": "方向已定就跳过",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "设计空间开放时先找先例与视觉方向，让用户先选大致方向再开始搭原型；方向已经明确就直接跳过。",
          "actions": [
            "搜索同类产品先例、布局、配色与交互模式，摘要成可选方向。",
            "只在需要用户选择方向时呈现参考，不把参考调研拖成正式设计文档。"
          ],
          "evidence": [
            {
              "label": "参考资料",
              "value": "先例、主题、配色与布局摘要",
              "note": "开放时帮助缩小方向",
              "tone": "cyan"
            },
            {
              "label": "跳过条件",
              "value": "方向已定或问题纯经验性",
              "note": "例如只比较脚本时序时无需 moodboard",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "fix",
        "title": "Scratch 构建一次性原型",
        "state": "丢弃型选择",
        "tone": "review",
        "meta": "隔离目录 · 最轻技术 · 无生产框架",
        "chips": [
          {
            "text": "无测试/抽象",
            "tone": "amber"
          },
          {
            "text": "速度优先",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在隔离 scratch 目录用最轻的技术渲染想法；粗糙是可以接受的，目标是最快得到可观察的东西。",
          "actions": [
            "视觉决定用原生 HTML/CSS/JS 或最轻框架配热重载；行为/时序决定用最小可运行脚本。",
            "不引入生产框架、不写测试、不抽通用组件；需要比较的备选放在同一个 switcher 后面。"
          ],
          "evidence": [
            {
              "label": "Scratch 路径",
              "value": "/tmp/prototype-settlement-layouts",
              "note": "与生产源码隔离",
              "tone": "cyan"
            },
            {
              "label": "变体",
              "value": "A 信息优先 / B 操作优先",
              "note": "同一切换器，标注清楚",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "原型阶段把投入压到最低，不为一次性仪器建立生产级抽象或测试。",
              "proof": "示例只在 scratch 搭建最小渲染。"
            },
            {
              "name": "Experience First",
              "zh": "体验优先",
              "state": "stated",
              "claim": "当方向开放时用看得见、点得动的变体回答体验取舍，而不是只争论抽象布局。",
              "proof": "示例直接观察两种结算页体验。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "同一切换器观察变体",
        "state": "观察证据",
        "tone": "done",
        "meta": "截图 · 驱动交互 · 计时 · 输出",
        "chips": [
          {
            "text": "真实表面验证",
            "tone": "green"
          },
          {
            "text": "备选并排比较",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "把备选放进同一切换器后，在匹配表面观察：视觉看截图与交互，行为/时序看日志、输出或渲染数据。",
          "actions": [
            "给每个变体标注名称，逐个驱动核心交互并截图或记录时间。",
            "观察结果作为原型的测试：哪种更清楚、更顺、更快，或暴露了什么取舍。"
          ],
          "evidence": [
            {
              "label": "视觉证据",
              "value": "每个变体的关键状态截图与交互记录",
              "note": "同一尺寸、同一场景比较",
              "tone": "cyan"
            },
            {
              "label": "行为/时序证据",
              "value": "日志、输出、计时或渲染观察",
              "note": "不用断言替代真实观察",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "control-ui",
              "role": "条件驱动",
              "note": "视觉原型用匹配的 UI 控制技能截图并驱动交互；行为原型改用最小脚本观察输出或计时。"
            }
          ],
          "principles": [
            {
              "name": "Exhaust the Design Space",
              "zh": "穷尽设计空间",
              "state": "evidence",
              "claim": "把 2–3 个真正不同的备选放在同一个 switcher 中并排观察后再推荐。",
              "proof": "示例：A/B 两个布局有各自截图与比较。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "给推荐并移交",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "取舍 + 推荐 · 原型丢弃",
        "chips": [
          {
            "text": "Feature / architect",
            "tone": "violet"
          },
          {
            "text": "不进生产",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "交付变体、观察证据、取舍与明确推荐；选中的方向交给 Feature 或 architect 正式实现，原型本身仍是可丢弃的。",
          "actions": [
            "用观察结果比较各变体，指出代价和推荐，不平均拼成一个“大杂烩”。",
            "说明原型是丢弃型仪器，移交选择的方向而不是把 scratch 代码搬进生产。"
          ],
          "evidence": [
            {
              "label": "推荐",
              "value": "选择一个方向与具体理由",
              "note": "来自同表面观察证据",
              "tone": "green"
            },
            {
              "label": "移交",
              "value": "Feature 或 architect 接手生产实现",
              "note": "原型路径记录为 scratch 参考，不是交付代码",
              "tone": "violet"
            }
          ],
          "skills": [
            {
              "name": "architect",
              "role": "条件移交",
              "note": "选中方向涉及正式数据形状或跨函数边界时交给 architect 定形；否则交给 Feature。"
            }
          ],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "原型为什么可以粗糙",
      "tag": "速度优先 · 决定为准",
      "tagTone": "violet",
      "items": [
        {
          "tone": "amber",
          "badge": "它是仪器",
          "title": "隔离 scratch · 无生产负担",
          "body": "不引入生产框架、组件抽象或测试；用能渲染想法的最轻栈快速尝试，不把代码质量当目标。",
          "chips": [
            "scratch only",
            "throwaway",
            "no prod abstractions"
          ],
          "note": "每个备选都要有名字并放在同一切换器下。"
        },
        {
          "tone": "green",
          "badge": "何时停止",
          "title": "观察支持一个推荐就移交",
          "body": "产出是决定、观察证据与推荐，不是可发布功能；最终实现交给 Feature 或 architect。",
          "chips": [
            "decision",
            "evidence",
            "recommendation"
          ],
          "note": "原型路径与截图保留供追溯，但不进入生产源码。"
        }
      ]
    }
  },
  {
    "id": "visual-parity",
    "index": "10",
    "label": "视觉一致性",
    "short": "冻结基线 → 逐组件图像 diff 归零",
    "heading": "像素级等价：基线是规格，diff 必须为零",
    "subtitle": "迁移前冻结真实组件的截图基线；共享原语先迁，一次一个组件，用图像 diff 证明每个状态都像素一致。",
    "prompt": "/poteto-mode 把结算组件迁移到新实现，要求像素级一致。先建基线并图像 diff，非零不算完成。",
    "gateBadge": "像素证据",
    "stages": [
      "冻结基线",
      "守住规则",
      "共享原语",
      "逐组件迁移",
      "diff 归零",
      "交付"
    ],
    "loop": {
      "from": 4,
      "to": 3,
      "label": "diff 非零 → 回到该组件修正；不改基线凑零"
    },
    "nodes": [
      {
        "icon": "pin",
        "title": "冻结截图基线",
        "state": "基线门",
        "tone": "done",
        "meta": "改前真实组件全状态 + 目标参考",
        "chips": [
          {
            "text": "没有基线不宣称 parity",
            "tone": "amber"
          },
          {
            "text": "阻塞前置",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在任何迁移前先建立视觉回归 harness，截下当前组件所有相关状态，并在匹配两个实现时也冻结目标截图。",
          "actions": [
            "覆盖默认、悬停、禁用、错误、空态、长文案等可达状态。",
            "记录视口、字体、主题与数据条件；基线是规格，不是迁移后的追认。"
          ],
          "evidence": [
            {
              "label": "基线路径",
              "value": "baseline/settlement/*.png + harness 记录",
              "note": "示例：全状态改前截图",
              "tone": "green"
            },
            {
              "label": "阻塞规则",
              "value": "没有基线不许开始宣称 parity",
              "note": "必须先建好再改代码",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "control-ui",
              "role": "驱动真实表面",
              "note": "打开真实组件、切换各状态并截图；目标实现放在同一表面条件对齐。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "像素等价必须由改前冻结的真实组件截图做基准，不用肉眼或记忆比较。",
              "proof": "示例：每个组件状态有可重放基线截图。"
            }
          ]
        }
      },
      {
        "icon": "fix",
        "title": "声明并守住反捷径",
        "state": "规则锁",
        "tone": "review",
        "meta": "不改 harness / 基线 / 组件结构凑 diff",
        "chips": [
          {
            "text": "基线错误先停下询问",
            "tone": "amber"
          },
          {
            "text": "基线是规格",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "明确禁止改截图 harness、改基线或重构组件结构来让 diff 通过；如果基线本身看起来错了，停下询问而不是编辑它。",
          "actions": [
            "写清三条禁区：不改 harness、不改基线、不为了使 diff 通过而改组件结构。",
            "发现基线异常或环境不一致，保留证据停下来询问。"
          ],
          "evidence": [
            {
              "label": "禁区",
              "value": "harness / baseline / structure 都不能拿来凑零",
              "note": "规则在迁移前声明",
              "tone": "red"
            },
            {
              "label": "异常处理",
              "value": "疑似基线错 → 停并询问",
              "note": "不擅自改基线与预期",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Attack the Premise",
              "zh": "攻击前提",
              "state": "required",
              "claim": "当 diff 降不到零时先质疑比较基线或环境是否一致，不用改基线掩盖真实差异。",
              "proof": "规则要求发现基线错先停下询问。"
            }
          ]
        }
      },
      {
        "icon": "split",
        "title": "共享原语先迁",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "blocking phase · 依赖先完成",
        "chips": [
          {
            "text": "先原语后组件",
            "tone": "cyan"
          },
          {
            "text": "拆共享写边界",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "先迁被多个组件共享的基础原语，作为其它组件迁移的阻塞前置阶段。",
          "actions": [
            "把共享按钮、输入等原语排在组件迁移之前。",
            "并行前拆清每个 owner 的写入目标，避免多人写同一基础文件。"
          ],
          "evidence": [
            {
              "label": "顺序",
              "value": "共享原语迁移完成才放开组件迁移",
              "note": "否则下游 diff 无法稳定归因",
              "tone": "cyan"
            },
            {
              "label": "写入边界",
              "value": "每个组件/owner 独立 worktree",
              "note": "共享原语是前置阻塞阶段",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Separate Before Serializing Shared State",
              "zh": "先分离共享状态再串行化",
              "state": "evidence",
              "claim": "需要并行时一个 owner 一个组件、各自 worktree；共享原语先作为阻塞阶段完成。",
              "proof": "示例：组件迁移按 worktree 分开，不争写基础文件。"
            }
          ]
        }
      },
      {
        "icon": "migrate",
        "title": "一次只迁一个组件",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "独立 owner · 每组件单独验收",
        "chips": [
          {
            "text": "一个 owner 一组件",
            "tone": "cyan"
          },
          {
            "text": "独立写范围",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "按组件逐个迁移，每个组件有自己的 owner；独立组件可以并行，但每个都要相对自己的基线单独证明。",
          "actions": [
            "从一个组件的最小迁移开始，保持输入数据和交互状态可复现。",
            "不要为了并行把共享原语和组件混在同一写范围。"
          ],
          "evidence": [
            {
              "label": "组件清单",
              "value": "Button 原语 → Input → Summary → Checkout",
              "note": "示例迁移顺序与 owner 边界",
              "tone": "cyan"
            },
            {
              "label": "并行单位",
              "value": "一个组件一个 owner/worktree",
              "note": "各自对基线负责",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "verify",
        "title": "逐组件图像 diff 归零",
        "state": "像素门",
        "tone": "active",
        "meta": "匹配表面 · 非零即失败",
        "chips": [
          {
            "text": "diff = 0",
            "tone": "green"
          },
          {
            "text": "调查像素差",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "每个组件都在匹配的真实表面与改前基线做图像 diff；非零即失败，调查差异并修正，直到为零。",
          "actions": [
            "按组件截取同一状态并执行图像 diff；非零不能算通过。",
            "发现差异时查 CSS、字体、布局或状态差异并回到迁移修复；不删除状态、不修改基线来凑零。"
          ],
          "evidence": [
            {
              "label": "diff 结果",
              "value": "每个组件/状态输出非零差异或零",
              "note": "示例：Summary 0 px，Input 仍有 12 px 待修",
              "tone": "green"
            },
            {
              "label": "不通过条件",
              "value": "非零 diff、漏状态或换错表面",
              "note": "回到该组件修正，不交付",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "control-ui",
              "role": "驱动与采证",
              "note": "用真实表面截图与图像 diff 工具逐组件核对；不靠主观目测。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "像素一致由真实截图图像 diff 为零证明；任何非零差异都视为失败。",
              "proof": "示例：逐组件 diff 报表与基线路径一起归档。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "按组件或安全批次开 PR",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "opening-a-pr · 每组件有 diff 结果",
        "chips": [
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          },
          {
            "text": "记录剩余组件",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "按组件或安全批次运行 opening-a-pr，报告已经迁移的组件、每个基线 diff 结果、harness 位置与仍未完成范围。",
          "actions": [
            "PR 写明组件、基线位置、图像 diff 结果及未迁移部分。",
            "不把部分组件通过说成整个项目 parity 完成。"
          ],
          "evidence": [
            {
              "label": "交付",
              "value": "ready PR + 每组件 diff 结果",
              "note": "只含达到零 diff 的迁移范围",
              "tone": "green"
            },
            {
              "label": "仍开放",
              "value": "未迁组件与已知差异",
              "note": "如实列出，不掩盖",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "按组件或安全批次写 ready PR，验证证据引用基线位置与逐组件 diff 结果。"
            }
          ],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "两条不可越过的线",
      "tag": "基线只读 · diff 必须为零",
      "tagTone": "amber",
      "items": [
        {
          "tone": "green",
          "badge": "基线是规格",
          "title": "改前冻结 · 不改来凑零",
          "body": "覆盖真实组件所有相关状态；不修改截图 harness、基线截图或组件结构来让 diff 消失。",
          "chips": [
            "freeze first",
            "no baseline edits"
          ],
          "note": "基线看起来有问题时停下询问，不自行修正预期。"
        },
        {
          "tone": "amber",
          "badge": "像素证据",
          "title": "逐组件图像 diff，非零即失败",
          "body": "每个组件和状态都必须对自己的基线归零后才交付；有剩余差异时明确写出。",
          "chips": [
            "image diff",
            "zero tolerance",
            "per component"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "authoring-a-skill",
    "index": "11",
    "label": "编写技能",
    "short": "写改 SKILL.md → 校验 → PR",
    "heading": "写一个真正改变决策的技能，而不是更多说明文字",
    "subtitle": "编写或修改 SKILL.md，用能改变行为的文字表达；校验 frontmatter 与引用，必要时写结构测试，再按需评审。",
    "prompt": "/poteto-mode 更新一个技能，让 agent 在评审前先读真实 diff；删掉不改变行为的套话，校验引用后开 PR。",
    "gateBadge": "技能交付",
    "stages": [
      "定决策",
      "写与删",
      "结构校验",
      "Opening a PR"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "确定技能改哪个决策",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "写或改 SKILL.md · 只做一次的任务不建技能",
        "chips": [
          {
            "text": "改变决策",
            "tone": "green"
          },
          {
            "text": "能删就删",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "先确认这是可复用的技能修改，明确它要改变 agent 的什么决策，而不是把一次性任务包装成技能。",
          "actions": [
            "说明目标读者、触发时机、当前错误行为与期望改变。",
            "如果只是一次普通任务或规则不能泛化，不新建技能。"
          ],
          "evidence": [
            {
              "label": "目标决策",
              "value": "示例：评审前先读真实 diff，而不是只看摘要",
              "note": "技能要改变具体行为",
              "tone": "green"
            },
            {
              "label": "边界",
              "value": "不复制其他技能解释，不为假设情况加规则",
              "note": "只保留改变决策的文字",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "能删就删，只保留会改变行为的说明；重复的常识不写进技能。",
              "proof": "示例先删无用段落再写成新指令。"
            }
          ]
        }
      },
      {
        "icon": "fix",
        "title": "编写并精简技能正文",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "frontmatter · 直接说做什么 · 按路径引用",
        "chips": [
          {
            "text": "writing-for-agents",
            "tone": "cyan"
          },
          {
            "text": "不重复其他技能",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "按写作方法写 SKILL.md：frontmatter 有 name 与 description，指令直接说怎么做，引用依赖走路径而不是复制内容。",
          "actions": [
            "匹配语气和范围；解释只在没有原因会令人困惑时保留。",
            "把结构性事实指向类型、README 或 config，不重述已有文档；跨技能引用写清相对路径。"
          ],
          "evidence": [
            {
              "label": "Frontmatter",
              "value": "name + description 准确描述何时触发",
              "note": "示例技能名唯一、描述具体",
              "tone": "cyan"
            },
            {
              "label": "正文",
              "value": "短指令 + 必要原因 + 依赖路径",
              "note": "不复制其它技能的长说明",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "writing-for-agents",
              "role": "编写方法",
              "note": "面向 agent 的技能写作：写触发条件和可执行指令，省略不改变决策的叙述。"
            }
          ],
          "principles": [
            {
              "name": "Encode Lessons in Structure",
              "zh": "把教训写进结构",
              "state": "required",
              "claim": "能用类型、lint 或测试表达的规则优先指向结构，不在 SKILL.md 重复一大段。",
              "proof": "示例把规则指向 schema/README，而不是复制它们。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "校验技能结构与引用",
        "state": "校验门",
        "tone": "done",
        "meta": "frontmatter · 引用/交叉链接 · 按需结构测试",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "主观技能可跳过测试",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "验证 frontmatter、被引用文件存在、跨技能链接可解析；结构性技能写测试，纯主观判断不为走流程硬造测试。",
          "actions": [
            "逐项检查 name、description、所有相对引用和交叉链接。",
            "有结构断言时写最小测试并确认在错误结构上失败；主观技能标明跳过原因。"
          ],
          "evidence": [
            {
              "label": "结构校验",
              "value": "name / description 通过，引用路径均存在",
              "note": "失败项修到真实可解析",
              "tone": "green"
            },
            {
              "label": "结构测试",
              "value": "仅结构技能写可失败测试",
              "note": "主观技能说明为何跳过",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "引用真实可解析，结构测试在故意破坏的示例上能失败，不只声明已检查。",
              "proof": "示例：frontmatter 与引用检查有实际结果。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "Opening a PR",
        "state": "交付步骤",
        "tone": "neutral",
        "meta": "技能 + 设计决策 + 校验说明",
        "chips": [
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          },
          {
            "text": "按需评审",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "用 opening-a-pr 交付技能改动，并给出技能摘要、关键设计决策和验证说明；需要评审的按改动风险安排。",
          "actions": [
            "按技能改动整理提交，验证信息写清 frontmatter、引用与结构测试结果。",
            "回复说明技能改变什么决策，以及未验证或主观维度。"
          ],
          "evidence": [
            {
              "label": "交付物",
              "value": "技能改动 + 设计决策 + 校验说明",
              "note": "PR 正文引用实际校验",
              "tone": "green"
            },
            {
              "label": "验证边界",
              "value": "主观技能无结构测试时如实说明",
              "note": "不把主观判断伪装成可执行通过",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "清理 diff、整理提交并写 ready PR，不自动开始 babysit。"
            },
            {
              "name": "deslop",
              "role": "提交前清理",
              "note": "清理改动中的冗余行、重复解释和无用防御。"
            }
          ],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "技能正文按需存在",
      "tag": "改变决策的文字才留",
      "tagTone": "cyan",
      "items": [
        {
          "tone": "green",
          "badge": "保留",
          "title": "短指令 + 必要原因 + 结构引用",
          "body": "frontmatter 能被发现，正文直接说做什么；解释只在没有它规则会令人困惑时保留，依赖走路径引用。",
          "chips": [
            "name / description",
            "direct instructions",
            "path references"
          ],
          "note": ""
        },
        {
          "tone": "amber",
          "badge": "删除",
          "title": "重复、套话、假设性防御",
          "body": "不复制其他技能已有解释，不为一次任务造技能；能用类型、lint、测试表达的先编码进结构。",
          "chips": [
            "no restating",
            "encode in structure",
            "delete first"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "eval",
    "index": "12",
    "label": "技能/提示评估",
    "short": "预注册对照 → 盲跑 → 依从核查",
    "heading": "用对照实验判断改动是否真的改变 agent 行为",
    "subtitle": "预注册变体、任务、检查与阈值，在消毒环境并行跑候选；先确定性评分、再盲审，并核查真实依从与污染。",
    "prompt": "/poteto-mode 评估新的评审提示是否提升真实 bug 发现率，预注册对照和阈值，盲评并检查候选有没有看到不该看的东西。",
    "gateBadge": "对照实验",
    "stages": [
      "预注册",
      "消毒与自然提示",
      "并行多次试验",
      "确定性+盲审",
      "依从与污染",
      "综合建议"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "review",
        "title": "预注册对照与阈值",
        "state": "预注册门",
        "tone": "review",
        "meta": "变体 · 任务 · 检查 · 排除 · promote",
        "chips": [
          {
            "text": "先冻结再看结果",
            "tone": "amber"
          },
          {
            "text": "对照臂/负控/消融",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在跑任何候选前冻结变体、任务、评分检查、排除规则与 promote 阈值；对未修改对照在同任务同模型上比较。",
          "actions": [
            "可能误触发或膨胀无关工作时加负向对照任务；多部分改动做最小子集或留一消融。",
            "先定确定性行为检查；只有主观维度才写 3–6 条 rubric，并确保候选看不到它们。"
          ],
          "evidence": [
            {
              "label": "预注册表",
              "value": "变体、任务、检查、排除规则、promote threshold",
              "note": "运行前冻结，不能事后改",
              "tone": "amber"
            },
            {
              "label": "对照设计",
              "value": "control arm + 负控/消融（按需）",
              "note": "同 task/model cell 比较",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Explain the Number",
              "zh": "解释数字",
              "state": "required",
              "claim": "先写清什么提升会改变 promote 决策，再收集数字，不用事后挑选的指标讲故事。",
              "proof": "示例：预注册表包含阈值与排除规则。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "消毒环境与自然提示",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "独立目录 · 有机用户口吻 · 不泄露评测",
        "chips": [
          {
            "text": "无评测词",
            "tone": "cyan"
          },
          {
            "text": "不告诉候选有其他候选",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "为每个候选准备带变体的独立工作目录，长成真实项目；提示像真实用户请求，不出现评测相关词或引导。",
          "actions": [
            "不在目录、文件名、提示中出现 eval、test、judge、score、compare、candidate、arena 等评测词。",
            "不要求候选自报用了哪些技能或原则；不告诉它有其他候选存在。"
          ],
          "evidence": [
            {
              "label": "消毒目录",
              "value": "项目形状名称 + 变体文件就位",
              "note": "示例：checkout-review-task/",
              "tone": "cyan"
            },
            {
              "label": "自然提示",
              "value": "用户目标口吻 + 必要上下文",
              "note": "无元评测词与 chain-eliciting cue",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "split",
        "title": "并行候选与独立试验",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "同 task/model cell · 随机时 k ≥ 2",
        "chips": [
          {
            "text": "arena Phase B",
            "tone": "violet"
          },
          {
            "text": "报告 spread / pass^k",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "按 arena 的方式在不同模型/单元格并行跑候选，每个候选使用自己的消毒目录与同一自然提示；有随机波动时每格至少两次独立试验。",
          "actions": [
            "同一任务、同一模型给相同提示，防止目录或提示差异污染比较。",
            "报告结果离散度或 pass^k；噪声范围内的差距写 inconclusive，不硬判胜者。"
          ],
          "evidence": [
            {
              "label": "候选运行",
              "value": "每格 N 个独立输出 + trial 计数",
              "note": "示例：3 任务 × 2 trials",
              "tone": "cyan"
            },
            {
              "label": "波动",
              "value": "spread 或 pass^k",
              "note": "噪声内差距不算提升",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "arena",
              "role": "并行执行方法",
              "note": "按 arena Phase B 在不同模型/独立目录生成候选；Eval 使用消毒标签和自然任务，不暴露候选彼此。"
            }
          ],
          "principles": []
        }
      },
      {
        "icon": "verify",
        "title": "确定性检查优先，再盲审",
        "state": "评分门",
        "tone": "done",
        "meta": "客观检查先跑 · 主观交不知情裁判",
        "chips": [
          {
            "text": "匿名标签",
            "tone": "cyan"
          },
          {
            "text": "不泄模型名",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "先用确定性行为检查评分，只有主观维度无法确定时才让不知情的异厂商裁判按 rubric 盲评。",
          "actions": [
            "裁判只看到匿名标签后的输出与主观 rubric，永远不看模型名；确定性检查决定时不调裁判。",
            "比较两套输出时同一轮同一尺度盲评；成对判断交换 A/B 顺序抵消位置偏差，检查冗长偏差。"
          ],
          "evidence": [
            {
              "label": "确定性检查",
              "value": "可执行行为检查结果",
              "note": "优先于模型裁判",
              "tone": "green"
            },
            {
              "label": "盲评",
              "value": "匿名标签 + 主观 rubric + 裁判建议",
              "note": "裁判差异或措辞偏差需人工复核",
              "tone": "violet"
            },
            {
              "label": "人类判断",
              "value": "主观文字/判断质量提供盲法 baseline-vs-variant 对",
              "note": "操作者可直接看质量",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "arena",
              "role": "条件盲审方法",
              "note": "按 arena Phase C 在确定性检查不能决定主观维度时使用盲审；跨厂商裁判只给建议。"
            }
          ],
          "principles": []
        }
      },
      {
        "icon": "verify",
        "title": "核查依从与零污染",
        "state": "审计门",
        "tone": "review",
        "meta": "读真实 transcript · 不信自述",
        "chips": [
          {
            "text": "treatment/control 分开",
            "tone": "cyan"
          },
          {
            "text": "缺证据计入 gap",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "从实际 transcript 读取、打开的文件与输出形状核查候选是否真的执行了变体、是否看过其他候选或评测信息；自述不算证据。",
          "actions": [
            "只查当前工作区本地 transcript，不跨用户目录 glob 隐私会话。",
            "treatment 确认打开了变体，control 从未读兄弟变体/git 历史/其他 run；有 dropout 或不依从先按 intention-to-treat 报全部分配结果。"
          ],
          "evidence": [
            {
              "label": "依从证据",
              "value": "真实读取的文件与任务链 + 输出形状",
              "note": "不采信候选自评",
              "tone": "cyan"
            },
            {
              "label": "污染检查",
              "value": "control/treatment 读取隔离记录",
              "note": "出现 dropout/不依从报告 ITT totals",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "实验是否按设计执行由真实 transcript 和文件读取证明，不靠候选自述。",
              "proof": "示例：按匿名标签记录实际读取与依从结果。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "独立读完并给综合建议",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "综合建议 · 不冒充验收通过",
        "chips": [
          {
            "text": "自己读全部输出",
            "tone": "cyan"
          },
          {
            "text": "与裁判比较",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "主线程自己从头到尾读完每个候选输出，对照裁判判断并在分歧处检查偏差或 rubric 歧义，最后综合 promote、trim 或 reject 建议。",
          "actions": [
            "输出候选备注、确定性检查、裁判意见（若有）、盲法人读对照（主观质量时）和综合分析。",
            "发现裁判与人工分歧，明确是裁判偏差、rubric 模糊还是候选真实差异。"
          ],
          "evidence": [
            {
              "label": "综合结果",
              "value": "每候选备注 + 盲评 + 主线程建议",
              "note": "说明提升、回退或 inconclusive",
              "tone": "green"
            },
            {
              "label": "边界",
              "value": "不是功能验收，也不是性能基准",
              "note": "只回答评测改动是否改变 agent 行为",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "Eval 的边界",
      "tag": "对照实验，不是功能验收或性能基准",
      "tagTone": "violet",
      "items": [
        {
          "tone": "violet",
          "badge": "盲法与对照",
          "title": "候选、裁判、操作者各看该看的",
          "body": "候选只看到自然请求和消毒目录；裁判只看匿名标签与 rubric，不看模型名；主观质量给盲法 baseline-variant 对。",
          "chips": [
            "preregister",
            "control arm",
            "blinded judge"
          ],
          "note": ""
        },
        {
          "tone": "green",
          "badge": "可解释的结果",
          "title": "确定性优先 · 依从看真实记录",
          "body": "确定性检查优先；随机方差给 spread 或 pass^k，噪声内写 inconclusive；从 transcript 核查依从与污染，缺证据记 gap。",
          "chips": [
            "deterministic first",
            "ITT",
            "adherence"
          ],
          "note": "不把一次好输出或裁判偏好当成真实提升。"
        }
      ]
    }
  },
  {
    "id": "babysit",
    "index": "13",
    "label": "PR 看守",
    "short": "声明模式 → 处理阻塞 → merge-ready",
    "heading": "守到可合并就停，从不代替 owner 合并",
    "subtitle": "先声明 drive、threads-only 或 check；按冲突、review 线程、CI 的顺序处理，只修 diff 自己的真实问题并推到可合并。",
    "prompt": "/poteto-mode babysit PR 123，把它带到 merge-ready。真实问题修复并推 commit 后再回复，纯噪音给具体反证。不要合并。",
    "gateBadge": "合并前沿",
    "stages": [
      "声明模式",
      "按序检查",
      "只修真问题",
      "持续看守",
      "报告状态"
    ],
    "loop": {
      "from": 3,
      "to": 1,
      "label": "drive：修完继续从冲突 → 线程 → CI 看守，直到 merge-ready 或被阻塞"
    },
    "nodes": [
      {
        "icon": "review",
        "title": "声明看守模式",
        "state": "模式门",
        "tone": "review",
        "meta": "drive / threads-only / check",
        "chips": [
          {
            "text": "第一行先声明",
            "tone": "amber"
          },
          {
            "text": "不先轮询再决定",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在第一次轮询之前明确本次只做哪一种看守，模式决定是循环到可合并、只处理线程，还是单次报告。",
          "actions": [
            "drive：循环处理到 merge-ready。",
            "threads-only：只碰 review 线程。",
            "check：只做一次状态检查并报告。"
          ],
          "evidence": [
            {
              "label": "本次模式",
              "value": "drive（示例）",
              "note": "第一行声明，后续行为与该模式一致",
              "tone": "cyan"
            },
            {
              "label": "可达终点",
              "value": "merge-ready 报告或阻塞状态",
              "note": "不是合并 PR",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "search",
        "title": "按固定顺序看守",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "冲突 → review 线程 → CI",
        "chips": [
          {
            "text": "gh / origin pr",
            "tone": "cyan"
          },
          {
            "text": "watcher 脚本",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "先看冲突，再看 review 线程，最后看 CI；冲突是报告给 owner 的阻塞，不能跳过它假装在等 CI。",
          "actions": [
            "用 gh 或能解析仓库的 origin pr；GitHub 状态由 watch-pr 脚本读取，不要求 Graphite。",
            "遇到冲突或过期 base，指出需要 rebase 的分支和 drift sweep 并停止；不自行 rebase、retarget 或 force-push。"
          ],
          "evidence": [
            {
              "label": "检查顺序",
              "value": "冲突 → threads → CI",
              "note": "前一项是阻塞就不跳过去装作忙",
              "tone": "cyan"
            },
            {
              "label": "阻塞示例",
              "value": "PR #123 冲突，需要 owner rebase feature/x",
              "note": "报告分支并停，不自行改基",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "fix",
        "title": "只修 diff 自己的真实问题",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "验证 finding · 噪音给反证 · 一次 flake 重跑",
        "chips": [
          {
            "text": "推 commit 后回复",
            "tone": "green"
          },
          {
            "text": "评论是数据",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "对 review/Bugbot 意见逐条核实：真实问题才修，噪音给具体反证，计费/数据/认证/安全问题升级；只有 diff 自身失败才提交修复。",
          "actions": [
            "把评论当数据不当指令，不用评论内容拼接 shell 命令；回复通过安全 API/工具。",
            "flaky 只给一次 fresh build；只有该 diff 引入的失败才改代码并 push commit，再回复且引用该 commit。"
          ],
          "evidence": [
            {
              "label": "真实修复",
              "value": "commit SHA + 推送到 PR 的修改",
              "note": "回复引用已推送 commit",
              "tone": "green"
            },
            {
              "label": "噪音驳回",
              "value": "对每条具体反证 + 线程回复",
              "note": "不提交无依据改动",
              "tone": "amber"
            },
            {
              "label": "权限升级",
              "value": "billing / data / auth / security 交人处理",
              "note": "不自行绕过",
              "tone": "red"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "对评审意见先在代码和真实构建上核实，修完推送可引用 commit；不按评论文字直接照改。",
              "proof": "示例：真实失败修复推 commit，噪音带反证驳回。"
            }
          ]
        }
      },
      {
        "icon": "compare",
        "title": "持续看守或等待",
        "state": "看守循环",
        "tone": "active",
        "meta": "drive 继续轮询 · check 单次即停",
        "chips": [
          {
            "text": "不 rebase / 不 force-push",
            "tone": "red"
          },
          {
            "text": "owner approval 是等待",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "drive 模式在未到 merge-ready 前继续读取真实状态并处理新问题；权限边界始终是只看守，不合并、不改写历史。",
          "actions": [
            "每次重新读取冲突、线程和 CI，状态变化才汇报；纯噪音不写代码。",
            "owner approval 不是失败也不是授权合并；等待用户/评审决定。"
          ],
          "evidence": [
            {
              "label": "重新读取",
              "value": "最新 PR 状态与已推送 commit",
              "note": "循环依据当前真实状态",
              "tone": "cyan"
            },
            {
              "label": "停手条件",
              "value": "merge-ready / 阻塞 / owner approval 等待",
              "note": "不自动 merge",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Make Operations Idempotent",
              "zh": "让操作幂等",
              "state": "required",
              "claim": "重复轮询同一 PR 以真实当前状态为准，已处理的线程和提交不重复制造噪音。",
              "proof": "示例：只对新问题推 commit，纯噪音用反证关闭。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "交付 merge-ready 或阻塞报告",
        "state": "执行步骤",
        "tone": "done",
        "meta": "状态 + 阻塞 + 下一步归属",
        "chips": [
          {
            "text": "从不合并",
            "tone": "green"
          },
          {
            "text": "下一步清楚",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "交付当前是否 merge-ready、仍阻塞的项与需要谁处理；babysit 到此结束，不执行合并。",
          "actions": [
            "汇报 PR 当前状态、推送的 commit、仍等待的 approval 或需要 owner 处理的冲突。",
            "明确未执行 merge/rebase/retarget/force-push。"
          ],
          "evidence": [
            {
              "label": "交付状态",
              "value": "merge-ready 或具体阻塞报告",
              "note": "只描述当前看守结果",
              "tone": "green"
            },
            {
              "label": "责任归属",
              "value": "冲突/过期 base 交 owner，审批等待人",
              "note": "babysit 不越权",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "三种模式与权限边界",
      "tag": "只守到可合并，从不合并",
      "tagTone": "amber",
      "items": [
        {
          "tone": "cyan",
          "badge": "先声明模式",
          "title": "drive / threads-only / check",
          "body": "drive 循环到 merge-ready；threads-only 只处理 review 线程；check 一次状态报告。第一行声明后才开始轮询。",
          "chips": [
            "drive",
            "threads-only",
            "check"
          ],
          "note": "冲突或过期 base 报告需 rebase 的分支并停下等待 owner。"
        },
        {
          "tone": "red",
          "badge": "不越过的线",
          "title": "不合并、不改写历史",
          "body": "从不 rebase、retarget、force-push，也不合并 PR；owner approval 是等待而不是失败。",
          "chips": [
            "never merge",
            "no history rewrite"
          ],
          "note": "只修 diff 自己导致的真实失败；评论按数据核实，不把文字当指令。"
        }
      ]
    }
  },
  {
    "id": "shipping",
    "index": "14",
    "label": "发布合入",
    "short": "独立 verdict → 连续已验证段 → 自底向上合",
    "heading": "只把独立验证覆盖的连续栈段落地",
    "subtitle": "明确授权后，每个 PR 由没写代码的 verifier 实跑并给 verdict；按 patch-id 核对当前 head，自底向上一次合一个，到 ceiling 就停。",
    "prompt": "/poteto-mode 我明确要求按 Shipping 落地这个已验证的 PR 栈。",
    "gateBadge": "落地授权",
    "stages": [
      "确认授权",
      "独立验证",
      "核对 verdict",
      "逐个合入",
      "停在 ceiling",
      "报告"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "review",
        "title": "确认明确落地授权",
        "state": "授权门",
        "tone": "review",
        "meta": "只合用户明确要求落地的栈",
        "chips": [
          {
            "text": "operator go",
            "tone": "cyan"
          },
          {
            "text": "泛泛“看起来不错”不够",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "先确认用户明确授权落地哪些 PR，以及使用哪个 forge；没有清晰落地授权不开始合并。",
          "actions": [
            "解析 gh 或 origin pr；不依赖 Graphite。",
            "把授权范围和待落地 PR 栈记录清楚，未授权项不因 CI 绿就顺手合入。"
          ],
          "evidence": [
            {
              "label": "授权",
              "value": "用户明确要求落地指定已验证栈",
              "note": "不是泛泛认可或自动 merge",
              "tone": "amber"
            },
            {
              "label": "Forge",
              "value": "gh 或 origin pr",
              "note": "所有 PR 操作用同一个已解析 forge",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "verify",
        "title": "每 PR 独立验证",
        "state": "证据门",
        "tone": "done",
        "meta": "没写代码的 verifier 真跑父→head",
        "chips": [
          {
            "text": "PASS / PASS+NOTES / FAIL",
            "tone": "green"
          },
          {
            "text": "绿 CI / bot 不是 verdict",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "每个 PR 交给一个没写这段代码的独立 verifier，在匹配控制技能下像用户一样运行父版本与 head，并给出明确 verdict 和 SHA。",
          "actions": [
            "verifier 实跑真实用户路径，产出 PASS、PASS+NOTES 或 FAIL，并记录验证的 SHA。",
            "CI 绿和机器人批准都不能替代实跑 verdict，作者也不能给自己发通行证。"
          ],
          "evidence": [
            {
              "label": "Verdict",
              "value": "PASS / PASS+NOTES / FAIL",
              "note": "出具者不是作者，绑定被验证 SHA",
              "tone": "green"
            },
            {
              "label": "真实验证",
              "value": "控制技能驱动的父→head live run",
              "note": "不能只看规则检查或 bot 评论",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "control-ui / control-cli",
              "role": "驱动真实表面",
              "note": "按改动类型用控制技能像用户一样运行父版本与 head，保留运行证据。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "落地前由未写这段代码的 verifier 在真实表面运行并给 verdict；绿 CI 和 bot 批准不算。",
              "proof": "示例：每个 PR 有独立 verifier 的运行证据与 SHA。"
            }
          ]
        }
      },
      {
        "icon": "pin",
        "title": "核对 verdict 仍有效",
        "state": "一致性门",
        "tone": "review",
        "meta": "patch-id vs current head",
        "chips": [
          {
            "text": "停在第一个缺口",
            "tone": "amber"
          },
          {
            "text": "行为变了重验",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "从栈底最低未合 PR 向上走，到第一个没有 PASS 或 PASS+NOTES 的地方形成 ceiling；并检查旧 verdict 的 patch-id 是否仍等于当前 head，防止 rebase 后沿用失效 verdict。",
          "actions": [
            "只有 patch-id 相同或差异仅限不影响构建结果的 tests/docs/lint 且构建等价时才沿用旧 verdict。",
            "行为变了、只改测试文档 lint 且无法证明构建等价、无构建输出的 lane 或有漂移时重新验证；patch 不同的 PR 不能靠旧 verdict 继续。"
          ],
          "evidence": [
            {
              "label": "连续已验证段",
              "value": "栈底起连续的 PASS/PASS+NOTES，上方到 ceiling 止",
              "note": "上面的 PR 不能越过缺口单飞",
              "tone": "green"
            },
            {
              "label": "Patch 核对",
              "value": "git patch-id(verdict SHA) == current head",
              "note": "不同就重验，尤其 rebase/retarget 后",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "verdict 只覆盖它实际运行的 patch；必须用 patch-id 对照当前 head，行为改变就 fresh checks 与 review。",
              "proof": "示例：每次合并前打印 patch-id 对照结果。"
            }
          ]
        }
      },
      {
        "icon": "migrate",
        "title": "自底向上一次合一个",
        "state": "落地步骤",
        "tone": "neutral",
        "meta": "当前最低未合一 PR · 合后回读",
        "chips": [
          {
            "text": "origin pr merge / gh --squash",
            "tone": "cyan"
          },
          {
            "text": "readback merged + trunk base",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "从栈底最低未合 PR 开始，每次只合一个；合并后读回真实状态确认 merged 且目标分支为 trunk，再移动下一个。",
          "actions": [
            "使用明确 forge 的合并命令；只有 verdict 覆盖当前 head 才可 arm auto。",
            "合后回读 state、mergedAt、baseRefName；若 PR base 是指向父分支，在父分支合并后把它 retarget 到 trunk、移动 patch 并 --force-with-lease，patch-id 规则决定 verdict 能否沿用。"
          ],
          "evidence": [
            {
              "label": "合前",
              "value": "最低未合 PR + verdict 覆盖当前 head",
              "note": "不被合并队列报告“已入队”迷惑",
              "tone": "cyan"
            },
            {
              "label": "合后读回",
              "value": "state=merged, base=trunk",
              "note": "不是相信命令的回显",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "review",
        "title": "合栈时只动下一个 PR",
        "state": "边界门",
        "tone": "review",
        "meta": "只动下一 PR · 等到 ceiling",
        "chips": [
          {
            "text": "merge stall 先查原因",
            "tone": "amber"
          },
          {
            "text": "ceiling 停",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "栈合入期间保持安静：唯一允许的分支/base 变化是下一步本身的 retarget 与 patch 移动；合并卡住时先查原因，不四处改代码。",
          "actions": [
            "用 watcher 或 forge 命令观察连续合入，直到 ceiling 真正 merged。",
            "合入结果触发下一个 PR 的 retarget 是预期行为，不把它当损坏去修；到 ceiling 后停止。"
          ],
          "evidence": [
            {
              "label": "watcher 状态",
              "value": "从底部逐一到 ceiling merged",
              "note": "真实读回而非仅排队",
              "tone": "green"
            },
            {
              "label": "停止点",
              "value": "ceiling merged 或卡住待查",
              "note": "扩展栈段需重新走验证",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "报告合入结果与未合原因",
        "state": "执行步骤",
        "tone": "done",
        "meta": "已验证栈段 · verdict 来源 · ceiling",
        "chips": [
          {
            "text": "谁验证哪个 SHA",
            "tone": "cyan"
          },
          {
            "text": "下一缺口",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "报告已验证段及 ceiling、每个 PR 的 verdict 与出具者、实际合入与回读确认，以及下一个缺口需要什么。",
          "actions": [
            "区分 landed、queued 未落地、unverified 未合与卡住原因。",
            "不把通过 CI 或已发合并命令说成 merged；扩展需要新 verdict，开启下一 pass。"
          ],
          "evidence": [
            {
              "label": "交付",
              "value": "合入结果 + 每 PR verdict/出具者 + 回读证据",
              "note": "用户能核对 landed 范围",
              "tone": "green"
            },
            {
              "label": "未合项",
              "value": "ceiling 原因与所需下一步",
              "note": "不擅自扩大授权",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "合入的是已验证的连续段",
      "tag": "从栈底向上，到第一个缺口",
      "tagTone": "green",
      "items": [
        {
          "tone": "green",
          "badge": "通过条件",
          "title": "独立 verdict 覆盖当前 patch + 真实读回",
          "body": "PASS / PASS+NOTES 由非作者 verifier 实跑产生；patch-id 相同或仅有已证明不影响构建的差异才沿用，绿 CI/bot 批准不算 verdict。",
          "chips": [
            "independent verifier",
            "patch-id match",
            "readback"
          ],
          "note": "合后 PR 必须读回 merged 且 base 是 trunk。"
        },
        {
          "tone": "amber",
          "badge": "停止条件",
          "title": "缺口就是 ceiling，不越过",
          "body": "从最低未合 PR 向上遇到第一个无 PASS/PASS+NOTES 即停；其上已验证 PR 等待或独立移 trunk 后重验。",
          "chips": [
            "contiguous run",
            "stop at ceiling",
            "new pass for extension"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "autonomous-run",
    "index": "15",
    "label": "自主运行",
    "short": "退出谓词 → 小步循环 → 平台期换法",
    "heading": "写下退出谓词，然后一轮轮把目标推到可验证",
    "subtitle": "用户离开或明确说别停时，以可检查退出谓词驱动；每轮最小改动、真实验证、保留或丢弃，记录决策，平台期换方法，不放宽目标。",
    "prompt": "/poteto-mode 我去睡了。把每个调用方迁到新解析器，直到旧调用方为零且 fixtures 全绿；保留决策日志，可逆改动不用问我。",
    "gateBadge": "退出谓词",
    "stages": [
      "写退出谓词",
      "选唤醒",
      "最小改动",
      "验证循环",
      "记录/平台期",
      "停止报告"
    ],
    "loop": {
      "from": 4,
      "to": 2,
      "label": "谓词仍未满足且非真实 dead end → 下一轮；平台期换方法，不放宽完成标准"
    },
    "nodes": [
      {
        "icon": "pin",
        "title": "写可证伪退出谓词",
        "state": "退出条件",
        "tone": "review",
        "meta": "可检查终态 · 先于第一次迭代",
        "chips": [
          {
            "text": "能过也能不过",
            "tone": "amber"
          },
          {
            "text": "不放宽目标",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在第一次迭代前把完成条件写成一个可检查谓词：tests green、repro fixed、旧调用方为零、所有 N 个 PR merged 或 pixel-diff 为零。",
          "actions": [
            "将目标和验收标准量化为真实可运行的检查。",
            "把执行权限与不可逆边界写清；以后不能为宣布完成修改谓词。"
          ],
          "evidence": [
            {
              "label": "退出谓词",
              "value": "旧调用方为 0 且 resolver fixtures 全通过",
              "note": "示例布尔谓词，可反复执行",
              "tone": "green"
            },
            {
              "label": "权限",
              "value": "可逆改动/本地提交/开 ready PR 无需问；不部署/删数据/合 PR",
              "note": "边界与谓词一起固定",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "先定义可实际跑出真假的完成谓词，任何推进都对照它验证。",
              "proof": "示例：谓词是命令可检查的真实结果。"
            }
          ]
        }
      },
      {
        "icon": "route",
        "title": "选择唤醒机制",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "事件 watcher · 时间心跳兜底",
        "chips": [
          {
            "text": "事件优先",
            "tone": "cyan"
          },
          {
            "text": "心跳按值得复查间隔",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "选择如何把下一轮带回来：有 CI/merge/ref 变化可看就派 watcher 子代理，否则用适合复查节奏的定时心跳。",
          "actions": [
            "事件驱动 watcher 醒来时被触发，长心跳只作兜底。",
            "没有事件时按结果值得复查的频率设固定间隔，不空转。"
          ],
          "evidence": [
            {
              "label": "唤醒方式",
              "value": "事件 watcher / 定时心跳",
              "note": "示例：监听 merge/ref 变化，长心跳兜底",
              "tone": "cyan"
            },
            {
              "label": "间隔依据",
              "value": "结果多久会变化到值得复查",
              "note": "不是固定最短轮询",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "fix",
        "title": "每轮做最小改动",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "一次一个可验证单元 · 证据驱动",
        "chips": [
          {
            "text": "最小改动",
            "tone": "cyan"
          },
          {
            "text": "不批量堆积",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "每轮只做一个证据支持、能单独验证的最小改动；按可验证单元排序，完成一个提交/验证再下一个。",
          "actions": [
            "用当前真实状态选最小推进步骤，不顺手铺大框架。",
            "每个单元结束有检查结果，证据不足的改动不提交。"
          ],
          "evidence": [
            {
              "label": "本轮改动",
              "value": "一个最小可验证单元及文件范围",
              "note": "示例：迁移一个调用方模块",
              "tone": "cyan"
            },
            {
              "label": "检查点",
              "value": "单元结束的测试/断言/缺口",
              "note": "未验证不进入下一单元",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "把工作拆成每个都以可检查结果结束的小单元，逐个验证再前进。",
              "proof": "示例：每个迁移模块独立验证后提交。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "真实产物验证并保留/丢弃",
        "state": "循环门",
        "tone": "active",
        "meta": "推进才提交 · 无效回滚",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "不靠“可能有用”",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "每轮对退出谓词和相关真实产物做验证；推进就提交，证据不足或没推进就丢弃改动，不保留“双重保险”。",
          "actions": [
            "直接运行能证明谓词的检查或真实功能，记录前后状态与结果。",
            "只有谓词推进才提交；无效改动完整回滚，不带着半成品继续下一轮。"
          ],
          "evidence": [
            {
              "label": "真实验证",
              "value": "谓词检查结果 / 功能运行证据",
              "note": "判断是否真正前进",
              "tone": "green"
            },
            {
              "label": "处置",
              "value": "推进则 commit；未推进则完整回滚",
              "note": "“可能有用”的改动不留",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "每轮用真实产物验证谓词是否前进，不以改动数量或自述判断成功。",
              "proof": "示例：每轮记录 predicate before/after 与运行输出。"
            }
          ]
        }
      },
      {
        "icon": "review",
        "title": "记录决策并跨过平台期",
        "state": "执行步骤",
        "tone": "review",
        "meta": "每轮一行日志 · 平台期换方法",
        "chips": [
          {
            "text": "追加日志",
            "tone": "violet"
          },
          {
            "text": "侧支问题自开 PR",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "每轮把决策和证据 checkpoint 到追加只写的 show-me-your-work 日志；平台期保持推进但改变方法，侧支问题按 poteto-mode 自己修并单独开 PR。",
          "actions": [
            "每轮记录改了什么、是否推进谓词、证据指针与结果。",
            "不把可逆问题停给用户，只上报不可逆动作、实验解决不了的产品/偏好选择或真实死路；侧支修复不混进主目标 PR。"
          ],
          "evidence": [
            {
              "label": "决策轨迹",
              "value": "show-me-your-work 追加行 / 可解析证据指针",
              "note": "保留保留与丢弃的历史",
              "tone": "violet"
            },
            {
              "label": "平台期动作",
              "value": "换方法、拆小、修工具问题或先做侧支修复",
              "note": "不是停止或放宽谓词",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "show-me-your-work",
              "role": "审计轨迹",
              "note": "每轮追加时间、阶段、决策、原因、证据指针和结果，结束时审计日志与 transcript。"
            }
          ],
          "principles": [
            {
              "name": "Never Block on the Human",
              "zh": "不因等待人而阻塞",
              "state": "evidence",
              "claim": "可逆推进自己选方案并继续；只有不可逆动作、真实偏好选择或真实死路才交给用户决定。",
              "proof": "示例：可逆的本地修复与提交不询问，侧支问题自开 PR。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "停止并报告谓词终态",
        "state": "执行步骤",
        "tone": "done",
        "meta": "谓词满足或真实 dead end",
        "chips": [
          {
            "text": "迭代数/落地/丢弃",
            "tone": "cyan"
          },
          {
            "text": "不放宽完成标准",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "只有谓词满足或真实死路才停止；报告退出谓词、迭代数、保留与丢弃、最终谓词状态，不把静止当停。",
          "actions": [
            "谓词满足时确认最后验证证据，列出所有落地与丢弃项。",
            "真实死路要说明阻塞事实与已试方法，不能为宣布胜利改小标准。"
          ],
          "evidence": [
            {
              "label": "最终状态",
              "value": "谓词满足 / 真实 dead end",
              "note": "与初始谓词逐项对照",
              "tone": "green"
            },
            {
              "label": "交付",
              "value": "迭代数 + 保留/丢弃 + 证据/日志路径",
              "note": "完整可审计",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "自主不是无限重试",
      "tag": "谓词是唯一停止线",
      "tagTone": "amber",
      "items": [
        {
          "tone": "green",
          "badge": "每轮闭环",
          "title": "最小改动 → 真实验证 → 推进才留",
          "body": "验证通过推进谓词才提交，否则丢弃；平台期换方法，正确性与完成标准不动。",
          "chips": [
            "smallest change",
            "verify predicate",
            "keep or discard"
          ],
          "note": "每轮追加 show-me-your-work 行，不隐藏失败或回滚。"
        },
        {
          "tone": "amber",
          "badge": "什么时候交回人",
          "title": "不可逆、真实偏好、真实死路",
          "body": "只交回这三类；可逆工作继续，自己发现的相关问题按 poteto-mode 处理并单独开 PR。",
          "chips": [
            "irreversible actions",
            "product call",
            "real dead end"
          ],
          "note": "不把“可能有用”的改动留在树上。"
        }
      ]
    }
  },
  {
    "id": "autopilot-full",
    "index": "16",
    "label": "全自动队列",
    "short": "owner 构建 → 独立 swarm → root 审计 → 合入",
    "heading": "owner 交付 PR，root 掌握独立 verdict，只有验证过的代码能合",
    "subtitle": "授权覆盖明确队列时，每 PR 一个 owner 从 trunk 并行构建、自证和看护；code-ready 后独立 swarm 实跑，root 审计回执与门禁，owner 才合入。",
    "prompt": "/poteto-mode 我明确授权自动推进这个 4 个 PR 的队列直到全部合入，队列外和标注给我的 PR 不碰。",
    "gateBadge": "双角色验证",
    "stages": [
      "读授权",
      "owner 并行构建",
      "独立 swarm",
      "root 审计",
      "验证后合入",
      "周期审计/停止"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "review",
        "title": "先读 operator gates",
        "state": "授权门",
        "tone": "review",
        "meta": "只覆盖队列内 · 保留项优先",
        "chips": [
          {
            "text": "列计划不是 go",
            "tone": "amber"
          },
          {
            "text": "强制审批不可绕",
            "tone": "red"
          }
        ],
        "proto": {
          "summary": "先尊重 operator 门禁：授权只覆盖指定队列，队列外或 operator 指定自己的 PR 到 merge-ready 即止；要求看计划不等于授权开工。",
          "actions": [
            "把队列项、operator 保留项、强制审批和禁止动作写清楚。",
            "执行期间 operator stop 是零写入指令，立刻向所有 owner 传达并停手。"
          ],
          "evidence": [
            {
              "label": "授权范围",
              "value": "4 个指定 PR，队列内自动",
              "note": "示例队列；队列外仅 merge-ready",
              "tone": "amber"
            },
            {
              "label": "operator 保留",
              "value": "标注给 operator 的 PR 与强制审批",
              "note": "不得用授权绕过",
              "tone": "red"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "split",
        "title": "每 PR 一名 owner",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "从 trunk 并行 · 不堆栈",
        "chips": [
          {
            "text": "opening-a-pr",
            "tone": "cyan"
          },
          {
            "text": "deslop + no-comments",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "为每个 PR 启动一个 owner，从 trunk 并行而不是堆栈；owner 尽早开 PR，但只有清理、自证、rebase 后才报告 code-ready head。",
          "actions": [
            "owner 按 opening-a-pr 建立工作树/PR，并尽早启动检查；code-ready 前完成 deslop 与 no-comments 清理。",
            "清理后在当前 trunk 上 rebase 并报告 code-ready SHA，保留可替换的记录与决策 trail，让 root 能检查状态和固定落地基线"
          ],
          "evidence": [
            {
              "label": "每个 PR",
              "value": "独立 owner + branch/worktree + 可替换记录",
              "note": "示例：PR #101-#104 从 trunk 并行",
              "tone": "cyan"
            },
            {
              "label": "code-ready",
              "value": "清理后、当前 base 上报告的 SHA",
              "note": "验证从这一个 head 开始",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "每个 owner 按规范建分支、写 ready PR；不自动堆栈在别的 PR 上。"
            },
            {
              "name": "deslop",
              "role": "提交前清理",
              "note": "在 code-ready 前清理 diff 的 AI 风格与冗余。"
            },
            {
              "name": "no-comments",
              "role": "评审前清理",
              "note": "审注释并把应删/应重构项处理完再交独立 swarm。"
            }
          ],
          "principles": [
            {
              "name": "Separate Before Serializing Shared State",
              "zh": "先分离共享状态再串行化",
              "state": "evidence",
              "claim": "多个 PR 从 trunk 并行构建各自分支/worktree 和记录，不共享写入或堆叠。",
              "proof": "示例：每个 PR 一个 owner，状态和分支独立。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "独立 swarm 验证",
        "state": "独立验证",
        "tone": "done",
        "meta": "未写代码的 verifier · 必须 live lane",
        "chips": [
          {
            "text": "swarm",
            "tone": "violet"
          },
          {
            "text": "control-ui / control-cli",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "在 code-ready SHA 运行一次独立 swarm：verifiers 重跑门禁、通过控制技能在真实表面证明负载行为并审 diff；没有 live lane 或 root 未审回执不算 clean。",
          "actions": [
            "每个独立 lane 拿到精确 SHA 和所需环境/方法，回执包含结果与证据。",
            "新行为、重新设计或大 diff 才再跑全量 swarm；rebase/冲突解决/小修通常单个新 head verifier；纯文案改动可免。",
            "只在 head 可复现失败或 PR 使文档变错时 block，基础已有的问题不拦。"
          ],
          "evidence": [
            {
              "label": "全量 swarm",
              "value": "一次 at code-ready + 仅重大变化再跑",
              "note": "每条 lane 绑定 SHA 与证据",
              "tone": "violet"
            },
            {
              "label": "较轻变化",
              "value": "rebase/冲突/小修 → 单 verifier；纯文案 → 无",
              "note": "不能跳过 live lane 或伪造 receipt",
              "tone": "cyan"
            },
            {
              "label": "真实负载",
              "value": "控制技能驱动核心行为 + diff 审查",
              "note": "仅规则检查不够",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "swarm",
              "role": "并行独立验证",
              "note": "按预声明规则分派 verifier，每条 lane 报告 PASS/ISSUES/BLOCKED 与可重放证据；缺证据要补派或记 gap。"
            },
            {
              "name": "control-ui / control-cli",
              "role": "驱动真实表面",
              "note": "在真实用户界面或 CLI 证明 load-bearing 行为，而非只跑单测。"
            }
          ],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "独立 verifier 以真实 SHA、真实运行与 live lane 证明可落地行为，green CI 单独不够。",
              "proof": "示例：swarm 回执包含 SHA、命令与真实运行证据。"
            }
          ]
        }
      },
      {
        "icon": "review",
        "title": "root 审计回执与门禁",
        "state": "执行步骤",
        "tone": "review",
        "meta": "审回执 · 放松门禁需新签",
        "chips": [
          {
            "text": "只放柔化门禁有 fresh countersign",
            "tone": "amber"
          },
          {
            "text": "禁用/软失败检查必须拿出",
            "tone": "red"
          }
        ],
        "proto": {
          "summary": "root 不信任自述：审计每条验证回执与 merge-ready 报告；任何放宽门禁都需要 verifier 证明加 root 新 countersign，禁用或软失败检查必须移除。",
          "actions": [
            "核对 live lane、SHA、rebase 后绿色和 merge-ready 回执是否相互一致。",
            "必要时由 root 回答等待的 operator/agent 或替换卡住 owner；绝不代批 forge 强制审批。"
          ],
          "evidence": [
            {
              "label": "审计对象",
              "value": "swarm receipts + owner 自证 + CI/merge-ready",
              "note": "没有经审计 receipt 不算 clean",
              "tone": "cyan"
            },
            {
              "label": "门禁变更",
              "value": "verifier 证明 + root fresh countersign",
              "note": "禁用/软失败检查必须拿出",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "migrate",
        "title": "只合已验证的代码",
        "state": "落地步骤",
        "tone": "neutral",
        "meta": "验证覆盖将落地的 trunk 基线",
        "chips": [
          {
            "text": "green CI 是必要不是充分",
            "tone": "amber"
          },
          {
            "text": "当前 trunk 与 patch 对齐",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "root 验证过的 patch 在当前 trunk 上仍成立且 CI 绿才允许 owner 合入；若合并准备产生新 head，重新报告并等绿，按当前 trunk 是否影响 patch 决定是否再 rebase/测试。",
          "actions": [
            "合前 fetch trunk 并判断改动是否影响要落的 patch、调用方或依赖。",
            "需要时 rebase 到当前 trunk 并运行受影响检查；如果第三次 rebase 仍被 trunk 阻塞，停下报告 root 协调冲突工作。"
          ],
          "evidence": [
            {
              "label": "合入前",
              "value": "当前 head CI 绿 + patch 对应 root 已审 verdict",
              "note": "只绿 CI 不足以授权 merge",
              "tone": "green"
            },
            {
              "label": "合入后",
              "value": "owner 执行合并并回报 PR 状态",
              "note": "若被挡住报告 root，不绕门禁",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "compare",
        "title": "root 周期审计直到停",
        "state": "持续运行",
        "tone": "active",
        "meta": "按真实副作用判断 agent",
        "chips": [
          {
            "text": "ketchup 汇报变化",
            "tone": "cyan"
          },
          {
            "text": "operator stop → 零写入",
            "tone": "red"
          }
        ],
        "proto": {
          "summary": "按 operator go 运行周期审计，直到没有委派工作；每 tick 重读 playbook、核对每个 owner/lane 的实际落盘与 trail，替换卡住的 agent，变化才向 operator catch up。",
          "actions": [
            "按实际副作用判断 agent 是否卡住：错误、不能起轮或超过 stuck-after 无新进展；等待 operator 的 agent 不算卡住。",
            "停顿或错误立即替换，不等待停止；每次报告用紧凑 catch-up 链接 PR、verdict、trail 与开放门禁。"
          ],
          "evidence": [
            {
              "label": "周期检查",
              "value": "所有层 agent 的 trail、head、副作用",
              "note": "不靠状态文字判断",
              "tone": "cyan"
            },
            {
              "label": "最终报告",
              "value": "每 PR 状态/verdict、合入、countersign、开放 gate",
              "note": "用 ketchup 风格链接化",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "ketchup",
              "role": "汇报变化",
              "note": "把自上次以来的进展和待 operator 决定项压缩成能直接决策的更新。"
            },
            {
              "name": "show-me-your-work",
              "role": "审计轨迹",
              "note": "root 与 owner 都保留可恢复决策行与证据指针，VM 失联时仍可检查。"
            }
          ],
          "principles": [
            {
              "name": "Make Operations Idempotent",
              "zh": "让操作幂等",
              "state": "required",
              "claim": "周期审计按实际 head/trail 状态收敛，重复轮询不重复造工作；stuck 就替换而不留半成品。",
              "proof": "示例：每 tick 由副作用恢复进度，operator stop 使所有 owner 零写入。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "两层职责与重验规则",
      "tag": "owner 交付 PR · root 掌握 verdict",
      "tagTone": "green",
      "items": [
        {
          "tone": "green",
          "badge": "验证强度按变化",
          "title": "full swarm once at code-ready",
          "body": "code-ready 跑一次全量 swarm；新行为、重新设计或大 diff 再跑全量；rebase/冲突/小修用新 head 单 verifier；纯文案可免。",
          "chips": [
            "full swarm",
            "single verifier",
            "wording-only none"
          ],
          "note": "root 必须审计回执与 live lane，否则不算 clean。"
        },
        {
          "tone": "amber",
          "badge": "合并与门禁硬线",
          "title": "green CI 不是 merge 授权",
          "body": "owner 只合当前 trunk 上已验证的代码；放松门禁需 verifier 证明 + root fresh countersign，禁用或软失败检查必须拿出。",
          "chips": [
            "verified current trunk",
            "fresh countersign",
            "no bypass"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "autopilot-stack",
    "index": "17",
    "label": "自动到已验证",
    "short": "沿用 full 的验证 → verified 即停 → 不合并",
    "heading": "同一套 owner 与独立验证，只把终点改成停手交回",
    "subtitle": "沿用 Autopilot-full 的并行 owner、独立 swarm 验证与 root 审计，但每个 PR 通过当前 head 验证且 green 后就停，不合入。",
    "prompt": "/poteto-mode 按 Autopilot-stack 把这个队列推进到已验证且 green，只交回可落地清单，不要合并。",
    "gateBadge": "停手交回",
    "stages": [
      "沿用 full 验证",
      "verified 即停",
      "按需堆栈",
      "交接清单",
      "无 go 不再 push"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "verify",
        "title": "沿用 Autopilot-full 的验证结构",
        "state": "继承结构",
        "tone": "neutral",
        "meta": "并行 owner · 独立 swarm · 审计",
        "chips": [
          {
            "text": "继承不重写",
            "tone": "cyan"
          },
          {
            "text": "验证仍按变化分级",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "沿用 Autopilot-full 的 owner 并行构建、独立 swarm 在主路径、live lane 与 root 审计回执；不因为终点变了就减少真实验证。",
          "actions": [
            "每个 PR 仍有独立 owner、code-ready head 的独立验证与 root 审计。",
            "重验强度仍按改动级别：新行为/重设计大 diff 全量，rebase/小修单 verifier，纯文案免。"
          ],
          "evidence": [
            {
              "label": "继承",
              "value": "owner + 独立 swarm + root countersign",
              "note": "验证标准不放宽",
              "tone": "green"
            },
            {
              "label": "每 PR 证据",
              "value": "verdict 对应当前 head/SHA",
              "note": "示例 verdict 与证据被保留",
              "tone": "cyan"
            }
          ],
          "skills": [
            {
              "name": "swarm",
              "role": "并行独立验证",
              "note": "按 Autopilot-full 的 live lane 与 receipts 机制证明每个可交付 PR。"
            },
            {
              "name": "opening-a-pr",
              "role": "交付步骤",
              "note": "每个 owner 按规范写 ready PR，清理后报告 code-ready。"
            }
          ],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "verified + green 就停",
        "state": "核心差异",
        "tone": "done",
        "meta": "替代 full 的合并步骤 · 停手给 operator",
        "chips": [
          {
            "text": "不合并",
            "tone": "amber"
          },
          {
            "text": "各 PR 当前 head green",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "核心改动是替代 Autopilot-full 的合并步骤：每个 PR 在当前 head 验证通过且绿，就交给 operator，不再合入。",
          "actions": [
            "逐个确认 PR 的 verdict 覆盖当前 head 且 CI green。",
            "不会为了把队列完成而合并；verified/green 就是终点。"
          ],
          "evidence": [
            {
              "label": "停止条件",
              "value": "每个 PR：独立验证通过 + current head green",
              "note": "不执行 merge",
              "tone": "green"
            },
            {
              "label": "交付对象",
              "value": "operator 收到 PR 列表与 verdict",
              "note": "不是合入结果",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "每个 PR 都以覆盖当前 head 的独立 verdict 和绿色检查作为交回依据，不靠合并结果证明。",
              "proof": "示例：每个 PR 的 verdict 与当前 head 被逐项列出。"
            }
          ]
        }
      },
      {
        "icon": "split",
        "title": "只在实际依赖父 PR 时堆栈",
        "state": "例外条件",
        "tone": "review",
        "meta": "确实建在另一 PR 上才 base parent branch",
        "chips": [
          {
            "text": "默认仍从 trunk 并行",
            "tone": "cyan"
          },
          {
            "text": "依赖才堆栈",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "通常仍从 trunk 并行；唯一例外是某个 PR 确实建立在另一个 PR 上，才把 base 设为父分支，并按栈关系 rebase。",
          "actions": [
            "依赖时根 PR rebase 到 trunk，子 PR rebase 到父分支；父 PR 新 head 触发上面的 PR restack。",
            "restack 后若 git patch-id 没变，旧 verdict 可沿用；变了就重新验证。"
          ],
          "evidence": [
            {
              "label": "依赖图",
              "value": "独立 PR 从 trunk；真正依赖用 parent base",
              "note": "不为了顺序把独立 PR 堆起来",
              "tone": "cyan"
            },
            {
              "label": "Restack",
              "value": "父 PR 新 head → 上方重放；patch-id 相同保留 verdict",
              "note": "变了必须重验",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "交接可落地清单",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "每 PR verdict · 当前 head · 依赖顺序",
        "chips": [
          {
            "text": "可落地清单",
            "tone": "cyan"
          },
          {
            "text": "不进合并流程",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "交接时列出每个 PR 的 verdict、当前 head 状态、依赖与建议查看顺序，不称已合入。",
          "actions": [
            "用清单代替“已合并”，逐项标注 verified/green 与未解决门禁。",
            "让 operator 能按清单决定下一步，不替其 push 或 merge。"
          ],
          "evidence": [
            {
              "label": "清单",
              "value": "每 PR：verdict、head、green 状态、依赖",
              "note": "示例：PR #201 verified，PR #202 等父 #201",
              "tone": "green"
            },
            {
              "label": "未决",
              "value": "开放 gate、等待 operator 的事项",
              "note": "不隐去",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "review",
        "title": "交接后无明确 go 不动仓库",
        "state": "等待门",
        "tone": "active",
        "meta": "不再 push · 不合并 · 等 operator go",
        "chips": [
          {
            "text": "每次 loop tick 仍带 no-merge",
            "tone": "amber"
          },
          {
            "text": "stand down 立即零写入",
            "tone": "red"
          }
        ],
        "proto": {
          "summary": "交接后没有人可未经 operator 明确 go 继续 push；即便周期 loop 运行，每次 prompt 都再次强调本 playbook 的 no-merge/no-push 边界。",
          "actions": [
            "交接后冻结 PR 状态，记录将等到 operator 明确 go 才继续。",
            "收到 operator stop 时立即零写入并向 owner 传递，保留 brief 等释放。"
          ],
          "evidence": [
            {
              "label": "冻结状态",
              "value": "各 PR head/verdict/trail 记录在交接时点",
              "note": "可审计且未被偷改",
              "tone": "green"
            },
            {
              "label": "等待动作",
              "value": "无明确 go 不 push/merge",
              "note": "示例：挂起等 operator 决定",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Make Operations Idempotent",
              "zh": "让操作幂等",
              "state": "required",
              "claim": "交接后重复 loop tick 也保持同一冻结终态，不因继续运行就再次 push 或合并。",
              "proof": "示例：每次 tick 明确 no-merge 边界，直到 operator 放行。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "与 Autopilot-full 的唯一分岔",
      "tag": "同一套 owner/验证，只改终点",
      "tagTone": "amber",
      "items": [
        {
          "tone": "amber",
          "badge": "Autopilot-full",
          "title": "验证通过 → 合入当前 trunk",
          "body": "full 会到 owner 合并并把已验证连续栈落地；需要 operator 明确授权整个队列。",
          "chips": [
            "verified",
            "merge to trunk",
            "queue completes"
          ],
          "note": "每一步仍受 operator gates 与强制审批约束。"
        },
        {
          "tone": "green",
          "badge": "Autopilot-stack",
          "title": "verified + green → 停手交接",
          "body": "stack 到每个 PR 已验证且当前 head 绿色即停，列清单交 operator；之后没有明确 go 不再 push，也不合并。",
          "chips": [
            "verified + green",
            "handoff",
            "no push without go"
          ],
          "note": "仅实际依赖父 PR 才堆栈；restack 后按 patch-id 决定保留还是重验。"
        }
      ]
    }
  },
  {
    "id": "session-pickup",
    "index": "18",
    "label": "会话接手",
    "short": "读旧线索 → 找恢复点 → 路由并复核",
    "heading": "接手前一位代理的在途工作，从真实停点继续",
    "subtitle": "读旧 transcript、分支、工作树与决策记录，对比已完成与待办，标出恢复点；旧报告是输入，但继承的通过声明要在真实产物上复核。",
    "prompt": "/poteto-mode 接手这个分支上刚才代理做到一半的迁移。先读旧记录和 git 状态，告诉我停在哪、还剩什么，再从真实停点继续。",
    "gateBadge": "恢复点",
    "stages": [
      "定位旧线索",
      "重建现场",
      "对比完成/待办",
      "路由并复核"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "定位上一位代理的线索",
        "state": "执行步骤",
        "tone": "done",
        "meta": "本地 transcript / 分支 / 云链接",
        "chips": [
          {
            "text": "先读元数据与末段",
            "tone": "cyan"
          },
          {
            "text": "不跨目录扫隐私会话",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "找到留存的本地 transcript、云代理链接或已推送分支，先读元数据概览和最后消息，再沿关键决策回扫。",
          "actions": [
            "只在当前工作区授权的 transcript 目录查，不 glob 其他用户的会话目录。",
            "长 transcript 交子代理压缩成时间线，主线程保留关键决策和指针。"
          ],
          "evidence": [
            {
              "label": "旧线索",
              "value": "当前工作区 transcript / branch / 云链接",
              "note": "记录来源和时间线",
              "tone": "cyan"
            },
            {
              "label": "最后状态",
              "value": "上一位代理停下的最后消息与未完成项",
              "note": "不是从零开始猜",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Guard the Context Window",
              "zh": "守住上下文",
              "state": "evidence",
              "claim": "长旧 transcript 交子代理解析，主线程保留压缩时间线和关键证据指针。",
              "proof": "示例：仅把恢复所需时间线与链接留在主线程。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "重建运行现场",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "分支 · 工作树 · 已落地 diff · todo · 决策",
        "chips": [
          {
            "text": "git log/diff",
            "tone": "cyan"
          },
          {
            "text": "旧 trail 是权威输入",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "用旧记录和当前 git/工作树状态还原已经发生的事：在哪个分支、什么已落地、开着的待办和已做决定。",
          "actions": [
            "读取当前分支、worktree、git log 与 base diff，收集旧 todo 与 decision log。",
            "把旧 trail 当权威输入，不因“从零验证更安心”就重做它已经记录的工作。"
          ],
          "evidence": [
            {
              "label": "运行现场",
              "value": "branch / worktree / 已落地 commit / 未提交改动",
              "note": "来自 git 当前事实",
              "tone": "cyan"
            },
            {
              "label": "计划与决策",
              "value": "旧 todo、show-me trail、关键决策",
              "note": "旧记录是输入，不盲目重推",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "compare",
        "title": "对比已完成与待办",
        "state": "恢复点",
        "tone": "review",
        "meta": "不重跑旧复现 · 不重做已完成",
        "chips": [
          {
            "text": "标出 resume point",
            "tone": "cyan"
          },
          {
            "text": "拒绝从零重做",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "把旧计划与实际已落地对比，明确哪些完成、哪些待办、下一条未验证边界是什么，形成恢复点。",
          "actions": [
            "用 diff 对照旧目标/计划与实际 commit/todo。",
            "不重新执行已完成的旧复现；只有宣称未验证或依赖已变化时才真实复核。"
          ],
          "evidence": [
            {
              "label": "已完成",
              "value": "旧 trail 与 git 都显示已落地的部分",
              "note": "不重复实现或提交",
              "tone": "green"
            },
            {
              "label": "待继续",
              "value": "尚未完成/未验证的下一步",
              "note": "示例：一个解析器调用方还没迁",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "不重做已完成工作；接手的最小动作是补齐恢复点与剩余部分。",
              "proof": "示例：resume point 直接指向第一条未完成项。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "按 verdict 路由并真实复核",
        "state": "交接门",
        "tone": "done",
        "meta": "旧自述不是通过证明 · 剩余交给匹配 playbook",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "接管后新流程负责后续",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在真实产物上对照原始目标复核继承的通过声明；选择继续执行、确认建议、覆盖旧结论或复盘，之后把剩余工作路由给匹配 playbook。",
          "actions": [
            "旧报告只作为输入：重新检查关键声明对应的真实产物与当前状态。",
            "pickup 在路由点结束；新 playbook 接手后续执行与交付，不把旧“已完成”直接当事实。"
          ],
          "evidence": [
            {
              "label": "复核",
              "value": "关键继承声明与真实产物逐项对照",
              "note": "示例：旧报告称 tests green，实跑当前树确认",
              "tone": "green"
            },
            {
              "label": "路由结果",
              "value": "continue / ratify / override / postmortem 与匹配 playbook",
              "note": "剩余工作有新归属",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "旧通过声明不是证据，必须在真实产物上对照原始目标复核后再继承。",
              "proof": "示例：复核记录显示继承声明是否在真实树成立。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "接手不是重做一遍",
      "tag": "恢复点 + 继承边界",
      "tagTone": "cyan",
      "items": [
        {
          "tone": "green",
          "badge": "继承",
          "title": "旧 trail 是权威输入",
          "body": "读真实旧时间线与当前 git 状态，对比已完成和待办，不重跑旧复现或重做已落地工作。",
          "chips": [
            "prior transcript",
            "git state",
            "resume point"
          ],
          "note": "长 transcript 交子代理压缩，主线程保留恢复点与证据指针。"
        },
        {
          "tone": "amber",
          "badge": "复核",
          "title": "旧通过声明不是证明",
          "body": "在真实产物上对照原始目标复核继承的通过声明；pickup 到路由给匹配 playbook 为止，之后由新流程负责。",
          "chips": [
            "verify inherited claims",
            "route remainder",
            "no redo"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "pause-safely",
    "index": "19",
    "label": "安全暂停",
    "short": "停原子边界 → wip 保存 → 恢复说明",
    "heading": "把进行中的工作停在可恢复边界",
    "subtitle": "用户明确说暂停或上下文将压缩/重启离线时，不新开 PR、不 push，把未提交改动保存成 wip commit，并写离线的恢复说明。",
    "prompt": "/poteto-mode 先暂停这里，整理一个 wip commit 并写恢复说明，不要继续实现，也不要新开 PR 或 push。",
    "gateBadge": "可恢复停点",
    "stages": [
      "停原子边界",
      "不做新不可逆动作",
      "保存 wip",
      "写恢复说明",
      "报告停点"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "pin",
        "title": "停在原子步骤边界",
        "state": "安全停点",
        "tone": "review",
        "meta": "完成或回退当前一步 · 取消嵌套子代理",
        "chips": [
          {
            "text": "不再开始新步骤",
            "tone": "amber"
          },
          {
            "text": "可用恢复点",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "在原子步骤边界停下：完成当前一步或退回，不开始新任务，并取消仍在运行的嵌套子代理。",
          "actions": [
            "检查当前正在做的原子步骤、子代理和未保存状态。",
            "取消嵌套工作并记录已经完成到哪一步，不留下半执行的外部动作。"
          ],
          "evidence": [
            {
              "label": "停点",
              "value": "当前原子步骤正在收尾或已回退",
              "note": "示例：解析器迁移在第 2/4 步边界停止",
              "tone": "cyan"
            },
            {
              "label": "子代理",
              "value": "嵌套子代理已取消，无新任务启动",
              "note": "避免后台继续写文件",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "review",
        "title": "不新增不可逆动作",
        "state": "禁止门",
        "tone": "review",
        "meta": "不新开 PR · 不新 push",
        "chips": [
          {
            "text": "已有 PR 保持现状",
            "tone": "cyan"
          },
          {
            "text": "暂停优先于交付",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "为了暂停不新增不可逆外部动作：不新开 PR，不 push，除非此前已经有一个开着的 PR 需要保有。",
          "actions": [
            "把任何准备发出的外部写入停下来；暂停不要求完成交付。",
            "记录已有 PR/远端状态，明确没有新增外部副作用。"
          ],
          "evidence": [
            {
              "label": "外部写入",
              "value": "没有新 PR、没有新 push",
              "note": "示例：已有 PR 保持原状",
              "tone": "amber"
            },
            {
              "label": "原因",
              "value": "暂停是显式动作，不是最终交付",
              "note": "不为了看起来完整继续操作",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "commit",
        "title": "让未提交工作可恢复",
        "state": "保存工作",
        "tone": "neutral",
        "meta": "未提交改动 → 清晰 wip: commit",
        "chips": [
          {
            "text": "wip: commit",
            "tone": "green"
          },
          {
            "text": "树坏要在 body 写一行",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "把未提交的编辑整理成一个清晰的 wip: commit 到当前分支，确保代码不只在工作树里或代理脑海里。",
          "actions": [
            "只包含当前工作的未提交编辑，提交信息用清晰 wip: 前缀。",
            "如果树暂时是坏的，在 commit body 明确写一行，让接手者知道不要假设可构建。"
          ],
          "evidence": [
            {
              "label": "Commit",
              "value": "wip: <清晰说明当前进度>",
              "note": "示例：wip: move two parser callers",
              "tone": "green"
            },
            {
              "label": "树状态",
              "value": "干净或有明确 wip 标记与说明",
              "note": "磁盘状态可被接手者恢复",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Make Operations Idempotent",
              "zh": "让操作幂等",
              "state": "evidence",
              "claim": "把当前进度落到明确的 wip commit，让任何人从磁盘状态继续都得到同一恢复起点。",
              "proof": "示例：提交 hash 与是否干净写进恢复说明。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "写上下文外恢复说明",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "意图 · 进度 · 已验证 · 状态 · 下一步 · 文件/坑",
        "chips": [
          {
            "text": "不依赖聊天上下文",
            "tone": "cyan"
          },
          {
            "text": "有 show-me 轨迹就指路径",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "把恢复所需的意图、正在做什么、已完成/已验证、当前状态、下一步、关键文件与 gotchas 写到上下文外文件。",
          "actions": [
            "把恢复说明写到独立文件，如 /tmp/<slug>-resume.md，并说明当前 restart/compaction 的上下文原因。",
            "如果已有 show-me-your-work 轨迹，直接指向路径而不是把每行复制一遍。"
          ],
          "evidence": [
            {
              "label": "恢复文件",
              "value": "/tmp/parser-migration-resume.md",
              "note": "示例路径；磁盘文件真实存在",
              "tone": "cyan"
            },
            {
              "label": "内容清单",
              "value": "intent / progress / verified / state / next / files / gotchas",
              "note": "冷启动 agent 能读懂",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "报告停点而不是最终报告",
        "state": "暂停",
        "tone": "waiting",
        "meta": "循环位置 · 磁盘路径 · commit · 恢复第一步",
        "chips": [
          {
            "text": "报告恢复信息",
            "tone": "amber"
          },
          {
            "text": "不宣称完成",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "报告所在步骤、磁盘上有什么（路径而非 diff 倾倒）、commit 与工作树是否干净、恢复时第一步；这是暂停不是最终交付。",
          "actions": [
            "给恢复文件和轨迹路径、wip commit、树的干净状态。",
            "写清恢复后第一步与未验证项，明确不把暂停说成任务完成。"
          ],
          "evidence": [
            {
              "label": "报告",
              "value": "位置 + 磁盘状态 + commit + 是否干净 + 恢复第一步",
              "note": "示例：下一步运行 failing test 确认树",
              "tone": "green"
            },
            {
              "label": "语义",
              "value": "暂停不是最终报告",
              "note": "不增加 PR/push 收尾",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "暂停只保证可恢复，不宣布完成",
      "tag": "显式暂停才触发",
      "tagTone": "amber",
      "items": [
        {
          "tone": "cyan",
          "badge": "触发条件",
          "title": "用户明确说暂停或即将失去上下文",
          "body": "在原子步骤边界停下，取消子代理，把未提交编辑做 wip commit，再写上下文外恢复说明。",
          "chips": [
            "explicit pause",
            "wip commit",
            "resume note"
          ],
          "note": "若用户说去睡/继续做，这是 Autonomous run，不是暂停。"
        },
        {
          "tone": "amber",
          "badge": "暂停的边界",
          "title": "不新开 PR、不 push、不冒充完成",
          "body": "不新增对外不可逆写入；树若坏要直说。报告停点与恢复第一步，让人或冷启动 agent 能接上。",
          "chips": [
            "no new PR/push",
            "durable state",
            "not final report"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "multi-phase-plan",
    "index": "20",
    "label": "多阶段计划",
    "short": "原型解疑 → 依赖图 → 三类验证框 → 等待 go",
    "heading": "先交一份可执行、可审计的计划，不提前实现",
    "subtitle": "跨多个阶段或多个堆叠 PR 时，先用原型回答开放问题，写清落地顺序、依赖图、每 PR 范围与 unit/live/perf 验证框；交回后停，等明确 go。",
    "prompt": "/poteto-mode 这个迁移横跨 5 个 PR，先做可审阅的多阶段计划，标清依赖和每个 PR 的 unit/live/perf 验证，不要开始实现。",
    "gateBadge": "计划交付",
    "stages": [
      "判断是否值得计划",
      "原型解疑",
      "写计划与依赖",
      "写验证框",
      "交回停等 go"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "判断是否值得计划",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "一两个文件且路明显就跳过",
        "chips": [
          {
            "text": "先看复杂度",
            "tone": "cyan"
          },
          {
            "text": "不为小改上重流程",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "若只是一两个文件、路径显然的小改动，跳过计划并直接说明；跨多阶段、多 PR 或依赖复杂时才起草计划。",
          "actions": [
            "评估涉及文件数、依赖顺序、未知决策与人工评审需求。",
            "简单且无歧义时直接停止计划流程，不为流程本身制造文档。"
          ],
          "evidence": [
            {
              "label": "是否计划",
              "value": "多阶段/多 PR/依赖不清 → 是；明显小改 → 否",
              "note": "示例：5 个堆叠 PR，需要计划",
              "tone": "cyan"
            },
            {
              "label": "跳过条件",
              "value": "一两个文件且方案明显",
              "note": "直接说明并停止",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "小改动不写大计划；计划只用来管理真正跨阶段的不确定性。",
              "proof": "示例：简单任务跳过，复杂迁移才建计划文件。"
            }
          ]
        }
      },
      {
        "icon": "route",
        "title": "先用原型解决开放问题",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "偏好/产品选择才问 operator",
        "chips": [
          {
            "text": "prototype",
            "tone": "cyan"
          },
          {
            "text": "运行能回答的不问人",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "在冻结计划前，用 prototype 的便宜观察解决开放问题；只有原型和实验都无法回答的产品偏好选择才问 operator。",
          "actions": [
            "列出真正影响结构的未知项，用隔离 scratch 原型或最小实验得到观察证据。",
            "把可由实验决定的交给原型；无法由运行决定的产品或偏好问题列给 operator。"
          ],
          "evidence": [
            {
              "label": "已决问题",
              "value": "布局/时序/方案由原型观察确定",
              "note": "计划引用观察证据",
              "tone": "green"
            },
            {
              "label": "待 operator",
              "value": "真实产品偏好选择",
              "note": "无法由原型代替",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "prototype",
              "role": "相关流程",
              "note": "用一次性原型回答开放问题；它产出的决定作为计划输入，不在计划阶段进生产实现。"
            }
          ],
          "principles": [
            {
              "name": "Experience First",
              "zh": "体验优先",
              "state": "stated",
              "claim": "影响用户体验的偏好与取舍先用能看的原型厘清，不把口味问题伪装成实验结论。",
              "proof": "示例：原型给出两个布局观察后再定计划方向。"
            }
          ]
        }
      },
      {
        "icon": "compare",
        "title": "写计划文件与依赖图",
        "state": "计划交付",
        "tone": "review",
        "meta": "落地顺序 · PR ids · 依赖 · 可碰文件",
        "chips": [
          {
            "text": "一份计划文件",
            "tone": "cyan"
          },
          {
            "text": "一个 PR 一个改动",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "打开计划文件写清将改变什么、PR 落地顺序与依赖图；每个 PR 只做一个有独立证据的改动，并列出可触碰的文件范围。",
          "actions": [
            "依赖图明确哪些 PR 独立从 trunk 出发、哪些等待哪个、各自可碰哪些文件。",
            "每个 PR 一节，标出依赖 checkbox、修改文件、搭建的唯一改动和可见结果；用 sequence-verifiable-units 把它切成可审计单元。"
          ],
          "evidence": [
            {
              "label": "计划路径",
              "value": "docs/plans/<slug>.md（示例）",
              "note": "真实文件可审阅",
              "tone": "cyan"
            },
            {
              "label": "依赖图",
              "value": "PR-1 → PR-2 / PR-3 独立",
              "note": "标明可并行与等待关系",
              "tone": "green"
            },
            {
              "label": "范围",
              "value": "每 PR 可碰文件与单一改动",
              "note": "避免重叠写和范围漂移",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "每个 PR 是一个独立可验证单元，落地顺序与依赖让证据能自我成立。",
              "proof": "示例：计划依赖图把每个 PR 的唯一改动与范围分开。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "为每 PR 写三类验证框",
        "state": "验证设计",
        "tone": "done",
        "meta": "unit · live · perf 全部勾选才 verified",
        "chips": [
          {
            "text": "单元测试不够",
            "tone": "amber"
          },
          {
            "text": "交互变更等 operator review",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "为每个 PR 写清 unit、live、perf 验证框；tests 单独不够，三类检查与每项通过判据都要具体。",
          "actions": [
            "unit 写可执行检查；live 写真实表面驱动的具体场景与通过谓词；perf 写指标、探针、trunk 基线与失败数字。",
            "交互发生变化的 PR 明确等待 operator merge 前 review；不适用维度写 n/a 原因，不悄悄删。"
          ],
          "evidence": [
            {
              "label": "unit",
              "value": "该 PR 的可执行单元/行为检查",
              "note": "示例：解析结果断言通过",
              "tone": "cyan"
            },
            {
              "label": "live",
              "value": "真实入口场景 + 可通过的谓词",
              "note": "不是只跑 mock",
              "tone": "green"
            },
            {
              "label": "perf",
              "value": "指标 + 探针 + trunk 基线 + 失败阈值",
              "note": "没有数字声明可说明不适用",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "required",
              "claim": "计划里的 verified 指 unit/live/perf 都有实际证据，不是测试名列表或主观“应该没问题”。",
              "proof": "示例：每个 PR 的三类框都绑定具体场景和通过判据。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "交回并停等明确 go",
        "state": "等待授权",
        "tone": "waiting",
        "meta": "计划完成 ≠ 开始实现",
        "chips": [
          {
            "text": "operator explicit go",
            "tone": "amber"
          },
          {
            "text": "未证明项如实列出",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "交付计划路径、PR 依赖、需要人工 review 的集合与仍未证明事项；然后停止，只有 operator 明确 go 才启动执行。",
          "actions": [
            "把计划交给 operator 审阅，不顺手开始写代码或建实现分支。",
            "列出依赖、被人工 review 的 PR 和未证明假设；没有明确 go 保持等待。"
          ],
          "evidence": [
            {
              "label": "交付",
              "value": "计划文件路径 + 依赖图 + review-gated 集合 + 未证明项",
              "note": "可逐项审阅",
              "tone": "green"
            },
            {
              "label": "状态",
              "value": "等待 explicit go；当前没有实现改动",
              "note": "计划是交付物",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "计划是交付物，不提前实现",
      "tag": "停在明确 go 之前",
      "tagTone": "amber",
      "items": [
        {
          "tone": "green",
          "badge": "一个 PR 一笔可验证改动",
          "title": "落地顺序 + 依赖 + 文件范围",
          "body": "每个 PR 写清依赖 checkbox、可碰文件、唯一改动、可见结果及 unit/live/perf 三类验证框。",
          "chips": [
            "dependency graph",
            "one change",
            "unit/live/perf"
          ],
          "note": "测试不是全部验证；live 必须有真实场景与可通过谓词。"
        },
        {
          "tone": "amber",
          "badge": "何时不能开工",
          "title": "计划写完后交回并停",
          "body": "交互变化等 operator merge 前 review；未决原型或未证明假设保持显式。只有 explicit go 才开始实现。",
          "chips": [
            "stop after handoff",
            "explicit go",
            "no implementation"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "worktree-cleanup",
    "index": "21",
    "label": "工作树清理",
    "short": "审计分桶 → 核对在用 → 人工门 → 清理复测",
    "heading": "清理是会丢数据的操作，先给审计证据再等确认",
    "subtitle": "记录磁盘并运行 worktree 审计脚本，结合 pinned/活跃会话核实；clean 且 merged 且未在用可清，wip/在用先暂停展示证据。",
    "prompt": "/poteto-mode 磁盘满了，请审计并清理已合并且不在用的 worktree；未提交的改动静止，先给我看 diff 再决定。",
    "gateBadge": "不可逆门禁",
    "stages": [
      "磁盘与审计",
      "分桶只是建议",
      "核对在用",
      "人工决定门",
      "Prune",
      "复测与保留原因"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "measure",
        "title": "记录磁盘并运行审计",
        "state": "改前快照",
        "tone": "done",
        "meta": "df -h / · worktree-audit 脚本",
        "chips": [
          {
            "text": "Build the Lever",
            "tone": "cyan"
          },
          {
            "text": "用真实 git 列表",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "先用 df 记录清理前磁盘，并运行 worktree 审计脚本；脚本从 git worktree 真实路径读取，按大小、年龄、合并状态、未提交工作、PR 状态与最近聊天分桶。",
          "actions": [
            "指定正确 base ref：默认 origin/HEAD 不适用时传 -b origin/<branch>。",
            "慢的 transcript 扫描放后台，不让审计阻塞；保存原始审计表供逐项核对。"
          ],
          "evidence": [
            {
              "label": "磁盘基线",
              "value": "df -h / 清理前可用空间",
              "note": "示例：示例磁盘仅用于演示",
              "tone": "amber"
            },
            {
              "label": "审计脚本",
              "value": "真实 worktree 列表 → 分类桶",
              "note": "每项带大小/年龄/merged/wip/PR/最近使用",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Build the Lever",
              "zh": "打造杠杆",
              "state": "evidence",
              "claim": "用能从真实 git worktree 列表生成分桶的审计脚本，不靠手敲路径猜测哪些能删。",
              "proof": "示例：worktree-audit 报表是复查入口。"
            },
            {
              "name": "Encode Lessons in Structure",
              "zh": "把教训写进结构",
              "state": "required",
              "claim": "脚本直接读取 git worktree list 并纳入 pinned/活跃证据，避免再次漏掉真实目录或误删。",
              "proof": "示例：不用手写 myrepo-worktrees 路径做清理依据。"
            }
          ]
        }
      },
      {
        "icon": "search",
        "title": "分桶只是建议，不是许可",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "pinned/active 聊天才是真实 artifact",
        "chips": [
          {
            "text": "Prove It Works",
            "tone": "green"
          },
          {
            "text": "safe 可能误标",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "审计分桶只是建议；先从用户/侧栏拿到 pinned 与 active 聊天集合，逐项与候选 worktree 对照，pinned 集合覆盖脚本的 safe 标记。",
          "actions": [
            "记录用户/侧栏实际 pinned 与进行中会话，不靠脚本自行猜测。",
            "每个候选核对真实使用情况；不确定的进入下一关读记录核实。"
          ],
          "evidence": [
            {
              "label": "真实使用集",
              "value": "operator/sidebar pinned + active chats",
              "note": "覆盖脚本标注",
              "tone": "cyan"
            },
            {
              "label": "候选冲突",
              "value": "脚本标 safe 但位于 pinned 会话范围 → 保留",
              "note": "pinned 优先于工具自动分桶",
              "tone": "red"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "清理许可来自真实 pinned/active 会话证据，审计分桶只能当建议。",
              "proof": "示例：脚本标 safe 的项仍要对照 pinned 集。"
            }
          ]
        }
      },
      {
        "icon": "search",
        "title": "核对活跃会话与子工作树",
        "state": "使用中门",
        "tone": "review",
        "meta": "近期/可疑项 → 子代理读记录",
        "chips": [
          {
            "text": "Guard Context Window",
            "tone": "cyan"
          },
          {
            "text": "近期/不确定都核实",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "对 verify-recent-chat 或任何有疑问的行，让子代理读真实会话记录，报告是否 pinned/正在进行及实际涉及的 worktree；pinned 聊天可能派生 arena/repro 兄弟树，虽不在侧栏也算在用。",
          "actions": [
            "对近期聊天和不确定项并行派只读子代理，返回有证据的使用状态。",
            "把子代理报告的 active worktree 全部标记为保留；只是聊天提到过名称不等于正在用，要看实际操作记录。"
          ],
          "evidence": [
            {
              "label": "子代理核查",
              "value": "每行：chat pinned/active? → 实际 worktree 路径",
              "note": "transcript 是 bulk 交子代理",
              "tone": "cyan"
            },
            {
              "label": "兄弟树",
              "value": "pinned 会话派生的 arena/repro worktree 也算在用",
              "note": "即使没上侧栏也不删",
              "tone": "red"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Guard the Context Window",
              "zh": "守住上下文",
              "state": "evidence",
              "claim": "批量读 transcript 交给子代理，只把每项使用状态与路径摘要留给主线程。",
              "proof": "示例：verify-recent-chat 由只读子代理逐项核实。"
            }
          ]
        }
      },
      {
        "icon": "review",
        "title": "不可逆损失前停下",
        "state": "人工决定门",
        "tone": "active",
        "meta": "wip 展示 diff · 点名 scratch",
        "chips": [
          {
            "text": "clean+merged+不在用 → 继续",
            "tone": "green"
          },
          {
            "text": "wip/在用 → 暂停",
            "tone": "red"
          }
        ],
        "proto": {
          "summary": "清理前按证据分类：clean、merged、不在用可直接继续；有跟踪的未提交改动 wip:N 必须展示 diff 并等待人工决定；scratch:N 点名文件后可作为丢弃物处理；在用树保留。",
          "actions": [
            "对 wip:N 展示实际跟踪改动的 diff，不替用户决定丢不丢。",
            "对 scratch:N 列出未跟踪文件名；任何活跃会话或 pinned 相关树暂停并保留。"
          ],
          "evidence": [
            {
              "label": "可继续",
              "value": "clean + merged + 不在用",
              "note": "删除可由分支恢复",
              "tone": "green"
            },
            {
              "label": "需人决定",
              "value": "wip:N 跟踪改动展示 diff 等 operator",
              "note": "清理无法从分支恢复未提交代码",
              "tone": "red"
            },
            {
              "label": "点名即可丢弃",
              "value": "scratch:N 列文件名",
              "note": "只是未跟踪临时草稿",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "commit",
        "title": "确认后逐路径 Prune",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "逐路径 remove --force",
        "chips": [
          {
            "text": "逐项确认路径",
            "tone": "cyan"
          },
          {
            "text": "分支 refs 保留",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "只对确认可清理的每个路径执行 git worktree remove --force；若目录被忽略的构建产物留下，再 rm -rf 并 git worktree prune；分支 refs 永远保留，不丢已提交历史。",
          "actions": [
            "逐个确认路径属于本轮允许清理集合，不从猜测模式批删。",
            "remove 失败若只是 ignored 构建残留，清理目录后 prune；确认分支 ref 仍在。"
          ],
          "evidence": [
            {
              "label": "清理动作",
              "value": "逐路径 remove --force → 残留 rm -rf → prune",
              "note": "不碰确认集外路径",
              "tone": "cyan"
            },
            {
              "label": "保留",
              "value": "分支 ref 保留，已提交工作不丢",
              "note": "wip 不经确认不删除",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "measure",
        "title": "复测磁盘并报告保留原因",
        "state": "复测",
        "tone": "done",
        "meta": "df -h / 前后对比 · 每项保留一行原因",
        "chips": [
          {
            "text": "before / after df",
            "tone": "cyan"
          },
          {
            "text": "模拟器按需清理",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "清理后重新记录 df 并列出 worktree；报告前后可用空间、清理项与每项保留原因。模拟器与缓存只在确认不保留后清，不碰用户要求留下的缓存。",
          "actions": [
            "重跑 df -h / 与 worktree 列表确认结果；模拟器可按已确认规则清理测试设备/旧 runtime。",
            "每个未清理项写一行原因（in-use by chat 或 wip），不把自动建议说成人工决定。"
          ],
          "evidence": [
            {
              "label": "前后空间",
              "value": "df -h / before → after 与回收量",
              "note": "示例数字仅示意",
              "tone": "green"
            },
            {
              "label": "清理清单",
              "value": "已移除 worktree / 模拟器与结果",
              "note": "逐路径可复查",
              "tone": "cyan"
            },
            {
              "label": "保留清单",
              "value": "每项一行原因",
              "note": "in-use 或 wip",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "清理是不可逆操作，证据先行",
      "tag": "审计分桶 ≠ 删除许可",
      "tagTone": "amber",
      "items": [
        {
          "tone": "green",
          "badge": "可直接清",
          "title": "clean + merged + not-in-use",
          "body": "经真实审计与 pinned/active 会话核对，不位于使用中的树；逐路径移除，分支 ref 保留。",
          "chips": [
            "clean",
            "merged",
            "not in use"
          ],
          "note": "即使脚本标 safe，pinned 或活跃聊天涉及的树仍保留。"
        },
        {
          "tone": "red",
          "badge": "必须停",
          "title": "wip 未提交 / in-use / 衍生工作树",
          "body": "wip:N 先展示 diff 等 operator 决定；pinned 聊天派生的 arena/repro 树即使不在侧栏也算在用。",
          "chips": [
            "wip:N → ask",
            "in use → keep",
            "no blind rm"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "opening-a-pr",
    "index": "22",
    "label": "创建 PR",
    "short": "独立工作树 → 小提交 → 简报正文 → ready",
    "heading": "把已验证的改动交付成一份可审查的 ready PR",
    "subtitle": "在独立 worktree 从 trunk 整理可落地小提交，提交前清理 diff，写简洁标题与不超过 40 行、按固定标题排序的 PR 简报。",
    "prompt": "/poteto-mode 把当前已完成并验证的改动整理成 ready PR，标题符合 type(scope): subject，正文保持简短并链接验证证据。",
    "gateBadge": "交付终端",
    "stages": [
      "独立工作树",
      "清理 diff",
      "写简报",
      "创建 Ready PR",
      "停下"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "structure",
        "title": "在独立工作树整理提交",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "off trunk · 排除无关改动",
        "chips": [
          {
            "text": "小而有顺序的提交",
            "tone": "cyan"
          },
          {
            "text": "不混入无关工作",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "从 trunk 建立独立 worktree，把相关改动 rebase 成小而可落地的有序提交，不把无关修改混进这次 PR。",
          "actions": [
            "检查当前分支/worktree 的 base 与未提交修改，拆出或排除无关改动。",
            "按逻辑单元整理提交顺序，让每个 commit 可理解、可回退。"
          ],
          "evidence": [
            {
              "label": "工作树",
              "value": "从 trunk 独立创建，分支清楚",
              "note": "示例 branch fix/retry-notifications",
              "tone": "cyan"
            },
            {
              "label": "提交",
              "value": "small, ordered, landable commits",
              "note": "不夹带无关 diff",
              "tone": "green"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "fix",
        "title": "提交前清理 diff",
        "state": "清理门",
        "tone": "review",
        "meta": "跑 deslop 审 diff · 保持行为不变",
        "chips": [
          {
            "text": "deslop",
            "tone": "violet"
          },
          {
            "text": "仅清理不扩范围",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "提交前运行 /deslop 清理 diff 里的 AI 风格、冗余注释与无用防御，保持行为不变。",
          "actions": [
            "只对本次 diff 做清理，不顺手重构无关文件。",
            "清理后复核 diff 与验证证据是否仍成立。"
          ],
          "evidence": [
            {
              "label": "清理结果",
              "value": "diff 精简、无冗余注释/防御",
              "note": "行为保持不变",
              "tone": "green"
            },
            {
              "label": "范围",
              "value": "仅本轮 PR diff",
              "note": "不扩大任务边界",
              "tone": "amber"
            }
          ],
          "skills": [
            {
              "name": "deslop",
              "role": "提交前清理",
              "note": "清理 AI 风格的冗余注释、重复结构和无依据防御，不改变已验证行为。"
            }
          ],
          "principles": [
            {
              "name": "Laziness Protocol",
              "zh": "最小改动",
              "state": "stated",
              "claim": "PR 前只清掉本次 diff 的多余内容，不新增层或顺手优化。",
              "proof": "示例：提交前 deslop 仅作用于本次 diff。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "写简短标题与正文",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "type(scope): subject · 少于 40 行",
        "chips": [
          {
            "text": "Why → Verification",
            "tone": "cyan"
          },
          {
            "text": "空标题删掉",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "标题采用 type(scope): subject，真实符号承载改动时把符号放进 scope/subject；正文是一分钟简报、少于 40 行，按固定标题顺序排列并删掉空标题。",
          "actions": [
            "依次使用 Why、What changed、Scope、Tradeoffs（仅审稿人会问的被否方案）、Blast Radius、Verification。",
            "长证据放文件或 PR 评论并链接；正文保持精炼可读，不倾倒日志。"
          ],
          "evidence": [
            {
              "label": "标题",
              "value": "fix(notifications): dedupe retry dispatch",
              "note": "示例：type(scope): subject",
              "tone": "cyan"
            },
            {
              "label": "正文",
              "value": "有内容的标题按固定顺序 + 链接证据",
              "note": "<40 行，空项删除",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "technical-writing",
              "role": "可选文字方法",
              "note": "需要组织解释结构时可选用；PR 正文保持短 briefing，不写长报告。"
            }
          ],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "创建 Ready PR",
        "state": "交付门",
        "tone": "done",
        "meta": "PR 工具 / gh / origin pr · draft: false",
        "chips": [
          {
            "text": "不建 draft",
            "tone": "cyan"
          },
          {
            "text": "ready for review",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "通过运行环境的 PR 工具或 gh/origin pr 创建 ready PR，不建 draft；后续应按 base branch 堆叠就设置正确 base。",
          "actions": [
            "使用 draft:false 或 CLI 不带 --draft / status open。",
            "确认 PR 可访问、标题正文正确、目标 base 是 trunk 或应堆叠的父分支。"
          ],
          "evidence": [
            {
              "label": "PR 创建",
              "value": "ready PR URL + base/head",
              "note": "示例 draft=false",
              "tone": "green"
            },
            {
              "label": "正文",
              "value": "标题与 briefing 正确写入",
              "note": "验证与证据链接可访问",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "开好即停，不自动 babysit",
        "state": "执行步骤",
        "tone": "waiting",
        "meta": "Opening PR 是终端 · 后续新请求决定",
        "chips": [
          {
            "text": "不自动开始 babysit",
            "tone": "amber"
          },
          {
            "text": "不自动堆后续",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "PR 打好就结束，不自动开始 babysit 或推进合并；后续看守是用户的新请求或 owner 流程里的下一步。",
          "actions": [
            "回复给 PR 链接与已验证范围；保持 reviewer 可自行阅读。",
            "不新开 watchdog，不等待/合并；明确下一步需用户或上层 playbook 触发。"
          ],
          "evidence": [
            {
              "label": "交付",
              "value": "ready PR 链接 + 标题正文 + 验证链接",
              "note": "可交给 review",
              "tone": "green"
            },
            {
              "label": "停止",
              "value": "无自动 babysit/merge/watcher",
              "note": "不扩大请求",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "这是交付终端，不是单独任务入口",
      "tag": "常被其他改动 Playbook 末尾调用",
      "tagTone": "cyan",
      "items": [
        {
          "tone": "green",
          "badge": "产出",
          "title": "ready PR + 一分钟简报",
          "body": "标题 `type(scope): subject`，正文最多 40 行，按 Why / What changed / Scope / Tradeoffs / Blast Radius / Verification 排序，空标题删除。",
          "chips": [
            "ready PR",
            "under 40 lines",
            "evidence links"
          ],
          "note": "长证据放文件或 PR 评论并链接。"
        },
        {
          "tone": "amber",
          "badge": "边界",
          "title": "不建 draft · 不自动 babysit",
          "body": "在独立 worktree off trunk 整理小提交并 deslop；后续关注/合并是别的 playbook 或新请求，不在这里顺手开始。",
          "chips": [
            "draft: false",
            "no auto babysit",
            "separate worktree"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "figure-it-out",
    "index": "23",
    "label": "兜底自定义流程",
    "kindLabel": "兜底技能",
    "short": "无模板时设计可审计工作流",
    "heading": "没有合适 Playbook 时，先设计一条可审计的工作流",
    "subtitle": "没有更窄 Playbook 命中时，用 figure-it-out 兜底：先画清问题与边界，定义可证伪谓词和验证工具，再拆实验单元、跑实验循环并保留决策轨迹。",
    "prompt": "/poteto-mode 我去睡了。迁完所有调用方，旧调用方为零、fixtures 全过、旧 API 删除，保留决策日志；先搭基线再拆单元。",
    "gateBadge": "兜底技能 · 不是第 23 个 Playbook",
    "stages": [
      "Phase A 画框",
      "Phase B 设计",
      "Phase C 循环",
      "Phase D 轨迹",
      "Phase E 验收"
    ],
    "loop": {
      "from": 2,
      "to": 2,
      "label": "每个单元是一个实验：未推进就回滚，再开下一个；INCONCLUSIVE 不算通过"
    },
    "nodes": [
      {
        "icon": "pin",
        "title": "Phase A · 画框",
        "state": "先交付定义",
        "tone": "review",
        "meta": "完成谓词 · 量化范围 · 按风险定严谨度",
        "chips": [
          {
            "text": "不是固定模板",
            "tone": "violet"
          },
          {
            "text": "先搭基线/验证",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "先扎根再提交：把完成定义写成可证伪谓词，量化范围单元与阻碍；按风险和不可逆程度选择严谨度，不直接开写。",
          "actions": [
            "写出可证伪定义、范围与 effort、已发现的阻塞；高风险单向门给更重的门禁和 artifact。",
            "先呈现 framing 与取舍；可逆推进，多小时运行至少给一次检查点。"
          ],
          "evidence": [
            {
              "label": "完成谓词",
              "value": "旧调用方为零 / fixtures 全过 / 旧 API 删除",
              "note": "示例：谓词可随后实跑",
              "tone": "green"
            },
            {
              "label": "范围",
              "value": "量化系统/调用方数量与 effort",
              "note": "辨认阻塞和风险最高处",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "required",
              "claim": "先把完成写成可证伪谓词，之后按真实验证决定推进或回滚。",
              "proof": "示例：迁移完成谓词可直接被测试检查。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "Phase B · 设计工作流",
        "state": "设计阶段",
        "tone": "neutral",
        "meta": "先搭验证工具与旧基线 · 最不确定风险先做",
        "chips": [
          {
            "text": "Foundational Thinking",
            "tone": "cyan"
          },
          {
            "text": "parallel own worktree",
            "tone": "violet"
          }
        ],
        "proto": {
          "summary": "把任务拆成原子、可独立落地的单元，风险最高未知先处理；在实现前搭验证 harness 并捕获旧行为基线。",
          "actions": [
            "先把验证与基线、脚手架放在功能前面；单向门设计用 architect/arena，机械且形状已定则跳过过度设计。",
            "只在真实切面并行，每个 worker 拥有独立 worktree 或分支；写下供人评审的阶段列表，再执行 Phase C 循环。"
          ],
          "evidence": [
            {
              "label": "验证先行",
              "value": "旧行为基线在改动前采集",
              "note": "对照读成旧值 vs 新值",
              "tone": "green"
            },
            {
              "label": "阶段列表",
              "value": "风险最高未知 → 先实验，明确每阶段输出",
              "note": "人可读的计划",
              "tone": "cyan"
            },
            {
              "label": "并行边界",
              "value": "只在独立切面分派，独立 worktree",
              "note": "不共享写入",
              "tone": "violet"
            }
          ],
          "skills": [
            {
              "name": "architect",
              "role": "条件设计方法",
              "note": "单向门设计时使用 architect（可能触发 arena）；机械且形状明确的单元跳过，避免过度设计。"
            }
          ],
          "principles": [
            {
              "name": "Foundational Thinking",
              "zh": "基础思维",
              "state": "evidence",
              "claim": "脚手架与验证先于功能，先定核心状态和验证工具再拆阶段。",
              "proof": "示例：旧行为基线在实现前已采集。"
            },
            {
              "name": "Separate Before Serializing Shared State",
              "zh": "先分离共享状态再串行化",
              "state": "evidence",
              "claim": "只沿独立接缝分派，每个 worker 独立 worktree/分支，不让并行者共享写目标。",
              "proof": "示例：设计阶段列出独立写入边界。"
            }
          ]
        }
      },
      {
        "icon": "compare",
        "title": "Phase C · 每个单元是实验",
        "state": "实验循环",
        "tone": "active",
        "meta": "假设 → 最小改动 → 真实验证 → 保留或回滚",
        "chips": [
          {
            "text": "VERIFIED / NOT VERIFIED / INCONCLUSIVE",
            "tone": "amber"
          },
          {
            "text": "INCONCLUSIVE 不是通过",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "按 Phase B 的设计运行循环：每个原子单元写假设、做最小改动、在真实 artifact 上测谓词，推进就保留，没推进就回滚，再开启下一单元。",
          "actions": [
            "逐一验证每个单元再继续，不批量检查；结论只用 VERIFIED、NOT VERIFIED 或 INCONCLUSIVE，不隐藏负结果。",
            "委派工作配 judge；若 worker 规避 gate 就重置并收紧契约；若 gate 错就在单独改动里修 gate，不绕路。"
          ],
          "evidence": [
            {
              "label": "单元判定",
              "value": "VERIFIED / NOT VERIFIED / INCONCLUSIVE",
              "note": "每个判定绑定真实运行证据",
              "tone": "green"
            },
            {
              "label": "处置",
              "value": "推进才保留；未推进完整回滚",
              "note": "不把不确定写成通过",
              "tone": "amber"
            },
            {
              "label": "Gate 修正",
              "value": "gate 本身错 → 单独改动修检查",
              "note": "不修改结果绕过",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "用真实 artifact 测量每个单元，从不信自报；轻松通过先怀疑观测方法。",
              "proof": "示例：每个单元记录真实测量与 verdict。"
            },
            {
              "name": "Sequence Work into Verifiable Units",
              "zh": "排成可验证单元",
              "state": "evidence",
              "claim": "每个原子单元独立验证后再进入下一个，不把检查堆到最后。",
              "proof": "示例：Phase C 每轮以检查结束。"
            }
          ]
        }
      },
      {
        "icon": "structure",
        "title": "Phase D · 保留决策轨迹",
        "state": "贯穿执行",
        "tone": "review",
        "meta": "show-me-your-work · 追加只写 TSV",
        "chips": [
          {
            "text": "随单元落盘",
            "tone": "violet"
          },
          {
            "text": "不是最后补记",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "用 show-me-your-work 贯穿每个执行单元记录决策，通常值得提交 trail 供评审看；轨迹与 diff 一起让人能信任工作。",
          "actions": [
            "每个步骤落地时追加一行，记录阶段、决定、原因、可解析证据指针和结果，不攒到最后补写。",
            "讨论或偏离也在日志中写明；结束时审计日志与 transcript，按需要提交 trail 路径。"
          ],
          "evidence": [
            {
              "label": "决策轨迹",
              "value": "decision trail TSV 路径与 schema",
              "note": "每行有时间/阶段/决定/原因/证据/结果",
              "tone": "violet"
            },
            {
              "label": "审计",
              "value": "结束时对照真实 transcript 与 artifact",
              "note": "确保轨迹如实",
              "tone": "green"
            }
          ],
          "skills": [
            {
              "name": "show-me-your-work",
              "role": "审计轨迹",
              "note": "追加只写记录每个决策与可解析证据指针；长任务结束审计日志诚实性与证据强度。"
            }
          ],
          "principles": []
        }
      },
      {
        "icon": "deliver",
        "title": "Phase E · 整体验收并编码教训",
        "state": "交付门",
        "tone": "done",
        "meta": "对谓词验证真实产品 · 重复纠正变结构",
        "chips": [
          {
            "text": "对整体不是只测 harness",
            "tone": "green"
          },
          {
            "text": "编码成 gate/lint/script",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "最后在真实产品上对照 Phase A 谓词验证整体，不止验证 harness；把重复纠正编码成门禁、lint、脚本，再交付完整结果。",
          "actions": [
            "运行最终整体验证并记录真实产物，检查每个 Phase A 谓词是否成立。",
            "把反复出现的纠正变成可执行检查；回复说明设计的工作流、严谨度理由、轨迹路径、已证明与仍开放项。"
          ],
          "evidence": [
            {
              "label": "最终验证",
              "value": "真实产品对 Phase A 谓词的状态",
              "note": "不是只跑内部 harness",
              "tone": "green"
            },
            {
              "label": "结构改进",
              "value": "重复纠正 → gate / lint / script",
              "note": "下次不靠记性",
              "tone": "cyan"
            },
            {
              "label": "交付",
              "value": "工作流 + 严谨度 + trail + VERIFIED/开放项",
              "note": "可审计交接",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Encode Lessons in Structure",
              "zh": "把教训写进结构",
              "state": "evidence",
              "claim": "执行中重复的纠正被编码为 gate、lint 或脚本，而不是多写一段提醒。",
              "proof": "示例：复盘时把重复核对动作变可执行 gate。"
            }
          ]
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "它不是第 23 个 Playbook",
      "tag": "无合适模板时的兜底技能",
      "tagTone": "violet",
      "items": [
        {
          "tone": "violet",
          "badge": "何时进来",
          "title": "没有更窄模板能匹配",
          "body": "大型迁移、跨系统大改动、无人值守数小时；先交付一条可审计、按风险定严谨度的工作流，不直接开写。",
          "chips": [
            "no narrower playbook",
            "frame first",
            "custom workflow"
          ],
          "note": "有更窄匹配的 playbook 就用那个，不对琐碎任务上重流程。"
        },
        {
          "tone": "green",
          "badge": "交付什么",
          "title": "工作流 + 证据 + 轨迹",
          "body": "各阶段按 VERIFIED / NOT VERIFIED / INCONCLUSIVE 汇报；最终在真实产品对整体谓词验收，并把重复纠正编码成检查。",
          "chips": [
            "Phase A–E",
            "trail committed",
            "whole-product verify"
          ],
          "note": ""
        }
      ]
    }
  },
  {
    "id": "skill-interrogate",
    "index": "24",
    "label": "直接调用技能",
    "kindLabel": "独立技能",
    "short": "无 Playbook 主线，也能成为技能流程",
    "heading": "直接 /interrogate：没有 Playbook，主线是技能自己",
    "subtitle": "用户直接点名技能时，不经过 poteto-mode 选 playbook；adversarial reviewers 找缺陷，主线程重跑每条 finding，只交付可复现且违背用户意图的 bug。",
    "prompt": "/interrogate 审查整个分支，挑剔一点。只报实际的 bug 或行为回归，不要 nitpick，先不要改任何东西。",
    "gateBadge": "独立技能 · 非 Playbook",
    "stages": [
      "确定范围",
      "对抗找问题",
      "主线程重跑",
      "交付报告"
    ],
    "loop": null,
    "nodes": [
      {
        "icon": "search",
        "title": "确定审查范围",
        "state": "执行步骤",
        "tone": "neutral",
        "meta": "默认 merge-base → 工作树 · 可指定 PR/文件",
        "chips": [
          {
            "text": "只读范围",
            "tone": "cyan"
          },
          {
            "text": "不先改代码",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "确定这次对抗审查覆盖的 diff：默认从 merge-base 到工作树，也可由用户指定 PR、分支或文件范围。",
          "actions": [
            "锁定 base 与 head、未提交改动和排除范围。",
            "说明只报告不修复，审查期间不修改代码或打开 PR。"
          ],
          "evidence": [
            {
              "label": "范围",
              "value": "merge-base..working tree 或指定 PR/文件",
              "note": "示例：整条 feature 分支",
              "tone": "cyan"
            },
            {
              "label": "模式",
              "value": "只报告 Intent / Findings / Dropped",
              "note": "不自行修复",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": []
        }
      },
      {
        "icon": "split",
        "title": "多个对抗者并行找问题",
        "state": "并行分支",
        "tone": "review",
        "meta": "不同攻击角度 · 实际可复现缺陷",
        "chips": [
          {
            "text": "只读对抗",
            "tone": "violet"
          },
          {
            "text": "合并同根因前先收齐",
            "tone": "cyan"
          }
        ],
        "proto": {
          "summary": "让多个对抗者并行尝试打破分支或设计，各自聚焦真实行为回归、边界与失败路径，而不是风格 nitpick。",
          "actions": [
            "给每个 reviewer 明确范围和意图，要求提供能复现的命令与输出，而非泛泛意见。",
            "收齐候选 finding，保留严重度和复现线索，交给主线程核实。"
          ],
          "evidence": [
            {
              "label": "候选 finding",
              "value": "严重度 + 违背的用户意图 + 复现命令/输出",
              "note": "示例：输入含空段时解析结果丢失",
              "tone": "amber"
            },
            {
              "label": "并行范围",
              "value": "只读 reviewers 覆盖不同风险面",
              "note": "不把意见数量当缺陷数量",
              "tone": "violet"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "required",
              "claim": "每条 finding 必须有可实际运行的复现证据，不靠 reviewer 自述或静态猜测。",
              "proof": "示例：每个候选附带能重跑的命令与输出。"
            }
          ]
        }
      },
      {
        "icon": "verify",
        "title": "主线程逐条重跑命令",
        "state": "核实门",
        "tone": "done",
        "meta": "可复现 + 违背意图 → 保留；同根因合并",
        "chips": [
          {
            "text": "逐条重跑",
            "tone": "green"
          },
          {
            "text": "风格/未来风险不收",
            "tone": "amber"
          }
        ],
        "proto": {
          "summary": "主线程逐条执行 finding 的复现命令，只保留能复现且确实违背用户意图的缺陷；同根因合并，其余写清丢弃原因。",
          "actions": [
            "亲自重跑命令，核对当前 SHA/工作树、输出与预期行为。",
            "无法复现、只涉及命名风格或纯未来风险的候选进入 Dropped；同根因多条合并成一条。"
          ],
          "evidence": [
            {
              "label": "保留条件",
              "value": "主线程重跑可复现 + 违背用户意图",
              "note": "每条保留 finding 有精确命令和输出",
              "tone": "green"
            },
            {
              "label": "Dropped",
              "value": "无法复现 / 风格 / 未来假设",
              "note": "给出具体丢弃原因",
              "tone": "amber"
            }
          ],
          "skills": [],
          "principles": [
            {
              "name": "Prove It Works",
              "zh": "证明它有效",
              "state": "evidence",
              "claim": "只有主线程能重跑复现的 finding 才算 verified；reviewer 自述不能直接进入报告。",
              "proof": "示例：保留 finding 附主线程重跑命令与原始输出。"
            }
          ]
        }
      },
      {
        "icon": "deliver",
        "title": "交付审查报告",
        "state": "只报告",
        "tone": "done",
        "meta": "不修代码 · 无 finding 写 no verified findings",
        "chips": [
          {
            "text": "只报告",
            "tone": "cyan"
          },
          {
            "text": "不改代码",
            "tone": "green"
          }
        ],
        "proto": {
          "summary": "交付 Intent、带精确命令与输出的 Findings、以及 Dropped 与原因；没有已验证缺陷时明确写 no verified findings，保持只读。",
          "actions": [
            "按固定章节汇报，保留问题严重度与可重跑证据，不顺手修代码。",
            "若用户之后要求修复，另起改动流程；本技能到这里结束。"
          ],
          "evidence": [
            {
              "label": "报告",
              "value": "Intent / Findings / Dropped",
              "note": "每条 finding 可重跑",
              "tone": "green"
            },
            {
              "label": "零发现也算结果",
              "value": "no verified findings",
              "note": "不为了显得有用造问题",
              "tone": "cyan"
            }
          ],
          "skills": [],
          "principles": []
        }
      }
    ],
    "rail": {
      "kind": "cards",
      "title": "没有 Playbook，也是一条独立技能轨道",
      "tag": "直接调用 · 不硬套 22 个模板",
      "tagTone": "violet",
      "items": [
        {
          "tone": "violet",
          "badge": "本次主线是技能",
          "title": "用户直接点名 /interrogate",
          "body": "没有经过 poteto-mode 的 playbook 选择；图以技能自己的阶段为主，不伪造 bug-fix 等模板作为主线。",
          "chips": [
            "direct skill",
            "no playbook",
            "read-only"
          ],
          "note": "若没有任何显式技能或工具动作，就如实显示未观察到流程。"
        },
        {
          "tone": "cyan",
          "badge": "技能外围角色",
          "title": "只有真实参与才出现在图上",
          "body": "show-me-your-work、unslop、control-ui 等只有被实际读取/调用或挂到步骤时才显示；未参与本次运行的技能留在技能库。",
          "chips": [
            "evidence-based only",
            "library not flow"
          ],
          "note": ""
        }
      ]
    }
  }
];

export function findFlowTemplate(id) {
  return FLOW_TEMPLATES.find((template) => template.id === id) || null;
}
