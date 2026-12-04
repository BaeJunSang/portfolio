// site.js — 작업이 먼저 보이는 포트폴리오.
// 홈: 짧은 소개 · 분야 거르기 · 작업 카드 8개 · 소개 · 연락. 카드에 마우스를 올리면 영상이 돌거나 제작 기록 그림이 넘어간다.
// 작업 상세: 제목 · 대표 화면 · 정보 · 개요 · 문제에서 결과까지 · 숫자 · 제작 기록 · 다음 작업. 왼쪽 목차가 읽는 곳을 따라간다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const ueOf = w => w.tools.find(isUE);
const workURL = w => `work.html?id=${encodeURIComponent(w.id)}`;
const N = WORKS.length;
const ueCount = WORKS.filter(ueOf).length;
const kinds = [...new Set(WORKS.map(w => w.kind))];
const years = WORKS.map(w => w.year);
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const typing_ = e => e.target.closest?.("input, textarea, select, video");
const hover = matchMedia("(hover: hover) and (pointer: fine)");

// 기기의 '동작 줄이기'를 켠 방문자에게는 작업 상세의 영상 자동 재생만 끈다. 카드는 마우스를 올렸을 때만 움직이므로 그대로 둔다. "움직임 켜기"로 다시 켠다.
const SYS_REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REDUCED = SYS_REDUCED && store("motion") !== "on";
function motionToggle() {
  const b = $("button.motion");
  if (!b || !SYS_REDUCED) return;
  b.hidden = false;
  b.textContent = REDUCED ? "움직임 켜기" : "움직임 끄기";
  b.addEventListener("click", () => { store("motion", REDUCED ? "on" : null); location.reload(); });
}
// 복사: 누른 단추의 글자로 결과를 알린다
async function copy(text, btn, done) {
  const was = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = done; } catch { btn.textContent = "복사하지 못했습니다"; }
  setTimeout(() => { btn.textContent = was; }, 2000);
}
const ueBadge = w => ueOf(w) ? `<span class="ue">${esc(ueOf(w))}</span>` : "";
// "219곳" → 숫자와 단위를 나눈다. 숫자가 둘 이상 든 값(2580×1080)은 그대로 둔다
function scoreHTML([v, l]) {
  const m = /^([\d.]+)(\D*)$/.exec(v);
  return `<li><b${m ? "" : ' class="long"'}>${m ? `${m[1]}${m[2] ? `<i>${esc(m[2])}</i>` : ""}` : esc(v)}</b><span>${esc(l)}</span></li>`;
}
// 카드에서 넘겨 볼 그림: 대표 그림과 제작 기록·그 밖의 기록 그림
const framesOf = w => [...new Set([w.hero, ...w.log.map(l => l[2]), ...w.shots.map(s => s[0])].filter(Boolean))];

// ---------- 홈 ----------
function renderHome() {
  $(".role").textContent = ME.role;
  $(".lead").textContent = ME.intro;
  $(".facts").innerHTML = [[`${N}`, "작업"], [`${ueCount}`, "Unreal Engine 작업"], [`${Math.min(...years)}–${Math.max(...years)}`, "작업 연도"]]
    .map(([v, l]) => `<li><b>${v}</b><span>${l}</span></li>`).join("");

  // 작업 카드
  $(".cards").innerHTML = WORKS.map((w, i) => `
    <li class="card${ueOf(w) ? " is-ue" : ""}" id="${w.id}" data-kind="${esc(w.kind)}">
      <a href="${workURL(w)}">
        <span class="media"><img src="${w.hero}" alt="" ${i < 3 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>
        <span class="card-body">
          <span class="card-meta"><span class="no">${pad(i + 1)}</span>${esc(w.kind)} · ${w.year}${ueBadge(w)}</span>
          <b class="card-title">${esc(w.title)}</b>
          <span class="card-line">${esc(w.tagline)}</span>
        </span>
      </a>
    </li>`).join("");

  // 마우스를 올리면(방문자가 시작한 움직임): 영상이 있으면 영상, 없으면 그림을 차례로 넘긴다. 키보드로 왔을 때도 같다
  $$(".card").forEach((li, i) => {
    const w = WORKS[i], media = $(".media", li), img = $("img", media), frames = framesOf(w);
    let t = 0, k = 0, video = null;
    const start = () => {

      if (w.video) {
        video ||= Object.assign(document.createElement("video"), { src: w.video, muted: true, loop: true, playsInline: true, preload: "auto" });
        video.setAttribute("aria-hidden", "true");
        media.append(video); video.play().catch(() => {}); li.classList.add("playing");
      } else if (frames.length > 1) {
        frames.slice(1).forEach(f => { new Image().src = f; });
        clearInterval(t);
        t = setInterval(() => { k = (k + 1) % frames.length; img.src = frames[k]; }, 1100);
        li.classList.add("playing");
      }
    };
    const stop = () => {
      clearInterval(t); k = 0; img.src = w.hero; li.classList.remove("playing");
      if (video) { video.pause(); video.remove(); }
    };
    li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); });
    li.addEventListener("pointerleave", stop);
    li.addEventListener("focusin", () => { if (hover.matches) start(); });
    li.addEventListener("focusout", stop);
  });

  // 분야 거르기
  const counts = k => WORKS.filter(w => k === "all" || (k === "ue" ? ueOf(w) : w.kind === k)).length;
  const keys = [["all", "전부"], ...kinds.map(k => [k, k]), ["ue", "Unreal Engine"]];
  $(".filters").innerHTML = keys.map(([k, l], j) => `<button type="button" data-k="${esc(k)}" aria-pressed="${!j}"${k === "ue" ? ' class="f-ue"' : ""}>${esc(l)}<span>${counts(k)}</span></button>`).join("");
  const setFilter = k => {
    $$(".filters button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
    $$(".card").forEach((li, i) => { li.hidden = !(k === "all" || (k === "ue" ? ueOf(WORKS[i]) : WORKS[i].kind === k)); });
    $(".count").textContent = `${counts(k)}개`;
  };
  $(".filters").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setFilter(b.dataset.k); });
  setFilter("all");

  // 소개
  $(".about-text").innerHTML = `<p class="about-lead">${esc(ME.intro)}</p><p>${esc(ME.about)}</p><p class="school">${esc(ME.school)}</p>`;
  $(".about-side").innerHTML = `
    <div><h3>Unreal Engine</h3><p class="chips">${ME.unreal.map(t => `<span>${esc(t)}</span>`).join("")}</p></div>
    <div><h3>도구</h3><dl class="kv">${ME.tools.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
    <div><h3>이력</h3><dl class="kv">${ME.history.map(([y, t]) => `<div><dt>${esc(y)}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl></div>`;

  // 연락
  $(".copy").addEventListener("click", e => copy(ME.email, e.currentTarget, "복사했습니다"));
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  // 작업 상세에서 돌아오면(#작업id) 그 카드로
  const back = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (back?.classList.contains("card")) { back.scrollIntoView({ block: "center" }); $("a", back).focus({ preventScroll: true }); }
}

// ---------- 작업 상세 ----------
function renderCase() {
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N];
  document.title = `${w.title} — ${ME.name}`;
  const list = `index.html#${w.id}`;
  const media = w.video && !REDUCED
    ? `<video src="${w.video}" poster="${w.hero}" muted loop playsinline autoplay controls aria-label="${esc(w.title)} 완성 영상"></video>`
    : `<img src="${w.hero}" alt="${esc(w.title)} 대표 화면">`;
  const secs = [["overview", "개요"], ["flow", "문제에서 결과까지"], ["numbers", "숫자"], ["log", "제작 기록"], ...(w.shots.length ? [["shots", "그 밖의 기록"]] : [])];
  const rest = w.tools.filter(t => !isUE(t));
  const info = [["역할", esc(w.role)], ["팀", esc(w.team)], ["기간", esc(w.period)], ["클라이언트", esc(w.client)],
    ueOf(w) && ["엔진", `<span class="ue-text">${esc(ueOf(w))}</span>`], rest.length && ["도구", rest.map(esc).join(" · ")]].filter(Boolean);

  $("#doc").innerHTML = `
    <div class="case-top wrap">
      <a class="back" href="${list}">← 작업 목록</a>
      <p class="card-meta"><span class="no">${pad(i + 1)}</span>${esc(w.kind)} · ${w.year}${ueBadge(w)}</p>
      <h1>${w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">` : esc(w.title)}</h1>
      <p class="tagline">${esc(w.tagline)}</p>
    </div>
    <figure class="case-hero wrap">${media}</figure>
    <div class="case-body wrap">
      <nav class="toc" aria-label="목차"><ol>${secs.map(([k, t]) => `<li><a href="#sec-${k}" data-id="sec-${k}">${t}</a>${k === "log"
        ? `<ol>${w.log.map(([s], n) => `<li><a href="#step-${n + 1}" data-id="step-${n + 1}">${pad(n + 1)} ${esc(s)}</a></li>`).join("")}</ol>` : ""}</li>`).join("")}</ol></nav>
      <div class="case-main">
        <dl class="info">${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        ${w.link ? `<a class="btn primary" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : ""}
        <section class="block" id="sec-overview"><h2>개요</h2><p class="overview">${esc(w.overview)}</p>
          ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}</section>
        <section class="block" id="sec-flow"><h2>문제에서 결과까지</h2>
          <ol class="flow">
            <li class="f-problem"><h3>문제</h3><p>${esc(w.problem)}</p></li>
            <li class="f-process"><h3>과정</h3><p>${esc(w.process)}</p></li>
            <li class="f-result"><h3>결과</h3><p>${esc(w.result)}</p></li>
          </ol></section>
        <section class="block" id="sec-numbers"><h2>숫자</h2><ul class="stats">${w.numbers.map(scoreHTML).join("")}</ul></section>
        <section class="block" id="sec-log"><h2>제작 기록</h2>
          <ol class="steps">${w.log.map(([t, d, img], k) => `<li id="step-${k + 1}"${img ? "" : ' class="text-only"'}>
            <div class="step-text"><span class="no">${pad(k + 1)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>
            ${img ? `<a class="step-img" href="${img}" target="_blank" rel="noopener" aria-label="${esc(t)} 그림 원본 보기 (새 탭)"><img src="${img}" alt="${esc(w.title)}: ${esc(t)}" loading="lazy" decoding="async"></a>` : ""}
          </li>`).join("")}</ol></section>
        ${w.shots.length ? `<section class="block" id="sec-shots"><h2>그 밖의 기록</h2><div class="shots">${w.shots.map(([s, cap]) =>
          `<figure><a href="${s}" target="_blank" rel="noopener" aria-label="${esc(cap)} 원본 보기 (새 탭)"><img src="${s}" alt="${esc(w.title)}: ${esc(cap)}" loading="lazy" decoding="async"></a><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div></section>` : ""}
        <nav class="pager" aria-label="이전·다음 작업">
          <a href="${workURL(pv)}"><span>← 이전 작업</span><b>${esc(pv.title)}</b></a>
          <a class="nx" href="${workURL(nx)}"><img src="${nx.hero}" alt="" loading="lazy" decoding="async"><span>다음 작업 →</span><b>${esc(nx.title)}</b></a>
        </nav>
      </div>
    </div>`;
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  // 목차: 지금 읽는 곳을 표시한다
  const toc = $$(".toc a");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sid = e.target.id;
    toc.forEach(a => {
      const on = a.dataset.id === sid || (sid.startsWith("step-") && a.dataset.id === "sec-log");
      a.classList.toggle("on", on);
      on && a.dataset.id === sid ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current");
    });
  }), { rootMargin: "-30% 0px -60% 0px" });
  $$(".block, .steps > li").forEach(s => io.observe(s));
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || typing_(e)) return;
    if (e.key === "Escape") location.href = list;
    else if (e.key === "ArrowRight") location.href = workURL(nx);
    else if (e.key === "ArrowLeft") location.href = workURL(pv);
  });
}

motionToggle();
({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
