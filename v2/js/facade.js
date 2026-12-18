if (document.documentElement.dataset.work === 'media-facade-2026') {
  const cover = document.querySelector('#cover');
  const film = cover.querySelector('.cover-art');
  const credit = document.createElement('figcaption');
  const subtitle = cover.querySelector('.sub');
  credit.textContent = subtitle.textContent;
  subtitle.remove();
  film.append(credit);
  cover.querySelector('.cta-row').insertAdjacentHTML('beforebegin', `
    <button type="button" class="window-study" aria-label="지성관 기둥과 객실 창틀 개념도. 외벽 구성도 크게 보기" aria-haspopup="dialog" title="외벽 구성도 크게 보기">
      <svg id="facade-concept" viewBox="0 0 720 125" fill="none" stroke="currentColor" stroke-width="2" role="img"
        aria-label="지성관 창 사이의 기둥을 비행기 창틀로 표현한 개념도">
        <defs>
          <pattern id="column-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <path d="M0 0V6" stroke="var(--sel)" stroke-width="2"/>
          </pattern>
          <g id="frame-study">
            <rect x="0" y="15" width="53" height="95" rx="22"/>
            <rect x="5" y="20" width="43" height="85" rx="18"/>
          </g>
          <clipPath id="cabin-study">
            ${[439,514,589,664].map(x => `<rect x="${x}" y="20" width="43" height="85" rx="18"/>`).join('')}
          </clipPath>
        </defs>
        <path stroke-opacity=".4" stroke-dasharray="6 4" d="M0 15H720M0 110H720M147 0V125M573 0V125"/>
        <path d="M44 15H121V110H44ZM173 15H250V110H173Z"/>
        <path d="M49 20H116V105H49ZM178 20H245V105H178Z" stroke-width="1"/>
        <path d="M137 6H157V119H137Z" fill="url(#column-hatch)" stroke="var(--sel)"/>
        <path d="M296 62H396M382 49L396 62L382 75" stroke="var(--sel)" stroke-width="3"/>
        <path d="M476 8Q524 10 573 10T670 8M476 117Q524 115 573 115T670 117" stroke-opacity=".5"/>
        <image href="assets/img/media-facade-2026-frame.webp" x="357" y="-28" width="430" height="181" clip-path="url(#cabin-study)"/>
        <path d="M535 15Q563 15 563 40V85Q563 110 535 110H611Q583 110 583 85V40Q583 15 611 15Z" fill="url(#column-hatch)" stroke="var(--sel)"/>
        <use href="#frame-study" x="509"/><use href="#frame-study" x="584"/>
        <use href="#frame-study" x="434"/><use href="#frame-study" x="659"/>
      </svg>
      <span>지성관 기둥</span><span>객실 창틀</span>
    </button>`);

  document.querySelector('#solve .grid').insertAdjacentHTML('afterbegin', `
    <figure class="media-fig site-photo">
      <div class="media">
        <img src="assets/img/media-facade-2026-site.jpg" width="1600" height="1200" loading="lazy" fetchpriority="low"
          alt="지성관 간판 위로 보이는 붉은 벽돌과 유리창, 회색 기둥">
      </div>
      <figcaption>지성관 외벽 · 실측 당시 사진</figcaption>
    </figure>`);

  const sketch = document.querySelector('#proof .ev:first-child .ev-media');
  cover.querySelector('.window-study').addEventListener('click', () => window.v2Lightbox.open(sketch));
  // 원본 구성도의 화소 좌표로만 표시한다. 영상에는 도면을 투영하지 않는다.
  sketch.id = 'facade-plan';
  sketch.insertAdjacentHTML('beforeend', `
    <svg viewBox="0 0 1126 390" class="plan-trace" aria-hidden="true" stroke-width="4" stroke="var(--sel)" fill="none">
      <g>${[102,280,458,636,814].map(x => `<rect x="${x}" y="107" width="109" height="154"/>`).join('')}</g>
      <g><path d="M230 84H256V282H230ZM408 105H434V282H408ZM586 84H612V282H586ZM764 84H790V282H764Z"/></g>
      <g stroke-width="7"><path d="M1048 301L1031 289M976 248L942 179L930 153L880 102M942 179L868 188L823 158M990 201L1003 163L1039 127"/></g>
    </svg>`);
  const guide = document.querySelector('#proof .say');
  guide.insertAdjacentHTML('beforeend', `
    <div class="plan-key" role="radiogroup" aria-label="도면에서 강조할 부분">
      <label><input name="facade-detail" type="radio" aria-controls="facade-plan"><i>1</i><strong>유리창</strong>빛이 흐리게 보일 유리 부분을 도면에 검게 표시했습니다.</label>
      <label><input name="facade-detail" type="radio" aria-controls="facade-plan" checked><i>2</i><strong>기둥</strong>기둥 간격에 맞춰 객실 창을 반복해서 배치했습니다.</label>
      <label><input name="facade-detail" type="radio" aria-controls="facade-plan"><i>3</i><strong>나뭇가지</strong>가지를 피해 글자와 로고를 화면 위쪽 중앙으로 옮겼습니다.</label>
    </div>`);
  const keys = guide.querySelectorAll('input');
  const traces = sketch.querySelectorAll('.plan-trace g');
  const highlight = () => keys.forEach((key, i) => {
    traces[i].classList.toggle('selected', key.checked);
  });
  guide.addEventListener('change', highlight);
  highlight();
}
