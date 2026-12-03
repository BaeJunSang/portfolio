---
name: 배준상 스테이지 선택
description: A recruiting portfolio built as a game's stage-select screen; each of the eight works is a stage, the chosen work's footage fills the screen and a HUD sits on top.
colors:
  bg: "#07060d"
  fg: "#f4f2ff"
  fg-2: "#b3adcc"
  fg-3: "#6f6a8a"
  accent: "#8f7dff"
  cyan: "#4fe3ff"
  panel: "#14112a"
typography:
  stage-title:
    fontFamily: "Black Han Sans, Site Sans, Pretendard, sans-serif"
    fontSize: "clamp(2.1rem, 11.66vw, 10.5rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
  tagline:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.95vw, 1.75rem)"
    fontWeight: 800
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.7
  hud:
    fontFamily: "Chakra Petch, Site Sans, ui-monospace, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    letterSpacing: "0.13em"
  score:
    fontFamily: "Chakra Petch, Site Sans, ui-monospace, sans-serif"
    fontSize: "clamp(2.6rem, 4.6vw, 4rem)"
    fontWeight: 700
    lineHeight: 1
spacing:
  gutter: "clamp(1.25rem, 2.8vw, 2.5rem)"
  skew: "1.4rem"
---

# Design System: 배준상 스테이지 선택

## Overview

The site is a game's stage-select screen. The owner is an interactive content designer who works in Unreal Engine, so the portfolio behaves like the thing they make: you pick a stage with the keyboard, the background cuts to that work with a glitch, a score counts up, and ENTER opens it. It replaced an earlier printed cue-sheet design and a quiet dark gallery, both rejected by the owner as stiff and without pull.

The scene is a reviewer at a desk in daylight or at home at night, opening a link from a job application. The dark ground is chosen because most of the works are projected or emitted light (media facades, projection mapping, a neon game map); the work's own footage is the only large colour on screen.

## Colour

- **bg #07060d**: the ground, a blue-black. Also the text colour on accent and cyan plates.
- **fg #f4f2ff / fg-2 #b3adcc / fg-3 #6f6a8a**: text in three steps. fg-3 is only for unselected list numbers and kinds.
- **accent**: taken at runtime from the selected work's key image (most saturated bright colour, lifted until dark text reads on it). #8f7dff is the fallback. It fills the selected stage plate, the sub-title, score units and the first two flow bars.
- **cyan #4fe3ff**: controls and engine only. HUD labels, the UNREAL ENGINE badge, the start button, key hints, the lit gauge segments, focus rings.
- **panel**: #14112a at 90%, with a 1px line of fg at 18%, for stat cells, flow panels, score boards and profile panels.

Gradients appear only as scrims that keep text readable over footage (left and bottom of the stage-select screen, bottom of the case hero), plus 1px scanlines over the footage.

## Typography

- **Stage title** (Black Han Sans): the work's short name, sized by character count (shorter is larger). Also the owner's name on the profile screen, section headings (1.75rem) and the start button (1.65rem).
- **Tagline** (Site Sans 800): the one-line description under the title.
- **Body** (Site Sans 500, 1rem/1.7): keep-all word breaking for Korean. Overview steps up to clamp(1.2rem, 1.9vw, 1.7rem).
- **HUD** (Chakra Petch 700, letter-spaced, cyan): STAGE 03 / 09, STAGE SELECT, PROFILE, the badge, key caps.
- **Score** (Chakra Petch 700, tabular numerals): the two figures per work; the Korean unit follows in Black Han Sans at 0.42em in the accent colour.

Site Sans is a self-hosted subset of Pretendard Variable (make-font.py). Black Han Sans and Chakra Petch load from Google Fonts.

## Layout

**Profile (home, first screen, min 100svh):** the owner comes first, at their request. Top HUD: name, role, UNREAL ENGINE badge, menu, sound and motion toggles. Left: PROFILE label, the name in the stage-title face, role, one bold sentence, the owner's own paragraph, the Unreal panel (gauge and four skill chips), then the cyan 작업 보기 start button and the mail plate. Right: tools, history, school panels. Behind everything the works' key images pass one after another on a three.js plane (every 5s, same band wipe), heavily dimmed on the left. Bottom HUD: scroll and ENTER hints. Scrolling, the button or ENTER leads down to stage select.

**Stage select (second screen, 100svh):** footage fills the screen. Left: the eight stages as rows (number, title, kind); the selected row grows and sits on a skewed accent plate. Lower right: a large outlined stage number top right, STAGE n / 8, the big title (or the work's own logo image when it has one) with an italic sub-title, tagline, four stat cells (engine first when the work used Unreal), two scores, and the skewed cyan start button. Bottom HUD: key hints and a gauge with one segment per work where segments for Unreal works are lit and the current stage is outlined.

**Stage (case study):** footage hero with the HUD, an ESC back link, and the title block at the bottom. Then six info cells, 개요, three flow panels numbered 01 to 03 with chevrons between them (the order is the content), two score boards, 제작 기록 (the production log: LOG 01, 02 … each a title and a paragraph, with its image alternating left and right; steps without an image sit in a panel), 그 밖의 기록 for leftover images with captions, NEXT STAGE with a start button, and the bottom HUD. A 3px cyan bar at the top of the window fills as the page is read.

**Below 62rem:** no footage stage. Each stage is a card with its image, STAGE number, title and kind. Case study sections stack; toggles are hidden.

## HUD Decoration

Added after the owner found the first game UI flat. Each element marks something rather than filling space:
- A faint 3rem grid on the page ground.
- Panels, stat cells, info cells and score boards carry a cyan corner mark top left and an accent corner mark bottom right.
- Each case-study section opens with a ruler of ticks and an outlined two-digit section number at the right of its heading.
- The engine cell has a cyan border.
- Stage rows shift right on hover.

## Motion and Interaction

- Keyboard: on the profile screen ENTER goes down to stage select; there ↑↓ and 1–8 select and ENTER opens (only while stage select sits across the middle of the viewport); in a stage ESC returns and ←→ step through stages. Hover and focus select too.
- Background: a three.js plane. On change, 22 horizontal bands wipe at slightly different times with a brief RGB split (750ms, cubic ease-out). Works with a loop play it as a video texture. The pointer shifts the footage slightly.
- Stage info re-enters on every change (title clip-wipe with skew, the rest slide in, staggered) and scores count up over 700ms. The first paint has no entrance.
- Left idle, the screen steps to the next stage every 7s until the visitor selects anything.
- The profile screen is the title screen: its lines enter once on load (name clip-wipe, the rest slide in, staggered). Returning from a stage lands on stage select with that stage selected.
- Sound is off by default; when on, short square-wave blips mark select, open and back.
- Under prefers-reduced-motion: no transitions, entrances, count-ups, auto-advance or video autoplay. A "움직임 켜기" button turns them on for this browser.

## Do's and Don'ts

- Do keep every figure and label traceable to works.js. No invented levels, ranks or stats.
- Do keep cyan for controls and engine marks; let the work's own colour be the accent.
- Don't put text over footage without the scrim.
- Don't add game chrome that carries no information (fake minimaps, health bars, XP).
