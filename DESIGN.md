# 배준상 — 게임 공식 사이트 스타일

## Direction

The owner pointed at a game's official website (Wuthering Waves, Korean site) and asked for the portfolio to work "like this". What is taken is the structure, not the game's logo, art, copy or emblems:
- The home page turns one full screen at a time (one wheel step = one screen) under a fixed top bar with a centred menu. The current screen is marked by a 2px accent bar under its menu label.
- The first screen introduces the owner through a game-style dialogue box.
- Works are picked from a vertical rail of thumbnails on the left, with the selected work's information in the middle and an image viewer on the right.

The owner rejected the decorated version as looking AI-made. So the following are deliberately absent: gradient text, corner brackets, double-outlined buttons, English eyebrow labels and big English section words, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds. Do not add them back.

## Tokens

The accents come from the works themselves: the eight key images split into a warm orange family (공항으로 간 학생회 sunset, 비상 wall, measured #da9458) and a sky-blue family (혼재, 전호습지, 전철 창밖 사계, NEW WAVE, measured #5291e8).
- Ground `#0d0c0a` (flat), panels `#161410`, text `#f1ece1`, secondary `#b9b09d`, muted `#7a7262`.
- Accent (orange) `#e39a5b`, dark `#a8724a`: the primary button, the dialogue nameplate and top rule, the current menu bar, tags, step numbers.
- Blue `#6aa4f0`: only for Unreal Engine marks (engine rows and cells, the Unreal panel) and the keyboard focus ring.
- Lines: cream at 12% for dividers and image borders.
- Type: Noto Serif KR 600–900 for headings, the name and the dialogue; Site Sans (Pretendard subset) for everything else, including numbers.

## Home (index.html)

1. **메인 `#top`**: upper left: role, the name 배준상 very large, school. Below, across the full content width: a dialogue box (accent nameplate 배준상, accent top rule, dark glass). Behind everything, a full-screen picture that changes with each line, like a visual novel: the lines and their pictures are `ME.talk` (`[line, picture]`), and the pictures lead with how the owner works (an Unreal blueprint, a blockout) before finished scenes. Lines type out one character at a time; a row of six bars shows how far along the dialogue is. The last line, 어디부터 보시겠어요?, offers 작업 보기, 소개 읽기, 메일 보내기. A click on the box, the 다음 button, Space or Enter advances; pressing while a line types shows it whole. 건너뛰기 jumps to the choices; at the end it becomes 처음부터. Under reduced motion each line appears whole, but advancing still works. Screen readers get each full line through a live region.
2. **소개 `#about`**: left: the lead, the owner's paragraph, the Unreal Engine panel (blue left rule). Right: 이력 and 도구 side by side as rows with an accent tag. Bottom: a row of four numbers computed from `works.js` (works, works in Unreal Engine in blue, fields with their names, years).
3. **작업 `#works`**: the selected work's key image, blurred and darkened, fills the whole screen. Left: number · kind · year, title (or the work's logo), tagline, engine/role/team/period, two figures, 자세히 보기. Right: the picture large and never cropped, with up to four thumbnails under it that switch it on hover or click. Bottom: all eight works as 16:9 thumbnails with number and title; the selected one is outlined in the accent, the rest dimmed. Hovering or focusing a thumbnail selects it; ↑↓ and 1–8 select while the screen is in view, ENTER opens. Nothing advances on its own.
4. **연락 `#contact`**: left: name, email in large accent type (underline draws on hover), role and school, 메일 보내기. Right: the eight works as square picture tiles linking to their pages. Footer below.

Narrow screens (≤ 62rem): no paging, sections flow; the dialogue picture stays behind the name and the box; the works rail becomes a column of 16:9 image cards; the contact tiles go two across; the top bar keeps the logo and the four menu items.

## Case study (work.html)

Full-screen hero (video or image) with number · kind · year, title or logo, tagline, and a ← 작업 목록 button. Then a six-cell info table, 개요, 문제에서 결과까지 (three panels with an accent top rule), 숫자, 제작 기록 (numbered steps alternating text and image; text-only steps sit in a panel with an accent left rule), 그 밖의 기록, a wide 다음 작업 card on the next work's image, and a footer with key hints. ESC returns to the list, ←→ move between works.

## Motion

- Only: the name and the dialogue box rising in once on load, dialogue typing and the ▼ bob, the dialogue picture cross-fading (and settling from a slight zoom) when a line changes, a short fade when the selected work changes, the menu bar sliding in, hover answers (thumbnails and tiles lift 2px, tile pictures zoom 1.03, buttons press 1px, the email underline draws).
- Thumbnail dimming uses opacity, not CSS filters (filtered thumbnails failed to paint in an embedded Chromium).
- Under `prefers-reduced-motion` those are off (lines appear whole, no video autoplay) unless the visitor presses 움직임 켜기; everything driven by clicks and keys keeps working.
- Sound is off by default; when on, short sine chimes on advance, select and open.
