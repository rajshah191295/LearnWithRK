#!/usr/bin/env node
/* Build the site-wide catalog used by search, learning paths, progress and "What's new".
 *
 *   node scripts/build_catalog.mjs
 *
 * Writes
 *   assets/data/catalog.json       tracks, lessons, cheat-sheet rows and course pages (EN + JA)
 *   assets/data/lesson-dates.json  first-seen date of every "<track>/<lessonId>" (kept between runs)
 * and checks assets/data/paths.json against the catalog.
 *
 * Each Live Learning track page is "run" in a node:vm sandbox with stub window / LL / RK objects:
 * its scripts load in page order and LL.mountTrack() hands over the lesson list, exactly as the
 * player would see it. The Japanese copies (.ja.js) are run the same way for Japanese titles.
 * Broken or half-written scripts are reported and skipped, never fatal: re-run any time.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LL_DIR = path.join(ROOT, 'courses', 'live-learning');
const AWS_DIR = path.join(ROOT, 'courses', 'aws-ai-strategist');
const JLPT_DIR = path.join(ROOT, 'courses', 'japanese-jlpt');
const OUT_DIR = path.join(ROOT, 'assets', 'data');
const TODAY = new Date().toISOString().slice(0, 10);
const warnings = [];
const warn = (m) => warnings.push(m);

const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; } };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ', middot: '·', rarr: '→', larr: '←', hellip: '…', mdash: '—', ndash: '–', times: '×' };
const text = (s) => String(s == null ? '' : s)
  .replace(/<[^>]*>/g, '')
  .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+\d*|#39);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
    return ENT[e.toLowerCase()] ?? m;
  })
  .replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

/* ------------------------------------------------------------------ sandbox */
function stubEl() {
  const el = {
    style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, getAttribute: () => null, removeAttribute() {}, addEventListener() {}, removeEventListener() {},
    appendChild: (c) => c, insertBefore: (c) => c, removeChild: (c) => c, remove() {}, append() {}, prepend() {},
    querySelector: () => null, querySelectorAll: () => [], getElementsByTagName: () => [], getElementsByClassName: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 }),
    closest: () => null, matches: () => false, focus() {}, blur() {}, click() {},
    children: [], childNodes: [], parentNode: null, textContent: '', innerHTML: '', value: ''
  };
  return el;
}

/* A stand-in for player.js: scenes only use LL.* helpers to build markup strings at load time. */
function makeLL(onMount) {
  const base = {
    item: () => '', svg: () => '', wire: () => '', hl: () => '', esc: (s) => String(s),
    mountTrack: (cfg) => onMount(cfg)
  };
  return new Proxy(base, {
    get(t, k) {
      if (k in t) return t[k];
      if (typeof k === 'symbol') return undefined;
      return () => '';
    }
  });
}

function makeSandbox(lang, runFile) {
  let mounted = null;
  const store = {};
  const sb = {
    console: { log() {}, warn() {}, error() {}, info() {} },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    location: { href: 'https://example.invalid/courses/live-learning/x/index.html', pathname: '/courses/live-learning/x/index.html', hash: '', search: '' },
    navigator: { userAgent: 'node', language: lang },
    addEventListener() {}, removeEventListener() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    CSS: { escape: (s) => s },
    btoa: (s) => Buffer.from(String(s), 'binary').toString('base64'),
    atob: (s) => Buffer.from(String(s), 'base64').toString('binary'),
    URL, URLSearchParams, TextEncoder, TextDecoder
  };
  sb.document = {
    readyState: 'loading', documentElement: stubEl(), body: stubEl(), head: stubEl(),
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    createElement: stubEl, createElementNS: stubEl, createTextNode: stubEl,
    addEventListener() {}, removeEventListener() {}, write() {}
  };
  sb.window = sb; sb.self = sb; sb.globalThis = sb;
  sb.LL = makeLL((cfg) => { mounted = cfg; });
  sb.RK = { lang, load: (src) => runFile(src), tr() {} };
  const ctx = vm.createContext(sb);
  return { ctx, sb, mounted: () => mounted };
}

/* scene-like objects currently reachable from window: arrays of { id, title } */
function sceneIds(sb) {
  const out = new Set();
  for (const k of Object.keys(sb)) {
    const v = sb[k];
    if (!Array.isArray(v)) continue;
    for (const s of v) if (s && typeof s === 'object' && typeof s.id === 'string' && 'title' in s) out.add(s.id);
  }
  return out;
}

const SKIP_SRC = /(^|\/)(rk|theme|player)(\.ja)?\.js(\?|$)/;
const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

function runTrack(dir, lang) {
  const owner = {};      // lessonId -> file that first defined it
  const errors = [];
  let sbox;
  const runFile = (src) => {
    if (SKIP_SRC.test(src) || /^[a-z]+:/i.test(src)) return;
    const file = path.resolve(dir, src.split('?')[0]);
    let use = file;
    if (lang === 'ja') { const ja = file.replace(/\.js$/, '.ja.js'); if (fs.existsSync(ja)) use = ja; }
    const code = read(use);
    if (code == null) { errors.push(`missing ${rel(file)}`); return; }
    if (!code.trim()) return;
    const before = sceneIds(sbox.sb);
    try { vm.runInContext(code, sbox.ctx, { filename: use, timeout: 5000 }); }
    catch (e) { errors.push(`${rel(use)}: ${String(e && e.message || e).split('\n')[0]}`); }
    for (const id of sceneIds(sbox.sb)) if (!before.has(id) && !(id in owner)) owner[id] = rel(file);
  };
  sbox = makeSandbox(lang, runFile);
  const html = read(path.join(dir, 'index.html')) || '';
  const body = html.slice(html.search(/<body\b/i) >= 0 ? html.search(/<body\b/i) : 0);
  for (const m of body.matchAll(SCRIPT_RE)) {
    const srcM = m[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (srcM) { runFile(srcM[1]); continue; }
    const code = m[2];
    if (!code.trim() || /^\s*RK\.tr\(\)\s*;?\s*$/.test(code)) continue;
    const before = sceneIds(sbox.sb);
    try { vm.runInContext(code, sbox.ctx, { filename: rel(dir) + '/index.html (inline)', timeout: 5000 }); }
    catch (e) { errors.push(`${rel(dir)}/index.html inline script: ${String(e && e.message || e).split('\n')[0]}`); }
    for (const id of sceneIds(sbox.sb)) if (!before.has(id) && !(id in owner)) owner[id] = rel(dir) + '/index.html';
  }
  const cfg = sbox.mounted();
  const sb = sbox.sb;
  // Same order and levels as LL.mountTrack in player.js
  const LV = ['core', 'mid', 'adv', 'pro'];
  const ALIAS = { Foundations: 'core', Intermediate: 'mid', Advanced: 'adv', 'Real world': 'pro' };
  const key = (v, d) => ALIAS[v] || (LV.includes(v) ? v : (v || d));
  const arr = (a) => (Array.isArray(a) ? a.filter((s) => s && typeof s.id === 'string') : []);
  const core = arr(cfg && cfg.scenes).map((s) => [s, key(s.level, 'core')]);
  const adv = arr(sb.LL_ADVANCED).map((s) => [s, key(s.level, 'adv')]);
  const more = arr(sb.LL_MORE).map((s) => [s, key(s.level, 'mid')]);
  const seen = new Set();
  const scenes = core.concat(adv, more).map((x, k) => ({ s: x[0], l: x[1], k }))
    .sort((a, b) => (LV.indexOf(a.l) - LV.indexOf(b.l)) || a.k - b.k)
    .filter((x) => (seen.has(x.s.id) ? false : seen.add(x.s.id)));
  return {
    mounted: !!cfg, cfg: cfg || {}, scenes, owner, errors,
    practice: sb.LL_PRACTICE && typeof sb.LL_PRACTICE === 'object' ? sb.LL_PRACTICE : {},
    track: sb.LL_TRACK && typeof sb.LL_TRACK === 'object' ? sb.LL_TRACK : null
  };
}

/* ------------------------------------------------------------------ Live Learning home: titles + sections */
function loadRkJa(file) {
  const code = read(file);
  if (!code) return {};
  const sb = { window: {} };
  try { vm.runInNewContext(code, sb, { timeout: 5000 }); } catch (e) { warn(`${rel(file)}: ${e.message}`); }
  return sb.window.RK_JA || {};
}

function homeTracks() {
  const html = read(path.join(LL_DIR, 'index.html')) || '';
  const ja = loadRkJa(path.join(LL_DIR, 'i18n.ja.js'));
  const out = {};
  const sections = [];
  const re = /<h[23]\b([^>]*class="sec-h"[^>]*)>([\s\S]*?)<\/h[23]>|<a\b[^>]*class="track-card[^"]*"[^>]*href="([^"\/]+)\/index\.html"[^>]*>([\s\S]*?)<\/a>/g;
  let sec = -1;
  for (const m of html.matchAll(re)) {
    if (m[2] != null) {
      const k = (m[1].match(/data-i18n="([^"]+)"/) || [])[1];
      const name = (h) => text(String(h).replace(/<small[\s\S]*?<\/small>/, ''));
      sections.push({ en: name(m[2]), ja: k && ja[k] ? name(ja[k]) : '' });
      sec = sections.length - 1;
      continue;
    }
    const folder = m[3], card = m[4];
    const h2 = card.match(/<h[23]\b([^>]*)>([\s\S]*?)<\/h[23]>/);
    const ps = [...card.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)];
    const p = ps[0];
    const k = (a) => ((a || '').match(/data-i18n="([^"]+)"/) || [])[1];
    out[folder] = {
      s: sec,
      t: h2 ? text(h2[2]) : '', tj: h2 && ja[k(h2[1])] ? text(ja[k(h2[1])]) : '',
      d: p ? text(p[2]) : '', dj: p && ja[k(p[1])] ? text(ja[k(p[1])]) : ''
    };
  }
  return { tracks: out, sections };
}

/* ------------------------------------------------------------------ git dates */
function git(args) {
  try { return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { return null; }
}
function gitAddDates() {
  const out = {};
  const log = git(['log', '--diff-filter=A', '--name-only', '--format=@%ad', '--date=short', '--', 'courses/live-learning']);
  if (!log) return out;
  let d = null;
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) d = line.slice(1).trim();
    else if (line.trim() && d) out[line.trim()] = d;   // newest first: the last one written is the first add
  }
  return out;
}
const headCache = {};
function inHead(file, id) {
  if (!(file in headCache)) headCache[file] = git(['show', 'HEAD:' + file]);
  const src = headCache[file];
  return !!src && (src.includes(`'${id}'`) || src.includes(`"${id}"`));
}

/* ------------------------------------------------------------------ Projects + Research (scripts/library.py) */
function libraryPages() {
  const f = path.join(ROOT, 'assets', 'data', 'library.json');
  if (!fs.existsSync(f)) return [];
  const lib = JSON.parse(fs.readFileSync(f, 'utf8'));
  const LV = { beginner: ['Beginner', '初級'], intermediate: ['Intermediate', '中級'], advanced: ['Advanced', '上級'] };
  return [
    ...lib.projects.map(x => ({ c: 'project', u: `projects/${x.id}.html`, t: x.t, tj: x.tj,
      s: `Project · ${LV[x.lv][0]} · about ${x.h} h`, sj: `プロジェクト · ${LV[x.lv][1]} · 約 ${x.h} 時間`, d: x.d, dj: x.dj })),
    ...lib.papers.map(x => ({ c: 'paper', u: `research/${x.id}.html`, t: x.k === 'paper' ? `${x.s}: ${x.t}` : x.t,
      tj: x.k === 'paper' ? `${x.sj}：${x.tj}` : x.tj,
      s: x.y ? `Research paper · ${x.y}` : 'Research skill', sj: x.y ? `研究論文 · ${x.y}` : '研究スキル', d: x.d, dj: x.dj }))
  ];
}

/* ------------------------------------------------------------------ AWS + JLPT pages */
function awsPages() {
  const pages = [{ c: 'aws', t: 'AWS AI Business Strategist (AIB-C01)', tj: 'AWS AI ビジネスストラテジスト（AIB-C01）', u: 'courses/aws-ai-strategist/index.html' }];
  const load = (ja) => {
    const sb = { window: {} };
    sb.window.window = sb.window;
    for (const f of fs.readdirSync(path.join(AWS_DIR, 'data')).filter((f) => /^domain\d+\.js$/.test(f)).sort()) {
      const file = path.join(AWS_DIR, 'data', ja ? f.replace(/\.js$/, '.ja.js') : f);
      const code = read(file);
      if (!code) continue;
      try { vm.runInNewContext(code, sb, { timeout: 5000 }); } catch (e) { warn(`${rel(file)}: ${e.message}`); }
    }
    return (sb.window.AIB_DATA && sb.window.AIB_DATA.domains) || {};
  };
  const en = load(false), ja = load(true);
  for (const d of Object.values(en).sort((a, b) => a.number - b.number)) {
    const dj = ja[d.id] || {};
    for (const [ti, task] of (d.tasks || []).entries()) {
      const tj = (dj.tasks || [])[ti] || {};
      for (const [li, l] of (task.lessons || []).entries()) {
        const lj = (tj.lessons || [])[li] || {};
        pages.push({
          c: 'aws', u: `courses/aws-ai-strategist/index.html#lesson-${l.id}`,
          t: `${l.id} ${text(l.title)}`, tj: lj.title ? `${l.id} ${text(lj.title)}` : '',
          s: `Domain ${d.number} · ${text(d.title)}`, sj: dj.title ? `ドメイン ${d.number} · ${text(dj.title)}` : ''
        });
      }
    }
  }
  return pages;
}

function jlptPages() {
  const pages = [];
  const walk = (dir, depth) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (depth < 1 && e.name !== 'assets') walk(p, depth + 1); continue; }
      if (!e.name.endsWith('.html') || /^(404|login)\.html$/.test(e.name)) continue;
      const src = read(p) || '';
      if (/http-equiv=["']refresh/i.test(src)) continue;
      const t = (src.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
      if (!t) continue;
      const level = (rel(p).match(/\/(n[1-5])\//) || [])[1];
      pages.push({ c: 'jlpt', t: text(t).replace(/\s*·\s*Learn Japanese with Raj\s*$/i, ''), u: rel(p), s: level ? 'JLPT ' + level.toUpperCase() : 'Japanese JLPT' });
    }
  };
  walk(JLPT_DIR, 0);
  return pages;
}

/* ------------------------------------------------------------------ main */
const home = homeTracks();
const folders = fs.readdirSync(LL_DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== 'assets' && fs.existsSync(path.join(LL_DIR, e.name, 'index.html')))
  .map((e) => e.name).sort();

const addDates = gitAddDates();
const datesFile = path.join(OUT_DIR, 'lesson-dates.json');
let dates = {};
try { dates = JSON.parse(read(datesFile) || '{}'); } catch (e) { warn('lesson-dates.json was not valid JSON: starting again'); }
let newIds = 0;

const tracks = [], lessons = [], cheats = [];
for (const f of folders) {
  const dir = path.join(LL_DIR, f);
  const en = runTrack(dir, 'en');
  const ja = runTrack(dir, 'ja');
  en.errors.forEach((e) => warn(`${f}: ${e}`));
  ja.errors.filter((e) => /\.ja\.js/.test(e)).forEach((e) => warn(`${f} (ja): ${e}`));
  if (!en.mounted) warn(`${f}: LL.mountTrack was never called`);
  const jaBy = Object.fromEntries(ja.scenes.map((x) => [x.s.id, x.s]));
  const meta = home.tracks[f] || {};
  const pageHtml = read(path.join(dir, 'index.html')) || '';
  const sideB = (pageHtml.match(/class="side-h"[^>]*><b>([\s\S]*?)<\/b>/) || [])[1];
  tracks.push({
    f, s: meta.s ?? -1,
    t: meta.t || text(sideB) || text(en.cfg.title) || f, tj: meta.tj || '',
    d: meta.d || '', dj: meta.dj || '',
    lang: en.cfg.lang || 'java', n: en.scenes.length,
    cs: !!(en.track && Array.isArray(en.track.cheatsheet) && en.track.cheatsheet.length),
    pj: !!(en.track && en.track.project)
  });
  if (!(f in home.tracks)) warn(`${f}: no card on the Live Learning home page (title taken from the track page)`);
  for (const { s, l } of en.scenes) {
    const j = jaBy[s.id] || {};
    const pr = en.practice[s.id];
    const t = text(s.title), tj = text(j.title);
    const g = text(s.tag), gj = text(j.tag);
    const item = { k: f, id: s.id, t, l };
    if (tj && tj !== t) item.tj = tj;
    if (g) item.g = clip(g, 180);
    if (gj && gj !== g) item.gj = clip(gj, 120);
    if (s.pillar) item.p = text(s.pillar);
    if (pr && Array.isArray(pr.quiz) && pr.quiz.length) item.q = pr.quiz.length;
    if (pr && pr.tryit) item.ti = 1;
    lessons.push(item);
    const key = `${f}/${s.id}`;
    if (!dates[key]) {
      const file = en.owner[s.id];
      let d = TODAY;
      // seed from git: the date the defining file was first committed, if this id was in that commit
      if (file && addDates[file] && inHead(file, s.id)) d = addDates[file];
      dates[key] = d;
      if (d === TODAY) newIds++;
    }
  }
  if (en.track && Array.isArray(en.track.cheatsheet)) {
    const jcs = (ja.track && Array.isArray(ja.track.cheatsheet)) ? ja.track.cheatsheet : [];
    en.track.cheatsheet.forEach((sec, si) => {
      const jsec = jcs[si] || {};
      (sec.rows || []).forEach((r, ri) => {
        if (!Array.isArray(r)) return;
        const jr = (jsec.rows || [])[ri] || [];
        const c = { k: f, h: text(sec.h), t: text(r[0]), d: clip(text(r[1]), 140) };
        const hj = text(jsec.h), tj = text(jr[0]), dj = clip(text(jr[1]), 90);
        if (hj && hj !== c.h) c.hj = hj;
        if (tj && tj !== c.t) c.tj = tj;
        if (dj && dj !== c.d) c.dj = dj;
        if (c.t) cheats.push(c);
      });
    });
  }
}

const pages = [
  { c: 'site', t: 'Home', tj: 'ホーム', u: 'index.html' },
  { c: 'site', t: 'Learning paths', tj: '学習パス', u: 'paths.html' },
  { c: 'site', t: 'My progress', tj: '学習の進捗', u: 'progress.html' },
  { c: 'site', t: "What's new", tj: '新着レッスン', u: 'whats-new.html' },
  { c: 'site', t: 'About RK', tj: 'RKについて', u: 'about.html' },
  { c: 'live', t: 'Live Learning', tj: 'ライブラーニング', u: 'courses/live-learning/index.html' },
  { c: 'site', t: 'Projects', tj: 'プロジェクト', u: 'projects/index.html' },
  { c: 'site', t: 'Research papers', tj: '研究論文', u: 'research/index.html' },
  ...awsPages(),
  ...jlptPages(),
  ...libraryPages()
];

const catalog = { v: 1, built: TODAY, sections: home.sections, tracks, lessons, cheats, pages };
fs.mkdirSync(OUT_DIR, { recursive: true });
const json = JSON.stringify(catalog);
fs.writeFileSync(path.join(OUT_DIR, 'catalog.json'), json + '\n');
const sorted = Object.fromEntries(Object.keys(dates).sort().map((k) => [k, dates[k]]));
fs.writeFileSync(datesFile, JSON.stringify(sorted, null, 0).replace(/,"/g, ',\n"').replace(/^\{/, '{\n').replace(/\}$/, '\n}') + '\n');

/* ------------------------------------------------------------------ check learning paths */
const pathsFile = path.join(OUT_DIR, 'paths.json');
let pathProblems = 0, pathCount = 0;
if (fs.existsSync(pathsFile)) {
  let P = null;
  try { P = JSON.parse(read(pathsFile)); } catch (e) { warn(`paths.json: ${e.message}`); pathProblems++; }
  const haveT = new Set(tracks.map((t) => t.f));
  const haveL = new Set(lessons.map((l) => `${l.k}/${l.id}`));
  for (const p of (P && P.paths) || []) {
    pathCount++;
    for (const st of p.steps || []) {
      if (st.url) continue;
      if (!haveT.has(st.track)) { warn(`paths.json ${p.id}: unknown track "${st.track}"`); pathProblems++; continue; }
      for (const id of st.lessons || []) if (!haveL.has(`${st.track}/${id}`)) { warn(`paths.json ${p.id}: unknown lesson "${st.track}/${id}"`); pathProblems++; }
    }
  }
}

console.log(`catalog.json   ${(json.length / 1024).toFixed(0)} KB`);
console.log(`  ${tracks.length} tracks, ${lessons.length} lessons, ${cheats.length} cheat-sheet rows, ${pages.length} course pages`);
console.log(`  JA lesson titles: ${lessons.filter((l) => l.tj).length} / ${lessons.length}`);
console.log(`lesson-dates.json ${Object.keys(sorted).length} entries (${newIds} dated today)`);
console.log(`paths.json     ${pathCount} paths, ${pathProblems} problem(s)`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log('  - ' + w);
}
