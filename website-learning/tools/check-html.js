/* 结构化检查：node tools/check-html.js
   - 标签闭合（忽略 void 元素与自闭合标签）
   - 文件内 id 唯一
   - 必备元信息：lang、charset、viewport、title、description
   - 内容页必备：h1、main、至少 4 个带 id 的 section
*/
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

walk(root);

const VOID = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr"
]);

const problems = [];

for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  let html = fs.readFileSync(file, "utf8");
  const scan = html
    .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
    .replace(/<code[\s\S]*?<\/code>/gi, " ");

  const metas = {
    lang: /<html[^>]*\blang="[^"]+"/i.test(scan),
    charset: /<meta[^>]*charset=/i.test(scan),
    viewport: /<meta[^>]*name="viewport"/i.test(scan),
    title: /<title>[^<]+<\/title>/i.test(scan),
    description: /<meta[^>]*name="description"/i.test(scan),
    h1: /<h1[^>]*>[\s\S]*?<\/h1>/i.test(scan),
    main: /<main[^>]*id="main"/i.test(scan),
    sections: (scan.match(/<section[^>]*id="[^"]+"/g) || []).length
  };
  for (const [key, ok] of Object.entries(metas)) {
    if (!ok) problems.push(rel + ": missing " + key);
  }
  if (rel.includes("/") && metas.sections < 4) {
    problems.push(rel + ": only " + metas.sections + " sections with id");
  }

  const ids = new Map();
  const idRe = /\bid="([^"]+)"/g;
  let idm;
  while ((idm = idRe.exec(scan))) {
    ids.set(idm[1], (ids.get(idm[1]) || 0) + 1);
  }
  for (const [id, count] of ids) {
    if (count > 1) problems.push(rel + ": duplicate id '" + id + "' x" + count);
  }

  html = scan;
  html = html.replace(/<!--[\s\S]*?-->/g, " ");
  html = html.replace(/<!DOCTYPE[^>]*>/gi, " ");

  const stack = [];
  const tokenRe = /<\/?([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let m;
  while ((m = tokenRe.exec(html))) {
    const raw = m[0];
    const tag = m[1].toLowerCase();
    const selfClosing = m[3] === "/" || VOID.has(tag);
    if (raw.startsWith("</")) {
      if (!stack.length) {
        problems.push(rel + ": unexpected closing </" + tag + ">");
        continue;
      }
      const top = stack.pop();
      if (top !== tag) {
        problems.push(rel + ": mismatched </" + tag + "> (expected </" + top + ">)");
      }
    } else if (!selfClosing) {
      stack.push(tag);
    }
  }
  if (stack.length) {
    problems.push(rel + ": unclosed tags: " + stack.slice(-5).join(", "));
  }
}

console.log("files checked:", files.length);
if (problems.length) {
  console.log("problems:", problems.length);
  problems.slice(0, 40).forEach((p) => console.log("  - " + p));
  process.exitCode = 1;
} else {
  console.log("HTML structure checks OK");
}
