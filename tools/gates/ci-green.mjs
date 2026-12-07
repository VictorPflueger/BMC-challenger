// G17: every check on the pull request's head is green: the commit checked out here is the one on GitHub,
// it has at least one check run, and every check run and commit status on it completed successfully.
// Prints CI GREEN OK.
import { execFileSync } from "node:child_process";
import { ROOT, fail } from "./lib.mjs";

const REPO = process.env.CI_REPO || "VictorPflueger/BMC-challenger";
const sha = process.env.CI_SHA || execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
const api = (p) => {
  try {
    return JSON.parse(execFileSync("gh", ["api", p], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }));
  } catch (e) {
    return fail(`gh api ${p}: ${String(e.stderr || e.message).trim().split("\n")[0]}`);
  }
};
const runs = api(`repos/${REPO}/commits/${sha}/check-runs?per_page=100`).check_runs;
if (!runs.length) fail(`no check runs on ${sha.slice(0, 7)} (pushed?)`);
const open = runs.filter((r) => r.status !== "completed");
if (open.length) fail(`still running on ${sha.slice(0, 7)}: ${open.map((r) => r.name).join(", ")}`);
const bad = runs.filter((r) => !["success", "skipped", "neutral"].includes(r.conclusion));
if (bad.length) fail(`not green on ${sha.slice(0, 7)}: ${bad.map((r) => `${r.name} ${r.conclusion}`).join(", ")}`);
if (!runs.some((r) => r.conclusion === "success")) fail("no check run succeeded");
const status = api(`repos/${REPO}/commits/${sha}/status`);
if (status.total_count && status.state !== "success") fail(`commit status ${status.state}`);
console.log(`${runs.length} check runs on ${sha.slice(0, 7)}, all green`);
console.log("CI GREEN OK");
