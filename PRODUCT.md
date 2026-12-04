# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters, art directors, and team leads at Korean media-art studios, exhibition/immersive-content agencies, and game companies, screening an applicant's portfolio link from a job application, usually on a desktop at work and sometimes on a phone. They decide in minutes whether to interview. (Confirmed by the owner: recruiting portfolio, Korean only.)

## Product Purpose

A personal recruiting portfolio for 배준상, an interactive content designer (인터랙티브 콘텐츠 디자이너) who works in Unreal Engine. Success: a reviewer leaves reading the owner as a game and interactive-content designer who plans and builds, and opens at least one case study.

## Positioning

The owner asked for the site to read strongly as game and interactive content design, with Unreal Engine emphasised. After rejecting a game-official-site version (it looked unfinished and lacked interaction), the owner picked, from three drafts, a site built like the Unreal Editor, then asked for it to follow the UE5 editor exactly with the viewport as the window that shows the portfolio: an outliner listing the owner, 소개, 연락 and the eight works; a viewport where the owner's name is a selected, draggable actor and works are shown whole; a details panel with collapsible groups; an output log where the self-introduction types itself out. Each work is a short case study in the same frame (table of contents, document, details).

## Operating Context

Static GitHub Pages site (HTML/CSS/vanilla JS, no build step). Content lives in `works.js`; `check.js` and `test.js` validate it. No WebGL or animation libraries. Under `prefers-reduced-motion: reduce` only the pointer-following background and video autoplay are off; selecting, dragging, typing and hover answers stay (the owner's own PC has that setting on and read the fully-off version as having no interaction). A button lets the visitor turn the rest on.

## Capabilities and Constraints

- Korean only.
- Works: 8 projects (rhythm game prototype on STOVE Indie, 2026 campus media facade, graduation 3v3 game 혼재, 전호습지 360° VR, 전철 창밖 사계 projection mapping, DMAF submission 비상, osu! tournament visuals SKWT 2026, 2022 NEW WAVE facade). XRchieve was removed at the owner's request.
- 전철 창밖 사계: the owner's role (scene videos, MadMapper mapping, on-site recording) and the 4-person team are inferred from the source files on the owner's PC and the XRchieve team page, not yet confirmed by the owner.
- 혼재 shows its own logo and the 수에르 map as its key image; SKWT 2026 shows the tournament logo screen as its cover, with the owner's covers and showcase frames recorded below (owner's requests).
- Each work carries a step-by-step production log so a reviewer can understand it in detail (owner's request).
- No visitor numbers, awards, or metrics exist; none may be invented.
- The 2026 facade video was never screened (equipment fell through) and has no public link.

## Brand Commitments

- Role wording chosen by the owner: 인터랙티브 콘텐츠 디자이너, with Unreal Engine emphasised.
- The owner discarded the earlier cue-sheet design and its copy; the case-study copy was rewritten from the facts.
- Contact email on the site: tkstka4242@gmail.com. Never publish the phone number.
- Inferred, not confirmed: the owner's own PDF portfolio uses a dark ground with warm orange accents.

## Evidence on Hand

Real screenshots, renders, blueprints, and storyboards under `assets/<project-id>/`, extracted from the owner's PDF portfolio and local files. No photos of people. No testimonials.

## Product Principles

1. The work's own footage fills the viewport; the editor chrome around it stays quiet and grey.
2. The site should feel like the tool the owner works in: things you select, drag and open respond at once.
3. Every claim traceable to a real file, date, or link.
4. Honest about team size, AI use, and what did not ship.
