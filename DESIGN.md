# 배준상 — 작업이 먼저 보이는 포트폴리오

## Direction

The owner rejected a game-official-site layout with decoration (gradient text, corner brackets, English eyebrows, emblems, glows) as looking AI-made, and a stripped-down version as unfinished and without interaction. They then picked an Unreal Editor look and had it follow UE5 exactly, but in review the works read as too small: on a 1440×900 screen the eight works together covered 10% of the screen and the editor panels took the rest. The owner said the editor is not needed, so the site is now a plain dark portfolio where the works lead: a short introduction, then the eight works as large cards, then 소개 and 연락. What stays from the editor period: the dark ground, the orange selection outline, blue for Unreal Engine, and hover answers.

Deliberately absent: gradient text, corner brackets, English eyebrow labels, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds, serif display type, editor chrome.

## Tokens

- Ground `#111`, cards `#191919` (hover `#202020`), lines `#262626`.
- Text `#d4d4d4`, bright `#fff`, secondary `#9a9a9a` (about 6:1 or more on ground and cards).
- Orange `#f7a51f`: hover and focus outline, the card you came back from, work numbers, primary button, the email underline, the 목차 marker.
- Blue `#4d9bff`: Unreal Engine only (the engine name in card and case meta, the 엔진 field, the skills, the count in the introduction).
- Red `#e5484d`, orange, green `#46c35a`: only the dots on 문제 · 과정 · 결과.
- Type: Site Sans for everything, 16px body, nothing under 12px; work numbers in monospace.
- Radius 8px on cards and panels, 6px on buttons, pill filters.

## Home (index.html)

One scrolling page under a sticky header (mark and name; 작업 · 소개 · 연락). On the home page the header name stays hidden while the big 배준상 in the introduction is on screen, so the name never shows twice.
- **Showreel (first screen)**: the owner said seeing cards right away felt flat and asked for a video-style interaction. The first screen (100svh minus the header) is a full-bleed reel of the eight works in `works.js` order, 6s each (`--dur`), crossfading: works with a video play it muted (혼재 수에르 fly-through (owner chose 수에르 for the video), 공항으로 간 학생회, 리듬게임), the others show their hero picture slowly zooming. A dark gradient at the bottom carries the text: bottom left the name large, role, ME.intro and the three facts; bottom right the current work (number · field · year · Unreal Engine, title, one line, 작업 보기); along the bottom the eight names (`big`), each with a thin track whose orange bar fills over the 6s. Hovering or focusing a name switches to that work and holds it; clicking opens the case page. Top right: `01 / 08` and a 멈춤/재생 button. The reel rests while off screen. Per the owner's choice it autoplays even under reduced motion, with the pause button. Under 64rem the two text blocks stack and the names show numbers only.
- **Works**: heading with the count, no filters (eight works fit in one look; five of seven fields had a single work). A six-column grid: the first three works in `works.js` are the owner's picks (혼재, 공항으로 간 학생회, SKWT 2026). 혼재 is the lead card (two thirds of the width, two rows tall, its picture at 16:9 on 1440×900); the other two are stacked in the right third (picture 2.4:1 above the text). The first screen at 1440×900 shows all three titles. The other five follow three to a row; a short last row is widened (two cards at half width, picture 2.4:1 aimed at its top) so the grid ends without a hole. The email card in the grid was removed: it read as an empty picture and repeated 연락 below. Under 64rem a last card left alone spans both columns. A card shows number · field · year · Unreal Engine in blue text, title and one line. Hovering (or focusing) a card plays its video if it has one, otherwise steps through its production pictures every 1.1s; Coming back from a case page (`index.html#id`) scrolls to that card and outlines it. Two columns under 64rem (lead full width), one under 44rem.
- **소개**: left: ME.about (not the intro sentence again), school, history; right: Unreal Engine skills and tools. The two columns end at about the same height.
- **연락**: the email large with a drawn underline, 메일 보내기 and 주소 복사.

## Case study (work.html)

Same header. ← 작업 목록 (back to the card), number · field · year · badge, title (or the work's logo), one line; the hero picture or video whole (contain, up to 80vh); then a 목차 column (sticky, follows the section being read, hidden under 64rem) beside the document: an info grid (역할 · 팀 · 기간 · 클라이언트 · 엔진 · 도구; three columns, two on phones, a short last row stretched so no cell is empty) and the external link, 개요, 문제에서 결과까지 (three stacked rows, label left), 숫자, 제작 기록 (text beside picture at 2:3, so the process pictures are wider than the text; the document runs to the hero's right edge, long text keeps a 54rem measure; text-only steps with an orange edge), 그 밖의 기록, and 이전 / 다음 작업 cards. Esc goes back to the list, left and right arrows move between works.

## Motion

- Cards lift 3px with an orange outline and the picture zooms 1.03; nav links and the email draw an underline; buttons press 1px; production pictures zoom and outline on hover.
- Card media plays only while the pointer is on the card (visitor-started), so it stays on under `prefers-reduced-motion`. The home showreel also stays on under that setting (owner's choice) and has a 멈춤 button. Under that setting the case page's hero video does not autoplay (a 움직임 켜기 button right under the hero video, shown only on works with a video, turns it on) and smooth scrolling is off.
