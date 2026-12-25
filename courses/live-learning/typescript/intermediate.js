/* TypeScript track: Intermediate lessons (level 'mid'). Uses the stage kit window.TSL from core.js.
 * Each lesson's R(a, k) paints the full picture of step k. Code on stage lives under a `code` key (kept in English).
 * Every class and id starts with tsl-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSL, I = K.I, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 5. Generics ======================= */
  var C5 = { code: {
    anyFn: 'firstAny(list: any[])', genFn: 'first<T>(list: T[]): T | undefined',
    inNum: '[3, 5]', inStr: '["kite", "tea"]', outAny: 'any', outNum: 'number | undefined', outStr: 'string | undefined',
    api: [['ok', 'boolean'], ['data', 'T']], apiT: 'string[]',
    cons: 'longest<T extends { length: number }>',
    rows: [['longest("kite", "teapot")', '"teapot"'], ['longest([1, 2], [3])', '[1, 2]'], ['longest(10, 20)', 'TS2345']],
    err: "TS2345: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'."
  } };
  var L5 = ['kite', 'teapot'];
  if ((L5[0].length >= L5[1].length ? L5[0] : L5[1]) !== 'teapot') throw new Error('generics: data');
  var R5 = function (a, k) {
    var gen = k >= 1;
    K.on(a, 'tsl-m1-fn', true);
    a.text('tsl-m1-fnc', K.esc(gen ? C5.code.genFn : C5.code.anyFn));
    K.tone(a, 'tsl-m1-fn', gen ? 'blue' : 'gray');
    K.on(a, 'tsl-m1-t', gen);
    a.text('tsl-m1-tv', k === 2 ? 'number' : k === 3 ? 'string' : '?');
    K.tone(a, 'tsl-m1-t', k === 2 || k === 3 ? 'green' : 'amber');
    var io = k === 0 || k === 2 || k === 3;
    K.on(a, 'tsl-m1-in tsl-m1-out tsl-m1-w0 tsl-m1-w1', io);
    a.text('tsl-m1-in', K.esc(k === 3 ? C5.code.inStr : C5.code.inNum));
    a.text('tsl-m1-out', K.esc(k === 0 ? C5.code.outAny : k === 3 ? C5.code.outStr : C5.code.outNum));
    K.tone(a, 'tsl-m1-out', k === 0 ? 'red' : 'green');
    K.on(a, 'tsl-m1-api', k >= 4);
    a.text('tsl-m1-api1v', K.esc(k >= 5 ? C5.code.apiT : 'T'));
    K.cls(a, 'tsl-m1-api1', 'tsl-hot', k === 5);
    K.on(a, 'tsl-m1-cn tsl-m1-c0 tsl-m1-c1', k >= 6);
    K.on(a, 'tsl-m1-c2', k >= 7);
    K.on(a, 'tsl-m1-e', k === 7);
    K.err2(a, 'tsl-m1-e', C5.code.err);
    K.on(a, 'tsl-m1-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'generics', title: 'Generics', pillar: 'Generics', file: 'generics.ts',
    tag: 'A <b>generic</b> takes a type as a parameter, so one function or type works for many types and <b>keeps the link</b> between input and output.',
    code: [
      '// without generics: any loses the type',
      'function firstAny(list: any[]) {',
      '  return list[0];',
      '}',
      'const a = firstAny([3, 5]);   // any',
      '',
      '// a generic: T is a type parameter',
      'function first<T>(list: T[]): T | undefined {',
      '  return list[0];',
      '}',
      'const n = first([3, 5]); // number|undefined',
      'const s = first(["kite", "tea"]); // string|…',
      '',
      '// a generic type',
      'interface ApiResult<T> {',
      '  ok: boolean;',
      '  data: T;',
      '}',
      'const r: ApiResult<string[]> =',
      '  { ok: true, data: ["a1", "b2"] };',
      '',
      '// a constraint: T must have a length',
      'function longest<T extends {length: number}>(',
      '  x: T, y: T): T {',
      '  return x.length >= y.length ? x : y;',
      '}',
      'longest("kite", "teapot");     // "teapot"',
      'longest([1, 2], [3]);          // [1, 2]',
      'longest(10, 20);',
      "// ~~ TS2345: Argument of type 'number' is",
      "//  not assignable to parameter of type",
      "//  '{ length: number; }'."
    ].join('\n'),
    html: svg(wire('tsl-m1-w0', 'M 190 58 L 236 58') + wire('tsl-m1-w1', 'M 544 58 L 586 58')) +
      K.chip('tsl-m1-in', 20, 42, '', 'gray') +
      I('tsl-m1-fn', 240, 20, '<div class="tsl-hd">One function, every type</div><div class="tsl-code" id="tsl-m1-fnc"></div>', { w: 300, cls: 'card gray hidden' }) +
      K.chip('tsl-m1-t', 330, 118, 'T = <b id="tsl-m1-tv">?</b>', 'amber') +
      K.chip('tsl-m1-out', 590, 42, '', 'green') +
      K.box('tsl-m1-api', 20, 180, 320, '<div class="tsl-hd">interface ApiResult&lt;T&gt;</div>' +
        K.field('tsl-m1-api0', 'ok', 'boolean') + K.field('tsl-m1-api1', 'data', '<span id="tsl-m1-api1v">T</span>'), 'purple') +
      K.box('tsl-m1-cn', 370, 180, 410, '<div class="tsl-hd">Constraint: must have .length</div>' + K.code(C5.code.cons), 'amber') +
      C5.code.rows.map(function (r, i) {
        return I('tsl-m1-c' + i, 370, 262 + i * 36, K.field('tsl-m1-c' + i + 'f', K.esc(r[0]), K.esc(r[1])), { w: 410, cls: (i === 2 ? 'red' : 'green') + ' hidden' });
      }).join('') +
      K.err('tsl-m1-e', 20, 296, 330) +
      K.moral('tsl-m1-moral', 'Generics keep the link between input and output types'),
    steps: K.steps(R5, [
      [[1, 2, 3, 4], 'Taking <b>any[]</b> works for every list but throws the type away: the result is any, so later mistakes go unnoticed.'],
      [[7, 8, 9], 'A <b>generic</b> function has a type parameter <b>T</b>. It links input and output: a list of T gives back a T.', 3600, 'tsl-m1-t'],
      [[10], 'Call it with [3, 5] and TypeScript infers <b>T = number</b>. The result is number | undefined (the list may be empty).', 3800, 'tsl-m1-out'],
      [[11], 'Same function, a list of strings: now <b>T = string</b>. One function, fully typed for every caller.', 3400, 'tsl-m1-out'],
      [[14, 15, 16, 17], 'Types can be generic too. <b>ApiResult&lt;T&gt;</b> is one shape for every response; T says what data holds.'],
      [[18, 19], 'ApiResult&lt;string[]&gt; fills in T, so <b>data</b> must be an array of strings.', 3400, 'tsl-m1-api1'],
      [[22, 23, 24, 26, 27], 'A <b>constraint</b> (T extends { length: number }) limits T to types that have a length: strings and arrays qualify.', 3800],
      [[28, 29, 30, 31], 'A number has no length, so longest(10, 20) is rejected right at the call (TS2345).', 3600, 'tsl-m1-e'],
      [[7], 'Reach for generics when the <b>output type depends on the input type</b>. If it does not, a plain type is simpler.', 3600]
    ])
  });

  /* ======================= 6. Utility types ======================= */
  var C6 = { code: {
    props: [['id', 'number'], ['name', 'string'], ['priceYen', 'number'], ['stock', 'number']],
    names: ['Partial<Product>', 'Pick<Product, "name" | "priceYen">', 'Omit<Product, "id">', 'Readonly<Product>'],
    ex: ['{ priceYen: 1800 }', '{ name: "Tea set", priceYen: 1800 }', '{ name, priceYen, stock } // no id', 'p.stock = 0 ✗ read-only'],
    wh: ['tokyo', 'osaka', 'fukuoka'], rec: 'Record<Warehouse, number>',
    err: "TS2741: Property 'fukuoka' is missing in type '{ tokyo: number; osaka: number; }' but required in type 'Record<Warehouse, number>'."
  } };
  var STOCK6 = [40, 25, 12];
  var TOTAL6 = STOCK6.reduce(function (s, v) { return s + v; }, 0);
  if (TOTAL6 !== 77) throw new Error('utility-types: data');
  /* which Product keys each utility keeps, and how it marks them */
  var KEEP6 = [[0, 1, 2, 3], [1, 2], [1, 2, 3], [0, 1, 2, 3]];
  var R6 = function (a, k) {
    K.on(a, 'tsl-m2-p', true);
    var u = k >= 1 && k <= 4 ? k - 1 : -1;
    K.on(a, 'tsl-m2-u tsl-m2-w', u >= 0);
    K.on(a, 'tsl-m2-ex', u >= 0);
    if (u >= 0) {
      a.text('tsl-m2-uh', K.esc(C6.code.names[u]));
      a.text('tsl-m2-ex', K.esc(C6.code.ex[u]));
      K.tone(a, 'tsl-m2-ex', u === 3 ? 'red' : 'green');
    }
    C6.code.props.forEach(function (p, i) {
      var keep = u >= 0 && KEEP6[u].indexOf(i) >= 0;
      K.on(a, 'tsl-m2-u' + i, keep);
      var nm = u === 0 ? p[0] + '?' : u === 3 ? 'readonly ' + p[0] : p[0];
      a.text('tsl-m2-u' + i + 'n', K.esc(nm));
      K.cls(a, 'tsl-m2-u' + i, 'tsl-hot', u === 0 || u === 3);
    });
    K.on(a, 'tsl-m2-rh', k >= 5);
    C6.code.wh.forEach(function (w, i) {
      K.on(a, 'tsl-m2-r' + i, k >= 5);
      K.tone(a, 'tsl-m2-r' + i, i === 2 && k === 7 ? 'red' : 'blue');
      a.text('tsl-m2-r' + i + 'v', i === 2 && k === 7 ? '—' : String(STOCK6[i]));
    });
    K.on(a, 'tsl-m2-tot', k === 6);
    K.on(a, 'tsl-m2-e', k === 7);
    K.err2(a, 'tsl-m2-e', C6.code.err);
    K.on(a, 'tsl-m2-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'utility-types', title: 'Utility Types', pillar: 'Utilities', file: 'product.ts',
    tag: 'Built-in <b>utility types</b> such as Partial, Pick, Omit and Record build new types from one source, so related types <b>never drift apart</b>.',
    code: [
      'interface Product {',
      '  id: number;',
      '  name: string;',
      '  priceYen: number;',
      '  stock: number;',
      '}',
      '',
      '// Partial: every property optional',
      'type ProductPatch = Partial<Product>;',
      'const patch: ProductPatch = {priceYen: 1800};',
      '',
      '// Pick / Omit: keep or drop properties',
      'type ProductCard =',
      '  Pick<Product, "name" | "priceYen">;',
      'type NewProduct = Omit<Product, "id">;',
      '',
      '// Readonly: nothing may be reassigned',
      'type Frozen = Readonly<Product>;',
      '',
      '// Record: these keys, this value type',
      'type Warehouse = "tokyo"|"osaka"|"fukuoka";',
      'const stockBy: Record<Warehouse, number> =',
      '  { tokyo: 40, osaka: 25, fukuoka: 12 };',
      '// drop "fukuoka" and it fails: TS2741'
    ].join('\n'),
    html: svg(wire('tsl-m2-w', 'M 206 90 L 246 90')) +
      K.box('tsl-m2-p', 20, 20, 182, '<div class="tsl-hd">interface Product</div>' +
        C6.code.props.map(function (p, i) { return K.field('tsl-m2-p' + i, p[0], p[1]); }).join(''), 'blue') +
      I('tsl-m2-u', 250, 20, '<div class="tsl-hd tsl-code" id="tsl-m2-uh"></div>' +
        C6.code.props.map(function (p, i) { return '<div class="field" id="tsl-m2-u' + i + '"><i id="tsl-m2-u' + i + 'n">' + p[0] + '</i><b>' + p[1] + '</b></div>'; }).join(''),
        { w: 280, cls: 'card purple hidden' }) +
      K.note('tsl-m2-ex', 556, 40, 224, '', 'green') +
      K.label('tsl-m2-rh', 20, 214, K.esc(C6.code.rec) + ' · <b>stock per warehouse</b>') +
      C6.code.wh.map(function (w, i) {
        return K.box('tsl-m2-r' + i, 20 + i * 130, 240, 116, '<div class="tsl-hd">' + w + '</div><b class="tsl-code" id="tsl-m2-r' + i + 'v"></b>', 'blue');
      }).join('') +
      K.chip('tsl-m2-tot', 420, 262, 'Total stock: <b>' + TOTAL6 + '</b>', 'green') +
      K.err('tsl-m2-e', 420, 230, 360) +
      K.moral('tsl-m2-moral', 'Derive types from one source instead of copying them'),
    steps: K.steps(R6, [
      [[0, 1, 2, 3, 4, 5], 'Start from one interface, <b>Product</b>. Utility types build new types from it, so the copies can never drift apart.'],
      [[7, 8, 9], '<b>Partial&lt;Product&gt;</b> makes every property optional: ideal for an update where you send only what changed.', 3800, 'tsl-m2-u'],
      [[11, 12, 13], '<b>Pick</b> keeps only the listed keys: a product card on screen needs just the name and the price.', 3600, 'tsl-m2-u'],
      [[14], '<b>Omit</b> is the opposite: drop id for a product that is not saved yet, because the database assigns it.', 3600, 'tsl-m2-u'],
      [[16, 17], '<b>Readonly</b> marks every property read-only, so code that should only read cannot change the product by mistake.', 3600, 'tsl-m2-u'],
      [[19, 20, 21, 22], '<b>Record&lt;K, V&gt;</b> builds an object type from a set of keys and one value type: stock per warehouse.', 3800],
      [[21, 22], 'Every warehouse is listed, and the stock adds up to <b>77</b> units.', 3200, 'tsl-m2-tot'],
      [[23], 'Forget "fukuoka" and the build fails (TS2741): with a union of keys, Record requires <b>every</b> key.', 3800, 'tsl-m2-e'],
      [[8, 13, 14], 'Change Product once, and Partial, Pick and Omit all follow automatically. No copy to forget.', 3400]
    ])
  });

  /* ======================= 7. Type vs interface, and modules ======================= */
  var C7 = { code: {
    rows: [['Object shape', '✓', '✓'], ['Extend', 'extends', '&'], ['Union  A | B', '✗', '✓'], ['Tuple  [x, y]', '✗', '✓'], ['Merging', '✓', '✗']],
    models: 'export interface Dog\nexport type Id', money: 'export function formatYen', app: 'import type { Dog, Id }\nimport { formatYen }',
    out: 'import { formatYen } from "./money";'
  } };
  var R7 = function (a, k) {
    K.on(a, 'tsl-m3-h tsl-m3-r0 tsl-m3-r1', true);
    K.on(a, 'tsl-m3-r2 tsl-m3-r3', k >= 1);
    K.cls(a, 'tsl-m3-r1', 'tsl-hot', k === 2);
    K.on(a, 'tsl-m3-r4', k >= 3);
    K.cls(a, 'tsl-m3-r4', 'tsl-hot', k === 3);
    K.on(a, 'tsl-m3-rule', k === 4);
    K.on(a, 'tsl-m3-mo tsl-m3-ap', k >= 5);
    K.on(a, 'tsl-m3-w0 tsl-m3-wl', k >= 6);
    K.on(a, 'tsl-m3-mn tsl-m3-w1 tsl-m3-out', k >= 7);
    K.on(a, 'tsl-m3-moral', k >= 8);
  };
  var row7 = function (id, y, c, head) {
    return I(id, 20, y, '<span class="tsl-cell" style="width:150px">' + c[0] + '</span><span class="tsl-cell m" style="width:120px">' + c[1] +
      '</span><span class="tsl-cell m" style="width:120px">' + c[2] + '</span>', { w: 400, h: 34, cls: 'tsl-row ' + (head ? 'tsl-head' : 'card gray') + ' hidden' });
  };
  var mark7 = function (v) { return v === '✓' ? '<span class="tsl-yes">✓</span>' : v === '✗' ? '<span class="tsl-no">✗</span>' : K.esc(v); };
  S.push({
    level: 'mid', id: 'type-vs-interface', title: 'Type vs Interface, and Modules', pillar: 'Modules', file: 'models.ts',
    tag: '<b>interface</b> and <b>type</b> overlap for object shapes; each has a few things only it can do. Modules decide what other files can see.',
    code: [
      '// models.ts',
      'export interface Animal { name: string }',
      'export interface Dog extends Animal {',
      '  breed: string;',
      '}',
      '',
      '// a type alias can name ANY type',
      'export type Id = string | number;',
      'export type Point = [x: number, y: number];',
      'export type Cat = Animal & {indoor: boolean};',
      '',
      '// only interfaces merge',
      'interface Settings { theme: string }',
      'interface Settings { lang: "en" | "ja" }',
      '// Settings now has theme and lang',
      '',
      '// app.ts',
      'import type { Dog, Id } from "./models";',
      'import { formatYen } from "./money";',
      'const rex: Dog = {name:"Rex", breed:"shiba"};'
    ].join('\n'),
    html: svg(wire('tsl-m3-w0', 'M 560 92 L 560 212', { cls: 'dashed' }) + wire('tsl-m3-w1', 'M 700 162 L 700 212')) +
      row7('tsl-m3-h', 20, ['', 'interface', 'type'], true) +
      C7.code.rows.map(function (r, i) {
        return row7('tsl-m3-r' + i, 58 + i * 42, [['Object shape', 'Extend', 'Union', 'Tuple', 'Merging'][i], mark7(r[1]), mark7(r[2])]);
      }).join('') +
      K.note('tsl-m3-rule', 20, 280, 400, 'Team rule: <b>interface</b> for object shapes you may extend, <b>type</b> for unions and everything else. Be consistent.', 'blue') +
      K.box('tsl-m3-mo', 470, 20, 180, '<div class="tsl-hd">models.ts</div>' + K.code(C7.code.models), 'blue') +
      K.box('tsl-m3-mn', 620, 104, 160, '<div class="tsl-hd">money.ts</div>' + K.code(C7.code.money), 'green') +
      K.chip('tsl-m3-wl', 450, 150, 'types only: erased', 'gray') +
      K.box('tsl-m3-ap', 470, 216, 310, '<div class="tsl-hd">app.ts</div>' + K.code(C7.code.app), 'purple') +
      K.box('tsl-m3-out', 470, 308, 310, '<div class="tsl-hd">app.js (output)</div>' + K.code(C7.code.out), 'green') +
      K.moral('tsl-m3-moral', 'Interface for shapes, type for the rest; types vanish at build time'),
    steps: K.steps(R7, [
      [[1, 2, 3, 4], 'Both describe <b>object shapes</b>. An interface can <b>extend</b> another: a Dog is an Animal with a breed.'],
      [[6, 7, 8], 'A <b>type</b> alias can name any type: unions, tuples, primitives. An interface can only describe an object.', 3600],
      [[9], '<b>&amp;</b> (an intersection) combines types much like extends: a Cat is an Animal plus indoor.', 3400, 'tsl-m3-r1'],
      [[11, 12, 13, 14], 'Two interfaces with the same name <b>merge</b>. Libraries use this so you can add fields; two types with one name are an error.', 4000, 'tsl-m3-r4'],
      [[1, 7], 'Both are fine for objects, so teams pick a rule and stay consistent. Error messages are similar either way.', 3600, 'tsl-m3-rule'],
      [[0, 16], 'A file with import or export is a <b>module</b>. Its names stay private unless they are exported.', 3400],
      [[17], '<b>import type</b> brings in types only. The checker uses them, then they are <b>erased</b>: no JavaScript is emitted.', 3800],
      [[18, 19], 'A value import like formatYen is real code, so it stays in the output JavaScript.', 3400, 'tsl-m3-out'],
      [[17, 18], 'Mark type-only imports with <b>import type</b>: fast per-file compilers can then drop them safely.', 3400]
    ])
  });

  /* ======================= 8. Strict mode ======================= */
  var ERR8 = [64, 41, 9, 6];
  var FLAG8 = ['noImplicitAny', 'strictNullChecks', 'strictPropertyInitialization', 'useUnknownInCatchVariables'];
  var TOT8 = ERR8.reduce(function (s, v) { return s + v; }, 0);
  if (TOT8 !== 120 || ERR8[0] + ERR8[1] !== 105) throw new Error('strict-mode: data');
  var C8 = { code: {
    flags: ['noImplicitAny', 'strictNullChecks', 'strictFunctionTypes', 'strictPropertyInitialization', 'useUnknownInCatchVariables', 'alwaysStrict'],
    off: 'u: User', on: 'u: User | undefined',
    crash: "TypeError: Cannot read properties of undefined (reading 'name')",
    err: "TS18048: 'u' is possibly 'undefined'.", ok: 'if (u) console.log(u.name); ✓'
  } };
  var R8 = function (a, k) {
    K.on(a, 'tsl-m4-sw', true);
    C8.code.flags.forEach(function (f, i) { K.cls(a, 'tsl-m4-f' + i, 'tsl-goodf', k >= 1); });
    K.on(a, 'tsl-m4-nd', k >= 2 && k <= 5);
    a.text('tsl-m4-ndt', K.esc(k >= 4 ? C8.code.on : C8.code.off));
    K.tone(a, 'tsl-m4-nd', k === 2 ? 'gray' : k === 3 ? 'red' : k === 4 ? 'amber' : 'green');
    K.on(a, 'tsl-m4-e', k >= 3 && k <= 5);
    K.err2(a, 'tsl-m4-e', k === 3 ? C8.code.crash : k === 4 ? C8.code.err : C8.code.ok, k === 5);
    K.on(a, 'tsl-m4-ch', k >= 6);
    ERR8.forEach(function (v, i) {
      a.css('tsl-m4-b' + i + 'i', 'width', (k >= 6 ? (100 * v / ERR8[0]).toFixed(1) : 0) + '%');
      K.cls(a, 'tsl-m4-b' + i, 'tsl-hot', k === 7 && i === 3);
    });
    K.on(a, 'tsl-m4-plan', k >= 8);
    K.on(a, 'tsl-m4-moral', k >= 9);
  };
  S.push({
    level: 'mid', id: 'strict-mode', title: 'Strict Mode', pillar: 'Config', file: 'tsconfig.json',
    tag: '<b>"strict": true</b> turns on a family of checks. The biggest win: <b>null and undefined</b> stop hiding inside every type.',
    code: [
      '// tsconfig.json',
      '{',
      '  "compilerOptions": {',
      '    "strict": true',
      '    // turns on a family of checks, e.g.',
      '    // noImplicitAny, strictNullChecks,',
      '    // strictPropertyInitialization,',
      '    // useUnknownInCatchVariables, ...',
      '  }',
      '}',
      '',
      '// what changes in your code',
      'function find(users: User[], id: number) {',
      '  return users.find(u => u.id === id);',
      '}           // User | undefined',
      'const u = find(team, 7);',
      'console.log(u.name);',
      "// ~ TS18048: 'u' is possibly 'undefined'.",
      'if (u) console.log(u.name);  // OK',
      '',
      'try { load(); } catch (e) {',
      '  console.log(e.message);',
      "  // ~ TS18046: 'e' is of type 'unknown'.",
      '}'
    ].join('\n'),
    html:
      K.box('tsl-m4-sw', 20, 20, 340, '<div class="tsl-hd">"strict": true switches on</div>' +
        C8.code.flags.map(function (f, i) { return K.field('tsl-m4-f' + i, f, ''); }).join(''), 'blue') +
      I('tsl-m4-nd', 400, 20, '<div class="tsl-hd">find(team, 7)</div><span class="tsl-type" id="tsl-m4-ndt"></span>', { w: 380, cls: 'card gray hidden' }) +
      K.err('tsl-m4-e', 400, 100, 380) +
      I('tsl-m4-ch', 400, 170, '<div class="tsl-hd">Sakura Systems: first strict build · <b>' + TOT8 + ' errors</b></div>' +
        ERR8.map(function (v, i) {
          return '<div class="tsl-row" id="tsl-m4-b' + i + '" style="gap:8px;height:34px"><span class="tsl-cell m" style="width:200px;font-size:10.5px">' + FLAG8[i] +
            '</span><span class="tsl-bar" style="flex:1"><i id="tsl-m4-b' + i + 'i"></i></span><b class="tsl-cell m" style="width:34px">' + v + '</b></div>';
        }).join(''), { w: 380, cls: 'card amber hidden' }) +
      K.note('tsl-m4-plan', 20, 300, 340, 'Plan: switch the flags on <b>one at a time</b>, one pull request each, then set strict: true.', 'green') +
      K.moral('tsl-m4-moral', 'Start strict, or tighten one flag at a time'),
    steps: K.steps(R8, [
      [[0, 1, 2, 3, 8, 9], '<b>"strict": true</b> is one line in tsconfig.json that turns on a whole family of checks.'],
      [[4, 5, 6, 7], 'It includes <b>noImplicitAny</b> and <b>strictNullChecks</b>, among others. New TypeScript versions can add checks to the family.', 3800],
      [[12, 13, 14, 15], 'Without strictNullChecks, find() claims to return a <b>User</b>. The "not found" case is silently hidden.', 3600],
      [[16], 'So u.name compiles, then crashes at run time when id 7 does not exist: <b>TypeError</b>.', 3600, 'tsl-m4-e'],
      [[16, 17], 'With strict on, the type is <b>User | undefined</b>, and the same line is a compile error (TS18048).', 3600, 'tsl-m4-e'],
      [[18], 'A simple <b>if (u)</b> check narrows it and the error is gone. The bug is fixed before it ships.', 3400, 'tsl-m4-e'],
      [[3], 'Sakura Systems turned strict on in an older app: <b>120 errors</b>, mostly implicit any (64) and possible null (41).', 3800],
      [[20, 21, 22, 23], 'Smaller groups follow. A <b>catch</b> variable becomes <b>unknown</b> (6 errors): anything can be thrown, so check it before reading e.message.', 4000],
      [[3], 'Do not fix 120 errors in one go. Switch the flags on one at a time, one pull request each, and keep shipping.', 3600, 'tsl-m4-plan'],
      [[3], 'New project? Turn strict on from day one. It costs nothing at the start and weeks later on.', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'generics': {
      facts: [['Type parameter', 'A placeholder type such as T, filled in at each use'], ['Inference of T', 'Usually TypeScript works out T from the arguments'],
        ['Constraint', 'T extends X: T must be assignable to X'], ['Default', 'type Box&lt;T = string&gt;: the type used when none is given']],
      pitfalls: ['A type parameter used only once (function f&lt;T&gt;(x: T): void) adds nothing; use the plain type.',
        'Using any inside a generic function loses the link you wanted to keep.',
        'Over-engineering: three nested generics are hard to read. Start simple.'],
      uses: ['Array, Promise, Map and Set are all generic: Promise&lt;User&gt;, Map&lt;string, number&gt;.', 'API clients: get&lt;T&gt;(url) returning Promise&lt;ApiResult&lt;T&gt;&gt;.'],
      interview: [{ q: 'When should a function be generic?', a: 'When its output type depends on its input type, such as first(list) returning an element of the list.' },
        { q: 'What does T extends { length: number } mean?', a: 'A constraint: callers may use any type for T, as long as it has a numeric length property.' }]
    },
    'utility-types': {
      facts: [['Partial&lt;T&gt;', 'Every property optional'], ['Required&lt;T&gt;', 'Every property required'], ['Pick&lt;T, K&gt; / Omit&lt;T, K&gt;', 'Keep / drop the listed keys'],
        ['Readonly&lt;T&gt;', 'Every property read-only (shallow)'], ['Record&lt;K, V&gt;', 'An object type with keys K and values V'], ['ReturnType&lt;F&gt;', 'The return type of a function type']],
      pitfalls: ['Readonly is shallow: nested objects can still change.', 'Omit does not complain about a key that does not exist; a typo silently keeps everything.',
        'Record&lt;string, V&gt; claims every key exists; reading a missing key gives undefined at run time.'],
      uses: ['Update endpoints (PATCH) take Partial of the resource.', 'Form state, lookup tables and per-region settings use Record.'],
      interview: [{ q: 'Why derive types with Pick or Omit instead of writing a new interface?', a: 'There is one source of truth; when the base type changes, the derived ones follow and the compiler shows what broke.' },
        { q: 'What is the difference between Pick and Omit?', a: 'Pick lists the keys to keep; Omit lists the keys to remove. Use whichever list is shorter and clearer.' }]
    },
    'type-vs-interface': {
      facts: [['interface', 'Object shapes; extends; declaration merging'], ['type alias', 'Any type: unions, tuples, mapped and conditional types'],
        ['Intersection A &amp; B', 'A value that has everything of A and of B'], ['import type', 'Imports only types; removed from the output']],
      pitfalls: ['Accidental merging: two interfaces with the same name in one scope combine silently.', 'Mixing styles at random: pick one convention for object shapes.',
        'Forgetting that a type-only import cannot be used as a value (for example with new).'],
      uses: ['Library authors use interfaces so users can extend them by merging.', 'Unions for API states and events are always type aliases.'],
      interview: [{ q: 'When must you use a type alias instead of an interface?', a: 'For unions, tuples, primitives, mapped and conditional types: an interface can only describe an object shape.' },
        { q: 'What is declaration merging?', a: 'Two interface declarations with the same name combine into one type. Type aliases cannot merge.' }]
    },
    'strict-mode': {
      facts: [['strict', 'Turns on the whole family of strict checks'], ['noImplicitAny', 'Error when a type would silently be any'],
        ['strictNullChecks', 'null and undefined are separate types you must handle'], ['useUnknownInCatchVariables', 'catch (e) gives e: unknown instead of any']],
      pitfalls: ['Silencing errors with the ! non-null assertion everywhere: it moves the crash back to run time.',
        'Turning strict off "for now" on a new project. It rarely gets turned back on.',
        'Fixing hundreds of strict errors in one huge pull request that nobody can review.'],
      uses: ['New projects: strict from day one (tsc --init does this by default).', 'Older projects: switch flags on one by one and watch the error count fall.'],
      interview: [{ q: 'What does strictNullChecks change?', a: 'null and undefined are no longer part of every type. A value that may be missing must be typed T | undefined and checked before use.' },
        { q: 'How would you turn on strict in a large existing codebase?', a: 'One flag at a time, in small pull requests, starting with noImplicitAny and strictNullChecks; keep CI green and track the error count.' }]
    }
  });
})();
