// 이력서 전용. v2.js(장면 스냅)는 장면이 없는 이 페이지에서 쓰지 않으므로 모션 끄기와 인쇄만 여기서 맡는다.
(() => {
  const root = document.documentElement;
  const btn = document.querySelector('.motion');
  const get = () => { try { return localStorage.getItem('v2-still'); } catch { return null; } };
  const set = v => { try { localStorage.setItem('v2-still', v); } catch {} };
  const apply = on => {
    root.classList.toggle('still', on);
    if (btn) { btn.setAttribute('aria-pressed', on); btn.textContent = on ? '모션 켜기' : '모션 끄기'; }
  };
  const saved = get();
  apply(saved === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : saved === '1');                       // 홈 · 상세와 같은 저장 키
  btn?.addEventListener('click', () => { const on = !root.classList.contains('still'); apply(on); set(on ? '1' : '0'); });
  document.querySelector('.print')?.addEventListener('click', () => print());
})();
