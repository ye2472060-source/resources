/* 全站导航与元数据：新增章节时只需在此登记 + 新建 HTML 文件 */
window.WL_NAV = {
  version: "1.0.0",
  updated: "2026-11-30",
  groups: [
    {
      id: "start",
      label: "开始",
      items: [
        { file: "index.html", title: "首页", short: "知识库总览与入口", index: "" },
        { file: "curriculum.html", title: "知识体系与边界", short: "范围、关键词、必修与选修", index: "" },
        { file: "roadmap.html", title: "学习路线", short: "依赖关系、阶段目标与顺序", index: "" },
        { file: "glossary.html", title: "术语词典", short: "核心概念中英对照速查", index: "" },
        { file: "sources.html", title: "参考资料库", short: "标准、官方文档与版本记录", index: "" }
      ]
    },
    {
      id: "required",
      label: "必修模块",
      items: [
        { file: "chapters/web-architecture.html", title: "网站、Web 与互联网服务", short: "从一次访问看完整技术链路", index: "01" },
        { file: "chapters/networking.html", title: "网络分层与数据传输", short: "TCP/IP、IP 地址、端口与延迟", index: "02" },
        { file: "chapters/dns-domain.html", title: "域名、IP 与 DNS", short: "解析流程、记录类型与生效", index: "03" },
        { file: "chapters/http-https.html", title: "HTTP、HTTPS 与 TLS", short: "报文、缓存、证书与握手", index: "04" },
        { file: "chapters/browser.html", title: "浏览器如何加载与渲染网页", short: "导航、渲染流水线与主线程", index: "05" },
        { file: "chapters/html.html", title: "HTML 与文档结构", short: "语义、表单与可访问性基础", index: "06" },
        { file: "chapters/css.html", title: "CSS 与页面布局", short: "层叠、盒模型、Flex 与 Grid", index: "07" },
        { file: "chapters/javascript.html", title: "JavaScript 与浏览器交互", short: "语言核心、DOM 与异步", index: "08" },
        { file: "chapters/backend-api.html", title: "后端、服务器程序与 API", short: "请求处理、REST 与认证", index: "09" },
        { file: "chapters/database.html", title: "数据库与数据建模", short: "关系模型、SQL、索引与事务", index: "10" },
        { file: "chapters/development-tools.html", title: "终端、编辑器与 Git", short: "命令行、版本控制与协作", index: "11" },
        { file: "chapters/deployment.html", title: "域名、主机、服务器与部署", short: "托管选型、Nginx 与 HTTPS", index: "12" },
        { file: "chapters/cms-platforms.html", title: "CMS、WordPress 与 Shopify", short: "建站系统原理与平台对比", index: "13" },
        { file: "chapters/security.html", title: "网站安全、备份与维护", short: "威胁模型、加固与恢复", index: "14" },
        { file: "chapters/performance.html", title: "性能、速度与可靠性", short: "指标、缓存、CDN 与监控", index: "15" },
        { file: "chapters/accessibility-seo.html", title: "无障碍、兼容性与技术 SEO", short: "WCAG、渐进增强与索引", index: "16" }
      ]
    },
    {
      id: "elective",
      label: "选修方向",
      items: [
        { file: "electives/frontend-advanced.html", title: "前端进阶：框架、构建与 TypeScript", short: "组件化、工程化与渲染模式", index: "E1" },
        { file: "electives/backend-advanced.html", title: "后端进阶：架构、认证与缓存", short: "分层、OAuth、Redis 与队列", index: "E2" },
        { file: "electives/database-advanced.html", title: "数据库进阶：索引、事务与分布式", short: "执行计划、复制、分片与选型", index: "E3" },
        { file: "electives/devops.html", title: "Linux、容器与 DevOps", short: "服务器运维、CI/CD 与云", index: "E4" },
        { file: "electives/web-security.html", title: "网站安全进阶与攻防", short: "OWASP、CSP、供应链与响应", index: "E5" }
      ]
    },
    {
      id: "practice",
      label: "实践",
      items: [
        { file: "projects/website-project.html", title: "综合项目：从零上线一个网站", short: "12 步流程、验收与排查", index: "P" }
      ]
    }
  ]
};
