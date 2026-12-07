# Gates: Business Model Canvas Challenger 2.0.0 on Vici 2.0 (leaf-2.1.2)

OWNS: **

Scope: the tool rebuilt as a Vici 2.0 exhibit from ViciDesign bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235, its case, figures, live run, report and handoff file unchanged, in English and German, nothing moving on by itself, merged into main and live at https://victorpflueger.github.io/BMC-challenger/. The gates follow the batch's leaf-2.1.2; the oracles are in `tools/gates/` and `tests/`.

Run from the repository's root, with ViciDesign at the pin in ../ViciDesign, the Prototype Ideator in ../PrototypeIdeator and Playwright installed globally (NODE_PATH="$(npm root -g)"):
`node <unlazy>/scripts/gate-check.mjs --root . --cwd . history/GATES.md`

- [ ] G1: vici/ holds Vici 2.0's dist/ and assets/ byte for byte, its README names the pin, and ../ViciDesign is the pinned commit at version 2.0.0
  CHECK: node tools/gates/vici-pin.mjs && node tests/vici-files.mjs
  EXPECT: VICI FILES OK
  EVIDENCE: pending

- [ ] G2: every workflow that checks out ViciDesign uses the pinned commit and no other
  CHECK: node tools/gates/ci-pin.mjs
  EXPECT: CI PIN OK
  EVIDENCE: pending

- [ ] G3: Vici's check-page.mjs ends on PAGE OK for index.html, the only HTML file, with js/lang.js alone allowed to keep the language choice
  CHECK: node tools/gates/check-page.mjs
  EXPECT: ALL PAGES OK
  EVIDENCE: pending

- [ ] G4: Vici's guide browser test ends on GUIDE BEHAVIOUR OK, served over http
  CHECK: node tools/gates/guide-render.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: pending

- [ ] G5: nothing moves on by itself: on every step in both languages and before a live run starts, 30 s without input leave the step, the claim, the address and the figures as they were, no countdown shows, no Play, Pause or Replay control exists; a planted timer that presses the bar's action is caught
  CHECK: node tests/idle.mjs
  EXPECT: IDLE OK
  EVIDENCE: pending

- [ ] G6: every step is an exhibit at 1280 x 720 in both languages: band with SIMULATION or LIVE and the stepper, the claim with its figure in a mark, three key figures top right, numbered exhibits with a source line, the decision bar, the byline in the screen's foot, all in the first view
  CHECK: node tests/exhibit.mjs
  EXPECT: EXHIBIT OK
  EVIDENCE: pending

- [ ] G7: both guides open on start, have one row per key figure (its name as on screen, what it measures, its value) and end in a presenter's script of 3 to 7 timed steps
  CHECK: node tools/gates/guide-content.mjs
  EXPECT: GUIDE CONTENT OK
  EVIDENCE: pending

- [ ] G8: every decision moves at least one key figure through Vici.figure(): each response of each issue in the three scenarios, applied, moves a figure under the highlighter
  CHECK: node tools/gates/decisions-move-figures.mjs
  EXPECT: DECISIONS MOVE FIGURES OK
  EVIDENCE: pending

- [ ] G9: the case is unchanged: the engine's run and the handoff file of every scenario, in both languages, under three sets of choices, equal main's 1.0.0 (history/case-before.json), version aside
  CHECK: node tools/gates/case-parity.mjs
  EXPECT: CASE UNCHANGED OK
  EVIDENCE: pending

- [ ] G10: Vici's storedKeyProblems() and recordIdProblems() find nothing over full simulated runs in a fresh browser, in both languages; a planted key and a planted id are caught first
  CHECK: node tools/gates/run-checks.mjs
  EXPECT: RUN CHECKS OK
  EVIDENCE: pending

- [ ] G11: the whole test suite passes against Vici 2.0, Vici's checks and the Ideator's reader required
  CHECK: node tests/run-all.mjs --require-vici --require-ideator
  EXPECT: /ALL SUITES PASSED \((\d+) of \1\)/
  EVIDENCE: pending

- [ ] G12: every suite main had still runs (Play's suite becomes the steps suite with its key, link, address and focus checks, the hexagon suite the shape suite) and none is skipped
  CHECK: node tools/gates/suites-kept.mjs
  EXPECT: SUITES KEPT
  EVIDENCE: pending

- [ ] G13: README, DESIGN.md, DEMO_SCRIPT.md, DEMO_SCRIPT.de.md, the page and config say version 2.0.0 (base 1.0.0), and no document offers Play
  CHECK: node tools/gates/docs-version.mjs
  EXPECT: DOCS 2.0.0 OK
  EVIDENCE: pending

- [ ] G14: screenshots of every step's first screen at 1920 x 1080, 1280 x 720 and 375 x 812, light and dark, in English and German, are in history/screens-2.0.0 (72 files) and on the pull request
  CHECK: node tools/gates/screens.mjs
  EXPECT: SCREENS OK
  EVIDENCE: pending

- [ ] G15: the review skills ran (impeccable audit and critique, unslop, accessibility review, UX heuristics, refactoring-ui, design audit, Steve Jobs review, verification before completion, code review) and every finding is fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: pending

- [ ] G16: the partner review in history/REVIEW-2.0.md says ready, names the One Thing, has an empty fix list and keeps the byline, the talk track and the key figures
  CHECK: node tools/gates/partner-review.mjs
  EXPECT: PARTNER REVIEW READY
  EVIDENCE: pending

- [ ] G17: every check on the pull request's head is green
  CHECK: node tools/gates/ci-green.mjs
  EXPECT: CI GREEN OK
  EVIDENCE: pending

- [ ] G18: merged by hand into main only after the pilots' lessons exist and the coordinator confirms the four tools' handoff test; main says 2.0.0 and the live-site workflow (Pages serves exactly main's files and starts in both languages) passed on main's last commit
  CHECK: node tools/gates/live.mjs
  EXPECT: LIVE 2.0.0 OK
  EVIDENCE: pending

- [ ] G19: the pull request's body lists what changed, the gates' result (met, unmet, abandoned), the skills used and their findings, For Vici and For the website
  EVIDENCE: pending

- [ ] G20: the handoff file still passes the shared strategy-challenge/1 schema and the Prototype Ideator's own reader
  CHECK: node tests/handoff.mjs --require-ideator
  EXPECT: HANDOFF OK
  EVIDENCE: pending

- [ ] G21: every check passes in German too: the screen-by-screen suites run as many German checks as English ones and pass
  CHECK: node tools/gates/both-languages.mjs
  EXPECT: BOTH LANGUAGES OK
  EVIDENCE: pending
