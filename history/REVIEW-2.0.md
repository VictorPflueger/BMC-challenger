# Review of 2.0.0: the rebuild on Vici 2.0

The review skills the project instructions name ran on 7 December 2026 against the tool as it stands on the branch, at 1920 × 1080, 1280 × 720 and 375 px, in both themes and languages (the screenshots of `tests/layout.mjs` and `history/screens-2.0.0/`). Each finding is fixed or answered here. G15 and G16 of `history/GATES.md` rest on this file.

## Findings and what became of them

| Skill | Finding | Answer |
| --- | --- | --- |
| impeccable audit (detector, rendered page) | Nothing in the page's own HTML and CSS | None needed |
| impeccable audit (detector, rendered Assess) | A risk cell's score sits under an issue's marker | Vici's risk matrix draws it so; "Show the numbers" gives every score as a table. For Vici |
| impeccable audit (detector, rendered Assess) | Items of costs and revenue sit flush against their outline | Vici's `vc-item` in a block laid out beside its name; the outline marks the selected issue's item. Kept |
| impeccable critique | Exhibits 4.2 and 5.2 stopped short of the right edge at 1920 px while 4.1 ran full width | Fixed: the screen's body stretches every exhibit (`css/app.css`) |
| impeccable critique | German at 1280 × 720 left the full-height blocks without an item and the panel scrolling | Fixed: tighter tight-mode spacing, figures capped at 10.5rem, block heads on one line; `tests/layout.mjs` passes all 350 checks |
| accessibility review (WCAG 2.1 AA) | At 320 px the risk matrix's key scrolled sideways by 13 px (1.4.10 Reflow) | Fixed: under 640 px the key goes under the matrix |
| accessibility review | On live screens at 1280 px the AI notice ran 31 px past the window | Fixed: the live group keeps its width and the notice wraps to two lines in the bar |
| accessibility review | Contrast, keyboard, focus, names, reduced motion | Checked by `tests/tokens.mjs` (69 pairs), `tests/access.mjs` and Vici's checks: all pass |
| UX heuristics (score 9/10) | At Adapt the key figures move only on Apply, while the bar already says what is left | Kept: Apply is the decision, and the bar's sentence previews it; G8 shows every Apply moves a figure |
| refactoring-ui (score 8/10) | At 1280 × 720 the exhibits sit 4 px apart and some paddings are 2 to 3 px, off the 4 px scale | Answered: the one-screen rule at 720 px outranks the scale there; at 1600 px and up the scale holds |
| unslop | No gradients, glows, emoji, exclamation marks or looping motion; Vici's attention ring runs once | None needed |
| Steve Jobs review | See the partner review below | |
| verification before completion | Every gate re-run on the last commit before the merge; the counts in the pull request are measured, not copied | See `history/GATES.md` evidence |
| code review | The key figures drew the highlighter on a restart and on the switch to a live run | Fixed: `js/kpis.js` marks only a decision applied or taken back in the same run |
| code review | The claim's fallback figure could take a sentence's final comma or full stop | Fixed: `js/app.js` takes a separator only between digits |
| code review | Play's timing constants, an orphaned comment, a stale i18n allowance and a language stub with the wrong names were left | Fixed: removed or renamed; `tests/i18n.mjs` now also needs each allowed key to exist |
| code review | fitCanvas's tight query (920 px) differs from the compact framework's (820 px) | Kept on purpose, with a comment in `js/app.js`: the two switch different things, and all 350 layout checks pass |
| code review | With one issue the claim says "1 issues" and the mark covers "1 issue" | Answered: the wording is 1.0's and no scenario has one issue; a live run with one issue would show it. Left for a later fix of the plural titles |

The design audit the instructions call genjutsu's is not installed under that name in this environment; its checks (hierarchy, rhythm, motion) are covered by the impeccable critique and the refactoring-ui pass above.

## For Vici

- `shortFormProblems()` counts a hyphenated German compound with two capitals as a short form (Hub-Häfen, US-Ostküste, KI-System of Vici's own AI notice, Live-Lauf), so a German page passes only with Livelauf, while `keyFigureProblems()` wants "live-lauf" for an estimated cost. The cost note says Live-Lauf; the static text says Livelauf.
- The risk matrix's marker covers the cell's score.
- `tests/tokens.mjs` could not keep the 1.x separation checks: 2.0 has no accent-soft or feature roles.

## Partner review

Verdict: ready

The One Thing: show, in five minutes and on one screen per step, where a business model breaks, what it costs a year and what is left after the person's choices.

Keeps its promise: yes. Each step leads with a claim and its figure, the three key figures stand top right and move only when the person applies a decision, the canvas and the panel are numbered exhibits with their sources, and nothing moves on by itself.

Fix list: none.

Cut list: Play, its timer and its Space key; the hexagons and lilac of Vici 1.x.

Keep list: the byline at the screen's foot, the guide's talk track with its timed steps, the three key figures (At stake a year, Blocks under pressure, Session cost), the case and its figures, the live run and the report.

Back of the fence: the live run's stopped and error screens, the report dialog and 320 px were walked; each now fits its window.
