// site.js — 작업이 먼저 보이는 포트폴리오.
// 홈: 스크롤로 넘기는 캐릭터 장면(이름·소개 포함) · 작업 목록 · 첫 화면 캐릭터 제작 과정 · 소개 · 연락.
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
  // 목록은 마우스를 올렸을 때만 움직인다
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

  dream();
  maker();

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

  // 첫 화면의 소개 문장이 보이는 동안 머리글 이름은 숨긴다(같은 이름이 두 번 보이지 않게)
  new IntersectionObserver(([e]) => $(".top").classList.toggle("hide-name", e.isIntersecting)).observe($("#intro-h"));

  // 연락
  $(".copy").addEventListener("click", e => copy(ME.email, e.currentTarget, "복사했습니다"));
  $(".copy-r").textContent = `© ${new Date().getFullYear()} ${ME.name}`;

  // 작업 상세에서 돌아오면(#작업id) 그 카드로
  const back = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (back?.classList.contains("proj")) { back.scrollIntoView({ block: "center" }); $(".op-title a", back).focus({ preventScroll: true }); }
}

// 첫 화면: 공중에 누워 구름을 안은 캐릭터가 스크롤을 따라 네 곳(외벽 · 전철 창 · VR · 게임 맵)을 지나간다.
// 프레임 그림(assets/dream/fNNN.webp)을 캔버스에 그리고, 스크롤 위치가 몇 번째 프레임인지 정한다(스크롤로 프레임 넘김).
// 순서: 소개 문장 → 네 곳(곳마다 그곳에 놓인 작업 링크) → 지나온 장면 3×3 격자. 동작 줄이기에서는 격자와 네 곳을 멈춘 채로 보여 준다.
const DREAM = { n: 96, per: 24, grid: [6, 18, 30, 42, 54, 66, 78, 86, 94] };
const dreamSrc = k => `assets/dream/f${String(k).padStart(3, "0")}.webp`;
function dream() {
  const root = $(".dream"), cv = $(".dream-cv"), ctx = cv.getContext("2d"), worlds = ME.worlds;
  const byId = Object.fromEntries(WORKS.map(w => [w.id, w]));
  $(".dream-ch").innerHTML = worlds.map((d, i) => `<li>
      <p class="dream-no"><span class="no">${pad(i + 1)}</span>${esc(d.place)}</p>
      <h2>${esc(d.line)}</h2>
      <ul class="dream-works">${d.ids.map(id => byId[id]).filter(Boolean).map(w => `<li><a href="${workURL(w)}"><b>${esc(w.title)}</b><span>${esc(w.kind)} · ${w.year}</span></a></li>`).join("")}</ul>
    </li>`).join("");
  $(".dream-bar").innerHTML = worlds.map(d => `<li><i></i><span>${esc(d.place)}</span></li>`).join("");
  $(".dream-grid").innerHTML = DREAM.grid.map(k => `<li><img src="${dreamSrc(k)}" alt="" loading="lazy" decoding="async"></li>`).join("");
  const chs = $$(".dream-ch > li"), bars = $$(".dream-bar i");
  if (REDUCED) { root.classList.add("still"); return; }

  // 프레임: 첫 장은 바로, 나머지는 첫 화면이 그려진 뒤 차례로 받는다
  let want = 1, shown = 0, W = 0, H = 0;
  const imgs = [];
  const load = k => { const im = new Image(); im.decoding = "async"; im.src = dreamSrc(k); imgs[k] = im; return im; };
  load(1).onload = () => { draw(true); root.classList.add("ready"); };
  const rest = () => { for (let k = 2; k <= DREAM.n; k++) load(k).onload = () => { if (k === want) draw(true); }; };
  "requestIdleCallback" in window ? requestIdleCallback(rest, { timeout: 1500 }) : setTimeout(rest, 300);

  const size = () => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr); draw(true);
  };
  // 가장 가까운, 이미 받은 프레임을 그린다. 좁은 화면(세로)은 캐릭터가 잘리지 않게 폭을 맞추고, 남는 위아래는 같은 그림을 크게 흐리게 깐다
  function draw(force) {
    let k = want;
    while (k > 1 && !(imgs[k]?.complete && imgs[k].naturalWidth)) k--;
    const im = imgs[k];
    if (!im?.naturalWidth || (!force && k === shown)) return;
    shown = k;
    const iw = im.naturalWidth, ih = im.naturalHeight, cover = Math.max(W / iw, H / ih), fit = W / iw;
    ctx.globalAlpha = 1;
    ctx.drawImage(im, (W - iw * cover) / 2, (H - ih * cover) / 2, iw * cover, ih * cover);
    if (W / H < 1.05) {   // 세로 화면
      ctx.fillStyle = "rgb(0 0 0 / .45)"; ctx.fillRect(0, 0, W, H);
      const s = Math.max(fit * 1.5, H * .5 / ih), dw = iw * s, dh = ih * s;
      ctx.drawImage(im, (W - dw) / 2, H * .42 - dh / 2, dw, dh);
    }
  }
  // 스크롤 → 단계. 0~.1 소개, .1~.82 네 곳(곳마다 .18), .86~ 격자
  const A = .1, B = .82;
  function onScroll() {
    const r = root.getBoundingClientRect(), span = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
    const q = Math.min(1, Math.max(0, (p - A) / (B - A)));
    want = Math.max(1, Math.min(DREAM.n, 1 + Math.floor(q * DREAM.n * .999)));
    const w = p < A ? -1 : Math.min(3, Math.floor(q * 4));
    root.classList.toggle("intro", p < A * .7);
    root.classList.toggle("end", p > .86);
    chs.forEach((li, i) => li.classList.toggle("on", i === w && p <= .86));
    bars.forEach((b, i) => b.style.scale = `${Math.min(1, Math.max(0, q * 4 - i))} 1`);
    draw(false);
  }
  let raf = 0;
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; onScroll(); }); }, { passive: true });
  addEventListener("resize", () => { size(); onScroll(); });
  size(); onScroll();
}

// 캐릭터 제작 과정: 모션 루프 4개(화면에 보일 때만 재생)와 다섯 단계
const LOOPS = [["float", "둥실"], ["kick", "동동"], ["snuggle", "부비적"], ["turn", "뒤척"]];
function maker() {
  $(".loops").innerHTML = LOOPS.map(([id, t]) => `<li><video src="assets/dream/loop-${id}.mp4" poster="assets/dream/loop-${id}.webp" muted loop playsinline preload="none" aria-label="캐릭터 모션: ${t}"></video><span>${t}</span></li>`).join("");
  $(".steps").innerHTML = ME.maker.map(([k, v], i) => `<li><span class="no">${pad(i + 1)}</span><h3>${esc(k)}</h3><p>${esc(v)}</p></li>`).join("");
  const vids = $$(".loops video");
  if (REDUCED) return;
  const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? (e.target.preload = "auto", e.target.play().catch(() => {})) : e.target.pause(); }), { threshold: .35 });
  vids.forEach(v => io.observe(v));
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
