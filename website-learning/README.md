# 网站开发与技术基础 · 自学知识库

一套面向零基础学习者的静态学习网站：从「浏览器输入网址后发生了什么」讲到独立上线、维护一个普通网站，并给出 WordPress / Shopify 的平台实践与选型方法。

- 版本：v1.0.0
- 内容截止：2026-11-30
- 形态：纯静态 HTML + CSS + 原生 JavaScript（无框架、无构建步骤、无外部依赖）
- 规模：27 个页面 / 16 个必修模块 / 5 个选修方向 / 1 个综合项目 / 104 条术语 / 546 条搜索索引

---

## 1. 如何打开

### 方式 A：直接双击

双击 `index.html`，用 Chrome、Edge、Firefox 或 Safari 打开。所有资源使用相对路径，`file://` 下即可阅读与使用大部分交互。

> 少数浏览器在 `file://` 下会限制剪贴板写入。代码复制按钮已做降级处理；若仍失败，可手动选中复制。

### 方式 B：本地静态服务器（推荐）

在项目根目录执行：

```bash
python -m http.server 8000
# 或
npx serve .
```

然后访问 `http://localhost:8000/`。这种方式更接近线上环境，剪贴板、搜索索引加载与相对路径行为都更稳定。

### 方式 C：部署到线上

把整个 `website-learning/` 目录上传到任意静态托管（GitHub Pages、Cloudflare Pages、Netlify、Vercel、对象存储 + CDN）或自己的 Nginx。无需数据库、无需 Node 运行时。

Nginx 最小配置：

```nginx
server {
    listen 443 ssl;
    server_name example.com;
    root /var/www/website-learning;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

---

## 2. 功能

| 功能 | 说明 |
| --- | --- |
| 左侧全站导航 | 分组折叠、当前页高亮、已完成标记，状态存 localStorage |
| 右侧章节目录 | 滚动高亮当前小节，显示阅读进度与打印入口 |
| 全站搜索 | `Ctrl/Cmd + K` 或 `/` 打开，覆盖 546 条标题与摘要；↑↓ 选择，Enter 打开 |
| 学习进度 | 每章底部「标记本章已完成」，首页汇总 16 个必修模块进度 |
| 上一节 / 下一节 | 按导航顺序自动生成，跨分组连续 |
| 代码复制 | 所有代码块带语言标签与复制按钮 |
| 答案展开 | 练习题答案默认折叠，点击展开；打印时自动展开 |
| 返回顶部 | 滚动超过 500px 后出现 |
| 移动端 | 侧栏变为抽屉，正文单栏，表格横向滚动 |
| 打印 / PDF | 隐藏导航与按钮，展开答案，保留引用链接 |
| 无障碍 | 跳转链接、语义化 landmark、键盘可操作、焦点可见、`aria-current`/`aria-expanded` |

**进度说明：** 本站没有账号系统，完成状态与阅读进度只写入当前浏览器的 localStorage，不会上传、不会跨设备同步；清除站点数据会重置。这是纯静态站点的设计取舍，不是缺陷。

**无 JavaScript 时：** 正文仍可阅读，但侧栏、目录、搜索、进度等功能不会出现。内容本身不依赖脚本渲染。

---

## 3. 目录结构

```text
website-learning/
├── index.html                  首页：定位、入口、必修进度
├── curriculum.html             范围边界、关键词总表、必修/选修、完整目录
├── roadmap.html                依赖图、七个阶段、三条路径
├── glossary.html               术语词典（含筛选与领域分类）
├── sources.html                参考资料库、冲突处理、版本与更新记录
├── chapters/                   16 个必修模块
│   ├── web-architecture.html
│   ├── networking.html
│   ├── dns-domain.html
│   ├── http-https.html
│   ├── browser.html
│   ├── html.html
│   ├── css.html
│   ├── javascript.html
│   ├── backend-api.html
│   ├── database.html
│   ├── development-tools.html
│   ├── deployment.html
│   ├── cms-platforms.html
│   ├── security.html
│   ├── performance.html
│   └── accessibility-seo.html
├── electives/                  5 个选修方向
│   ├── frontend-advanced.html
│   ├── backend-advanced.html
│   ├── database-advanced.html
│   ├── devops.html
│   └── web-security.html
├── projects/
│   └── website-project.html    12 步综合项目
├── assets/
│   ├── css/main.css            设计系统与全部样式（含打印）
│   └── js/
│       ├── nav-data.js         全站导航元数据（新增页面在此登记）
│       ├── app.js              导航、目录、搜索、进度、复制等交互
│       └── search-index.js     自动生成，勿手改
├── tools/
│   ├── inject-ids.js           为标题补齐稳定 id
│   ├── build-index.js          生成搜索索引
│   ├── check-html.js           检查标签闭合、元信息与重复 id
│   └── check-links.js          检查本地链接与锚点
├── README.md
└── CHANGELOG.md
```

---

## 4. 如何修改与扩展

### 4.1 改一篇现有章节

直接编辑对应 HTML。正文使用统一结构：

```
学习目标 → 前置知识 → 核心概念 → 底层原理与运行机制 → 技术之间的关系
→ 实际案例 → 实际操作练习 → 易错点与故障排查 → 知识检查 → 本章总结 → 参考资料
```

标题请使用 `<h2>` / `<h3>`，系统会自动生成目录与搜索条目。改完后运行：

```bash
node tools/inject-ids.js     # 给新增标题补 id
node tools/build-index.js    # 重建搜索索引
node tools/check-html.js     # 检查结构、元信息与重复 id
node tools/check-links.js    # 检查链接与锚点
```

### 4.2 新增一章

1. 复制一个现有章节作为模板，改 `<title>`、`data-page`、`data-title` 与正文。
2. 在 `assets/js/nav-data.js` 对应分组中登记：`file`、`title`、`short`、`index`。
3. 运行上面三条命令。
4. 在 `CHANGELOG.md` 记录变更，并更新 `sources.html` 的版本信息（如适用）。

`app.js` 会根据 `nav-data.js` 自动生成侧栏、上一节/下一节与完成状态，无需逐页改导航。

### 4.3 修改配色与排版

所有设计变量集中在 `assets/css/main.css` 顶部的 `:root`：背景、文字、主色、辅助色、边框、圆角、最大宽度、侧栏宽度。改一处即可全站生效。

### 4.4 更新参考资料

在 `sources.html` 增加一行，至少包含：标题、机构/作者、类型、版本或更新时间、对应章节。检索日期统一写在页首；没有明确更新时间的标「未注明」，不要推测。引用链接尽量指向具体文档页，而不是机构首页。

### 4.5 版本与复核

- 稳定原理（HTML 语义、HTTP 方法、DNS 记录类型）：约 2 年复核一次。
- 易变实现（WordPress 环境要求、Core Web Vitals 阈值、浏览器能力、平台限制）：建议每 6 个月复核。
- 每次修改在 `CHANGELOG.md` 写「改了什么、为什么、依据是什么」。

---

## 5. 质量检查记录

v1.0.0 交付前执行：

| 检查 | 结果 |
| --- | --- |
| 本地链接与锚点 | 27 个 HTML、157 个引用，全部通过 |
| 搜索索引 | 546 条，覆盖全部章节标题与摘要 |
| 标题 id | 519 个自动补齐，文件内唯一 |
| 资源路径 | 全部相对路径，无外部字体/脚本依赖 |
| 交互 | 导航折叠、目录高亮、搜索、复制、答案、进度、返回顶部、打印样式均已实现 |
| 移动端 | 900px 以下抽屉导航，单栏正文，表格横向滚动 |
| 无障碍 | 跳转链接、landmark、键盘操作、焦点样式、`aria-*` 状态 |

> 建议在 Chrome、Edge、Firefox、Safari 各打开一次；移动端用真实设备检查 320px 宽度。HTML 结构可用 W3C Nu Checker 抽查。

---

## 6. 内容边界与已知限制

- 不覆盖算法、操作系统内核、机器学习、原生移动开发、大型分布式系统设计。
- 不提供具体云厂商的完整操作手册；部署章节以通用 VPS + Nginx + Let's Encrypt 为主线。
- 平台要求（WordPress、Shopify）与性能阈值会变化，正文标注了检索时间，使用前请核对官方文档。
- 搜索为前端静态索引，不是全文检索；它覆盖标题与段落摘要，不覆盖代码块内的每个符号。
- 进度不跨设备同步；如需同步，需要引入后端与账号系统，超出「纯静态」的范围。

---

## 7. 部署到公网（简要）

1. 把整个目录上传到静态托管，或放到 VPS 的 `/var/www/website-learning`。
2. 域名 A/CNAME 指向托管地址（见模块 03）。
3. 配置 HTTPS（静态托管通常自动；VPS 用 Let's Encrypt，见模块 12）。
4. 设置 HTML 为短缓存、`assets/` 长缓存（文件名未哈希，建议先加版本查询串或构建哈希后再设长缓存）。
5. 用 `curl -I` 验证 200、`content-type: text/html` 与安全响应头。

---

## 8. 致谢与依据

主要依据 IETF RFC、W3C/WHATWG 标准、MDN、web.dev、WordPress 与 Shopify 官方文档、OWASP 等。完整清单、版本与适用范围见 `sources.html`。技术结论尽量给出一手来源；平台特定行为已标注，不冒充通用标准。

如发现错误或过时内容，建议先核对原始文档，再在 `CHANGELOG.md` 记录依据后修改。
