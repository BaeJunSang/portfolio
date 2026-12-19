// site.js — 작업이 먼저 보이는 포트폴리오.
// 홈: 첫 화면 한 장(그림 액자 · 떠 있는 캐릭터 · 큰 소개 · 작업 분류 넷) · 작업 목록 · 소개 · 연락.
// 작업 목록과 작업 상세 첫 화면은 같은 '여는 장' 틀이다: 왼쪽 큰 그림, 오른쪽 [작업 성격] · 큰 제목 · 분야와 인원 · 한 줄 · 역할 · 도구와 기간.
// 작업 상세: 여는 장 · 숫자와 문제에서 결과까지 · 제작 기록(그림 아래 굵은 소제목과 설명) · 다음 작업.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// 본문 글: V-CON, Real-ESRGAN처럼 - 든 말과 기획·제작처럼 ·로 이은 말은 한 줄에
// "3 대 3"은 한 줄에, 점(·)은 줄 첫머리에 오지 않게 앞말에 붙인다
const nw = s => esc(s).replace(/[\w.]+-[\w.]+|[\uAC00-\uD7A3\w]+(?:·[\uAC00-\uD7A3\w]+)+|「[^」]{1,10}」/g, m => `<span class="nw">${m}</span>`);
const tx = s => nw(s).replace(/(\d+) 대 (\d+)/g, "$1\u00a0대\u00a0$2").replace(/ · /g, "\u00a0· ").replace(/ → /g, "\u00a0→\u00a0");
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const ueOf = w => w.tools.find(isUE);
const workURL = w => `work.html?id=${encodeURIComponent(w.id)}`;
// 작업의 분류(여럿일 수 있다, 첫째가 주 분류)
const catsOf = w => [].concat(w.cat);
const inCat = c => WORKS.map((w, i) => ({ w, i, main: catsOf(w)[0] === c })).filter(x => catsOf(x.w).includes(c)).sort((a, b) => b.main - a.main);
const N = WORKS.length;
const ALL = N + (ME.exp || []).length;   // 첫 화면 숫자와 작업 수: 경험도 작업으로 센다(주인 요청)
const ueCount = WORKS.filter(ueOf).length;
const years = WORKS.map(w => w.year);
const typing_ = e => e.target.closest?.("input, textarea, select, video");
const hover = matchMedia("(hover: hover) and (pointer: fine)");

// 기기의 '동작 줄이기'를 켠 방문자에게는 작업 상세의 영상을 멈춘 채로 둔다(그림 위 '재생'으로 튼다). 카드는 마우스를 올렸을 때만 움직이므로 그대로 둔다.
const SYS_REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REDUCED = SYS_REDUCED;
// 복사: 누른 단추의 글자로 결과를 알린다
// 복사되면 단추가 말랑하게 눌렸다 펴지고, 연락 캐릭터가 깡충 뛰며 머리 위 구름도 튀어 오른다
async function copy(text, btn, done) {
  const was = btn.textContent, perch = document.querySelector(".perch");
  try { await navigator.clipboard.writeText(text); btn.textContent = done; btn.classList.add("ok"); perch?.classList.add("cheer"); }
  catch { btn.textContent = "복사하지 못했습니다"; }
  setTimeout(() => { btn.textContent = was; btn.classList.remove("ok"); perch?.classList.remove("cheer"); }, 2000);
}
// 화면에 처음 들어올 때 한 번(홈 · 작업 상세 공용): 숨겨 둔(wait) 등장을 틀고 "seen"을 알린다
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.remove("wait"); e.target.dispatchEvent(new Event("seen")); io.unobserve(e.target); }
}), { rootMargin: "0px 0px -12% 0px" });
const reveal = (el, k = 0) => { if (!el) return; el.classList.add("rv", "wait"); el.style.setProperty("--k", k); io.observe(el); };
// 큰 제목: 첫 글 마디를 글자 하나씩 튀어 오르는 글자로(화면 낭독기는 숨긴 온전한 낱말을 읽는다). cloud면 끝에 작은 구름이 톡 떠오른다
function popHead(h, cloud) {
  const t = h.firstChild, word = t.textContent.trim();
  const box = document.createElement("span");
  box.innerHTML = `<span class="sr">${esc(word)}</span><span aria-hidden="true">${pop(word, { n: 0 })}`
    + `${cloud ? '<img class="h-cloud" src="assets/dream/cloud.webp" alt="" width="48" height="34">' : ""}</span> `;
  h.replaceChild(box, t);
  h.classList.add("wait");
  io.observe(h);
}
// 숫자 세기: 정수만, 0에서 끝 값까지 0.9초 동안 빠르게 늘다 천천히 멈춘다
function countUp(b, delay = 0) {
  const t = b?.firstChild;
  if (!t || b.classList.contains("ba") || b.classList.contains("multi") || t.nodeType !== 3 || !/^\d+$/.test(t.data) || +t.data < 3) return;
  const n = +t.data;
  t.data = "0";
  setTimeout(() => {
    const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / 900); t.data = String(Math.round(n * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, delay);
}
// "219곳" → 숫자와 단위를 나눈다. "1분 47초" · "148×100mm"처럼 숫자가 여럿이면 숫자마다 같은 규칙(세어 올라가지 않는다)
// 숫자 카드: "3종"은 숫자 크게 · 단위 작게. "172m → 78m"처럼 전후가 있으면 양쪽에 같은 규칙, 가운데 작은 화살표(세어 올라가지 않는다)
function scoreHTML([v, l]) {
  const part = x => /^[\d.]+/.test(x) ? x.match(/[\d.]+|[^\d.]+/g).map(t => /^[\d.]+$/.test(t) ? t : `<i>${esc(t)}</i>`).join("") : null;
  const ba = v.split(" → "), parts = ba.map(part);
  const html = parts.every(Boolean) ? parts.join('<span class="to">→</span>') : null;
  const multi = (v.match(/[\d.]+/g) || []).length > ba.length;
  return `<li><b${html ? (ba.length > 1 ? ' class="ba"' : multi ? ' class="multi"' : "") : ' class="long"'}>${html ?? esc(v)}</b> <span>${esc(l)}</span></li>`;
}
// 목록에서 넘겨 볼 그림: 대표 그림과 제작 기록·그 밖의 기록 그림
// 대표 그림이 좁은 틀에 들어갈 때 남길 쪽(works.js의 focus, 없으면 가운데)
const focus = w => w.focus ? ` style="object-position: ${w.focus}"` : "";
// 대표 그림과 Real-ESRGAN으로 두 배 키운 판(@2x). 크기는 check.js가 sizes.js에 적고, 둘 다 있을 때만 srcset
const heroHD = w => { const hd = w.hero.replace(/\.webp$/, "@2x.webp"), a = self.SIZES?.[w.hero], b = self.SIZES?.[hd]; return a && b ? { hd, a, b } : null; };
const heroSet = (w, sizes) => { const h = heroHD(w); return h ? ` srcset="${w.hero} ${h.a[0]}w, ${h.hd} ${h.b[0]}w" sizes="${sizes}"` : ""; };
const framesOf = w => [...new Set([w.hero, ...w.log.map(l => l[2]), ...w.shots.map(s => s[0])].filter(Boolean))];
// 역할을 줄로 나눈다. 괄호 안의 쉼표에서는 나누지 않는다
const rolesOf = w => w.role.split(/,\s*(?![^()]*\))/);
// 글자 하나씩 통통 튀어 오르는 글(첫 화면 소개 · 작업 상세 제목). 순번 c.n을 이어 가며 매긴다(애니메이션 순서)
const pop = (s, c) => s.split(" ").map(w => `<span class="wd">${[...w].map(ch => `<span class="ch" style="--i: ${c.n++}">${esc(ch)}</span>`).join("")}</span>`).join(" ");
// 첫 화면 앞 문장: 만드는 분야(게임 · 미디어파사드 · VR)는 분류 색 아이콘이 붙은 흰 알약, Unreal Engine은 굵게. 낱말씩 떠오른다
const LEAD_CHIP = { "게임": ["--pond", "--ico-game"], "미디어파사드": ["--sel", "--ico-1"], "VR": ["--lotus", "--ico-vr"] };
const leadHTML = s => s.split(" ").map((w, k) => {
  const [, word, tail] = /^(.*?)([,.]?)$/.exec(w);
  const inner = LEAD_CHIP[word] ? `<span class="chip" style="--c: var(${LEAD_CHIP[word][0]}); --ico: var(${LEAD_CHIP[word][1]})">${esc(word)}</span>${tail === "," ? "" : tail}`
    : esc(w).replace(/^(Unreal|Engine)/, "<strong>$1</strong>");
  return `<span class="w" style="--i: ${k}">${inner}</span>${word === "콘텐츠를" ? '<br class="lb">' : word === "엔진으로" ? '<br class="lb-m">' : ""}`;
}).join(" ");
// 낱말씩 떠오르는 글
const rise = (s, c) => s.split(" ").map(w => `<span class="w" style="--i: ${c.n++}">${esc(w)}</span>`).join(" ");
// 여는 장의 글 부분: 홈 목록과 작업 상세가 같이 쓴다. h = 제목 태그
function openerText(w, i, h) {
  // 작업 상세(h1): 처음 들어올 때 제목이 글자 하나씩 튀어 오른다. 화면 낭독기는 숨긴 온전한 제목을 읽는다
  const c = { n: 0 };
  const title = h === "h1" && w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">`
    : h === "h1" ? `<span class="sr">${esc(w.big)}${w.sub ? ` ${esc(w.sub)}` : ""}</span><span aria-hidden="true">${pop(w.big, c)}${w.sub ? ` <small>${rise(w.sub, c)}</small>` : ""}</span>`
    : `${esc(w.big)}${w.sub ? ` <small>${esc(w.sub)}</small>` : ""}`;
  return `<p class="tag"><span class="no">${pad(i + 1)}</span>[${esc(w.tag)}]</p>
    <${h} class="op-title">${title}</${h}>
    <p class="op-line">${esc(w.tagline)}</p>
    <p class="op-kind"><b>${esc(w.kind)}</b> · ${esc(w.team)} · ${w.year}</p>`;
}
// 점으로 나눈 목록(항목은 이미 esc된 HTML). 줄이 넘어가도 줄 끝에 점이 남지 않게 CSS가 처리한다
const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v.includes(" · ") ? dots(v.split(" · ").map(nw)) : tx(v)}</dd></div>`).join("")}</dl>`;
const dots = (items, cls = "") => `<ul class="dots${cls ? " " + cls : ""}">${items.map(x => `<li>${x}</li>`).join("")}</ul>`;
// 제목 단계: 홈 카드(분류 h3 → 작업 h4 → h5), 상세(작업 h1 → h2)
const factsHTML = (w, full, h = "h2") => `<div class="op-facts">
    <div class="op-role"><${h}>역할</${h}>${dots(rolesOf(w).map(nw))}</div>
    <div><${h}>도구</${h}>${dots(w.tools.map(t => isUE(t) ? `<span class="ue-text">${esc(t)}</span>` : esc(t)))}</div>
    <div><${h}>제작 기간</${h}><p>${esc(w.period)}</p></div>
    ${full ? `<div><${h}>구분</${h}><p>${esc(w.client)}</p></div>` : ""}
  </div>`;

// ---------- 홈 ----------
function renderHome() {
  // 소개: 작은 앞 문장 한 줄, 그 아래 직무와 이름을 크게(쉼표에서 줄을 바꾼다)
  // 처음 들어올 때: 앞 문장은 낱말씩 떠오르고, 큰 글씨는 글자 하나씩 통통 튀어 오른다.
  // 화면 낭독기는 쪼갠 글자 대신 숨긴 온전한 문장(.sr)을 읽는다
  const c = { n: 0 };
  const [role, who] = ME.headline.split(", ");
  // 두괄식: 누구인지(직무 · 이름)를 먼저 크게, 무엇을 만드는지는 그 아래 작은 문장(ME.intro)으로
  $("#intro-h").innerHTML = `<span class="sr">${esc(ME.headline)}입니다. ${esc(ME.intro)}</span><span aria-hidden="true">`
    // 직무는 형광펜(site.css .role), 이름은 흰 라벨 스티커
    + `<b><span class="role">${pop(role.split(" ")[0], c)}<br class="rb-m"> ${pop(role.split(" ").slice(1).join(" "), c)}</span>${pop(",", c)}<br><span class="name" style="--i: ${c.n}">${pop(who, c)}</span></b>${pop("입니다.", c)}<span class="lead after">${leadHTML(ME.intro)}</span></span>`;
  $(".facts").innerHTML = [[`${ALL}`, "작업"], [`${ueCount}`, "언리얼 엔진 작업"], [`${Math.min(...years)}–${Math.max(...years)}`, "작업 기간"]]
    .map(([v, l]) => `<li><b>${v}</b>${l ? `<span>${l}</span>` : ""}</li>`).join("");
  $$(".facts b").forEach(b => countUp(b, 1750));
  $(".count").textContent = `${ALL}개`;

  // 작업 목록: 분류(ME.cats)마다 제목, 그 분류의 대표작(works.js 순서로 첫 작업)은 여는 장 하나로 크게,
  // 나머지는 그림 위 · 글 아래의 작은 카드로 옆에 이어(하나만 있으면 그림 왼쪽 · 글 오른쪽). 그림이나 제목을 누르면 작업 페이지로 간다.
  // 여러 분류에 걸친 작업은 주 분류가 아닌 곳에서는 뒤쪽 작은 카드로 한 번 더 나온다
  const row = (w, i, mini, main = true) => `
    <li class="proj${mini ? " mini" : ""}"${main ? ` id="${w.id}"` : ""} data-id="${w.id}">
      <a class="media" href="${workURL(w)}" tabindex="-1" aria-hidden="true"><img src="${w.hero}"${heroSet(w, mini ? "(min-width: 56rem) 60vw, 100vw" : "(min-width: 88rem) 84rem, 100vw")}${focus(w)} alt="" ${i ? 'loading="lazy"' : ""} decoding="async"></a>
      <div class="op-text">
        ${openerText(w, i, "h4").replace('class="op-title">', `class="op-title"><a href="${workURL(w)}">`).replace("</h4>", "</a></h4>")}
        ${mini ? `${dots(rolesOf(w).map(nw), "op-roles")}` : factsHTML(w, false, "h5")}
        <a class="op-go" href="${workURL(w)}" aria-hidden="true" tabindex="-1">작업 보기</a>
      </div>
    </li>`;
  // 경험(ME.exp, 작업 페이지 없음)도 제 분류 맨 아래에 누를 수 없는 알약으로 둔다: 제목의 '작업 10개'와 목록의 개수가 맞게.
  // 경험만 있는 분류(프로젝션 맵핑)는 제목 바로 아래 알약만. 색 · 아이콘은 순서가 아니라 분류를 따라간다
  $(".cats").innerHTML = ME.cats.map((c, k) => {
    const [lead, ...rest] = inCat(c), ex = (ME.exp || []).filter(e => e[1] === c);
    if (!lead && !ex.length) return "";
    const exHTML = ex.length ? `<div class="also exp-also"><p class="also-h">참여 경험</p><ul class="also-list">${ex.map(([t, , img]) => `<li><span class="exp-pill"><img src="${img}" alt="" width="44" height="44" loading="lazy"><span><b>${esc(t)}</b><small>경험</small></span></span></li>`).join("")}</ul></div>` : "";
    if (!lead) return `<section class="cat" id="cat-${k + 1}" aria-labelledby="cat-${k + 1}-h" style="${catStyle(k)}">
      <h3 class="cat-h" id="cat-${k + 1}-h">${esc(c)} <span class="count">${ex.length}<span class="sr">개</span></span></h3>${exHTML}
    </section>`;
    // 이 분류가 주 분류인 작업은 그림 카드로, 다른 분류가 주인 작업(바로 아래 제 분류에서 크게 나온다)은 그림이 겹치지 않게 작은 알약 줄로
    const mains = rest.filter(x => x.main), cross = rest.filter(x => !x.main);
    return `<section class="cat" id="cat-${k + 1}" aria-labelledby="cat-${k + 1}-h" style="${catStyle(k)}">
      <h3 class="cat-h" id="cat-${k + 1}-h">${esc(c)} <span class="count">${rest.length + 1 + ex.length}<span class="sr">개</span></span></h3>
      <ol class="projects">${row(lead.w, lead.i)}</ol>
      ${mains.length ? `<ol class="projects more${mains.length === 1 ? " one" : ""}" style="--n: ${Math.min(mains.length, 3)}">${mains.map(x => row(x.w, x.i, true)).join("")}</ol>` : ""}
      ${cross.length ? `<div class="also"><p class="also-h">${esc(c)}에도 속한 작업</p><ul class="also-list">${cross.map(({ w }) => { const ck = ME.cats.indexOf(catsOf(w)[0]); return `<li><a href="${workURL(w)}" style="${catStyle(ck)}"><img src="assets/thumbs/${w.id}.webp" alt="" width="44" height="44" loading="lazy"><span><b>${esc(w.title)}</b><small>${esc(catsOf(w)[0])}</small></span></a></li>`; }).join("")}</ul></div>` : ""}${exHTML}
    </section>`;
  }).join("");

  // 마우스를 올리면(방문자가 시작한 움직임): 영상이 있으면 영상, 없으면 그림을 차례로 넘긴다. 키보드로 왔을 때도 같다.
  // 목록은 마우스를 올렸을 때만 움직인다
  $$(".proj").forEach(li => {
    const w = WORKS.find(x => x.id === li.dataset.id), media = $(".media", li), img = $("img", media), frames = framesOf(w);
    let t = 0, k = 0, video = null;
    const set = img.getAttribute("srcset");   // 그림을 넘기는 동안은 srcset을 빼 둔다(있으면 src를 무시한다)
    const start = () => {
      if (w.video) {
        video ||= Object.assign(document.createElement("video"), { src: w.video, muted: true, loop: true, playsInline: true, preload: "auto" });
        video.setAttribute("aria-hidden", "true");
        media.append(video); video.play().catch(() => {}); li.classList.add("playing");
      } else if (frames.length > 1) {
        frames.slice(1).forEach(f => { new Image().src = f; });
        clearInterval(t); img.removeAttribute("srcset");
        t = setInterval(() => { k = (k + 1) % frames.length; img.src = frames[k]; }, 1100);
        li.classList.add("playing");
      }
    };
    const stop = () => {
      clearInterval(t); k = 0; img.src = w.hero; if (set) img.srcset = set; li.classList.remove("playing");
      if (video) { video.pause(); video.remove(); }
    };
    li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); });
    li.addEventListener("pointerleave", stop);
    li.addEventListener("focusin", () => { if (hover.matches) start(); });
    li.addEventListener("focusout", stop);
  });

  hero();

  // 소개(프로필): 큰 소개 글 아래 세 칸. 학력 · 자격 / 경험 / 도구 · 언리얼 기술(도구끼리 한 칸에).
  // 작업 연표는 두지 않는다: 바로 아래 작업 목록과 첫 화면 분류 카드에 같은 작업이 이미 있다
  // 소개 글: 핵심 구절 셋에 분류 색 파스텔 형광펜이 화면에 들어올 때 차례로 그어진다(구절이 글에 없으면 그냥 둔다)
  const MARKS = [["짧은 순간", "--hl-pond"], ["강한 경험", "--hl-sel"]];
  $(".about-lead").innerHTML = MARKS.reduce((s, [p, c], k) => s.replace(esc(p), `<mark style="--hl: var(${c}); --k: ${k}">${esc(p)}</mark>`), esc(ME.drive).replace(/ 수 /g, "\u00a0수\u00a0").replace(". ", ".<br>"));  // 두괄식: 핵심 문장 뒤 문장은 새 줄에서
  // '영상·비주얼'처럼 가운데 점으로 이은 낱말은 한 줄에
  $(".about-sum").innerHTML = esc(ME.about).replace(/(\S+·\S+)/g, '<span style="white-space: nowrap">$1</span>');
  // 큰 제목(작업 · 소개 · 연락): 화면에 들어올 때 한 번, 첫 화면 소개처럼 글자 하나씩 튀어 오른다(그 전에는 숨겨 둔다).
  // 제목의 첫 글 마디만 바꾸고 뒤의 작업 수(.count)는 그대로 둔다
  popHead($("#works-h"), true); popHead($("#about-h"), true); popHead($("#contact-h"));
  $(".about-text").innerHTML = `<div><h3>학력</h3><p>${esc(ME.school)}</p></div>
    <div><h3>자격</h3>${kv(ME.history)}</div>
    <p class="cv-link"><a class="btn" href="resume.html">이력서 보기</a></p>`;
  $(".about-side").innerHTML = `
    <div><h3>경험</h3>${kv(ME.career.filter(c => c[2] !== "cv"))}</div>
    <div><div><h3>도구</h3>${kv([...ME.tools, ["언리얼", ME.unreal.join(" · ")]])}</div></div>`;

  // 주요 프로젝트와 맡은 일(PDF 4쪽과 같은 목록): 처음 보는 사람이 작업마다 "무엇이고 내가 무엇을 했는지"를 소개에서 바로 본다.
  // 대표작 셋 먼저, 나머지는 works.js 순서. 이름을 누르면 아래 작업 목록의 그 작업으로 간다
  const MAIN = ["honjae", "media-facade-2026", "nunnunnun-ar"];
  const pjs = [...MAIN.map(id => WORKS.find(w => w.id === id)), ...WORKS.filter(w => !MAIN.includes(w.id))];
  $(".about-pj").innerHTML = `<h3>주요 프로젝트와 맡은 일</h3><ol>${pjs.map(w => `
    <li${MAIN.includes(w.id) ? ' class="main"' : ""} style="--c: var(${CAT_C[ME.cats.indexOf(catsOf(w)[0])]})">
      <div><a href="#${w.id}">${esc(w.title)}</a><span>${tx(`${w.kind} · ${w.period} · ${w.team}`)}</span></div>
      ${dots(rolesOf(w).map(nw))}</li>`).join("")}</ol>`;

  // 첫 화면의 소개 문장이 보이는 동안 머리글 이름은 숨긴다(같은 이름이 두 번 보이지 않게)
  new IntersectionObserver(([e]) => $(".top").classList.toggle("hide-name", e.isIntersecting)).observe($("#intro-h"));

  // 연락
  $(".copy").addEventListener("click", e => copy(ME.email, e.currentTarget, "복사했습니다"));
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  // 화면에 처음 들어올 때: 분류 제목, 작업 카드(같은 줄은 차례로), 소개 칸, 연락 글은 튀어 오르고 연락 캐릭터는 떨어져 들어온다.
  // 큰 제목과 같은 감시(io)를 써서 들어오면 wait를 뺀다. 머리 위 구름은 따로, 발밑에는 연못 물결
  $$(".cat-h").forEach(h => reveal(h));
  $$(".projects").forEach(ol => [...ol.children].forEach((li, k) => reveal(li, k)));
  reveal($(".about-lead"));
  [$(".about-text"), ...$$(".about-side > div")].forEach((el, k) => reveal(el, k));
  [...$(".contact-card").children].filter(el => el.tagName !== "H2").forEach((el, k) => reveal(el, k + 1));
  const perch = $(".perch");
  perch.classList.add("wait"); io.observe(perch);

  // 작업 상세에서 돌아오면(#작업id) 그 카드로
  const back = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (back?.classList.contains("proj")) { back.scrollIntoView({ block: "center" }); $(".op-title a", back).focus({ preventScroll: true }); }
}

// 첫 화면: 작업 분류 넷(ME.cats)마다(제목이 아니라 목록 — 목차의 첫 h2는 "작업") 분류 이름(누르면 그 분류 목록으로), 작업 수, 그 분류의 작업 링크(작은 대표 그림: make-thumbs.py).
// 캐릭터는 움직이는 webp 루프, 동작 줄이기에서는 멈춘 그림 그대로.
// 마우스가 있는 화면에서는 커서를 따라 그림과 캐릭터가 서로 반대로 조금 움직이고(--mx, --my: -1~1), 캐릭터를 누르면 한 바퀴 돈다
function hero() {
  // 작업이 셋 이상인 분류는 두 칸을 쓰고 링크를 두 줄로 나눈다(카드 높이를 맞춰 아래가 비지 않게)
  // 경험(ME.exp)은 그 분류 작업들 맨 아래에 이름만(작업 페이지 없음, 누를 수 없음)
  const expOf = c => (ME.exp || []).filter(e => e[1] === c);
  const many = c => inCat(c).length + expOf(c).length > 2;
  $(".places").style.setProperty("--cols", ME.cats.length + ME.cats.filter(many).length);
  $(".places").innerHTML = ME.cats.map((c, k) => {
    const ws = inCat(c).map(x => x.w), ex = expOf(c);
    return `<li${many(c) ? ' class="many"' : ""} style="${catStyle(k)}">
      <p class="place-no"><a href="#cat-${k + 1}">${esc(c)}</a> <span class="no">${ws.length + ex.length}<span class="sr">개</span></span></p>
      <div class="place-works">${ws.map(w => `<a href="${workURL(w)}"><img src="assets/thumbs/${w.id}.webp" alt="" width="34" height="34"><b>${esc(w.title)}</b></a>`).join("")}${ex.map(([t, , img]) => `<span class="exp"><img src="${img}" alt="" width="34" height="34"><b>${esc(t)}</b><i>경험</i></span>`).join("")}</div>
    </li>`;
  }).join("");
  const stage = $(".stage"), fall = $(".fall");
  // 1600px로 렌더해 줄인 루프. 넓은 화면에서 캐릭터가 880 화소보다 크게 그려지면 1200px 판을 쓴다(작은 화면은 데이터를 아끼려 800px)
  const HD = fall.offsetWidth > 480 && fall.offsetWidth * devicePixelRatio > 880 ? "-hd" : "";
  const LOOP = `assets/dream/fall${HD}.webp?v=9`, STILL = `assets/dream/fall${HD}-still.webp?v=9`;
  // 2MB 넘는 루프는 페이지를 다 읽은 뒤에 받는다(그동안 36KB 정지 그림이 보임). 데이터 절약 모드면 누를 때까지 정지 그림
  const go = () => { if (fall.src.includes("still") && !fall.dataset.held && !navigator.connection?.saveData) fall.src = LOOP; };
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
  // 동작 줄이기를 켠 기기(Windows 애니메이션 효과 해제 포함)에서도 제자리 루프는 보여 준다. 누르면 멈추고 다시 누르면 움직인다
  if (REDUCED) return fall.addEventListener("click", () => { fall.dataset.held = 1; fall.src = fall.src.includes("still") ? LOOP : STILL; });
  fall.addEventListener("click", () => { if (fall.src.includes("still")) fall.src = LOOP; fall.classList.remove("spin"); void fall.offsetWidth; fall.classList.add("spin"); });
  fall.addEventListener("animationend", e => { if (e.animationName === "spin") fall.classList.remove("spin"); });
  if (!hover.matches) return;
  let raf = 0;
  stage.addEventListener("pointermove", e => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      stage.style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
  });
  stage.addEventListener("pointerleave", () => { cancelAnimationFrame(raf); stage.style.setProperty("--mx", 0); stage.style.setProperty("--my", 0); });
}

// ---------- 작업 상세 ----------
// 분류 색(첫 화면 카드 · 목록 제목과 같은 순서)
const CAT_C = ["--pond", "--sel", "--lotus", "--leaf"];
const CAT_T = ["--pond-t", "--sel-t", "--lotus-t", "--leaf-t"];
const CAT_I = [3, 1, 2, 4];   // site.css의 --ico-N(1 미디어파사드 · 2 프로젝션 맵핑 · 3 언리얼 엔진 · 4 디자인)
const catStyle = k => `--c: var(${CAT_C[k]}); --t: var(${CAT_T[k]}); --ico: var(--ico-${CAT_I[k]})`;
function renderCase() {
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N];
  document.title = `${w.title} — ${ME.name}`;
  $('meta[name="description"]').content = `${w.title}: ${w.tagline}. ${ME.name}의 작업.`;
  const list = `index.html#${w.id}`, ck0 = ME.cats.indexOf(catsOf(w)[0]);
  // 이 작업의 주 분류 색을 페이지 색으로(숫자 · 기록 번호 · 말풍선)
  document.documentElement.style.setProperty("--c", `var(${CAT_C[ck0]})`);
  document.documentElement.style.setProperty("--t", `var(${CAT_T[ck0]})`);
  // 넓은 화면에는 Real-ESRGAN으로 두 배 키운 판(@2x). 크기는 check.js가 sizes.js에 적는다
  const h2 = heroHD(w), poster = h2 && innerWidth * devicePixelRatio > h2.a[0] ? h2.hd : w.hero;
  // 데이터 절약 모드에서는 큰 영상 대신 그림
  const media = w.video && !navigator.connection?.saveData
    ? `<video src="${w.video}" poster="${poster}" preload="auto" muted loop playsinline autoplay aria-label="${esc(w.title)} 영상"></video><div class="vid-ctl">${w.videoSound ? '<button class="vid-sound" type="button" aria-pressed="false">소리 켜기</button>' : ""}<button class="vid-toggle" type="button">일시정지</button></div>`
    : `<img src="${w.hero}"${heroSet(w, "100vw")}${focus(w)} alt="${esc(w.title)} 대표 화면" fetchpriority="high">`;

  // 제작 기록: 그림이 있는 기록은 두 칸씩, 글만 있는 기록은 한 줄을 다 쓴다. 그림이 홀수로 이어지면 첫 그림을 넓게.
  // 글만 있는 기록이 둘 이상 이어지면 한 줄에 나란히 둔다(문제 · 과정 · 결과 칸처럼). 넓은 칸이 연달아 쌓이지 않게.
  // 두 칸 줄은 두 그림의 높이가 같다: 칸 폭을 그림 비율만큼 나눠(세로로 긴 그림은 좁게) 설명 첫 줄이 한 높이에서 시작한다.
  // log에 넣지 않은 그림(shots)은 번호 없이 맨 뒤 '그 밖의 화면' 아래에 따로 둔다(마지막 기록에 붙어 보이지 않게)
  const steps = w.log.map(([t, d, img, vid], k) => ({ t, d, img, vid, no: pad(k + 1) }));
  const extra = w.shots.map(([img, t]) => ({ t, img }));
  // 그림 있는 기록끼리, 글만 있는 기록끼리 이어진 묶음
  const runsOf = recs => recs.reduce((runs, r) => {
    const last = runs.at(-1);
    last && !last[0].img === !r.img ? last.push(r) : runs.push([r]);
    return runs;
  }, []);
  // check.js가 만든 sizes.js의 가로·세로로 읽히기 전부터 제 비율 자리
  const dims = f => { const d = self.SIZES?.[f]; return d ? `width="${d[0]}" height="${d[1]}" style="aspect-ratio: ${d[0]} / ${d[1]}" ` : ""; };
  const ar = f => { const d = self.SIZES?.[f]; return d ? ` style="--ar: ${d[0]} / ${d[1]}; --w: ${d[0]}px"` : ""; };
  const ratio = f => { const d = self.SIZES?.[f]; return d ? +(d[0] / d[1]).toFixed(4) : 1.6; };
  // 영상 기록: 소리 없이 저절로 돌고(동작 줄이기면 멈춘 채), 아래 막대로 멈추거나 넘긴다
  const figure = (r, wide) => `<figure class="rec${wide ? " wide" : ""}"${wide ? "" : ` style="--r: ${ratio(r.img)}"`}>
      ${r.vid ? `<div class="rec-img rec-vid"${ar(r.img)}><video src="${r.vid}" poster="${r.img}" ${dims(r.img)}muted loop playsinline controls preload="auto" autoplay aria-label="${esc(w.title)}: ${esc(r.t)} 영상"></video></div>`
      : `<a class="rec-img"${ar(r.img)} href="${r.img}" target="_blank" rel="noopener" aria-label="${esc(r.t)} 그림 원본 보기 (새 탭)"><img src="${r.img}" ${dims(r.img)}alt="${esc(w.title)}: ${esc(r.t)}" loading="lazy" decoding="async"></a>`}
      <figcaption><b>${r.no ? `<span class="no">${r.no}</span> ` : ""}${esc(r.t)}</b>${r.d ? `<span>${tx(r.d)}</span>` : ""}</figcaption></figure>`;
  const note = r => `<div class="rec-note"><b><span class="no">${r.no}</span> ${esc(r.t)}</b><p>${tx(r.d)}</p></div>`;
  // 가로가 세로의 2.6배 이상인 그림(도면 · 파노라마)은 짝 없이 한 줄을 다 써서 작은 글씨까지 읽히게 한다.
  // 다만 그 앞이나 뒤에 그림이 하나만 남으면 나누지 않는다(넓은 칸이 연달아 쌓이지 않게)
  const runHTML = g => {
    if (!g[0].img) return g.length > 1 ? `<div class="notes" style="--n: ${g.length}">${g.map(note).join("")}</div>` : note(g[0]);
    const s = g.findIndex(r => ratio(r.img) >= 2.6), a = g.slice(0, s), b = g.slice(s + 1);
    if (s >= 0 && g.length > 1 && a.length !== 1 && b.length !== 1) return [a, [g[s]], b].filter(x => x.length).map(runHTML).join("");
    const o = g.length % 2, out = o ? [figure(g[0], true)] : [];
    for (let k = o; k < g.length; k += 2) out.push(`<div class="pair">${figure(g[k])}${figure(g[k + 1])}</div>`);
    return out.join("");
  };
  const recHTML = runsOf(steps).map(runHTML).join("")
    + (extra.length ? `<h3 class="recs-h">그 밖의 화면</h3>${runsOf(extra).map(runHTML).join("")}` : "");

  $("#doc").innerHTML = `
    <section class="opener">
      <p class="case-nav"><a class="back" href="${list}"><span aria-hidden="true">← </span>작업 목록</a><span class="cat-links">${catsOf(w).map(c => { const ck = ME.cats.indexOf(c); return `<a class="cat-link" href="index.html#cat-${ck + 1}" style="--c: var(${CAT_C[ck]}); --ico: var(--ico-${CAT_I[ck]})">${esc(c)}</a>`; }).join("")}</span></p>
      <figure class="op-media">${media}</figure>
      <div class="op-text">
        <div class="op-main">
          ${openerText(w, i, "h1")}
          <p class="op-desc">${tx(w.overview)}</p>
        </div>
        <div class="op-aside">
          ${factsHTML(w, true)}
          ${w.links || w.link ? `<div class="op-links">${(w.links || [w.link]).map(([t, u], k) => `<a class="btn${k || (w.links || [w.link]).length > 1 ? "" : " primary"}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>` : ""}
        </div>
      </div>
    </section>
    <section class="case-sec wrap" aria-labelledby="h-flow">
      <h2 id="h-flow">문제에서 결과까지</h2>
      <ul class="stats">${w.numbers.map(scoreHTML).join("")}</ul>
      <ol class="flow">
        <li><h3>문제</h3><p>${tx(w.problem)}</p></li>
        <li><h3>과정</h3><p>${tx(w.process)}</p></li>
        <li><h3>결과</h3><p>${tx(w.result)}</p></li>
      </ol>
      ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}
    </section>
    <section class="case-sec wrap" aria-labelledby="h-log">
      <h2 id="h-log">제작 기록</h2>
      <div class="recs">${recHTML}</div>
    </section>
    <nav class="pager wrap" aria-label="이전·다음 작업">
      <a class="pv" href="${workURL(pv)}"><img src="${pv.hero}" alt="" loading="lazy" decoding="async"><span><span aria-hidden="true">← </span>이전 작업</span> <b>${esc(pv.big)}</b></a>
      <a class="nx" href="${workURL(nx)}"><img src="${nx.hero}" alt="" loading="lazy" decoding="async"><span>다음 작업<span aria-hidden="true"> →</span></span> <b>${esc(nx.big)}</b></a>
    </nav>`;
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;
  // 홈처럼 화면에 들어올 때 한 번: 구역 제목은 글자가 튀어 오르고, 숫자는 세어 올라가며, 문제 · 과정 · 결과와 기록, 이전 · 다음은 차례로 튀어 오른다
  $$(".case-sec > h2").forEach(h => popHead(h));
  $$(".stats li").forEach((li, k) => { reveal(li, k); li.addEventListener("seen", () => countUp($("b", li), 150 + k * 110), { once: true }); });
  [$(".flow"), $(".pager")].forEach(g => g && [...g.children].forEach((el, k) => reveal(el, k % 3)));
  $$(".recs > :not(.pair, .notes, .recs-h), .recs .pair > .rec, .recs .notes > .rec-note").forEach((el, k) => reveal(el, k % 3));
  reveal($(".assume"));
  // 영상은 주인 요청으로 늘 소리 없이 저절로 돈다(동작 줄이기 설정이어도). 브라우저가 autoplay 속성을 놓쳐도 한 번 더 튼다.
  // 멈추는 길은 남긴다: 첫 영상은 일시정지 단추, 기록 영상은 아래 막대(WCAG 2.2.2)
  $$("video[autoplay]").forEach(v => { v.muted = true; v.play().catch(() => {}); });
  const vt = $(".vid-toggle");
  if (vt) vt.addEventListener("click", () => { const v = $(".op-media video"); v.paused ? v.play() : v.pause(); vt.textContent = v.paused ? "재생" : "일시정지"; });
  // 소리가 있는 영상(works.js videoSound): 누를 때만 소리를 켠다. 멈춰 있었으면 함께 튼다
  const vs = $(".vid-sound");
  if (vs) vs.addEventListener("click", () => { const v = $(".op-media video"); v.muted = !v.muted; if (!v.muted && v.paused) { v.play().catch(() => {}); if (vt) vt.textContent = "일시정지"; } vs.textContent = v.muted ? "소리 켜기" : "소리 끄기"; vs.setAttribute("aria-pressed", String(!v.muted)); });
  // 제작 기록 그림: 읽히기 전에는 16:10 자리를 잡아 두고(높이 0으로 겹치지 않게), 읽히면 제 비율로
  $$(".rec-img img").forEach(i => {
    const ok = () => i.classList.add("ok");
    if (i.complete && i.naturalWidth) ok(); else i.addEventListener("load", ok, { once: true });
  });

  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || typing_(e)) return;
    if (e.key === "Escape") location.href = list;
    else if (e.key === "ArrowRight") location.href = workURL(nx);
    else if (e.key === "ArrowLeft") location.href = workURL(pv);
  });
}

// 이력서: works.js의 ME와 WORKS만으로 그린다(사실이 사이트와 같게). 인쇄하면 A4 두 쪽 안팎
function renderResume() {
  // 끝난 달 기준 최신순(같으면 works.js 순서). period "2026.03–2026.11"의 뒤쪽, 없으면 year
  const endOf = w => (w.period || String(w.year)).split("–").pop();
  const byYear = WORKS.map((w, i) => ({ w, i })).sort((a, b) => endOf(b.w).localeCompare(endOf(a.w)) || a.i - b.i);
  // 경험(ME.exp, 연도 · 역할 자료 없음)은 분류마다 한 줄로 작업 목록 끝에 둔다: 첫 화면의 작업 수(경험 포함)와 맞게
  const expRows = () => ME.cats.filter(c => (ME.exp || []).some(e => e[1] === c)).map(c => `<li style="--c: var(${CAT_C[ME.cats.indexOf(c)]})">
        <span class="y"></span>
        <div><b>${esc(c)} 참여 경험</b>
        <p>${tx(ME.exp.filter(e => e[1] === c).map(e => e[0]).join(" · "))}</p></div></li>`).join("");
  const site = "https://baejunsang.github.io/portfolio/";
  $("#doc").innerHTML = `
    <header class="cv-head">
      <div>
        <h1>${esc(ME.name)}</h1>
        <p class="cv-role">${esc(ME.role)}</p>
        <p class="cv-intro">${tx(ME.intro)}</p>
      </div>
      <div class="cv-contact">
        <a href="mailto:${esc(ME.email)}">${esc(ME.email)}</a>
        <a href="index.html">${site.replace("https://", "")}</a>
        <a class="btn primary cv-pdf" href="baejunsang-portfolio.pdf?v=6464ccf5c6" download="배준상_포트폴리오.pdf">포트폴리오 PDF</a>
        <button class="btn cv-print" type="button">이력서 인쇄</button>
      </div>
    </header>
    <section class="cv-sec"><h2>학력 · 병역</h2>${kv([...ME.edu, ["병역", ME.military]])}</section>
    <section class="cv-sec"><h2>작업 <span class="cv-n">${ALL}</span></h2>
      <ol class="cv-works">${byYear.map(({ w }) => `<li style="--c: var(${CAT_C[ME.cats.indexOf(catsOf(w)[0])]})">
        <span class="y">${esc(w.period || w.year)}</span>
        <div><a href="${workURL(w)}"><b>${esc(w.title)}</b></a> <span class="k">${esc(w.kind)} · ${esc(w.team)}</span>
        <p>${(w.resumeLine || w.tagline).split(" · ").map(x => x.length <= 16 ? `<span class="nw">${tx(x)}</span>` : tx(x)).join("\u00a0· ")}</p></div></li>`).join("")}${expRows()}</ol></section>
    <section class="cv-sec"><h2>경험</h2>${kv(ME.career.map(([y, t]) => [y, t]))}</section>
    <section class="cv-sec"><h2>자격</h2>${kv(ME.history)}</section>
    <section class="cv-sec"><h2>도구</h2>${kv([...ME.tools, ["Unreal Engine", ME.unreal.join(" · ")]])}</section>`;
  $(".cv-print").addEventListener("click", () => print());
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;
}

({ home: renderHome, work: renderCase, resume: renderResume })[document.body.dataset.page]?.();
