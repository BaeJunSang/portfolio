# 포트폴리오 사이트 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 인터랙티브 콘텐츠 기획·제작자의 채용용 포트폴리오를 만든다. "스케치 → 완성" 시그니처 인터랙션이 들어간 정적 웹사이트와 PDF 요약본이다.

**Architecture:** 프레임워크와 빌드 도구 없이 HTML 페이지 3개(index, project, pdf)로 구성한다. 공용 `style.css` 하나와 `main.js` 하나를 쓴다. 모든 콘텐츠는 `projects.js`(전역 `SITE`, `PROJECTS`)에 두고, `main.js`가 `<body data-page>` 값을 보고 해당 페이지를 렌더링한다. 순수 함수는 Node에서도 `require`할 수 있게 export해서 `test.js`로 검증한다.

**Tech Stack:** HTML, CSS, 바닐라 JS(classic script), three.js 0.170.0(히어로 3D 전용, importmap + jsDelivr), Node 18 이상(검사·테스트 전용, npm 의존성 없음), Pretendard 웹폰트(jsDelivr CDN), GitHub Pages.

**three.js 사용 범위:** three.js는 3D가 강점을 보이는 히어로에만 쓴다. 대표 오브젝트("인터랙티브 키트")가 와이어프레임(기획) 상태로 있다가 스윕을 따라 완성(재질·조명) 상태로 바뀐다. 목록, 상세, PDF는 HTML/CSS로 둔다. 텍스트 위주 화면이고 빠르게 읽혀야 하기 때문이다. 3D를 띄울 수 없는 환경(WebGL 없음, `file://`, CDN 실패)에서는 이미지 기반 스케치→완성 wipe가 그대로 남는다.

**Spec:** `docs/superpowers/specs/2026-12-02-portfolio-design.md`

## Global Constraints

- 프레임워크, 빌드 도구, npm 의존성은 쓰지 않는다. 브라우저 스크립트는 classic `<script src>`만 쓴다. ES module은 `file://`에서 동작하지 않으므로 금지한다. 예외는 `hero3d.js` 하나뿐이다. 이 파일은 `<script type="module">`과 importmap으로 three.js를 불러오며, `file://`에서 로드에 실패하는 것은 의도된 동작이다(이미지 wipe로 대체).
- three.js 버전은 `0.170.0`으로 고정한다. importmap: `"three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"`, `"three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"`
- 3D 확인은 로컬 서버에서 한다: `python -m http.server 8000` 실행 후 `http://localhost:8000/`
- 언어는 한국어만 쓴다. 모든 HTML에 `lang="ko"`를 넣는다.
- 콘텐츠를 바꿀 때 수정하는 파일은 `projects.js` 하나다.
- `category` 값은 `"web" | "exhibition" | "game"` 중 하나다. `featured: true`는 정확히 3개다.
- 히어로 작품은 `featured`의 첫 번째 항목이며 `images.sketch`가 반드시 있어야 한다.
- `prefers-reduced-motion: reduce`일 때 자동 힌트와 스크롤 연동을 끄고, 스케치와 완성 이미지를 나란히 정적으로 보여준다.
- 슬라이더 핸들은 키보드(←/→)로 조작할 수 있어야 하고 `role="slider"`와 aria 값을 가진다.
- 외부 리소스는 Pretendard CSS와 위의 three.js 두 경로만 쓴다. Pretendard: `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css`
- 검증 명령은 `node test.js`(단위 테스트)와 `node check.js`(실데이터 검사)다. 두 명령 모두 프로젝트 루트에서 실행한다.
- 범위 밖: 영어 토글, CMS, 분석 도구, 다크 모드, QR 코드.

## File Structure

| 파일 | 책임 |
|---|---|
| `projects.js` | `SITE`(이름·소개·연락처), `PROJECTS`(작품 배열). Node에서는 `{ SITE, PROJECTS }`로 export |
| `check.js` | `validate(projects, exists)` → 오류 문자열 배열. 직접 실행하면 실데이터를 검사하고, 오류가 있으면 exit 1 |
| `test.js` | `validate`와 `main.js` 순수 함수의 assert 테스트 |
| `main.js` | 순수 헬퍼(`esc`, `splitFeatured`, `filterByCategory`, `neighbors`, `wipePercent`), HTML 조각 생성(`wipeHTML`, `cardHTML`, `factsHTML`), `initWipe`, 페이지 렌더러(`renderIndex`, `renderProject`, `renderPdf`), boot |
| `hero3d.js` | (ES module) WebGL이 가능하면 `#hero-stage`에 three.js 캔버스를 얹는다. 스윕 위치는 `#hero-stage`의 CSS 변수 `--pos`를 매 프레임 읽는다. 조작(드래그·키보드·스크롤·힌트)은 main.js의 `initWipe`가 그대로 담당한다 |
| `style.css` | 토큰, 기본, 히어로·wipe, 카드·필터, 소개, 상세 페이지, PDF·인쇄 |
| `index.html` / `project.html` / `pdf.html` | 빈 컨테이너 + 스크립트 로드 |
| `assets/_sample/sketch.svg`, `final.svg` | 샘플 데이터용 플레이스홀더 이미지 |

---

### Task 1: 데이터 파일 + 검사기

**Files:**
- Create: `test.js`, `check.js`, `projects.js`, `assets/_sample/sketch.svg`, `assets/_sample/final.svg`

**Interfaces:**
- Produces: `validate(projects: Project[], exists: (path: string) => boolean): string[]` (check.js export).
  `projects.js`는 브라우저 전역 `SITE`, `PROJECTS`를 만들고, Node에서는 `module.exports = { SITE, PROJECTS }`.
  `SITE = { name, role, headline, intro, email, url }` (모두 string, headline은 `\n`으로 줄바꿈).

- [ ] **Step 1: git 저장소 초기화**

```bash
git init
```

- [ ] **Step 2: 실패하는 테스트 작성** — `test.js`

```js
// 사용법: node test.js
const assert = require("assert");
const { validate } = require("./check.js");

const ok = {
  id: "x", title: "t", year: 2025, category: "web", featured: true,
  summary: "s", role: "r", duration: "d", team: "1인", tools: ["a"],
  intent: "i", process: [{ text: "p" }], result: "r",
  images: { final: "f.png", sketch: "s.png" },
};
const three = [ok, { ...ok, id: "y" }, { ...ok, id: "z" }];
const yes = () => true;

assert.deepStrictEqual(validate(three, yes), []);
assert.ok(validate([...three, { ...ok, id: "w" }], yes).some(e => e.includes("featured")));
assert.ok(validate([ok, { ...ok }, { ...ok, id: "z" }], yes).some(e => e.includes("중복")));
assert.ok(validate(three, () => false).some(e => e.includes("파일 없음")));
assert.ok(validate([{ ...ok, images: { final: "f.png" } }, three[1], three[2]], yes).some(e => e.includes("sketch")));
assert.ok(validate([{ ...ok, title: "" }, three[1], three[2]], yes).some(e => e.includes("title")));
assert.ok(validate([{ ...ok, category: "etc" }, three[1], three[2]], yes).some(e => e.includes("category")));

console.log("test OK");
```

- [ ] **Step 3: 테스트 실패 확인**

Run: `node test.js`
Expected: FAIL — `Cannot find module './check.js'`

- [ ] **Step 4: `check.js` 작성**

```js
// 사용법: node check.js — 데이터 문제가 있으면 목록을 출력하고 exit 1
const fs = require("fs");
const path = require("path");

const REQUIRED = ["id", "title", "year", "category", "featured", "summary", "role",
  "duration", "team", "tools", "intent", "process", "result"];
const CATEGORIES = ["web", "exhibition", "game"];

function validate(projects, exists) {
  const errors = [];
  const ids = new Set();
  projects.forEach((p, i) => {
    const name = p.id || `#${i}`;
    for (const f of REQUIRED) {
      const v = p[f];
      if (v === undefined || v === "" || (Array.isArray(v) && v.length === 0)) errors.push(`${name}: ${f} 누락`);
    }
    if (p.id && !/^[a-z0-9-]+$/.test(p.id)) errors.push(`${name}: id는 영문 소문자·숫자·하이픈만`);
    if (ids.has(p.id)) errors.push(`${name}: id 중복`);
    ids.add(p.id);
    if (p.category && !CATEGORIES.includes(p.category)) errors.push(`${name}: category는 web|exhibition|game 중 하나`);
    const img = p.images || {};
    if (!img.final) errors.push(`${name}: images.final 누락`);
    const files = [img.final, img.sketch, ...(img.gallery || []), ...(p.process || []).map(s => s.image)].filter(Boolean);
    for (const f of files) if (!exists(f)) errors.push(`${name}: 파일 없음 ${f}`);
  });
  const featured = projects.filter(p => p.featured);
  if (featured.length !== 3) errors.push(`featured는 3개여야 함 (현재 ${featured.length}개)`);
  if (featured[0] && !(featured[0].images || {}).sketch) errors.push(`${featured[0].id}: 히어로 작품은 images.sketch 필요`);
  return errors;
}

if (require.main === module) {
  const { PROJECTS } = require("./projects.js");
  const errors = validate(PROJECTS, f => fs.existsSync(path.join(__dirname, f)));
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`OK: 작품 ${PROJECTS.length}개`);
}

module.exports = { validate };
```

- [ ] **Step 5: 테스트 통과 확인**

Run: `node test.js`
Expected: `test OK`

- [ ] **Step 6: 샘플 이미지 작성** — `assets/_sample/sketch.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
  <rect width="1600" height="1000" fill="#fbfaf6"/>
  <g fill="none" stroke="#3a3a3a" stroke-width="4" stroke-linecap="round">
    <rect x="120" y="110" width="1360" height="780" rx="12"/>
    <line x1="120" y1="190" x2="1480" y2="190"/>
    <circle cx="170" cy="150" r="12"/>
    <rect x="200" y="270" width="560" height="80"/>
    <line x1="200" y1="400" x2="700" y2="400"/>
    <line x1="200" y1="440" x2="640" y2="440"/>
    <rect x="200" y="520" width="200" height="64" rx="32"/>
    <circle cx="1100" cy="500" r="230"/>
    <path d="M900 640 Q1100 380 1300 640"/>
  </g>
  <text x="1440" y="950" font-family="monospace" font-size="28" fill="#6b6a66" text-anchor="end">SKETCH · 샘플</text>
</svg>
```

`assets/_sample/final.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2f4bff"/><stop offset="1" stop-color="#ff6b4a"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="1000" fill="#16161a"/>
  <rect x="120" y="110" width="1360" height="780" rx="12" fill="#1f1f26"/>
  <rect x="120" y="110" width="1360" height="80" rx="12" fill="#2a2a33"/>
  <circle cx="170" cy="150" r="12" fill="#ff6b4a"/>
  <rect x="200" y="270" width="560" height="80" rx="6" fill="#f3f0e8"/>
  <rect x="200" y="390" width="500" height="20" rx="10" fill="#6b6a76"/>
  <rect x="200" y="430" width="440" height="20" rx="10" fill="#6b6a76"/>
  <rect x="200" y="520" width="200" height="64" rx="32" fill="#2f4bff"/>
  <circle cx="1100" cy="500" r="230" fill="url(#g)"/>
  <text x="1440" y="950" font-family="monospace" font-size="28" fill="#9a99a3" text-anchor="end">FINAL · 샘플</text>
</svg>
```

- [ ] **Step 7: `projects.js` 작성** (샘플 4개: 대표 3개 + 아카이브 1개)

```js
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
```

- [ ] **Step 8: 실데이터 검사 통과 확인**

Run: `node check.js`
Expected: `OK: 작품 4개`

- [ ] **Step 9: Commit**

```bash
git add test.js check.js projects.js assets/_sample
git commit -m "feat: 작품 데이터 파일과 검사기 추가" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: main.js 순수 헬퍼 + boot

**Files:**
- Create: `main.js`
- Modify: `test.js` (전체 교체)

**Interfaces:**
- Consumes: `validate` (Task 1)
- Produces (main.js 전역, Node export):
  - `esc(s: any): string`: HTML 이스케이프. `null`이나 `undefined`이면 `""`
  - `splitFeatured(list): { featured: Project[], rest: Project[] }`
  - `filterByCategory(list, cat: "all"|"web"|"exhibition"|"game"): Project[]`
  - `neighbors(list, id): { prev: Project, next: Project } | null`: 순환한다. 없는 id면 `null`
  - `wipePercent(x, left, width): number`: 0–100 범위로 clamp
  - `CATEGORY_LABEL: { web: "웹 인터랙티브", exhibition: "전시·설치", game: "게임·3D" }`
  - boot: `<body data-page="index|project|pdf">`에 따라 `renderIndex()` / `renderProject()` / `renderPdf()`를 호출한다(Task 3, 5, 6에서 정의).

- [ ] **Step 1: 실패하는 테스트 작성** — `test.js` 전체를 아래로 교체

```js
// 사용법: node test.js
const assert = require("assert");
const { validate } = require("./check.js");
const { esc, splitFeatured, filterByCategory, neighbors, wipePercent } = require("./main.js");

// --- validate ---
const ok = {
  id: "x", title: "t", year: 2025, category: "web", featured: true,
  summary: "s", role: "r", duration: "d", team: "1인", tools: ["a"],
  intent: "i", process: [{ text: "p" }], result: "r",
  images: { final: "f.png", sketch: "s.png" },
};
const three = [ok, { ...ok, id: "y" }, { ...ok, id: "z" }];
const yes = () => true;

assert.deepStrictEqual(validate(three, yes), []);
assert.ok(validate([...three, { ...ok, id: "w" }], yes).some(e => e.includes("featured")));
assert.ok(validate([ok, { ...ok }, { ...ok, id: "z" }], yes).some(e => e.includes("중복")));
assert.ok(validate(three, () => false).some(e => e.includes("파일 없음")));
assert.ok(validate([{ ...ok, images: { final: "f.png" } }, three[1], three[2]], yes).some(e => e.includes("sketch")));
assert.ok(validate([{ ...ok, title: "" }, three[1], three[2]], yes).some(e => e.includes("title")));
assert.ok(validate([{ ...ok, category: "etc" }, three[1], three[2]], yes).some(e => e.includes("category")));

// --- main.js helpers ---
const list = [
  { id: "a", featured: true, category: "web" },
  { id: "b", featured: false, category: "game" },
  { id: "c", featured: false, category: "web" },
];
assert.deepStrictEqual(splitFeatured(list).featured.map(p => p.id), ["a"]);
assert.deepStrictEqual(splitFeatured(list).rest.map(p => p.id), ["b", "c"]);
assert.deepStrictEqual(filterByCategory(list, "web").map(p => p.id), ["a", "c"]);
assert.strictEqual(filterByCategory(list, "all").length, 3);
assert.strictEqual(neighbors(list, "a").prev.id, "c");
assert.strictEqual(neighbors(list, "a").next.id, "b");
assert.strictEqual(neighbors(list, "zzz"), null);
assert.strictEqual(wipePercent(150, 100, 200), 25);
assert.strictEqual(wipePercent(0, 100, 200), 0);
assert.strictEqual(wipePercent(999, 100, 200), 100);
assert.strictEqual(esc('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
assert.strictEqual(esc(undefined), "");

console.log("test OK");
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `node test.js`
Expected: FAIL — `Cannot find module './main.js'`

- [ ] **Step 3: `main.js` 작성**

```js
// 렌더링 + 시그니처 인터랙션. 데이터는 projects.js의 SITE, PROJECTS.
// 새 함수는 "--- boot ---" 줄 위에 추가한다.
const CATEGORY_LABEL = { web: "웹 인터랙티브", exhibition: "전시·설치", game: "게임·3D" };

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function splitFeatured(list) {
  return { featured: list.filter(p => p.featured), rest: list.filter(p => !p.featured) };
}

function filterByCategory(list, cat) {
  return cat === "all" ? list : list.filter(p => p.category === cat);
}

function neighbors(list, id) {
  const i = list.findIndex(p => p.id === id);
  if (i < 0) return null;
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}

function wipePercent(x, left, width) {
  return Math.min(100, Math.max(0, ((x - left) / width) * 100));
}

// --- boot ---
if (typeof document !== "undefined") {
  const page = document.body.dataset.page;
  ({ index: () => renderIndex(), project: () => renderProject(), pdf: () => renderPdf() })[page]();
}

if (typeof module !== "undefined") module.exports = { esc, splitFeatured, filterByCategory, neighbors, wipePercent };
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `node test.js`
Expected: `test OK`

- [ ] **Step 5: Commit**

```bash
git add main.js test.js
git commit -m "feat: 렌더링 헬퍼와 boot 추가" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: 메인 페이지 + 스케치→완성 인터랙션

**Files:**
- Create: `index.html`, `style.css`
- Modify: `main.js` (`// --- boot ---` 줄 위에 함수 추가, boot 블록에 에러 리스너 한 줄 추가)

**Interfaces:**
- Consumes: `SITE`, `PROJECTS` (Task 1), `esc`, `splitFeatured`, `filterByCategory`, `wipePercent`, `CATEGORY_LABEL` (Task 2)
- Produces:
  - `wipeHTML(p, id = ""): string`: sketch가 있으면 `.wipe.hint` 슬라이더, 없으면 `.wipe.wipe--static` 단일 이미지. `id`를 주면 바깥 div에 붙는다(히어로는 `"hero-stage"`, Task 4의 hero3d.js가 이 id로 찾는다)
  - 히어로 슬라이더 요소: `#hero-stage` (`.wipe.hint`, 안에 `.wipe-handle`). 기본값 `--pos: 100%` = 전부 기획 상태
  - `initWipe(el: Element|null, scrollLinked: boolean): void`
  - `cardHTML(p, large: boolean): string`
  - `onImageError(e: Event): void`: 깨진 이미지를 alt 텍스트가 든 `.img-missing` div로 교체. alt가 비어 있으면 제거
  - `renderIndex(): void`
  - CSS 클래스: `.section`, `.eyebrow`, `.headline`, `.btn`, `.btn--ghost`, `.back`, `.lead`, `.img-missing`, `.wipe*`, `.card*`

- [ ] **Step 1: `index.html` 작성**

```html
<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>포트폴리오</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="style.css">
</head>
<body data-page="index">
<header class="hero">
  <div class="hero-text"></div>
  <div class="hero-media" id="hero-media"></div>
</header>
<main>
  <section class="section" id="featured">
    <h2>대표 작업</h2>
    <div class="featured-list"></div>
  </section>
  <section class="section" id="archive">
    <h2>전체 작업</h2>
    <div class="filters" role="group" aria-label="분류 필터"></div>
    <div class="grid"></div>
  </section>
  <section class="section about" id="about">
    <h2>소개</h2>
    <div class="about-body"></div>
  </section>
</main>
<script src="projects.js"></script>
<script src="main.js"></script>
</body>
</html>
```

- [ ] **Step 2: `style.css` 작성** (공통 + 히어로 + wipe + 카드 + 소개)

```css
@property --pos { syntax: "<percentage>"; inherits: true; initial-value: 100%; }

:root {
  --paper: #f3f0e8;
  --ink: #16161a;
  --graphite: #6b6a66;
  --line: #d9d4c7;
  --accent: #2f4bff;
  --radius: 6px;
  --gutter: clamp(16px, 4vw, 48px);
  --font: "Pretendard", system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
  --mono: ui-monospace, "SFMono-Regular", Consolas, monospace;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.65 var(--font); word-break: keep-all; }
img { max-width: 100%; display: block; }
a { color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

.section { max-width: 1280px; margin: 0 auto; padding: clamp(56px, 10vw, 120px) var(--gutter); }
.section > h2, .project h2 {
  margin: 0 0 32px; padding-bottom: 12px; border-bottom: 1px solid var(--line);
  font: 500 13px/1.4 var(--mono); letter-spacing: .08em; color: var(--graphite);
}
.eyebrow { margin: 0; font: 13px/1.5 var(--mono); letter-spacing: .04em; color: var(--graphite); }
.headline { white-space: pre-line; }
.lead { margin: 0 0 32px; font-size: clamp(18px, 2vw, 22px); color: var(--graphite); }
.back { font: 13px var(--mono); color: var(--graphite); text-decoration: none; }
.btn {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 20px; border: 0; border-radius: 999px;
  background: var(--ink); color: var(--paper); font: 600 15px var(--font); text-decoration: none; cursor: pointer;
}
.btn--ghost { background: transparent; color: var(--ink); border: 1px solid var(--ink); }
.img-missing {
  display: grid; place-items: center; aspect-ratio: 16 / 10; padding: 16px;
  background: var(--line); color: var(--graphite); font-size: 14px; text-align: center;
}

/* 히어로 */
.hero {
  max-width: 1280px; min-height: 100svh; margin: 0 auto; padding: 32px var(--gutter);
  display: grid; gap: 32px; align-content: center;
}
.hero h1 { margin: 12px 0 16px; font-size: clamp(36px, 6vw, 80px); line-height: 1.1; letter-spacing: -0.03em; }
.hero-name { margin: 0; font-weight: 600; }
.hero-caption { margin: 12px 0 0; font-size: 14px; color: var(--graphite); }
@media (min-width: 960px) {
  .hero { grid-template-columns: minmax(0, .9fr) minmax(0, 1.4fr); align-items: center; }
}

/* 스케치 → 완성 */
.wipe {
  --pos: 100%;
  position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: var(--radius);
  background: #fff; cursor: ew-resize; touch-action: pan-y; user-select: none;
}
.wipe img, .wipe .img-missing { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.wipe-sketch { clip-path: inset(0 calc(100% - var(--pos)) 0 0); }
.wipe-handle { position: absolute; top: 0; bottom: 0; left: var(--pos); width: 2px; transform: translateX(-1px); background: var(--ink); }
.wipe-handle::after {
  content: "⟷"; position: absolute; top: 50%; left: 50%; width: 44px; height: 44px; transform: translate(-50%, -50%);
  display: grid; place-items: center; border-radius: 50%; background: var(--ink); color: var(--paper); font-size: 18px;
}
.wipe-label {
  position: absolute; bottom: 12px; padding: 4px 8px; border-radius: 4px;
  background: rgba(22, 22, 26, .8); color: var(--paper); font: 12px var(--mono);
}
.wipe-label-l { left: 12px; }
.wipe-label-r { right: 12px; }
.wipe--static { cursor: default; }
.wipe.hint { animation: wipe-hint 1.6s ease-in-out .8s 1; }
@keyframes wipe-hint { 0%, 100% { --pos: 100%; } 50% { --pos: 72%; } }

/* 카드 */
.featured-list { display: grid; gap: clamp(40px, 7vw, 88px); }
.card { display: grid; gap: 16px; text-decoration: none; }
.card--large { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); align-items: end; gap: clamp(20px, 4vw, 48px); }
@media (max-width: 760px) { .card--large { grid-template-columns: 1fr; } }
.card-media { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: var(--radius); background: #fff; }
.card-media img, .card-media .img-missing {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  transition: opacity .5s ease, transform .6s ease;
}
.card:hover .card-sketch, .card:focus-visible .card-sketch { opacity: 0; }
.card:hover .card-final { transform: scale(1.02); }
@media (hover: none) { .card-sketch { display: none; } }
.card h3 { margin: 4px 0 8px; font-size: clamp(20px, 2.4vw, 28px); line-height: 1.25; letter-spacing: -0.02em; }
.card--large h3 { font-size: clamp(26px, 3.4vw, 44px); }
.card-summary { margin: 0; }
.card-role { margin: 8px 0 0; font-size: 14px; color: var(--graphite); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 40px 24px; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 32px; }
.filters button {
  min-height: 40px; padding: 0 16px; border: 1px solid var(--line); border-radius: 999px;
  background: transparent; color: var(--ink); font: 14px var(--font); cursor: pointer;
}
.filters button[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--paper); }
.empty { color: var(--graphite); }

/* 소개 */
.about-body p { max-width: 40em; margin: 0; font-size: clamp(18px, 2vw, 22px); }
.contact { display: flex; flex-wrap: wrap; gap: 12px 24px; margin-top: 24px; font-family: var(--mono); }

@media (prefers-reduced-motion: reduce) {
  .wipe:not(.wipe--static) { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; aspect-ratio: auto; background: none; cursor: default; }
  .wipe:not(.wipe--static) img, .wipe:not(.wipe--static) .img-missing { position: static; aspect-ratio: 16 / 10; height: auto; clip-path: none; }
  .wipe-sketch { order: -1; }
  .wipe-handle { display: none; }
  .wipe.hint { animation: none; }
  .card-media img { transition: none; }
}
```

- [ ] **Step 3: `main.js`에 함수 추가** — `// --- boot ---` 줄 바로 위에 삽입

```js
function wipeHTML(p, id = "") {
  const i = p.images;
  const idAttr = id ? ` id="${id}"` : "";
  if (!i.sketch) return `<div${idAttr} class="wipe wipe--static"><img src="${esc(i.final)}" alt="${esc(p.title)} 완성 화면"></div>`;
  return `<div${idAttr} class="wipe hint">
    <img class="wipe-final" src="${esc(i.final)}" alt="${esc(p.title)} 완성 화면">
    <img class="wipe-sketch" src="${esc(i.sketch)}" alt="${esc(p.title)} 기획 스케치">
    <div class="wipe-handle" role="slider" tabindex="0" aria-label="기획 스케치와 완성 화면 비교, 좌우 화살표로 이동"
      aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"></div>
    <span class="wipe-label wipe-label-l">기획</span><span class="wipe-label wipe-label-r">완성</span>
  </div>`;
}

function initWipe(el, scrollLinked) {
  const handle = el && el.querySelector(".wipe-handle");
  if (!handle || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let userTook = false;
  const set = pct => {
    el.style.setProperty("--pos", pct + "%");
    handle.setAttribute("aria-valuenow", Math.round(pct));
  };
  const take = () => { userTook = true; el.classList.remove("hint"); };
  const move = e => { const r = el.getBoundingClientRect(); set(wipePercent(e.clientX, r.left, r.width)); };
  const stop = () => el.removeEventListener("pointermove", move);
  el.addEventListener("pointerdown", e => {
    take();
    el.setPointerCapture(e.pointerId);
    move(e);
    el.addEventListener("pointermove", move);
  });
  el.addEventListener("pointerup", stop);
  el.addEventListener("pointercancel", stop);
  handle.addEventListener("keydown", e => {
    const step = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
    if (!step) return;
    e.preventDefault();
    take();
    set(Math.min(100, Math.max(0, +handle.getAttribute("aria-valuenow") + step)));
  });
  // 사용자가 직접 조작하기 전까지는 스크롤할수록 완성 쪽으로 넘어간다
  if (scrollLinked) addEventListener("scroll", () => {
    if (!userTook) set(100 - wipePercent(scrollY, 0, el.offsetTop + el.offsetHeight * 0.6));
  }, { passive: true });
}

function cardHTML(p, large) {
  const i = p.images;
  return `<a class="card${large ? " card--large" : ""}" href="project.html?id=${encodeURIComponent(p.id)}">
    <div class="card-media">
      <img class="card-final" src="${esc(i.final)}" alt="${esc(p.title)}" loading="lazy">
      ${i.sketch ? `<img class="card-sketch" src="${esc(i.sketch)}" alt="" loading="lazy">` : ""}
    </div>
    <div class="card-body">
      <p class="eyebrow">${esc(p.year)} · ${CATEGORY_LABEL[p.category]}</p>
      <h3>${esc(p.title)}</h3>
      <p class="card-summary">${esc(p.summary)}</p>
      <p class="card-role">${esc(p.role)}</p>
    </div>
  </a>`;
}

function onImageError(e) {
  const img = e.target;
  if (img.tagName !== "IMG") return;
  if (!img.alt) { img.remove(); return; }
  const div = document.createElement("div");
  div.className = ("img-missing " + img.className).trim();
  div.textContent = img.alt;
  img.replaceWith(div);
}

function renderIndex() {
  const { featured, rest } = splitFeatured(PROJECTS);
  document.title = `${SITE.name} — ${SITE.role}`;
  document.querySelector(".hero-text").innerHTML = `
    <p class="eyebrow">${esc(SITE.role)}</p>
    <h1 class="headline">${esc(SITE.headline)}</h1>
    <p class="hero-name">${esc(SITE.name)}</p>`;

  const hero = featured[0];
  if (hero) {
    const media = document.getElementById("hero-media");
    media.innerHTML = wipeHTML(hero, "hero-stage") + `<p class="hero-caption"><a href="#featured">대표 작업 보기 ↓</a></p>`;
    initWipe(media.querySelector(".wipe"), true);
  }

  document.querySelector(".featured-list").innerHTML = featured.map(p => cardHTML(p, true)).join("");

  const archive = document.getElementById("archive");
  if (!rest.length) { archive.hidden = true; }
  else {
    const grid = archive.querySelector(".grid");
    const filters = archive.querySelector(".filters");
    filters.innerHTML = ["all", ...Object.keys(CATEGORY_LABEL)].map(c =>
      `<button type="button" data-cat="${c}" aria-pressed="false">${c === "all" ? "전체" : CATEGORY_LABEL[c]}</button>`).join("");
    const show = cat => {
      const items = filterByCategory(rest, cat);
      grid.innerHTML = items.length ? items.map(p => cardHTML(p, false)).join("")
        : `<p class="empty">이 분류의 작업은 아직 없습니다.</p>`;
      filters.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
    };
    filters.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.cat); });
    show("all");
  }

  document.querySelector(".about-body").innerHTML = `
    <p>${esc(SITE.intro)}</p>
    <div class="contact"><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><a href="pdf.html">PDF 포트폴리오</a></div>`;
}
```

- [ ] **Step 4: boot 블록에 에러 리스너 추가**

`main.js`의 boot 블록을 아래로 교체한다.

```js
// --- boot ---
if (typeof document !== "undefined") {
  document.addEventListener("error", onImageError, true);
  const page = document.body.dataset.page;
  ({ index: () => renderIndex(), project: () => renderProject(), pdf: () => renderPdf() })[page]();
}
```

- [ ] **Step 5: 단위 테스트 재확인**

Run: `node test.js && node check.js`
Expected: `test OK`, `OK: 작품 4개`

- [ ] **Step 6: 브라우저 확인** — `index.html`을 더블클릭해서 `file://`로 연다. 콘솔에 오류가 없어야 하고 아래가 모두 맞아야 한다.
  - 히어로 오른쪽(모바일에서는 아래)에 스케치가 보이고, 0.8초 뒤 핸들이 한 번 왕복한다. (이 Task에서는 이미지 wipe만 있다. 3D는 Task 4에서 얹는다.)
  - 슬라이더 바깥 div의 id가 `hero-stage`다(DevTools로 확인).
  - 드래그하면 핸들을 따라 왼쪽은 스케치, 오른쪽은 완성 화면으로 나뉜다.
  - 핸들에 Tab으로 포커스한 뒤 ←/→를 누르면 5%씩 움직인다.
  - 조작하기 전에 스크롤을 내리면 완성 쪽으로 넘어간다. 한 번 조작하면 스크롤 연동이 멈춘다.
  - 대표 작업 카드 3개에서 호버하면 스케치가 완성 화면으로 바뀐다. `sample-game`은 완성 화면만 보인다.
  - 전체 작업의 필터 버튼이 동작한다. "전시·설치"를 누르면 빈 상태 문구가 보인다.
  - 너비 400px에서 가로 스크롤이 생기지 않는다.
  - DevTools Rendering에서 `prefers-reduced-motion: reduce`를 켜면 스케치(왼쪽)와 완성(오른쪽)이 나란히 보이고 핸들이 사라진다.
  - `projects.js`에서 이미지 경로 하나를 틀리게 바꾸면 회색 플레이스홀더에 작품명이 표시된다. 확인한 뒤 원래대로 되돌린다.

- [ ] **Step 7: Commit**

```bash
git add index.html style.css main.js
git commit -m "feat: 메인 페이지와 스케치→완성 인터랙션" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: 히어로 3D (three.js) — 와이어프레임 → 완성 오브젝트

**Files:**
- Create: `hero3d.js`
- Modify: `index.html` (`main.js` 스크립트 태그 바로 아래에 importmap과 module 스크립트 추가), `style.css` (파일 끝에 추가)

**Interfaces:**
- Consumes: `#hero-stage` 요소와 그 CSS 변수 `--pos`(0–100%, 100 = 전부 기획). `initWipe`(Task 3)가 이미 이 요소에 드래그, 키보드, 스크롤 연동, 첫 로드 힌트를 붙여 두었다. hero3d.js는 조작 코드를 따로 만들지 않고 `--pos`만 읽는다.
- Produces: `#hero-stage`에 `.wipe--3d` 클래스와 `<canvas>`. WebGL2를 쓸 수 없으면 아무것도 바꾸지 않는다.

**동작 요약:**
- 오브젝트 "인터랙티브 키트"는 화면 패널, 버튼, 구, 링 네 부품으로 이루어진다. 부품마다 완성용 매끈한 지오메트리(`solid`)와 기획용 저해상도 와이어프레임(`sketch`)을 둔다.
- 월드 좌표의 수직 평면 x = c를 기준으로, 왼쪽(x ≤ c)은 와이어프레임만, 오른쪽(x ≥ c)은 완성 메시만 보인다. clipping plane 두 개를 쓴다.
- c는 `--pos`를 z=0 평면의 화면 가로 범위에 대응시켜 구한다. 그래서 핸들(CSS `left: var(--pos)`)과 3D 스윕 경계가 화면에서 일치한다.
- 키트는 천천히 흔들리고 떠 있으며, 포인터 위치에 따라 살짝 기운다. 히어로가 화면 밖에 있으면 렌더 루프를 멈춘다.
- `prefers-reduced-motion: reduce`이면 애니메이션 없이 `--pos` 50%(반은 기획, 반은 완성)로 한 프레임만 그린다. 크기가 바뀌면 다시 그린다.

- [ ] **Step 1: `hero3d.js` 작성**

```js
// 히어로 3D: 와이어프레임(기획) → 완성 오브젝트.
// main.js가 만든 #hero-stage(이미지 wipe) 위에 캔버스를 얹는다.
// 모듈 로드나 WebGL이 실패하면 이미지 wipe가 그대로 남는다.
// 스윕 위치는 #hero-stage의 CSS 변수 --pos(0–100, 100 = 전부 기획)를 매 프레임 읽는다.
// 드래그·키보드·스크롤·힌트는 main.js의 initWipe가 담당한다.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// 인터랙티브 키트: 부품마다 완성용(solid)과 기획용 와이어프레임(sketch) 지오메트리
const KIT = [
  { // 화면 패널
    solid: new RoundedBoxGeometry(2.4, 1.5, 0.16, 4, 0.08),
    sketch: new THREE.BoxGeometry(2.4, 1.5, 0.16, 6, 4, 1),
    color: "#16161a", pos: [-0.2, 0.25, 0], rot: [0, 0, 0],
  },
  { // 버튼
    solid: new THREE.CylinderGeometry(0.32, 0.32, 0.18, 48),
    sketch: new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16, 1),
    color: "#2f4bff", pos: [-1.55, -0.95, 0.35], rot: [Math.PI / 2, 0, 0],
  },
  { // 구
    solid: new THREE.SphereGeometry(0.45, 48, 32),
    sketch: new THREE.SphereGeometry(0.45, 14, 10),
    color: "#ff6b4a", pos: [1.45, -0.8, 0.45], rot: [0, 0, 0],
  },
  { // 링
    solid: new THREE.TorusGeometry(0.5, 0.12, 32, 96),
    sketch: new THREE.TorusGeometry(0.5, 0.12, 8, 24),
    color: "#d9d4c7", pos: [1.35, 1.1, -0.3], rot: [0.6, 0.4, 0],
  },
];

const stage = document.getElementById("hero-stage");
const canvas = document.createElement("canvas");
const gl = stage && canvas.getContext("webgl2");
if (gl) mount();

function mount() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  canvas.setAttribute("aria-hidden", "true");
  stage.prepend(canvas);
  stage.classList.add("wipe--3d");

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 7);

  // 완성 쪽(x >= c)과 기획 쪽(x <= c)을 나누는 두 평면. c는 매 프레임 setSweep이 갱신한다
  const finalClip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const sketchClip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const lineMat = new THREE.LineBasicMaterial({ color: "#3a3a3a", transparent: true, opacity: 0.7, clippingPlanes: [sketchClip] });

  const kit = new THREE.Group();
  for (const part of KIT) {
    const mat = new THREE.MeshPhysicalMaterial({ color: part.color, roughness: 0.35, clearcoat: 0.6, clippingPlanes: [finalClip] });
    const mesh = new THREE.Mesh(part.solid, mat);
    const lines = new THREE.LineSegments(new THREE.WireframeGeometry(part.sketch), lineMat);
    for (const o of [mesh, lines]) {
      o.position.set(...part.pos);
      o.rotation.set(...part.rot);
      kit.add(o);
    }
  }
  scene.add(kit);

  // --pos(화면 가로 %)를 z=0 평면의 월드 x로 바꿔 스윕 경계를 핸들 위치와 맞춘다
  const setSweep = pos => {
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    const c = (pos / 100 * 2 - 1) * halfW;
    finalClip.constant = -c;  // x - c >= 0 인 곳만 보임
    sketchClip.constant = c;  // -x + c >= 0 인 곳만 보임
  };
  const readPos = () => {
    const v = parseFloat(getComputedStyle(stage).getPropertyValue("--pos"));
    return Number.isNaN(v) ? 100 : v;
  };
  const draw = () => {
    setSweep(reduce ? 50 : readPos());
    renderer.render(scene, camera);
  };
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  if (reduce) return;

  const tilt = { x: 0, y: 0 };
  addEventListener("pointermove", e => {
    tilt.x = e.clientX / innerWidth - 0.5;
    tilt.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const clock = new THREE.Clock();
  const frame = () => {
    const t = clock.getElapsedTime();
    kit.rotation.y += (Math.sin(t * 0.4) * 0.35 + tilt.x * 0.6 - kit.rotation.y) * 0.05;
    kit.rotation.x += (tilt.y * 0.3 - kit.rotation.x) * 0.05;
    kit.position.y = Math.sin(t * 0.8) * 0.06;
    draw();
  };
  // 히어로가 보일 때만 렌더 루프를 돌린다
  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null)).observe(stage);
}
```

- [ ] **Step 2: `index.html`에 스크립트 추가** — `<script src="main.js"></script>` 줄 바로 아래에 삽입

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
  }
}
</script>
<script type="module" src="hero3d.js"></script>
```

- [ ] **Step 3: `style.css` 끝에 추가**

```css
/* 히어로 3D */
.wipe--3d { background: transparent; }
.wipe--3d img { display: none; }
.wipe--3d canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
```

그리고 Task 3에서 만든 `@media (prefers-reduced-motion: reduce)` 블록의 두 선택자에 `:not(.wipe--3d)`를 덧붙인다. 3D 모드에서는 2열 이미지 배치가 적용되면 안 되기 때문이다.

```css
  .wipe:not(.wipe--static):not(.wipe--3d) { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; aspect-ratio: auto; background: none; cursor: default; }
  .wipe:not(.wipe--static):not(.wipe--3d) img, .wipe:not(.wipe--static):not(.wipe--3d) .img-missing { position: static; aspect-ratio: 16 / 10; height: auto; clip-path: none; }
```

- [ ] **Step 4: 단위 테스트 재확인**

Run: `node test.js && node check.js`
Expected: `test OK`, `OK: 작품 4개`

- [ ] **Step 5: 브라우저 확인** — 프로젝트 루트에서 `python -m http.server 8000`을 실행하고 `http://localhost:8000/`을 연다.
  - 콘솔에 오류가 없다.
  - 히어로에 회색 와이어프레임 키트(패널, 버튼, 구, 링)가 종이색 배경 위에 떠 있다. 0.8초 뒤 핸들이 왼쪽으로 갔다 돌아오는 동안, 핸들 오른쪽 부분이 재질과 조명이 입혀진 완성 메시로 바뀌었다가 다시 와이어프레임으로 돌아간다.
  - 드래그하거나 ←/→를 누르면 핸들과 3D 스윕 경계가 함께 움직이고, 화면에서 둘의 위치가 맞는다(오차는 수 px 이내).
  - 조작하기 전에 스크롤을 내리면 키트가 점점 완성 쪽으로 바뀐다.
  - 마우스를 움직이면 키트가 살짝 기운다.
  - 창 크기를 바꿔도 캔버스가 찌그러지지 않는다.
  - 대표 작업까지 스크롤하면 렌더 루프가 멈춘다. DevTools Performance에서 히어로가 보이지 않을 때 rAF가 돌지 않는 것을 확인한다.
  - reduced-motion을 켜고 새로고침하면 반은 와이어프레임, 반은 완성인 정지 화면이 나오고 핸들은 보이지 않는다.
  - `index.html`을 `file://`로 직접 열면 콘솔에 module 로드 오류가 하나 나오고, 히어로는 Task 3의 이미지 wipe로 정상 동작한다.

- [ ] **Step 6: Commit**

```bash
git add hero3d.js index.html style.css
git commit -m "feat: three.js 히어로 — 와이어프레임에서 완성 오브젝트로" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: 케이스 스터디 상세 페이지

**Files:**
- Create: `project.html`
- Modify: `style.css` (파일 끝에 추가), `main.js` (`// --- boot ---` 줄 위에 함수 추가)

**Interfaces:**
- Consumes: `esc`, `neighbors`, `wipeHTML`, `initWipe`, `CATEGORY_LABEL`, `PROJECTS`, `SITE`
- Produces: `factsHTML(p): string` (`<dl class="facts">`: 역할·기간·팀·도구. Task 6에서도 사용), `renderProject(): void`

- [ ] **Step 1: `project.html` 작성**

```html
<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>작업 상세</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="style.css">
</head>
<body data-page="project">
<main class="project"></main>
<script src="projects.js"></script>
<script src="main.js"></script>
</body>
</html>
```

- [ ] **Step 2: `style.css` 끝에 추가**

```css
/* 상세 페이지 */
.project { max-width: 960px; margin: 0 auto; padding: 32px var(--gutter) 96px; }
.project > .eyebrow { margin-top: 32px; }
.project h1 { margin: 8px 0 12px; font-size: clamp(32px, 5vw, 60px); line-height: 1.15; letter-spacing: -0.03em; }
.project section { margin-top: 64px; }
.project section p { max-width: 40em; margin: 0; }
.facts {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px 24px;
  margin: 32px 0; padding: 20px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
}
.facts dt { font: 13px var(--mono); color: var(--graphite); }
.facts dd { margin: 4px 0 0; font-weight: 600; }
.steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 40px; counter-reset: step; }
.steps li { counter-increment: step; }
.steps li::before { content: counter(step, decimal-leading-zero); display: block; margin-bottom: 8px; font: 13px var(--mono); color: var(--accent); }
.steps img, .steps .img-missing, .gallery img, .gallery .img-missing { width: 100%; margin-top: 16px; border-radius: var(--radius); }
.gallery { display: grid; gap: 16px; }
.links { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 40px; }
.pager { display: flex; justify-content: space-between; gap: 16px; margin-top: 96px; padding-top: 24px; border-top: 1px solid var(--line); }
.pager a { max-width: 45%; text-decoration: none; font-weight: 600; }
.pager span { display: block; font: 12px var(--mono); color: var(--graphite); }
.pager-next { text-align: right; }
```

- [ ] **Step 3: `main.js`에 함수 추가** — `// --- boot ---` 줄 바로 위에 삽입

```js
function factsHTML(p) {
  return `<dl class="facts">
    <div><dt>역할</dt><dd>${esc(p.role)}</dd></div>
    <div><dt>기간</dt><dd>${esc(p.duration)}</dd></div>
    <div><dt>팀</dt><dd>${esc(p.team)}</dd></div>
    <div><dt>도구</dt><dd>${p.tools.map(esc).join(", ")}</dd></div>
  </dl>`;
}

function renderProject() {
  const id = new URLSearchParams(location.search).get("id");
  const p = PROJECTS.find(x => x.id === id);
  if (!p) { location.replace("index.html"); return; }
  const n = neighbors(PROJECTS, id);
  const links = p.links || {};
  const gallery = p.images.gallery || [];
  document.title = `${p.title} — ${SITE.name}`;

  const main = document.querySelector("main");
  main.innerHTML = `
    <a class="back" href="index.html">← 전체 작업</a>
    <p class="eyebrow">${esc(p.year)} · ${CATEGORY_LABEL[p.category]}</p>
    <h1>${esc(p.title)}</h1>
    <p class="lead">${esc(p.summary)}</p>
    ${wipeHTML(p)}
    ${factsHTML(p)}
    <section><h2>기획 의도</h2><p>${esc(p.intent)}</p></section>
    <section><h2>제작 과정</h2><ol class="steps">${p.process.map((s, i) => `<li>
      <p>${esc(s.text)}</p>
      ${s.image ? `<img src="${esc(s.image)}" alt="${esc(p.title)} 제작 과정 ${i + 1}" loading="lazy">` : ""}
    </li>`).join("")}</ol></section>
    <section><h2>결과</h2><p>${esc(p.result)}</p>
      ${links.live || links.video ? `<div class="links">
        ${links.live ? `<a class="btn" href="${esc(links.live)}" target="_blank" rel="noopener">직접 체험하기</a>` : ""}
        ${links.video ? `<a class="btn btn--ghost" href="${esc(links.video)}" target="_blank" rel="noopener">영상 보기</a>` : ""}
      </div>` : ""}
    </section>
    ${gallery.length ? `<section><h2>갤러리</h2><div class="gallery">${gallery.map((g, i) =>
      `<img src="${esc(g)}" alt="${esc(p.title)} 이미지 ${i + 1}" loading="lazy">`).join("")}</div></section>` : ""}
    <nav class="pager" aria-label="다른 작업">
      <a href="project.html?id=${encodeURIComponent(n.prev.id)}"><span>이전</span>${esc(n.prev.title)}</a>
      <a class="pager-next" href="project.html?id=${encodeURIComponent(n.next.id)}"><span>다음</span>${esc(n.next.title)}</a>
    </nav>`;
  initWipe(main.querySelector(".wipe"), false);
}
```

- [ ] **Step 4: 단위 테스트 재확인**

Run: `node test.js && node check.js`
Expected: `test OK`, `OK: 작품 4개`

- [ ] **Step 5: 브라우저 확인**
  - 메인에서 카드를 클릭하면 `project.html?id=sample-web`으로 이동하고 제목, 요약, 슬라이더, 요약 박스(역할/기간/팀/도구), 의도→과정→결과 순서가 보인다.
  - 슬라이더 드래그와 키보드 조작이 동작한다. 스크롤에는 연동되지 않는다.
  - `sample-game`은 완성 화면만 정적으로 보인다.
  - 이전/다음이 순환한다. 첫 작품의 "이전"은 마지막 작품이다.
  - `project.html?id=없는값`으로 열면 `index.html`로 이동한다.
  - `links.live`에 임시 URL을 넣으면 "직접 체험하기" 버튼이 나타난다. 확인한 뒤 되돌린다.
  - 너비 400px에서 가로 스크롤이 생기지 않는다.

- [ ] **Step 6: Commit**

```bash
git add project.html style.css main.js
git commit -m "feat: 케이스 스터디 상세 페이지" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: PDF 요약본 페이지

**Files:**
- Create: `pdf.html`
- Modify: `style.css` (파일 끝에 추가), `main.js` (`// --- boot ---` 줄 위에 함수 추가)

**Interfaces:**
- Consumes: `esc`, `splitFeatured`, `factsHTML`, `CATEGORY_LABEL`, `SITE`, `PROJECTS`
- Produces: `renderPdf(): void`

- [ ] **Step 1: `pdf.html` 작성**

```html
<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PDF 포트폴리오</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<link rel="stylesheet" href="style.css">
</head>
<body data-page="pdf">
<main class="pdf">
  <div class="pdf-toolbar">
    <a class="back" href="index.html">← 사이트로</a>
    <button class="btn print-btn" type="button">PDF로 저장</button>
  </div>
  <div class="pdf-sheets"></div>
</main>
<script src="projects.js"></script>
<script src="main.js"></script>
</body>
</html>
```

- [ ] **Step 2: `style.css` 끝에 추가**

```css
/* PDF */
@page { size: A4; margin: 14mm; }
.pdf { max-width: calc(210mm + 2 * var(--gutter)); margin: 0 auto; padding: 24px var(--gutter); }
.pdf-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 24px; }
.sheet { min-height: 297mm; margin-bottom: 24px; padding: 14mm; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .08); }
.sheet h1 { margin: 16mm 0 8px; font-size: 40px; line-height: 1.15; letter-spacing: -0.03em; }
.sheet-title { margin: 4px 0 8px; font-size: 28px; line-height: 1.2; letter-spacing: -0.02em; }
.sheet h3 { margin: 20px 0 4px; font-size: 14px; }
.sheet p { margin: 0; font-size: 13px; }
.sheet .lead { margin-bottom: 16px; font-size: 15px; }
.sheet img, .sheet .img-missing { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 4px; }
.sheet .facts { margin: 16px 0; font-size: 13px; }
.cover-name { margin: 0 0 24px !important; font-size: 18px !important; font-weight: 600; }
.cover-contact { margin-top: 24px !important; font-family: var(--mono); }
.table-wrap { overflow-x: auto; }
.pdf-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.pdf-table th, .pdf-table td { padding: 6px 8px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top; }
.pdf-table th { font: 500 11px var(--mono); color: var(--graphite); }
@media print {
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { background: #fff; }
  .pdf-toolbar { display: none; }
  .pdf { max-width: none; padding: 0; }
  .sheet { min-height: auto; margin: 0; padding: 0; box-shadow: none; break-after: page; }
  .sheet:last-child { break-after: auto; }
}
```

- [ ] **Step 3: `main.js`에 함수 추가** — `// --- boot ---` 줄 바로 위에 삽입

```js
function renderPdf() {
  const { featured, rest } = splitFeatured(PROJECTS);
  document.title = `${SITE.name} 포트폴리오`;
  document.querySelector(".pdf-sheets").innerHTML = `
    <section class="sheet">
      <p class="eyebrow">${esc(SITE.role)}</p>
      <h1 class="headline">${esc(SITE.headline)}</h1>
      <p class="cover-name">${esc(SITE.name)}</p>
      <p>${esc(SITE.intro)}</p>
      <p class="cover-contact">${esc(SITE.email)}<br>${esc(SITE.url)}</p>
    </section>
    ${featured.map(p => `<section class="sheet">
      <p class="eyebrow">${esc(p.year)} · ${CATEGORY_LABEL[p.category]}</p>
      <h2 class="sheet-title">${esc(p.title)}</h2>
      <p class="lead">${esc(p.summary)}</p>
      <img src="${esc(p.images.final)}" alt="${esc(p.title)} 완성 화면">
      ${factsHTML(p)}
      <h3>기획 의도</h3><p>${esc(p.intent)}</p>
      <h3>결과</h3><p>${esc(p.result)}</p>
    </section>`).join("")}
    ${rest.length ? `<section class="sheet">
      <h2 class="sheet-title">그 밖의 작업</h2>
      <div class="table-wrap"><table class="pdf-table">
        <thead><tr><th>연도</th><th>작업</th><th>분류</th><th>소개</th></tr></thead>
        <tbody>${rest.map(p => `<tr><td>${esc(p.year)}</td><td>${esc(p.title)}</td><td>${CATEGORY_LABEL[p.category]}</td><td>${esc(p.summary)}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="cover-contact">전체 케이스 스터디: ${esc(SITE.url)}</p>
    </section>` : ""}`;
  document.querySelector(".print-btn").addEventListener("click", () => print());
}
```

- [ ] **Step 4: 단위 테스트 재확인**

Run: `node test.js && node check.js`
Expected: `test OK`, `OK: 작품 4개`

- [ ] **Step 5: 브라우저 확인**
  - 메인의 "PDF 포트폴리오" 링크를 누르면 `pdf.html`이 열리고 A4 시트 5장(표지, 대표작 3장, 그 밖의 작업 1장)이 보인다.
  - "PDF로 저장"을 누르면 인쇄 미리보기에서 툴바와 그림자가 사라지고, 시트 하나가 A4 한 페이지에 들어간다. 대표작 페이지가 2쪽으로 넘어가지 않아야 한다. 넘어가면 `.sheet img`의 `aspect-ratio`를 `16 / 9`로 줄인다.
  - 미리보기에 배경색과 이미지가 인쇄된다.

- [ ] **Step 6: Commit**

```bash
git add pdf.html style.css main.js
git commit -m "feat: PDF 요약본 페이지" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: GitHub Pages 배포 (사용자 확인 필요)

외부에 공개되는 작업이므로 실행 전에 사용자에게 저장소 이름과 공개 여부를 확인받는다.

- [ ] **Step 1: 사용자 확인** — GitHub 저장소 이름(예: `portfolio`)을 받는다. 공개 저장소여야 무료 Pages를 쓸 수 있다는 점도 알린다.

- [ ] **Step 2: 저장소 생성 및 푸시**

```bash
gh repo create <이름> --public --source . --push
```

- [ ] **Step 3: Pages 활성화**

```bash
gh api -X POST repos/{owner}/<이름>/pages -f "source[branch]=main" -f "source[path]=/"
```

(기본 브랜치가 `master`이면 `source[branch]=master`로 바꾼다.)

- [ ] **Step 4: 확인** — 1–2분 뒤 `https://<owner>.github.io/<이름>/`에서 Task 3–6의 브라우저 확인 항목을 다시 점검한다. 그다음 `projects.js`의 `SITE.url`을 실제 주소로 바꾸고 커밋·푸시한다.

---

## 다음 단계 (이 계획 범위 밖)

작품별 인터뷰로 `projects.js`를 채운다. 질문은 무엇을, 왜, 역할·팀, 어떻게, 결과, 남은 자료 순서다.
실제 작품이 들어가면 샘플 4개와 `assets/_sample/`을 삭제하고 `node check.js`로 검사한다.
