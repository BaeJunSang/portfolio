// v2 장면 동작. 라이브러리 없이 한 파일.
// 1 장면 스냅(데스크톱): CSS 스냅 + 휠 한 번(트랙패드 관성 포함)에 한 장면. 키보드 ↑↓ PageUp/Down Space Home End
// 2 차례 등장: 장면이 90% 이상 자리 잡으면 .on, 20% 밑으로 나가면 지워서 다시 볼 때 또 나온다
// 3 인트로 동선, 대표작 미리보기, 넥서스 세 길 달리기, 증거 자리(스크린샷 없으면 규격표), 전후 비교
// 4 ?guide: 12칸 격자와 수치 표시(여백 · 글자 크기 · 스냅이 멈추기까지 걸린 시간)
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const scenes = $$('.scene');
  const wide = matchMedia('(min-width: 1024px) and (min-height: 601px)');
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

  // ── 모션 끄기: 주인 PC가 '동작 줄이기'를 켜 둬서 기본은 켬(기존 사이트와 같음). 단추로만 끈다
  const motionBtn = $('.motion');
  const setStill = on => {
    root.classList.toggle('still', on);
    if (motionBtn) { motionBtn.setAttribute('aria-pressed', on); motionBtn.textContent = on ? '모션 켜기' : '모션 끄기'; }
  };
  const saved = store.get('v2-still');
  setStill(saved === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : saved === '1');
  motionBtn?.addEventListener('click', () => { const on = !root.classList.contains('still'); setStill(on); store.set('v2-still', on ? '1' : '0'); });
  const still = () => root.classList.contains('still');

  // ── 장면 스냅
  const snapOn = () => scenes.length > 1 && wide.matches;   // 장면이 없거나 하나뿐인 페이지(이력서 등)는 스냅도 휠 가로채기도 없다
  const applySnap = () => root.classList.toggle('snap', snapOn());
  applySnap(); wide.addEventListener('change', applySnap);
  const H = () => scenes.length ? scenes[0].getBoundingClientRect().height : innerHeight;
  const cur = () => {
    if (snapOn()) return Math.max(0, Math.min(scenes.length - 1, Math.round(scrollY / H())));
    if (scrollY + innerHeight >= root.scrollHeight - 2) return scenes.length - 1;
    for (let i = scenes.length - 1; i > 0; --i) {
      if (scenes[i].getBoundingClientRect().top <= innerHeight * .32) return i;
    }
    return 0;
  };
  const stats = window.__v2 = { settles: [], steps: 0 };
  let t0 = 0;
  const go = i => {
    const to = Math.max(0, Math.min(i, scenes.length - 1));
    t0 = performance.now(); stats.steps++;
    scrollTo({ top: Math.round(to * H()), behavior: still() ? 'instant' : 'smooth' });
  };
  addEventListener('scrollend', () => { if (t0) { stats.settles.push(Math.round(performance.now() - t0)); t0 = 0; hud(); } });

  let lastWheel = -1e9, lastStep = -1e9, acc = 0, moved = false;
  addEventListener('wheel', e => {
    if (!snapOn() || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    // 160ms 넘게 쉬었거나 방향이 바뀌면 새 손짓으로 본다. 한 손짓은 한 장면만 넘긴다
    if (now - lastWheel > 160 || Math.sign(e.deltaY) !== Math.sign(acc)) { moved = false; acc = 0; }
    lastWheel = now;
    acc += e.deltaY * (e.deltaMode ? 24 : 1);
    if (moved || Math.abs(acc) < 8 || now - lastStep < (still() ? 120 : 560)) return;
    moved = true; lastStep = now;
    go(cur() + Math.sign(acc));
  }, { passive: false });

  addEventListener('keydown', e => {
    if (!snapOn() || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === ' ' && e.target.closest('a, button')) return;
    const c = cur();
    const to = { ArrowDown: c + 1, PageDown: c + 1, ArrowUp: c - 1, PageUp: c - 1, ' ': c + (e.shiftKey ? -1 : 1), Home: 0, End: scenes.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (!e.repeat) go(to);
  });

  const dots = $('.dots');
  scenes.forEach((s, i) => {
    s.tabIndex = -1;
    if (!dots) return;
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.innerHTML = `<span>${String(i + 1).padStart(2, '0')} ${s.dataset.scene}</span>`;
    a.setAttribute('aria-label', s.dataset.scene);
    dots.append(a);
  });

  // 장면을 옮긴 뒤 Tab을 누르면 도착한 장면의 첫 조작으로 이어진다.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const i = scenes.findIndex(s => '#' + s.id === a.hash);
    if (i < 0) return;
    scenes[i].focus({preventScroll:true});
    if (!snapOn()) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    go(i);
  });
  if (scenes.length > 1) {
    const nav = dots ? $$('a', dots) : [];
    let selected = -1;
    function markDot() {
      const current = cur();
      if (current === selected) return;
      selected = current;
      nav.forEach((a, i) => a.setAttribute('aria-current', i === current));
    }
    // 한 번의 스크롤은 방문 기록을 늘리지 않는다. 화면 밖에 남은 초점만 옮긴다.
    function settled() {
      markDot();
      const scene = scenes[selected];
      if (location.hash !== '#' + scene.id && (selected || location.hash))
        history.replaceState(history.state, '', '#' + scene.id);
      const focused = document.activeElement;
      const previous = focused.closest('.scene');
      if (previous && previous !== scene) {
        const rect = focused.getBoundingClientRect();
        if (rect.bottom <= 60 || rect.top >= innerHeight) scene.focus({preventScroll:true});
      }
    }
    let timer;
    addEventListener('scroll', () => {
      markDot();
      if (!('onscrollend' in document)) {
        clearTimeout(timer);
        timer = setTimeout(settled, 160);
      }
    }, { passive:true });
    document.addEventListener('scrollend', settled);
    markDot();
  }

  // ── 차례 등장
  const enter = new Map();       // 장면별로 처음 켜질 때 할 일
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const s = e.target, r = e.intersectionRatio;
      // 스냅이면 90% 자리 잡았을 때. 세로 흐름이면 20%, 또는 화면보다 긴 장면은 머리가 화면 아래 80% 선을 넘었을 때
      const enough = snapOn() ? r >= .9 : (r >= .2 || (e.isIntersecting && e.boundingClientRect.top < innerHeight * .8));
      if (enough && !s.classList.contains('on')) { s.classList.add('on'); enter.get(s)?.(); }
      else if (r < .2 && snapOn()) s.classList.remove('on');
    }
  }, { threshold: [0, .05, .1, .2, .9, 1] });
  scenes.forEach(s => io.observe(s));

  const intro = $('.intro');
  if (intro) {
    requestAnimationFrame(() => intro.classList.add('on'));

    // WebP 내부 애니메이션은 CSS로 멈출 수 없어 원래 정지 그림으로 되돌린다.
    const bindLoop = target => {
      const poster = target.src;
      const sync = () => {
        if (still()) { target.src = poster; return; }
        const w = target.getBoundingClientRect().width;
        const img = new Image();
        img.src = target.dataset.loopSm && (w <= 480 || w * devicePixelRatio <= 880)
          ? target.dataset.loopSm : target.dataset.loop;
        img.decode().then(() => { if (!still()) target.src = img.src; }, () => {});
      };
      motionBtn?.addEventListener('click', sync);
      sync();
    };
    const fall = $('.fall', intro), tumble = $('.tumble', intro);
    if (fall) {
      // 정지 화면과 CSS 부유 모션을 먼저 사용하고, 캐릭터를 직접 조작할 때 루프를 받는다.
      tumble.addEventListener('click', () => bindLoop(fall), {once:true});
    }
    const contact = $('#contact'), wave = $('.wave img');
    if (contact && wave) enter.set(contact, () => {
      enter.delete(contact);
      bindLoop(wave);
    });
    tumble?.addEventListener('click', () => {
      tumble.classList.remove('spin'); void tumble.offsetWidth; tumble.classList.add('spin');
    });
    tumble?.addEventListener('animationend', e => { if (e.animationName === 'tumble-spin') tumble.classList.remove('spin'); });
  }

  // 대표작 목록 동작은 js/home.js가 맡는다

  // ── 넥서스: 세 진입로를 실제 길이 비율대로 달린다(정면 78m가 3초)
  const plan = $('.plan');
  if (plan) {
    const scene = plan.closest('.scene');
    const lanes = Object.fromEntries($$('.lane', plan).map(p => [p.dataset.lane, p]));
    const runners = Object.fromEntries($$('.runner', plan).map(c => [[...c.classList].find(k => lanes[k]), c]));
    const btns = $$('.lanes button[data-lane]', scene);
    let raf = 0;
    const place = (key, k) => {
      const p = lanes[key], pt = p.getPointAtLength(p.getTotalLength() * k);
      runners[key].setAttribute('cx', pt.x); runners[key].setAttribute('cy', pt.y);
    };
    const race = keys => {
      cancelAnimationFrame(raf);
      Object.keys(lanes).forEach(k => {
        lanes[k].classList.toggle('lit', keys.includes(k));
        runners[k].classList.toggle('go', keys.includes(k));
        place(k, 0);
      });
      btns.forEach(b => { $('.arrive', b) && ($('.arrive', b).textContent = ''); if (b.dataset.lane !== 'all') b.setAttribute('aria-pressed', keys.length === 1 && keys[0] === b.dataset.lane); });
      const order = [...keys].sort((a, b) => lanes[a].dataset.m - lanes[b].dataset.m);
      if (still()) {
        keys.forEach(k => place(k, 1));
        order.forEach((k, i) => { const em = $(`[data-lane="${k}"] .arrive`, scene); if (em && keys.length > 1) em.textContent = i + 1; });
        return;
      }
      const start = performance.now() + 200, done = new Set();
      const step = now => {
        for (const k of keys) {
          const dur = 3000 * lanes[k].dataset.m / 78;
          const t = Math.min(1, Math.max(0, (now - start) / dur));
          place(k, t);
          if (t === 1 && !done.has(k)) {
            done.add(k);
            const em = $(`[data-lane="${k}"] .arrive`, scene);
            if (em && keys.length > 1) em.textContent = done.size;
          }
        }
        if (done.size < keys.length) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const all = Object.keys(lanes);
    enter.set(scene, () => setTimeout(() => race(all), still() ? 0 : 700));
    btns.forEach(b => b.addEventListener('click', () => race(b.dataset.lane === 'all' ? all : [b.dataset.lane])));
  }

  // ── 증거 자리: 스크린샷이 없으면 규격표를 보인다. 같은 이름의 파일을 넣으면 그대로 바뀐다
  $$('.ev').forEach(fig => {
    const imgs = $$('img', fig);
    let ok = 0;
    fig.classList.add('empty');
    imgs.forEach(img => {
      img.loading = 'eager';
      const yes = () => { if (++ok === imgs.length) fig.classList.remove('empty'); };
      if (img.complete && img.naturalWidth) yes();
      else img.addEventListener('load', yes, { once: true });
    });
    const range = $('.ba-range', fig);
    range?.addEventListener('input', () => fig.style.setProperty('--p', range.value + '%'));
  });

  // ── ?guide: 격자와 수치
  const guide = new URLSearchParams(location.search).has('guide');
  let hudEl;
  function hud() {
    if (!guide) return;
    hudEl ||= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'hud' }));
    const cs = getComputedStyle(root), px = v => {
      const probe = document.createElement('div'); probe.style.width = `var(${v})`; document.body.append(probe);
      const w = probe.getBoundingClientRect().width; probe.remove(); return Math.round(w * 10) / 10;
    };
    const s = scenes[cur()];
    hudEl.textContent =
      `화면 ${innerWidth}×${innerHeight}  장면 ${cur() + 1}/${scenes.length} ${s?.dataset.scene || ''}\n` +
      `여백 ${px('--gut')}  칸 사이 ${px('--gap')}  u ${px('--u')}\n` +
      `글자 이름 ${px('--t-display')} · 제목 ${px('--t-h')} · 보조 ${px('--t-lead')} · 본문 ${px('--t-body')} · 메타 ${px('--t-meta')}\n` +
      `스냅 ${snapOn() ? '켬' : '끔(좁은 화면)'}  멈추기까지 ${stats.settles.at(-1) ?? '-'}ms`;
  }
  if (guide) { root.classList.add('guide'); hud(); addEventListener('resize', hud); addEventListener('scroll', () => requestAnimationFrame(hud), { passive: true }); }
})();
