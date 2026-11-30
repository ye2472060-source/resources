/* 构建脚本：将模板 + 样式 + 数据 + 逻辑内联为单个自包含 HTML */
const fs = require("fs");
const path = require("path");
const dir = __dirname;
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");

const map = {
  "__STYLES__": read("styles.css"),
  "__DATA_CORE__": read("parts/data.core.js"),
  "__DATA_MODULES1__": read("parts/data.modules1.js"),
  "__DATA_MODULES2__": read("parts/data.modules2.js"),
  "__DATA_MODULES3__": read("parts/data.modules3.js"),
  "__DATA_RESOURCES__": read("parts/data.resources.js"),
  "__DATA_EXTRA__": read("parts/data.extra.js"),
  "__APP__": read("app.js")
};

let html = read("template.html");
for (const [k, v] of Object.entries(map)) {
  if (html.indexOf(k) < 0) { console.error("模板中缺少占位符: " + k); process.exit(1); }
  html = html.replace(k, () => v);
}
if (html.indexOf("__") >= 0 && /__[A-Z_]+__/.test(html)) {
  const left = html.match(/__[A-Z_]+__/g);
  console.error("存在未替换占位符: " + left.join(", "));
  process.exit(1);
}
const out = path.join(dir, "..", "AI-Agent-Automation-Learning-Map.html");
fs.writeFileSync(out, html, "utf8");
console.log("BUILD OK -> " + out + " (" + (html.length / 1024).toFixed(1) + " KB)");
