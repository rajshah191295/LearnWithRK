/* JavaScript track: Intermediate lessons (level 'mid'). Uses the stage kit window.TJS from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the full picture of step k.
 * Every class and id starts with tjavascript- (CSS: core.css, intermediate.css). People and figures are fictional. */
(function () {
  'use strict';
  var K = window.TJS, esc = K.esc, P = K.P;
  var S = [];

  /* ======================= 4. Objects and references ======================= */
  var A4 = { name: 'Aoi', plan: 'free', address: { city: 'Osaka' } };
  var B4 = A4;
  B4.plan = 'pro';
  var C4 = Object.assign({}, A4);
  C4.plan = 'team';
  C4.address.city = 'Kobe';
  var D4 = JSON.parse(JSON.stringify(A4));
  D4.address.city = 'Nara';
  if (A4.plan !== 'pro' || C4.plan !== 'team' || A4.address.city !== 'Kobe' || A4.address === D4.address || A4.address.city !== 'Kobe') throw new Error('objects-references: data');
  var QTY4 = 0;
  if ((QTY4 || 10) !== 10 || (QTY4 != null ? QTY4 : 10) !== 0) throw new Error('objects-references: ?? vs ||');
  var C4C = { code: {
    con: [
      [['// a holds a reference to the object', 'm']],
      [['const b = a;', 'm'], ['// no copy: two names, one object', 'm']],
      [['b.plan = "pro";', 'm'], ['a.plan', 'm'], ['"pro"', 'g']],
      [['a === b', 'm'], ['true', 'g'], ['({ x: 1 }) === ({ x: 1 })', 'm'], ['false  // two objects', 'e']],
      [['c.plan = "team";', 'm'], ['a.plan', 'm'], ['"pro"   // a is safe', 'g']],
      [['c.address.city = "Kobe";', 'm'], ['a.address.city', 'm'], ['"Kobe"  // shared!', 'e'], ['structuredClone(a)', 'm'], ['// copies nested objects too', 'g']],
      [['name', 'm'], ['"Aoi"', 'g'], ['city', 'm'], ['"Kobe"', 'g']],
      [['user.address?.zip', 'm'], ['undefined  // no crash', 'g'], ['qty || 10', 'm'], ['10  // the 0 was lost', 'e'], ['qty ?? 10', 'm'], ['0', 'g']],
      [['a === b   // true', 'g'], ['a === c   // false', 'm']]
    ],
    o1: 'object #1', o3: 'object #3 (copy)', ad: 'object #2', arrow: '→ #2',
    ds: [['const { name } = a', '"Aoi"'], ['const { plan = "free" } = a', '"pro"'], ['const { address: { city } } = a', '"Kobe"']],
    oc: [['user.address?.zip', 'undefined'], ['user.phone?.trim()', 'undefined'], ['qty || 10', '10'], ['qty ?? 10', '0']]
  } };
  var R4 = function (a, k) {
    var dia = k <= 5 || k === 8;
    K.on(a, 'v4-na v4-o1 v4-ad v4-wa v4-wad1', dia);
    K.on(a, 'v4-nb v4-wb', dia && k >= 1);
    K.on(a, 'v4-nc v4-o3 v4-wc v4-wad3', dia && k >= 4);
    a.text(P + 'v4-o1pv', k >= 2 ? '"pro"' : '"free"');
    K.cls(a, 'v4-o1p', 'tjavascript-hot', k === 2);
    K.cls(a, 'v4-o3p', 'tjavascript-hot', k === 4);
    a.text(P + 'v4-adcv', k >= 5 ? '"Kobe"' : '"Osaka"');
    K.cls(a, 'v4-adc', 'tjavascript-badf', k === 5);
    K.wt(a, 'v4-wad1 v4-wad3', k === 5 || k === 8 ? 'tjavascript-bad' : '');
    K.wt(a, 'v4-wa v4-wb', k === 3 ? 'tjavascript-ok' : '');
    K.tone(a, 'v4-o1', k === 2 ? 'amber' : 'blue');
    K.on(a, 'v4-n0', k === 0);
    K.on(a, 'v4-ds', k === 6);
    K.on(a, 'v4-oc v4-n7', k === 7);
    K.on(a, 'v4-con', (k >= 1 && k <= 6) || k === 8);
    K.mv(a, 'v4-con', k === 6 ? 520 : 470, k === 6 ? 40 : 236);
    K.txt(a, 'v4-conb', K.lines(C4C.code.con[k]));
    K.on(a, 'v4-moral', k === 8);
  };
  var F4 = function (id, l, r) { return K.field(id, l, r); };
  S.push({
    level: 'mid', id: 'objects-references', title: 'Objects and References', pillar: 'Objects', file: 'profile.js',
    tag: 'A variable holds a <b>reference</b> to an object, not the object itself. Assigning copies the arrow; <b>spread</b> copies one level.',
    code: [
      'const a = {',
      '  name: "Aoi", plan: "free",',
      '  address: { city: "Osaka" }',
      '};',
      'const b = a;             // same object',
      'b.plan = "pro";',
      'a.plan;                  // "pro"',
      'a === b;                 // true',
      '({ x: 1 }) === ({ x: 1 }); // false',
      '',
      'const c = { ...a };      // shallow copy',
      'c.plan = "team";         // a.plan: "pro"',
      'c.address.city = "Kobe";',
      'a.address.city;          // "Kobe" !',
      'const d = structuredClone(a); // deep',
      '',
      'const { name, plan = "free" } = a;',
      'const { address: { city } } = a;',
      '',
      'user.address?.zip;       // undefined',
      'const qty = 0;',
      'qty || 10;               // 10 (0 lost)',
      'qty ?? 10;               // 0'
    ].join('\n'),
    html: K.svg(
        K.wire('v4-wa', 'M 66 68 L 168 68') + K.wire('v4-wb', 'M 66 128 L 168 110') +
        K.wire('v4-wc', 'M 66 248 L 168 248') +
        K.wire('v4-wad1', 'M 400 140 C 430 140, 440 96, 488 96') + K.wire('v4-wad3', 'M 400 312 C 450 312, 450 120, 488 116')) +
      K.chip('v4-na', 30, 52, 'a', 'purple') + K.chip('v4-nb', 30, 112, 'b', 'purple') + K.chip('v4-nc', 30, 232, 'c', 'purple') +
      K.box('v4-o1', 170, 30, 230, '<div class="hd">' + C4C.code.o1 + '</div>' + F4('v4-o1n', 'name', '"Aoi"') + F4('v4-o1p', 'plan', '"free"') + F4('v4-o1a', 'address', C4C.code.arrow), 'blue') +
      K.box('v4-o3', 170, 200, 230, '<div class="hd">' + esc(C4C.code.o3) + '</div>' + F4('v4-o3n', 'name', '"Aoi"') + F4('v4-o3p', 'plan', '"team"') + F4('v4-o3a', 'address', C4C.code.arrow), 'green') +
      K.box('v4-ad', 490, 60, 190, '<div class="hd">' + C4C.code.ad + '</div>' + F4('v4-adc', 'city', '"Osaka"'), 'gray') +
      K.note('v4-n0', 470, 236, 310, 'Objects live in memory. The name <b>a</b> holds an arrow (a reference) pointing at one.', 'blue') +
      K.box('v4-ds', 30, 40, 460, '<div class="tjavascript-hd">Destructuring: pull fields into names</div>' +
        C4C.code.ds.map(function (r, i) { return F4('v4-d' + i, esc(r[0]), esc(r[1])); }).join('') +
        '<div class="tjavascript-sub">The default "free" is used only when plan is undefined.</div>', 'purple') +
      K.box('v4-oc', 30, 40, 460, '<div class="tjavascript-hd">Optional chaining ?. and nullish ??</div>' +
        C4C.code.oc.map(function (r, i) { return F4('v4-c' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v4-n7', 30, 232, 460, '<b>?.</b> stops at null or undefined instead of throwing. <b>??</b> falls back only on null or undefined, while <b>||</b> falls back on any falsy value, even 0.', 'amber') +
      K.con('v4-con', 470, 236, 310, 150) +
      K.moral('v4-moral', 'Assigning copies the arrow, not the object'),
    steps: K.steps(R4, [
      [[0, 1, 2, 3], 'An object with a nested <b>address</b> object. The variable <b>a</b> stores a reference to it.'],
      [[4], '<b>const b = a</b> copies the reference. Now two names point at the <b>same</b> object.', 3600, 'v4-nb'],
      [[5, 6], 'Change it through <b>b</b>, and <b>a</b> sees the change too: there is only one object.', 3600, 'v4-o1p'],
      [[7, 8], '=== on objects asks "same object?", not "same contents?". Two look-alike literals are <b>not equal</b>.', 3800, 'v4-con'],
      [[10, 11], 'Spread <b>{ ...a }</b> makes a new object with the same fields. Changing c.plan leaves a alone.', 3600, 'v4-o3'],
      [[12, 13, 14], 'But spread is <b>shallow</b>: c.address still points at the same address object. Use <b>structuredClone</b> for a deep copy.', 4000, 'v4-adc'],
      [[16, 17], '<b>Destructuring</b> pulls fields into local names, with defaults and nested patterns.', 3600, 'v4-ds'],
      [[19, 20, 21, 22], '<b>?.</b> reads safely through missing parts. <b>??</b> keeps a real 0 that <b>||</b> would throw away.', 4000, 'v4-oc'],
      [[4, 10], 'Most "it changed by itself" bugs are two names sharing one object. Copy on purpose, and deep when nested.', 3600]
    ])
  });

  /* ======================= 5. Modules ======================= */
  var TAX5 = 0.1, ITEMS5 = [1000, 980];
  var SUM5 = ITEMS5.reduce(function (s, i) { return s + i; }, 0);
  var OUT5 = '¥' + Math.round(SUM5 * (1 + TAX5)).toLocaleString('en-US');
  if (SUM5 !== 1980 || OUT5 !== '¥2,178') throw new Error('modules: data');
  var C5 = { code: {
    old: ['<script src="a.js">', '<script src="b.js">'], oldFn: 'function total() {…}',
    money: 'export const TAX\nexport function yen()', cart: 'import { TAX, yen }\nexport default total', main: 'import total\nconsole.log(…)',
    html: '<script type="module"\n        src="main.js">', chart: 'chart.js', chartB: 'export function draw()',
    imp1: '{ TAX, yen }', imp2: 'default → total', ro: 'TAX = 0.08;', roE: 'TypeError: Assignment to constant variable.',
    out: OUT5, ord: ['1', '2', '3'], files: ['money.js', 'cart.js', 'main.js'], win: 'window (global scope)'
  } };
  var X5 = [30, 290, 550];
  var R5 = function (a, k) {
    K.on(a, 'v5-win v5-o0 v5-o1', k === 0);
    K.on(a, 'v5-f0', k >= 1);
    K.on(a, 'v5-f1 v5-w1', k >= 2);
    K.on(a, 'v5-f2 v5-w2', k >= 3);
    K.on(a, 'v5-l1', k === 2 || k === 3);
    K.on(a, 'v5-l2', k === 3);
    K.on(a, 'v5-html', k >= 4 && k <= 5);
    K.on(a, 'v5-n4', k === 4);
    [0, 1, 2].forEach(function (i) {
      K.on(a, 'v5-b' + i, k === 5);
      K.tone(a, 'v5-f' + i, k === 5 ? 'green' : k === 6 && i === 0 ? 'amber' : 'blue');
    });
    K.wt(a, 'v5-w1 v5-w2', k === 5 ? 'tjavascript-ok' : '');
    K.on(a, 'v5-con', k === 5 || k === 6);
    K.txt(a, 'v5-conb', k === 5 ? K.lines([['main.js runs last', 'm'], [C5.code.out, 'g']]) :
      K.lines([[C5.code.ro, 'm'], [C5.code.roE, 'e']]));
    K.on(a, 'v5-n6', k === 6);
    K.on(a, 'v5-chart v5-w3', k === 7);
    K.on(a, 'v5-n7', k === 7);
    K.on(a, 'v5-moral', k === 8);
  };
  S.push({
    level: 'mid', id: 'modules', title: 'Modules: import and export', pillar: 'Structure', file: 'cart.js',
    tag: 'Each file is a <b>module</b> with its own scope. It <b>exports</b> what others may use and <b>imports</b> what it needs, so nothing leaks.',
    code: [
      '// money.js',
      'export const TAX = 0.1;',
      'export function yen(n) {',
      '  return "¥" + n.toLocaleString("en-US");',
      '}',
      '',
      '// cart.js',
      'import { TAX, yen } from "./money.js";',
      'export default function total(items) {',
      '  const sum = items.reduce((s, i) => s + i, 0);',
      '  return yen(Math.round(sum * (1 + TAX)));',
      '}',
      '',
      '// main.js',
      'import total from "./cart.js";',
      'console.log(total([1000, 980])); // "¥2,178"',
      '',
      '// index.html',
      '// <script type="module" src="main.js">',
      '',
      'TAX = 0.08;  // TypeError: read-only import',
      '',
      'button.onclick = async () => {',
      '  const { draw } = await import("./chart.js");',
      '  draw();',
      '};'
    ].join('\n'),
    html: K.svg(K.wire('v5-w1', 'M 250 90 L 288 90') + K.wire('v5-w2', 'M 510 90 L 548 90') +
        K.wire('v5-w3', 'M 650 150 L 650 228', { cls: 'dashed' })) +
      K.region('v5-win', 30, 30, 520, 220, '<div class="tjavascript-hd">' + esc(C5.code.win) + '</div>', 'red') +
      K.box('v5-o0', 60, 80, 220, K.code(C5.code.old[0]) + K.code(C5.code.oldFn, 'tjavascript-dim'), 'gray') +
      K.box('v5-o1', 300, 80, 220, K.code(C5.code.old[1]) + K.code(C5.code.oldFn, 'tjavascript-dim'), 'red') +
      [C5.code.money, C5.code.cart, C5.code.main].map(function (c, i) {
        return K.box('v5-f' + i, X5[i], 40, 220, '<div class="hd">' + C5.code.files[i] + '<span class="tjavascript-tag green hidden" id="' + P + 'v5-b' + i + '">' + C5.code.ord[i] + '</span></div>' + K.code(c), 'blue', 'tjavascript-file');
      }).join('') +
      K.chip('v5-l1', 196, 140, esc(C5.code.imp1), 'purple') +
      K.chip('v5-l2', 450, 140, esc(C5.code.imp2), 'purple') +
      K.box('v5-html', 30, 200, 300, '<div class="hd">index.html</div>' + K.code(C5.code.html), 'gray') +
      K.note('v5-n4', 350, 200, 430, 'A module script is <b>deferred</b> (runs after the HTML is parsed), runs in <b>strict mode</b>, and its top-level names stay inside the file.', 'blue') +
      K.con('v5-con', 350, 200, 430, 90) +
      K.note('v5-n6', 30, 300, 750, 'An import is a <b>live, read-only view</b> of the exporter\'s variable. Each module runs <b>once</b>, and every importer shares that one copy.', 'amber') +
      K.box('v5-chart', 550, 230, 220, '<div class="hd">' + C5.code.chart + '</div>' + K.code(C5.code.chartB), 'purple', 'tjavascript-file') +
      K.note('v5-n7', 30, 230, 500, '<b>import()</b> loads a module only when it is needed (here, on a click) and returns a promise. Big rarely used code stays out of the first load.', 'purple') +
      K.moral('v5-moral', 'One file, one job: export little, import what you need'),
    steps: K.steps(R5, [
      [[17, 18], 'Without modules, every classic script shares <b>one global scope</b>. Two files that both define total clash: the last one wins.', 4000, 'v5-o1'],
      [[0, 1, 2, 3, 4], '<b>money.js</b> exports two names with <b>export</b>. Everything else in the file stays private.', 3400, 'v5-f0'],
      [[6, 7], '<b>cart.js</b> imports exactly the names it needs, in braces: a <b>named import</b>.', 3400, 'v5-l1'],
      [[8, 13, 14], 'cart.js has one <b>default export</b>. main.js imports it with no braces and may give it any name.', 3600, 'v5-l2'],
      [[17, 18], 'The page loads only the entry file with <b>type="module"</b>. The browser follows the imports from there.', 3600, 'v5-html'],
      [[14, 15], 'The browser fetches the whole graph, then runs it <b>dependencies first</b>: money.js, cart.js, main.js. The result is ¥2,178.', 4000, 'v5-con'],
      [[20], 'You cannot assign to an import: that throws a TypeError. Change values only inside the module that owns them.', 3600, 'v5-con'],
      [[22, 23, 24, 25], 'Dynamic <b>import()</b> loads chart.js on the first click. Bundlers turn this into a separate small file.', 3800, 'v5-chart'],
      [[1, 7, 14], 'Modules give each file its own scope and a clear list of what goes in and out.', 3400]
    ])
  });

  /* ======================= 6. The DOM and events ======================= */
  var LI6 = ['Tea', 'Ken', 'Rent', 'Dentist'];
  var LX6 = [40, 230, 420, 610], CX6 = LX6.map(function (x) { return x + 75; });
  var PATH6 = ['v6-doc', 'v6-body', 'v6-ul', 'v6-li1', 'v6-bt1'];
  if (LI6.length !== 4 || CX6[3] !== 685 || PATH6.length !== 5) throw new Error('dom-events: data');
  var C6 = { code: {
    doc: 'document', body: 'body', ul: 'ul#todos', li: LI6.map(function (t) { return 'li "' + t + '"'; }), bt: 'button.del',
    sel: 'list = querySelector("#todos")', lis: 'listener', tg: 'e.target = button.del', ct: 'e.currentTarget = ul',
    ph: ['1 capture ↓', '2 target · 3 bubble ↑'],
    con: [[['// 3 items, 3 buttons', 'm']], [['list', 'm'], ['<ul id="todos">', 'g']],
      [['list.children.length', 'm'], ['4', 'g']], [['click on the × next to "Ken"', 'm']], [['handler on ul runs (bubble)', 'g']],
      [['e.target.closest("button.del")', 'm'], ['<button class="del">', 'g'], ['btn.closest("li")', 'm'], ['<li>Ken …</li>', 'g']],
      [['btn.closest("li").remove()', 'm'], ['list.children.length  // 3', 'g']],
      [['per button: 1 listener each', 'm'], ['delegated: 1 listener total', 'g']],
      [['e.preventDefault()', 'm'], ['// no page reload', 'g']]]
  } };
  var R6 = function (a, k) {
    K.on(a, 'v6-doc v6-body v6-ul v6-wd v6-wb', true);
    [0, 1, 2].forEach(function (i) {
      var gone = i === 1 && k >= 6;
      K.on(a, 'v6-li' + i + ' v6-bt' + i + ' v6-wl' + i + ' v6-wt' + i, !gone);
    });
    K.on(a, 'v6-li3 v6-wl3', k >= 2);
    K.tone(a, 'v6-li3', k === 2 ? 'green' : k === 7 ? 'green' : 'gray');
    var cap = k === 3, bub = k === 4 || k === 5;
    ['v6-doc', 'v6-body', 'v6-ul', 'v6-li0', 'v6-li1', 'v6-li2', 'v6-bt0', 'v6-bt1', 'v6-bt2'].forEach(function (id) {
      var onPath = PATH6.indexOf(id) >= 0;
      K.tone(a, id, (cap && onPath) ? 'blue' : (bub && onPath) ? 'amber' : (id === 'v6-ul' && (k === 1 || k >= 4)) ? 'purple' : 'gray');
    });
    K.wt(a, 'v6-wd v6-wb v6-wl1 v6-wt1', cap ? 'tjavascript-blue' : bub ? 'tjavascript-amber' : '');
    K.on(a, 'v6-sel', k === 1);
    K.on(a, 'v6-lis', k >= 4 && k <= 7);
    K.on(a, 'v6-ph', cap || bub);
    a.text(P + 'v6-ph', esc(C6.code.ph[cap ? 0 : 1]));
    K.on(a, 'v6-tg v6-ct', k === 5);
    K.on(a, 'v6-n2', k === 2);
    K.on(a, 'v6-n7', k === 7);
    K.on(a, 'v6-n8', k === 8);
    K.on(a, 'v6-con', true);
    K.txt(a, 'v6-conb', K.lines(C6.code.con[k]));
    K.on(a, 'v6-moral', k === 8);
  };
  var node6 = function (id, x, y, w, t) { return K.box(id, x, y, w, '<div class="hd">' + esc(t) + '</div>', 'gray', 'tjavascript-node'); };
  S.push({
    level: 'mid', id: 'dom-events', title: 'The DOM and Events', pillar: 'Browser', file: 'todos.js',
    tag: 'The page is a <b>tree</b> of nodes you can find, change and listen to. A click travels <b>down</b> the tree and <b>bubbles</b> back up.',
    code: [
      '<ul id="todos">',
      '  <li>Tea <button class="del">×</button></li>',
      '  <li>Ken <button class="del">×</button></li>',
      '  <li>Rent <button class="del">×</button></li>',
      '</ul>',
      '',
      'const list = document.querySelector("#todos");',
      '',
      'const li = document.createElement("li");',
      'li.textContent = "Dentist";  // safe text',
      'list.append(li);',
      '',
      '// one listener for all buttons, even new ones',
      'list.addEventListener("click", (e) => {',
      '  const btn = e.target.closest("button.del");',
      '  if (!btn) return;',
      '  btn.closest("li").remove();',
      '});',
      '',
      'form.addEventListener("submit", (e) => {',
      '  e.preventDefault();  // stay on the page',
      '  addTodo(input.value);',
      '});'
    ].join('\n'),
    html: K.svg(K.wire('v6-wd', 'M 415 54 L 415 76', { marker: 'none' }) + K.wire('v6-wb', 'M 415 116 L 415 138', { marker: 'none' }) +
        CX6.map(function (cx, i) { return K.wire('v6-wl' + i, 'M 415 178 L ' + cx + ' 206', { marker: 'none' }); }).join('') +
        [0, 1, 2].map(function (i) { return K.wire('v6-wt' + i, 'M ' + CX6[i] + ' 246 L ' + CX6[i] + ' 270', { marker: 'none' }); }).join('')) +
      node6('v6-doc', 340, 14, 150, C6.code.doc) + node6('v6-body', 340, 76, 150, C6.code.body) + node6('v6-ul', 340, 138, 150, C6.code.ul) +
      LI6.map(function (t, i) { return node6('v6-li' + i, LX6[i], 206, 150, C6.code.li[i]); }).join('') +
      [0, 1, 2].map(function (i) { return node6('v6-bt' + i, LX6[i] + 15, 270, 120, C6.code.bt); }).join('') +
      K.chip('v6-sel', 520, 146, esc(C6.code.sel), 'purple') +
      K.chip('v6-lis', 250, 146, C6.code.lis, 'purple') +
      K.chip('v6-ph', 20, 30, '', 'blue') +
      K.chip('v6-tg', 20, 330, esc(C6.code.tg), 'amber') +
      K.chip('v6-ct', 250, 330, esc(C6.code.ct), 'purple') +
      K.note('v6-n2', 20, 330, 470, '<b>textContent</b> treats text as text. Putting user input into <b>innerHTML</b> can run injected code (XSS).', 'green') +
      K.note('v6-n7', 20, 330, 470, 'One listener on the parent handles every child, including <b>Dentist</b>, added after the listener.', 'green') +
      K.note('v6-n8', 20, 330, 470, 'A form submit reloads the page by default. <b>e.preventDefault()</b> keeps you on the page.', 'blue') +
      K.con('v6-con', 520, 312, 260) +
      K.moral('v6-moral', 'Listen high in the tree, act on e.target'),
    steps: K.steps(R6, [
      [[0, 1, 2, 3, 4], 'The browser turns HTML into the <b>DOM</b>: a tree of nodes, with document at the top.'],
      [[6], '<b>querySelector</b> finds the first node that matches a CSS selector: here the list.', 3400, 'v6-ul'],
      [[8, 9, 10], 'Create a node, set its text, and <b>append</b> it: the page updates at once.', 3600, 'v6-li3'],
      [[13], 'A click on a × button. First the event travels <b>down</b> from document to the button: the capture phase.', 3800, 'v6-ph'],
      [[13], 'Then it reaches the target and <b>bubbles up</b> again. The listener on the ul runs on the way up.', 3800, 'v6-lis'],
      [[14, 15], '<b>e.target</b> is what was clicked; <b>e.currentTarget</b> is where the listener sits. <b>closest()</b> walks up to the button.', 4000, 'v6-tg'],
      [[16], 'Remove the whole li. One listener did it, without knowing which button exists.', 3400, 'v6-con'],
      [[12, 13], 'This is <b>event delegation</b>: one listener instead of one per button, and new items work for free.', 3800, 'v6-li3'],
      [[19, 20, 21, 22], 'Some events have a default action. <b>preventDefault</b> stops it, so the app handles the submit itself.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'objects-references': {
      facts: [['Reference', 'What a variable holds for an object: a pointer to it, not a copy'],
        ['Shallow copy', '{ ...obj } or Object.assign: new top level, nested objects still shared'],
        ['structuredClone', 'Built-in deep copy (handles Date, Map, Set; not functions or DOM nodes)'],
        ['?? and ?.', 'Nullish fallback and optional chaining: react only to null and undefined']],
      pitfalls: ['Changing a function argument object and surprising the caller.',
        'Using JSON.parse(JSON.stringify(x)) as a deep copy: Dates become strings, undefined disappears.',
        'Writing price || 100 when 0 is a valid price: use ??.'],
      uses: ['State updates in UI libraries expect a new object, not a changed one: { ...state, plan: "pro" }.',
        'Reading deep API responses safely: order?.customer?.address?.city ?? "unknown".'],
      interview: [{ q: 'Why is {} === {} false?', a: 'Each literal makes a new object, and === on objects compares references (identity), not contents.' },
        { q: 'What is the difference between || and ??', a: '|| falls back on any falsy value (0, "", false...). ?? falls back only on null or undefined.' }]
    },
    'modules': {
      facts: [['ES module', 'A file loaded with import/export; own scope, strict mode, runs once'],
        ['Named export', 'export const x; imported with { x } and the exact name'],
        ['Default export', 'One per module; imported without braces under any name'],
        ['import()', 'Dynamic import: loads a module at run time and returns a promise']],
      pitfalls: ['Forgetting type="module" on the script tag: import then throws a syntax error.',
        'Opening the page as a file:// URL: browsers block module loading there. Serve it over http.',
        'Circular imports between two modules that use each other\'s values at load time.'],
      uses: ['Splitting a front end into small files that a bundler (such as Vite or esbuild) combines.',
        'Code splitting: load a heavy chart or editor library only when the user opens it.'],
      interview: [{ q: 'Named vs default exports: which do you prefer?', a: 'Many teams prefer named exports: one spelling everywhere, better auto-import and safer renames. Default is fine for one main thing per file.' },
        { q: 'When does a module run?', a: 'Once, the first time it is imported; later imports reuse the same instance. Dependencies run before the module that imports them.' }]
    },
    'dom-events': {
      facts: [['DOM', 'The live tree of nodes the browser builds from HTML'],
        ['Bubbling', 'After reaching its target, an event travels back up through the ancestors'],
        ['Delegation', 'One listener on a parent handles events from many children'],
        ['target · currentTarget', 'The element clicked · the element whose listener is running']],
      pitfalls: ['Inserting user text with innerHTML: an XSS hole. Use textContent or escape it.',
        'Adding a listener to each item in a list that changes, then forgetting new items.',
        'Calling stopPropagation everywhere: other code (analytics, menus) stops seeing events.'],
      uses: ['Lists, tables and menus with many items, where delegation keeps one listener.',
        'Forms that validate and submit with fetch, using preventDefault.'],
      interview: [{ q: 'What is event delegation and why use it?', a: 'Listening on a common ancestor and checking e.target. Fewer listeners, and it works for elements added later.' },
        { q: 'textContent or innerHTML?', a: 'textContent for text, always for user input. innerHTML parses HTML, so untrusted input can inject scripts.' }]
    }
  });
})();
