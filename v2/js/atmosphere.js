// Track A · 배경 레이어를 넣고, 글로우를 커서·스크롤에 맞춰 움직이고, 도크 상태(html.past-hero / html.at-end)를 켠다.
(() => {
  const root = document.documentElement;
  let atmo;
  if (!root.dataset.work) {
    atmo = document.createElement('div');
    atmo.className = 'atmo';
    atmo.setAttribute('aria-hidden', 'true');
    atmo.innerHTML = '<i class="atmo-grid"></i><i class="atmo-glow g1"></i><i class="atmo-glow g2"></i><i class="atmo-noise"></i>';
    document.body.prepend(atmo);
    if (document.body.dataset.page !== 'resume') {
      const still = () => root.classList.contains('still');
      let tx = .72, ty = .3, x = tx, y = ty, raf = 0;
      const tick = () => {
        x += (tx - x) * .06; y += (ty - y) * .06;
        atmo.style.setProperty('--gx', x.toFixed(4));
        atmo.style.setProperty('--gy', y.toFixed(4));
        raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 && !still() ? requestAnimationFrame(tick) : 0;
      };
      addEventListener('pointermove', e => {
        if (still() || e.pointerType !== 'mouse') return;
        tx = e.clientX / innerWidth; ty = e.clientY / innerHeight;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    }
  }

  // 홈의 현재 메뉴를 표시한다.
  const scenes = document.querySelectorAll('.scene'), first = scenes[0], last = scenes[scenes.length - 1];
  if (scenes.length < 2) return;
  const onScroll = () => {
    if (atmo) atmo.style.setProperty('--sp', (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
    root.classList.toggle('past-hero', scrollY > first.offsetHeight * .45);
    root.classList.toggle('at-end', last.getBoundingClientRect().top < innerHeight * .5);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
