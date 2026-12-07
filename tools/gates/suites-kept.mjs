// G8: every suite that 1.x ran (main's tests/run-all.mjs) still runs, under its 2.0 name where it was
// renamed, and the runner skips none of them. Prints SUITES KEPT.
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { ROOT, fail } from "./lib.mjs";

const RENAMED = { play: "steps", hexagon: "shape" };
const ids = (src) => [...src.matchAll(/id: "([a-z-]+)"/g)].map((m) => m[1]);
let before;
try {
  before = ids(execFileSync("git", ["show", "origin/main:tests/run-all.mjs"], { cwd: ROOT, encoding: "utf8" }));
} catch {
  fail("cannot read tests/run-all.mjs on origin/main (git fetch origin main first)");
}
const nowSrc = readFileSync(path.join(ROOT, "tests", "run-all.mjs"), "utf8");
const now = ids(nowSrc);
if (before.length < 30) fail(`origin/main lists only ${before.length} suites: not the runner expected`);
const missing = before.map((id) => RENAMED[id] || id).filter((id) => !now.includes(id));
if (missing.length) fail(`suites gone: ${missing.join(", ")}`);
for (const id of now) if (!existsSync(path.join(ROOT, "tests", `${id}.mjs`))) fail(`tests/${id}.mjs is missing`);
for (const id of now) {
  const src = readFileSync(path.join(ROOT, "tests", `${id}.mjs`), "utf8");
  if (/\b(?:test|it|describe)\.skip\(|\bSKIP\b\s*=\s*true/.test(src)) fail(`tests/${id}.mjs skips checks`);
}
// The steps suite keeps Play's key, link, address and focus checks.
const steps = readFileSync(path.join(ROOT, "tests", "steps.mjs"), "utf8");
for (const [what, re] of [["keys", /ArrowRight|ArrowLeft/], ["link", /step=/], ["address", /location|URL/], ["focus", /activeElement|focus/]]) {
  if (!re.test(steps)) fail(`tests/steps.mjs lost Play's ${what} checks`);
}
console.log(`${before.length} suites on main, ${now.length} now; none gone, none skipped`);
console.log("SUITES KEPT");
