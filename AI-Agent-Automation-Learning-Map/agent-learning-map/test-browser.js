/* 浏览器自动化测试：渲染、交互、控制台错误、响应式截图 */
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const file = "file:///" + path.join(__dirname, "..", "AI-Agent-Automation-Learning-Map.html").replace(/\\/g, "/");
  const browser = await chromium.launch();
  const errors = [];
  const results = [];
  const ok = (name, cond, extra) => { results.push((cond ? "PASS" : "FAIL") + " | " + name + (extra ? " | " + extra : "")); if (!cond) errors.push(name); };

  // ---------- 桌面端 ----------
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  await page.goto(file);
  await page.waitForTimeout(600);

  // 1. 基础渲染
  const title = await page.title();
  ok("页面标题", title.indexOf("AI Agent") >= 0, title);
  const moduleCards = await page.locator(".module-card").count();
  ok("路径视图模块卡数量=37", moduleCards === 37, "实际 " + moduleCards);
  const statNums = await page.locator(".stat-card .num").allTextContents();
  ok("统计卡包含 7/8/37/80/70/5", JSON.stringify(statNums) === JSON.stringify(["7", "8", "37", "80", "70", "5"]), statNums.join(","));
  const navItems = await page.locator(".nav-item").count();
  ok("侧栏导航项=24（3 视图 + 6 工具 + 7 领域 + 8 阶段）", navItems === 24, "实际 " + navItems);
  const external = [];
  page.on("request", (r) => { if (!r.url().startsWith("file://") && !r.url().startsWith("data:")) external.push(r.url()); });

  // 2. 模块详情
  await page.locator(".module-card").first().click();
  await page.waitForTimeout(300);
  ok("详情面板打开", await page.locator("#detail.open").count() === 1);
  const detailH2 = await page.locator("#detail-content h2").textContent();
  ok("详情标题非空", detailH2 && detailH2.length > 2, detailH2);
  const resItems = await page.locator("#detail-content .res-item").count();
  ok("详情含学习资料", resItems >= 1, "资料项 " + resItems);
  const extLinks = await page.locator('#detail-content .res-item a[target="_blank"]').count();
  ok("资料外链可点击", extLinks >= 1);

  // 3. 进度记录
  await page.locator("#detail-check").click();
  await page.waitForTimeout(200);
  const progressText = await page.locator("#progress-text").textContent();
  ok("标记完成后进度=1/37（3%）", progressText.indexOf("1/37") >= 0, progressText);
  const ls = await page.evaluate(() => localStorage.getItem("aalm-progress-v1"));
  ok("localStorage 已写入", ls && ls.indexOf("m-concepts") >= 0, ls);
  await page.locator("#detail-close").click();

  // 4. 视图切换
  for (const [view, sel, minCount, label] of [
    ["map", ".map-domain", 7, "知识地图领域数"],
    ["graph", ".gnode", 37, "依赖图节点数"],
    ["resources", ".res-card", 80, "资料卡片数"],
    ["glossary", ".term-card", 70, "术语卡数"],
    ["projects", ".project-card", 5, "项目卡数"],
    ["selection", ".sel-card", 5, "选型卡数"],
    ["paths", ".path-card", 2, "路径卡数"],
    ["about", ".about-section", 7, "说明区块数"]
  ]) {
    await page.click(`.nav-item[data-view="${view}"]`);
    await page.waitForTimeout(250);
    const c = await page.locator(sel).count();
    ok(label + "=" + minCount, c === minCount, "实际 " + c);
  }

  // 5. 依赖图交互
  await page.click('.nav-item[data-view="graph"]');
  await page.waitForTimeout(300);
  await page.locator(".gnode").nth(10).click();
  await page.waitForTimeout(200);
  ok("图节点点击后选中/高亮", (await page.locator(".gedge.hl").count()) >= 1 || (await page.locator(".gnode.selected").count()) === 1);
  await page.click("#gz-in");
  const t1 = await page.locator("#graph-g").getAttribute("transform");
  await page.click("#gz-out"); await page.click("#gz-out");
  const t2 = await page.locator("#graph-g").getAttribute("transform");
  ok("缩放改变 transform", t1 !== t2, t1 + " -> " + t2);

  // 6. 搜索
  await page.fill("#global-search", "MCP");
  await page.waitForTimeout(250);
  const srItems = await page.locator(".sr-item").count();
  ok("搜索 MCP 有结果", srItems > 0, srItems + " 条");
  await page.locator(".sr-item").first().click();
  await page.waitForTimeout(200);
  ok("点击搜索结果打开详情", await page.locator("#detail.open").count() === 1);
  await page.locator("#detail-close").click();

  // 7. 筛选
  await page.click('.nav-item[data-view="path"]');
  await page.waitForTimeout(200);
  await page.click('[data-sf="s4"]');
  await page.waitForTimeout(200);
  const s4cards = await page.locator(".module-card").count();
  ok("阶段筛选 s4 显示 5 个模块", s4cards === 5, "实际 " + s4cards);
  await page.click('[data-sf="all"]');
  await page.click('[data-imf="核心必修"]');
  await page.waitForTimeout(200);
  const coreCards = await page.locator(".module-card").count();
  ok("重要程度筛选核心必修=28", coreCards === 28, "实际 " + coreCards);
  await page.click('[data-imf="all"]');

  // 8. 资料中心筛选
  await page.click('.nav-item[data-view="resources"]');
  await page.waitForTimeout(200);
  await page.click('[data-rl="must"]');
  await page.waitForTimeout(200);
  const mustCards = await page.locator(".res-card").count();
  ok("必读筛选=28", mustCards === 28, "实际 " + mustCards);
  await page.click('[data-rl="all"]');

  // 9. 进度保持（刷新后）
  await page.reload();
  await page.waitForTimeout(500);
  const progressText2 = await page.locator("#progress-text").textContent();
  ok("刷新后进度保持", progressText2.indexOf("1/37") >= 0, progressText2);

  // 10. 截图（桌面）
  ok("无外部网络请求（完全自包含）", external.length === 0, external.slice(0, 3).join(" ; "));
  await page.click('.nav-item[data-view="path"]');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(__dirname, "shot-desktop-path.png"), fullPage: false });
  await page.click('.nav-item[data-view="graph"]');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(__dirname, "shot-desktop-graph.png") });
  await page.locator(".module-card, .gnode").first().click({ force: true }).catch(() => {});
  await page.click('.nav-item[data-view="map"]');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(__dirname, "shot-desktop-map.png") });

  // ---------- 移动端 ----------
  const mp = await browser.newPage({ viewport: { width: 390, height: 844 } });
  mp.on("pageerror", (e) => errors.push("mobile pageerror: " + e.message));
  await mp.goto(file);
  await mp.waitForTimeout(500);
  ok("移动端模块卡渲染", await mp.locator(".module-card").count() === 37);
  await mp.click("#menu-btn");
  await mp.waitForTimeout(250);
  ok("移动端菜单打开", await mp.locator("#sidebar.open").count() === 1);
  await mp.click('.nav-item[data-view="glossary"]');
  await mp.waitForTimeout(300);
  ok("移动端术语表渲染", await mp.locator(".term-card").count() === 70);
  await mp.screenshot({ path: path.join(__dirname, "shot-mobile.png") });

  await browser.close();

  console.log("===== 测试结果 =====");
  results.forEach((r) => console.log(r));
  if (errors.length) { console.log("\n===== 错误 (" + errors.length + ") ====="); errors.forEach((e) => console.log(" - " + e)); process.exit(1); }
  console.log("\nALL TESTS PASSED");
})().catch((e) => { console.error("TEST RUNNER ERROR:", e); process.exit(1); });
