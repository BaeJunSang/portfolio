# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters, art directors, and team leads at Korean media-art studios, exhibition/immersive-content agencies, and game companies, screening an applicant's portfolio link from a job application, usually on a desktop at work and sometimes on a phone. They decide in minutes whether to interview. (Confirmed by the owner: recruiting portfolio, Korean only.)

## Product Purpose

A personal recruiting portfolio for 배준상, an interactive-content planner and maker (인터랙티브 콘텐츠 기획·제작). Success: a reviewer leaves believing the owner plans and builds a work end to end alone, and opens at least one case study. A printable PDF summary ships alongside the site.

## Positioning

"기획부터 구현까지 혼자 끝냅니다." Every featured work shows the plan (drawing, mapping mask, blockout, blueprint) and the finished result side by side. The sketch-to-finished reveal is the signature interaction and the proof of the claim.

## Operating Context

Static GitHub Pages site (HTML/CSS/vanilla JS, no build step, no 3D library). Content lives in `projects.js`; `check.js` and `test.js` validate it. The site is a show cue sheet: each work is a cue (Q01–Q09); the three featured cues carry a monitor that wipes from plan to result on GO. Under `prefers-reduced-motion: reduce` the same monitor stays, GO cuts instead of sweeping and video waits for PLAY; a note lets the visitor switch the full show back on (the owner's own PC has reduced motion on). Deployed at https://baejunsang.github.io/portfolio/ (`SITE.url`).

## Capabilities and Constraints

- Korean only.
- Works: 9 real projects (rhythm game prototype on STOVE Indie, 2026 campus media facade, graduation 3v3 game 혼재, 전호습지 360° VR, 전철 창밖 사계 projection mapping, DMAF submission 비상, XRchieve UI concept, osu! tournament visuals, 2022 NEW WAVE facade).
- 전철 창밖 사계: the owner's role (scene videos, MadMapper mapping, on-site recording) and the 4-person team are inferred from the source files on the owner's PC and the XRchieve team page, not yet confirmed by the owner.
- XRchieve is a UI concept and click prototype only; the 3D simulation was not built.
- No visitor numbers, awards, or metrics exist; none may be invented.
- The 2026 facade video was never screened (equipment fell through) and has no public link.

## Brand Commitments

- Headline chosen by the owner: "기획부터 구현까지, 혼자 끝냅니다."
- Contact email on the site: tkstka4242@gmail.com. Never publish the phone number.
- Inferred, not confirmed: the owner's own PDF portfolio uses a dark ground with warm orange accents.

## Evidence on Hand

Real screenshots, renders, blueprints, and storyboards under `assets/<project-id>/`, extracted from the owner's PDF portfolio and local files. No photos of people. No testimonials.

## Product Principles

1. The work leads; interface recedes.
2. Show the plan next to the result, every time.
3. Every claim traceable to a real file, date, or link.
4. Honest about team size, AI use, and what did not ship.
