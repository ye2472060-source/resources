/* 术语表 / 实践项目 / 架构选型指南 / 双学习路径 / 研究与质量说明 */
window.DATA.glossary = [
  { term: "AI Agent（智能体）", en: "AI Agent", def: "由 LLM 动态决定自身过程与工具使用、在环境中行动并基于反馈迭代的系统。与「工作流」相对：工作流的路径由代码预定义，Agent 的路径由模型在运行时决定（Anthropic 定义）。", related: ["m-concepts", "m-loop"] },
  { term: "工作流", en: "Workflow", def: "LLM 与工具通过预定义代码路径被编排的系统。Anthropic 将其与 Agent 并列为「agentic systems」的两种形态。", related: ["m-concepts", "m-automation-101"] },
  { term: "Agentic 系统", en: "Agentic System", def: "工作流与 Agent 的统称，泛指以 LLM 为决策核心、可调用工具的多步系统。", related: ["m-concepts"] },
  { term: "增强型 LLM", en: "Augmented LLM", def: "带检索、工具、记忆等增强的 LLM，是 Agent 系统的基本构建块。", related: ["m-agent-anatomy", "m-concepts"] },
  { term: "大语言模型", en: "LLM, Large Language Model", def: "在海量文本上预训练、以「预测下一个 token」方式生成文本的模型。", related: ["m-llm-basics"] },
  { term: "Token", en: "Token", def: "模型处理文本的最小单位，大致对应一个词或子词单元；计费与上下文长度均以 token 计。", related: ["m-llm-basics", "m-cost"] },
  { term: "上下文窗口", en: "Context Window", def: "单次推理中模型可看到的输入上限。窗口容量 ≠ 可靠利用范围（见 Context Rot）。", related: ["m-llm-basics", "m-context-eng"] },
  { term: "上下文腐蚀", en: "Context Rot", def: "输入变长时模型性能非均匀退化的现象（Chroma, 2025-07，18 个模型实证）。", related: ["m-context-eng", "m-llm-basics"] },
  { term: "上下文工程", en: "Context Engineering", def: "在推理时策划与维护最优 token 集合的策略总和，是提示词工程的超集（Anthropic, 2025-09）。", related: ["m-context-eng"] },
  { term: "提示词工程", en: "Prompt Engineering", def: "编写与组织 LLM 指令以获得期望输出的方法体系。", related: ["m-prompt-io"] },
  { term: "系统提示词", en: "System Prompt", def: "定义角色与行为的指令层。安全上应假设其可能被读取（OWASP LLM07）。", related: ["m-prompt-io", "m-security"] },
  { term: "提示注入", en: "Prompt Injection", def: "攻击者通过输入（直接）或模型读取的内容（间接）改变模型行为的攻击。无银弹，需纵深防御（OWASP LLM01）。", related: ["m-security"] },
  { term: "间接提示注入", en: "Indirect Prompt Injection", def: "指令藏身于网页、文档、工具结果等模型读取的内容中，用户不可见的注入形式。", related: ["m-security", "m-mcp"] },
  { term: "结构化输出", en: "Structured Output", def: "用 JSON Schema 等约束模型输出格式，使下游获得可预测数据。", related: ["m-prompt-io"] },
  { term: "JSON Schema", en: "JSON Schema", def: "描述 JSON 结构的规范语言，用于约束模型输出与工具参数。", related: ["m-prompt-io", "m-tool-calling"] },
  { term: "工具调用 / 函数调用", en: "Tool Calling / Function Calling", def: "模型生成「调用某工具及参数」的指令，由外部代码真实执行并将结果回传的机制。", related: ["m-tool-calling"] },
  { term: "执行循环", en: "Agent Loop", def: "Agent 的核心运行结构：模型决策 → 执行动作 → 观察结果 → 更新上下文，直至满足终止条件。", related: ["m-loop", "m-first-agent"] },
  { term: "ReAct", en: "ReAct", def: "推理（reasoning）与行动（acting）交替的 Agent 范式（Yao et al., ICLR 2023）。", related: ["m-loop"] },
  { term: "思维链", en: "Chain-of-Thought, CoT", def: "让模型生成中间推理步骤以提升复杂任务表现的提示技术（Wei et al., NeurIPS 2022）。", related: ["m-llm-basics"] },
  { term: "反思", en: "Reflexion", def: "用语言化反馈替代权重更新来改进后续尝试的机制（Shinn et al., NeurIPS 2023）。", related: ["m-planning", "m-loop"] },
  { term: "任务分解", en: "Task Decomposition", def: "把复杂任务拆为带依赖关系的子任务图，是并行化与规划的前提。", related: ["m-planning"] },
  { term: "规划", en: "Planning", def: "生成执行计划的机制；分「先规划后执行」与「边执行边规划」等模式。", related: ["m-planning"] },
  { term: "多 Agent 系统", en: "Multi-Agent System, MAS", def: "多个 Agent 协作完成任务的系统；适用性取决于上下文能否干净切分。", related: ["m-multi-agent"] },
  { term: "编排者-工人模式", en: "Orchestrator-Worker", def: "主 Agent 规划并派发子任务、工人 Agent 并行执行并回传摘要的模式（Anthropic Research 架构）。", related: ["m-multi-agent"] },
  { term: "交接", en: "Handoff", def: "一个 Agent 把任务控制权转移给另一个 Agent 的协作原语。", related: ["m-multi-agent", "m-frameworks"] },
  { term: "上下文防火墙", en: "Context Firewall", def: "用子代理把探索过程的噪声隔离在主上下文之外的架构思想。", related: ["m-multi-agent", "m-context-eng"] },
  { term: "RAG", en: "Retrieval-Augmented Generation", def: "检索增强生成：从外部知识库检索相关内容注入上下文再生成，弥补参数化知识的过时与缺失（Lewis et al., NeurIPS 2020）。", related: ["m-rag-basics"] },
  { term: "嵌入", en: "Embedding", def: "把文本映射为向量表示，使语义相近的文本向量距离相近。", related: ["m-rag-basics", "m-vector-db"] },
  { term: "向量数据库", en: "Vector Database", def: "为近似最近邻（ANN）检索优化的存储系统，常与标量过滤组合使用。", related: ["m-vector-db"] },
  { term: "混合检索", en: "Hybrid Search", def: "稠密（语义）检索与稀疏（BM25 关键词）检索结合的检索策略。", related: ["m-rag-advanced"] },
  { term: "重排序", en: "Rerank", def: "对初检候选集用更强模型精排以提升精度的后处理步骤。", related: ["m-rag-advanced"] },
  { term: "分块", en: "Chunking", def: "把文档切分为检索单元的索引前处理；策略直接影响检索质量。", related: ["m-rag-basics"] },
  { term: "Top-K 检索", en: "Top-K Retrieval", def: "取相似度最高的 K 个结果；K 值与阈值需按业务调优。", related: ["m-rag-basics", "m-rag-advanced"] },
  { term: "忠实度", en: "Faithfulness", def: "生成答案被检索上下文支持的程度，RAG 核心指标之一。", related: ["m-eval", "m-rag-advanced"] },
  { term: "记忆（Agent）", en: "Memory", def: "Agent 跨轮次/跨会话保留信息的机制；与「状态管理」不同：状态是执行进度，记忆是知识。", related: ["m-memory"] },
  { term: "MemGPT", en: "MemGPT", def: "把上下文管理类比操作系统内存分页的系统（Packer et al., 2023）。", related: ["m-memory"] },
  { term: "MCP", en: "Model Context Protocol", def: "连接 LLM 应用与外部工具/数据的开放协议；现行版本 2026-07-28（无状态核心），由 Linux Foundation AAIF 治理。", related: ["m-mcp"] },
  { term: "MCP Host / Client / Server", en: "MCP Host / Client / Server", def: "Host 是 LLM 应用，Client 是 Host 内的连接器，Server 提供 Tools/Resources/Prompts 等能力。", related: ["m-mcp"] },
  { term: "A2A", en: "Agent2Agent Protocol", def: "Agent 间互操作协议：Agent Card 发现、任务协作、不透明执行；与 MCP 互补（2026-08 加入 AAIF）。", related: ["m-frontier", "m-multi-agent"] },
  { term: "AGENTS.md", en: "AGENTS.md", def: "给编码 Agent 的开放指令文件格式（README for agents），60k+ 项目采用。", related: ["m-frontier"] },
  { term: "Function Calling", en: "Function Calling", def: "模型按 schema 生成调用指令的能力；MCP 工具最终经此机制被调用。", related: ["m-tool-calling", "m-mcp"] },
  { term: "Guardrails", en: "Guardrails", def: "对 Agent 输入/输出/工具调用的校验与安全控制层。", related: ["m-security", "m-hitl"] },
  { term: "人在环路", en: "Human-in-the-Loop, HITL", def: "在自动化流程中设置人工确认/审批节点的设计模式。", related: ["m-hitl"] },
  { term: "人工审批节点", en: "Human Approval Node", def: "流程暂停等待人工批准/拒绝后继续或回退的控制点。", related: ["m-hitl"] },
  { term: "最小权限原则", en: "Least Privilege", def: "只授予完成任务所需的最小工具与数据权限（OWASP LLM06 的核心控制）。", related: ["m-security"] },
  { term: "过度代理", en: "Excessive Agency", def: "LLM 系统被授予超出任务所需的权限、能力或自主性（OWASP LLM06）。", related: ["m-security"] },
  { term: "沙箱", en: "Sandbox", def: "隔离执行环境，限制代码/Agent 对文件系统、网络与系统资源的访问。", related: ["m-security"] },
  { term: "威胁建模", en: "Threat Modeling", def: "系统化识别资产、入口、信任边界与威胁，并映射控制措施的分析方法。", related: ["m-security"] },
  { term: "幂等性", en: "Idempotency", def: "同一操作重复执行结果一致；用幂等键（请求 ID）实现，是重试与恢复的前提。", related: ["m-reliability"] },
  { term: "补偿操作", en: "Compensation / Saga", def: "对无法回滚的副作用执行业务反向操作以维持一致性。", related: ["m-reliability"] },
  { term: "死信队列", en: "Dead Letter Queue, DLQ", def: "存放多次重试仍失败消息的队列，用于隔离毒消息与人工分析。", related: ["m-reliability"] },
  { term: "持久执行", en: "Durable Execution", def: "把每步输入/结果持久化，崩溃后重放恢复的执行模型（Temporal/Inngest/Restate/DBOS）。", related: ["m-reliability"] },
  { term: "可观测性", en: "Observability", def: "通过日志、指标、轨迹理解系统内部状态的能力；Agent 系统以轨迹（trace）为核心。", related: ["m-observability"] },
  { term: "轨迹", en: "Trajectory / Trace", def: "Agent 一次运行的完整决策与动作记录，是调试与评估的基本单元。", related: ["m-observability", "m-eval"] },
  { term: "LLM-as-a-Judge", en: "LLM-as-a-Judge", def: "用强模型充当评委自动评估输出；存在位置/长度/自我偏好等偏差，需人工校准。", related: ["m-eval"] },
  { term: "评估集", en: "Evaluation Set", def: "用于衡量系统质量的代表性样本集合，应覆盖正常、边界与失败案例。", related: ["m-eval"] },
  { term: "回归测试", en: "Regression Test", def: "变更后重跑既有评估以发现质量退化的机制。", related: ["m-eval", "m-observability"] },
  { term: "故障注入", en: "Fault Injection", def: "人为注入故障（API 500、进程重启、人工拒绝）验证系统恢复能力的测试方法。", related: ["m-reliability", "m-capstone"] },
  { term: "Webhook", en: "Webhook", def: "系统事件发生时向注册端点主动推送 HTTP 回调的机制；需验签、去重、异步处理。", related: ["m-webhooks"] },
  { term: "OAuth 2.0", en: "OAuth 2.0", def: "授权框架：用户在不暴露密码的前提下授予第三方受限访问（令牌 + 作用域）。", related: ["m-api-integration"] },
  { term: "API Key", en: "API Key", def: "简单认证凭据；需安全管理（不明文入代码/日志）并支持轮换。", related: ["m-api-integration", "m-security"] },
  { term: "浏览器自动化", en: "Browser Automation", def: "用脚本驱动真实浏览器完成页面操作；Playwright 是当前主流实现。", related: ["m-browser-auto"] },
  { term: "RPA", en: "Robotic Process Automation", def: "传统机器人流程自动化，通常指 UI 层面的桌面/浏览器流程自动化工具族。", related: ["m-browser-auto"] },
  { term: "DAG", en: "Directed Acyclic Graph", def: "无环有向图；固定步骤流程的建模方式，与 Agent 的循环结构相区别。", related: ["m-automation-101"] },
  { term: "状态机", en: "State Machine", def: "显式状态 + 转移条件的建模方式，适合长生命周期业务对象。", related: ["m-automation-101"] },
  { term: "事件驱动", en: "Event-Driven", def: "生产者发布事件、消费者响应的解耦架构风格。", related: ["m-async", "m-webhooks"] },
  { term: "无代码 / 低代码", en: "No-Code / Low-Code", def: "以可视化编排替代手写代码的开发方式；边界在复杂逻辑、版本管理与单位成本。", related: ["m-coding-basics", "m-nocode"] },
  { term: "Code Mode", en: "Code Mode", def: "把工具转为 API 让模型写代码调用、在沙箱执行的工具组织方式（Cloudflare, 2025-09）。", related: ["m-frontier", "m-tool-calling"] },
  { term: "Agent Skills", en: "Agent Skills", def: "把任务方法封装为可发现、可复用的指令+资源包的单元（Anthropic, 2025-10）。", related: ["m-frontier"] },
  { term: "彩虹部署", en: "Rainbow Deployment", def: "新旧版本并行运行、流量渐变的发布策略，适用于有状态的 Agent 系统。", related: ["m-observability"] }
];

/* 实践项目：入门 → 进阶 → 综合，另附两个专项项目 */
window.DATA.projects = [
  {
    id: "p1", title: "入门项目：个人资讯晨报机器人", level: "入门（阶段 1–2）",
    goal: "把「每天手动看 5 个信息源」变成「每天自动收到一份摘要」。目标不是技术复杂度，而是跑通「触发 → 获取 → 处理 → 交付」的完整闭环，并建立失败意识。",
    flow: "定时触发 → 抓取多个信息源（RSS/API）→ 去重与筛选 → LLM 摘要归类 → 推送（邮件/IM）→ 失败通知",
    stack: ["n8n 或 Make（无代码）", "一个 LLM API", "结构化输出（JSON）"],
    prerequisites: ["m-automation-101", "m-nocode", "m-prompt-io"],
    steps: [
      "选定 3–5 个信息源，明确「什么内容值得进晨报」的筛选标准",
      "搭建抓取与去重（按 URL/标题指纹）",
      "设计摘要的结构化输出 schema（标题/要点/来源/重要度），用 20 条样本验证",
      "配置定时触发与推送渠道；失败时发通知而不是静默",
      "连续运行一周，记录漏抓、误判、重复三类问题的数量"
    ],
    acceptance: [
      "连续 7 天无人值守运行，晨报按时送达",
      "摘要中的每条信息都能回溯到原始链接",
      "任一信息源故障时有明确通知，不影响其他源"
    ],
    failureTests: ["信息源返回 404/超时", "同一天重复触发", "LLM 输出格式不合 schema"],
    extensions: ["加入「重要度评分」并只推送高分条目", "把筛选标准改为可配置的规则文件"],
    evidence: "教学示例（自行设计）；技术模式参考 n8n/Make 官方文档"
  },
  {
    id: "p2", title: "进阶项目：线索收集与 CRM 更新工作流", level: "进阶（阶段 3–5）",
    goal: "构建包含 API 集成、数据处理、分支判断、异常处理与人工审核的完整业务工作流——复杂度来自真实世界的脏数据与失败模式。",
    flow: "Webhook 收到线索 → 校验与去重（幂等键）→ 外部数据补全（公司信息 API）→ LLM 评分与分级 → 写入 CRM → 低分/高风险进人工审核队列 → 审核结果回流",
    stack: ["代码（Python/TS）或 n8n", "LLM API + 结构化输出", "一个 CRM/表格 API", "队列或持久化存储"],
    prerequisites: ["m-api-integration", "m-webhooks", "m-data-mapping", "m-hitl", "m-reliability"],
    steps: [
      "定义线索 schema 与 CRM 字段映射表（含默认值与校验规则）",
      "实现 Webhook 接收端：HMAC 验签 + 事件去重 + 快速确认入队",
      "实现外部 API 封装：分页、退避重试、错误分类、超时分层",
      "实现 LLM 评分：输入裁剪、schema 约束输出、低置信度转人工",
      "实现人工审核：审批队列（邮件/IM）、批准/拒绝/修改三种动作、审计记录",
      "注入脏数据与故障（重复事件、API 500、进程重启）验证恢复"
    ],
    acceptance: [
      "同一事件重复推送 3 次，CRM 中只有 1 条记录",
      "外部 API 故障时流程可恢复或安全停止，无半成品状态",
      "所有写入 CRM 的操作有审计记录（谁/何时/依据）",
      "评分与人工结论的一致性 > 85%（用 50 条历史线索验证）"
    ],
    failureTests: ["重复 Webhook 推送", "CRM API 500 与限流", "LLM 输出低置信度", "审核超时未处理"],
    extensions: ["加入评分模型的周度回归评估", "把映射表外置为配置文件"],
    evidence: "教学示例（自行设计）；模式参考 OpenAI 实践指南与 n8n 官方 Agent 文档"
  },
  {
    id: "p3", title: "综合项目：企业知识库问答与工单协同系统", level: "综合（阶段 4–7）",
    goal: "端到端系统：RAG 检索 + 多工具 + 权限约束 + 人工审核 + 日志追踪 + 评估 + 成本控制。这是整个学习体系的毕业设计。",
    flow: "用户提问 → 权限过滤的混合检索（向量+BM25）→ 重排 → 带引用生成 → 置信度分流（直接回答/补充检索/转人工）→ 工单系统联动 → 全轨迹落库 → 周度评估回归",
    stack: ["LangGraph 或自建循环", "pgvector + BM25", "LLM API（分层选型）", "工单/通知系统", "评估框架（RAGAS）", "持久执行（可选）"],
    prerequisites: ["m-rag-basics", "m-rag-advanced", "m-context-eng", "m-security", "m-eval", "m-cost", "m-observability", "m-hitl"],
    steps: [
      "权限模型先行：定义用户/部门/文档三级可见性，检索层强制过滤",
      "文档管线：解析（含扫描件）→ 结构分块 → 元数据（来源/部门/更新时间）→ 混合索引",
      "检索与生成：查询改写 + 混合检索 + 重排 + 带引用输出 + 「无法回答」通道",
      "Agent 化升级：让 Agent 自主决定「再检索/查工单/转人工」，带步数与 token 预算",
      "可观测性：run/step 级 trace、token 与成本归因、按周指标看板",
      "评估体系：30+ 问题评估集（含越权探测与无法回答类），四指标基线",
      "安全加固：注入探测集、输出校验、工具最小权限、审计日志",
      "成本优化：模型分层 + 缓存 + 上下文瘦身，用评估集证明质量不降"
    ],
    acceptance: [
      "评估集四指标（检索召回/忠实度/引用准确率/端到端解决率）有基线且有周度趋势",
      "越权检索探测 100% 被拦截",
      "单次问答成本有 P50/P95 统计，且有两条已生效的优化措施",
      "任意失败运行可凭 trace 在 10 分钟内定位根因",
      "完整文档：架构决策、威胁模型、评估报告、成本报告、运行手册"
    ],
    failureTests: ["检索库被注入恶意文档", "外部工单系统 500", "用户提问超出知识库范围", "上下文超长触发压缩"],
    extensions: ["多租户隔离", "长期记忆（用户偏好/历史问题）", "灰度发布与回滚"],
    evidence: "教学示例（自行设计）；技术依据为各模块引用的一手资料"
  },
  {
    id: "p4", title: "专项项目：浏览器数据同步 Agent", level: "专项（阶段 3）",
    goal: "当目标系统没有 API 时，用 Playwright 建立稳定的数据同步，并实践「浏览器操作」特有的失败处理与人工闸门。",
    flow: "定时/事件触发 → 登录态恢复（storageState）→ 导航与数据提取（自动等待）→ 结构化输出 → 写入内部系统 → 异常截图+通知",
    stack: ["Playwright（Python/TS）", "结构化输出", "通知渠道"],
    prerequisites: ["m-browser-auto", "m-data-mapping"],
    steps: [
      "评估目标站点：ToS 合规性、登录方式、反自动化强度",
      "实现登录态保存与复用；会话过期的检测与重登流程",
      "用面向用户定位器 + 自动等待实现提取；禁用固定 sleep",
      "失败处理：每步截图 + DOM 快照入 trace；连续失败停止并通知",
      "对「提交类」操作加人工确认闸门（本项目只读为主）"
    ],
    acceptance: [
      "连续运行 30 天无静默失败（失败必通知）",
      "一次真实故障能在 trace 支持下 15 分钟内定位",
      "无任何不可逆操作在无人确认下执行"
    ],
    failureTests: ["登录态过期", "页面改版导致定位失败", "目标站点限流"],
    extensions: ["迁移为 Playwright MCP 供 Agent 调用", "对比 API 化改造的成本收益"],
    evidence: "教学示例（自行设计）；工具依据 Playwright 官方文档"
  },
  {
    id: "p5", title: "专项项目：多 Agent 并行调研对照实验", level: "专项（阶段 6）",
    goal: "用同一任务在单 Agent 与多 Agent 两种架构间做对照实验，亲手复现「上下文切分性决定多 Agent 收益」的判断，并量化成本。",
    flow: "定义调研任务 A（可并行：多来源事实收集）与任务 B（强共享上下文：协作改一份文档）→ 分别用单 Agent 与编排者-工人实现 → 收集质量/成本/延迟数据 → 写结论",
    stack: ["OpenAI Agents SDK 或 LangGraph", "评估集（20 题）", "token 统计"],
    prerequisites: ["m-multi-agent", "m-context-eng", "m-eval", "m-cost"],
    steps: [
      "设计两个任务：A 可干净切分、B 不可切分；各准备 10 个测试样本",
      "实现单 Agent 基线（最强模型）",
      "实现编排者-工人版本（主代理 + N 个子代理），子代理只回传摘要",
      "跑对照实验：任务成功率、token、延迟、失败模式分布",
      "写实验报告：在什么条件下多 Agent 值得，代价是多少"
    ],
    acceptance: [
      "实验报告含两组数据与明确结论（而非「感觉」）",
      "能指出你实验中子代理上下文隔离的具体实现方式",
      "给出「我的下一个项目是否用多 Agent」的决策及理由"
    ],
    failureTests: ["子代理任务描述模糊导致的重复劳动", "主代理汇总时的信息丢失", "成本超预算"],
    extensions: ["加入引用 Agent（CitationAgent 模式）", "测试 effort scaling（子代理数量 vs 质量曲线）"],
    evidence: "教学示例（自行设计）；理论依据：Anthropic 多代理文章与 Cognition 反方文章"
  }
];

/* 架构选型指南 */
window.DATA.selection = [
  { question: "这个任务应该用规则、固定工作流还是 Agent？",
    options: [
      { choice: "规则 / 脚本", when: "步骤已知、输入结构化、无判断需求", pros: "最便宜、最可靠、最可测", cons: "无法处理例外与歧义" },
      { choice: "固定工作流（LLM 作为节点）", when: "步骤已知但某些步骤需要语言判断（分类/摘要/抽取）", pros: "路径可预测、单步可替换、易评估", cons: "例外处理靠人工枚举" },
      { choice: "Agent（模型主导循环）", when: "步数不可预知、路径依赖发现、需要动态工具选择", pros: "灵活、可处理开放任务", cons: "成本高、延迟高、错误会复合、调试难" },
      { choice: "人工", when: "错误代价高、判断需要责任主体、输入不可信", pros: "最终兜底", cons: "慢且贵" }
    ],
    basis: "Anthropic《Building effective agents》与 OpenAI《A Practical Guide to Building Agents》共识：从最简单方案开始，只在简单方案确实不够时升级。" },
  { question: "单 Agent 还是多 Agent？",
    options: [
      { choice: "单 Agent", when: "默认选项。上下文需要连续共享、任务强依赖", pros: "上下文完整、决策一致、成本低", cons: "受单窗口限制、难以并行" },
      { choice: "多 Agent（编排者-工人）", when: "任务可干净切分、广度优先、信息量超单窗口、工具异构", pros: "并行探索、上下文隔离、能力可扩展", cons: "token 约 15×对话（Anthropic 数据）、协调复杂、调试困难" },
      { choice: "多 Agent（ Supervisor / 协调者）", when: "角色边界清晰、需要专业化分工", pros: "模块化、可独立演进", cons: "上下文碎片化风险（Cognition 的警告）" }
    ],
    basis: "Anthropic 多代理研究系统（+90.2% 内部评测）与 Cognition《Don't Build Multi-Agents》的公开辩论；判据是「上下文能否干净切分」。" },
  { question: "无代码、低代码还是代码？",
    options: [
      { choice: "无代码（n8n/Make/Zapier）", when: "快速验证、标准化集成、团队无专职开发", pros: "上线快、可视化、托管连接器", cons: "复杂逻辑难表达、版本管理弱、单位执行成本、数据驻留受限" },
      { choice: "低代码（平台 + 代码节点）", when: "80% 标准化 + 20% 定制", pros: "平衡速度与控制", cons: "两套心智模型" },
      { choice: "代码（框架或裸 API）", when: "复杂状态、精细权限、需要测试与 CI、成本敏感", pros: "完全可控、可版本化、可测试", cons: "基础设施自建、周期长" }
    ],
    basis: "各平台官方定位文档 + 工程实践共识；迁移信号：复杂状态/精细权限/版本管理/单位成本。" },
  { question: "用 MCP、普通 API、Webhook 还是浏览器自动化？",
    options: [
      { choice: "普通 API", when: "目标系统有文档完善的 API，集成点少", pros: "直接、无中间层", cons: "每个工具各自适配" },
      { choice: "MCP", when: "Agent 需要动态使用多工具、希望工具生态可复用", pros: "一次接入全生态、能力协商标准化", cons: "协议学习成本、安全边界需显式管理" },
      { choice: "Webhook", when: "事件驱动、需要实时响应", pros: "实时、解耦", cons: "需验签去重、公网端点" },
      { choice: "浏览器自动化", when: "无 API 且合规允许", pros: "最后手段总能走通", cons: "脆弱、慢、ToS 风险" }
    ],
    basis: "MCP 现行规范（2026-07-28）与各模式官方文档；先 API 后 MCP 后浏览器的优先序。" },
  { question: "什么时候需要 RAG、长期记忆或外部状态存储？",
    options: [
      { choice: "RAG", when: "知识库大且更新频繁、答案需引用、需按权限过滤", pros: "知识可更新、可溯源", cons: "管线复杂、需持续评估" },
      { choice: "长上下文直塞", when: "数据量小且稳定、一次性任务", pros: "简单", cons: "成本与 context rot" },
      { choice: "长期记忆", when: "跨会话个性化、需要记住用户偏好/历史", pros: "体验连续性", cons: "写入治理与隐私合规成本" },
      { choice: "外部状态存储", when: "任务长、需断点恢复、需人工审批等待", pros: "可靠性与可控性", cons: "基础设施成本" }
    ],
    basis: "Anthropic 上下文工程与记忆相关文献；RAG/微调/长上下文的分工见 RAG 综述。" }
];

/* 双学习路径 */
window.DATA.paths = {
  A: {
    name: "路径 A：应用优先（Application-First）",
    idea: "先用可视化工具与现成框架跑通真实自动化，再补足原理。适合以业务结果为导向、或暂无深厚编程背景的学习者。",
    route: ["阶段 0（概念）", "阶段 1（n8n/Make 工作流 + 平台内 Agent）", "阶段 2（用框架做 Agent，暂不求底层）", "按项目需要选择阶段 3–5 的相关模块（API/Webhook/RAG 基础/人工审核）", "阶段 6 的安全与评估（不可跳过）", "阶段 7（综合项目）"],
    pros: ["快速产出可见成果，保持动力", "尽早接触真实集成与失败模式", "平台托管减少基础设施负担"],
    cons: ["容易停留在「平台功能」层，遇到天花板才补原理", "对成本模型与底层机制理解滞后", "迁移到代码时有重构成本"],
    fit: "运营/产品/业务分析师；希望 2–4 周内见到第一个可用自动化的学习者",
    handoff: "当出现以下信号时切入路径 B：需要复杂状态/精细权限/版本管理；单位执行成本超出预算；需要测试与 CI；平台限制导致方案变形。"
  },
  B: {
    name: "路径 B：技术深入（Technical Depth）",
    idea: "从裸 API 与最小实现理解机制，再进入框架与架构。以「可迁移的系统设计能力」为目标。",
    route: ["阶段 0（含编程基础补齐）", "阶段 1（裸 API 最小 Agent）", "阶段 2（循环/规划/框架抽象对照）", "阶段 3（API/OAuth/Webhook/MCP 规范级理解 + 自建 Server）", "阶段 4（上下文/记忆/RAG 原理与优化）", "阶段 5（持久执行/HITL/可观测性）", "阶段 6（多 Agent 论战/安全/评估/成本）", "阶段 7（架构选型 + 综合项目）"],
    pros: ["理解每层抽象，调试与选型有依据", "能自建与改造系统，不被平台绑定", "安全与可靠性意识内建于设计"],
    cons: ["前期反馈慢，可能陷入「学习」而不「产出」", "需要持续的基础设施投入", "容易过度工程"],
    fit: "工程师/技术负责人；以构建可维护生产系统为目标的学习者",
    handoff: "用路径 A 的工具做快速验证与原型：不要用代码重做 n8n 一天能验证完的事；两条路径在阶段 6 之后汇合。"
  },
  common: "两条路径共享：阶段 0 概念基础、阶段 6 的安全与评估底线、阶段 7 的综合项目验收。区别只在阶段 1–5 的进入顺序与抽象层级。"
};

/* 研究与质量说明 */
window.DATA.research = {
  coverage: "覆盖 15 个规定主题域（A–O）并补充前沿协议与生态动向；检索以英文为主，来源包括：官方文档与工程博客（Anthropic / OpenAI / Google / Microsoft / LangChain / LlamaIndex / n8n / Make / MCP 项目）、协议规范（MCP 2026-07-28、A2A v1.0）、标准文件（OWASP LLM Top 10 2025、NIST AI RMF 与 AI 600-1）、原始论文（arXiv，约 20 篇，其中多数已核对 ID/作者/发表信息）、开源项目（Agents SDK、LangGraph、ADK、goose、RAGAS、pgvector 等）。",
  sourceTypes: "官方一手资料优先；论文区分预印本与已发表（ReAct/Lost in the Middle/DPR/SWE-bench 等已标注发表venue）；厂商案例明确标注为自述；社区教程仅作线索入口并标注「待核验」。",
  prioritization: "模块排序由知识依赖决定：概念与 HTTP 基础先行；工具调用先于 Agent 架构；集成（API/Webhook/MCP）先于上下文与检索；可靠性与人工控制先于安全评估；多 Agent 放在单 Agent 与上下文工程之后（依赖对上下文切分的理解）。重要程度分三级：核心必修 / 建议掌握 / 进阶选修与参考。",
  gaps: "已知缺口：① 部分 arXiv 论文（MRKL/ToT/HuggingGPT/AutoGen/Judge/WebArena/OSWorld）仅凭领域知识收录，未逐条打开（标注「待核验」）；② LangSmith、Letta、Qdrant、Inngest、Restate、Zapier、freeCodeCamp 手册等 URL 未单独核验；③ 企业案例以厂商公开材料为主，缺乏独立审计数据，已在案例模块中声明证据分级；④ 本领域半年一次格局变化，引用版本截至 2026-10-19。",
  tested: "HTML 交付前执行：数据完整性脚本校验（前置依赖引用、资源 ID 引用、URL 格式、统计数字与实际内容一致）、JavaScript 语法检查、浏览器渲染与控制台检查（见交付说明）。所有「已核验」状态代表实际打开过页面；未打开的均如实标注。",
  principles: "不编造来源；不把设计示例包装成企业真实案例；厂商数字注明自述；技术结论尽量关联具体文档章节或论文。"
};
