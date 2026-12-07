// G11: history/screens-2.0.0 holds every step's first screen at 1920 x 1080, 1280 x 720 and 375 x 812,
// light and dark, in English and German (72 PNG files, each the size its name says). Prints SCREENS OK.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { ROOT, fail } from "./lib.mjs";

const dir = path.join(ROOT, "history", "screens-2.0.0");
if (!existsSync(dir)) fail("history/screens-2.0.0 is missing");
const files = readdirSync(dir).filter((f) => f.endsWith(".png"));
const want = [];
for (const step of ["1-start", "2-complete", "3-challenge", "4-assess", "5-adapt", "6-summary"])
  for (const size of ["1920x1080", "1280x720", "375x812"])
    for (const theme of ["light", "dark"]) for (const lang of ["en", "de"]) want.push(`${step}-${size}-${theme}-${lang}.png`);
const missing = want.filter((f) => !files.includes(f));
if (missing.length) fail(`missing: ${missing.join(", ")}`);
for (const f of want) {
  const b = readFileSync(path.join(dir, f));
  if (b.readUInt32BE(0) !== 0x89504e47) fail(`${f} is not a PNG`);
  const [w, h] = f.match(/(\d+)x(\d+)/).slice(1).map(Number);
  if (b.readUInt32BE(16) !== w || b.readUInt32BE(20) !== h) fail(`${f} is ${b.readUInt32BE(16)} x ${b.readUInt32BE(20)}`);
}
console.log(`${want.length} screenshots, each at its size`);
console.log("SCREENS OK");
