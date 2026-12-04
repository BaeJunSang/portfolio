// site.js — Unreal Engine 5 에디터 배치를 따른 홈과, 에셋 편집기처럼 열리는 작업 상세.
// 홈: 메뉴바 · 문서 탭 · 툴바 / 뷰포트 | 아웃라이너 · 디테일 / 콘텐츠 브라우저 · 출력 로그 / 상태바(Cmd).
//     뷰포트가 메인(이름) · 소개 · 연락 · 작업을 보여 주는 창이다. 아웃라이너나 콘텐츠 브라우저에서 고른다.
// 작업 상세: 같은 메뉴바와 문서 탭(메인 레벨 | 작업). 왼쪽 목차, 가운데 문서, 오른쪽 디테일.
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
const talkLines = ME.talk.map(([t, bg]) => [t.replace("{n}", N).replace("{ue}", ueCount), bg]);
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const wide = matchMedia("(min-width: 62.01rem)");
const typing_ = e => e.target.closest?.("input, textarea, select");

// ---------- 움직임·소리 ----------
// 기기의 '동작 줄이기'를 켠 방문자에게는 배경이 마우스를 따라 움직이는 것과 영상 자동 재생만 끈다.
// 고르기, 끌기, 글자 찍힘, 마우스 반응은 그대로 둔다. "움직임 켜기"를 누르면 이 브라우저에서는 다 보여 준다.
const SYS_REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REDUCED = SYS_REDUCED && store("motion") !== "on";
const toggleMotion = () => { store("motion", REDUCED ? "on" : null); location.reload(); };
function motionToggle() {
  const b = $("button.motion");
  if (!b || !SYS_REDUCED) return;
  b.hidden = false;
  b.textContent = REDUCED ? "움직임 켜기" : "움직임 끄기";
  b.addEventListener("click", toggleMotion);
}
// 효과음은 꺼진 채로 시작한다
let soundOn = store("sound") === "on", audio = null;
function chime(freq, dur = 0.3, vol = 0.05, delay = 0) {
  if (!soundOn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + delay;
    o.type = "sine"; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const sfx = { move: () => chime(1318, 0.2, 0.03), type: () => chime(2093, 0.04, 0.012), open: () => { chime(784); chime(1175, 0.45, 0.045, 0.08); }, back: () => chime(587, 0.35) };
function drawSound() {
  const b = $("button.sound");
  if (!b) return;
  b.setAttribute("aria-label", soundOn ? "효과음 끄기" : "효과음 켜기"); b.title = b.getAttribute("aria-label"); b.setAttribute("aria-pressed", soundOn);
}
function setSound(on) { soundOn = on; store("sound", on ? "on" : null); drawSound(); sfx.open(); }
$("button.sound")?.addEventListener("click", () => setSound(!soundOn));

// ---------- 상태바 알림 ----------
let sayT = 0;
function say(text) {
  const m = $(".sb-msg");
  if (!m) return;
  m.textContent = text; clearTimeout(sayT);
  sayT = setTimeout(() => { m.textContent = ""; }, 4000);
}
async function copy(text, done) {
  try { await navigator.clipboard.writeText(text); say(done); return true; } catch { say("복사하지 못했습니다"); return false; }
}
const copyLink = () => copy(location.href, "지금 화면 링크를 복사했습니다");

// ---------- 드롭다운 메뉴 ----------
// 항목: [글자, 할 일, { key, check, off }] 또는 "-"(구분선). check·off는 열 때마다 다시 본다.
const dd = $(".dd") || document.body.appendChild(Object.assign(document.createElement("div"), { className: "dd", hidden: true }));
dd.setAttribute("role", "menu");
let ddOwner = null, ddItems = [];
function closeMenu() {
  if (!ddOwner) return;
  ddOwner.setAttribute("aria-expanded", "false"); ddOwner.classList.remove("open");
  dd.hidden = true; ddOwner = null;
}
function openMenu(btn, items, byKey) {
  closeMenu();
  ddOwner = btn; ddItems = items.filter(Boolean);
  btn.setAttribute("aria-expanded", "true"); btn.classList.add("open");
  dd.innerHTML = ddItems.map((m, k) => {
    if (m === "-") return "<hr>";
    const o = m[2] || {}, chk = o.check ? !!o.check() : null;
    return `<button type="button" role="${chk === null ? "menuitem" : "menuitemcheckbox"}" data-k="${k}"${chk === null ? "" : ` aria-checked="${chk}"`}${o.off?.() ? " disabled" : ""}><span>${esc(m[0])}</span>${o.key ? `<kbd>${esc(o.key)}</kbd>` : ""}</button>`;
  }).join("");
  dd.hidden = false;
  const r = btn.getBoundingClientRect();
  dd.style.left = Math.max(4, Math.min(r.left, innerWidth - dd.offsetWidth - 4)) + "px";
  dd.style.top = r.bottom + 2 + "px";
  if (byKey) $("button:not([disabled])", dd)?.focus();
}
dd.addEventListener("click", e => {
  const b = e.target.closest("button[data-k]");
  if (!b || b.disabled) return;
  const m = ddItems[+b.dataset.k];
  const owner = ddOwner;
  closeMenu(); owner?.focus({ preventScroll: true });
  m[1]();
});
dd.addEventListener("keydown", e => {
  const bs = $$("button:not([disabled])", dd), k = bs.indexOf(document.activeElement);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); bs[(k + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length]?.focus(); }
  else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); const o = ddOwner; closeMenu(); o?.focus(); }
  else if (e.key === "Tab") closeMenu();
});
document.addEventListener("pointerdown", e => { if (ddOwner && !dd.contains(e.target) && !ddOwner.contains(e.target)) closeMenu(); });
addEventListener("resize", closeMenu);
// 단추 하나에 메뉴 하나. 메뉴바에서는 하나가 열려 있으면 옆 메뉴로 마우스만 옮겨도 바뀐다
function menuButton(btn, getItems) {
  btn.setAttribute("aria-haspopup", "menu"); btn.setAttribute("aria-expanded", "false");
  btn.addEventListener("click", e => { ddOwner === btn ? closeMenu() : openMenu(btn, getItems(), e.detail === 0); });
  btn.addEventListener("keydown", e => { if (e.key === "ArrowDown") { e.preventDefault(); openMenu(btn, getItems(), true); } });
  return btn;
}
function menubar(menus) {
  const nav = $(".menus");
  if (!nav) return;
  menus.forEach(([name, getItems]) => {
    const b = menuButton(Object.assign(document.createElement("button"), { type: "button", className: "mb", textContent: name }), getItems);
    b.addEventListener("pointerenter", () => { if (ddOwner && ddOwner.classList.contains("mb") && ddOwner !== b) openMenu(b, getItems()); });
    nav.append(b);
  });
}
const prefItems = () => [["효과음", () => setSound(!soundOn), { check: () => soundOn }], SYS_REDUCED && ["움직임", toggleMotion, { check: () => !REDUCED }]];

// ---------- 함께 쓰는 조각 ----------
// 디테일 칸: 접고 펼 수 있는 묶음과 이름 · 값 줄
const group = (title, body, closed) => `<details${closed ? "" : " open"} data-cat="${esc(title)}"><summary>${esc(title)}</summary>${body}</details>`;
const rows = list => `<dl class="rows">${list.filter(Boolean).map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const chips = list => `<span class="chips">${list.map(t => `<span>${esc(t)}</span>`).join("")}</span>`;
// "219곳" → 숫자와 단위를 나눈다. 숫자가 둘 이상 든 값(2580×1080)은 그대로 둔다.
function scoreHTML([v, l]) {
  const m = /^([\d.]+)(\D*)$/.exec(v);
  return `<li><b${m ? "" : ' class="long"'}>${m ? `${m[1]}${m[2] ? `<i>${esc(m[2])}</i>` : ""}` : esc(v)}</b><span>${esc(l)}</span></li>`;
}
// 뷰포트 그림: 대표 그림과 제작 기록의 마지막 그림 셋
function shotsOf(w) {
  const logs = w.log.filter(l => l[2] && l[2] !== w.hero).slice(-3).map(([t, , img]) => [img, t]);
  return [[w.hero, "대표 화면"], ...logs];
}
const gizmo = `<span class="gizmo" aria-hidden="true"><i class="gx"></i><i class="gy"></i><i class="gz"></i><b></b></span>`;
const workGroups = w => {
  const ue = ueOf(w), rest = w.tools.filter(t => t !== ue);
  return group("기본", rows([ue && ["엔진", esc(ue), "eng"], ["분야", esc(w.kind)], ["연도", w.year]]))
    + group("만든 방식", rows([["역할", esc(w.role)], ["팀", esc(w.team)], ["기간", esc(w.period)], ["클라이언트", esc(w.client)], rest.length && ["도구", chips(rest)]]));
};
// 패널 보이기·숨기기(창 메뉴)
const paneItem = (app, label, cls, key) => [label, () => app.classList.toggle(cls), { check: () => !app.classList.contains(cls), key }];

// ---------- 홈 ----------
const TOOLS = [["select", "Q", "선택"], ["move", "W", "이동"], ["rotate", "E", "회전"], ["scale", "R", "스케일"]];
function renderHome() {
  const app = $(".app"), view = $("#view"), props = $(".props"), dsel = $(".dsel"), dtype = $(".d-type"), lines = $(".lines"), tree = $(".tree");
  const items = [
    { id: "top", label: ME.name, type: "액터", cls: "actor-row" },
    { id: "about", label: "소개", type: "문서", cls: "doc-row" },
    { id: "contact", label: "연락", type: "메일", cls: "mail-row" },
    ...WORKS.map((w, i) => ({ id: w.id, label: w.title, type: w.kind, cls: "work" + (ueOf(w) ? " ue" : ""), w, i })),
  ];
  const byId = id => items.find(x => x.id === id);
  let cur = null, lastWork = 0, tool = "move", realtime = !REDUCED, fpsOn = false;
  let firstVisit = !store("seen");
  const hidden = new Set(), snap = { move: true, rot: true, scale: true };

  // ----- 아웃라이너 -----
  const row = it => `<li class="${it.cls}" data-id="${it.id}"><button class="eye" type="button" aria-pressed="true" aria-label="${esc(it.label)} 보이기"></button><a href="#${it.id}" data-id="${it.id}"><i></i><span>${esc(it.label)}</span><small>${esc(it.type)}</small></a></li>`;
  tree.innerHTML = `<li class="world"><span><i></i>메인 레벨 (에디터)<small>월드</small></span></li>`
    + items.slice(0, 3).map(row).join("")
    + `<li class="folder open"><button class="fold" type="button" aria-expanded="true"><i></i>작업<small>폴더</small></button><ul>${items.slice(3).map(row).join("")}</ul></li>`;
  $(".o-foot").textContent = `항목 ${items.length}개 (1개 선택됨)`;
  $(".fold", tree).addEventListener("click", e => {
    const li = e.currentTarget.parentNode, open = li.classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });
  tree.addEventListener("click", e => {
    const b = e.target.closest(".eye");
    if (!b) return;
    const id = b.parentNode.dataset.id, off = !hidden.delete(id) && !!hidden.add(id);
    b.setAttribute("aria-pressed", !off); b.setAttribute("aria-label", `${byId(id).label} ${off ? "보이기" : "숨기기"}`);
    b.parentNode.classList.toggle("off", off);
    if (cur?.id === id) view.classList.toggle("hide-actor", off);
    log("sys", `${byId(id).label}: ${off ? "숨김" : "보임"}`);
  });
  $(".o-find").addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    $$("li[data-id]", tree).forEach(li => { li.hidden = q && !byId(li.dataset.id).label.toLowerCase().includes(q); });
    const f = $(".folder", tree); f.hidden = q && !$$("li[data-id]:not([hidden])", f).length;
  });

  // ----- 콘텐츠 브라우저 -----
  const folders = [["all", "콘텐츠"], ["works", "작업"], ...kinds.map(k => ["k:" + k, k])];
  let folder = "all";
  $(".cb-tree").innerHTML = folders.map(([f, name]) => `<li class="${f === "all" ? "f0" : f === "works" ? "f1" : "f2"}"><button type="button" data-f="${esc(f)}"><i></i>${esc(name)}</button></li>`).join("");
  const thumbOf = it => it.w ? `<img src="${it.w.hero}" alt="" loading="lazy" decoding="async">` : `<b class="ph ph-${it.id}">${it.id === "top" ? esc(ME.name[0]) : it.id === "about" ? "문서" : "@"}</b>`;
  $(".cb-grid").innerHTML = [...items.slice(3), ...items.slice(0, 3)].map(it => `<li class="${it.w ? (ueOf(it.w) ? "ue" : "etc") : "own"}" data-id="${it.id}"><button type="button" data-id="${it.id}" title="${esc(it.label)}${it.w ? " — 두 번 누르면 열림" : ""}"><span class="thumb">${thumbOf(it)}</span><span class="nm">${esc(it.label)}</span><small>${esc(it.type)}</small></button></li>`).join("");
  function showFolder(f) {
    folder = f;
    const q = $(".cb-find").value.trim().toLowerCase();
    $$(".cb-tree button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
    $$(".cb-grid li").forEach(li => {
      const it = byId(li.dataset.id);
      const inF = f === "all" || (f === "works" ? !!it.w : it.w?.kind === f.slice(2));
      li.hidden = !inF || (q && !it.label.toLowerCase().includes(q));
    });
    const name = folders.find(x => x[0] === f)[1];
    $(".path").innerHTML = f === "all" ? "<b>콘텐츠</b>" : f === "works" ? "콘텐츠 › <b>작업</b>" : `콘텐츠 › 작업 › <b>${esc(name)}</b>`;
  }
  $(".cb-tree").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { showFolder(b.dataset.f); sfx.move(); } });
  $(".cb-find").addEventListener("input", () => showFolder(folder));
  $(".cb-grid").addEventListener("click", e => { const b = e.target.closest("button"); if (b) select(b.dataset.id, "user", true); });
  $(".cb-grid").addEventListener("dblclick", e => { const b = e.target.closest("button"); if (b && byId(b.dataset.id).w) openWork(byId(b.dataset.id).w); });
  $(".cb-grid").addEventListener("keydown", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (e.key === "Enter") { e.preventDefault(); const it = byId(b.dataset.id); it.w ? openWork(it.w) : select(it.id, "user", true); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault(); e.stopPropagation();
      const bs = $$(".cb-grid li:not([hidden]) button"), k = bs.indexOf(b);
      bs[(k + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length]?.focus();
    }
  });
  showFolder("all");

  // ----- 뷰포트 -----
  const ic = n => `<i class="ic-${n}"></i>`;
  view.innerHTML = `
    <svg class="defs" width="0" height="0" aria-hidden="true"><filter id="wire"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feComponentTransfer><feFuncR type="linear" slope="4"/><feFuncG type="linear" slope="4"/><feFuncB type="linear" slope="4"/></feComponentTransfer></filter></svg>
    <div class="layer bg" aria-hidden="true"><img class="bg-img" alt=""></div>
    <div class="layer grid" aria-hidden="true"></div>
    <div class="floor" aria-hidden="true"></div>
    <div class="stage"></div>
    <div class="vbar">
      <div class="vgroup"><button class="vb v-opts" type="button" aria-label="뷰포트 옵션">${ic("menu")}</button><button class="vb v-proj" type="button"><span>원근</span><i class="caret"></i></button><button class="vb v-lit" type="button"><span>라이팅포함</span><i class="caret"></i></button><button class="vb v-show" type="button">표시<i class="caret"></i></button></div>
      <div class="vgroup tools" role="group" aria-label="트랜스폼 도구">${TOOLS.map(([t, k, l]) => `<button class="vb tool" type="button" data-tool="${t}" title="${l} (${k})" aria-label="${l}" aria-pressed="${t === tool}">${ic(t)}</button>`).join("")}</div>
      <div class="vgroup snaps"><button class="vb snap" type="button" data-s="move" aria-pressed="true" title="이동 스냅">${ic("gridsnap")}10</button><button class="vb snap" type="button" data-s="rot" aria-pressed="true" title="회전 스냅">${ic("rotsnap")}10°</button><button class="vb snap" type="button" data-s="scale" aria-pressed="true" title="스케일 스냅">${ic("scalesnap")}0.25</button></div>
      <div class="vgroup"><button class="vb v-max" type="button" aria-pressed="false" title="뷰포트 최대화" aria-label="뷰포트 최대화">${ic("max")}</button></div>
    </div>
    <svg class="axis" viewBox="0 0 44 44" aria-hidden="true"><path d="M8 36H30" stroke="#e5484d"/><path d="M8 36V14" stroke="#46c35a"/><path d="M8 36L19 27" stroke="#3b8cff"/><text x="32" y="39">X</text><text x="5" y="11">Y</text><text x="20" y="26">Z</text></svg>
    <p class="coords" aria-hidden="true">X 0 · Y 0</p>
    <p class="fps" hidden></p>`;
  const stage = $(".stage", view), bgImg = $(".bg-img", view), coords = $(".coords", view), fpsEl = $(".fps", view);
  view.dataset.proj = "persp"; view.dataset.lit = "lit";
  const PROJ = [["persp", "원근"], ["top", "상단"], ["front", "정면"]];
  const LIT = [["lit", "라이팅포함"], ["unlit", "언릿"], ["wire", "와이어프레임"], ["detail", "디테일 라이팅"]];
  menuButton($(".v-proj", view), () => PROJ.map(([k, l]) => [l, () => { view.dataset.proj = k; $(".v-proj span", view).textContent = l; log("sys", `뷰: ${l}`); }, { check: () => view.dataset.proj === k }]));
  menuButton($(".v-lit", view), () => LIT.map(([k, l]) => [l, () => { view.dataset.lit = k; $(".v-lit span", view).textContent = l; log("sys", `뷰 모드: ${l}`); }, { check: () => view.dataset.lit === k }]));
  menuButton($(".v-show", view), () => [
    ["그리드", toggleGrid, { check: () => !view.classList.contains("no-grid") }],
    ["FPS", toggleFps, { check: () => fpsOn }],
    ["게임 뷰", toggleGame, { check: () => view.classList.contains("game"), key: "G" }],
  ]);
  menuButton($(".v-opts", view), () => [
    ["실시간", () => { realtime = !realtime; if (!realtime) $$(".layer, .floor", view).forEach(l => { l.style.translate = ""; }); say(`실시간 ${realtime ? "켬" : "끔"}`); }, { check: () => realtime }],
    ["게임 뷰", toggleGame, { check: () => view.classList.contains("game"), key: "G" }],
    ["뷰포트 최대화", toggleMax, { check: () => app.classList.contains("max") }],
    "-", ["레이아웃 초기화", resetLayout],
  ]);
  function toggleGrid() { view.classList.toggle("no-grid"); }
  function toggleGame() { const on = view.classList.toggle("game"); say(`게임 뷰 ${on ? "켬 · G로 끄기" : "끔"}`); }
  function toggleMax() { const on = app.classList.toggle("max"); $(".v-max", view).setAttribute("aria-pressed", on); }
  function resetLayout() { app.classList.remove("no-out", "no-det", "no-cb", "no-log", "max"); app.classList.toggle("no-cb", wide.matches); $(".v-max", view).setAttribute("aria-pressed", false); syncSb(); say("레이아웃을 처음대로 돌렸습니다"); }
  let fpsRaf = 0;
  function toggleFps() {
    fpsOn = !fpsOn; fpsEl.hidden = !fpsOn; cancelAnimationFrame(fpsRaf);
    if (!fpsOn) return;
    let n = 0, t0 = performance.now();
    const tick = t => { n++; if (t - t0 >= 500) { const f = n * 1000 / (t - t0); fpsEl.textContent = `${f.toFixed(1)} FPS · ${(1000 / f).toFixed(2)} ms`; n = 0; t0 = t; } fpsRaf = requestAnimationFrame(tick); };
    fpsRaf = requestAnimationFrame(tick);
  }
  $(".v-max", view).addEventListener("click", toggleMax);
  function setTool(t) {
    tool = t;
    $$(".tool", view).forEach(b => b.setAttribute("aria-pressed", b.dataset.tool === t));
    view.dataset.tool = t;
    say(`${TOOLS.find(x => x[0] === t)[2]} 도구`);
  }
  view.dataset.tool = tool;
  $(".tools", view).addEventListener("click", e => { const b = e.target.closest(".tool"); if (b) { setTool(b.dataset.tool); sfx.move(); } });
  $(".snaps", view).addEventListener("click", e => {
    const b = e.target.closest(".snap");
    if (!b) return;
    snap[b.dataset.s] = !snap[b.dataset.s]; b.setAttribute("aria-pressed", snap[b.dataset.s]);
  });

  // 액터 트랜스폼: 위치(X 오른쪽, Y 위) · 회전(Z) · 스케일(X·Y). 액터마다 따로 기억한다
  const T0 = () => ({ x: 0, y: 0, rz: 0, sx: 1, sy: 1 });
  const T = { top: T0(), contact: T0() };
  const actorEl = () => $(".actor.movable", stage);
  function apply() {
    const a = actorEl(), t = T[cur?.id];
    if (!a || !t) return;
    a.style.setProperty("--dx", t.x + "px"); a.style.setProperty("--dy", -t.y + "px");
    a.style.setProperty("--rz", t.rz + "deg"); a.style.setProperty("--sx", t.sx); a.style.setProperty("--sy", t.sy);
    coords.textContent = `위치 X ${t.x} · Y ${t.y} · 회전 ${t.rz}° · 스케일 ${t.sx}`;
    $$(".tf input", props).forEach(inp => {
      if (inp === document.activeElement) return;
      const v = { "l0": t.x, "l1": t.y, "l2": 0, "r0": 0, "r1": 0, "r2": t.rz, "s0": t.sx, "s1": t.sy, "s2": 1 }[inp.dataset.k];
      inp.value = v;
    });
  }
  function resetT() {
    if (!T[cur?.id]) return;
    T[cur.id] = T0(); apply(); log("sys", `${cur.label}: 트랜스폼 되돌림`);
  }
  const xyz = (name, key, ro, step) => `<div class="xyz"><dt>${name}</dt><dd>${["X", "Y", "Z"].map((ax, k) => `<label class="ax ax-${ax.toLowerCase()}"><input type="number" step="${step}" data-k="${key}${k}"${ro[k] ? " readonly" : ""} aria-label="${name} ${ax}"></label>`).join("")}</dd></div>`;
  // 채용 담당자에게는 기본 정보가 먼저다. 트랜스폼은 맨 아래, 접힌 채로
  const transformGroup = () => group("트랜스폼", `<dl class="rows tf">${xyz("위치", "l", [0, 0, 1], 10)}${xyz("회전", "r", [1, 1, 0], 10)}${xyz("스케일", "s", [0, 0, 1], 0.25)}</dl>`, true);
  props.addEventListener("input", e => {
    const inp = e.target.closest(".tf input"), t = T[cur?.id];
    if (!inp || !t || inp.readOnly || inp.value === "" || isNaN(+inp.value)) return;
    const v = +inp.value, k = inp.dataset.k;
    if (k === "l0") t.x = Math.round(v); else if (k === "l1") t.y = Math.round(v);
    else if (k === "r2") t.rz = Math.round(v); else if (k === "s0") t.sx = Math.min(4, Math.max(0.25, v)); else if (k === "s1") t.sy = Math.min(4, Math.max(0.25, v));
    apply();
  });

  // 뷰포트: 실시간이면 마우스를 따라 배경이 살짝 움직이고, 좌표가 바뀐다
  let drag = null;
  view.addEventListener("pointermove", e => {
    const r = view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    if (realtime && !drag) { $(".bg", view).style.translate = `${-x * 22}px ${-y * 22}px`; $(".grid", view).style.translate = `${-x * 44}px ${-y * 44}px`; }
    if (!drag && !T[cur?.id]) coords.textContent = `X ${Math.round(e.clientX - r.left)} · Y ${Math.round(r.bottom - e.clientY)}`;
  });
  // 액터(이름·메일): 고른 도구로 끈다. W 이동 · E 회전 · R 스케일. 두 번 누르면 제자리
  view.addEventListener("pointerdown", e => {
    const a = e.target.closest(".actor.movable");
    if (!a || e.target.closest("a, button, input") || tool === "select" || !T[cur?.id]) return;
    const t = T[cur.id], r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    drag = { a, t, s: { ...t }, x0: e.clientX, y0: e.clientY, cx, cy, ang0: Math.atan2(e.clientY - cy, e.clientX - cx), d0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1 };
    a.setPointerCapture(e.pointerId); a.classList.add("dragging"); e.preventDefault();
  });
  view.addEventListener("pointermove", e => {
    if (!drag) return;
    const { t, s } = drag;
    if (tool === "move") {
      let x = s.x + e.clientX - drag.x0, y = s.y - (e.clientY - drag.y0);
      if (snap.move) { x = Math.round(x / 10) * 10; y = Math.round(y / 10) * 10; }
      t.x = Math.round(x); t.y = Math.round(y);
    } else if (tool === "rotate") {
      let d = s.rz + (Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) - drag.ang0) * 180 / Math.PI;
      if (snap.rot) d = Math.round(d / 10) * 10;
      t.rz = Math.round((((d + 180) % 360) + 360) % 360 - 180);
    } else if (tool === "scale") {
      let k = Math.min(4, Math.max(0.25, s.sx * Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) / drag.d0));
      k = snap.scale ? Math.max(0.25, Math.round(k * 4) / 4) : Math.round(k * 100) / 100;
      t.sx = t.sy = k;
    }
    apply();
    $(".hint", view)?.classList.add("gone");
  });
  const drop = () => { if (drag) { drag.a.classList.remove("dragging"); drag = null; } };
  view.addEventListener("pointerup", drop); view.addEventListener("pointercancel", drop);
  view.addEventListener("dblclick", e => { if (e.target.closest(".actor.movable")) resetT(); });
  // 메인의 작업 선반: 누르면 고르고, 두 번 누르면 연다
  view.addEventListener("click", e => { const b = e.target.closest(".shelf button"); if (b) select(b.dataset.id, "user", true); });
  view.addEventListener("dblclick", e => { const b = e.target.closest(".shelf button"); if (b) openWork(byId(b.dataset.id).w); });

  // ----- 고른 것 보여 주기 -----
  function show(it) {
    view.classList.remove("mode-top", "mode-about", "mode-contact", "mode-work");
    view.classList.add(`mode-${it.w ? "work" : it.id}`);
    view.classList.toggle("hide-actor", hidden.has(it.id));
    const w = it.w;
    dsel.textContent = it.label; dtype.textContent = it.type;
    $(".d-ic").className = `d-ic k-${it.w ? (ueOf(it.w) ? "ue" : "etc") : it.id}`;
    if (it.id === "top") {
      bgImg.src = talkLines[Math.max(0, said - 1)]?.[1] || talkLines[0][1];
      stage.innerHTML = `
        <div class="actor movable"><span class="tag">텍스트 렌더 액터</span><h1 class="actor-name">${esc(ME.name)}</h1><p>${esc(ME.role)}</p>${gizmo}</div>
        <div class="shelf-box"><p class="shelf-cap">작업 ${N}개<span>누르면 크게 보고, 두 번 누르면 엽니다</span></p>
          <ul class="shelf">${WORKS.map((o, k) => `<li class="${ueOf(o) ? "ue" : "etc"}"><button type="button" data-id="${o.id}"><span class="thumb"><img src="${o.hero}" alt="" decoding="async"></span><span class="nm">${esc(o.title)}</span><small>${pad(k + 1)} · ${esc(o.kind)}</small></button></li>`).join("")}</ul></div>
        ${firstVisit ? `<p class="hint first">처음이세요? 아래 작업을 눌러 보세요</p>` : `<p class="hint">이름을 끌어 보세요 · <kbd>W</kbd>이동 <kbd>E</kbd>회전 <kbd>R</kbd>스케일</p>`}`;
      if (firstVisit) { firstVisit = false; store("seen", "1"); setTimeout(() => $(".hint.first", view)?.classList.add("gone"), 6000); }
      props.innerHTML = group("기본", rows([["이름", esc(ME.name)], ["역할", esc(ME.role)], ["학교", esc(ME.school)]]))
        + group("Unreal Engine", rows([["엔진", "Unreal Engine", "eng"], ["기술", chips(ME.unreal)], ["작업", `${N}개 중 <b class="blue">${ueCount}개</b>`]]))
        + group("작업", rows([["분야", chips(kinds)], ["연도", `${Math.min(...years)}–${Math.max(...years)}`]]))
        + transformGroup();
    } else if (it.id === "about") {
      bgImg.src = "assets/rhythm-game/sketch.webp";
      stage.innerHTML = `
        <article class="sheet"><span class="tag">문서</span>
          <h1>소개</h1>
          <p class="lead">${esc(ME.intro)}</p>
          <p>${esc(ME.about)}</p>
          <h2>이력</h2>
          <ul class="history">${ME.history.map(([y, t]) => `<li><b>${esc(y)}</b><span>${esc(t)}</span></li>`).join("")}
            <li><b>학교</b><span>${esc(ME.school)}</span></li></ul>
        </article>`;
      props.innerHTML = group("Unreal Engine", rows([["엔진", "Unreal Engine", "eng"], ["기술", chips(ME.unreal)]]))
        + group("도구", rows(ME.tools.map(([k, v]) => [k, esc(v)])))
        + group("숫자", `<ul class="stats"><li><b>${N}</b><span>작업</span></li><li class="blue"><b>${ueCount}</b><span>Unreal Engine</span></li><li><b>${kinds.length}</b><span>분야</span></li></ul>`);
    } else if (it.id === "contact") {
      bgImg.src = "assets/subway-mapping/final.webp";
      stage.innerHTML = `
        <div class="actor movable mail"><span class="tag">메일</span><h1 class="actor-mail"><a href="mailto:${ME.email}">${ME.email}</a></h1>
          <p>${esc(ME.role)} · ${esc(ME.school)}</p>
          <div class="acts"><a class="btn primary" href="mailto:${ME.email}">메일 보내기</a><button class="btn copy" type="button">주소 복사</button></div>${gizmo}</div>`;
      $(".copy", stage).addEventListener("click", copyMail);
      props.innerHTML = group("연락", rows([["메일", `<a class="link" href="mailto:${ME.email}">${ME.email}</a>`], ["역할", esc(ME.role)], ["학교", esc(ME.school)]]))
        + group("작업 바로 가기", `<ul class="quick">${WORKS.map((o, i) => `<li><a href="${workURL(o)}"><span>${pad(i + 1)}</span>${esc(o.title)}</a></li>`).join("")}</ul>`)
        + transformGroup();
    } else {
      lastWork = it.i;
      const shots = shotsOf(w), video = w.video && !REDUCED;
      bgImg.src = w.hero;
      stage.innerHTML = `
        <a class="shot" href="${workURL(w)}" tabindex="-1" aria-hidden="true">${video
          ? `<video class="shot-img" src="${w.video}" poster="${w.hero}" muted loop playsinline autoplay></video>`
          : `<img class="shot-img" src="${w.hero}" alt="" decoding="async">`}</a>
        <div class="actor label"><span class="tag">${pad(it.i + 1)} · ${esc(w.kind)} · ${w.year}</span><h1 class="actor-work">${esc(w.title)}</h1><p>${esc(w.tagline)}</p></div>
        ${shots.length > 1 ? `<div class="thumbs">${shots.map(([p, t], k) => `<button type="button"${k ? "" : ' aria-current="true"'} aria-label="${esc(t)} 보기"><img src="${p}" alt="" decoding="async"></button>`).join("")}</div>` : ""}`;
      $$(".thumbs button", stage).forEach((b, k) => b.addEventListener("click", () => {
        $(".shot", stage).innerHTML = `<img class="shot-img" src="${shots[k][0]}" alt="" decoding="async">`;
        bgImg.src = shots[k][0];
        $$(".thumbs button", stage).forEach((o, j) => o.setAttribute("aria-current", j === k));
        sfx.move();
      }));
      props.innerHTML = workGroups(w)
        + group("숫자", `<ul class="stats two">${w.numbers.map(scoreHTML).join("")}</ul>`)
        + `<a class="btn primary wide-btn" href="${workURL(w)}">자세히 보기 <kbd>Enter</kbd></a>`
        + (w.link ? `<a class="btn wide-btn" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : "");
    }
    $$("a[href^='work.html'], .shot", app).forEach(a => a.addEventListener("click", () => sfx.open()));
    // 디테일 분류 칩: 전부 또는 한 묶음만
    $(".d-chips").innerHTML = ["전부", ...$$("details", props).map(d => d.dataset.cat)].map((c, k) => `<button type="button" aria-pressed="${!k}">${esc(c)}</button>`).join("");
    $(".d-find").value = "";
    if (!T[it.id]) coords.textContent = "X 0 · Y 0";
    apply();
  }
  $(".d-chips").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    $$(".d-chips button").forEach(o => o.setAttribute("aria-pressed", o === b));
    $$("details", props).forEach(d => { d.hidden = b.textContent !== "전부" && d.dataset.cat !== b.textContent; });
  });
  $(".d-find").addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    $$("details", props).forEach(d => {
      const rs = $$(".rows > div", d);
      rs.forEach(r => { r.hidden = q && !r.textContent.toLowerCase().includes(q); });
      d.hidden = q && !(rs.some(r => !r.hidden) || d.dataset.cat.toLowerCase().includes(q));
    });
  });

  function select(id, how, fromCb) {
    if (id === "works") id = WORKS[lastWork].id;
    const it = byId(id);
    if (!it || it === cur) return;
    cur = it;
    $$("a[data-id]", tree).forEach(a => { const on = a.dataset.id === it.id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    $$(".cb-grid button").forEach(b => b.classList.toggle("on", b.dataset.id === it.id));
    // 고른 줄·타일이 목록 밖이면 그 패널 안에서만 굴려 보이게 한다
    if (wide.matches) for (const el of [$(`a[data-id="${it.id}"]`, tree), $(`.cb-grid button[data-id="${it.id}"]`)]) {
      const box = el?.closest(".tree, .cb-grid");
      if (!box || el.closest("[hidden]")) continue;
      const r = el.getBoundingClientRect(), br = box.getBoundingClientRect();
      if (r.top < br.top) box.scrollTop -= br.top - r.top + 4;
      else if (r.bottom > br.bottom) box.scrollTop += r.bottom - br.bottom + 4;
    }
    if (it.w && !$(".folder", tree).classList.contains("open")) $(".fold", tree).click();
    show(it);
    if (how === "user") {
      sfx.move();
      log("sel", it.w ? `${it.label} — ${it.w.kind}, ${it.w.year}` : it.label);
      history.replaceState(null, "", "#" + it.id);
      if (!wide.matches && !fromCb) view.scrollIntoView({ block: "start" });
    }
  }
  const step = d => { const k = items.indexOf(cur) + d; select(items[(k + items.length) % items.length].id, "user"); };
  const curWork = () => cur?.w || WORKS[lastWork];
  function openWork(w = curWork()) { sfx.open(); location.href = workURL(w); }
  function copyMail() { copy(ME.email, "메일 주소를 복사했습니다").then(ok => { if (ok) log("sys", `메일 주소를 복사했습니다: ${ME.email}`); const b = $(".copy", stage); if (b) b.textContent = ok ? "복사했습니다" : "복사하지 못했습니다"; }); sfx.move(); }
  // 목록·탭을 누르면 주소 뒤(#)만 바꾸고 고른다(뒤로 가기 기록을 쌓지 않는다)
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains("skip")) return;
    const id = a.hash.slice(1);
    if (id !== "works" && !byId(id)) return;
    e.preventDefault(); select(id, "user");
  });
  addEventListener("hashchange", () => select(location.hash.slice(1) || "top", "user"));

  // ----- 툴바 -----
  $(".save").addEventListener("click", copyLink);
  menuButton($(".tb.add"), () => WORKS.map((w, i) => [w.title, () => select(w.id, "user"), { key: String(i + 1) }]));
  $(".play").addEventListener("click", () => openWork());
  $(".skip-next").addEventListener("click", () => { const k = cur?.w ? cur.i + 1 : lastWork; select(WORKS[k % N].id, "user"); });
  $(".stop").addEventListener("click", () => { sfx.back(); select("top", "user"); });

  // ----- 상태바 -----
  const syncSb = () => {
    $(".sb.drawer").setAttribute("aria-pressed", !app.classList.contains("no-cb"));
    $(".sb.outlog").setAttribute("aria-pressed", !app.classList.contains("no-log"));
  };
  const toggleCb = () => { app.classList.toggle("no-cb"); syncSb(); };
  const toggleLog = () => { app.classList.toggle("no-log"); syncSb(); };
  $(".sb.drawer").addEventListener("click", toggleCb);
  app.classList.toggle("no-cb", wide.matches); syncSb();
  $(".sb.outlog").addEventListener("click", toggleLog);

  // ----- 메뉴바 -----
  menubar([
    ["파일", () => [["메인 레벨 열기", () => select("top", "user"), { key: "Esc" }], ["고른 작업 열기", () => openWork(), { key: "Enter" }], "-", ["지금 화면 링크 복사", copyLink, { key: "Ctrl+S" }], ["메일 보내기", () => { location.href = `mailto:${ME.email}`; }], ["메일 주소 복사", copyMail]]],
    ["편집", () => [["트랜스폼 되돌리기", resetT, { key: "Ctrl+Z", off: () => !T[cur?.id] }], "-", ...prefItems()]],
    ["창", () => [paneItem(app, "아웃라이너", "no-out"), paneItem(app, "디테일", "no-det"), ["콘텐츠 브라우저", toggleCb, { check: () => !app.classList.contains("no-cb"), key: "Ctrl+Space" }], ["출력 로그", toggleLog, { check: () => !app.classList.contains("no-log") }], "-", ["뷰포트 최대화", toggleMax, { check: () => app.classList.contains("max") }], ["레이아웃 초기화", resetLayout]]],
    ["툴", () => [["콘솔 커맨드", () => cmd.focus(), { key: "`" }], ["작업 검색", () => { app.classList.remove("no-cb", "max"); syncSb(); $(".cb-find").focus(); }], ["아웃라이너 검색", () => { app.classList.remove("no-out", "max"); $(".o-find").focus(); }]]],
    ["빌드", () => [["자기소개 다시 빌드", replay]]],
    ["선택", () => [["이전 항목", () => step(-1), { key: "↑" }], ["다음 항목", () => step(1), { key: "↓" }], "-", ...WORKS.map((w, i) => [w.title, () => select(w.id, "user"), { key: String(i + 1), check: () => cur?.id === w.id }])]],
    ["액터", () => [...TOOLS.map(([t, k, l]) => [`${l} 도구`, () => setTool(t), { key: k, check: () => tool === t }]), "-", ["트랜스폼 초기화", resetT, { off: () => !T[cur?.id] }]]],
    ["도움말", () => [["조작법", help], "-", ["소개", () => select("about", "user")], ["연락", () => select("contact", "user")]]],
  ]);

  // ----- 출력 로그: 자기소개가 한 줄씩 찍히고, 누르거나 Space로 다음 줄 -----
  let said = 0, typing = null, typedLi = null, auto = 0;
  const next = $(".log-next");
  const TAG = { sel: "선택", sys: "로그", cmd: "Cmd", warn: "경고", help: "도움말" };
  function log(type, text) {
    const li = document.createElement("li");
    li.className = type;
    li.innerHTML = `<b>${TAG[type]}</b><span>${esc(text)}</span>`;
    lines.append(li);
    while (lines.children.length > 60) lines.firstElementChild.remove();
    lines.scrollTop = lines.scrollHeight;
  }
  function finish() {
    clearInterval(typing); typing = null;
    $("span", typedLi).textContent = talkLines[said - 1][0];
    $(".cursor", typedLi)?.remove();
    next.textContent = said >= talkLines.length ? "처음부터" : "다음 줄";
    // 다 찍히면 잠시 뒤 다음 줄을 스스로 이어 간다(누르면 바로). 마지막 줄에서 멈춘다
    clearTimeout(auto);
    if (said < talkLines.length) auto = setTimeout(advance, 2200);
  }
  function advance() {
    clearTimeout(auto);
    if (typing) return finish();
    if (said >= talkLines.length) { said = 0; log("sys", "자기소개를 처음부터 다시 합니다"); }
    const [text, bg] = talkLines[said++];
    if (cur?.id === "top") bgImg.src = bg;
    typedLi = document.createElement("li");
    typedLi.className = "me";
    typedLi.innerHTML = `<b>${pad(said)}</b><span></span><i class="cursor"></i>`;
    lines.append(typedLi); lines.scrollTop = lines.scrollHeight;
    const sp = $("span", typedLi), chars = [...text];
    let n = 0;
    typing = setInterval(() => { sp.textContent += chars[n++]; if (n % 3 === 0) sfx.type(); if (n >= chars.length) finish(); }, 28);
  }
  function replay() {
    clearTimeout(auto); if (typing) finish(); clearTimeout(auto);
    said = 0; log("sys", "자기소개를 다시 빌드합니다"); advance();
  }
  next.addEventListener("click", e => { e.stopPropagation(); advance(); });
  $(".lines").addEventListener("click", e => { if (!e.target.closest("a, button")) advance(); });

  // ----- Cmd: 상태바의 콘솔 커맨드 -----
  const cmd = $(".cmd input"), hist = [];
  let hk = 0;
  const HELP = [
    "open <번호 또는 이름> — 작업 고르기 (예: open 3, open 혼재)",
    "play — 고른 작업 열기",
    "top · about · contact — 메인 · 소개 · 연락",
    "mail — 메일 쓰기",
    "stat fps — 프레임 표시 켜고 끄기",
    "show grid — 그리드 켜고 끄기",
    "clear — 로그 지우기",
  ];
  function help() { HELP.forEach(h => log("help", h)); say("출력 로그에 조작법을 적었습니다"); app.classList.remove("no-log"); syncSb(); }
  function find(q) {
    if (/^\d+$/.test(q)) return WORKS[+q - 1] && byId(WORKS[+q - 1].id);
    return byId(q) || items.find(it => it.label.toLowerCase().includes(q));
  }
  function run(v) {
    log("cmd", v);
    const [c, ...rest] = v.split(/\s+/), k = c.toLowerCase(), arg = rest.join(" ").toLowerCase();
    const go = id => select(id, "user");
    if (k === "help" || k === "도움말" || k === "?") help();
    else if (k === "open" || k === "열기") { const it = arg && find(arg); it ? go(it.id) : log("warn", `찾지 못했습니다: ${arg || "(빈칸)"} · 1–${N} 또는 작업 이름`); }
    else if (k === "play" || k === "플레이") openWork();
    else if (k === "top" || k === "메인") go("top");
    else if (k === "about" || k === "소개") go("about");
    else if (k === "contact" || k === "연락") go("contact");
    else if (k === "mail" || k === "메일") location.href = `mailto:${ME.email}`;
    else if (k === "stat" && arg === "fps") toggleFps();
    else if (k === "show" && arg === "grid") toggleGrid();
    else if (k === "clear" || k === "cls") lines.innerHTML = "";
    else log("warn", `알 수 없는 커맨드: ${c} · help를 입력해 보세요`);
  }
  cmd.addEventListener("keydown", e => {
    if (e.key === "Enter") { const v = cmd.value.trim(); if (!v) return; hist.push(v); hk = hist.length; cmd.value = ""; run(v); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hk > 0) cmd.value = hist[--hk]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hk = Math.min(hist.length, hk + 1); cmd.value = hist[hk] || ""; }
    else if (e.key === "Escape") cmd.blur();
  });

  // ----- 키보드 -----
  // ↑↓ 목록 · 1–8 작업 · Enter 열기 · Space 다음 말 · QWER 도구 · G 게임 뷰 · ` Cmd · Ctrl+S 링크 · Ctrl+Z 되돌리기 · Ctrl+Space 드로어 · Esc 처음
  addEventListener("keydown", e => {
    if (typing_(e)) { if (e.key === "Escape") e.target.blur(); return; }
    if (ddOwner) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); copyLink(); return; }
    if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); resetT(); return; }
    if (mod && e.key === " ") { e.preventDefault(); toggleCb(); return; }
    if (e.altKey || mod) return;
    const onControl = e.target.closest?.("a, button, summary");
    const key = e.key.toLowerCase(), t = TOOLS.find(x => x[1].toLowerCase() === key);
    if (e.key === "`") { e.preventDefault(); cmd.focus(); }
    else if (t) setTool(t[0]);
    else if (key === "g") toggleGame();
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && wide.matches && !e.target.closest?.(".cb-grid, .dd")) { e.preventDefault(); step(e.key === "ArrowDown" ? 1 : -1); }
    else if (/^[1-9]$/.test(e.key) && +e.key <= N) select(WORKS[+e.key - 1].id, "user");
    else if (e.key === "Enter" && cur?.w && !onControl) openWork(cur.w);
    else if (e.key === " " && !onControl && wide.matches) { e.preventDefault(); advance(); }
    else if (e.key === "Escape" && cur?.id !== "top") { sfx.back(); select("top", "user"); }
  });

  log("sys", "프로젝트를 열었습니다: 배준상_포트폴리오");
  log("sys", `작업 ${N}개를 불러왔습니다 · Unreal Engine ${ueCount}개 · help를 입력하면 커맨드 목록`);
  select(location.hash.slice(1) || "top", "init");
  if (!cur) select("top", "init");
  setTimeout(advance, 500);
}

// ---------- 작업 상세 ----------
function renderCase() {
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const app = $(".app"), w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N];
  document.title = `${w.title} — ${ME.name}`;
  const media = w.video && !REDUCED
    ? `<video class="hero-media" src="${w.video}" poster="${w.hero}" muted loop playsinline autoplay aria-label="${esc(w.title)} 완성 영상"></video>`
    : `<img class="hero-media" src="${w.hero}" alt="${esc(w.title)} 대표 화면">`;
  const secs = [["overview", "개요"], ["flow", "문제에서 결과까지"], ["numbers", "숫자"], ["log", "제작 기록"], ...(w.shots.length ? [["shots", "그 밖의 기록"]] : []), ["next", "다음 작업"]];
  const back = () => { sfx.back(); location.href = `index.html#${w.id}`; };
  const go = o => { sfx.open(); location.href = workURL(o); };

  // 문서 탭: 메인 레벨 | 이 작업(×를 누르면 닫고 레벨로)
  const tab = $(".dt.asset");
  tab.href = workURL(w); $(".dt-name", tab).textContent = w.title;
  tab.classList.add(ueOf(w) ? "ue" : "etc");
  $(".dt.level").href = `index.html#${w.id}`;
  $(".dt-x", tab).addEventListener("click", e => { e.preventDefault(); back(); });

  $(".toc").innerHTML = secs.map(([k, t]) => `<li class="sub"><a href="#sec-${k}" data-id="sec-${k}"><i></i><span>${t}</span></a></li>`
    + (k === "log" ? w.log.map(([s], n) => `<li class="step"><a href="#step-${n + 1}" data-id="step-${n + 1}"><i></i><span>${pad(n + 1)} ${esc(s)}</span></a></li>`).join("") : "")).join("");
  $(".cnt").textContent = `${N}개`;
  $(".works-list").innerHTML = WORKS.map((o, k) => `<li class="work${ueOf(o) ? " ue" : ""}"><a href="${workURL(o)}"${k === i ? ' aria-current="page" class="on"' : ""}><i></i><span>${esc(o.title)}</span><small>${esc(o.kind)}</small></a></li>`).join("");

  $("#doc").innerHTML = `
    <div class="crumbs"><a class="back" href="index.html#${w.id}">메인 레벨</a><span>콘텐츠 › 작업 › ${esc(w.kind)} › <b>${esc(w.title)}</b></span></div>
    <section class="hero-view">
      ${media}<div class="grid" aria-hidden="true"></div>
      <div class="actor label"><span class="tag">${pad(i + 1)} · ${esc(w.kind)} · ${w.year}</span>
        <h1 class="actor-work">${w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">` : esc(w.title)}</h1><p>${esc(w.tagline)}</p></div>
    </section>
    <section class="block" id="sec-overview"><h2>개요</h2><p class="overview">${esc(w.overview)}</p>
      ${w.assumption ? `<p class="assume"><b>가정</b>${esc(w.assumption)}</p>` : ""}</section>
    <section class="block" id="sec-flow"><h2>문제에서 결과까지</h2>
      <ol class="flow">
        <li class="f-problem"><h3>문제</h3><p>${esc(w.problem)}</p></li>
        <li class="f-process"><h3>과정</h3><p>${esc(w.process)}</p></li>
        <li class="f-result"><h3>결과</h3><p>${esc(w.result)}</p>
          ${w.link ? `<a class="btn go" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : ""}</li>
      </ol></section>
    <section class="block" id="sec-numbers"><h2>숫자</h2><ul class="stats board">${w.numbers.map(scoreHTML).join("")}</ul></section>
    <section class="block" id="sec-log"><h2>제작 기록</h2>
      <ol class="steps">${w.log.map(([t, d, img], k) => `<li id="step-${k + 1}"${img ? "" : ' class="text-only"'}>
        <div class="step-text"><span class="tag">${pad(k + 1)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>
        ${img ? `<a class="step-img" href="${img}" target="_blank" rel="noopener" aria-label="${esc(t)} 그림 원본 보기 (새 탭)"><img src="${img}" alt="${esc(w.title)}: ${esc(t)}" loading="lazy" decoding="async"></a>` : ""}
      </li>`).join("")}</ol></section>
    ${w.shots.length ? `<section class="block" id="sec-shots"><h2>그 밖의 기록</h2><div class="shots">${w.shots.map(([s, cap]) =>
      `<figure><a href="${s}" target="_blank" rel="noopener" aria-label="${esc(cap)} 원본 보기 (새 탭)"><img src="${s}" alt="${esc(w.title)}: ${esc(cap)}" loading="lazy" decoding="async"></a><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div></section>` : ""}
    <section class="block" id="sec-next"><h2>다음 작업</h2>
      <a class="next" href="${workURL(nx)}" aria-label="다음 작업 ${esc(nx.title)}">
        <img src="${nx.hero}" alt="" loading="lazy" decoding="async"><span class="next-text"><span class="tag">${pad((i + 1) % N + 1)} · ${esc(nx.kind)}</span><b>${esc(nx.title)}</b><span>${esc(nx.tagline)}</span></span></a></section>`;

  $(".dsel").textContent = w.title; $(".d-type").textContent = w.kind;
  $(".d-ic").className = `d-ic k-${ueOf(w) ? "ue" : "etc"}`;
  $(".props").innerHTML = workGroups(w)
    + (w.link ? `<a class="btn primary wide-btn" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : "")
    + `<div class="pager"><a class="btn" href="${workURL(pv)}"><kbd>←</kbd>이전 작업</a><a class="btn" href="${workURL(nx)}">다음 작업<kbd>→</kbd></a></div>`;
  $(".status").innerHTML = `<span><kbd>Esc</kbd>메인 레벨</span><span><kbd>←</kbd><kbd>→</kbd>이전·다음 작업</span><span class="pos"></span><span class="sb-msg" aria-live="polite"></span><span class="copy-r">© ${new Date().getFullYear()} ${esc(ME.name)}</span>`;

  menubar([
    ["파일", () => [["메인 레벨로", back, { key: "Esc" }], ["지금 화면 링크 복사", copyLink, { key: "Ctrl+S" }], ["메일 보내기", () => { location.href = `mailto:${ME.email}`; }]]],
    ["편집", prefItems],
    ["에셋", () => [["콘텐츠 브라우저에서 찾기", back], w.link && [`${w.link[0]} 열기`, () => open(w.link[1], "_blank", "noopener")], "-", ["이전 작업", () => go(pv), { key: "←" }], ["다음 작업", () => go(nx), { key: "→" }]]],
    ["창", () => [paneItem(app, "목차", "no-out"), paneItem(app, "디테일", "no-det")]],
    ["도움말", () => [["조작법", () => say("Esc 메인 레벨 · ←→ 이전·다음 작업 · 목차를 누르면 그 자리로")]]],
  ]);

  // 목차: 지금 읽는 곳을 표시한다
  const doc = $("#doc"), toc = $$(".toc a"), pos = $(".status .pos");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sid = e.target.id;
    toc.forEach(a => a.classList.toggle("on", a.dataset.id === sid || (sid.startsWith("step-") && a.dataset.id === "sec-log")));
    pos.textContent = sid.startsWith("step-") ? `제작 기록 ${sid.slice(5)} / ${w.log.length}` : "";
  }), { root: wide.matches ? doc : null, rootMargin: "-30% 0px -60% 0px" });
  $$(".block, .steps > li", doc).forEach(s => io.observe(s));
  $$("a[href^='work.html']").forEach(a => a.addEventListener("click", () => sfx.open()));
  addEventListener("keydown", e => {
    if (e.altKey || typing_(e) || ddOwner) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); copyLink(); return; }
    if (e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") back();
    else if (e.key === "ArrowRight") go(nx);
    else if (e.key === "ArrowLeft") go(pv);
  });
}

motionToggle();
drawSound();
({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
