/* 模块数据：阶段 3–5（集成 / 上下文记忆检索 / 可靠性与人工控制） */
window.DATA.modules.push(
  /* ================= 阶段 3 ================= */
  {
    id: "m-api-integration", title: "REST API 深入：认证、分页、限流与错误处理", en: "REST APIs: Auth, Pagination, Rate Limits & Errors",
    stage: "s3", domain: "d-flow", importance: "核心必修", difficulty: 2,
    summary: "自动化的绝大部分工作是「把一个系统的数据可靠地搬到另一个系统」。本模块覆盖生产级集成的全部核心问题。",
    objectives: [
      "掌握主流认证机制：API Key、OAuth 2.0、访问令牌与凭证管理",
      "掌握分页、限流、超时与错误恢复的工程处理",
      "能设计凭证的存储、轮换与最小暴露方案"
    ],
    keyConcepts: [
      "OAuth 2.0 授权码流：客户端不接触用户密码，获得受限访问令牌；令牌有作用域与有效期",
      "凭证管理：环境变量/密钥管理服务，禁止硬编码与入日志；轮换与撤销预案",
      "分页模式：offset/limit、cursor、token 续传——大数据量必须用 cursor",
      "限流与退避：429 + Retry-After；指数退避 + 抖动；尊重配额就是尊重可用性",
      "错误分类：可重试（5xx/429/网络）vs 不可重试（4xx 语义错误）——重试不可重试错误是常见事故源",
      "MCP 生态中的认证趋势：2026-07-28 规范强化授权（RFC 9207 issuer 校验、从 DCR 转向客户端元数据文档 CIMD）"
    ],
    resources: ["r-mdn-http", "r-stripe-webhooks", "r-mcp-spec"],
    practice: [
      "接一个需要 OAuth 的真实 API（如 Google Sheets、Notion、GitHub），完成授权 → 调用 → 刷新令牌全流程",
      "为一个第三方 API 编写封装：统一错误类型、退避重试、分页抽象、超时配置"
    ],
    assessment: [
      "能解释 OAuth 2.0 中「授权码」「访问令牌」「刷新令牌」各自的角色",
      "你的封装在「对方 500 + 间歇 429 + 慢响应」组合故障下仍能完成批量同步"
    ],
    mistakes: [
      "把 refresh token 当永久凭证用，不处理过期与撤销",
      "并发调用无视限流，触发封禁",
      "错误信息原样透传给最终用户（暴露内部结构）"
    ],
    next: ["m-webhooks", "m-data-mapping"],
    related: ["m-http-json", "m-mcp"]
  },
  {
    id: "m-webhooks", title: "Webhook 与事件驱动集成", en: "Webhooks & Event-Driven Integration",
    stage: "s3", domain: "d-flow", importance: "核心必修", difficulty: 2,
    summary: "Webhook 是「系统主动通知你」的机制，是把轮询转为实时的关键；签名验证是它的安全底线。",
    objectives: [
      "掌握 Webhook 的完整链路：注册 → 推送 → 验签 → 去重 → 异步处理 → 确认",
      "理解签名验证的原理与实现（以 Stripe 等官方文档为参考）",
      "能设计重试、幂等与乱序处理方案"
    ],
    keyConcepts: [
      "验签：用共享密钥计算 HMAC 签名并比对，防止伪造推送（Stripe 官方文档为标准参考）",
      "幂等键：用事件 ID 去重，防止重复推送导致重复执行（如重复扣款）",
      "快速确认 vs 实际处理：先返回 200，重活入队列——避免推送方超时重推",
      "重试语义：推送方通常指数退避重试；你的端点必须能安全接收重复事件",
      "安全风险：未验签的 Webhook 等于公开 POST 入口；重放攻击用时间戳+nonce 防御",
      "Webhook vs 轮询：实时性与复杂度权衡；低频小数据量轮询更稳"
    ],
    resources: ["r-stripe-webhooks", "r-svix-webhooks", "r-n8n-docs-flow"],
    practice: [
      "实现一个带 HMAC 验签的 Webhook 接收端：验签失败拒绝、重复事件去重、处理失败入死信队列",
      "用 n8n Webhook 触发器复现同一流程，对比代码与平台的实现差异"
    ],
    assessment: [
      "能解释：为什么不验签的 Webhook 比不设防的 API 更危险",
      "同一事件推送 3 次，你的系统最终效果与推送 1 次完全一致"
    ],
    mistakes: [
      "在 Webhook 处理器里直接执行业务副作用（应队列化）",
      "只验签不防重放",
      "端点公网暴露无速率限制，被刷爆"
    ],
    next: ["m-mcp", "m-reliability"],
    related: ["m-async", "m-api-integration"]
  },
  {
    id: "m-mcp", title: "MCP 协议：模型上下文协议", en: "Model Context Protocol (MCP)",
    stage: "s3", domain: "d-flow", importance: "核心必修", difficulty: 2,
    summary: "MCP 是连接 Agent 与工具/数据的开放标准（Anthropic 2024 年底开源，现由 Linux Foundation 旗下 Agentic AI Foundation 治理）。当前规范版本为 2026-07-28，核心已转为无状态请求/响应模型。",
    objectives: [
      "掌握 MCP 解决什么问题：用一套协议替代 N×M 的自定义工具适配器",
      "掌握 Host / Client / Server 角色与 Tools / Resources / Prompts 三大原语",
      "理解 2026-07-28 规范的关键变化：无状态核心、MRTR、头部路由、扩展框架、授权强化"
    ],
    keyConcepts: [
      "架构：Host（LLM 应用）内含 Client 连接器，Client 连接提供能力的 Server；类比 LSP 与语言生态的关系",
      "三大原语：Tools（模型可执行的函数）、Resources（可读取的上下文数据）、Prompts（模板化工作流）",
      "传输：Streamable HTTP（当前主流，方法/工具名走 Mcp-Method/Mcp-Name 头）；早期 stdio 用于本地进程",
      "2026-07-28 变化：取消 initialize 握手与协议级会话，每请求自描述；server/discover 可选发现；Tasks / MCP Apps / Skills 扩展框架；12 个月最短弃用窗口",
      "与 Function Calling 的关系：Function Calling 是模型能力，MCP 是工具交付协议——MCP Server 的工具最终仍通过模型的 tool calling 被调用",
      "安全原则（规范原文）：用户同意与控制、数据隐私、工具安全——工具描述本身应视为不可信输入"
    ],
    resources: ["r-mcp-spec", "r-mcp-release-blog", "r-ant-code-exec-mcp", "r-ant-effective-agents"],
    practice: [
      "用官方 SDK 写一个最小 MCP Server（1 个 Tool + 1 个 Resource），分别用本地与远程方式接入 Claude Desktop 或另一 MCP 客户端",
      "读规范中 Security and Trust & Safety 一节，列出 5 条你在自建 Server 中落实的控制"
    ],
    assessment: [
      "能画出「Host → Client → Server」关系图并说明工具调用的完整消息流",
      "能解释 2026-07-28 无状态化对部署架构的影响（负载均衡、会话外置）"
    ],
    mistakes: [
      "把旧版规范行为当现行标准（会话、握手、stdio 唯一等认知已过时）",
      "认为接入 MCP 就安全了——工具描述与返回值都是潜在注入通道",
      "每个工具 Server 都自建认证而不是利用规范授权机制"
    ],
    next: ["m-mcp-practice", "m-security"],
    related: ["m-tool-calling", "m-frontier"]
  },
  {
    id: "m-mcp-practice", title: "MCP Server 的接入、配置与调试", en: "Working with MCP Servers",
    stage: "s3", domain: "d-flow", importance: "建议掌握", difficulty: 2,
    summary: "从「读规范」到「用起来」：发现、配置、调试、排错。MCP 生态已有上万公开 Server，选型与验证本身就是工程能力。",
    objectives: [
      "掌握本地与远程 MCP Server 的接入方式与配置",
      "建立 Server 选型与可信评估的检查单",
      "能系统化调试 MCP 集成问题"
    ],
    keyConcepts: [
      "接入方式：桌面客户端配置（Claude Desktop 等）、IDE 插件、n8n 实例级 MCP、代码内嵌 MCP Client",
      "生态规模：公开 Server 已过万；优先选有明确维护主体、文档完整、可验证实现的",
      "调试工具链：日志、协议追踪、工具列举与试调用；先 tools/list 再 tools/call",
      "信任边界：远程 Server = 远程代码执行通道；权限按 Server 粒度授予并审计",
      "常见故障：传输不匹配、能力协商失败、schema 不符、认证过期——按协议层→传输层→应用层排查",
      "工具注解（annotations）：readOnly/destructive/idempotent/openWorld 等风险提示是治理输入，但不可全信"
    ],
    resources: ["r-mcp-servers-repo", "r-n8n-docs-agents", "r-goose", "r-playwright-mcp"],
    practice: [
      "接入一个文件系统 MCP Server 与一个远程 API MCP Server，对比配置差异与权限模型",
      "对你接入的每个 Server 填写评估单：维护方、最后更新、权限范围、数据流向、撤销方式"
    ],
    assessment: [
      "能独立把一个新 MCP Server 从零接入并定位两类典型故障",
      "能向安全同事解释：接一个新 MCP Server 扩大了什么攻击面"
    ],
    mistakes: [
      "从论坛复制配置片段直接连生产系统",
      "给只读任务挂载可写 Server",
      "忽视工具描述投毒——恶意 Server 可在描述里埋指令"
    ],
    next: ["m-browser-auto", "m-security"],
    related: ["m-mcp", "m-tool-calling"]
  },
  {
    id: "m-browser-auto", title: "浏览器自动化与计算机操作", en: "Browser Automation",
    stage: "s3", domain: "d-flow", importance: "建议掌握", difficulty: 2,
    summary: "当目标系统没有 API 时，浏览器是最后的手段。Playwright 是当前主流工具；理解它与其他路线的选型逻辑比记住 API 更重要。",
    objectives: [
      "掌握浏览器自动化的核心机制：DOM、选择器、等待、会话",
      "理解 Playwright 的定位与「自动等待」为何是稳定性关键",
      "建立「API vs 浏览器自动化 vs RPA」的选型逻辑与合规意识"
    ],
    keyConcepts: [
      "Playwright：一套 API 驱动 Chromium/Firefox/WebKit，支持 TS/Python/.NET/Java；自动等待 +  web-first 断言是稳定性核心",
      "定位器优先：getByRole/getByLabel/getByTestId 等面向用户的定位比 CSS 路径更耐变化",
      "Trace Viewer：每步 DOM 快照、网络、控制台、截图的时间线——失败排查的标准工具",
      "会话与登录态：storageState 保存/复用登录态；浏览器上下文隔离等同全新 profile",
      "视觉定位 vs DOM 操作：计算机使用（computer use）走截图+视觉，Playwright MCP 走可访问性快照——确定性与成本的取舍",
      "合规红线：遵守目标站点 ToS；登录、提交、付款等操作必须人工确认；CAPTCHA 是明确的反自动化信号"
    ],
    resources: ["r-playwright-docs", "r-playwright-mcp", "r-p-webarena", "r-p-osworld"],
    practice: [
      "用 Playwright 完成一个登录态页面抓取：保存 storageState、处理动态加载、用 Trace Viewer 排查一次失败",
      "把一个「爬取型」任务改造成「API 型」，记录改造前后的稳定性与维护成本差异"
    ],
    assessment: [
      "能解释自动等待机制如何消除大部分 flaky 失败",
      "能给出某场景选 API / Playwright / 人工 的明确判断与理由"
    ],
    mistakes: [
      "用 waitForTimeout 固定 sleep 代替条件等待——flaky 之源",
      "把浏览器自动化当万能集成，忽视 API 的存在与站点条款",
      "自动化执行「不可逆操作」（提交、付款）而不设人工闸门"
    ],
    next: ["m-data-mapping", "m-hitl"],
    related: ["m-api-integration", "m-security"]
  },
  {
    id: "m-data-mapping", title: "数据格式转换、字段映射与校验", en: "Data Mapping & Validation",
    stage: "s3", domain: "d-flow", importance: "建议掌握", difficulty: 2,
    summary: "系统集成的真正工作量在数据：格式转换、字段映射、单位/时区/货币、校验与对账。这是最容易被低估的模块。",
    objectives: [
      "掌握跨系统数据流转中的典型转换问题与对账方法",
      "能用 schema 约束与校验层保护下游",
      "理解「数据契约」在系统间的核心地位"
    ],
    keyConcepts: [
      "转换高频坑：日期时区、货币精度、枚举值漂移、空值语义、大小写与 trim",
      "字段映射：显式映射表优于「猜」；模型可辅助映射但必须人工确认抽样",
      "校验层：入站校验（来源可信度分级）+ 出站校验（schema + 业务规则双重）",
      "对账（reconciliation）：周期性核对源与目标的数量/金额，发现静默丢失",
      "结构化输出即契约：用 JSON Schema 固定模型输出，下游只认契约不认文本"
    ],
    resources: ["r-ant-tools", "r-oai-guide", "r-li-framework"],
    practice: [
      "对接两个系统（如表单 → CRM），设计完整字段映射表：含默认值、必填校验、失败行处理",
      "故意注入 5 类脏数据（时区错、枚举越界、超长文本、null、重复），验证你的校验与对账机制"
    ],
    assessment: [
      "你的集成在注入脏数据后：不崩溃、不静默丢数、失败可定位可重放",
      "能说出你系统中「最可能静默出错」的一个字段及防护"
    ],
    mistakes: [
      "信任上游数据形状，无校验直通数据库",
      "只做转换不做对账，丢了三个月才发现",
      "让模型自由发挥字段映射而不做人工抽样确认"
    ],
    next: ["m-reliability", "m-rag-basics"],
    related: ["m-api-integration", "m-prompt-io"]
  },

  /* ================= 阶段 4 ================= */
  {
    id: "m-context-eng", title: "上下文工程", en: "Context Engineering",
    stage: "s4", domain: "d-ctx", importance: "核心必修", difficulty: 2,
    summary: "Anthropic 的定义：上下文工程是「在 LLM 推理时策划和维护最优 token 集合」的策略总和。上下文窗口是有限的注意力预算，不是免费仓库。",
    objectives: [
      "掌握 context rot 与注意力预算两个核心心智模型",
      "掌握三种长任务技术：压缩（compaction）、结构化笔记、子代理隔离",
      "能设计自己系统的上下文策略：什么进窗口、什么外置、何时清理"
    ],
    keyConcepts: [
      "Context Rot（Chroma 2025-07，18 个模型）：输入变长时性能非均匀退化；干扰项、语义相似度、结构都影响退化速度",
      "Lost in the Middle（Liu et al., TACL 2023）：相关信息在上下文中部时利用率显著下降",
      "压缩：历史接近上限时总结旧轮次、丢弃原始 transcript；保留决策丢弃过程",
      "结构化笔记（agentic memory）：把关键状态写到窗口外的文件（NOTES.md / 待办），后续按需读回",
      "子代理隔离：子代理用万级 token 探索，只回传 1–2k token 蒸馏摘要，保护主上下文（Anthropic 多代理研究系统的核心手法）",
      "just-in-time 检索：到用的时候才取，而不是预先全量塞入",
      "平台能力参考：Claude 平台 context editing（清理陈旧工具结果）+ memory tool（文件式外部记忆），官方评测：组合使用提升 39%，100 轮搜索任务 token 消耗降 84%"
    ],
    resources: ["r-ant-context-eng", "r-chroma-context-rot", "r-p-lost-middle", "r-ant-context-mgmt"],
    practice: [
      "给你的 Agent 加 compaction：超过 N 轮自动总结历史；对比加前/加后的长任务成功率与 token 成本",
      "实现一个 NOTES.md 机制：Agent 把关键决策写入文件，重启后能凭笔记继续任务"
    ],
    assessment: [
      "能解释「为什么更大的窗口没有解决上下文问题」并举出两个研究证据",
      "你的 Agent 在 50+ 步任务后仍保持目标不漂移"
    ],
    mistakes: [
      "把窗口当仓库：全量历史 + 全量工具输出无脑堆入",
      "压缩丢关键信息：总结把「失败过的路径」也丢了，导致重复踩坑",
      "忽视工具结果清理——最安全的轻量压缩手段反而最常被忽略"
    ],
    next: ["m-memory", "m-multi-agent"],
    related: ["m-llm-basics", "m-rag-basics"]
  },
  {
    id: "m-memory", title: "记忆机制", en: "Memory Mechanisms",
    stage: "s4", domain: "d-ctx", importance: "核心必修", difficulty: 2,
    summary: "记忆是上下文在时间维度的延伸。核心问题：什么值得记住、存在哪、怎么检索、何时淘汰、冲突怎么办。",
    objectives: [
      "区分工作记忆、会话状态、长期记忆与状态管理",
      "掌握记忆分类（用户偏好/事实/程序性）及其适用边界",
      "理解 MemGPT 的分层内存思想与记忆写入/检索/淘汰策略"
    ],
    keyConcepts: [
      "工作记忆：当前任务的上下文（窗口内）；会话状态：跨轮次；长期记忆：跨会话（外部存储）",
      "状态管理 ≠ 记忆：前者是「任务执行到哪了」，后者是「我知道什么」——混用是常见设计错误",
      "MemGPT（Packer et al.）：把上下文当操作系统主存，用分页在「快记忆/慢存储」间搬运，突破窗口限制",
      "Generative Agents（Park et al.）：观察→反思→检索的记忆流架构，是「反思型记忆」的源头",
      "记忆写入策略：显式决定（模型调用 write 工具）优于隐式累积；写入即治理点（可审计、可删除）",
      "隐私与合规：记忆是数据资产也是负债——保留策略、删除权（被遗忘权）、敏感字段过滤必须在设计层"
    ],
    resources: ["r-p-memgpt", "r-p-generative-agents", "r-ant-context-mgmt", "r-letta"],
    practice: [
      "实现一个两层记忆：短期（会话内）+ 长期（向量库/文件），支持「记住用户偏好」并在新会话生效",
      "设计记忆治理方案：写入审批、TTL、用户删除接口、冲突合并规则"
    ],
    assessment: [
      "能解释「状态」与「记忆」的区别，并指出一个混用导致故障的案例",
      "用户要求「删除关于我的所有记忆」时，你的系统能给出完整删除路径证明"
    ],
    mistakes: [
      "把全部对话历史无差别存入长期记忆——噪声淹没信号且成本失控",
      "记忆只写不淘汰，过期信息持续影响决策",
      "忽视记忆中的 PII：记忆库往往是合规审计的盲区"
    ],
    next: ["m-rag-basics", "m-hitl"],
    related: ["m-context-eng", "m-vector-db"]
  },
  {
    id: "m-rag-basics", title: "RAG 原理与系统构建", en: "RAG Fundamentals",
    stage: "s4", domain: "d-ctx", importance: "核心必修", difficulty: 2,
    summary: "RAG（Lewis et al., NeurIPS 2020）用非参数化外部记忆补足模型参数化知识的过时与缺失。工程上 = 索引 + 检索 + 生成三段管线。",
    objectives: [
      "掌握 RAG 三段管线与每段的关键决策",
      "理解文档解析、分块、元数据与索引构建",
      "能搭建一个基础但完整的 RAG 问答系统"
    ],
    keyConcepts: [
      "索引：解析 → 清洗 → 分块（chunking）→ 向量化 → 入库；分块策略（大小/重叠/按结构）是质量第一杠杆",
      "检索：查询向量化 → 相似度 Top-K → 重排 → 上下文组装；Top-K 与相似度阈值需要按业务调",
      "生成：检索上下文 + 问题 → 带引用的回答；引用机制是可信度关键",
      "Embedding：把文本映射到向量空间，语义近则向量近；同一查询与文档必须用同一嵌入模型",
      "RAG vs 微调 vs 长上下文：知识更新频繁/需引用/权限分级 → RAG；行为风格固化 → 微调；量小且稳定 → 长上下文",
      "解析质量决定上限：扫描件、表格、多栏 PDF 是重灾区（LlamaParse 等工具的存在理由）"
    ],
    resources: ["r-p-rag", "r-p-dpr", "r-li-framework", "r-ant-contextual-retrieval"],
    practice: [
      "选一个真实文档集（产品手册/内部 wiki），完成：解析 → 分块 → 索引 → 检索 → 带引用问答的全流程",
      "分块对照实验：固定 512 字 vs 按标题结构分块，对比同一问题集的答案质量"
    ],
    assessment: [
      "能画出你的 RAG 管线并指出每个环节的失败模式",
      "10 个业务问题中至少 8 个回答带正确引用且无编造"
    ],
    mistakes: [
      "只调 Prompt 不调检索——多数「RAG 不准」实际是检索就没召回",
      "分块切碎语义单位（表格、条款），答案必然残缺",
      "无引用设计——用户无法验证，错误无法归因"
    ],
    next: ["m-rag-advanced", "m-vector-db"],
    related: ["m-memory", "m-eval"]
  },
  {
    id: "m-rag-advanced", title: "检索优化与 RAG 失败模式", en: "Retrieval Optimization & RAG Failure Modes",
    stage: "s4", domain: "d-ctx", importance: "建议掌握", difficulty: 3,
    summary: "从「能跑」到「可靠」：混合检索、查询改写、重排序、以及系统化的失败诊断。",
    objectives: [
      "掌握检索优化的主要手段及其成本",
      "建立 RAG 失败模式分类学与诊断顺序",
      "理解权限过滤与多租户隔离在检索层的实现"
    ],
    keyConcepts: [
      "混合检索：稠密（语义）+ 稀疏（BM25 关键词）互补；专有名词、编号、错误码类查询稀疏检索常更准",
      "查询改写/扩展：HyDE（让模型先写「理想答案」再检索）、多查询、Step-back 等",
      "重排序（rerank）：对 Top-K 候选用交叉编码器精排，显著提升精度，成本是延迟",
      "失败模式学：查询与文档词汇不匹配 / 答案跨多个块 / 块内信息不足 / 检索到但排序低 / 上下文组装丢结构 / 模型忽略上下文",
      "诊断顺序：先查召回（正确块在不在候选里），再查排序（在但排得低），最后查生成（块对但答错）",
      "权限与隔离：检索时必须按用户/租户过滤——RAG 越权是最常见的生产事故之一（对应 OWASP LLM08）",
      "增量索引与数据更新：新鲜度策略（重建/增量/混合）与一致性窗口"
    ],
    resources: ["r-p-hyde", "r-p-rag-survey", "r-p-rag-beyond", "r-ragas-docs", "r-owasp-top10"],
    practice: [
      "为你的 RAG 加混合检索 + 重排，用 20 个查询的标注集量化提升",
      "构造 6 类失败查询（专有名词/跨块/时效/否定/多语言/超长），逐一诊断并修复"
    ],
    assessment: [
      "能用「召回率/精确率/忠实度/引用准确率」四指标描述你系统的体检报告",
      "面对「答案错了」能在 30 分钟内定位是检索问题还是生成问题"
    ],
    mistakes: [
      "盲目堆优化手段（每加一层都加延迟与成本）而不看指标变化",
      "用少量自测问题代替评估集——自我感觉良好是最常见失败",
      "多租户共库不过滤权限"
    ],
    next: ["m-eval", "m-vector-db"],
    related: ["m-rag-basics", "m-eval"]
  },
  {
    id: "m-vector-db", title: "向量数据库与检索基础设施", en: "Vector Databases & Retrieval Infrastructure",
    stage: "s4", domain: "d-ctx", importance: "参考", difficulty: 2,
    summary: "向量数据库解决「语义近邻搜索」问题；但它只是检索基础设施的一种形态——理解它与普通数据库、搜索引擎的分工。",
    objectives: [
      "理解向量索引（ANN）与标量过滤的组合使用",
      "能按规模与团队背景选择检索存储",
      "理解检索层的权限模型设计"
    ],
    keyConcepts: [
      "ANN 索引：HNSW/IVF 等近似最近邻，用少量召回损失换数量级性能提升",
      "标量过滤 + 向量搜索组合：权限、租户、时间范围过滤与向量查询必须一体化设计",
      "选项光谱：Postgres+pgvector（已有 PG 生态最省）/ 专用向量库（Qdrant/Milvus/Weaviate）/ 托管服务 / 纯 BM25（Elasticsearch/OpenSearch）",
      "混合栈常态：向量库管语义，搜索引擎管关键词与过滤，关系库管业务事实——而非一个大一统库",
      "运维要素：索引重建、维度与模型版本管理、备份、监控（QPS/延迟/召回抽样）"
    ],
    resources: ["r-p-dpr", "r-pgvector", "r-qdrant", "r-li-framework"],
    practice: [
      "用 pgvector 与一个专用向量库（或内存实现）分别建索引，对比：构建时间、查询延迟、过滤能力",
      "设计一个带「按部门权限过滤」的检索方案并验证越权不可能发生"
    ],
    assessment: [
      "能解释「为什么向量数据库里也要标量过滤」并举一个权限场景",
      "能给出你场景下存储选型的两个候选与取舍理由"
    ],
    mistakes: [
      "一上来上专用向量集群——多数场景 pgvector 足够",
      "换 embedding 模型不做全量重建，新旧向量混库",
      "把向量库当业务数据库用（事务、一致性都不适合）"
    ],
    next: ["m-rag-advanced", "m-eval"],
    related: ["m-rag-basics", "m-rag-advanced"]
  },

  /* ================= 阶段 5 ================= */
  {
    id: "m-reliability", title: "错误处理、重试与持久执行", en: "Error Handling, Retries & Durable Execution",
    stage: "s5", domain: "d-rel", importance: "核心必修", difficulty: 3,
    summary: "「能跑」与「可靠」之间隔着整套失败工程：重试、超时、幂等、补偿、检查点、持久执行。Agent 的长时性让这些问题从边缘变中心。",
    objectives: [
      "掌握可靠性原语：重试/退避、超时分层、幂等键、补偿（Saga）、死信",
      "理解持久执行（durable execution）引擎的机制与选型",
      "能为长时 Agent 任务设计崩溃恢复与人工接管"
    ],
    keyConcepts: [
      "幂等键：同一逻辑操作重复执行结果一致——支付、下单、发信的前提；用请求 ID 去重",
      "补偿操作（Saga）：无法回滚的副作用用「反向业务操作」抵消（退款对冲扣款）",
      "重试预算：分级重试策略 + 最大次数 + 死信队列，防止毒消息打爆 worker",
      "持久执行：每步输入/结果入日志，崩溃后重放跳过已完成步（Temporal 事件溯源 / Inngest 步骤检查点 / Restate 日志 / DBOS 存 PG）",
      "与 Agent 的映射：LLM 调用与工具调用是「昂贵且不确定的 Activity」，持久化保证不为同一次思考重复付费",
      "恢复语义新问题：恢复后工具描述可能已变更，「静默腐蚀」——旧状态被新语义误读（版本化工具描述是缓解手段）",
      "超时分层：动作超时 < 步骤超时 < 任务超时 < 工作流超时，层层向上暴露"
    ],
    resources: ["r-temporal-ai", "r-inngest", "r-restate", "r-ant-harnesses", "r-lc-langgraph"],
    practice: [
      "给你的工作流加持久化（任选引擎）：运行中 kill -9 进程，验证从断点恢复且无重复副作用",
      "为一个「扣款+发货」流程设计 Saga 补偿：列出每个失败点的补偿动作与人工介入条件"
    ],
    assessment: [
      "三类注入故障（外部 500、进程重启、补偿失败）下，系统状态始终可解释、可恢复",
      "能解释你的持久化方案如何保证「LLM 调用不重复付费」"
    ],
    mistakes: [
      "把重试当万能药——非幂等操作重试即事故",
      "无死信与最大重试，一条毒消息无限循环",
      "持久化了状态但没版本化工具/提示词——恢复后语义漂移"
    ],
    next: ["m-observability", "m-hitl"],
    related: ["m-webhooks", "m-cost"]
  },
  {
    id: "m-hitl", title: "人工审核与可控自动化", en: "Human-in-the-Loop & Controlled Automation",
    stage: "s5", domain: "d-rel", importance: "核心必修", difficulty: 2,
    summary: "人工审核不是自动化的失败，而是自动化的一部分。设计目标：在效率、风险与人工成本之间找到可辩护的平衡点。",
    objectives: [
      "掌握 HITL 的设计模式：审批节点、升级路径、反馈闭环",
      "能按「可逆性 × 影响面 × 不确定性」对操作分级授权",
      "设计暂停/恢复/拒绝/修改/重跑的完整控制面"
    ],
    keyConcepts: [
      "分级授权框架：全自动（低风险可逆）/ 通知即可（中风险）/ 人工审批（高风险不可逆）/ 禁止自动化",
      "高风险操作清单：支付、删除、外发邮件、生产配置变更、法律文件——默认必须人工确认",
      "暂停-恢复语义：等待人工输入期间系统状态必须持久且可见（审批 SLA、超时升级）",
      "人工反馈回流：拒绝原因是改进提示词/工具/流程的标注数据——每次拒绝都是一次免费标注",
      "重复执行保护：审批通过 ≠ 立即执行唯一化；执行仍需幂等键防重",
      "平台参考：n8n 的工具审批与 Human approval 节点；LangGraph 的 interrupt/HITL 原语；OpenAI Agents SDK 的 resumable approvals"
    ],
    resources: ["r-oai-guide", "r-lc-langgraph", "r-n8n-docs-agents", "r-ant-effective-agents"],
    practice: [
      "在你的工作流中加入审批节点：高风险动作暂停 → 通知 → 人工批准/拒绝（含理由）→ 继续/回退",
      "设计一份「操作分级表」：列出系统中 20 个操作及其授权级别与理由"
    ],
    assessment: [
      "任意高风险操作都无法在无人确认的情况下完成（用故障注入验证）",
      "审批记录可回答：谁、何时、批准了什么、依据是什么"
    ],
    mistakes: [
      "审批疲劳：什么都审批 = 什么都不看——分级是关键",
      "审批通过后绕过幂等直接执行，重复审批重复执行",
      "把人工审核当质量补丁，忽视它对提示词/工具改进的反馈价值"
    ],
    next: ["m-observability", "m-security"],
    related: ["m-reliability", "m-security"]
  },
  {
    id: "m-observability", title: "可观测性：日志、追踪与版本管理", en: "Observability, Tracing & Versioning",
    stage: "s5", domain: "d-rel", importance: "核心必修", difficulty: 2,
    summary: "非确定性系统的调试不能靠 print。追踪（trace）+ 结构化日志 + 版本管理是定位「模型为什么这么做」的唯一基础设施。",
    objectives: [
      "掌握 Agent 系统的三层可观测性：执行轨迹、决策依据、成本归因",
      "建立日志规范（结构化、脱敏、可检索）",
      "理解提示词/工具/模型的版本管理与灰度"
    ],
    keyConcepts: [
      "轨迹（trajectory）优先：记录每步的模型输入摘要、工具调用、参数、结果、耗时——先于一切日志",
      "决策依据：为什么选这个工具？把候选与理由（如有）一并落库",
      "成本归因：每次调用的 token/费用挂到 trace 上，才能回答「钱花哪了」",
      "日志脱敏：PII/凭证/密钥在写入前脱敏；日志是新的泄露面（对应 OWASP LLM02）",
      "版本管理：提示词、工具 schema、模型版本都是「代码」——需要 diff、评审、回滚；彩虹部署（新旧版并行渐变）",
      "监控指标：任务成功率、步数分布、失败类型分布、单位成本、延迟分位——按周对比而非按天"
    ],
    resources: ["r-ant-multi-agent", "r-ant-evals", "r-lc-langgraph", "r-oai-agents-sdk"],
    practice: [
      "为你的 Agent 实现 trace 结构：run_id / step / 模型输入输出摘要 / 工具调用 / token 与耗时",
      "模拟一次线上故障：仅凭 trace 日志回答「失败在哪一步、为什么、输入是什么」"
    ],
    assessment: [
      "任意一次失败运行，你能在 10 分钟内给出根因假设与证据",
      "你能回答上周系统花了多少钱、花在哪类任务上"
    ],
    mistakes: [
      "日志里明文记录用户敏感数据",
      "只记结果不记轨迹——非确定性系统没有轨迹等于没日志",
      "提示词线上直接改，无版本无回滚"
    ],
    next: ["m-eval", "m-security"],
    related: ["m-reliability", "m-eval"]
  }
);
