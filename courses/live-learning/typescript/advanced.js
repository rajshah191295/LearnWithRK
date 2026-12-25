/* TypeScript track: Advanced lessons (level 'adv'). Uses the stage kit window.TSL from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tsl-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSL, I = K.I, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 9. Discriminated unions and exhaustiveness ======================= */
  var C9 = { code: {
    vars: [['"card"', 'last4: string'], ['"konbini"', 'storeCode: string'], ['"bank"', 'accountNo: string'], ['"qr"', 'walletId: string']],
    lanes: ['"Card ending " + p.last4', '"Pay at store " + p.storeCode', '"Transfer to " + p.accountNo', '(no case for "qr")'],
    def: 'default: assertNever(p)', never: 'p: never', qrT: 'p: { kind: "qr"; … }',
    sw: 'switch (p.kind)',
    err: "TS2345: Argument of type '{ kind: \"qr\"; walletId: string; }' is not assignable to parameter of type 'never'."
  } };
  var Y9 = [20, 88, 156, 224];
  var R9 = function (a, k) {
    K.on(a, 'tsl-a1-v0 tsl-a1-v1 tsl-a1-v2', true);
    K.on(a, 'tsl-a1-v3', k >= 6);
    K.tone(a, 'tsl-a1-v3', k >= 7 ? 'red' : 'amber');
    K.on(a, 'tsl-a1-sw', k >= 1);
    K.on(a, 'tsl-a1-w0 tsl-a1-l0', k >= 2);
    K.on(a, 'tsl-a1-w1 tsl-a1-l1 tsl-a1-w2 tsl-a1-l2', k >= 3);
    K.on(a, 'tsl-a1-wd tsl-a1-d', k >= 4);
    a.text('tsl-a1-dt', K.esc(k >= 7 ? C9.code.qrT : C9.code.never));
    K.tone(a, 'tsl-a1-d', k >= 7 ? 'red' : 'purple');
    K.on(a, 'tsl-a1-an', k === 5);
    K.on(a, 'tsl-a1-w3', k >= 7);
    K.on(a, 'tsl-a1-e', k === 7);
    K.err2(a, 'tsl-a1-e', C9.code.err);
    K.on(a, 'tsl-a1-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'discriminated-unions', title: 'Discriminated Unions and Exhaustiveness', pillar: 'Modelling', file: 'payment.ts',
    tag: 'Give every variant a literal <b>tag</b>. A switch on the tag narrows each case, and <b>never</b> proves you handled them all.',
    code: [
      '// each variant has a literal "kind" tag',
      'type Payment =',
      '  | { kind: "card"; last4: string }',
      '  | { kind: "konbini"; storeCode: string }',
      '  | { kind: "bank"; accountNo: string };',
      '',
      'function describe(p: Payment): string {',
      '  switch (p.kind) {',
      '    case "card":',
      '      return "Card ending " + p.last4;',
      '    case "konbini":',
      '      return "Pay at store " + p.storeCode;',
      '    case "bank":',
      '      return "Transfer to " + p.accountNo;',
      '    default:',
      '      return assertNever(p); // p: never',
      '  }',
      '}',
      '',
      'function assertNever(x: never): never {',
      '  throw new Error(JSON.stringify(x));',
      '}',
      '',
      '// later a teammate adds:',
      '//   | { kind: "qr"; walletId: string }',
      '// and describe() stops compiling (TS2345):',
      '// the qr variant is not assignable to never'
    ].join('\n'),
    html: svg(Y9.slice(0, 3).map(function (y, i) { return wire('tsl-a1-w' + i, 'M 412 ' + (y + 26) + ' L 462 ' + (y + 26)); }).join('') +
        wire('tsl-a1-w3', 'M 230 ' + (Y9[3] + 26) + ' C 330 ' + (Y9[3] + 26) + ', 380 318, 462 318', { cls: 'tsl-bad' }) +
        wire('tsl-a1-wd', 'M 412 262 L 462 306')) +
      C9.code.vars.map(function (v, i) {
        return K.box('tsl-a1-v' + i, 20, Y9[i], 210, '<span class="chip ' + (i === 3 ? 'amber' : 'blue') + '">kind: ' + K.esc(v[0]) + '</span>' +
          '<div class="tsl-code tsl-dim">' + K.esc(v[1]) + '</div>', i === 3 ? 'amber' : 'blue');
      }).join('') +
      I('tsl-a1-sw', 262, 20, '<div class="tsl-hd">Narrowing router</div>' + K.code(C9.code.sw), { w: 150, h: 258, cls: 'card amber hidden' }) +
      C9.code.lanes.slice(0, 3).map(function (l, i) {
        return K.box('tsl-a1-l' + i, 466, Y9[i], 314, '<div class="tsl-sub">case ' + K.esc(C9.code.vars[i][0]) + '</div>' + K.code('return ' + l), 'green');
      }).join('') +
      I('tsl-a1-d', 466, 290, '<div class="tsl-code">' + K.esc(C9.code.def) + '</div><span class="tsl-type" id="tsl-a1-dt"></span>', { w: 314, cls: 'card purple hidden' }) +
      K.note('tsl-a1-an', 20, 300, 400, '<b>assertNever(x: never)</b> only accepts never, and throws if bad data still gets there at run time.', 'purple') +
      K.err('tsl-a1-e', 20, 300, 420) +
      K.moral('tsl-a1-moral', 'Tag every variant; let never prove you handled them all'),
    steps: K.steps(R9, [
      [[0, 1, 2, 3, 4], 'A <b>discriminated union</b>: every variant has the same tag property, <b>kind</b>, with a different literal value.'],
      [[6, 7], 'Switching on the tag is a check TypeScript understands. Each case <b>narrows</b> p to one variant.', 3400, 'tsl-a1-sw'],
      [[8, 9], 'In the "card" case, p is the card variant: <b>p.last4</b> is allowed, and p.storeCode would be an error.', 3600, 'tsl-a1-l0'],
      [[10, 11, 12, 13], 'The same for konbini and bank: each case sees exactly the fields of its own variant.', 3400],
      [[14, 15], 'After the three cases nothing is left, so in <b>default</b> the type of p is <b>never</b>.', 3600, 'tsl-a1-d'],
      [[19, 20, 21], '<b>assertNever</b> only accepts never. It also throws at run time, in case bad data arrives from outside.', 3600],
      [[23, 24], 'Months later a teammate adds a <b>"qr"</b> wallet payment to Payment and forgets describe().', 3400, 'tsl-a1-v3'],
      [[25, 26], 'Now "qr" falls into default, p is not never, and the build fails (TS2345). The compiler lists every switch to update.', 4000, 'tsl-a1-e'],
      [[1, 15], 'Model states as tagged variants, and the compiler becomes your checklist whenever a new one appears.', 3400]
    ])
  });

  /* ======================= 10. Mapped and conditional types ======================= */
  var C10 = { code: {
    flags: [['darkMode', 'boolean'], ['beta', 'boolean'], ['maxItems', 'number']],
    keyof: '"darkMode" | "beta" | "maxItems"',
    getters: [['getDarkMode', '() => boolean'], ['getBeta', '() => boolean'], ['getMaxItems', '() => number']],
    mapHd: 'Getters<Flags>', condHd: 'T extends string ? "yes" : "no"',
    cond: [['IsString<"kite">', '"yes"'], ['IsString<42>', '"no"']],
    infHd: 'Unwrap<Promise<number[]>>', inf: 'number[]',
    onlyHd: 'OnlyBool<Flags>', only: [['darkMode', '"darkMode"'], ['beta', '"beta"'], ['maxItems', 'never']], onlyRes: '"darkMode" | "beta"'
  } };
  var BOOL10 = C10.code.flags.filter(function (f) { return f[1] === 'boolean'; }).length;
  if (BOOL10 !== 2) throw new Error('mapped-conditional: data');
  var R10 = function (a, k) {
    K.on(a, 'tsl-a2-f', true);
    K.on(a, 'tsl-a2-k tsl-a2-wk', k >= 1);
    K.on(a, 'tsl-a2-m tsl-a2-wm', k >= 2);
    C10.code.getters.forEach(function (g, i) {
      a.text('tsl-a2-m' + i + 'n', K.esc(k >= 3 ? g[0] : C10.code.flags[i][0]));
      a.text('tsl-a2-m' + i + 't', K.esc(k >= 3 ? g[1] : 'T[K]'));
      K.cls(a, 'tsl-a2-m' + i, 'tsl-hot', k === 3);
    });
    K.on(a, 'tsl-a2-c', k >= 4);
    K.on(a, 'tsl-a2-i', k >= 5);
    K.on(a, 'tsl-a2-o', k >= 6);
    K.cls(a, 'tsl-a2-o2', 'tsl-gone', k >= 7);
    K.on(a, 'tsl-a2-or', k >= 7);
    K.on(a, 'tsl-a2-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'mapped-conditional', title: 'Mapped and Conditional Types', pillar: 'Type-level', file: 'flags.ts',
    tag: '<b>Mapped types</b> loop over keys, <b>conditional types</b> choose between types. Together they compute new types from existing ones.',
    code: [
      'interface Flags {',
      '  darkMode: boolean; beta: boolean;',
      '  maxItems: number;',
      '}',
      '// keyof: the union of the keys',
      'type FlagName = keyof Flags;',
      '',
      '// mapped type: build a property per key',
      'type Getters<T> = {',
      '  [K in keyof T as',
      '  `get${Capitalize<string & K>}`]: () => T[K];',
      '};',
      'type FlagGetters = Getters<Flags>;',
      '',
      '// conditional type: an if for types',
      'type IsString<T> =',
      '  T extends string ? "yes" : "no";',
      'type A = IsString<"kite">;  // "yes"',
      'type B = IsString<42>;      // "no"',
      '',
      '// infer: pull a type out of another',
      'type Unwrap<T> =',
      '  T extends Promise<infer U> ? U : T;',
      'type C = Unwrap<Promise<number[]>>;',
      '',
      '// combine: keys whose value is boolean',
      'type OnlyBool<T> = {',
      '  [K in keyof T]:',
      '    T[K] extends boolean ? K : never',
      '}[keyof T];',
      'type BoolFlags = OnlyBool<Flags>;',
      '// "darkMode" | "beta"'
    ].join('\n'),
    html: svg(wire('tsl-a2-wk', 'M 214 40 L 256 40') + wire('tsl-a2-wm', 'M 214 110 L 256 110')) +
      K.box('tsl-a2-f', 20, 20, 190, '<div class="tsl-hd">interface Flags</div>' +
        C10.code.flags.map(function (f, i) { return K.field('tsl-a2-f' + i, f[0], f[1]); }).join(''), 'blue') +
      K.chip('tsl-a2-k', 260, 24, '<b>keyof</b> ' + K.esc(C10.code.keyof), 'purple') +
      K.box('tsl-a2-m', 260, 74, 260, '<div class="tsl-hd">' + K.esc(C10.code.mapHd) + ' · for each K</div>' +
        C10.code.getters.map(function (g, i) {
          return '<div class="field" id="tsl-a2-m' + i + '"><i id="tsl-a2-m' + i + 'n"></i><b id="tsl-a2-m' + i + 't"></b></div>';
        }).join(''), 'purple') +
      K.box('tsl-a2-c', 20, 218, 240, '<div class="tsl-hd tsl-code">' + K.esc(C10.code.condHd) + '</div>' +
        C10.code.cond.map(function (c, i) { return K.field('tsl-a2-c' + i, K.esc(c[0]), K.esc(c[1])); }).join(''), 'amber') +
      K.box('tsl-a2-i', 280, 218, 230, '<div class="tsl-hd">infer U</div>' + K.code(C10.code.infHd) +
        '<div class="tsl-sub">→ <span class="tsl-type">' + K.esc(C10.code.inf) + '</span></div>', 'green') +
      K.box('tsl-a2-o', 530, 150, 250, '<div class="tsl-hd">' + K.esc(C10.code.onlyHd) + '</div>' +
        C10.code.only.map(function (o, i) { return K.field('tsl-a2-o' + i, o[0], K.esc(o[1])); }).join(''), 'blue') +
      K.chip('tsl-a2-or', 530, 330, '= ' + K.esc(C10.code.onlyRes), 'green') +
      K.moral('tsl-a2-moral', 'Compute types from types, so they follow your data'),
    steps: K.steps(R10, [
      [[0, 1, 2, 3], 'Start with a plain interface of feature flags: two booleans and a number.'],
      [[4, 5], '<b>keyof</b> turns the keys into a union of string literals: "darkMode" | "beta" | "maxItems".', 3600, 'tsl-a2-k'],
      [[7, 8, 9, 10, 11], 'A <b>mapped type</b> loops over the keys: for each K, make a property. <b>T[K]</b> looks up the type of that key.', 3800],
      [[9, 10, 12], 'With <b>as</b> and a template literal, keys can be renamed: darkMode becomes getDarkMode, which returns a boolean.', 3800, 'tsl-a2-m'],
      [[14, 15, 16, 17, 18], 'A <b>conditional type</b> is an if for types: T extends string ? "yes" : "no".', 3600, 'tsl-a2-c'],
      [[20, 21, 22, 23], '<b>infer</b> captures a piece of a type: Unwrap takes the value type out of a Promise, giving <b>number[]</b>.', 3800, 'tsl-a2-i'],
      [[25, 26, 27, 28, 29], 'Combine them: map each key to its own name if its value is boolean, else to <b>never</b>, then read all the values.', 4000, 'tsl-a2-o'],
      [[30, 31], 'never vanishes from a union, so only <b>"darkMode" | "beta"</b> remain. Add a flag and the type updates itself.', 3800, 'tsl-a2-or'],
      [[8, 15], 'Partial, Pick and ReturnType are built exactly like this. Use these tools in shared code, and keep app code simple.', 3600]
    ])
  });

  /* ======================= 11. Typing APIs end to end ======================= */
  var GOOD11 = { id: 42, customer: 'Aiko Mori', totalYen: 4800, status: 'paid' };
  var BAD11 = { id: '42', customer: 'Aiko Mori', totalYen: null, status: 'refunded' };
  /* a tiny schema checker, the same idea as the lesson code: [field, kind, allowed literals] */
  var SCHEMA11 = [['id', 'number'], ['customer', 'string'], ['totalYen', 'number'], ['status', 'literal', ['paid', 'shipped']]];
  var show11 = function (v) { return v === null ? 'null' : typeof v === 'string' ? '"' + v + '"' : String(v); };
  var check11 = function (obj) {
    var out = [];
    SCHEMA11.forEach(function (f) {
      var v = obj[f[0]];
      if (f[1] === 'literal') { if (f[2].indexOf(v) < 0) out.push(f[0] + ': expected "' + f[2].join('" | "') + '", got ' + show11(v)); }
      else if (typeof v !== f[1] || v === null) out.push(f[0] + ': expected ' + f[1] + ', got ' + (v === null ? 'null' : typeof v));
    });
    return out;
  };
  var ISS11 = check11(BAD11);
  if (check11(GOOD11).length !== 0 || ISS11.length !== 3) throw new Error('runtime-validation: data');
  var C11 = { code: {
    stages: ['fetch()', 'json', 'gate', 'Order', 'UI'],
    jsonAny: 'res.json(): any', jsonUnk: 'data: unknown', gateAs: 'as Order', gateSchema: 'OrderSchema\n.safeParse()',
    schema: SCHEMA11.map(function (f) { return [f[0], f[1] === 'literal' ? 'literal("paid", "shipped")' : f[1] + '()']; }),
    typeRows: SCHEMA11.map(function (f) { return [f[0], f[1] === 'literal' ? '"paid"|"shipped"' : f[1]]; }),
    crash: "TypeError: Cannot read properties of null (reading 'toLocaleString')",
    issues: ISS11
  } };
  var X11 = [20, 140, 300, 480, 630], W11 = [100, 145, 165, 120, 150];
  var R11 = function (a, k) {
    var schema = k >= 3;
    K.on(a, 'tsl-a3-s0 tsl-a3-s1 tsl-a3-p tsl-a3-ww0', true);
    a.text('tsl-a3-s1t', K.esc(k >= 5 ? C11.code.jsonUnk : C11.code.jsonAny));
    K.tone(a, 'tsl-a3-s1', k >= 5 ? 'amber' : 'gray');
    K.on(a, 'tsl-a3-s2 tsl-a3-ww1', k >= 1);
    a.text('tsl-a3-s2t', K.esc(schema ? C11.code.gateSchema : C11.code.gateAs));
    K.tone(a, 'tsl-a3-s2', schema ? 'blue' : 'gray');
    K.on(a, 'tsl-a3-s3 tsl-a3-s4 tsl-a3-ww2 tsl-a3-ww3', k >= 1);
    var bad = k === 1 || k === 2 || k === 6;
    a.text('tsl-a3-ph', bad ? 'Payload B (bad)' : 'Payload A');
    C11.code.typeRows.forEach(function (r, i) {
      var key = SCHEMA11[i][0];
      a.text('tsl-a3-p' + i + 'v', K.esc(show11((bad ? BAD11 : GOOD11)[key])));
      K.cls(a, 'tsl-a3-p' + i, 'tsl-badf', bad && check11(BAD11).some(function (m) { return m.indexOf(key + ':') === 0; }));
    });
    K.tone(a, 'tsl-a3-p', bad ? 'red' : k >= 5 ? 'green' : 'gray');
    var leak = k === 1 || k === 2;
    K.wtone(a, 'tsl-a3-ww2 tsl-a3-ww3', leak ? 'tsl-bad' : k >= 5 && k !== 6 ? 'tsl-ok' : '');
    K.tone(a, 'tsl-a3-s4', k === 2 ? 'red' : k === 5 || k >= 7 ? 'green' : 'gray');
    K.on(a, 'tsl-a3-cr', k === 2);
    K.err2(a, 'tsl-a3-cr', C11.code.crash);
    K.on(a, 'tsl-a3-sc', k >= 3);
    K.on(a, 'tsl-a3-ty', k >= 4);
    K.on(a, 'tsl-a3-is', k === 6);
    K.on(a, 'tsl-a3-sh', k >= 7);
    K.on(a, 'tsl-a3-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'runtime-validation', title: 'Typing APIs End to End', pillar: 'Boundaries', file: 'orders.ts',
    tag: 'Types vanish at run time, so data from outside is <b>unknown</b>. Validate it with a <b>schema</b> and infer the type from that schema.',
    code: [
      '// types vanish at run time: JSON is unchecked',
      'const res = await fetch("/api/orders/42");',
      'const bad = (await res.json()) as Order;',
      '// "as" promises the compiler; checks nothing',
      '',
      '// a zod-style schema: one source of truth',
      'const OrderSchema = object({',
      '  id: number(),',
      '  customer: string(),',
      '  totalYen: number(),',
      '  status: literal("paid", "shipped"),',
      '});',
      'type Order = Infer<typeof OrderSchema>;',
      '// { id: number; customer: string; totalYen:',
      '//   number; status: "paid" | "shipped" }',
      '',
      'const data: unknown = await res.json();',
      'const result = OrderSchema.safeParse(data);',
      'if (!result.success) {',
      '  log.warn(result.issues); // reject at edge',
      '  return;',
      '}',
      'const order = result.data; // checked Order',
      '// share OrderSchema: the server checks input,',
      '// the client validates what it receives'
    ].join('\n'),
    html: svg(X11.slice(0, 4).map(function (x, i) { return wire('tsl-a3-ww' + i, 'M ' + (x + W11[i] + 2) + ' 46 L ' + (X11[i + 1] - 4) + ' 46'); }).join('') +
        '') +
      I('tsl-a3-s0', X11[0], 24, '<div class="tsl-code">' + C11.code.stages[0] + '</div>', { w: W11[0], cls: 'card gray hidden' }) +
      I('tsl-a3-s1', X11[1], 24, '<div class="tsl-code" id="tsl-a3-s1t"></div>', { w: W11[1], cls: 'card gray hidden' }) +
      I('tsl-a3-s2', X11[2], 24, '<div class="tsl-code" id="tsl-a3-s2t"></div>', { w: W11[2], cls: 'card gray hidden' }) +
      I('tsl-a3-s3', X11[3], 24, '<div class="tsl-code">Order</div>', { w: W11[3], cls: 'card purple hidden' }) +
      I('tsl-a3-s4', X11[4], 24, '<div class="tsl-code">UI</div><div class="tsl-sub">shows totalYen</div>', { w: W11[4], cls: 'card gray hidden' }) +
      I('tsl-a3-p', 20, 120, '<div class="tsl-hd" id="tsl-a3-ph"></div>' +
        C11.code.typeRows.map(function (r, i) { return '<div class="field" id="tsl-a3-p' + i + '"><i>' + r[0] + '</i><b id="tsl-a3-p' + i + 'v"></b></div>'; }).join(''),
        { w: 230, cls: 'card gray hidden' }) +
      I('tsl-a3-sc', 262, 120, '<div class="tsl-hd">OrderSchema (a value)</div>' +
        C11.code.schema.map(function (r, i) { return K.field('tsl-a3-sc' + i, r[0], K.esc(r[1])); }).join(''), { w: 300, cls: 'card blue tsl-sm hidden' }) +
      I('tsl-a3-ty', 572, 120, '<div class="tsl-hd">→ type Order (inferred)</div>' +
        C11.code.typeRows.map(function (r, i) { return K.field('tsl-a3-ty' + i, r[0], K.esc(r[1])); }).join(''), { w: 208, cls: 'card purple tsl-sm hidden' }) +
      K.err('tsl-a3-cr', 262, 300, 518) +
      I('tsl-a3-is', 262, 290, '<div class="tsl-hd">Rejected at the edge: ' + C11.code.issues.length + ' issues</div>' +
        C11.code.issues.map(function (m) { return '<div class="tsl-code">' + K.esc(m) + '</div>'; }).join(''), { w: 518, cls: 'tsl-err hidden' }) +
      K.note('tsl-a3-sh', 20, 300, 230, 'Share one schema: the <b>server</b> checks what comes in, the <b>client</b> checks what it receives.', 'green') +
      K.moral('tsl-a3-moral', 'Validate at the boundary; infer the type from the schema'),
    steps: K.steps(R11, [
      [[0, 1], 'Your types stop at the edge of the program. JSON from fetch is whatever the server sent, and res.json() returns <b>any</b>.'],
      [[2, 3], '<b>as Order</b> is only a promise to the compiler. It checks nothing, so a bad payload walks straight in.', 3800],
      [[2], 'The UI calls totalYen.toLocaleString() on <b>null</b> and crashes, far away from the real cause.', 3600, 'tsl-a3-cr'],
      [[5, 6, 7, 8, 9, 10, 11], 'A <b>schema</b> describes the data as a value that exists at run time, so it can check real objects field by field.', 3800, 'tsl-a3-sc'],
      [[12, 13, 14], 'The static type is <b>inferred</b> from the schema, so the check and the type can never disagree.', 3600, 'tsl-a3-ty'],
      [[16, 17], 'Start from <b>unknown</b>, not any: you must validate before you can use the data. A good payload passes.', 3600],
      [[18, 19, 20, 21], 'The bad payload is <b>rejected at the edge</b> with three precise issues, instead of crashing deep in the UI.', 3800, 'tsl-a3-is'],
      [[22, 23, 24], 'After the check, <b>order</b> is a real, checked Order. Share the schema so both sides validate the same contract.', 3800, 'tsl-a3-sh'],
      [[16], 'Libraries such as Zod and Valibot work this way. The idea matters more than the library: <b>parse, don’t trust</b>.', 3600]
    ])
  });

  /* ======================= 12. Declaration files ======================= */
  var C12 = { code: {
    js: 'exports.format = (n, opts) => …', imp: 'import { format } from "tiny-yen";',
    err: "TS7016: Could not find a declaration file for module 'tiny-yen'. '…/tiny-yen/index.js' implicitly has an 'any' type.",
    r0: '"types": "index.d.ts"', r1: 'npm i -D @types/node', r2: 'declare module "tiny-yen" {\n  export function format(\n    n: number,\n    opts?: FormatOptions\n  ): string;\n}',
    sig: 'format(n: number, opts?): string', glob: 'declare const ANALYTICS_ID: string;',
    emit: ['src/index.ts', 'dist/index.js', 'dist/index.d.ts']
  } };
  var R12 = function (a, k) {
    K.on(a, 'tsl-a4-js', true);
    K.on(a, 'tsl-a4-app tsl-a4-w', k >= 1);
    K.wtone(a, 'tsl-a4-w', k >= 5 ? 'tsl-ok' : 'tsl-bad');
    a.text('tsl-a4-appt', K.esc(k >= 5 ? C12.code.sig : 'format: any'));
    K.tone(a, 'tsl-a4-app', k >= 5 ? 'green' : 'red');
    K.on(a, 'tsl-a4-e', k >= 1 && k <= 3);
    K.err2(a, 'tsl-a4-e', C12.code.err);
    K.on(a, 'tsl-a4-r0', k >= 2);
    K.on(a, 'tsl-a4-r1', k >= 3);
    K.on(a, 'tsl-a4-r2', k >= 4);
    K.cls(a, 'tsl-a4-r2', 'tsl-hot', false);
    K.tone(a, 'tsl-a4-r2', k >= 4 && k <= 5 ? 'green' : 'blue');
    K.on(a, 'tsl-a4-g', k >= 6);
    K.on(a, 'tsl-a4-m0 tsl-a4-m1 tsl-a4-m2 tsl-a4-mw0 tsl-a4-mw1', k >= 7);
    K.on(a, 'tsl-a4-moral', k >= 8);
  };
  S.push({
    level: 'adv', id: 'declaration-files', title: 'Declaration Files', pillar: 'Ecosystem', file: 'tiny-yen.d.ts',
    tag: 'A <b>.d.ts</b> file describes the types of code that lives elsewhere. It holds <b>no code</b>, only shapes.',
    code: [
      '// a plain JS library with no types: tiny-yen',
      '//   exports.format = (n, opts) => "¥" + ...',
      '',
      'import { format } from "tiny-yen";',
      '//      TS7016: Could not find a declaration',
      "//      file for module 'tiny-yen'.",
      '',
      '// 1) many packages ship their own types',
      '// 2) community types: npm i -D @types/<name>',
      '// 3) or write a declaration file yourself:',
      '',
      '// types/tiny-yen.d.ts',
      'declare module "tiny-yen" {',
      '  export interface FormatOptions {',
      '    withTax?: boolean;',
      '  }',
      '  export function format(',
      '    n: number, opts?: FormatOptions',
      '  ): string;',
      '}',
      '',
      '// a global set by a <script> tag',
      'declare const ANALYTICS_ID: string;',
      '',
      '// your own library: "declaration": true',
      '//   dist/index.js + dist/index.d.ts'
    ].join('\n'),
    html: svg(wire('tsl-a4-w', 'M 254 54 L 456 54') + wire('tsl-a4-mw0', 'M 142 346 L 244 346') + wire('tsl-a4-mw1', 'M 142 354 C 200 384, 410 384, 464 356')) +
      K.box('tsl-a4-js', 20, 20, 230, '<div class="tsl-hd">tiny-yen (plain JS)</div>' + K.code(C12.code.js), 'amber') +
      I('tsl-a4-app', 460, 20, '<div class="tsl-hd">app.ts</div>' + K.code(C12.code.imp) + '<span class="tsl-type" id="tsl-a4-appt"></span>', { w: 320, cls: 'card red hidden' }) +
      K.err('tsl-a4-e', 20, 124, 760) +
      K.box('tsl-a4-r0', 20, 186, 230, '<div class="tsl-hd">1 · Bundled types</div>' + K.code(C12.code.r0) + '<div class="tsl-sub">in the package.json</div>', 'blue') +
      K.box('tsl-a4-r1', 270, 186, 230, '<div class="tsl-hd">2 · DefinitelyTyped</div>' + K.code(C12.code.r1) + '<div class="tsl-sub">community types, a dev dependency</div>', 'blue') +
      K.box('tsl-a4-r2', 520, 124, 260, '<div class="tsl-hd">3 · Your own .d.ts</div>' + K.code(C12.code.r2), 'blue') +
      K.chip('tsl-a4-g', 440, 294, K.esc(C12.code.glob), 'purple') +
      C12.code.emit.map(function (f, i) { return K.chip('tsl-a4-m' + i, [20, 250, 470][i], 332, f, i === 2 ? 'purple' : i === 1 ? 'green' : 'blue'); }).join('') +
      K.moral('tsl-a4-moral', 'A .d.ts describes code that lives elsewhere'),
    steps: K.steps(R12, [
      [[0, 1], 'A plain JavaScript library has code but <b>no types</b>. TypeScript cannot see what format() takes or returns.'],
      [[3, 4, 5], 'Importing it in strict mode is an error (TS7016): the whole module would be <b>any</b>, and strict mode will not allow that silently.', 4000, 'tsl-a4-e'],
      [[7], 'Route 1: many packages <b>ship their own types</b>; their package.json points at a .d.ts file.', 3400, 'tsl-a4-r0'],
      [[8], 'Route 2: community types from <b>DefinitelyTyped</b>, installed as a dev dependency such as @types/node.', 3400, 'tsl-a4-r1'],
      [[9, 11, 12, 13, 14, 15, 16, 17, 18, 19], 'Route 3: write a <b>declaration file</b> yourself. declare module describes the shape and contains no code at all.', 4000, 'tsl-a4-r2'],
      [[16, 17, 18], 'Now format() is checked: a number and optional options in, a string out. The JavaScript library runs unchanged.', 3600, 'tsl-a4-app'],
      [[21, 22], '<b>declare const</b> tells TypeScript about a global that another script creates, such as an ID set in a script tag.', 3600, 'tsl-a4-g'],
      [[24, 25], 'Publishing your own library? Set <b>"declaration": true</b> and the compiler writes a .d.ts beside each .js file.', 3600],
      [[11], 'A declaration is a promise, not a check: if it does not match the real code, the bug moves to run time. Keep them small and tested.', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'discriminated-unions': {
      facts: [['Discriminant', 'A shared property with a literal type per variant (kind, type, status)'], ['never', 'The type with no values: what is left when every case is handled'],
        ['Exhaustiveness check', 'Passing the leftover to a never parameter so a missing case fails to compile'], ['satisfies never', 'An alternative: p satisfies never in the default branch']],
      pitfalls: ['A default branch that quietly returns a fallback hides new variants from the compiler.',
        'Optional fields instead of variants ({ last4?: string; storeCode?: string }) allow impossible mixes.',
        'Using a tag of type string instead of literals: narrowing then cannot work.'],
      uses: ['Payment methods, API responses (success / error), UI states (loading / ready / failed).', 'Redux-style actions and event messages between services.'],
      interview: [{ q: 'What makes a union "discriminated"?', a: 'Every member has a common property with a distinct literal type, so checking that property narrows to one member.' },
        { q: 'How do you make the compiler tell you about an unhandled case?', a: 'In the default branch, pass the value to a function that takes never. If a case is missing, the value is not never and compilation fails.' }]
    },
    'mapped-conditional': {
      facts: [['keyof T', 'A union of the property names of T'], ['T[K]', 'Indexed access: the type of property K of T'], ['{ [K in keyof T]: … }', 'A mapped type: one property per key'],
        ['A extends B ? X : Y', 'A conditional type'], ['infer U', 'Captures part of a type inside a conditional type']],
      pitfalls: ['Clever type-level code that nobody on the team can read or debug.', 'Conditional types distribute over unions: wrap in [T] to stop that when you need to.',
        'Very deep recursion slows the editor and can hit the compiler’s depth limit.'],
      uses: ['Library and SDK typings, form helpers, typed event emitters.', 'Built-ins such as Partial, Readonly, ReturnType and Awaited are written this way.'],
      interview: [{ q: 'How is Partial&lt;T&gt; defined?', a: 'As a mapped type: { [K in keyof T]?: T[K] }. It loops over every key and adds the ? modifier.' },
        { q: 'What does infer do?', a: 'Inside a conditional type it declares a type variable that TypeScript fills in from the matched type, such as the U in Promise&lt;infer U&gt;.' }]
    },
    'runtime-validation': {
      facts: [['unknown', 'A type you must narrow or validate before use (safer than any)'], ['Type assertion (as)', 'Tells the compiler to trust you; checks nothing at run time'],
        ['Schema', 'A run-time description of data that can validate values'], ['Inferred type', 'The static type derived from the schema, e.g. z.infer in Zod']],
      pitfalls: ['Using as to "fix" JSON types: the compiler believes you, the data may not agree.', 'Writing the interface and the validator separately, so they drift.',
        'Validating deep inside the app instead of at the boundary, where the bad data enters.'],
      uses: ['Request bodies in an API server, responses in a client, environment variables at start-up.', 'Messages from queues, webhooks, localStorage and files.'],
      interview: [{ q: 'Why is res.json() as Order unsafe?', a: 'A type assertion changes only what the compiler believes. If the server sends something else, the program continues with wrong data.' },
        { q: 'Why infer the type from the schema instead of writing both?', a: 'One source of truth: the validator and the static type cannot drift apart.' }]
    },
    'declaration-files': {
      facts: [['.d.ts', 'A file with type declarations only; no code is emitted from it'], ['declare', 'Says that something exists at run time, defined elsewhere'],
        ['@types/…', 'Community declarations published from the DefinitelyTyped project'], ['"declaration": true', 'The compiler writes .d.ts files for your own code']],
      pitfalls: ['A hand-written .d.ts that drifts from the library: the compiler trusts it and the bug appears at run time.',
        'declare module "x"; with no body makes everything in x any.', '@types versions that do not match the installed library version.'],
      uses: ['Typing old in-house JavaScript libraries during a migration.', 'Describing globals injected by script tags, build tools or the runtime.'],
      interview: [{ q: 'What does a declaration file contain?', a: 'Only types: the shapes of modules, functions, classes and globals. No implementation, so no JavaScript is emitted.' },
        { q: 'A library has no types. What are your options?', a: 'Check whether it ships types, install @types from DefinitelyTyped, or write a small declare module file yourself.' }]
    }
  });
})();
