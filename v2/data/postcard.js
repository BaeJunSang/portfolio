window.V2_WORKS['nunnunnun-ar'] = {
  title: '눈, 눈, 눈', sub: '이자람 판소리 공연 홍보 엽서 시안', cat: ['cat-media', 'WebAR'], mark: 'POSTCARD',
  eyebrow: '07   /   4인 팀장   ·   엽서 디자인과 AR 연출',
  tagline: '판소리 공연을 소개하는 WebAR 엽서 시안 제작',
  summary: '연말에 안부를 전하는 엽서를 디자인하고 AR 장면을 연출했습니다. 휴대폰에서 썰매가 잘 보이도록 크기와 동선을 조정하고, 엽서를 인식하지 못해도 공연 안내가 열리는지 확인했습니다.',
  spec: [['기간','2026.10–2026.11'], ['과제','경기아트센터 연계 수업 · 미배포 시안'], ['AI','엽서와 AR 제작 전 과정에 활용']],
  tools: ['Blender','three.js','MindAR','JavaScript','Python','GPT Image'],
  hero: { src: '../assets/nunnunnun-ar/front.webp', alt: '탁자 위 스노볼이 그려진 공연 엽서' },
  art: `<button type="button" class="flip-card" aria-label="공연 엽서 뒤집기" aria-pressed="false">
          <span class="paper">
            <img src="../assets/nunnunnun-ar/front.webp" alt="스노볼과 촛불이 놓인 엽서 앞면" fetchpriority="high">
            <img src="../assets/nunnunnun-ar/back.webp" alt="편지를 쓰는 칸과 QR 코드가 있는 뒷면">
          </span>
          <span class="flip-label"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 16C4 15 2 13 2 11c0-3 4-5 10-5s10 2 10 5c0 3-4 5-10 5m3-3-3 3 3 3"/></svg><span aria-live="polite">엽서 뒷면 보기</span></span>
        </button>
        <a class="ar-peek" href="#demo" aria-label="휴대폰에서 썰매가 움직이는 AR 시연 보기">
          <img src="assets/img/postcard-ride.webp" alt="휴대폰에서 썰매가 스노볼 밖으로 달리는 장면">
          <span>▶　AR 시연</span>
        </a>`,
  first: '공연 안내 화면', second: ['#demo','AR 시연 보기'],
  scenes: [
    { type: 'solve', id: 'demo', mark: 'AR', name: 'AR 시연', eyebrow: '02   /   모바일 시연',
      h: '크리스마스 엽서에서 <mark>눈밭으로</mark>',
      body: ['뒷면의 QR 코드를 읽고 앞면을 비추면 유리 덮개가 열립니다. 썰매가 스노볼을 한 바퀴 돌면 카메라가 그 뒤를 따라 눈밭으로 들어갑니다.',
             'AI를 활용해 만든 장면을 휴대폰에서 검수했습니다. 스노볼 뚜껑이 천천히 열리도록 바꾸고 썰매가 도는 반경을 넓혔습니다.'],
      facts: [['148 × 100mm','엽서 시안'],['WebAR','앱 설치 없이 실행']],
      media: { video: '../assets/nunnunnun-ar/ar.mp4', poster: '../assets/nunnunnun-ar/ar.webp', alt: '카메라로 엽서를 인식하고 공연 소개로 넘어가는 모바일 시연' },
      cap: '모바일 화면 녹화' },
    { type: 'gallery', id: 'sleigh', mark: 'SLEIGH', name: '썰매 연출', eyebrow: '03   /   모델링과 동선',
      h: '작은 화면에서도 <mark>썰매를 놓치지 않게</mark>',
      items: [
        {src: '../assets/nunnunnun-ar/lap.webp', alt: '열린 스노볼 주위를 도는 썰매', b: '스노볼 밖으로', t: '덮개가 너무 빨리 열려 속도를 늦췄습니다. 썰매는 밖으로 나올 때 더 크게 보이게 하고 도는 길도 넓혔습니다.'},
        {src: '../assets/nunnunnun-ar/follow.webp', alt: '썰매 위에 앉은 두 목각 인형', b: '두 사람의 뒷모습', t: '처음 만든 인물이 어색해 보였습니다. 원작 속 주인과 일꾼을 나무 장난감처럼 바꿨습니다.'},
        {src: '../assets/nunnunnun-ar/field.webp', alt: '썰매를 뒤에서 바라본 눈밭', b: '눈밭으로', t: '카메라가 썰매 뒤에 바짝 붙을 때 탁자를 눈밭으로 바꿨습니다. 썰매가 멀어지면 눈보라가 거세집니다.'}
      ] },
    { type: 'gallery', id: 'print', mark: 'PRINT', name: '엽서 제작', eyebrow: '04   /   엽서 시안',
      h: '그림과 입체 모형이 <mark>겹치지 않도록</mark>',
      items: [
        {src: '../assets/nunnunnun-ar/front.webp', alt: '눈, 눈, 눈 공연 엽서의 스노볼 그림', b: '엽서 앞면', t: 'Blender로 만든 스노볼과 탁자입니다. 수업에서 시안으로 발표했고 인쇄하거나 배포하지 않았습니다.'},
        {src: '../assets/nunnunnun-ar/plate.webp', alt: '스노볼을 비워 둔 탁자 배경', b: '스노볼을 비운 배경', t: '카메라가 엽서를 찾으면 이 배경을 덮고 빈자리에 3D 스노볼을 띄웁니다. 그림이 그 자리에서 움직이기 시작합니다.'}
      ] },
    { type: 'proof', id: 'proof', mark: 'WEB', name: '공연 소개', eyebrow: '05   /   공연 안내 화면',
      h: '엽서가 인식되지 않아도 <mark>공연 안내까지</mark>',
      items: [
        {src:'assets/img/postcard-hint.png', alt:'엽서 앞면 전체와 빛 반사 안내, 아래 엽서 없이 보기 버튼', b:'10초 뒤 한 번 더 안내', t:'엽서가 잡히지 않으면 빛 반사를 피하고 네 모서리를 모두 비추도록 안내합니다.'},
        {src: '../assets/nunnunnun-ar/scene18.webp', alt: '원작 소설과 공연 정보, 엽서 다시 비추기를 선택하는 메뉴', b: '엽서 없이 보기', t: '아래 버튼을 누르면 스노볼 정지 화면을 거쳐 원작과 공연 정보를 고르는 메뉴가 열립니다.'},
        {src: '../assets/nunnunnun-ar/web.webp', alt: '공연 소개 페이지와 원작 소설 읽기 화면', b: '원작 소설 6쪽과 공연 정보 8쪽', t: '톨스토이의 「주인과 일꾼」은 글로 읽고, 판소리 무대와 출연진은 사진으로 볼 수 있게 나눴습니다.'}
      ] }
  ]
};
