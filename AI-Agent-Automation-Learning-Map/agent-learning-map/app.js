/* ============ AI Agent 学习地图 · 交互逻辑 ============ */
(function () {
  "use strict";
  var D = window.DATA;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  /* ---------- 工具 ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function byId(id) { return D.modules.filter(function (m) { return m.id === id; })[0]; }
  function stageOf(id) { return D.stages.filter(function (s) { return s.id === id; })[0]; }
  function domainOf(id) { return D.domains.filter(function (d) { return d.id === id; })[0]; }
  function resOf(id) { return D.resources.filter(function (r) { return r.id === id; })[0]; }
  var LEVEL_NAME = { must: "必读", practice: "实践", deep: "深入研究", ref: "参考", case: "案例" };
  var IMP_CLASS = { "核心必修": "imp-core", "建议掌握": "imp-rec", "进阶选修": "imp-adv", "参考": "imp-adv" };

  /* ---------- 状态 ---------- */
  var state = {
    view: "path",
    stageFilter: "all",
    impFilter: "all",
    domainFilter: "all",
    resLevel: "all",
    resType: "all",
    selected: null,
    graph: { scale: 1, tx: 0, ty: 0 }
  };

  /* ---------- 进度存储（localStorage，带降级） ---------- */
  var STORE_KEY = "aalm-progress-v1";
  var storageOK = (function () {
    try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); return true; } catch (e) { return false; }
  })();
  function getDone() {
    if (!storageOK) return window.__sessionDone || [];
    try { var v = JSON.parse(localStorage.getItem(STORE_KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function setDone(arr) {
    if (!storageOK) { window.__sessionDone = arr; toast("当前浏览器不支持本地存储，进度仅在本次会话中有效"); return; }
    try { localStorage.setItem(STORE_KEY, JSON.stringify(arr)); } catch (e) { toast("无法写入本地存储，进度仅在本次会话中有效"); }
  }
  function isDone(id) { return getDone().indexOf(id) >= 0; }
  function toggleDone(id) {
    var arr = getDone(), i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1); else arr.push(id);
    setDone(arr);
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- 统计（由实际数据计算） ---------- */
  var stats = {
    domains: D.domains.length,
    stages: D.stages.length,
    modules: D.modules.length,
    resources: D.resources.length,
    glossary: D.glossary.length,
    projects: D.projects.length,
    must: D.resources.filter(function (r) { return r.level === "must"; }).length,
    verified: D.resources.filter(function (r) { return r.verified === "已核验"; }).length
  };

  /* ================= 侧栏导航 ================= */
  function renderNav() {
    var nav = $("#nav");
    var html = "";
    html += '<div class="nav-group"><div class="nav-title">视图</div>';
    var views = [["path", "学习路径"], ["map", "知识地图"], ["graph", "依赖关系图"]];
    views.forEach(function (v) {
      html += '<button class="nav-item' + (state.view === v[0] ? " active" : "") + '" data-view="' + v[0] + '"><span class="dot" style="background:var(--primary)"></span>' + v[1] + "</button>";
    });
    html += "</div>";
    html += '<div class="nav-group"><div class="nav-title">资料与工具</div>';
    var tools = [["resources", "资料中心", stats.resources], ["glossary", "术语表", stats.glossary], ["projects", "实践项目", stats.projects], ["selection", "架构选型指南"], ["paths", "双学习路径"], ["about", "研究与质量说明"]];
    tools.forEach(function (t) {
      html += '<button class="nav-item' + (state.view === t[0] ? " active" : "") + '" data-view="' + t[0] + '"><span class="dot" style="background:var(--teal)"></span>' + t[1] +
        (t[2] != null ? '<span class="count">' + t[2] + "</span>" : "") + "</button>";
    });
    html += "</div>";
    html += '<div class="nav-group"><div class="nav-title">知识领域</div>';
    D.domains.forEach(function (d) {
      var n = D.modules.filter(function (m) { return m.domain === d.id; }).length;
      html += '<button class="nav-item' + (state.view === "map" && state.domainFilter === d.id ? " active" : "") + '" data-domain="' + d.id + '"><span class="dot" style="background:' + d.color + '"></span>' + esc(d.name) + '<span class="count">' + n + "</span></button>";
    });
    html += "</div>";
    html += '<div class="nav-group"><div class="nav-title">学习阶段</div>';
    D.stages.forEach(function (s) {
      var n = D.modules.filter(function (m) { return m.stage === s.id; }).length;
      html += '<button class="nav-item' + (state.view === "path" && state.stageFilter === s.id ? " active" : "") + '" data-stage="' + s.id + '"><span class="dot" style="background:var(--border-2)"></span>' + esc(s.name) + " · " + esc(s.title) + '<span class="count">' + n + "</span></button>";
    });
    html += "</div>";
    nav.innerHTML = html;
    $$("[data-view]", nav).forEach(function (b) {
      b.addEventListener("click", function () { switchView(b.getAttribute("data-view")); });
    });
    $$("[data-domain]", nav).forEach(function (b) {
      b.addEventListener("click", function () {
        state.domainFilter = b.getAttribute("data-domain");
        switchView("map");
      });
    });
    $$("[data-stage]", nav).forEach(function (b) {
      b.addEventListener("click", function () {
        state.stageFilter = b.getAttribute("data-stage");
        switchView("path");
      });
    });
  }

  /* ================= 视图：学习路径 ================= */
  function moduleCard(m) {
    var d = domainOf(m.domain), s = stageOf(m.stage);
    var done = isDone(m.id);
    var prereqNames = (m.prerequisites || []).map(function (p) { var pm = byId(p); return pm ? pm.title : p; });
    return '<div class="module-card' + (done ? " done" : "") + '" data-module="' + m.id + '" role="button" tabindex="0">' +
      '<div class="mc-top"><span class="dot" style="width:8px;height:8px;border-radius:50%;background:' + d.color + ';flex:none"></span>' +
      "<h3>" + esc(m.title) + "</h3></div>" +
      '<div class="en">' + esc(m.en) + "</div>" +
      '<div class="summary">' + esc(m.summary) + "</div>" +
      '<div class="mc-foot">' +
      '<span class="tag ' + (IMP_CLASS[m.importance] || "") + '">' + esc(m.importance) + "</span>" +
      '<span class="tag diff">难度 ' + "●".repeat(m.difficulty) + "○".repeat(3 - m.difficulty) + "</span>" +
      (prereqNames.length ? '<span class="tag prereq">前置: ' + esc(prereqNames.join("、")) + "</span>" : "") +
      '<span class="tag check" data-check="' + m.id + '">' + (done ? "✓ 已完成" : "标记完成") + "</span>" +
      "</div></div>";
  }

  function renderPathView() {
    var done = getDone();
    var pct = stats.modules ? Math.round(done.length / stats.modules * 100) : 0;
    var html = "";
    html += '<div class="hero"><h2>从零基础到企业级自动化系统</h2><p>' + esc(D.meta.intro) + "</p></div>";
    html += '<div class="stats-grid">' +
      statCard(stats.domains, "知识领域") + statCard(stats.stages, "学习阶段") + statCard(stats.modules, "知识模块") +
      statCard(stats.resources, "参考资料") + statCard(stats.glossary, "术语条目") + statCard(stats.projects, "实践项目") +
      "</div>";
    html += '<div class="filters"><span class="f-label">按阶段筛选：</span><button class="chip' + (state.stageFilter === "all" ? " active" : "") + '" data-sf="all">全部</button>';
    D.stages.forEach(function (s) {
      html += '<button class="chip' + (state.stageFilter === s.id ? " active" : "") + '" data-sf="' + s.id + '">' + esc(s.name) + "</button>";
    });
    html += '<span class="f-label" style="margin-left:12px">重要程度：</span><button class="chip' + (state.impFilter === "all" ? " active" : "") + '" data-imf="all">全部</button>' +
      '<button class="chip' + (state.impFilter === "核心必修" ? " active" : "") + '" data-imf="核心必修">核心必修</button>' +
      '<button class="chip' + (state.impFilter === "建议掌握" ? " active" : "") + '" data-imf="建议掌握">建议掌握</button>' +
      '<button class="chip' + (state.impFilter === "进阶选修" ? " active" : "") + '" data-imf="进阶选修">进阶选修</button></div>';
    var stages = state.stageFilter === "all" ? D.stages : [stageOf(state.stageFilter)];
    stages.forEach(function (s) {
      var mods = D.modules.filter(function (m) { return m.stage === s.id && (state.impFilter === "all" || m.importance === state.impFilter); });
      var doneN = D.modules.filter(function (m) { return m.stage === s.id && done.indexOf(m.id) >= 0; }).length;
      html += '<section class="stage-section" id="' + s.id + '">' +
        '<div class="stage-head"><h2>' + esc(s.name) + " · " + esc(s.title) + '</h2><span class="weeks">' + esc(s.weeks) + " · 完成 " + doneN + "/" + D.modules.filter(function (m) { return m.stage === s.id; }).length + "</span></div>" +
        '<p class="stage-goal"><b style="color:var(--text)">目标：</b>' + esc(s.goal) + "</p>" +
        '<p class="stage-goal"><b style="color:var(--text)">前置：</b>' + esc(s.prereq) + "</p>" +
        '<div class="stage-exit"><b>完成标准：</b>' + esc(s.exit) + "</div>" +
        '<div class="module-grid">' + mods.map(moduleCard).join("") + "</div></section>";
    });
    $("#main").innerHTML = html;
    bindModuleCards();
    $$("[data-sf]").forEach(function (b) { b.addEventListener("click", function () { state.stageFilter = b.getAttribute("data-sf"); renderPathView(); renderNav(); }); });
    $$("[data-imf]").forEach(function (b) { b.addEventListener("click", function () { state.impFilter = b.getAttribute("data-imf"); renderPathView(); }); });
  }
  function statCard(n, label) { return '<div class="stat-card"><div class="num">' + n + '</div><div class="label">' + label + "</div></div>"; }

  /* ================= 视图：知识地图 ================= */
  function renderMapView() {
    var html = '<div class="hero"><h2>知识地图：领域 → 模块 → 知识点</h2><p>七个知识领域覆盖 37 个模块。展开领域查看模块与核心知识点，点击知识点进入模块详情；标注了前置依赖的模块需要先完成前置学习。</p></div>';
    D.domains.forEach(function (d) {
      var mods = D.modules.filter(function (m) { return m.domain === d.id; });
      if (state.domainFilter !== "all" && d.id !== state.domainFilter) return;
      html += '<div class="map-domain"><header data-dom="' + d.id + '"><span class="bar" style="background:' + d.color + '"></span><h3>' + esc(d.name) + '</h3><span class="en">' + esc(d.en) + " · " + mods.length + " 模块</span></header>" +
        '<div class="body"><p class="desc">' + esc(d.desc) + "</p>";
      mods.forEach(function (m) {
        html += '<div style="margin-bottom:10px"><button class="kp-item" data-module="' + m.id + '" style="width:100%;font-weight:600;color:var(--primary)">' + esc(m.title) +
          ' <span class="kp-mod">' + esc(m.en) + " · " + esc(m.importance) + " · 难度 " + m.difficulty + "/3</span></button>";
        html += '<div class="kp-list" style="margin-top:6px">' + m.keyConcepts.map(function (kc) {
          return '<div class="kp-item" data-module="' + m.id + '">' + esc(kc) + '<span class="kp-mod">来自模块：' + esc(m.title) + "</span></div>";
        }).join("") + "</div></div>";
      });
      html += "</div></div>";
    });
    $("#main").innerHTML = html;
    bindModuleCards();
  }

  /* ================= 视图：依赖关系图 ================= */
  function renderGraphView() {
    var html = '<div class="hero"><h2>模块依赖关系图</h2><p>按知识依赖计算的分层布局：横向为依赖层级，纵向为同层模块。实线表示前置依赖关系。点击节点查看模块详情；滚轮缩放，拖拽平移；高亮显示与当前选中模块直接相关的连线。</p></div>' +
      '<div class="graph-toolbar">' +
      '<button class="btn" id="gz-in">＋ 放大</button><button class="btn" id="gz-out">－ 缩小</button><button class="btn" id="gz-reset">重置视图</button>' +
      '<span style="font-size:12px;color:var(--text-3)">共 ' + stats.modules + " 个模块节点</span></div>" +
      '<div class="graph-wrap"><svg id="graph-svg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet"><g id="graph-g"></g></svg>' +
      '<div class="graph-legend">' + D.domains.map(function (d) { return '<span class="lg"><span class="sw" style="background:' + d.color + '"></span>' + esc(d.name) + "</span>"; }).join("") + "</div></div>";
    $("#main").innerHTML = html;
    drawGraph();
    $("#gz-in").addEventListener("click", function () { zoomBy(1.25); });
    $("#gz-out").addEventListener("click", function () { zoomBy(0.8); });
    $("#gz-reset").addEventListener("click", function () { state.graph = { scale: 1, tx: 0, ty: 0 }; applyGraphTransform(); });
    setupGraphInteraction();
  }

  var graphLayout = null;
  function computeGraphLayout() {
    var mods = D.modules.slice();
    var layer = {};
    function getLayer(id, seen) {
      if (layer[id] != null) return layer[id];
      if (seen[id]) return 0; // 防御环
      seen[id] = true;
      var m = byId(id);
      var ps = (m && m.prerequisites) || [];
      var l = 0;
      ps.forEach(function (p) { if (byId(p)) l = Math.max(l, getLayer(p, seen) + 1); });
      layer[id] = l;
      return l;
    }
    mods.forEach(function (m) { getLayer(m.id, {}); });
    var byLayer = {};
    mods.forEach(function (m) {
      var l = layer[m.id];
      (byLayer[l] = byLayer[l] || []).push(m);
    });
    var order = D.stages.map(function (s) { return s.id; });
    Object.keys(byLayer).forEach(function (l) {
      byLayer[l].sort(function (a, b) {
        var ia = order.indexOf(a.stage), ib = order.indexOf(b.stage);
        return ia - ib || a.title.localeCompare(b.title, "zh");
      });
    });
    var NW = 148, NH = 46, CW = 216, RH = 62;
    var maxRows = 1;
    Object.keys(byLayer).forEach(function (l) { maxRows = Math.max(maxRows, byLayer[l].length); });
    var pos = {};
    Object.keys(byLayer).forEach(function (l) {
      var col = byLayer[l], H = col.length * RH;
      var y0 = (maxRows * RH - H) / 2;
      col.forEach(function (m, i) { pos[m.id] = { x: 40 + l * CW, y: 30 + y0 + i * RH, w: NW, h: NH, layer: l }; });
    });
    var edges = [];
    mods.forEach(function (m) {
      (m.prerequisites || []).forEach(function (p) {
        if (pos[p] && pos[m.id]) edges.push({ from: p, to: m.id });
      });
    });
    return { pos: pos, edges: edges, width: 40 + (Object.keys(byLayer).length) * CW + 40, height: 30 + maxRows * RH + 40 };
  }

  function drawGraph() {
    graphLayout = computeGraphLayout();
    var g = $("#graph-g");
    var svg = $("#graph-svg");
    svg.setAttribute("viewBox", "0 0 " + graphLayout.width + " " + graphLayout.height);
    var parts = [];
    graphLayout.edges.forEach(function (e) {
      var a = graphLayout.pos[e.from], b = graphLayout.pos[e.to];
      var x1 = a.x + a.w, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2;
      var mx = (x1 + x2) / 2;
      parts.push('<path class="gedge" data-edge="' + e.from + "->" + e.to + '" d="M' + x1 + " " + y1 + " C" + mx + " " + y1 + "," + mx + " " + y2 + "," + x2 + " " + y2 + '"/>');
    });
    D.modules.forEach(function (m) {
      var p = graphLayout.pos[m.id];
      if (!p) return;
      var d = domainOf(m.domain);
      var done = isDone(m.id);
      var short = m.title.length > 9 ? m.title.slice(0, 9) + "…" : m.title;
      parts.push('<g class="gnode' + (done ? " done" : "") + '" data-module="' + m.id + '" transform="translate(' + p.x + "," + p.y + ')">' +
        '<rect width="' + p.w + '" height="' + p.h + '" rx="8" fill="' + d.color + '14" stroke="' + d.color + '"/>' +
        '<text x="10" y="18" font-weight="600">' + esc(short) + "</text>" +
        '<text x="10" y="34" fill="#667085" font-size="9.5">' + esc(stageOf(m.stage).name) + " · " + esc(m.importance) + "</text>" +
        "</g>");
    });
    g.innerHTML = parts.join("");
    bindModuleCards(g);
    applyGraphTransform();
  }

  function applyGraphTransform() {
    var g = $("#graph-g");
    if (!g) return;
    g.setAttribute("transform", "translate(" + state.graph.tx + "," + state.graph.ty + ") scale(" + state.graph.scale + ")");
  }
  function zoomBy(f) {
    state.graph.scale = Math.min(2.5, Math.max(0.4, state.graph.scale * f));
    applyGraphTransform();
  }
  function setupGraphInteraction() {
    var svg = $("#graph-svg");
    if (!svg) return;
    var drag = null;
    svg.addEventListener("mousedown", function (e) {
      if (e.target.closest(".gnode")) return;
      drag = { x: e.clientX, y: e.clientY, tx: state.graph.tx, ty: state.graph.ty };
    });
    window.addEventListener("mousemove", function (e) {
      if (!drag) return;
      var r = svg.getBoundingClientRect();
      var vb = svg.viewBox.baseVal;
      var k = vb.width / r.width;
      state.graph.tx = drag.tx + (e.clientX - drag.x) * k;
      state.graph.ty = drag.ty + (e.clientY - drag.y) * k;
      applyGraphTransform();
    });
    window.addEventListener("mouseup", function () { drag = null; });
    svg.addEventListener("wheel", function (e) {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.12 : 0.89);
    }, { passive: false });
    svg.addEventListener("click", function (e) {
      var node = e.target.closest(".gnode");
      if (node) highlightGraph(node.getAttribute("data-module"));
    });
  }
  function highlightGraph(id) {
    $$(".gnode").forEach(function (n) { n.classList.toggle("selected", n.getAttribute("data-module") === id); });
    $$(".gedge").forEach(function (p) {
      var rel = p.getAttribute("data-edge").indexOf(id) >= 0;
      p.classList.toggle("hl", rel);
    });
  }

  /* ================= 视图：资料中心 ================= */
  function renderResourcesView() {
    var types = {};
    D.resources.forEach(function (r) { types[r.type] = 1; });
    var html = '<div class="hero"><h2>参考资料库</h2><p>共 ' + stats.resources + " 条，按四个层级组织：必读（" + stats.must + " 条）/ 实践 / 深入研究 / 参考。每条资料注明推荐原因、阅读重点与核验状态。已核验 " + stats.verified + " 条（2026-10-19 实际打开确认）。</p></div>";
    html += '<div class="res-filters"><span class="f-label">层级：</span>';
    ["all", "must", "practice", "deep", "ref", "case"].forEach(function (lv) {
      html += '<button class="chip' + (state.resLevel === lv ? " active" : "") + '" data-rl="' + lv + '">' + (lv === "all" ? "全部" : LEVEL_NAME[lv]) + "</button>";
    });
    html += '<span class="f-label" style="margin-left:10px">类型：</span><button class="chip' + (state.resType === "all" ? " active" : "") + '" data-rt="all">全部</button>';
    Object.keys(types).forEach(function (t) {
      html += '<button class="chip' + (state.resType === t ? " active" : "") + '" data-rt="' + esc(t) + '">' + esc(t) + "</button>";
    });
    html += "</div>";
    var list = D.resources.filter(function (r) {
      return (state.resLevel === "all" || r.level === state.resLevel) && (state.resType === "all" || r.type === state.resType);
    });
    html += '<div class="res-table">' + list.map(resCard).join("") + "</div>";
    $("#main").innerHTML = html;
    $$("[data-rl]").forEach(function (b) { b.addEventListener("click", function () { state.resLevel = b.getAttribute("data-rl"); renderResourcesView(); }); });
    $$("[data-rt]").forEach(function (b) { b.addEventListener("click", function () { state.resType = b.getAttribute("data-rt"); renderResourcesView(); }); });
    $$("[data-module]").forEach(function (b) { b.addEventListener("click", function () { openModule(b.getAttribute("data-module")); }); });
  }
  function resCard(r) {
    return '<div class="res-card" id="res-' + r.id + '">' +
      '<div class="rc-head"><h3><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + "</a></h3>" +
      '<span class="level-badge level-' + r.level + '">' + LEVEL_NAME[r.level] + "</span></div>" +
      '<div class="rc-meta"><span>' + esc(r.org) + "</span><span>" + esc(r.type) + "</span><span>" + esc(r.date) + "</span>" +
      '<span class="' + (r.verified === "已核验" ? "verified-yes" : "verified-no") + '">' + (r.verified === "已核验" ? "✓ 链接已核验" : "◌ " + esc(r.verified)) + "</span></div>" +
      '<div class="rc-body"><b>为什么读它：</b>' + esc(r.why) + "<br><b>重点看：</b>" + esc(r.focus) + "<br><b>读后能力：</b>" + esc(r.outcome) + "</div>" +
      (r.unique ? '<div class="rc-body"><b>独特价值：</b>' + esc(r.unique) + "</div>" : "") +
      (r.note ? '<div class="rc-body" style="color:var(--amber)"><b>注意：</b>' + esc(r.note) + "</div>" : "") +
      '<div class="rc-mods">关联模块：' + r.modules.map(function (mid) {
        var m = byId(mid); return m ? '<button class="mod-link" data-module="' + mid + '">' + esc(m.title) + "</button>" : "";
      }).join("") + "</div></div>";
  }

  /* ================= 视图：术语表 ================= */
  function renderGlossaryView(q) {
    var kw = (q || "").trim().toLowerCase();
    var list = D.glossary.filter(function (g) {
      return !kw || g.term.toLowerCase().indexOf(kw) >= 0 || (g.en || "").toLowerCase().indexOf(kw) >= 0 || g.def.toLowerCase().indexOf(kw) >= 0;
    });
    var html = '<div class="hero"><h2>术语表</h2><p>共 ' + stats.glossary + " 条中英文术语。每个术语给出通俗解释，可点击关联概念进入对应模块。</p></div>" +
      '<div class="filters"><input id="gloss-search" class="searchbox" style="flex:1;max-width:420px" placeholder="搜索术语（中/英文）…" value="' + esc(q || "") + '"><span class="f-label">' + list.length + " / " + stats.glossary + " 条</span></div>" +
      '<div class="glossary-grid">' + list.map(function (g) {
        return '<div class="term-card"><div class="t-head"><h3>' + esc(g.term) + '</h3><span class="en">' + esc(g.en) + "</span></div><p>" + esc(g.def) + "</p>" +
          '<div class="rc-mods" style="margin-top:8px">' + g.related.map(function (mid) {
            var m = byId(mid); return m ? '<button class="mod-link" data-module="' + mid + '">' + esc(m.title) + "</button>" : "";
          }).join("") + "</div></div>";
      }).join("") + "</div>";
    $("#main").innerHTML = html;
    var input = $("#gloss-search");
    if (input) {
      input.addEventListener("input", function () {
        var v = input.value;
        renderGlossaryView(v);
        var ni = $("#gloss-search"); if (ni) { ni.focus(); ni.setSelectionRange(v.length, v.length); }
      });
    }
    $$("[data-module]").forEach(function (b) { b.addEventListener("click", function () { openModule(b.getAttribute("data-module")); }); });
  }

  /* ================= 视图：实践项目 ================= */
  function renderProjectsView() {
    var html = '<div class="hero"><h2>实践项目</h2><p>三个递进式核心项目（入门 → 进阶 → 综合）+ 两个专项项目。每个项目含业务目标、流程、技术选型、前置知识、实施步骤、验收标准、异常测试与扩展方向。所有项目均为教学示例（自行设计），非企业真实案例。</p></div>';
    D.projects.forEach(function (p) {
      html += '<div class="project-card" id="' + p.id + '"><h3>' + esc(p.title) + '</h3><div class="level">' + esc(p.level) + "</div>" +
        "<p style=\"font-size:13.5px;color:var(--text-2);margin:8px 0 0\"><b style=\"color:var(--text)\">业务目标：</b>" + esc(p.goal) + "</p>" +
        '<div class="flow">' + esc(p.flow) + "</div>" +
        '<div style="font-size:13px"><b>技术选型：</b>' + p.stack.map(esc).join(" · ") + "</div>" +
        '<div class="cols">' +
        "<div><h5>前置模块</h5><ul>" + p.prerequisites.map(function (id) { var m = byId(id); return "<li>" + (m ? '<a href="#" data-module="' + id + '">' + esc(m.title) + "</a>" : id) + "</li>"; }).join("") + "</ul></div>" +
        "<div><h5>实施步骤</h5><ol>" + p.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></div>" +
        "<div><h5>验收标准</h5><ul>" + p.acceptance.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></div>" +
        "<div><h5>异常测试</h5><ul>" + p.failureTests.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></div>" +
        "<div><h5>可扩展方向</h5><ul>" + p.extensions.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul></div>" +
        "</div><div class=\"evidence\">证据说明：" + esc(p.evidence) + "</div></div>";
    });
    $("#main").innerHTML = html;
    $$("[data-module]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openModule(b.getAttribute("data-module")); }); });
  }

  /* ================= 视图：架构选型 ================= */
  function renderSelectionView() {
    var html = '<div class="hero"><h2>架构选型指南</h2><p>五个高频选型问题与判断依据。核心原则：每个「升级到更复杂方案」的决定，都必须有「更简单方案为何不够」的论证。</p></div>';
    D.selection.forEach(function (s) {
      html += '<div class="sel-card"><h3>' + esc(s.question) + "</h3>";
      s.options.forEach(function (o) {
        html += '<div class="sel-opt"><div class="choice">' + esc(o.choice) + '</div><div class="when"><b>适用：</b>' + esc(o.when) + "</div>" +
          '<div class="pc"><span>' + esc(o.pros) + '</span><span class="cons">' + esc(o.cons) + "</span></div></div>";
      });
      html += '<div class="sel-basis">依据：' + esc(s.basis) + "</div></div>";
    });
    $("#main").innerHTML = html;
  }

  /* ================= 视图：双路径 ================= */
  function renderPathsView() {
    var html = '<div class="hero"><h2>两种学习路径</h2><p>' + esc(D.paths.common) + "</p></div>";
    ["A", "B"].forEach(function (k) {
      var p = D.paths[k];
      html += '<div class="path-card"><h3>' + esc(p.name) + '</h3><div class="idea">' + esc(p.idea) + "</div>" +
        '<div class="path-steps">' + p.route.map(function (r) { return '<span class="path-step">' + esc(r) + "</span>"; }).join("") + "</div>" +
        '<div class="pc-cols"><div><h5>优点</h5><ul>' + p.pros.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
        "<div><h5>局限</h5><ul>" + p.cons.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div></div>" +
        '<div style="font-size:13px;margin-top:8px"><b>适合人群：</b>' + esc(p.fit) + "</div>" +
        '<div class="handoff"><b>与另一路径的衔接：</b>' + esc(p.handoff) + "</div></div>";
    });
    $("#main").innerHTML = html;
  }

  /* ================= 视图：研究与质量说明 ================= */
  function renderAboutView() {
    var r = D.research;
    var html = '<div class="hero"><h2>体系说明与研究方法</h2><p>本页面为自包含单文件 HTML：知识体系数据、渲染逻辑与样式全部内嵌，无外部依赖，可离线打开。进度记录使用浏览器 localStorage；若浏览器禁用存储，进度仅在当次会话有效。</p></div>';
    html += '<div class="about-section"><h3>适用对象与使用方式</h3><p>' + esc(D.meta.audience) + "</p><p>" + esc(D.meta.method) + "</p><ul>" + D.meta.principles.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>";
    html += '<div class="about-section"><h3>研究覆盖范围</h3><p>' + esc(r.coverage) + "</p></div>";
    html += '<div class="about-section"><h3>来源类型与证据分级</h3><p>' + esc(r.sourceTypes) + "</p></div>";
    html += '<div class="about-section"><h3>优先级与学习顺序的确定方式</h3><p>' + esc(r.prioritization) + "</p></div>";
    html += '<div class="about-section"><h3>已知缺口与不确定性</h3><p>' + esc(r.gaps) + "</p></div>";
    html += '<div class="about-section"><h3>测试说明</h3><p>' + esc(r.tested) + "</p></div>";
    html += '<div class="about-section"><h3>版本信息</h3><p>体系版本 ' + esc(D.meta.version) + " · 资料核验日期 " + esc(D.meta.updated) + " · 共 " + stats.modules + " 模块 / " + stats.resources + " 条资料 / " + stats.glossary + " 条术语 / " + stats.projects + " 个项目</p></div>";
    $("#main").innerHTML = html;
  }

  /* ================= 详情面板 ================= */
  function openModule(id) {
    var m = byId(id);
    if (!m) return;
    state.selected = id;
    var d = domainOf(m.domain), s = stageOf(m.stage);
    var done = isDone(id);
    var head = '<div class="detail-head">' +
      '<div class="kicker">' + esc(s.name) + " · " + esc(s.title) + " · " + esc(d.name) + "</div>" +
      "<h2>" + esc(m.title) + '</h2><div class="en">' + esc(m.en) + "</div>" +
      '<button class="detail-close" id="detail-close" aria-label="关闭详情">✕</button></div>';
    var html = head + '<div class="detail-body">';
    html += '<div class="kv"><span class="tag ' + (IMP_CLASS[m.importance] || "") + '">' + esc(m.importance) + "</span>" +
      '<span class="tag diff">难度 ' + "●".repeat(m.difficulty) + "○".repeat(3 - m.difficulty) + "</span>" +
      '<button class="tag check" id="detail-check">' + (done ? "✓ 已完成（点击取消）" : "标记为已完成") + "</button></div>";
    html += '<div class="callout info">' + esc(m.summary) + "</div>";
    html += section("学习目标", ol(m.objectives));
    if (m.prerequisites && m.prerequisites.length) {
      html += section("前置知识", '<div class="kv">' + m.prerequisites.map(function (p) {
        var pm = byId(p); return pm ? '<button class="mod-link" data-gomodule="' + p + '">' + esc(pm.title) + "</button>" : "";
      }).join("") + "</div>");
    }
    html += section("核心概念", ul(m.keyConcepts));
    html += renderModuleResources(m);
    html += section("实践练习", ul(m.practice));
    html += section("验收标准", ul(m.assessment));
    html += '<section><h4>常见误区</h4><div class="callout warn">' + ul(m.mistakes) + "</div></section>";
    if (m.next && m.next.length) {
      html += section("下一步学习", '<div class="kv">' + m.next.map(function (n) {
        var nm = byId(n); return nm ? '<button class="mod-link" data-gomodule="' + n + '">' + esc(nm.title) + "</button>" : "";
      }).join("") + "</div>");
    }
    if (m.related && m.related.length) {
      html += section("相关模块", '<div class="kv">' + m.related.map(function (n) {
        var nm = byId(n); return nm ? '<button class="mod-link" data-gomodule="' + n + '">' + esc(nm.title) + "</button>" : "";
      }).join("") + "</div>");
    }
    html += "</div>";
    $("#detail-content").innerHTML = html;
    $("#detail").classList.add("open");
    $("#detail-close").addEventListener("click", closeDetail);
    $("#detail-check").addEventListener("click", function () {
      toggleDone(id); openModule(id); renderCurrentView(); updateProgressUI();
    });
    $$("[data-gomodule]").forEach(function (b) { b.addEventListener("click", function () { openModule(b.getAttribute("data-gomodule")); }); });
    if (state.view === "graph") highlightGraph(id);
  }
  function section(title, body) { return "<section><h4>" + esc(title) + "</h4>" + body + "</section>"; }
  function ul(arr) { return "<ul>" + (arr || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  function ol(arr) { return "<ol>" + (arr || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>"; }
  function renderModuleResources(m) {
    var order = { must: 0, practice: 1, deep: 2, ref: 3, case: 4 };
    var rs = m.resources.map(resOf).filter(Boolean).sort(function (a, b) { return order[a.level] - order[b.level]; });
    if (!rs.length) return "";
    return section("学习资料（按优先级）", rs.map(function (r) {
      return '<div class="res-item"><div class="r-head"><span class="level-badge level-' + r.level + '">' + LEVEL_NAME[r.level] + "</span>" +
        '<span class="r-title"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + "</a></span></div>" +
        '<div class="r-meta">' + esc(r.org) + " · " + esc(r.type) + " · " + esc(r.date) + ' · <span class="' + (r.verified === "已核验" ? "verified-yes" : "verified-no") + '">' + (r.verified === "已核验" ? "✓已核验" : esc(r.verified)) + "</span></div>" +
        '<div class="r-why">' + esc(r.why) + "</div>" +
        '<div class="r-why" style="color:var(--text-3)">重点：' + esc(r.focus) + "</div>" +
        (r.note ? '<div class="r-note">注意：' + esc(r.note) + "</div>" : "") + "</div>";
    }).join(""));
  }
  function closeDetail() {
    $("#detail").classList.remove("open");
    state.selected = null;
  }

  /* ================= 模块卡绑定 ================= */
  function bindModuleCards(root) {
    $$("[data-module]", root || document).forEach(function (el) {
      if (el.getAttribute("data-bound")) return;
      el.setAttribute("data-bound", "1");
      el.addEventListener("click", function (e) {
        if (e.target.closest("[data-check]")) return;
        openModule(el.getAttribute("data-module"));
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModule(el.getAttribute("data-module")); }
      });
    });
    $$("[data-check]").forEach(function (el) {
      if (el.getAttribute("data-bound")) return;
      el.setAttribute("data-bound", "1");
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        toggleDone(el.getAttribute("data-check"));
        renderCurrentView(); updateProgressUI();
        toast(isDone(el.getAttribute("data-check")) ? "已标记完成" : "已取消完成标记");
      });
    });
  }

  /* ================= 搜索 ================= */
  function setupSearch() {
    var input = $("#global-search"), box = $("#search-results");
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { box.classList.remove("open"); box.innerHTML = ""; return; }
      var mods = D.modules.filter(function (m) {
        return m.title.toLowerCase().indexOf(q) >= 0 || m.en.toLowerCase().indexOf(q) >= 0 || m.summary.toLowerCase().indexOf(q) >= 0 ||
          m.keyConcepts.join(" ").toLowerCase().indexOf(q) >= 0;
      }).slice(0, 6);
      var ress = D.resources.filter(function (r) {
        return r.title.toLowerCase().indexOf(q) >= 0 || r.org.toLowerCase().indexOf(q) >= 0 || r.why.toLowerCase().indexOf(q) >= 0;
      }).slice(0, 6);
      var glos = D.glossary.filter(function (g) {
        return g.term.toLowerCase().indexOf(q) >= 0 || (g.en || "").toLowerCase().indexOf(q) >= 0 || g.def.toLowerCase().indexOf(q) >= 0;
      }).slice(0, 6);
      var projs = D.projects.filter(function (p) {
        return p.title.toLowerCase().indexOf(q) >= 0 || p.goal.toLowerCase().indexOf(q) >= 0;
      }).slice(0, 4);
      var html = "";
      if (mods.length) html += '<div class="sr-group">知识模块</div>' + mods.map(function (m) {
        return '<button class="sr-item" data-srmodule="' + m.id + '">' + esc(m.title) + '<span class="sr-sub">' + esc(m.en) + "</span></button>";
      }).join("");
      if (ress.length) html += '<div class="sr-group">参考资料</div>' + ress.map(function (r) {
        return '<button class="sr-item" data-srres="' + r.id + '">' + esc(r.title) + '<span class="sr-sub">' + esc(r.org) + " · " + esc(r.type) + "</span></button>";
      }).join("");
      if (glos.length) html += '<div class="sr-group">术语</div>' + glos.map(function (g) {
        return '<button class="sr-item" data-srgloss="' + esc(g.term) + '">' + esc(g.term) + '<span class="sr-sub">' + esc(g.en) + "</span></button>";
      }).join("");
      if (projs.length) html += '<div class="sr-group">实践项目</div>' + projs.map(function (p) {
        return '<button class="sr-item" data-srproj="' + p.id + '">' + esc(p.title) + '<span class="sr-sub">' + esc(p.level) + "</span></button>";
      }).join("");
      if (!html) html = '<div class="sr-empty">未找到匹配内容</div>';
      box.innerHTML = html;
      box.classList.add("open");
      $$("[data-srmodule]", box).forEach(function (b) { b.addEventListener("click", function () { box.classList.remove("open"); openModule(b.getAttribute("data-srmodule")); }); });
      $$("[data-srres]", box).forEach(function (b) { b.addEventListener("click", function () { box.classList.remove("open"); state.resLevel = "all"; state.resType = "all"; switchView("resources"); var el = $("#res-" + b.getAttribute("data-srres")); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }); });
      $$("[data-srgloss]", box).forEach(function (b) { b.addEventListener("click", function () { box.classList.remove("open"); switchView("glossary"); renderGlossaryView(b.getAttribute("data-srgloss")); }); });
      $$("[data-srproj]", box).forEach(function (b) { b.addEventListener("click", function () { box.classList.remove("open"); switchView("projects"); var el = $("#" + b.getAttribute("data-srproj")); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }); });
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { box.classList.remove("open"); input.blur(); }
      if (e.key === "Enter") { var first = $(".sr-item", box); if (first) first.click(); }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".searchbox") && !e.target.closest("#search-results")) box.classList.remove("open");
    });
  }

  /* ================= 进度 UI ================= */
  function updateProgressUI() {
    var done = getDone();
    var pct = stats.modules ? Math.round(done.length / stats.modules * 100) : 0;
    $("#progress-fill").style.width = pct + "%";
    $("#progress-text").textContent = done.length + "/" + stats.modules + "（" + pct + "%）";
  }

  /* ================= 视图切换 ================= */
  function renderCurrentView() {
    if (state.view === "path") renderPathView();
    else if (state.view === "map") renderMapView();
    else if (state.view === "graph") renderGraphView();
    else if (state.view === "resources") renderResourcesView();
    else if (state.view === "glossary") renderGlossaryView("");
    else if (state.view === "projects") renderProjectsView();
    else if (state.view === "selection") renderSelectionView();
    else if (state.view === "paths") renderPathsView();
    else if (state.view === "about") renderAboutView();
  }
  function switchView(v) {
    state.view = v;
    renderNav();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
    $("#sidebar").classList.remove("open");
  }

  /* ================= 导出与打印 ================= */
  function setupActions() {
    $("#btn-print").addEventListener("click", function () { window.print(); });
    $("#btn-export").addEventListener("click", function () {
      var done = getDone();
      var data = {
        exported: new Date().toISOString(),
        system: "AI Agent 与自动化工作流学习地图 v" + D.meta.version,
        completed: done.map(function (id) { var m = byId(id); return m ? { id: id, title: m.title, stage: m.stage } : { id: id }; }),
        total: stats.modules,
        percent: stats.modules ? Math.round(done.length / stats.modules * 100) : 0
      };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "learning-progress.json";
      a.click();
      URL.revokeObjectURL(a.href);
      toast("进度已导出为 JSON");
    });
    $("#menu-btn").addEventListener("click", function () { $("#sidebar").classList.toggle("open"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeDetail();
        $("#sidebar").classList.remove("open");
        $("#search-results").classList.remove("open");
      }
    });
    if (!storageOK) {
      $("#storage-note").style.display = "";
    }
  }

  /* ================= 初始化 ================= */
  function init() {
    renderNav();
    renderCurrentView();
    updateProgressUI();
    setupSearch();
    setupActions();
  }
  document.addEventListener("DOMContentLoaded", init);
})();
