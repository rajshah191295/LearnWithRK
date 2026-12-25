/* Rust Basics track: Advanced lessons (level 'adv'). Uses the stage kit window.RSK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in Japanese.
 * Every class and id starts with rs- (CSS: advanced.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.RSK, I = K.I, svg = K.svg, wire = K.wire;
  var span = function (id, x, y, w, tone) { return I(id, x, y, '', { w: w, cls: 'rs-span ' + tone + ' hidden' }); };
  var S = [];

  /* ======================= 7. Lifetimes ======================= */
  var A1 = { A: 'sencha', B: 'kabusecha' };
  A1.W = A1.A.length >= A1.B.length ? A1.A : A1.B;
  K.check(A1.W === 'kabusecha' && A1.B.length === 9 && A1.A.length === 6, 'lifetimes');
  var CA1 = { code: {
    s: 's: String', r: 'r: &String', use: 'println!("{r}")', drop: '} s dropped',
    e1: 'error[E0597]: `s` does not live long enough',
    sig0: 'fn longest(x: &str, y: &str) -> &str', sig1: "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str",
    e2: 'error[E0106]: missing lifetime specifier',
    a: 'a: "' + A1.A + '"', b: 'b: "' + A1.B + '"', w: 'w: &str', wv: '"' + A1.W + '"',
    ov: "'a", ex: "struct Excerpt<'a> { text: &'a str }"
  } };
  var RA1 = function (a, k) {
    var top = k <= 3;
    K.vis(a, k, {
      'rs-a1-scope rs-a1-sl rs-a1-sb': function () { return top; },
      'rs-a1-rl rs-a1-rb': function () { return k >= 1 && top; },
      'rs-a1-rx rs-a1-use rs-a1-drop': function () { return k >= 2 && top; },
      'rs-a1-e1': [2, 2], 'rs-a1-why': [3, 3],
      'rs-a1-sig': 4, 'rs-a1-e2': [4, 4],
      'rs-a1-al rs-a1-ab rs-a1-bl rs-a1-bb rs-a1-ov': 5, 'rs-a1-wl rs-a1-wb rs-a1-wv': 6, 'rs-a1-ex': 7, 'rs-a1-moral': 8
    });
    a.text('rs-a1-sigc', K.esc(k >= 5 ? CA1.code.sig1 : CA1.code.sig0));
    K.tone(a, 'rs-a1-sig', k === 4 ? 'red' : k >= 5 ? 'green' : 'gray');
    K.tone(a, 'rs-a1-rb', k === 3 ? 'green' : 'blue');
    K.tone(a, 'rs-a1-ov', k === 5 ? 'purple' : 'gray');
  };
  S.push({
    level: 'adv', id: 'lifetimes', title: 'ライフタイム', pillar: '所有権', file: 'lifetimes.rs',
    tag: '<b>ライフタイム</b>とは、参照が有効なコードの範囲です。コンパイラーは、参照が指す先のデータより長く生きないことを確かめます。',
    code: [
      '// ✗ rejected by the borrow checker:',
      'fn dangling() {',
      '    let r;',
      '    {',
      '        let s = String::from("gyokuro");',
      '        r = &s;   // E0597: `s` does not',
      '    }             //   live long enough',
      '    println!("{r}");   // r would dangle',
      '}',
      '// ✓ the result lives as long as both inputs',
      "fn longest<'a>(x: &'a str, y: &'a str)",
      "    -> &'a str {",
      '    if x.len() >= y.len() { x } else { y }',
      '}',
      'fn main() {',
      '    let a = String::from("sencha");',
      '    let b = String::from("kabusecha");',
      '    let w = longest(&a, &b);  // "kabusecha"',
      '    println!("{w}");',
      '}',
      "struct Excerpt<'a> { text: &'a str }"
    ].join('\n'),
    html:
      I('rs-a1-scope', 280, 34, '<span class="region-l">内側の { } ブロック</span>', { w: 220, h: 116, cls: 'region hidden' }) +
      I('rs-a1-sl', 30, 70, K.esc(CA1.code.s), { cls: 'chip amber hidden' }) + span('rs-a1-sb', 300, 78, 180, 'amber') +
      I('rs-a1-rl', 30, 116, K.esc(CA1.code.r), { cls: 'chip blue hidden' }) + span('rs-a1-rb', 340, 124, 140, 'blue') +
      span('rs-a1-rx', 480, 124, 170, 'red') +
      K.chip('rs-a1-drop', 410, 160, K.esc(CA1.code.drop), 'amber') + K.chip('rs-a1-use', 600, 160, K.esc(CA1.code.use), 'red') +
      K.err('rs-a1-e1', 30, 214, 740, K.esc(CA1.code.e1) + K.sub('s が消えたあとに r を使っています。解放済みのメモリを指すことになります。')) +
      K.note('rs-a1-why', 30, 214, 740, '借用チェッカーは 2 つの範囲を比べます。どの参照も、所有者がドロップされる<b>前に</b>終わらなければなりません。ダングリングポインターは実行時まで残りません。', 'green') +
      K.box('rs-a1-sig', 30, 24, 740, '<div class="rs-code" id="rs-a1-sigc"></div>') +
      K.err('rs-a1-e2', 30, 90, 740, K.esc(CA1.code.e2) + K.sub('戻り値が x と y のどちらから借用しているのか、シグネチャに書かれていません。')) +
      I('rs-a1-ov', 222, 136, '<span class="region-l">' + K.esc(CA1.code.ov) + ': 両方が生きている範囲</span>', { w: 486, h: 92, cls: 'region rs-ovr hidden' }) +
      I('rs-a1-al', 30, 160, K.esc(CA1.code.a), { cls: 'chip blue hidden' }) + span('rs-a1-ab', 190, 168, 560, 'blue') +
      I('rs-a1-bl', 30, 196, K.esc(CA1.code.b), { cls: 'chip blue hidden' }) + span('rs-a1-bb', 230, 204, 470, 'blue') +
      I('rs-a1-wl', 30, 244, K.esc(CA1.code.w), { cls: 'chip green hidden' }) + span('rs-a1-wb', 270, 252, 360, 'green') +
      K.chip('rs-a1-wv', 640, 244, K.esc(CA1.code.wv), 'green') +
      K.box('rs-a1-ex', 30, 296, 740, K.code(CA1.code.ex) + K.sub('Excerpt は、指している元のテキストより長く生きられません。'), 'purple') +
      K.moral('rs-a1-moral', 'ライフタイムはデータの寿命を変えません。参照がデータより長生きしないことを証明します'),
    steps: K.steps(RA1, [
      [[2, 3, 4], '<b>s</b> は内側のブロックで作られます。その<b>ライフタイム</b>、つまり有効なコードの範囲は、そのブロックの閉じかっこで終わります。', 3800],
      [[5], 'r は s を借用します。参照にもライフタイムがあり、作られた所から<b>最後に使われる</b>所までです。', 3400],
      [[6, 7], 's はかっこでドロップされますが、r はそのあとで使われます。解放済みのメモリを読むことになるので <b>E0597, `s` does not live long enough</b> です。', 4200, 'rs-a1-e1'],
      [[5, 6, 7], '借用チェッカーは 2 つの範囲を比べます。どの参照も所有者より先に終わる必要があります。ダングリングポインターは実行時まで届きません。', 3800],
      [[10, 11], 'longest は 2 つの参照のどちらかを返します。注釈がないと、戻り値がどちらの入力を借用しているのかコンパイラーには分かりません。<b>E0106</b> です。', 4000, 'rs-a1-e2'],
      [[10, 11], "ライフタイム <b>'a</b> が 3 つを結びつけます。戻り値は x と y の<b>両方</b>が有効な間だけ有効です。これは呼び出しのたびにコンパイラーが確かめる約束です。", 4200, 'rs-a1-ov'],
      [[15, 16, 17], '"kabusecha"（9 文字）は "sencha"（6 文字）より長いので、w は b を借用します。w は a と b が生きている間しか使われないので、コンパイルが通ります。', 4000, 'rs-a1-wv'],
      [[20], '参照を持つ構造体にもライフタイムが必要です。Excerpt は、指している元のテキストより長く生きられません。', 3600],
      [[12], 'ほとんどのライフタイムは推論されます。関数や構造体が借用したデータを返す・保持するときだけ書きます。', 3600]
    ])
  });

  /* ======================= 8. Smart pointers: Box, Rc, RefCell ======================= */
  var A2 = { BYTES: 1024, COUNT: [0, 1, 3, 3, 3, 3, 2, 2, 2], ITEMS: [0, 0, 0, 0, 1, 1, 1, 1, 1] };
  K.check(A2.COUNT[2] === 1 + 2 && A2.COUNT[6] === A2.COUNT[2] - 1, 'smart-pointers');
  var CA2 = { code: {
    big: 'big: Box<[u8; 1024]>', boxH: '[0u8; ' + A2.BYTES + ']', menu: 'menu: Rc<…>', sad: 'drop(shop_a)', sa: 'shop_a: Rc<…>', sb: 'shop_b: Rc<…>',
    rc: 'Rc<RefCell<Menu>>', items: '["yuzu tea"]', none: '[]', out: '> 1 3 1024',
    count: 'strong count', state: 'RefCell', its: 'items'
  } };
  var ST2 = ['借用なし', '借用なし', '借用なし', '共有のみ', '書き込み 1 つ', '読み取り 1 つ', '借用なし', '書き込み 2 つ: パニック', '借用なし'];
  var RA2 = function (a, k) {
    K.vis(a, k, {
      'rs-a2-ls rs-a2-big rs-a2-box rs-a2-wb': 0, 'rs-a2-n0': [0, 0], 'rs-a2-menu rs-a2-rc rs-a2-wm': 1,
      'rs-a2-sa rs-a2-wa': function () { return k >= 2 && k <= 5; }, 'rs-a2-sad': 6, 'rs-a2-sb rs-a2-wsb': 2,
      'rs-a2-n2': [2, 2], 'rs-a2-n3': [3, 3], 'rs-a2-out': [5, 5], 'rs-a2-n6': [6, 6], 'rs-a2-n7': [7, 7], 'rs-a2-moral': 8
    });
    a.text('rs-a2-fcv', String(A2.COUNT[k]));
    a.text('rs-a2-fsv', ST2[k]);
    a.text('rs-a2-fiv', K.esc(A2.ITEMS[k] ? CA2.code.items : CA2.code.none));
    K.cls(a, 'rs-a2-fc', 'rs-hot', k === 2 || k === 6);
    K.cls(a, 'rs-a2-fs', 'rs-hot', k === 3 || k === 4 || k === 5);
    K.cls(a, 'rs-a2-fs', 'rs-badf', k === 7);
    K.cls(a, 'rs-a2-fi', 'rs-goodf', k === 4 || k === 5);
    K.wtone(a, 'rs-a2-wa', k === 4 ? 'rs-amber' : 'rs-blue');
    K.wtone(a, 'rs-a2-wsb', k === 5 ? 'rs-ok' : 'rs-blue');
    K.tone(a, 'rs-a2-sa', k === 4 ? 'amber' : 'blue');
    K.tone(a, 'rs-a2-sb', k === 5 ? 'green' : 'blue');
  };
  S.push({
    level: 'adv', id: 'smart-pointers', title: 'Box、Rc、RefCell', pillar: 'メモリ', file: 'shared.rs',
    tag: '<b>Box</b> は値を 1 つヒープに置き、<b>Rc</b> は複数の所有者で共有させ、<b>RefCell</b> は借用チェックを実行時に移します。',
    code: [
      'use std::cell::RefCell;',
      'use std::rc::Rc;',
      '',
      'struct Menu { items: Vec<String> }',
      '',
      'fn main() {',
      '    let big = Box::new([0u8; 1024]);  // heap',
      '    let menu = Rc::new(RefCell::new(',
      '        Menu { items: vec![] }));      // count 1',
      '    let shop_a = Rc::clone(&menu);     // count 2',
      '    let shop_b = Rc::clone(&menu);     // count 3',
      '    shop_a.borrow_mut().items',
      '        .push("yuzu tea".to_string());',
      '    let n = shop_b.borrow().items.len(); // 1',
      '    let c = Rc::strong_count(&menu);     // 3',
      '    drop(shop_a);                        // now 2',
      '    println!("{n} {c} {}", big.len());   // 1 3 1024',
      '}'
    ].join('\n'),
    html: svg(wire('rs-a2-wb', 'M 236 56 L 416 56') + wire('rs-a2-wm', 'M 236 166 C 330 166 330 190 416 190') +
        wire('rs-a2-wa', 'M 236 226 C 330 226 330 200 416 200', { cls: 'rs-blue' }) + wire('rs-a2-wsb', 'M 236 286 C 330 286 330 210 416 210', { cls: 'rs-blue' })) +
      K.lbl('rs-a2-ls', 30, 14, 'スタック') +
      I('rs-a2-big', 30, 42, K.esc(CA2.code.big), { cls: 'chip gray hidden' }) +
      I('rs-a2-menu', 30, 152, K.esc(CA2.code.menu), { cls: 'chip gray hidden' }) +
      I('rs-a2-sa', 30, 212, K.esc(CA2.code.sa), { cls: 'chip blue hidden' }) +
      I('rs-a2-sad', 30, 212, K.esc(CA2.code.sad), { cls: 'chip red rs-strike hidden' }) +
      I('rs-a2-sb', 30, 272, K.esc(CA2.code.sb), { cls: 'chip blue hidden' }) +
      K.box('rs-a2-box', 420, 28, 340, K.hd('Box（ヒープ）') + K.code(CA2.code.boxH) + K.sub('1024 バイト、所有者は 1 人'), 'amber') +
      K.box('rs-a2-rc', 420, 140, 340, K.hd(CA2.code.rc) +
        K.field('rs-a2-fc', K.esc(CA2.code.count), '0') + K.field('rs-a2-fs', K.esc(CA2.code.state), '') + K.field('rs-a2-fi', K.esc(CA2.code.its), ''), 'purple') +
      K.chip('rs-a2-out', 420, 300, K.esc(CA2.code.out), 'green') +
      K.note('rs-a2-n0', 30, 330, 740, '<b>Box&lt;T&gt;</b>: 所有者は 1 人、データはヒープ。大きな値、再帰的な型、トレイトオブジェクトに使います。', 'amber') +
      K.note('rs-a2-n2', 30, 330, 740, '<b>Rc::clone</b> はポインターをコピーしてカウントに 1 を足します。Menu そのものはコピーされません。', 'blue') +
      K.note('rs-a2-n3', 30, 330, 740, 'Rc が渡せるのは共有（&amp;）アクセスだけです。Rc 越しに Menu を変更するには <b>RefCell</b> で包みます。', 'purple') +
      K.note('rs-a2-n6', 30, 330, 740, 'Rc をドロップすると 1 減ります。カウントが <b>0</b> になると Menu が解放されます。', 'blue') +
      K.note('rs-a2-n7', 30, 330, 740, 'borrow_mut() を同時に 2 つ: RefCell は<b>実行時に</b>ルールを確かめてパニックします。Rc の循環はリークするので、逆向きのリンクには Weak を使います。', 'red') +
      K.moral('rs-a2-moral', 'ヒープには Box、共有には Rc、共有データの変更には RefCell'),
    steps: K.steps(RA2, [
      [[6], '<b>Box</b> は最もシンプルなスマートポインターです。値はヒープにあり、スタックはポインターを持ち、所有者は今も 1 人だけです。', 3800],
      [[7, 8], '1 つの値に<b>複数の所有者</b>が必要なこともあります。Rc::new は Menu をヒープに置き、参照カウントを 1 にします。', 3600],
      [[9, 10], 'Rc::clone のたびに所有者が増え、カウントは <b>3</b> になります。コピーされるのはポインターだけです。', 3400, 'rs-a2-fc'],
      [[7], '多くの所有者が同時に見るかもしれないので、Rc は共有アクセスしか渡しません。<b>RefCell</b> が管理された変更を加えます。', 3600],
      [[11, 12], 'shop_a が <b>borrow_mut()</b> を呼びます。RefCell は書き込み 1 つを記録し、"yuzu tea" が追加されます。', 3600, 'rs-a2-fi'],
      [[13, 14], 'shop_b が <b>borrow()</b> を呼ぶと、同じ Menu が見えます。項目は 1 つ。カウントはまだ 3 です。', 3600, 'rs-a2-out'],
      [[15], 'drop(shop_a) でカウントは <b>2</b> に下がります。Menu が解放されるのは最後の所有者がいなくなったときだけです。', 3400, 'rs-a2-fc'],
      [[11], 'RefCell は「読む人は何人でも、書く人は 1 人」を<b>プログラムの実行中に</b>強制します。破るとコンパイルエラーではなくパニックになります。', 4200, 'rs-a2-fs'],
      [[16], 'スレッドの場合、同じ組み合わせは <b>Arc</b> と <b>Mutex</b> になります（次のレッスン）。', 3400]
    ])
  });

  /* ======================= 9. Fearless concurrency ======================= */
  var A3 = { THREADS: 4, EACH: 250, SNAP: [250, 130, 32, 0] };
  A3.TOTAL = A3.THREADS * A3.EACH;
  A3.MID = A3.SNAP.reduce(function (s, n) { return s + n; }, 0);
  K.check(A3.TOTAL === 1000 && A3.MID === 412, 'fearless-concurrency');
  var CA3 = { code: {
    hd: 'Arc<Mutex<u32>>', th: ['thread 0', 'thread 1', 'thread 2', 'thread 3'],
    e1: 'error[E0373]: closure may outlive the current function, but it borrows `orders`',
    e2: 'error[E0277]: `Rc<Mutex<u32>>` cannot be sent between threads safely',
    ss: [['Send', ''], ['Sync', ''], ['Arc<Mutex<T>>', '']]
  } };
  var SS3 = ['別のスレッドへ移しても安全', 'スレッド間で & で共有しても安全', 'T が Send なら Send + Sync'];
  var RA3 = function (a, k) {
    K.vis(a, k, {
      'rs-a3-ctr': 0, 'rs-a3-n0': [0, 0],
      'rs-a3-t0 rs-a3-t1 rs-a3-t2 rs-a3-t3 rs-a3-w0 rs-a3-w1 rs-a3-w2 rs-a3-w3': 1, 'rs-a3-fa': 1,
      'rs-a3-e1': [2, 2], 'rs-a3-e2': [3, 3], 'rs-a3-n4': [4, 4], 'rs-a3-n5': [5, 5], 'rs-a3-n6': [6, 6], 'rs-a3-ss': 7, 'rs-a3-moral': 8
    });
    var val = k <= 3 ? 0 : k === 4 ? A3.MID : A3.TOTAL;
    a.text('rs-a3-val', String(val));
    a.text('rs-a3-faiv', String(k >= 1 && k <= 3 ? 1 + A3.THREADS : k === 4 ? 1 + A3.SNAP.filter(function (n) { return n < A3.EACH; }).length : 1));
    a.text('rs-a3-lock', k === 4 ? 'スレッド 1 がロック中' : 'ロックなし');
    [0, 1, 2, 3].forEach(function (i) {
      var done = k <= 3 ? 0 : k === 4 ? A3.SNAP[i] : A3.EACH;
      a.text('rs-a3-p' + i, done + ' / ' + A3.EACH);
      var t = k === 4 ? (i === 1 ? 'green' : A3.SNAP[i] === A3.EACH ? 'gray' : 'amber') : k >= 5 ? 'green' : 'blue';
      K.tone(a, 'rs-a3-t' + i, t);
      K.wtone(a, 'rs-a3-w' + i, k === 4 && i === 1 ? 'rs-ok' : k === 4 && A3.SNAP[i] < A3.EACH ? 'rs-amber' : '');
    });
    K.tone(a, 'rs-a3-ctr', k === 5 ? 'green' : 'purple');
  };
  S.push({
    level: 'adv', id: 'fearless-concurrency', title: 'データ競合のないスレッド', pillar: '並行処理', file: 'counter.rs',
    tag: '<b>Arc</b> はスレッドをまたいで所有権を共有し、<b>Mutex</b> は一度に 1 つのスレッドだけを入れます。競合しうるコードはコンパイルできません。',
    code: [
      'use std::sync::{Arc, Mutex};',
      'use std::thread;',
      '',
      'fn main() {',
      '    let orders = Arc::new(Mutex::new(0u32));',
      '    let mut handles = vec![];',
      '    for _shop in 0..4 {',
      '        let orders = Arc::clone(&orders);',
      '        handles.push(thread::spawn(move || {',
      '            for _ in 0..250 {',
      '                *orders.lock().unwrap() += 1;',
      '            }',
      '        }));',
      '    }',
      '    for h in handles {',
      '        h.join().unwrap();',
      '    }',
      '    println!("{}", *orders.lock().unwrap()); // 1000',
      '}'
    ].join('\n'),
    html: svg([0, 1, 2, 3].map(function (i) { return wire('rs-a3-w' + i, 'M ' + (115 + i * 190) + ' 98 L ' + (370 + i * 20) + ' 150'); }).join('')) +
      CA3.code.th.map(function (t, i) {
        return K.box('rs-a3-t' + i, 30 + i * 190, 30, 170, K.hd(t) + K.sub('', 'rs-a3-p' + i), 'blue');
      }).join('') +
      K.box('rs-a3-ctr', 300, 152, 200, K.hd(CA3.code.hd) + '<div class="rs-big" id="rs-a3-val">0</div>' + K.sub('', 'rs-a3-lock') +
        '<div id="rs-a3-fa" class="hidden">' + K.field('rs-a3-fai', 'Arc の強参照カウント', '1') + '</div>', 'purple') +
      K.note('rs-a3-n0', 30, 290, 740, '4 つのスレッドで 1 つのカウンターを共有します。<b>Arc</b>: アトミックなカウントによる共有所有権。<b>Mutex</b>: 中に入れるのは一度に 1 スレッド。', 'purple') +
      K.err('rs-a3-e1', 30, 290, 740, K.esc(CA3.code.e1) + K.sub('修正: <b>move</b> で各スレッドに自分用の Arc のクローンを渡します。')) +
      K.err('rs-a3-e2', 30, 290, 740, K.esc(CA3.code.e2) + K.sub('Rc のカウントはアトミックではないので、Rc は <b>Send</b> ではありません。Arc は Send です。')) +
      K.note('rs-a3-n4', 30, 290, 740, '<b>lock()</b> は Mutex が空くまで待ちます。ガードはドロップされると自動でロックを外します。', 'green') +
      K.note('rs-a3-n5', 30, 290, 740, '<b>join()</b> はすべてのスレッドを待ちます。4 スレッド × 250 = <b>1000</b>、毎回同じです。', 'green') +
      K.note('rs-a3-n6', 30, 290, 740, 'ロックがないと、2 つのスレッドが両方 411 を読み、両方 412 を書くことがあります。更新が失われます。Rust は同期のない共有書き込みをコンパイルしません。', 'red') +
      K.box('rs-a3-ss', 30, 260, 740, CA3.code.ss.map(function (r, i) { return K.field('rs-a3-s' + i, K.esc(r[0]), SS3[i]); }).join(''), 'blue') +
      K.moral('rs-a3-moral', 'コンパイルが通れば、データ競合はない'),
    steps: K.steps(RA3, [
      [[4], '1 つの注文カウンターを 4 つのスレッドで共有します。<b>Arc</b> は共有所有権を、<b>Mutex</b> は中の値の保護を担当します。', 3800],
      [[6, 7], '各スレッドは自分用の <b>Arc::clone</b> を受け取るので、実行中の強参照カウントは 5 です。コピーされるのはポインターだけです。', 3600, 'rs-a3-fa'],
      [[8], '<b>move</b> を忘れると、クロージャーは main の orders を借用します。main が先に終わるかもしれないので <b>E0373</b> です。', 3800, 'rs-a3-e1'],
      [[7, 8], 'Arc の代わりに Rc を使うと <b>E0277</b> になります。Rc のカウントはアトミックに更新されないので、Send ではありません。', 3800, 'rs-a3-e2'],
      [[9, 10], '中では <b>lock()</b> により、一度に 1 つのスレッドだけがカウンターを変更します。スレッド 1 がロックを持ち、ほかは待ちます。', 3800, 'rs-a3-ctr'],
      [[14, 15, 16, 17], '<b>join()</b> のあとは全スレッドが終わっています。4 × 250 = <b>1000</b>、どの実行でも同じ結果です。', 3600, 'rs-a3-val'],
      [[10], 'データ競合には、共有データ、書き込み、同期なしの 3 つがそろう必要があります。型システムはこの組み合わせを実行前に排除します。', 3800],
      [[0], '2 つのマーカートレイト <b>Send</b> と <b>Sync</b> がこれを支えます。コンパイラーが自動で導出し、thread::spawn のたびに確かめます。', 3800],
      [[17], 'ロックには時間がかかり、デッドロックもありえます。それでもデータ競合はなくなります。これが「恐れのない並行性」の意味です。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lifetimes': {
      facts: [["'a", '名前付きライフタイム: 参照が有効なコードの範囲'],
        ['省略規則（エリジョン）', '単純な場合（入力の参照が 1 つ、または &self）は注釈が不要'],
        ["'static", 'プログラム全体で有効。文字列リテラルなど'],
        ['E0597', '借用した値の寿命が足りない'],
        ['E0106', 'シグネチャや構造体にライフタイム指定子がない']],
      pitfalls: ["エラーを消すために 'static を付けること。たいていデータをリークさせるか所有させることになります。",
        'ローカル変数への参照を返すこと。代わりに所有する値（String）を返します。',
        'データを所有した方が簡単なのに、長生きする構造体に参照を保存すること。'],
      uses: ['新しい String を作らず、入力のスライスを返すゼロコピーのパーサー。',
        'バッファをコピーせず、その一部のビューを渡す API。'],
      interview: [{ q: 'ライフタイム注釈は値の寿命を変えますか？', a: 'いいえ。参照どうしの関係を書くだけで、コンパイラーがそれを確かめます。データの寿命は所有者とスコープで決まります。' },
        { q: 'longest にはライフタイムが必要なのに、&str を 1 つ受け取る関数には不要なのはなぜですか？', a: '入力の参照が 1 つなら、省略規則は戻り値がそれを借用すると仮定します。2 つあると、戻り値がどちらから来るのかコンパイラーには推測できないので、明示が必要です。' }]
    },
    'smart-pointers': {
      facts: [['Box<T>', '所有者は 1 人、値はヒープ'],
        ['Rc<T>', '参照カウントによる共有所有権。シングルスレッド専用'],
        ['RefCell<T>', '内部可変性: 借用ルールを実行時にチェック'],
        ['Weak<T>', '値を生かし続けない、所有しないポインター。Rc の循環を断ち切る'],
        ['Arc<T>', 'Rc と同様だが、カウントがアトミックなのでスレッドをまたげる']],
      pitfalls: ['どこでも Rc<RefCell<T>>。コンパイルは通りますが、所有関係が見えなくなり、バグが実行時に移ります。',
        '2 つの Rc が互いを指すこと。カウントが 0 にならず、メモリがリークします。',
        '同じ RefCell に borrow_mut() する呼び出しをまたいで borrow() を持ち続けること。実行時にパニックします。'],
      uses: ['木構造やグラフ。たとえば子要素を共有する UI ウィジェットのツリー。',
        'プラグインの一覧や式ツリーのような再帰的な enum に使う Box<dyn Trait>。'],
      interview: [{ q: 'Box ではなく Rc を使うのはどんなときですか？', a: '1 つの値に本当に複数の所有者が必要で、どれが最後まで残るか分からないとき。たとえば複数の親が共有するノードです。Box は所有者が 1 人のときに使います。' },
        { q: '内部可変性とは何ですか？', a: '共有参照を通してデータを変更すること。コンパイル時の借用ルールの代わりに、RefCell（実行時チェック）や Mutex（ロック）などの型で安全にします。' }]
    },
    'fearless-concurrency': {
      facts: [['thread::spawn', 'クロージャーを実行する OS スレッドを起動する'],
        ['move クロージャー', 'キャプチャーした変数の所有権を取る'],
        ['Arc<T>', 'アトミックな参照カウントによる共有所有権'],
        ['Mutex<T>', '排他制御。lock() はドロップ時にロックを外すガードを返す'],
        ['Send / Sync', 'マーカートレイト: スレッドへ移しても・スレッド間で共有しても安全']],
      pitfalls: ['MutexGuard を長く（遅い I/O をまたいで）持ち続け、ほかの全スレッドを止めること。',
        'スレッドごとに 2 つの Mutex を違う順番でロックすること。デッドロックになります。',
        'パニック後のポイズニングを考えずに lock() に unwrap() を呼ぶこと。'],
      uses: ['独立したジョブの並列処理。画像のリサイズやレポート生成など。',
        'Web サービスの共有キャッシュやカウンター。生産者と消費者のパイプラインにはチャネル（mpsc）。'],
      interview: [{ q: 'Rust はどうやってコンパイル時にデータ競合を防ぎますか？', a: '共有された可変アクセスには同期が必要です。&mut は排他的で、スレッドセーフでない型（Rc や RefCell など）は Send や Sync ではないので、コンパイラーはスレッド間での共有を拒否します。' },
        { q: '起動したスレッドにふつう move クロージャーが必要なのはなぜですか？', a: 'スレッドは起動した関数より長く生きるかもしれないので、ローカル変数を借用できません。move で所有権をクロージャーに移します。' }]
    }
  });
})();
