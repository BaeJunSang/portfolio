// site.js — 게임 공식 사이트처럼 한 번에 한 화면씩 넘기는 홈(메인 · 소개 · 작업 · 연락)과 작업 상세.
// 작업 화면: 왼쪽 세로 줄에서 고르면(마우스, ↑↓, 숫자) 가운데 정보와 오른쪽 패널이 바뀐다. ENTER로 연다.
// 작업 상세: ESC로 목록에 돌아가고 ←→로 넘긴다.
// 배경은 three.js로 그린다: 작업 그림이 화면을 덮고, 바뀔 때 주황빛 경계선이 쓸고 지나간다.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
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
// 효과음은 꺼진 채로 시작한다. 켜면 고를 때와 열 때 맑은 종소리가 짧게 난다.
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
  return `<li><b${m ? ` data-n="${m[1]}"` : ' style="font-size:.55em;line-height:1.6"'}>${m ? `<span>${m[1]}</span>${m[2] ? `<i>${esc(m[2])}</i>` : ""}` : esc(v)}</b><span>${esc(l)}</span></li>`;
}
function countUp(root) {
  if (REDUCED) return;
  for (const b of $$("b[data-n]", root)) {
    const span = b.firstElementChild, end = b.dataset.n, dec = (end.split(".")[1] || "").length, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / 800);
      span.textContent = (parseFloat(end) * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step); else span.textContent = end;
    })(t0);
  }
}
const secHead = (en, ko, tag = "h2") => `<div class="sec-head"><span class="en" aria-hidden="true">${en}</span><${tag}>${ko}</${tag}></div>`;
// 작업 번호를 품은 문장(紋章): 겹친 마름모 둘과 원
const emblemSVG = no => `<svg class="emblem" viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor">
  <circle cx="100" cy="100" r="62"/><circle cx="100" cy="100" r="70" stroke-dasharray="2 6"/>
  <path d="M100 8 192 100 100 192 8 100Z"/><path d="M100 30 170 100 100 170 30 100Z"/>
  <path d="M100 0v30M100 170v30M0 100h30M170 100h30"/>
  <text x="100" y="111" text-anchor="middle" stroke="none">${no}</text></svg>`;
const ueCount = WORKS.filter(w => w.tools.some(isUE)).length;
const engineOf = w => w.tools.find(isUE);
const metaRows = w => [engineOf(w) ? ["엔진", engineOf(w)] : ["도구", w.tools[0]], ["역할", w.role], ["팀", w.team], ["기간", w.period]];
// 보기 창에 넣을 그림: 대표 그림과 제작 기록의 마지막 그림 셋
function shotsOf(w) {
  const logs = w.log.filter(l => l[2] && l[2] !== w.hero).slice(-3).map(([t, , img]) => [img, t]);
  return [[w.hero, "대표 화면"], ...logs];
}

// ---------- 홈 ----------
function renderHome() {
  const artWork = Math.max(0, WORKS.findIndex(w => w.hero === ME.art));
  // 1. 메인
  $("#top").innerHTML = `
  <canvas class="art" aria-hidden="true"></canvas>
  <img class="art-img" src="${ME.art}" alt="">
  <div class="shade"></div>
  <div class="main-title">
    <p class="eyebrow">INTERACTIVE CONTENT DESIGNER</p>
    <h1 class="name">${esc(ME.name)}</h1>
    <p class="role">${esc(ME.role)}</p>
    <p class="intro">${esc(ME.intro)}</p>
    <div class="actions">
      <a class="btn primary" href="#works">작업 보기</a>
      <a class="btn" href="mailto:${ME.email}">메일 보내기</a>
    </div>
  </div>
  <a class="now frame" href="${workURL(WORKS[artWork])}">
    <img src="${WORKS[artWork].hero}" alt=""><span>지금 배경에 나오는 작업</span><b>${esc(WORKS[artWork].title)}</b>
  </a>
  <footer class="main-foot">
    <span>${esc(ME.school)}</span>
    <span class="scroll-cue" aria-hidden="true">SCROLL<i></i></span>
  </footer>`;

  // 2. 소개: 왼쪽은 글과 Unreal, 오른쪽은 이력과 도구. 한 화면에 다 보인다.
  $("#about").innerHTML = `
  ${secHead("PROFILE", "소개")}
  <div class="about-body">
    <div>
      <p class="lead">${esc(ME.intro)}</p><p class="about-text">${esc(ME.about)}</p>
      <div class="ue frame"><p class="eyebrow">UNREAL ENGINE</p><ul class="chips">${ME.unreal.map(u => `<li>${esc(u)}</li>`).join("")}</ul>
        <p class="ue-count">작업 ${N}개 가운데 <b>${ueCount}개</b>를 Unreal Engine으로 만들었습니다.</p></div>
    </div>
    <div class="facts">
      <section><h3 class="eyebrow">HISTORY · 이력</h3><ul class="rows">${ME.history.map(([y, t]) => `<li><span class="tag">${y}</span><span>${esc(t)}</span></li>`).join("")}
        <li><span class="tag">학교</span><span>${esc(ME.school)}</span></li></ul></section>
      <section><h3 class="eyebrow">TOOLS · 도구</h3><ul class="rows">${ME.tools.map(([k, v]) => `<li><span class="tag">${esc(k)}</span><span>${esc(v)}</span></li>`).join("")}</ul></section>
    </div>
  </div>`;

  // 4. 연락: 왼쪽은 연락처, 오른쪽은 작업마다 제작 과정 그림이 차례로
  const making = WORKS.map(w => [w, w.log.find(l => l[2])]).filter(x => x[1]);
  $("#contact").innerHTML = `
  <div class="shade"></div>
  ${secHead("CONTACT", "연락")}
  <div class="contact-body">
    <div class="contact-text">
      <p class="eyebrow">INTERACTIVE CONTENT DESIGNER</p>
      <p class="contact-name">${esc(ME.name)}</p>
      <a class="mail-plate" href="mailto:${ME.email}">${ME.email}</a>
      <p class="contact-note">${esc(ME.role)} · ${esc(ME.school)}</p>
      <a class="btn primary" href="mailto:${ME.email}">메일 보내기</a>
    </div>
    <figure class="gallery frame">
      <p class="eyebrow">MAKING · 제작 과정</p>
      <a href="#"><img class="view-bg" src="" alt=""><img class="view-img" src="" alt=""></a>
      <figcaption><span><b></b> · <span class="cap"></span></span><span class="dots">${making.map((_, k) => `<button type="button" aria-label="${k + 1}번째 그림"></button>`).join("")}</span></figcaption>
    </figure>
    <ul class="sitemap">${WORKS.map((w, i) => `<li><a href="${workURL(w)}"><span>${pad(i + 1)}</span>${esc(w.title)}</a></li>`).join("")}</ul>
  </div>
  <footer class="foot"><span>© ${new Date().getFullYear()} ${esc(ME.name)}</span><a href="#top">맨 위로</a></footer>`;
  const gal = $(".gallery"), dots = $$(".dots button", gal);
  let g = 0, galTimer = 0;
  function showMaking(k, user) {
    g = (k + making.length) % making.length;
    const [w, [t, , img]] = making[g];
    $("a", gal).href = workURL(w);
    $("a", gal).setAttribute("aria-label", `${w.title} 작업 보기`);
    $(".view-bg", gal).src = $(".view-img", gal).src = img;
    $(".view-img", gal).alt = `${w.title}: ${t}`;
    $("b", gal).textContent = w.title;
    $(".cap", gal).textContent = t;
    dots.forEach((d, j) => d.setAttribute("aria-current", j === g));
    clearInterval(galTimer);
    if (!REDUCED && !user) galTimer = setInterval(() => { if (!document.hidden) showMaking(g + 1); }, 4500);
  }
  dots.forEach((d, k) => d.addEventListener("click", () => showMaking(k, true)));
  showMaking(0);

  // 3. 작업
  $(".rail").innerHTML = WORKS.map((w, i) => `<li><a href="${workURL(w)}" aria-label="${esc(w.title)} (${esc(w.kind)})">
    <img class="thumb" src="${w.hero}" alt="" loading="lazy" decoding="async">
    <span class="no">${pad(i + 1)}</span><span class="t">${esc(w.title)}</span><span class="k">${esc(w.kind)} · ${w.year}</span></a></li>`).join("");
  $(".works .sec-head h2").textContent = `작업 ${N}개`;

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
  let active = -1, timer = 0, touched = false, first = true, gl = null;

  function select(i, how) {
    i = (i + N) % N;
    if (how !== "auto") touched = true;
    if (i === active) return;
    active = i;
    const w = WORKS[i];
    items.forEach((li, k) => { li.classList.toggle("on", k === i); k === i ? li.firstElementChild.setAttribute("aria-current", "true") : li.firstElementChild.removeAttribute("aria-current"); });
    info.innerHTML = `${emblemSVG(pad(i + 1))}
      <p class="eyebrow">No.${pad(i + 1)} · ${esc(w.kind)} · ${w.year}</p>
      <h3 class="work-title" style="--big:${bigSize(w)}">${titleHTML(w)}</h3>
      <p class="work-tag">${esc(w.tagline)}</p>
      <dl class="meta">${metaRows(w).map(([k, v]) => `<dt${k === "엔진" ? ' class="engine"' : ""}>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <div class="lower"><ul class="scores">${w.numbers.map(scoreHTML).join("")}</ul>
        <a class="btn primary" href="${workURL(w)}" aria-label="${esc(w.title)} 자세히 보기">자세히 보기</a></div>`;
    // 보기 창: 그림 비율을 그대로 두고(잘리지 않게), 남는 자리는 같은 그림을 흐리게 깔아 채운다
    const shots = shotsOf(w);
    panels.innerHTML = `<a class="view frame" href="${workURL(w)}" tabindex="-1" aria-hidden="true">
        <img class="view-bg" src="${shots[0][0]}" alt=""><img class="view-img" src="${shots[0][0]}" alt="" decoding="async"><span class="view-cap">${esc(shots[0][1])}</span></a>
      <div class="thumbs">${shots.map(([p, t], k) => `<button type="button"${k ? "" : ' aria-current="true"'} aria-label="${esc(t)} 보기"><img src="${p}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>`;
    const show = k => {
      const [p, t] = shots[k];
      $(".view-bg", panels).src = $(".view-img", panels).src = p;
      $(".view-cap", panels).textContent = t;
      $$(".thumbs button", panels).forEach((b, j) => b.setAttribute("aria-current", j === k));
    };
    $$(".thumbs button", panels).forEach((b, k) => {
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { touched = true; clearTimeout(timer); show(k); } });
      b.addEventListener("click", () => { touched = true; clearTimeout(timer); show(k); sfx.move(); });
    });
    img.src = w.hero;
    // 처음 그릴 때는 움직임 없이, 그다음부터 바뀔 때마다 다시 들어온다
    if (first) first = false;
    else { for (const el of [info, panels]) { el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); } countUp(info); }
    $$(".btn, .view", sel).forEach(a => a.addEventListener("click", () => sfx.open()));
    gl?.show(i);
    if (how === "user") { sfx.move(); history.replaceState(null, "", "#" + w.id); }
    schedule();
  }
  // 가만히 두면 다음 작업으로 넘어간다. 방문자가 한 번이라도 고르면 그 뒤로는 넘기지 않는다.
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
  // 작업 화면이 가운데에 걸려 있을 때만 키로 고른다
  const inView = () => { const r = sel.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; };
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !wide.matches || !inView()) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); select(active + (e.key === "ArrowDown" ? 1 : -1), "user"); }
    else if (/^[1-9]$/.test(e.key) && +e.key <= N) select(+e.key - 1, "user");
    else if (e.key === "Enter" && !e.target.closest?.("a, button")) { sfx.open(); location.href = workURL(WORKS[active]); }
  });
  document.addEventListener("visibilitychange", schedule);
  wide.addEventListener("change", schedule);
  const from = WORKS.findIndex(w => "#" + w.id === location.hash);
  select(from < 0 ? 0 : from, from < 0 ? "auto" : "init");
  // 작업 상세에서 돌아오면 그 작업이 골라진 채로 작업 화면에서 시작한다
  if (from >= 0) { touched = true; sel.scrollIntoView({ behavior: "instant" }); }
  if (wide.matches) {
    artGL(sel).then(g => { if (g) { gl = g; g.show(active); } });
    // 메인 배경: 작업 화면이 차례로 지나가고, 오른쪽 아래 카드가 지금 나오는 작업을 알려 준다
    artGL($("#top")).then(g => {
      if (!g) return;
      let k = artWork;
      const card = $(".now");
      g.show(k);
      if (REDUCED) return;
      setInterval(() => {
        if (document.hidden || scrollY > innerHeight * 0.6) return;
        const w = WORKS[(k = (k + 1) % N)];
        g.show(k);
        card.href = workURL(w); $("img", card).src = w.hero; $("b", card).textContent = w.title;
      }, 6000);
    });
  }
}

// three.js 배경. 그림은 화면을 가득 덮고(cover), 바뀔 때 결이 있는 주황빛 경계선이 비스듬히 쓸고 지나간다.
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
    uAsp: { value: 1 }, uE: { value: 1 }, uSeed: { value: 0 }, uPar: { value: new THREE.Vector2() }, uBg: { value: new THREE.Vector3(13 / 255, 12 / 255, 10 / 255) },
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
      vec2 cover(vec2 uv, float r, float z) {
        vec2 s = uAsp > r ? vec2(1.0, r / uAsp) : vec2(uAsp / r, 1.0);
        return (uv - 0.5) * s * z + 0.5;
      }
      vec3 pic(sampler2D t, float r, float has, vec2 uv, float z) { return mix(uBg, texture2D(t, clamp(cover(uv, r, z), 0.0, 1.0)).rgb, has); }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      void main() {
        vec2 p = vUv * vec2(uAsp, 1.0);
        float n = noise(p * 3.0) * 0.6 + noise(p * 9.0) * 0.4;
        float t = vUv.x * 0.55 + (1.0 - vUv.y) * 0.25 + n * 0.35;   // 왼쪽 위에서 오른쪽 아래로, 결을 따라
        float e = uE * 1.5 - 0.2;
        float keep = smoothstep(e - 0.04, e + 0.04, t);             // 1 = 아직 이전 그림
        float glow = exp(-pow((t - e) / 0.035, 2.0)) * step(0.001, uE) * step(uE, 0.999);
        vec2 par = uPar * 0.012;
        vec3 a = pic(tA, rA, hasA, vUv + par, 0.96);
        vec3 b = pic(tB, rB, hasB, vUv + par, 0.96 - 0.03 * (1.0 - uE)); // 새 그림은 살짝 당겨졌다가 자리 잡는다
        gl_FragColor = vec4(mix(b, a, keep) + vec3(0.89, 0.6, 0.36) * glow * 0.9, 1.0);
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
    loader.load(w.hero, t => { if (!s.live) { s.tex = t; s.r = t.image.width / t.image.height; } refresh(); });
    if (w.video && !REDUCED && withVideo) {
      const v = (s.video = document.createElement("video"));
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.src = w.video;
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
      const p = Math.min(1, (now - start) / 1400);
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
      <p class="eyebrow">No.${pad(i + 1)} · ${esc(w.kind)} · ${w.year}</p>
      <h1 class="work-title" style="--big:${bigSize(w, 1.3)}">${titleHTML(w)}</h1>
      <p class="work-tag">${esc(w.tagline)}</p>
    </div>
    <span class="scroll-cue" aria-hidden="true">SCROLL<i></i></span>
  </section>
  <div class="case">
    <dl class="cells frame">${cells.map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
    <section class="block">${secHead("OVERVIEW", "개요")}<p class="overview">${esc(w.overview)}</p></section>
    <section class="block">${secHead("STORY", "문제에서 결과까지")}
      <ol class="flow">
        <li class="frame"><h3><b>I</b>문제</h3><p>${esc(w.problem)}</p></li>
        <li class="frame"><h3><b>II</b>과정</h3><p>${esc(w.process)}</p></li>
        <li class="frame"><h3><b>III</b>결과</h3><p>${esc(w.result)}</p>
          ${w.link ? `<a class="btn go" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : ""}</li>
      </ol>
      ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}
    </section>
    <section class="block">${secHead("RECORD", "숫자")}<ul class="board">${w.numbers.map(scoreHTML).join("").replaceAll("<li>", '<li class="frame">')}</ul></section>
    <section class="block">${secHead("PRODUCTION LOG", "제작 기록")}
      <ol class="log">${w.log.map(([t, d, img], k) => `<li${img ? "" : ' class="text-only"'}>
        <div class="log-text"><p class="eyebrow">STEP ${pad(k + 1)}</p><h3>${esc(t)}</h3><p>${esc(d)}</p></div>
        ${img ? `<a class="log-img frame" href="${img}" target="_blank" rel="noopener" aria-label="${esc(t)} 그림 원본 보기 (새 탭)"><img src="${img}" alt="${esc(w.title)}: ${esc(t)}" loading="lazy" decoding="async"></a>` : ""}
      </li>`).join("")}</ol>
    </section>
    ${w.shots.length ? `<section class="block">${secHead("GALLERY", "그 밖의 기록")}<div class="shots">${w.shots.map(([s, cap]) =>
      `<figure><a class="frame" href="${s}" target="_blank" rel="noopener" aria-label="${esc(cap)} 원본 보기 (새 탭)"><img src="${s}" alt="${esc(w.title)}: ${esc(cap)}" loading="lazy" decoding="async"></a><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div></section>` : ""}
    <a class="next frame" href="${workURL(nx)}" aria-label="다음 작업 ${esc(nx.title)}">
      <img class="next-bg" src="${nx.hero}" alt="" loading="lazy" decoding="async"><span class="shade"></span>
      <span class="eyebrow">NEXT · No.${pad(((i + 1) % N) + 1)}</span>
      <span class="next-title">${esc(nx.title)}</span>
      <span class="next-tag">${esc(nx.tagline)}</span>
      <span class="btn primary">다음 작업</span>
    </a>
    <footer class="case-foot">
      <span><kbd>ESC</kbd>작업 목록</span>
      <span><kbd>←</kbd><kbd>→</kbd>이전·다음 작업</span>
      <span>© ${new Date().getFullYear()} ${esc(ME.name)}</span>
    </footer>
  </div>`;
  $(".next").addEventListener("click", () => sfx.open());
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
