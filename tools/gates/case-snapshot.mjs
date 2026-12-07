// The case as numbers: for a checkout of the tool (argument: its root, default this repository), every
// scenario in English and German, with the recorded choices, with every issue accepted and with every
// issue's other response, run through the engine and written as the handoff file the Prototype Ideator
// reads, plus the run's own figures. Prints one JSON document. Used by case-parity.mjs (G9).
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./lib.mjs";

const root = path.resolve(process.argv[2] || ROOT);
const load = (f) => import(pathToFileURL(path.join(root, f)).href);
globalThis.bmcLang = globalThis.bmcLang || { stored: () => null, store: () => {} };
const { SCENARIOS } = await load("data/scenarios/index.js");
const { localise, buildRun, recordedChoices } = await load("js/run.js");
const { handoffFor } = await load("js/handoff.js");
const CREATED = new Date("2026-12-07T12:00:00Z");
const out = {};
for (const s of SCENARIOS) {
  for (const lang of ["en", "de"]) {
    const sc = localise(s, lang);
    const rec = recordedChoices(sc);
    // As tests/handoff.mjs: the recorded choices, every issue accepted, and every issue's other response.
    const sets = {
      recorded: rec.decisions,
      accepted: new Map(sc.answers.issues.map((i) => [i.id, "accept"])),
      other: new Map(sc.answers.issues.map((i) => {
        const n = sc.answers.responses.find((r) => r.issue === i.id)?.options.length || 0;
        const was = rec.decisions.get(i.id);
        return [i.id, n === 2 ? (was === 0 ? 1 : 0) : was === "accept" ? 0 : "accept"];
      }))
    };
    for (const [name, decisions] of Object.entries(sets)) {
      const run = buildRun(sc, { removed: rec.removed, decisions });
      const file = JSON.parse(JSON.stringify(handoffFor({ sc, run, lang, mode: "simulation", applied: true, created: CREATED })));
      delete file.tool.version; // the version is meant to move
      out[`${s.id}.${lang}.${name}`] = { handoff: file, run: JSON.parse(JSON.stringify(run, (k, v) => (v instanceof Map ? Object.fromEntries(v) : v instanceof Set ? [...v] : v))) };
    }
  }
}
process.stdout.write(JSON.stringify(out, null, 1));
