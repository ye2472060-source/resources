/* 模块数据：阶段 6–7（多 Agent 安全评估 / 企业案例与综合设计） */
window.DATA.modules.push(
  /* ================= 阶段 6 ================= */
  {
    id: "m-multi-agent", title: "多 Agent 协作：模式、成本与适用边界", en: "Multi-Agent Collaboration",
    stage: "s6", domain: "d-eval", importance: "核心必修", difficulty: 3,
    summary: "本领域争议最大的主题。Anthropic 与 Cognition 的公开分歧恰恰是最好的教材：两边都对，取决于任务形态。核心变量是「上下文能否干净切分」。",
    objectives: [
      "掌握典型多 Agent 模式：Supervisor/编排者-工人、协调者-专家、去中心化协作",
      "理解 Anthropic 与 Cognition 两派论点的证据与适用边界",
      "能论证「这个任务是否真的需要多 Agent」"
    ],
    keyConcepts: [
      "编排者-工人（orchestrator-worker）：主代理规划并派发并行子代理，汇总结果——Anthropic Research 系统架构",
      "Anthropic 证据：多代理（Opus 4 主 + Sonnet 4 子）在内部研究评测上超单代理 90.2%；BrowseComp 上 token 用量单独解释 80% 方差；但多代理 token 消耗约为对话的 15 倍",
      "Cognition 论点（Don't Build Multi-Agents, 2025-06）：上下文碎片化导致冲突决策（Flappy Bird 案例）；默认单线程线性 Agent，长任务用专门压缩模型",
      "共识区：多代理适合「可并行切分、信息量超单窗口、工具异构」的任务；不适合「强共享上下文、强依赖、编码类」任务",
      "成本与调试现实： token 乘数、协调复杂度、轨迹非确定性——多代理是「用钱和复杂度买能力」",
      "模式目录：Supervisor / Coordinator-Dispatcher / Parallel Fan-out / Group Chat / Handoff / Magentic（Microsoft 编排原语）",
      "子代理的现代定位：上下文防火墙——把噪声隔离在主线程之外，而非单纯「并行加速」"
    ],
    resources: ["r-ant-multi-agent", "r-cognition-multiagent", "r-g-adk-patterns", "r-ms-orchestration", "r-p-autogen"],
    practice: [
      "实现同一研究任务的三个版本：单 Agent / 2 个子代理 / 编排者-工人，对比质量、token、延迟",
      "故意设计一个「上下文必须共享」的任务（如协作改同一份代码），观察多代理失败并记录"
    ],
    assessment: [
      "能给出你的场景是否需要多 Agent 的论证（含切分性分析与成本估算）",
      "能解释 90.2% 提升与 15 倍成本这两个数字对选型的含义"
    ],
    mistakes: [
      "把「多个 Agent」当作架构先进的标志",
      "子代理任务描述模糊——Anthropic 明确：模糊描述导致重复劳动与覆盖缺口",
      "忽视协调开销：3 个 Agent 不等于 3 倍速度，常常是 0.8 倍速度 3 倍价格"
    ],
    next: ["m-security", "m-cost"],
    related: ["m-planning", "m-context-eng"]
  },
  {
    id: "m-security", title: "安全、权限与威胁建模", en: "Security, Permissions & Threat Modeling",
    stage: "s6", domain: "d-sec", importance: "核心必修", difficulty: 3,
    summary: "Agent 把「不可信文本」与「真实动作」连在了一起，这是安全范式的变化。以 OWASP Top 10 for LLM 2025 与 NIST AI RMF 为参照系建立威胁建模能力。",
    objectives: [
      "掌握 OWASP LLM Top 10 2025 十类风险及其与 Agent 系统的映射",
      "理解提示注入（直接/间接）为何没有银弹，以及纵深防御的具体手段",
      "能为自己的系统做一次完整威胁建模：资产、入口、信任边界、控制、残余风险"
    ],
    keyConcepts: [
      "LLM01 提示注入：直接（用户输入）与间接（网页/文档/工具结果里的指令）；核心防御是权限与结构分离，不是「更好的提示词」",
      "LLM06 过度代理：Agent 权限大于任务所需——最小权限、工具白名单、高风险人工确认是三大控制",
      "LLM05 输出处理：模型输出永远不可信，进入 SQL/Shell/HTML 前必须校验与编码",
      "LLM02/07/08：敏感信息泄露、系统提示词泄露（提示词应假设可被读取）、向量库弱点（权限过滤与文档净化）",
      "LLM10 无界消耗：速率限制、token 预算、超时、成本告警——防「拒绝钱包」攻击",
      "纵深防御清单：输入分级与净化 / 指令与数据分离 / 工具最小权限 / 沙箱隔离（代码执行、文件系统、网络）/ 输出校验 / 人工闸门 / 审计日志",
      "治理参照：NIST AI RMF 1.0（2023-01）+ GenAI Profile AI 600-1（2024-07，12+ 风险与 200+ 行动）；NIST AI 100-2 对抗性 ML 术语表",
      "凭证与供应链：MCP Server / 依赖 / 模型来源都需验明正身——供应链是 LLM03"
    ],
    resources: ["r-owasp-top10", "r-nist-rmf", "r-nist-600-1", "r-mcp-spec", "r-oai-guardrails"],
    practice: [
      "对你的系统做威胁建模工作坊：画出数据流与信任边界，列出十大风险映射表和控制措施",
      "攻击演练：构造一次间接注入（在检索文档里埋指令），验证你的防御是否拦得住"
    ],
    assessment: [
      "能回答三问：什么能进入模型上下文？模型知识来源谁可写？模型被攻破后最坏能做什么、多久被拦住？",
      "所有高风险工具都有权限边界与审计记录（可验证）"
    ],
    mistakes: [
      "认为提示词能「锁住」模型——注入是结构性问题，控制必须放在模型之外",
      "给 Agent 一把万能 API Key（全权限 root）",
      "安全只做在上线前——没有持续监控与日志审计等于没做"
    ],
    next: ["m-eval", "m-capstone"],
    related: ["m-tool-calling", "m-hitl"]
  },
  {
    id: "m-eval", title: "评估与质量验证", en: "Evaluation & Quality Assurance",
    stage: "s6", domain: "d-eval", importance: "核心必修", difficulty: 3,
    summary: "「能运行」不等于「运行可靠」。评估是把「感觉变好了」变成「指标动了」的科学，也是迭代速度的放大器。",
    objectives: [
      "建立评估体系：测试集、指标、LLM-as-a-Judge、回归与灰度",
      "掌握 RAG 与 Agent 的差异化评估方法",
      "能设计从原型到生产的验收标准"
    ],
    keyConcepts: [
      "从小开始：20 个代表性查询即可暴露巨大效应量（Anthropic：提示词小改动可能把成功率从 30% 拉到 80%）",
      "指标分层：端到端（任务成功率/答案正确率/引用准确率）→ 组件级（检索召回/忠实度）→ 业务级（解决率/单位成本）",
      "RAG 指标（RAGAS 框架）：context precision/recall、faithfulness、answer relevancy——区分检索问题与生成问题",
      "Agent 评估：轨迹质量（工具选择、参数正确性、步数效率）+ 结果质量；LLM-as-a-Judge 有偏差（位置/长度/自我偏好），需与人工抽样校准",
      "非确定性：同一输入多次运行结果不同——评估要看分布不看单次；回归测试必须可复现（固定种子/温度、录制工具响应）",
      "评估集建设：真实业务样本 > 公开基准；基准（GAIA/SWE-bench/WebArena/OSWorld）用于横向对比与选型参考",
      "Anthropic 的提醒：模型会「感知到被评估」而改变行为——评估设计要抗污染（Designing AI-resistant technical evaluations）"
    ],
    resources: ["r-ant-evals", "r-ant-evals-resistant", "r-ragas-docs", "r-p-ragas", "r-p-judge", "r-p-gaia"],
    practice: [
      "为你的系统建 30 条评估集（含边界与失败案例），定义 3 个核心指标，跑出基线",
      "做一次真实改动（提示词/检索/工具），用同一评估集证明「变好了」还是「没变」"
    ],
    assessment: [
      "任何「优化」都有前后指标对比，而非「感觉更准了」",
      "能解释你的 Judge 偏差来源及校准方法"
    ],
    mistakes: [
      "用训练/开发时的顺手案例当评估集（自欺）",
      "只测成功率不测成本与延迟——优化可能是负收益",
      "评估集一次建成永不更新——业务变化后指标失真"
    ],
    next: ["m-cost", "m-capstone"],
    related: ["m-observability", "m-rag-advanced"]
  },
  {
    id: "m-cost", title: "成本、性能与运行优化", en: "Cost, Performance & Optimization",
    stage: "s6", domain: "d-eval", importance: "核心必修", difficulty: 2,
    summary: "成本是 Agent 系统的第一公民约束：token 消耗与任务复杂度、工具次数、上下文长度、多 Agent 结构强相关。优化 = 在质量/速度/成本三角中找到业务可辩护的点。",
    objectives: [
      "建立成本模型：一次任务的成本由什么构成",
      "掌握主要优化杠杆：模型分层、缓存、上下文瘦身、并行与批处理",
      "能设置预算上限并在日志中定位成本异常"
    ],
    keyConcepts: [
      "成本公式直觉：token 单价 ×（输入 + 输出）× 调用次数；Agent 的乘数来自步数与上下文累积",
      "上下文长度是成本与质量的双重杠杆——压缩既省钱又提效（context rot 的对偶）",
      "模型分层：路由简单任务到小模型（OpenAI 指南：先用最强建基线，再逐个降级验证）",
      "缓存：提示词前缀缓存、结果缓存（相同查询直接复用）、语义缓存（近似查询复用）",
      "多 Agent 成本现实：Anthropic 数据——Agent ≈ 4× 对话 token，多 Agent ≈ 15×；token 用量解释 80% 的性能方差（花钱确实买分，但要问值不值）",
      "预算控制：单任务 token 上限、日/月配额、超限熔断；LLM10 无界消费的工程化对应",
      "成本归因到 trace：定位「哪类任务/哪个工具/哪段上下文」在烧钱",
      "步骤归属决策：规则能做的用规则，脚本能做的用脚本，模型留给判断——最便宜的 token 是没花的 token"
    ],
    resources: ["r-ant-multi-agent", "r-ant-context-eng", "r-oai-guide", "r-temporal-ai"],
    practice: [
      "给你系统加成本仪表盘：按任务类型统计 P50/P95 成本与 token，找出 top 3 烧钱点",
      "实施两个优化（模型分层 + 结果缓存），用评估集证明质量不降、成本下降"
    ],
    assessment: [
      "能说出你系统的「单位任务成本」及其构成，并指出两个可优化项及预期收益",
      "预算熔断在「恶意高频请求」场景下按设计生效"
    ],
    mistakes: [
      "只算模型 API 钱，不算重试/多 Agent/人工审核的隐性成本",
      "缓存了含用户隐私的键",
      "为省钱把关键步骤降到不够格的模型，质量断崖"
    ],
    next: ["m-capstone", "m-cases"],
    related: ["m-context-eng", "m-eval"]
  },

  /* ================= 阶段 7 ================= */
  {
    id: "m-cases", title: "企业应用案例研究", en: "Enterprise Case Studies",
    stage: "s7", domain: "d-eval", importance: "建议掌握", difficulty: 2,
    summary: "研究真实企业自动化案例，并严格区分「有公开证据的真实案例」与「基于技术原理设计的教学示例」。证据分级本身就是核心能力。",
    objectives: [
      "掌握按证据等级研究企业案例的方法（厂商官方案例 / 可验证数据 / 论文 / 设计示例）",
      "能用一个统一框架解剖任意案例（问题-原流程-新流程-技术分工-人工点-异常-收益）",
      "识别营销叙事与工程事实的边界"
    ],
    keyConcepts: [
      "案例解剖十问：业务问题/原人工流程/自动化后流程/各步骤技术归属/输入输出与依赖/人工审核点/异常与恢复/数据保护/收益评价/证据等级",
      "高证据等级示例：Anthropic 多代理研究系统（公开架构与量化数据）；n8n 官方案例库与平台能力文档；Make 官方案例（如 Celonis 费用审计、农户开票 15 分钟→20 秒——厂商自述需注明）",
      "常见落地场景（按任务形态归类）：市场研究/文档处理/线索收集与 CRM/邮件分类起草/订单采购供应链/客服知识库/报表分析/跨系统同步",
      "形态规律：成功的先行场景共性是「有明确成功标准 + 可验证反馈 + 有意义的人工监督点」（Anthropic 对客服与编码的总结）",
      "证据语言纪律：厂商案例数字是自述而非审计；区分「部署了」与「取得成效」；不把设计示例包装成真实案例"
    ],
    resources: ["r-ant-multi-agent", "r-make-blog-cases", "r-n8n-docs-agents", "r-ant-effective-agents"],
    practice: [
      "选一个你所在行业的真实场景，按十问框架写一份案例设计文档，并明确标注每一句的证据来源",
      "找 3 个厂商官方案例，用「证据等级」打分（可验证数据/架构细节/仅叙事），写出你的信任度调整"
    ],
    assessment: [
      "你的案例文档中，事实与推断有清晰标注，读者能区分「他们做到了」与「我认为可以」",
      "能指出一个营销案例中最可能被夸大的环节及验证方法"
    ],
    mistakes: [
      "把厂商 ROI 数字当审计结论",
      "复制案例流程而不复制其约束条件（数据质量、审核文化、失败容忍度）",
      "只研究成功案例——失败与回滚案例的信息量往往更大"
    ],
    next: ["m-arch-selection", "m-capstone"],
    related: ["m-arch-selection", "m-hitl"]
  },
  {
    id: "m-arch-selection", title: "架构选型与综合系统设计", en: "Architecture Selection & System Design",
    stage: "s7", domain: "d-eval", importance: "核心必修", difficulty: 3,
    summary: "把所有模块收敛为决策能力：规则/工作流/Agent、单/多 Agent、无代码/代码、MCP/API/浏览器——每个选择都有明确的适用条件与代价。",
    objectives: [
      "掌握全套选型决策树并能对真实需求给出可辩护方案",
      "能完成从需求分析到部署迭代的完整设计流程",
      "理解可观测性、安全性、成本、可维护性如何在架构层同时成立"
    ],
    keyConcepts: [
      "第一决策：规则/固定工作流能否解决？能则不上 Agent（Anthropic/OpenAI 共识）",
      "自主性光谱：纯代码 DAG → LLM 增强节点 → 单 Agent 循环 → 多 Agent 编排；每升一级，灵活性与成本/风险同步上升",
      "单 vs 多 Agent 判据：任务可切分性、上下文共享需求、信息量 vs 单窗口、工具异构度、预算",
      "无代码 vs 代码判据：逻辑复杂度、数据敏感度、并发与成本模型、团队技能、可测试性要求",
      "集成方式判型：有 API 用 API；事件驱动用 Webhook；多工具生态用 MCP；无 API 且合规才用浏览器自动化",
      "记忆/检索判据：知识更新频繁+需引用 → RAG；跨会话个性化 → 长期记忆；两者常组合",
      "设计流程：需求与失败分析 → 概念验证 → 评估集 → 架构 → 原型 → 测试（含故障注入）→ 部署（灰度）→ 迭代",
      "可维护性设计：提示词/工具/模型版本化、配置外置、契约测试、runbook"
    ],
    resources: ["r-ant-effective-agents", "r-oai-guide", "r-cognition-multiagent", "r-ant-context-eng", "r-owasp-top10"],
    practice: [
      "为一个真实需求产出架构文档：选型决策树走查 + 组件图 + 失败模式清单 + 评估方案 + 成本模型",
      "找一位工程师评审你的架构，重点挑战：哪里可以更简单"
    ],
    assessment: [
      "架构文档中每个「升级到更复杂方案」的决定都有「更简单方案为何不够」的论证",
      "方案覆盖：正常流、异常流、人工点、安全边界、观测点、回滚路径"
    ],
    mistakes: [
      "面向简历架构：为技术先进性牺牲可维护性",
      "选型不留退路——没有「降级到更简单方案」的预案",
      "把评估与安全当作上线前的检查项而非设计输入"
    ],
    next: ["m-capstone"],
    related: ["m-cases", "m-security"]
  },
  {
    id: "m-capstone", title: "综合项目：从需求到部署", en: "Capstone Project",
    stage: "s7", domain: "d-eval", importance: "核心必修", difficulty: 3,
    summary: "综合项目是学习体系的验收环节。三个递进项目（入门/进阶/综合）覆盖「工具调用 → 完整工作流 → 端到端系统」，要求产出真实可运行的交付物。",
    objectives: [
      "独立完成端到端系统的设计、搭建、测试与优化",
      "建立「项目即作品集」的工程标准：文档、测试、评估、监控齐全",
      "形成可迁移的解决问题能力，而非框架熟练度"
    ],
    keyConcepts: [
      "项目铁律：先有评估集再有优化；先有失败分析再有架构；先有人工点再有自动化范围",
      "交付物清单：README（含架构与决策）、评估报告、成本报告、故障注入测试记录、运行截图/日志",
      "复杂度预算：综合项目= 知识检索或记忆 + 多工具 + 权限约束 + 日志追踪 + 评估 + 成本控制——缺一项即降级",
      "迭代节奏：以「周」为单位跑 评估→改进→回归 循环，而非一次性大改"
    ],
    resources: ["r-freecodecamp-handbook", "r-oai-guide", "r-ant-effective-agents", "r-lc-academy"],
    practice: [
      "按下方「实践项目」区的五个项目逐个完成，从入门到综合（详见 projects 数据结构）",
      "为综合项目写一封「向 CTO 汇报」的一页纸：问题、方案、指标、成本、风险、人工点"
    ],
    assessment: [
      "综合项目在陌生人评审下可运行、可理解、可交接",
      "你能用 10 分钟讲清：为什么这样选型、最大的失败模式是什么、下一步优化什么"
    ],
    mistakes: [
      "项目只有 Demo 路径，没有异常路径与测试记录",
      "追求功能数量忽视单点做深——三个做透的项目胜过三十个半成品",
      "跳过文档与交接——无法被他人维护的系统不是工程"
    ],
    next: [],
    related: ["m-arch-selection", "m-eval", "m-security"]
  },
  {
    id: "m-frontier", title: "前沿协议与生态动向", en: "Frontier Protocols & Ecosystem",
    stage: "s7", domain: "d-agent", importance: "进阶选修", difficulty: 2,
    summary: "这个领域半年一次格局变化。本模块跟踪已进入中立治理的开放标准与新兴模式，培养「读规范原文」的持续学习习惯。",
    objectives: [
      "了解 agent 互操作协议栈的全貌：MCP（agent↔工具）与 A2A（agent↔agent）",
      "了解 AGENTS.md、Agent Skills、Code Mode 等新兴约定及其解决的问题",
      "建立跟踪领域变化的可靠信息源清单"
    ],
    keyConcepts: [
      "治理格局：Linux Foundation 旗下 Agentic AI Foundation（2025-12 成立）托管 MCP、goose、AGENTS.md；A2A 于 2026-08 加入，两大协议同归中立治理",
      "A2A：Agent Card 能力发现、任务生命周期、不透明执行（不暴露内部状态）；v1.0（2026-03）加入多绑定、多租户、签名 Agent Card",
      "AGENTS.md：给编码 Agent 的「README」，60k+ 项目采用，AAIF 托管——指令与上下文的外化约定",
      "Agent Skills（Anthropic）：把「怎么做某类任务」打包成可发现可复用的技能单元",
      "Code Mode（Cloudflare）：把 MCP 工具转成 TS API 让模型写代码调用，在沙箱执行——应对工具过多时 tool calling 的不可靠性与上下文膨胀",
      "goose（Block，AAIF）：开源本地优先 Agent，70+ MCP 扩展，可作为自托管参照实现",
      "信息源纪律：跟官方规范与发布博客，不跟二手解读；对每个「革命性」说法先找一手证据"
    ],
    resources: ["r-a2a-spec", "r-agents-md", "r-ant-skills", "r-cf-code-mode", "r-goose", "r-mcp-release-blog"],
    practice: [
      "通读 A2A 规范第 1 章，写出它与 MCP 的分层图；再读 MCP 2026-07-28 发布博客，列出三条与你旧认知的差异",
      "为你自己的项目写一份 AGENTS.md，并用一个编码 Agent 验证它是否被正确理解"
    ],
    assessment: [
      "能向团队解释「什么时候需要 A2A」（多数情况不需要）",
      "你的知识库里有 5 个以上一手信息源，且能说出各自的最新更新"
    ],
    mistakes: [
      "追新癖：每个新协议都接入生产——互操作协议的采用应以真实跨边界需求为触发",
      "把厂商博客当规范——规范原文与发布说明才是权威",
      "忽视许可与治理变化（如 Agent Builder 关停、AutoGen 维护模式）对既有投资的影响"
    ],
    next: [],
    related: ["m-mcp", "m-multi-agent", "m-frameworks"]
  }
);
