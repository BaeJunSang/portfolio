window.V2_WORKS['skwt-2026'] = {
  title: 'SKWT 2026', sub: '7인 디자인팀 · 재킷과 가로 이미지 제작',
  tagline: '작곡가와 두 곡의 분위기를 논의하고, 결승과 최종 결승에 쓰인 재킷 두 점을 만들었습니다.',
  cat: ['cat-rhythm', 'COVER ART'], mark: 'SKWT', eyebrow: '08   /   osu! 리듬게임 대회',
  summary: '작곡가와 상의해 두 곡의 제목을 장면으로 옮겼습니다. 결승곡은 푸른 숲에 눈발을 겹쳐 질주하는 느낌을 살렸습니다. 최종 결승곡은 유리가 깨지며 파편이 카메라 앞으로 튀는 순간을 담았습니다.',
  spec: [['기간', '2026.01–2026.02'], ['재킷', '3,000 × 3,000 px · 2점'], ['가로', '1,920 × 1,080 px · 쇼케이스용 2점'], ['AI', '일부 이미지 소재 제작에 활용']],
  tools: ['Photoshop', 'Unreal Engine'],
  hero: { src: 'assets/img/skwt-shards.webp', alt: 'Dance with Glass Shards 재킷' },
  art: `
    <div class="player" role="group" aria-label="SKWT 결승곡 플레이어">
      <audio preload="none"></audio>
      <div class="jackets">
        <figure>
          <div class="media"><span>결승곡</span><img src="assets/img/skwt-snowy.webp" alt="Snowy Rush!! 재킷" width="1920" height="1920" fetchpriority="high"></div>
          <button type="button" class="track" data-track="snowy" data-duration="166.896" aria-pressed="true">
            <b>Snowy Rush!!</b><span>작곡 Diarin</span><time>2:47</time><span class="sr-live">재생</span>
          </button>
          <a class="album" href="#snowy" aria-label="결승곡 Snowy Rush!! 재킷 제작 과정">재킷 제작 과정</a>
          <figcaption hidden>Snowy Rush!! · 작곡 Diarin</figcaption>
        </figure>
        <figure>
          <div class="media"><span>최종 결승곡</span><img src="assets/img/skwt-shards.webp" alt="Dance with Glass Shards 재킷" width="1920" height="1920" fetchpriority="high"></div>
          <button type="button" class="track" data-track="shards" data-duration="112.2" aria-pressed="false">
            <b>Dance with Glass Shards</b><span>작곡 Labyrinth</span><time>1:52</time><span class="sr-live">재생</span>
          </button>
          <a href="#shards" aria-label="최종 결승곡 Dance with Glass Shards 파편 합성 과정">파편 합성 과정</a>
          <figcaption hidden>Dance with Glass Shards · 작곡 Labyrinth</figcaption>
        </figure>
      </div>
      <div class="transport">
        <button type="button" class="player-prev" aria-label="이전 곡"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h3v16H4zm16 0v16L8 12z"/></svg></button>
        <button type="button" class="player-play" aria-label="재생"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l15-9z"/></svg></button>
        <button type="button" class="player-next" aria-label="다음 곡"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 4h3v16h-3zM4 4v16l12-8z"/></svg></button>
        <time class="elapsed">0:00</time>
        <input class="player-seek" type="range" min="0" max="166.896" step=".001" value="0" aria-label="재생 위치">
        <time class="total">2:47</time>
      </div>
      <p class="player-status" role="status"></p>
    </div>`,
  first: '쇼케이스 적용 화면',
  scenes: [
    { type: 'gallery', id: 'snowy', mark: '01', name: '결승곡', eyebrow: '01   /   결승   ·   Diarin',
      h: 'Snowy Rush!!',
      items: [
        { src: 'assets/img/skwt-process-snow-gray.webp', alt: '회색 배경에 곡명을 왼쪽, 눈 결정을 오른쪽에 놓은 시안', b: '01　눈송이를 품은 글자', t: '포토샵에서 곡명과 눈 결정을 따로 작업하고, Snowy의 ‘o’ 안에 눈송이를 넣었습니다.' },
        { src: 'assets/img/skwt-process-snow-blue.webp', alt: '푸른 숲과 눈발을 겹치고 모서리에 장식을 더한 시안', b: '02　푸른 숲을 배경으로', t: '푸른 숲 위에 눈발을 겹치고 모서리를 작은 눈 결정으로 장식했습니다.' },
        { src: 'assets/img/skwt-snowy.webp', alt: '결정을 위에, 곡명을 아래에 배치한 최종 재킷', b: '03　최종 재킷', t: '눈 결정을 위로 옮겨 잘렸던 오른쪽 가지까지 담고, 곡명을 아래에 놓았습니다.' }
      ] },
    { type: 'gallery', id: 'shards', mark: '02', name: '최종 결승곡', eyebrow: '02   /   최종 결승   ·   Labyrinth',
      h: 'Dance with <mark>Glass Shards</mark>',
      items: [
        { src: 'assets/img/skwt-process-glass-level.webp', alt: '어두운 방의 양쪽에 촛불이 있고 인물 뒤에서 빛이 비치는 언리얼 렌더', b: '01　언리얼 엔진으로 만든 공간', t: '인물 뒤로 빛이 들어오고 양옆에 촛불이 보이도록 공간을 구성했습니다.' },
        { src: 'assets/img/skwt-process-glass-flight.webp', alt: '같은 언리얼 장면에서 인물 주위에 유리 파편이 흩어진 프레임', b: '02　파편의 움직임', t: '언리얼 엔진에서 렌더링한 392장 중 유리 파편이 카메라를 향해 튀는 순간입니다.' },
        { src: 'assets/img/skwt-process-glass-draft.webp', alt: '인물 양옆에 유리 조각을 합성하고 아래쪽에 한 줄로 곡명을 넣은 초안', b: '03　포토샵 합성', t: '인물과 유리 파편을 별도 레이어로 겹치고, 아래에 곡명을 한 줄로 넣었습니다.' },
        { src: 'assets/img/skwt-process-glass-final.webp', alt: 'SHARDS에 금이 간 유리 질감을 더한 최종 가로 이미지', b: '04　가로 이미지 완성', t: 'SHARDS를 둘째 줄에 크게 쓰고 금이 간 유리 질감을 입혔습니다.' }
      ] },
    { type: 'proof', id: 'proof', mark: 'LIVE', name: '쇼케이스', eyebrow: 'SKWT 2026   /   쇼케이스',
      h: '소개 영상에 쓰인 <mark>가로 이미지 두 점</mark>',
      items: [
        { src: '../assets/skwt-2026/show-snowy.webp', alt: 'Snowy Rush!! 쇼케이스 영상 캡처', b: 'Snowy Rush!!', t: '정사각형 재킷에서는 눈 결정 아래에 곡명을 넣고, 가로 화면에서는 왼쪽으로 옮겼습니다.' },
        { src: '../assets/skwt-2026/show-shards.webp', alt: 'Dance with Glass Shards 쇼케이스 영상 캡처', b: 'Dance with Glass Shards', t: '인물을 중심에 둔 가로 이미지가 플레이 화면 오른쪽에 쓰였습니다.' }
      ] }
  ],
  links: [
    ['Snowy Rush!! 영상', 'https://www.youtube.com/watch?v=n_EJOzphGhU'],
    ['Dance with Glass Shards 영상', 'https://www.youtube.com/watch?v=AFmMbR9TfeQ'],
    ['대회 페이지', 'https://osu.ppy.sh/community/forums/topics/2158070']
  ]
};
