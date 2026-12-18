// work.html?id=<id> 의 장면을 data/works.js 로 그린다.
// 이 파일은 defer 없이 <main> 바로 뒤에서 실행된다. 공용 v2.js(defer)가 장면을 세기 전에 장면이 다 있어야 하기 때문.
// 영상은 화면에 40% 이상 들어오면 재생, 나가면 멈춘다. html.still(모션 끄기)이면 멈춘다.
(() => {
  const W = window.V2_WORKS, ORDER = window.V2_ORDER;
  const q = new URLSearchParams(location.search).get('id');
  const id = ORDER.includes(q) ? q : 'honjae';
  document.documentElement.dataset.work = id;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  const w = W[id];
  const actions = [w.primary || ['#proof', w.first], w.second].filter(Boolean);
  if (['jeonho-vr', 'new-wave-2022', 'nunnunnun-ar'].includes(id)) actions.reverse();
  const main = document.querySelector('main.scenes');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rich = s => esc(s).replace(/&lt;(\/?)mark&gt;/g, '<$1mark>');   // 제목의 <mark>만 살린다

  // fb: 아직 만들어지지 않았을 수 있는 영상. 포스터 파일이 생기기 전까지 fb 그림을 보이고, 생기면 아래 '영상으로 바꾸기'가 영상으로 갈아 끼운다
  const media = (m, eager) => m.video && !m.fb
    ? `<video class="${m.contain ? 'contain' : ''}" src="${m.video}" poster="${m.poster || ''}" muted loop playsinline preload="none" aria-label="${esc(m.alt)}"></video>`
    : `<img class="${m.contain ? 'contain' : ''}" src="${m.fb || m.src}" alt="${esc(m.alt)}"${m.fb ? ` data-up="${m.video}" data-up-poster="${m.poster}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const badge = (c, lg) => `<span class="cat-badge ${c[0]}${lg ? ' lg' : ''}">${esc(c[1])}</span>`;
  const say = (s, extra = '') => `<div class="say"><p class="eyebrow" data-b="0">${esc(s.eyebrow)}</p><h2 class="h" id="${s.id}-h" data-b="1">${rich(s.h)}</h2>${extra}</div>`;
  const open = (s, cls) => `<section class="scene ${cls}" id="${s.id}" aria-labelledby="${s.id}-h" data-scene="${esc(s.name)}" data-mark="${esc(s.mark)}">`;

  const cover = () => `
  <section class="scene cover" id="cover" aria-labelledby="work-name" data-scene="개요" data-mark="${esc(w.mark)}">
    <figure class="cover-art">
      ${w.art || (w.hero.video ? media(w.hero, true) : `<img src="${w.hero.src}" ${w.hero.srcset ? `srcset="${w.hero.srcset}" sizes="100vw"` : ''} alt="${esc(w.hero.alt)}" fetchpriority="high">`)}
      ${w.hero.credit ? `<figcaption class="credit">${esc(w.hero.credit)}</figcaption>` : ''}
    </figure>
    <div class="grid facts">
      <div class="title">
        <p class="eyebrow" data-b="1">${esc(w.eyebrow)}</p>
        <div data-b="1">${badge(w.cat, true)}</div>
        <h1 id="work-name" data-b="0">${w.logo ? `<img class="logo" src="${w.logo}" alt="${esc(w.title)}">` : `<span class="work-title">${esc(w.title).replace(/^[^ (]+/, '<span>$&</span>')}</span>`}</h1>
        <p class="sub" data-b="2">${esc(w.sub)}</p>
      </div>
      <div class="sum" data-b="3">
        <p class="label">개요</p>
        <p>${esc(w.summary)}</p>
        <div class="cta-row">${actions.map(([href, label], i) => `<a class="cta ${href.startsWith('#') ? 'down' : 'out'} ${i ? 'cta-arrow' : 'cta-primary'}" href="${esc(href)}"${href.startsWith('#') ? '' : ' target="_blank" rel="noopener"'}>${esc(label)}</a>`).join('')}</div>
      </div>
      <dl class="spec" data-b="4">
        ${w.spec.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        <div><dt>툴</dt><dd class="tools">${w.tools.map((t, i) => `<span${i === 0 ? ' class="ue"' : ''}>${esc(t)}</span>`).join('')}</dd></div>
      </dl>
    </div>
  </section>`;

  const role = s => `${open(s, 'role-scene')}
    <div class="grid">
      ${say(s, `<ul class="roles" data-b="2">${s.items.map(([b, t, tools]) => `<li><b>${esc(b)}</b><span>${esc(t)}</span>${tools ? `<em>${esc(tools)}</em>` : ''}</li>`).join('')}</ul>`)}
      <figure class="media-fig" data-b="3"><div class="media">${media(s.media)}</div><figcaption>${esc(s.cap)}</figcaption></figure>
    </div>
  </section>`;

  const solve = s => `${open(s, 'solve-scene')}
    <div class="grid">
      ${say(s, `${s.body.map(p => `<p class="body" data-b="2">${esc(p)}</p>`).join('')}
        <dl class="facts-row" data-b="3">${s.facts.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl>`)}
      <figure class="media-fig" data-b="3"><div class="media">${media(s.media)}</div><figcaption>${esc(s.cap)}</figcaption></figure>
    </div>
  </section>`;

  const gallery = s => `${open(s, 'gallery-scene')}
    <div class="stack">
      ${say(s)}
      <div class="gal n${s.items.length}">
        ${s.items.map((m, i) => `<figure data-b="${Math.min(7, 2 + i)}"><div class="media">${media(m)}</div><figcaption><b>${esc(m.b)}</b>${m.t ? `<span>${esc(m.t)}</span>` : ''}</figcaption></figure>`).join('')}
      </div>
    </div>
  </section>`;

  // 실제 캡처가 아직 없는 칸(spec)은 숨긴 채로 그리고, 같은 이름의 파일이 생기면 아래 확인에서 다시 보인다.
  // 공개 화면에 파일 경로나 빈칸 규격표가 나오지 않게 하려는 것. 규격은 EVIDENCE.md
  const evItem = (m, i, size) => `
        <figure class="ev ${size}" data-b="${Math.min(7, 3 + i)}"${m.spec ? ` data-probe="${m.spec[1]}" hidden` : ''}>
          <div class="ev-media${m.contain ? ' contain' : ''}">
            ${m.spec ? `<img data-src="${m.spec[1]}" alt="${esc(m.alt || m.b)}" loading="lazy">` : media(m)}
          </div>
          <figcaption><b>${esc(m.b)}</b><span>${esc(m.t)}</span></figcaption>
        </figure>`;
  // 전후 비교 슬라이더. probe면 두 장이 생기기 전까지 숨긴다. labels로 '전/후' 대신 다른 이름(예: 미적용/적용)
  const baFig = (b, i) => {
    const [l, r] = b.labels || ['전', '후'], at = b.probe ? 'data-src' : 'src';
    return `
        <figure class="ev ba" data-b="${2 + i}" style="--p:50%"${b.probe ? ` data-probe="${b.after}" hidden` : ''}>
          <div class="ev-media">
            <img class="before" ${at}="${b.before}" alt="${esc(b.alt[0])}" loading="lazy">
            <img class="after" ${at}="${b.after}" alt="${esc(b.alt[1])}" loading="lazy">
            <span class="tag l">${esc(l)}</span><span class="tag r">${esc(r)}</span>
            <input class="ba-range" id="compare-${i}" type="range" min="0" max="100" value="50" aria-label="${esc(b.b)}. 좌우로 움직여 비교">
            <i class="handle" aria-hidden="true"></i>
          </div>
          <figcaption><b><label for="compare-${i}">${esc(b.b)} 전후 비교</label></b><span>${esc(b.t)}</span></figcaption>
        </figure>`;
  };
  // 수치 칸: 그림 한 장 + 측정값 막대. 그림 차이가 눈에 띄지 않는 비교(DLSS 등)는 슬라이더 대신 이것으로
  const statFig = (b, i) => {
    const max = Math.max(...b.bars.map(x => x[1]));
    return `
        <figure class="ev stat" data-b="${2 + i}">
          <div class="ev-media">${media(b)}
            <ul class="bars" aria-label="${esc(b.b)}">${b.bars.map(([k, v], n) => `<li${n === b.bars.length - 1 ? ' class="best"' : ''}><span>${esc(k)}</span><i style="--w:${(v / max).toFixed(3)}"></i><b>${v}${esc(b.unit || '')}</b></li>`).join('')}</ul>
          </div>
          <figcaption><b>${esc(b.b)}</b><span>${esc(b.t)}</span></figcaption>
        </figure>`;
  };
  const pairFig = (b, i) => b.stat ? statFig(b, i) : baFig(b, i);
  // 전후 비교가 있으면: 위에 제목과 작은 칸, 아래에 같은 크기 칸 둘(슬라이더 또는 수치 칸). 없으면 증거 칸만 한 줄
  const proof = s => {
    const bas = s.ba || [], shown = a => a.filter(x => !x.spec && !x.probe).length;
    if (!bas.length) return `${open(s, 'proof')}
    <div class="stack">
      ${say(s)}
      <div class="ev-row n${shown(s.items)}">${s.items.map((m, i) => evItem(m, i, 'half')).join('')}</div>
      ${w.links ? `<div class="project-links">${w.links.map(([label, url]) => `<a class="cta-arrow out" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`).join('')}</div>` : ''}
    </div>
  </section>`;
    return `${open(s, 'proof duo')}
    <div class="stack">
      <div class="ev-top">
        ${say(s)}
        <div class="ev-row ev-side n${shown(s.items)}">${s.items.map((m, i) => evItem(m, i, 'side')).join('')}</div>
      </div>
      <div class="ev-row ev-pair n${shown(bas)}">${bas.map(pairFig).join('')}</div>
    </div>
  </section>`;
  };

  const route = s => {
    const tpl = document.getElementById('tpl-route');
    const sec = tpl.content.firstElementChild.cloneNode(true);
    sec.dataset.mark = s.mark;
    sec.querySelector('.eyebrow').textContent = s.eyebrow;
    return sec.outerHTML;
  };

  const nextId = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length], n = W[nextId];
  const next = `
  <section class="scene next-scene" id="next" aria-labelledby="next-h" data-scene="다음 프로젝트" data-mark="NEXT">
    <div class="next-wrap">
      <p class="eyebrow" id="next-h" data-b="0">다음 작품</p>
      <a class="next-card" href="work.html?id=${nextId}" data-b="1">
        <span class="poster" data-for="${nextId}" aria-hidden="true"><img src="${n.thumbnail || n.hero.src || n.hero.fb || n.hero.poster}" alt="" loading="lazy"></span>
        <span class="continue"><b>${esc(n.title)}</b><span>${esc(n.tagline)}</span></span>
      </a>
      <div class="cta-row next-acts" data-b="2">
        <p class="next-acts-label">연락</p>
        <button type="button" class="cta cta-primary copy-mail" data-copy="tkstka4242@gmail.com"><span class="copy-label">이메일 복사</span></button>
        <a class="cta cta-ghost" href="resume.html">이력서</a>
        <p class="next-links"><a class="cta-arrow" href="mailto:tkstka4242@gmail.com">메일 앱 열기</a><a class="cta-arrow out" href="https://github.com/BaeJunSang" target="_blank" rel="noopener">GitHub</a><a class="cta-arrow" href="./#works">작업 목록</a></p>
      </div>
    </div>
  </section>`;

  const draw = { role, solve, gallery, proof, route };
  main.innerHTML = cover() + w.scenes.map(s => draw[s.type](s)).join('') + next;
  document.querySelectorAll('a[href="./#works"]').forEach(link => {
    link.search = '?from=' + id;
  });
  if (id === 'bisang') main.querySelector('#role .grid').append(main.querySelector('#cover .spec'));
  if (id === 'nunnunnun-ar') {
    const flip = main.querySelector('.flip-card');
    flip.addEventListener('click', () => {
      const back = flip.getAttribute('aria-pressed') !== 'true';
      flip.setAttribute('aria-pressed', String(back));
      flip.querySelector('[aria-live]').textContent = back ? '엽서 앞면 보기' : '엽서 뒷면 보기';
    });
  }
  document.title = `${w.title} · 배준상`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', `${w.title}: ${w.tagline}. 배준상 포트폴리오.`);

  // 숨겨 둔 증거 칸: 파일이 실제로 있으면 그림을 붙이고 칸을 다시 보인 뒤 줄 배치를 고친다. 없으면 그대로 숨김
  main.querySelectorAll('figure[data-probe]').forEach(fig => {
    const probe = new Image();
    probe.onload = () => {
      fig.querySelectorAll('img[data-src]').forEach(img => { img.src = img.dataset.src; });
      fig.hidden = false;
      const row = fig.closest('.ev-row'), shown = row.querySelectorAll(':scope > .ev:not([hidden])').length;
      row.className = row.className.replace(/\bn\d\b/, 'n' + shown);
    };
    probe.src = fig.dataset.probe;
  });

  // 끄는 동안 손잡이 강조(슬라이더마다)
  main.querySelectorAll('.ba').forEach(f => {
    const r = f.querySelector('.ba-range');
    r.addEventListener('pointerdown', () => f.classList.add('dragging'));
    r.addEventListener('pointercancel', () => f.classList.remove('dragging'));
  });
  addEventListener('pointerup', () => main.querySelectorAll('.ba.dragging').forEach(f => f.classList.remove('dragging')));

  // 전후 비교: 장면이 처음 켜질 때 첫 슬라이더만 한 번 50 → 40 → 56 → 50% 로 움직여 '끌 수 있음'을 알린다.
  // 사용자가 누르거나 키를 쓰면 바로 멈춘다. 모션 끄기면 하지 않는다
  const ba = main.querySelector('.ba:not([hidden])');
  if (ba) {
    const range = ba.querySelector('.ba-range'), sec = ba.closest('.scene');
    const set = p => { ba.style.setProperty('--p', p + '%'); range.value = p; };
    let raf = 0, touched = false, nudged = false;
    const stop = () => { touched = true; cancelAnimationFrame(raf); ba.classList.remove('nudging'); };
    ['pointerdown', 'keydown', 'wheel'].forEach(t => range.addEventListener(t, stop, { passive: true }));
    const KEYS = [[0, 50], [.32, 40], [.7, 56], [1, 50]], DUR = 1700;
    const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const at = t => { for (let k = 1; k < KEYS.length; k++) if (t <= KEYS[k][0]) { const [t0, a] = KEYS[k - 1], [t1, b] = KEYS[k]; return a + (b - a) * ease((t - t0) / (t1 - t0)); } return 50; };
    const nudge = () => {
      if (nudged || touched || document.documentElement.classList.contains('still')) return;
      nudged = true;
      ba.classList.add('nudging');
      const t0 = performance.now() + 450;           // 차례 등장이 끝난 뒤
      const step = now => {
        if (touched) return;
        const t = Math.min(1, Math.max(0, (now - t0) / DUR));
        set(Math.round(at(t) * 10) / 10);
        if (t < 1) raf = requestAnimationFrame(step); else ba.classList.remove('nudging');
      };
      raf = requestAnimationFrame(step);
    };
    new MutationObserver(() => { if (sec.classList.contains('on')) nudge(); }).observe(sec, { attributes: true, attributeFilter: ['class'] });
    window.__v2nudge = () => ({ nudged, touched, p: range.value });   // 검증용
  }

  // '기술 검증 바로가기'로 도착하면 첫 증거 칸을 0.8초 짚어 준다
  main.querySelectorAll('a[href="#proof"]').forEach(a => a.addEventListener('click', () => {
    const t = main.querySelector('#proof .ev:not([hidden]) .ev-media') || main.querySelector('#proof .h');
    if (!t) return;
    const mark = () => { t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); setTimeout(() => t.classList.remove('hit'), 800); };
    let done = false;
    const once = () => { if (!done) { done = true; mark(); } };
    addEventListener('scrollend', once, { once: true });
    setTimeout(once, 900);                              // scrollend가 없거나 이미 그 자리일 때
  }));

  // 영상: 보일 때만 재생. 사용자가 단추로 멈추거나 튼 것(data-user)은 그대로 존중한다.
  // 모션 끄기(html.still)면 멈춘 채 시작하고, 재생 단추를 누른 영상만 돈다
  const vids = [];
  const still = () => document.documentElement.classList.contains('still');
  const seen = new Set();
  const want = v => seen.has(v) && (v.dataset.user === 'play' || (!still() && v.dataset.user !== 'paused'));
  const sync = () => vids.forEach(v => { if (want(v)) v.play().catch(() => {}); else v.pause(); });
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); sync(); }, { threshold: .4 });

  // 영상 위 작은 단추 둘: 재생/일시정지, 크게 보기(js/lightbox.js). 프레임을 멈춰 확인할 수 있게
  const ICON = {
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z"/></svg>',
    zoom: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6V3h3M13 6V3h-3M3 10v3h3M13 10v3h-3"/></svg>'
  };
  // 리듬게임 표지와 비상 컷별 플레이어에서 같은 탐색 막대를 쓴다.
  const addSeek = (video, btn, name, rhythm) => {
    const slider = document.createElement('input'), time = document.createElement('time');
    slider.className = 'scrub';
    slider.type = 'range';
    slider.step = '0.01';
    slider.setAttribute('aria-label', name + ' 탐색');
    btn.after(slider, time);
    // 로컬 SimpleHTTP는 Range 요청도 200으로 돌려줘 Edge에서 탐색 범위가 0이 된다.
    // 탐색 막대가 달린 짧은 클립만 페이지 수명 동안 메모리에서 읽는다.
    if (['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
      const url = video.src;
      video.removeAttribute('src');
      fetch(url).then(res => {
        if (!res.ok) throw Error(String(res.status));
        return res.blob();
      }).then(blob => {
        video.src = URL.createObjectURL(blob);
      }).catch(() => { video.src = url; }).finally(sync);
    }
    const update = () => {
      const seconds = video.currentTime.toFixed(rhythm ? 2 : 1);
      slider.disabled = !Number.isFinite(video.duration);
      if (!slider.disabled) slider.max = video.duration;
      slider.value = video.currentTime;
      slider.style.setProperty('--elapsed', 100 * video.currentTime / (video.duration || 1) + '%');
      slider.setAttribute('aria-valuetext', seconds + '초');
      time.textContent = rhythm || slider.disabled ? seconds + 's' : seconds + ' / ' + video.duration.toFixed(1) + ' s';
    };
    video.preload = 'metadata';
    video.addEventListener('loadedmetadata', update);
    video.addEventListener('timeupdate', update);
    slider.addEventListener('input', () => { video.currentTime = slider.valueAsNumber; update(); });
    slider.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      slider.valueAsNumber += e.key === 'ArrowRight' ? 1 : -1;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    });
    update();
  };
  const wire = v => {
    vids.push(v);
    // 비교용 클립은 방문자가 고른 영상만 재생한다.
    if (v.closest('#process, #worlds') || (id === 'bisang' && v.closest('#cover'))) v.dataset.user = 'paused';
    const box = v.parentElement, name = v.getAttribute('aria-label') || '영상';
    const bar = document.createElement('div');
    bar.className = 'vc';
    bar.innerHTML = `<button type="button" class="vc-play"></button><button type="button" class="vc-zoom" aria-label="${esc(name)} 크게 보기">${ICON.zoom}</button>`;
    box.append(bar);
    const btn = bar.firstElementChild;
    const paint = () => {
      const on = !v.paused;
      btn.innerHTML = on ? ICON.pause : ICON.play;
      btn.setAttribute('aria-label', `${name} ${on ? '일시정지' : '재생'}`);
    };
    btn.addEventListener('click', e => {
      e.stopPropagation();
      v.dataset.user = v.paused ? 'play' : 'paused';
      if (v.dataset.user === 'play') v.play().catch(() => {}); else v.pause();
    });
    bar.lastElementChild.addEventListener('click', e => { e.stopPropagation(); window.v2Lightbox?.open(box); });
    v.addEventListener('play', paint); v.addEventListener('pause', paint); paint();
    const rhythm = id === 'rhythm-game' && box.classList.contains('cover-art');
    if (rhythm || (id === 'bisang' && v.closest('#scenes, #solve'))) addSeek(v, btn, name, rhythm);
    io.observe(v);
  };
  main.querySelectorAll('video').forEach(wire);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // 영상으로 바꾸기: fb 그림 자리의 영상 포스터가 실제로 있으면 그 자리를 영상으로 갈아 끼운다(클립이 나중에 들어와도 코드 수정 없이)
  main.querySelectorAll('img[data-up]').forEach(img => {
    const probe = new Image();
    probe.onload = () => {
      const v = document.createElement('video'), box = img.parentElement;
      v.className = img.className;
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('playsinline', '');
      v.poster = img.dataset.upPoster; v.src = img.dataset.up;
      v.setAttribute('aria-label', img.alt);
      img.replaceWith(v);
      ['data-zoom', 'role', 'tabindex', 'aria-label'].forEach(a => box.removeAttribute(a));   // 그림용 확대 버튼 속성은 뗀다
      wire(v);
    };
    probe.src = img.dataset.upPoster;
  });
})();
