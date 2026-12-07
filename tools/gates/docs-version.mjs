// G10: README, DESIGN.md, both demo scripts, the page and js/config.js say version 2.0.0, none says an
// older version is current, and no document offers a Play control. Prints DOCS 2.0.0 OK.
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, fail } from "./lib.mjs";

const read = (f) => readFileSync(path.join(ROOT, f), "utf8");
for (const f of ["README.md", "DESIGN.md", "DEMO_SCRIPT.md", "DEMO_SCRIPT.de.md", "index.html", "js/config.js"]) {
  const s = read(f);
  if (!/\b2\.0\.0\b/.test(s)) fail(`${f} does not say 2.0.0`);
  if (/[Vv]ersion 1\.\d+\.\d+/.test(s)) fail(`${f} still names a 1.x version as its own`);
}
if (!/version: "2\.0\.0"/.test(read("js/config.js"))) fail("js/config.js version is not 2.0.0");
// A Play control or its Space key, offered as something to press. DESIGN.md's history line says it went.
const offers = /\b(?:press|click|use) (?:the )?Play\b|\bPlay button\b|\bSpace (?:key )?(?:plays|starts)|Leertaste|Wiedergabe-Taste/;
for (const f of ["README.md", "DEMO_SCRIPT.md", "DEMO_SCRIPT.de.md", "index.html"]) {
  if (offers.test(read(f))) fail(`${f} still offers Play`);
}
if (/id="play"/.test(read("index.html"))) fail("index.html still has #play");
console.log("DOCS 2.0.0 OK");
