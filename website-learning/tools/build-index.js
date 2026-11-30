/* 生成全站搜索索引：node tools/build-index.js
   扫描根目录与 chapters/electives/projects 下的 HTML，提取标题、二级/三级标题与摘要，
   输出 assets/js/search-index.js（window.WL_SEARCH）。 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const targets = ["index.html", "curriculum.html", "roadmap.html", "glossary.html", "sources.html"];
const dirs = ["chapters", "electives", "projects"];

for (const dir of dirs) {
  const abs = path.join(root, dir);
  if (fs.existsSync(abs)) {
    for (const file of fs.readdirSync(abs)) {
      if (file.endsWith(".html")) targets.push(dir + "/" + file);
    }
  }
}

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/[，。；、\s]\S*$/, "") + "…";
}

const entries = [];

for (const rel of targets) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) continue;
  const html = fs.readFileSync(abs, "utf8");

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = h1Match
    ? stripTags(h1Match[1])
    : titleMatch
    ? stripTags(titleMatch[1]).split(" · ")[0]
    : rel;

  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const main = mainMatch ? mainMatch[1] : html;

  const ledeMatch = main.match(/<p class="lede"[^>]*>([\s\S]*?)<\/p>/i);
  const firstP = main.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const summary = ledeMatch ? stripTags(ledeMatch[1]) : firstP ? stripTags(firstP[1]) : "";
  if (summary) {
    entries.push({ u: rel, t: pageTitle, s: "本章概览", x: truncate(summary, 150) });
  }

  const headingRe = /<(h2|h3)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  const found = [];
  let match;
  while ((match = headingRe.exec(main))) {
    const attrs = match[2] || "";
    const idMatch = attrs.match(/id="([^"]+)"/i);
    found.push({
      id: idMatch ? idMatch[1] : "",
      level: match[1].toLowerCase(),
      text: stripTags(match[3]),
      headingStart: match.index,
      start: headingRe.lastIndex
    });
  }

  for (let i = 0; i < found.length; i++) {
    const item = found[i];
    if (!item.id || !item.text) continue;
    const end = i + 1 < found.length ? found[i + 1].headingStart : main.length;
    const sectionHtml = main.slice(item.start, Math.max(item.start, end));
    let text = stripTags(sectionHtml);
    if (!text) {
      text = item.text;
    }
    entries.push({
      u: rel + "#" + item.id,
      t: pageTitle,
      s: item.text,
      x: truncate(text, 170)
    });
  }
}

const output =
  "/* 由 tools/build-index.js 自动生成，请勿手工编辑。 */\n" +
  "window.WL_SEARCH = " +
  JSON.stringify(entries, null, 0) +
  ";\n";

fs.writeFileSync(path.join(root, "assets", "js", "search-index.js"), output, "utf8");
console.log("indexed pages:", targets.length, "entries:", entries.length);
