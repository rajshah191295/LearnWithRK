// Spread the right answers of single-answer questions evenly over A–D in a JLPT Original course.
//   node scripts/jlpt_balance.mjs jlpt-original-n5 [--dry]
// The course engine does not shuffle options, so a writer's habit (always B…) would leak the answer.
// Skips: multi-answer questions, questions whose options are just 1-4 (numbered spoken replies), and any
// question whose explanation names an option by letter or number. Rewrites domainN.js / examN.js as
// formatted JSON under their original header comment; then re-run i18n-strings apply for the .ja.js copies.
import fs from 'node:fs';
import vm from 'node:vm';

const [slug, flag] = process.argv.slice(2);
if (!slug) { console.error('usage: node scripts/jlpt_balance.mjs <slug> [--dry]'); process.exit(1); }
const dry = flag === '--dry';
const dir = `courses/${slug}/data/`;

let seed = [...slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const NAMES_OPTION = /\b(option|answer|choice)\s*[A-D1-4]\b|\(\s*[A-D1-4]\s*\)|\b[A-D]\s+is\b|[1-4]番|「[1-4]」|^[A-D][.:]/i;

function balance(qs, label) {
  const ok = qs.filter(q => q.type === 'single' && q.options.length >= 4 &&
    !NAMES_OPTION.test(q.explanation || '') && !q.options.every(o => /^\s*[1-4]\s*$/.test(o)));
  // target positions: as even as possible, in random order
  const n = Math.min(...ok.map(q => q.options.length), 4);
  const targets = ok.map((_, i) => i % n).sort(() => rnd() - 0.5);
  ok.forEach((q, i) => {
    const from = q.answer[0], to = targets[i];
    if (from === to) return;
    const o = q.options.slice();
    [o[from], o[to]] = [o[to], o[from]];
    q.options = o; q.answer = [to];
  });
  const count = [0, 0, 0, 0, 0];
  qs.filter(q => q.type === 'single').forEach(q => count[q.answer[0]]++);
  console.log(`${slug} ${label.padEnd(8)} A–E ${count.join(' ')}  (moved among ${ok.length} of ${qs.length})`);
}

for (const f of fs.readdirSync(dir).filter(f => /^(domain|exam)\d+\.js$/.test(f))) {
  const src = fs.readFileSync(dir + f, 'utf8');
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(src, ctx);
  const D = ctx.window.COURSE_DATA;
  const head = src.slice(0, src.indexOf('window.COURSE_DATA'));
  let out;
  if (f.startsWith('domain')) {
    const d = Object.values(D.domains)[0];
    balance(d.quiz, d.id + ' quiz');
    out = head + 'window.COURSE_DATA = window.COURSE_DATA || {};\nwindow.COURSE_DATA.domains = window.COURSE_DATA.domains || {};\n' +
      'window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];\n\n' +
      `window.COURSE_DATA.domains[${JSON.stringify(d.id)}] = ${JSON.stringify(d, null, 2)};\n`;
  } else {
    const e = D.exams[0];
    balance(e.questions, e.id);
    out = head + 'window.COURSE_DATA = window.COURSE_DATA || {};\nwindow.COURSE_DATA.exams = window.COURSE_DATA.exams || [];\n' +
      `window.COURSE_DATA.exams.push(${JSON.stringify(e, null, 2)});\n`;
  }
  if (!dry) fs.writeFileSync(dir + f, out);
}
