// site.js — 한 번에 한 화면씩 넘기는 홈(메인 · 소개 · 작업 · 연락)과 작업 상세.
// 메인: 게임 대화창처럼 자기소개가 한 줄씩 나온다. 누르거나 Space·Enter로 넘기고, 마지막에 갈 곳을 고른다.
// 작업 화면: 왼쪽 줄에서 고르면(마우스, ↑↓, 숫자) 가운데 정보와 오른쪽 보기 창이 바뀐다. ENTER로 연다.
// 작업 상세: ESC로 목록에 돌아가고 ←→로 넘긴다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const workURL = w => `work.html?id=${encodeURIComponent(w.id)}`;
const N = WORKS.length;
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };

// ---------- 움직임·소리 ----------
// 기기의 '동작 줄이기'를 따르되, 방문자가 "움직임 켜기"를 누르면 이 브라우저에서는 움직임을 보여 준다.
// 움직임을 줄여도 누르면 반응하는 것(대화 넘기기, 작업 고르기)은 그대로 둔다.
const SYS_REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REDUCED = SYS_REDUCED && store("motion") !== "on";
function motionToggle() {
  const b = $("button.motion");
  if (!b || !SYS_REDUCED) return;
  b.hidden = false;
  b.textContent = REDUCED ? "움직임 켜기" : "움직임 끄기";
  b.addEventListener("click", () => { store("motion", REDUCED ? "on" : null); location.reload(); });
}
// 효과음은 꺼진 채로 시작한다. 켜면 넘길 때와 열 때 짧은 소리가 난다.
let soundOn = store("sound") === "on", audio = null;
function chime(freq, dur = 0.35, vol = 0.05, delay = 0) {
  if (!soundOn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + delay;
    o.type = "sine"; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const sfx = { move: () => chime(1318, 0.25, 0.03), open: () => { chime(784); chime(1175, 0.5, 0.045, 0.08); }, back: () => chime(587, 0.4) };
function soundToggle() {
  const b = $("button.sound");
  if (!b) return;
  const draw = () => { b.setAttribute("aria-label", soundOn ? "효과음 끄기" : "효과음 켜기"); b.title = b.getAttribute("aria-label"); b.setAttribute("aria-pressed", soundOn); };
  b.addEventListener("click", () => { soundOn = !soundOn; store("sound", soundOn ? "on" : null); draw(); sfx.open(); });
  draw();
}

// ---------- 함께 쓰는 조각 ----------
// 큰 이름은 글자 수에 맞춰 크기를 고른다(짧을수록 크게)
function bigSize(w, scale = 1) {
  const n = [...w.big].length;
  const k = n <= 2 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : n <= 9 ? 3 : 4;
  const rem = [6.4, 5.4, 4.4, 3.5, 2.9][k] * scale, min = [3.4, 3, 2.5, 2.1, 1.8][k]; // min: 좁은 화면에서의 크기
  return `clamp(${min}rem, ${(rem * 1.11).toFixed(2)}vw, ${rem}rem)`;
}
// 로고가 있는 작품은 큰 이름 자리에 로고를 쓴다
const titleHTML = w => (w.logo
  ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">`
  : `<span class="big">${esc(w.big)}</span>${w.sub ? `<span class="sub">${esc(w.sub)}</span>` : ""}`);
// "219곳" → 숫자와 단위를 나눈다. 숫자가 둘 이상 든 값(2580×1080)은 그대로 둔다.
function scoreHTML([v, l]) {
  const m = /^([\d.]+)(\D*)$/.exec(v);
  return `<li><b${m ? "" : ' class="long"'}>${m ? `${m[1]}${m[2] ? `<i>${esc(m[2])}</i>` : ""}` : esc(v)}</b><span>${esc(l)}</span></li>`;
}
const secHead = (ko, tag = "h2") => `<${tag} class="sec-head">${ko}</${tag}>`;
const ueCount = WORKS.filter(w => w.tools.some(isUE)).length;
const talkLines = ME.talk.map(([t, bg]) => [t.replace("{n}", N).replace("{ue}", ueCount), bg]);
const kinds = [...new Set(WORKS.map(w => w.kind))];
const years = WORKS.map(w => w.year);
const engineOf = w => w.tools.find(isUE);
const metaRows = w => [engineOf(w) ? ["엔진", engineOf(w)] : ["도구", w.tools[0]], ["역할", w.role], ["팀", w.team], ["기간", w.period]];
// 보기 창에 넣을 그림: 대표 그림과 제작 기록의 마지막 그림 셋
function shotsOf(w) {
  const logs = w.log.filter(l => l[2] && l[2] !== w.hero).slice(-3).map(([t, , img]) => [img, t]);
  return [[w.hero, "대표 화면"], ...logs];
}

// ---------- 홈 ----------
function renderHome() {
  // 1. 메인: 이름과 대화창. 대화가 넘어갈 때마다 배경(만드는 과정 그림)이 바뀐다.
  $("#top").innerHTML = `
  <div class="scene" aria-hidden="true">${talkLines.map(([, bg], k) => `<img src="${bg}" alt=""${k ? ' loading="lazy"' : ""} decoding="async">`).join("")}</div>
  <div class="shade"></div>
  <div class="title-card" data-enter>
    <p class="role">${esc(ME.role)}</p>
    <h1 class="name">${esc(ME.name)}</h1>
    <p class="school">${esc(ME.school)}</p>
  </div>
  <div class="talk" data-enter>
    <p class="talk-who">${esc(ME.name)}</p>
    <p class="talk-line"><span class="sr" aria-live="polite"></span><span class="typed" aria-hidden="true"></span><i class="caret" aria-hidden="true"></i></p>
    <div class="talk-choices" hidden>
      <a class="btn primary" href="#works">작업 보기</a>
      <a class="btn" href="#about">소개 읽기</a>
      <a class="btn" href="mailto:${ME.email}">메일 보내기</a>
    </div>
    <div class="talk-bar">
      <span class="pips" aria-hidden="true">${talkLines.map(() => "<i></i>").join("")}</span><span class="talk-count"></span>
      <button class="talk-skip" type="button">건너뛰기</button>
      <button class="talk-next" type="button">다음</button>
    </div>
  </div>`;
  talk($("#top"));

  // 2. 소개: 왼쪽은 글과 Unreal, 오른쪽은 이력과 도구
  $("#about").innerHTML = `
  ${secHead("소개")}
  <div class="about-body">
    <div>
      <p class="lead">${esc(ME.intro)}</p><p class="about-text">${esc(ME.about)}</p>
      <div class="ue"><h3>Unreal Engine</h3><p class="ue-list">${ME.unreal.map(esc).join(" · ")}</p></div>
    </div>
    <div class="facts">
      <section><h3>이력</h3><ul class="rows">${ME.history.map(([y, t]) => `<li><span class="tag">${y}</span><span>${esc(t)}</span></li>`).join("")}
        <li><span class="tag">학교</span><span>${esc(ME.school)}</span></li></ul></section>
      <section><h3>도구</h3><ul class="rows">${ME.tools.map(([k, v]) => `<li><span class="tag">${esc(k)}</span><span>${esc(v)}</span></li>`).join("")}</ul></section>
    </div>
  </div>
  <ul class="stats">
    <li><b>${N}</b><span>작업</span></li>
    <li class="ue-stat"><b>${ueCount}</b><span>Unreal Engine으로 만든 작업</span></li>
    <li><b>${kinds.length}</b><span>${kinds.map(esc).join(" · ")}</span></li>
    <li><b>${Math.min(...years)}–${Math.max(...years)}</b><span>작업 연도</span></li>
  </ul>`;

  // 4. 연락
  $("#contact").innerHTML = `
  ${secHead("연락")}
  <div class="contact-body">
    <p class="contact-name">${esc(ME.name)}</p>
    <a class="mail-plate" href="mailto:${ME.email}">${ME.email}</a>
    <p class="contact-note">${esc(ME.role)} · ${esc(ME.school)}</p>
    <a class="btn primary" href="mailto:${ME.email}">메일 보내기</a>
  </div>
  <ul class="tiles">${WORKS.map((w, i) => `<li><a href="${workURL(w)}"><img src="${w.hero}" alt="" loading="lazy" decoding="async"><span class="no">${pad(i + 1)}</span><span class="t">${esc(w.title)}</span></a></li>`).join("")}</ul>
  <footer class="foot"><span>© ${new Date().getFullYear()} ${esc(ME.name)}</span><a href="#top">맨 위로</a></footer>`;

  // 3. 작업
  $(".rail").innerHTML = WORKS.map((w, i) => `<li><a href="${workURL(w)}" aria-label="${esc(w.title)} (${esc(w.kind)})">
    <img class="thumb" src="${w.hero}" alt="" loading="lazy" decoding="async">
    <span class="no">${pad(i + 1)}</span><span class="t">${esc(w.title)}</span><span class="k">${esc(w.kind)} · ${w.year}</span></a></li>`).join("");
  $(".works .sec-head").textContent = `작업 ${N}개`;

  // 위 메뉴: 지금 보고 있는 화면에 표시
  const menu = $$(".menu a"), screens = $$(".screen");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) menu.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  screens.forEach(s => io.observe(s));
  // 넓은 화면에서는 휠 한 번에 한 화면씩. 트랙패드의 관성 스크롤이 이어지는 동안은 다음 화면으로 넘기지 않는다.
  const paged = matchMedia("(min-width: 62.01rem) and (min-height: 44rem)");
  let lock = 0;
  addEventListener("wheel", e => {
    if (!paged.matches || e.ctrlKey || Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    const now = performance.now();
    if (now < lock) { lock = Math.max(lock, now + 160); return; }
    const cur = Math.round(scrollY / innerHeight), next = Math.max(0, Math.min(screens.length - 1, cur + Math.sign(e.deltaY)));
    if (next === cur) return;
    lock = now + 900;
    screens[next].scrollIntoView({ behavior: REDUCED ? "instant" : "smooth" });
  }, { passive: false });

  const sel = $("#works"), items = $$(".rail li"), info = $(".work-info"), panels = $(".panels"), img = $(".art-img", sel);
  const wide = matchMedia("(min-width: 62.01rem)");
  let active = -1, first = true;

  function select(i, how) {
    i = (i + N) % N;
    if (i === active) return;
    active = i;
    const w = WORKS[i];
    items.forEach((li, k) => { li.classList.toggle("on", k === i); k === i ? li.firstElementChild.setAttribute("aria-current", "true") : li.firstElementChild.removeAttribute("aria-current"); });
    info.innerHTML = `
      <p class="kicker">${pad(i + 1)} · ${esc(w.kind)} · ${w.year}</p>
      <h3 class="work-title" style="--big:${bigSize(w)}">${titleHTML(w)}</h3>
      <p class="work-tag">${esc(w.tagline)}</p>
      <dl class="meta">${metaRows(w).map(([k, v]) => `<dt${k === "엔진" ? ' class="engine"' : ""}>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <div class="lower"><ul class="scores">${w.numbers.map(scoreHTML).join("")}</ul>
        <a class="btn primary" href="${workURL(w)}" aria-label="${esc(w.title)} 자세히 보기">자세히 보기</a></div>`;
    // 보기 창: 그림 비율을 그대로 두고(잘리지 않게), 남는 자리는 같은 그림을 흐리게 깔아 채운다
    const shots = shotsOf(w);
    panels.innerHTML = `<a class="view" href="${workURL(w)}" tabindex="-1" aria-hidden="true">
        <img class="view-img" src="${shots[0][0]}" alt="" decoding="async"></a>
      <div class="thumbs">${shots.map(([p, t], k) => `<button type="button"${k ? "" : ' aria-current="true"'} aria-label="${esc(t)} 보기"><img src="${p}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>`;
    const show = k => {
      $(".view-img", panels).src = img.src = shots[k][0];
      $$(".thumbs button", panels).forEach((b, j) => b.setAttribute("aria-current", j === k));
    };
    $$(".thumbs button", panels).forEach((b, k) => {
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(k); });
      b.addEventListener("click", () => { show(k); sfx.move(); });
    });
    img.src = w.hero;
    // 처음 그릴 때는 움직임 없이, 그다음부터 바뀔 때마다 살짝 다시 들어온다
    if (first) first = false;
    else for (const el of [info, panels]) { el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }
    $$(".btn, .view", sel).forEach(a => a.addEventListener("click", () => sfx.open()));
    if (how === "user") { sfx.move(); history.replaceState(null, "", "#" + w.id); }
  }
  items.forEach((li, i) => {
    const a = li.firstElementChild;
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) select(i, "user"); });
    a.addEventListener("focus", () => { if (wide.matches) select(i, "user"); });
    a.addEventListener("click", () => sfx.open());
  });
  // 작업 화면이 가운데에 걸려 있을 때만 키로 고른다
  const inView = s => { const r = s.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; };
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !wide.matches || !inView(sel)) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); select(active + (e.key === "ArrowDown" ? 1 : -1), "user"); }
    else if (/^[1-9]$/.test(e.key) && +e.key <= N) select(+e.key - 1, "user");
    else if (e.key === "Enter" && !e.target.closest?.("a, button")) { sfx.open(); location.href = workURL(WORKS[active]); }
  });
  const from = WORKS.findIndex(w => "#" + w.id === location.hash);
  select(from < 0 ? 0 : from, "init");
  // 작업 상세에서 돌아오면 그 작업이 골라진 채로 작업 화면에서 시작한다
  if (from >= 0) sel.scrollIntoView({ behavior: "instant" });

  // 메인 화면이 가운데에 있을 때 Space·Enter로 대화를 넘긴다
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("a, button, input, textarea") || !inView($("#top"))) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); $("#top .talk").dispatchEvent(new Event("advance")); }
  });
}

// 대화창: 말이 한 글자씩 찍히고(움직임을 줄였으면 한 번에), 누르면 다음 말로 넘어간다.
// 찍히는 중에 누르면 그 줄을 바로 다 보여 준다. 마지막 줄에서 갈 곳(작업·소개·메일)을 고른다.
function talk(host) {
  const box = $(".talk", host), sr = $(".sr", box), typed = $(".typed", box), count = $(".talk-count", box);
  const choices = $(".talk-choices", box), next = $(".talk-next", box), skip = $(".talk-skip", box);
  const lines = talkLines.map(l => l[0]), scene = $$(".scene img", host), pips = $$(".pips i", box);
  const last = lines.length - 1;
  let k = 0, shown = 0, timer = 0;
  function finish() {
    clearInterval(timer); timer = 0;
    typed.textContent = lines[k]; shown = lines[k].length;
    box.classList.add("done");
    const end = k === last;
    choices.hidden = !end; next.hidden = end;
    skip.textContent = end ? "처음부터" : "건너뛰기";
  }
  function say(i) {
    k = i; shown = 0; typed.textContent = "";
    box.classList.remove("done");
    sr.textContent = lines[k];
    count.textContent = `${k + 1} / ${lines.length}`;
    scene.forEach((im, j) => im.classList.toggle("on", j === k));
    pips.forEach((p, j) => p.classList.toggle("on", j <= k));
    choices.hidden = true; next.hidden = false;
    if (REDUCED) return finish();
    const chars = [...lines[k]];
    timer = setInterval(() => { typed.textContent += chars[shown++]; if (shown >= chars.length) finish(); }, 38);
  }
  function advance() {
    if (timer) return finish();
    if (k < last) { sfx.move(); say(k + 1); }
  }
  box.addEventListener("advance", advance);
  box.addEventListener("click", e => { if (!e.target.closest("a, .talk-skip")) advance(); });
  skip.addEventListener("click", () => { sfx.move(); if (k === last && !timer) say(0); else { say(last); finish(); } });
  say(0);
}

// ---------- 작업 상세 ----------
function renderCase() {
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N], ue = engineOf(w);
  document.title = `${w.title} — ${ME.name}`;
  const media = !w.video
    ? `<img class="hero-media" src="${w.hero}" alt="${esc(w.title)} 대표 화면">`
    : `<video class="hero-media" src="${w.video}" poster="${w.hero}" muted loop playsinline ${REDUCED ? 'preload="none"' : "autoplay"} aria-label="${esc(w.title)} 완성 영상"></video>`;
  const rest = w.tools.filter(t => t !== ue);
  const cells = [ue ? ["엔진", ue, "engine"] : ["도구", w.tools.join(", ")], ["역할", w.role], ue && rest.length ? ["도구", rest.join(", ")] : ["분야", w.kind],
    ["클라이언트", w.client], ["팀", w.team], ["기간", w.period]];
  $("main").innerHTML = `
  <section class="hero">
    ${media}<div class="shade"></div>
    <a class="back" href="index.html#${w.id}">작업 목록</a>
    <div class="hero-title">
      <p class="kicker">${pad(i + 1)} · ${esc(w.kind)} · ${w.year}</p>
      <h1 class="work-title" style="--big:${bigSize(w, 1.3)}">${titleHTML(w)}</h1>
      <p class="work-tag">${esc(w.tagline)}</p>
    </div>
  </section>
  <div class="case">
    <dl class="cells">${cells.map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <section class="block">${secHead("개요")}<p class="overview">${esc(w.overview)}</p></section>
    <section class="block">${secHead("문제에서 결과까지")}
      <ol class="flow">
        <li><h3>문제</h3><p>${esc(w.problem)}</p></li>
        <li><h3>과정</h3><p>${esc(w.process)}</p></li>
        <li><h3>결과</h3><p>${esc(w.result)}</p>
          ${w.link ? `<a class="btn go" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : ""}</li>
      </ol>
      ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}
    </section>
    <section class="block">${secHead("숫자")}<ul class="board">${w.numbers.map(scoreHTML).join("")}</ul></section>
    <section class="block">${secHead("제작 기록")}
      <ol class="log">${w.log.map(([t, d, img], k) => `<li${img ? "" : ' class="text-only"'}>
        <div class="log-text"><p class="kicker">${pad(k + 1)}</p><h3>${esc(t)}</h3><p>${esc(d)}</p></div>
        ${img ? `<a class="log-img" href="${img}" target="_blank" rel="noopener" aria-label="${esc(t)} 그림 원본 보기 (새 탭)"><img src="${img}" alt="${esc(w.title)}: ${esc(t)}" loading="lazy" decoding="async"></a>` : ""}
      </li>`).join("")}</ol>
    </section>
    ${w.shots.length ? `<section class="block">${secHead("그 밖의 기록")}<div class="shots">${w.shots.map(([s, cap]) =>
      `<figure><a href="${s}" target="_blank" rel="noopener" aria-label="${esc(cap)} 원본 보기 (새 탭)"><img src="${s}" alt="${esc(w.title)}: ${esc(cap)}" loading="lazy" decoding="async"></a><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div></section>` : ""}
    <a class="next" href="${workURL(nx)}" aria-label="다음 작업 ${esc(nx.title)}">
      <img class="next-bg" src="${nx.hero}" alt="" loading="lazy" decoding="async"><span class="shade"></span>
      <span class="kicker">다음 작업</span>
      <span class="next-title">${esc(nx.title)}</span>
      <span class="next-tag">${esc(nx.tagline)}</span>
    </a>
    <footer class="case-foot">
      <span><kbd>ESC</kbd>작업 목록</span>
      <span><kbd>←</kbd><kbd>→</kbd>이전·다음 작업</span>
      <span>© ${new Date().getFullYear()} ${esc(ME.name)}</span>
    </footer>
  </div>`;
  $(".next").addEventListener("click", () => sfx.open());
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { sfx.back(); location.href = `index.html#${w.id}`; }
    else if (e.key === "ArrowRight") { sfx.open(); location.href = workURL(nx); }
    else if (e.key === "ArrowLeft") { sfx.open(); location.href = workURL(pv); }
  });
}

motionToggle();
soundToggle();
({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
