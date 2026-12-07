// G7: each guide (English and German) opens on start (data-vc-guide-auto), has one table row per key
// figure (its name as on screen, what it measures, its value) and ends in a presenter's script of 3 to 7
// timed steps. Planted faults are caught first. Prints GUIDE CONTENT OK.
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, fail } from "./lib.mjs";

function problems(html) {
  const out = [];
  const kpis = [...html.matchAll(/<div class="vc-stat kpi"[^>]*data-vc-kpi="([^"]+)"[^>]*data-vc-kpi-de="([^"]+)"/g)].map((m) => ({ en: m[1], de: m[2] }));
  if (kpis.length < 2 || kpis.length > 4) out.push(`${kpis.length} key figures on the screen, not 2 to 4`);
  for (const [lang, id] of [["en", "guide-en"], ["de", "guide-de"]]) {
    const m = html.match(new RegExp(`<dialog[^>]*id="${id}"[^>]*>([\\s\\S]*?)</dialog>`));
    if (!m) { out.push(`${id} is missing`); continue; }
    const open = m[0].slice(0, m[0].indexOf(">") + 1);
    const body = m[1];
    if (!/data-vc-guide-auto/.test(open)) out.push(`${id} does not open on start`);
    for (const k of kpis) {
      const name = k[lang].replace(/'/g, "(?:'|&#39;|’)");
      const row = body.match(new RegExp(`<tr><th scope="row">${name}</th><td>([^<]{20,})</td><td class="vc-num">([\\s\\S]*?)</td></tr>`));
      if (!row) out.push(`${id}: no row for "${k[lang]}" with what it measures`);
      else if (!/\d/.test(row[2])) out.push(`${id}: the row for "${k[lang]}" has no value`);
    }
    const chapters = [...body.matchAll(/data-vc-chapter="([^"]+)"/g)].map((c) => c[1]);
    if (chapters.at(-1) !== "present") out.push(`${id} does not end in the presenter's script (last chapter "${chapters.at(-1)}")`);
    const last = body.slice(body.lastIndexOf('data-vc-chapter="'));
    const steps = [...last.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((s) => s[1]);
    if (steps.length < 3 || steps.length > 7) out.push(`${id}: the script has ${steps.length} steps, not 3 to 7`);
    const untimed = steps.filter((s) => !/<span class="vc-guide__time">\s*\d+(?:[.,]\d+)?\s*(?:min|s)\b/.test(s)).length;
    if (untimed) out.push(`${id}: ${untimed} script steps carry no time`);
  }
  return out;
}

const html = readFileSync(path.join(ROOT, "index.html"), "utf8");
// Controls: each planted fault must be caught.
const planted = {
  "a guide that waits to be opened": html.replace('id="guide-de" lang="de" aria-labelledby="guide-de-title" data-vc-guide data-vc-guide-auto', 'id="guide-de" lang="de" aria-labelledby="guide-de-title" data-vc-guide'),
  "a key figure without its row": html.replace(/<tr><th scope="row">Blocks under pressure<\/th>/, '<tr><th scope="row">Blocks</th>'),
  "a script step without a time": html.replace(/<span class="vc-guide__time">1 min<\/span><\/li>/, "</li>")
};
for (const [what, page] of Object.entries(planted)) {
  if (page === html) fail(`control could not be planted: ${what}`);
  if (!problems(page).length) fail(`control: ${what} was not caught`);
}
const p = problems(html);
if (p.length) fail(p.join("; "));
console.log("3 planted faults caught; both guides open on start, explain every key figure and end in a timed script");
console.log("GUIDE CONTENT OK");
