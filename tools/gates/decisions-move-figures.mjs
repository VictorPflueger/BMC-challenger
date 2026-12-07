// G8: every decision moves at least one key figure through Vici.figure(). At Adapt the person picks a
// response per issue and the decision bar's Apply decides: for each scenario, each issue and each of its
// responses, the run is opened at Adapt, that response picked, and Apply pressed. Each Apply must call
// Vici.figure() with the highlighter on at least one figure whose value changed; an issue's
// responses that all end alike are listed. A planted Apply that moves nothing is caught first.
// Prints DECISIONS MOVE FIGURES OK.
import { APP_ROOT, launchBrowser, serveStatic, port, context } from "../../tests/lib/harness.mjs";
import { fail } from "./lib.mjs";

const server = await serveStatic(APP_ROOT, port(9640));
const browser = await launchBrowser();
const problems = [];
let decisions = 0;
const same = [];
try {
  const { context: ctx } = await context(browser, { width: 1920, height: 1080 });
  const page = await ctx.newPage();
  const open = async (scenario) => {
    await page.goto(`${server.base}?guide=0&lang=en&scenario=${scenario}&step=4`);
    await page.waitForSelector('html[data-boot="ready"]');
    await page.evaluate(() => {
      window.__figure = [];
      const f = window.Vici.figure;
      window.Vici.figure = (el, value, opts) => { window.__figure.push({ id: el.id, value: String(value), mark: !!opts?.mark }); return f(el, value, opts); };
    });
  };
  const figures = () => page.evaluate(() => [...document.querySelectorAll("[data-vc-kpi] .vc-stat__value")].map((v) => [...v.childNodes].filter((n) => !n.classList?.contains("vc-stat__was")).map((n) => n.textContent).join("").trim()).join(" | "));
  // A response that turns an issue into an advantage leaves the loss and says the upside in the figure's note.
  const notes = () => page.evaluate(() => [...document.querySelectorAll("[data-vc-kpi] .kpi-note")].map((n) => n.textContent.trim()).join(" | "));
  const apply = async () => {
    const before = await figures();
    await page.evaluate(() => { window.__figure = []; });
    await page.click("#btn-cta");
    await page.waitForFunction(() => window.BMC.state.applied === true || window.BMC.state.step === 5, null, { timeout: 5000 });
    await page.waitForTimeout(100);
    return { before, after: await figures(), note: await notes(), calls: await page.evaluate(() => window.__figure) };
  };
  const moved = (r) => r.before !== r.after && r.calls.some((c) => c.mark);

  // Control: an Apply whose figures stay put, as a page that sets them without Vici.figure would show.
  await open("s1");
  await page.evaluate(() => { window.Vici.figure = () => {}; });
  const control = await apply();
  if (moved(control)) fail("control: an Apply that never reaches Vici.figure() was counted as moving a figure");

  for (const scenario of ["s1", "s2", "s3"]) {
    await open(scenario);
    const issues = await page.locator(".issue-tab").count();
    if (!issues) problems.push(`${scenario}: no issues at Adapt`);
    for (let i = 0; i < issues; i++) {
      await open(scenario);
      await page.locator(".issue-tab").nth(i).click();
      const options = await page.locator("input.option__radio").count();
      const seen = new Set();
      for (let j = 0; j < options; j++) {
        await open(scenario);
        await page.locator(".issue-tab").nth(i).click();
        await page.locator("input.option__radio").nth(j).check({ force: true });
        const r = await apply();
        decisions += 1;
        seen.add(`${r.after} / ${r.note}`);
        if (!moved(r)) problems.push(`${scenario} issue ${i + 1} response ${j + 1}: Apply left the figures at ${r.after}`);
      }
      // An issue with no euro range whose responses keep its band (S2's sixth) changes the canvas, not a figure.
      if (options > 1 && seen.size < 2) same.push(`${scenario} issue ${i + 1}`);
    }
  }
  await ctx.close();
} finally {
  await browser.close();
  await server.close();
}
if (problems.length) fail(problems.slice(0, 6).join("; "));
if (same.length) console.log(`responses that end alike (no euro range, band kept): ${same.join(", ")}`);
console.log(`control caught; ${decisions} decisions in three scenarios, each moved a figure through Vici.figure()`);
console.log("DECISIONS MOVE FIGURES OK");
