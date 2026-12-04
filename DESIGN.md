# 배준상 — 에디터 화면

## Direction

The owner rejected two earlier versions: a game-official-site layout with decoration (gradient text, corner brackets, English eyebrows, emblems, glows) as looking AI-made, and the stripped-down version as unfinished, badly coloured and without interaction. From three drafts (light editorial, editor, game title screen) the owner picked the editor: the site looks and behaves like the Unreal Editor, the tool the owner works in. Taken from the editor is its structure and vocabulary (outliner, viewport, details, output log, selection outline, transform gizmo, play button), not its logo or icons.

Still deliberately absent: gradient text, corner brackets, English eyebrow labels, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds, serif display type.

## Tokens

- Panels on a 1px grid of gaps: ground `#0f1114`, panels `#171a1e`, panel heads `#1f2329`, raised `#272c33`, gaps and dividers `#2a2f37`.
- Text `#e3e6ea`, secondary `#8f96a0`.
- Blue `#3b8cff`: selection in lists, the current tab, primary buttons, Unreal Engine marks, focus ring, section markers.
- Selection orange `#f5a524`: the outline around the selected actor, tags (number · kind · year), history years.
- Axis colours only for meaning: red `#e5484d` (X arrow, 문제), green `#46c35a` (Y arrow, the 작업 보기 play button, 결과, typed log lines), blue (Z arrow).
- Type: Site Sans (Pretendard subset) for everything, 500–900. Monospace only for coordinates, log tags and key caps.
- Radius 3–4px on buttons, tags and chips; panels square.

## Home (index.html)

A fixed editor layout on wide screens (no page scroll):
- **Bar**: 배준상, tabs 메인 · 소개 · 작업 · 연락 (blue underline on the current one), motion toggle (only when the device asks for reduced motion), sound toggle, green ▶ 작업 보기.
- **Outliner** (left): 배준상 (orange dot), 소개, 연락, a 작업 folder with the eight works (blue square = made in Unreal Engine, grey = not). Selecting updates the hash (`#about`, `#honjae`…) without adding history.
- **Viewport** (centre), over a grid that drifts against the pointer and live X·Y coordinates:
  - 메인: the name as a selected actor (orange outline, tag 액터, role, X/Y/Z gizmo) over the picture of the current log line. Drag to move it, double-click to reset.
  - 소개: a document sheet (intro, the owner's paragraph, 이력) over the blurred blueprint.
  - 연락: the email as a draggable actor with 메일 보내기 and 주소 복사 (copies and logs it).
  - a work: the picture whole (never cropped) over its blurred self, a label (number · kind · year, title, tagline) bottom left, up to four thumbnails bottom right; a work with a video plays it.
- **Details** (right): collapsible groups. 메인: 기본, Unreal Engine (skills, works in Unreal), 작업 (fields, years). 소개: Unreal, 도구, 숫자. 연락: mail, quick links to all works. A work: 기본 (engine, kind, year), 만든 방식, 숫자, 자세히 보기 (Enter), its external link.
- **Output log** (bottom): two system lines, then `ME.talk` types itself out line by line (each line also changes the 메인 picture), pausing 2.2s between lines and stopping at the last; a click on the log, 다음 줄 or Space jumps ahead. Every selection logs a 선택 line.
- Keys on wide screens: ↑↓ walk the outliner, 1–8 pick a work, Enter opens it, Space advances the log.

## Case study (work.html)

Same frame. Left: 목차 (개요, 문제에서 결과까지, 숫자, 제작 기록 with each step, 그 밖의 기록, 다음 작업; the one being read is highlighted) and the eight works. Centre: a scrolling document — breadcrumb with ← 작업 목록, a 16:9 hero viewport (video or image, grid, actor label with the work's logo where it has one), then the sections with a blue square marker; 문제·과정·결과 are three panels marked red, orange, green; 제작 기록 alternates text and image, text-only steps get an orange left rule; a wide 다음 작업 card. Right: details groups, the external link, 이전/다음 작업. Bottom status bar: key hints, the current production step, ©. ESC returns to the list, ←→ move between works.

## Narrow screens (≤ 62rem)

Panels stack and the page scrolls: bar (tabs full width), viewport (72svh), log, outliner, details; on the case page: document, details, outliner, status. Selecting in the outliner scrolls back up to the viewport.

## Motion

- Pointer-following background and grid in the viewport; tab, list and button hover colours; thumbnails and images lift 2px; buttons press 1px; the email underline draws; the next-work card zooms 1.03; the log types with a blinking cursor; the sound bars move when sound is on.
- Under `prefers-reduced-motion` only the pointer-following background and video autoplay are off (the owner's own PC has that setting on; the earlier version turned everything off and read as having no interaction). 움직임 켜기 turns them back on.
- Sound is off by default; when on, a short tick while the log types, a chime on select and open.
