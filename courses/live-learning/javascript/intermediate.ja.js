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
    level: 'mid', id: 'objects-references', title: 'オブジェクトと参照', pillar: 'オブジェクト', file: 'profile.js',
    tag: '変数が持っているのはオブジェクトそのものではなく、オブジェクトへの<b>参照</b>です。代入は矢印をコピーし、<b>スプレッド</b>は 1 階層だけコピーします。',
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
      K.note('v4-n0', 470, 236, 310, 'オブジェクトはメモリ上にあります。名前 <b>a</b> は、それを指す矢印(参照)を持っています。', 'blue') +
      K.box('v4-ds', 30, 40, 460, '<div class="tjavascript-hd">分割代入: フィールドを名前に取り出す</div>' +
        C4C.code.ds.map(function (r, i) { return F4('v4-d' + i, esc(r[0]), esc(r[1])); }).join('') +
        '<div class="tjavascript-sub">既定値 "free" が使われるのは plan が undefined のときだけです。</div>', 'purple') +
      K.box('v4-oc', 30, 40, 460, '<div class="tjavascript-hd">オプショナルチェーン ?. と null 合体 ??</div>' +
        C4C.code.oc.map(function (r, i) { return F4('v4-c' + i, esc(r[0]), esc(r[1])); }).join(''), 'amber') +
      K.note('v4-n7', 30, 232, 460, '<b>?.</b> は null や undefined で止まり、例外を投げません。<b>??</b> が代わりの値を使うのは null か undefined のときだけですが、<b>||</b> は 0 も含めてすべての falsy な値で代わりの値を使います。', 'amber') +
      K.con('v4-con', 470, 236, 310, 150) +
      K.moral('v4-moral', '代入でコピーされるのは矢印で、オブジェクトではない'),
    steps: K.steps(R4, [
      [[0, 1, 2, 3], '入れ子の <b>address</b> オブジェクトを持つオブジェクトです。変数 <b>a</b> にはその参照が入っています。'],
      [[4], '<b>const b = a</b> は参照をコピーします。2 つの名前が<b>同じ</b>オブジェクトを指すようになります。', 3600, 'v4-nb'],
      [[5, 6], '<b>b</b> を通して変えると、<b>a</b> からも変化が見えます: オブジェクトは 1 つしかないからです。', 3600, 'v4-o1p'],
      [[7, 8], 'オブジェクトの === が尋ねるのは「同じ中身?」ではなく「同じオブジェクト?」です。見た目が同じ 2 つのリテラルは<b>等しくありません</b>。', 3800, 'v4-con'],
      [[10, 11], 'スプレッド <b>{ ...a }</b> は同じフィールドを持つ新しいオブジェクトを作ります。c.plan を変えても a はそのままです。', 3600, 'v4-o3'],
      [[12, 13, 14], 'ただしスプレッドは<b>浅い</b>コピーです: c.address は同じ address オブジェクトを指したままです。深いコピーには <b>structuredClone</b> を使います。', 4000, 'v4-adc'],
      [[16, 17], '<b>分割代入</b>はフィールドをローカルな名前に取り出します。既定値や入れ子のパターンも使えます。', 3600, 'v4-ds'],
      [[19, 20, 21, 22], '<b>?.</b> は欠けた部分があっても安全に読みます。<b>??</b> は <b>||</b> なら捨ててしまう本物の 0 を残します。', 4000, 'v4-oc'],
      [[4, 10], '「勝手に変わった」バグの多くは、2 つの名前が 1 つのオブジェクトを共有していることが原因です。意図してコピーし、入れ子なら深くコピーしましょう。', 3600]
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
    K.txt(a, 'v5-conb', k === 5 ? K.lines([['main.js は最後に実行', 'm'], [C5.code.out, 'g']]) :
      K.lines([[C5.code.ro, 'm'], [C5.code.roE, 'e']]));
    K.on(a, 'v5-n6', k === 6);
    K.on(a, 'v5-chart v5-w3', k === 7);
    K.on(a, 'v5-n7', k === 7);
    K.on(a, 'v5-moral', k === 8);
  };
  S.push({
    level: 'mid', id: 'modules', title: 'モジュール: import と export', pillar: '構造', file: 'cart.js',
    tag: '各ファイルは自分のスコープを持つ<b>モジュール</b>です。ほかが使ってよいものを <b>export</b> し、必要なものを <b>import</b> するので、何も漏れません。',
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
      K.note('v5-n4', 350, 200, 430, 'モジュールスクリプトは<b>遅延実行</b>され(HTML の解析後に実行)、<b>strict モード</b>で動き、トップレベルの名前はファイルの中にとどまります。', 'blue') +
      K.con('v5-con', 350, 200, 430, 90) +
      K.note('v5-n6', 30, 300, 750, 'import は、export した側の変数の<b>ライブな読み取り専用ビュー</b>です。各モジュールは<b>一度だけ</b>実行され、import するすべてのモジュールがその 1 つを共有します。', 'amber') +
      K.box('v5-chart', 550, 230, 220, '<div class="hd">' + C5.code.chart + '</div>' + K.code(C5.code.chartB), 'purple', 'tjavascript-file') +
      K.note('v5-n7', 30, 230, 500, '<b>import()</b> はモジュールを必要になったとき(ここではクリック時)にだけ読み込み、Promise を返します。めったに使わない大きなコードを最初の読み込みから外せます。', 'purple') +
      K.moral('v5-moral', '1 ファイル 1 役割: export は少なく、import は必要なものだけ'),
    steps: K.steps(R5, [
      [[17, 18], 'モジュールがないと、従来のスクリプトはすべて<b>1 つのグローバルスコープ</b>を共有します。どちらも total を定義する 2 つのファイルはぶつかり、最後のものが勝ちます。', 4000, 'v5-o1'],
      [[0, 1, 2, 3, 4], '<b>money.js</b> は <b>export</b> で 2 つの名前を公開します。ファイル内のそれ以外はプライベートのままです。', 3400, 'v5-f0'],
      [[6, 7], '<b>cart.js</b> は必要な名前だけを波かっこで import します: <b>名前付き import</b> です。', 3400, 'v5-l1'],
      [[8, 13, 14], 'cart.js には <b>default export</b> が 1 つあります。main.js は波かっこなしで import し、好きな名前を付けられます。', 3600, 'v5-l2'],
      [[17, 18], 'ページが読み込むのは <b>type="module"</b> のエントリーファイルだけです。そこからブラウザが import をたどります。', 3600, 'v5-html'],
      [[14, 15], 'ブラウザはグラフ全体を取得してから、<b>依存先から順に</b>実行します: money.js、cart.js、main.js。結果は ¥2,178 です。', 4000, 'v5-con'],
      [[20], 'import した名前には代入できません: TypeError になります。値を変えるのは、それを持っているモジュールの中だけにします。', 3600, 'v5-con'],
      [[22, 23, 24, 25], '動的 <b>import()</b> は最初のクリックで chart.js を読み込みます。バンドラーはこれを別の小さなファイルにします。', 3800, 'v5-chart'],
      [[1, 7, 14], 'モジュールは各ファイルに自分のスコープと、入るもの・出るもののはっきりした一覧を与えます。', 3400]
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
    level: 'mid', id: 'dom-events', title: 'DOM とイベント', pillar: 'ブラウザ', file: 'todos.js',
    tag: 'ページは、見つけて、変えて、監視できるノードの<b>ツリー</b>です。クリックはツリーを<b>下り</b>、また<b>バブリング</b>で上がってきます。',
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
      K.note('v6-n2', 20, 330, 470, '<b>textContent</b> はテキストをテキストとして扱います。ユーザー入力を <b>innerHTML</b> に入れると、注入されたコードが動くことがあります(XSS)。', 'green') +
      K.note('v6-n7', 20, 330, 470, '親に置いた 1 つのリスナーがすべての子を扱います。リスナーの後に追加された <b>Dentist</b> も含めてです。', 'green') +
      K.note('v6-n8', 20, 330, 470, 'フォームを送信すると、標準ではページが再読み込みされます。<b>e.preventDefault()</b> でページにとどまれます。', 'blue') +
      K.con('v6-con', 520, 312, 260) +
      K.moral('v6-moral', 'ツリーの上で待ち受け、e.target に対して動く'),
    steps: K.steps(R6, [
      [[0, 1, 2, 3, 4], 'ブラウザは HTML を <b>DOM</b> に変えます: 一番上に document があるノードのツリーです。'],
      [[6], '<b>querySelector</b> は CSS セレクターに一致する最初のノードを見つけます: ここではリストです。', 3400, 'v6-ul'],
      [[8, 9, 10], 'ノードを作り、テキストを設定し、<b>append</b> します: ページはすぐに更新されます。', 3600, 'v6-li3'],
      [[13], '× ボタンのクリックです。まずイベントは document からボタンまで<b>下り</b>ます: キャプチャフェーズです。', 3800, 'v6-ph'],
      [[13], '次にターゲットに届き、また<b>バブリング</b>で上がっていきます。ul のリスナーは上がる途中で実行されます。', 3800, 'v6-lis'],
      [[14, 15], '<b>e.target</b> はクリックされた要素、<b>e.currentTarget</b> はリスナーがある要素です。<b>closest()</b> はボタンまでさかのぼります。', 4000, 'v6-tg'],
      [[16], 'li ごと削除します。どのボタンがあるかを知らなくても、1 つのリスナーで処理できました。', 3400, 'v6-con'],
      [[12, 13], 'これが<b>イベント委譲</b>です: ボタンごとではなくリスナーは 1 つで、新しい項目も追加の手間なく動きます。', 3800, 'v6-li3'],
      [[19, 20, 21, 22], '既定の動作を持つイベントもあります。<b>preventDefault</b> でそれを止め、送信はアプリ自身が処理します。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'objects-references': {
      facts: [['参照', '変数がオブジェクトについて持っているもの: コピーではなく、それを指すポインター'],
        ['浅いコピー', '{ ...obj } や Object.assign: 一番上の階層は新しく、入れ子のオブジェクトは共有されたまま'],
        ['structuredClone', '組み込みの深いコピー(Date、Map、Set に対応。関数や DOM ノードは不可)'],
        ['?? and ?.', 'null 合体とオプショナルチェーン: null と undefined にだけ反応する']],
      pitfalls: ['関数の引数のオブジェクトを書き換えて、呼び出し側を驚かせること。',
        'JSON.parse(JSON.stringify(x)) を深いコピーとして使うこと: Date は文字列になり、undefined は消えます。',
        '0 が正しい価格なのに price || 100 と書くこと: ?? を使います。'],
      uses: ['UI ライブラリの状態更新は、書き換えたオブジェクトではなく新しいオブジェクトを期待します: { ...state, plan: "pro" }。',
        '深い API レスポンスを安全に読む: order?.customer?.address?.city ?? "unknown"。'],
      interview: [{ q: 'なぜ {} === {} は false なのですか?', a: 'リテラルはそれぞれ新しいオブジェクトを作り、オブジェクトの === は中身ではなく参照(同一性)を比較するからです。' },
        { q: '|| と ?? の違いは?', a: '|| はすべての falsy な値(0、""、false など)で代わりの値を使います。?? は null か undefined のときだけです。' }]
    },
    'modules': {
      facts: [['ES モジュール', 'import / export で読み込むファイル。自分のスコープ、strict モード、一度だけ実行'],
        ['名前付き export', 'export const x。{ x } と正確な名前で import する'],
        ['default export', 'モジュールに 1 つ。波かっこなしで、好きな名前で import する'],
        ['import()', '動的 import: 実行時にモジュールを読み込み、Promise を返す']],
      pitfalls: ['script タグに type="module" を付け忘れること: import が構文エラーになります。',
        'ページを file:// の URL で開くこと: ブラウザはそこでのモジュール読み込みをブロックします。http で配信しましょう。',
        '読み込み時に互いの値を使う 2 つのモジュールの循環 import。'],
      uses: ['フロントエンドを小さなファイルに分け、バンドラー(Vite や esbuild など)でまとめる。',
        'コード分割: 重いグラフやエディターのライブラリは、ユーザーが開いたときにだけ読み込む。'],
      interview: [{ q: '名前付き export と default export、どちらが好みですか?', a: '名前付き export を好むチームが多いです: どこでも同じ名前、自動 import がしやすく、名前変更も安全です。ファイルに主役が 1 つなら default でも構いません。' },
        { q: 'モジュールはいつ実行されますか?', a: '最初に import されたときに一度だけです。以降の import は同じインスタンスを使い回します。依存先は、それを import するモジュールより先に実行されます。' }]
    },
    'dom-events': {
      facts: [['DOM', 'ブラウザが HTML から作る、生きたノードのツリー'],
        ['バブリング', 'ターゲットに届いたあと、イベントが祖先をたどって上に戻っていくこと'],
        ['委譲', '親に置いた 1 つのリスナーが、たくさんの子のイベントを扱う'],
        ['target · currentTarget', 'クリックされた要素 · 実行中のリスナーがある要素']],
      pitfalls: ['ユーザーのテキストを innerHTML で入れること: XSS の穴です。textContent を使うかエスケープします。',
        '変化するリストの項目ごとにリスナーを付け、新しい項目を忘れること。',
        'どこでも stopPropagation を呼ぶこと: ほかのコード(アクセス解析、メニュー)がイベントを受け取れなくなります。'],
      uses: ['項目の多いリスト、表、メニュー。委譲すればリスナーは 1 つで済みます。',
        'preventDefault を使い、検証してから fetch で送信するフォーム。'],
      interview: [{ q: 'イベント委譲とは何で、なぜ使うのですか?', a: '共通の祖先で待ち受け、e.target を確認することです。リスナーが少なくて済み、後から追加された要素にも効きます。' },
        { q: 'textContent と innerHTML、どちらを使う?', a: 'テキストには textContent、ユーザー入力には必ずこちらです。innerHTML は HTML を解析するので、信頼できない入力はスクリプトを注入できます。' }]
    }
  });
})();
