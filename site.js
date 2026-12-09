// 포트폴리오 홈, 작업 상세, 이력서를 그린다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// 본문 글: V-CON, Real-ESRGAN처럼 - 든 말은 한 줄에
const tx = s => esc(s).replace(/[\w.]+-[\w.]+/g, m => `<span class="nw">${m}</span>`);
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const workURL = w => `works/${w.id}.html`;
const categoryID = c => `cat-${ME.cats.indexOf(c) + 1}`;
const N = WORKS.length;
const typing_ = e => e.target.closest?.("input, textarea, select, video");

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// 복사: 누른 단추의 글자로 결과를 알린다
// 복사되면 단추가 말랑하게 눌렸다 펴지고, 연락 캐릭터가 깡충 뛰며 머리 위 구름도 튀어 오른다
async function copy(text, btn, done) {
  const was = btn.textContent, perch = document.querySelector(".perch");
  try { await navigator.clipboard.writeText(text); btn.textContent = done; btn.classList.add("ok"); perch?.classList.add("cheer"); }
  catch { btn.textContent = "복사하지 못했습니다"; }
  setTimeout(() => { btn.textContent = was; btn.classList.remove("ok"); perch?.classList.remove("cheer"); }, 2000);
}
// "219곳" → 숫자와 단위를 나눈다. 숫자가 둘 이상 든 값(2580×1080)은 그대로 둔다
function scoreHTML([v, l]) {
  const m = /^([\d.]+)(\D*)$/.exec(v);
  return `<li><b${m ? "" : ' class="long"'}>${m ? `${m[1]}${m[2] ? `<i>${esc(m[2])}</i>` : ""}` : esc(v)}</b> <span>${esc(l)}</span></li>`;
}
// 목록에서 넘겨 볼 그림: 대표 그림과 제작 기록·그 밖의 기록 그림
// 대표 그림이 좁은 틀에 들어갈 때 남길 쪽(works.js의 focus, 없으면 가운데)
const focus = w => w.focus ? ` style="object-position: ${w.focus}"` : "";
// 대표 그림과 Real-ESRGAN으로 두 배 키운 판(@2x). 크기는 check.js가 sizes.js에 적고, 둘 다 있을 때만 srcset
const heroHD = w => { const hd = w.hero.replace(/\.webp$/, "@2x.webp"), a = self.SIZES?.[w.hero], b = self.SIZES?.[hd]; return a && b ? { hd, a, b } : null; };
const heroSet = (w, sizes) => { const h = heroHD(w); return h ? ` srcset="${w.hero} ${h.a[0]}w, ${h.hd} ${h.b[0]}w" sizes="${sizes}"` : ""; };
// 역할을 줄로 나눈다. 괄호 안의 쉼표에서는 나누지 않는다
const rolesOf = w => w.role.split(/,\s*(?![^()]*\))/);
// 점으로 나눈 목록(항목은 이미 esc된 HTML). 줄이 넘어가도 줄 끝에 점이 남지 않게 CSS가 처리한다
const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v.includes(" · ") ? dots(v.split(" · ").map(esc)) : tx(v)}</dd></div>`).join("")}</dl>`;
const dots = (items, cls = "") => `<ul class="dots${cls ? " " + cls : ""}">${items.map(x => `<li>${x}</li>`).join("")}</ul>`;
const factsHTML = w => `<dl class="case-facts">
    <div><dt>도구</dt><dd>${dots(w.tools.map(t => isUE(t) ? `<span class="ue-text">${esc(t)}</span>` : esc(t)))}</dd></div>
    <div><dt>제작 기간</dt><dd>${esc(w.period)}</dd></div>
    <div><dt>구분</dt><dd>${esc(w.client)}</dd></div>
  </dl>`;

// ---------- 홈 ----------
function renderHome() {
  const previewStops = [];
  $(".featured-list").innerHTML = WORKS.filter(w => w.featured).map(w => {
    const [, label] = w.featured;
    return `<li><a class="feature" href="${workURL(w)}">
      <img src="assets/thumbs/${w.id}-feature.webp" alt="" width="420" height="280" decoding="async">
      <div class="feature-copy">
        <span class="feature-type">${esc(w.kind)} · ${esc(w.tag)}</span>
        <h3>${esc(w.title)}</h3>
        <p><b>${esc(w.highlight[0])}</b> <span>${esc(label)}</span></p>
      </div>
      <span class="feature-arrow" aria-hidden="true">→</span>
    </a></li>`;
  }).join("");
  $(".work-count").textContent = `${N}개 프로젝트 · 현장 경험 ${ME.exp.length}건`;

  const cats = ME.cats.filter(c => WORKS.some(w => w.cat === c));
  $(".work-types").innerHTML = cats.map(c => `<a href="#${categoryID(c)}">${esc(c)}</a>`).join("")
    + `<a href="#${categoryID(ME.exp[0][1])}">현장 경험</a>`;
  const card = w => {
    const engine = w.tools.find(isUE);
    return `<li class="proj" id="${w.id}" data-id="${w.id}">
      <div class="media"><img src="${w.hero}"${heroSet(w, "(min-width: 68rem) 25vw, (min-width: 38rem) 50vw, 100vw")}${focus(w)} alt="" loading="lazy" decoding="async"></div>
      <div class="op-text">
        <p class="tag">${esc(w.tag)} · ${w.year}</p>
        <h4 class="op-title"><a href="${workURL(w)}">${esc(w.title)}</a></h4>
        <p class="op-line">${esc(w.tagline)}</p>
        <p class="card-role">${esc(w.role)}</p>
        ${w.status ? `<p class="work-status">${esc(w.status)}</p>` : ""}
        ${engine ? `<p class="engine-label">${esc(engine)}</p>` : ""}
      </div>
      <span class="card-arrow" aria-hidden="true">→</span>
    </li>`;
  };
  $(".cats").innerHTML = cats.map(c => `<section class="cat" id="${categoryID(c)}" aria-labelledby="${categoryID(c)}-h" style="${catStyle(ME.cats.indexOf(c))}">
    <h3 class="cat-h" id="${categoryID(c)}-h">${esc(c)}</h3>
    <ul class="projects">${WORKS.filter(w => w.cat === c).map(card).join("")}</ul>
  </section>`).join("") + `<section class="cat fieldwork" id="${categoryID(ME.exp[0][1])}" aria-labelledby="fieldwork-h">
    <h3 class="cat-h" id="fieldwork-h">현장 경험</h3>
    <ul class="field-list">${ME.exp.map(([title, kind, image]) => `<li><img src="${image}" alt="" width="72" height="72" loading="lazy"><div><p>${esc(kind)}</p><b>${esc(title)}</b></div></li>`).join("")}</ul>
  </section>`;

  $$(".proj").forEach(li => {
    const w = WORKS.find(work => work.id === li.dataset.id);
    if (!w.video) return;
    const media = $(".media", li);
    let preview;
    li.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse" || reducedMotion.matches || navigator.connection?.saveData) return;
      if (!preview) {
        preview = Object.assign(document.createElement("video"), { src: w.video, muted: true, loop: true, playsInline: true, preload: "none" });
        preview.setAttribute("aria-hidden", "true");
        media.append(preview);
      }
      preview.play().catch(() => {});
    });
    const stop = () => {
      preview?.pause();
      preview?.remove();
      preview = null;
    };
    li.addEventListener("pointerleave", stop);
    previewStops.push(stop);
  });
  reducedMotion.addEventListener("change", ({ matches }) => {
    if (matches) previewStops.forEach(stop => stop());
  });

  $(".about-lead").textContent = ME.drive;
  $(".about-sum").textContent = ME.about;
  $(".about-text").innerHTML = `<div><h3>학력</h3><p>${esc(ME.school)}</p></div>
    <div><h3>자격</h3>${kv(ME.history)}</div>
    <p class="cv-link"><a class="btn" href="resume.html">이력서 보기</a></p>`;
  $(".about-side").innerHTML = `
    <div><h3>경험</h3>${kv(ME.career.filter(c => c[2] !== "cv"))}</div>
    <div><div><h3>도구</h3>${kv(ME.tools)}</div><div><h3>Unreal Engine</h3>${dots(ME.unreal.map(esc), "skills")}</div></div>`;

  $(".copy").addEventListener("click", e => copy(ME.email, e.currentTarget, "복사했습니다"));
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  const character = $(".perch-kid");
  const nearContact = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      if (character.dataset.animated) character.src = "assets/dream/wave-still.webp";
      delete character.dataset.animated;
      return;
    }
    if (reducedMotion.matches || navigator.connection?.saveData) return;
    character.src = "assets/dream/wave.webp?v=2";
    character.dataset.animated = "true";
  }, { threshold: .25 });
  nearContact.observe(character);
  reducedMotion.addEventListener("change", ({ matches }) => {
    if (!matches) return;
    character.src = "assets/dream/wave-still.webp";
    delete character.dataset.animated;
  });

  const hash = location.hash;
  const back = document.getElementById(hash.slice(1));
  if (back?.classList.contains("proj")) {
    const restore = () => requestAnimationFrame(() => {
      if (location.hash !== hash || document.activeElement !== document.body) return;
      back.scrollIntoView({ block: "center", behavior: "instant" });
      $(".op-title a", back).focus({ preventScroll: true });
    });
    if (document.readyState === "complete") restore();
    else addEventListener("load", restore, { once: true });
  }
}

// ---------- 작업 상세 ----------
// 분류 색(첫 화면 카드 · 목록 제목과 같은 순서)
const CAT_C = ["--pond", "--sel", "--lotus", "--leaf"];
const CAT_T = ["--pond-t", "--sel-t", "--lotus-t", "--leaf-t"];
const catStyle = k => `--c: var(${CAT_C[k]}); --t: var(${CAT_T[k]})`;
function renderCase() {
  const id = document.body.dataset.work || new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N];
  if (!document.body.dataset.work) { location.replace(workURL(w) + location.hash); return; }
  const list = `index.html#${w.id}`, ck0 = ME.cats.indexOf(w.cat);
  // 이 작업의 주 분류 색을 페이지 색으로(숫자 · 기록 번호 · 말풍선)
  document.documentElement.style.setProperty("--c", `var(${CAT_C[ck0]})`);
  document.documentElement.style.setProperty("--t", `var(${CAT_T[ck0]})`);
  const cover = w.featured?.[0] || w.hero;
  const video = w.demo?.[1] || w.video;
  const videoLabel = w.demo?.[2] || w.videoLabel || `${w.title} 영상`;
  const media = video
    ? `<img class="video-poster" src="${w.demo?.[0] || cover}" alt="" fetchpriority="high">
       <button class="play-video" type="button" aria-label="${esc(videoLabel)} 재생">영상 재생</button>
       <video src="${video}" poster="${w.demo?.[0] || cover}" controls preload="none" muted playsinline aria-label="${esc(videoLabel)}" hidden></video>`
    : `<img src="${cover}"${cover === w.hero ? heroSet(w, "(min-width: 56rem) 55vw, 100vw") : ""} alt="${esc(w.title)} ${w.featured ? "탐방 화면" : "대표 화면"}" fetchpriority="high">`;
  const gallery = w.evidence ? `<section class="proof wrap" aria-labelledby="proof-h">
    <h2 id="proof-h">${esc(w.evidenceTitle)}</h2>
    <ul class="proof-grid">${w.evidence.map(([image, caption]) => `<li><a href="${image}" target="_blank" rel="noopener" aria-label="${esc(caption)} 원본 보기 (새 탭)">
      <img src="${image}" alt="" loading="lazy" decoding="async">
      <span>${esc(caption)} <span aria-hidden="true">↗</span></span>
    </a></li>`).join("")}</ul>
  </section>` : "";

  // 제작 기록: 그림이 있는 기록은 두 칸씩, 글만 있는 기록은 한 줄을 다 쓴다. 그림이 홀수로 이어지면 첫 그림을 넓게.
  // 두 칸 줄은 두 그림의 높이가 같다: 칸 폭을 그림 비율만큼 나눠(세로로 긴 그림은 좁게) 설명 첫 줄이 한 높이에서 시작한다.
  // log에 넣지 않은 그림(shots)은 번호 없이 맨 뒤 '그 밖의 화면' 아래에 따로 둔다(마지막 기록에 붙어 보이지 않게)
  const steps = w.log.map(([t, d, img, vid], k) => ({ t, d, img, vid, no: pad(k + 1) }));
  const extra = w.shots.map(([img, t]) => ({ t, img }));
  const runsOf = recs => {
    let run = [];
    const runs = [];
    recs.forEach(r => { if (r.img) run.push(r); else { runs.push(run, [r]); run = []; } });
    runs.push(run);
    return runs.filter(g => g.length);
  };
  // check.js가 만든 sizes.js의 가로·세로로 읽히기 전부터 제 비율 자리
  const dims = f => { const d = self.SIZES?.[f]; return d ? `width="${d[0]}" height="${d[1]}" style="aspect-ratio: ${d[0]} / ${d[1]}" ` : ""; };
  const ar = f => { const d = self.SIZES?.[f]; return d ? ` style="--ar: ${d[0]} / ${d[1]}; --w: ${d[0]}px"` : ""; };
  const ratio = f => { const d = self.SIZES?.[f]; return d ? +(d[0] / d[1]).toFixed(4) : 1.6; };
  // 제작 영상은 사용자가 재생할 때 불러온다.
  const figure = (r, wide) => `<figure class="rec${wide ? " wide" : ""}"${wide ? "" : ` style="--r: ${ratio(r.img)}"`}>
      ${r.vid ? `<div class="rec-img rec-vid"${ar(r.img)}><video src="${r.vid}" poster="${r.img}" ${dims(r.img)}muted playsinline controls preload="none" aria-label="${esc(w.title)}: ${esc(r.t)} 영상"></video></div>`
      : `<a class="rec-img"${ar(r.img)} href="${r.img}" target="_blank" rel="noopener" aria-label="${esc(r.t)} 그림 원본 보기 (새 탭)"><img src="${r.img}" ${dims(r.img)}alt="${esc(w.title)}: ${esc(r.t)}" loading="lazy" decoding="async"></a>`}
      <figcaption><b>${r.no ? `<span class="no">${r.no}</span> ` : ""}${esc(r.t)}</b>${r.d ? `<span>${tx(r.d)}</span>` : ""}</figcaption></figure>`;
  const runHTML = g => {
    if (!g[0].img) return `<div class="rec-note"><b><span class="no">${g[0].no}</span> ${esc(g[0].t)}</b><p>${tx(g[0].d)}</p></div>`;
    const o = g.length % 2, out = o ? [figure(g[0], true)] : [];
    for (let k = o; k < g.length; k += 2) out.push(`<div class="pair">${figure(g[k])}${figure(g[k + 1])}</div>`);
    return out.join("");
  };
  const recHTML = runsOf(steps).map(runHTML).join("")
    + (extra.length ? `<h3 class="recs-h">그 밖의 화면</h3>${runsOf(extra).map(runHTML).join("")}` : "");

  $("#doc").innerHTML = `
    <section class="case-lead wrap" aria-labelledby="case-title">
      <nav class="case-nav" aria-label="작업 위치">
        <a class="back" href="${list}"><span aria-hidden="true">← </span>작업 목록</a>
        <a class="case-type" href="index.html#${categoryID(w.cat)}">${esc(w.cat)}</a>
      </nav>
      <div class="case-grid">
        <div class="case-intro">
          <p class="tag">${esc(w.tag)} · ${esc(w.kind)} · ${w.year}</p>
          <h1 class="op-title" id="case-title">${esc(w.title)}</h1>
          <p class="case-deck">${esc(w.tagline)}</p>
          ${w.status ? `<p class="work-status">${esc(w.status)}</p>` : ""}
          <div class="case-role"><span>내 역할</span>${dots(rolesOf(w).map(esc))}</div>
          <div class="case-result"><strong>${esc(w.highlight[0])}</strong><p>${esc(w.highlight[1])}</p></div>
        </div>
        <figure class="case-visual${w.demo ? " portrait" : ""}">
          <div class="case-frame">${media}</div>
          ${video ? `<figcaption>${esc(videoLabel)}</figcaption>` : ""}
        </figure>
      </div>
    </section>
    ${gallery}
    <section class="case-overview wrap" aria-labelledby="overview-h">
      <div>
        <h2 id="overview-h">개요</h2>
        <p>${tx(w.overview)}</p>
      </div>
      <div>
        ${factsHTML(w)}
        ${w.links || w.link ? `<div class="op-links">${(w.links || [w.link]).map(([t, u], k) => `<a class="btn${k ? "" : " primary"}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
      </div>
    </section>
    <section class="case-sec wrap" aria-labelledby="h-flow">
      <h2 id="h-flow">문제에서 결과까지</h2>
      <ul class="stats">${w.numbers.map(scoreHTML).join("")}</ul>
      ${w.measurement ? `<p class="measurement">${esc(w.measurement)}</p>` : ""}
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
      <a class="nx" href="${workURL(nx)}"><img src="${nx.hero}" alt="" loading="lazy" decoding="async"><span>다음 작업 · [${esc(nx.tag)}]</span> <b>${esc(nx.big)}</b></a>
    </nav>`;
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;
  const play = $(".play-video");
  play?.addEventListener("click", () => {
    const player = $(".case-frame video");
    $(".video-poster").hidden = true;
    play.hidden = true;
    player.hidden = false;
    player.focus({ preventScroll: true });
    player.play().catch(() => {});
  });
  // 제작 기록 그림: 읽히기 전에는 16:10 자리를 잡아 두고(높이 0으로 겹치지 않게), 읽히면 제 비율로
  $$(".rec-img img").forEach(i => {
    const ok = () => i.classList.add("ok");
    if (i.complete && i.naturalWidth) ok(); else i.addEventListener("load", ok, { once: true });
  });

  addEventListener("keydown", e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || typing_(e)) return;
    if (e.key === "Escape") location.href = list;
    else if (e.key === "ArrowRight") location.href = workURL(nx);
    else if (e.key === "ArrowLeft") location.href = workURL(pv);
  });
}

// 이력서: works.js의 ME와 WORKS만으로 그린다(사실이 사이트와 같게). 인쇄하면 A4 두 쪽 안팎
function renderResume() {
  const byYear = WORKS.map((w, i) => ({ w, i })).sort((a, b) => b.w.year - a.w.year || a.i - b.i);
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
        <button class="btn primary cv-print" type="button">PDF로 저장</button>
      </div>
    </header>
    <section class="cv-sec"><h2>학력 · 병역</h2>${kv([...ME.edu, ["병역", ME.military]])}</section>
    <section class="cv-sec"><h2>작업 <span class="cv-n">${N}</span></h2>
      <ol class="cv-works">${byYear.map(({ w }) => `<li style="--c: var(${CAT_C[ME.cats.indexOf(w.cat)]})">
        <span class="y">${esc(w.period || w.year)}</span>
        <div><a href="${workURL(w)}"><b>${esc(w.title)}</b></a> <span class="k">${esc(w.kind)} · ${esc(w.team)}</span>
        <p>${tx(w.tagline)}</p><p class="r">${tx(w.role)}</p></div></li>`).join("")}</ol></section>
    <section class="cv-sec"><h2>경험</h2>${kv(ME.career.map(([y, t]) => [y, t]))}</section>
    <section class="cv-sec"><h2>자격</h2>${kv(ME.history)}</section>
    <section class="cv-sec"><h2>도구</h2>${kv([...ME.tools, ["Unreal Engine", ME.unreal.join(" · ")]])}</section>`;
  $(".cv-print").addEventListener("click", () => print());
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;
}

({ home: renderHome, work: renderCase, resume: renderResume })[document.body.dataset.page]?.();
