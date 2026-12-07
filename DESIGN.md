# Design

Version 2.0.0. Built on Vici 2.0, Victor's design system, copied unchanged into `vici/` ([vici/README.md](vici/README.md)). Vici's rules win unless this file says otherwise and why.

## Who it is for and where it is seen

Partners show it to customers, often on a projector, without Victor; strangers try it alone. Read from across a room: one screen, plain words, the canvas in the middle.

## The screen

Each step is one exhibit screen without page scroll, from 1280 × 720 to 1920 × 1080 (`tests/layout.mjs`, `tests/exhibit.mjs`).

- The band: the layout icon and the name, SIMULATION or LIVE, the stepper with the six steps, then How it works, the other language and the theme toggle.
- The claim: the step's answer, its figure under the highlighter. Top right, the three key figures.
- Two numbered exhibits: the canvas, with the Strategyzer credit and "Fictional company, illustrative figures" as its source line, and the step's panel.
- The decision bar: what happens next, Back, the one main action, then Run it live with "You are interacting with an AI system" beside it.
- The byline closes the screen.

The canvas keeps its classic layout and takes the height the panel leaves: a block shows its name, its state and as many items as fit, then "+2 more", and a click opens it in full.

Nothing moves on by itself. Where the person acts, the bar says "Your turn" or "Your decision"; elsewhere its action names the next step. `tests/idle.mjs` leaves every step for 30 seconds and finds it unchanged.

A live run keeps this screen, with LIVE in the band: a form for the company, the person's items block by block, and Vici's live-run dialog. While an agent works, the bar names it beside Abort.

Controls take 40 px to hit, 32 px on the dense canvas and panel, 44 px on a touch screen. The keyboard alone completes a run, every focus shows, and reduced motion stills all animation (`tests/access.mjs`). Below 1000 × 600 px the page scrolls, the band with it.

## The report

A4 pages on white in both themes, on Vici's report pattern, the footer on every page. A dialog from the Summary's bar shows each page, Save as PDF as its main button. Every state keeps its word beside its colour.

## Colour

Vici 2.0's tokens only. The merlot band frames the screen; merlot marks the person's choices, the highlighter the claim's figure. What the AI wrote or estimated carries the info colour and the sparkle. Coral marks under pressure, honey watch and sage adapted, each with a mark and a word. Every pair meets 4.5:1 for text and 3:1 for marks (`tests/tokens.mjs`). Corners are square; only Vici's switch thumb and spinner are round (`tests/shape.mjs`).

## Words and languages

British English and German, plain words, the formal Sie, numbers with units, short forms written out; `tests/vici.mjs` runs Vici's writing checks on every screen and report. English opens first; the switch changes every text without a reload.

## The figures

Three key figures, each explained in the guide: At stake a year, Blocks under pressure and Session cost. They answer first: a scenario's figures stand before anything runs. After the decision Vici draws the highlighter across the figure that moved and its old value stays struck through above it. Session cost says what a live run would cost and that this replay costs €0; live, it meters the spend against the cap, and the other two show "…" until their agent answers.

## What stayed and what went

In 2.0.0 Play went, with its timer and its Space key. The figures moved beside the claim, the steps into the band, the strip into the screen's foot, and the hexagons and lilac went with Vici 1.x. The case, its figures, the live run and the report are unchanged. The design review's cuts (PLAN.md §17) still hold (`tests/lean.mjs`).
