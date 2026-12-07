// The screen is an exhibit (Vici 2.0, "Build a page"; history/GATES.md G6). Every step of each
// scenario, in English and in German, and the first screen of a live run, is rendered at 1280 × 720 and
// read as it stands:
//   band      the merlot band holds the tool's name, SIMULATION or LIVE and the stepper with the six steps;
//   claim     one h1.vc-claim, and the figure it rests on under the highlighter (a <mark> with a digit);
//   figures   two to four key figures ([data-vc-kpi]) at the top right, beside the claim, above the exhibits;
//   exhibits  two numbered exhibits, "<step>.1" and "<step>.2", each a <figure> with its caption and a source
//             line that says something, as Vici's exhibitProblems() and countProblems() read the page;
//   decision  one decision bar (.vc-turn) under the exhibits, in view, with one primary action at most;
//   byline    the byline in the screen's foot, after everything else.
// Vici's two checks are first shown to catch a planted figure without a source and a planted count that
// opens nothing. Prints EXHIBIT OK.
// Usage: node tests/exhibit.mjs
import path from "node:path";
import { pathToFileURL } from "node:url";
import { APP_ROOT, launchBrowser, serveStatic, port, context, NETWORK_NOISE, viciDir, exit } from "./lib/harness.mjs";

const results = [];
const check = (ok, what, detail = "") => results.push({ ok: !!ok, what, detail });

const vdir = viciDir();
if (!vdir) { console.log("FAIL  no ViciDesign checkout in VICI_DIR or next to this repository: Vici's exhibit checks can't run"); exit(1); }
const { exhibitProblems } = await import(pathToFileURL(path.join(vdir, "scripts", "lib", "exhibit.mjs")).href);
const { countProblems } = await import(pathToFileURL(path.join(vdir, "scripts", "lib", "counts.mjs")).href);

// ---- the checks can fail -------------------------------------------------------------------------------
check(exhibitProblems('<figure class="vc-exhibit"><figcaption><span class="vc-exhibit__no">Exhibit 1.1</span> A</figcaption><p>x</p></figure>').length > 0, "control: Vici's exhibitProblems catches an exhibit without a source line");
check(exhibitProblems('<div class="vc-exhibit"><p class="vc-exhibit__source">S</p></div>').length > 0, "control: and one that is no figure, without a number");
check(countProblems('<span class="vc-count">3</span>').length > 0, "control: Vici's countProblems catches a count that opens nothing");

const STEPS = ["start", "complete", "challenge", "assess", "adapt", "summary"];
const server = await serveStatic(APP_ROOT, port(9480));
const browser = await launchBrowser();
try {
  const { context: ctx, outside } = await context(browser);
  const errors = [];
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });

  /** The screen as it stands: the facts the rule needs, read in the page. */
  const read = () => page.evaluate(() => {
    const box = (el) => el && el.getBoundingClientRect();
    const shows = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    const band = document.querySelector("header.vc-header");
    const claims = [...document.querySelectorAll("h1")];
    const claim = document.querySelector("h1.vc-claim");
    const mark = claim?.querySelector("mark");
    const figs = [...document.querySelectorAll(".vc-screen__head [data-vc-kpi]")].filter(shows);
    const body = document.querySelector(".vc-screen__body");
    const bar = document.querySelector(".vc-turn");
    const primaries = bar ? [...bar.querySelectorAll("button.vc-button")].filter((b) => shows(b) && !/vc-button--(secondary|ghost)/.test(b.className)) : [];
    const foot = document.querySelector(".vc-screen__foot");
    const main = document.querySelector("main.vc-screen__main");
    return {
      html: document.documentElement.outerHTML,
      width: document.documentElement.clientWidth,
      height: innerHeight,
      band: { name: !!band?.querySelector(".brand-name")?.textContent.trim(), mode: band?.querySelector("#mode-text")?.textContent.trim(), steps: [...(band?.querySelectorAll(".vc-stepper .vc-step") || [])].map((li) => li.dataset.step) },
      claims: claims.length,
      claim: claim?.textContent.trim(), mark: mark?.textContent.trim() || "",
      figures: figs.map((f) => ({ name: f.dataset.vcKpi, right: box(f).right, left: box(f).left, top: box(f).top })),
      claimRight: box(claim)?.right ?? 0,
      bodyTop: box(body)?.top ?? 0,
      exhibits: [...document.querySelectorAll(".vc-screen__body figure.vc-exhibit")].filter(shows).map((f) => ({ no: f.querySelector(".vc-exhibit__no")?.textContent.trim(), source: f.querySelector(".vc-exhibit__source")?.textContent.trim() })),
      bar: bar ? { shown: shows(bar), top: box(bar).top, bottom: box(bar).bottom, afterBody: !!body && (body.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING) > 0, primaries: primaries.map((b) => b.textContent.trim()) } : null,
      foot: { byline: !!foot?.querySelector(".vc-byline"), last: !!foot && !!main && (main.compareDocumentPosition(foot) & Node.DOCUMENT_POSITION_FOLLOWING) > 0 && !foot.nextElementSibling?.matches(":not(script):not(#boot):not(dialog)") }
    };
  });

  const verify = (at, s, n, mode) => {
    check(s.band.name && s.band.mode === mode && s.band.steps.join() === STEPS.join(), `${at}: the band holds the name, ${mode} and the six steps`, JSON.stringify(s.band));
    check(s.claims === 1 && !!s.claim && /\d/.test(s.mark) && s.claim.includes(s.mark), `${at}: one claim, its figure "${s.mark}" under the highlighter`, s.claim);
    const f = s.figures;
    check(f.length >= 2 && f.length <= 4 && Math.max(...f.map((x) => x.right)) >= s.width - 48 && Math.min(...f.map((x) => x.left)) >= s.claimRight && Math.max(...f.map((x) => x.top)) < s.bodyTop,
      `${at}: ${f.length} key figures at the top right, beside the claim and above the exhibits (${f.map((x) => x.name).join(", ")})`, JSON.stringify(f));
    const nos = s.exhibits.map((e) => (e.no.match(/\d+\.\d+/) || [""])[0]);
    check(s.exhibits.length === 2 && nos.join() === `${n}.1,${n}.2` && s.exhibits.every((e) => e.source && e.source.length > 10), `${at}: exhibits ${nos.join(" and ")}, each with its source line`, JSON.stringify(s.exhibits));
    const ep = exhibitProblems(s.html);
    const cp = countProblems(s.html);
    check(!ep.length && !cp.length, `${at}: Vici's exhibitProblems and countProblems find nothing`, [...ep, ...cp].join("; "));
    check(s.bar && s.bar.shown && s.bar.afterBody && s.bar.bottom <= s.height + 0.5 && s.bar.primaries.length <= 1, `${at}: the decision bar stands under the exhibits, in view, with ${s.bar?.primaries.length ?? 0} primary action (${s.bar?.primaries.join(", ") || "none"})`, JSON.stringify(s.bar));
    check(s.foot.byline && s.foot.last, `${at}: the byline closes the screen, in its foot`, JSON.stringify(s.foot));
  };

  for (const sc of ["s1", "s2", "s3"]) for (const lang of ["en", "de"]) for (let step = 0; step < STEPS.length; step++) {
    if (sc !== "s1" && step % 2) continue; // s1 at every step; the others at Start, Challenge and Adapt
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${server.base}?scenario=${sc}&lang=${lang}&guide=0${step ? `&step=${step}` : ""}`);
    await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
    await page.waitForSelector("#boot", { state: "detached", timeout: 5000 }).catch(() => {});
    verify(`${sc} ${lang} ${STEPS[step]}`, await read(), step + 1, lang === "de" ? "SIMULATION" : "SIMULATION");
  }
  for (const lang of ["en", "de"]) {
    await page.goto(`${server.base}?lang=${lang}&guide=0`);
    await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
    await page.click("#live");
    await page.waitForFunction(() => window.BMC.state.mode === "live");
    verify(`live ${lang} start`, await read(), 1, "LIVE");
  }
  check(!errors.length && !outside.length, "no page error, console error or foreign host", [...errors, ...outside].join("; "));
} finally {
  await browser.close();
  await server.close();
}

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.what}${!r.ok && r.detail ? `\n      ${r.detail.slice(0, 600)}` : ""}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} exhibit checks passed.`);
if (!failed) console.log("EXHIBIT OK");
exit(failed ? 1 : 0);
