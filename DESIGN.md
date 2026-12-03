---
name: 배준상 큐시트
description: A recruiting portfolio set as a show's printed cue sheet; every work is a cue that goes from STANDBY (plan) to GO (result).
colors:
  paper: "#f3f4f1"
  ink: "#111110"
  ink-2: "#4d4d49"
  rule-2: "#c9cac4"
  marker: "#fff14d"
  sheet-white: "#ffffff"
typography:
  display:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(2.25rem, min(5.6vw, 9.5svh), 5.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(2.25rem, 5.4vw, 5rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  print-body:
    fontFamily: "Site Sans Static, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "10pt"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.02em"
  cue-numeral:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "clamp(2.5rem, 4.4vw, 4.25rem)"
    fontWeight: 300
    lineHeight: 0.9
    letterSpacing: "-0.06em"
    fontVariation: "'wdth' 75"
  mono-label:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 600
    letterSpacing: "0.06em"
    fontFeature: "'tnum'"
  lead:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(1.0625rem, 1.6vw, 1.3125rem)"
    fontWeight: 400
    lineHeight: 1.65
  about:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(1.0625rem, 1.5vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.7
  pager:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(1.0625rem, 2vw, 1.5rem)"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  mail:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(1.5rem, 4.2vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  title-compact:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  summary-compact:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
  small:
    fontFamily: "Site Sans, Pretendard Variable, Pretendard, system-ui, -apple-system, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
  cue-numeral-compact:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "1.125rem"
    fontWeight: 400
    fontFeature: "'tnum'"
  cue-numeral-mobile:
    fontFamily: "Martian Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "2.75rem"
    fontWeight: 300
    lineHeight: 0.9
    letterSpacing: "-0.06em"
    fontVariation: "'wdth' 75"
rounded:
  none: "0"
spacing:
  strip-h: "3rem"
  gutter: "clamp(1rem, 3.2vw, 3rem)"
  cell: "1.25rem 1rem 1.5rem 0"
  cell-gap: "1.25rem"
components:
  button-go:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.mono-label}"
    rounded: "{rounded.none}"
    padding: "0 1rem"
    height: "2.75rem"
  button-go-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-hold:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-label}"
    rounded: "{rounded.none}"
    padding: "0 0.9rem"
    height: "2.75rem"
  button-hold-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 1.25rem"
    height: "2.75rem"
  button-ghost-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  column-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    padding: "0 {spacing.gutter}"
    height: "2.5rem"
  live-state:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-label}"
    padding: "0.15em 0.45em"
  strip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    height: "{spacing.strip-h}"
    padding: "0 {spacing.gutter}"
---

# Design System: 배준상 큐시트

## Overview

**Creative North Star: "The Stage Manager's Cue Sheet"**

The site is a show's printed running order: laser toner on cool white paper, ruled like a table, read top to bottom. Each work is a cue (Q01 to Q09) with four columns, 큐 / 시점 / 내용 / 담당. The featured cues carry a monitor that wipes from the plan (STANDBY) to the result (GO); that wipe is the proof of the positioning line. After GO, the live cue's result plays as a short silent loop of the real work (gameplay, render, level flythrough); only the live cue plays, HOLD pauses it (the button then reads PLAY), and reduced motion or data saver starts it held on the still. The monitor and the highlighter are the only things that move.

Density is that of a working document: tight rows, hairline rules, small labels, and then one deliberate jump in scale for the show title and the live cue's numeral. Volume is carried by scale, never by colour. There is one colour on the sheet, highlighter yellow, and it means "live now". The interface recedes so that the plan and result images, mostly dark renders and drawings, do all the colour work.

The same sheet prints: pdf.html lays the running order onto A4 pages with the same rules, numerals and band, so the PDF and the site are one document.

**Key Characteristics:**
- Paper ground, toner ink, 1px black table rules, 2px rules opening and closing the sheet.
- One highlighter yellow, reserved for the live cue.
- Pretendard for every Korean word; Martian Mono only for cue numbers, dates, the year list, and GO/state labels.
- Square corners everywhere; no radius in the system.
- Text never moves; only the monitor wipe and the highlighter animate.

## Colors

A monochrome print palette with a single fluorescent accent.

### Primary
- **Highlighter Yellow** (marker): the live cue only. Fills behind the live cue's title (as a marker stroke sweeping in), behind the LIVE state chip, behind the cue number in the sticky strip, and as the 2px seam of the wipe handle. Also the text-selection colour, since selection is the reader's own highlighter.

### Neutral
- **Cool Laser Paper** (paper): page ground, sticky strip ground, inverted text on black bands and buttons.
- **Toner Black** (ink): all primary text, every structural rule, the column-header band, GO and primary buttons, image wells behind monitors and thumbnails.
- **Faded Toner** (ink-2): secondary text: summaries, field labels, categories, team and tools, the back link.
- **Pencil Rule** (rule-2): secondary hairlines between cells and field boxes, and the placeholder fill for a missing image.
- **Sheet White** (sheet-white): the A4 sheets on pdf.html and the print ground only.

### Named Rules
**The One Marker Rule.** Yellow means "this cue is live". It is a background, never a text colour, and at most one cue on screen carries it. Cues already passed revert to plain ink and read DONE.

**The Toner Rule.** Every line on the sheet is ink or pencil grey. No tinted surfaces, no gradients, no second accent.

## Typography

**Display Font:** Pretendard (with system-ui, Apple SD Gothic Neo, Malgun Gothic)
**Body Font:** Pretendard, served on the site as Site Sans: a ~100KB subset of Pretendard Variable (weights 400 to 800) holding only the characters the site uses, built by make-font.py; the CDN dynamic subset loads non-blocking only to fill characters added later. pdf.html uses the same subset as five static weights (Site Sans Static, site-sans-400 to 800) so the printed PDF embeds no Type3 fonts.
**Label/Mono Font:** Martian Mono (with ui-monospace, Consolas), self-hosted as five static Latin subsets in assets/fonts: 400 and 600 and 500 at width 100, 300 and 500 at width 75

**Character:** Heavy, tightly tracked Korean Gothic for titles against a condensed light monospace for numerals: the stage manager's bold hand over a printer's tabular numbers.

### Hierarchy
- **Display** (800, clamp(2.25rem, min(5.6vw, 9.5svh), 5.5rem), 1.08, -0.04em): the show title "기획부터 구현까지, 혼자 끝냅니다." only, one or two lines.
- **Headline** (800, clamp(2.25rem, 5.4vw, 5rem), 1.05): the cue title on the detail sheet, set beside its big numeral.
- **Title** (700, clamp(1.5rem, 2.4vw, 2.25rem), 1.2, -0.03em): featured cue titles in the running order; standby rows drop to 1.25rem.
- **Body** (400, 1rem, 1.65): summaries and notes, max 40 to 42em; keep-all word breaking for Korean. About text and leads step up to clamp(1.0625rem, 1.5vw, 1.25rem).
- **Label** (600, 0.75rem): column band, field labels (작성, 역할, 큐 수, 연락), wipe labels 기획 / 완성.
- **Cue Numeral** (Martian Mono 300, width 75%, clamp(2.5rem, 4.4vw, 4.25rem), 0.9, -0.06em): the big Q numeral, with a small raised "Q" at 0.3em weight 500. Standby cue numbers are 1.125rem.
- **Mono Label** (Martian Mono 500 to 600, 0.6875 to 0.8125rem, +0.04 to 0.06em, tabular): GO, HOLD, STANDBY / LIVE / DONE, dates, step numbers (Q03.1).

### Named Rules
**The Mono Never Speaks Korean Rule.** Martian Mono sets cue numbers, dates, the year list, and GO/state labels, and nothing else. Any string containing Hangul is Pretendard.

**The Scale Carries Volume Rule.** Emphasis comes from size jumps (display title, big live numeral), never from colour or weight alone.

## Layout

The page is a table. A sticky strip (3rem) holds name, the live cue, and links. Below the title block sits a ruled field row, then a 2px rule opens the running order. A black column-header band (큐 / 시점 / 내용 / 담당) sticks under the strip at 68rem and up. Every cue row uses the shared four-column grid (8rem, 8.75rem, flexible, 15.5rem) with gutter padding clamp(1rem, 3.2vw, 3rem); cells pad 1.25rem top, 1.5rem bottom, and are split by pencil-grey verticals. The notes block reuses the same grid with labels in columns 1 to 2 and body in 3 to 4, and the sheet closes with a 2px rule.

Responsive: below 68rem the band disappears and each cue becomes a numeral column (6.5rem) beside stacked time / body / role; the field row stacks into label-value pairs. Below 40rem everything stacks to one column, the big numeral drops to 2.75rem, and standby summaries show in full (Korean puts the noun that says what the work is at the end, so a clamp cut exactly that).

First viewport (deliberate, review-approved): on desktop Q01's monitor width is capped, min(100%, max(22rem, (100svh - 30rem) x 1.6)), so the whole monitor fits above the fold. On short, wide laptops (68rem+, height 50rem or less, 16:9 or wider) Q01's title and summary move to the right of the monitor so the monitor can rise and grow.

## Elevation & Depth

Flat. Depth on the site is conveyed only by rule weight (1px vs 2px) and the inversion of the black band. The single shadow belongs to pdf.html's on-screen preview, where white A4 sheets sit on the paper ground like printed pages; it is removed when printing.

### Shadow Vocabulary
- **Printed sheet** (`box-shadow: 0 1px 2px rgba(17,17,16,.08), 0 12px 32px -16px rgba(17,17,16,.25)`): A4 sheets in the PDF preview only.

### Named Rules
**The Ruled Not Raised Rule.** Separation is a line, not a shadow. Cards, lifted panels, and hover elevation do not exist on the sheet.

## Shapes

Square corners everywhere (0). Forms are table cells, boxes formed by rules, and 16:10 image wells on black. The only non-rectangular mark is the handle's inline chevron glyph inside a square ink-bordered box.

## Components

### Buttons
- **Shape:** square (0), 1px ink border, 2.75rem minimum height.
- **GO:** ink fill, paper text, Martian Mono 600 0.8125rem, +0.06em. Hover inverts to paper fill; active nudges down 1px. Followed by a state chip reading STANDBY, then LIVE (marker fill) for the current cue or DONE for cues already passed.
- **Primary (btn):** ink fill, paper text, Pretendard 600 0.9375rem, padding 0 1.25rem; hover inverts.
- **Ghost:** paper fill, ink text, ink border; hover inverts to ink.

### Navigation
- **Sticky strip:** paper ground, 1px ink bottom rule, 0.875rem. Name in 700 with "큐시트" in ink-2; centre shows the live cue number on marker plus its title (ellipsised); right links underline on hover. Below 40rem the subtitle drops.
- **Pager (detail):** two halves split by a 1px ink rule, closed by a 2px rule; hover inverts the half to ink. Small "이전 큐 / 다음 큐" line with the cue number above the title.

### Cue Row (signature)
Four ruled cells: numeral, dates and category (plus GO on featured cues), title and summary (plus monitor), role and tools. The title's marker sweeps in (0.8s, ease-out, 0.15s delay) when the row becomes live at the viewport's midline. Standby rows are links with a 10rem thumbnail; hover underlines the title at 2px and lifts thumbnail contrast slightly.

### Monitor Wipe (signature)
A 16:10 ink well stacking result under plan; the plan is clipped from the right by `--pos`. A 2px marker seam with a 2.75rem square paper handle. Labels sit in small paper tags on the diagonal: 기획 top left, 완성 bottom right (game HUDs such as score and accuracy usually sit top right). GO animates `--pos` over 1.8s ease-out to 6%, leaving a sliver of plan so the reader sees it can be dragged; auto-GO fires when the cue goes live until the reader drags it. Under prefers-reduced-motion: reduce (`html.calm`) the monitor, GO and the drag handle stay; GO becomes a cut (plan held 0.6s, then result at 6%) with no sweep, the marker appears without its sweep, and the video waits for PLAY. A one-line note under the field row says so and offers 원래 연출로 보기, which stores `cue-motion=on` in localStorage and reloads with full motion; 다시 줄이기 removes it.

### Field Row
A ruled definition list: 1px ink above and below, 0.75rem ink-2 labels over 600-weight values, cells divided by pencil rules.

### Column Band
Ink bar, paper text, 0.75rem 600, 2.5rem line height. Used for the column header and the notes header (작성자 · 이름).

### Printed Sheet (pdf.html)
A4 with 12mm margins, 10pt base. Each sheet opens with a band (name 큐시트 left, cue and period right) over a 2px rule; plan and result images pair at 16:9 with 8pt captions (the plan image is contained, never cropped, since drawings carry titles and labels; its caption follows images.sketchLabel, 기획 by default); the process steps flow in two 8pt columns between intent and result so each featured work stays on one page (five pages in all); remaining cues fall into a ruled table whose work cell ends with each cue's result in 8pt ink-2. The page's one action is a download of the same document pre-rendered by make-pdf.js (assets/baejunsang-portfolio.pdf, about 1.2MB, static Site Sans and Martian Mono so no Type3 fonts), not the browser print dialog, which would stamp URL and date headers when they are left on.

### Case Study (detail)
The detail sheet reads in case-study order: title with a one-line tagline (600, the pager size step), the monitor, then four ruled rows. 개요 is two sentences at the about-text step (what, for whom, why). 요약 sets 문제, 과정, 결과 side by side in three columns, each opened by a 2px ink rule and a 0.875rem 700 label; below 60rem they stack. Links to the live build sit under 결과. A concept project adds one 가정 line in ink-2 under the columns. 정보 is a label-value list (구분, 분야, 역할, 기간, 팀, 도구). 숫자 shows exactly two figures at the cue-numeral size step in Site Sans 800 with a 0.875rem ink-2 caption each; only figures present in the project data appear, never an unmeasured one. The step-by-step 제작 과정 and the record gallery follow as evidence.

### Record Gallery (detail)
Gallery images sit in rows of two (an odd first image takes a full row). From 60rem each pair shares the row width in proportion to its images' own aspect ratios, so both stand at the same height without cropping (a portrait magazine cover beside a 16:9 still keeps its shape). Below 60rem they stack. Step and gallery images are links (zoom-in cursor) that open the original in a new tab, since maps and character sheets carry small text; step images never scale past their own pixel width.

## Do's and Don'ts

### Do:
- **Do** separate everything with rules: 1px ink for structure, 1px pencil grey inside cells, 2px ink to open and close a sheet.
- **Do** show both plan and result for every featured cue, in the wipe or side by side.
- **Do** keep exactly one live cue; passed cues read DONE in plain ink.
- **Do** cap the first featured monitor so it is fully visible in the first viewport.
- **Do** set every Hangul string in Pretendard, with word-break: keep-all.

### Don't:
- **Don't** use the marker yellow as a text colour or on anything that is not live (the wipe seam and text selection are the only standing exceptions).
- **Don't** round corners or add shadows to on-screen UI.
- **Don't** set Hangul in Martian Mono or use the mono for prose.
- **Don't** animate text; only the monitor and the highlighter move.
- **Don't** introduce a second accent colour or tinted surfaces.
