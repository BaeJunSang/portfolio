// 콘텐츠는 이 파일에서만 수정한다.
// - 배열 순서가 곧 노출 순서다. featured: true는 정확히 3개, 그중 첫 번째가 히어로다(images.sketch 필수).
// - category: "web" | "exhibition" | "game"
// - 수정한 뒤에는 node check.js 로 검사한다.
const SITE = {
  name: "홍길동",
  role: "인터랙티브 콘텐츠 기획·제작",
  headline: "기획부터 구현까지,\n혼자 끝냅니다.",
  intro: "웹, 전시, 게임을 오가며 사람이 직접 만지고 반응하는 콘텐츠를 기획하고 만듭니다.",
  email: "hello@example.com",
  url: "https://username.github.io/portfolio",
};

const SAMPLE = { sketch: "assets/_sample/sketch.svg", final: "assets/_sample/final.svg" };

const PROJECTS = [
  {
    id: "sample-web",
    title: "샘플 — 스크롤 스토리 프로모션",
    year: 2025,
    category: "web",
    featured: true,
    summary: "스크롤에 따라 제품 이야기가 펼쳐지는 프로모션 페이지",
    role: "기획·디자인·개발 전담",
    duration: "2025.03–2025.05, 10주",
    team: "1인",
    tools: ["Figma", "JavaScript", "GSAP"],
    intent: "제품 설명을 읽게 만드는 대신 스크롤로 직접 경험하게 만들고 싶었다.",
    process: [
      { text: "스토리보드로 장면 12개를 나누고 스크롤 구간을 배정했다.", image: SAMPLE.sketch },
      { text: "프로토타입으로 스크롤 속도와 장면 전환 타이밍을 맞췄다.", image: SAMPLE.final },
    ],
    result: "평균 체류 시간 2분 40초, 기존 페이지 대비 3배.",
    images: { ...SAMPLE, gallery: [] },
    links: { live: "", video: "" },
  },
  {
    id: "sample-exhibition",
    title: "샘플 — 반응형 빛 설치 작품",
    year: 2024,
    category: "exhibition",
    featured: true,
    summary: "관람객의 움직임에 따라 빛의 흐름이 바뀌는 설치 작품",
    role: "기획·인터랙션 개발",
    duration: "2024.08–2024.10, 8주",
    team: "3인 중 기획·개발",
    tools: ["TouchDesigner", "Kinect", "Arduino"],
    intent: "관람객이 작품 앞에서 머무는 시간을 늘리는 것이 목표였다.",
    process: [{ text: "센서 위치를 세 번 바꿔 가며 반응 범위를 조정했다." }],
    result: "전시 기간 2주, 관람객 약 4,000명.",
    images: { ...SAMPLE, gallery: [] },
    links: { live: "", video: "" },
  },
  {
    id: "sample-game",
    title: "샘플 — 실시간 3D 체험 게임",
    year: 2024,
    category: "game",
    featured: true,
    summary: "브랜드 공간을 걸어 다니며 탐험하는 3D 체험",
    role: "기획·레벨 디자인·구현",
    duration: "2024.01–2024.04, 14주",
    team: "1인",
    tools: ["Unreal Engine", "Blender"],
    intent: "공간을 설명하는 대신 직접 걸어 보게 하고 싶었다.",
    process: [{ text: "블록아웃으로 동선을 먼저 확정한 뒤 에셋을 입혔다." }],
    result: "행사 부스에서 체험자 600명, 평균 플레이 6분.",
    images: { final: SAMPLE.final, gallery: [] },
    links: { live: "", video: "" },
  },
  {
    id: "sample-archive",
    title: "샘플 — 웹 미니게임",
    year: 2023,
    category: "web",
    featured: false,
    summary: "이벤트용 30초 웹 미니게임",
    role: "기획·개발",
    duration: "2023.11, 2주",
    team: "1인",
    tools: ["Canvas", "JavaScript"],
    intent: "이벤트 참여 장벽을 낮추는 것.",
    process: [{ text: "규칙을 한 문장으로 설명할 수 있을 때까지 줄였다." }],
    result: "참여자 1,200명.",
    images: { ...SAMPLE, gallery: [] },
    links: { live: "", video: "" },
  },
];

if (typeof module !== "undefined") module.exports = { SITE, PROJECTS };
