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
  var TL1 = ['書く', 'ビルド', 'テスト', '本番'], TL1_X = [20, 108, 190, 270];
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
    level: 'core', id: 'why-types', title: 'なぜ型が必要？', pillar: '基本', file: 'cart.ts',
    tag: 'TypeScript は JavaScript に<b>型</b>を加えたものです。値が何なのかを書くと、コンパイラが<b>コードの実行前に</b>ミスを見つけます。',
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
      K.note('tsl-c1-js', 20, 130, 380, 'エラーなく動き、合計は間違っています。素の JavaScript では<b>実行時</b>にしか分かりません。', 'red') +
      K.err('tsl-c1-err', 20, 130, 380) +
      TL1.map(function (t, i) { return K.chip('tsl-c1-tl' + i, TL1_X[i], 222, t, 'gray'); }).join('') +
      K.chip('tsl-c1-mk', TL1_X[0], 262, '▲ ここでバグ発見', 'red') +
      K.box('tsl-c1-ty', 430, 124, 350, '<div class="tsl-hd">基本の型</div>' +
        C1.code.rows.map(function (r, i) { return K.field('tsl-c1-r' + i, K.esc(r[0]), K.esc(r[1])); }).join(''), 'purple') +
      K.moral('tsl-c1-moral', '型はバグを本番環境からエディターへ移す'),
    steps: K.steps(R1, [
      [[1, 2, 3, 4], '素の JavaScript では <b>total</b> に何でも渡せます。<b>price</b> が何であるべきか、どこにも書かれていません。'],
      [[5, 6], 'フォームの入力欄は必ず<b>文字列</b>を返すので、"1200" + 500 は文字列の連結になり、合計は <b>"1200500"</b> になります。', 3600, 'tsl-c1-out'],
      [[6], 'コードはエラーなく動きます。バグが見つかるのは<b>遅く</b>、運が良ければテストで、悪ければお客様によってです。'],
      [[8, 9, 10, 11, 12], 'TypeScript は<b>型注釈</b>を加えます。price と shipping は number で、関数は number を返します。'],
      [[13, 14, 15, 16], '同じミスが今度は<b>コンパイルエラー</b>（TS2345）になります。コードを実行する前に、エディターが下線で示します。', 3800, 'tsl-c1-err'],
      [[17], '修正は明示的に：<b>Number(raw)</b> で変換すれば、合計は <b>1700</b> です。', 3400, 'tsl-c1-out'],
      [[19, 20, 21, 22, 23], 'よく使う型：<b>string</b>、<b>number</b>、<b>boolean</b>、<b>string[]</b> のような配列、そして「値なし」を表す <b>null</b>。'],
      [[24], '<b>string | null</b> は「文字列か、何もないか」という意味です。TypeScript は使う前に null のチェックを求めます。', 3600, 'tsl-c1-r4'],
      [[9, 10], '型はコンパイラがチェックした後に取り除かれます。実行される JavaScript は同じで、より安全になるだけです。', 3400]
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
    level: 'core', id: 'inference-functions', title: '推論と関数', pillar: '推論', file: 'infer.ts',
    tag: 'TypeScript はほとんどの型を値から<b>推論</b>します。関数の<b>引数</b>に注釈を書けば、残りはついてきます。',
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
      K.label('tsl-c2-lb', 20, 8, '値 → 推論された型').replace('label hidden', 'label') +
      C2.code.rows.map(function (r, i) {
        return I('tsl-c2-r' + i, 20, 32 + i * 46, K.field('tsl-c2-r' + i + 'f', K.esc(r[0]), '<span class="tsl-type">' + K.esc(r[1]) + '</span>'), { w: 360, cls: 'hidden' });
      }).join('') +
      K.err('tsl-c2-e0', 20, 176, 360) +
      K.box('tsl-c2-fn', 420, 24, 360, '<div class="tsl-hd">関数：入力に注釈を書く</div>' + K.code(C2.code.fn) +
        '<div class="tsl-sub">戻り値の型：number <span class="tsl-type">推論</span></div>', 'blue') +
      K.chip('tsl-c2-call', 420, 142, K.esc(C2.code.call), 'green') +
      K.label('tsl-c2-mt', 420, 190, K.esc(C2.code.map) + ' → <b>' + K.esc(C2.code.mapT) + '</b>') +
      P2.map(function (y, i) { return K.chip('tsl-c2-in' + i, 440 + i * 105, 214, String(y), 'gray'); }).join('') +
      T2.map(function (y, i) { return K.chip('tsl-c2-o' + i, 440 + i * 105, 284, String(y), 'green'); }).join('') +
      K.box('tsl-c2-sh', 20, 250, 360, K.code(C2.code.shout) + '<div class="tsl-sub"><span class="tsl-type red">' + K.esc(C2.code.anyT) + '</span> チェックは一切なし</div>', 'red') +
      K.err('tsl-c2-e1', 20, 330, 360) +
      K.moral('tsl-c2-moral', '境界（引数）に注釈を書き、中は推論に任せる'),
    steps: K.steps(R2, [
      [[1], '変数に型を書くことはまれです。TypeScript が値から<b>推論</b>します：<b>count</b> は number です。'],
      [[2], '<b>const</b> は変更できないので、その型は単なる string ではなく、正確な<b>リテラル</b> "pro" になります。', 3400, 'tsl-c2-r1'],
      [[3], '文字列の配列は <b>string[]</b> と推論されます。エディターで名前にカーソルを合わせると、推論結果が見られます。'],
      [[4, 5, 6], '推論も守ってくれます。count は number なので、<b>"three"</b> を代入するとエラーです（TS2322）。', 3600, 'tsl-c2-e0'],
      [[8, 9, 10, 11, 12], '型を書くのは関数です：<b>引数</b>に注釈を書きます。デフォルト値（rate = 0.1）があれば十分で、<b>戻り値の型</b>は推論されます。', 4000],
      [[13], 'priceWithTax(1000) は税率 10% で <b>1100</b> を返し、TypeScript は結果が number だとすでに知っています。', 3400, 'tsl-c2-call'],
      [[15, 16, 17, 18], 'コールバックは文脈から型を得ます。<b>prices.map</b> の中では y は number なので、結果は <b>number[]</b> です。', 3800],
      [[20, 21, 22, 23, 24, 25], '注釈も文脈もない引数は <b>any</b> になり、チェックが一切効きません。strict モードはこれを報告します（TS7006）。', 3800, 'tsl-c2-e1'],
      [[9, 10], '目安：関数の入力と公開する戻り値の型には注釈を書き、ローカル変数は推論に任せましょう。', 3400]
    ])
  });

  /* ======================= 3. Objects and interfaces ======================= */
  var MISSING3 = '（なし）';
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
    level: 'core', id: 'objects-interfaces', title: 'オブジェクトとインターフェース', pillar: '形', file: 'customer.ts',
    tag: '<b>インターフェース</b>はオブジェクトの形に名前を付けます。TypeScript はオブジェクトを名前ではなく<b>形</b>でチェックします。',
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
      K.box('tsl-c3-gr', 20, 262, 330, '<div class="tsl-hd">大事なのは形だけ</div>' + K.code(C3.code.greet), 'purple') +
      K.chip('tsl-c3-go', 380, 290, K.esc(C3.code.greetOut), 'green') +
      K.moral('tsl-c3-moral', 'インターフェースは形の契約。その形を持つものなら何でも合う'),
    steps: K.steps(R3, [
      [[1, 2, 3, 4, 5, 6], '<b>インターフェース</b>はオブジェクトの形に名前を付けます。どんなプロパティを持ち、それぞれがどんな型かです。'],
      [[4], '<b>?</b> はプロパティを<b>オプショナル</b>にします。email はあってもなくてもよいので、コードは両方を扱う必要があります。', 3400, 'tsl-c3-if2'],
      [[5], '<b>readonly</b> は、オブジェクト作成時に一度だけ設定され、再代入されないプロパティを意味します。', 3400, 'tsl-c3-if3'],
      [[8, 9, 10], 'Customer 型のオブジェクトはフィールドごとにチェックされます。Aiko は必須フィールドをすべて持っているので通ります。', 3400, 'tsl-c3-ai'],
      [[12, 13, 14, 15], '<b>name</b> の変更は問題ありませんが、<b>joined</b> への代入はエラーです（TS2540）。読み取り専用だからです。', 3800, 'tsl-c3-e'],
      [[17, 18, 19, 20, 21], 'Ken には <b>name</b> がありません。TypeScript はどのプロパティが足りないかを正確に示します（TS2741）。', 3800, 'tsl-c3-ke'],
      [[23, 24, 25, 26], 'TypeScript は<b>構造的</b>です。greet が求めるのは「name を持つもの」だけ。その形のオブジェクトなら何でも合います。', 3800],
      [[27], 'Aiko は Customer ですが、<b>{ name: string }</b> にも合うので greet(aiko) はコンパイルできます。implements は不要です。', 3600, 'tsl-c3-go'],
      [[1], '形を一度記述すればどこでも再利用でき、すべてのオブジェクトをコンパイラがその形と照合します。', 3400]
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
    level: 'core', id: 'unions-narrowing', title: 'ユニオン、リテラル、絞り込み', pillar: 'ユニオン', file: 'status.ts',
    tag: '<b>ユニオン</b>は、値が複数の型のどれかであることを表します。<b>絞り込み</b>のチェックで、どれなのかを証明します。',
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
      K.box('tsl-c4-st', 20, 20, 370, '<div class="tsl-hd">type Status：この値だけ</div><div class="row">' +
        C4.code.status.map(function (s) { return '<span class="chip purple">' + K.esc(s) + '</span>'; }).join('') + '</div>', 'purple') +
      K.chip('tsl-c4-g', 20, 124, K.esc(C4.code.good), 'green') +
      K.chip('tsl-c4-b', 200, 124, K.esc(C4.code.bad), 'red') +
      K.err('tsl-c4-e', 20, 170, 370) +
      K.chip('tsl-c4-un', 470, 20, '<b>type</b> ' + K.esc(C4.code.union), 'blue') +
      K.box('tsl-c4-gt', 470, 70, 300, '<div class="tsl-sub">' + K.esc(C4.code.idT) + '</div>' + K.code('if (' + C4.code.gate + ')'), 'amber') +
      K.chip('tsl-c4-tf', 470, 160, K.esc(C4.code.tfx) + ' ✗ string にはない', 'red') +
      K.box('tsl-c4-nb', 420, 200, 170, '<div class="tsl-sub">if の中</div><span class="tsl-type">' + K.esc(C4.code.num) + '</span>' + K.code(C4.code.numUse), 'green') +
      K.box('tsl-c4-sb', 610, 200, 170, '<div class="tsl-sub">if の後</div><span class="tsl-type">' + K.esc(C4.code.str) + '</span>' + K.code(C4.code.strUse), 'blue') +
      K.box('tsl-c4-nl', 20, 300, 280, '<div class="tsl-sub">' + K.esc(C4.code.addr) + '</div>' + K.code('if (' + C4.code.ngate + ')'), 'amber') +
      K.chip('tsl-c4-ny', 334, 318, K.esc(C4.code.nyes), 'gray') +
      K.chip('tsl-c4-nn', 554, 318, K.esc(C4.code.nno), 'green') +
      K.moral('tsl-c4-moral', 'ユニオンはありうるものを示し、絞り込みはどれなのかを証明する'),
    steps: K.steps(R4, [
      [[1], '<b>ユニオン</b>型は複数の型のどれかを許します。OrderId は number か string です。'],
      [[2, 3], '<b>リテラル型</b>はさらに厳密です。Status はこの 3 つの文字列のどれかしか取れません。', 3400, 'tsl-c4-st'],
      [[5, 6, 7, 8], 'label("paid") は受け付けられます。"paid" は許可された値の 1 つだからです。', 3200, 'tsl-c4-g'],
      [[9, 10, 11], '<b>"sent"</b> のようなタイプミスはコンパイル時に見つかります（TS2345）。ただの string 型ならすり抜けていたはずです。', 3800, 'tsl-c4-e'],
      [[13, 14], 'show の中の id はまだ <b>number | string</b> です。<b>両方</b>の型にあるものしか使えないので、toFixed はまだ使えません。', 4000, 'tsl-c4-tf'],
      [[15, 16], '<b>絞り込み</b>：typeof id === "number" の後、その分岐の中では id は <b>number</b> だと TypeScript は分かります。', 3600, 'tsl-c4-nb'],
      [[18], 'その分岐は return したので、if の後に残るのは 1 つだけ：id は <b>string</b> です。', 3400, 'tsl-c4-sb'],
      [[21, 22, 23], '<b>null</b> とのチェックでも絞り込めます。早期 return の後、addr は null ではなくオブジェクトです。', 3600, 'tsl-c4-nn'],
      [[15], 'TypeScript は if、return、switch の流れを追いかけます。これを<b>制御フロー解析</b>と呼びます。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-types': {
      facts: [['型注釈', '<b>: number</b> のように、値が何でなければならないかを書くメモ'], ['コンパイル時', 'tsc（やエディター）がコードを実行前にチェックするタイミング'],
        ['型の消去', '型は出力される JavaScript から取り除かれ、実行時のコストはゼロ'], ['tsc', 'TypeScript コンパイラ：型をチェックし、JavaScript を出力できる']],
      pitfalls: ['型が実行時にデータをチェックすると思い込むこと。チェックしません。サーバーからの JSON は、検証しない限りチェックされません。',
        'エラーを黙らせるために <b>any</b> を使うこと。その値と、それに触れるすべてのチェックが無効になります。',
        'ラッパー型 <b>String</b>、<b>Number</b>、<b>Boolean</b> を使うこと。小文字のプリミティブを使いましょう。'],
      uses: ['大規模なフロントエンドや Node のサービスなど、多くの人が同じコードを変更する場所。', 'エディターは型を使って、補完、名前の変更、定義へのジャンプを行います。'],
      interview: [{ q: 'TypeScript は JavaScript に何を加える？', a: 'コンパイル時にチェックされる静的な型システムと、ツールの支援です。出力は素の JavaScript で、型は消去されます。' },
        { q: 'TypeScript でコードは速くなる？', a: 'いいえ。型は実行前に取り除かれます。得られるのは速度ではなく、バグの減少と安全なリファクタリングです。' }]
    },
    'inference-functions': {
      facts: [['推論', 'コンパイラが値や文脈から型を割り出すこと'], ['リテラル型', '"pro" や 42 のように、ちょうど 1 つの値だけを持つ型'],
        ['型の拡大（widening）', 'let x = "pro" は let が変更可能なので string になる。const なら "pro" のまま'], ['文脈による型付け', 'コールバックは、渡される場所から引数の型を得る']],
      pitfalls: ['ローカル変数すべてに注釈を書くこと。ノイズが増え、より良い推論結果を隠すことがあります。',
        '引数に注釈を書かないこと。strict モードでなければ黙って any になります。',
        '注釈のない空配列 <b>[]</b> は any[] に広がることがあります。型を付けましょう：const ids: number[] = []。'],
      uses: ['共有ライブラリの公開関数：ドキュメントとして引数と戻り値の型に注釈を書く。', '配列メソッド（map、filter、reduce）は常に文脈による型付けに頼っています。'],
      interview: [{ q: '戻り値の型を明示的に書くべきなのはいつ？', a: 'export する関数や公開関数です。内部の変更で API が黙って変わるのを防げます。再帰関数でも必要です。' },
        { q: 'const plan = "pro" は "pro" 型なのに、let plan = "pro" が string 型になるのはなぜ？', a: 'const は再代入できないのでリテラルのままで安全です。let は変わりうるので string に広がります。' }]
    },
    'objects-interfaces': {
      facts: [['interface', '名前の付いたオブジェクトの形：プロパティとその型'], ['オプショナルプロパティ', 'name?: T はプロパティがない（undefined）かもしれないことを表す'],
        ['readonly', '作成後に再代入できない（コンパイル時のチェックのみ）'], ['構造的型付け', '互換性は宣言された名前ではなく、形で決まる']],
      pitfalls: ['readonly が実行時にオブジェクトを凍結すると思うこと。凍結しません。それには Object.freeze を使います。',
        'オブジェクトリテラルの余分なプロパティはエラー（余剰プロパティチェック）ですが、変数経由の同じオブジェクトは通ります。理由を知っておきましょう：リテラルは厳密にチェックされます。',
        'オプショナルなプロパティは使う前にチェックが必要なことを忘れること。'],
      uses: ['API レスポンス、UI コンポーネントの props、データベースの行を記述する。', '「必要なフィールドだけ」の小さな引数の型にすると、関数を再利用しやすく、テストしやすくなります。'],
      interview: [{ q: '構造的型付けとは？', a: '形が一致すれば 2 つの型は互換です。クラスがインターフェースを implements すると宣言する必要はありません。' },
        { q: '余剰プロパティチェックとは？', a: 'オブジェクトリテラルを直接代入するとき、代入先の型が知らないプロパティを TypeScript が報告します。タイプミスを見つけられます。' }]
    },
    'unions-narrowing': {
      facts: [['ユニオン A | B', 'A 型または B 型の値'], ['リテラルのユニオン', '"pending" | "paid"：正確な値の閉じた集合'],
        ['絞り込み（narrowing）', '型をより具体的にするチェック（typeof、===、in、instanceof）'], ['型ガード', 'x is T を返す関数。独自の絞り込みチェックとして使う']],
      pitfalls: ['有効な値がいくつかしかないのに、ただの <b>string</b> を使うこと。リテラルのユニオンならタイプミスを見つけられます。',
        'typeof null は "object" なので、typeof x === "object" では null を除外できません。',
        '後で実行されるコールバックの中では絞り込みが失われます。先に絞り込んだ値を const にコピーしましょう。'],
      uses: ['API や UI 状態のステータス、モード、オプション。', 'ないかもしれない値の扱い（T | null、T | undefined）。'],
      interview: [{ q: '絞り込みとは？', a: 'typeof、等価比較、in など、コンパイラが理解できるチェックによって、ユニオンをより具体的な型にすることです。' },
        { q: 'enum よりリテラルのユニオンを好むのはなぜ？', a: '文字列リテラルのユニオンは実行時のコードがなく、普通の値のように読め、JSON とも相性が良いからです。enum も悪くありませんが、余分な JavaScript を出力します。' }]
    }
  });
})();
