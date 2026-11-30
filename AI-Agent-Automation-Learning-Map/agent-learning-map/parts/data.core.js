/* ============================================================
   AI Agent 与自动化工作流 · 系统化学习地图 — 数据层
   数据与渲染分离：本文件只包含知识体系数据，不含渲染逻辑。
   所有内容基于 2026-10-19 前后的公开一手资料检索整理，
   资料来源与核验状态见 DATA.resources 与 DATA.research。
   ============================================================ */
window.DATA = window.DATA || {};

window.DATA.meta = {
  title: "AI AGENT & AUTOMATION LEARNING MAP",
  subtitle: "AI Agent 与自动化工作流 · 系统化学习地图",
  version: "v1.0",
  updated: "2026-10-19",
  intro: "围绕「AI Agent 与自动化工作流」构建的完整自学知识体系：7 大知识领域、8 个学习阶段、37 个知识模块、80 条分层学习资料（28 条必读，40 条已实际打开核验）、70 条术语、5 个递进式实践项目与架构选型指南。内容以官方文档、技术标准、原始论文与可验证的开源实现为一手依据，覆盖从基础概念到企业级系统设计的完整路径。",
  audience: "适合希望从基础开始、以实际应用为导向的学习者：不要求预先具备专业软件工程背景；模块 A 提供补齐前置知识的入口。",
  method: "学习顺序由知识依赖关系决定，而非资料检索顺序。每个模块包含学习目标、前置知识、核心概念、分层资料、实践练习、验收标准与常见误区，并支持本地进度记录。",
  principles: [
    "一手来源优先：官方文档、协议规范、原始论文、技术标准；厂商营销内容与内容农场不作为核心依据。",
    "区分事实与推断：真实公开案例与自行设计的教学示例在文中明确标注。",
    "按场景选型：不认为 Agent、多 Agent、RAG、MCP 或无代码工具必须在每个项目中同时出现。",
    "以能力为终点：以「能独立设计、搭建、测试、优化自动化系统」为目标，而非记住术语。"
  ]
};

window.DATA.domains = [
  { id: "d-found", name: "基础认知与技术前置", en: "Foundations", color: "#4F46E5",
    desc: "AI / LLM / Agent / 工作流的概念辨析，LLM 工作机制，Prompt 与结构化输出，HTTP/JSON/API 与异步基础，编程与无代码路线。" },
  { id: "d-agent", name: "Agent 架构与任务规划", en: "Agent Architecture & Planning", color: "#0D9488",
    desc: "Agent 组成与执行循环、任务分解与规划、框架抽象层级对比、单 Agent 与固定流程的边界、何时不应使用 Agent。" },
  { id: "d-flow", name: "工作流编排与系统集成", en: "Workflow & Integration", color: "#2563EB",
    desc: "自动化与编排基础、无代码平台、API 与认证、Webhook、MCP、浏览器自动化、跨系统数据转换。" },
  { id: "d-ctx", name: "上下文、记忆与检索", en: "Context, Memory & Retrieval", color: "#7C3AED",
    desc: "上下文工程、记忆机制、RAG 原理与检索优化、向量数据库与检索基础设施。" },
  { id: "d-rel", name: "可靠性与人工控制", en: "Reliability & Human Oversight", color: "#B45309",
    desc: "错误处理与持久执行、人工审核与权限分级、可观测性与版本管理。" },
  { id: "d-sec", name: "安全与治理", en: "Security & Governance", color: "#DC2626",
    desc: "提示注入与不可信输入、最小权限与沙箱、凭证与数据安全、面向 Agent 的威胁建模与标准框架。" },
  { id: "d-eval", name: "评估、成本与业务应用", en: "Evaluation, Cost & Applications", color: "#0891B2",
    desc: "多 Agent 协作、评估与质量验证、成本与性能优化、企业案例研究、架构选型与综合项目。" }
];

window.DATA.stages = [
  { id: "s0", name: "阶段 0", en: "Foundations", title: "基础认知与必要前置知识", weeks: "约 1–2 周",
    goal: "建立准确的概念坐标系：能说清 AI / 机器学习 / 深度学习 / LLM / 生成式 AI / Agent / 工作流的区别与联系；掌握 LLM 应用开发的最小技术前提。",
    prereq: "无需编程基础；有基本计算机操作能力即可。",
    exit: "能独立解释「什么是 Agent、什么不是 Agent」，并用自然语言 + 一个 HTTP 请求示例描述一次 API 调用的完整过程。" },
  { id: "s1", name: "阶段 1", en: "First Workflow & Tool Calling", title: "基础工作流与工具调用", weeks: "约 2 周",
    goal: "跑通第一条端到端自动化流程；理解工具调用（Function Calling）的结构；不依赖框架用几十行代码实现一个最小 Agent 循环。",
    prereq: "阶段 0；能读写简单 Python 或 JavaScript。",
    exit: "完成一个「触发 → 处理 → 动作」的可运行工作流，以及一个带 3 个工具、带终止条件的最小 Agent。" },
  { id: "s2", name: "阶段 2", en: "Agent Architecture & Planning", title: "Agent 架构与任务规划", weeks: "约 2–3 周",
    goal: "掌握 Agent 的组成结构与运行机制；理解规划、反思与迭代；建立框架选型的判断力；明确「何时不应该用 Agent」。",
    prereq: "阶段 1；理解工具调用与结构化输出。",
    exit: "能画出任一 Agent 框架的架构图并说明其抽象层级；能针对一个真实任务论证「用工作流还是用 Agent」。" },
  { id: "s3", name: "阶段 3", en: "Integration: API, Webhook, MCP", title: "API、Webhook、MCP 与外部系统集成", weeks: "约 3 周",
    goal: "能把 Agent 与工作流接入真实外部系统：REST API 认证与错误处理、事件驱动、MCP 协议与 Server 接入调试、浏览器自动化。",
    prereq: "阶段 2；会使用命令行与包管理器。",
    exit: "完成一次带 OAuth 或签名验证的真实 API 集成；接入一个 MCP Server 并说清其能力边界；用 Playwright 完成一个登录态页面数据提取。" },
  { id: "s4", name: "阶段 4", en: "Context, Memory & RAG", title: "上下文、记忆与 RAG", weeks: "约 3 周",
    goal: "理解上下文是有限注意力预算而非免费空间；掌握压缩、结构化笔记、子代理隔离；能搭建并评估一个基础 RAG 系统。",
    prereq: "阶段 3；理解 Embedding 的基本概念（模块中会解释）。",
    exit: "实现一个带引用与评估指标的知识问答系统，并能用数据说明「检索质量」与「答案忠实性」各自如何度量。" },
  { id: "s5", name: "阶段 5", en: "Reliability & Human Oversight", title: "可靠性与人工控制", weeks: "约 2–3 周",
    goal: "让自动化在真实世界的失败模式下存活：重试、超时、幂等、补偿、持久执行；设计人工审核节点；建立日志与追踪。",
    prereq: "阶段 3；理解异步与状态概念。",
    exit: "一个流程在「外部 API 500 + 进程重启 + 人工拒绝」三种注入故障下仍能正确恢复或安全停止。" },
  { id: "s6", name: "阶段 6", en: "Multi-Agent, Security & Evaluation", title: "多 Agent、安全与评估", weeks: "约 3–4 周",
    goal: "理解多 Agent 的适用边界与成本；建立以 OWASP / NIST 为参照的安全与威胁建模能力；建立评估体系与成本控制方法。",
    prereq: "阶段 5；完成至少一个带工具的 Agent 项目。",
    exit: "输出一份面向自己系统的威胁模型与评估方案；能量化对比单 Agent 与多 Agent 在同一任务上的成本/质量差异。" },
  { id: "s7", name: "阶段 7", en: "Capstone & Enterprise Scenarios", title: "综合项目与企业场景应用", weeks: "约 4 周以上",
    goal: "综合运用全部知识，独立完成从需求分析、架构选型、原型、测试到部署迭代的端到端系统；理解真实企业自动化案例的证据等级。",
    prereq: "阶段 6（或按项目需要跳过不相关模块，但安全与评估模块不建议跳过）。",
    exit: "交付一个含知识检索或记忆、多工具、权限约束、日志追踪、评估与成本控制的完整系统，并附设计说明与测试报告。" }
];
