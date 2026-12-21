// Check translated chunk files: node i18n-check.mjs <in.json> <out.json>
// in.json:  { "English": null, ... }      out.json: { "English": "日本語" | "=", ... }
// Reports keys that are missing, empty, or whose HTML tags / <code> / leading-trailing
// whitespace / ${} placeholders do not match the English. Exit code 1 when anything is wrong.
import fs from 'node:fs';

const [inPath, outPath] = process.argv.slice(2);
const src = JSON.parse(fs.readFileSync(inPath, 'utf8'));
let out;
try { out = JSON.parse(fs.readFileSync(outPath, 'utf8')); }
catch (e) { console.log(`INVALID JSON: ${e.message}`); process.exit(1); }

const tags = s => (s.match(/<\/?[a-zA-Z][^>]*>/g) || []).map(t => t.replace(/\s+/g, ' ')).sort();
const codes = s => (s.match(/<code[^>]*>[\s\S]*?<\/code>/g) || []).sort();
const holes = s => (s.match(/\$\{[^}]*\}|\{\d+\}|%[sd]/g) || []).sort();
const lead = s => (s.match(/^\s*/)[0]);
const trail = s => (s.match(/\s*$/)[0]);
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

const problems = [];
for (const k of Object.keys(src)) {
  const v = out[k];
  if (typeof v !== 'string' || !v.length) { problems.push(['missing', k]); continue; }
  if (v === '=') continue;
  if (!eq(tags(k), tags(v))) problems.push(['html tags differ', k, v]);
  else if (!eq(codes(k), codes(v))) problems.push(['<code> text changed', k, v]);
  if (!eq(holes(k), holes(v))) problems.push(['placeholders differ', k, v]);
  if (lead(k) !== lead(v) || trail(k) !== trail(v)) problems.push(['leading/trailing spaces differ', k, v]);
}
const extra = Object.keys(out).filter(k => !(k in src));
if (extra.length) problems.push(['keys not in the input (key text must be copied exactly)', extra.slice(0, 5).join(' | ')]);

for (const p of problems.slice(0, 40)) console.log(p.map(x => JSON.stringify(x).slice(0, 220)).join('  →  '));
console.log(`${Object.keys(src).length} keys, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
