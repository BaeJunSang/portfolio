// site.js — 작업이 먼저 보이는 포트폴리오.
// 홈: 작업 영상 쇼릴(이름·소개 포함) · 대표작 셋과 나머지 다섯 · 소개 · 연락. 카드에 마우스를 올리면 영상이 돌거나 제작 기록 그림이 넘어간다.
// 작업 상세: 제목 · 대표 화면 · 정보 · 개요 · 문제에서 결과까지 · 숫자 · 제작 기록 · 다음 작업. 왼쪽 목차가 읽는 곳을 따라간다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const ueOf = w => w.tools.find(isUE);
const workURL = w => `work.html?id=${encodeURIComponent(w.id)}`;
const N = WORKS.length;
const FEATURED = 3; // works.js 앞의 셋이 대표작
const ueCount = WORKS.filter(ueOf).length;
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
  $(".facts").innerHTML = [[`${N}`, "작업"], [`${ueCount}`, "Unreal Engine"], [`${Math.min(...years)}–${Math.max(...years)}`, ""]]
    .map(([v, l]) => `<li><b>${v}</b>${l ? `<span>${l}</span>` : ""}</li>`).join("");
  $(".count").textContent = `${N}개`;

  // 작업 카드: 앞의 셋(works.js 순서)은 대표작. 첫째는 크게, 둘째·셋째는 그 오른쪽에 세로로.
  // 나머지는 한 줄에 셋. 마지막 줄이 모자라면 남은 카드를 넓혀(c-tail1·c-tail2) 빈칸 없이 끝낸다
  const tail = (N - FEATURED) % 3;
  const role = i => i === 0 ? "c-lead" : i < FEATURED ? "c-side" : i >= N - tail ? `c-rest c-tail${tail}` : "c-rest";
  $(".cards").innerHTML = WORKS.map((w, i) => `
    <li class="card ${role(i)}" id="${w.id}">
      <a href="${workURL(w)}">
        <span class="media"><img src="${w.hero}" alt="" ${i < 4 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>
        <span class="card-body">
          <span class="card-meta"><span class="no">${pad(i + 1)}</span>${esc(w.kind)} · ${w.year}${ueOf(w) ? ` · <span class="ue-text">${esc(ueOf(w))}</span>` : ""}</span>
          <b class="card-title">${esc(w.title)}</b>
          <span class="card-line">${esc(w.tagline)}</span>
        </span>
      </a>
    </li>`).join("");

  // 마우스를 올리면(방문자가 시작한 움직임): 영상이 있으면 영상, 없으면 그림을 차례로 넘긴다. 키보드로 왔을 때도 같다.
  // 처음부터 도는 영상은 위의 쇼릴이 맡으므로 카드는 마우스를 올렸을 때만 움직인다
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

  reel();

  // 소개
  // 왼쪽: 소개 글 · 학교 · 이력, 오른쪽: Unreal · 도구 (두 칸 길이를 비슷하게)
  const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  $(".about-text").innerHTML = `<p class="about-lead">${esc(ME.about)}</p><p class="school">${esc(ME.school)}</p>
    <div class="about-history"><h3>이력</h3>${kv(ME.history)}</div>`;
  $(".about-side").innerHTML = `
    <div><h3>Unreal Engine</h3><p class="chips">${ME.unreal.map(t => `<span>${esc(t)}</span>`).join("")}</p></div>
    <div><h3>도구</h3>${kv(ME.tools)}</div>`;

  // 첫 화면의 큰 이름이 보이는 동안 머리글 이름은 숨긴다(같은 이름이 두 번 보이지 않게)
  new IntersectionObserver(([e]) => $(".top").classList.toggle("hide-name", e.isIntersecting)).observe($("#intro-h"));

  // 연락
  $(".copy").addEventListener("click", e => copy(ME.email, e.currentTarget, "복사했습니다"));
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  // 작업 상세에서 돌아오면(#작업id) 그 카드로
  const back = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (back?.classList.contains("card")) { back.scrollIntoView({ block: "center" }); $("a", back).focus({ preventScroll: true }); }
}

// 첫 화면 쇼릴: 작업 영상이 차례로 돈다(영상이 없는 작업은 대표 그림을 천천히 당긴다). 한 작업에 6초(site.css --dur).
// 아래 이름에 마우스를 올리면 그 작업으로 바뀌고 머무는 동안 넘어가지 않는다. 누르면 작업 페이지로 간다.
// 주인의 결정으로 '동작 줄이기'에서도 소리 없이 돈다. 오른쪽 위 단추로 멈추고, 화면 밖으로 나가면 쉰다.
function reel() {
  const root = $(".reel"), stage = $(".reel-stage"), list = $(".reel-list"), now = $(".reel-now"), btn = $(".reel-pause");
  stage.innerHTML = WORKS.map((w, i) => w.video
    ? `<video src="${w.video}" poster="${w.hero}" muted loop playsinline preload="${i ? "none" : "auto"}"></video>`
    : `<img src="${w.hero}" alt="" decoding="async">`).join("");
  list.innerHTML = WORKS.map((w, i) => `<li><a href="${workURL(w)}"><i></i><span class="no">${pad(i + 1)}</span><span class="t">${esc(w.big)}</span></a></li>`).join("");
  const layers = [...stage.children], items = $$("li", list);
  let cur = -1, paused = false, away = false;
  const isVideo = el => el.tagName === "VIDEO";
  const play = () => { const v = layers[cur]; if (isVideo(v)) paused || away ? v.pause() : v.play().catch(() => {}); };
  const go = i => {
    if (i === cur || i < 0) return;
    const old = layers[cur];
    if (old) {
      old.classList.replace("on", "prev");
      setTimeout(() => { old.classList.remove("prev"); if (isVideo(old) && old !== layers[cur]) old.pause(); }, 900);
      items[cur].classList.remove("on");
    }
    cur = i;
    const l = layers[i], w = WORKS[i], next = layers[(i + 1) % N];
    l.classList.remove("prev"); l.classList.add("on");
    if (isVideo(l)) l.currentTime = 0;
    if (isVideo(next)) next.preload = "auto";
    play();
    items[i].classList.add("on");
    now.href = workURL(w);
    now.innerHTML = `<span class="card-meta"><span class="no">${pad(i + 1)}</span>${esc(w.kind)} · ${w.year}${ueOf(w) ? ` · <span class="ue-text">${esc(ueOf(w))}</span>` : ""}</span>
      <b>${esc(w.title)}</b><span class="card-line">${esc(w.tagline)}</span><span class="reel-go">작업 보기</span>`;
    $(".reel-count").innerHTML = `<b>${pad(i + 1)}</b> / ${pad(N)}`;
  };
  list.addEventListener("animationend", e => { if (e.animationName === "reel-fill") go((cur + 1) % N); });
  list.addEventListener("pointerover", e => { const li = e.target.closest("li"); if (li && e.pointerType === "mouse") { root.classList.add("hold"); go(items.indexOf(li)); } });
  list.addEventListener("pointerleave", () => root.classList.remove("hold"));
  list.addEventListener("focusin", e => { root.classList.add("hold"); go(items.indexOf(e.target.closest("li"))); });
  list.addEventListener("focusout", () => root.classList.remove("hold"));
  btn.addEventListener("click", () => {
    paused = !paused; root.classList.toggle("paused", paused); btn.textContent = paused ? "재생" : "멈춤"; play();
  });
  new IntersectionObserver(([e]) => { away = !e.isIntersecting; root.classList.toggle("away", away); play(); }).observe(root);
  go(0);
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
      <p class="card-meta"><span class="no">${pad(i + 1)}</span>${esc(w.kind)} · ${w.year}${ueOf(w) ? ` · <span class="ue-text">${esc(ueOf(w))}</span>` : ""}</p>
      <h1>${w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">` : esc(w.title)}</h1>
      <p class="tagline">${esc(w.tagline)}</p>
    </div>
    <figure class="case-hero wrap">${media}</figure>
    ${w.video && SYS_REDUCED ? `<p class="hero-ctl wrap"><button class="motion" type="button" hidden></button></p>` : ""}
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

({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
motionToggle();
