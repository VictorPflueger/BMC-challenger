# Gates: Business Model Canvas Challenger 2.0.0 on Vici 2.0 (leaf-2.1.2)

OWNS: **

Scope: the tool rebuilt as a Vici 2.0 exhibit from ViciDesign bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235, its case, figures, live run, report and handoff file unchanged, in English and German, nothing moving on by itself, merged into main and live at https://victorpflueger.github.io/BMC-challenger/. The gates follow the batch's leaf-2.1.2; the oracles are in `tools/gates/` and `tests/`.

Run from the repository's root, with ViciDesign at the pin in ../ViciDesign, the Prototype Ideator in ../PrototypeIdeator and Playwright installed globally (NODE_PATH="$(npm root -g)"):
`node <unlazy>/scripts/gate-check.mjs --root . --cwd . history/GATES.md`

- [x] G1: vici/ holds Vici 2.0's dist/ and assets/ byte for byte, its README names the pin, and ../ViciDesign is the pinned commit at version 2.0.0
  CHECK: node tools/gates/vici-pin.mjs && node tests/vici-files.mjs
  EXPECT: VICI FILES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=7cfe3175def032aea612071c680f07bc0cfc01616fc08e50ba14706a4dcf8e4c; exit=0; EXPECT=matched; output-sha256=16835a77770f9dbdb10c119d33fc9bc63e2487af9ab7b92084f5d11c707f114f; output-bytes=571; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G2: every workflow that checks out ViciDesign uses the pinned commit and no other
  CHECK: node tools/gates/ci-pin.mjs
  EXPECT: CI PIN OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=3a9c40c6dcc4b2c647e208f28d42690f9b9841bd5b7061115f942ed1577dae41; exit=0; EXPECT=matched; output-sha256=a96c12789f26feaade009fc5f76e4f16677c4ead2fd12da8cb87566c7242f927; output-bytes=66; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G3: Vici's check-page.mjs ends on PAGE OK for index.html, the only HTML file, with js/lang.js alone allowed to keep the language choice
  CHECK: node tools/gates/check-page.mjs
  EXPECT: ALL PAGES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=71891e9cccb4eb6237113684d5cede4d9abe7f0282154f446cdb81d084768b80; exit=0; EXPECT=matched; output-sha256=0d89d57262fb5f52180b1d98425e62c1914025c2851bea4d370f84070eade704; output-bytes=39; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G4: Vici's guide browser test ends on GUIDE BEHAVIOUR OK, served over http
  CHECK: node tools/gates/guide-render.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=36445308d715db10365e9a7340ccfeaedb46185fae686aa5e1abbe0e2f0a6ae5; exit=0; EXPECT=matched; output-sha256=6ba8074504bf44169a02f1bbd53e70c7433d2f36864e8cfb3d98ad5191f9f932; output-bytes=147; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G5: nothing moves on by itself: on every step in both languages and before a live run starts, 30 s without input leave the step, the claim, the address and the figures as they were, no countdown shows, no Play, Pause or Replay control exists; a planted timer that presses the bar's action is caught
  CHECK: node tests/idle.mjs
  EXPECT: IDLE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=7572b374d683b291c9e6b0baf41d4c711c39538d5b041603c5a648b0b03f6b31; exit=0; EXPECT=matched; output-sha256=d88ee0126b48eecf49f93156635a4483908df26c6faba57fafdd07d86859e0b2; output-bytes=5069; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G6: every step is an exhibit at 1280 x 720 in both languages: band with SIMULATION or LIVE and the stepper, the claim with its figure in a mark, three key figures top right, numbered exhibits with a source line, the decision bar, the byline in the screen's foot, all in the first view
  CHECK: node tests/exhibit.mjs
  EXPECT: EXHIBIT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=11337dabd343957b46808c735f4408c7d6ae859f512920e4f53e14efb5a56c9d; exit=0; EXPECT=matched; output-sha256=6a36657857129b5fbd7af0474f77ee8ab04798d552efb75684b197b8020119bf; output-bytes=16549; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G7: both guides open on start, have one row per key figure (its name as on screen, what it measures, its value) and end in a presenter's script of 3 to 7 timed steps
  CHECK: node tools/gates/guide-content.mjs
  EXPECT: GUIDE CONTENT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e8af913318c09af8b2129cc2698be51a7a580a8b2c9ad149fcfac03bda6fc3e5; exit=0; EXPECT=matched; output-sha256=404bb7cff45d9183012c57bc4b96a05a5efb299155cfc433121d6c8e75248adc; output-bytes=120; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G8: every decision moves at least one key figure through Vici.figure(): each response of each issue in the three scenarios, applied, moves a figure under the highlighter
  CHECK: node tools/gates/decisions-move-figures.mjs
  EXPECT: DECISIONS MOVE FIGURES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=75ad935f4e0b6aae037062d50e30e3151cc7e211576975d55d5399f6648de3ac; exit=0; EXPECT=matched; output-sha256=767b9daa6e9292d00e3a96aac4f1a429362bf486fa5aae550408db61474af6fa; output-bytes=181; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G9: the case is unchanged: the engine's run and the handoff file of every scenario, in both languages, under three sets of choices, equal main's 1.0.0 (history/case-before.json), version aside
  CHECK: node tools/gates/case-parity.mjs
  EXPECT: CASE UNCHANGED OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=d99e842cc6815989e07371f0e3551ded32a734398f1cd0e527ac6c7e59221fbc; exit=0; EXPECT=matched; output-sha256=f410ad16fb689be0ad5b8347999e16d7f2d78b6a4f58fd60f562945c0e749bc9; output-bytes=107; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G10: Vici's storedKeyProblems() and recordIdProblems() find nothing over full simulated runs in a fresh browser, in both languages; a planted key and a planted id are caught first
  CHECK: node tools/gates/run-checks.mjs
  EXPECT: RUN CHECKS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=44522dde1582bd093b89aa2c8b0d7c3a2858d468efaa77eeb28552e5a943619d; exit=0; EXPECT=matched; output-sha256=11ab0dd3862dcbfcfb8d6b77f14e5ebe00bcd505f1b48bbe55bd872247122d1b; output-bytes=94; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G11: the whole test suite passes against Vici 2.0, Vici's checks and the Ideator's reader required
  CHECK: node tests/run-all.mjs --require-vici --require-ideator
  EXPECT: /ALL SUITES PASSED \((\d+) of \1\)/
  EVIDENCE: automatic-evidence=v1; definition-sha256=a2f812cef8aea5da1f70a4cd624459a83eb936b7925237fce85aa6ef0fcd9ce6; exit=0; EXPECT=matched; output-sha256=cddc9519ad1f88ef1c669f842a028dd2fa865a16f2c94630cf1b21e3fba14e7a; output-bytes=202556; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G12: every suite main had still runs (Play's suite becomes the steps suite with its key, link, address and focus checks, the hexagon suite the shape suite) and none is skipped
  CHECK: node tools/gates/suites-kept.mjs
  EXPECT: SUITES KEPT
  EVIDENCE: automatic-evidence=v1; definition-sha256=e25501105513403ac737e62437b7408e4cc065e2f1e64a4d9f2ffcf5c1264daf; exit=0; EXPECT=matched; output-sha256=61ab83f6d04d58453a5924be19fc83df2d74b7791b25f3490c0d0355e850f814; output-bytes=63; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G13: README, DESIGN.md, DEMO_SCRIPT.md, DEMO_SCRIPT.de.md, the page and config say version 2.0.0 (base 1.0.0), and no document offers Play
  CHECK: node tools/gates/docs-version.mjs
  EXPECT: DOCS 2.0.0 OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=0744d20bc1cb731d8c40ac89e57cee62e56433cb77714e43dac5af1c2819c608; exit=0; EXPECT=matched; output-sha256=0fa2c3048bb02055199ba3f1d9cf060ad7a8959dcbbd872ff86bf2a139d69aad; output-bytes=14; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G14: screenshots of every step's first screen at 1920 x 1080, 1280 x 720 and 375 x 812, light and dark, in English and German, are in history/screens-2.0.0 (72 files) and on the pull request
  CHECK: node tools/gates/screens.mjs
  EXPECT: SCREENS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=7d7c208c259b0f88e4492fa39ab3e912795bf83864406295c99f86dc520b71eb; exit=0; EXPECT=matched; output-sha256=72d328c68c8d9c57b2748c772d233af6c5a06164dd3a3fe7d50c6efaffeed840; output-bytes=44; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G15: the review skills ran (impeccable audit and critique, unslop, accessibility review, UX heuristics, refactoring-ui, design audit, Steve Jobs review, verification before completion, code review) and every finding is fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: history/REVIEW-2.0.md findings table, one row per skill, each finding marked fixed (commit d3577ac or 2e4a1b9) or answered; code review fixes in 2e4a1b9

- [x] G16: the partner review in history/REVIEW-2.0.md says ready, names the One Thing, has an empty fix list and keeps the byline, the talk track and the key figures
  CHECK: node tools/gates/partner-review.mjs
  EXPECT: PARTNER REVIEW READY
  EVIDENCE: automatic-evidence=v1; definition-sha256=5fbbeb5a64acfc89672508ee272eb95f28fe490d84afc0c671efed0e295ec619; exit=0; EXPECT=matched; output-sha256=56f4b03c4ac3be58f663720cc40a70118a491b7699b2c0584d0af03c19de76e4; output-bytes=21; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G17: every check on the pull request's head is green
  CHECK: node tools/gates/ci-green.mjs
  EXPECT: CI GREEN OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=c7e8a3c9286a4907ffd6cce01d4be33205da46b69339a0a2e0574b0f2c60359c; exit=0; EXPECT=matched; output-sha256=74e9c369523267f6208d3b604790cc5e74fa685a8ff403dcbb93588c34f80bda; output-bytes=47; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [ ] G18: merged by hand into main once G1 to G17 and G19 to G21 are met and the end-to-end handoff test with the Prototype Ideator's rebuild branch passes (Victor, 2026-12-07: always push and merge); main says 2.0.0 and the live-site workflow (Pages serves exactly main's files and starts in both languages) passed on main's last commit
  CHECK: node tools/gates/live.mjs
  EXPECT: LIVE 2.0.0 OK
  EVIDENCE: pending

- [x] G19: the pull request's body lists what changed, the gates' result (met, unmet, abandoned), the skills used and their findings, For Vici and For the website
  EVIDENCE: PR #7 body sections What changed, Gates, Skills used and findings, Screenshots, For Vici, For the website (updated 2026-12-07 after 2e4a1b9)

- [x] G20: the handoff file still passes the shared strategy-challenge/1 schema and the Prototype Ideator's own reader
  CHECK: node tests/handoff.mjs --require-ideator
  EXPECT: HANDOFF OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=dc13aa65ca73051b65eab6f35b54d43c8b50b729e3912b37142251175e052288; exit=0; EXPECT=matched; output-sha256=a28cbe4d1ba62069d9c0e401519fe5a328a15ea7a6c2727b2c9bc3fb955c574e; output-bytes=15040; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries

- [x] G21: every check passes in German too: the screen-by-screen suites run as many German checks as English ones and pass
  CHECK: node tools/gates/both-languages.mjs
  EXPECT: BOTH LANGUAGES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=03c05a8edbc507c3291ee18e782b010265a0605408d3aaf25174f10f53cd2489; exit=0; EXPECT=matched; output-sha256=3f097eb66e69b235dfd7d811ac00ff1a2ad8a8d6ae37c15e858e63a1141f8c8e; output-bytes=141; shell=/bin/sh; cwd=/home/user/BMC-challenger; path=2e86d45cb55f/16 entries
