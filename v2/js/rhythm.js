if (document.documentElement.dataset.work === 'rhythm-game') {
  const caption = document.querySelector('#proof .ev figcaption');
  const grades = [[40, 'Perfect'], [75, 'Great'], [150, 'Good'], [Infinity, 'Miss']];
  const demo = document.createElement('div');
  demo.className = 'judge-demo';
  demo.innerHTML = `
    <label for="judge-distance">판정선과 거리</label>
    <output for="judge-distance"></output>
    <input id="judge-distance" type="range" min="-200" max="200" value="0" aria-describedby="judge-tip">
    <div aria-hidden="true"><span>빠름</span><strong>판정선</strong><span>늦음</span></div>
    <dl aria-label="거리별 판정 기준">${grades.map(([max, grade], i) => `
      <div><dt>${grade}</dt><dd>${i ? grades[i-1][0] + ' 초과' : ''} ${isFinite(max) ? max + ' 이하' : ''}</dd></div>`).join('')}</dl>
    <p id="judge-tip">이 판정은 위치 기준입니다. 키를 누른 뒤의 반응 시간은 따로 측정해야 합니다.</p>`;
  const note = demo.querySelector('input');
  const result = demo.querySelector('output');
  const levels = demo.querySelectorAll('dl div');
  // 판정 블루프린트의 위치 차이 기준. 화면은 원리 설명용이며 지연 시간 측정과 무관하다.
  function judge() {
    const distance = Math.abs(note.valueAsNumber);
    const index = grades.findIndex(([max]) => distance <= max);
    result.textContent = distance + ' · ' + grades[index][1];
    levels.forEach((row, i) => row.classList.toggle('selected', i === index));
    note.setAttribute('aria-valuetext', (distance ? (note.value < 0 ? '빠름' : '늦음') : '판정선') + ', 거리 ' + result.textContent);
  }
  note.oninput = judge;
  judge();
  caption.append(demo);
}
