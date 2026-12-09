# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters, art directors, and team leads at Korean media-art studios, exhibition/immersive-content agencies, and game companies, screening an applicant's portfolio link from a job application, usually on a desktop at work and sometimes on a phone. They decide in minutes whether to interview. (Confirmed by the owner: recruiting portfolio, Korean only.)

## Product Purpose

A personal recruiting portfolio for 배준상, an interactive content designer (인터랙티브 콘텐츠 디자이너) who works in Unreal Engine. Success: a reviewer leaves reading the owner as a game and interactive-content designer who plans and builds, and opens at least one case study.

## Positioning

The owner asked for the site to read strongly as game and interactive content design, with Unreal Engine emphasised. After a game-official-site version and an Unreal Editor version (the works were too small among the editor panels), the owner said the editor is not needed: the site leads with the works as large cards on the first screen, with a short introduction above and 소개 · 연락 below. Each work is a short case study (hero, info, 개요, 문제에서 결과까지, 숫자, 제작 기록).

## Operating Context

Static GitHub Pages site (HTML/CSS/vanilla JS, no build step). Content lives in `works.js`; `check.js` and `test.js` validate it. No WebGL or animation libraries. The home page opens with a full-screen showreel of the works (owner asked for a video-style first screen instead of cards right away); it autoplays muted even under reduced motion (owner's choice) with a pause button. Card media plays only while the pointer is on a card; under `prefers-reduced-motion: reduce` only the case page's hero video autoplay is off (the owner's own PC has that setting on and read a fully-off version as having no interaction), and a button turns it on.

## Capabilities and Constraints

- Korean only.
- Works: 8 projects with case pages, plus 2 experiences (the 덕성관 라운지 mapping and the 보성 canopy projection, shown as unclickable rows in the first-screen 프로젝션 맵핑 card and, since 2026-12-09 at the owner's go-ahead, as unclickable pills in the 프로젝션 맵핑 section of the works list so the count of 10 matches) (「눈, 눈, 눈」 AR postcard for 경기아트센터, rhythm game prototype on STOVE Indie, 2026 campus media facade, graduation 3v3 game 혼재, 전호습지 360° VR, 덕성관 라운지 projection mapping (전철 창밖 사계), 보성 다향녹차밭축제 tent-canopy projection test, DMAF submission 비상, osu! tournament visuals SKWT 2026, 2022 NEW WAVE facade). XRchieve was removed at the owner's request.
- 덕성관 라운지 (전철 창밖 사계): the owner's role (scene videos, MadMapper mapping, on-site recording) and the 4-person team are inferred from the source files on the owner's PC and the XRchieve team page, not yet confirmed by the owner.
- 보성 다향녹차밭축제: the owner said they took part in the joint projection. Photos are from the owner's camera folder (D:/zf, 2026-04-30 evening). The owner's exact role and the software used are not in any file; the page says only what the photos and the school news show.
- 혼재 shows its own logo. Every work's cover is its most striking picture (the owner found the earlier covers unattractive): 혼재 the game's main image (the six-character key visual, `key-visual.webp`, owner's choice), SKWT 2026 the 「Dance with Glass Shards」 cover. Covers made from the owner's files are `cover.webp` (a video frame or a crop). 혼재's three map pictures (넥서스, 아스트라, 수에르) and its loop (수에르, 8–18s, the owner's choice) come from the last-made fly-throughs (`Documents/Unreal Projects/_QualityPass/videos/*_flythrough_v2.mp4`, 2026-12-03), not older captures (owner's request).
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

1. The work leads: the first screen is mostly the works themselves.
2. Things you point at answer at once (cards play, outlines, underlines), without decoration.
3. Every claim traceable to a real file, date, or link.
4. Honest about team size, AI use, and what did not ship.
