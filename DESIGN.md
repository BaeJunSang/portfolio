# 배준상 — 여름 하늘 그림 한 장에서 나온 포트폴리오

## Direction

The owner rejected a game-official-site layout with decoration (gradient text, corner brackets, English eyebrows, emblems, glows) as looking AI-made, a stripped-down version as unfinished, an Unreal Editor look because the works read too small, and a long scroll-driven first screen as tiresome. They then asked for a first screen with a character falling backward through a painted summer sky. When that painted hero sat on top of the older dark charcoal site, the owner said the cover and the rest of the UI looked like two different worlds.

So the whole site now comes from that one painting (`assets/dream/sky.webp`: vivid azure sky, lavender-shadowed clouds, a lotus pond). The ground is cloud white, the text is the sky's deep navy, the one accent is sky blue, and the four places borrow the painting's other colours (lotus pink, pond teal, leaf green). Every picture and panel sits in the same rounded frame. The painting opens the page (hero frame, the character breaking out of its top edge) and closes it (the pond in the 연락 frame).

Deliberately absent: gradient text, corner brackets, English eyebrow labels, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds, serif display type, editor chrome, a dark theme next to the painting.

## Tokens

- Ground `#f4f6fb` (cloud white), cards `#fff`, hover fill `#eef3fa`, lines `#dde4ee`.
- Titles and labels `#0f2747` (deep navy), body `#34465e`, secondary `#5a6b82` (about 5:1 on the ground).
- Sky blue `#1457b8`: focus ring, underlines, work numbers, primary button, stat numbers, Unreal Engine (6.3:1 on the ground).
- The four places, one colour each, only as a dot, the number and the arrow: 외벽 sky `#1457b8`, 전철 창 lotus `#c13f66`, VR pond `#0f7770`, 게임 맵 leaf `#5c7415` (all about 5:1 on white). 문제 · 과정 · 결과 dots reuse lotus · sky · pond.
- Type: Site Sans for everything, 16px body, nothing under 12px; work numbers in monospace.
- Radius 22px on cards and pictures, 28px on the big frames (hero painting, work rows, 연락, case opener), pill buttons. One soft navy-tinted shadow.
- Favicon, touch icon and share card (`assets/og.jpg`) use the same sky blue, navy and painting.

## Home (index.html)

One scrolling page under a sticky frosted cloud-white header (blue round mark and name; 작업 · 소개 · 연락). The header name stays hidden while the introduction sentence (which ends in the name) is on screen.
- **Hero (one screen)**: left, the one-sentence introduction with a blue rule and the facts; right, the painting in a rounded frame, and the character made for this site (a rigged Tripo model posed in Blender) falling backward with knees up, one arm along the head and the other reaching a small cloud, its head and the cloud breaking out of the frame's top edge. `fall.webp` is a 72-frame transparent loop lit like the painting (cream sun, lavender sky fill, teal pond bounce) and passed through a Kuwahara filter so it reads brushed; `fall-still.webp` under reduced motion. Along the bottom, the four places where the works live (`ME.worlds`) as white cards with links to their works. Two columns of place cards under 64rem; under 44rem the painting comes first, then the text, then one column.
- **Works**: each work is one white rounded row in `works.js` order: picture left (7fr, 16:10, rounded), text right (5fr): number and `[tag]`, the name large (`big`, with `sub` small and grey), field in bold · team · year, the one line, then 역할, 사용 툴 (Unreal Engine in blue) and 제작 기간, and 작업 보기 →. Hovering lifts the row 2px, plays the video or steps through production pictures, and underlines the title. Coming back from a case page scrolls to that row.
- **소개**: two white panels: ME.about, 학력, 이력, 도구; and 작업 by year (newest first, linking to the case pages) with the Unreal Engine skills in blue.
- **연락**: the bottom of the same painting (the lotus pond) in a rounded frame, with a white card on it: 연락, 끝까지 봐 주셔서 감사합니다., the email large, 메일 보내기 and 주소 복사.

## Case study (work.html)

Same header. The first screen is the same opener at full height: the hero picture or muted loop in a rounded frame on the left (3fr), text on the right (2fr): ← 작업 목록, number and `[tag]`, the name large (혼재 uses its logo in navy, `logo-ink.webp`), field · team · year, the one line, the overview, 역할, 사용 툴, 제작 기간, 구분, and the external link. Below: 문제에서 결과까지 (the numbers large in sky blue, then 문제 · 과정 · 결과 as three white cards), 제작 기록 (rounded pictures two to a row with a bold numbered title and the description under each, the first of an odd run full width; text-only steps as a white note with a blue edge), and 이전 / 다음 작업 (the next one over its picture). Esc goes back to the list, left and right arrows move between works.

## Motion

- The character loops slowly (bob, sway, legs paddle a little) with a gentle CSS drift; the painting zooms 1.02 on hover.
- Work rows lift 2px and zoom the picture 1.03; nav links, titles and the email draw an underline; buttons rise 1px and press.
- Work-row media plays only while the pointer is on the row (visitor-started). Under `prefers-reduced-motion` the character is a still frame, hover transitions are off, the case page's hero video does not autoplay (a 움직임 켜기 button turns it on) and smooth scrolling is off.
