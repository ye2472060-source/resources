/* 模块数据：阶段 0–2（基础认知 / 基础工作流与工具调用 / Agent 架构与规划） */
window.DATA.modules = [
  /* ================= 阶段 0 ================= */
  {
    id: "m-concepts", title: "概念辨析：AI、LLM、Agent 与工作流", en: "AI, LLM, Agent & Workflow Concepts",
    stage: "s0", domain: "d-found", importance: "核心必修", difficulty: 1,
    summary: "建立整个知识体系的概念坐标系。术语混乱是这个领域最常见的失败源头：同一个「Agent」在不同团队指代完全不同的系统。",
    objectives: [
      "能区分人工智能、机器学习、深度学习、大语言模型、生成式 AI 的包含关系",
      "能用 Anthropic 的工作流/Agent 二分法描述系统：预定义代码路径编排 vs 模型动态主导",
      "能解释传统自动化、规则工作流、LLM 工作流、Agent 四者的联系与区别"
    ],
    keyConcepts: [
      "工作流（Workflow）：LLM 与工具通过预定义代码路径被编排的系统；Agent：LLM 动态决定自己的过程与工具使用的系统",
      "增强型 LLM（Augmented LLM）：带检索、工具、记忆的 LLM，是 Agent 系统的基本构建块",
      "LLM 集成应用 ≠ Agent：单轮分类器、简单 chatbot 不是 Agent（OpenAI 指南的判据：是否用 LLM 管理工作流执行）",
      "术语注意：业界对 Agent 的定义并不统一，阅读任何资料先确认其定义"
    ],
    resources: ["r-ant-effective-agents", "r-oai-guide", "r-g-agents-whitepaper"],
    practice: [
      "用一张表列出你工作中 5 个重复流程，逐一标注：规则自动化 / LLM 工作流 / Agent / 不适合自动化，并写出理由",
      "找 3 个市面上的「AI Agent」产品页面，用 Anthropic 二分法判断它们实际是工作流还是 Agent"
    ],
    assessment: [
      "能向非技术同事解释：为什么「把 chatbot 接上工具」不等于 Agent",
      "能说出至少 3 个「不需要 Agent、用固定流程更好」的任务特征"
    ],
    mistakes: [
      "把「会调用工具的 LLM 应用」一律称为 Agent，导致选型时高估自主性",
      "认为 Agent 一定比工作流先进——Anthropic 的结论相反：从最简单的方案开始，只在必要时增加复杂度",
      "忽视厂商文档中的定义差异，把营销话术当作技术共识"
    ],
    next: ["m-llm-basics", "m-http-json"],
    related: ["m-when-not-agent", "m-agent-anatomy"]
  },
  {
    id: "m-llm-basics", title: "大语言模型工作机制及其对开发的影响", en: "How LLMs Work & What It Means for Builders",
    stage: "s0", domain: "d-found", importance: "核心必修", difficulty: 1,
    summary: "不需要懂训练细节，但必须理解「下一个 token 预测」这一核心机制如何影响应用设计：为什么需要结构化输出、为什么会幻觉、为什么上下文管理如此重要。",
    objectives: [
      "能用通俗语言解释 token、上下文窗口、采样温度、幻觉的成因",
      "理解「训练截止时间」与「知识更新」问题，以及它为什么导向 RAG 与工具调用",
      "理解思维链（CoT）与推理模型的基本思想及其成本含义"
    ],
    keyConcepts: [
      "Token：模型处理文本的基本单位；中英文与代码的 token 密度不同，直接影响成本估算",
      "上下文窗口：单次推理可看到的输入上限；窗口大 ≠ 可靠（见「Context Rot」研究）",
      "幻觉：模型生成统计上合理但事实上错误的内容；缓解手段是检索 grounding、工具验证与人工审核",
      "Chain-of-Thought：让模型生成中间推理步骤以提升复杂任务表现（Wei et al., 2022）",
      "推理/思考模型：以更多思考 token 换更高准确率，延迟与成本同步上升"
    ],
    resources: ["r-g-prompt-eng", "r-p-cot", "r-ant-context-eng"],
    practice: [
      "用任一模型 API 做对照实验：同一任务，temperature=0 与 temperature=0.8 各跑 10 次，统计输出差异",
      "让模型回答一个训练截止时间之后的问题，观察它「不知道」时的表现（拒答 / 编造 / 含糊）",
      "用 tokenizer 工具对比中英文同一句话的 token 数，估算一次调用的成本量级"
    ],
    assessment: [
      "能解释为什么「把整本手册塞进上下文」通常不是好方案",
      "能向团队说明：提高准确率的三条路径（换模型 / 加思考 / 加检索与工具）各自的代价"
    ],
    mistakes: [
      "把温度参数当成「创造力旋钮」随意调整，忽视其对任务可重复性的破坏",
      "认为上下文窗口越大越好——窗口是预算不是仓库（Context Rot：18 个模型上输入变长性能非均匀退化）",
      "把模型输出当作事实来源，不做 grounding 与校验"
    ],
    next: ["m-prompt-io", "m-context-eng"],
    related: ["m-concepts", "m-rag-basics"]
  },
  {
    id: "m-prompt-io", title: "Prompt、上下文与结构化输出", en: "Prompt, Context & Structured Output",
    stage: "s0", domain: "d-found", importance: "核心必修", difficulty: 1,
    summary: "Prompt 是与模型协作的接口；结构化输出（JSON Schema / 约束解码）是让模型可靠接入软件系统的关键机制，也是工具调用的基础。",
    objectives: [
      "掌握系统提示词的设计原则：具体、分层、给边界、可测试",
      "理解 JSON Schema 约束的结构化输出如何消除「解析模型自由文本」的脆弱性",
      "理解提示词工程与上下文工程的关系：前者写指令，后者管理整个推理时进入模型的 token 集合"
    ],
    keyConcepts: [
      "系统提示词「合适的高度」：足够具体以引导行为，又不至于退化成硬编码逻辑（Anthropic 上下文工程）",
      "结构化输出：用 schema 约束输出格式，让下游代码获得可预测字段",
      "Few-shot 示例：少量示例对行为的影响通常大于长篇指令；示例要典型而非穷举边角",
      "提示注入的种子：用户输入与指令在同一个上下文里混合，是本模块就要埋下的安全意识"
    ],
    resources: ["r-g-prompt-eng", "r-ant-context-eng", "r-ant-tools"],
    practice: [
      "为「发票信息提取」设计系统提示词 + JSON Schema，用 20 张真实/构造发票测试解析成功率",
      "对比：自由文本输出让代码正则解析 vs schema 约束输出，统计两者失败率差异"
    ],
    assessment: [
      "能写出一个带明确角色、边界情况说明与输出格式定义的提示词，并通过 20+ 样本测试",
      "能解释为什么结构化输出是「工具调用」的前提"
    ],
    mistakes: [
      "把密钥、内部 URL、敏感业务逻辑写进系统提示词（系统提示词应被视为可能泄露）",
      "堆叠大量边角案例把提示词变成维护噩梦——优先用工具、检索与代码解决问题",
      "只测 happy path；边界输入（空值、超长、多语言）才决定生产可用性"
    ],
    next: ["m-tool-calling", "m-llm-basics"],
    related: ["m-tool-calling", "m-security"]
  },
  {
    id: "m-http-json", title: "HTTP、JSON 与 API 基础", en: "HTTP, JSON & API Basics",
    stage: "s0", domain: "d-found", importance: "核心必修", difficulty: 1,
    summary: "自动化的世界由 HTTP 请求构成。本模块建立后续所有集成知识的最小协议基础，不要求网络工程背景。",
    objectives: [
      "理解请求/响应模型：方法、状态码、头部、请求体",
      "能读懂并手写一个带认证头的 JSON API 调用",
      "理解同步调用与异步响应的区别，以及轮询的基本形态"
    ],
    keyConcepts: [
      "HTTP 方法语义：GET 读取 / POST 创建 / PUT-PATCH 更新 / DELETE 删除",
      "状态码族：2xx 成功 / 3xx 重定向 / 4xx 客户端错误 / 5xx 服务端错误（重试策略的分界）",
      "JSON：嵌套对象、数组、类型；模型结构化输出的事实标准载体",
      "认证头：Authorization: Bearer <token> 与 API Key 头的常见形态",
      "幂等性直觉：重复发送同一请求，结果是否相同（GET/PUT 通常幂等，POST 创建通常不幂等）"
    ],
    resources: ["r-mdn-http", "r-stripe-webhooks"],
    practice: [
      "用 curl 或 Postman 对一个公开 API（如 GitHub API）完成：带 token 的 GET、分页遍历、错误码观察",
      "用 Python requests 或 JS fetch 写一个 15 行脚本：调用 LLM API 并打印 JSON 响应中的指定字段"
    ],
    assessment: [
      "能看懂任意 REST API 文档并写出第一个成功调用",
      "能解释 401 / 403 / 429 / 500 分别意味着什么、各自应该怎么处理"
    ],
    mistakes: [
      "把 4xx 与 5xx 用同一策略处理——429 应该退避重试，400 应该修请求",
      "忽视速率限制，把「批量循环调用」写成并发风暴",
      "在 URL 或日志里泄露 API Key"
    ],
    next: ["m-async", "m-api-integration", "m-tool-calling"],
    related: ["m-api-integration", "m-webhooks"]
  },
  {
    id: "m-async", title: "同步、异步与事件驱动", en: "Sync, Async & Event-Driven",
    stage: "s0", domain: "d-found", importance: "建议掌握", difficulty: 1,
    summary: "理解「调用-等待」与「发布-订阅」两种世界观的差异，是理解 Webhook、任务队列与长任务编排的前提。",
    objectives: [
      "区分同步请求、异步任务、回调与轮询",
      "理解事件驱动架构中「生产者-消费者」的解耦价值",
      "理解为什么长任务不能放在同步请求里"
    ],
    keyConcepts: [
      "同步：调用方阻塞等待结果，适合秒级完成的短任务",
      "异步：提交任务后获得任务 ID，通过轮询或回调获取结果",
      "事件驱动：生产者发布事件，消费者响应；双方不直接依赖",
      "任务队列：缓冲峰值、失败重试、并发控制的基础设施",
      "超时层级：客户端超时、网关超时、服务端超时必须配套设计"
    ],
    resources: ["r-temporal-ai", "r-n8n-docs-flow"],
    practice: [
      "用 n8n 或代码实现：表单提交 → 入队 → 后台处理 → 邮件通知，观察同步与异步两种触发方式的差异",
      "画图说明你所在业务中一个「长任务」如果用同步请求会发生什么"
    ],
    assessment: [
      "能解释：为什么「点击按钮后等 3 分钟出报告」的流程必须异步化",
      "能说出队列在自动化系统中的三个具体作用"
    ],
    mistakes: [
      "把所有流程都做成同步 HTTP，网关一超时全链路失败",
      "把「异步」当作免失败金牌——异步只解耦时间，不解耦正确性",
      "轮询间隔设计不当：太频浪费配额，太疏用户体验差"
    ],
    next: ["m-webhooks", "m-automation-101", "m-reliability"],
    related: ["m-webhooks", "m-reliability"]
  },
  {
    id: "m-coding-basics", title: "编程基础与代码/低代码/无代码路线", en: "Coding Basics & No-Code / Low-Code / Code Routes",
    stage: "s0", domain: "d-found", importance: "核心必修", difficulty: 1,
    summary: "三条路线不是高低关系而是适用场景关系。本模块帮助你确定自己的起点，并说明每条路线需要补齐的技术理解。",
    objectives: [
      "确定个人起点：无代码先行（路径 A）还是代码优先（路径 B），以及中途如何切换",
      "掌握最小编程子集：变量、函数、条件、循环、JSON 操作、HTTP 调用",
      "理解无代码平台的能力边界：什么时候会被「天花板」挡住"
    ],
    keyConcepts: [
      "最小必要编程：能用 Python 或 JavaScript 读写 JSON、调 HTTP、处理错误即可开始",
      "无代码平台（n8n / Make / Zapier）：可视化编排、托管连接器、快速验证；边界在复杂逻辑、版本管理与单位执行成本",
      "低代码：可视化 + 代码节点混合，是无代码到代码的过渡带",
      "代码路线：完全可控、可测试、可版本化；代价是基础设施自建",
      "共同点：三条路线共享同一套核心概念（触发、动作、状态、错误处理），差异在抽象层级"
    ],
    resources: ["r-n8n-docs-flow", "r-make-ai-agents", "r-lc-academy"],
    practice: [
      "用 n8n（自托管或云试用）搭建：RSS 更新 → 过滤 → 写入 Google Sheet，全程不写代码",
      "用 20 行 Python 实现同一流程，对比两者在「失败重试」上的实现差异"
    ],
    assessment: [
      "能说出你的场景选无代码还是代码的三个判断依据",
      "能读懂任一新框架的 quickstart 并跑通第一个示例"
    ],
    mistakes: [
      "把无代码当成「不需要技术理解」——权限、错误处理、数据结构一样都逃不掉",
      "一开始就追求「完美架构」而不先跑通最小闭环",
      "在无代码平台里硬塞复杂业务逻辑，直到无法维护才迁移"
    ],
    next: ["m-nocode", "m-automation-101"],
    related: ["m-nocode", "m-arch-selection"]
  },

  /* ================= 阶段 1 ================= */
  {
    id: "m-automation-101", title: "自动化与工作流基础", en: "Automation & Workflow Fundamentals",
    stage: "s1", domain: "d-flow", importance: "核心必修", difficulty: 1,
    summary: "把「自动化」拆成可组合的原语：触发、条件、动作、循环、并行、状态。这些概念在所有平台（n8n、代码、编排框架）通用。",
    objectives: [
      "掌握工作流的核心原语与控制结构",
      "理解 DAG 与状态机两种建模方式的适用场景",
      "能设计一个包含分支与异常路径的流程，而非只有 happy path"
    ],
    keyConcepts: [
      "触发器类型：定时（cron）、事件（Webhook）、轮询、手动",
      "控制结构：顺序、并行（fan-out/fan-in）、条件分支、循环、动态路由",
      "DAG：无环有向图，适合「步骤已知」的流程；Agent 循环是有环的——这是两者本质区别",
      "状态机：显式状态 + 转移条件，适合长生命周期业务对象（订单、审批）",
      "短任务 vs 长任务：持续时间决定同步/异步与持久化策略"
    ],
    resources: ["r-n8n-docs-flow", "r-temporal-ai", "r-ant-effective-agents"],
    practice: [
      "为一个真实流程（如「新员工入职」）画流程图：标出每个步骤的负责人/系统、失败分支、人工节点",
      "用 n8n 或代码实现该流程的最小版本（至少 3 个步骤 + 1 个分支）"
    ],
    assessment: [
      "能画出含异常路径的流程图，并指出哪一步最需要幂等设计",
      "能解释「为什么审批流适合状态机而不适合纯 DAG」"
    ],
    mistakes: [
      "只画 happy path；生产环境的成本 80% 花在异常路径",
      "把「并行」当作免费加速——并行引入聚合、竞态与成本乘数",
      "用 DAG 工具硬套需要循环与反思的任务"
    ],
    next: ["m-nocode", "m-reliability", "m-first-agent"],
    related: ["m-nocode", "m-hitl"]
  },
  {
    id: "m-nocode", title: "无代码/低代码平台：n8n、Make、Zapier", en: "No-Code / Low-Code Platforms",
    stage: "s1", domain: "d-flow", importance: "核心必修", difficulty: 1,
    summary: "以官方文档为准，理解三大类平台的定位差异：自托管可控性、可视化透明度、生态规模。重点不在功能清单对比，而在选型逻辑。",
    objectives: [
      "说清 n8n / Make / Zapier 的定位、优点与适用情境（基于官方资料）",
      "理解平台内置 AI Agent 能力的共性与差异（n8n 的一等 Agent、Make 的 Reasoning 面板）",
      "建立「平台能做什么/不能做什么」的边界感，知道何时必须迁往代码"
    ],
    keyConcepts: [
      "n8n：开源可自托管（fair-code 许可证）、500+ 集成、Agent 已成为一等公民（草稿/发布版本管理、会话、工具审批、MCP 管理）",
      "Make：可视化优先，3000+ 应用，AI Agents 内置 Reasoning 面板逐步展示决策过程，Library of Agents 模板",
      "Zapier：最大规模的 SaaS 连接生态，适合「轻量、标准化、快速打通」的场景",
      "共同模式：触发器 + 动作 + 条件；AI 节点把「判断」外包给模型",
      "边界：复杂状态、精细权限、版本管理、单位执行成本、数据驻留——通常是迁往代码的四个信号"
    ],
    resources: ["r-n8n-docs-agents", "r-make-ai-agents", "r-make-blog-agents", "r-zapier-home"],
    practice: [
      "在 n8n 中用 AI Agent 节点 + 2 个工具（如 Google Sheets + HTTP）搭建一个「线索收集与打分」流程",
      "对比实验：同一流程分别用平台可视化节点与代码节点实现，记录搭建时间与可测试性差异"
    ],
    assessment: [
      "能为给定场景（数据敏感度、并发量、逻辑复杂度）选出平台并论证",
      "能指出你搭建的流程中三个可能的失败点及对应的平台内处理方式"
    ],
    mistakes: [
      "用平台「执行次数计费」模型跑高频循环，成本失控",
      "把凭证散落在各个节点而不做集中管理",
      "忽视自托管与云托管在数据合规上的差异"
    ],
    next: ["m-first-agent", "m-api-integration", "m-webhooks"],
    related: ["m-automation-101", "m-arch-selection"]
  },
  {
    id: "m-tool-calling", title: "工具调用与结构化输出", en: "Tool Calling & Structured Output",
    stage: "s1", domain: "d-agent", importance: "核心必修", difficulty: 2,
    summary: "工具调用是 Agent 与真实世界交互的唯一通道。理解「模型生成调用指令」与「系统真实执行」的边界，是安全与可靠性的第一课。",
    objectives: [
      "掌握 Function Calling / Tool Calling 的完整链路：定义 → 模型决策 → 参数解析 → 执行 → 结果回传",
      "理解工具描述（docstring）就是 LLM 的「用户手册」",
      "能设计参数 Schema、校验与错误回传机制"
    ],
    keyConcepts: [
      "工具定义：名称 + 描述 + 参数 Schema；描述质量直接决定调用正确率",
      "模型只生成「调用意图」，真正执行的是你的代码——这个边界是权限设计的基础",
      "结果回传：工具结果作为新消息进入上下文，模型基于观察继续推理（ReAct 循环）",
      "错误处理：工具失败要把错误信息（而非静默成功）回传给模型，让它能自我纠正",
      "并行工具调用：模型可一次发起多个独立调用，显著降低延迟",
      "工具集设计：最小、不重叠、自包含；臃肿工具集制造歧义决策点（Anthropic 工具设计指南）"
    ],
    resources: ["r-ant-tools", "r-oai-agents-sdk", "r-p-toolformer", "r-p-react"],
    practice: [
      "不用框架，用原生 API 实现：给模型 3 个工具（计算器、搜索、发邮件），跑通「提问 → 调用 → 观察 → 回答」循环",
      "故意写一个模糊的工具描述，观察模型误用；再改写描述，量化误用率变化"
    ],
    assessment: [
      "能解释：为什么「删除数据库」这种工具不能只靠提示词约束",
      "能给出一个工具设计的完整清单：名称、描述、参数、错误格式、权限标注"
    ],
    mistakes: [
      "把用户输入直接透传给工具参数（注入直达执行层）",
      "工具返回整个大对象，撑爆上下文——应裁剪为高信号字段",
      "给模型过多重叠工具，选择准确率反而下降"
    ],
    next: ["m-first-agent", "m-api-integration", "m-mcp"],
    related: ["m-prompt-io", "m-security"]
  },
  {
    id: "m-first-agent", title: "第一个 Agent：最小执行循环", en: "Your First Agent: The Minimal Loop",
    stage: "s1", domain: "d-agent", importance: "核心必修", difficulty: 2,
    summary: "用几十行代码（或可视化工具）实现 Agent 的本质：LLM 在循环中基于环境反馈决定下一步。先不用框架——框架只是这个循环的产品化。",
    objectives: [
      "不依赖框架实现：目标 + 工具集 + 循环 + 终止条件的完整 Agent",
      "理解终止条件（最大步数、目标达成、人工中断）为什么必须存在",
      "观察并记录一次真实的失败：工具报错后 Agent 是否恢复"
    ],
    keyConcepts: [
      "Agent 循环：while(未终止){ 模型决策 → 执行动作 → 观察结果 → 更新上下文 }",
      "终止条件：最大迭代步数、预算上限、完成信号、人工停止——缺一即失控",
      "环境反馈（ground truth）：每步从工具/代码执行获得真实结果，而非模型自我想象",
      "错误恢复：把工具错误回传上下文，让模型换路径重试",
      "Claude Code 式实践：把重复劳动写成可复用脚本，Agent 负责编排（Anthropic 最佳实践）"
    ],
    resources: ["r-ant-claude-code-best", "r-ant-effective-agents", "r-oai-agents-sdk", "r-freecodecamp-handbook"],
    practice: [
      "构建「研究小助手」：给定问题，自主调用搜索/网页读取工具 3–5 次，输出带来源的摘要（原生 API 实现，不引入框架）",
      "故障注入：把其中一个工具改为 50% 概率失败，观察 Agent 行为并记录恢复策略"
    ],
    assessment: [
      "能画出你的 Agent 循环图，并指出每一处的失败模式与对应保护",
      "能解释：为什么「最大步数」是安全机制而不是功能限制"
    ],
    mistakes: [
      "无终止条件的循环——最经典的线上事故形态",
      "把中间思考过程当成交付物，忽视最终产出的结构化",
      "第一次失败就加框架——先理解裸循环，再理解框架封装了什么"
    ],
    next: ["m-agent-anatomy", "m-loop"],
    related: ["m-tool-calling", "m-reliability"]
  },

  /* ================= 阶段 2 ================= */
  {
    id: "m-agent-anatomy", title: "Agent 组成：模型、指令、工具、状态与环境", en: "Agent Anatomy",
    stage: "s2", domain: "d-agent", importance: "核心必修", difficulty: 2,
    summary: "OpenAI 实践指南把 Agent 拆为模型、工具、指令三要素；加入状态与环境后，构成分析任何 Agent 系统的通用框架。",
    objectives: [
      "掌握四要素框架并能用它拆解任意 Agent 产品",
      "理解状态（会话/任务/长期）与环境的区别",
      "理解「模型选择要按任务分层」的成本/质量逻辑"
    ],
    keyConcepts: [
      "模型（Model）：不是越强越好——按任务复杂度分层选型，先用最强模型建基线再降级测试",
      "指令（Instructions）：角色、边界、工具使用规则、输出契约；相当于「员工手册」",
      "工具（Tools）：上下文获取（读）与动作执行（写）两类；Agent 本身也可以成为其他 Agent 的工具",
      "状态（State）：会话状态、任务状态、持久状态——决定「重启后还记得什么」",
      "环境（Environment）：Agent 可触及的真实系统边界（API、文件、浏览器、数据库）"
    ],
    resources: ["r-oai-guide", "r-ant-effective-agents", "r-g-agents-whitepaper"],
    practice: [
      "选一个市面 Agent 产品（如 Claude Code、Devin、n8n Agent），用四要素框架写出拆解报告",
      "为你自己的 Agent 写一份「员工手册」：目标、可用工具及使用规则、禁止事项、升级路径"
    ],
    assessment: [
      "能指出任意 Agent 系统中「状态存放在哪、环境边界在哪」",
      "能解释「按任务分层选模型」如何在一个流程里落地"
    ],
    mistakes: [
      "所有任务都用最强模型——成本爆炸且延迟高",
      "指令里堆满规则却不给优先级，冲突时模型行为不可预测",
      "把临时会话状态当长期记忆用，进程一丢全忘"
    ],
    next: ["m-loop", "m-planning"],
    related: ["m-first-agent", "m-frameworks"]
  },
  {
    id: "m-loop", title: "执行循环：决策、观察、反馈与终止", en: "The Agent Loop",
    stage: "s2", domain: "d-agent", importance: "核心必修", difficulty: 2,
    summary: "深入 ReAct 范式：推理与行动交替、从环境获取 ground truth、带停止条件。这是所有 Agent 框架的共同内核。",
    objectives: [
      "掌握 ReAct 循环的机制与「为什么有效」",
      "理解观察（observation）质量对循环稳定性的决定性影响",
      "能设计循环内的失败检测与升级路径"
    ],
    keyConcepts: [
      "ReAct（Yao et al., ICLR 2023）：推理轨迹帮助诱导/跟踪/修正计划，行动从外部获取信息，二者交替",
      "观察即压缩：工具结果应裁剪为高信号信息再进入上下文",
      "反思与迭代：Reflexion 用语言化反馈替代权重更新，在情节记忆缓冲上改进后续决策",
      "终止条件三件套：步数上限、预算上限、显式完成信号",
      "循环失控的形态：重复同一动作、无进展空转、目标漂移"
    ],
    resources: ["r-p-react", "r-p-reflexion", "r-ant-multi-agent"],
    practice: [
      "在你的最小 Agent 中加入：每步后自检「是否离目标更近」，连续 3 步无进展则强制换策略或停止",
      "记录 20 次运行的轨迹，统计：平均步数、失败步位置、最常见的失败模式"
    ],
    assessment: [
      "能解释 ReAct 为什么比「一次性规划再执行」更适合开放任务",
      "能给出你的循环中「无进展检测」的具体实现"
    ],
    mistakes: [
      "把整段网页原文塞回上下文而不是提取结构化观察",
      "忽视「模型以为完成了但实际没完成」——完成判定要用代码校验而非模型自述",
      "循环内无预算概念，一个任务烧掉一天配额"
    ],
    next: ["m-planning", "m-cost"],
    related: ["m-first-agent", "m-agent-anatomy"]
  },
  {
    id: "m-planning", title: "任务分解与规划", en: "Task Decomposition & Planning",
    stage: "s2", domain: "d-agent", importance: "核心必修", difficulty: 2,
    summary: "从「先规划后执行」到「边执行边规划」的谱系；任务分解的质量决定并行化的上限。",
    objectives: [
      "掌握任务分解方法与依赖分析",
      "理解规划模式谱系及其适用场景",
      "能设计分解质量检查（覆盖度、重叠度、可验证性）"
    ],
    keyConcepts: [
      "分解模式：先规划后执行（Plan-and-Execute）/ 边执行边规划（ReAct 式动态）/ 混合",
      "依赖分析：顺序、并行、条件分支、循环、动态路由——分解结果的本质是一张执行图",
      "规划者-执行者分离：规划用强模型，执行可用小模型，成本与质量可分层（LangGraph 等框架的核心思路）",
      "分解失败的典型：粒度太粗（子任务仍不可执行）、粒度太细（协调成本超过收益）、边界重叠",
      "让模型显式输出计划（可审查、可中断、可复用），而非隐式在思考里完成"
    ],
    resources: ["r-ant-effective-agents", "r-p-tot", "r-p-mrkl"],
    practice: [
      "给 Agent 一个复杂任务（如「整理一份竞品调研报告」），对比：直接执行 vs 先输出计划再执行，比较质量与成本",
      "审查模型生成的计划：找出粒度不当与依赖错误，设计让模型自检计划的提示词"
    ],
    assessment: [
      "能为任意任务设计「计划 schema」：步骤、工具、依赖、验收标准、失败回退",
      "能解释为什么编码类任务通常不适合激进并行分解（Cognition 的论点）"
    ],
    mistakes: [
      "把计划当契约——环境变化时计划必须可修订",
      "分解出「伪独立」任务：看似并行实则共享隐藏前提",
      "只规划不验证：计划输出后没有任何机械化检查"
    ],
    next: ["m-multi-agent", "m-frameworks"],
    related: ["m-loop", "m-multi-agent"]
  },
  {
    id: "m-frameworks", title: "Agent 框架横评与抽象层级", en: "Agent Frameworks & Abstraction Levels",
    stage: "s2", domain: "d-agent", importance: "建议掌握", difficulty: 2,
    summary: "框架是循环的产品化，差异在抽象层级与控制权分配。目标不是选「最好的框架」，而是理解每个框架封装了什么、隐藏了什么。",
    objectives: [
      "建立主要框架的定位地图（按官方文档与发布说明）",
      "理解抽象层级的权衡：封装越多，上手越快、调试越难",
      "能把框架概念翻译回裸循环，避免「框架黑箱恐惧」"
    ],
    keyConcepts: [
      "OpenAI Agents SDK（Python/TS）：少量原语（Agent/Tool/Handoff/Guardrail/Session/Tracing），Swarm 的生产级继任者",
      "LangGraph 1.0（2025-10）：图结构状态机 + 持久执行 + HITL + 检查点；适合长运行、有状态、需人工监督的流程",
      "Google ADK：多模型、多语言，协作模式（chat/task/single_turn）与上下文管理是亮点",
      "Microsoft Agent Framework：Semantic Kernel + AutoGen 的合并继任者，内置顺序/并发/交接/群聊/Magentic 编排，声明式 YAML 工作流 1.0",
      "LlamaIndex：数据与 RAG 为中心，Workflows 事件驱动；CrewAI：角色化团队隐喻",
      "选择逻辑：先裸 API 理解循环，再按「控制粒度 / 持久化 / HITL / 生态」选框架；Anthropic 建议：能不用框架就不用，用就要读懂底层"
    ],
    resources: ["r-oai-agents-sdk", "r-lc-langgraph", "r-g-adk", "r-ms-maf", "r-li-framework", "r-lc-1dot0"],
    practice: [
      "用两个框架实现同一个「三工具研究 Agent」，对比：代码量、可观测性、HITL 支持、持久化方式",
      "选一个框架，找到它的「agent loop」源码位置，画出它与你裸实现的映射关系"
    ],
    assessment: [
      "能回答：什么场景应该用 LangGraph 而非 Agents SDK（或反之），并给出两条以上的判断依据",
      "能说明你所用框架的持久化机制与失败恢复语义"
    ],
    mistakes: [
      "框架崇拜：把「用了某框架」当作架构设计",
      "忽视框架版本与许可变化（如 OpenAI Agent Builder 已于 2026-11-30 停止服务，官方引导迁移到 Agents SDK）",
      "在框架里堆抽象，直到无法调试——Anthropic 的忠告：不理解底层代码是常见错误源"
    ],
    next: ["m-when-not-agent", "m-api-integration"],
    related: ["m-agent-anatomy", "m-arch-selection"]
  },
  {
    id: "m-when-not-agent", title: "何时不应该使用 Agent", en: "When NOT to Use Agents",
    stage: "s2", domain: "d-agent", importance: "核心必修", difficulty: 2,
    summary: "选型思维比工具知识更稀缺。Anthropic 与 OpenAI 的指南给出同一结论：从最简单的方案开始，只在简单方案确实不够时才升级。",
    objectives: [
      "掌握「工作流 vs Agent」以及「不建 Agent 系统」的决策框架",
      "能用「步骤可预测性 × 错误代价 × 数据形态」三维度评估任务",
      "理解 Agentic 系统用延迟与成本换任务表现的权衡"
    ],
    keyConcepts: [
      "Agent 的甜蜜区：开放式问题、步数不可预知、路径无法硬编码、需要模型驱动决策（Anthropic）",
      "不适合的典型：步骤固定的批处理、强合规要求的计算、延迟敏感的交互、错误代价高的写入操作",
      "OpenAI 的三个信号：复杂决策 / 难以维护的规则系统 / 重度非结构化数据",
      "先优化单次 LLM 调用（检索 + 示例），不够再上多步，最后才考虑 Agent",
      "反模式：为了用 Agent 而用 Agent——把 if-else 能做的事交给概率系统"
    ],
    resources: ["r-ant-effective-agents", "r-oai-guide", "r-cognition-multiagent"],
    practice: [
      "列出你所在团队 10 个候选流程，用决策树逐一判定：规则 / 工作流 / 单 Agent / 多 Agent / 人工",
      "把一个「原本想用 Agent」的任务改写为固定工作流，对比成本与可靠性"
    ],
    assessment: [
      "能对新需求在 10 分钟内给出选型建议与理由",
      "能说出三个「看起来该用 Agent 其实不该」的真实模式"
    ],
    mistakes: [
      "把「不确定性」当作 Agent 的许可证——不确定 + 高代价 = 人工审核优先",
      "忽视延迟：Agent 循环的累积延迟常常超出业务容忍",
      "用 Demo 效果代替生产评估：Demo 里 90 分，生产里可能 60 分"
    ],
    next: ["m-multi-agent", "m-arch-selection"],
    related: ["m-concepts", "m-multi-agent"]
  }
];
