if (document.documentElement.dataset.work === 'skwt-2026') {
  const player = document.querySelector('.player');
  const audio = player.querySelector('audio');
  const tracks = [...player.querySelectorAll('.track')];
  const jackets = document.querySelectorAll('.jackets a');
  const note = document.querySelector('.cover .cta-row a[href="#snowy"]');
  const play = player.querySelector('.player-play');
  const seek = player.querySelector('.player-seek');
  const elapsed = player.querySelector('.elapsed');
  const total = player.querySelector('.total');
  const status = player.querySelector('.player-status');
  const sources = new Map();
  let current = tracks[0], playing = false, request = 0;

  // Range 요청을 지원하지 않는 미리보기 서버에서도 재생 위치를 바꿀 수 있게 한다.
  function source(id) {
    if (!sources.has(id)) {
      const url = 'assets/music/' + id + '.mp3';
      sources.set(id, fetch(url).then(response => {
        if (!response.ok) throw new Error(response.status);
        return response.blob();
      }).then(blob => URL.createObjectURL(blob)).catch(error => {
        sources.delete(id);
        throw error;
      }));
    }
    return sources.get(id);
  }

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
    play.querySelector('path').setAttribute('d', active ? 'M5 4h5v16H5zm9 0h5v16h-5z' : 'M6 3v18l15-9z');
  }
  function pause() {
    request++;
    audio.pause();
    state(false);
  }
  function unavailable() {
    request++;
    if (audio.src.startsWith('blob:')) {
      URL.revokeObjectURL(audio.src);
      sources.delete(current.dataset.track);
    }
    state(false, '음원을 열 수 없습니다. 다시 시도해 주세요.');
  }
  async function start() {
    const ticket = ++request;
    const id = current.dataset.track;
    state(true, audio.readyState ? '' : '음원을 불러오는 중입니다.');
    try {
      if (!audio.src || audio.error) {
        const url = location.protocol === 'file:' ? 'assets/music/' + id + '.mp3' : await source(id);
        if (ticket !== request) return;
        audio.src = url;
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
      audio.removeAttribute('src');
      audio.load();
      current = track;
      for (const row of tracks) row.setAttribute('aria-pressed', row === current);
      note.href = '#' + track.dataset.track;
      for (const jacket of jackets) jacket.classList.toggle('album', jacket.hash === note.hash);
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
    back.onclick = () => select(track, true);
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
  audio.onerror = () => { if (audio.error) unavailable(); };
  audio.ontimeupdate = () => { if (audio.readyState) position(audio.currentTime); };
  audio.onended = () => { state(false); position(+seek.max); };
  audio.onpause = () => { if (audio.paused && audio.src && audio.readyState && !audio.ended) state(false); };
  window.addEventListener('pagehide', pause);
  position(0);
}
