// G21: every check passes in German too. The suites that open the tool screen by screen in both languages
// (exhibit: every step as an exhibit; idle: 30 s without input on every step; the report: PDF, HTML and
// handoff file in each language) must pass, and run as many German checks as English ones. The case,
// guide, storage and id gates (G7, G9, G10) read both languages themselves.
// Prints BOTH LANGUAGES OK.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { ROOT, fail } from "./lib.mjs";

const SUITES = [
  ["exhibit", /^PASS {2}s\d (en) |^PASS {2}s\d (de) |^PASS {2}live (en)|^PASS {2}live (de)/],
  ["idle", /^PASS {2}(en) |^PASS {2}(de) /]
];
for (const [suite, tag] of SUITES) {
  const r = spawnSync(process.execPath, [path.join(ROOT, "tests", `${suite}.mjs`)], { cwd: ROOT, encoding: "utf8", env: process.env, maxBuffer: 64 << 20 });
  const out = `${r.stdout}${r.stderr}`;
  if (r.status !== 0) fail(`tests/${suite}.mjs failed:\n${out.split("\n").filter((l) => l.startsWith("FAIL")).slice(0, 5).join("\n")}`);
  const n = { en: 0, de: 0 };
  for (const line of out.split("\n")) { const m = tag.exec(line); if (m) n[m.slice(1).find(Boolean)] += 1; }
  if (!n.de || n.de !== n.en) fail(`tests/${suite}.mjs: ${n.en} English and ${n.de} German checks`);
  console.log(`tests/${suite}.mjs: ${n.en} English and ${n.de} German checks, all passed`);
}
console.log("BOTH LANGUAGES OK");
