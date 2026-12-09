// 사용법: node check.js — works.js에 문제가 있으면 목록을 출력하고 exit 1
const fs = require("fs");
const path = require("path");

const REQUIRED = ["id", "cat", "big", "title", "year", "kind", "tagline", "overview", "problem", "process", "result",
  "client", "role", "period", "team", "tools", "numbers", "hero", "log", "shots", "highlight"];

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
    if (w.highlight !== undefined && !pairs([w.highlight])) errors.push(`${name}: highlight는 [결과, 설명]이어야 함`);
    if (w.featured !== undefined && !pairs([w.featured])) errors.push(`${name}: featured는 [그림, 짧은 설명]이어야 함`);
    if (w.evidence !== undefined && !(pairs(w.evidence) && w.evidence.length && w.evidenceTitle)) errors.push(`${name}: evidenceTitle과 [그림, 설명] 목록이 필요함`);
    if (w.demo !== undefined && !(Array.isArray(w.demo) && w.demo.length === 3 && w.demo.every(Boolean))) errors.push(`${name}: demo는 [포스터, 영상, 설명]이어야 함`);
    const logOk = Array.isArray(w.log) && w.log.every(l => Array.isArray(l) && l.length >= 2 && l.length <= 4 && l[0] && l[1] && (l.length < 4 || l[2]));
    if (w.log !== undefined && !logOk) errors.push(`${name}: log는 [제목, 설명, 그림 경로(선택), 영상 경로(선택, 그림이 있어야 함)] 목록이어야 함`);
    if (w.shots !== undefined && !pairs(w.shots)) errors.push(`${name}: shots는 [그림 경로, 설명] 목록이어야 함`);
    if (w.link !== undefined && !(Array.isArray(w.link) && w.link.length === 2)) errors.push(`${name}: link는 [글자, 주소]여야 함`);
    if (w.links !== undefined && !(pairs(w.links) && w.links.length > 0)) errors.push(`${name}: links는 [[글자, 주소], ...]여야 함`);
    const files = [w.hero, w.video, w.logo, w.featured?.[0], w.demo?.[0], w.demo?.[1],
      ...(logOk ? w.log.flatMap(l => l.slice(2)) : []),
      ...(pairs(w.evidence) ? w.evidence.map(s => s[0]) : []),
      ...(pairs(w.shots) ? w.shots.map(s => s[0]) : [])].filter(Boolean);
    for (const f of files) if (!exists(f)) errors.push(`${name}: 파일 없음 ${f}`);
  });
  return errors;
}

function workPage(template, w, site, name) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const url = `${site}works/${w.id}.html`;
  const title = esc(`${w.title} — ${name}`);
  const description = esc(`${w.tagline}. ${w.highlight[1]}`);
  return template
    .replace('<meta name="robots" content="noindex">', () => `<base href="../">\n<link rel="canonical" href="${url}">`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${description}">`)
    .replace(/<meta property="og:title"[^>]*>/, () => `<meta property="og:title" content="${title}">`)
    .replace(/<meta property="og:description"[^>]*>/, () => `<meta property="og:description" content="${description}">\n<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:image"[^>]*>/, () => `<meta property="og:image" content="${site}assets/social/${w.id}.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${esc(w.title)} 대표 화면">\n<meta name="twitter:card" content="summary_large_image">`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace('data-page="work"', () => `data-page="work" data-work="${w.id}"`)
    .replace(/<noscript>.*?<\/noscript>/, () => `<noscript><section class="wrap noscript"><h1>${esc(w.title)}</h1><p>${esc(w.overview)}</p><p><strong>${esc(w.highlight[0])}</strong> ${esc(w.highlight[1])}</p><a href="index.html#works">작업 목록</a></section></noscript>`)
    .replace("<!doctype html>", "<!doctype html>\n<!-- node check.js가 만든다. 작품 내용은 works.js에서 고친다. -->");
}

if (require.main === module) {
  const { ME, WORKS } = require("./works.js");
  const errors = validate(WORKS, f => fs.existsSync(path.join(__dirname, f)));
  for (const w of WORKS) if (!fs.existsSync(path.join(__dirname, `assets/thumbs/${w.id}.webp`))) errors.push(`${w.id}: 첫 화면 작은 그림 없음 assets/thumbs/${w.id}.webp (python make-thumbs.py)`);
  for (const w of WORKS) {
    if (!ME.cats.includes(w.cat)) errors.push(`${w.id}: cat은 ME.cats 중에서 골라야 함 (${w.cat})`);
    if (!fs.existsSync(path.join(__dirname, `assets/social/${w.id}.jpg`))) errors.push(`${w.id}: 공유 이미지 없음 (python make-thumbs.py)`);
    if (w.featured && !fs.existsSync(path.join(__dirname, `assets/thumbs/${w.id}-feature.webp`))) errors.push(`${w.id}: 대표작 작은 그림 없음 (python make-thumbs.py)`);
  }
  for (const [t, c, img] of ME.exp || []) { if (!ME.cats.includes(c)) errors.push(`경험 ${t}: 분류는 ME.cats 중에서 (${c})`); if (!fs.existsSync(path.join(__dirname, img))) errors.push(`경험 ${t}: 그림 없음 ${img}`); }
  // 본문 글꼴(make-font.py)을 만든 뒤 새로 생긴 글자: 깨지지는 않지만(CDN 글꼴로 채움) 더 무거워진다
  const GLYPH_SOURCES = ["works.js", "site.js", "index.html", "work.html", "resume.html", "404.html"]; // make-font.py의 SOURCES와 같게
  const listed = new Set(fs.readFileSync(path.join(__dirname, "assets/fonts/site-sans.txt"), "utf8"));
  const fresh = [...new Set(GLYPH_SOURCES.map(f => fs.readFileSync(path.join(__dirname, f), "utf8")).join(""))]
    .filter(c => c.codePointAt(0) > 0x7e && !/\s/.test(c) && !listed.has(c));
  if (fresh.length) console.log(`참고: 본문 글꼴에 없는 새 글자 ${fresh.length}개(${fresh.slice(0, 20).join("")}). python make-font.py로 다시 만들면 가벼워집니다`);
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  // 검색 엔진용 sitemap.xml: works.js에서 매번 다시 만든다(손으로 고치지 않음)
  const site = "https://baejunsang.github.io/portfolio/";
  const urls = ["", "resume.html", ...WORKS.map(w => `works/${w.id}.html`)].map(u => `  <url><loc>${site}${u}</loc></url>`);
  fs.writeFileSync(path.join(__dirname, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
  const template = fs.readFileSync(path.join(__dirname, "work.html"), "utf8");
  const pages = path.join(__dirname, "works");
  fs.mkdirSync(pages, { recursive: true });
  for (const w of WORKS) fs.writeFileSync(path.join(pages, `${w.id}.html`), workPage(template, w, site, ME.name));
  // sizes.js: 제작 기록 그림의 가로·세로(webp 머리에서 읽음). 읽히기 전에도 제 비율로 자리를 잡아 화면이 밀리지 않게
  const webpSize = f => {
    const b = fs.readFileSync(path.join(__dirname, f));
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  };
  const recImgs = [...new Set(WORKS.flatMap(w => [...w.log.map(l => l[2]), ...w.shots.map(s => s[0])]).filter(Boolean))];
  const sizes = Object.fromEntries(recImgs.map(f => [f, webpSize(f)]));
  // 대표 그림과, 있으면 Real-ESRGAN으로 두 배 키운 판(@2x): 작업 상세 첫 그림의 srcset에 쓴다
  for (const w of WORKS) for (const f of [w.hero, w.hero.replace(/\.webp$/, "@2x.webp")]) if (fs.existsSync(path.join(__dirname, f))) sizes[f] = webpSize(f);
  fs.writeFileSync(path.join(__dirname, "sizes.js"), `// node check.js가 만든다(손으로 고치지 않음)\nvar SIZES = ${JSON.stringify(sizes).replace(/\],/g, "],\n ")};\n`);
  console.log(`OK: 작품 ${WORKS.length}개`);
}

module.exports = { validate, workPage };
