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
    level: 'adv', id: 'discriminated-unions', title: '判別可能なユニオンと網羅性チェック', pillar: 'モデリング', file: 'payment.ts',
    tag: 'すべてのバリアントにリテラルの<b>タグ</b>を付けます。タグで switch すると各 case が絞り込まれ、<b>never</b> がすべて処理したことを証明します。',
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
      I('tsl-a1-sw', 262, 20, '<div class="tsl-hd">絞り込みルーター</div>' + K.code(C9.code.sw), { w: 150, h: 258, cls: 'card amber hidden' }) +
      C9.code.lanes.slice(0, 3).map(function (l, i) {
        return K.box('tsl-a1-l' + i, 466, Y9[i], 314, '<div class="tsl-sub">case ' + K.esc(C9.code.vars[i][0]) + '</div>' + K.code('return ' + l), 'green');
      }).join('') +
      I('tsl-a1-d', 466, 290, '<div class="tsl-code">' + K.esc(C9.code.def) + '</div><span class="tsl-type" id="tsl-a1-dt"></span>', { w: 314, cls: 'card purple hidden' }) +
      K.note('tsl-a1-an', 20, 300, 400, '<b>assertNever(x: never)</b> は never しか受け取らず、それでも不正なデータが実行時に届いたら例外を投げます。', 'purple') +
      K.err('tsl-a1-e', 20, 300, 420) +
      K.moral('tsl-a1-moral', '全バリアントにタグを付け、never で処理漏れがないことを証明する'),
    steps: K.steps(R9, [
      [[0, 1, 2, 3, 4], '<b>判別可能なユニオン</b>：どのバリアントも同じタグプロパティ <b>kind</b> を持ち、その値がそれぞれ異なるリテラルです。'],
      [[6, 7], 'タグでの switch は TypeScript が理解できるチェックです。各 case で p が 1 つのバリアントに<b>絞り込まれ</b>ます。', 3400, 'tsl-a1-sw'],
      [[8, 9], '"card" の case では p はカードのバリアントなので、<b>p.last4</b> は使えますが、p.storeCode はエラーになります。', 3600, 'tsl-a1-l0'],
      [[10, 11, 12, 13], 'konbini と bank も同じです。各 case では、そのバリアント自身のフィールドだけが見えます。', 3400],
      [[14, 15], '3 つの case の後には何も残らないので、<b>default</b> での p の型は <b>never</b> です。', 3600, 'tsl-a1-d'],
      [[19, 20, 21], '<b>assertNever</b> は never しか受け取りません。外部から不正なデータが来た場合に備えて、実行時には例外も投げます。', 3600],
      [[23, 24], '数か月後、チームメイトが Payment に <b>"qr"</b>（ウォレット決済）を追加し、describe() の更新を忘れます。', 3400, 'tsl-a1-v3'],
      [[25, 26], 'すると "qr" が default に落ち、p は never でなくなり、ビルドが失敗します（TS2345）。コンパイラが更新すべき switch をすべて示します。', 4000, 'tsl-a1-e'],
      [[1, 15], '状態をタグ付きバリアントでモデル化すれば、新しい状態が増えるたびにコンパイラがチェックリストになります。', 3400]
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
    level: 'adv', id: 'mapped-conditional', title: 'マップ型と条件型', pillar: '型レベル', file: 'flags.ts',
    tag: '<b>マップ型</b>はキーをループし、<b>条件型</b>は型を選び分けます。組み合わせると、既存の型から新しい型を計算できます。',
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
      K.box('tsl-a2-m', 260, 74, 260, '<div class="tsl-hd">' + K.esc(C10.code.mapHd) + ' · 各 K について</div>' +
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
      K.moral('tsl-a2-moral', '型から型を計算すれば、型がデータに追従する'),
    steps: K.steps(R10, [
      [[0, 1, 2, 3], 'まずは機能フラグのシンプルなインターフェースです。boolean が 2 つと number が 1 つ。'],
      [[4, 5], '<b>keyof</b> はキーを文字列リテラルのユニオンにします："darkMode" | "beta" | "maxItems"。', 3600, 'tsl-a2-k'],
      [[7, 8, 9, 10, 11], '<b>マップ型</b>はキーをループし、K ごとにプロパティを作ります。<b>T[K]</b> はそのキーの型を参照します。', 3800],
      [[9, 10, 12], '<b>as</b> とテンプレートリテラルでキー名を変えられます。darkMode は boolean を返す getDarkMode になります。', 3800, 'tsl-a2-m'],
      [[14, 15, 16, 17, 18], '<b>条件型</b>は型のための if です：T extends string ? "yes" : "no"。', 3600, 'tsl-a2-c'],
      [[20, 21, 22, 23], '<b>infer</b> は型の一部を取り出します。Unwrap は Promise の中身の型を取り出し、<b>number[]</b> になります。', 3800, 'tsl-a2-i'],
      [[25, 26, 27, 28, 29], '組み合わせます：値が boolean ならキー自身の名前に、そうでなければ <b>never</b> に写し、最後に全部の値を読み出します。', 4000, 'tsl-a2-o'],
      [[30, 31], 'never はユニオンから消えるので、残るのは <b>"darkMode" | "beta"</b> だけです。フラグを追加すれば型も自動で更新されます。', 3800, 'tsl-a2-or'],
      [[8, 15], 'Partial、Pick、ReturnType もまさにこの方法で作られています。これらの道具は共有コードで使い、アプリのコードはシンプルに保ちましょう。', 3600]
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
    a.text('tsl-a3-ph', bad ? 'ペイロード B（不正）' : 'ペイロード A');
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
    level: 'adv', id: 'runtime-validation', title: 'API を端から端まで型付けする', pillar: '境界', file: 'orders.ts',
    tag: '型は実行時には消えるので、外部から来るデータは <b>unknown</b> です。<b>スキーマ</b>で検証し、型はそのスキーマから推論します。',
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
      I('tsl-a3-s4', X11[4], 24, '<div class="tsl-code">UI</div><div class="tsl-sub">totalYen を表示</div>', { w: W11[4], cls: 'card gray hidden' }) +
      I('tsl-a3-p', 20, 120, '<div class="tsl-hd" id="tsl-a3-ph"></div>' +
        C11.code.typeRows.map(function (r, i) { return '<div class="field" id="tsl-a3-p' + i + '"><i>' + r[0] + '</i><b id="tsl-a3-p' + i + 'v"></b></div>'; }).join(''),
        { w: 230, cls: 'card gray hidden' }) +
      I('tsl-a3-sc', 262, 120, '<div class="tsl-hd">OrderSchema（値）</div>' +
        C11.code.schema.map(function (r, i) { return K.field('tsl-a3-sc' + i, r[0], K.esc(r[1])); }).join(''), { w: 300, cls: 'card blue tsl-sm hidden' }) +
      I('tsl-a3-ty', 572, 120, '<div class="tsl-hd">→ type Order（推論）</div>' +
        C11.code.typeRows.map(function (r, i) { return K.field('tsl-a3-ty' + i, r[0], K.esc(r[1])); }).join(''), { w: 208, cls: 'card purple tsl-sm hidden' }) +
      K.err('tsl-a3-cr', 262, 300, 518) +
      I('tsl-a3-is', 262, 290, '<div class="tsl-hd">境界で拒否： ' + C11.code.issues.length + ' 件の問題</div>' +
        C11.code.issues.map(function (m) { return '<div class="tsl-code">' + K.esc(m) + '</div>'; }).join(''), { w: 518, cls: 'tsl-err hidden' }) +
      K.note('tsl-a3-sh', 20, 300, 230, 'スキーマは 1 つを共有：<b>サーバー</b>は入ってくるものを、<b>クライアント</b>は受け取るものをチェックします。', 'green') +
      K.moral('tsl-a3-moral', '境界で検証し、型はスキーマから推論する'),
    steps: K.steps(R11, [
      [[0, 1], '型はプログラムの境界で終わります。fetch で得た JSON はサーバーが送ってきたものそのままで、res.json() は <b>any</b> を返します。'],
      [[2, 3], '<b>as Order</b> はコンパイラへの約束にすぎません。何もチェックしないので、不正なペイロードがそのまま入ってきます。', 3800],
      [[2], 'UI は <b>null</b> に対して totalYen.toLocaleString() を呼び、本当の原因から遠く離れた場所でクラッシュします。', 3600, 'tsl-a3-cr'],
      [[5, 6, 7, 8, 9, 10, 11], '<b>スキーマ</b>は、実行時に存在する値としてデータを記述します。だから実際のオブジェクトをフィールドごとにチェックできます。', 3800, 'tsl-a3-sc'],
      [[12, 13, 14], '静的な型はスキーマから<b>推論</b>されるので、チェックと型が食い違うことはありません。', 3600, 'tsl-a3-ty'],
      [[16, 17], 'any ではなく <b>unknown</b> から始めます。使う前に必ず検証が必要です。正しいペイロードは通過します。', 3600],
      [[18, 19, 20, 21], '不正なペイロードは、UI の奥でクラッシュする代わりに、3 つの明確な問題点とともに<b>境界で拒否</b>されます。', 3800, 'tsl-a3-is'],
      [[22, 23, 24], 'チェック後の <b>order</b> は、検証済みの本物の Order です。スキーマを共有すれば、両側が同じ契約で検証できます。', 3800, 'tsl-a3-sh'],
      [[16], 'Zod や Valibot などのライブラリはこの仕組みです。大事なのはライブラリより考え方：<b>信じずに、パースする</b>。', 3600]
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
    level: 'adv', id: 'declaration-files', title: '型定義ファイル', pillar: 'エコシステム', file: 'tiny-yen.d.ts',
    tag: '<b>.d.ts</b> ファイルは、別の場所にあるコードの型を記述します。中身は<b>コードなし</b>、形だけです。',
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
      K.box('tsl-a4-js', 20, 20, 230, '<div class="tsl-hd">tiny-yen（素の JS）</div>' + K.code(C12.code.js), 'amber') +
      I('tsl-a4-app', 460, 20, '<div class="tsl-hd">app.ts</div>' + K.code(C12.code.imp) + '<span class="tsl-type" id="tsl-a4-appt"></span>', { w: 320, cls: 'card red hidden' }) +
      K.err('tsl-a4-e', 20, 124, 760) +
      K.box('tsl-a4-r0', 20, 186, 230, '<div class="tsl-hd">1 · 同梱の型</div>' + K.code(C12.code.r0) + '<div class="tsl-sub">package.json で指定</div>', 'blue') +
      K.box('tsl-a4-r1', 270, 186, 230, '<div class="tsl-hd">2 · DefinitelyTyped</div>' + K.code(C12.code.r1) + '<div class="tsl-sub">コミュニティの型、dev 依存</div>', 'blue') +
      K.box('tsl-a4-r2', 520, 124, 260, '<div class="tsl-hd">3 · 自作の .d.ts</div>' + K.code(C12.code.r2), 'blue') +
      K.chip('tsl-a4-g', 440, 294, K.esc(C12.code.glob), 'purple') +
      C12.code.emit.map(function (f, i) { return K.chip('tsl-a4-m' + i, [20, 250, 470][i], 332, f, i === 2 ? 'purple' : i === 1 ? 'green' : 'blue'); }).join('') +
      K.moral('tsl-a4-moral', '.d.ts は別の場所にあるコードを記述する'),
    steps: K.steps(R12, [
      [[0, 1], '素の JavaScript ライブラリにはコードはあっても<b>型がありません</b>。TypeScript には format() が何を受け取り何を返すのか分かりません。'],
      [[3, 4, 5], 'strict モードでこれを import するとエラーです（TS7016）。モジュール全体が <b>any</b> になってしまい、strict モードはそれを黙って許しません。', 4000, 'tsl-a4-e'],
      [[7], 'ルート 1：多くのパッケージは<b>自前の型を同梱</b>しています。package.json が .d.ts ファイルを指しています。', 3400, 'tsl-a4-r0'],
      [[8], 'ルート 2：<b>DefinitelyTyped</b> のコミュニティ製の型を、@types/node のように dev 依存としてインストールします。', 3400, 'tsl-a4-r1'],
      [[9, 11, 12, 13, 14, 15, 16, 17, 18, 19], 'ルート 3：<b>型定義ファイル</b>を自分で書きます。declare module は形を記述するだけで、コードは一切含みません。', 4000, 'tsl-a4-r2'],
      [[16, 17, 18], 'これで format() がチェックされます。number と省略可能なオプションを受け取り、string を返します。JavaScript ライブラリはそのまま動きます。', 3600, 'tsl-a4-app'],
      [[21, 22], '<b>declare const</b> は、別のスクリプトが作るグローバル（script タグで設定される ID など）を TypeScript に伝えます。', 3600, 'tsl-a4-g'],
      [[24, 25], '自分のライブラリを公開するなら？ <b>"declaration": true</b> にすると、コンパイラが各 .js の横に .d.ts を書き出します。', 3600],
      [[11], '型宣言は約束であってチェックではありません。実際のコードと合わなければ、バグは実行時に移ります。小さく保ち、テストしましょう。', 3800]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'discriminated-unions': {
      facts: [['判別子（ディスクリミナント）', 'バリアントごとにリテラル型を持つ共通プロパティ（kind、type、status など）'], ['never', '値を 1 つも持たない型。すべての case を処理した後に残るもの'],
        ['網羅性チェック', '残りを never の引数に渡し、case の漏れをコンパイルエラーにすること'], ['satisfies never', '別の方法：default 分岐で p satisfies never と書く']],
      pitfalls: ['黙ってフォールバック値を返す default 分岐は、新しいバリアントをコンパイラから隠してしまいます。',
        'バリアントの代わりにオプショナルなフィールド（{ last4?: string; storeCode?: string }）を使うと、ありえない組み合わせが許されます。',
        'タグをリテラルでなく string 型にすること。そうすると絞り込みが働きません。'],
      uses: ['支払い方法、API レスポンス（成功 / エラー）、UI の状態（読み込み中 / 完了 / 失敗）。', 'Redux 風のアクションや、サービス間のイベントメッセージ。'],
      interview: [{ q: 'ユニオンが「判別可能」になる条件は？', a: 'すべてのメンバーが共通のプロパティを持ち、その型がメンバーごとに異なるリテラル型であること。そのプロパティを調べれば 1 つのメンバーに絞り込めます。' },
        { q: '処理していない case をコンパイラに知らせてもらうには？', a: 'default 分岐で、値を never を受け取る関数に渡します。case が漏れていれば値は never でなくなり、コンパイルが失敗します。' }]
    },
    'mapped-conditional': {
      facts: [['keyof T', 'T のプロパティ名のユニオン'], ['T[K]', 'インデックスアクセス：T のプロパティ K の型'], ['{ [K in keyof T]: … }', 'マップ型：キーごとに 1 つのプロパティ'],
        ['A extends B ? X : Y', '条件型'], ['infer U', '条件型の中で型の一部を取り出す']],
      pitfalls: ['チームの誰も読めず、デバッグもできない凝った型レベルのコード。', '条件型はユニオンに分配されます。止めたいときは [T] で包みます。',
        '非常に深い再帰はエディターを遅くし、コンパイラの深さ制限に達することがあります。'],
      uses: ['ライブラリや SDK の型定義、フォームのヘルパー、型付きイベントエミッター。', 'Partial、Readonly、ReturnType、Awaited などの組み込み型はこの方法で書かれています。'],
      interview: [{ q: 'Partial&lt;T&gt; はどう定義されている？', a: 'マップ型として：{ [K in keyof T]?: T[K] }。すべてのキーをループし、? 修飾子を付けます。' },
        { q: 'infer は何をする？', a: '条件型の中で型変数を宣言し、TypeScript がマッチした型から埋めます。たとえば Promise&lt;infer U&gt; の U です。' }]
    },
    'runtime-validation': {
      facts: [['unknown', '使う前に絞り込みか検証が必要な型（any より安全）'], ['型アサーション（as）', 'コンパイラに自分を信じさせるだけ。実行時には何もチェックしない'],
        ['スキーマ', '値を検証できる、データの実行時の記述'], ['推論された型', 'スキーマから導かれる静的な型。例：Zod の z.infer']],
      pitfalls: ['JSON の型を as で「直す」こと。コンパイラは信じても、データが合っているとは限りません。', 'インターフェースとバリデーターを別々に書き、両者がずれていくこと。',
        '不正なデータが入ってくる境界ではなく、アプリの奥深くで検証すること。'],
      uses: ['API サーバーのリクエストボディ、クライアントのレスポンス、起動時の環境変数。', 'キュー、Webhook、localStorage、ファイルからのメッセージ。'],
      interview: [{ q: 'res.json() as Order が危険なのはなぜ？', a: '型アサーションはコンパイラの認識を変えるだけです。サーバーが別のものを送ってきたら、プログラムは誤ったデータのまま動き続けます。' },
        { q: '両方を書かずに、スキーマから型を推論するのはなぜ？', a: '信頼できる情報源が 1 つになり、バリデーターと静的な型がずれなくなるからです。' }]
    },
    'declaration-files': {
      facts: [['.d.ts', '型宣言だけを含むファイル。ここからコードは出力されない'], ['declare', '実行時にはどこか別の場所で定義されて存在する、と宣言する'],
        ['@types/…', 'DefinitelyTyped プロジェクトから公開されるコミュニティ製の型宣言'], ['"declaration": true', 'コンパイラが自分のコードの .d.ts ファイルを書き出す']],
      pitfalls: ['ライブラリとずれた手書きの .d.ts。コンパイラはそれを信じ、バグは実行時に現れます。',
        '本体のない declare module "x"; は x の中身をすべて any にします。', 'インストール済みライブラリとバージョンが合わない @types。'],
      uses: ['移行中に、古い社内 JavaScript ライブラリに型を付ける。', 'script タグ、ビルドツール、ランタイムが注入するグローバルを記述する。'],
      interview: [{ q: '型定義ファイルには何が入っている？', a: '型だけです。モジュール、関数、クラス、グローバルの形。実装はないので、JavaScript は出力されません。' },
        { q: 'ライブラリに型がありません。どんな選択肢がある？', a: '型が同梱されているか確認し、DefinitelyTyped の @types をインストールするか、小さな declare module ファイルを自分で書きます。' }]
    }
  });
})();
