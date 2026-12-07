// Nothing moves on by itself (Vici 2.0, "Presenting step by step"; the project's no-auto-advance rule;
// history/GATES.md G5). Every step of a run is opened in English and in German, and of a live run
// before its agents start, each in its own tab, side by side; then the test waits 30 seconds by the real
// clock without any input, and checks that on every tab the step, the claim, the address and the key
// figures are as they were, no countdown or "playing" words show, no step's rail fills, and no Play, Pause
// or Replay control exists. Vici's autoAdvanceProblems() reads each page as rendered and every script of
// the page, and is first shown to catch a planted Play button and a planted countdown; a tab with a planted
// timer that presses the bar's action shows the comparison catches an auto-advance.
// Usage: node tests/idle.mjs          (IDLE_MS=30000 by default)
import path from "node:path";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { APP_ROOT, launchBrowser, serveStatic, port, context, NETWORK_NOISE, viciDir, exit } from "./lib/harness.mjs";

const IDLE_MS = Number(process.env.IDLE_MS || 30000);
const results = [];
const check = (ok, what, detail = "") => results.push({ ok: !!ok, what, detail });

const vdir = viciDir();
if (!vdir) { console.log("FAIL  no ViciDesign checkout in VICI_DIR or next to this repository: Vici's autoAdvanceProblems can't run"); exit(1); }
const { autoAdvanceProblems } = await import(pathToFileURL(path.join(vdir, "scripts", "lib", "advance.mjs")).href);
const strip = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");

// ---- the check catches what it must ------------------------------------------------------------------------
check(autoAdvanceProblems('<button type="button">Play</button>').length > 0, "control: Vici's autoAdvanceProblems catches a planted Play button");
check(autoAdvanceProblems('<script>const s = "Next in {s} s";</script>').length > 0 || autoAdvanceProblems('<p>Next in 10 s</p>').length > 0, "control: it catches a planted countdown");

// ---- the scripts: no walk is built -------------------------------------------------------------------------
const js = (dir) => readdirSync(path.join(APP_ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? js(path.join(dir, e.name)) : e.name.endsWith(".js") ? [path.join(dir, e.name)] : []));
const scripts = [...js("js"), ...js("data")];
const walk = scripts.flatMap((f) => autoAdvanceProblems(`<script>${strip(readFileSync(path.join(APP_ROOT, f), "utf8"))}</script>`).map((p) => `${f}: ${p}`));
check(!walk.length, `no script of the page builds a walk: ${scripts.length} files read`, walk.join("; "));
const app = strip(readFileSync(path.join(APP_ROOT, "js/app.js"), "utf8"));
const timers = [...app.matchAll(/set(?:Timeout|Interval)\(([\s\S]{0,160})/g)].map((m) => m[1]);
check(timers.every((body) => !/\bgo\(|on\.bar\(|\.click\(\)|begin\(/.test(body)), `no timer in the presenter moves a step or presses a button (${timers.length} timers read)`, timers.join(" | "));

// ---- the page: 30 seconds without input on every step ------------------------------------------------------
const server = await serveStatic(APP_ROOT, port(9460));
const browser = await launchBrowser();
try {
  const { context: ctx, outside } = await context(browser);
  const errors = [];
  const tabs = [];
  const open = async (label, query, prepare) => {
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`${label}: ${e.message || e}`));
    page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(`${label}: ${m.text()}`); });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${server.base}?${query}`);
    await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
    if (prepare) await prepare(page);
    tabs.push({ label, page });
  };
  for (const lang of ["en", "de"]) {
    for (let step = 0; step <= 5; step++) await open(`${lang} step ${step + 1}`, `scenario=s1&lang=${lang}&guide=0${step ? `&step=${step}` : ""}`);
    // A live run, before its agents start: the form waits for the person.
    await open(`${lang} live start`, `lang=${lang}&guide=0`, async (page) => { await page.click("#live"); await page.waitForFunction(() => window.BMC.state.mode === "live"); });
  }
  // Control: a tab where a planted timer presses the bar's action once, as an auto-advance would.
  await open("control", "scenario=s1&lang=en&guide=0&step=1", async (page) => { await page.evaluate(() => setTimeout(() => document.getElementById("btn-cta").click(), 500)); });
  // The guide, open by itself on a first visit, waits too: its chapters move only by Next.
  await open("guide", "scenario=s1&lang=en", async (page) => { await page.waitForSelector("#guide-en[open]", { timeout: 10000 }); });

  const snap = (page) => page.evaluate(() => ({
    step: window.BMC.state.step,
    reached: window.BMC.state.reached,
    mode: window.BMC.state.mode,
    claim: document.getElementById("step-title").textContent,
    url: location.search,
    figures: [...document.querySelectorAll("[data-vc-kpi] .vc-stat__value")].map((el) => el.textContent).join(" | "),
    chapter: document.querySelector("dialog.vc-guide[open] .vc-guide__chapter:not([hidden])")?.dataset.vcChapter || "",
    fills: [...document.querySelectorAll("#steps .vc-step")].map((li) => getComputedStyle(li).getPropertyValue("--vc-step-fill").trim()).filter((v) => v && Number(v) > 0).length,
    text: document.body.innerText
  }));
  const before = await Promise.all(tabs.map((t) => snap(t.page)));
  await new Promise((r) => setTimeout(r, IDLE_MS));
  const after = await Promise.all(tabs.map((t) => snap(t.page)));
  tabs.forEach((t, i) => {
    const a = before[i];
    const b = after[i];
    const same = a.step === b.step && a.reached === b.reached && a.mode === b.mode && a.claim === b.claim && a.url === b.url && a.figures === b.figures && a.chapter === b.chapter;
    if (t.label === "control") { check(!same, "control: the comparison catches a planted timer that presses the bar's action", `${JSON.stringify({ ...a, text: undefined })} → ${JSON.stringify({ ...b, text: undefined })}`); return; }
    check(same, `${t.label}: after ${IDLE_MS / 1000} s without input the step, the claim, the address and the key figures are as they were${a.chapter ? `, the guide still on "${a.chapter}"` : ""}`, `${JSON.stringify({ ...a, text: undefined })} → ${JSON.stringify({ ...b, text: undefined })}`);
    const countdown = /\b(?:in|In)\s\d+\s?s\b|Plays on|Weiter in \d|Spielt ab|Playing|plays by itself|läuft von selbst/.exec(b.text);
    check(!countdown && !b.fills, `${t.label}: no countdown, no "playing" words and no filling rail show`, countdown ? countdown[0] : `${b.fills} filling`);
  });
  for (const t of tabs.filter((x) => x.label !== "control")) {
    const html = await t.page.content();
    const p = autoAdvanceProblems(strip(html));
    const play = await t.page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => /^(play|pause|replay|abspielen|pause|noch einmal)$/i.test(b.textContent.trim()) || b.id === "play").length);
    check(!p.length && !play, `${t.label}: the page as rendered has no Play, Pause or Replay control and Vici's autoAdvanceProblems finds nothing`, p.join("; "));
  }
  check(!outside.length && !errors.length, "no request left the site and nothing failed", [...outside, ...errors].slice(0, 3).join(" | "));
  await ctx.close();
} finally {
  await browser.close();
  await server.close();
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.what}${!r.ok && r.detail ? `\n      ${r.detail}` : ""}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} idle checks passed.`);
if (!failed && IDLE_MS >= 30000) console.log("IDLE OK");
exit(failed ? 1 : 0);
