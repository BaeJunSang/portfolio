// 사용법: node check.js — works.js에 문제가 있으면 목록을 출력하고 exit 1
const fs = require("fs");
const path = require("path");

const REQUIRED = ["id", "big", "title", "year", "kind", "tagline", "overview", "problem", "process", "result",
  "client", "role", "period", "team", "tools", "numbers", "hero", "log", "shots"];

function validate(works, exists) {
  const errors = [];
  const ids = new Set();
  works.forEach((w, i) => {
    const name = w.id || `#${i}`;
    for (const f of REQUIRED) {
      const v = w[f];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0 && f !== "shots")) errors.push(`${name}: ${f} 누락`);
    }
    if (w.id && !/^[a-z0-9-]+$/.test(w.id)) errors.push(`${name}: id는 영문 소문자·숫자·하이픈만`);
    if (ids.has(w.id)) errors.push(`${name}: id 중복`);
    ids.add(w.id);
    if (w.year !== undefined && typeof w.year !== "number") errors.push(`${name}: year는 숫자여야 함`);
    if (w.tools !== undefined && !Array.isArray(w.tools)) errors.push(`${name}: tools는 배열이어야 함`);
    const pairs = v => Array.isArray(v) && v.every(m => Array.isArray(m) && m.length === 2 && m[0] && m[1]);
    if (w.numbers !== undefined && !(pairs(w.numbers) && w.numbers.length === 2)) errors.push(`${name}: numbers는 [값, 설명] 2개여야 함`);
    const logOk = Array.isArray(w.log) && w.log.every(l => Array.isArray(l) && (l.length === 2 || l.length === 3) && l[0] && l[1]);
    if (w.log !== undefined && !logOk) errors.push(`${name}: log는 [제목, 설명, 그림 경로(선택)] 목록이어야 함`);
    if (w.shots !== undefined && !pairs(w.shots)) errors.push(`${name}: shots는 [그림 경로, 설명] 목록이어야 함`);
    if (w.link !== undefined && !(Array.isArray(w.link) && w.link.length === 2)) errors.push(`${name}: link는 [글자, 주소]여야 함`);
    const files = [w.hero, w.video, w.logo, ...(logOk ? w.log.map(l => l[2]) : []), ...(pairs(w.shots) ? w.shots.map(s => s[0]) : [])].filter(Boolean);
    for (const f of files) if (!exists(f)) errors.push(`${name}: 파일 없음 ${f}`);
  });
  return errors;
}

if (require.main === module) {
  const { ME, WORKS } = require("./works.js");
  const errors = validate(WORKS, f => fs.existsSync(path.join(__dirname, f)));
  // index.html이 미리 받는 그림은 첫 화면(프로필) 배경이어야 한다
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const pre = (/<link rel="preload" as="image" href="([^"]+)"/.exec(html) || [])[1];
  if (pre !== ME.art) errors.push(`index.html preload 그림(${pre || "없음"})이 첫 화면 배경(${ME.art})과 다름`);
  if (!fs.existsSync(path.join(__dirname, ME.art))) errors.push(`파일 없음 ${ME.art}`);
  // 본문 글꼴(make-font.py)을 만든 뒤 새로 생긴 글자: 깨지지는 않지만(CDN 글꼴로 채움) 더 무거워진다
  const GLYPH_SOURCES = ["works.js", "site.js", "index.html", "work.html", "404.html"]; // make-font.py의 SOURCES와 같게
  const listed = new Set(fs.readFileSync(path.join(__dirname, "assets/fonts/site-sans.txt"), "utf8"));
  const fresh = [...new Set(GLYPH_SOURCES.map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join(""))]
    .filter(c => c.codePointAt(0) > 0x7e && !/\s/.test(c) && !listed.has(c));
  if (fresh.length) console.log(`참고: 본문 글꼴에 없는 새 글자 ${fresh.length}개(${fresh.slice(0, 20).join("")}). python make-font.py로 다시 만들면 가벼워집니다`);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`OK: 작품 ${WORKS.length}개`);
}

module.exports = { validate };
