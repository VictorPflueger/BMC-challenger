// G18: GitHub Pages serves 2.0.0. main's js/config.js says 2.0.0, and the live-site workflow
// (tests/live_site.mjs: Pages serves exactly this commit's files and starts in both languages) passed on
// main's last commit. Asks GitHub through gh, since a sandbox may not reach github.io itself.
// Prints LIVE 2.0.0 OK.
import { execFileSync } from "node:child_process";
import { fail } from "./lib.mjs";

const REPO = process.env.LIVE_REPO || "VictorPflueger/BMC-challenger";
const api = (p) => {
  try {
    return JSON.parse(execFileSync("gh", ["api", p], { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] }));
  } catch (e) {
    return fail(`gh api ${p}: ${String(e.stderr || e.message).trim().split("\n")[0]}`);
  }
};
const head = api(`repos/${REPO}/branches/main`).commit.sha;
const config = Buffer.from(api(`repos/${REPO}/contents/js/config.js?ref=${head}`).content, "base64").toString("utf8");
if (!/version: "2\.0\.0"/.test(config)) fail(`main (${head.slice(0, 7)}) is not 2.0.0`);
const flows = api(`repos/${REPO}/actions/workflows`).workflows;
const flow = flows.find((w) => w.path === ".github/workflows/live-site.yml");
if (!flow) fail("no live-site workflow");
const runs = api(`repos/${REPO}/actions/workflows/${flow.id}/runs?head_sha=${head}&per_page=20`).workflow_runs;
const ok = runs.find((r) => r.status === "completed" && r.conclusion === "success");
if (!ok) fail(`no passed live-site run for ${head.slice(0, 7)} yet (${runs.map((r) => `${r.status}/${r.conclusion}`).join(", ") || "none"})`);
console.log(`main ${head.slice(0, 7)} is 2.0.0; live site run ${ok.id} passed`);
console.log("LIVE 2.0.0 OK");
