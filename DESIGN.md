# 배준상 — 작업이 먼저 보이는 포트폴리오

## Direction

The owner rejected a game-official-site layout with decoration (gradient text, corner brackets, English eyebrows, emblems, glows) as looking AI-made, and a stripped-down version as unfinished and without interaction. They then picked an Unreal Editor look and had it follow UE5 exactly, but in review the works read as too small: on a 1440×900 screen the eight works together covered 10% of the screen and the editor panels took the rest. The owner said the editor is not needed, so the site is now a plain dark portfolio where the works lead: a short introduction, then the eight works as large cards, then 소개 and 연락. What stays from the editor period: the dark ground, the orange selection outline, blue for Unreal Engine, and hover answers.

Deliberately absent: gradient text, corner brackets, English eyebrow labels, emblems, glows, count-up numbers, auto-advancing carousels, particle effects, WebGL backgrounds, serif display type, editor chrome.

## Tokens

- Ground `#1a1a1a`, cards `#212121` (hover `#292929`), lines `#2e2e2e` (a softer charcoal, after the owner's PDF reference).
- Text `#c4c4c4` at weight 400, bright `#fff` for titles and labels at 800, secondary `#9a9a9a` (about 6:1 on ground, 5.8:1 on cards).
- Orange `#f7a51f`: hover and focus outline, the card you came back from, work numbers, primary button, the email underline, the 목차 marker.
- Blue `#4d9bff`: Unreal Engine only (the engine name in card and case meta, the 엔진 field, the skills, the count in the introduction).
- Red `#e5484d`, orange, green `#46c35a`: only the dots on 문제 · 과정 · 결과.
- Type: Site Sans for everything, 16px body, nothing under 12px; work numbers in monospace.
- Radius 8px on cards and panels, 6px on buttons, pill filters.

## Home (index.html)

One scrolling page under a sticky header (mark and name; 작업 · 소개 · 연락). On the home page the header name stays hidden while the introduction sentence (which ends in the name) is on screen, so the name never shows twice.
- **Identity scene (first screen)**: replaced the showreel at the owner's request; the owner then asked for a 2D, airy and cute background instead of 3D worlds. Only the character is 3D: a character made for this site (Tripo generation, retopologised and re-baked in Blender, rigged with 8 bones, see the 캐릭터 section) lies in the air hugging a cloud. 96 transparent Blender frames (`assets/dream/fNNN.webp`, 800x600; 24 per place, motions 둥실 · 동동 · 부비적 · 뒤척 blended into each other) are drawn to a canvas at the character's spot (right of centre on wide screens, upper centre on tall ones). Everything behind is 2D in index.html: a pastel sky gradient whose two colours change per place (`@property --s1/--s2`), two cloud layers that drift and move at different speeds with scroll (`--p`), twinkling sparkles, and one flat drawing per place (a media-facade building with cycling pastel windows, a subway window with a passing town and swaying straps, a VR grid floor with floating frames and a headset, a floating game-map island with a flag and spinning coin) that rises in when its place is current. The section is 520svh with a sticky stage; `data-w` on `.dream` is i (intro), 0-3 (places) or e (end). Text is dark navy on the light sky over a soft white bottom fade. Scroll 0-7%: the one-sentence intro. 10-82%: one place per quarter, number, place name, one line from that work's tagline, white glass chips linking to its works (`ME.worlds`), pink progress bars. Over 86%: nine frames in a 3x3 grid of rounded tiles, each tile in its place's sky colours, with the closing line and 작업 보기 / 캐릭터 제작 과정. Under reduced motion: the sky and the first frame still, the four places as a list and the grid.
- **캐릭터 (character section, after the works)**: four transparent motion loops (둥실 · 동동 · 부비적 · 뒤척, animated WebP at 12fps, a still frame under reduced motion) on rounded tiles in the four places' sky colours with a cloud, and the five making steps from `ME.maker`. Facts there are only what was actually done.
- **Works**: the owner disliked the card grid and pointed to a PDF portfolio where every project opens with one spread, so the title lands at once. Each work is one row in `works.js` order: picture left (7fr, 16:10), text right (5fr): number and `[tag]` (개인 · 팀 · 의뢰 프로젝트), the name large (`big`, with `sub` small and grey), field in bold · team · year, the one line in white, then 역할 (one per line), 사용 툴 (Unreal Engine in blue) and 제작 기간 at the right, and 작업 보기 →. Hovering plays the video or steps through production pictures; the title underlines. Coming back from a case page scrolls to that row. One column under 64rem.
- **소개** (profile, as in the reference): left: ME.about, 학력, 이력, 도구 (label grey, value light, no rules); right: 작업 — every work by year, newest first (year in mono, title linking to the case page, field in grey) — and the Unreal Engine skills in blue text.
- **연락**: a centered closing: small 연락 label, one courtesy line (끝까지 봐 주셔서 감사합니다.), the email large with a drawn underline, 메일 보내기 and 주소 복사.

## Case study (work.html)

Same header. The first screen is the same opener at full height: hero picture or muted loop full-bleed on the left (3fr, cover), text on the right (2fr): ← 작업 목록, number and `[tag]`, the name large (혼재 uses its logo), field · team · year, the one line, the overview in grey, 역할, 사용 툴, 제작 기간, 구분 (client), and the external link. Below in the page width: 문제에서 결과까지 (centered heading, the two numbers large and centered, then 문제 · 과정 · 결과 in three columns), 제작 기록 (centered heading; pictures two to a row at 16:10 contain with a bold numbered title and the description under each, the first of an odd run full width; text-only steps as an orange-edged note across the row; the extra shots follow as pictures with titles), and 이전 / 다음 작업. No side 목차. Esc goes back to the list, left and right arrows move between works.

## Motion

- Work rows zoom the picture 1.03 and underline the title in orange; nav links and the email draw an underline; buttons press 1px; production pictures zoom and outline on hover.
- Work-row media plays only while the pointer is on the row (visitor-started), so it stays on under `prefers-reduced-motion`. The home scene is scroll-driven (the visitor moves it); under that setting it shows still frames instead. Under that setting the case page's hero video does not autoplay (a 움직임 켜기 button in the opener text, shown only on works with a video, turns it on) and smooth scrolling is off.
