// 이메일 한 번에 복사. [data-copy]를 누르면 그 값을 클립보드에 넣고, 2초 동안 라벨을 '이메일 복사됨 ✓'로 바꾼다.
// 1 navigator.clipboard → 2 숨은 textarea + execCommand → 3 둘 다 안 되면 메일 앱(mailto)으로.
// 화면 낭독기에는 문서에 하나 있는 aria-live 영역으로 같은 문구를 알린다(없으면 여기서 만든다).
(() => {
  const DONE = '이메일 복사됨 ✓';
  let live = document.querySelector('[data-copy-live]');
  if (!live) {
    live = document.createElement('p');
    live.className = 'sr-live';
    live.setAttribute('aria-live', 'polite');
    live.dataset.copyLive = '';
    document.body.append(live);
  }

  const legacy = text => {
    const t = document.createElement('textarea');
    t.value = text;
    t.setAttribute('readonly', '');
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
    return ok;
  };
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch { return legacy(text); }
  };

  document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    e.preventDefault();
    const text = btn.dataset.copy;
    if (!(await copy(text))) { location.href = 'mailto:' + text; return; }
    const label = btn.querySelector('.copy-label') || btn;
    if (!btn.dataset.label) btn.dataset.label = label.textContent;   // 연타해도 원래 글자는 처음 것만 기억
    label.textContent = '복사됨 ✓';
    btn.classList.add('copied');
    live.textContent = '';
    setTimeout(() => { live.textContent = DONE; }, 60);               // 같은 문구도 다시 읽히게 한 번 비운다(rAF는 숨은 탭에서 멈춰 쓰지 않음)
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => { label.textContent = btn.dataset.label; btn.classList.remove('copied'); }, 2000);
  });
})();
