/* 数据完整性校验：在 Node 中加载所有数据片段并检查引用一致性 */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "parts");

const files = ["data.core.js", "data.modules1.js", "data.modules2.js", "data.modules3.js", "data.resources.js", "data.extra.js"];
const sandbox = { window: {} };
const vm = require("vm");
vm.createContext(sandbox);
for (const f of files) {
  const code = fs.readFileSync(path.join(dir, f), "utf8");
  vm.runInContext(code, sandbox, { filename: f });
}
const D = sandbox.window.DATA;

const errors = [];
const moduleIds = new Set(D.modules.map(m => m.id));
const resourceIds = new Set(D.resources.map(r => r.id));
const domainIds = new Set(D.domains.map(d => d.id));
const stageIds = new Set(D.stages.map(s => s.id));

function checkArr(arr, field, validSet, owner) {
  (arr || []).forEach(x => { if (!validSet.has(x)) errors.push(`${owner}.${field} 引用了不存在的 ID: ${x}`); });
}
D.modules.forEach(m => {
  if (!moduleIds.has(m.id)) errors.push(`模块 ID 冲突: ${m.id}`);
  checkArr(m.prerequisites, "prerequisites", moduleIds, m.id);
  checkArr(m.next, "next", moduleIds, m.id);
  checkArr(m.related, "related", moduleIds, m.id);
  checkArr(m.resources, "resources", resourceIds, m.id);
  if (!domainIds.has(m.domain)) errors.push(`${m.id} domain 无效: ${m.domain}`);
  if (!stageIds.has(m.stage)) errors.push(`${m.id} stage 无效: ${m.stage}`);
  ["summary","objectives","keyConcepts","practice","assessment","mistakes"].forEach(f => {
    if (!m[f] || (Array.isArray(m[f]) && m[f].length === 0)) errors.push(`${m.id} 缺少字段 ${f}`);
  });
});
D.resources.forEach(r => {
  checkArr(r.modules, "modules", moduleIds, r.id);
  if (!/^https?:\/\//.test(r.url)) errors.push(`${r.id} URL 格式错误: ${r.url}`);
  ["title","org","type","date","level","why","focus","outcome","verified"].forEach(f => { if (!r[f]) errors.push(`${r.id} 缺少字段 ${f}`); });
});
D.glossary.forEach(g => checkArr(g.related, "related", moduleIds, "glossary:" + g.term));
D.projects.forEach(p => {
  checkArr(p.prerequisites, "prerequisites", moduleIds, p.id);
  ["goal","flow","stack","steps","acceptance","failureTests","extensions","evidence"].forEach(f => { if (!p[f] || (Array.isArray(p[f]) && p[f].length === 0)) errors.push(`${p.id} 缺少字段 ${f}`); });
});

// 统计（将与 HTML 展示的数字一致）
const stats = {
  domains: D.domains.length,
  stages: D.stages.length,
  modules: D.modules.length,
  resources: D.resources.length,
  glossary: D.glossary.length,
  projects: D.projects.length,
  resourcesByLevel: D.resources.reduce((a, r) => (a[r.level] = (a[r.level] || 0) + 1, a), {}),
  modulesByImportance: D.modules.reduce((a, m) => (a[m.importance] = (a[m.importance] || 0) + 1, a), {}),
  modulesByStage: D.stages.map(s => ({ stage: s.id, n: D.modules.filter(m => m.stage === s.id).length })),
  verified: D.resources.filter(r => r.verified === "已核验").length,
  mustRead: D.resources.filter(r => r.level === "must").length
};
console.log("STATS:", JSON.stringify(stats, null, 1));
if (errors.length) { console.log("\nERRORS (" + errors.length + "):"); errors.forEach(e => console.log(" - " + e)); process.exit(1); }
console.log("\nDATA VALIDATION PASSED");
