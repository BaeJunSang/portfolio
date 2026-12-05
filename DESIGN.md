# 배준상 — 여름 하늘 그림 한 장에서 나온 포트폴리오

## Direction

The owner rejected a game-official-site layout with decoration (gradient text, corner brackets, English eyebrows, emblems, glows) as looking AI-made, a stripped-down version as unfinished, an Unreal Editor look because the works read too small, and a long scroll-driven first screen as tiresome. They then asked for a first screen with a character falling backward through a painted summer sky. When that painted hero sat on top of the older dark charcoal site, the owner said the cover and the rest of the UI looked like two different worlds.

So the whole site now comes from that one painting (`assets/dream/sky.webp`: vivid azure sky, lavender-shadowed clouds, a lotus pond). The ground is cloud white, the text is the sky's deep navy, the one accent is sky blue, and the four work categories borrow the painting's other colours (lotus pink, pond teal, leaf green). Every picture and panel sits in the same rounded frame. The painting opens the page (a full-width key-art frame, the character breaking out of its top edge) and closes it (the pond in the 연락 frame).

The owner then said the cover lacked a hook and the model looked low quality. So the hero became key art (the painting fills the first screen, the introduction is set large in white on the sky) with one entrance and two small interactions, and the character got an anime cel finish: two-tone shading with a lavender shadow, an ink outline, a drawn smile, navy hair, a white hoodie.

Deliberately absent: gradient text, corner brackets, English eyebrow labels, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds, serif display type, editor chrome, a dark theme next to the painting.

## Tokens

- Ground `#f4f6fb` (cloud white), cards `#fff`, hover fill `#eef3fa`, lines `#dde4ee`.
- Titles and labels `#0f2747` (deep navy), body `#34465e`, secondary `#5a6b82` (about 5:1 on the ground).
- Sky blue `#1457b8`: focus ring, underlines, work numbers, primary button, stat numbers, Unreal Engine (6.3:1 on the ground).
- The four work categories (`ME.cats`), one colour each, only as a dot, the number and the arrow: 미디어파사드 sky `#1457b8`, 프로젝션 맵핑 lotus `#c13f66`, 언리얼 엔진 pond `#0f7770`, 디자인 leaf `#5c7415` (all about 5:1 on white). 문제 · 과정 · 결과 rules reuse lotus · sky · pond.
- Type: Site Sans for everything, 16px body, nothing under 12px; work numbers in monospace.
- Radius 22px on cards and pictures, 28px on the big frames (hero painting, work rows, 연락, case opener), pill buttons. One soft navy-tinted shadow.
- Favicon, touch icon and share card (`assets/og.jpg`) use the same sky blue, navy and painting.

## Home (index.html)

One scrolling page under a sticky frosted cloud-white header (blue round mark and name; 작업 · 소개 · 연락). The header name stays hidden while the introduction sentence (which ends in the name) is on screen.
- **Hero (one screen)**: one rounded frame nearly fills the screen with the painting, a deep azure gradient on its left (from below on a phone) so the small lead line in white stays readable over the clouds. On it, in white: the lead sentence small, then 인터랙티브 콘텐츠 디자이너, / 배준상입니다. very large, then the facts. On the right the character made for this site (a rigged Tripo model posed in Blender) falls backward, one knee up and the other leg stretched out with a soft knee, one arm along the head and the other reaching for a small cloud that floats on its own (not stuck to the hand), the hand and the cloud breaking out of the frame's top edge. `fall.webp` is a 72-frame transparent loop with a cel finish (two-tone shading, lavender shadow, ink outline, drawn smile); `fall-still.webp` is the first paint and the paused frame. Below, the four work categories (`ME.cats`) as white cards: the category name (links to that category in the list), the count, and links to its works. Two columns of cards under 64rem; under 44rem the frame turns portrait (character on top, text at the bottom on a gradient from below), one column of cards.
- **Works**: 작업 is set very large (like 소개), then the works grouped by category (`.cat`: a thin rule, then the category name with its colour dot and count). No white cards here: the works sit straight on the ground so the pictures carry the page. The first work of each category (in `works.js` order) is the lead: its picture runs the full content width at 2:1 (16:10 under 56rem) in the big rounded frame, and under it the text in two columns: number and `[tag]`, the name very large (`big`, with `sub` small and grey), field in bold · team · year, the one line and 작업 보기 → on the left (7fr); 역할, 사용 툴 (Unreal Engine in blue) and 제작 기간 on the right (5fr), stacking under 56rem. The roles run on one line separated by dots. The other works of the category sit below side by side (picture on top, then number and tag, name, field · team · year, the one line, the roles in grey, 작업 보기 →), up to three across; a single one, or the odd last one on a tablet, runs full width with the picture on the left. The whole card is one link to the case page (the title link is stretched over it), so a click anywhere opens the work. Hovering zooms the picture 1.03, plays the video or steps through production pictures, and underlines the title. Coming back from a case page scrolls to that row.
- **소개**: no panels. ME.about set large in bold navy (up to about 2.4rem) on its own, then three columns, each under a thin rule: 학력, 이력 and the Unreal Engine skills in blue; 작업 by year (newest first, linking to the case pages); 도구. Two columns under 64rem (도구 drops below), one under 44rem.
- **연락**: the bottom of the same painting (the lotus pond) in a rounded frame, with a white card on it: 연락, 끝까지 봐 주셔서 감사합니다., the email large, 메일 보내기 and 주소 복사.

## Case study (work.html)

Same header. The opener follows the home lead: ← 작업 목록 and the work's category as a white pill with its colour dot (links to that category on the home page) on top, then the hero picture or muted loop across the full content width in the big rounded frame (2:1, held short enough that the title shows on the first screen; 16:10 under 56rem; a loop has a small dark 일시정지 / 재생 pill at its bottom right), then the text in two columns. Left (7fr): number and `[tag]`, the name large (혼재 uses its logo in navy, `logo-ink.webp`), field · team · year, the one line and the overview; right (5fr): 역할, 사용 툴, 제작 기간, 구분 and the external link (one column under 56rem). Below, each section opens with a thin rule and a large left-aligned heading: 문제에서 결과까지 (the numbers large in sky blue, then 문제 · 과정 · 결과 as three columns, each under a thick rule in its colour), 제작 기록 (rounded pictures two to a row with a bold numbered title and the description under each, the first of an odd run full width; text-only steps as text behind a blue rule on the left, no card), and 이전 / 다음 작업 (two equal halves, each the work's picture with its name in white over a navy gradient; 이전 aligned left, 다음 right). Esc goes back to the list, left and right arrows move between works. Production pictures keep their own proportions (no fixed box, so wide pictures get no empty bands) and pairs align at the top. The 404 page puts its white card on the pond painting, like 연락.

## Motion

- Once on load: the frame opens (clip-path), the painting settles from 1.24 to 1.06, the character drops in from above with an overshoot, the text and category cards rise in a short stagger.
- With a mouse, the painting and the character shift a little in opposite directions with the cursor (depth); clicking the character spins it once. The character loops slowly (bob, sway, legs paddle a little) with a gentle CSS drift.
- Work pictures zoom 1.03 inside their frame; nav links, titles and the email draw an underline; buttons rise 1px and press.
- Work-row media plays only while the pointer is on the row (visitor-started). Under `prefers-reduced-motion` (which Windows turns on when its animation effects are off, so many visitors have it) the character still plays its small in-place loop, and clicking it pauses and resumes the loop; the entrance, depth and spin are off, hover transitions are off, the case page's hero video does not autoplay (a 움직임 켜기 button turns it on) and smooth scrolling is off.

## Structure and print

- Headings (what a screen reader's outline shows): home is h1 the introduction, h2 작업 · 소개 · 연락, h3 each category, h4 each work, h5 역할 · 사용 툴 · 제작 기간; the four category cards on the first screen are a labelled list, not headings. A case page is h1 the work, h2 its facts, 문제에서 결과까지 and 제작 기록, h3 문제 · 과정 · 결과.
- Words with a hyphen (V-CON, Real-ESRGAN) never break at the hyphen (`tx()` wraps them in `.nw`).
- Print / save as PDF: the header stops sticking, the menu, buttons and 이전 / 다음 are hidden, cards keep whole and headings stay with what follows. `sitemap.xml` is written by `node check.js` from `works.js`.
- Lead pictures on the home page are cropped to 2:1 (16:10 on narrow screens). When a hero picture gets cropped, an optional `focus` in `works.js` (an `object-position` value) chooses which part stays in view.
- `sizes.js` (also written by `node check.js`) holds each record image's width and height, so record images hold their real shape before they load and the page never jumps while scrolling. Wide images stay within 52rem tall (so a 16:10 picture fills the content width at 1440) and never grow past 1.1 times their own width.
