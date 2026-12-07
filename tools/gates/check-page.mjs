// G3: Vici's check-page.mjs, from the pinned ViciDesign, on every HTML page of the tool (index.html is the
// only one), with js/lang.js alone allowed to keep the language choice. Each must end on PAGE OK.
// Prints ALL PAGES OK.
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";
import { ROOT, viciDir, fail } from "./lib.mjs";

const dir = viciDir();
if (!dir) fail("no ViciDesign checkout in VICI_DIR or next to the repository");
const script = path.join(dir, "integrations", "claude", "skills", "vici", "scripts", "check-page.mjs");
const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
if (!pages.length) fail("no HTML page at the repository's root");
let bad = 0;
for (const page of pages) {
  const r = spawnSync(process.execPath, [script, path.join(ROOT, page), "--storage-allow", "js/lang.js"], { cwd: ROOT, encoding: "utf8" });
  const out = `${r.stdout}${r.stderr}`;
  const ok = r.status === 0 && /^PAGE OK$/m.test(out);
  console.log(`${ok ? "PASS" : "FAIL"}  ${page}${ok ? ": PAGE OK" : `\n${out.split("\n").filter((l) => !l.startsWith("✓")).join("\n")}`}`);
  if (!ok) bad += 1;
}
if (bad) process.exit(1);
console.log("ALL PAGES OK");
