// Every workflow that checks out ViciDesign uses the pinned commit and no other. Prints CI PIN OK.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, PIN, fail } from "./lib.mjs";

const dir = path.join(ROOT, ".github", "workflows");
const problems = (files) => {
  const out = [];
  let pinned = 0;
  for (const [f, src] of files) {
    for (const m of src.matchAll(/repository:\s*\S*ViciDesign[\s\S]{0,200}?(?:ref:\s*(\S+)|\n\s*-\s)/g)) {
      if (m[1] === PIN) pinned += 1; else out.push(`${f}: ViciDesign at ${m[1] || "its default branch"}`);
    }
    for (const m of src.matchAll(/ref:\s*([0-9a-f]{40})/g)) if (m[1] !== PIN) out.push(`${f}: another commit ${m[1].slice(0, 7)}`);
    for (const m of src.matchAll(/ViciDesign(?:\.git)?\s+[^\n]*?\b([0-9a-f]{7,40})\b/g)) if (!PIN.startsWith(m[1])) out.push(`${f}: ViciDesign at ${m[1]}`);
  }
  if (!pinned) out.push("no workflow checks out ViciDesign at the pin");
  return out;
};
const files = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => [f, readFileSync(path.join(dir, f), "utf8")]);
const planted = files.map(([f, s]) => [f, s.replaceAll(PIN, "20e47d7c0ffee0000000000000000000000000000".slice(0, 40))]);
if (!problems(planted).length) fail("control: a workflow at another commit was not caught");
const p = problems(files);
if (p.length) fail(p.join("; "));
console.log(`control caught; ${files.length} workflows, ViciDesign only at ${PIN.slice(0, 7)}`);
console.log("CI PIN OK");
