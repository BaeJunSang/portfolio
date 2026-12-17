// 홈 전용 동작. v2.js(스냅 · 차례 등장) 다음에 읽힌다.
// 1 대표작 링크에 마우스나 키보드로 접근할 때 영상 미리보기
// 2 목록에서 작품을 고르고 큰 표지 위로 포인터를 움직이면 영상이 재생된다.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wide = matchMedia('(min-width: 1024px) and (min-height: 601px)');
  const still = () => root.classList.contains('still');
  const play = v => v.play().then(() => {
    if (!v.paused) v.classList.add('playing');
  }, () => {});

  // 표지에서는 캐릭터에만 모션을 준다. 대표작 영상은 가리키거나 키보드로 선택했을 때 재생한다.
  const live = $('.live video');
  const liveLink = live?.closest('a');
  const syncLive = () => {
    if (!liveLink) return;
    if (still() || !liveLink.matches(':hover, :focus-visible')) {
      live.pause();
      return;
    }
    if (!live.getAttribute('src')) live.src = live.dataset.src;
    play(live);
  };
  for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) liveLink?.addEventListener(event, syncLive);

  // ── 2 대표작
  const links = $$('.index .works a');
  const scene = $('#works');
  const preview = $('.stage');
  const cap = $('.stage-cap');
  const stage = new Map($$('.stage-item').map(s => [s.dataset.for, s]));
  let cur = null, worksSeen = false, previewing = false;
  const syncStage = () => {
    stage.forEach((s, id) => {
      const v = $('video', s), on = cur && id === cur.dataset.id;
      s.classList.toggle('on', !!on);
      if (!v) return;
      if (on && worksSeen && wide.matches && !still() && previewing) {
        if (!v.getAttribute('src')) v.src = v.dataset.src;
        play(v);
      } else {
        v.pause();
        v.classList.remove('playing');
      }
    });
  };
  const pick = a => {
    if (a === cur) return;
    cur = a;
    preview.href = a.href;
    preview.setAttribute('aria-label', $('b', a).textContent + ' 상세 보기');
    links.forEach(x => x.classList.toggle('cur', x === a));
    $('.stage-title').textContent = $('b', a).textContent;
    cap.textContent = a.dataset.cap;
    syncStage();
  };
  if (links.length) {
    links.forEach((a, index) => {
      a.addEventListener('pointermove', () => pick(a));
      a.addEventListener('focus', () => pick(a));
      a.addEventListener('keydown', e => {
        if (!worksSeen || !wide.matches || e.ctrlKey || e.metaKey || e.altKey) return;
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        links[(index + step + links.length) % links.length].focus({ preventScroll: true });
      });
    });
    preview.addEventListener('pointermove', () => {
      if (previewing || !worksSeen) return;
      previewing = true;
      syncStage();
    });
    preview.addEventListener('pointerleave', () => { previewing = false; syncStage(); });
    // 상세를 거쳐 목록으로 돌아오면 같은 작품에서 탐색을 이어간다.
    const url = new URL(location.href);
    const from = url.searchParams.get('from');
    const selected = links.find(a => a.dataset.id === from);
    pick(selected || links[0]);
    if (from && url.hash === '#works') {
      url.searchParams.delete('from');
      history.replaceState(history.state, '', url);
      if (selected) addEventListener('pageshow', () => {
        selected.focus({ preventScroll: true });
        if (!wide.matches) selected.scrollIntoView({ block: 'center', behavior: 'instant' });
      }, { once: true });
    }
    new IntersectionObserver(([e]) => { worksSeen = e.intersectionRatio > .5; if (!worksSeen) previewing = false; syncStage(); }, { threshold: [0, .5, 1] }).observe(scene);
    wide.addEventListener('change', syncStage);
  }

  // 모션 끄기/켜기를 누르면 영상 상태를 다시 맞춘다
  $('.motion')?.addEventListener('click', () => setTimeout(() => { syncLive(); syncStage(); }, 0));
})();
