// Spot translations paired with the wrong English string: node i18n-align.mjs <out.json>...
// Flags values whose numbers differ from the key's numbers, or whose length is far off.
import fs from 'node:fs';

const nums = s => (s.replace(/<[^>]*>/g, '').match(/\d+(?:[.,]\d+)?/g) || []).sort().join(' ');
let total = 0, flagged = 0;
for (const f of process.argv.slice(2)) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const bad = [];
  for (const [k, v] of Object.entries(d)) {
    if (typeof v !== 'string' || v === '=') continue;
    total++;
    const plain = s => s.replace(/<[^>]*>/g, '').trim();
    const lk = plain(k).length, lv = plain(v).length;
    const numOff = nums(k) !== nums(v);
    const lenOff = lk > 40 && (lv < lk * 0.15 || lv > lk * 1.6);
    if (numOff || lenOff) bad.push([numOff ? 'numbers' : 'length', k.slice(0, 90), v.slice(0, 60)]);
  }
  flagged += bad.length;
  const share = bad.length / Math.max(1, Object.keys(d).length);
  console.log(`${f.split(/[\\/]/).pop()}: ${bad.length} flagged (${(share * 100).toFixed(1)}%)`);
  if (process.env.SHOW) for (const b of bad.slice(0, +process.env.SHOW)) console.log('   ', JSON.stringify(b));
}
console.log(`${flagged} of ${total} flagged`);
