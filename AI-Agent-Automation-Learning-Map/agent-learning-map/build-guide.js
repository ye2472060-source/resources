/* 生成 Markdown 伴侣指南：与 HTML 同一数据源，保证内容一致 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const dir = path.join(__dirname, "parts");
const sandbox = { window: {} };
vm.createContext(sandbox);
["data.core.js", "data.modules1.js", "data.modules2.js", "data.modules3.js", "data.resources.js", "data.extra.js"].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sandbox, { filename: f });
});
const D = sandbox.window.DATA;
const byId = (id) => D.modules.filter((m) => m.id === id)[0];
const LEVEL = { must: "必读", practice: "实践", deep: "深入研究", ref: "参考", case: "案例" };
const L = [];
const p = (s) => L.push(s);

p("# AI Agent 与自动化工作流 · 学习路线与资料指南");
p("");
p(`> 体系版本 ${D.meta.version} · 资料核验日期 ${D.meta.updated} · 本文档由学习地图同一数据源生成，与交互式 HTML 内容一致。`);
p("");
p("**统计**：" + ["知识领域 " + D.domains.length, "学习阶段 " + D.stages.length, "知识模块 " + D.modules.length, "参考资料 " + D.resources.length, "术语 " + D.glossary.length, "实践项目 " + D.projects.length].join(" · ") + "。");
p("");
p("## 一、学习路线（按知识依赖排序）");
p("");
D.stages.forEach((s) => {
  p(`### ${s.name} · ${s.title}（${s.weeks}）`);
  p(`- **目标**：${s.goal}`);
  p(`- **前置**：${s.prereq}`);
  p(`- **完成标准**：${s.exit}`);
  D.modules.filter((m) => m.stage === s.id).forEach((m) => {
    p(`  - **${m.title}**（${m.en}）｜${m.importance}｜难度 ${m.difficulty}/3` +
      (m.prerequisites && m.prerequisites.length ? "｜前置：" + m.prerequisites.map((x) => (byId(x) ? byId(x).title : x)).join("、") : "") +
      `｜${m.summary}`);
  });
  p("");
});
p("## 二、两种学习路径");
p("");
["A", "B"].forEach((k) => {
  const t = D.paths[k];
  p(`### ${t.name}`);
  p(`${t.idea}`);
  p(`- 路线：${t.route.join(" → ")}`);
  p(`- 优点：${t.pros.join("；")}`);
  p(`- 局限：${t.cons.join("；")}`);
  p(`- 适合：${t.fit}`);
  p(`- 衔接：${t.handoff}`);
  p("");
});
p(`**共同基础**：${D.paths.common}`);
p("");
p("## 三、参考资料库（按层级）");
p("");
["must", "practice", "deep", "ref", "case"].forEach((lv) => {
  const list = D.resources.filter((r) => r.level === lv);
  if (!list.length) return;
  p(`### ${LEVEL[lv]}（${list.length} 条）`);
  p("");
  list.forEach((r) => {
    p(`- [${r.title}](${r.url}) — ${r.org}｜${r.type}｜${r.date}｜${r.verified === "已核验" ? "✓已核验" : r.verified}`);
    p(`  - 为什么读：${r.why}`);
    p(`  - 重点看：${r.focus}`);
    if (r.note) p(`  - 注意：${r.note}`);
  });
  p("");
});
p("## 四、实践项目");
p("");
D.projects.forEach((pr) => {
  p(`### ${pr.title}（${pr.level}）`);
  p(`- **业务目标**：${pr.goal}`);
  p(`- **流程**：${pr.flow}`);
  p(`- **技术选型**：${pr.stack.join("、")}`);
  p(`- **前置模块**：${pr.prerequisites.map((x) => (byId(x) ? byId(x).title : x)).join("、")}`);
  p(`- **实施步骤**：${pr.steps.map((s, i) => (i + 1) + ") " + s).join("；")}`);
  p(`- **验收标准**：${pr.acceptance.join("；")}`);
  p(`- **异常测试**：${pr.failureTests.join("；")}`);
  p(`- **证据说明**：${pr.evidence}`);
  p("");
});
p("## 五、架构选型速查");
p("");
D.selection.forEach((s) => {
  p(`### ${s.question}`);
  s.options.forEach((o) => {
    p(`- **${o.choice}**：适用——${o.when}。优势：${o.pros}。代价：${o.cons}`);
  });
  p(`- 依据：${s.basis}`);
  p("");
});
p("## 六、研究与质量说明");
p("");
p(`- **研究覆盖**：${D.research.coverage}`);
p(`- **来源类型**：${D.research.sourceTypes}`);
p(`- **优先级确定**：${D.research.prioritization}`);
p(`- **已知缺口**：${D.research.gaps}`);
p(`- **测试说明**：${D.research.tested}`);
p("");
p("## 七、术语索引");
p("");
p(D.glossary.map((g) => `**${g.term}**（${g.en}）：${g.def}`).join("\n\n"));
p("");

const out = path.join(__dirname, "..", "AI-Agent-Learning-Map-学习路线与资料指南.md");
fs.writeFileSync(out, L.join("\n"), "utf8");
console.log("GUIDE OK -> " + out + " (" + (L.join("\n").length / 1024).toFixed(1) + " KB)");
