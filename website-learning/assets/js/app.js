/* 网站开发与技术基础 · 全站交互
   功能：侧栏导航、章节目录、阅读进度、完成标记、搜索、代码复制、
        上一章/下一章、移动端抽屉、打印增强
   依赖：assets/js/nav-data.js（全站导航元数据） */
(function () {
  "use strict";

  var body = document.body;
  var ROOT = body.getAttribute("data-root") || "";
  var PAGE = body.getAttribute("data-page") || "index.html";
  var META = body.getAttribute("data-title") || document.title;
  var NAV = window.WL_NAV || { groups: [], version: "", updated: "" };

  var ICON_MENU = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  var ICON_SEARCH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var ICON_TOP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';

  /* ---------- 存储 ---------- */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* 隐私模式下写入失败时静默降级 */
      }
    }
  };

  var PROGRESS_KEY = "wl.progress.v1";
  var COLLAPSE_KEY = "wl.nav.collapsed.v1";
  var progress = store.get(PROGRESS_KEY, {});
  var collapsed = store.get(COLLAPSE_KEY, []);

  function isDone(file) {
    return !!progress[file];
  }

  function setDone(file, done) {
    if (done) {
      progress[file] = true;
    } else {
      delete progress[file];
    }
    store.set(PROGRESS_KEY, progress);
    var link = document.querySelector('.nav-group a[data-file="' + file + '"]');
    if (link) {
      link.classList.toggle("is-done", done);
    }
  }

  /* ---------- 工具 ---------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function flatten() {
    var out = [];
    NAV.groups.forEach(function (group) {
      group.items.forEach(function (item) {
        var copy = {};
        for (var k in item) {
          if (Object.prototype.hasOwnProperty.call(item, k)) {
            copy[k] = item[k];
          }
        }
        copy.group = group.id;
        out.push(copy);
      });
    });
    return out;
  }

  var FLAT = flatten();
  var CURRENT = null;
  for (var i = 0; i < FLAT.length; i++) {
    if (FLAT[i].file === PAGE) {
      CURRENT = FLAT[i];
      break;
    }
  }
  var IS_CONTENT_PAGE = PAGE.indexOf("chapters/") === 0 || PAGE.indexOf("electives/") === 0 || PAGE.indexOf("projects/") === 0;

  /* ---------- 移动端顶栏 ---------- */
  function buildTopbar() {
    var shell = document.getElementById("app-shell");
    if (!shell) return;
    var bar = document.createElement("header");
    bar.className = "topbar";
    bar.innerHTML =
      '<button type="button" id="nav-toggle" aria-label="打开导航菜单" aria-expanded="false" aria-controls="sidebar">' + ICON_MENU + "</button>" +
      '<span class="tb-title">' + escapeHtml(CURRENT ? CURRENT.title : META) + "</span>" +
      '<button type="button" id="search-open-mobile" aria-label="搜索全站内容">' + ICON_SEARCH + "</button>";
    body.insertBefore(bar, shell);
  }

  /* ---------- 侧栏 ---------- */
  function buildSidebar() {
    var sidebar = document.getElementById("sidebar");
    if (!sidebar) return;

    var groupsHtml = NAV.groups.map(function (group) {
      var isCollapsed = collapsed.indexOf(group.id) > -1;
      var links = group.items.map(function (item) {
        var current = item.file === PAGE;
        return (
          '<li><a href="' + ROOT + item.file + '" data-file="' + item.file + '"' +
          (current ? ' aria-current="page"' : "") +
          (isDone(item.file) ? ' class="is-done"' : "") + ">" +
          '<span class="nav-index" aria-hidden="true">' + escapeHtml(item.index || "") + "</span>" +
          '<span class="nav-title">' + escapeHtml(item.title) + "</span>" +
          '<span class="nav-done" aria-hidden="true">✓</span>' +
          "</a></li>"
        );
      }).join("");

      return (
        '<div class="nav-group" data-group="' + group.id + '" data-collapsed="' + isCollapsed + '">' +
        '<button class="nav-group-toggle" type="button" aria-expanded="' + (!isCollapsed) + '">' +
        "<span>" + escapeHtml(group.label) + "</span>" + ICON_CHEV + "</button>" +
        "<ul>" + links + "</ul></div>"
      );
    }).join("");

    sidebar.innerHTML =
      '<div class="brand"><a href="' + ROOT + 'index.html">' +
      '<span class="brand-mark" aria-hidden="true">W</span>' +
      "<span><strong>网站开发与技术基础</strong><small>从原理到独立建站的知识库</small></span></a></div>" +
      '<div class="nav-search"><button type="button" id="search-open">' +
      "<span>搜索全站内容</span><span>" + ICON_SEARCH + " <kbd>Ctrl K</kbd></span></button></div>" +
      '<nav class="nav-groups" aria-label="全站导航">' + groupsHtml + "</nav>" +
      '<div class="sidebar-foot">' +
      "<div>版本 " + escapeHtml(NAV.version || "1.0.0") + " · 更新 " + escapeHtml(NAV.updated || "") + "</div>" +
      "<div>纯静态站点：学习进度保存在当前浏览器，不会跨设备同步。</div>" +
      '<div><a href="' + ROOT + 'sources.html#changelog">更新记录</a> · <a href="' + ROOT + 'sources.html">资料来源</a></div>' +
      "</div>";

    sidebar.querySelectorAll(".nav-group-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.closest(".nav-group");
        var id = group.getAttribute("data-group");
        var nowCollapsed = group.getAttribute("data-collapsed") !== "true";
        group.setAttribute("data-collapsed", String(nowCollapsed));
        btn.setAttribute("aria-expanded", String(!nowCollapsed));
        var idx = collapsed.indexOf(id);
        if (nowCollapsed && idx === -1) {
          collapsed.push(id);
        } else if (!nowCollapsed && idx > -1) {
          collapsed.splice(idx, 1);
        }
        store.set(COLLAPSE_KEY, collapsed);
      });
    });

    var active = sidebar.querySelector('a[aria-current="page"]');
    if (active) {
      var top = active.offsetTop;
      if (top > sidebar.clientHeight - 140) {
        sidebar.scrollTop = top - sidebar.clientHeight + 160;
      }
    }
  }

  /* ---------- 阅读进度条 ---------- */
  function buildProgressBar() {
    var bar = document.createElement("div");
    bar.id = "progress-bar";
    bar.setAttribute("aria-hidden", "true");
    body.appendChild(bar);
  }

  function scrollPercent() {
    var article = document.querySelector("main.article");
    if (!article) return 0;
    var rect = article.getBoundingClientRect();
    var total = rect.height - window.innerHeight + 140;
    if (total <= 0) return 100;
    var passed = -rect.top + 100;
    return Math.max(0, Math.min(100, (passed / total) * 100));
  }

  /* ---------- 章节目录与页内进度 ---------- */
  var tocTargets = [];
  var tocLinks = {};
  var readBar = null;
  var readPct = null;

  function buildToc() {
    var panel = document.getElementById("toc-panel");
    var article = document.querySelector("main.article");
    if (!panel || !article) return;

    if (IS_CONTENT_PAGE) {
      panel.innerHTML =
        '<div class="toc-head"><span>本页目录</span><button type="button" id="print-btn">打印 / PDF</button></div>' +
        '<div class="read-meter"><div class="read-meter-bar"><i id="read-bar"></i></div><span id="read-pct">0%</span></div>' +
        '<nav id="toc" aria-label="本页目录"></nav>' +
        '<button class="complete-btn" id="mark-complete" type="button" aria-pressed="' + (isDone(PAGE) ? "true" : "false") + '">' +
        (isDone(PAGE) ? "✓ 已完成（点击取消）" : "标记本章已完成") + "</button>" +
        '<p class="toc-note">完成状态与阅读进度只保存在本机浏览器（localStorage），换设备或清除浏览器数据后会重置。</p>';
    } else {
      panel.innerHTML =
        '<div class="toc-head"><span>本页目录</span><button type="button" id="print-btn">打印 / PDF</button></div>' +
        '<nav id="toc" aria-label="本页目录"></nav>' +
        '<p class="toc-note">按 <kbd>Ctrl</kbd> + <kbd>K</kbd> 可搜索全站。</p>';
    }

    var headings = article.querySelectorAll("h2, h3");
    var items = [];
    var used = {};
    headings.forEach(function (h, idx) {
      if (!h.id) {
        var base = h.textContent.trim().replace(/\s+/g, "-").replace(/[^\w\u4e00-\u9fa5-]/g, "");
        h.id = base ? "s-" + base : "s-" + (idx + 1);
      }
      var id = h.id;
      while (used[id]) {
        id = h.id + "-" + idx;
      }
      h.id = id;
      used[id] = true;
      items.push({ id: id, text: h.textContent.trim(), level: h.tagName === "H2" ? 2 : 3 });
      tocTargets.push(h);
    });

    var toc = panel.querySelector("#toc");
    toc.innerHTML = items.map(function (item) {
      return '<a href="#' + item.id + '" class="toc-h' + item.level + '" data-target="' + item.id + '">' + escapeHtml(item.text) + "</a>";
    }).join("");

    toc.querySelectorAll("a").forEach(function (a) {
      tocLinks[a.getAttribute("data-target")] = a;
    });

    readBar = panel.querySelector("#read-bar");
    readPct = panel.querySelector("#read-pct");

    var printBtn = panel.querySelector("#print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    var completeBtn = panel.querySelector("#mark-complete");
    if (completeBtn) {
      completeBtn.addEventListener("click", function () {
        var next = completeBtn.getAttribute("aria-pressed") !== "true";
        setDone(PAGE, next);
        completeBtn.setAttribute("aria-pressed", String(next));
        completeBtn.textContent = next ? "✓ 已完成（点击取消）" : "标记本章已完成";
        updateSummary();
      });
    }
  }

  function updateToc() {
    if (!tocTargets.length) return;
    var activeId = tocTargets[0].id;
    for (var i = 0; i < tocTargets.length; i++) {
      if (tocTargets[i].getBoundingClientRect().top <= 130) {
        activeId = tocTargets[i].id;
      } else {
        break;
      }
    }
    for (var id in tocLinks) {
      if (Object.prototype.hasOwnProperty.call(tocLinks, id)) {
        tocLinks[id].classList.toggle("active", id === activeId);
      }
    }
  }

  /* ---------- 上一章 / 下一章 ---------- */
  function buildPager() {
    if (!IS_CONTENT_PAGE) return;
    var article = document.querySelector("main.article");
    if (!article) return;
    var idx = FLAT.indexOf(CURRENT);
    if (idx < 0) return;
    var prev = FLAT[idx - 1];
    var next = FLAT[idx + 1];

    var nav = document.createElement("nav");
    nav.className = "chapter-pager";
    nav.setAttribute("aria-label", "章节导航");
    nav.innerHTML =
      (prev
        ? '<a class="prev" href="' + ROOT + prev.file + '"><span>← 上一节</span><strong>' + escapeHtml(prev.title) + "</strong></a>"
        : '<span class="prev empty"></span>') +
      (next
        ? '<a class="next" href="' + ROOT + next.file + '"><span>下一节 →</span><strong>' + escapeHtml(next.title) + "</strong></a>"
        : '<span class="next empty"></span>');
    article.appendChild(nav);
  }

  /* ---------- 搜索 ---------- */
  var overlay = null;
  var input = null;
  var resultsBox = null;
  var indexLoading = false;
  var indexCallbacks = [];
  var selected = -1;

  function loadIndex(cb) {
    if (window.WL_SEARCH) {
      cb();
      return;
    }
    indexCallbacks.push(cb);
    if (indexLoading) return;
    indexLoading = true;
    var s = document.createElement("script");
    s.src = ROOT + "assets/js/search-index.js";
    s.onload = function () {
      indexLoading = false;
      indexCallbacks.forEach(function (fn) { fn(); });
      indexCallbacks = [];
    };
    s.onerror = function () {
      indexLoading = false;
      if (resultsBox) {
        resultsBox.innerHTML = '<p class="search-empty">搜索索引加载失败，请确认 assets/js/search-index.js 存在。</p>';
      }
    };
    document.head.appendChild(s);
  }

  function buildOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "search-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "全站搜索");
    overlay.innerHTML =
      '<div class="search-box">' +
      '<input type="search" id="search-input" placeholder="搜索概念、命令或章节，例如：DNS、TLS、缓存" autocomplete="off" aria-label="搜索关键词">' +
      '<div class="search-results" id="search-results"><p class="search-empty">输入关键词开始搜索。索引覆盖全部章节标题与要点。</p></div>' +
      '<div class="search-hint">↑ ↓ 选择 · Enter 打开 · Esc 关闭</div>' +
      "</div>";
    body.appendChild(overlay);

    input = overlay.querySelector("#search-input");
    resultsBox = overlay.querySelector("#search-results");

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeSearch();
    });
    input.addEventListener("input", function () {
      runSearch(input.value.trim());
    });
    input.addEventListener("keydown", function (e) {
      var links = resultsBox.querySelectorAll("a");
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selected = Math.min(selected + 1, links.length - 1);
        paintSelection(links);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selected = Math.max(selected - 1, 0);
        paintSelection(links);
      } else if (e.key === "Enter") {
        if (selected > -1 && links[selected]) {
          e.preventDefault();
          window.location.href = links[selected].href;
        }
      } else if (e.key === "Escape") {
        closeSearch();
      }
    });
  }

  function paintSelection(links) {
    links.forEach(function (a, i) {
      a.classList.toggle("sel", i === selected);
      if (i === selected) a.scrollIntoView({ block: "nearest" });
    });
  }

  function openSearch() {
    buildOverlay();
    overlay.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    loadIndex(function () {
      input.focus();
      if (input.value.trim()) runSearch(input.value.trim());
    });
  }

  function closeSearch() {
    if (!overlay) return;
    overlay.classList.remove("open");
    document.documentElement.style.overflow = "";
  }

  function runSearch(query) {
    if (!resultsBox) return;
    selected = -1;
    if (!query) {
      resultsBox.innerHTML = '<p class="search-empty">输入关键词开始搜索。索引覆盖全部章节标题与要点。</p>';
      return;
    }
    var index = window.WL_SEARCH || [];
    var terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    var hits = [];

    index.forEach(function (entry) {
      var title = (entry.t || "").toLowerCase();
      var section = (entry.s || "").toLowerCase();
      var text = (entry.x || "").toLowerCase();
      var score = 0;
      for (var i = 0; i < terms.length; i++) {
        var term = terms[i];
        if (title.indexOf(term) > -1) score += 8;
        if (section.indexOf(term) > -1) score += 4;
        if (text.indexOf(term) > -1) score += 1;
        if (score === 0) return;
      }
      hits.push({ entry: entry, score: score });
    });

    hits.sort(function (a, b) { return b.score - a.score; });
    hits = hits.slice(0, 20);

    if (!hits.length) {
      resultsBox.innerHTML = '<p class="search-empty">没有找到「' + escapeHtml(query) + '」，试试更短的关键词或英文术语。</p>';
      return;
    }

    var re = new RegExp("(" + terms.map(escapeRegExp).join("|") + ")", "gi");
    resultsBox.innerHTML = hits.map(function (hit) {
      var e = hit.entry;
      var snippet = e.x || "";
      if (snippet.length > 110) snippet = snippet.slice(0, 110) + "…";
      var highlighted = escapeHtml(snippet).replace(re, "<mark>$1</mark>");
      return (
        '<a href="' + ROOT + e.u + '">' +
        "<strong>" + escapeHtml(e.t) + "</strong>" +
        "<small>" + escapeHtml(e.s) + "</small>" +
        (highlighted ? "<p>" + highlighted + "</p>" : "") +
        "</a>"
      );
    }).join("");
  }

  /* ---------- 代码复制 ---------- */
  function buildCodeTools() {
    document.querySelectorAll("pre").forEach(function (pre) {
      var code = pre.querySelector("code");
      if (!code) return;
      var lang = pre.getAttribute("data-lang") || "code";
      var label = document.createElement("span");
      label.className = "code-lang";
      label.textContent = lang;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "复制";
      btn.setAttribute("aria-label", "复制这段代码");
      btn.addEventListener("click", function () {
        var text = code.innerText;
        var done = function () {
          btn.textContent = "已复制";
          btn.classList.add("done");
          window.setTimeout(function () {
            btn.textContent = "复制";
            btn.classList.remove("done");
          }, 1600);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else {
          fallbackCopy(text, done);
        }
      });
      pre.appendChild(label);
      pre.appendChild(btn);
    });
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {
      /* 复制失败时不打断阅读 */
    }
    body.removeChild(ta);
  }

  /* ---------- 表格包裹（横向滚动） ---------- */
  function wrapTables() {
    document.querySelectorAll("main.article table").forEach(function (table) {
      if (table.parentElement && table.parentElement.classList.contains("table-wrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "table-wrap";
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  /* ---------- 首页进度摘要 ---------- */
  function updateSummary() {
    var box = document.querySelector("[data-progress-summary]");
    if (!box) return;
    var required = null;
    NAV.groups.forEach(function (g) {
      if (g.id === "required") required = g;
    });
    if (!required) return;
    var total = required.items.length;
    var done = required.items.filter(function (item) { return isDone(item.file); }).length;
    var bar = box.querySelector("i");
    var doneEl = box.querySelector("[data-done]");
    var totalEl = box.querySelector("[data-total]");
    if (bar) bar.style.width = (total ? (done / total) * 100 : 0) + "%";
    if (doneEl) doneEl.textContent = String(done);
    if (totalEl) totalEl.textContent = String(total);
  }

  /* ---------- 返回顶部 ---------- */
  function buildBackTop() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-top";
    btn.setAttribute("aria-label", "返回页面顶部");
    btn.innerHTML = ICON_TOP;
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    body.appendChild(btn);
    return btn;
  }

  /* ---------- 初始化 ---------- */
  function init() {
    buildSidebar();
    buildTopbar();
    buildProgressBar();
    buildToc();
    buildPager();
    buildCodeTools();
    wrapTables();
    updateSummary();

    var backTop = buildBackTop();

    var navToggle = document.getElementById("nav-toggle");
    if (navToggle) {
      navToggle.addEventListener("click", function () {
        var open = body.classList.toggle("nav-open");
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
      });
    }

    document.querySelectorAll("#sidebar a").forEach(function (a) {
      a.addEventListener("click", function () {
        body.classList.remove("nav-open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
      });
    });

    var searchOpen = document.getElementById("search-open");
    if (searchOpen) searchOpen.addEventListener("click", openSearch);
    var searchOpenMobile = document.getElementById("search-open-mobile");
    if (searchOpenMobile) searchOpenMobile.addEventListener("click", openSearch);

    document.addEventListener("keydown", function (e) {
      var tag = (e.target.tagName || "").toLowerCase();
      var typing = tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable;
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        openSearch();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape") {
        if (body.classList.contains("nav-open")) {
          body.classList.remove("nav-open");
          if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        }
        closeSearch();
      }
    });

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var pct = scrollPercent();
        var bar = document.getElementById("progress-bar");
        if (bar) bar.style.width = pct + "%";
        if (readBar) readBar.style.width = pct + "%";
        if (readPct) readPct.textContent = Math.round(pct) + "%";
        updateToc();
        backTop.classList.toggle("show", window.scrollY > 500);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    document.querySelectorAll('a[href^="http"]').forEach(function (a) {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    });

    window.addEventListener("beforeprint", function () {
      document.querySelectorAll("details").forEach(function (d) {
        if (!d.open) {
          d.setAttribute("data-was-closed", "1");
          d.open = true;
        }
      });
    });
    window.addEventListener("afterprint", function () {
      document.querySelectorAll("details[data-was-closed]").forEach(function (d) {
        d.open = false;
        d.removeAttribute("data-was-closed");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
