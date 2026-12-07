// The presenter's controls (Vici's "Presenting step by step"; formerly tests/play.mjs, whose Play walk
// Vici 2.0 removes: nothing moves on by itself, and tests/idle.mjs proves it on every step). The run waits
// at Start until the person starts it, at Complete for the review and at Adapt for the decision; the bar's
// action, the steps in the band, the arrow keys and PageUp or PageDown move a step; Space no longer plays;
// ?scenario=s2&step=4 opens the run at that step with the recorded choices; the address follows the
// presenter; each step change moves the focus to the step's claim.
// Usage: node tests/steps.mjs
import { APP_ROOT, launchBrowser, serveStatic, port, context, NETWORK_NOISE, exit } from "./lib/harness.mjs";

const results = [];
const check = (ok, what, detail = "") => results.push({ ok: !!ok, what, detail });

const server = await serveStatic(APP_ROOT, port(9420));
const browser = await launchBrowser();
try {
  const { context: ctx, outside } = await context(browser);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
  await page.goto(`${server.base}?scenario=s1&lang=en&guide=0`);
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  const state = () => page.evaluate(() => ({ step: window.BMC.state.step, reached: window.BMC.state.reached, url: location.search, focus: document.activeElement?.id || document.activeElement?.tagName }));

  // ---- the run waits where the person acts, and moves only when pressed ------------------------------------
  let s = await state();
  check(s.step === 0 && s.reached === 0, "the run waits at Start until the person starts it");
  check(!(await page.$("#play")) && !("playing" in (await page.evaluate(() => window.BMC))), "there is no Play control and the presenter keeps no playing state");
  await page.click("#btn-cta");
  s = await state();
  check(s.step === 1 && s.reached === 1 && s.focus === "step-title", `Start begins the run: the agents complete the canvas and the run waits at Complete for the review, the focus on its claim (${JSON.stringify(s)})`);
  await page.click("#btn-cta");
  s = await state();
  check(s.step === 2 && s.focus === "step-title" && /step=2/.test(s.url), `the review done, Challenge shows, the focus on its claim (${s.url})`);
  const next = await page.textContent("#btn-cta");
  check(/^Next: /.test(next.trim()), `the bar's action names the next step ("${next.trim()}")`);
  await page.click("#btn-cta");
  s = await state();
  check(s.step === 3 && s.focus === "step-title", "the bar's action moves to Assess");

  // ---- the keys -----------------------------------------------------------------------------------------
  await page.locator("#step-title").focus();
  await page.keyboard.press("Space");
  check((await state()).step === 3, "Space moves nothing: there is nothing to play");
  await page.keyboard.press("ArrowLeft");
  s = await state();
  check(s.step === 2 && s.focus === "step-title" && /step=2/.test(s.url), `the left arrow goes back a step, moves the focus to the claim and the address follows (${s.url})`);
  await page.keyboard.press("PageDown");
  s = await state();
  check(s.step === 3 && s.focus === "step-title" && /step=3/.test(s.url), "PageDown goes forward a step, the focus on its claim");
  await page.keyboard.press("PageUp");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  s = await state();
  check(s.step === 4, "PageUp and the right arrow move back and forward");
  await page.keyboard.press("ArrowRight");
  check((await state()).step === 4, "the keys don't pass the decision at Adapt");
  // A step in the band opens by a click.
  await page.click('#steps .vc-step[data-step="complete"] .vc-step__button');
  s = await state();
  check(s.step === 1 && s.focus === "step-title", "a step in the band opens by a click, the focus on its claim");
  await page.click('#steps .vc-step[data-step="adapt"] .vc-step__button');
  await page.click("#btn-cta");
  await page.click("#btn-cta");
  s = await state();
  check(s.step === 5 && s.focus === "step-title" && /step=5/.test(s.url), `after the decision the bar's action leads to the summary, the focus on its claim (${s.url})`);
  await page.click("#btn-second");
  s = await state();
  check(s.step === 0 && s.reached === 0, "on the summary Try another company goes back to Start, nothing run");

  // ---- a link to a later step ---------------------------------------------------------------------------
  const p2 = await ctx.newPage();
  await p2.goto(`${server.base}?scenario=s2&step=4&lang=en&guide=0`);
  await p2.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  const linked = await p2.evaluate(() => ({ step: window.BMC.state.step, reached: window.BMC.state.reached, applied: window.BMC.state.applied, id: window.BMC.state.scenarioId, title: document.getElementById("step-title").textContent }));
  check(linked.id === "s2" && linked.step === 4 && linked.reached === 4 && !linked.applied && /6 issues/.test(linked.title), `?scenario=s2&step=4 opens the run at Adapt with the recorded choices ("${linked.title}")`);
  await p2.goto(`${server.base}?scenario=s3&step=5&lang=de&guide=0`);
  await p2.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  const end = await p2.evaluate(() => ({ step: window.BMC.state.step, applied: window.BMC.state.applied, url: location.search }));
  check(end.step === 5 && end.applied && /lang=de/.test(end.url) && /scenario=s3/.test(end.url), `?scenario=s3&step=5 opens the summary with the recorded decision applied, the language kept (${end.url})`);
  check(!outside.length && !errors.length, "no request left the site and nothing failed", [...outside, ...errors].slice(0, 3).join(" | "));
  await ctx.close();
} finally {
  await browser.close();
  await server.close();
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.what}${!r.ok && r.detail ? `\n      ${r.detail}` : ""}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} step checks passed.`);
if (!failed) console.log("STEPS OK");
exit(failed ? 1 : 0);
