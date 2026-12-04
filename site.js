// site.js — 작업이 먼저 보이는 포트폴리오.
// 홈: 작업 영상 쇼릴(이름·소개 포함) · 작업 목록 · 소개 · 연락.
// 작업 목록과 작업 상세 첫 화면은 같은 '여는 장' 틀이다: 왼쪽 큰 그림, 오른쪽 [작업 성격] · 큰 제목 · 분야와 인원 · 한 줄 · 역할 · 사용 툴과 기간.
// 작업 상세: 여는 장 · 숫자와 문제에서 결과까지 · 제작 기록(그림 아래 굵은 소제목과 설명) · 다음 작업.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const ueOf = w => w.tools.find(isUE);
const workURL = w => `work.html?id=${encodeURIComponent(w.id)}`;
const N = WORKS.length;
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
// 목록에서 넘겨 볼 그림: 대표 그림과 제작 기록·그 밖의 기록 그림
const framesOf = w => [...new Set([w.hero, ...w.log.map(l => l[2]), ...w.shots.map(s => s[0])].filter(Boolean))];
// 역할을 줄로 나눈다. 괄호 안의 쉼표에서는 나누지 않는다
const rolesOf = w => w.role.split(/,\s*(?![^()]*\))/);
// 여는 장의 글 부분: 홈 목록과 작업 상세가 같이 쓴다. h = 제목 태그
function openerText(w, i, h) {
  const title = h === "h1" && w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">`
    : `${esc(w.big)}${w.sub ? ` <small>${esc(w.sub)}</small>` : ""}`;
  return `<p class="tag"><span class="no">${pad(i + 1)}</span>[${esc(w.tag)}]</p>
    <${h} class="op-title">${title}</${h}>
    <p class="op-kind"><b>${esc(w.kind)}</b> · ${esc(w.team)} · ${w.year}</p>
    <p class="op-line">${esc(w.tagline)}</p>`;
}
const factsHTML = (w, full) => `<div class="op-facts">
    <div class="op-role"><h3>역할</h3><ul>${rolesOf(w).map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
    <div><h3>사용 툴</h3><p>${w.tools.map(t => isUE(t) ? `<span class="ue-text">${esc(t)}</span>` : esc(t)).join(" · ")}</p></div>
    <div><h3>제작 기간</h3><p>${esc(w.period)}</p></div>
    ${full ? `<div><h3>구분</h3><p>${esc(w.client)}</p></div>` : ""}
  </div>`;

// ---------- 홈 ----------
function renderHome() {
  $("#intro-h").innerHTML = `${esc(ME.headline[0])} <br><b>${esc(ME.headline[1])}</b>입니다.`;
  $(".facts").innerHTML = [[`${N}`, "작업"], [`${ueCount}`, "Unreal Engine"], [`${Math.min(...years)}–${Math.max(...years)}`, ""]]
    .map(([v, l]) => `<li><b>${v}</b>${l ? `<span>${l}</span>` : ""}</li>`).join("");
  $(".count").textContent = `${N}개`;

  // 작업 목록: 작업마다 여는 장 하나(works.js 순서). 그림이나 제목을 누르면 작업 페이지로 간다
  $(".projects").innerHTML = WORKS.map((w, i) => `
    <li class="proj" id="${w.id}">
      <a class="media" href="${workURL(w)}" tabindex="-1" aria-hidden="true"><img src="${w.hero}" alt="" ${i ? 'loading="lazy"' : ""} decoding="async"></a>
      <div class="op-text">
        ${openerText(w, i, "h3").replace('class="op-title">', `class="op-title"><a href="${workURL(w)}">`).replace("</h3>", "</a></h3>")}
        ${factsHTML(w, false)}
        <a class="op-go" href="${workURL(w)}" aria-hidden="true" tabindex="-1">작업 보기</a>
      </div>
    </li>`).join("");

  // 마우스를 올리면(방문자가 시작한 움직임): 영상이 있으면 영상, 없으면 그림을 차례로 넘긴다. 키보드로 왔을 때도 같다.
  // 처음부터 도는 영상은 위의 쇼릴이 맡으므로 목록은 마우스를 올렸을 때만 움직인다
  $$(".proj").forEach((li, i) => {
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

  // 소개(프로필): 왼쪽 소개 글 · 학력 · 이력 · 도구, 오른쪽 작업 연표(최근 순, 누르면 작업 페이지) · Unreal Engine
  const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  const byYear = WORKS.map((w, i) => ({ w, i })).sort((a, b) => b.w.year - a.w.year || a.i - b.i);
  $(".about-text").innerHTML = `<p class="about-lead">${esc(ME.about)}</p>
    <div><h3>학력</h3><p>${esc(ME.school)}</p></div>
    <div><h3>이력</h3>${kv(ME.history)}</div>
    <div><h3>도구</h3>${kv(ME.tools)}</div>`;
  $(".about-side").innerHTML = `
    <div><h3>작업</h3><ol class="timeline">${byYear.map(({ w }) => `<li><a href="${workURL(w)}"><span class="y">${w.year}</span><span class="t">${esc(w.title)}</span><span class="k">${esc(w.kind)}</span></a></li>`).join("")}</ol></div>
    <div><h3>Unreal Engine</h3><p class="skills">${ME.unreal.map(esc).join(" · ")}</p></div>`;

  // 첫 화면의 큰 이름이 보이는 동안 머리글 이름은 숨긴다(같은 이름이 두 번 보이지 않게)
  new IntersectionObserver(([e]) => $(".top").classList.toggle("hide-name", e.isIntersecting)).observe($("#intro-h"));

  // 연락
  $(".copy").addEventListener("click", e => copy(ME.email, e.currentTarget, "복사했습니다"));
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  // 작업 상세에서 돌아오면(#작업id) 그 카드로
  const back = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (back?.classList.contains("proj")) { back.scrollIntoView({ block: "center" }); $(".op-title a", back).focus({ preventScroll: true }); }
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
    ? `<video src="${w.video}" poster="${w.hero}" muted loop playsinline autoplay aria-label="${esc(w.title)} 영상"></video>`
    : `<img src="${w.hero}" alt="${esc(w.title)} 대표 화면">`;

  // 제작 기록: 그림이 있는 기록은 두 칸씩, 글만 있는 기록은 한 줄을 다 쓴다. 그림이 홀수로 이어지면 첫 그림을 넓게
  const recs = [...w.log.map(([t, d, img], k) => ({ t, d, img, no: pad(k + 1) })), ...w.shots.map(([img, t]) => ({ t, img }))];
  let run = [];
  const runs = [];
  recs.forEach(r => { if (r.img) run.push(r); else { runs.push(run, [r]); run = []; } });
  runs.push(run);
  const figure = (r, wide) => `<figure class="rec${wide ? " wide" : ""}">
      <a class="rec-img" href="${r.img}" target="_blank" rel="noopener" aria-label="${esc(r.t)} 그림 원본 보기 (새 탭)"><img src="${r.img}" alt="${esc(w.title)}: ${esc(r.t)}" loading="lazy" decoding="async"></a>
      <figcaption><b>${r.no ? `<span class="no">${r.no}</span>` : ""}${esc(r.t)}</b>${r.d ? `<span>${esc(r.d)}</span>` : ""}</figcaption></figure>`;
  const recHTML = runs.filter(g => g.length).map(g => g[0].img
    ? g.map((r, k) => figure(r, k === 0 && g.length % 2)).join("")
    : `<div class="rec-note"><b><span class="no">${g[0].no}</span>${esc(g[0].t)}</b><p>${esc(g[0].d)}</p></div>`).join("");

  $("#doc").innerHTML = `
    <section class="opener">
      <figure class="op-media">${media}</figure>
      <div class="op-text">
        <a class="back" href="${list}">← 작업 목록</a>
        ${openerText(w, i, "h1")}
        <p class="op-desc">${esc(w.overview)}</p>
        ${factsHTML(w, true)}
        ${w.link ? `<a class="btn primary" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : ""}
        ${w.video && SYS_REDUCED ? `<button class="motion" type="button" hidden></button>` : ""}
      </div>
    </section>
    <section class="case-sec wrap" aria-labelledby="h-flow">
      <h2 id="h-flow">문제에서 결과까지</h2>
      <ul class="stats">${w.numbers.map(scoreHTML).join("")}</ul>
      <ol class="flow">
        <li><h3>문제</h3><p>${esc(w.problem)}</p></li>
        <li><h3>과정</h3><p>${esc(w.process)}</p></li>
        <li><h3>결과</h3><p>${esc(w.result)}</p></li>
      </ol>
      ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}
    </section>
    <section class="case-sec wrap" aria-labelledby="h-log">
      <h2 id="h-log">제작 기록</h2>
      <div class="recs">${recHTML}</div>
    </section>
    <nav class="pager wrap" aria-label="이전·다음 작업">
      <a href="${workURL(pv)}"><span>← 이전 작업</span><b>${esc(pv.big)}</b></a>
      <a class="nx" href="${workURL(nx)}"><img src="${nx.hero}" alt="" loading="lazy" decoding="async"><span>다음 작업 · [${esc(nx.tag)}]</span><b>${esc(nx.big)}</b></a>
    </nav>`;
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || typing_(e)) return;
    if (e.key === "Escape") location.href = list;
    else if (e.key === "ArrowRight") location.href = workURL(nx);
    else if (e.key === "ArrowLeft") location.href = workURL(pv);
  });
}

({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
motionToggle();
