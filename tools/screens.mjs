// The pull request's screenshots: every step's first screen of the default company at 1920 x 1080,
// 1280 x 720 and 375 x 812, light and dark, in English and German, into history/screens-2.0.0 (72 files).
// NODE_PATH="$(npm root -g)" node tools/screens.mjs
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { APP_ROOT, launchBrowser, serveStatic, context, port } from "../tests/lib/harness.mjs";

const OUT = path.join(APP_ROOT, "history", "screens-2.0.0");
const SIZES = [[1920, 1080], [1280, 720], [375, 812]];
const STEPS = ["1-start", "2-complete", "3-challenge", "4-assess", "5-adapt", "6-summary"];
await mkdir(OUT, { recursive: true });
const server = await serveStatic(APP_ROOT, port(9800));
const browser = await launchBrowser();
try {
  for (const lang of ["en", "de"]) for (const theme of ["light", "dark"]) {
    for (const [width, height] of SIZES) {
      const { context: ctx } = await context(browser, { width, height, colorScheme: theme });
      await ctx.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked storage */ } }, theme);
      const page = await ctx.newPage();
      for (const [i, name] of STEPS.entries()) {
        await page.goto(`${server.base}index.html?guide=0&lang=${lang}&step=${i}`);
        await page.waitForSelector("html[data-boot=ready]");
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(OUT, `${name}-${width}x${height}-${theme}-${lang}.png`) });
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`72 screenshots in ${path.relative(APP_ROOT, OUT)}`);
