// 사이트의 내용은 이 파일에서만 고친다. 고친 뒤에는 node check.js 로 검사한다.
// - WORKS 순서가 곧 노출 순서다.
// - numbers에는 자료에 있는 숫자만 쓴다. 아직 재지 못한 숫자는 "측정 필요" 주석으로만 남기고 화면에는 내보내지 않는다.
// - shots: [그림 경로, 설명]. 설명은 그림에 실제로 보이는 것만 짧게 쓴다.
// - big / sub: 스테이지 화면에 크게 뜨는 이름과 곁이름. title을 나눈 것이라 새 말을 만들지 않는다.
// - assumption(선택): 컨셉 프로젝트일 때 어떤 가정으로 설계했는지.
const ME = {
  name: "배준상",
  role: "인터랙티브 콘텐츠 디자이너",
  intro: "Unreal Engine으로 게임, 미디어파사드, VR 콘텐츠를 기획하고 직접 만듭니다.",
  email: "tkstka4242@gmail.com",
  art: "assets/bisang/final.webp", // 첫 화면 배경
  school: "동아방송예술대학교 뉴미디어콘텐츠과 (졸업 예정)",
  about:
    "짧은 순간 시선을 붙잡고, 그 순간이 지난 뒤에도 오래 남는 표현에 끌려 왔습니다. 영상 제작으로 시작한 관심이 광고를 거쳐 건물 외벽을 무대로 쓰는 미디어파사드까지 넓어졌고, 지금은 관람객이 직접 마주하는 전시를 만들고 싶습니다.",
  unreal: ["Blueprint", "C++", "Niagara", "Sequencer"],
  history: [
    ["2026", "NPS 니콘 프로페셔널 서비스 회원"],
    ["2025", "초경량비행장치 조종자 4종"],
    ["2023", "뉴미디어콘텐츠과 과동아리 V-CON 회장"],
  ],
  tools: [
    ["3D", "Unreal Engine · Blender"],
    ["XR", "Meta Quest 3 · OpenXR"],
    ["영상", "Premiere Pro · After Effects"],
    ["매핑", "MadMapper"],
    ["그래픽", "Photoshop · Illustrator"],
    ["AI", "Tripo · Meshy · ChatGPT · Claude"],
  ],
};

const WORKS = [
  {
    id: "rhythm-game",
    big: "자작 리듬게임",
    title: "자작 리듬게임",
    year: 2025,
    kind: "게임",
    tagline: "기획부터 배포까지 혼자 만든 리듬게임",
    overview:
      "DEEMO, CHUNITHM 같은 건반형 리듬게임을 직접 만들어 보려고 시작했습니다. 리듬게임을 하는 사람이 노트가 몰리는 구간에서도 판정을 믿고 칠 수 있게 하는 것이 목표였습니다.",
    problem: "노트와 이펙트가 겹치는 고밀도 패턴에서 렌더링이 막혀 프레임이 떨어졌습니다. 프레임이 떨어지면 판정을 믿을 수 없게 됩니다.",
    process:
      "osu! 에디터 채보(.osu)를 언리얼이 바로 읽도록 C++ 모듈을 짜고, 블루프린트로 Perfect부터 Miss까지 판정을 만들었습니다. 프레임은 연출을 덜어 내지 않고 이펙트 구조와 렌더링 순서를 새로 짜서 해결했습니다.",
    result: "화려한 연출을 유지한 채 고밀도 구간의 프레임 저하를 잡았고, 스토브 인디에 프로토타입으로 등재했습니다.",
    client: "개인 프로젝트 (가상현실콘텐츠 수업 기말 과제)",
    role: "기획, 그래픽, 개발, 배포",
    period: "2025.09–2025.12",
    team: "1인",
    tools: ["Unreal Engine", "C++", "osu! 에디터"],
    numbers: [["1인", "기획부터 배포까지"], ["4단계", "입력 판정"]], // 측정 필요: 고밀도 구간 프레임(고치기 전 → 후), 스토브 인디 플레이 수
    hero: "assets/rhythm-game/final.webp",
    video: "assets/rhythm-game/loop.mp4",
    shots: [
      ["assets/rhythm-game/sketch.webp", "입력 판정 블루프린트"],
      ["assets/rhythm-game/stove.webp", "스토브 인디 등재 페이지"],
    ],
    link: ["스토브에서 해 보기", "https://store.onstove.com/ko/games/103447"],
  },
  {
    id: "media-facade-2026",
    big: "공항으로 간 학생회",
    title: "공항으로 간 학생회",
    year: 2026,
    kind: "미디어파사드",
    tagline: "총학생회를 기장에 빗댄 외벽 3D 영상",
    overview:
      "학교 축제 때 지성관 외벽에 틀 미디어파사드 영상입니다. 총학생회가 기장이 되어 학우들을 목적지까지 안전하게 데려가겠다는 메시지를, 축제를 찾은 학우들이 건물 한 면에서 보게 하려고 만들었습니다.",
    problem: "현장에서 외벽을 재 보니 화면을 통째로 쏘면 창문으로 빛이 새고, 건물 앞 나뭇가지가 그림을 가렸습니다.",
    process:
      "창문은 검은 면으로 막고 창 사이 기둥을 비행기 창틀로 삼았으며, 글자와 로고는 가지에 안 걸리는 위쪽 가운데로 모았습니다. 팀원 15명은 기획, 모델링, 시네마틱 세 파트로 나눠 이끌었습니다.",
    result: "2580×1080 외벽 실측에 맞춘 영상을 끝까지 완성했습니다. 출력 장비를 구하지 못해 현장 송출은 못 했습니다.",
    client: "교내 축제 프로젝트", // 의뢰 주체 확인 필요
    role: "팀장, 기획, 스토리보드, 캐릭터 모델링, 영상 총괄",
    period: "2026.04–2026.05",
    team: "15인 중 팀장",
    tools: ["Unreal Engine", "Blender", "MadMapper", "Photoshop", "Premiere Pro", "After Effects"],
    numbers: [["15명", "팀원 (3개 파트)"], ["2580×1080", "실측한 외벽 한 면"]],
    hero: "assets/media-facade-2026/final.webp",
    video: "assets/media-facade-2026/loop.mp4",
    shots: [
      ["assets/media-facade-2026/sketch.webp", "외벽 실측을 바탕으로 잡은 투사 구성"],
      ["assets/media-facade-2026/baggage.webp", "수하물 레인 장면"],
      ["assets/media-facade-2026/windows.webp", "비행기 창 장면"],
      ["assets/media-facade-2026/cabin.webp", "기내 장면"],
      ["assets/media-facade-2026/flight.webp", "구름 위 비행 장면"],
      ["assets/media-facade-2026/props.webp", "소품 장면"],
    ],
  },
  {
    id: "honjae",
    big: "혼재", sub: "HONJAE",
    title: "혼재 (HONJAE)",
    year: 2026,
    kind: "게임",
    tagline: "세계가 바뀌는 3 대 3 대전의 맵 설계",
    overview:
      "졸업 전시에서 관람객이 직접 해 보는 3 대 3 거점 점령 게임입니다. 한 사람 안에 세 세계의 자아가 겹쳐 있다는 설정이라 세계마다 맵이 따로 필요했고, 팀장으로서 그 맵 세 개의 레벨 디자인을 전부 맡았습니다.",
    problem: "FPS를 하다가 갑자기 다른 사람이 되는 느낌을 주려면 세 맵의 분위기와 구조가 확실히 달라야 했습니다. 블록아웃을 시작한 뒤로는 맵 크기와 캐릭터 스킬 균형을 가장 많이 고쳤습니다.",
    process:
      "넥서스 맵을 동선 도면, 블록아웃, 아트 패스 순으로 먼저 완성한 뒤 아스트라와 수에르도 같은 순서로 만들었습니다. 캐릭터 18폼은 Tripo로 생성한 모델의 얼굴과 키 비율을 컨셉 아트에 맞게 손본 다음 리깅했습니다.",
    result: "2026년 11월 26일부터 29일까지 전시장에서 관람객이 6명씩 PC 6대로 세 맵을 돌며 대전했습니다.",
    client: "졸업 작품 (팀 OFF LIMITS)",
    role: "팀장, 레벨 디자이너(맵 3종), 캐릭터 18폼 모델링·리깅",
    period: "2026.03–2026.11",
    team: "4인 중 팀장",
    tools: ["Unreal Engine", "Blender", "Tripo", "Meshy"],
    numbers: [["3종", "플레이 가능한 맵"], ["18폼", "캐릭터 6명 × 세 세계"]], // 측정 필요: 전시 플레이 인원
    hero: "assets/honjae/final.webp",
    video: "assets/honjae/loop.mp4",
    shots: [
      ["assets/honjae/sketch.webp", "넥서스 맵 동선 도면"],
      ["assets/honjae/blockout.webp", "넥서스 블록아웃"],
      ["assets/honjae/astra.webp", "아스트라 맵"],
      ["assets/honjae/suer.webp", "수에르 맵"],
      ["assets/honjae/characters.webp", "캐릭터 6명의 18폼"],
      ["assets/honjae/play-nexus.webp", "넥서스 플레이 화면"],
      ["assets/honjae/play-suer.webp", "수에르 플레이 화면"],
    ],
  },
  {
    id: "jeonho-vr",
    big: "전호습지", sub: "360° VR",
    title: "전호습지 360° VR",
    year: 2026,
    kind: "VR",
    tagline: "습지 산책로 1.29km를 걷는 VR 앱",
    overview:
      "통진고등학교가 축제 체험 콘텐츠로 의뢰해 만든 Quest 3 탐방 앱입니다. 축제에 온 사람들이 헤드셋 한 대를 번갈아 쓰기 때문에, 누구든 혼자 바로 시작해 전호습지를 걸어 볼 수 있어야 했습니다.",
    problem: "산책로가 지도 서비스에 없어서 현장을 직접 찍어야 했습니다. 첫 시험판은 88지점이라 한 번에 15m쯤 건너뛰었고, 걷는다는 느낌이 들지 않았습니다.",
    process:
      "9월 22일 360° 카메라로 34분간 촬영하고, GPS 기록에서 되돌아온 구간을 뺀 1.29km를 경로로 잡았습니다. 지점 간격을 6m 정도로 좁혀 219지점으로 늘리고, 시작 화면에는 컨트롤러 그림과 버튼 안내를 넣었습니다.",
    result: "360° 사진 219장을 이은 앱을 일정 안에 납품했습니다. A·B 버튼으로 한 지점씩 걷거나 지도에서 원하는 지점으로 건너뛸 수 있습니다.",
    client: "통진고등학교",
    role: "촬영, 경로 구성, 이미지 처리, 앱 개발",
    period: "2026.09–2026.10",
    team: "1인",
    tools: ["Unreal Engine 5", "OpenXR", "Meta Quest 3", "Real-ESRGAN"],
    numbers: [["219곳", "탐방 지점"], ["1.29km", "탐방 경로"]], // 측정 필요: 축제 체험 인원
    hero: "assets/jeonho-vr/final.webp",
    shots: [
      ["assets/jeonho-vr/sketch.webp", "촬영 경로 GPS 기록"],
      ["assets/jeonho-vr/map.webp", "탐방 지도 (88지점 시험판)"],
      ["assets/jeonho-vr/start.webp", "시작 화면의 조작 안내"],
      ["assets/jeonho-vr/upscale.webp", "원본과 보정본 비교"],
      ["assets/jeonho-vr/settings.webp", "탐방 설정 화면"],
    ],
  },
  {
    id: "subway-mapping",
    big: "전철 창밖 사계",
    title: "전철 창밖 사계",
    year: 2026,
    kind: "프로젝션 매핑",
    tagline: "라운지 벽에 띄운 전철 창밖 사계절",
    overview:
      "학교 라운지 벽 한쪽을 전철 내부처럼 꾸미고 창밖 풍경이 봄 낮에서 겨울 밤으로 넘어가게 한 프로젝션 매핑입니다. 날마다 전철을 타는 사람들이 일상에서 지나쳤던 순간을 다시 떠올렸으면 했습니다.",
    problem: "벽이 전철 한 칸으로 보이려면 영상 좌표가 실제 벽 좌표와 1:1로 맞아야 했습니다.",
    process:
      "6초짜리 장면 10개로 1분을 구성하고, 전철 내부와 창밖 배경을 따로 만들어 창밖만 갈아 끼웠습니다. 상자로 만든 미니어처에 먼저 쏴 본 다음 MadMapper로 실제 벽에 맞췄습니다.",
    result: "6월 21일 밤 라운지 벽에 10장면을 모두 투사했고, 4K 영상과 장면별 사진으로 남겼습니다.",
    client: "수업 프로젝트 (공간컴퓨팅콘텐츠 기초)",
    role: "장면 영상 10편 제작, MadMapper 매핑, 현장 기록",
    period: "2026.04–2026.06",
    team: "4인",
    tools: ["MadMapper", "ChatGPT 이미지 생성", "프로젝터 2대"],
    numbers: [["10장면", "6초씩 1분"], ["2대", "프로젝터"]], // 측정 필요: 관람 인원
    hero: "assets/subway-mapping/final.webp",
    shots: [
      ["assets/subway-mapping/scenes.webp", "창밖 배경 10컷"],
      ["assets/subway-mapping/spring.webp", "봄 장면 투사"],
      ["assets/subway-mapping/city.webp", "도시 장면 투사"],
      ["assets/subway-mapping/forest.webp", "침엽수와 설산 장면 투사"],
      ["assets/subway-mapping/winter.webp", "겨울 강 장면 투사"],
    ],
  },
  {
    id: "bisang",
    big: "비상", sub: "飛翔",
    title: "비상(飛翔)",
    year: 2026,
    kind: "미디어아트",
    tagline: "병풍을 나온 나비의 1분 도시 비행",
    overview:
      "민화 병풍 속 나비가 밖으로 나와 밤의 도시를 날아가는 1분짜리 미디어아트로, DMAF 2026 출품작입니다. 행운을 뜻하는 민화 속 나비가 오늘의 도시에서도 살아 움직일 수 있는지 보고 싶었습니다.",
    problem: "병풍, 잔디밭, 지하철, 빌딩 외벽, 옥상으로 배경이 네 번 바뀌는데도 끊김 없는 한 번의 비행으로 보여야 했습니다.",
    process:
      "나비의 비행은 블루프린트로, 뒤에 남는 빛은 나이아가라 파티클로 만들고 장면 전환은 시퀀서 카메라로 이었습니다. 속도는 천천히 시작해 점점 올렸다가 클라이맥스 뒤에 다시 늦췄습니다.",
    result: "1분 영상을 완성해 DMAF 2026에 냈습니다.",
    client: "자체 기획 (DMAF 2026 출품)",
    role: "공동 기획, 영상 제작(블루프린트 · 나이아가라 · 시퀀서)",
    period: "2026.03–2026.06",
    team: "2인 (공동 기획 김윤서)",
    tools: ["Unreal Engine", "Blueprint", "Niagara", "Sequencer"],
    numbers: [["1분", "러닝타임"], ["4번", "공간 전환"]], // 측정 필요: 출품 뒤 심사 결과
    hero: "assets/bisang/final.webp",
    shots: [
      ["assets/bisang/meadow.webp", "잔디밭 장면"],
      ["assets/bisang/subway.webp", "지하철 장면"],
      ["assets/bisang/building.webp", "빌딩 외벽 장면"],
      ["assets/bisang/rooftop.webp", "밤의 옥상 장면"],
    ],
  },
  {
    id: "xrchieve",
    big: "XRchieve",
    title: "XRchieve",
    year: 2026,
    kind: "UI 디자인",
    tagline: "지난 행사를 꺼내 리허설하는 서비스 UI",
    overview:
      "지난 공연이나 행사 구성을 템플릿으로 꺼내 장비를 배치하고 카메라 리허설까지 해 보는 XR 아카이브 서비스의 UI 시안입니다. 행사를 준비하는 학생회나 공연 기획자가 예전 도면, 조명, 카메라, 예산 자료를 찾기 어렵다는 데서 출발했습니다.",
    problem: "행사 준비 때 지난 사례의 공간 도면, 조명, 카메라, 예산 자료를 찾기가 어렵습니다.",
    process:
      "축제 기획자와 콘서트 기획자 시나리오를 세워 기능을 시뮬레이션, 리허설, 기획서 출력으로 묶었습니다. 시작부터 타임테이블까지 화면 다섯 개를 설계하고 HTML 클릭 프로토타입으로 연결했습니다.",
    result: "화면 설계와 눌러 볼 수 있는 프로토타입을 완성했습니다. 3D 시뮬레이션은 만들지 않은 UI 시안 단계입니다.",
    assumption: "사용자를 학생회 축제 기획자와 콘서트 기획자 두 유형으로 가정했고, 디지털 트윈 공간과 3D 시뮬레이션 기능은 이미 있다고 보고 화면만 설계했습니다.",
    client: "컨셉 프로젝트 (공간컴퓨팅콘텐츠 기초 수업)",
    role: "UI/UX 디자인(화면 설계, 컴포넌트, 클릭 프로토타입)",
    period: "2026.04",
    team: "4인",
    tools: ["Photoshop", "HTML·CSS·JS"],
    numbers: [["5개", "프로토타입 화면"], ["2개", "사용자 시나리오"]], // 측정 필요: 사용자 테스트 결과
    hero: "assets/xrchieve/final.webp",
    shots: [
      ["assets/xrchieve/map.webp", "공연 맵 선택 화면"],
      ["assets/xrchieve/splash.webp", "시작 화면"],
    ],
  },
  {
    id: "skwt-2026",
    big: "SKWT 2026", sub: "결승곡 비주얼",
    title: "SKWT 2026 결승곡 비주얼",
    year: 2026,
    kind: "비주얼 디자인",
    tagline: "대회 결승곡 두 곡의 커버와 영상",
    overview:
      "osu! 사설 대회 SKWT 2026 결승곡 두 곡의 앨범 커버와 대회 인트로용 쇼케이스 영상을 만들었습니다. 대회를 보는 사람들에게 두 곡이 각자의 색을 가지면서도 한 대회의 오리지널 곡으로 보이게 하는 것이 목표였습니다.",
    problem: "따라갈 디자인 가이드가 없는 상태에서, 해외 디자이너가 포함된 7명이 온라인으로 방향을 맞춰야 했습니다.",
    process: "곡을 여러 번 들으며 곡별 커버 방향을 잡고, 팀과 시안을 주고받으며 대회 전체 톤에 맞췄습니다. 쇼케이스 영상은 언리얼로 제작했습니다.",
    result: "커버 2점과 쇼케이스 영상이 실제 대회에 쓰였습니다.",
    client: "SKWT 2026 (osu! 사설 리듬게임 대회)",
    role: "앨범 커버, 쇼케이스 영상 디자인",
    period: "2026.01–2026.02",
    team: "7인 디자인팀",
    tools: ["Unreal Engine", "Photoshop"],
    numbers: [["2점", "앨범 커버"], ["7명", "디자인팀"]], // 측정 필요: 쇼케이스 영상 조회 수
    hero: "assets/skwt-2026/final.webp",
    shots: [
      ["assets/skwt-2026/snowy-rush.webp", "「Snowy Rush!!」 앨범 커버"],
      ["assets/skwt-2026/showcase.webp", "쇼케이스 영상 장면"],
    ],
  },
  {
    id: "new-wave-2022",
    big: "NEW WAVE",
    title: "NEW WAVE",
    year: 2022,
    kind: "미디어파사드",
    tagline: "본부 외벽에 실제로 튼 첫 미디어파사드",
    overview:
      "2022년 대동제 때 대학 본부 외벽에 송출한 미디어파사드입니다. 3년 만에 열린 축제에 온 사람들이 창과 기둥으로 쪼개진 외벽에서도 장면을 자연스럽게 볼 수 있게 하려고 했습니다.",
    problem: "외벽이 창과 기둥으로 나뉘어 있어 영상을 그냥 틀면 장면이 어색하게 끊깁니다.",
    process: "파도, 사슴, 고래 무드 영상 3편과 타이틀을 창과 기둥 사이 면에 맞게 다시 짰습니다. 10월 6일과 7일 저녁 7시부터 송출하면서 현장 촬영과 기록도 맡았습니다.",
    result: "외벽 송출을 실제로 마쳤고, 그 장면이 디마저널 196호 표지에 실렸습니다.",
    client: "2022 대동제 (과동아리 V-CON 협업)",
    role: "영상 제작 총괄, 무드 영상 3편, 타이틀 매핑, 현장 촬영",
    period: "2022.10–2022.12",
    team: "과동아리 V-CON 협업",
    tools: ["Premiere Pro", "After Effects", "Photoshop", "Illustrator"],
    numbers: [["2일", "외벽 송출"], ["3편", "무드 영상"]], // 측정 필요: 관람 인원
    hero: "assets/new-wave-2022/final.webp",
    shots: [
      ["assets/new-wave-2022/wave.webp", "파도 영상 송출"],
      ["assets/new-wave-2022/deer.webp", "사슴 영상 송출"],
      ["assets/new-wave-2022/whale.webp", "고래 영상 송출"],
      ["assets/new-wave-2022/journal.webp", "디마저널 196호 표지"],
    ],
  },
];

if (typeof module !== "undefined") module.exports = { ME, WORKS };
