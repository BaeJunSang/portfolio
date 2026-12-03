// 콘텐츠는 이 파일에서만 수정한다.
// - 배열 순서가 곧 노출 순서다. featured: true는 정확히 3개, 그중 첫 번째가 히어로다(images.sketch 필수).
// - category: "web" | "exhibition" | "game" | "xr"
// - 수정한 뒤에는 node check.js 로 검사한다.
// - "(확인 필요)"가 붙은 문장은 아직 본인 확인 전인 초안이다.
// - 상세 페이지는 케이스 스터디 순서로 읽힌다: tagline(한 줄 소개, 20자 안팎) → overview(무엇을·누구를 위해·왜, 두 문장)
//   → problem · approach · result(각 한두 문장) → client(의뢰처 또는 개인·수업·컨셉 구분) → metrics([값, 설명] 2개).
//   metrics에는 자료에 있는 숫자만 쓴다. 아직 재지 못한 숫자는 "측정 필요" 주석으로 남기고 화면에는 내보내지 않는다.
// - assumption(선택): 컨셉 프로젝트일 때 어떤 가정으로 설계했는지 한두 문장.
// - images.thumb(선택): 큐시트 목록 썸네일(480×300). 없으면 images.final을 쓴다.
// - images.video(선택): 완성 화면 대신 도는 무음 mp4. 포스터는 images.final이 쓰인다.
// - images.sketchLabel(선택): images.sketch 이름표. 없으면 "기획". 기획 그림이 아닐 때만 쓴다(예: 블루프린트).
const SITE = {
  name: "배준상",
  role: "인터랙티브 콘텐츠 기획·제작",
  headline: "기획부터 구현까지,\n혼자 끝냅니다.",
  intro: "미디어파사드, 실감형 콘텐츠, 3D 공간을 기획하고 직접 만듭니다.",
  email: "tkstka4242@gmail.com",
  // 배포 주소. PDF 표지와 마지막 장에 찍힌다. 바꾸면 assets/qr.svg(PDF 표지 QR)도 새 주소로 다시 만든다.
  url: "https://baejunsang.github.io/portfolio/",
  updated: "2026.12", // 큐시트 개정 시점. 내용을 고치면 함께 바꾼다.
  school: "동아방송예술대학교 뉴미디어콘텐츠과 (졸업 예정)",
  about: [
    "짧은 순간 시선을 붙잡고, 그 순간이 지난 뒤에도 오래 남는 표현에 끌려 왔습니다. 영상 제작으로 시작한 관심이 광고를 거쳐 건물 외벽을 무대로 쓰는 미디어파사드까지 넓어졌고, 지금은 관람객이 직접 마주하는 전시를 만들고 싶습니다.",
    "모르는 것이 생기면 먼저 찾아서 익힙니다. 팀장을 맡은 15명 파사드 팀에서는 MadMapper를 미리 익혀 팀원들에게 사용법을 알려 주었고, 「혼재」 팀에서는 팀원이 겪던 Unreal Engine 오류의 해결 방법을 찾아 정리해 주었습니다.",
  ],
  history: [
    ["2026", "NPS 니콘 프로페셔널 서비스 회원"],
    ["2025", "초경량비행장치 조종자 4종"],
    ["2023", "뉴미디어콘텐츠과 과동아리 V-CON 회장"],
  ],
  tools: [
    ["3D", "Unreal Engine (Blueprint · C++ · Niagara · Sequencer) · Blender"],
    ["XR", "Meta Quest 3 · OpenXR"],
    ["영상", "Premiere Pro · After Effects"],
    ["매핑", "MadMapper"],
    ["그래픽", "Photoshop · Illustrator"],
    ["AI", "Tripo · Meshy · ChatGPT · Claude"],
  ],
};

const PROJECTS = [
  {
    id: "rhythm-game",
    title: "자작 리듬게임",
    year: 2025,
    category: "game",
    featured: true,
    summary: "기획·그래픽·개발을 혼자 맡아 스토브 인디 프로토타입으로 등재한 건반형 리듬게임",
    tagline: "혼자 만들어 스토브에 올린 리듬게임",
    overview:
      "DEEMO, CHUNITHM 같은 건반형 리듬게임을 직접 만들어 보고 싶어서 기획, 그래픽, 개발을 혼자 맡았다. 노트와 이펙트가 몰리는 구간에서 끊기면 판정을 믿을 수 없으니, 연출을 그대로 두고도 그 구간을 버티는 게임을 목표로 잡았다.",
    problem:
      "노트와 이펙트가 한꺼번에 몰리는 고밀도 구간에서 렌더링 병목으로 프레임이 떨어졌다.",
    approach:
      "osu! 에디터로 만든 채보를 언리얼에서 바로 읽는 C++ 모듈(MyMapLoader)을 만들고 블루프린트로 Perfect·Great·Good·Miss 판정을 짰다. 프레임 문제는 연출을 줄이지 않고 이펙트 구조와 렌더링 순서를 다시 설계해서 풀었다.",
    client: "개인 프로젝트 (가상현실콘텐츠 기말 과제)",
    metrics: [["1인", "기획부터 배포까지"], ["4단계", "입력 판정"]], // 측정 필요: 고밀도 구간 프레임(고치기 전 → 후), 스토브 인디 플레이·조회 수
    role: "기획 · 그래픽 · 개발 · 배포 전담",
    duration: "2025.09–2025.12 (가상현실콘텐츠 기말 과제)",
    team: "1인",
    tools: ["Unreal Engine", "C++", "osu! 에디터"],
    intent:
      "DEEMO, CHUNITHM 같은 건반형 리듬게임을 직접 만들어 보는 것이 출발점이었다. 리듬게임은 노트와 이펙트가 한꺼번에 몰리는 구간에서 프레임이 떨어지면 판정 자체를 믿을 수 없게 된다. 화려한 연출을 유지하면서도 그 구간에서 끊기지 않는 게임을 목표로 했다.",
    process: [
      { text: "DEEMO, CHUNITHM의 노트 디자인과 판정 UI를 분석해 레인 구조와 화면 구성을 정했다." },
      {
        text: "osu! 에디터로 만든 .osu 채보를 언리얼에서 바로 읽어 노트 데이터로 바꾸는 C++ 모듈(MyMapLoader)을 만들었다. 롱 노트 종료 시점을 읽지 못하면 최소 길이를 보장하도록 예외 처리를 넣었다.",
      },
      {
        text: "블루프린트로 입력마다 Perfect·Great·Good·Miss 판정을 정하고 정해진 좌표 안의 입력만 인정하도록 했다. 일반 노트와 롱 노트는 액터를 나눠 처리했다.",
        image: "assets/rhythm-game/sketch.webp",
      },
      {
        text: "채보에서 불러온 곡을 직접 플레이하며 판정 문구, 콤보, 정확도 표시가 맞는지 확인했다. 정확도는 100%에서 깎이는 대신 판정이 쌓일수록 올라가게 연출했다.",
        image: "assets/rhythm-game/final.webp",
      },
      {
        text: "고밀도 패턴 구간에서 렌더링 병목으로 프레임이 떨어졌다. 시각 완성도는 유지한 채 이펙트 구조와 렌더링 순서를 다시 설계해 해결했다.",
      },
    ],
    result:
      "연출을 줄이지 않고도 고밀도 구간의 프레임 저하를 잡았다. 완성본은 정식 출시 전 단계인 스토브 인디 프로토타입으로 등재했다.",
    images: {
      sketch: "assets/rhythm-game/sketch.webp",
      sketchLabel: "블루프린트",
      final: "assets/rhythm-game/final.webp",
      video: "assets/rhythm-game/loop.mp4", // GO 뒤 완성 화면에서 도는 무음 루프(10초 안팎)
      gallery: ["assets/rhythm-game/stove.webp"],
    },
    links: { live: "https://store.onstove.com/ko/games/103447", video: "" },
  },
  {
    id: "media-facade-2026",
    title: "공항으로 간 학생회",
    year: 2026,
    category: "exhibition",
    featured: true,
    summary: "총학생회를 비행기 기장에 빗대 지성관 외벽에 투사하도록 만든 축제 미디어파사드 3D 영상",
    tagline: "외벽 실측에 맞춘 축제 미디어파사드",
    overview:
      "총학생회를 비행기 기장에 빗대, 축제 때 지성관 외벽(2580×1080)에 투사하려고 만든 3D 영상이다. \"대학 생활이라는 비행에서 총학생회가 학우들을 목적지까지 안전하게 이끌겠다\"는 말을 축제에 온 학우들에게 건물 한 면으로 전하려 했다.",
    problem:
      "외벽을 실측해 보니 화면 전체를 쏘면 창문으로 빛이 새고 앞의 나뭇가지에 그림이 걸렸다.",
    approach:
      "전체 투사를 접고 창문은 검은 면으로 막은 뒤 창 사이 기둥을 비행기 창틀처럼 쓰는 구성으로 바꿨다. 15명을 기획, 모델링, 시네마틱 세 파트로 나눴고 매핑에 쓸 MadMapper는 미리 익혀 팀원들에게 알려 주었다.",
    client: "교내 축제 프로젝트",
    metrics: [["15명", "팀 (3파트 × 5명)"], ["2580×1080", "실측한 외벽 한 면"]], // 측정 필요: 의뢰 주체(확인 필요). 현장 송출을 못 해 관람객 수는 없음
    role: "팀장 · 기획 · 스토리보드 · 캐릭터 모델링 · 영상 총괄",
    duration: "2026.04–2026.05",
    team: "15인 중 팀장",
    tools: ["Unreal Engine", "Blender", "MadMapper", "Photoshop", "Premiere Pro", "After Effects"],
    intent:
      "\"대학 생활이라는 비행에서 총학생회가 기장이 되어 학우들을 목적지까지 안전하게 이끌겠다\"는 메시지를 2580×1080 건물 외벽 한 면에 담는 것이 과제였다. 관람객이 계단을 내려오며 가려져 있던 외벽이 점점 드러나는 현장 구조까지 연출에 끌어들이려 했다.",
    process: [
      {
        text: "수하물 레인에서 출발해 기내를 지나 구름 위로 날아오르고 입국 스탬프로 끝나는 5단계 스토리보드를 짰다. 무채색을 빼고 골든아워 색감으로 톤을 맞췄다.",
        image: "assets/media-facade-2026/baggage.webp",
      },
      {
        text: "외벽을 실측해 보니 화면 전체를 쏘면 창문으로 빛이 새고 앞의 나뭇가지에 그림이 걸렸다. 전체 투사를 접고 창문은 검은 면으로 막고 창 사이 기둥을 비행기 창틀처럼 보이게 하는 구성으로 바꿨다. 글자와 로고는 가지에 가리지 않는 위쪽 가운데에 모았다.",
        image: "assets/media-facade-2026/sketch.webp",
      },
      {
        text: "기내와 바깥, 골든아워와 밤 사이의 끊김은 피사계 심도로 만든 눈 깜빡임 효과와 나이아가라 파티클 구름 전환으로 이었다.",
        image: "assets/media-facade-2026/windows.webp",
      },
      {
        text: "15명(대부분 1학년)을 기획, 모델링, 시네마틱 파트로 다섯 명씩 나누고 파트장을 두었다. 스토리보드 이미지와 영상 일부는 팀이 만든 모델과 장면을 바탕으로 AI로 생성했다. 매핑에 쓸 MadMapper는 미리 익혀 팀원들에게 사용법을 알려 주었다.",
      },
      {
        text: "BGM이 화면보다 먼저 들리도록 스피커를 배치하고 도입부터 메인 관람까지 4단계 관람 동선을 설계했다.",
      },
    ],
    result:
      "15명 팀을 세 파트로 나눠 2580×1080 외벽 실측에 맞춘 영상을 완성했다. 다만 출력 장비가 확보되지 않아 현장 송출은 하지 못했다.",
    images: {
      sketch: "assets/media-facade-2026/sketch.webp",
      final: "assets/media-facade-2026/final.webp",
      video: "assets/media-facade-2026/loop.mp4", // GO 뒤 완성 화면에서 도는 무음 루프(10초 안팎)
      gallery: [
        "assets/media-facade-2026/cabin.webp",
        "assets/media-facade-2026/props.webp",
        "assets/media-facade-2026/flight.webp",
      ],
    },
    links: { live: "", video: "" },
  },
  {
    id: "honjae",
    title: "혼재 (HONJAE)",
    year: 2026,
    category: "game",
    featured: true,
    summary: "한 몸에 세 세계의 자아가 겹친 사람들이 3 대 3으로 거점을 차지하는 대전 게임. 맵 3종 레벨 디자인 전담",
    tagline: "세 세계를 오가는 3 대 3 대전의 맵 3종",
    overview:
      "한 몸에 세 세계의 자아가 겹친 사람들이 3 대 3으로 거점을 차지하는 대전 게임으로, 졸업 전시 관람객이 직접 플레이하도록 만들었다. 캐릭터가 세계마다 모습과 능력을 바꾸기 때문에 맵도 세계마다 하나씩 필요했고 그 맵 3종의 레벨 디자인을 모두 맡았다.",
    problem:
      "\"익숙한 FPS 전투 속에서 갑자기 내가 다른 사람이 되는 경험\"을 살리려면 세 세계가 맵에서부터 달라 보여야 했다. 블록아웃 단계부터는 맵 규모와 캐릭터 스킬 균형을 계속 고쳐야 했다.",
    approach:
      "동선 도면, 블록아웃, 아트 패스 순서로 넥서스를 먼저 만들고 같은 과정으로 아스트라와 수에르를 만들었다. 캐릭터 6명의 18폼은 AI 생성 결과를 그대로 쓰지 않고 얼굴과 키 비율을 컨셉 아트에 다시 맞췄다.",
    client: "졸업 작품",
    metrics: [["3종", "맵 (넥서스 · 아스트라 · 수에르)"], ["18폼", "캐릭터 6명 × 세 세계"]], // 측정 필요: 전시 플레이 인원
    role: "팀장 · 레벨 디자이너 (맵 3종 전담) · 캐릭터 18폼 모델링·리깅",
    duration: "2026.03–2026.11 (졸업 전시 2026.11.26–29)",
    team: "4인 중 팀장 (팀 OFF LIMITS)",
    tools: ["Unreal Engine", "Blender", "Tripo", "Meshy"],
    intent:
      "\"익숙한 FPS 전투 속에서 갑자기 내가 다른 사람이 되는 경험\"이 핵심이다. 캐릭터가 세계마다 모습과 능력을 바꾸므로, 맵도 세계마다 하나씩 그 세계의 분위기와 구조에 맞춰 설계해야 했다. 전시는 지스타나 AGF 같은 게임 행사에 온 것처럼 느끼게 만들고자 했다.",
    process: [
      {
        text: "아이디어 워크숍, RMIT 학생들과의 글로벌 워크숍, 두 번의 발표 피드백을 거치며 '마키나' 전쟁 뒤 한 사람 안에 세 세계의 자아가 겹쳐 깨어나는 세계관을 다듬었다.",
      },
      {
        text: "동선 도면: 넥서스 맵의 중앙 거점과 양쪽 진입로를 먼저 배치했다.",
        image: "assets/honjae/sketch.webp",
      },
      {
        text: "블록아웃: 구역 사이 높이와 거리를 확인했다. 이 단계부터 고친 것은 대부분 맵 규모와 캐릭터 스킬 균형이었다.",
        image: "assets/honjae/blockout.webp",
      },
      {
        text: "아트 패스: 양쪽 계단이 중앙 거점으로 모이고 바깥은 옥상으로 둘러싸인 보랏빛 밤의 도시로 완성했다.",
        image: "assets/honjae/final.webp",
      },
      {
        text: "같은 과정으로 하늘이 무너지는 한낮의 거리 '아스트라'와 구름 위에 떠 있는 섬 '수에르'를 만들었다. 세 세계는 힘이 어디서 나오는지로 나뉘고 맵마다 그 세계에 맞는 분위기를 입혔다.",
        image: "assets/honjae/astra.webp",
      },
      {
        text: "캐릭터 6명의 세계별 모습 18폼을 원화·포즈 시트 → Tripo 모델 생성 → Blender 리깅 → 언리얼 애니메이션 순서로 옮겼다. AI 생성 결과를 그대로 쓰는 안은 얼굴과 비율이 컨셉 아트와 달라 접고 캐릭터마다 얼굴과 키 비율을 다시 맞췄다.",
        image: "assets/honjae/characters.webp",
      },
      {
        text: "팀원이 겪던 Unreal Engine 오류는 해결 방법을 찾아 정리해 주었다.",
      },
      {
        text: "전시장은 프롤로그 영상, 굿즈, 10~15분 플레이, 굿즈 이벤트 순으로 동선을 짰다. 기다리는 관람객이 앞사람 화면을 보며 게임을 익히도록 시연대를 열린 구조로 두었다.",
      },
      {
        text: "전시장에서는 PC 6대를 유선 LAN으로 묶어 관람객 6명이 3 대 3으로 붙고 방장 PC가 옵저버 화면을 TV로 송출하도록 구성했다.",
        image: "assets/honjae/play-nexus.webp",
      },
    ],
    result:
      "2026년 11월 26일부터 29일까지 졸업 전시의 PC 6대 시연대에서 관람객이 세 맵을 오가며 3 대 3 대전을 직접 플레이했다. 넥서스, 아스트라, 수에르 맵 3종의 레벨 디자인을 모두 맡아 실제 플레이 가능한 상태까지 완성했다.",
    images: {
      sketch: "assets/honjae/sketch.webp",
      final: "assets/honjae/final.webp",
      video: "assets/honjae/loop.mp4", // GO 뒤 완성 화면에서 도는 무음 루프(10초 안팎)
      gallery: ["assets/honjae/suer.webp", "assets/honjae/play-suer.webp"],
    },
    links: { live: "", video: "" },
  },
  {
    id: "jeonho-vr",
    title: "전호습지 360° VR",
    year: 2026,
    category: "xr",
    featured: false,
    summary: "지도에 없는 습지 산책로 1.29km를 직접 찍어 Quest 3 안에서 걷게 만든 탐방 앱",
    tagline: "지도에 없는 습지를 Quest 3로 걷기",
    overview:
      "통진고등학교가 축제 체험 콘텐츠로 의뢰한 앱으로, 전호습지 산책로를 헤드셋 안에서 걷게 해 준다. 헤드셋 한 대를 여러 사람이 돌려 쓰는 축제 현장이라 누구든 혼자 시작할 수 있어야 했다.",
    problem:
      "산책로가 지도 서비스에 없어 직접 찍어야 했다. 처음 만든 88지점 시험판은 버튼 한 번에 약 15m씩 건너뛰어서 걷는 느낌이 나지 않았다.",
    approach:
      "360° 카메라로 34분 동안 찍어 경로를 만들고 지점 간격을 약 6m로 줄여 219지점으로 늘렸다. 시작 화면에 컨트롤러 안내를 모으고 트리거나 A 버튼 하나로 바로 시작하게 했다.",
    client: "통진고등학교",
    metrics: [["219곳", "탐방 지점"], ["1.29km", "탐방 경로"]], // 측정 필요: 축제 체험 인원
    role: "360° 촬영 · 경로 구성 · 이미지 처리 · 앱 개발 전담",
    duration: "2026.09–2026.10",
    team: "1인 (통진고등학교 의뢰)",
    tools: ["Unreal Engine 5", "OpenXR", "Meta Quest 3", "Real-ESRGAN"],
    intent:
      "통진고등학교가 축제 체험 콘텐츠로 의뢰한 작업이다. 전호습지 산책로를 헤드셋 안에서 실제로 걷는 느낌이 나게 하는 것, 그리고 한 대를 여러 사람이 돌려 쓰는 축제 현장에서 누구든 혼자 시작할 수 있게 하는 것이 목표였다.",
    process: [
      {
        text: "산책로가 지도 서비스에 없어 9월 22일 360° 카메라를 들고 34분 동안 7680×3840 영상 8개를 찍었다. GPS 기록 2.62km에서 되돌아온 구간을 빼고 1.29km를 탐방 경로로 썼다.",
        image: "assets/jeonho-vr/sketch.webp",
      },
      {
        text: "처음 만든 88지점 시험판은 버튼 한 번에 약 15m씩 건너뛰어 걷는 느낌이 나지 않았다. 간격을 약 6m로 줄여 219지점으로 늘렸다.",
        image: "assets/jeonho-vr/map.webp",
      },
      {
        text: "지점마다 촬영자가 발밑에 찍혀, 아래쪽 약 55도를 학교 로고 원판으로 덮었다. 해상도가 낮은 사진은 Real-ESRGAN으로 가로세로 두 배(15360×7680)로 키웠고 설정에서 원본과 보정본을 같은 자리에서 바꿔 볼 수 있게 했다.",
        image: "assets/jeonho-vr/upscale.webp",
      },
      {
        text: "시작 화면에 실제 컨트롤러 그림과 버튼별 안내를 모으고 트리거나 A 버튼 하나로 바로 시작하게 했다. 다음 사용자를 위한 초기화 버튼은 설정에 두었다.",
        image: "assets/jeonho-vr/start.webp",
      },
    ],
    result:
      "360° 사진 219장을 잇는 Quest 3 탐방 앱을 일정 안에 납품했다. A·B 버튼으로 한 지점씩 걷고 탐방 지도에서는 미리보기 사진을 보며 원하는 지점으로 바로 건너뛸 수 있다.",
    images: {
      sketch: "assets/jeonho-vr/sketch.webp",
      sketchLabel: "촬영 경로",
      final: "assets/jeonho-vr/final.webp",
      thumb: "assets/jeonho-vr/thumb.webp",
      gallery: ["assets/jeonho-vr/settings.webp"],
    },
    links: { live: "", video: "" },
  },
  {
    id: "subway-mapping",
    title: "전철 창밖 사계",
    year: 2026,
    category: "exhibition",
    featured: false,
    summary: "학교 라운지 벽을 전철 한 칸으로 바꾸고 창밖으로 사계절이 지나가게 한 10장면 프로젝션 매핑",
    tagline: "라운지 벽을 전철 한 칸으로 바꾼 매핑",
    overview:
      "학교 라운지 한쪽 벽을 전철 한 칸으로 바꾸고 창밖으로 봄 한낮부터 겨울 밤까지 지나가게 한 프로젝션 매핑이다. 매일 타는 전철에서, 보는 사람이 잊고 있던 순간을 떠올리게 하고 싶었다.",
    problem:
      "라운지의 긴 의자와 벽면 구조가 전철 한쪽 면과 닮았다는 데서 출발했다. 그 벽이 전철로 보이려면 영상을 실제 벽 좌표에 그대로 맞춰야 했다.",
    approach:
      "10장면 × 6초, 1분짜리 흐름을 짜고 창밖 배경과 전철 내부를 따로 만들어 장면마다 창밖만 바꿨다. 박스 미니어처로 먼저 시연한 뒤 MadMapper로 실제 벽에 맞췄다.",
    client: "수업 프로젝트 (공간컴퓨팅콘텐츠 기초)",
    metrics: [["10장면", "6초씩 1분"], ["2대", "프로젝터"]], // 측정 필요: 관람 인원
    role: "장면 영상 10편 제작 · MadMapper 매핑 · 현장 기록",
    duration: "2026.04–2026.06 (공간컴퓨팅콘텐츠 기초)",
    team: "4인 (팀 요양원)",
    tools: ["MadMapper", "ChatGPT 이미지 생성", "프로젝터 2대"],
    intent:
      "라운지 한쪽 벽의 모양이 전철 한쪽 면과 닮았다는 데서 출발했다. 매일 타는 전철 창밖으로 봄 한낮부터 겨울 밤까지 시간이 지나가게 해, 반복되는 일상 속에서 잊고 있던 순간을 떠올리게 하고 싶었다.",
    process: [
      {
        text: "덕성관 2층 라운지를 답사해 긴 의자와 벽면 구조가 전철 한쪽 면과 닮은 점을 확인하고 장소로 정했다.",
      },
      {
        text: "10장면 × 6초, 1분짜리 흐름을 짰다. 창밖 배경과 전철 내부를 별개 에셋으로 나눠 장면마다 창밖만 바꿀 수 있게 하고 승객 위치는 장면마다 겹치지 않게 했다. 아래는 장면 순서대로 놓은 창밖 배경 10컷이다.",
        image: "assets/subway-mapping/scenes.webp",
      },
      {
        text: "장면 원화를 AI로 만들어 6초 영상으로 옮기고 MadMapper에서 영상 좌표를 실제 벽 좌표에 1:1로 맞추는 캘리브레이션을 했다. 박스 미니어처로 먼저 시연한 뒤 실제 공간으로 옮겼다.",
        image: "assets/subway-mapping/winter.webp",
      },
    ],
    result:
      "6월 21일 밤 라운지 벽에 10장면을 실제로 투사하고 4K 풀영상과 장면별 스틸로 기록했다.",
    images: {
      final: "assets/subway-mapping/final.webp",
      thumb: "assets/subway-mapping/thumb.webp",
      gallery: ["assets/subway-mapping/spring.webp", "assets/subway-mapping/city.webp", "assets/subway-mapping/forest.webp"],
    },
    links: { live: "", video: "" },
  },
  {
    id: "bisang",
    title: "비상(飛翔)",
    year: 2026,
    category: "exhibition",
    featured: false,
    summary: "민화 병풍 속 나비가 깨어나 밤의 도시를 날아오르는 1분 언리얼 미디어아트. DMAF 2026 출품",
    tagline: "병풍 속 나비가 도시를 나는 1분 영상",
    overview:
      "민화 병풍 속 나비가 깨어나 밤의 도시를 날아오르는 1분짜리 언리얼 미디어아트로, DMAF 2026에 출품했다. 행운을 부르는 전통 상징이 지금의 도시에서도 살아 움직일 수 있을지 시험해 보고 싶었다.",
    problem:
      "병풍에서 밤의 옥상까지 공간이 네 번 바뀌는데 이것이 한 번의 비행처럼 보여야 했다.",
    approach:
      "나비의 움직임은 블루프린트로, 나비가 지나간 자리에 남는 빛은 나이아가라 파티클로 만들었다. 네 번의 전환은 시퀀서 카메라로 이었고 느리게 시작해 빨라졌다가 클라이맥스 뒤에 다시 느려지게 템포를 잡았다.",
    client: "자체 기획 (DMAF 2026 출품)",
    metrics: [["1분", "러닝타임"], ["4번", "공간 전환"]], // 측정 필요: 출품 뒤 심사 결과(확인 필요)
    role: "공동 기획 · 영상 제작 (블루프린트·나이아가라·시퀀서)",
    duration: "2026.03–2026.06",
    team: "2인 (기획 참여 김윤서)",
    tools: ["Unreal Engine", "Blueprint", "Niagara", "Sequencer"],
    intent:
      "민화 속 나비는 행운을 부르는 상징이다. 그 나비가 병풍을 빠져나와 어두운 현실을 밝힌다는 이야기로, 전통 상징이 지금의 도시에서도 살아 움직일 수 있을지 시험해 보고 싶었다.",
    process: [
      {
        text: "병풍 → 잔디밭 → 지하철 → 빌딩 외벽 → 밤의 옥상으로 공간 흐름을 잡고 느리게 시작해 점점 빨라지다 클라이맥스 뒤 다시 느려지는 템포를 설계했다.",
        image: "assets/bisang/meadow.webp",
      },
      {
        text: "나비의 움직임은 블루프린트로 만들고 나비가 지나간 자리에 남는 빛의 흔적은 나이아가라 파티클로 만들었다.",
        image: "assets/bisang/subway.webp",
      },
      {
        text: "공간이 바뀌는 네 번의 전환을 시퀀서 카메라로 이어, 한 번의 비행처럼 보이게 했다.",
        image: "assets/bisang/building.webp",
      },
    ],
    result: "1분 영상을 완성해 DMAF 2026에 출품했다. 기획은 김윤서와 함께했고 블루프린트·나이아가라·시퀀서 제작은 직접 맡았다.",
    images: {
      final: "assets/bisang/final.webp",
      thumb: "assets/bisang/thumb.webp",
      gallery: ["assets/bisang/rooftop.webp"],
    },
    links: { live: "", video: "" },
  },
  {
    id: "xrchieve",
    title: "XRchieve",
    year: 2026,
    category: "web",
    featured: false,
    summary: "지난 공연·행사 구성을 템플릿으로 불러와 장비 배치와 카메라 리허설을 미리 해 보는 XR 아카이브 서비스의 UI 시안",
    tagline: "지난 행사를 불러와 미리 리허설하는 UI",
    overview:
      "지난 공연과 행사 구성을 템플릿으로 불러와 장비 배치와 카메라 리허설을 미리 해 보는 XR 아카이브 서비스의 UI 시안이다. 학교 행사나 공연을 준비하는 사람이 지난 사례의 도면, 조명, 카메라, 예산을 찾기 어렵다는 데서 출발했다.",
    problem:
      "행사를 준비할 때 지난 사례의 공간 도면, 조명, 카메라, 예산 자료를 찾기 어렵다.",
    approach:
      "학생회 축제 기획자와 콘서트 기획자 두 시나리오로 기능을 시뮬레이션, 리허설, 기획서 출력 세 묶음으로 정리했다. 시작 화면부터 타임테이블까지 다섯 화면을 설계해 HTML 클릭 프로토타입으로 묶었다.",
    client: "컨셉 프로젝트 (공간컴퓨팅콘텐츠 기초)",
    assumption:
      "사용자를 학생회 축제 기획자와 콘서트 기획자 둘로 놓았다. 디지털 트윈 공간과 3D 시뮬레이션은 이미 있다고 보고 화면만 설계했다.",
    metrics: [["5개", "설계한 화면"], ["2개", "사용자 시나리오"]], // 측정 필요: 실제 사용자 반응
    role: "UI/UX 디자인 (화면 설계, 컴포넌트, 클릭 프로토타입)",
    duration: "2026.04 (공간컴퓨팅콘텐츠 기초)",
    team: "4인 (팀 요양원)",
    tools: ["Photoshop", "HTML·CSS·JS"],
    intent:
      "학교 행사나 공연을 준비할 때 지난 사례의 공간 도면, 조명, 카메라, 예산을 찾기 어렵다는 문제에서 출발했다. 디지털 트윈 공간에서 지난 구성을 템플릿으로 복제해 장비를 배치하고 카메라 전환을 리허설하고 기획서까지 뽑아내는 서비스를 그렸다.",
    process: [
      {
        text: "학생회 축제 기획자와 콘서트 기획자, 두 사용자 시나리오로 필요한 기능을 시뮬레이션·리허설·기획서 출력 세 묶음으로 정리했다.",
      },
      {
        text: "시작 → 공연장 선택 → 템플릿 선택 → 라이브 송출 → 타임테이블 순서로 화면을 설계했다. 송출 화면에는 카메라 6대와 비트레이트·지연·드롭 프레임 상태를 한곳에 모았다.",
        image: "assets/xrchieve/map.webp",
      },
      {
        text: "컴포넌트 단위로 나눠 내보낸 뒤, 다섯 화면을 오갈 수 있는 HTML 클릭 프로토타입으로 묶었다.",
        image: "assets/xrchieve/splash.webp",
      },
    ],
    result:
      "화면 설계와 클릭 가능한 HTML 프로토타입까지 완성했다. 3D 시뮬레이션 자체는 구현하지 않은 UI 시안 단계다.",
    images: { final: "assets/xrchieve/final.webp", thumb: "assets/xrchieve/thumb.webp", gallery: [] },
    links: { live: "", video: "" },
  },
  {
    id: "skwt-2026",
    title: "SKWT 2026 결승곡 비주얼",
    year: 2026,
    category: "game",
    featured: false,
    summary: "osu! 사설 리듬게임 대회 결승곡 2곡의 앨범 커버와 쇼케이스 영상",
    tagline: "리듬게임 대회 결승곡 2곡의 얼굴",
    overview:
      "osu! 사설 리듬게임 대회 SKWT 2026의 결승곡 두 곡에 앨범 커버와 쇼케이스 영상을 입힌 작업이다. 곡마다 분위기는 다르게 가되 두 곡이 같은 대회의 오리지널 곡으로 보여야 했다.",
    problem:
      "정해진 가이드가 없었고, 해외 디자이너가 섞인 7인 팀이 곡마다 다른 분위기를 대회 톤 하나로 맞춰야 했다.",
    approach:
      "곡을 반복해 들으며 곡마다 커버 방향을 정하고 온라인으로 시안을 공유하며 피드백을 주고받았다. 대회 인트로로 쓰일 쇼케이스 영상은 언리얼로 만들었다.",
    client: "SKWT 2026 (osu! 사설 리듬게임 대회)",
    metrics: [["2점", "앨범 커버"], ["7명", "디자인팀"]], // 측정 필요: 쇼케이스 영상 조회 수
    role: "앨범 커버 · 쇼케이스 영상 디자인",
    duration: "2026.01–2026.02",
    team: "해외 디자이너 포함 7인 디자인팀",
    tools: ["Unreal Engine", "Photoshop"],
    intent:
      "대회 결승곡 두 곡(Diarin 「Snowy Rush!!」, Labyrinth 「Dance with Glass Shards」)에 얼굴을 입히는 일이었다. 작곡가의 음악을 듣고 해석해 곡마다 방향을 정하되, 두 곡이 같은 대회의 오리지널 곡으로 보여야 했다.",
    process: [
      { text: "곡을 반복해 들으며 분위기를 해석하고 곡마다 커버의 방향을 정했다.", image: "assets/skwt-2026/snowy-rush.webp" },
      { text: "해외 디자이너가 섞인 7인 팀과 온라인으로 시안을 공유하고 피드백을 주고받으며 곡마다 다른 분위기를 하나의 대회 톤으로 맞췄다." },
      { text: "대회 인트로로 쓰일 쇼케이스 영상을 언리얼로 만들었다.", image: "assets/skwt-2026/showcase.webp" },
    ],
    result: "앨범 커버 2점과 쇼케이스 영상을 대회에 사용했다. 정해진 가이드 없이 해외 팀원들과 방향을 맞춰 간 첫 협업이었다.",
    images: { final: "assets/skwt-2026/final.webp", thumb: "assets/skwt-2026/thumb.webp", gallery: [] },
    links: { live: "", video: "" },
  },
  {
    id: "new-wave-2022",
    title: "NEW WAVE",
    year: 2022,
    category: "exhibition",
    featured: false,
    summary: "대학 본부 외벽에 실제로 송출한 첫 미디어파사드. 디마저널 196호 표지",
    tagline: "대학 본부 외벽에 처음 송출한 영상",
    overview:
      "3년 만에 열린 2022 대동제에서 대학 본부 외벽에 실제로 송출한 첫 미디어파사드다. 외벽이 창과 기둥으로 나뉘어 있어서, 축제에 온 사람들 눈에 장면이 어색하게 잘려 보이지 않게 하는 것이 과제였다.",
    problem:
      "외벽이 창과 기둥으로 나뉘어 있어 영상을 그대로 틀면 장면이 잘린다.",
    approach:
      "무드 영상 3편(파도 · 사슴 · 고래)과 타이틀 매핑을 창과 기둥 사이 면에 맞춰 다시 구성했다. 10월 6–7일 오후 7시부터 송출하며 현장 촬영과 아카이빙을 맡았다.",
    client: "2022 대동제",
    metrics: [["2일", "외벽 송출 (10월 6–7일)"], ["3편", "무드 영상"]], // 측정 필요: 관람 인원
    role: "영상 제작 총괄 · 무드 영상 3편 · 타이틀 매핑 · 현장 촬영",
    duration: "2022.10–2022.12",
    team: "과동아리 V-CON 협업",
    tools: ["Premiere Pro", "After Effects", "Photoshop", "Illustrator"],
    intent:
      "3년 만에 열린 2022 대동제에서 대학 본부 외벽에 영상을 트는 작업이었다. 창과 기둥으로 나뉜 외벽 위에서 장면이 어색하게 잘리지 않게 하는 것이 과제였다.",
    process: [
      { text: "무드 영상 3편(파도·사슴·고래)과 타이틀 매핑을 외벽의 창과 기둥 사이 면에 맞춰 다시 구성했다.", image: "assets/new-wave-2022/whale.webp" },
      { text: "10월 6–7일 오후 7시부터 송출하며 현장 촬영과 아카이빙을 맡았다.", image: "assets/new-wave-2022/deer.webp" },
    ],
    result:
      "대학 본부 외벽 송출이 실제로 이뤄졌고 그 장면이 디마저널 196호 표지에 실렸다. 소리가 함께 나올 때 몰입감이 크게 달라지는 것을 현장에서 체감했고 이 경험이 이후 외벽과 공간 작업으로 이어졌다.",
    images: {
      final: "assets/new-wave-2022/final.webp",
      thumb: "assets/new-wave-2022/thumb.webp",
      gallery: ["assets/new-wave-2022/wave.webp", "assets/new-wave-2022/journal.webp"],
    },
    links: { live: "", video: "" },
  },
];

if (typeof module !== "undefined") module.exports = { SITE, PROJECTS };
