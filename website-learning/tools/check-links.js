/* 检查站内链接与资源引用：node tools/check-links.js
   - 检查 href/src 指向的本地文件是否存在
   - 检查 #anchor 是否存在于目标文件
   - 跳过 http(s)、mailto、tel、javascript、data
*/
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const htmlFiles = [];

function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const abs = path.join(dir, name);
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) {
      if (name === "assets" || name === "tools" || name.startsWith(".")) continue;
      walk(abs);
    } else if (name.endsWith(".html")) {
      htmlFiles.push(abs);
    }
  }
}

walk(root);

const errors = [];
let checked = 0;

function normalize(p) {
  return p.split(path.sep).join("/");
}

for (const file of htmlFiles) {
  const rel = normalize(path.relative(root, file));
  const html = fs.readFileSync(file, "utf8");
  const cleaned = html
    .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
    .replace(/<code[\s\S]*?<\/code>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const refs = [];
  const re = /(href|src)="([^"]+)"/gi;
  let m;
  while ((m = re.exec(cleaned))) {
    refs.push(m[2]);
  }

  for (const raw of refs) {
    if (!raw || raw.startsWith("http://") || raw.startsWith("https://")) continue;
    if (raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("javascript:") || raw.startsWith("data:")) continue;
    if (raw === "#") continue;

    const [targetPart, hash] = raw.split("#");
    checked++;
    let targetFile = file;
    let targetRel = rel;

    if (targetPart) {
      const clean = targetPart.split("?")[0];
      const abs = path.resolve(path.dirname(file), clean);
      targetFile = abs;
      targetRel = normalize(path.relative(root, abs));
      if (!fs.existsSync(abs)) {
        errors.push(rel + " -> missing file: " + raw);
        continue;
      }
      if (fs.statSync(abs).isDirectory()) {
        errors.push(rel + " -> links to directory: " + raw);
        continue;
      }
    }

    if (hash && targetFile.endsWith(".html")) {
      const targetHtml = fs.readFileSync(targetFile, "utf8");
      const idRe = new RegExp('id="' + hash.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"');
      if (!idRe.test(targetHtml)) {
        errors.push(rel + " -> missing anchor: " + raw);
      }
    }
  }
}

console.log("html files:", htmlFiles.length, "refs checked:", checked);
if (errors.length) {
  console.log("problems:", errors.length);
  errors.forEach((e) => console.log("  - " + e));
  process.exitCode = 1;
} else {
  console.log("all local links and anchors OK");
}
