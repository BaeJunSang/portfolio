// 사용법: node check.js — 데이터 문제가 있으면 목록을 출력하고 exit 1
const fs = require("fs");
const path = require("path");

const REQUIRED = ["id", "title", "year", "category", "featured", "summary", "role",
  "duration", "team", "tools", "intent", "process", "result",
  "tagline", "overview", "problem", "approach", "client", "metrics"];
const CATEGORIES = ["web", "exhibition", "game", "xr"];

function validate(projects, exists) {
  const errors = [];
  const ids = new Set();
  projects.forEach((p, i) => {
    const name = p.id || `#${i}`;
    for (const f of REQUIRED) {
      const v = p[f];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) errors.push(`${name}: ${f} 누락`);
    }
    if (p.id && !/^[a-z0-9-]+$/.test(p.id)) errors.push(`${name}: id는 영문 소문자·숫자·하이픈만`);
    if (ids.has(p.id)) errors.push(`${name}: id 중복`);
    ids.add(p.id);
    if (p.category && !CATEGORIES.includes(p.category)) errors.push(`${name}: category는 web|exhibition|game|xr 중 하나`);
    if (p.tools !== undefined && !Array.isArray(p.tools)) errors.push(`${name}: tools는 배열이어야 함`);
    if (p.process !== undefined && !Array.isArray(p.process)) errors.push(`${name}: process는 배열이어야 함`);
    if (p.year !== undefined && typeof p.year !== "number") errors.push(`${name}: year는 숫자여야 함`);
    if (p.metrics !== undefined && !(Array.isArray(p.metrics) && p.metrics.length === 2 && p.metrics.every(m => Array.isArray(m) && m.length === 2 && m[0] && m[1])))
      errors.push(`${name}: metrics는 [값, 설명] 2개여야 함`);
    const img = p.images || {};
    if (!img.final) errors.push(`${name}: images.final 누락`);
    const files = [img.final, img.sketch, img.video, img.thumb, ...(img.gallery || []), ...(Array.isArray(p.process) ? p.process : []).map(s => s.image)].filter(Boolean);
    for (const f of files) if (!exists(f)) errors.push(`${name}: 파일 없음 ${f}`);
  });
  const featured = projects.filter(p => p.featured);
  if (featured.length !== 3) errors.push(`featured는 3개여야 함 (현재 ${featured.length}개)`);
  if (featured[0] && !(featured[0].images || {}).sketch) errors.push(`${featured[0].id}: 히어로 작품은 images.sketch 필요`);
  return errors;
}

if (require.main === module) {
  const { PROJECTS } = require("./projects.js");
  const errors = validate(PROJECTS, f => fs.existsSync(path.join(__dirname, f)));
  // index.html이 미리 받는 이미지는 첫 큐의 기획·완성 이미지여야 한다
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const pre = [...html.matchAll(/<link rel="preload" as="image" href="([^"]+)"/g)].map(m => m[1]).sort().join(", ");
  const first = PROJECTS[0] && PROJECTS[0].featured ? [PROJECTS[0].images.sketch, PROJECTS[0].images.final].filter(Boolean).sort().join(", ") : "";
  if (pre !== first) errors.push(`index.html preload 이미지(${pre || "없음"})가 첫 큐 이미지(${first || "없음"})와 다름`);
  // 본문 글꼴(make-font.py)을 만든 뒤 새로 생긴 글자: 깨지지는 않지만(CDN 글꼴로 채움) 더 무거워진다
  const GLYPH_SOURCES = ["projects.js", "main.js", "index.html", "project.html", "404.html", "pdf.html"]; // make-font.py의 SOURCES와 같게
  const listed = new Set(fs.readFileSync(path.join(__dirname, "assets/fonts/site-sans.txt"), "utf8"));
  const fresh = [...new Set(GLYPH_SOURCES.map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join(""))]
    .filter(c => c.codePointAt(0) > 0x7e && !/\s/.test(c) && !listed.has(c));
  if (fresh.length) console.log(`참고: 본문 글꼴에 없는 새 글자 ${fresh.length}개(${fresh.slice(0, 20).join("")}). python make-font.py로 다시 만들면 가벼워집니다`);
  // 내려받기용 PDF가 지금 내용으로 만든 것인지 (make-pdf.js가 남긴 해시와 비교)
  const { PDF, STAMP, sourceHash } = require("./make-pdf.js");
  const stamp = fs.existsSync(STAMP) ? fs.readFileSync(STAMP, "utf8").trim() : "";
  if (!fs.existsSync(PDF) || stamp !== sourceHash()) errors.push("assets/baejunsang-portfolio.pdf가 지금 내용과 다름: node make-pdf.js로 다시 만들기");
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`OK: 작품 ${PROJECTS.length}개`);
}

module.exports = { validate };
