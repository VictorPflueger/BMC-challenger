// G1: the ViciDesign checkout the gates and the tests read is the pinned commit, and it says 2.0.0; vici/README.md
// and the tests workflow name the same commit. Prints VICI PIN OK.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, PIN, viciDir, fail } from "./lib.mjs";

const dir = viciDir();
if (!dir) fail("no ViciDesign checkout in VICI_DIR or next to the repository");
const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
const version = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")).version;
const readme = readFileSync(path.join(ROOT, "vici", "README.md"), "utf8");
const workflow = readFileSync(path.join(ROOT, ".github", "workflows", "tests.yml"), "utf8");
const problems = [];
if (head !== PIN) problems.push(`ViciDesign is at ${head}, not the pin ${PIN}`);
if (version !== "2.0.0") problems.push(`ViciDesign's package.json says ${version}, not 2.0.0`);
if (!readme.includes(PIN) || !/\bv2\.0\.0\b/.test(readme)) problems.push("vici/README.md does not name v2.0.0 and the pinned commit");
if (!workflow.includes(`ref: ${PIN}`)) problems.push("the tests workflow does not check ViciDesign out at the pin");
for (const p of problems) console.log(`FAIL  ${p}`);
if (problems.length) process.exit(1);
console.log(`ViciDesign ${version} at ${PIN}, named in vici/README.md and the tests workflow.`);
console.log("VICI PIN OK");
