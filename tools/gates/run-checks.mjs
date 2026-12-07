// G10: Vici's storedKeyProblems() and recordIdProblems() over a full simulated run in a fresh browser.
// Each scenario runs from Start to Summary in English and German by the bar's own action; every screen's
// text is read for the ids the run's data carries (item ids such as "value-2", benchmark ids such as
// "general.ebit_margin"; bare block names are words and stay out), and at the end the browser's storage
// may hold only what Vici allows the prefix "bmc". A planted id and a planted key are caught first.
// Prints RUN CHECKS OK.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { APP_ROOT, launchBrowser, serveStatic, port, context } from "../../tests/lib/harness.mjs";
import { viciDir, fail } from "./lib.mjs";

const vdir = viciDir();
if (!vdir) fail("no ViciDesign checkout in VICI_DIR or next to the repository");
const { storedKeyProblems } = await import(pathToFileURL(path.join(vdir, "scripts", "lib", "storage.mjs")).href);
const { recordIdProblems } = await import(pathToFileURL(path.join(vdir, "scripts", "lib", "ids.mjs")).href);
globalThis.bmcLang = globalThis.bmcLang || { stored: () => null, store: () => {} };
const { SCENARIOS } = await import(pathToFileURL(path.join(APP_ROOT, "data", "scenarios", "index.js")).href);
const { localise, buildRun, recordedChoices } = await import(pathToFileURL(path.join(APP_ROOT, "js", "run.js")).href);
const BLOCKS = new Set(["partners", "activities", "resources", "value", "relationships", "channels", "segments", "costs", "revenue"]);
const ids = new Set();
for (const s of SCENARIOS) for (const lang of ["en", "de"]) {
  const sc = localise(s, lang);
  JSON.stringify(buildRun(sc, recordedChoices(sc)), (k, v) => { if (k === "id" && typeof v === "string" && !BLOCKS.has(v)) ids.add(v); return v instanceof Map ? Object.fromEntries(v) : v instanceof Set ? [...v] : v; });
}

const server = await serveStatic(APP_ROOT, port(9700));
const browser = await launchBrowser();
const problems = [];
let screens = 0;
const storage = (page) => page.evaluate(async () => ({
  local: Object.keys(localStorage), session: Object.keys(sessionStorage),
  databases: (await indexedDB.databases?.() || []).map((d) => d.name), caches: await caches.keys(), cookie: document.cookie
}));
try {
  // Controls, in a browser of their own.
  {
    const { context: ctx } = await context(browser);
    const page = await ctx.newPage();
    await page.goto(`${server.base}?guide=0&scenario=s1`);
    await page.waitForSelector('html[data-boot="ready"]');
    await page.evaluate(() => localStorage.setItem("bmc.apiKey", "sk-ant-planted"));
    if (!storedKeyProblems(await storage(page), { prefix: "bmc" }).length) fail("control: a planted key in local storage was not caught");
    const html = (await page.content()).replace("</h1>", ` ${[...ids][0]}</h1>`);
    if (!recordIdProblems(html, ids).length) fail(`control: a planted id (${[...ids][0]}) on the screen was not caught`);
    await ctx.close();
  }
  for (const lang of ["en", "de"]) {
    // A fresh browser per language: what is left at the end is what the runs left.
    const { context: ctx } = await context(browser);
    const page = await ctx.newPage();
    for (const s of SCENARIOS) {
      await page.goto(`${server.base}?scenario=${s.id}&lang=${lang}`);
      await page.waitForSelector('html[data-boot="ready"]');
      // The guide opens on a first visit; Escape closes it as a person would.
      if (await page.locator("dialog.vc-guide[open]").count()) { await page.keyboard.press("Escape"); await page.waitForTimeout(200); }
      for (let guard = 0; guard < 12; guard++) {
        const p = recordIdProblems(await page.content(), ids);
        screens += 1;
        const step = await page.evaluate(() => window.BMC.state.step);
        if (p.length) problems.push(`${s.id} ${lang} step ${step + 1}: ${p.join("; ")}`);
        if (step === 5) break;
        await page.click("#btn-cta");
        await page.waitForTimeout(250);
      }
      if ((await page.evaluate(() => window.BMC.state.step)) !== 5) problems.push(`${s.id} ${lang}: the bar did not lead to Summary`);
    }
    const left = storedKeyProblems(await storage(page), { prefix: "bmc" });
    if (left.length) problems.push(`${lang}: ${left.join("; ")}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  await server.close();
}
if (problems.length) fail(problems.slice(0, 6).join(" | "));
console.log(`controls caught; ${screens} screens of six runs read for ${ids.size} ids, storage as Vici allows`);
console.log("RUN CHECKS OK");
