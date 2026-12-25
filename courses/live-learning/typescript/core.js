/* TypeScript track: Foundations lessons (level 'core') + the small stage kit (window.TSL) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code and compiler messages shown on stage live under a `code` key, so they stay in English in Japanese.
 * Every class and id starts with tsl- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var K = window.TSL = {
    I: I, svg: svg, wire: wire, esc: esc,
    box: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'tsl-note ' + (tone || 'amber') + ' hidden' }); },
    label: function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); },
    err: function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tsl-err hidden' }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id, dim) { return '<div class="tsl-code' + (dim ? ' tsl-dim' : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    field: function (id, l, r) { return '<div class="field" id="' + id + '"><i>' + l + '</i><b>' + r + '</b></div>'; },
    /* show/hide (boxes) or draw/undraw (svg wires) */
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
        else if (cond) a.show(id); else a.hide(id);
      });
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(ids, c); else a.rm(ids, c); },
    /* a wire's colour: '' | 'tsl-ok' | 'tsl-bad' | 'tsl-blue' */
    wtone: function (a, ids, t) { a.rm(ids, 'tsl-ok tsl-bad tsl-blue'); if (t) a.add(ids, t); },
    err2: function (a, id, msg, ok) { a.text(id + 't', esc(msg)); K.cls(a, id, 'tsl-okbox', !!ok); },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    }
  };

  var S = [];

  /* ======================= 1. Why types ======================= */
  var W1 = { PRICE: 1200, SHIP: 500 };
  var W1_JS = String(W1.PRICE) + W1.SHIP, W1_TS = W1.PRICE + W1.SHIP;
  if (W1_JS !== '1200500' || W1_TS !== 1700) throw new Error('why-types: data');
  var C1 = { code: {
    fnJs: 'total(price, shipping)', fnTs: 'totalTs(price: number, shipping: number): number',
    body: 'return price + shipping;', inRaw: 'raw = "' + W1.PRICE + '"', inNum: 'Number(raw) → ' + W1.PRICE,
    outJs: '"' + W1_JS + '"', outTs: String(W1_TS), fix: 'totalTs(Number(raw), 500) → ' + W1_TS,
    err: "TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.",
    rows: [['"Tea set"', 'string'], ['12', 'number'], ['false', 'boolean'], ['["gift", "kitchen"]', 'string[]'], ['null', 'string | null']]
  } };
  var TL1 = ['Write', 'Build', 'Test', 'Production'], TL1_X = [20, 108, 190, 270];
  var R1 = function (a, k) {
    var ts = k >= 3;
    K.on(a, 'tsl-c1-fn', true);
    a.text('tsl-c1-fnh', K.esc(ts ? C1.code.fnTs : C1.code.fnJs));
    K.tone(a, 'tsl-c1-fn', ts ? 'blue' : 'gray');
    K.on(a, 'tsl-c1-in tsl-c1-w0', k >= 1 && k !== 3);
    a.text('tsl-c1-in', K.esc(k >= 5 ? C1.code.inNum : C1.code.inRaw));
    K.tone(a, 'tsl-c1-in', k === 4 ? 'red' : k >= 5 ? 'green' : 'amber');
    K.wtone(a, 'tsl-c1-w0', k === 4 ? 'tsl-bad' : k >= 5 ? 'tsl-ok' : '');
    var out = k === 1 || k === 2 || k >= 5;
    K.on(a, 'tsl-c1-out tsl-c1-w1', out);
    a.text('tsl-c1-out', K.esc(k >= 5 ? C1.code.outTs : C1.code.outJs));
    K.tone(a, 'tsl-c1-out', k >= 5 ? 'green' : 'red');
    K.wtone(a, 'tsl-c1-w1', k >= 5 ? 'tsl-ok' : 'tsl-bad');
    K.on(a, 'tsl-c1-js', k === 2);
    K.on(a, 'tsl-c1-err', k === 4 || k === 5);
    K.err2(a, 'tsl-c1-err', k === 4 ? C1.code.err : C1.code.fix, k === 5);
    K.on(a, 'tsl-c1-tl0 tsl-c1-tl1 tsl-c1-tl2 tsl-c1-tl3', k >= 2 && k <= 5);
    K.on(a, 'tsl-c1-mk', k === 2 || k === 4 || k === 5);
    a.move('tsl-c1-mk', k === 2 ? TL1_X[3] : TL1_X[0], 262);
    K.tone(a, 'tsl-c1-mk', k === 2 ? 'red' : 'green');
    K.on(a, 'tsl-c1-ty', k >= 6);
    K.cls(a, 'tsl-c1-r4', 'tsl-hot', k >= 7);
    K.on(a, 'tsl-c1-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'why-types', title: 'Why Types?', pillar: 'Basics', file: 'cart.ts',
    tag: 'TypeScript is JavaScript plus <b>types</b>: you say what each value is, and the compiler finds mistakes <b>before the code runs</b>.',
    code: [
      '// PaperKite checkout · fictional shop',
      '// plain JavaScript: no types',
      'function total(price, shipping) {',
      '  return price + shipping;',
      '}',
      'const raw = "1200";     // from a form field',
      'total(raw, 500);        // "1200500" (text!)',
      '',
      '// TypeScript: say what each value is',
      'function totalTs(price: number,',
      '                 shipping: number): number {',
      '  return price + shipping;',
      '}',
      'totalTs(raw, 500);',
      '//      ~~~ TS2345: Argument of type',
      "// 'string' is not assignable to parameter",
      "// of type 'number'.",
      'totalTs(Number(raw), 500);   // 1700',
      '',
      '// the basic types',
      'let title: string = "Tea set";',
      'let stock: number = 12;',
      'let onSale: boolean = false;',
      'let tags: string[] = ["gift", "kitchen"];',
      'let note: string | null = null;'
    ].join('\n'),
    html: svg(wire('tsl-c1-w0', 'M 166 66 L 226 66') + wire('tsl-c1-w1', 'M 536 66 L 566 66')) +
      K.chip('tsl-c1-in', 20, 50, '', 'amber') +
      K.box('tsl-c1-fn', 230, 28, 300, '<div class="tsl-code" id="tsl-c1-fnh"></div>' + K.code(C1.code.body, '', true)) +
      K.chip('tsl-c1-out', 572, 50, '', 'red') +
      K.note('tsl-c1-js', 20, 130, 380, 'It runs with no error, and the total is wrong. Plain JavaScript only finds out <b>at run time</b>.', 'red') +
      K.err('tsl-c1-err', 20, 130, 380) +
      TL1.map(function (t, i) { return K.chip('tsl-c1-tl' + i, TL1_X[i], 222, t, 'gray'); }).join('') +
      K.chip('tsl-c1-mk', TL1_X[0], 262, '▲ Bug found here', 'red') +
      K.box('tsl-c1-ty', 430, 124, 350, '<div class="tsl-hd">The basic types</div>' +
        C1.code.rows.map(function (r, i) { return K.field('tsl-c1-r' + i, K.esc(r[0]), K.esc(r[1])); }).join(''), 'purple') +
      K.moral('tsl-c1-moral', 'Types move bugs from production into your editor'),
    steps: K.steps(R1, [
      [[1, 2, 3, 4], 'Plain JavaScript lets you call <b>total</b> with anything. Nothing says what <b>price</b> should be.'],
      [[5, 6], 'A form field always gives a <b>string</b>, so "1200" + 500 joins text: the total becomes <b>"1200500"</b>.', 3600, 'tsl-c1-out'],
      [[6], 'The code runs without any error. The bug is found <b>late</b>: by a test if you are lucky, by a customer if not.'],
      [[8, 9, 10, 11, 12], 'TypeScript adds <b>type annotations</b>: price and shipping are numbers, and the function returns a number.'],
      [[13, 14, 15, 16], 'Now the same mistake is a <b>compile error</b> (TS2345). The editor underlines it before the code ever runs.', 3800, 'tsl-c1-err'],
      [[17], 'The fix is explicit: convert with <b>Number(raw)</b>, and the total is <b>1700</b>.', 3400, 'tsl-c1-out'],
      [[19, 20, 21, 22, 23], 'The everyday types: <b>string</b>, <b>number</b>, <b>boolean</b>, arrays like <b>string[]</b>, and <b>null</b> for "no value".'],
      [[24], '<b>string | null</b> means "a string or nothing". TypeScript makes you check for null before you use it.', 3600, 'tsl-c1-r4'],
      [[9, 10], 'Types are checked by the compiler and then removed: the JavaScript that runs is the same, just safer.', 3400]
    ])
  });

  /* ======================= 2. Inference and functions ======================= */
  var P2 = [1000, 2500, 400], RATE2 = 0.1;
  var T2 = P2.map(function (y) { return Math.round(y * (1 + RATE2)); });
  if (T2.join() !== '1100,2750,440') throw new Error('inference-functions: data');
  var C2 = { code: {
    rows: [['let count = 3', 'number'], ['const plan = "pro"', '"pro"'], ['let plans = ["free", "pro"]', 'string[]']],
    err0: "TS2322: Type 'string' is not assignable to type 'number'.",
    fn: 'priceWithTax(yen: number, rate = 0.1)', call: 'priceWithTax(1000) → ' + T2[0],
    map: 'prices.map(y => priceWithTax(y))', mapT: 'number[]',
    shout: 'function shout(msg) {…}', anyT: 'msg: any',
    err1: "TS7006: Parameter 'msg' implicitly has an 'any' type."
  } };
  var R2 = function (a, k) {
    K.on(a, 'tsl-c2-r0', k >= 0);
    K.on(a, 'tsl-c2-r1', k >= 1);
    K.on(a, 'tsl-c2-r2', k >= 2);
    K.cls(a, 'tsl-c2-r1f', 'tsl-hot', k === 1);
    K.cls(a, 'tsl-c2-r0f', 'tsl-badf', k === 3);
    K.on(a, 'tsl-c2-e0', k === 3);
    K.err2(a, 'tsl-c2-e0', C2.code.err0);
    K.on(a, 'tsl-c2-fn', k >= 4);
    K.on(a, 'tsl-c2-call', k >= 5);
    K.on(a, 'tsl-c2-in0 tsl-c2-in1 tsl-c2-in2 tsl-c2-o0 tsl-c2-o1 tsl-c2-o2 tsl-c2-mw0 tsl-c2-mw1 tsl-c2-mw2 tsl-c2-mt', k >= 6);
    K.on(a, 'tsl-c2-sh', k >= 7);
    K.on(a, 'tsl-c2-e1', k === 7);
    K.err2(a, 'tsl-c2-e1', C2.code.err1);
    K.on(a, 'tsl-c2-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'inference-functions', title: 'Inference and Functions', pillar: 'Inference', file: 'infer.ts',
    tag: 'TypeScript <b>infers</b> most types from values. You annotate the <b>parameters</b> of functions, and the rest follows.',
    code: [
      '// TypeScript infers types from values',
      'let count = 3;               // number',
      'const plan = "pro";          // "pro"',
      'let plans = ["free", "pro"]; // string[]',
      'count = "three";',
      "// ~~ TS2322: Type 'string' is not",
      "//    assignable to type 'number'.",
      '',
      '// annotate parameters; return is inferred',
      'function priceWithTax(yen: number,',
      '                      rate = 0.1) {',
      '  return Math.round(yen * (1 + rate));',
      '}                          // returns number',
      'const p = priceWithTax(1000);  // 1100',
      '',
      '// callbacks get types from context',
      'const prices = [1000, 2500, 400];',
      'const withTax =    // number[]',
      '  prices.map(y => priceWithTax(y));',
      '',
      '// no annotation, no context: any',
      'function shout(msg) {',
      '  return msg.toUpperCase();',
      '}',
      "// TS7006: Parameter 'msg' implicitly has",
      "// an 'any' type. (strict mode)"
    ].join('\n'),
    html: svg(P2.map(function (y, i) { return wire('tsl-c2-mw' + i, 'M ' + (470 + i * 105) + ' 252 L ' + (470 + i * 105) + ' 280'); }).join('')) +
      K.label('tsl-c2-lb', 20, 8, 'value → inferred type').replace('label hidden', 'label') +
      C2.code.rows.map(function (r, i) {
        return I('tsl-c2-r' + i, 20, 32 + i * 46, K.field('tsl-c2-r' + i + 'f', K.esc(r[0]), '<span class="tsl-type">' + K.esc(r[1]) + '</span>'), { w: 360, cls: 'hidden' });
      }).join('') +
      K.err('tsl-c2-e0', 20, 176, 360) +
      K.box('tsl-c2-fn', 420, 24, 360, '<div class="tsl-hd">Function: annotate the inputs</div>' + K.code(C2.code.fn) +
        '<div class="tsl-sub">Return type: number <span class="tsl-type">inferred</span></div>', 'blue') +
      K.chip('tsl-c2-call', 420, 142, K.esc(C2.code.call), 'green') +
      K.label('tsl-c2-mt', 420, 190, K.esc(C2.code.map) + ' → <b>' + K.esc(C2.code.mapT) + '</b>') +
      P2.map(function (y, i) { return K.chip('tsl-c2-in' + i, 440 + i * 105, 214, String(y), 'gray'); }).join('') +
      T2.map(function (y, i) { return K.chip('tsl-c2-o' + i, 440 + i * 105, 284, String(y), 'green'); }).join('') +
      K.box('tsl-c2-sh', 20, 250, 360, K.code(C2.code.shout) + '<div class="tsl-sub"><span class="tsl-type red">' + K.esc(C2.code.anyT) + '</span> no checks at all</div>', 'red') +
      K.err('tsl-c2-e1', 20, 330, 360) +
      K.moral('tsl-c2-moral', 'Annotate the edges (parameters); let inference fill in the middle'),
    steps: K.steps(R2, [
      [[1], 'You rarely write types for variables. TypeScript <b>infers</b> them from the value: <b>count</b> is a number.'],
      [[2], 'A <b>const</b> can never change, so its type is the exact <b>literal</b> "pro", not just any string.', 3400, 'tsl-c2-r1'],
      [[3], 'An array of strings is inferred as <b>string[]</b>. Hover a name in your editor to see what was inferred.'],
      [[4, 5, 6], 'Inference still protects you: count is a number, so assigning <b>"three"</b> is an error (TS2322).', 3600, 'tsl-c2-e0'],
      [[8, 9, 10, 11, 12], 'Functions are where you write types: annotate the <b>parameters</b>. A default value (rate = 0.1) is enough, and the <b>return type</b> is inferred.', 4000],
      [[13], 'priceWithTax(1000) returns <b>1100</b> with a 10% rate, and TypeScript already knows the result is a number.', 3400, 'tsl-c2-call'],
      [[15, 16, 17, 18], 'Callbacks get their types from context: inside <b>prices.map</b>, y is a number, so the result is <b>number[]</b>.', 3800],
      [[20, 21, 22, 23, 24, 25], 'A parameter with no annotation and no context becomes <b>any</b>: no checks at all. Strict mode reports it (TS7006).', 3800, 'tsl-c2-e1'],
      [[9, 10], 'Rule of thumb: annotate function inputs and public return types, and let inference handle local variables.', 3400]
    ])
  });

  /* ======================= 3. Objects and interfaces ======================= */
  var MISSING3 = '(missing)';
  var C3 = { code: {
    iface: [['id', 'number'], ['name', 'string'], ['email?', 'string'], ['readonly joined', 'string']],
    aiko: [['id', '7'], ['name', '"Aiko Mori"'], ['joined', '"2026-04-01"']],
    ken: [['id', '8'], ['name', ''], ['joined', '"2026-06-12"']],
    e0: "TS2540: Cannot assign to 'joined' because it is a read-only property.",
    e1: "TS2741: Property 'name' is missing in type '{ id: number; joined: string; }' but required in type 'Customer'.",
    greet: 'greet(c: { name: string })', greetOut: 'greet(aiko) → "Hi Aiko Mori"'
  } };
  var R3 = function (a, k) {
    K.on(a, 'tsl-c3-if', true);
    K.cls(a, 'tsl-c3-if2', 'tsl-hot', k === 1);
    K.cls(a, 'tsl-c3-if3', 'tsl-hot', k === 2);
    K.on(a, 'tsl-c3-ai', k >= 3);
    K.tone(a, 'tsl-c3-ai', k === 4 ? 'red' : 'green');
    K.cls(a, 'tsl-c3-ai2', 'tsl-badf', k === 4);
    K.on(a, 'tsl-c3-ke', k >= 5);
    K.cls(a, 'tsl-c3-ke1', 'tsl-miss', true);
    K.on(a, 'tsl-c3-e', k === 4 || k === 5);
    K.err2(a, 'tsl-c3-e', k === 4 ? C3.code.e0 : C3.code.e1);
    K.on(a, 'tsl-c3-gr tsl-c3-w', k >= 6);
    K.on(a, 'tsl-c3-go', k >= 7);
    K.on(a, 'tsl-c3-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'objects-interfaces', title: 'Objects and Interfaces', pillar: 'Shapes', file: 'customer.ts',
    tag: 'An <b>interface</b> names the shape of an object. TypeScript checks objects by their <b>shape</b>, not by their name.',
    code: [
      '// describe the shape of an object once',
      'interface Customer {',
      '  id: number;',
      '  name: string;',
      '  email?: string;          // optional',
      '  readonly joined: string; // set once',
      '}',
      '',
      'const aiko: Customer = {',
      '  id: 7, name: "Aiko Mori",',
      '  joined: "2026-04-01" };',
      '',
      'aiko.name = "Aiko M.";      // fine',
      'aiko.joined = "2026-05-01";',
      "// TS2540: Cannot assign to 'joined'",
      '// because it is a read-only property.',
      '',
      'const ken: Customer =',
      '  { id: 8, joined: "2026-06-12" };',
      "// TS2741: Property 'name' is missing in",
      "// type '{ id: number; joined: string; }'",
      "// but required in type 'Customer'.",
      '',
      '// structural typing: shape, not name',
      'function greet(c: { name: string }) {',
      '  return "Hi " + c.name;',
      '}',
      'greet(aiko);       // OK: aiko has a name'
    ].join('\n'),
    html: svg(wire('tsl-c3-w', 'M 420 148 C 420 200, 300 220, 260 262', { cls: 'tsl-ok' })) +
      K.box('tsl-c3-if', 20, 20, 250, '<div class="tsl-hd">interface Customer</div>' +
        C3.code.iface.map(function (r, i) { return K.field('tsl-c3-if' + i, K.esc(r[0]), K.esc(r[1])); }).join(''), 'blue') +
      K.box('tsl-c3-ai', 300, 20, 230, '<div class="tsl-hd">aiko ✓</div>' +
        C3.code.aiko.map(function (r, i) { return K.field('tsl-c3-ai' + i, K.esc(r[0]), K.esc(r[1])); }).join(''), 'green') +
      K.box('tsl-c3-ke', 552, 20, 228, '<div class="tsl-hd">ken ✗</div>' +
        C3.code.ken.map(function (r, i) { return K.field('tsl-c3-ke' + i, K.esc(r[0]), i === 1 ? MISSING3 : K.esc(r[1])); }).join(''), 'red') +
      K.err('tsl-c3-e', 300, 172, 480) +
      K.box('tsl-c3-gr', 20, 262, 330, '<div class="tsl-hd">Only the shape counts</div>' + K.code(C3.code.greet), 'purple') +
      K.chip('tsl-c3-go', 380, 290, K.esc(C3.code.greetOut), 'green') +
      K.moral('tsl-c3-moral', 'An interface is a contract for a shape; anything with that shape fits'),
    steps: K.steps(R3, [
      [[1, 2, 3, 4, 5, 6], 'An <b>interface</b> names the shape of an object: which properties it has, and the type of each.'],
      [[4], 'A <b>?</b> marks a property as <b>optional</b>: email may be there or not, so code must handle both.', 3400, 'tsl-c3-if2'],
      [[5], '<b>readonly</b> means the property is set once, when the object is created, and never reassigned.', 3400, 'tsl-c3-if3'],
      [[8, 9, 10], 'An object typed as Customer is checked field by field. Aiko has every required field, so it passes.', 3400, 'tsl-c3-ai'],
      [[12, 13, 14, 15], 'Changing <b>name</b> is fine, but assigning to <b>joined</b> is an error (TS2540): it is read-only.', 3800, 'tsl-c3-e'],
      [[17, 18, 19, 20, 21], 'Ken has no <b>name</b>. TypeScript says exactly which property is missing (TS2741).', 3800, 'tsl-c3-ke'],
      [[23, 24, 25, 26], 'TypeScript is <b>structural</b>: greet only asks for "something with a name". Any object of that shape fits.', 3800],
      [[27], 'Aiko is a Customer, but she also matches <b>{ name: string }</b>, so greet(aiko) compiles. No "implements" needed.', 3600, 'tsl-c3-go'],
      [[1], 'Describe a shape once, reuse it everywhere, and let the compiler check every object against it.', 3400]
    ])
  });

  /* ======================= 4. Unions, literals and narrowing ======================= */
  var C4 = { code: {
    union: 'OrderId = number | string',
    status: ['"pending"', '"paid"', '"shipped"'],
    good: 'label("paid") ✓', bad: 'label("sent") ✗',
    e0: "TS2345: Argument of type '\"sent\"' is not assignable to parameter of type 'Status'.",
    gate: 'typeof id === "number"', idT: 'id: number | string',
    tfx: 'id.toFixed(0)',
    num: 'id: number', str: 'id: string', numUse: 'id.toFixed(0)', strUse: 'id.toUpperCase()',
    addr: 'addr: { city: string } | null', ngate: 'addr === null', nyes: 'return "unknown"', nno: 'addr.city ✓'
  } };
  var R4 = function (a, k) {
    K.on(a, 'tsl-c4-un', true);
    K.on(a, 'tsl-c4-st', k >= 1);
    K.on(a, 'tsl-c4-g', k >= 2);
    K.on(a, 'tsl-c4-b', k >= 3);
    K.on(a, 'tsl-c4-e', k === 3);
    K.err2(a, 'tsl-c4-e', C4.code.e0);
    K.on(a, 'tsl-c4-gt tsl-c4-tf', k >= 4);
    K.on(a, 'tsl-c4-tf', k === 4);
    K.on(a, 'tsl-c4-nw tsl-c4-nb', k >= 5);
    K.on(a, 'tsl-c4-sw tsl-c4-sb', k >= 6);
    K.on(a, 'tsl-c4-nl tsl-c4-nlw0 tsl-c4-nlw1 tsl-c4-ny tsl-c4-nn', k >= 7);
    K.on(a, 'tsl-c4-moral', k >= 8);
  };
  S.push({
    level: 'core', id: 'unions-narrowing', title: 'Unions, Literals and Narrowing', pillar: 'Unions', file: 'status.ts',
    tag: 'A <b>union</b> says a value may be one of several types. <b>Narrowing</b> checks prove which one you have.',
    code: [
      '// a union: one of several types',
      'type OrderId = number | string;',
      '// literal types: only these exact values',
      'type Status = "pending" | "paid" | "shipped";',
      '',
      'function label(s: Status): string {',
      '  return s.toUpperCase();',
      '}',
      'label("paid");   // OK',
      'label("sent");',
      "// TS2345: Argument of type '\"sent\"' is not",
      "// assignable to parameter of type 'Status'.",
      '',
      'function show(id: OrderId) {',
      '  // id.toFixed(0) fails: string has none',
      '  if (typeof id === "number") {',
      '    return "#" + id.toFixed(0); // number',
      '  }',
      '  return id.toUpperCase();     // string',
      '}',
      '',
      'function city(addr: { city: string } | null) {',
      '  if (addr === null) return "unknown";',
      '  return addr.city;    // not null here',
      '}'
    ].join('\n'),
    html: svg(wire('tsl-c4-nw', 'M 540 150 L 500 196', { cls: 'tsl-ok' }) + wire('tsl-c4-sw', 'M 700 150 L 740 196', { cls: 'tsl-blue' }) +
        wire('tsl-c4-nlw0', 'M 300 332 L 330 332') + wire('tsl-c4-nlw1', 'M 520 332 L 550 332')) +
      K.box('tsl-c4-st', 20, 20, 370, '<div class="tsl-hd">type Status: only these values</div><div class="row">' +
        C4.code.status.map(function (s) { return '<span class="chip purple">' + K.esc(s) + '</span>'; }).join('') + '</div>', 'purple') +
      K.chip('tsl-c4-g', 20, 124, K.esc(C4.code.good), 'green') +
      K.chip('tsl-c4-b', 200, 124, K.esc(C4.code.bad), 'red') +
      K.err('tsl-c4-e', 20, 170, 370) +
      K.chip('tsl-c4-un', 470, 20, '<b>type</b> ' + K.esc(C4.code.union), 'blue') +
      K.box('tsl-c4-gt', 470, 70, 300, '<div class="tsl-sub">' + K.esc(C4.code.idT) + '</div>' + K.code('if (' + C4.code.gate + ')'), 'amber') +
      K.chip('tsl-c4-tf', 470, 160, K.esc(C4.code.tfx) + ' ✗ not on a string', 'red') +
      K.box('tsl-c4-nb', 420, 200, 170, '<div class="tsl-sub">inside the if</div><span class="tsl-type">' + K.esc(C4.code.num) + '</span>' + K.code(C4.code.numUse), 'green') +
      K.box('tsl-c4-sb', 610, 200, 170, '<div class="tsl-sub">after the if</div><span class="tsl-type">' + K.esc(C4.code.str) + '</span>' + K.code(C4.code.strUse), 'blue') +
      K.box('tsl-c4-nl', 20, 300, 280, '<div class="tsl-sub">' + K.esc(C4.code.addr) + '</div>' + K.code('if (' + C4.code.ngate + ')'), 'amber') +
      K.chip('tsl-c4-ny', 334, 318, K.esc(C4.code.nyes), 'gray') +
      K.chip('tsl-c4-nn', 554, 318, K.esc(C4.code.nno), 'green') +
      K.moral('tsl-c4-moral', 'Unions say what is possible; narrowing proves which one you have'),
    steps: K.steps(R4, [
      [[1], 'A <b>union</b> type allows one of several types: an OrderId may be a number or a string.'],
      [[2, 3], '<b>Literal types</b> go further: a Status can only be one of these three exact strings.', 3400, 'tsl-c4-st'],
      [[5, 6, 7, 8], 'label("paid") is accepted: "paid" is one of the allowed values.', 3200, 'tsl-c4-g'],
      [[9, 10, 11], 'A typo like <b>"sent"</b> is caught at compile time (TS2345). With a plain string type it would slip through.', 3800, 'tsl-c4-e'],
      [[13, 14], 'Inside show, id is still <b>number | string</b>. You may only use what <b>both</b> types have, so toFixed is not allowed yet.', 4000, 'tsl-c4-tf'],
      [[15, 16], '<b>Narrowing</b>: after typeof id === "number", TypeScript knows id is a <b>number</b> inside that branch.', 3600, 'tsl-c4-nb'],
      [[18], 'The branch returned, so after the if only one case is left: id is a <b>string</b>.', 3400, 'tsl-c4-sb'],
      [[21, 22, 23], 'A check against <b>null</b> narrows too: after the early return, addr is the object, never null.', 3600, 'tsl-c4-nn'],
      [[15], 'TypeScript follows your if, return and switch statements. This is called <b>control flow analysis</b>.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-types': {
      facts: [['Type annotation', 'A note such as <b>: number</b> that says what a value must be'], ['Compile time', 'When tsc (or your editor) checks the code, before it runs'],
        ['Type erasure', 'Types are removed in the output JavaScript; they cost nothing at run time'], ['tsc', 'The TypeScript compiler: checks types and can emit JavaScript']],
      pitfalls: ['Believing types check data at run time. They do not: JSON from a server is not checked unless you validate it.',
        'Using <b>any</b> to silence an error. It turns off checking for that value and everything it touches.',
        'Using the wrapper types <b>String</b>, <b>Number</b>, <b>Boolean</b>. Use the lowercase primitives.'],
      uses: ['Large front ends and Node services, where many people change the same code.', 'Editors use the types for autocomplete, rename and go-to-definition.'],
      interview: [{ q: 'What does TypeScript add to JavaScript?', a: 'A static type system checked at compile time, plus tooling. The output is plain JavaScript; types are erased.' },
        { q: 'Does TypeScript make your code run faster?', a: 'No. Types are removed before run time. The gain is fewer bugs and safer refactoring, not speed.' }]
    },
    'inference-functions': {
      facts: [['Inference', 'The compiler works out a type from a value or from context'], ['Literal type', 'A type with one exact value, such as "pro" or 42'],
        ['Widening', 'let x = "pro" becomes string, because let can change; const keeps "pro"'], ['Contextual typing', 'A callback gets its parameter types from where it is passed']],
      pitfalls: ['Annotating every local variable. It adds noise and can hide a better inferred type.',
        'Leaving parameters unannotated: without strict mode they silently become any.',
        'An empty array <b>[]</b> with no annotation can widen to any[]; give it a type: const ids: number[] = [].'],
      uses: ['Public functions in a shared library: annotate parameters and return types as documentation.', 'Array methods (map, filter, reduce) rely on contextual typing all day.'],
      interview: [{ q: 'When should you write an explicit return type?', a: 'On exported or public functions, so a change inside cannot silently change the API, and on recursive functions.' },
        { q: 'Why is const plan = "pro" typed "pro" but let plan = "pro" typed string?', a: 'A const can never be reassigned, so the literal is safe; a let may change, so it widens to string.' }]
    },
    'objects-interfaces': {
      facts: [['interface', 'A named object shape: properties and their types'], ['Optional property', 'name?: T means the property may be absent (undefined)'],
        ['readonly', 'Cannot be reassigned after creation (a compile-time check only)'], ['Structural typing', 'Compatibility is decided by shape, not by declared names']],
      pitfalls: ['Thinking readonly freezes the object at run time. It does not; use Object.freeze for that.',
        'Extra properties in an object literal are an error (excess property check), but the same object in a variable passes. Know why: literals are checked strictly.',
        'Forgetting that an optional property must be checked before use.'],
      uses: ['Describing API responses, props of UI components and database rows.', 'Small "just the fields I need" parameter types make functions easy to reuse and test.'],
      interview: [{ q: 'What is structural typing?', a: 'Two types are compatible when their shapes match. A class does not need to declare that it implements an interface.' },
        { q: 'What is an excess property check?', a: 'When you assign an object literal directly, TypeScript reports properties the target type does not know, which catches typos.' }]
    },
    'unions-narrowing': {
      facts: [['Union A | B', 'A value of type A or of type B'], ['Literal union', '"pending" | "paid": a closed set of exact values'],
        ['Narrowing', 'A check (typeof, ===, in, instanceof) that makes a type more specific'], ['Type guard', 'A function returning x is T, used as a custom narrowing check']],
      pitfalls: ['Using a plain <b>string</b> where only a few values are valid. A literal union catches typos.',
        'typeof null is "object", so typeof x === "object" does not rule out null.',
        'Narrowing is lost inside callbacks that run later; copy the narrowed value to a const first.'],
      uses: ['Status fields, modes and options in APIs and UI state.', 'Handling values that may be missing (T | null, T | undefined).'],
      interview: [{ q: 'What is narrowing?', a: 'Refining a union to a more specific type through checks the compiler understands, like typeof, equality or in.' },
        { q: 'Why prefer a literal union over an enum?', a: 'A union of string literals has no run-time code, reads like plain values and works well with JSON. Enums are fine but emit extra JavaScript.' }]
    }
  });
})();
