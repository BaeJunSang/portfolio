// 상세 페이지 확대 보기. 네이티브 <dialog>(showModal)로 바깥을 막고 Esc로 닫는다.
// - 대상: 장면의 그림 액자(.media)와 증거 칸(.ev-media, 전후 비교 제외). 그림 액자는 눌러서, 영상은 '크게 보기' 단추로 연다
// - ← → 로 이전·다음, 닫으면 연 요소로 포커스가 돌아간다. 열려 있는 동안 배경 스크롤과 장면 스냅(v2.js)을 막는다
// - 영상은 기본 컨트롤을 붙여 멈추고 프레임을 넘겨 볼 수 있다
(() => {
  const main = document.querySelector('main.scenes');
  if (!main) return;
  const root = document.documentElement;
  const all = () => [...main.querySelectorAll('.cover-art:has(video), .media, .ev:not(.ba):not([hidden]) .ev-media')];

  // 그림 액자를 버튼처럼: 영상 액자는 안에 단추가 있으므로 액자 자체는 버튼으로 만들지 않는다
  main.querySelectorAll('.media, .ev:not(.ba) .ev-media').forEach(box => {
    const img = box.querySelector('img');
    if (!img || box.querySelector('video')) return;
    box.dataset.zoom = '';
    box.tabIndex = 0;
    box.setAttribute('role', 'button');
    box.setAttribute('aria-label', `${box.hasAttribute('data-full') ? '전체 보기' : '크게 보기'}: ${img.alt || '그림'}`);
  });

  const dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', '크게 보기');
  dlg.innerHTML = `
    <figure class="lb-fig"><div class="lb-media"></div><figcaption class="lb-cap"></figcaption></figure>
    <p class="lb-count" aria-live="polite"></p>
    <button type="button" class="lb-btn lb-prev" aria-label="이전 그림"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg></button>
    <button type="button" class="lb-btn lb-next" aria-label="다음 그림"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button>
    <button type="button" class="lb-btn lb-close" aria-label="닫기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>`;
  document.body.append(dlg);
  const stage = dlg.querySelector('.lb-media'), cap = dlg.querySelector('.lb-cap'), count = dlg.querySelector('.lb-count');
  let list = [], i = 0, opener = null;

  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const caption = box => {
    const fc = box.closest('figure')?.querySelector('figcaption');
    if (!fc) return esc(box.querySelector('video')?.getAttribute('aria-label') || '');
    const b = fc.querySelector('b'), sp = fc.querySelector('span');
    return b ? `<b>${esc(b.textContent)}</b>${sp && sp.textContent ? `<span>${esc(sp.textContent)}</span>` : ''}` : `<span>${esc(fc.textContent)}</span>`;
  };
  const show = k => {
    i = (k + list.length) % list.length;
    const box = list[i], v = box.querySelector('video'), img = box.querySelector('img');
    stage.replaceChildren();
    if (v) {
      const big = document.createElement('video');
      Object.assign(big, { src: v.currentSrc || v.src, poster: v.poster, muted: true, loop: true, playsInline: true, controls: true, autoplay: !v.paused });
      big.setAttribute('aria-label', v.getAttribute('aria-label') || '');
      if (v.currentTime) big.currentTime = v.currentTime;   // 보던 프레임부터
      stage.append(big);
    } else {
      const big = new Image();
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      stage.append(big);
    }
    cap.innerHTML = caption(box);
    count.textContent = list.length > 1 ? `${i + 1} / ${list.length}` : '';
    dlg.classList.toggle('single', list.length < 2);
  };
  const open = box => {
    list = all();
    if (!list.includes(box)) return;
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : box;
    root.classList.add('lb-open');
    dlg.showModal();
    show(list.indexOf(box));
    dlg.querySelector('.lb-close').focus();
  };
  dlg.addEventListener('close', () => {
    stage.querySelector('video')?.pause();
    setTimeout(() => { if (!dlg.open) stage.replaceChildren(); }, 320);   // 닫히는 페이드가 끝난 뒤 내린다
    root.classList.remove('lb-open');
    opener?.focus({ preventScroll: true });
  });
  dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
  dlg.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  dlg.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });   // 바깥(어두운 바탕) 누르면 닫기

  main.addEventListener('click', e => {
    const box = e.target.closest('[data-zoom]');
    if (box) open(box);
  });
  main.addEventListener('keydown', e => {
    const box = e.target.closest?.('[data-zoom]');
    if (box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(box); }
  });

  // 열려 있는 동안 v2.js의 휠·키 스냅이 돌지 않게 window 캡처 단계에서 끊는다(v2.js는 window 버블 단계에서 듣는다)
  addEventListener('wheel', e => { if (dlg.open) { e.stopPropagation(); if (!e.target.closest('video')) e.preventDefault(); } }, { capture: true, passive: false });
  addEventListener('keydown', e => {
    if (!dlg.open) return;
    if (e.key === 'ArrowLeft' && !e.target.closest('video')) { e.preventDefault(); show(i - 1); }
    else if (e.key === 'ArrowRight' && !e.target.closest('video')) { e.preventDefault(); show(i + 1); }
    // 브라우저 자체 키 스크롤도 막는다(overflow:hidden이어도 바탕 페이지가 한 장면 내려가는 것을 확인함)
    else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key) && !e.target.closest('video')) e.preventDefault();
    e.stopPropagation();
  }, { capture: true });

  window.v2Lightbox = { open };
})();
