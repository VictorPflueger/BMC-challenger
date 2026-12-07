// The page icon: a prototype's mark is the icon its card shows on Victor's website, a Vici icon (layout
// here, not renamed). Vici 2.0 has no hexagon cells: the favicon sets the icon on Vici's square merlot
// app tile, and the page shows the bare icon.
//   favicon   favicon.svg is exactly that tile drawn for small sizes (byte for byte);
//   page      the band and the loading screen show the icon with Vici's classes (the loading
//             screen's at vc-icon--xl), and the former logo and cells are gone;
//   website   when a checkout of the website (VictorPflueger/VIP) sits next to this repository, its
//             data/prototypes.js still gives this prototype the same icon and kind. Without one,
//             that part is skipped and says so. If the card changes, the page icon changes with it.
//             A prototype before its 1.0.0 may have no card yet: that is skipped and said too, and
//             from 1.0.0 on (APP.version in js/config.js) the card is required.
// The same file in all four prototypes but for that last rule, which the sisters (all past 1.0.0) never
// meet; the values are in tests/lib/prototype.mjs.
// Usage: node tests/page-icon.mjs
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT } from "./lib/harness.mjs";
import { NAME, PAGE_ICON } from "./lib/prototype.mjs";

const results = [];
const check = (ok, what) => results.push([ok, what]);
const read = (f) => readFileSync(path.join(APP_ROOT, f), "utf8");

// favicon.svg, byte for byte.
const favicon = read("favicon.svg");
check(favicon === PAGE_ICON.favicon, `favicon.svg is exactly the ${PAGE_ICON.tone} tile with the ${PAGE_ICON.icon} icon${favicon === PAGE_ICON.favicon ? "" : ` (${favicon.length} bytes, expected ${PAGE_ICON.favicon.length})`}`);
const html = read("index.html");
check(/<link rel="icon" href="favicon\.svg" type="image\/svg\+xml">/.test(html), "index.html names favicon.svg as the page's icon");

/** The bare Vici icons in a stretch of markup: [{ classes, icon, hidden }]. */
function icons(markup) {
  const out = [];
  for (const m of markup.matchAll(/<span\b([^>]*\bclass="vc-icon [^"]*"[^>]*)><\/span>/g)) {
    const attrs = m[1];
    const classes = ((attrs.match(/\bclass="([^"]*)"/) || [])[1] || "").split(/\s+/).filter(Boolean);
    const icon = (classes.find((c) => /^vc-icon--[a-z0-9-]+$/.test(c) && !/^vc-icon--(xs|sm|md|lg|xl)$/.test(c)) || "").slice(9);
    out.push({ classes, icon, hidden: /\baria-hidden="true"/.test(attrs) });
  }
  return out;
}
const section = (re) => (html.match(re) || [])[0] || "";
const brand = section(/<span class="vc-header__brand[^"]*">[\s\S]*?<\/span><\/span>/);
const boot = section(/<div id="boot"[\s\S]*?<\/noscript>/);
const bootBrand = section(/<p class="boot-brand">[\s\S]*?<\/p>/);
const want = (c, extra = []) => c.icon === PAGE_ICON.icon && c.hidden && c.classes.every((x) => ["vc-icon", `vc-icon--${PAGE_ICON.icon}`, ...extra].includes(x)) && extra.every((x) => c.classes.includes(x));
const inBand = icons(brand);
check(inBand.length === 1 && want(inBand[0]), `the band's brand shows the icon: vc-icon vc-icon--${PAGE_ICON.icon}, hidden from screen readers (${JSON.stringify(inBand)})`);
check(/class="brand-name">[^<]+</.test(brand) && brand.includes(NAME), `the band keeps the name "${NAME}" beside the icon`);
const inBoot = icons(bootBrand);
check(boot.includes(bootBrand) && inBoot.length === 1 && want(inBoot[0], ["vc-icon--xl"]), `the loading screen shows the icon at vc-icon--xl next to the name (${JSON.stringify(inBoot)})`);
check(!/class="brand-mark"|vc-cell/.test(html), "the former logo (brand-mark) and the 1.x hexagon cells are gone from the page");
check(/fill="#250010"/.test(favicon) && !/<polygon/.test(favicon), "favicon.svg is the square merlot tile, no hexagon");

// The website's card, when its checkout sits next to this repository.
const site = ["VIP", "vip"].map((d) => path.resolve(APP_ROOT, "..", d, "data", "prototypes.js")).find((f) => existsSync(f));
let skipped = null;
if (site) {
  const context = { window: {} };
  vm.runInNewContext(readFileSync(site, "utf8"), context, { filename: site });
  const card = (context.window.PROTOTYPES || []).find((p) => p.name === NAME);
  const kind = (card?.kind || "prototype").trim().toLowerCase();
  const version = (/version:\s*"(\d+)\.\d+\.\d+"/.exec(read("js/config.js")) || [])[1];
  if (!card && version !== undefined && Number(version) < 1) {
    skipped = `the website has no card for ${NAME} yet; this is version ${version}.x, and the card is required from 1.0.0`;
  } else {
    check(!!card, `the website lists ${NAME} (${path.relative(APP_ROOT, site)})`);
    check(card?.icon === PAGE_ICON.icon, `the website's card shows the icon "${PAGE_ICON.icon}" (it shows "${card?.icon}")`);
    check(kind === PAGE_ICON.kind, `the website's card is a ${PAGE_ICON.kind} (it is a ${kind})`);
  }
} else {
  skipped = "no checkout of the website (VIP) next to this repository: its card was not compared";
}

for (const [ok, what] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
if (skipped) console.log(`SKIP  ${skipped}`);
const failed = results.filter(([ok]) => !ok).length;
if (failed) {
  console.error(`\n${failed} page-icon check(s) failed.`);
  process.exit(1);
}
console.log(`\nThe page icon matches ${NAME}'s card${skipped ? " (the website itself not compared)" : " on the website"}.`);
console.log("PAGE ICON OK");
