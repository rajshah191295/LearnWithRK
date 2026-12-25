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
      return I(P + id, x, y, '<div class="tjavascript-con-h">' + (title || 'コンソール') + '</div><div class="tjavascript-con-b" id="' + P + id + 'b"></div>', { w: w, h: h, cls: 'tjavascript-con hidden' });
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
    level: 'core', id: 'values-types', title: '値と型', pillar: '値', file: 'values.js',
    tag: 'すべての値には<b>型</b>があります。手元の値の型を知り、<b>===</b> で比較し、うっかりではなく意図して変換しましょう。',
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
      K.box('v1-tbl', 20, 14, 330, '<div class="tjavascript-hd">値 → typeof</div>' +
        C1.code.vals.map(function (v, i) { return K.field('v1-r' + i, esc(v), '?'); }).join(''), 'blue') +
      K.note('v1-n0', 380, 30, 400, 'JavaScript には <b>7 つのプリミティブ型</b>があります: string、number、boolean、undefined、null、bigint、symbol。それ以外はすべて<b>オブジェクト</b>です。', 'blue') +
      K.note('v1-n1', 380, 30, 400, 'プリミティブは、その場で変化することのない単純な値です。<b>typeof</b> は型名を文字列で返します。', 'green') +
      K.note('v1-n2', 380, 30, 400, '<b>typeof null</b> は "object" です。最初のバージョンからの誤りで、古いサイトが動き続けるように残されています。<b>value === null</b> で確認します。', 'red') +
      K.note('v1-n3', 380, 30, 400, '配列や関数もオブジェクトです。typeof では配列を見分けられないので、<b>Array.isArray(tags)</b> を使います。', 'amber') +
      K.box('v1-co', 380, 20, 400, '<div class="tjavascript-hd">型強制: 自動的な変換</div>' +
        C1.code.co.map(function (r, i) { return K.field('v1-c' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v1-n4', 380, 190, 400, 'フォームの入力欄は常に<b>文字列</b>を返します。そのため <b>+</b> は文字列を連結します。足す前に <b>Number()</b> で変換しましょう。', 'red') +
      K.box('v1-eq', 380, 20, 400, '<div class="tjavascript-hd">== は変換し、=== は変換しない</div>' +
        C1.code.eq.map(function (r, i) { return K.field('v1-e' + i, esc(r[0]), esc(r[1])); }).join(''), 'purple') +
      K.note('v1-n5', 380, 222, 400, '<b>===</b> は変換せずに型と値を比較します。これを標準にしましょう。', 'green') +
      K.box('v1-fa', 380, 20, 400, '<div class="tjavascript-hd">falsy な 8 つの値</div>' + K.code(C1.code.falsy), 'red') +
      K.box('v1-tr', 380, 116, 400, '<div class="tjavascript-hd">空に見えても truthy</div>' + K.code(C1.code.truthy), 'green') +
      K.note('v1-n6', 380, 212, 400, '<b>if (x)</b> は x を true か false に変えます。false になるのは赤い枠の 8 つの値だけです。', 'amber') +
      K.box('v1-nm', 380, 20, 400, '<div class="tjavascript-hd">数値の意外な動き</div>' +
        C1.code.num.map(function (r, i) { return K.field('v1-m' + i, esc(r[0]), esc(r[1])); }).join(''), 'gray') +
      K.note('v1-n7', 380, 222, 400, '数値は 64 ビットの浮動小数点数です。<b>円は整数</b>で持ち、NaN は <b>Number.isNaN</b> で確認します。', 'amber') +
      K.moral('v1-moral', '型を知り、=== で比べ、意図して変換する'),
    steps: K.steps(R1, [
      [[1, 2, 3, 4, 5, 6, 7, 8, 9], '小さなお店の 9 つの値です。それぞれに<b>型</b>があり、型によって演算子の扱いが決まります。'],
      [[1, 2, 3, 5, 6], '<b>typeof</b> はプリミティブの名前を返します: "string"、"number"、"boolean"、"undefined"、"bigint"。', 3600, 'v1-tbl'],
      [[4, 11], '<b>null</b> は「意図して空」という意味ですが、typeof は "object" と言います。有名な古いバグです: <b>=== null</b> で確認します。', 3800, 'v1-r3'],
      [[7, 8, 9, 12], 'オブジェクト、配列、関数は、中身はすべてオブジェクトです。配列を確実に判定するなら <b>Array.isArray</b> です。'],
      [[14, 15, 16], '<b>型強制</b>: 文字列があると、<b>+</b> は文字列を連結し("51")、<b>-</b> は数値に変換します(4)。', 3800, 'v1-co'],
      [[18, 19, 20], '<b>==</b> は比較の前に変換するので、0 == "" は true です。<b>===</b> は決して変換しません: 常にこちらを使いましょう。', 3800, 'v1-eq'],
      [[22, 23], '<b>if</b> の中では、すべての値が true か false になります。falsy な 8 つの値を覚えましょう。それ以外はすべて truthy で、"0" や [] も truthy です。', 4000],
      [[25, 26], '数値は浮動小数点数です: <b>0.1 + 0.2</b> はちょうど 0.3 にはならず、<b>NaN</b> は自分自身とも等しくありません。', 3800, 'v1-nm'],
      [[20], '3 つの習慣で型のバグのほとんどを防げます: 型を知る、<b>===</b> で比べる、<b>意図して変換する</b>。', 3400]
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
    level: 'core', id: 'scope-closures', title: 'スコープとクロージャ', pillar: '関数', file: 'counter.js',
    tag: '<b>const</b> と <b>let</b> はそのブロックの中だけで生きます。関数は周りの変数を<b>覚えています</b>: その記憶がクロージャです。',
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
      K.region('v2-glob', 20, 14, 450, 360, '<div class="tjavascript-hd">モジュールスコープ</div>', 'gray') +
      K.box('v2-rate', 40, 50, 190, '<div class="hd">' + C2.code.rate + '</div>' + K.field('v2-ratef', '値', '0.1'), 'blue') +
      K.box('v2-count', 250, 50, 200, '<div class="hd">' + C2.code.count + '</div>' + K.field('v2-countf', '値', '0'), 'blue') +
      K.box('v2-cart', 40, 150, 190, '<div class="hd">' + C2.code.cart + '</div>' + K.field('v2-cartf', '値', esc(C2.code.cartV)), 'blue') +
      K.box('v2-blk', 250, 150, 200, '<div class="hd">' + esc(C2.code.blk) + '</div><div class="chip purple">' + C2.code.msg + '</div>', 'gray') +
      K.note('v2-x', 250, 262, 200, '<b>msg</b> は自分の { } ブロックの中にしか存在しません。', 'red') +
      K.note('v2-tdz', 40, 262, 410, 'ブロックの始まりから <b>let total</b> の行までは、名前は存在しても使えません: これが<b>一時的デッドゾーン</b>(TDZ)です。', 'red') +
      K.box('v2-outer', 40, 30, 330, '<div class="hd">' + C2.code.outer + '</div>' + K.field('v2-outerf', 'count', '0'), 'purple') +
      K.box('v2-inner', 130, 240, 240, '<div class="hd">' + esc(C2.code.inner) + '</div><div class="tjavascript-sub">返された関数</div>', 'blue') +
      K.chip('v2-bag', 262, 160, 'クロージャが count を保持', 'amber') +
      K.box('v2-c1', 40, 320, 150, '<div class="hd">c1</div><div class="tjavascript-sub">自分の count: 2</div>', 'green') +
      K.box('v2-c2', 220, 320, 150, '<div class="hd">c2</div><div class="tjavascript-sub">自分の count: 1</div>', 'green') +
      K.box('v2-var', 40, 40, 420, '<div class="hd">' + C2.code.vI + '</div><div class="tjavascript-sub">ループ全体で変数は 1 つ。タイマーが動くときにはループは終わっていて、i は 3 です。</div>', 'red') +
      K.box('v2-let', 40, 190, 420, '<div class="hd">' + C2.code.lI.join(' · ') + '</div><div class="tjavascript-sub">周回ごとに新しい i ができるので、各タイマーは自分の値を覚えています。</div>', 'green') +
      K.note('v2-n4', 40, 150, 330, '<b>makeCounter()</b> を呼ぶと、自分専用の <b>count = 0</b> を持つ新しいスコープができます。', 'blue') +
      K.note('v2-n5', 400, 250, 380, '関数は return しますが、内側のアロー関数がまだ <b>count を指している</b>ので、count は捨てられません。', 'amber') +
      K.con('v2-con', 490, 20, 290, 210) +
      K.moral('v2-moral', '基本は const、変わるなら let、var は使わない'),
    steps: K.steps(R2, [
      [[0, 1, 2], '<b>const</b> は名前を固定します: 再代入すると TypeError になります。<b>let</b> には新しい値を入れられます。', 3800, 'v2-rate'],
      [[4, 5, 6], 'const が固定するのは値ではなく<b>名前</b>です。const の配列に push はできますが、cart を新しい配列に向け直すことはできません。', 3800, 'v2-cart'],
      [[7, 8, 9, 10], 'let と const は<b>ブロックスコープ</b>です: msg は if の波かっこの中でしか生きていません。', 3600, 'v2-blk'],
      [[12, 13], 'let の行より前では、名前は<b>一時的デッドゾーン</b>にあります: 使うと undefined ではなく例外になります。', 3800],
      [[15, 16, 19], '次は関数を作る関数です。<b>makeCounter</b> を呼ぶたびに、自分の count を持つ新しいスコープができます。', 3400, 'v2-outer'],
      [[17], 'count を使うアロー関数を返します。そのアロー関数は count を<b>閉じ込めて</b>います: これが<b>クロージャ</b>です。', 3600, 'v2-bag'],
      [[19, 20, 21], 'c1 と c2 はそれぞれ<b>別々の</b> count を覚えているので、呼び出しの結果は 1、2、そして 1 です。クラスなしでプライベートな状態を持てます。', 3800, 'v2-con'],
      [[23, 24, 25, 26], 'よくある罠: <b>var</b> は i を 1 つ共有するので、タイマーは 3 3 3 と表示します。<b>let</b> は周回ごとに i を作ります: 0 1 2。', 4000],
      [[0, 1], '目安: 基本は <b>const</b>、値が変わるなら <b>let</b>、<b>var</b> は古いコードの中だけに。', 3400]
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
    level: 'core', id: 'array-methods', title: '配列: filter、map、reduce', pillar: 'データ', file: 'cart.js',
    tag: '小さなステップでリストを答えに変えます: <b>filter</b> は一部を残し、<b>map</b> は各要素を変え、<b>reduce</b> は 1 つの値にまとめます。',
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
      K.box('v3-acc', 20, 256, 500, '<div class="tjavascript-hd">合計の途中経過</div><div class="tjavascript-big" id="' + P + 'v3-accv"></div>', 'green') +
      K.box('v3-chain', 20, 170, 560, '<div class="tjavascript-hd">1 つのチェーン、各ステップで新しい配列</div>' +
        K.code('cart → filter → map → reduce → ' + C3.code.total) + K.code(C3.code.len, 'tjavascript-dim'), 'purple') +
      K.box('v3-q', 20, 24, 470, '<div class="tjavascript-hd">リストへの質問</div>' +
        C3.code.q.map(function (r, i) { return K.field('v3-q' + i, esc(r[0]), esc(r[1])); }).join(''), 'blue') +
      K.box('v3-s', 20, 24, 470, '<div class="tjavascript-hd">sort() は標準では文字列として比較</div>' +
        C3.code.s.map(function (r, i) { return K.field('v3-s' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v3-n6', 20, 196, 470, '<b>find</b> は最初に一致したもの(なければ undefined)を返します。<b>some</b> と <b>every</b> は yes / no で答え、途中で止まります。', 'blue') +
      K.note('v3-n7', 20, 160, 470, '比較関数がないと、文字列として "3200" が "480" より前に来ます。数値には <b>(a, b) => a - b</b> を渡します。sort は元の配列も書き換えます。', 'red') +
      K.box('v3-tot', 560, 24, 220, '<div class="tjavascript-hd">カートの合計</div><div class="tjavascript-big">' + C3.code.total + '</div>', 'green') +
      K.moral('v3-moral', '小さく純粋なステップ: filter、map、reduce'),
    steps: K.steps(R3, [
      [[0, 1, 2, 3, 4, 5], 'カートは<b>オブジェクトの配列</b>です。Tape は qty が 0 なので数えるべきではありません。'],
      [[7], '<b>filter</b> は条件が true の要素を残します。Tape は外れ、結果は 3 つの要素を持つ新しい配列です。', 3600, 'v3-i3'],
      [[8], '<b>map</b> は各要素を新しいものに変えます: ここでは小計、yen × qty です。', 3600],
      [[9], '<b>reduce</b> は途中の値を持ちながらリストをたどります。0 から始めて最初の小計を足します: 960。', 3600, 'v3-acc'],
      [[9], '続けて 960 + 600 = 1560、さらに + 3200 = <b>4760</b>。初期値(0)は必ず渡しましょう。', 3600, 'v3-accv'],
      [[12, 13, 14, 15], 'つなげると文章のように読めます。各ステップは<b>新しい配列</b>を返し、元の cart はそのままです。', 3800],
      [[17, 18, 19], '1 つの要素や yes / no がほしいときは? <b>find</b>、<b>some</b>、<b>every</b> は答えが分かった時点で止まります。', 3600, 'v3-q'],
      [[21, 22, 23, 24], '罠: 引数なしの <b>sort()</b> は数値を文字列として比較します。必ず比較関数を渡しましょう。', 3800, 'v3-s0'],
      [[12, 13, 14, 15], '入力を変えない小さなステップは、読みやすく、テストしやすく、再利用しやすいものです。', 3400]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'values-types': {
      facts: [['プリミティブ', 'string、number、boolean、undefined、null、bigint、symbol: 単純な値で、値で比較される'],
        ['オブジェクト', 'それ以外すべて(配列や関数も)。参照で比較される'],
        ['型強制', '自動的な型変換。たとえば +、==、if によるもの'],
        ['falsy', 'false、0、-0、0n、""、null、undefined、NaN: false として振る舞う値']],
      pitfalls: ['フォームの値を変換せずに足すこと: "1200" + 500 は "1200500" です。',
        '== を使い、0 == "" が true になって驚くこと。どこでも === を使いましょう。',
        '0 が正しい個数なのに if (count) と書くこと: 0 は falsy なので、その分岐は飛ばされます。'],
      uses: ['ユーザー入力、クエリ文字列、JSON の読み取り。どれも文字列で届くことがあります。',
        'お金: 円は整数で持てば、丸め誤差は出ません。'],
      interview: [{ q: '== と === の違いは?', a: '== は比較の前に両辺を共通の型に変換します。=== は変換せずに型と値を比較します。=== を使いましょう。' },
        { q: 'なぜ typeof null は "object" を返すのですか?', a: 'JavaScript の最初のバージョンのバグです。直すと既存のサイトが壊れるので残っています。value === null で確認します。' }]
    },
    'scope-closures': {
      facts: [['ブロックスコープ', 'let と const は一番近い { } の中にだけ存在する'],
        ['TDZ', '一時的デッドゾーン: let / const の名前は宣言の行より前では使えない'],
        ['クロージャ', '関数と、それが作られた場所で覚えた変数の組み合わせ'],
        ['巻き上げ(hoisting)', '宣言はスコープの始めから知られている。var は undefined で始まり、let / const は TDZ にある']],
      pitfalls: ['const でオブジェクトが凍結されると思うこと。止まるのは再代入だけです。浅く凍結するなら Object.freeze を使います。',
        'コールバックのあるループで var を使うこと: どのコールバックも最後の値を見ます。',
        '長く生きるクロージャ(たとえばイベントハンドラ)のせいで、大きなオブジェクトをうっかり生かし続けること。'],
      uses: ['クラスなしのプライベートな状態: カウンター、キャッシュ、レートリミッター。',
        '設定済みの関数を作るファクトリ。たとえば makeFormatter("ja-JP")。',
        '設定した時点の値を覚えておく必要があるイベントハンドラやタイマー。'],
      interview: [{ q: 'クロージャとは何ですか?', a: '作られたスコープの変数に、そのスコープが終わった後もアクセスし続けられる関数です。' },
        { q: 'なぜ setTimeout を使った var のループは 3 3 3 と表示するのですか?', a: 'var は関数スコープなので、すべてのコールバックが 1 つの i を共有し、実行時には 3 になっています。let は周回ごとに新しい束縛を作ります。' }]
    },
    'array-methods': {
      facts: [['filter', 'コールバックが true を返した要素からなる新しい配列'],
        ['map', '同じ長さの新しい配列。各要素が変換される'],
        ['reduce', 'アキュムレーターで配列を 1 つの値にまとめる。初期値を渡す'],
        ['find · some · every', '最初の一致 · 1 つでもあるか · すべて一致するか。途中で止まる']],
      pitfalls: ['空の配列に初期値なしで reduce を呼ぶと TypeError になります。',
        'ループのためだけに map を使う(結果を捨てる)こと。副作用には forEach か for...of を使います。',
        'sort() と reverse() は元の配列を書き換えます。toSorted() と toReversed() はコピーを返します。'],
      uses: ['ブラウザで API データの合計、件数、グループ集計を出す。',
        'サーバーのデータを表示用に変える: 表示する行を filter し、カードに map する。'],
      interview: [{ q: '[10, 1, 2].sort() は何を返しますか? その理由は?', a: '[1, 10, 2] です。標準の sort は要素を文字列に変換して比較するからです。(a, b) => a - b を渡します。' },
        { q: 'map と forEach、どちらを使う?', a: '結果の新しい配列がほしいなら map、副作用だけなら forEach(または for...of)です。' }]
    }
  });
})();
