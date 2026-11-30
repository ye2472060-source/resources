/* 为所有正文标题补齐稳定 id：node tools/inject-ids.js
   仅处理 h2/h3，已有 id 的跳过；同一文件内保证唯一。
   这样锚点、搜索索引与目录都不依赖运行时生成。 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const files = [];

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) {
      if (name === "assets" || name === "tools" || name.startsWith(".")) continue;
      walk(abs);
    } else if (name.endsWith(".html")) {
      files.push(abs);
    }
  }
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

walk(root);

let changed = 0;
let added = 0;

for (const file of files) {
  let html = fs.readFileSync(file, "utf8");
  const used = new Set();
  let m;
  const idRe = /id="([^"]+)"/g;
  while ((m = idRe.exec(html))) used.add(m[1]);

  const before = html;
  html = html.replace(/<(h2|h3)([^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, inner) => {
    if (/\bid\s*=/.test(attrs)) return full;
    const text = stripTags(inner);
    let base = text.replace(/\s+/g, "-").replace(/[^\w\u4e00-\u9fa5-]/g, "");
    if (!base) return full;
    let id = "s-" + base;
    let n = 2;
    while (used.has(id)) {
      id = "s-" + base + "-" + n;
      n++;
    }
    used.add(id);
    added++;
    return "<" + tag + attrs + ' id="' + id + '">' + inner + "</" + tag + ">";
  });

  if (html !== before) {
    fs.writeFileSync(file, html, "utf8");
    changed++;
  }
}

console.log("files changed:", changed, "ids added:", added);
