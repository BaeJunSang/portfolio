if (document.documentElement.dataset.work === 'skwt-2026') {
  const player = document.querySelector('.player');
  const audio = player.querySelector('audio');
  const tracks = [...player.querySelectorAll('.track')];
  const play = player.querySelector('.player-play');
  const seek = player.querySelector('.player-seek');
  const elapsed = player.querySelector('.elapsed');
  const total = player.querySelector('.total');
  const status = player.querySelector('.player-status');
  const unseekable = new Set();
  let current = tracks[0], playing = false, request = 0;

  function clock(seconds) {
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function position(seconds) {
    seek.value = seconds;
    elapsed.textContent = seconds >= +seek.max - .05 ? total.textContent : clock(seconds);
    seek.style.setProperty('--played', seconds / seek.max * 100 + '%');
    seek.setAttribute('aria-valuetext', elapsed.textContent + ' / ' + total.textContent);
  }
  function state(active, message = '') {
    playing = active;
    player.classList.toggle('playing', active);
    status.textContent = message;
    play.setAttribute('aria-label', active ? '일시정지' : '재생');
    current.querySelector('.sr-live').textContent = active ? '일시정지' : '재생';
    play.querySelector('path').setAttribute('d', active ? 'M5 4h5v16H5zm9 0h5v16h-5z' : 'M6 3v18l15-9z');
  }
  function pause() {
    request++;
    audio.pause();
    state(false);
  }
  function unload() {
    if (audio.src.startsWith('blob:')) URL.revokeObjectURL(audio.src);
    audio.removeAttribute('src');
    audio.load();
  }
  function unavailable() {
    request++;
    unload();
    state(false, '음원을 열 수 없습니다. 다시 시도해 주세요.');
  }
  async function start() {
    const ticket = ++request;
    const id = current.dataset.track;
    state(true, audio.readyState ? '' : '음원을 불러오는 중입니다.');
    try {
      if (!audio.src || audio.error) {
        const url = 'assets/music/' + id + '.mp3';
        if (unseekable.has(id)) {
          const response = await fetch(url);
          if (!response.ok) throw new Error(response.status);
          const blob = await response.blob();
          if (ticket !== request) return;
          audio.src = URL.createObjectURL(blob);
        } else audio.src = url;
        audio.currentTime = seek.valueAsNumber;
      }
      await audio.play();
      if (ticket === request) state(true);
    } catch (error) {
      if (ticket !== request) return;
      if (error.name === 'NotAllowedError') state(false, '재생 버튼을 다시 눌러주세요.');
      else unavailable();
    }
  }
  function select(track, listen) {
    if (current !== track) {
      pause();
      unload();
      current = track;
      for (const row of tracks) {
        row.setAttribute('aria-pressed', row === current);
        row.closest('figure').querySelector('a').classList.toggle('album', row === current);
      }
      seek.max = track.dataset.duration;
      total.textContent = track.querySelector('time').textContent;
      position(0);
    }
    if (listen) start();
  }
  for (const track of tracks) {
    track.onclick = () => track === current && playing ? pause() : select(track, true);
    const back = document.createElement('a');
    back.href = '#cover';
    back.className = 'cta-arrow';
    back.textContent = '플레이어에서 듣기';
    back.onclick = e => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) select(track, true);
    };
    document.getElementById(track.dataset.track).querySelector('.say').append(back);
  }
  player.querySelector('.player-prev').onclick = player.querySelector('.player-next').onclick =
    () => select(tracks.find(track => track !== current), playing);
  play.onclick = () => playing ? pause() : start();
  seek.oninput = () => {
    if (audio.src) audio.currentTime = seek.valueAsNumber;
    position(seek.valueAsNumber);
  };
  seek.onkeydown = event => {
    const delta = {ArrowLeft: -5, ArrowRight: 5, ArrowUp: 5, ArrowDown: -5}[event.key];
    if (!delta || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    seek.valueAsNumber += delta;
    seek.oninput();
  };
  // Range를 지원하지 않아 탐색 구간이 0초인 미리보기 서버에서만 파일 전체를 읽는다.
  audio.onloadedmetadata = () => {
    if (!audio.src.startsWith('http') || audio.seekable.length !== 1 || audio.seekable.end(0) !== 0) return;
    unseekable.add(current.dataset.track);
    request++;
    unload();
    if (playing) start();
  };
  audio.onerror = () => { if (audio.error) unavailable(); };
  audio.ontimeupdate = () => { if (audio.readyState) position(audio.currentTime); };
  audio.onended = () => { if (audio.ended) { state(false); position(+seek.max); } };
  audio.onpause = () => { if (audio.paused && audio.src && !audio.error && !audio.ended) state(false); };
  audio.onplaying = () => { if (!audio.paused) state(true); };
  audio.onwaiting = () => { if (!audio.paused) status.textContent = '음원을 불러오는 중입니다.'; };
  window.addEventListener('pagehide', pause);
  position(0);
}
