# 배준상 — 에디터 화면

## Direction

The owner rejected two earlier versions: a game-official-site layout with decoration (gradient text, corner brackets, English eyebrows, emblems, glows) as looking AI-made, and the stripped-down version as unfinished, badly coloured and without interaction. From three drafts (light editorial, editor, game title screen) the owner picked the editor, then asked for it to follow the Unreal Engine 5 editor exactly, with the viewport as the window that shows the portfolio and the introduction. The site copies UE5's default layout, neutral grey theme, Korean UI labels and editor behaviour (menus, transform tools, view modes, content browser, Cmd). Epic's logo and icon artwork are not used: the mark is a circled 배 and the icons are simple drawn glyphs.

Still deliberately absent: gradient text, corner brackets, English eyebrow labels, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds, serif display type.

## Tokens

- UE5 dark theme greys: window and gaps `#151515`/`#0f0f0f`, recessed `#1a1a1a`, panel `#242424`, header and hover `#2f2f2f`/`#383838`, inputs `#0f0f0f`, edges `#3d3d3d`.
- Text `#c0c0c0`, bright `#fff`, secondary `#9a9a9a` (at least 4.5:1 on every panel; placeholders `#8a8a8a`).
- Blue `#0070e0` (hover `#1a8cff`): primary buttons, pressed tools, focused inputs, menu hover, Unreal Engine marks. Selected list rows `#0a4f9c`.
- Viewport selection orange `#f7a51f`: the outline around the selected actor, actor tags, history years.
- Axis colours only for meaning: red `#e5484d`, green `#46c35a`, blue `#3b8cff` (gizmo, axis indicator, transform fields, 문제·결과 markers); green also the play icon and the project dot.
- Type: Site Sans for everything; editor chrome 13px and never below 12px; details rows and the log 14px; viewport and documents larger. Monospace for coordinates, log tags, Cmd and number fields.
- Icons: one-colour masks drawn from simple SVG paths (`.ic-*`), coloured by `currentColor`.

## Home (index.html)

Fixed editor layout on wide screens (no page scroll), UE5 default arrangement:
- **Menu bar**: mark, 파일 · 편집 · 창 · 툴 · 빌드 · 선택 · 액터 · 도움말 (real dropdowns; once one is open, hovering another opens it; arrow keys inside), motion and sound toggles, project name.
- **Document tabs**: 메인 레벨 (a work opens as a second tab on work.html).
- **Toolbar**: save (copies the current link), 작업 열기 dropdown, play group: 플레이 (opens the selected work), next work, stop (back to the start).
- **Viewport** (left, large) with its own toolbar: options (실시간, 게임 뷰, 최대화, 레이아웃 초기화), projection 원근 · 상단 · 정면 (perspective floor grid or flat grid), view mode 라이팅포함 · 언릿 · 와이어프레임 (SVG edge filter) · 디테일 라이팅, 표시 (그리드, FPS, 게임 뷰); transform tools Q/W/E/R; snaps 10 · 10° · 0.25; maximize. Axis indicator bottom left, live coordinates bottom right.
  - 메인: the name as a selected text actor with the gizmo for the current tool; drag to move, rotate or scale; double-click or Ctrl+Z resets. Below it the eight works sit in the level as a row of thumbnails (click selects, double-click opens), so the first screen already shows the work. On the first visit a short line says to press a work, then fades; later visits show the drag hint instead. Background is the picture of the current log line.
  - 소개: document sheet over the blurred blueprint. 연락: the email as a transformable actor with 메일 보내기 and 주소 복사.
  - A work: the picture whole over its blurred self, a label bottom left, up to four thumbnails bottom right; video where there is one.
- **Outliner** (right top): search, column header, world row, actors 배준상 · 소개 · 연락, a collapsible 작업 folder with the eight works (blue = Unreal Engine), eye toggles that hide the item in the viewport, footer count.
- **Details** (right bottom): name field with type, search that filters rows, category chips (전부 plus each group), collapsible groups. 기본 comes first; on 메인 and 연락 the last group, closed, is 트랜스폼 (위치 · 회전 · 스케일 with red/green/blue fields, editable where meaningful).
- **Content browser** (bottom left, closed by default on wide screens as UE5's content drawer is; the status bar button or Ctrl+Space opens it; the side column is 19rem and the dock with only the log is low, so the viewport takes about 55% of a 1440×900 screen): folder tree 콘텐츠 > 작업 > each field, breadcrumb, search, tiles with a colour strip (blue Unreal Engine, grey other, orange own items), works first. Click selects, double-click or Enter opens.
- **Output log** (bottom right): system lines, selection lines, Cmd echoes and warnings, and the self-introduction typing itself out (2.2s pause between lines; click or Space jumps ahead).
- **Status bar**: 콘텐츠 드로어 and 출력 로그 toggles, Cmd field (help, open, play, about, contact, mail, stat fps, show grid, clear; up/down history), status messages.
- Keys on wide screens: up/down items, 1–8 works, Enter open, Space next log line, Q/W/E/R tools, G game view, backtick Cmd, Ctrl+S link, Ctrl+Z reset, Ctrl+Space drawer, Esc start.

## Case study (work.html)

Same menu bar (파일 · 편집 · 에셋 · 창 · 도움말, as UE asset editors have) and document tabs 메인 레벨 | the work (× closes back to the level). Left: 목차 (sections and production steps, the one being read highlighted) and the eight works. Centre: scrolling document with breadcrumb 콘텐츠 > 작업 > field > title, a 16:9 hero viewport with the actor label, sections with a blue marker; 문제·과정·결과 panels marked red, orange, green; 제작 기록 alternating text and image; a wide 다음 작업 card. Right: details with the same header, groups, external link, 이전/다음. Status bar: key hints, current production step, messages, ©. Esc returns to the level, left/right move between works.

## Narrow screens (≤ 62rem)

Panels stack and the page scrolls: menu bar (menus scroll sideways), tabs, toolbar, viewport (68svh), content browser (folders as a sideways row, three tiles across), output log, outliner, details, status bar with Cmd. Snaps and maximize are hidden. Case page: document, details, outliner, status.

## Motion

- Pointer-following background and grid in the viewport; tab, list and button hover colours; thumbnails and images lift 2px; buttons press 1px; the email underline draws; the next-work card zooms 1.03; the log types with a blinking cursor; the sound bars move when sound is on.
- Under `prefers-reduced-motion` only the pointer-following background and video autoplay are off (the owner's own PC has that setting on; the earlier version turned everything off and read as having no interaction). 움직임 켜기 turns them back on.
- Sound is off by default; when on, a short tick while the log types, a chime on select and open.
