// 렌더링 + 시그니처 인터랙션. 데이터는 projects.js의 SITE, PROJECTS.
// 새 함수는 "--- boot ---" 줄 위에 추가한다.
const CATEGORY_LABEL = { web: "웹 인터랙티브", exhibition: "전시·설치", game: "게임·3D" };

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function splitFeatured(list) {
  return { featured: list.filter(p => p.featured), rest: list.filter(p => !p.featured) };
}

function filterByCategory(list, cat) {
  return cat === "all" ? list : list.filter(p => p.category === cat);
}

function neighbors(list, id) {
  const i = list.findIndex(p => p.id === id);
  if (i < 0) return null;
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}

function wipePercent(x, left, width) {
  return Math.min(100, Math.max(0, ((x - left) / width) * 100));
}

function wipeHTML(p, id = "") {
  const i = p.images;
  const idAttr = id ? ` id="${id}"` : "";
  if (!i.sketch) return `<div${idAttr} class="wipe wipe--static"><img src="${esc(i.final)}" alt="${esc(p.title)} 완성 화면"></div>`;
  return `<div${idAttr} class="wipe hint">
    <img class="wipe-final" src="${esc(i.final)}" alt="${esc(p.title)} 완성 화면">
    <img class="wipe-sketch" src="${esc(i.sketch)}" alt="${esc(p.title)} 기획 스케치">
    <div class="wipe-handle" role="slider" tabindex="0" aria-label="기획 스케치와 완성 화면 비교, 좌우 화살표로 이동"
      aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"></div>
    <span class="wipe-label wipe-label-l">기획</span><span class="wipe-label wipe-label-r">완성</span>
  </div>`;
}

function initWipe(el, scrollLinked) {
  const handle = el && el.querySelector(".wipe-handle");
  if (!handle || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let userTook = false;
  const set = pct => {
    el.style.setProperty("--pos", pct + "%");
    handle.setAttribute("aria-valuenow", Math.round(pct));
  };
  const take = () => { userTook = true; el.classList.remove("hint"); };
  const move = e => { const r = el.getBoundingClientRect(); set(wipePercent(e.clientX, r.left, r.width)); };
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
    set(Math.min(100, Math.max(0, +handle.getAttribute("aria-valuenow") + step)));
  });
  // 사용자가 직접 조작하기 전까지는 스크롤할수록 완성 쪽으로 넘어간다
  if (scrollLinked) addEventListener("scroll", () => {
    if (!userTook) set(100 - wipePercent(scrollY, 0, el.offsetTop + el.offsetHeight * 0.6));
  }, { passive: true });
}

function cardHTML(p, large) {
  const i = p.images;
  return `<a class="card${large ? " card--large" : ""}" href="project.html?id=${encodeURIComponent(p.id)}">
    <div class="card-media">
      <img class="card-final" src="${esc(i.final)}" alt="${esc(p.title)}" loading="lazy">
      ${i.sketch ? `<img class="card-sketch" src="${esc(i.sketch)}" alt="" loading="lazy">` : ""}
    </div>
    <div class="card-body">
      <p class="eyebrow">${esc(p.year)} · ${CATEGORY_LABEL[p.category]}</p>
      <h3>${esc(p.title)}</h3>
      <p class="card-summary">${esc(p.summary)}</p>
      <p class="card-role">${esc(p.role)}</p>
    </div>
  </a>`;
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

function renderIndex() {
  const { featured, rest } = splitFeatured(PROJECTS);
  document.title = `${SITE.name} — ${SITE.role}`;
  document.querySelector(".hero-text").innerHTML = `
    <p class="eyebrow">${esc(SITE.role)}</p>
    <h1 class="headline">${esc(SITE.headline)}</h1>
    <p class="hero-name">${esc(SITE.name)}</p>`;

  const hero = featured[0];
  if (hero) {
    const media = document.getElementById("hero-media");
    media.innerHTML = wipeHTML(hero, "hero-stage") + `<p class="hero-caption"><a href="#featured">대표 작업 보기 ↓</a></p>`;
    initWipe(media.querySelector(".wipe"), true);
  }

  document.querySelector(".featured-list").innerHTML = featured.map(p => cardHTML(p, true)).join("");

  const archive = document.getElementById("archive");
  if (!rest.length) { archive.hidden = true; }
  else {
    const grid = archive.querySelector(".grid");
    const filters = archive.querySelector(".filters");
    filters.innerHTML = ["all", ...Object.keys(CATEGORY_LABEL)].map(c =>
      `<button type="button" data-cat="${c}" aria-pressed="false">${c === "all" ? "전체" : CATEGORY_LABEL[c]}</button>`).join("");
    const show = cat => {
      const items = filterByCategory(rest, cat);
      grid.innerHTML = items.length ? items.map(p => cardHTML(p, false)).join("")
        : `<p class="empty">이 분류의 작업은 아직 없습니다.</p>`;
      filters.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
    };
    filters.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.cat); });
    show("all");
  }

  document.querySelector(".about-body").innerHTML = `
    <p>${esc(SITE.intro)}</p>
    <div class="contact"><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><a href="pdf.html">PDF 포트폴리오</a></div>`;
}

function factsHTML(p) {
  return `<dl class="facts">
    <div><dt>역할</dt><dd>${esc(p.role)}</dd></div>
    <div><dt>기간</dt><dd>${esc(p.duration)}</dd></div>
    <div><dt>팀</dt><dd>${esc(p.team)}</dd></div>
    <div><dt>도구</dt><dd>${p.tools.map(esc).join(", ")}</dd></div>
  </dl>`;
}

function renderProject() {
  const id = new URLSearchParams(location.search).get("id");
  const p = PROJECTS.find(x => x.id === id);
  if (!p) { location.replace("index.html"); return; }
  const n = neighbors(PROJECTS, id);
  const links = p.links || {};
  const gallery = p.images.gallery || [];
  document.title = `${p.title} — ${SITE.name}`;

  const main = document.querySelector("main");
  main.innerHTML = `
    <a class="back" href="index.html">← 전체 작업</a>
    <p class="eyebrow">${esc(p.year)} · ${CATEGORY_LABEL[p.category]}</p>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(p.summary)}</p>
    ${wipeHTML(p)}
    ${factsHTML(p)}
    <section><h2>기획 의도</h2><p>${esc(p.intent)}</p></section>
    <section><h2>제작 과정</h2><ol class="steps">${p.process.map((s, i) => `<li>
      <p>${esc(s.text)}</p>
      ${s.image ? `<img src="${esc(s.image)}" alt="${esc(p.title)} 제작 과정 ${i + 1}" loading="lazy">` : ""}
    </li>`).join("")}</ol></section>
    <section><h2>결과</h2><p>${esc(p.result)}</p>
      ${links.live || links.video ? `<div class="links">
        ${links.live ? `<a class="btn" href="${esc(links.live)}" target="_blank" rel="noopener">직접 체험하기</a>` : ""}
        ${links.video ? `<a class="btn btn--ghost" href="${esc(links.video)}" target="_blank" rel="noopener">영상 보기</a>` : ""}
      </div>` : ""}
    </section>
    ${gallery.length ? `<section><h2>갤러리</h2><div class="gallery">${gallery.map((g, i) =>
      `<img src="${esc(g)}" alt="${esc(p.title)} 이미지 ${i + 1}" loading="lazy">`).join("")}</div></section>` : ""}
    <nav class="pager" aria-label="다른 작업">
      <a href="project.html?id=${encodeURIComponent(n.prev.id)}"><span>이전</span>${esc(n.prev.title)}</a>
      <a class="pager-next" href="project.html?id=${encodeURIComponent(n.next.id)}"><span>다음</span>${esc(n.next.title)}</a>
    </nav>`;
  initWipe(main.querySelector(".wipe"), false);
}

function renderPdf() {
  const { featured, rest } = splitFeatured(PROJECTS);
  document.title = `${SITE.name} 포트폴리오`;
  document.querySelector(".pdf-sheets").innerHTML = `
    <section class="sheet">
      <p class="eyebrow">${esc(SITE.role)}</p>
      <h1 class="headline">${esc(SITE.headline)}</h1>
      <p class="cover-name">${esc(SITE.name)}</p>
      <p>${esc(SITE.intro)}</p>
      <p class="cover-contact">${esc(SITE.email)}<br>${esc(SITE.url)}</p>
    </section>
    ${featured.map(p => `<section class="sheet">
      <p class="eyebrow">${esc(p.year)} · ${CATEGORY_LABEL[p.category]}</p>
      <h2 class="sheet-title">${esc(p.title)}</h2>
      <p class="lead">${esc(p.summary)}</p>
      <img src="${esc(p.images.final)}" alt="${esc(p.title)} 완성 화면">
      ${factsHTML(p)}
      <h3>기획 의도</h3><p>${esc(p.intent)}</p>
      <h3>결과</h3><p>${esc(p.result)}</p>
    </section>`).join("")}
    ${rest.length ? `<section class="sheet">
      <h2 class="sheet-title">그 밖의 작업</h2>
      <div class="table-wrap"><table class="pdf-table">
        <thead><tr><th>연도</th><th>작업</th><th>분류</th><th>소개</th></tr></thead>
        <tbody>${rest.map(p => `<tr><td>${esc(p.year)}</td><td>${esc(p.title)}</td><td>${CATEGORY_LABEL[p.category]}</td><td>${esc(p.summary)}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="cover-contact">전체 케이스 스터디: ${esc(SITE.url)}</p>
    </section>` : ""}`;
  document.querySelector(".print-btn").addEventListener("click", () => print());
}

// --- boot ---
if (typeof document !== "undefined") {
  document.addEventListener("error", onImageError, true);
  const page = document.body.dataset.page;
  ({ index: () => renderIndex(), project: () => renderProject(), pdf: () => renderPdf() })[page]();
}

if (typeof module !== "undefined") module.exports = { esc, splitFeatured, filterByCategory, neighbors, wipePercent };
