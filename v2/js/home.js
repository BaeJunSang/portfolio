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
  const stage = new Map($$('.stage-item').map(s => [s.dataset.preview, s]));
  let cur = null, worksSeen = false, previewing = false;
  const revealPoster = box => {
    const img = $('img[data-src]', box);
    if (!img) return;
    box.dataset.for = box.dataset.preview;
    img.src = img.dataset.src;
    delete img.dataset.src;
  };
  const syncStage = () => {
    stage.forEach((s, id) => {
      const v = $('video', s), on = cur && id === cur.dataset.id;
      s.classList.toggle('on', !!on);
      if (on && worksSeen && wide.matches) revealPoster(s);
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
    const thumbnails = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        revealPoster(entry.target);
        thumbnails.unobserve(entry.target);
      }
    }, {rootMargin:'160px 0px'});
    $$('.works .thumb').forEach(box => thumbnails.observe(box));
    // 좁은 화면에서는 홈에서 본 대표작 두 편을 같은 순서로 두고 작품 번호는 유지한다.
    const arrange = () => {
      const vr = links.find(a => a.dataset.id === 'jeonho-vr').parentElement;
      const rhythm = links.find(a => a.dataset.id === 'rhythm-game').parentElement;
      if (wide.matches) rhythm.after(vr); else rhythm.before(vr);
      syncStage();
    };
    arrange();
    wide.addEventListener('change', arrange);
    new IntersectionObserver(([e]) => {
      worksSeen = e.isIntersecting;
      if (!worksSeen) previewing = false;
      syncStage();
    }, {rootMargin:'160px 0px'}).observe(scene);
  }

  // 모션 끄기/켜기를 누르면 영상 상태를 다시 맞춘다
  $('.motion')?.addEventListener('click', () => setTimeout(() => { syncLive(); syncStage(); }, 0));
})();
