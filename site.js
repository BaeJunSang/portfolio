// site.js — Unreal 에디터처럼 생긴 홈(아웃라이너 · 뷰포트 · 디테일 · 출력 로그)과 같은 틀의 작업 상세.
// 홈: 왼쪽 아웃라이너에서 고르면(마우스, ↑↓, 숫자) 가운데 뷰포트와 오른쪽 디테일이 바뀐다. 자기소개는 아래 로그에 한 줄씩 찍힌다.
// 작업 상세: 왼쪽 목차, 가운데 문서, 오른쪽 디테일. ESC로 목록에 돌아가고 ←→로 넘긴다.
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

// ---------- 움직임·소리 ----------
// 기기의 '동작 줄이기'를 켠 방문자에게는 배경이 마우스를 따라 움직이는 것과 영상 자동 재생만 끈다.
// 고르기, 끌기, 글자 찍힘, 마우스 반응은 그대로 둔다. "움직임 켜기"를 누르면 이 브라우저에서는 다 보여 준다.
const SYS_REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const REDUCED = SYS_REDUCED && store("motion") !== "on";
function motionToggle() {
  const b = $("button.motion");
  if (!b || !SYS_REDUCED) return;
  b.hidden = false;
  b.textContent = REDUCED ? "움직임 켜기" : "움직임 끄기";
  b.addEventListener("click", () => { store("motion", REDUCED ? "on" : null); location.reload(); });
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
function soundToggle() {
  const b = $("button.sound");
  if (!b) return;
  const draw = () => { b.setAttribute("aria-label", soundOn ? "효과음 끄기" : "효과음 켜기"); b.title = b.getAttribute("aria-label"); b.setAttribute("aria-pressed", soundOn); };
  b.addEventListener("click", () => { soundOn = !soundOn; store("sound", soundOn ? "on" : null); draw(); sfx.open(); });
  draw();
}

// ---------- 함께 쓰는 조각 ----------
// 디테일 칸: 접고 펼 수 있는 묶음과 이름 · 값 줄
const group = (title, body) => `<details open><summary>${title}</summary>${body}</details>`;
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
const gizmo = `<span class="gizmo" aria-hidden="true"><i class="gx"></i><i class="gy"></i><i class="gz"></i></span>`;

// ---------- 홈 ----------
function renderHome() {
  const tree = $(".tree"), view = $("#view"), props = $(".props"), dsel = $(".dsel"), lines = $(".lines");
  const items = [
    { id: "top", label: ME.name, kind: "사람", cls: "root" },
    { id: "about", label: "소개", kind: "문서", cls: "sub" },
    { id: "contact", label: "연락", kind: "메일", cls: "sub" },
    ...WORKS.map((w, i) => ({ id: w.id, label: w.title, kind: w.kind, cls: "work" + (ueOf(w) ? " ue" : ""), w, i })),
  ];
  const item = it => `<li class="${it.cls}"><a href="#${it.id}" data-id="${it.id}"><i></i><span>${esc(it.label)}</span><small>${esc(it.kind)}</small></a></li>`;
  $(".cnt").textContent = `${items.length}개`;
  tree.innerHTML = items.slice(0, 3).map(item).join("")
    + `<li class="folder"><span><i></i>작업<small>${N}개</small></span></li>` + items.slice(3).map(item).join("");

  view.innerHTML = `
    <div class="layer bg" aria-hidden="true"><img class="bg-img" alt=""></div>
    <div class="layer grid" aria-hidden="true"></div>
    <div class="vhud" aria-hidden="true"><span>원근</span><span>조명 켬</span><span class="vh-mode"></span></div>
    <div class="stage"></div>
    <p class="coords" aria-hidden="true">X 0 · Y 0</p>`;
  const stage = $(".stage", view), bgImg = $(".bg-img", view), coords = $(".coords", view);

  // 뷰포트: 마우스를 따라 배경이 살짝 움직이고, 좌표가 바뀐다
  view.addEventListener("pointermove", e => {
    const r = view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    if (!REDUCED) { $(".bg", view).style.translate = `${-x * 22}px ${-y * 22}px`; $(".grid", view).style.translate = `${-x * 44}px ${-y * 44}px`; }
    if (!drag) coords.textContent = `X ${Math.round(e.clientX - r.left)} · Y ${Math.round(e.clientY - r.top)}`;
  });
  // 액터(이름·메일)를 끌어서 옮긴다. 두 번 누르면 제자리
  let drag = null;
  view.addEventListener("pointerdown", e => {
    const a = e.target.closest(".actor.movable");
    if (!a || e.target.closest("a, button")) return;
    drag = { a, x: e.clientX - (+a.dataset.dx || 0), y: e.clientY - (+a.dataset.dy || 0) };
    a.setPointerCapture(e.pointerId); a.classList.add("dragging");
  });
  view.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = Math.round(e.clientX - drag.x), dy = Math.round(e.clientY - drag.y);
    Object.assign(drag.a.dataset, { dx, dy });
    drag.a.style.setProperty("--dx", dx + "px"); drag.a.style.setProperty("--dy", dy + "px");
    coords.textContent = `이동 X ${dx} · Y ${-dy}`;
    $(".hint", view)?.classList.add("gone");
  });
  const drop = () => { if (drag) { drag.a.classList.remove("dragging"); drag = null; } };
  view.addEventListener("pointerup", drop); view.addEventListener("pointercancel", drop);
  view.addEventListener("dblclick", e => { const a = e.target.closest(".actor.movable"); if (a) { a.dataset.dx = a.dataset.dy = 0; a.style.removeProperty("--dx"); a.style.removeProperty("--dy"); } });

  let cur = null, lastWork = 0;
  function show(it) {
    view.className = `view mode-${it.w ? "work" : it.id}`;
    $(".vh-mode", view).textContent = it.w ? "그림 보기" : it.id === "about" ? "문서 보기" : "레벨 보기";
    const w = it.w;
    if (it.id === "top") {
      bgImg.src = talkLines[Math.max(0, said - 1)]?.[1] || talkLines[0][1];
      stage.innerHTML = `
        <div class="actor movable"><span class="tag">액터</span><h1 class="actor-name">${esc(ME.name)}</h1><p>${esc(ME.role)}</p>${gizmo}</div>
        <p class="hint">이름을 끌어서 옮겨 보세요 · 아웃라이너에서 작업을 고르세요</p>`;
      dsel.textContent = ME.name;
      props.innerHTML = group("기본", rows([["이름", esc(ME.name)], ["역할", esc(ME.role)], ["학교", esc(ME.school)]]))
        + group("Unreal Engine", rows([["엔진", "Unreal Engine", "eng"], ["기술", chips(ME.unreal)], ["작업", `${N}개 중 <b class="blue">${ueCount}개</b>`]]))
        + group("작업", rows([["분야", chips(kinds)], ["연도", `${Math.min(...years)}–${Math.max(...years)}`]]))
        + `<a class="btn primary wide-btn" href="#works">작업 보기</a>`;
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
      dsel.textContent = "소개";
      props.innerHTML = group("Unreal Engine", rows([["엔진", "Unreal Engine", "eng"], ["기술", chips(ME.unreal)]]))
        + group("도구", rows(ME.tools.map(([k, v]) => [k, esc(v)])))
        + group("숫자", `<ul class="stats"><li><b>${N}</b><span>작업</span></li><li class="blue"><b>${ueCount}</b><span>Unreal Engine</span></li><li><b>${kinds.length}</b><span>분야</span></li></ul>`);
    } else if (it.id === "contact") {
      bgImg.src = "assets/subway-mapping/final.webp";
      stage.innerHTML = `
        <div class="actor movable mail"><span class="tag">메일</span><h1 class="actor-mail"><a href="mailto:${ME.email}">${ME.email}</a></h1>
          <p>${esc(ME.role)} · ${esc(ME.school)}</p>
          <div class="acts"><a class="btn primary" href="mailto:${ME.email}">메일 보내기</a><button class="btn copy" type="button">주소 복사</button></div>${gizmo}</div>`;
      $(".copy", stage).addEventListener("click", async e => {
        try { await navigator.clipboard.writeText(ME.email); e.target.textContent = "복사했습니다"; log("sys", `메일 주소를 복사했습니다: ${ME.email}`); }
        catch { e.target.textContent = "복사하지 못했습니다"; }
        sfx.move();
      });
      dsel.textContent = "연락";
      props.innerHTML = group("연락", rows([["메일", `<a class="link" href="mailto:${ME.email}">${ME.email}</a>`], ["역할", esc(ME.role)], ["학교", esc(ME.school)]]))
        + group("작업 바로 가기", `<ul class="quick">${WORKS.map((w, i) => `<li><a href="${workURL(w)}"><span>${pad(i + 1)}</span>${esc(w.title)}</a></li>`).join("")}</ul>`);
    } else {
      lastWork = it.i;
      const shots = shotsOf(w), video = w.video && !REDUCED;
      bgImg.src = w.hero;
      stage.innerHTML = `
        <a class="shot" href="${workURL(w)}" tabindex="-1" aria-hidden="true">${video
          ? `<video class="shot-img" src="${w.video}" poster="${w.hero}" muted loop playsinline autoplay></video>`
          : `<img class="shot-img" src="${w.hero}" alt="" decoding="async">`}</a>
        <div class="actor label"><span class="tag">${pad(it.i + 1)} · ${esc(w.kind)} · ${w.year}</span><h1 class="actor-work">${esc(w.title)}</h1><p>${esc(w.tagline)}</p>${gizmo}</div>
        ${shots.length > 1 ? `<div class="thumbs">${shots.map(([p, t], k) => `<button type="button"${k ? "" : ' aria-current="true"'} aria-label="${esc(t)} 보기"><img src="${p}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>` : ""}`;
      $$(".thumbs button", stage).forEach((b, k) => b.addEventListener("click", () => {
        const holder = $(".shot", stage);
        holder.innerHTML = `<img class="shot-img" src="${shots[k][0]}" alt="" decoding="async">`;
        bgImg.src = shots[k][0];
        $$(".thumbs button", stage).forEach((o, j) => o.setAttribute("aria-current", j === k));
        sfx.move();
      }));
      dsel.textContent = w.title;
      const ue = ueOf(w), rest = w.tools.filter(t => t !== ue);
      props.innerHTML = group("기본", rows([ue && ["엔진", esc(ue), "eng"], ["분야", esc(w.kind)], ["연도", w.year]]))
        + group("만든 방식", rows([["역할", esc(w.role)], ["팀", esc(w.team)], ["기간", esc(w.period)], ["클라이언트", esc(w.client)], rest.length && ["도구", chips(rest)]]))
        + group("숫자", `<ul class="stats two">${w.numbers.map(scoreHTML).join("")}</ul>`)
        + `<a class="btn primary wide-btn" href="${workURL(w)}">자세히 보기 <kbd>Enter</kbd></a>`
        + (w.link ? `<a class="btn wide-btn" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : "");
    }
    $$("a[href^='work.html'], .shot", view.parentNode).forEach(a => a.addEventListener("click", () => sfx.open()));
  }

  function select(id, how) {
    if (id === "works") id = WORKS[lastWork].id;
    const it = items.find(x => x.id === id);
    if (!it || it === cur) return;
    cur = it;
    $$("a", tree).forEach(a => { const on = a.dataset.id === it.id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    const tab = it.w ? "works" : it.id;
    $$(".tabs a").forEach(a => a.classList.toggle("on", a.hash === "#" + tab));
    show(it);
    if (how === "user") {
      sfx.move();
      log("sel", it.w ? `${it.label} — ${it.w.kind}, ${it.w.year}` : it.label);
      history.replaceState(null, "", "#" + it.id);
      if (!wide.matches) view.scrollIntoView({ block: "start" });
    }
  }
  // 목록·메뉴를 누르면 주소 뒤(#)만 바꾸고 고른다(뒤로 가기 기록을 쌓지 않는다)
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains("skip")) return;
    const id = a.hash.slice(1);
    if (id !== "works" && !items.some(x => x.id === id)) return;
    e.preventDefault(); select(id, "user");
  });
  addEventListener("hashchange", () => select(location.hash.slice(1) || "top", "user"));

  // 출력 로그: 자기소개가 한 줄씩 찍히고, 누르거나 Space로 다음 줄
  let said = 0, typing = null, typedLi = null, auto = 0;
  const next = $(".log-next");
  function log(type, text) {
    const li = document.createElement("li");
    li.className = type;
    li.innerHTML = `<b>${type === "sel" ? "선택" : "로그"}</b><span>${esc(text)}</span>`;
    lines.append(li);
    while (lines.children.length > 40) lines.firstElementChild.remove();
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
  next.addEventListener("click", e => { e.stopPropagation(); advance(); });
  $(".log").addEventListener("click", e => { if (!e.target.closest("a, button")) advance(); });

  // 키보드: ↑↓ 목록, 1–8 작업, Enter 열기, Space 다음 말
  addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input, textarea, select")) return;
    const onControl = e.target.closest?.("a, button, summary");
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && wide.matches) {
      e.preventDefault();
      const k = items.indexOf(cur) + (e.key === "ArrowDown" ? 1 : -1);
      select(items[(k + items.length) % items.length].id, "user");
    } else if (/^[1-9]$/.test(e.key) && +e.key <= N) select(WORKS[+e.key - 1].id, "user");
    else if (e.key === "Enter" && cur?.w && !onControl) { sfx.open(); location.href = workURL(cur.w); }
    else if (e.key === " " && !onControl && wide.matches) { e.preventDefault(); advance(); }
  });

  log("sys", "프로젝트를 열었습니다: 배준상 포트폴리오");
  log("sys", `작업 ${N}개를 불러왔습니다 · Unreal Engine ${ueCount}개`);
  select(location.hash.slice(1) || "top", "init");
  if (!cur) select("top", "init");
  setTimeout(advance, 500);
}

// ---------- 작업 상세 ----------
function renderCase() {
  const id = new URLSearchParams(location.search).get("id");
  const i = WORKS.findIndex(w => w.id === id);
  if (i < 0) { location.replace("index.html"); return; }
  const w = WORKS[i], nx = WORKS[(i + 1) % N], pv = WORKS[(i - 1 + N) % N], ue = ueOf(w), rest = w.tools.filter(t => t !== ue);
  document.title = `${w.title} — ${ME.name}`;
  const media = w.video && !REDUCED
    ? `<video class="hero-media" src="${w.video}" poster="${w.hero}" muted loop playsinline autoplay aria-label="${esc(w.title)} 완성 영상"></video>`
    : `<img class="hero-media" src="${w.hero}" alt="${esc(w.title)} 대표 화면">`;
  const secs = [["overview", "개요"], ["flow", "문제에서 결과까지"], ["numbers", "숫자"], ["log", "제작 기록"], ...(w.shots.length ? [["shots", "그 밖의 기록"]] : []), ["next", "다음 작업"]];

  $(".toc").innerHTML = secs.map(([k, t]) => `<li class="sub"><a href="#sec-${k}" data-id="sec-${k}"><i></i><span>${t}</span></a></li>`
    + (k === "log" ? w.log.map(([s], n) => `<li class="step"><a href="#step-${n + 1}" data-id="step-${n + 1}"><i></i><span>${pad(n + 1)} ${esc(s)}</span></a></li>`).join("") : "")).join("");
  $(".cnt").textContent = `${N}개`;
  $(".works-list").innerHTML = WORKS.map((o, k) => `<li class="work${ueOf(o) ? " ue" : ""}"><a href="${workURL(o)}"${k === i ? ' aria-current="page" class="on"' : ""}><i></i><span>${esc(o.title)}</span><small>${esc(o.kind)}</small></a></li>`).join("");

  $("#doc").innerHTML = `
    <div class="crumbs"><a class="back" href="index.html#${w.id}">작업 목록</a><span>작업 / ${pad(i + 1)} / ${esc(w.title)}</span></div>
    <section class="hero-view">
      ${media}<div class="grid" aria-hidden="true"></div>
      <div class="actor label"><span class="tag">${pad(i + 1)} · ${esc(w.kind)} · ${w.year}</span>
        <h1 class="actor-work">${w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">` : esc(w.title)}</h1><p>${esc(w.tagline)}</p>${gizmo}</div>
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

  $(".dsel").textContent = w.title;
  $(".props").innerHTML = group("기본", rows([ue && ["엔진", esc(ue), "eng"], ["분야", esc(w.kind)], ["연도", w.year]]))
    + group("만든 방식", rows([["역할", esc(w.role)], ["팀", esc(w.team)], ["기간", esc(w.period)], ["클라이언트", esc(w.client)], rest.length && ["도구", chips(rest)]]))
    + (w.link ? `<a class="btn primary wide-btn" href="${esc(w.link[1])}" target="_blank" rel="noopener">${esc(w.link[0])}</a>` : "")
    + `<div class="pager"><a class="btn" href="${workURL(pv)}"><kbd>←</kbd>이전 작업</a><a class="btn" href="${workURL(nx)}">다음 작업<kbd>→</kbd></a></div>`;
  $(".status").innerHTML = `<span><kbd>ESC</kbd>작업 목록</span><span><kbd>←</kbd><kbd>→</kbd>이전·다음 작업</span><span class="pos"></span><span>© ${new Date().getFullYear()} ${esc(ME.name)}</span>`;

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
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") { sfx.back(); location.href = `index.html#${w.id}`; }
    else if (e.key === "ArrowRight") { sfx.open(); location.href = workURL(nx); }
    else if (e.key === "ArrowLeft") { sfx.open(); location.href = workURL(pv); }
  });
}

motionToggle();
soundToggle();
({ home: renderHome, work: renderCase })[document.body.dataset.page]?.();
