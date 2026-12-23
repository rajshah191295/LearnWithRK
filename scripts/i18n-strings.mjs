// Find the human-readable strings in JavaScript files, and write Japanese copies of them.
//
//   node i18n-strings.mjs extract <dict.json> <file.js>...   add new strings to dict (value null)
//   node i18n-strings.mjs apply   <dict.json> <file.js>...   write <file>.ja.js beside each file
//
// The dictionary maps each English string to its Japanese text (or null = not yet translated,
// or "=" = keep the English, for strings that are not prose).
// Code shown to learners (any array or string under a `code` property) is never touched.
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';

const SKIP_KEYS = new Set(['code', 'id', 'file', 'lang', 'cls', 'skill', 'type', 'difficulty',
  'slug', 'href', 'url', 'icon', 'tone', 'color', 'key', 'domainId', 'kind']);

// Calls whose string arguments are element ids or class names, not text.
const SKIP_CALLS = new Set(['show', 'hide', 'add', 'rm', 'move', 'flash', 'el', 'tone', 'ids',
  'getElementById', 'querySelector', 'querySelectorAll', 'createElement', 'setAttribute',
  'getAttribute', 'removeAttribute', 'addEventListener', 'removeEventListener', 'classList',
  'toggle', 'contains', 'remove', 'getItem', 'setItem', 'removeItem', 'matchMedia', 'require',
  'closest', 'matches', 'dispatchEvent', 'replace', 'split', 'join', 'indexOf', 'startsWith',
  'endsWith', 'includes', 'padStart', 'toFixed', 'test', 'match', 'animate', 'pulse', 'swap', 'glow']);

export function isProse(s) {
  const t = s.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  if (!/[A-Za-z]{2,}/.test(t)) return false;              // no words at all
  if (/^\s*[a-z][\w-]*(\s+[a-z][\w-]*)*\s*$/.test(t) && !/\s/.test(t.trim())) {
    return false;                                           // single lowercase token: id / class / key
  }
  if (/^[\w.\-\/]+\.(js|css|html|json|svg|png|java|py|sql|sh|yml|yaml|tf)$/i.test(t.trim())) return false;
  if (/^#?[0-9a-f]{3,8}$/i.test(t.trim())) return false;   // colours
  if (/^(M|m)[\d\s.,-]+/.test(t.trim()) && /\d/.test(t)) return false; // svg paths
  // all tokens look like css classes / ids (lowercase, hyphen, digits)
  if (/^[a-z0-9\s_-]+$/.test(t.trim()) && t.trim().split(/\s+/).every(w => /^[a-z][a-z0-9_-]*$/.test(w))
      && !/\b(the|a|an|is|of|to|and|in|on|for|with|not|no|yes|it|by)\b/.test(t)) return false;
  return true;
}

function keyName(node) {
  if (!node) return null;
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'Literal') return String(node.value);
  return null;
}

function isNotesObject(obj) {
  return !!obj && obj.type === 'ObjectExpression' && obj.properties.some(p =>
    p.type === 'Property' && p.value.type === 'Literal' && typeof p.value.value === 'string' &&
    ((keyName(p.key) === 'lang' && p.value.value === 'notes') || (keyName(p.key) === 'file' && /\.md$/.test(p.value.value))));
}

// Collect [start, end, value, raw-quote] for every prose string literal in the file.
export function scan(src, force) {
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  const out = [];
  walk.fullAncestor(ast, (node, _state, ancestors) => {
    let value;
    if (node.type === 'Literal' && typeof node.value === 'string') value = node.value;
    else if (node.type === 'TemplateElement') value = node.value.cooked;
    else return;
    if (value == null) return;
    for (let i = ancestors.length - 2; i >= 0; i--) {
      const a = ancestors[i];
      const child = ancestors[i + 1];
      if (a.type === 'Property') {
        if (a.key === child && !a.computed) return;           // object key
        // A notes panel written inline (`code: [...]` in an object with lang: 'notes') is prose, not code.
        if (keyName(a.key) === 'code' && isNotesObject(ancestors[i - 1])) continue;
        if (SKIP_KEYS.has(keyName(a.key))) return;
      }
      if (a.type === 'ImportDeclaration' || a.type === 'ExportAllDeclaration') return;
      if (a.type === 'BinaryExpression' && /^[!=]==?$/.test(a.operator)) return; // comparisons
      if (a.type === 'SwitchCase' && a.test === child) return;
      if (a.type === 'MemberExpression' && a.property === child) return;       // obj['key']
      if (a.type === 'CallExpression' && a.callee !== child) {
        const name = a.callee.type === 'MemberExpression' ? keyName(a.callee.property) : keyName(a.callee);
        if (SKIP_CALLS.has(name)) return;
        break;
      }
      if (a.type === 'AssignmentExpression') {
        const k = a.left.type === 'MemberExpression' ? keyName(a.left.property) : null;
        if (k && /^(className|id|src|href)$/.test(k)) return;
      }
    }
    if (!isProse(value) && !(force && Object.prototype.hasOwnProperty.call(force, value))) return;
    out.push({ start: node.start, end: node.end, value, template: node.type === 'TemplateElement' });
  });
  return out.sort((a, b) => a.start - b.start);
}

function quote(s, original) {
  const q = original[0] === '"' ? '"' : "'";
  return q + s.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), '\\' + q)
    .replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + q;
}

function loadDict(p) { return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {}; }

function main() {
  const [cmd, dictPath, ...files] = process.argv.slice(2);
  const dict = loadDict(dictPath);
  if (cmd === 'extract') {
    let added = 0;
    for (const f of files) {
      for (const s of scan(fs.readFileSync(f, 'utf8'))) {
        if (!(s.value in dict)) { dict[s.value] = null; added++; }
      }
    }
    fs.writeFileSync(dictPath, JSON.stringify(dict, null, 1) + '\n');
    const missing = Object.values(dict).filter(v => v == null).length;
    console.log(`${path.basename(dictPath)}: ${Object.keys(dict).length} strings, ${added} new, ${missing} untranslated`);
  } else if (cmd === 'apply') {
    let missing = 0;
    // Per-file extras: short words the prose filter skips (" of ", " day"), listed by file.
    const forcePath = dictPath.replace(/\.ja\.json$/, '.force.json');
    const forceAll = fs.existsSync(forcePath) ? JSON.parse(fs.readFileSync(forcePath, 'utf8')) : {};
    const patchPath = dictPath.replace(/\.ja\.json$/, '.patch.json');
    const patches = fs.existsSync(patchPath) ? JSON.parse(fs.readFileSync(patchPath, 'utf8')) : {};
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8');
      const norm = f.replace(/\\/g, '/');
      const force = Object.entries(forceAll).filter(([k]) => norm.endsWith('/' + k)).map(([, v]) => v)[0];
      let res = '', at = 0;
      for (const s of scan(src, force)) {
        const ja = force && Object.prototype.hasOwnProperty.call(force, s.value) ? force[s.value] : dict[s.value];
        if (ja == null) { if (!(s.value in dict) || ja === null) missing++; continue; }
        if (ja === '=') continue;
        res += src.slice(at, s.start);
        res += s.template ? ja.replace(/`/g, '\\`').replace(/\$\{/g, '\\${') : quote(ja, src.slice(s.start, s.end));
        at = s.end;
      }
      res += src.slice(at);
      // Per-file text patches for the Japanese copy (e.g. a regex that reads English page text).
      for (const [k, pairs] of Object.entries(patches)) {
        if (!norm.endsWith('/' + k)) continue;
        for (const [from, to] of pairs) {
          if (!res.includes(from)) console.log(`  ! patch not found in ${k}: ${from}`);
          res = res.split(from).join(to);
        }
      }
      // A syntax check: the Japanese copy must still parse.
      acorn.parse(res, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
      fs.writeFileSync(f.replace(/\.js$/, '.ja.js'), res);
    }
    if (missing) console.log(`  ${missing} strings without Japanese (English kept)`);
  } else {
    console.error('usage: extract|apply <dict.json> <file.js>...');
    process.exit(2);
  }
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) main();
