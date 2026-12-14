// PDF 포트폴리오 만들기: node make-pdf.js [출력 폴더] [--publish] [--png]
// - 출력 폴더(기본 pdf-out/)에 portfolio.html과 배준상_포트폴리오.pdf를 만든다
// - --publish: 사이트가 내려받게 하는 baejunsang-portfolio.pdf도 바꾼다(works.js를 고친 뒤 꼭 다시 돌린다)
// - --png: 쪽마다 p01.png… 화면도 저장(눈으로 점검용)
// works.js의 문장과 assets/ 그림을 그대로 읽어 1920×1080 쪽을 만든다. 사이트와 PDF의 사실이 어긋나지 않게 내용은 여기서 새로 쓰지 않는다.
// 대표작 3개(혼재, 2026 미디어파사드, 눈눈눈)는 개요 · 이야기 · 제작 기록 쪽으로 나누고, 나머지는 경험으로 한 쪽에 나열한다.
// 필요: Playwright (NODE_PATH에 전역 node_modules)
const fs = require("fs");
const path = require("path");
const { ME, WORKS } = require("./works.js");

const ROOT = __dirname;
const ARGS = process.argv.slice(2), FLAGS = new Set(ARGS.filter(a => a.startsWith("--")));
const OUT = path.resolve(ARGS.find(a => !a.startsWith("--")) || path.join(ROOT, "pdf-out"));
const SITE = "https://baejunsang.github.io/portfolio/";
const url = f => "file:///" + path.join(ROOT, f).replace(/\\/g, "/");
// 그림은 쓰이는 크기로 줄여 OUT/img에 다시 저장해 쓴다(PDF 용량). 실제 변환은 마지막에 한 번에 한다
const JOBS = new Map();
const asset = (f, w, blur) => {
  const out = "img/" + f.split(/[\\/]/).join("_").replace(/\.\w+$/, "") + "_" + w + (blur === "sea" ? "_sea" : blur ? "_b" : "") + (/dream\/(fall|wave|cloud)|logo/.test(f) ? ".png" : ".jpg");
  JOBS.set(out, [path.join(ROOT, f), path.join(OUT, out), w, blur || false]);
  return "file:///" + path.join(OUT, out).split(path.sep).join("/");
};
// WebP 머리에서 가로 · 세로를 읽는다(그림 상자를 그림 비율에 정확히 맞추려고)
function webpSize(f) {
  const b = fs.readFileSync(path.join(ROOT, f)), k = b.toString("ascii", 12, 16);
  if (k === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === "VP8L") { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (k === "VP8X") return [1 + (b[24] | b[25] << 8 | b[26] << 16), 1 + (b[27] | b[28] << 8 | b[29] << 16)];
  throw new Error("webp 아님: " + f);
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const W = id => WORKS.find(w => w.id === id);
const logOf = (w, title) => { const l = w.log.find(x => x[0] === title); if (!l) throw new Error(`${w.id}: 제작 기록 없음 ${title}`); return l; };

// 설명은 문장 단위로만 자른다. "다." 뒤에서만 끊어 2026.12.12 같은 점에서 끊기지 않게 한다
function sentences(text, max) {
  const parts = text.split(/(?<=다\.)\s+/).map(p => p + " ");
  let out = "";
  for (const p of parts) { if (out && (out + p).length > max) break; out += p; }
  return out.trim();
}

// 숫자 카드: [값, 설명, 근거 글자들]. 근거 글자는 works.js의 그 작업 글에 실제로 있어야 한다(없으면 중단)
function kpi(w, list) {
  const src = JSON.stringify(w);
  for (const [v, l, need] of list) for (const t of need) if (!src.includes(t)) throw new Error(`${w.id}: 숫자 근거 없음 "${t}" (${v} ${l})`);
  return `<div class="kpi">${list.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>`;
}
const KPIS = {
  honjae: [["172m → 78m", "넥서스 스폰–거점 최단 동선", ["172m", "78m"]], ["3개", "레벨 디자인한 맵", ["맵 3개"]]],
  "media-facade-2026": [["15명", "팀 규모, 3개 파트", ["15명", "5명씩"]], ["1분 47초", "외벽에 맞춰 완성한 영상", ["1분 47초"]]],
  "nunnunnun-ar": [["148×100mm", "인쇄용 엽서 크기", ["148×100mm"]], ["13.7초", "AR 장면 길이", ["13.7초"]]],
};

const PAGES = [];
const CH = {};                       // 장 이름 → 시작 쪽
const page = (cls, body, id) => { PAGES.push(`<section class="page ${cls}" id="p${PAGES.length + 1}">${body}</section>`); return PAGES.length; };
const foot = n => `<footer><span>배준상 · ${esc(ME.role)}</span><b>${n}</b></footer>`;
const chips = a => a.map(t => `<i>${esc(t)}</i>`).join("");
const catOf = w => (Array.isArray(w.cat) ? w.cat[0] : w.cat);
const CATCLS = { "언리얼 엔진": "ue", "미디어파사드": "mf", "프로젝션 맵핑": "pm", "디자인": "ds" };
const workUrl = w => `${SITE}work.html?id=${w.id}`;
const shortUrl = u => u.replace(/^https?:\/\//, "");
const link = (u, label) => `<a class="go" href="${esc(u)}">${label ? esc(label) + " " : ""}<span>${esc(shortUrl(u))}</span></a>`;
// 장 첫 쪽 아래에 까는 구름 바다(표지와 같은 하늘 그림의 아래쪽). 위로 갈수록 쪽 바탕색으로 사라진다
const sea = () => `<div class="sea"><img src="${asset("assets/dream/sky.webp", 1920, "sea")}" alt=""></div>`;
const chap = (no, name, abs) => `<p class="ch${abs ? " abs" : ""}"><b>${no}</b>${esc(name)}</p>`;

// 이야기 쪽: 문제 · 과정 · 결과를 큰 글자로
function story(w, no, name) {
  const n = PAGES.length + 1;
  page(`story ${CATCLS[catOf(w)] || "ue"}`, `
    ${chap(no, name)}<h2>문제에서 결과까지</h2>
    <div class="rows">
      <div class="r p"><h3>문제</h3><p>${esc(sentences(w.problem, 130))}</p></div>
      <div class="r q"><h3>과정</h3><p>${esc(sentences(w.process, 130))}</p></div>
      <div class="r s"><h3>결과</h3><p>${esc(sentences(w.result, 150))}</p></div>
    </div>
    ${foot(n)}`);
}

// 제작 기록 쪽: 그림이 주인공이다. 쪽 제목 없이 장 표시 아래 남는 820×1620px을 그림 비율에 맞춰 나눈다.
// - 한 장, 가로가 세로의 2배 이상(도면 · 파노라마): 그림을 폭 가득, 글은 그림 밑
// - 한 장, 그 밖: 그림을 크게 왼쪽, 글은 오른쪽
// - 여러 장: 같은 높이로 나란히(글은 그림 밑). 그렇게 하면 그림이 330px보다 낮아질 만큼 가로로 길면 위아래로 쌓고 글은 그림 옆
const GAP = 90, AREA_W = 1620, AREA_H = 820;
function gallery(w, no, name, items) {
  const n = PAGES.length + 1;
  const data = items.map(it => [...logOf(w, it.log).slice(0, 3), it.max || 60]);
  const ratio = d => { const [w0, h0] = webpSize(d[2]); return w0 / h0; };
  const cap = d => `<p><b>${esc(d[0])}</b>${esc(sentences(d[1], d[3]))}</p>`;
  const fig = (d, wd) => `<div class="ph" style="width:${wd}px;height:${Math.round(wd / ratio(d))}px"><img class="fg" src="${asset(d[2], 1600)}" alt=""></div>`;
  let kind, body;
  if (data.length === 1) {
    const d = data[0], r = ratio(d);
    if (r >= 2) { kind = "wide"; body = `<div class="g">${fig(d, Math.min(AREA_W, Math.round((AREA_H - 170) * r)))}${cap(d)}</div>`; }
    else { kind = "side"; body = `<div class="g">${fig(d, Math.min(1100, Math.round(Math.min(760, AREA_H) * r)))}${cap(d)}</div>`; }
  } else {
    const sum = data.reduce((a, d) => a + ratio(d), 0), h = Math.min(560, Math.floor((AREA_W - GAP * (data.length - 1)) / sum));
    if (h >= 330) { kind = "row"; body = data.map(d => `<div class="g" style="width:${Math.round(h * ratio(d))}px">${fig(d, Math.round(h * ratio(d)))}${cap(d)}</div>`).join(""); }
    else {
      kind = "stack";
      const inv = data.reduce((a, d) => a + 1 / ratio(d), 0), wd = Math.min(980, Math.floor((AREA_H - 60 * (data.length - 1)) / inv));
      body = data.map(d => `<div class="g">${fig(d, wd)}${cap(d)}</div>`).join("");
    }
  }
  page(`gal ${CATCLS[catOf(w)] || "ue"} ${kind}`, `${chap(no, name)}<div class="gs">${body}</div>${foot(n)}`);
}

function overview(w, no, name) {
  const n = PAGES.length + 1;
  const title = w.logo
    ? `<h1 class="logo"><img src="${asset(w.logo, 700)}" alt="${esc(w.title)}"></h1>`
    : `<h1>${esc(w.big)}</h1>${w.sub ? `<p class="sub">${esc(w.sub)}</p>` : ""}`;
  CH[name] = n;
  page(`work ${CATCLS[catOf(w)] || "ue"}`, `${sea()}
    <div class="wl">
      ${chap(no, name, true)}
      ${title}
      <p class="tagline">${esc(w.tagline).replace(/(\S+–\S+)/g, '<span class="nw">$1</span>')}</p>
      <dl class="meta">
        <div><dt>역할</dt><dd class="tools">${w.role.split(", ").map((t, i, l) => `<span>${esc(t)}${i < l.length - 1 ? "," : ""}</span>`).join(" ")}</dd></div>
        <div><dt>기간</dt><dd>${esc(w.period)} · ${esc(w.team)}</dd></div>
        <div><dt>도구</dt><dd class="tools">${w.tools.map((t, i) => `<span>${esc(t)}${i < w.tools.length - 1 ? " ·" : ""}</span>`).join(" ")}</dd></div>
      </dl>
    </div>
    <div class="wr">
      <div class="hero"><img class="fg" src="${asset(w.hero, 1600)}" alt="${esc(w.title)} 대표 화면"></div>
      ${kpi(w, KPIS[w.id])}
    </div>
    ${foot(n)}`);
}

// ---- 쪽 만들기 ----
const honjae = W("honjae"), facade = W("media-facade-2026"), nun = W("nunnunnun-ar");

// 1 표지
page("cover", `
  <img class="sky" src="${asset("assets/dream/sky.webp", 1920)}" alt="">
  <img class="kid" src="${asset("assets/dream/fall-hd.webp", 1100)}" alt="">
  <div class="ct">
    <h1>${esc(ME.headline.split(",")[0])},<br><span class="nm">${esc(ME.name)}</span> 입니다.</h1>
    <p class="lead">${esc(ME.intro)}</p>
    <p class="st"><b>2022–2026</b> 작업 기간</p>
  </div>
  <div class="cf"><a href="mailto:${esc(ME.email)}">${esc(ME.email)}</a>${link(SITE)}</div>`);

// 2 목차(나머지 쪽 번호가 정해진 뒤 채운다)
PAGES.push("%%TOC%%");

// 3~5 소개: 한 쪽에 한 가지만(첫 문장과 숫자 / 경험 / 학력 · 자격 · 도구)
{
  CH["소개"] = PAGES.length + 1;
  const ALL = WORKS.map(w => ({ cat: [].concat(w.cat) })).concat(ME.exp.map(e => ({ cat: [e[1]] })));
  const catN = c => ALL.filter(x => x.cat.includes(c)).length;
  const maxTeam = Math.max(...WORKS.map(w => +((w.team.match(/(\d+)인 중 팀장/) || [])[1] || 0)));
  if (!WORKS.some(w => w.team === maxTeam + "인 중 팀장")) throw new Error("최대 팀 규모 근거 없음");
  const kp = [[String(ALL.length), "작업"], [String(catN("언리얼 엔진")), "언리얼 엔진 작업"], [maxTeam + "명", "최대 팀 규모(팀장)"]];
  let n = PAGES.length + 1;
  page("intro lead", `${sea()}
    <img class="kid" src="${asset("assets/dream/wave.webp", 800)}" alt="">
    ${chap("01", "소개")}
    <p class="drive">${esc(ME.drive)}</p>
    <div class="ik">${kp.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    ${foot(n)}`);
  // 주요 프로젝트 한눈에: 처음 보는 사람이 "무엇을 만들었고 내가 무엇을 했는지"를 한 쪽에서 본다.
  // 대표작 셋(장 번호와 쪽으로 이동) 다음에 나머지. 글은 works.js의 title · kind · period · team · role 그대로
  {
    const MAIN = [[honjae, "02", "혼재"], [facade, "03", "2026 교내 축제 미디어파사드"], [nun, "04", "눈, 눈, 눈 AR 엽서"]];
    const rest = WORKS.filter(w => !MAIN.some(m => m[0] === w));
    const pr = (w, no, key) => `<li${no ? "" : ' class="rest"'}><a href="#p%%CH:${key}%%">
      <i class="${CATCLS[catOf(w)] || "ue"}">${no || ""}</i>
      <div><strong>${esc(w.title)}</strong><span>${esc(w.kind)} · ${esc(w.period)} · ${esc(w.team)}</span></div>
      <p>${w.role.split(", ").map((t, i, l) => `<span class="nw">${esc(t)}${i < l.length - 1 ? "," : ""}</span>`).join(" ")}</p></a></li>`;
    const n4 = PAGES.length + 1;
    page("intro sub pj", `
      ${chap("01", "소개")}<h2>주요 프로젝트와 맡은 일</h2>
      <ul class="pjl">${MAIN.map(([w, no, key]) => pr(w, no, key)).join("")}${rest.map(w => pr(w, "", "그 밖의 작업")).join("")}</ul>
      ${foot(n4)}`);
  }
  // 한 줄 글을 첫 " · " 앞(이름)과 뒤(덧붙임)로 나눠 두 단계 글자로 쓴다. 연도는 바뀔 때만 한 번
  const two = t => { const [a, ...b] = t.split(" · "); return `<strong>${esc(a)}</strong>${b.length ? `<span>${esc(b.join(" · "))}</span>` : ""}`; };
  n = PAGES.length + 1;
  page("intro sub", `
    ${chap("01", "소개")}<h2>경험</h2>
    <ul class="cv">${ME.career.map((c, i, a) => `<li${i && a[i - 1][0] !== c[0] ? ' class="ny"' : ""}><b>${i && a[i - 1][0] === c[0] ? "" : esc(c[0])}</b><div>${two(c[1])}</div></li>`).join("")}</ul>
    ${foot(n)}`);
  // 학력 · 자격 · 도구: 세 칸, 칸마다 이름표(연도)를 글 위에 둔다(이름표가 좁은 칸에서 두 줄로 꺾이지 않게)
  const item = (k, t, whole) => `<li><b>${esc(k)}</b>${whole ? `<strong>${esc(t)}</strong>` : two(t)}</li>`;
  n = PAGES.length + 1;
  page("intro sub", `
    ${chap("01", "소개")}<h2>학력 · 자격 · 도구</h2>
    <div class="il">
      <div><h3>학력</h3><ul>${ME.edu.map(e => item(...e)).join("")}</ul></div>
      <div><h3>자격과 병역</h3><ul>${ME.history.map(e => item(...e)).join("")}${item("병역", ME.military)}</ul></div>
      <div><h3>도구</h3><ul class="tools">${ME.tools.map(e => item(e[0], e[1], true)).join("")}</ul></div>
    </div>
    ${foot(n)}`);
}

// 4~8 혼재
overview(honjae, "02", "혼재");
story(honjae, "02", "혼재");
gallery(honjae, "02", "혼재", [{ log: "세 맵의 동선", max: 150 }]);
gallery(honjae, "02", "혼재", [{ log: "넥서스" }, { log: "아스트라 레이아웃 선정", max: 130 }]);
gallery(honjae, "02", "혼재", [{ log: "캐릭터 18폼" }]);
gallery(honjae, "02", "혼재", [{ log: "전시 부스" }]);

// 9~11 2026 미디어파사드
overview(facade, "03", "2026 교내 축제 미디어파사드");
story(facade, "03", "2026 교내 축제 미디어파사드");
gallery(facade, "03", "2026 교내 축제 미디어파사드", [{ log: "스토리보드" }, { log: "외벽 실측과 구성 변경" }]);
gallery(facade, "03", "2026 교내 축제 미디어파사드", [{ log: "장면 전환" }]);

// 12~15 눈눈눈
overview(nun, "04", "눈, 눈, 눈 AR 엽서");
story(nun, "04", "눈, 눈, 눈 AR 엽서");
gallery(nun, "04", "눈, 눈, 눈 AR 엽서", [{ log: "앞면 그림" }, { log: "클린 플레이트" }]);
gallery(nun, "04", "눈, 눈, 눈 AR 엽서", [{ log: "엽서 위 한 바퀴" }, { log: "뒷면" }]);

// 그 밖의 작업: 두 쪽, 쪽마다 가로 카드 네 칸(2×2)
{
  CH["그 밖의 작업"] = PAGES.length + 1;
  const rest = WORKS.filter(w => ![honjae, facade, nun].includes(w));
  // 큰 숫자 줄: 작업의 첫 숫자. 측정 방법이 정해지지 않은 리듬게임은 숫자 대신 맡은 일로 쓴다(근거가 role에 있어야 한다)
  const big = w => {
    if (w.id === "rhythm-game") { if (!w.role.includes("기획, 그래픽, 개발, 배포") || w.team !== "1인") throw new Error("리듬게임 카드 근거 없음"); return ["1인 개발", "기획 · 그래픽 · 개발 · 배포"]; }
    return w.numbers[0];
  };
  const card = w => `
    <a class="xc" href="${esc(workUrl(w))}"><img src="${asset(w.hero, 640)}" alt="">
      <div><p class="k"><b class="${CATCLS[catOf(w)] || "ue"}">${esc(catOf(w))}</b>${w.year}</p><p class="big">${esc(big(w)[0])}<span>${esc(big(w)[1])}</span></p><h3>${esc(w.title)}</h3></div></a>`;
  const exp = ([name, cat, th]) => `
    <div class="xc"><img src="${asset(th.replace("assets/thumbs/", "assets/").replace(/\.webp$/, "/cover.webp"), 640)}" alt="">
      <div><p class="k"><b class="${CATCLS[cat] || "pm"}">${esc(cat)}</b>경험</p><h3 class="solo">${esc(name)}</h3></div></div>`;
  const cta = `<div class="xc cta"><div><h3>영상과 제작 기록</h3><p>작업별 영상과 전체 이력은 사이트에서 볼 수 있습니다.</p>${link(SITE)}</div></div>`;
  let n = PAGES.length + 1;
  page("more", `${sea()}${chap("05", "그 밖의 작업")}<div class="xg">${rest.slice(0, 4).map(card).join("")}</div>${foot(n)}`);
  n = PAGES.length + 1;
  page("more", `${chap("05", "그 밖의 작업")}<div class="xg">${rest.slice(4).map(card).concat(ME.exp.map(exp)).concat([cta]).join("")}</div>${foot(n)}`);
}

// 17 마무리
CH["연락처"] = PAGES.length + 1;
page("end", `
  <img class="sky" src="${asset("assets/dream/sky.webp", 1920)}" alt="">
  <img class="kid" src="${asset("assets/dream/wave.webp", 800)}" alt="">
  <div class="ct">
    <h2>배준상</h2>
    <p class="lead">${esc(ME.role)}</p>
    <p class="mail"><a href="mailto:${esc(ME.email)}">${esc(ME.email)}</a></p>
    <p>${link(SITE)}</p>
  </div>`);

// 목차 채우기
{
  const items = [
    ["01", "소개", "소개", ME.headline.split(",")[0]],
    ["02", "혼재", "혼재", honjae.tagline],
    ["03", "2026 교내 축제 미디어파사드", "2026 교내 축제 미디어파사드", facade.tagline],
    ["04", "눈, 눈, 눈 AR 엽서", "눈, 눈, 눈 AR 엽서", nun.tagline],
    ["05", "그 밖의 작업", "그 밖의 작업", WORKS.filter(w => ![honjae, facade, nun].includes(w)).length + ME.exp.length + "개 작업"],
    ["06", "연락처", "연락처", ME.email],
  ];
  const toc = `<section class="page toc" id="p2">
    <img class="cloud" src="${asset("assets/dream/cloud.webp", 480)}" alt="">
    <h2>목차</h2>
    <ol>${items.map(([no, t, key, sub]) => `<li><a href="#p${CH[key]}"><b>${no}</b><span class="t">${esc(t)}<small>${esc(sub)}</small></span><i></i><em>${CH[key]}</em></a></li>`).join("")}</ol>
    ${foot(2)}</section>`;
  PAGES[1] = toc;
}

// 주요 프로젝트 쪽의 장 쪽 번호(장 쪽이 만들어진 뒤에 정해진다)
for (let i = 0; i < PAGES.length; i++) PAGES[i] = PAGES[i].replace(/%%CH:([^%]+)%%/g, (_, k) => { if (!CH[k]) throw new Error("장 없음 " + k); return CH[k]; });
const css = fs.readFileSync(path.join(ROOT, "pdf.css"), "utf8")
  .replace(/%SANS%/g, url("assets/fonts/site-sans.woff2")).replace(/%ROUND%/g, url("assets/fonts/site-round.woff2"));
const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>배준상 포트폴리오</title><style>${css}</style></head><body>${PAGES.join("\n")}</body></html>`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "portfolio.html"), html);
const jobFile = path.join(OUT, "img-jobs.json");
fs.writeFileSync(jobFile, JSON.stringify([...JOBS.values()]));
require("child_process").execFileSync("python", ["-I", "-X", "utf8", path.join(ROOT, "make-pdf-img.py"), jobFile], { stdio: "inherit" });

// 글꼴에 없는 글자 점검(없으면 시스템 글꼴로 대체돼 모양이 달라진다)
const have = new Set(fs.readFileSync(path.join(ROOT, "assets/fonts/site-sans.txt"), "utf8"));
const body = html.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<[^>]+>/g, "").replace(/&\w+;/g, "");
const miss = [...new Set(body)].filter(c => c.codePointAt(0) > 0x7e && !/\s/.test(c) && !have.has(c));
if (miss.length) console.log("글꼴에 없는 글자:", miss.join(""));
console.log("쪽 수", PAGES.length, "→", path.join(OUT, "portfolio.html"));

// ---- PDF로 굽기와 점검(Playwright, 전역 설치본도 찾는다) ----
(async () => {
  let pw;
  try { pw = require("playwright"); } catch { pw = require(path.join(require("child_process").execSync("npm root -g").toString().trim(), "playwright")); }
  const b = await pw.chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto(require("url").pathToFileURL(path.join(OUT, "portfolio.html")).href, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  // 점검: 푸터 위 선을 넘는 글 · 오른쪽 바깥 여백(150px) 침범 · 장 표시와 첫 내용 겹침. 하나라도 있으면 PDF를 만들지 않는다
  const bad = await p.evaluate(() => [...document.querySelectorAll(".page")].flatMap((pg, i) => {
    const r = pg.getBoundingClientRect(), out = [], cls = pg.className;
    if (!/cover|end/.test(cls)) pg.querySelectorAll("*").forEach(el => { const e = el.getBoundingClientRect(); if (e.width && e.bottom > r.bottom - 69.5 && !el.closest("footer") && !el.closest(".sea") && el.tagName !== "IMG" && (!el.children.length || el.classList.contains("ph"))) out.push(`${i + 1}쪽 아래 넘침: ${(el.textContent || el.tagName).slice(0, 20)}`); });
    if (!/cover|end|toc/.test(cls)) {
      pg.querySelectorAll(".ph, p, h1, h2, h3, li, .xc, .kpi div").forEach(el => { const e = el.getBoundingClientRect(); if (e.width && e.right > r.left + 1920 - 145 && !el.closest("footer")) out.push(`${i + 1}쪽 오른쪽 여백 침범: ${(el.textContent || "").slice(0, 14)}`); });
      const ch = pg.querySelector(":scope > .ch");
      if (ch) { const cb = ch.getBoundingClientRect().bottom, t = [...pg.children].filter(c => c !== ch && !/FOOTER|IMG/.test(c.tagName) && !c.classList.contains("sea")).map(c => c.getBoundingClientRect().top); if (t.length && Math.min(...t) < cb + 16) out.push(`${i + 1}쪽 장 표시와 겹침`); }
    }
    return out;
  }));
  if (bad.length) { console.error("점검 실패, PDF를 만들지 않았습니다:\n" + [...new Set(bad)].join("\n")); await b.close(); process.exit(1); }
  if (FLAGS.has("--png")) { const n = await p.locator(".page").count(); for (let i = 0; i < n; i++) await p.locator(".page").nth(i).screenshot({ path: path.join(OUT, `p${String(i + 1).padStart(2, "0")}.png`) }); }
  const pdf = path.join(OUT, "배준상_포트폴리오.pdf");
  await p.pdf({ path: pdf, width: "1920px", height: "1080px", printBackground: true, preferCSSPageSize: true });
  await b.close();
  if (FLAGS.has("--publish")) fs.copyFileSync(pdf, path.join(ROOT, "baejunsang-portfolio.pdf"));
  console.log("PDF", (fs.statSync(pdf).size / 1048576).toFixed(1) + "MB", "→", pdf, FLAGS.has("--publish") ? "(사이트 파일도 바꿈)" : "");
})().catch(e => { console.error(e); process.exit(1); });
