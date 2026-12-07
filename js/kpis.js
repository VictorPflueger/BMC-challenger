// The three key figures at the top right: At stake a year, Blocks under pressure and Session cost. They
// answer first (brief 1.2, Vici's key-figure rule): a scenario shows its figures before anything runs,
// worked out by the engine from the recording. When the decision moves a figure, Vici.figure() sets it and
// draws the highlighter across it, and the old value stands struck through in front of it, in an
// s.vc-stat__was the figure only has once a value has moved (Vici 2.0, Build a page, step 5). The words
// come from js/story.js; this module only writes them into the figures index.html holds.

import { tileWords } from "./story.js";
import { STEP } from "./run.js";

const TILES = { stake: "kpi-stake", pressure: "kpi-pressure", cost: "kpi-cost" };
/** What each figure showed last, and in which language, so only a change the run made draws the mark. */
const shown = new Map();

/** Writes the figures for the run as it stands. ctx: as js/story.js tileWords takes it. */
export function renderKpis(ctx) {
  const words = tileWords(ctx);
  for (const [key, id] of Object.entries(TILES)) {
    const tile = document.getElementById(id);
    if (!tile) continue;
    const w = words[key];
    const value = tile.querySelector(".vc-stat__value");
    const before = shown.get(id);
    tile.dataset.state = w.state;
    // The struck-through value: written before Vici.figure(), which keeps it in front; gone when nothing moved.
    let was = value.querySelector(".vc-stat__was");
    if (w.was) {
      if (!was) { was = document.createElement("s"); was.className = "vc-stat__was"; value.prepend(was); }
      was.textContent = w.was;
    } else was?.remove();
    // A decision, or its undo, draws the highlighter; a change of language or a new run does not. A figure
    // that hasn't changed keeps what it shows, its mark included.
    // The run the figure belongs to: the mode and the company. Another company, or the switch to a live run,
    // is a new run, not a decision.
    const run = `${ctx.live ? "live" : "sim"}:${ctx.sc?.id ?? ""}`;
    if (!before || before.value !== w.value || before.lang !== ctx.lang) {
      // A decision applied, or taken back at Adapt or Summary ("Change choices"); a restart at Start is neither.
      const moved = !!before && before.lang === ctx.lang && before.run === run && (w.state === "decided" || (before.state === "decided" && ctx.step >= STEP.adapt));
      if (window.Vici?.figure) window.Vici.figure(tile, w.value, { mark: moved });
      else {
        for (const n of [...value.childNodes]) if (n !== was) n.remove();
        value.append(w.value);
      }
    }
    shown.set(id, { value: w.value, lang: ctx.lang, state: w.state, run });
    tile.querySelector(".kpi-note").textContent = w.note;
  }
  return words;
}
