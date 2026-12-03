# 배준상 — 게임 공식 사이트 스타일

## Direction

The owner pointed at a game's official website (Wuthering Waves, Korean site) and asked for the portfolio to work "like this". What is taken is the structure and the mood, not the game's logo, art, copy or emblems:
- The home page turns one full screen at a time (one wheel step = one screen) under a fixed top bar with centred menu.
- The current screen is marked in the menu by an accent arc under the label and a soft light falling from the top edge.
- Warm black ground, thin lines, double-outlined buttons, corner brackets on frames.
- Each section opens with a large English word in the accent gradient (decorative, hidden from screen readers) beside the Korean heading, with a line fading to the right.
- Works are picked from a vertical rail of round icons on the left, with the selected work's information in the middle and an image viewer on the right.

The earlier cyan HUD / stage-select look is discarded.

## Tokens

The accents come from the works themselves, not from the reference site: the eight key images split into a warm orange family (공항으로 간 학생회 sunset, 비상 wall, measured #da9458) and a sky-blue family (혼재, 전호습지, 전철 창밖 사계, NEW WAVE, measured #5291e8).
- Ground `#0d0c0a`, text `#f1ece1`, secondary `#b9b09d`, muted `#7a7262`.
- Accent (orange) `#e39a5b`, dark `#a8724a`, gradient `#f6c79a → #cf7f43`: large English words, big numbers, the primary button, the current menu mark, frames.
- Blue `#6aa4f0`: only for Unreal Engine marks (engine rows and cells, the Unreal panel) and the keyboard focus ring.
- Lines: orange at 30% for frames, cream at 12% for dividers.
- Type: Noto Serif KR 600–900 for Korean titles and the name; Marcellus for English labels, numbers and section words; Site Sans (Pretendard subset) for body.

## Home (index.html)

1. **메인 `#top`**: no work images. A three.js particle field (7000 dots, 3200 under 992px) gathers from scattered positions into the name 배준상, holds it 5.2s, then reshapes into each of `ME.words` (Unreal Engine in blue, 게임, 미디어파사드, VR) for 2.6s each. The matching word in the intro sentence lights up as each shape forms. The pointer pushes dots aside; a click bursts them outward with a chime. With reduced motion the name is drawn once, still. Without WebGL the plain-text name stays visible. Bottom left: INTERACTIVE CONTENT DESIGNER, role, the intro sentence, 작업 보기 (accent plate) and 메일 보내기. Bottom bar: school, SCROLL cue. `ME.words` must appear verbatim in `ME.intro` (check.js enforces it).
2. **소개 `#about`**: PROFILE. No tabs, everything on one screen. Left: the lead, the owner's paragraph and the Unreal Engine panel (skills and how many of the works use Unreal). Right: HISTORY · 이력 and TOOLS · 도구 as rows with a bracketed tag, like a news list.
3. **작업 `#works`**: WORKS. Left rail of round thumbnails (selected one ringed in the accent). Middle: a faint emblem (two diamonds and circles), No.xx · kind · year, title (or the work's logo), tagline, engine/role/team/period, two figures, 자세히 보기. Right: an image viewer that never crops — the picture keeps its ratio and the same picture, blurred and darkened, fills the rest — with up to four thumbnails (key image plus the last three production-log images) that switch it on hover or click. ↑↓ and 1–8 select while the screen is in view, ENTER opens; the rail auto-advances every 7s until the visitor touches it.
4. **연락 `#contact`**: CONTACT. Left: name, email in large accent type, role and school, 메일 보내기. Right: MAKING · 제작 과정, a framed viewer cycling the first production-log image of each work, with dots. Below: a list of all works, footer.

Narrow screens (≤ 62rem): no paging, sections flow; the rail becomes a column of 16:9 image cards; the top bar keeps the logo and the four menu items.

## Case study (work.html)

Full-screen hero (video or image) with No.xx · kind · year, title or logo, tagline, and a 작업 목록 button. Then a framed six-cell info table, OVERVIEW 개요, STORY 문제에서 결과까지 (three framed panels numbered I II III), RECORD 숫자, PRODUCTION LOG 제작 기록 (STEP 01… alternating text and framed image; text-only steps sit in a panel with an accent left rule), GALLERY 그 밖의 기록, a wide NEXT card on the next work's image, and a footer with key hints. A 2px accent bar fills as the page is read. ESC returns to the list, ←→ move between works.

## Motion

- Entrances: main title rises, the name un-blurs from wide letter-spacing. Work info rises in sequence on each change; the emblem turns in.
- Under `prefers-reduced-motion` nothing moves (no wipe, no auto-advance, no cycling, no video autoplay) unless the visitor presses 움직임 켜기.
- Sound is off by default; when on, short sine chimes on select and open.
