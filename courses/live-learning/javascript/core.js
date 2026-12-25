/* JavaScript track: Foundations lessons (level 'core') + the small stage kit (window.TJS) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code and console output shown on stage live under a `code` key, so they stay in English in Japanese.
 * Every class and id starts with tjavascript- (CSS: core.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tjavascript-';
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var ids = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return P + x; }).join(' '); };
  var K = window.TJS = {
    P: P, I: I, svg: svg, esc: esc, ids: ids,
    wire: function (id, d, o) { return wire(P + id, d, o); },
    box: function (id, x, y, w, html, tone, more) { return I(P + id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' + (more ? ' ' + more : '') }); },
    chip: function (id, x, y, html, tone) { return I(P + id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(P + id, x, y, html, { w: w, cls: 'tjavascript-note ' + (tone || 'amber') + ' hidden' }); },
    region: function (id, x, y, w, h, html, tone) { return I(P + id, x, y, html, { w: w, h: h, cls: 'tjavascript-region ' + (tone || 'gray') + ' hidden' }); },
    con: function (id, x, y, w, h, title) {
      return I(P + id, x, y, '<div class="tjavascript-con-h">' + (title || 'Console') + '</div><div class="tjavascript-con-b" id="' + P + id + 'b"></div>', { w: w, h: h, cls: 'tjavascript-con hidden' });
    },
    plain: function (id, x, y, html, o) { o = o || {}; return I(P + id, x, y, html, { w: o.w, h: o.h, cls: (o.cls || '') + ' hidden', style: o.style }); },
    moral: function (id, text) { return I(P + id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, cls) { return '<div class="tjavascript-code' + (cls ? ' ' + cls : '') + '">' + esc(s) + '</div>'; },
    field: function (id, l, r) { return '<div class="field" id="' + P + id + '"><i>' + l + '</i><b id="' + P + id + 'v">' + r + '</b></div>'; },
    /* console lines: [[text, cls]] with cls '' | 'e' (error) | 'g' (good) | 'm' (muted) */
    lines: function (rows) { return rows.map(function (r) { return '<div class="' + (r[1] || '') + '">' + esc(r[0]) + '</div>'; }).join(''); },
    /* show/hide (boxes) or draw/undraw (svg wires) */
    on: function (a, list, cond) {
      String(list).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(P + id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(P + id, 'drawn'); else a.rm(P + id, 'drawn'); }
        else if (cond) a.show(P + id); else a.hide(P + id);
      });
    },
    tone: function (a, list, t) { a.rm(ids(list), TONES); if (t) a.add(ids(list), t); },
    cls: function (a, list, c, cond) { if (cond) a.add(ids(list), c); else a.rm(ids(list), c); },
    /* a wire's colour: '' | 'tjavascript-ok' | 'tjavascript-bad' | 'tjavascript-blue' | 'tjavascript-amber' */
    wt: function (a, list, t) { a.rm(ids(list), 'tjavascript-ok tjavascript-bad tjavascript-blue tjavascript-amber'); if (t) a.add(ids(list), t); },
    txt: function (a, id, html) { a.text(P + id, html); },
    mv: function (a, id, x, y) { a.move(P + id, x, y); },
    css: function (a, id, prop, val) { a.css(P + id, prop, val); },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(P + r[3]); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. Values and types ======================= */
  var V1 = ['Kumo', 42, true, null, undefined, BigInt(10), { id: 7 }, [1, 2], function () { return 1; }];
  var V1_T = V1.map(function (v) { return typeof v; });
  if (V1_T.join() !== 'string,number,boolean,object,undefined,bigint,object,object,function') throw new Error('values-types: typeof');
  if ('5' + 1 !== '51' || '5' - 1 !== 4 || Number('5') + 1 !== 6 || String(0.1 + 0.2) !== '0.30000000000000004') throw new Error('values-types: coercion');
  /* eslint-disable-next-line eqeqeq */
  if (!(0 == '') || !(null == undefined) || (0 === '') || !Number.isNaN(Number('abc'))) throw new Error('values-types: equality');
  var FALSY1 = [false, 0, -0, BigInt(0), '', null, undefined, NaN];
  if (FALSY1.some(Boolean) || !['0', 'false', [], {}].every(Boolean)) throw new Error('values-types: truthy');
  var C1 = { code: {
    vals: ['"Kumo"', '42', 'true', 'null', 'undefined', '10n', '{ id: 7 }', '[1, 2]', '() => 1'],
    co: [['"5" + 1', '"51"'], ['"5" - 1', '4'], ['Number("5") + 1', '6']],
    eq: [['0 == ""', 'true'], ['null == undefined', 'true'], ['0 === ""', 'false'], ['"5" === 5', 'false']],
    falsy: 'false  0  -0  0n  ""  null  undefined  NaN', truthy: '"0"  "false"  []  {}',
    num: [['0.1 + 0.2', String(0.1 + 0.2)], ['Number("abc")', 'NaN'], ['NaN === NaN', 'false'], ['Number.isNaN(NaN)', 'true']]
  } };
  var R1 = function (a, k) {
    K.on(a, 'v1-tbl', true);
    V1.forEach(function (v, i) {
      var shown = k >= 3 || (k >= 1 && [0, 1, 2, 4, 5].indexOf(i) >= 0) || (k >= 2 && i === 3);
      K.txt(a, 'v1-r' + i + 'v', shown ? '"' + V1_T[i] + '"' : '?');
      K.cls(a, 'v1-r' + i, 'tjavascript-goodf', k === 1 && shown);
      K.cls(a, 'v1-r' + i, 'tjavascript-badf', i === 3 && (k === 2 || k === 8));
      K.cls(a, 'v1-r' + i, 'tjavascript-hot', k === 3 && i >= 6);
    });
    K.on(a, 'v1-n0', k === 0);
    K.on(a, 'v1-n1', k === 1);
    K.on(a, 'v1-n2', k === 2);
    K.on(a, 'v1-n3', k === 3);
    K.on(a, 'v1-co v1-n4', k === 4);
    K.on(a, 'v1-eq', k === 5 || k === 8);
    K.on(a, 'v1-n5', k === 5);
    K.on(a, 'v1-fa v1-tr v1-n6', k === 6);
    K.on(a, 'v1-nm v1-n7', k === 7);
    K.on(a, 'v1-moral', k === 8);
  };
  S.push({
    level: 'core', id: 'values-types', title: 'Values and Types', pillar: 'Values', file: 'values.js',
    tag: 'Every value has a <b>type</b>. Know which one you hold, compare with <b>===</b>, and convert on purpose instead of by accident.',
    code: [
      '// Kumo Books · a fictional shop',
      'const title = "Kumo";  // string',
      'const stock = 42;      // number',
      'const inPrint = true;  // boolean',
      'let coupon = null;     // empty on purpose',
      'let note;              // never set',
      'const views = 10n;     // bigint',
      'const book = { id: 7 }; // object',
      'const tags = [1, 2];   // object (array)',
      'const f = () => 1;     // function',
      '',
      'typeof null;           // "object" (bug)',
      'Array.isArray(tags);   // true',
      '',
      '"5" + 1;          // "51" (+ joins text)',
      '"5" - 1;          // 4 (- converts)',
      'Number("5") + 1;  // 6 (convert first)',
      '',
      '0 == "";           // true  (loose)',
      'null == undefined; // true',
      '0 === "";          // false (strict)',
      '',
      'if ("0") { /* runs: non-empty */ }',
      'if (0)   { /* skipped: falsy */ }',
      '',
      '0.1 + 0.2; // 0.30000000000000004',
      'Number.isNaN(Number("abc")); // true'
    ].join('\n'),
    html:
      K.box('v1-tbl', 20, 14, 330, '<div class="tjavascript-hd">value → typeof</div>' +
        C1.code.vals.map(function (v, i) { return K.field('v1-r' + i, esc(v), '?'); }).join(''), 'blue') +
      K.note('v1-n0', 380, 30, 400, 'JavaScript has <b>7 primitive types</b>: string, number, boolean, undefined, null, bigint and symbol. Everything else is an <b>object</b>.', 'blue') +
      K.note('v1-n1', 380, 30, 400, 'Primitives are simple values that never change in place. <b>typeof</b> returns the type name as a string.', 'green') +
      K.note('v1-n2', 380, 30, 400, '<b>typeof null</b> is "object": a mistake from the very first version, kept so old sites keep working. Test for it with <b>value === null</b>.', 'red') +
      K.note('v1-n3', 380, 30, 400, 'Arrays and functions are objects too. typeof cannot spot an array, so use <b>Array.isArray(tags)</b>.', 'amber') +
      K.box('v1-co', 380, 20, 400, '<div class="tjavascript-hd">Coercion: automatic conversion</div>' +
        C1.code.co.map(function (r, i) { return K.field('v1-c' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v1-n4', 380, 190, 400, 'A form field always gives a <b>string</b>. <b>+</b> then joins text, so convert with <b>Number()</b> before you add.', 'red') +
      K.box('v1-eq', 380, 20, 400, '<div class="tjavascript-hd">== converts, === does not</div>' +
        C1.code.eq.map(function (r, i) { return K.field('v1-e' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      K.note('v1-n5', 380, 222, 400, '<b>===</b> compares type and value with no conversion. Make it your default.', 'green') +
      K.box('v1-fa', 380, 20, 400, '<div class="tjavascript-hd">The 8 falsy values</div>' + K.code(C1.code.falsy), 'red') +
      K.box('v1-tr', 380, 116, 400, '<div class="tjavascript-hd">Truthy, even if they look empty</div>' + K.code(C1.code.truthy), 'green') +
      K.note('v1-n6', 380, 212, 400, '<b>if (x)</b> turns x into true or false. Only the 8 values in the red box become false.', 'amber') +
      K.box('v1-nm', 380, 20, 400, '<div class="tjavascript-hd">Number surprises</div>' +
        C1.code.num.map(function (r, i) { return K.field('v1-m' + i, esc(r[0]), esc(r[1])); }).join(''), 'gray') +
      K.note('v1-n7', 380, 222, 400, 'Numbers are 64-bit floating point. Keep <b>yen as whole numbers</b>, and test NaN with <b>Number.isNaN</b>.', 'amber') +
      K.moral('v1-moral', 'Know the type, compare with ===, convert on purpose'),
    steps: K.steps(R1, [
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], 'Nine values from a small shop. Each one has a <b>type</b>, and the type decides how operators treat it.'],
      [[1, 2, 3, 5, 6], '<b>typeof</b> names the primitive: "string", "number", "boolean", "undefined", "bigint".', 3600, 'v1-tbl'],
      [[4, 11], '<b>null</b> means "empty on purpose", yet typeof says "object". It is a famous old bug: check with <b>=== null</b>.', 3800, 'v1-r3'],
      [[7, 8, 9, 12], 'Objects, arrays and functions are all objects underneath. <b>Array.isArray</b> is the reliable array test.'],
      [[14, 15, 16], '<b>Coercion</b>: with a string, <b>+</b> joins text ("51") while <b>-</b> converts to a number (4).', 3800, 'v1-co'],
      [[18, 19, 20], '<b>==</b> converts before it compares, so 0 == "" is true. <b>===</b> never converts: use it every time.', 3800, 'v1-eq'],
      [[22, 23], 'In an <b>if</b>, every value becomes true or false. Learn the 8 falsy values; everything else is truthy, even "0" and [].', 4000],
      [[25, 26], 'Numbers are floats: <b>0.1 + 0.2</b> is not exactly 0.3, and <b>NaN</b> is not even equal to itself.', 3800, 'v1-nm'],
      [[20], 'Three habits prevent most type bugs: know the type, compare with <b>===</b>, and <b>convert on purpose</b>.', 3400]
    ])
  });

  /* ======================= 2. Scope and closures ======================= */
  var mk2 = function () { var count = 0; return function () { count += 1; return count; }; };
  var c2a = mk2(), c2b = mk2();
  var OUT2 = [c2a(), c2a(), c2b()];
  if (OUT2.join() !== '1,2,1') throw new Error('scope-closures: counters');
  var LOOP2 = { varOut: [], letOut: [] };
  (function () {
    var fns = [], j;
    for (j = 0; j < 3; j++) fns.push(function () { return j; });
    LOOP2.varOut = fns.map(function (f) { return f(); });
  })();
  for (let q = 0; q < 3; q++) LOOP2.letOut.push((function (n) { return n; })(q));
  if (LOOP2.varOut.join() !== '3,3,3' || LOOP2.letOut.join() !== '0,1,2') throw new Error('scope-closures: loop');
  var C2 = { code: {
    con: [
      [['rate = 0.2;', 'm'], ['TypeError: Assignment to constant variable.', 'e'], ['count = count + 1;   // fine: let', 'm'], ['1', 'g']],
      [['cart.push("pen");', 'm'], ['[ "pen" ]', 'g'], ['cart = [];', 'm'], ['TypeError: Assignment to constant variable.', 'e']],
      [['console.log(msg);    // outside the block', 'm'], ['ReferenceError: msg is not defined', 'e']],
      [['console.log(total);  // before the let line', 'm'], ["ReferenceError: Cannot access 'total' before initialization", 'e']],
      [['const c1 = makeCounter();', 'm']],
      [['const c1 = makeCounter();', 'm'], ['typeof c1  // "function"', 'g']],
      [['c1();  c1();  c2();', 'm'], [OUT2.join('   '), 'g']],
      [['// var: one shared i', 'm'], [LOOP2.varOut.join(' '), 'e'], ['// let: a new i per turn', 'm'], [LOOP2.letOut.join(' '), 'g']],
      [['c1();  c1();  c2();', 'm'], [OUT2.join('   '), 'g']]
    ],
    rate: 'const rate', count: 'let count', cart: 'const cart', cartV: '[ "pen" ]', blk: 'if (member) { … }', msg: 'let msg',
    tdzA: 'block starts', tdzB: 'let total = 5;', tdz: 'temporal dead zone',
    outer: 'makeCounter() scope', inner: '() => ++count', c1: 'c1', c2: 'c2',
    vI: 'var i', lI: ['let i', 'let i', 'let i']
  } };
  var R2 = function (a, k) {
    var early = k <= 3, cl = k >= 4 && k <= 6 || k === 8;
    K.on(a, 'v2-glob', early);
    K.on(a, 'v2-rate v2-count', early);
    K.tone(a, 'v2-rate', k === 0 ? 'red' : 'blue');
    K.txt(a, 'v2-countfv', k >= 0 ? '1' : '0');
    K.on(a, 'v2-cart', k >= 1 && early);
    K.tone(a, 'v2-cart', k === 1 ? 'green' : 'blue');
    K.on(a, 'v2-blk', k >= 2 && early);
    K.tone(a, 'v2-blk', k === 2 ? 'red' : 'gray');
    K.on(a, 'v2-x', k === 2);
    K.on(a, 'v2-tdz', k === 3);
    K.on(a, 'v2-outer', cl);
    K.on(a, 'v2-inner v2-w0', k >= 5 && cl);
    K.on(a, 'v2-bag', k >= 5 && cl);
    K.on(a, 'v2-c1 v2-c2', (k === 6 || k === 8));
    K.txt(a, 'v2-outerfv', k >= 6 ? '2 (c1) · 1 (c2)' : '0');
    K.on(a, 'v2-var v2-let', k === 7);
    K.on(a, 'v2-con', true);
    K.txt(a, 'v2-conb', K.lines(C2.code.con[k]));
    K.on(a, 'v2-n4', k === 4);
    K.on(a, 'v2-n5', k === 5);
    K.on(a, 'v2-moral', k === 8);
  };
  S.push({
    level: 'core', id: 'scope-closures', title: 'Scope and Closures', pillar: 'Functions', file: 'counter.js',
    tag: '<b>const</b> and <b>let</b> live inside their block. A function <b>remembers</b> the variables around it: that memory is a closure.',
    code: [
      'const rate = 0.1;  // cannot be reassigned',
      'let count = 0;     // can change',
      'count = count + 1;',
      '',
      'const cart = [];',
      'cart.push("pen");  // OK: the array changes,',
      '                   // the name stays put',
      'if (member) {',
      '  let msg = "Welcome back";',
      '}',
      'console.log(msg);  // ReferenceError',
      '',
      'console.log(total); // ReferenceError (TDZ)',
      'let total = 5;',
      '',
      'function makeCounter() {',
      '  let count = 0;',
      '  return () => ++count; // remembers count',
      '}',
      'const c1 = makeCounter();',
      'const c2 = makeCounter();',
      'c1(); c1(); c2();  // 1 2 1',
      '',
      'for (var i = 0; i < 3; i++)',
      '  setTimeout(() => log(i));  // 3 3 3',
      'for (let i = 0; i < 3; i++)',
      '  setTimeout(() => log(i));  // 0 1 2'
    ].join('\n'),
    html: svg(K.wire('v2-w0', 'M 250 238 L 250 116')) +
      K.region('v2-glob', 20, 14, 450, 360, '<div class="tjavascript-hd">Module scope</div>', 'gray') +
      K.box('v2-rate', 40, 50, 190, '<div class="hd">' + C2.code.rate + '</div>' + K.field('v2-ratef', 'value', '0.1'), 'blue') +
      K.box('v2-count', 250, 50, 200, '<div class="hd">' + C2.code.count + '</div>' + K.field('v2-countf', 'value', '0'), 'blue') +
      K.box('v2-cart', 40, 150, 190, '<div class="hd">' + C2.code.cart + '</div>' + K.field('v2-cartf', 'value', esc(C2.code.cartV)), 'blue') +
      K.box('v2-blk', 250, 150, 200, '<div class="hd">' + esc(C2.code.blk) + '</div><div class="chip purple">' + C2.code.msg + '</div>', 'gray') +
      K.note('v2-x', 250, 262, 200, '<b>msg</b> exists only inside its { } block.', 'red') +
      K.note('v2-tdz', 40, 262, 410, 'From the start of the block to <b>let total</b>, the name exists but cannot be used: the <b>temporal dead zone</b>.', 'red') +
      K.box('v2-outer', 40, 30, 330, '<div class="hd">' + C2.code.outer + '</div>' + K.field('v2-outerf', 'count', '0'), 'purple') +
      K.box('v2-inner', 130, 240, 240, '<div class="hd">' + esc(C2.code.inner) + '</div><div class="tjavascript-sub">the returned function</div>', 'blue') +
      K.chip('v2-bag', 262, 160, 'closure keeps count alive', 'amber') +
      K.box('v2-c1', 40, 320, 150, '<div class="hd">c1</div><div class="tjavascript-sub">own count: 2</div>', 'green') +
      K.box('v2-c2', 220, 320, 150, '<div class="hd">c2</div><div class="tjavascript-sub">own count: 1</div>', 'green') +
      K.box('v2-var', 40, 40, 420, '<div class="hd">' + C2.code.vI + '</div><div class="tjavascript-sub">One variable for the whole loop. When the timers run, the loop has finished and i is 3.</div>', 'red') +
      K.box('v2-let', 40, 190, 420, '<div class="hd">' + C2.code.lI.join(' · ') + '</div><div class="tjavascript-sub">A fresh i for every turn, so each timer remembers its own value.</div>', 'green') +
      K.note('v2-n4', 40, 150, 330, 'Calling <b>makeCounter()</b> creates a new scope with its own <b>count = 0</b>.', 'blue') +
      K.note('v2-n5', 400, 250, 380, 'The function returns, but the inner arrow still <b>points to count</b>, so count is not thrown away.', 'amber') +
      K.con('v2-con', 490, 20, 290, 210) +
      K.moral('v2-moral', 'Prefer const, use let when it changes, never var'),
    steps: K.steps(R2, [
      [[0, 1, 2], '<b>const</b> locks the name: reassigning it throws a TypeError. <b>let</b> can be given a new value.', 3800, 'v2-rate'],
      [[4, 5, 6], 'const locks the <b>name</b>, not the value. You can push into a const array; you cannot point cart at a new array.', 3800, 'v2-cart'],
      [[7, 8, 9, 10], 'let and const are <b>block scoped</b>: msg lives only inside the braces of the if.', 3600, 'v2-blk'],
      [[12, 13], 'Before its let line, the name is in the <b>temporal dead zone</b>: using it throws instead of giving undefined.', 3800],
      [[15, 16, 19], 'Now a function factory. Each call to <b>makeCounter</b> makes a fresh scope with its own count.', 3400, 'v2-outer'],
      [[17], 'It returns an arrow that uses count. The arrow <b>closes over</b> count: a <b>closure</b>.', 3600, 'v2-bag'],
      [[19, 20, 21], 'c1 and c2 each remember a <b>separate</b> count, so the calls give 1, 2, then 1. Private state, no class needed.', 3800, 'v2-con'],
      [[23, 24, 25, 26], 'The classic trap: <b>var</b> shares one i, so the timers print 3 3 3. <b>let</b> makes one i per turn: 0 1 2.', 4000],
      [[0, 1], 'Rules of thumb: <b>const</b> by default, <b>let</b> when the value changes, and leave <b>var</b> in old code.', 3400]
    ])
  });

  /* ======================= 3. Array methods ======================= */
  var CART3 = [
    { name: 'Notebook', yen: 480, qty: 2 }, { name: 'Pen', yen: 120, qty: 5 },
    { name: 'Lamp', yen: 3200, qty: 1 }, { name: 'Tape', yen: 90, qty: 0 }
  ];
  var KEEP3 = CART3.filter(function (i) { return i.qty > 0; });
  var LINES3 = KEEP3.map(function (i) { return i.yen * i.qty; });
  var ACC3 = [0];
  LINES3.forEach(function (n) { ACC3.push(ACC3[ACC3.length - 1] + n); });
  var TOTAL3 = LINES3.reduce(function (s, n) { return s + n; }, 0);
  var SORT3 = [3200, 480, 120].sort();
  var SORTN3 = [3200, 480, 120].sort(function (x, y) { return x - y; });
  if (KEEP3.length !== 3 || LINES3.join() !== '960,600,3200' || TOTAL3 !== 4760 || ACC3.join() !== '0,960,1560,4760' ||
      SORT3.join() !== '120,3200,480' || SORTN3.join() !== '120,480,3200' || CART3.length !== 4) throw new Error('array-methods: data');
  var FIND3 = CART3.find(function (i) { return i.yen > 1000; }).name;
  var C3 = { code: {
    acc: ACC3.join(' → '), total: '¥' + TOTAL3.toLocaleString('en-US'),
    m: ['filter(i => i.qty > 0)', 'map(i => i.yen * i.qty)', 'reduce((sum, n) => sum + n, 0)'],
    q: [['find(i => i.yen > 1000)', FIND3], ['some(i => i.qty === 0)', 'true'], ['every(i => i.yen > 0)', 'true']],
    s: [['[3200, 480, 120].sort()', '[' + SORT3.join(', ') + ']'], ['.sort((a, b) => a - b)', '[' + SORTN3.join(', ') + ']']],
    len: 'cart.length  // still 4'
  } };
  var X3 = [20, 215, 410, 605];
  var R3 = function (a, k) {
    CART3.forEach(function (it, i) {
      K.on(a, 'v3-i' + i, k <= 5);
      K.cls(a, 'v3-i' + i, 'tjavascript-gone', i === 3 && k >= 1 && k <= 4);
      K.tone(a, 'v3-i' + i, i === 3 && k >= 1 && k <= 4 ? 'red' : k === 5 ? 'gray' : 'blue');
    });
    K.on(a, 'v3-m0', k === 1);
    K.on(a, 'v3-m1', k === 2);
    K.on(a, 'v3-m2', k === 3 || k === 4);
    LINES3.forEach(function (n, i) {
      K.on(a, 'v3-n' + i + ' v3-w' + i, k >= 2 && k <= 4);
      K.tone(a, 'v3-n' + i, k >= 3 && (k === 4 || i === 0) ? 'green' : 'amber');
    });
    K.on(a, 'v3-acc', k === 3 || k === 4);
    K.txt(a, 'v3-accv', k === 3 ? ACC3.slice(0, 2).join(' → ') : C3.code.acc);
    K.on(a, 'v3-chain', k === 5);
    K.on(a, 'v3-q', k === 6);
    K.on(a, 'v3-s', k === 7 || k === 8);
    K.cls(a, 'v3-s0', 'tjavascript-badf', k === 7);
    K.cls(a, 'v3-s1', 'tjavascript-goodf', k >= 7);
    K.on(a, 'v3-n6', k === 6);
    K.on(a, 'v3-n7', k === 7);
    K.on(a, 'v3-tot', k >= 6);
    K.on(a, 'v3-moral', k === 8);
  };
  S.push({
    level: 'core', id: 'array-methods', title: 'Arrays: filter, map, reduce', pillar: 'Data', file: 'cart.js',
    tag: 'Turn a list into an answer with small steps: <b>filter</b> keeps some items, <b>map</b> changes each one, <b>reduce</b> folds them into one value.',
    code: [
      'const cart = [',
      '  { name: "Notebook", yen: 480,  qty: 2 },',
      '  { name: "Pen",      yen: 120,  qty: 5 },',
      '  { name: "Lamp",     yen: 3200, qty: 1 },',
      '  { name: "Tape",     yen: 90,   qty: 0 }',
      '];',
      '',
      'const inCart = cart.filter(i => i.qty > 0);',
      'const lines = inCart.map(i => i.yen * i.qty);',
      'const total = lines.reduce((s, n) => s + n, 0);',
      '',
      '// the same, as one chain; cart is not changed',
      'const total2 = cart',
      '  .filter(i => i.qty > 0)',
      '  .map(i => i.yen * i.qty)',
      '  .reduce((sum, n) => sum + n, 0);',
      '',
      'cart.find(i => i.yen > 1000);  // Lamp',
      'cart.some(i => i.qty === 0);   // true',
      'cart.every(i => i.yen > 0);    // true',
      '',
      '[3200, 480, 120].sort();',
      '// [120, 3200, 480]  text order!',
      '[3200, 480, 120].sort((a, b) => a - b);',
      '// [120, 480, 3200]'
    ].join('\n'),
    html: svg(LINES3.map(function (n, i) { return K.wire('v3-w' + i, 'M ' + (X3[i] + 87) + ' 118 L ' + (X3[i] + 87) + ' 150'); }).join('')) +
      CART3.map(function (it, i) {
        return K.box('v3-i' + i, X3[i], 24, 175, '<div class="hd">' + it.name + '</div>' + K.code('¥' + it.yen + ' × ' + it.qty, 'tjavascript-dim'), 'blue');
      }).join('') +
      LINES3.map(function (n, i) { return K.chip('v3-n' + i, X3[i] + 52, 156, '¥' + n, 'amber'); }).join('') +
      K.chip('v3-m0', 20, 206, esc(C3.code.m[0]), 'purple') +
      K.chip('v3-m1', 20, 206, esc(C3.code.m[1]), 'purple') +
      K.chip('v3-m2', 20, 206, esc(C3.code.m[2]), 'purple') +
      K.box('v3-acc', 20, 256, 500, '<div class="tjavascript-hd">sum, step by step</div><div class="tjavascript-big" id="' + P + 'v3-accv"></div>', 'green') +
      K.box('v3-chain', 20, 170, 560, '<div class="tjavascript-hd">One chain, a new array at each step</div>' +
        K.code('cart → filter → map → reduce → ' + C3.code.total) + K.code(C3.code.len, 'tjavascript-dim'), 'purple') +
      K.box('v3-q', 20, 24, 470, '<div class="tjavascript-hd">Questions about a list</div>' +
        C3.code.q.map(function (r, i) { return K.field('v3-q' + i, esc(r[0]), esc(r[1])); }).join(''), 'blue') +
      K.box('v3-s', 20, 24, 470, '<div class="tjavascript-hd">sort() compares as text by default</div>' +
        C3.code.s.map(function (r, i) { return K.field('v3-s' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v3-n6', 20, 196, 470, '<b>find</b> returns the first match (or undefined). <b>some</b> and <b>every</b> answer yes/no and stop early.', 'blue') +
      K.note('v3-n7', 20, 160, 470, 'Without a compare function, "3200" sorts before "480" as text. Pass <b>(a, b) => a - b</b> for numbers. sort also changes the array in place.', 'red') +
      K.box('v3-tot', 560, 24, 220, '<div class="tjavascript-hd">cart total</div><div class="tjavascript-big">' + C3.code.total + '</div>', 'green') +
      K.moral('v3-moral', 'Small, pure steps: filter, map, reduce'),
    steps: K.steps(R3, [
      [[0, 1, 2, 3, 4, 5], 'A cart is an <b>array of objects</b>. Tape has qty 0, so it should not count.'],
      [[7], '<b>filter</b> keeps the items where the test is true. Tape is dropped; the result is a new array of 3.', 3600, 'v3-i3'],
      [[8], '<b>map</b> turns each item into something new: here the line total, yen × qty.', 3600],
      [[9], '<b>reduce</b> walks the list with a running value. It starts at 0 and adds the first line: 960.', 3600, 'v3-acc'],
      [[9], 'It keeps going: 960 + 600 = 1560, then + 3200 = <b>4760</b>. Always give the start value (the 0).', 3600, 'v3-accv'],
      [[12, 13, 14, 15], 'Chained together it reads like a sentence. Each step returns a <b>new array</b>; the original cart is untouched.', 3800],
      [[17, 18, 19], 'Need one item or a yes/no? <b>find</b>, <b>some</b> and <b>every</b> stop as soon as they know.', 3600, 'v3-q'],
      [[21, 22, 23, 24], 'The trap: <b>sort()</b> with no argument compares numbers as text. Always pass a compare function.', 3800, 'v3-s0'],
      [[12, 13, 14, 15], 'Small steps that do not change their input are easy to read, test and reuse.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'values-types': {
      facts: [['Primitive', 'string, number, boolean, undefined, null, bigint, symbol: simple values, compared by value'],
        ['Object', 'Everything else (arrays and functions too); compared by reference'],
        ['Coercion', 'Automatic type conversion, for example by +, == or if'],
        ['Falsy', 'false, 0, -0, 0n, "", null, undefined, NaN: the values that act as false']],
      pitfalls: ['Adding form values without converting them: "1200" + 500 is "1200500".',
        'Using == and being surprised that 0 == "" is true. Use === everywhere.',
        'Writing if (count) when 0 is a valid count: 0 is falsy, so the branch is skipped.'],
      uses: ['Reading user input, query strings and JSON, where everything may arrive as text.',
        'Money: keep yen as whole numbers (integers) so rounding errors never appear.'],
      interview: [{ q: 'What is the difference between == and ===?', a: '== converts both sides to a common type before it compares; === compares type and value with no conversion. Prefer ===.' },
        { q: 'Why does typeof null return "object"?', a: 'It is a bug from the first version of JavaScript. Fixing it would break existing sites, so it stays. Check with value === null.' }]
    },
    'scope-closures': {
      facts: [['Block scope', 'let and const exist only inside the nearest { }'],
        ['TDZ', 'Temporal dead zone: a let/const name cannot be used before its declaration line'],
        ['Closure', 'A function together with the variables it remembers from where it was created'],
        ['Hoisting', 'Declarations are known from the start of their scope; var starts as undefined, let/const are in the TDZ']],
      pitfalls: ['Thinking const makes an object frozen. It only stops reassignment; use Object.freeze for a shallow freeze.',
        'Using var in loops with callbacks: every callback sees the final value.',
        'Keeping big objects alive by accident through a closure that lives a long time (for example an event handler).'],
      uses: ['Private state without classes: counters, caches, rate limiters.',
        'Factories that make configured functions, such as makeFormatter("ja-JP").',
        'Event handlers and timers that need to remember values from when they were set up.'],
      interview: [{ q: 'What is a closure?', a: 'A function that keeps access to the variables of the scope where it was created, even after that scope has returned.' },
        { q: 'Why does a var loop with setTimeout print 3 3 3?', a: 'var is function scoped, so all callbacks share one i, which is 3 when they run. let creates a new binding per iteration.' }]
    },
    'array-methods': {
      facts: [['filter', 'New array with the items where the callback returns true'],
        ['map', 'New array of the same length, each item transformed'],
        ['reduce', 'Folds an array into one value with an accumulator; give a start value'],
        ['find · some · every', 'First match · is there any · do all match; they stop early']],
      pitfalls: ['Calling reduce on an empty array with no start value throws a TypeError.',
        'Using map just to loop (and ignoring the result). Use forEach or for...of for side effects.',
        'sort() and reverse() change the array in place; toSorted() and toReversed() return a copy.'],
      uses: ['Totals, counts and group-bys on API data in the browser.',
        'Turning server data into view data: filter the visible rows, map them to cards.'],
      interview: [{ q: 'What does [10, 1, 2].sort() return and why?', a: '[1, 10, 2], because the default sort converts items to strings and compares them as text. Pass (a, b) => a - b.' },
        { q: 'map or forEach?', a: 'map when you want a new array of results; forEach (or for...of) when you only want side effects.' }]
    }
  });
})();
