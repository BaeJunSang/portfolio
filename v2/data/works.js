// 대표작 5개의 상세 장면 데이터. js/work.js가 work.html?id=<id> 로 그린다.
// 작품별로 장면 순서를 정한다. 나머지 세 작품은 wave.js, postcard.js, skwt.js에 있다.
// 문구 출처: 사이트 works.js와 주인이 확인한 사실만. 이미지 출처는 tools/scan_assets.py 의 PICK.
// 미디어 { src | video(+poster), alt, contain(도식처럼 자르면 안 되는 그림) }
// 증거 칸에 실제 캡처가 없으면 spec(파일 이름, 담을 것)만 두고 빈칸 규격표를 보인다.
window.V2_ORDER = ['honjae', 'rhythm-game', 'jeonho-vr', 'bisang', 'media-facade-2026', 'new-wave-2022', 'nunnunnun-ar', 'skwt-2026'];
window.V2_WORKS = {
  honjae: {
    title: '혼재', logo: 'assets/img/honjae-logo-white.webp', sub: '5 대 5 거점 점령전 · 맵 3종 설계',
    tagline: '4인 팀장으로 맵 3종 설계와 졸업 전시 PC 6대 운영',
    cat: ['cat-ue', 'UE5 · LEVEL DESIGN'], mark: 'HONJAE',
    eyebrow: '01   /   4인 팀장   ·   OFFLIMITS',
    summary: '거점까지 빨리 가는 정면, 위에서 내려다보는 옥상, 상대의 시선을 피하는 지하로 길을 나눴습니다. 전시 때 첫 스킬 키를 찾지 못한 관람객을 보고 조작 안내를 보완했습니다.',
    spec: [['기간', '2026.03–2026.11'], ['시연', '졸업 전시 나흘간 PC 6대 운영'], ['역할', '동선과 조명 설계, AI를 활용한 캐릭터 3D 제작']],
    tools: ['Unreal Engine', 'Blender', 'Houdini', 'Python', 'Tripo', 'Meshy'],
    hero: { src: 'assets/img/honjae-map-nexus.webp', alt: '넥서스 맵 중앙 거점과 주변 건물, 양쪽에서 올라오는 계단' },
    art: `<img src="assets/img/honjae-map-nexus.webp" alt="넥서스 맵의 중앙 거점과 주변 건물, 양쪽에서 올라오는 계단" fetchpriority="high">
          <a class="map-inset" href="#proof">재질과 성능 비교 ↓</a>`,
    primary: ['#route', '넥서스 진입로 비교'], second: ['#exhibit', '졸업 전시 운영'],
    scenes: [
      { type: 'role', id: 'role', mark: 'ROLE', name: '역할·툴', eyebrow: '02 · 역할과 툴',
        h: '맵 설계부터 <mark>전시 운영까지</mark>',
        items: [
          ['팀장과 팀원의 역할', '저는 일정을 조율하고 맵을 만들었습니다. 팀원들은 기획과 시네마틱, 게임 로직, UI와 웹사이트를 맡았습니다.', ''],
          ['레벨 디자인', '넥서스, 수에르, 아스트라의 구조와 조명을 직접 설계했습니다.', 'Unreal Engine · Blender · Houdini'],
          ['캐릭터 3D 제작', 'AI로 캐릭터 6명의 외형 18종을 모델링하고 원화와 대조했습니다.', 'Tripo · Meshy'],
          ['전시 운영', 'PC 6대를 설치하고 나흘간 전시를 운영했습니다. 방명록에는 약 100건의 글이 남았습니다.', '']
        ],
        media: { video: 'assets/clips/honjae-03-nexus-play.mp4', poster: 'assets/clips/honjae-03-nexus-center.webp', alt: '넥서스에서 캐릭터가 중앙 거점 왼쪽 계단으로 접근하는 플레이 영상' },
        cap: '넥서스 왼쪽 계단과 중앙 거점 · UI와 캐릭터는 팀 작업' },
      { type: 'route', id: 'route', mark: 'ROUTE', name: '동선 설계', eyebrow: '03 · 문제 해결 · 넥서스' },
      { type: 'gallery', id: 'worlds', mark: 'WORLDS', name: '맵 3종', eyebrow: '04 · 결과물 · 맵 3종',
        h: '거점을 중심으로 설계한 <mark>세 전장</mark>',
        items: [
          { video: 'assets/clips/honjae-02-nexus-route.mp4', poster: 'assets/clips/honjae-02-nexus-route.webp', alt: '넥서스 맵 옥상 진입로를 지나가는 화면', b: '넥서스 · 도심 옥상', t: '지상 · 옥상 · 지하로 진입로를 나눈 도심 맵' },
          { video: 'assets/clips/honjae-04-suer-core.mp4', poster: 'assets/clips/honjae-04-suer-core.webp', alt: '수에르 맵 혼천의 거점을 도는 화면', b: '수에르 · 구름 위 신전', t: '조명과 후처리를 직접 조정한 신전 맵' },
          { video: 'assets/clips/honjae-06-astra-cross.mp4', poster: 'assets/clips/honjae-06-astra-cross.webp', alt: '아스트라 맵 운석이 떨어진 교차로', b: '아스트라 · 운석이 떨어진 교차로', t: '상가와 도로가 남은 교차로 한가운데 거점' }
        ] },
      { type: 'solve', id: 'install', mark: 'INSTALL', name: '부스 설치', eyebrow: '05 · 전시 준비   /   경기아트센터',
        h: '커튼 두 장으로 <mark>약 65만 원을 아꼈습니다</mark>',
        body: ['전시를 2주 앞두고 벽에 시트지와 테이프를 붙일 수 없다는 걸 알았습니다. 맞춤 커튼 견적은 약 80만 원으로, 부스 예산 100만 원의 대부분을 차지했습니다.',
               '기성 커튼 두 장을 케이블 타이로 잇고 연결부가 드러나지 않게 천을 접었습니다.'],
        facts: [['약 80만 원', '맞춤 제작 견적'], ['15만 원', '기성 커튼 두 장']],
        media: {src:'assets/img/honjae-curtain.jpg', alt:'혼재 부스의 PC 여섯 대 뒤로 검은 커튼 두 장을 가로로 이은 모습'},
        cap: '전시 PC 뒤 벽면을 덮은 커튼입니다. 가운데 가로로 접힌 부분이 두 장을 이은 자리입니다.' },
      { type: 'gallery', id: 'exhibit', mark: 'EXHIBIT', name: '졸업 전시', eyebrow: '06 · 졸업 전시   /   2026.11.26–29',
        h: '관람객 세 명과 봇 두 명이 <mark>한 팀으로</mark>',
        items: [
          { src: 'assets/img/honjae-booth.webp', alt: '혼재 전시 부스 전경', b: '다음 차례를 기다리며 경기 관전', t: '시연용 PC와 관전용 TV 사이에 배너 두 장을 세워 게임을 하는 자리와 경기를 지켜보는 자리를 나눴습니다.' },
          { src: 'assets/img/honjae-expo-play.webp', alt: '전시장에서 게임을 하는 화면', b: '첫 스킬 사용법 추가', t: '스킬 키를 찾지 못하는 관람객이 있어 처음 스킬을 쓸 때 어떤 키를 누르는지 안내했습니다.' },
          { src: 'assets/img/honjae-booth-pcs.webp', alt: '부스의 PC 자리', b: 'PC 6대에 맞춘 그래픽 설정', t: 'PC마다 사양이 달라 그래픽 품질을 네 단계로 나눴습니다. 고장 난 PC는 개인 장비로 교체했습니다.' }
        ] },
      { type: 'proof', id: 'proof', mark: 'TA', name: '기술 검증', eyebrow: '07 · 기술 검증',
        h: '벽면 재질과 <mark>렌더링 성능 비교</mark>',
        // 같은 크기 슬라이더 둘. probe: 두 장이 생기기 전까지 숨김(DLSS 캡처는 별도 작업 중)
        ba: [
          { before: 'assets/evidence/honjae-before.webp', after: 'assets/evidence/honjae-after.webp',
            alt: ['빗물 자국이 진한 넥서스 벽', '같은 자리, 빗물 자국을 줄인 벽'],
            b: '벽 재질 빗물 자국 조정', t: '같은 카메라 · 빗물 양 1.0→0.3, 진하기 0.9→0.35' },
          { stat: true, src: 'assets/evidence/honjae-dlss-on.webp', alt: '수에르 전경, DLSS Quality 적용 화면',
            b: '전시 후 측정한 GPU 처리 시간 차이 약 28%', t: 'RTX 5070 Ti · 언리얼 에디터에서 수에르의 같은 장면을 설정별로 180프레임씩 측정한 중앙값',   // 뷰포트 2109×910
            bars: [['TSR 원해상도', 12.7], ['DLSS Quality', 9.1]], unit: 'ms' }   // 측정 12.74 → 9.12ms, CSV는 Utopia_Map/Saved/Profiling/CSV
        ],
        items: [
          { src: 'assets/img/honjae-houdini.webp', alt: 'Houdini 생성기로 만든 체력 회복 아이템과 받침', b: 'Houdini 생성기', t: '생성기 12종으로 소품 FBX 28개 출력' },
        ] }
    ]
  },

  'rhythm-game': {
    thumbnail: 'assets/img/rhythm-notes.webp',
    title: '건반형 리듬게임', sub: '블루프린트로 음악 동기화와 입력 판정 구현',
    tagline: '1인 개발 · 음악과 노트의 움직임을 맞추고 건반 입력을 네 등급으로 판정',
    cat: ['cat-rhythm', 'RHYTHM GAME'], mark: 'RHYTHM',
    eyebrow: '02   /   1인 프로젝트   ·   2025',
    summary: '건반을 누른 순간 노트와 판정선 사이의 거리로 등급을 정했습니다. 타격 효과를 줄여 다음 노트가 잘 보인다는 평을 받았지만, 숙련자는 최고 등급을 받기 쉽다고 했습니다.',
    spec: [['기간', '2025.09–2025.12'], ['구분', '수업용 프로토타입'], ['AI 활용', '곡 파일을 읽는 C++ 코드는 Gemini가 작성']],
    tools: ['Unreal Engine', 'Blueprint', 'C++', 'osu! 에디터'],
    hero: { video: 'assets/video/rhythm-game-loop.mp4', poster: 'assets/img/rhythm-game-play.webp', alt: '밝은 노트가 화면 안쪽에서 판정선으로 다가오는 플레이 영상' },
    first: '판정 체험하기', second: ['#solve', '3인 테스트 의견'],
    scenes: [
      { type: 'role', id: 'role', mark: 'ROLE', name: '입력 설계', eyebrow: '02 · 제작 과정',
        h: '건반을 누르면 <mark>어떻게 판정할까?</mark>',
        items: [
          ['곡 정보 읽기', '건반을 누를 순서와 시각을 담은 파일을 읽는 C++ 코드는 Gemini가 작성했습니다.'],
          ['박자 맞추기', '언리얼 엔진의 블루프린트로 박자에 맞춰 노트가 화면 아래 선에 닿게 했습니다.'],
          ['입력 확인하기', '건반을 누른 순간 노트가 판정선에서 얼마나 떨어졌는지 계산했습니다.'],
          ['결과 보여주기', '다음 노트를 가리지 않게 타격 효과를 줄이고 판정마다 글자색을 달리했습니다.']
        ],
        media: { video: 'assets/clips/rhythm-game-02-a.mp4', poster: 'assets/img/rhythm-input.webp', alt: '노트가 판정선에 접근하고 타격 결과가 표시되는 영상' },
        cap: '아래 흰 선에 노트가 닿을 때 누르면 거리 차이가 0에 가까워져 Perfect로 판정됩니다.' },
      { type: 'solve', id: 'solve', mark: 'READ', name: '플레이 테스트', eyebrow: '03 · 3인 플레이 테스트',
        h: '잘 보이는 노트와 <mark>넓은 판정 범위</mark>',
        body: ['리듬게임 국가대표 선수, 노트 배치 제작자, 일반 게이머가 참여했습니다. 다음에 칠 노란색 노트가 잘 보인다는 의견이 나왔습니다.',
               '숙련자는 높은 등급을 받기가 너무 쉽다고 했습니다. 테스트 뒤에도 판정 범위는 그대로 뒀습니다.'],
        facts: [],
        media: { video: 'assets/clips/rhythm-game-03-b.mp4', poster: 'assets/clips/rhythm-game-03-b.webp', fb: 'assets/img/rhythm-game-final.webp', alt: '판정과 연속 성공 횟수가 보이는 플레이 영상' },
        cap: '판정은 가운데에, 연속 성공 횟수는 오른쪽에 표시했습니다.' },
      { type: 'proof', id: 'proof', mark: 'TA', name: '판정 로직', eyebrow: '04 · 블루프린트',
        h: '판정선에 가까울수록 <mark>높은 등급</mark>',
        items: [
          { src: 'assets/img/rhythm-game-blueprint.webp', alt: '노트와 판정선 사이 거리를 네 등급으로 나누고 점수와 콤보를 갱신하는 블루프린트 전체', contain: true, b: '건반을 누른 순간의 거리', t: '노트를 움직이면 판정선과의 거리에 따라 등급이 바뀝니다. 숫자는 게임 속 위치 차이입니다.' }
        ] },
      { type: 'gallery', id: 'play', mark: 'PLAY', name: '프로토타입', eyebrow: '05 · STOVE 인디',
        h: '스토브 등록 후 <mark>외부 배포를 보류한 이유</mark>',
        items: [
          { src: 'assets/img/rhythm-game-stove.webp', alt: '스토브 인디의 프로토타입 리듬게임 등록 화면. DEMO 및 출시 예정으로 표시되어 있다.', contain: true, b: '입력 지연 목표 미달', t: '소개 페이지와 홍보 영상을 제작했지만, 키를 누른 뒤 게임이 반응할 때까지의 지연을 목표치인 3ms 이내로 줄이지 못해 배포를 보류했습니다.' }
        ] }
    ]
  },

  'jeonho-vr': {
    thumbnail: 'assets/img/jeonho-vr-walk-3.webp',
    title: '전호습지 360° VR', sub: '학교 축제용 VR 앱 · 1인 제작 및 납품',
    tagline: '산책로 1.29km 촬영부터 학교 축제용 VR 앱 납품까지 1인 제작',
    cat: ['cat-vr', 'Meta Quest 3'], mark: 'VR',
    eyebrow: '03   /   통진고등학교   ·   2026',
    summary: '학생들이 길가의 풍경을 놓치지 않도록 이동 간격을 약 15m에서 6m로 줄였습니다. 로드뷰에 빠진 산책로 1.29km를 직접 촬영하고 약 3주 만에 VR 앱을 학교에 납품했습니다.',
    spec: [['기간', '2026.09–2026.10'], ['의뢰', '통진고등학교 · 유료 제작'], ['역할', '답사와 360° 촬영, 화면 설계, 앱 개발, 기기 설치']],
    tools: ['Unreal Engine 5', 'OpenXR', 'Meta Quest 3', 'Real-ESRGAN'],
    hero: { src: 'assets/img/jeonho-vr-walk-3.webp', alt: '초록빛 나무 사이로 난 전호습지 나무 데크의 파노라마' },
    art: `<img src="assets/img/jeonho-vr-walk-3.webp" alt="전호습지 나무 데크를 360도로 촬영한 풍경" fetchpriority="high">
          <figcaption class="trail"><span><b>219<small>곳</small></b>이동 지점</span><span><b><small>약 </small>6<small>m</small></b>이동 간격</span></figcaption>`,
    first: '사진 보정 전후 보기', second: ['#solve', '이동 간격 비교'],
    scenes: [
      { type: 'solve', id: 'solve', mark: 'STEP', name: '이동 간격', eyebrow: '02 · 이동 간격',
        h: '멈춰 볼 수 있는 지점을 <mark>88곳에서 219곳으로</mark>',
        body: ['시험판에서는 한 번에 약 15m를 건너뛰어 중간 풍경을 놓치기 쉬웠습니다. 촬영한 영상에서 약 6m마다 사진을 다시 골라 학생들이 멈춰 볼 수 있는 지점을 늘렸습니다.'],
        facts: [['약 15m', '시험판 88곳'], ['약 6m', '납품본 219곳']],
        media: { src: 'assets/img/jeonho-vr-map.webp', alt: '시험판 탐방 지도. 현재 지점 1, 총 88곳 중 45번 지점의 풍경을 미리 보는 화면', contain: true },
        cap: '시험판 지도 · 왼쪽 아래 흰색 점이 현재 위치인 1번, 노란색 점이 미리 보는 45번 지점입니다.' },
      { type: 'role', id: 'role', mark: 'ROLE', name: '탐방 경로', eyebrow: '03 · 답사와 촬영',
        h: '학교와 정한 촬영 구간 <mark>편도 1.29km</mark>',
        items: [
          ['촬영 범위 결정', '답사 뒤 기존 로드뷰에서 빠진 구간을 찾아 학교와 촬영 범위를 정했습니다.'],
          ['34분간 360° 촬영', '왕복 촬영한 영상에서 되돌아오는 길을 빼고 편도 1.29km를 앱에 담았습니다.'],
          ['흔들림이 적은 장면 선별', '각 지점을 지나는 0.5초 동안의 화면을 비교해 윤곽이 가장 선명한 한 장을 골랐습니다.'],
          ['헤드셋으로 왕복 확인', 'AI의 도움으로 사진 선별과 경로 연결을 자동화했습니다. 버튼을 배치하고 길이 양방향으로 이어지는지 직접 확인했습니다.']
        ],
        media: { src: 'assets/img/jeonho-vr-route.webp', alt: '360° 카메라의 GPS 기록으로 그린 전호습지 탐방로', contain: true },
        cap: 'GPS 기록에서 추린 편도 1.29km의 탐방 경로' },
      { type: 'gallery', id: 'app', mark: 'APP', name: '체험 안내', eyebrow: '04 · 축제 체험',
        h: '헤드셋 한 대로 <mark>다음 학생도 출발점에서</mark>',
        items: [
          { src: 'assets/img/jeonho-vr-road.webp', alt: '산책로 앞쪽의 이동 표시', b: '길 위의 점을 선택해 이동', t: '컨트롤러로 점을 가리키고 방아쇠를 당깁니다. A와 B로 앞뒤를 오가거나 지도에서 먼 지점으로 바로 갈 수도 있습니다.' },
          { src: 'assets/img/jeonho-vr-welcome.webp', alt: '앱 시작 시 나타나는 컨트롤러 조작 안내', contain: true, b: '초기화 실패에 대비한 테스트', t: 'PC 시험판에서 사진 로딩 시간을 초과하도록 설정했습니다. 기존 위치와 이동 기록이 유지되고, 재시도하면 첫 화면이 열리는지 확인했습니다.' },
          { src: 'assets/img/jeonho-vr-settings.webp', alt: '처음 상태로 초기화 버튼과 보정본 선택이 있는 탐방 설정', contain: true, b: '다음 학생에게 넘기기 전', t: '‘처음 상태로 초기화’를 누르면 이동 기록을 지우고 출발점에서 보정본과 조작 안내를 다시 표시합니다. Quest 3에 219개 지점의 사진을 설치했습니다.' }
        ] },
      { type: 'proof', id: 'proof', mark: 'TA', name: '화질 비교', eyebrow: '05 · Quest 3 착용 테스트',
        h: '같은 자리에서 <mark>원본과 보정본을 비교했습니다</mark>',
        items: [
          { src: 'assets/img/jeonho-vr-upscale.webp', alt: '왼쪽 원본과 오른쪽 보정본에서 나뭇가지와 전선의 선명도 차이', contain: true, b: '나뭇가지가 또렷해질수록 길어진 로딩', t: '사진을 더 선명하게 만들자 로딩이 길어지고 앱이 꺼지기도 했습니다. 보정 강도를 조절한 뒤 보정본을 기본으로 설정했습니다. 원본도 선택할 수 있습니다.' },
          { src: 'assets/img/jeonho-vr-nadir.webp', alt: '사진 하단의 촬영자를 가리기 전과 후', contain: true, b: '발밑에는 학교 로고를', t: '아래를 보거나 확대해도 촬영자가 보이지 않게 지점마다 가리는 범위를 맞췄습니다.' }
        ] }
    ]
  },

  bisang: {
    thumbnail: 'assets/img/bisang-final.webp',
    title: '비상(飛翔)', sub: '2인 제작 · 음향은 팀원 담당',
    tagline: '병풍 속 나비가 도시에 남긴 빛의 궤적',
    cat: ['cat-media', '기획·연출·영상 제작 전담'], mark: 'BISANG',
    eyebrow: '04   /   DMAF 2026 출품   ·   1분 미디어아트',
    summary: '희망이 일상으로 퍼지는 모습을 병풍에서 날아오른 나비로 표현했습니다. 지하철에서 빌딩으로 넘어갈 때 비행이 끊겨 보이지 않도록 두 카메라의 상승 속도를 맞췄습니다.',
    spec: [['기간', '2026.03–2026.06'], ['팀', '2인 · 캡스톤 디자인 수업'], ['역할', '기획부터 영상 제작까지 전담']],
    tools: ['Unreal Engine', 'Blueprint', 'Niagara', 'Sequencer'],
    hero: { video: 'assets/clips/bisang-05-building.mp4', poster: 'assets/clips/bisang-05-building.webp', alt: '빌딩을 따라 푸른 빛의 궤적을 남기며 나는 나비' },
    primary: ['../assets/bisang/film.mp4', '1분 전체 영상 보기'], second: ['#solve', '7초 장면 전환 분석'],
    scenes: [
      { type: 'solve', id: 'solve', mark: 'RISE', name: '장면 전환', eyebrow: '02 · 장면 전환   /   7초 발췌',
        h: '두 카메라로 이은 <mark>한 번의 비행</mark>',
        body: ['지하철에서 지상으로 올라갈 때, 두 카메라의 속도가 달라 비행이 끊겨 보였습니다.',
               '터널이 어두워질 때 카메라를 바꿨습니다. 터널 천장에서 계단 위로 시선이 이어지도록 암전 양쪽의 상승 속도를 맞췄습니다.'],
        facts: [['00:36.2', '암전 전 · 터널'], ['00:36.9', '암전 후 · 계단']],
        media: { video: 'assets/clips/bisang-crossing.mp4', poster: 'assets/clips/bisang-crossing.webp', alt: '객차 문과 어두운 터널을 지나 계단 위 밤거리로 이어지는 나비의 비행' },
        cap: '본편 33.5초부터 40.5초까지 · 장소를 누르면 해당 장면에서 멈춥니다.' },
      { type: 'proof', id: 'proof', mark: 'TA', name: '움직임과 빛', eyebrow: '03 · 움직임과 빛',
        h: '날갯짓을 따라 <mark>빛이 흩어지도록</mark>',
        items: [
          { src: 'assets/clips/bisang-05-building.webp', alt: '빌딩을 따라 날아가는 나비 뒤로 흩어지는 푸른빛과 보랏빛 입자', b: '빌딩 외벽을 따라 오르는 나비', t: '완성 영상 중 한 장면' },
          { src: 'assets/img/bisang-sequence.webp', alt: 'Sequencer의 카메라와 나비 키프레임', contain: true, b: 'Sequencer · 비행 경로', t: '나비가 날아갈 곡선을 먼저 그렸습니다. 나비가 방향을 바꿀 때마다 카메라의 위치와 각도를 맞췄습니다.' },
          { src: 'assets/img/bisang-particles.webp', alt: 'Niagara 입자 설정 화면', contain: true, b: 'Niagara · 빛의 궤적', t: '직접 만든 입자의 방향과 속도를 조절해 나비 뒤로 푸른빛과 보랏빛이 번지게 했습니다.' }
        ] },
      { type: 'gallery', id: 'scenes', mark: 'SCENES', name: '다섯 공간', eyebrow: '04 · 다섯 공간',
        h: '나비가 지나온 <mark>다섯 공간</mark>',
        items: [
          { video: 'assets/clips/bisang-01-screen.mp4', poster: 'assets/clips/bisang-01-screen.webp', alt: '병풍에 그려진 나비들 사이에서 날아오르는 푸른 나비', b: '병풍', t: '그림 속 나비 한 마리가 푸른빛을 띠며 날개를 폅니다.' },
          { video: 'assets/clips/bisang-02-garden.mp4', poster: 'assets/clips/bisang-02-garden.webp', alt: '햇빛이 비치는 잔디밭을 낮게 나는 나비', b: '잔디밭', t: '풀잎 가까이 날던 나비가 햇빛 속으로 멀어집니다.' },
          { video: 'assets/clips/bisang-03-subway.mp4', poster: 'assets/clips/bisang-03-subway.webp', alt: '초록색 좌석과 손잡이 사이로 날아가는 나비', b: '지하철', t: '객차 안으로 들어온 나비가 좌석 사이를 날아갑니다.' },
          { video: 'assets/clips/bisang-05-building.mp4', poster: 'assets/clips/bisang-05-building.webp', alt: '어두운 빌딩의 창을 따라 길게 이어지는 입자', b: '빌딩 외벽', t: '나비가 창을 따라 오르며 수직으로 긴 빛줄기를 남깁니다.' },
          { video: 'assets/clips/bisang-06-city.mp4', poster: 'assets/clips/bisang-06-city.webp', alt: '도시의 밤과 옥상 위에 퍼지는 푸른빛', b: '밤의 옥상', t: '옥상 위로 흩어진 빛이 잦아들고 푸른 나비만 남습니다.' }
        ] },
      { type: 'role', id: 'role', mark: 'ROLE', name: '제작진', eyebrow: '05 · 제작진',
        h: '병풍에서 시작한 <mark>1분의 비행</mark>',
        items: [
          ['기획 · 연출', '다섯 공간의 구성과 카메라 동선, 편집과 최종 렌더링', ''],
          ['나비', '기존 나비 모델의 날갯짓 속도를 조절하고 비행 경로와 빛 입자를 제작', 'Blueprint · Niagara'],
          ['오디오', '팀원 담당', '']
        ],
        media: { video: 'assets/clips/bisang-00-room.mp4', poster: 'assets/clips/bisang-00-room.webp', alt: '책상 너머 민화 병풍으로 다가가는 카메라' },
        cap: '첫 장면 · 병풍이 놓인 방' }
    ]
  },

  'media-facade-2026': {
    title: '지성관 미디어파사드', sub: '〈공항으로 간 학생회〉 · 객실 장면 6초',
    tagline: '지성관 외벽용으로 설계해 별도 공간에서 상영한 축제 영상',
    cat: ['cat-facade', '외벽용 설계 · 별도 공간 상영'], mark: 'FACADE',
    eyebrow: '05   /   대학 축제   ·   2026.04–2026.05',
    summary: '창 사이 기둥을\n비행기 창틀로',
    spec: [['팀장', '15인 팀 운영 · 세 파트에 5명씩 배정'], ['공동 제작', '후배 한 명과 객실 구성·카메라 연출·편집'], ['완성본', '1분 47초 · 외벽용 프로젝터를 구하지 못해 다른 공간에서 상영']],
    tools: ['Unreal Engine', 'Blender', 'MadMapper', 'Photoshop', 'Premiere Pro', 'After Effects'],
    hero: { video: 'assets/clips/media-facade-2026-06-windows.mp4', poster: 'assets/clips/media-facade-2026-06-windows.webp', alt: '객실 창이 나란히 이어지는 완성 영상의 한 장면' },
    first: '외벽 구성도 보기', second: ['#solve', '실측 사진 보기'],
    scenes: [
      { type: 'solve', id: 'solve', mark: 'WINDOW', name: '외벽 실측', eyebrow: '02 · 지성관 외벽 실측',
        h: '기둥 간격에 맞춘 <mark>객실 창</mark>',
        body: ['유리를 통과하는 빛 때문에 창에서는 영상이 흐릿해질 거라고 봤습니다. 도면에서 유리창은 검게 표시하고, 창 사이 기둥에 맞춰 객실 창틀을 배치했습니다.'],
        facts: [['3,440 × 1,440', '완성본 해상도'], ['1분 47초', '전체 길이']],
        media: { video: 'assets/clips/media-facade-2026-07-transition.mp4', poster: 'assets/clips/media-facade-2026-07-transition.webp', alt: '객실 창에서 구름 위 비행기로 이어지는 전환' },
        cap: '객실 창에서 구름 위로 · 4.5초 발췌' },
      { type: 'proof', id: 'proof', mark: 'TA', name: '투사 설계', eyebrow: '03 · 투사 설계',
        h: '지성관 외벽에 맞춘 <mark>화면 설계</mark>',
        items: [
          { src: 'assets/img/media-facade-2026-sketch.webp', alt: '창과 기둥, 나뭇가지 위치를 표시한 외벽 구성도', contain: true, b: '지성관 외벽 구성도', t: '1 유리창 · 2 기둥 · 3 나뭇가지' },
          { video: 'assets/clips/media-facade-2026-hero.mp4', poster: 'assets/clips/media-facade-2026-hero.webp', alt: '해 질 무렵 비행기 조종실에 나란히 앉은 두 인물', b: '조종실 · 4초 발췌', t: '축제 주제 ‘비상’에 맞춰 학교생활을 안내하는 학생회를 기장에 빗댔습니다.' }
        ] },
      { type: 'role', id: 'role', mark: 'ROLE', name: '제작과 상영', eyebrow: '04 · 제작과 상영',
        h: '후배들이 만든 소품으로 <mark>객실을 채웠습니다</mark>',
        items: [
          ['팀 운영', '기획·모델링·영상 연출에 5명씩 배정했습니다. 1학년의 제작 실습을 돕기 위해 파트마다 부팀장을 뒀습니다.', ''],
          ['공동 제작', '1학년이 만든 소품으로 후배 한 명과 객실을 구성했습니다. 카메라 연출과 편집도 함께했습니다.', ''],
          ['AI 활용', '팀이 만든 모델과 장면을 바탕으로 스토리보드 이미지와 영상 일부를 생성했습니다.', ''],
          ['상영', '외벽에 쓸 프로젝터를 구하지 못해 다른 공간에서 완성 영상을 상영했습니다.', ''],
        ],
        media: { video: 'assets/clips/media-facade-2026-04-meal.mp4', poster: 'assets/clips/media-facade-2026-04-meal.webp', alt: '기내식이 놓인 기내 장면' },
        cap: '기내식 장면 · 승객의 시점에서 내려다본 식판' },
      { type: 'gallery', id: 'scenes', mark: 'FLIGHT', name: '비행 장면', eyebrow: '05 · 비행 장면',
        h: '〈공항으로 간 학생회〉 <mark>다섯 장면</mark>',
        items: [
          { video: 'assets/clips/media-facade-2026-01-baggage.mp4', poster: 'assets/clips/media-facade-2026-01-baggage.webp', alt: '스티커가 붙은 가방이 차례로 지나가는 수하물 벨트', b: '공항', t: '벨트 위의 가방' },
          { video: 'assets/clips/media-facade-2026-02-takeoff.mp4', poster: 'assets/clips/media-facade-2026-02-takeoff.webp', alt: '해 질 녘 관제탑 창 너머로 보이는 비행기', b: '이륙', t: '관제탑의 노을' },
          { video: 'assets/clips/media-facade-2026-03-cabin.mp4', poster: 'assets/clips/media-facade-2026-03-cabin.webp', alt: '카트를 밀고 객실 통로를 지나는 승무원', b: '기내', t: '통로와 승객들' },
          { video: 'assets/clips/media-facade-2026-08-cruise.mp4', poster: 'assets/img/media-facade-2026-flight.webp', alt: '구름 위를 나는 비행기', b: '순항', t: '구름 위 비행' },
          { video: 'assets/clips/media-facade-2026-05-passport.mp4', poster: 'assets/clips/media-facade-2026-05-passport.webp', alt: '여권이 펼쳐지고 푸른 도장이 찍히는 장면', b: '입국', t: '여권에 찍힌 도장' }
        ] }
    ]
  }
};
