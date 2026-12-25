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
    level: 'mid', id: 'generics', title: 'ジェネリクス', pillar: 'ジェネリクス', file: 'generics.ts',
    tag: '<b>ジェネリクス</b>は型を引数として受け取るので、1 つの関数や型が多くの型に使え、入力と出力の<b>つながりを保ちます</b>。',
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
      I('tsl-m1-fn', 240, 20, '<div class="tsl-hd">1 つの関数で、あらゆる型を</div><div class="tsl-code" id="tsl-m1-fnc"></div>', { w: 300, cls: 'card gray hidden' }) +
      K.chip('tsl-m1-t', 330, 118, 'T = <b id="tsl-m1-tv">?</b>', 'amber') +
      K.chip('tsl-m1-out', 590, 42, '', 'green') +
      K.box('tsl-m1-api', 20, 180, 320, '<div class="tsl-hd">interface ApiResult&lt;T&gt;</div>' +
        K.field('tsl-m1-api0', 'ok', 'boolean') + K.field('tsl-m1-api1', 'data', '<span id="tsl-m1-api1v">T</span>'), 'purple') +
      K.box('tsl-m1-cn', 370, 180, 410, '<div class="tsl-hd">制約：.length を持つこと</div>' + K.code(C5.code.cons), 'amber') +
      C5.code.rows.map(function (r, i) {
        return I('tsl-m1-c' + i, 370, 262 + i * 36, K.field('tsl-m1-c' + i + 'f', K.esc(r[0]), K.esc(r[1])), { w: 410, cls: (i === 2 ? 'red' : 'green') + ' hidden' });
      }).join('') +
      K.err('tsl-m1-e', 20, 296, 330) +
      K.moral('tsl-m1-moral', 'ジェネリクスは入力と出力の型のつながりを保つ'),
    steps: K.steps(R5, [
      [[1, 2, 3, 4], '<b>any[]</b> を受け取ればどんなリストでも動きますが、型は捨てられます。結果は any なので、後のミスに気づけません。'],
      [[7, 8, 9], '<b>ジェネリック</b>関数は型パラメーター <b>T</b> を持ちます。入力と出力をつなぎ、T のリストを渡せば T が返ります。', 3600, 'tsl-m1-t'],
      [[10], '[3, 5] で呼ぶと TypeScript は <b>T = number</b> と推論します。結果は number | undefined です（リストが空の場合もあるため）。', 3800, 'tsl-m1-out'],
      [[11], '同じ関数に文字列のリストを渡すと、今度は <b>T = string</b>。1 つの関数が、どの呼び出し元に対しても完全に型付けされます。', 3400, 'tsl-m1-out'],
      [[14, 15, 16, 17], '型もジェネリックにできます。<b>ApiResult&lt;T&gt;</b> はすべてのレスポンスに共通の形で、T が data の中身を表します。'],
      [[18, 19], 'ApiResult&lt;string[]&gt; は T を埋めるので、<b>data</b> は文字列の配列でなければなりません。', 3400, 'tsl-m1-api1'],
      [[22, 23, 24, 26, 27], '<b>制約</b>（T extends { length: number }）は T を length を持つ型に限定します。文字列と配列が該当します。', 3800],
      [[28, 29, 30, 31], 'number には length がないので、longest(10, 20) は呼び出しの時点で拒否されます（TS2345）。', 3600, 'tsl-m1-e'],
      [[7], 'ジェネリクスを使うのは<b>出力の型が入力の型に依存するとき</b>です。そうでなければ、普通の型のほうがシンプルです。', 3600]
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
    level: 'mid', id: 'utility-types', title: 'ユーティリティ型', pillar: 'ユーティリティ', file: 'product.ts',
    tag: 'Partial、Pick、Omit、Record などの組み込み<b>ユーティリティ型</b>は 1 つの元から新しい型を作るので、関連する型が<b>ずれることはありません</b>。',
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
      K.label('tsl-m2-rh', 20, 214, K.esc(C6.code.rec) + ' · <b>倉庫ごとの在庫</b>') +
      C6.code.wh.map(function (w, i) {
        return K.box('tsl-m2-r' + i, 20 + i * 130, 240, 116, '<div class="tsl-hd">' + w + '</div><b class="tsl-code" id="tsl-m2-r' + i + 'v"></b>', 'blue');
      }).join('') +
      K.chip('tsl-m2-tot', 420, 262, '在庫合計：<b>' + TOTAL6 + '</b>', 'green') +
      K.err('tsl-m2-e', 420, 230, 360) +
      K.moral('tsl-m2-moral', '型はコピーせず、1 つの元から導く'),
    steps: K.steps(R6, [
      [[0, 1, 2, 3, 4, 5], '1 つのインターフェース <b>Product</b> から始めます。ユーティリティ型はそこから新しい型を作るので、コピーがずれることはありません。'],
      [[7, 8, 9], '<b>Partial&lt;Product&gt;</b> はすべてのプロパティをオプショナルにします。変更した項目だけを送る更新処理に最適です。', 3800, 'tsl-m2-u'],
      [[11, 12, 13], '<b>Pick</b> は指定したキーだけを残します。画面の商品カードに必要なのは名前と価格だけです。', 3600, 'tsl-m2-u'],
      [[14], '<b>Omit</b> はその逆です。id はデータベースが採番するので、まだ保存していない商品では id を外します。', 3600, 'tsl-m2-u'],
      [[16, 17], '<b>Readonly</b> はすべてのプロパティを読み取り専用にするので、読むだけのはずのコードが誤って商品を変更できなくなります。', 3600, 'tsl-m2-u'],
      [[19, 20, 21, 22], '<b>Record&lt;K, V&gt;</b> は、キーの集合と 1 つの値の型からオブジェクト型を作ります。倉庫ごとの在庫数です。', 3800],
      [[21, 22], 'すべての倉庫が並び、在庫は合計 <b>77</b> 個です。', 3200, 'tsl-m2-tot'],
      [[23], '"fukuoka" を忘れるとビルドが失敗します（TS2741）。キーがユニオンなら、Record は<b>すべての</b>キーを要求します。', 3800, 'tsl-m2-e'],
      [[8, 13, 14], 'Product を一度変更すれば、Partial、Pick、Omit はすべて自動でついてきます。更新し忘れるコピーはありません。', 3400]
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
    level: 'mid', id: 'type-vs-interface', title: 'type とインターフェース、そしてモジュール', pillar: 'モジュール', file: 'models.ts',
    tag: 'オブジェクトの形については <b>interface</b> と <b>type</b> は重なり、それぞれにしかできないこともあります。モジュールは、他のファイルから何が見えるかを決めます。',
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
        return row7('tsl-m3-r' + i, 58 + i * 42, [['オブジェクトの形', '拡張', 'ユニオン', 'タプル', 'マージ'][i], mark7(r[1]), mark7(r[2])]);
      }).join('') +
      K.note('tsl-m3-rule', 20, 280, 400, 'チームのルール：拡張しうるオブジェクトの形には <b>interface</b>、ユニオンなどそれ以外には <b>type</b>。一貫させましょう。', 'blue') +
      K.box('tsl-m3-mo', 470, 20, 180, '<div class="tsl-hd">models.ts</div>' + K.code(C7.code.models), 'blue') +
      K.box('tsl-m3-mn', 620, 104, 160, '<div class="tsl-hd">money.ts</div>' + K.code(C7.code.money), 'green') +
      K.chip('tsl-m3-wl', 450, 150, '型だけ：消去される', 'gray') +
      K.box('tsl-m3-ap', 470, 216, 310, '<div class="tsl-hd">app.ts</div>' + K.code(C7.code.app), 'purple') +
      K.box('tsl-m3-out', 470, 308, 310, '<div class="tsl-hd">app.js（出力）</div>' + K.code(C7.code.out), 'green') +
      K.moral('tsl-m3-moral', '形には interface、それ以外は type。型はビルド時に消える'),
    steps: K.steps(R7, [
      [[1, 2, 3, 4], 'どちらも<b>オブジェクトの形</b>を記述できます。インターフェースは別のものを<b>拡張</b>できます。Dog は breed を持つ Animal です。'],
      [[6, 7, 8], '<b>type</b> エイリアスはユニオン、タプル、プリミティブなど何にでも名前を付けられます。インターフェースが記述できるのはオブジェクトだけです。', 3600],
      [[9], '<b>&amp;</b>（交差型）は extends と同じように型を組み合わせます。Cat は Animal に indoor を足したものです。', 3400, 'tsl-m3-r1'],
      [[11, 12, 13, 14], '同じ名前の 2 つのインターフェースは<b>マージ</b>されます。ライブラリはこれでフィールドを追加できるようにしています。同じ名前の type が 2 つあるとエラーです。', 4000, 'tsl-m3-r4'],
      [[1, 7], 'オブジェクトにはどちらでもよいので、チームでルールを決めて一貫させます。エラーメッセージもほぼ同じです。', 3600, 'tsl-m3-rule'],
      [[0, 16], 'import や export を含むファイルは<b>モジュール</b>です。export しない限り、名前はそのファイルの中だけのものです。', 3400],
      [[17], '<b>import type</b> は型だけを取り込みます。チェッカーが使った後は<b>消去</b>され、JavaScript は出力されません。', 3800],
      [[18, 19], 'formatYen のような値の import は実際のコードなので、出力される JavaScript に残ります。', 3400, 'tsl-m3-out'],
      [[17, 18], '型だけの import には <b>import type</b> を付けましょう。ファイル単位の高速なコンパイラが安全に取り除けます。', 3400]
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
    level: 'mid', id: 'strict-mode', title: 'strict モード', pillar: '設定', file: 'tsconfig.json',
    tag: '<b>"strict": true</b> は一連のチェックをまとめて有効にします。最大の効果は、<b>null と undefined</b> があらゆる型に潜まなくなることです。',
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
      K.box('tsl-m4-sw', 20, 20, 340, '<div class="tsl-hd">"strict": true で有効になるもの</div>' +
        C8.code.flags.map(function (f, i) { return K.field('tsl-m4-f' + i, f, ''); }).join(''), 'blue') +
      I('tsl-m4-nd', 400, 20, '<div class="tsl-hd">find(team, 7)</div><span class="tsl-type" id="tsl-m4-ndt"></span>', { w: 380, cls: 'card gray hidden' }) +
      K.err('tsl-m4-e', 400, 100, 380) +
      I('tsl-m4-ch', 400, 170, '<div class="tsl-hd">Sakura Systems：初めての strict ビルド · <b>' + TOT8 + ' 件のエラー</b></div>' +
        ERR8.map(function (v, i) {
          return '<div class="tsl-row" id="tsl-m4-b' + i + '" style="gap:8px;height:34px"><span class="tsl-cell m" style="width:200px;font-size:10.5px">' + FLAG8[i] +
            '</span><span class="tsl-bar" style="flex:1"><i id="tsl-m4-b' + i + 'i"></i></span><b class="tsl-cell m" style="width:34px">' + v + '</b></div>';
        }).join(''), { w: 380, cls: 'card amber hidden' }) +
      K.note('tsl-m4-plan', 20, 300, 340, '計画：フラグは<b>1 つずつ</b>、プルリクエスト 1 件ごとに有効にし、最後に strict: true にします。', 'green') +
      K.moral('tsl-m4-moral', '最初から strict に。そうでなければフラグを 1 つずつ厳しく'),
    steps: K.steps(R8, [
      [[0, 1, 2, 3, 8, 9], '<b>"strict": true</b> は tsconfig.json の 1 行で、一連のチェックをまとめて有効にします。'],
      [[4, 5, 6, 7], '<b>noImplicitAny</b> や <b>strictNullChecks</b> などが含まれます。TypeScript の新しいバージョンでチェックが追加されることもあります。', 3800],
      [[12, 13, 14, 15], 'strictNullChecks がないと、find() は <b>User</b> を返すと主張します。「見つからない」場合が黙って隠されます。', 3600],
      [[16], 'そのため u.name はコンパイルでき、id 7 が存在しないと実行時にクラッシュします：<b>TypeError</b>。', 3600, 'tsl-m4-e'],
      [[16, 17], 'strict を有効にすると型は <b>User | undefined</b> になり、同じ行がコンパイルエラーになります（TS18048）。', 3600, 'tsl-m4-e'],
      [[18], '簡単な <b>if (u)</b> のチェックで絞り込めばエラーは消えます。バグはリリース前に直ります。', 3400, 'tsl-m4-e'],
      [[3], 'Sakura Systems が古いアプリで strict を有効にすると <b>120 件のエラー</b>。大半は暗黙の any（64）と null の可能性（41）でした。', 3800],
      [[20, 21, 22, 23], '小さなグループが続きます。<b>catch</b> の変数は <b>unknown</b> になります（6 件）。何でも throw されうるので、e.message を読む前にチェックします。', 4000],
      [[3], '120 件のエラーを一度に直そうとしないこと。フラグを 1 つずつ、プルリクエスト 1 件ごとに有効にし、リリースを続けましょう。', 3600, 'tsl-m4-plan'],
      [[3], '新しいプロジェクトなら？ 初日から strict に。最初はコストゼロ、後からだと何週間もかかります。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'generics': {
      facts: [['型パラメーター', 'T のような仮の型。使うたびに埋められる'], ['T の推論', 'たいていは TypeScript が引数から T を割り出す'],
        ['制約', 'T extends X：T は X に代入可能でなければならない'], ['デフォルト', 'type Box&lt;T = string&gt;：指定がないときに使われる型']],
      pitfalls: ['1 回しか使わない型パラメーター（function f&lt;T&gt;(x: T): void）は何も加えません。普通の型を使いましょう。',
        'ジェネリック関数の中で any を使うと、保ちたかったつながりが失われます。',
        '作り込みすぎ：3 重にネストしたジェネリクスは読みにくいものです。シンプルに始めましょう。'],
      uses: ['Array、Promise、Map、Set はすべてジェネリックです：Promise&lt;User&gt;、Map&lt;string, number&gt;。', 'API クライアント：get&lt;T&gt;(url) が Promise&lt;ApiResult&lt;T&gt;&gt; を返す。'],
      interview: [{ q: '関数をジェネリックにすべきなのはいつ？', a: '出力の型が入力の型に依存するときです。たとえば first(list) がリストの要素を返す場合です。' },
        { q: 'T extends { length: number } はどういう意味？', a: '制約です。呼び出し側は T にどんな型を使ってもよいですが、数値の length プロパティを持つ必要があります。' }]
    },
    'utility-types': {
      facts: [['Partial&lt;T&gt;', 'すべてのプロパティがオプショナル'], ['Required&lt;T&gt;', 'すべてのプロパティが必須'], ['Pick&lt;T, K&gt; / Omit&lt;T, K&gt;', '指定したキーを残す / 除く'],
        ['Readonly&lt;T&gt;', 'すべてのプロパティが読み取り専用（浅い）'], ['Record&lt;K, V&gt;', 'キーが K、値が V のオブジェクト型'], ['ReturnType&lt;F&gt;', '関数型の戻り値の型']],
      pitfalls: ['Readonly は浅いので、ネストしたオブジェクトは変更できてしまいます。', 'Omit は存在しないキーを指定しても文句を言いません。タイプミスすると黙って全部残ります。',
        'Record&lt;string, V&gt; はすべてのキーが存在すると主張します。存在しないキーを読むと実行時に undefined になります。'],
      uses: ['更新用エンドポイント（PATCH）はリソースの Partial を受け取ります。', 'フォームの状態、参照テーブル、地域ごとの設定には Record を使います。'],
      interview: [{ q: '新しいインターフェースを書かずに Pick や Omit で型を導くのはなぜ？', a: '信頼できる情報源が 1 つになるからです。元の型が変われば導いた型もついてきて、壊れた箇所をコンパイラが示します。' },
        { q: 'Pick と Omit の違いは？', a: 'Pick は残すキーを、Omit は除くキーを列挙します。短く分かりやすいほうを使いましょう。' }]
    },
    'type-vs-interface': {
      facts: [['interface', 'オブジェクトの形、extends、宣言のマージ'], ['type alias', 'あらゆる型：ユニオン、タプル、マップ型、条件型'],
        ['交差型 A &amp; B', 'A と B のすべてを持つ値'], ['import type', '型だけを import する。出力からは取り除かれる']],
      pitfalls: ['意図しないマージ：同じスコープで同じ名前の 2 つのインターフェースが黙って結合されます。', 'スタイルを無秩序に混ぜること：オブジェクトの形には 1 つの規約を選びましょう。',
        '型だけの import は値として（たとえば new で）使えないことを忘れること。'],
      uses: ['ライブラリ作者は、利用者がマージで拡張できるようにインターフェースを使います。', 'API の状態やイベントのユニオンは、常に type エイリアスです。'],
      interview: [{ q: 'インターフェースではなく type エイリアスを使わなければならないのはいつ？', a: 'ユニオン、タプル、プリミティブ、マップ型、条件型のときです。インターフェースはオブジェクトの形しか記述できません。' },
        { q: '宣言のマージとは？', a: '同じ名前の 2 つのインターフェース宣言が 1 つの型に結合されることです。type エイリアスはマージできません。' }]
    },
    'strict-mode': {
      facts: [['strict', 'strict 系のチェックをまとめて有効にする'], ['noImplicitAny', '型が黙って any になる場合にエラーにする'],
        ['strictNullChecks', 'null と undefined を、扱う必要のある別の型にする'], ['useUnknownInCatchVariables', 'catch (e) の e を any ではなく unknown にする']],
      pitfalls: ['非 null アサーション ! を至る所に使ってエラーを黙らせること。クラッシュが実行時に戻るだけです。',
        '新しいプロジェクトで「とりあえず」strict を切ること。まず二度と有効になりません。',
        '誰もレビューできない巨大なプルリクエスト 1 件で、何百もの strict エラーを直すこと。'],
      uses: ['新しいプロジェクト：初日から strict（tsc --init はデフォルトでそうします）。', '既存のプロジェクト：フラグを 1 つずつ有効にし、エラー数が減っていくのを見守ります。'],
      interview: [{ q: 'strictNullChecks で何が変わる？', a: 'null と undefined がすべての型に含まれなくなります。ないかもしれない値は T | undefined と型付けし、使う前にチェックしなければなりません。' },
        { q: '大規模な既存コードベースで strict を有効にするには？', a: 'noImplicitAny と strictNullChecks から始めて、フラグを 1 つずつ小さなプルリクエストで。CI をグリーンに保ち、エラー数を追跡します。' }]
    }
  });
})();
