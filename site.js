// site.js — 게임 UI. 홈 첫 화면은 프로필(타이틀 화면)이고, 스크롤하면 스테이지 선택이 나온다. 작업 하나는 스테이지 하나다.
// 조작: 첫 화면에서 ENTER로 스테이지 선택으로 내려간다. 거기서 ↑↓(또는 숫자 1–9)로 고르고 ENTER로 연다. 케이스 스터디에서는 ESC로 돌아가고 ←→로 넘긴다.
// 배경은 three.js로 그린다: 고른 작품의 영상·그림이 화면을 덮고, 바뀔 때 띠 단위로 어긋나며 넘어간다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const src = p => p;
const pad = n => String(n).padStart(2, "0");
const isUE = t => t.startsWith("Unreal Engine");
const workURL = w => `work.html?id=${encodeURIComponent(w.id)}`;
const N = WORKS.length;
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };

// ---------- 움직임·소리 ----------
// 기기의 '동작 줄이기'를 따르되, 방문자가 "움직임 켜기"를 누르면 이 브라우저에서는 움직임을 보여 준다
const SYS_REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REDUCED = SYS_REDUCED && store("motion") !== "on";
function motionToggle() {
  const b = $("button.motion");
  if (!b || !SYS_REDUCED) return;
  b.hidden = false;
  b.textContent = REDUCED ? "움직임 켜기" : "움직임 끄기";
  b.addEventListener("click", () => { store("motion", REDUCED ? "on" : null); location.reload(); });
}
// 효과음은 꺼진 채로 시작한다. 켜면 고를 때와 열 때 짧은 신호음이 난다.
let soundOn = store("sound") === "on", audio = null;
function blip(freq, dur = 0.06, type = "square", vol = 0.04) {
  if (!soundOn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const sfx = { move: () => blip(660, 0.05), open: () => { blip(520, 0.07); setTimeout(() => blip(880, 0.12, "square", 0.05), 70); }, back: () => blip(330, 0.09, "triangle", 0.06) };
function soundToggle() {
  const b = $("button.sound");
  if (!b) return;
  const draw = () => { b.textContent = soundOn ? "소리 끄기" : "소리 켜기"; b.setAttribute("aria-pressed", soundOn); };
  b.addEventListener("click", () => { soundOn = !soundOn; store("sound", soundOn ? "on" : null); draw(); sfx.open(); });
  draw();
}

// ---------- 강조색: 작품 그림에서 가장 선명한 색 ----------
function pickAccent(img) {
  const n = 28, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n).data, px = [];
  for (let i = 0; i < d.length; i += 4) {
    const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
    px.push([((mx - mn) / (mx || 1)) * (mx / 255), d[i], d[i + 1], d[i + 2]]); // 채도 × 밝기
  }
  px.sort((a, b) => b[0] - a[0]);
  const top = px.slice(0, Math.ceil(px.length * 0.04));
  if (top.reduce((s, p) => s + p[0], 0) / top.length < 0.3) return null;
  let rgb = [1, 2, 3].map(k => top.reduce((s, p) => s + p[k], 0) / top.length);
  const k = 240 / Math.max(...rgb);
  rgb = rgb.map(v => v * k);
  // 강조색 판 위에 어두운 글자를 올리므로 충분히 밝게
  const lum = () => { const [r, gg, b] = rgb.map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
  for (let i = 0; i < 12 && lum() < 0.36; i++) rgb = rgb.map(v => v + (255 - v) * 0.12);
  return `rgb(${rgb.map(Math.round).join(" ")})`;
}
const accents = new Map();
function accentOf(w) {
  if (!accents.has(w.id)) accents.set(w.id, new Promise(res => {
    const img = new Image();
    img.onload = () => { try { res(pickAccent(img)); } catch { res(null); } };
    img.onerror = () => res(null);
    img.src = src(w.hero);
  }));
  return accents.get(w.id);
}
let accentFor = null;
async function applyAccent(w) {
  accentFor = w.id;
  const a = await accentOf(w);
  if (accentFor === w.id) document.documentElement.style.setProperty("--accent", a || "#8f7dff");
}

// ---------- 함께 쓰는 조각 ----------
// 큰 이름은 글자 수에 맞춰 크기를 고른다(짧을수록 크게)
function bigSize(w, scale = 1) {
  const n = [...w.big].length;
  const k = n <= 2 ? 0 : n <= 4 ? 1 : n <= 6 ? 2 : n <= 9 ? 3 : 4;
  const rem = [10.5, 8.6, 6.8, 5.4, 4.4][k] * scale, min = [5.5, 4.2, 3.2, 2.5, 2.1][k]; // min: 좁은 화면에서의 크기
  return `clamp(${min}rem, ${(rem * 1.11).toFixed(2)}vw, ${rem}rem)`;
}
// 로고가 있는 작품은 큰 이름 자리에 로고를 쓴다
const titleHTML = w => (w.logo
  ? `<img class="logo" src="${src(w.logo)}" alt="${esc(w.title)}">`
  : `<span class="big">${esc(w.big)}</span>${w.sub ? `<span class="sub">${esc(w.sub)}</span>` : ""}`);
// "219곳" → 숫자와 단위를 나눠 점수판처럼 보여 준다. 숫자가 둘 이상 든 값(2580×1080)은 그대로 둔다.
function scoreHTML([v, l]) {
  const m = /^([\d.]+)(\D*)$/.exec(v);
  return `<li><b${m ? ` data-n="${m[1]}"` : ' style="font-size:.62em;line-height:1.6"'}>${m ? `<span>${m[1]}</span>${m[2] ? `<i>${esc(m[2])}</i>` : ""}` : esc(v)}</b><span>${esc(l)}</span></li>`;
}
function countUp(root) {
  if (REDUCED) return;
  for (const b of $$("b[data-n]", root)) {
    const span = b.firstElementChild, end = b.dataset.n, dec = (end.split(".")[1] || "").length, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / 700);
      span.textContent = (parseFloat(end) * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step); else span.textContent = end;
    })(t0);
  }
}
const ueCount = WORKS.filter(w => w.tools.some(isUE)).length;
const gaugeHTML = cur => `<span class="gauge-label">UNREAL ENGINE을 쓴 작업</span>
  <ol class="gauge" aria-label="작업 ${N}개 가운데 ${ueCount}개에 Unreal Engine 사용">${WORKS.map((w, i) => `<li class="${w.tools.some(isUE) ? "ue" : ""}${i === cur ? " cur" : ""}"></li>`).join("")}</ol>
  <span class="gauge-count">${ueCount} / ${N}</span>`;

// ---------- 홈: 스테이지 선택 ----------
function renderHome() {
  $(".stage-list").innerHTML = WORKS.map((w, i) => `<li><a href="${workURL(w)}">
    <img class="card-img" src="${src(w.hero)}" alt="" loading="lazy" decoding="async">
    <span class="no">${pad(i + 1)}</span><span class="t">${esc(w.title)}</span><span class="k">${esc(w.kind)}</span></a></li>`).join("");
  $(".hud-bottom .gauge-slot").innerHTML = gaugeHTML(0);
  // 첫 화면: 사람을 먼저. 이름, 직함, 한 문장, 소개 글, Unreal, 그리고 스테이지 선택으로 내려가는 버튼
  $("#about").innerHTML = `
  <canvas class="art" aria-hidden="true"></canvas>
  <img class="art-img" src="${src(ME.art)}" alt="">
  <div class="scrim"></div>
  <div class="title-main">
    <p class="label">PROFILE</p>
    <h1 class="profile-name">${esc(ME.name)}</h1>
    <p class="profile-role">${esc(ME.role)}</p>
    <p class="profile-lead">${esc(ME.intro)}</p>
    <p class="profile-text">${esc(ME.about)}</p>
    <div class="panel ue-panel">
      <div class="ue-row">${gaugeHTML(-1)}</div>
      <ul class="chips">${ME.unreal.map(u => `<li>${esc(u)}</li>`).join("")}</ul>
    </div>
    <div class="title-actions">
      <a class="start" href="#works">작업 보기<kbd>ENTER</kbd></a>
      <a class="mail" href="mailto:${ME.email}">${ME.email}</a>
    </div>
  </div>
  <div class="title-side">
    <div class="panel"><h2>도구</h2><ul>${ME.tools.map(([k, v]) => `<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join("")}</ul></div>
    <div class="panel"><h2>이력</h2><ul>${ME.history.map(([y, t]) => `<li><span class="yr">${y}</span><span>${esc(t)}</span></li>`).join("")}</ul></div>
    <div class="panel"><h2>학교</h2><ul><li><span>재학</span><span>${esc(ME.school)}</span></li></ul></div>
  </div>
  <footer class="hud-bottom">
    <span class="hint"><kbd>↓</kbd>스크롤</span>
    <span class="hint"><kbd>ENTER</kbd>작업 보기</span>
    <span class="scroll-note">SCROLL · STAGE SELECT</span>
  </footer>`;
  $("#about .start").addEventListener("click", () => sfx.open());
  $(".n-works").textContent = `작업 ${N}개`;
  $(".n-max").textContent = N;

  const sel = $(".select"), items = $$(".stage-list li"), info = $(".stage-info"), img = $(".art-img"), start = $(".start");
  const wide = matchMedia("(min-width: 62.01rem)");
  let active = -1, timer = 0, touched = false, first = true, gl = null;

  function select(i, how) {
    i = (i + N) % N;
    if (how !== "auto") touched = true;
    if (i === active) return;
    active = i;
    const w = WORKS[i], ue = w.tools.find(isUE);
    items.forEach((li, k) => { li.classList.toggle("on", k === i); k === i ? li.firstElementChild.setAttribute("aria-current", "true") : li.firstElementChild.removeAttribute("aria-current"); });
    $(".stage-no", info).textContent = `STAGE ${pad(i + 1)} / ${pad(N)}`;
    $(".ghost", sel).textContent = pad(i + 1);
    const title = $(".stage-title", info);
    title.innerHTML = titleHTML(w);
    title.style.setProperty("--big", bigSize(w));
    $(".stage-tag", info).textContent = w.tagline;
    $(".stats", info).innerHTML = [ue ? ["엔진", ue, "engine"] : ["도구", w.tools[0]], ["역할", w.role], ["팀", w.team], ["기간", w.period]]
      .map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    $(".scores", info).innerHTML = w.numbers.map(scoreHTML).join("");
    start.href = workURL(w);
    start.setAttribute("aria-label", `${w.title} 작업 열기`);
    img.src = src(w.hero);
    $$(".hud-bottom .gauge li").forEach((li, k) => li.classList.toggle("cur", k === i));
    // 첫 화면은 움직임 없이 바로 보여 주고, 그다음부터 스테이지가 바뀔 때마다 다시 들어온다
    if (first) first = false;
    else { info.classList.remove("swap"); void info.offsetWidth; info.classList.add("swap"); countUp(info); }
    applyAccent(w);
    gl?.show(i);
    if (how === "user") { sfx.move(); history.replaceState(null, "", "#" + w.id); }
    schedule();
  }
  // 가만히 두면 다음 스테이지로 넘어간다. 방문자가 한 번이라도 고르면 그 뒤로는 넘기지 않는다.
  function schedule() {
    clearTimeout(timer);
    if (REDUCED || touched || !wide.matches || document.hidden) return;
    timer = setTimeout(() => select(active + 1, "auto"), 7000);
  }
  items.forEach((li, i) => {
    const a = li.firstElementChild;
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) select(i, "user"); });
    a.addEventListener("focus", () => { if (wide.matches) select(i, "user"); });
    a.addEventListener("click", () => sfx.open());
  });
  start.addEventListener("click", () => sfx.open());
  // 스테이지 선택이 화면 가운데에 걸려 있을 때만 키로 고른다. 그 위(첫 화면)에서는 ENTER가 여기로 내려온다.
  const inView = () => { const r = sel.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; };
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !wide.matches) return;
    if (!inView()) {
      if (e.key === "Enter" && scrollY < innerHeight * 0.5 && !e.target.closest?.("a, button")) { sfx.open(); sel.scrollIntoView(); }
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); select(active + (e.key === "ArrowDown" ? 1 : -1), "user"); }
    else if (/^[1-9]$/.test(e.key) && +e.key <= N) select(+e.key - 1, "user");
    else if (e.key === "Enter" && !e.target.closest?.("a, button")) { sfx.open(); location.href = workURL(WORKS[active]); }
  });
  document.addEventListener("visibilitychange", schedule);
  wide.addEventListener("change", schedule);
  const from = WORKS.findIndex(w => "#" + w.id === location.hash);
  select(from < 0 ? 0 : from, from < 0 ? "auto" : "init");
  // 작업 화면에서 돌아오면 그 스테이지가 골라진 채로 스테이지 선택에서 시작한다
  if (from >= 0) { touched = true; sel.scrollIntoView({ behavior: "instant" }); }
  if (wide.matches) {
    artGL(sel).then(g => { if (g) { gl = g; g.show(active); } });
    // 첫 화면 배경: 작업 화면이 차례로 지나간다(영상 없이 그림만). 스테이지 선택으로 내려가면 멈춘다.
    artGL($("#about"), false).then(g => {
      if (!g) return;
      let k = Math.max(0, WORKS.findIndex(w => w.hero === ME.art));
      g.show(k);
      if (!REDUCED) setInterval(() => { if (!document.hidden && scrollY < innerHeight * 0.6) g.show((k = (k + 1) % N)); }, 5000);
    });
  }
}

// three.js 배경. 그림은 화면을 가득 덮고(cover), 바뀔 때 가로 띠마다 조금씩 다른 때에 넘어가며 색이 잠깐 갈라진다.
async function artGL(host, withVideo = true) {
  let THREE, renderer;
  const canvas = host.querySelector("canvas");
  try {
    THREE = await import("three");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  } catch {
    return null;
  }
  document.documentElement.classList.add("gl");
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const U = {
    tA: { value: null }, tB: { value: null }, rA: { value: 1.6 }, rB: { value: 1.6 }, hasA: { value: 0 }, hasB: { value: 0 },
    uAsp: { value: 1 }, uE: { value: 1 }, uSeed: { value: 0 }, uPar: { value: new THREE.Vector2() }, uBg: { value: new THREE.Vector3(7 / 255, 6 / 255, 13 / 255) },
  };
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D tA, tB;
      uniform float rA, rB, hasA, hasB, uAsp, uE, uSeed;
      uniform vec2 uPar;
      uniform vec3 uBg;
      vec2 cover(vec2 uv, float r) {
        vec2 s = uAsp > r ? vec2(1.0, r / uAsp) : vec2(uAsp / r, 1.0);
        return (uv - 0.5) * s * 0.955 + 0.5; // 마우스로 살짝 밀 여유
      }
      vec3 pic(sampler2D t, float r, float has, vec2 uv) { return mix(uBg, texture2D(t, clamp(cover(uv, r), 0.0, 1.0)).rgb, has); }
      void main() {
        float band = floor(vUv.y * 22.0);
        float rnd = fract(sin(band * 91.7 + uSeed) * 43758.5453);
        float edge = uE * 1.7 - 0.35 - rnd * 0.3;      // 띠마다 넘어가는 때가 조금씩 다르다
        float keep = step(edge, vUv.x);                 // 1 = 아직 이전 작품
        float jit = uE * (1.0 - uE) * 4.0;              // 넘어가는 한가운데에서 가장 크게 어긋난다
        vec2 par = uPar * 0.016;
        vec2 ua = vUv + par + vec2((rnd - 0.5) * 0.1 * jit, 0.0);
        vec2 ub = vUv + par + vec2((0.5 - rnd) * 0.06 * jit, 0.0);
        vec3 a = pic(tA, rA, hasA, ua);
        vec3 b = vec3(pic(tB, rB, hasB, ub + vec2(0.008 * jit, 0.0)).r, pic(tB, rB, hasB, ub).g, pic(tB, rB, hasB, ub - vec2(0.008 * jit, 0.0)).b);
        gl_FragColor = vec4(mix(b, a, keep), 1.0);
      }`,
  })));
  const loader = new THREE.TextureLoader(), slots = [];
  let cur = -1, prev = -1, start = 0, moving = false, pending = false, dirty = true;
  function begin() {
    pending = false; moving = !REDUCED;
    U.uE.value = moving ? 0 : 1; U.uSeed.value = Math.random() * 10;
    start = performance.now();
    if (!moving) slots[prev]?.video?.pause();
  }
  function refresh() {
    const a = slots[prev], b = slots[cur];
    U.tA.value = a?.tex || null; U.hasA.value = a?.tex ? 1 : 0; U.rA.value = a?.r || 1.6;
    U.tB.value = b?.tex || null; U.hasB.value = b?.tex ? 1 : 0; U.rB.value = b?.r || 1.6;
    if (pending && b?.tex) begin();
    dirty = true;
  }
  function slot(i) {
    if (slots[i]) return slots[i];
    const w = WORKS[i], s = (slots[i] = { tex: null, r: 1.6, video: null });
    loader.load(src(w.hero), t => { if (!s.live) { s.tex = t; s.r = t.image.width / t.image.height; } refresh(); });
    if (w.video && !REDUCED && withVideo) {
      const v = (s.video = document.createElement("video"));
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.src = src(w.video);
      v.addEventListener("playing", () => { s.live = true; s.tex = new THREE.VideoTexture(v); s.r = v.videoWidth / v.videoHeight; refresh(); }, { once: true });
    }
    return s;
  }
  function show(i) {
    if (i === cur) return;
    if (moving) slots[prev]?.video?.pause();
    prev = cur; cur = i;
    const s = slot(i);
    s.video?.play().catch(() => {});
    slot((i + 1) % N);
    moving = false;
    if (s.tex) begin(); else { pending = true; U.uE.value = 0; }
    refresh();
  }
  const ptr = new THREE.Vector2(), par = U.uPar.value;
  host.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || REDUCED) return;
    const r = host.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  });
  host.addEventListener("pointerleave", () => ptr.set(0, 0));
  new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); U.uAsp.value = w / h; dirty = true;
  }).observe(host);
  (function tick(now) {
    requestAnimationFrame(tick);
    if (moving) {
      const p = Math.min(1, (now - start) / 750);
      U.uE.value = p === 1 ? 1 : 1 - Math.pow(1 - p, 3);
      dirty = true;
      if (p === 1) { moving = false; slots[prev]?.video?.pause(); }
    }
    const dx = ptr.x - par.x, dy = ptr.y - par.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.002) { par.x += dx * 0.06; par.y += dy * 0.06; dirty = true; }
    const v = slots[cur]?.video;
    if (!dirty && !(v && !v.paused)) return;
    dirty = false;
    renderer.render(scene, cam);
  })(performance.now());
  return { show };
}

// ---------- 케이스 스터디: 스테이지 하나 ----------
function renderCase() {
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N], ue = w.tools.find(isUE);
  document.title = `${w.title} — ${ME.name}`;
  applyAccent(w);
  const media = !w.video
    ? `<img class="hero-media" src="${src(w.hero)}" alt="${esc(w.title)} 대표 화면">`
    : `<video class="hero-media" src="${src(w.video)}" poster="${src(w.hero)}" muted loop playsinline ${REDUCED ? 'preload="none"' : "autoplay"} aria-label="${esc(w.title)} 완성 영상"></video>`;
  const rest = w.tools.filter(t => t !== ue);
  const cells = [ue ? ["엔진", ue, "engine"] : ["도구", w.tools.join(", ")], ["역할", w.role], ue && rest.length ? ["도구", rest.join(", ")] : ["분야", w.kind],
    ["클라이언트", w.client], ["팀", w.team], ["기간", w.period]];
  $("main").innerHTML = `
  <section class="hero">
    ${media}<div class="scrim"></div>
    <span class="ghost" aria-hidden="true">${pad(i + 1)}</span>
    <a class="back" href="index.html#${w.id}"><kbd>ESC</kbd>스테이지 선택으로</a>
    <div class="hero-title">
      <p class="label">STAGE ${pad(i + 1)} / ${pad(N)}</p>
      <h1 class="stage-title" style="--big:${bigSize(w, 1.2)}">${titleHTML(w)}</h1>
      <p class="stage-tag">${esc(w.tagline)}</p>
    </div>
  </section>
  <div class="case">
    <dl class="cells">${cells.map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <section class="sec"><h2>개요</h2><p class="overview">${esc(w.overview)}</p></section>
    <section class="sec"><h2>문제에서 결과까지</h2>
      <ol class="flow">
        <li><h3><b>01</b>문제</h3><p>${esc(w.problem)}</p></li>
        <li><h3><b>02</b>과정</h3><p>${esc(w.process)}</p></li>
        <li><h3><b>03</b>결과</h3><p>${esc(w.result)}</p>
          ${w.link ? `<a class="go" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : ""}</li>
      </ol>
      ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}
    </section>
    <section class="sec"><h2>숫자</h2><ul class="board">${w.numbers.map(scoreHTML).join("")}</ul></section>
    <section class="sec"><h2>제작 기록</h2>
      <ol class="log">${w.log.map(([t, d, img], k) => `<li${img ? "" : ' class="text-only"'}>
        <div class="log-text"><p class="label">LOG ${pad(k + 1)}</p><h3>${esc(t)}</h3><p>${esc(d)}</p></div>
        ${img ? `<a class="log-img" href="${src(img)}" target="_blank" rel="noopener" aria-label="${esc(t)} 그림 원본 보기 (새 탭)"><img src="${src(img)}" alt="${esc(w.title)}: ${esc(t)}" loading="lazy" decoding="async"></a>` : ""}
      </li>`).join("")}</ol>
    </section>
    ${w.shots.length ? `<section class="sec"><h2>그 밖의 기록</h2><div class="shots">${w.shots.map(([s, cap]) =>
      `<figure><a href="${src(s)}" target="_blank" rel="noopener" aria-label="${esc(cap)} 원본 보기 (새 탭)"><img src="${src(s)}" alt="${esc(w.title)}: ${esc(cap)}" loading="lazy" decoding="async"></a><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div></section>` : ""}
    <div class="next">
      <div>
        <p class="label">NEXT STAGE ${pad(((i + 1) % N) + 1)} / ${pad(N)}</p>
        <p class="next-title">${esc(nx.title)}</p>
        <p class="next-tag">${esc(nx.tagline)}</p>
      </div>
      <a class="start" href="${workURL(nx)}" aria-label="다음 작업 ${esc(nx.title)}">다음 작업<kbd>→</kbd></a>
    </div>
    <footer class="hud-bottom">
      <span class="hint"><kbd>ESC</kbd>스테이지 선택</span>
      <span class="hint"><kbd>←</kbd><kbd>→</kbd>이전·다음 작업</span>
      ${gaugeHTML(i)}
    </footer>
  </div>`;
  $(".start").addEventListener("click", () => sfx.open());
  document.body.insertAdjacentHTML("afterbegin", '<div class="progress" aria-hidden="true"></div>'); // 얼마나 내려왔는지
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { sfx.back(); location.href = `index.html#${w.id}`; }
    else if (e.key === "ArrowRight") { sfx.open(); location.href = workURL(nx); }
    else if (e.key === "ArrowLeft") { sfx.open(); location.href = workURL(pv); }
  });
  const board = $(".board");
  if (!REDUCED && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { countUp(board); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(board);
  }
}

motionToggle();
soundToggle();
({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
