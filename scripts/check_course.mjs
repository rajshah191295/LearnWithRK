// Check an exam-prep course's data (courses/<slug>/data/*.js), the way llcheck.sh checks a track.
//   node scripts/check_course.mjs <slug> [--ja]     --ja checks the .ja.js copies instead
// Loads the data scripts listed in courses/<slug>/index.html in order, then checks structure, question
// answers, ids, skills, links to lessons, and that no FILL-IN is left. Exit code 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
const ja = process.argv.includes('--ja');
if (!slug) { console.error('usage: node scripts/check_course.mjs <slug> [--ja]'); process.exit(2); }
const dir = path.join(ROOT, 'courses', slug);
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const files = [...html.matchAll(/(?:<script src="|RK\.load\(")(data\/[^"]+\.js)"/g)].map(m => m[1]);
const problems = [];
const bad = m => problems.push(m);
if (!files.length) bad('index.html lists no data/*.js scripts');

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of files) {
  const p = path.join(dir, ja ? f.replace(/\.js$/, '.ja.js') : f);
  if (!fs.existsSync(p)) { bad(`missing ${path.relative(ROOT, p)}`); continue; }
  const src = fs.readFileSync(p, 'utf8');
  const n = (src.match(/FILL-IN/g) || []).length;
  if (n) bad(`${f}: ${n} FILL-IN left`);
  try { vm.runInContext(src, ctx, { filename: f }); } catch (e) { bad(`${f}: ${e.message}`); }
}
for (const f of fs.readdirSync(path.join(dir, 'data'))) {
  if (f.endsWith('.js') && !f.endsWith('.ja.js') && !files.includes('data/' + f)) bad(`data/${f} is not listed in index.html`);
}
const D = ctx.window.COURSE_DATA || ctx.window.AIB_DATA || {};
const domains = Object.values(D.domains || {}).sort((a, b) => a.number - b.number);
if (!domains.length) bad('no domains');
const lessons = new Set(), qids = new Set();
let nLessons = 0, nQuiz = 0, nExamQ = 0;

function checkQ(q, where) {
  const w = `${where} ${q.id || '?'}`;
  if (!q.id) bad(`${where}: a question has no id`);
  else if (qids.has(q.id)) bad(`${w}: duplicate question id`);
  qids.add(q.id);
  if (!q.question || !Array.isArray(q.options) || q.options.length < 4) bad(`${w}: needs question and 4+ options`);
  if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some(i => !(i >= 0 && i < (q.options || []).length))) bad(`${w}: answer must list valid option indexes`);
  if (new Set(q.options || []).size !== (q.options || []).length) bad(`${w}: duplicate options`);
  if (q.type === 'single' && q.answer && q.answer.length !== 1) bad(`${w}: single question with ${q.answer.length} answers`);
  if (q.type === 'multi' && (!q.answer || q.answer.length < 2)) bad(`${w}: multi question needs 2+ answers`);
  if (!['single', 'multi'].includes(q.type)) bad(`${w}: type single or multi`);
  if (!q.explanation || q.explanation.length < 30) bad(`${w}: explanation too short`);
  if (q.skill && !lessons.has(q.skill)) bad(`${w}: skill ${q.skill} is not a lesson id`);
}

let weights = 0;
for (const d of domains) {
  weights += d.weight || 0;
  if (!d.title || !d.summary) bad(`${d.id}: title and summary`);
  for (const t of d.tasks || []) for (const l of t.lessons || []) {
    nLessons++;
    if (lessons.has(l.id)) bad(`lesson ${l.id}: duplicate id`);
    lessons.add(l.id);
    if (!Array.isArray(l.content) || l.content.length < 4) bad(`lesson ${l.id}: needs 4+ content blocks`);
    for (const b of l.content || []) if (!['p', 'h', 'ul', 'ol', 'table', 'callout', 'scenario', 'ex', 'listen'].includes(b.type)) bad(`lesson ${l.id}: unknown block ${b.type}`);
    if (!(l.keyTerms || []).length) bad(`lesson ${l.id}: keyTerms`);
    for (const s of l.sources || []) if (!/^https:\/\//.test(s.url) || /example\.com/.test(s.url)) bad(`lesson ${l.id}: source url ${s.url}`);
  }
}
for (const d of domains) {
  if ((d.quiz || []).length < 8) bad(`${d.id}: quiz has ${(d.quiz || []).length} questions (want 8+)`);
  for (const q of d.quiz || []) { nQuiz++; checkQ(q, d.id + ' quiz'); }
}
if (domains.length && Math.abs(weights - 100) > 1) bad(`domain weights add up to ${weights}, not 100`);
const exams = D.exams || [];
if (!exams.length) bad('no practice exams');
for (const e of exams) {
  if (!e.id || !e.title || !e.durationMinutes) bad(`exam ${e.id}: id, title, durationMinutes`);
  for (const q of e.questions || []) {
    nExamQ++;
    checkQ(q, e.id);
    if (!domains.some(d => d.number === q.domain)) bad(`${e.id} ${q.id}: domain ${q.domain} does not exist`);
  }
}
const I = D.examInfo || {};
for (const k of ['code', 'name', 'questions', 'duration', 'officialUrl']) if (!I[k]) bad(`examInfo.${k} missing`);
if (/example\.com/.test(JSON.stringify(D))) bad('example.com placeholder URL left');
if (!(D.glossary || []).length) bad('glossary empty');
if (!(D.roadmap || []).length) bad('roadmap empty');
for (const w of D.roadmap || []) for (const it of w.items || []) {
  const a = it.auto || '';
  for (const m of a.matchAll(/(?:quiz):(d\d+)/g)) if (!D.domains[m[1]]) bad(`roadmap ${it.id}: unknown quiz ${m[1]}`);
  for (const m of a.matchAll(/exam(?:all)?:([\w,]+)/g)) for (const id of m[1].split(',')) if (!exams.some(e => e.id === id)) bad(`roadmap ${it.id}: unknown exam ${id}`);
}
console.log(`${slug}${ja ? ' (ja)' : ''}: ${domains.length} domains, ${nLessons} lessons, ${nQuiz} quiz questions, ${exams.length} exams / ${nExamQ} questions, ${(D.glossary || []).length} glossary terms`);
for (const p of problems.slice(0, 60)) console.log('FAIL ', p);
if (problems.length > 60) console.log(`… and ${problems.length - 60} more`);
console.log(problems.length ? `${problems.length} problem(s)` : 'ok');
process.exit(problems.length ? 1 : 0);
