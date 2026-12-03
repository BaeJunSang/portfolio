# 배준상 — 게임 공식 사이트 스타일

## Direction

The owner pointed at a game's official website (Wuthering Waves, Korean site) and asked for the portfolio to work "like this". What is taken is the structure and the mood, not the game's logo, art, copy or emblems:
- The home page turns one full screen at a time (one wheel step = one screen) under a fixed top bar with centred menu.
- The current screen is marked in the menu by a gold arc under the label and a soft light falling from the top edge.
- Warm black ground, thin gold lines, double-outlined buttons, corner brackets on frames.
- Each section opens with a large gold English word (decorative, hidden from screen readers) beside the Korean heading, with a gold line fading to the right.
- Works are picked from a vertical rail of round icons on the left, with the selected work's information in the middle and tall image panels on the right that widen on hover.

The earlier cyan HUD / stage-select look is discarded.

## Tokens

- Ground `#0d0c0a`, text `#f1ece1`, secondary `#b9b09d`, muted `#7a7262`.
- Gold `#d9b979`, dark gold `#a88d5d`, gold gradient `#e9d09a → #b8955c` (used on large English words, big numbers, the primary button).
- Lines: gold at 30% for frames, cream at 12% for dividers.
- Type: Noto Serif KR 600–900 for Korean titles and the name; Marcellus for English labels, numbers and section words; Site Sans (Pretendard subset) for body.

## Home (index.html)

1. **메인 `#top`**: work key images fill the screen on a three.js plane, changing every 6s with a diagonal gold-edged wipe. Bottom left: INTERACTIVE CONTENT DESIGNER, the name in large gold serif, role, one sentence, 작업 보기 (gold) and 메일 보내기. Bottom right: a framed card naming the work currently in the background. Bottom bar: school, SCROLL cue.
2. **소개 `#about`**: PROFILE. Tabs 소개 / 이력 / 도구. 소개 holds the lead, the owner's paragraph and the Unreal Engine panel (skills and how many of the works use Unreal). 이력 and 도구 are rows with a bracketed tag, like a news list. Right: a framed image cycling the first production-log image of each work, with dots.
3. **작업 `#works`**: WORKS. Left rail of round thumbnails (selected one ringed in gold). Middle: a faint emblem (two diamonds and circles), No.xx · kind · year, title (or the work's logo), tagline, engine/role/team/period, two figures, 자세히 보기. Right: three panels (key image plus the last two production-log images). ↑↓ and 1–8 select while the screen is in view, ENTER opens; the rail auto-advances every 7s until the visitor touches it.
4. **연락 `#contact`**: CONTACT. Role, name, email in large gold type, school, a list of all works, footer.

Narrow screens (≤ 62rem): no paging, sections flow; the rail becomes a column of 16:9 image cards; the top bar keeps the logo and the four menu items.

## Case study (work.html)

Full-screen hero (video or image) with No.xx · kind · year, title or logo, tagline, and a 작업 목록 button. Then a framed six-cell info table, OVERVIEW 개요, STORY 문제에서 결과까지 (three framed panels numbered I II III), RECORD 숫자, PRODUCTION LOG 제작 기록 (STEP 01… alternating text and framed image; text-only steps sit in a panel with a gold left rule), GALLERY 그 밖의 기록, a wide NEXT card on the next work's image, and a footer with key hints. A 2px gold bar fills as the page is read. ESC returns to the list, ←→ move between works.

## Motion

- Entrances: main title rises, the name un-blurs from wide letter-spacing. Work info rises in sequence on each change; the emblem turns in.
- Under `prefers-reduced-motion` nothing moves (no wipe, no auto-advance, no cycling, no video autoplay) unless the visitor presses 움직임 켜기.
- Sound is off by default; when on, short sine chimes on select and open.
