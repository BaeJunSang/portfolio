// 렌더링 + 시그니처 인터랙션(STANDBY → GO). 데이터는 projects.js의 SITE, PROJECTS.
// 사이트는 공연 큐시트 형식이다. 작업 하나가 큐 하나이고, 배열 순서가 곧 큐 번호다.
// 새 함수는 "--- boot ---" 줄 위에 추가한다.
const CATEGORY_LABEL = { web: "웹·UI", exhibition: "전시·미디어아트", game: "게임·3D", xr: "VR·XR" };
const GO_END = 6; // GO 뒤에도 왼쪽 끝에 기획이 조금 남아, 끌어서 비교할 수 있다는 걸 보여 준다
const REDUCED = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
// 기기의 '동작 줄이기'를 따르되, 방문자가 "연출 켜기"를 누르면 이 브라우저에서는 원래 연출로 본다
const MOTION_KEY = "cue-motion";
function motionOverride() {
  try { return localStorage.getItem(MOTION_KEY) === "on"; } catch { return false; }
}
// CALM: 쓸어 넘기는 움직임 대신 컷으로 바꾸고, 영상은 PLAY를 눌러야 돈다
const CALM = REDUCED && !motionOverride();

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function splitFeatured(list) {
  return { featured: list.filter(p => p.featured), rest: list.filter(p => !p.featured) };
}

// 항목(·로 나눈 덩어리) 단위로 줄을 바꾼다: 항목 중간이나 구분점 앞에서 끊기지 않게
function seg(list) {
  // 구분점은 앞 항목 안에 둔다: 덩어리(inline-block) 바로 뒤는 NBSP가 있어도 줄이 바뀔 수 있다
  return list.map((t, i) => `<span class="seg">${esc(t)}${i < list.length - 1 ? "&nbsp;·" : ""}</span>`).join(" ");
}
const roleSeg = p => seg(p.role.split(" · "));

// 헤드라인 근거: 혼자 끝낸 작업과 팀장을 맡은 작업 수 (team 칸에서 센다)
function crewCounts(list) {
  return { solo: list.filter(p => /^1인/.test(p.team)).length, lead: list.filter(p => /팀장/.test(p.team)).length };
}
function crewNote(list) {
  const { solo, lead } = crewCounts(list);
  const parts = [solo && `1인 작업 ${solo}`, lead && `팀장 ${lead}`].filter(Boolean);
  return parts.length ? ` <span class="fields-sub">${parts.join(" · ")}</span>` : "";
}

// 단계·기록 이미지: 지도·캐릭터 시트처럼 글자가 작은 그림이 많아, 누르면 원본을 새 탭에서 연다
function zoomImg(src, alt) {
  return `<a class="zoom" href="${esc(src)}" target="_blank" rel="noopener" aria-label="${esc(alt)} 원본 보기 (새 탭)"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></a>`;
}

// 갤러리 줄 나누기: 홀수면 첫 장이 한 줄을 다 쓰고, 나머지는 두 장씩 (값은 이미지 순번)
function pairRows(n) {
  const rows = n % 2 ? [[0]] : [];
  for (let k = n % 2; k < n; k += 2) rows.push([k, k + 1]);
  return rows;
}

function neighbors(list, id) {
  const i = list.findIndex(p => p.id === id);
  if (i < 0) return null;
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}

function wipePercent(x, left, width) {
  return Math.min(100, Math.max(0, ((x - left) / width) * 100));
}

function cueNo(i) {
  return "Q" + String(i + 1).padStart(2, "0");
}

// "2025.09–2025.12 (기말 과제)" → "2025.09–2025.12"
function period(duration) {
  return String(duration ?? "").replace(/\s*\(.*\)\s*$/, "");
}

function projectURL(p) {
  return `project.html?id=${encodeURIComponent(p.id)}`;
}

function bigQ(q) {
  return `<span class="q q--big"><span class="q-letter">Q</span>${esc(q.slice(1))}</span>`;
}

function stripHTML(links) {
  return `<a class="strip-name" href="index.html">${esc(SITE.name)}<span> 큐시트</span></a>
    <p class="strip-live"><span class="q" data-live-q></span><span class="strip-title" data-live-t></span></p>
    <nav class="strip-links" aria-label="바로가기">${links}</nav>`;
}

function monitorHTML(p, eager) {
  const i = p.images;
  // 첫 화면 모니터는 먼저 받고(index.html preload와 함께), 나머지는 브라우저 lazy에 맡긴다
  const load = eager ? ` fetchpriority="high"` : ` loading="lazy"`;
  if (!i.sketch) return `<div class="wipe wipe--static"><img src="${esc(i.final)}" alt="${esc(p.title)} 완성 화면"${load}></div>`;
  // 영상은 poster 없이 완성 이미지 위에 얹는다: poster는 lazy가 안 돼 아래쪽 큐 이미지까지 첫 화면과 다투기 때문
  const video = i.video
    ? `<video class="wipe-video" src="${esc(i.video)}" muted loop playsinline preload="none" aria-label="${esc(p.title)} 완성 화면 영상"></video>`
    : "";
  // 완성 이미지는 GO 전까지 기획 이미지 밑에 가려 있다: 먼저 보이는 기획에 대역폭을 몰아 준다
  const finalLoad = eager ? ` fetchpriority="low"` : load;
  const sk = sketchName(p);
  return `<div class="wipe">
    <img class="wipe-final" src="${esc(i.final)}" alt="${esc(p.title)} 완성 화면"${finalLoad}>
    ${video}
    <img class="wipe-sketch" src="${esc(i.sketch)}" alt="${esc(p.title)} ${esc(sketchAlt(p))}"${load}>
    <div class="wipe-handle" role="slider" tabindex="0" aria-label="${esc(p.title)} ${esc(sk + wa(sk))} 완성 비교, 좌우 화살표로 이동"
      aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"></div>
    <span class="wipe-label wipe-label-l">${esc(sk)}</span><span class="wipe-label wipe-label-r">완성</span>
  </div>`;
}

// 기획→완성 비교의 왼쪽 그림 이름: 기획 그림이 아니면 projects.js의 images.sketchLabel
function sketchName(p) { return p.images.sketchLabel || "기획"; }
function sketchAlt(p) { return p.images.sketchLabel || "기획 단계"; }
// 받침이 있으면 "과", 없으면 "와"
function wa(word) { const c = word.charCodeAt(word.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? "과" : "와"; }

function goHTML(p, q) {
  if (!p.images.sketch) return "";
  return `<div class="go-ctl">
    <button class="go" type="button" aria-label="${q} 실행: ${esc(sketchName(p))}에서 완성으로">GO</button>
    ${p.images.video ? `<button class="hold" type="button" data-name="${q} 완성 영상">HOLD</button>` : ""}
    <span class="go-state">STANDBY</span>
  </div>`;
}

// 모니터(wipe)와 GO 버튼을 묶는다. 사용자가 직접 끌기 전까지만 자동 GO가 먹는다.
function initCue(root) {
  const el = root && root.querySelector(".wipe:not(.wipe--static)");
  if (!el) return null;
  const handle = el.querySelector(".wipe-handle");
  const btn = root.querySelector(".go");
  const state = root.querySelector(".go-state");
  const video = el.querySelector("video");
  const saveData = navigator.connection && navigator.connection.saveData;
  const hold = root.querySelector(".hold");
  // HOLD를 누르면 LIVE여도 영상이 멈춰 있는다. 동작 줄이기·데이터 절약에서는 멈춘 채로 시작해 PLAY를 기다린다.
  let held = CALM || !!saveData;
  const syncHold = () => {
    if (!hold) return;
    hold.textContent = held ? "PLAY" : "HOLD";
    hold.setAttribute("aria-label", `${hold.dataset.name} ${held ? "재생" : "멈춤"}`);
  };
  syncHold();
  let cut = 0;
  let touched = false;
  let pct = 100;
  const show = v => {
    pct = v;
    el.style.setProperty("--pos", v + "%");
    handle.setAttribute("aria-valuenow", Math.round(v));
    const done = v < 50;
    root.classList.toggle("is-go", done);
    // LIVE는 지금 진행 중인 큐 하나뿐이다. LIVE보다 위(이미 지나간) 큐만 DONE, 아래 큐는 다시 STANDBY.
    const live = root.classList.contains("is-live") || root.classList.contains("row--monitor");
    const passed = root.classList.contains("is-passed");
    if (state) state.textContent = done && live ? "LIVE" : done && passed ? "DONE" : "STANDBY";
    // 완성 영상은 지금 LIVE인 큐에서만 돈다
    if (video && done && live && !held) video.play().catch(() => {});
    else if (video) video.pause();
  };
  const play = () => {
    el.classList.remove("is-animating");
    clearTimeout(cut);
    show(100);
    // 동작 줄이기: 쓸어 넘기지 않고, 기획을 잠깐 보여 준 뒤 완성으로 컷
    if (CALM) { cut = setTimeout(() => show(GO_END), 600); return; }
    void el.offsetWidth; // 처음(기획)으로 되돌린 뒤 다시 재생
    el.classList.add("is-animating");
    show(GO_END);
  };
  const take = () => { touched = true; clearTimeout(cut); el.classList.remove("is-animating"); };
  const move = e => { const r = el.getBoundingClientRect(); show(wipePercent(e.clientX, r.left, r.width)); };
  // 터치/펜은 세로 스크롤(pointercancel)일 수 있으니 첫 pointermove에서만 잡는다
  const drag = e => { take(); move(e); };
  const stop = () => el.removeEventListener("pointermove", drag);
  el.addEventListener("pointerdown", e => {
    if (e.button) return;
    el.setPointerCapture(e.pointerId);
    if (e.pointerType === "mouse") drag(e);
    el.addEventListener("pointermove", drag);
  });
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointercancel", stop);
  handle.addEventListener("keydown", e => {
    const step = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
    if (!step) return;
    e.preventDefault();
    take();
    show(Math.min(100, Math.max(0, +handle.getAttribute("aria-valuenow") + step)));
  });
  if (btn) btn.addEventListener("click", () => { touched = true; play(); });
  if (hold) hold.addEventListener("click", () => { held = !held; syncHold(); show(pct); });
  return { go: () => { if (!touched) play(); }, refresh: () => show(pct) };
}

function cueHTML(p, i) {
  const q = cueNo(i);
  const [from, to] = period(p.duration).split("–");
  const time = `<span class="cue-dates"><time>${esc(from)}</time>${to ? `<time>–${esc(to)}</time>` : ""}</span>
    <span class="cue-cat">${CATEGORY_LABEL[p.category]}</span>`;
  const role = `<span class="cue-role-main">${roleSeg(p)}</span><span class="cue-team">${esc(p.team)}</span>`;
  const head = `class="cue${p.featured ? " cue--main" : ""}" id="${esc(p.id)}" data-q="${q}" data-title="${esc(p.title)}"`;
  if (!p.featured) return `<li ${head}>
    <a class="cue-link" href="${projectURL(p)}">
      <div class="cue-q"><span class="q">${q}</span></div>
      <div class="cue-time">${time}</div>
      <div class="cue-body">
        <img class="cue-thumb" src="${esc(p.images.thumb || p.images.final)}" alt="" loading="lazy" width="480" height="300">
        <div class="cue-text"><h2 class="cue-title"><mark>${esc(p.title)}</mark></h2>
        <p class="cue-summary">${esc(p.summary)}</p></div>
      </div>
      <div class="cue-role">${role}</div>
    </a>
  </li>`;
  return `<li ${head}>
    <div class="cue-q">${bigQ(q)}</div>
    <div class="cue-time">${time}${goHTML(p, q)}</div>
    <div class="cue-body">
      <h2 class="cue-title"><a href="${projectURL(p)}"><mark>${esc(p.title)}</mark></a></h2>
      <p class="cue-summary">${esc(p.summary)}</p>
      ${monitorHTML(p, i === 0)}
    </div>
    <div class="cue-role">${role}<span class="cue-tools">${seg(p.tools)}</span>
      <a class="cue-more" href="${projectURL(p)}">상세 큐 열기</a></div>
  </li>`;
}

// 기기에서 동작 줄이기가 켜져 있을 때만 보이는 안내와 전환 버튼
function motionNoteHTML() {
  if (!REDUCED) return "";
  return `<p class="motion-note">${CALM
    ? "기기의 '동작 줄이기' 설정에 따라 전환 효과와 영상 자동 재생을 껐습니다."
    : "기기 설정과 달리 원래 연출로 보는 중입니다."}
    <button type="button" data-motion="${CALM ? "on" : "off"}">${CALM ? "원래 연출로 보기" : "다시 줄이기"}</button></p>`;
}

function bindMotionNote(root) {
  const b = root.querySelector("[data-motion]");
  if (!b) return;
  b.addEventListener("click", () => {
    try { b.dataset.motion === "on" ? localStorage.setItem(MOTION_KEY, "on") : localStorage.removeItem(MOTION_KEY); } catch {}
    location.reload();
  });
}

function pairsHTML(rows, cls = "") {
  return `<dl class="pairs${cls ? " " + cls : ""}">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
}

function notesHTML() {
  return `<section class="notes" id="notes" aria-labelledby="notes-h">
    <h2 class="band" id="notes-h">작성자 · ${esc(SITE.name)}</h2>
    <div class="row"><h3>소개</h3><div class="row-body notes-about">${SITE.about.map(t => `<p>${esc(t)}</p>`).join("")}</div></div>
    <div class="row"><h3>학력</h3><div class="row-body"><p>${esc(SITE.school)}</p></div></div>
    <div class="row"><h3>자격·활동</h3><div class="row-body">${pairsHTML(SITE.history, "pairs--years")}</div></div>
    <div class="row"><h3>도구</h3><div class="row-body">${pairsHTML(SITE.tools)}</div></div>
    <div class="row row--end"><h3>연락</h3><div class="row-body">
      <a class="mail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
      <p><a href="pdf.html">PDF 포트폴리오 보기</a> · <a href="assets/baejunsang-portfolio.pdf" download="배준상_포트폴리오.pdf">PDF 내려받기</a></p>
    </div></div>
  </section>`;
}

// 스크롤로 공연이 진행된다: 화면 가운데 줄에 닿은 큐가 LIVE가 되고, 대표 큐는 자동으로 GO.
function runShow(root) {
  const cues = [...root.querySelectorAll(".cue")];
  const players = new Map(cues.map(c => [c, initCue(c)]));
  const liveQ = document.querySelector("[data-live-q]");
  const liveT = document.querySelector("[data-live-t]");
  let live = null;
  const setLive = c => {
    if (c === live) return;
    const prev = live;
    if (prev) prev.classList.remove("is-live");
    live = c;
    c.classList.add("is-live");
    const k = cues.indexOf(c);
    cues.forEach((x, i) => x.classList.toggle("is-passed", i < k));
    players.forEach(p => p?.refresh());
    liveQ.textContent = c.dataset.q;
    liveT.textContent = c.dataset.title;
    const player = players.get(c);
    if (player) setTimeout(player.go, 700);
  };
  // 빠르게 건너뛰어도 맞도록 매번 "가운데 줄을 이미 넘은 마지막 큐"를 고른다
  const update = () => {
    const line = innerHeight * 0.5;
    let cur = cues[0];
    for (const c of cues) if (c.getBoundingClientRect().top < line) cur = c;
    setLive(cur);
  };
  let raf = 0;
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
  update();
}

function onImageError(e) {
  const img = e.target;
  if (img.tagName !== "IMG") return;
  if (!img.alt) { img.remove(); return; }
  const div = document.createElement("div");
  div.className = ("img-missing " + img.className).trim();
  div.textContent = img.alt;
  img.replaceWith(div);
}

function showTitleHTML() {
  return SITE.headline.split("\n").map(l => `<span>${esc(l)}</span>`).join(" ");
}

function renderIndex() {
  document.title = `${SITE.name} — ${SITE.role}`;
  document.querySelector(".strip").innerHTML = stripHTML(
    `<a href="#notes">소개</a><a href="pdf.html">PDF</a><a href="mailto:${esc(SITE.email)}">메일</a>`);
  const main = document.querySelector("main");
  main.innerHTML = `
    <section class="title-block">
      <h1 class="show-title">${showTitleHTML()}</h1>
      <dl class="fields">
        <div><dt>작성</dt><dd>${esc(SITE.name)}</dd></div>
        <div><dt>역할</dt><dd>${esc(SITE.role)}</dd></div>
        <div class="fields-wide"><dt>분야</dt><dd>${esc(SITE.intro)}</dd></div>
        <div><dt>큐</dt><dd><span class="num">${PROJECTS.length}</span>${crewNote(PROJECTS)}</dd></div>
        <div><dt>개정</dt><dd class="num">${esc(SITE.updated)}</dd></div>
        <div><dt>연락</dt><dd><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></dd></div>
      </dl>
      ${motionNoteHTML()}
    </section>
    <section class="run" aria-label="작업 목록">
      <div class="cue-head" aria-hidden="true"><span>큐</span><span>시점</span><span>내용</span><span>담당</span></div>
      <ol class="cues">${PROJECTS.map(cueHTML).join("")}</ol>
    </section>
    ${notesHTML()}`;
  bindMotionNote(main);
  runShow(main);
}

// 요약본(PDF) 대표작 머리의 사실 칸
function factsHTML(p) {
  return `<dl class="fields">
    <div class="fields-wide"><dt>시점</dt><dd>${esc(p.duration)}</dd></div>
    <div><dt>구분</dt><dd>${CATEGORY_LABEL[p.category]}</dd></div>
    <div><dt>팀</dt><dd>${esc(p.team)}</dd></div>
    <div class="fields-wide"><dt>담당</dt><dd>${roleSeg(p)}</dd></div>
    <div class="fields-wide fields-tools"><dt>도구</dt><dd>${seg(p.tools)}</dd></div>
  </dl>`;
}

// 상세의 '정보' 칸: 의뢰처(또는 개인·수업·컨셉 구분), 분야, 역할, 기간, 팀, 도구
function metaHTML(p) {
  const rows = [["구분", esc(p.client)], ["분야", CATEGORY_LABEL[p.category]], ["역할", roleSeg(p)],
    ["기간", esc(period(p.duration))], ["팀", esc(p.team)], ["도구", seg(p.tools)]];
  return `<dl class="row-body pairs">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
}

function renderProject() {
  const id = new URLSearchParams(location.search).get("id");
  const i = PROJECTS.findIndex(x => x.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const p = PROJECTS[i];
  const q = cueNo(i);
  const n = neighbors(PROJECTS, id);
  const qOf = x => cueNo(PROJECTS.indexOf(x));
  const links = p.links || {};
  const gallery = p.images.gallery || [];
  const galleryRows = pairRows(gallery.length);
  document.title = `${p.title} — ${SITE.name}`;
  document.querySelector(".strip").innerHTML = stripHTML(
    `<a href="index.html#${esc(p.id)}">전체 큐</a><a href="pdf.html">PDF</a><a href="mailto:${esc(SITE.email)}">메일</a>`);
  document.querySelector("[data-live-q]").textContent = q;
  document.querySelector("[data-live-t]").textContent = p.title;

  const main = document.querySelector("main");
  main.innerHTML = `
    <header class="detail-head">
      <a class="back" href="index.html#${esc(p.id)}">큐시트로 돌아가기</a>
      <h1>${bigQ(q)}<span class="detail-title"><mark>${esc(p.title)}</mark></span></h1>
      <p class="lead">${esc(p.tagline)}</p>
    </header>
    ${p.images.sketch ? motionNoteHTML() : ""}
    <section class="row row--monitor" aria-label="${p.images.sketch ? esc(sketchName(p) + wa(sketchName(p))) + " 완성 비교" : "완성"}">
      <div class="row-label">${p.images.sketch ? goHTML(p, q) : "완성"}</div>
      <div class="row-body">${monitorHTML(p, true)}</div>
    </section>
    <section class="row"><h2>개요</h2><div class="row-body"><p class="overview">${esc(p.overview)}</p></div></section>
    <section class="row"><h2>요약</h2><div class="row-body">
      <ol class="flow">
        <li><h3>문제</h3><p>${esc(p.problem)}</p></li>
        <li><h3>과정</h3><p>${esc(p.approach)}</p></li>
        <li><h3>결과</h3><p>${esc(p.result)}</p>
          ${links.live || links.video ? `<div class="links">
            ${links.live ? `<a class="btn" href="${esc(links.live)}" target="_blank" rel="noopener">직접 체험하기</a>` : ""}
            ${links.video ? `<a class="btn btn--ghost" href="${esc(links.video)}" target="_blank" rel="noopener">영상 보기</a>` : ""}
          </div>` : ""}</li>
      </ol>
      ${p.assumption ? `<p class="assume"><b>가정</b>${esc(p.assumption)}</p>` : ""}
    </div></section>
    <section class="row"><h2>정보</h2>${metaHTML(p)}</section>
    <section class="row"><h2>숫자</h2><ul class="row-body metrics">${p.metrics.map(([v, l]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join("")}</ul></section>
    <section class="row"><h2>제작 과정</h2><ol class="row-body steps">${p.process.map((s, k) => `<li>
      <span class="q">${q}.${k + 1}</span>
      <div><p>${esc(s.text)}</p>
      ${s.image ? zoomImg(s.image, `${p.title} 제작 과정 ${k + 1}`) : ""}</div>
    </li>`).join("")}</ol></section>
    ${gallery.length ? `<section class="row"><h2>기록</h2><div class="row-body gallery">${galleryRows.map(r =>
      `<div class="gallery-row">${r.map(k => zoomImg(gallery[k], `${p.title} 기록 ${k + 1}`)).join("")}</div>`).join("")}</div></section>` : ""}
    <nav class="pager" aria-label="다른 큐">
      <a href="${projectURL(n.prev)}"><span>이전 큐 <span class="q">${qOf(n.prev)}</span></span>${esc(n.prev.title)}</a>
      <a href="${projectURL(n.next)}"><span>다음 큐 <span class="q">${qOf(n.next)}</span></span>${esc(n.next.title)}</a>
    </nav>`;
  // 한 줄의 두 장은 원본 비율만큼 폭을 나눠 높이를 맞춘다 (자르지 않는다)
  main.querySelectorAll(".gallery-row img").forEach(img => {
    const fit = () => img.naturalWidth && img.parentElement.style.setProperty("--r", (img.naturalWidth / img.naturalHeight).toFixed(3));
    img.complete ? fit() : img.addEventListener("load", fit, { once: true });
  });
  bindMotionNote(main);
  const player = initCue(main.querySelector(".row--monitor"));
  if (player) setTimeout(player.go, 900);
}

function renderPdf() {
  const { rest } = splitFeatured(PROJECTS);
  const qOf = p => cueNo(PROJECTS.indexOf(p));
  const band = right => `<div class="sheet-band"><span>${esc(SITE.name)} 큐시트</span><span>${right}</span></div>`;
  // 주소를 비워 두면 배포된 주소(로컬이 아닐 때)를 대신 쓴다
  const deployed = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
  const url = SITE.url || (deployed ? new URL(".", location.href).href : "");
  const urlLine = url ? `<p class="sheet-url">전체 케이스 스터디 <a href="${esc(url)}">${esc(url)}</a></p>` : "";
  document.title = `${SITE.name} 포트폴리오`;
  document.querySelector(".pdf-sheets").innerHTML = `
    <section class="sheet sheet--cover">
      ${band(`큐 ${PROJECTS.length} · ${esc(SITE.updated)} 개정`)}
      <h1 class="show-title">${showTitleHTML()}</h1>
      ${`<dl class="fields">
        <div><dt>작성</dt><dd>${esc(SITE.name)}</dd></div>
        <div><dt>역할</dt><dd>${esc(SITE.role)}</dd></div>
        <div><dt>큐</dt><dd><span class="num">${PROJECTS.length}</span>${crewNote(PROJECTS)}</dd></div>
        <div class="fields-wide"><dt>연락</dt><dd><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></dd></div>
      </dl>`}
      <div class="sheet-about">${SITE.about.map(t => `<p>${esc(t)}</p>`).join("")}</div>
      <div class="sheet-cols">
        <div><h2>학력</h2><p>${esc(SITE.school)}</p><h2>자격·활동</h2>${pairsHTML(SITE.history, "pairs--years")}</div>
        <div><h2>도구</h2>${pairsHTML(SITE.tools)}</div>
      </div>
      <h2 class="sheet-index-head">큐 목록</h2>
      <table class="pdf-table pdf-table--index">
        <tbody>${PROJECTS.map((p, i) => `<tr><td class="q">${cueNo(i)}</td><td class="num">${esc(period(p.duration))}</td>
          <td>${url ? `<a href="${esc(url)}project.html?id=${esc(p.id)}">${esc(p.title)}</a>` : esc(p.title)}</td>
          <td>${CATEGORY_LABEL[p.category]}</td><td>${esc(p.team)}</td></tr>`).join("")}</tbody>
      </table>
      ${url ? `<div class="sheet-foot">${urlLine}<img class="sheet-qr" src="assets/qr.svg" alt="사이트로 가는 QR 코드" width="29" height="29"></div>` : ""}
    </section>
    ${PROJECTS.filter(p => p.featured).map(p => `<section class="sheet">
      ${band(`${qOf(p)} · ${esc(period(p.duration))}`)}
      <h2 class="sheet-title">${bigQ(qOf(p))}<span>${esc(p.title)}</span></h2>
      <p class="sheet-lead">${esc(p.summary)}</p>
      <div class="sheet-pair">
        ${p.images.sketch ? `<figure class="sheet-sketch"><img src="${esc(p.images.sketch)}" alt="${esc(p.title)} ${esc(sketchAlt(p))}"><figcaption>${esc(sketchName(p))}</figcaption></figure>` : ""}
        <figure><img src="${esc(p.images.final)}" alt="${esc(p.title)} 완성 화면"><figcaption>완성</figcaption></figure>
      </div>
      ${factsHTML(p)}
      <h3>기획 의도</h3><p>${esc(p.intent)}</p>
      <h3>제작 과정</h3><ol class="sheet-steps">${p.process.map((s, k) =>
        `<li><span class="q">${qOf(p)}.${k + 1}</span><span>${esc(s.text)}</span></li>`).join("")}</ol>
      <h3>결과</h3><p>${esc(p.result)}</p>
      ${p.links?.live ? `<p class="sheet-url">직접 체험하기 <a href="${esc(p.links.live)}">${esc(p.links.live)}</a></p>` : ""}
    </section>`).join("")}
    ${rest.length ? `<section class="sheet">
      ${band("그 밖의 큐")}
      <h2 class="sheet-title"><span>그 밖의 큐</span></h2>
      <div class="table-wrap"><table class="pdf-table">
        <thead><tr><th>큐</th><th>시점</th><th>작업</th><th>담당</th></tr></thead>
        <tbody>${rest.map(p => `<tr><td class="q">${qOf(p)}</td><td class="num">${esc(period(p.duration))}</td>
          <td><div class="pdf-work"><img class="pdf-thumb" src="${esc(p.images.thumb || p.images.final)}" alt="">
            <div><strong>${esc(p.title)}</strong><br>${esc(p.summary)}<span class="pdf-result">${esc(p.result)}</span></div></div></td><td>${roleSeg(p)}<br>${esc(p.team)}</td></tr>`).join("")}</tbody>
      </table></div>
      ${urlLine}
      <p class="sheet-url sheet-url--mail">연락 <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>
    </section>` : ""}`;
}

// --- boot ---
if (typeof document !== "undefined") {
  document.documentElement.classList.toggle("calm", CALM);
  document.addEventListener("error", onImageError, true);
  const page = document.body.dataset.page;
  ({ index: () => renderIndex(), project: () => renderProject(), pdf: () => renderPdf() })[page]();
}

if (typeof module !== "undefined") module.exports = { esc, splitFeatured, neighbors, wipePercent, cueNo, period, pairRows, crewCounts, wa };
