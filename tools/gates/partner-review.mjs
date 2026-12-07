// G16: the partner review in history/REVIEW-2.0.md says ready, names the One Thing, has an empty fix list
// and keeps the byline, the talk track and the key figures. Prints PARTNER REVIEW READY.
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, fail } from "./lib.mjs";

function problems(md) {
  const out = [];
  const part = md.split(/^## Partner review$/m)[1];
  if (!part) return ["no partner review section"];
  if (!/^Verdict: ready$/m.test(part)) out.push("the verdict is not ready");
  if (!/^The One Thing: \S.{20,}$/m.test(part)) out.push("no One Thing");
  if (!/^Fix list: none\.?$/m.test(part)) out.push("the fix list is not empty");
  const keep = (part.match(/^Keep list: (.+)$/m) || [])[1] || "";
  for (const k of ["byline", "talk track", "key figures"]) if (!keep.includes(k)) out.push(`the keep list lacks the ${k}`);
  return out;
}
const md = readFileSync(path.join(ROOT, "history", "REVIEW-2.0.md"), "utf8");
if (!problems(md.replace("Verdict: ready", "Verdict: not done")).length) fail("control: a verdict other than ready was not caught");
if (!problems(md.replace("Fix list: none.", "Fix list: the claim wraps.")).length) fail("control: a fix list with an item was not caught");
const p = problems(md);
if (p.length) fail(p.join("; "));
console.log("PARTNER REVIEW READY");
