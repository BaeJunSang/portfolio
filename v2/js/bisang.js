if (document.documentElement.dataset.work === 'bisang') {
  const gallery = document.querySelector('#scenes .gal');
  const cuts = [...gallery.querySelectorAll('figure')];
  const strip = document.createElement('div');
  strip.className = 'cuts';
  strip.role = 'tablist';
  strip.setAttribute('aria-label', '영상 장면 선택');
  gallery.before(strip);

  function select(index) {
    cuts.forEach((cut, i) => {
      const active = index === i;
      cut.hidden = !active;
      strip.children[i].tabIndex = active ? 0 : -1;
      strip.children[i].setAttribute('aria-selected', active);
      const video = cut.querySelector('video');
      if (!active && video?.dataset.user === 'play') delete video.dataset.user;
    });
  }

  cuts.forEach((cut, i) => {
    const tab = document.createElement('button');
    const poster = new Image();
    poster.src = cut.querySelector('video')?.poster || cut.querySelector('img').dataset.upPoster;
    poster.alt = '';
    tab.append(poster, cut.querySelector('b').textContent);
    tab.type = 'button';
    tab.id = 'shot-' + i;
    tab.role = 'tab';
    cut.id = 'cut-' + i;
    cut.role = 'tabpanel';
    tab.setAttribute('aria-controls', cut.id);
    cut.setAttribute('aria-labelledby', tab.id);
    strip.append(tab);
    tab.onclick = () => select(i);
    tab.onkeydown = e => {
      const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: cuts.length - 1 }[e.key];
      if (next === undefined || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const index = (next + cuts.length) % cuts.length;
      select(index);
      strip.children[index].focus({ preventScroll: true });
    };
  });
  select(0);

  // 본편 33.5초부터 시작하는 영상. 암전 양쪽의 프레임을 멈춰 비교할 수 있게 한다.
  const film = document.querySelector('#solve video');
  const caption = document.querySelector('#solve figcaption');
  const cues = [[0, '객차'], [2.7, '터널'], [3.35, '계단'], [5.62, '빌딩']];
  document.querySelectorAll('#solve .facts-row dt').forEach((time,i) => {
    const frame = document.createElement('img');
    frame.src = 'assets/img/bisang-' + (i ? 'stairs' : 'tunnel') + '.webp';
    frame.alt = i ? '계단 위로 이어지는 나비' : '어두워지기 전 터널 천장';
    frame.loading = 'lazy';
    time.prepend(frame);
  });
  const track = document.createElement('div');
  track.className = 'crossing';
  track.role = 'group';
  track.setAttribute('aria-label', '장면별로 멈춰 보기');
  cues.forEach(([at, title]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.setAttribute('aria-label', title + ' 장면에서 멈추기');
    button.addEventListener('click', () => {
      film.dataset.user = 'paused';
      film.pause();
      film.currentTime = at;
    });
    track.append(button);
  });
  caption.after(track);
  function syncCue() {
    const time = film.currentTime;
    const index = time < 2 ? 0 : time < 3.05 ? 1 : time < 4.88 ? 2 : 3;
    [...track.children].forEach((button, i) => button.setAttribute('aria-current', i === index ? 'step' : 'false'));
  }
  film.addEventListener('timeupdate', syncCue);
  film.addEventListener('seeked', syncCue);
  // 모션을 끈 경우에도 포스터의 계단 대신 시간 표시와 같은 객차 첫 프레임을 보여 준다.
  function showFirstFrame() {
    if (film.paused && !film.currentTime && !film.dataset.user) film.currentTime = 0;
  }
  if (film.readyState) showFirstFrame();
  else film.addEventListener('loadedmetadata', showFirstFrame, { once: true });
}
