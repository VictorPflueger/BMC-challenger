// G9: the case is unchanged. history/case-before.json holds the case as main had it before the rebuild
// (1.0.0 at 04a909f): every scenario in English and German under three sets of choices, run through the
// engine and written as the handoff file, version aside (case-snapshot.mjs). The tool now must give the
// same document, number for number and word for word. A planted change is caught first.
// Prints CASE UNCHANGED OK.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { ROOT, fail } from "./lib.mjs";

const before = JSON.parse(readFileSync(path.join(ROOT, "history", "case-before.json"), "utf8"));
delete before._about;
const now = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, "tools", "gates", "case-snapshot.mjs")], { encoding: "utf8", maxBuffer: 64 << 20 }));
const diff = (a, b, at = "") => {
  if (isDeepStrictEqual(a, b)) return null;
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = diff(a[k], b[k], `${at}.${k}`); if (d) return d; }
  }
  return `${at.slice(1)}: ${JSON.stringify(a)?.slice(0, 80)} → ${JSON.stringify(b)?.slice(0, 80)}`;
};
// Control: one euro more on one figure is a different case.
const planted = structuredClone(now);
planted["s1.en.recorded"].handoff.figures.left_eur_year += 1;
if (!diff(before, planted)) fail("control: a planted change of one euro was not caught");
const keys = Object.keys(before).length;
if (keys !== 18) fail(`the golden file holds ${keys} runs, not 18`);
const d = diff(before, now);
if (d) fail(`the case changed at ${d}`);
console.log(`control caught; ${keys} runs (3 scenarios, 2 languages, 3 sets of choices) equal main's 1.0.0`);
console.log("CASE UNCHANGED OK");
