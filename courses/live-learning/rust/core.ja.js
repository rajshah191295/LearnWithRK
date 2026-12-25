/* Rust Basics track: Foundations lessons (level 'core') + the small stage kit (window.RSK) that every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k (what is shown,
 * every text, every tone), so a jump or deep link lands on exactly the same picture as playback.
 * Code and compiler messages shown on stage live under a `code` key, so they stay in English in Japanese.
 * The shared player has no Rust highlighter, so this file adds one to LL.langs (track-local; see 'rust' below).
 * Every class and id starts with rs- (CSS: core.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  /* Rust highlighter for the code panel, Try-it and project: comments, strings and char literals, keywords,
     numbers (with suffixes), Types, then lifetimes ('a) and macros (println!). Added only if missing. */
  if (LL.langs && typeof LL.langs === 'object' && !LL.langs.rust) {
    LL.langs.rust = {
      label: 'Rust',
      re: /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|\b(fn|let|mut|pub|struct|enum|impl|trait|for|in|if|else|match|while|loop|return|use|mod|crate|self|Self|super|where|as|ref|move|const|static|dyn|async|await|unsafe|true|false|break|continue|type)\b|\b(\d[\d_]*(?:\.\d+)?(?:u8|u16|u32|u64|u128|usize|i8|i16|i32|i64|i128|isize|f32|f64)?)\b|\b([A-Z][A-Za-z0-9_]*)\b|('[a-z_]+\b|\b[a-z_][a-z0-9_]*!)/g,
      cls: ['tc', 'ts', 'tk', 'tn', 'tt', 'tn']
    };
  }

  var K = window.RSK = {
    I: I, svg: svg, wire: wire, esc: esc, TONES: TONES,
    box: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden' }); },
    chip: function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); },
    note: function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'rs-note ' + (tone || 'amber') + ' hidden' }); },
    lbl: function (id, x, y, html) { return I(id, x, y, html, { cls: 'rs-lbl hidden' }); },
    err: function (id, x, y, w, html) { return I(id, x, y, html, { w: w, cls: 'rs-err hidden' }); },
    moral: function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    hd: function (s, id) { return '<div class="rs-hd"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    code: function (s, id) { return '<div class="rs-code"' + (id ? ' id="' + id + '"' : '') + '>' + esc(s) + '</div>'; },
    sub: function (html, id) { return '<div class="rs-sub"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; },
    cells: function (arr, id) { return '<div class="rs-cells"' + (id ? ' id="' + id + '"' : '') + '>' + arr.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>'; },
    field: function (id, l, r) { return '<div class="field" id="' + id + '"><i>' + l + '</i><b id="' + id + 'v">' + r + '</b></div>'; },
    bar: function (id) { return '<div class="rs-bar"><i id="' + id + '"></i></div>'; },
    /* show/hide (boxes) or draw/undraw (svg wires) */
    on: function (a, ids, cond) {
      String(ids).split(' ').forEach(function (id) {
        if (!id) return;
        var e = a.el(id);
        if (e && e.tagName.toLowerCase() === 'path') { if (cond) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
        else if (cond) a.show(id); else a.hide(id);
      });
    },
    /* visibility table: { 'id id': n } = from step n on; [n, m] = steps n..m; function(k) = custom */
    vis: function (a, k, t) {
      Object.keys(t).forEach(function (ids) {
        var r = t[ids];
        var on = typeof r === 'function' ? !!r(k) : Array.isArray(r) ? (k >= r[0] && k <= (r[1] == null ? 99 : r[1])) : k >= r;
        K.on(a, ids, on);
      });
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    cls: function (a, ids, c, cond) { if (cond) a.add(ids, c); else a.rm(ids, c); },
    wtone: function (a, ids, t) { a.rm(ids, 'rs-ok rs-bad rs-blue rs-amber'); if (t) a.add(ids, t); },
    steps: function (R, rows) {
      return rows.map(function (r, k) {
        return { line: r[0], say: r[1], run: function (a) { R(a, k); if (r[3]) a.flash(r[3]); }, wait: r[2] || 3600 };
      });
    },
    check: function (ok, what) { if (!ok) throw new Error('rust track: data drifted in ' + what); }
  };

  var S = [];

  /* ======================= 1. Ownership and moves ======================= */
  var O1 = { TEXT: 'matcha', N: 5 };
  O1.LEN = O1.TEXT.length;
  K.check(O1.LEN === 6, 'ownership-moves');
  var C1 = { code: {
    a: 'a: String', b: 'b: String', c: 'c: String',
    cells: ['ptr ●', 'len ' + O1.LEN, 'cap ' + O1.LEN],
    heap: '"' + O1.TEXT + '"', n: 'n = ' + O1.N, m: 'm = ' + O1.N,
    err: 'error[E0382]: borrow of moved value: `a`', errAt: 'value moved here: let b = a;',
    out: '> ' + [O1.TEXT, O1.TEXT, O1.N, O1.N].join(' '), drop: 'drop order: m, n, c, b'
  } };
  var R1 = function (a, k) {
    K.vis(a, k, {
      'rs-c1-ls rs-c1-lh rs-c1-a rs-c1-h1': 0, 'rs-c1-wa': [0, 0], 'rs-c1-b rs-c1-wb rs-c1-mv': 1,
      'rs-c1-err': [2, 2], 'rs-c1-why': [3, 3], 'rs-c1-c rs-c1-h2 rs-c1-wc': 4,
      'rs-c1-n rs-c1-m rs-c1-cp': 5, 'rs-c1-out': [6, 6], 'rs-c1-drop': [7, 7], 'rs-c1-take': 8, 'rs-c1-moral': 8
    });
    K.cls(a, 'rs-c1-a', 'rs-gone', k >= 1);
    a.text('rs-c1-h1s', k >= 7 ? '閉じかっこで解放' : k >= 1 ? 'b が所有' : 'a が所有');
    a.text('rs-c1-h2s', k >= 7 ? '閉じかっこで解放' : 'c が所有（自分のコピー）');
    K.tone(a, 'rs-c1-h1 rs-c1-h2', k >= 7 ? 'red' : 'amber');
    K.cls(a, 'rs-c1-h1 rs-c1-h2', 'rs-gone', k >= 7);
    K.tone(a, 'rs-c1-b', k === 1 ? 'blue' : 'gray');
  };
  S.push({
    level: 'core', id: 'ownership-moves', title: '所有権とムーブ', pillar: '所有権', file: 'main.rs',
    tag: 'Rust の値には<b>所有者が 1 人</b>います。代入すると所有権が<b>ムーブ</b>し、所有者がスコープを抜けると値は解放されます。',
    code: [
      '// Ownership: every value has exactly one owner',
      'fn main() {',
      '    let a = String::from("matcha");',
      '    let b = a;               // move: b owns it now',
      '    // println!("{a}");      // E0382: borrow of moved value',
      '    let c = b.clone();       // deep copy of the heap data',
      '    let n = 5;',
      '    let m = n;               // i32 is Copy: both usable',
      '    println!("{b} {c} {n} {m}");',
      '}                            // m, n, c, b dropped: heap freed',
      '',
      'fn take(s: String) {}        // calling take(b) moves b too'
    ].join('\n'),
    html: svg(wire('rs-c1-wa', 'M 282 80 C 380 80 380 93 466 93') + wire('rs-c1-wb', 'M 282 168 C 380 168 380 93 466 93', { cls: 'rs-blue' }) +
        wire('rs-c1-wc', 'M 282 256 C 380 256 380 263 466 263')) +
      K.lbl('rs-c1-ls', 20, 18, 'スタック · main()') + K.lbl('rs-c1-lh', 470, 18, 'ヒープ') +
      K.box('rs-c1-a', 20, 44, 260, K.hd(C1.code.a) + K.cells(C1.code.cells)) +
      K.chip('rs-c1-mv', 200, 50, 'ムーブ済み', 'red') +
      K.box('rs-c1-b', 20, 132, 260, K.hd(C1.code.b) + K.cells(C1.code.cells)) +
      K.box('rs-c1-c', 20, 220, 260, K.hd(C1.code.c) + K.cells(C1.code.cells)) +
      K.box('rs-c1-h1', 470, 62, 230, K.code(C1.code.heap) + K.sub('', 'rs-c1-h1s'), 'amber') +
      K.box('rs-c1-h2', 470, 232, 230, K.code(C1.code.heap) + K.sub('', 'rs-c1-h2s'), 'amber') +
      K.chip('rs-c1-n', 20, 312, K.esc(C1.code.n), 'blue') + K.chip('rs-c1-m', 118, 312, K.esc(C1.code.m), 'blue') +
      K.note('rs-c1-cp', 216, 306, 230, '<b>i32 は Copy</b>: ビットが複製され、どちらも使えます。', 'blue') +
      K.err('rs-c1-err', 470, 310, 310, K.esc(C1.code.err) + K.sub(K.esc(C1.code.errAt))) +
      K.note('rs-c1-why', 470, 310, 310, 'a と b の両方がテキストを所有していたら、両方が解放してしまいます。<b>二重解放</b>です。所有者 1 人で解放 1 回。', 'red') +
      K.chip('rs-c1-out', 470, 318, K.esc(C1.code.out), 'green') +
      K.chip('rs-c1-drop', 470, 318, K.esc(C1.code.drop), 'red') +
      K.note('rs-c1-take', 470, 306, 310, '<b>take(b)</b> は b を関数へムーブします。呼び出しのあと、b は使えません。', 'purple') +
      K.moral('rs-c1-moral', '値の所有者は 1 人: 所有者が消えれば、値も消える'),
    steps: K.steps(R1, [
      [[1, 2], 'どの値にも<b>所有者はちょうど 1 人</b>です。<b>a</b> はスタックにあり（ポインター、長さ、容量）、テキスト "matcha" は<b>ヒープ</b>にあります。', 3800],
      [[3], '<b>let b = a</b> はテキストをコピーしません。所有権を<b>ムーブ</b>します。b がポインターを受け取り、a はもう有効ではありません。', 3800, 'rs-c1-b'],
      [[4], 'ムーブのあとで a を使うと、コンパイラーが止めます。<b>E0382, borrow of moved value</b> です。バグは実行時まで届きません。', 3800, 'rs-c1-err'],
      [[3], 'なぜここまで厳しいのでしょう？a と b の両方がヒープのテキストを所有していたら、最後に両方が解放してしまいます。所有者 1 人なら、解放は<b>ちょうど 1 回</b>です。', 3800],
      [[5], '独立したコピーが 2 つ必要なら、<b>.clone()</b> で明示的に頼みます。ヒープのデータをコピーするので、時間とメモリがかかります。', 3600, 'rs-c1-h2'],
      [[6, 7], '<b>i32</b>、bool、char のような固定サイズの小さな値は <b>Copy</b> です。代入でビットが複製され、どちらも使えます。', 3600],
      [[8], 'ここでは b、c、n、m がすべて有効なので、プログラムは <b>matcha matcha 5 5</b> と出力します。', 3200, 'rs-c1-out'],
      [[9], '閉じかっこで、各所有者が逆順に<b>ドロップ</b>され、ヒープのメモリが解放されます。ガベージコレクターも手動の free もいりません。', 4000],
      [[11], 'String を関数に渡してもムーブします。呼び出し側がまだ使うなら、代わりに<b>参照</b>を渡します（次のレッスン）。', 3800]
    ])
  });

  /* ======================= 2. Borrowing and references ======================= */
  var B2 = { T0: 'sencha', T1: 'hojicha' };
  B2.FIRST = B2.T0.length + 1;                      // total_len(r1) + r2.len()
  B2.AFTER = B2.T0.length + B2.T1.length;           // total_len after add_tea
  B2.SLICE = B2.T1.slice(0, 4);
  K.check(B2.FIRST === 7 && B2.AFTER === 13 && B2.SLICE === 'hoji', 'borrowing-refs');
  var C2 = { code: {
    menu: 'menu: Vec<String>', r1: '&menu (r1)', r2: '&menu (r2)', r3: '&menu (r3)', w: '&mut menu',
    out1: '> ' + B2.FIRST, out2: '> ' + B2.SLICE + ' ' + B2.AFTER,
    err: 'error[E0502]: cannot borrow `menu` as mutable because it is also borrowed as immutable',
    readers: 'readers (&T)', writers: 'writers (&mut T)'
  } };
  var RULE2 = [[0, 0, ''], [2, 0, 'ok'], [0, 0, ''], [0, 1, 'ok'], [1, 1, 'bad'], [1, 1, 'bad'], [1, 0, 'ok'], [0, 0, ''], [0, 0, '']];
  var R2 = function (a, k) {
    K.vis(a, k, {
      'rs-c2-menu rs-c2-rule': 0, 'rs-c2-r1 rs-c2-w1': [1, 1], 'rs-c2-r2 rs-c2-w2': [1, 1], 'rs-c2-out': [2, 2],
      'rs-c2-i1': 3, 'rs-c2-w rs-c2-ww': [3, 4], 'rs-c2-r3 rs-c2-w3': [4, 4], 'rs-c2-err': [4, 4], 'rs-c2-why': [5, 5],
      'rs-c2-sl': [6, 6], 'rs-c2-out2': 7, 'rs-c2-moral': 8
    });
    var r = RULE2[k];
    a.text('rs-c2-frv', String(r[0]));
    a.text('rs-c2-fwv', String(r[1]));
    K.cls(a, 'rs-c2-fr rs-c2-fw', 'rs-badf', r[2] === 'bad');
    K.cls(a, 'rs-c2-fr rs-c2-fw', 'rs-goodf', r[2] === 'ok');
    a.text('rs-c2-st', r[2] === 'bad' ? '拒否: 読む人と書く人が同時にいる' : r[2] === 'ok' ? '許可' : '読む人は何人でも、または書く人 1 人');
    K.tone(a, 'rs-c2-rule', k === 5 || k === 8 ? 'purple' : 'gray');
    K.tone(a, 'rs-c2-w', k === 4 ? 'red' : 'amber');
    K.wtone(a, 'rs-c2-ww', k === 4 ? 'rs-bad' : 'rs-amber');
    K.cls(a, 'rs-c2-s', 'rs-hl', k === 6);
    K.tone(a, 'rs-c2-menu', k === 3 ? 'amber' : 'gray');
  };
  S.push({
    level: 'core', id: 'borrowing-refs', title: '借用と参照', pillar: '所有権', file: 'main.rs',
    tag: '参照を使うと、所有せずに値を使えます。ルールは<b>読む人は何人でも、書く人は 1 人</b>。両方が同時にいることはありません。',
    code: [
      'fn total_len(words: &Vec<String>) -> usize {',
      '    words.iter().map(|w| w.len()).sum()',
      '}',
      'fn add_tea(words: &mut Vec<String>) {',
      '    words.push(String::from("hojicha"));',
      '}',
      'fn main() {',
      '    let mut menu = vec![String::from("sencha")];',
      '    let r1 = &menu; let r2 = &menu;      // many readers',
      '    println!("{}", total_len(r1) + r2.len());   // 7',
      '    add_tea(&mut menu);                  // one writer',
      '    // let r3 = &menu; add_tea(&mut menu); r3.len();',
      '    //   E0502: cannot borrow `menu` as mutable',
      '    let first: &str = &menu[1][0..4];    // "hoji"',
      '    println!("{first} {}", total_len(&menu));   // hoji 13',
      '}'
    ].join('\n'),
    html: svg(wire('rs-c2-w1', 'M 356 76 C 310 76 310 172 274 176', { cls: 'rs-blue' }) + wire('rs-c2-w2', 'M 356 126 C 320 126 320 184 274 184', { cls: 'rs-blue' }) +
        wire('rs-c2-w3', 'M 356 76 C 310 76 310 172 274 176', { cls: 'rs-blue' }) + wire('rs-c2-ww', 'M 356 264 C 310 264 310 198 274 196', { cls: 'rs-amber' })) +
      K.box('rs-c2-menu', 40, 150, 230, K.hd(C2.code.menu) +
        '<div class="rs-cells"><span id="rs-c2-i0">"sencha"</span><span id="rs-c2-i1" class="hidden">"<i id="rs-c2-s" style="font-style:normal">hoji</i>cha"</span></div>') +
      K.chip('rs-c2-r1', 360, 60, K.esc(C2.code.r1), 'blue') + K.chip('rs-c2-r2', 360, 110, K.esc(C2.code.r2), 'blue') +
      K.chip('rs-c2-r3', 360, 60, K.esc(C2.code.r3), 'blue') + K.chip('rs-c2-w', 360, 250, K.esc(C2.code.w), 'amber') +
      K.box('rs-c2-rule', 560, 40, 220, '<div class="rs-hd">借用のルール</div>' +
        K.field('rs-c2-fr', K.esc(C2.code.readers), '0') + K.field('rs-c2-fw', K.esc(C2.code.writers), '0') + K.sub('', 'rs-c2-st')) +
      K.chip('rs-c2-out', 560, 200, K.esc(C2.code.out1), 'green') +
      K.chip('rs-c2-out2', 560, 200, K.esc(C2.code.out2), 'green') +
      K.err('rs-c2-err', 300, 306, 480, K.esc(C2.code.err)) +
      K.note('rs-c2-why', 40, 250, 290, 'データ競合には、同時の 2 つのアクセスと、そのうち 1 つの書き込みが必要です。このルールがそれを<b>コンパイル不可能</b>にします。', 'purple') +
      K.note('rs-c2-sl', 40, 250, 290, '<b>&str</b> スライス: String のバイト 0..4 のビュー。何もコピーされません。', 'amber') +
      K.moral('rs-c2-moral', '読む人は何人でも、書く人は 1 人。同時には両立しない'),
    steps: K.steps(R2, [
      [[6, 7], '<b>menu</b> はお茶が 1 つ入った Vec を所有しています。ほかのコードは所有権を取らずに使えます。つまり<b>借用</b>します。', 3400],
      [[8], '<b>&menu</b> は共有参照で、読み取り専用です。<b>読む人は同時に何人いても</b>かまいません。', 3600],
      [[0, 1, 9], 'total_len(r1) は 6、r2.len() は 1 なので、<b>7</b> と出力します。借用は最後に使われた所で終わるので、r1 と r2 はもう終わりです。', 4000, 'rs-c2-out'],
      [[3, 4, 10], '<b>&mut menu</b> は排他的な参照です。書く人は 1 人、読む人はゼロ。add_tea はこれを通して "hojicha" を追加します。', 3800, 'rs-c2-i1'],
      [[11, 12], '書き込み中に読む人を生かしておくと、コンパイラーが拒否します。<b>E0502</b> です。push は r3 が見ている間に Vec を移動させるかもしれません。', 4200, 'rs-c2-err'],
      [[11], 'この 1 つのルール、<b>読む人は何人でも、書く人は 1 人</b>が、データ競合とダングリングポインターをコンパイル時に防ぎます。', 3600, 'rs-c2-rule'],
      [[13], '<b>スライス</b>は値の一部を借用します。&menu[1][0..4] は "hoji" のビューで、コピーはありません。', 3600],
      [[14], '今度の長さは 6 + 7 なので、プログラムは <b>hoji 13</b> と出力します。', 3200, 'rs-c2-out2'],
      [[15], '参照は所有者より長生きせず、常にルールに従います。だから Rust にはヌルポインターも解放後使用もありません。', 3800]
    ])
  });

  /* ======================= 3. Enums and match ======================= */
  var E3 = { YEN: 4800, TRACK: 'JP-2231', OFF: 10 };
  var C3 = { code: {
    v: ['Pending', 'Paid { yen: u32 }', 'Shipped { yen, tracking }', 'Cancelled'],
    arms: ['Pending => "waiting"', 'Paid { yen } => "paid ¥{yen}"', 'Shipped { tracking, .. } => …', 'Cancelled => "cancelled"'],
    val1: 'Order::Paid { yen: ' + E3.YEN + ' }', val2: 'Order::Shipped { yen: ' + E3.YEN + ', tracking: "' + E3.TRACK + '" }',
    out1: '"paid ¥' + E3.YEN + '"', out2: '"on the way ' + E3.TRACK + '"',
    err: 'error[E0004]: non-exhaustive patterns: `&Order::Cancelled` not covered',
    opt: 'enum Option<T> { Some(T), None }', f1: 'find("SPRING")', f2: 'find("WINTER")', some: 'Some(' + E3.OFF + ')', none: 'None',
    iflet: 'if let Some(p) = find("SPRING")', out3: '> ' + E3.OFF + '% off'
  } };
  K.check(C3.code.out1 === '"paid ¥4800"', 'enums-match');
  var R3 = function (a, k) {
    var en = k <= 5;
    K.vis(a, k, {
      'rs-c3-v0 rs-c3-v1 rs-c3-v2 rs-c3-v3': function () { return en; },
      'rs-c3-a0 rs-c3-a1 rs-c3-a2 rs-c3-a3 rs-c3-x0 rs-c3-x1 rs-c3-x2 rs-c3-x3': function () { return k >= 2 && en; },
      'rs-c3-tok': [3, 4], 'rs-c3-out': [3, 4], 'rs-c3-err': [5, 5],
      'rs-c3-opt rs-c3-f1 rs-c3-f2 rs-c3-some rs-c3-none rs-c3-y1 rs-c3-y2 rs-c3-nn': 6, 'rs-c3-if rs-c3-out3': 7, 'rs-c3-moral': 8
    });
    K.tone(a, 'rs-c3-v1 rs-c3-v2', k === 1 ? 'purple' : 'gray');
    a.text('rs-c3-tok', K.esc(k === 4 ? C3.code.val2 : C3.code.val1));
    a.text('rs-c3-out', K.esc(k === 4 ? C3.code.out2 : C3.code.out1));
    var hit = k === 3 ? 1 : k === 4 ? 2 : -1;
    [0, 1, 2, 3].forEach(function (i) {
      K.tone(a, 'rs-c3-a' + i, i === hit ? 'green' : (k === 5 && i === 3) ? 'red' : 'blue');
      K.wtone(a, 'rs-c3-x' + i, i === hit ? 'rs-ok' : (k === 5 && i === 3) ? 'rs-bad' : '');
    });
    K.cls(a, 'rs-c3-a3', 'rs-strike', k === 5);
    K.tone(a, 'rs-c3-if', k === 7 ? 'green' : 'gray');
  };
  S.push({
    level: 'core', id: 'enums-match', title: 'enum、match、Option', pillar: '型', file: 'orders.rs',
    tag: '<b>enum</b> は値がとりうる状態をすべて並べ、<b>match</b> はそのすべてを扱わせます。Option が null の代わりになります。',
    code: [
      'enum Order {',
      '    Pending,',
      '    Paid { yen: u32 },',
      '    Shipped { yen: u32, tracking: String },',
      '    Cancelled,',
      '}',
      'fn label(o: &Order) -> String {',
      '    match o {',
      '        Order::Pending => "waiting".to_string(),',
      '        Order::Paid { yen } => format!("paid ¥{yen}"),',
      '        Order::Shipped { tracking, .. } => format!("on the way {tracking}"),',
      '        Order::Cancelled => "cancelled".to_string(),',
      '    }',
      '}',
      'fn find(code: &str) -> Option<u32> {      // % off',
      '    if code == "SPRING" { Some(10) } else { None }',
      '}',
      'fn main() {',
      '    if let Some(p) = find("SPRING") { println!("{p}% off"); }',
      '    println!("{}", label(&Order::Paid { yen: 4800 }));',
      '}'
    ].join('\n'),
    html: svg([0, 1, 2, 3].map(function (i) { return wire('rs-c3-x' + i, 'M 282 ' + (61 + i * 56) + ' L 466 ' + (61 + i * 56)); }).join('') +
        wire('rs-c3-y1', 'M 172 143 L 296 143', { cls: 'rs-ok' }) + wire('rs-c3-y2', 'M 172 203 L 296 203')) +
      C3.code.v.map(function (v, i) { return K.box('rs-c3-v' + i, 30, 40 + i * 56, 250, K.code(v)); }).join('') +
      C3.code.arms.map(function (v, i) { return K.box('rs-c3-a' + i, 470, 40 + i * 56, 300, K.code(v), 'blue'); }).join('') +
      K.chip('rs-c3-tok', 30, 290, '', 'purple') + K.chip('rs-c3-out', 470, 290, '', 'green') +
      K.err('rs-c3-err', 30, 286, 520, K.esc(C3.code.err)) +
      K.box('rs-c3-opt', 30, 40, 360, K.code(C3.code.opt), 'purple') +
      K.chip('rs-c3-f1', 30, 130, K.esc(C3.code.f1), 'gray') + K.chip('rs-c3-some', 300, 130, K.esc(C3.code.some), 'green') +
      K.chip('rs-c3-f2', 30, 190, K.esc(C3.code.f2), 'gray') + K.chip('rs-c3-none', 300, 190, K.esc(C3.code.none), 'gray') +
      K.note('rs-c3-nn', 430, 40, 340, 'Rust に null はありません。ないかもしれない値は <b>Option</b> 型で、使う前に None を扱う必要があります。', 'purple') +
      K.box('rs-c3-if', 430, 150, 340, K.code(C3.code.iflet) + K.sub('Some のときだけ実行され、"10% off" と出力します')) +
      K.chip('rs-c3-out3', 430, 250, K.esc(C3.code.out3), 'green') +
      K.moral('rs-c3-moral', '状態は enum で表し、match ですべてを扱う'),
    steps: K.steps(R3, [
      [[0, 1, 2, 3, 4, 5], '<b>enum</b> は値がとりうる状態をすべて並べます。注文はこの 4 つのどれか 1 つで、それ以外にはなりません。', 3600],
      [[2, 3], 'バリアントは<b>データを持てます</b>。Paid は金額を、Shipped はさらに追跡番号を持ちます。各状態は必要なものだけを持ちます。', 3800],
      [[6, 7], '<b>match</b> は値を各アームと順に比べ、パターンが合った最初のアームを実行します。', 3400],
      [[9, 19], 'Paid { yen: 4800 } は 2 番目のアームに合います。パターンは yen を<b>取り出す</b>ので、ラベルは "paid ¥4800" です。', 3800, 'rs-c3-out'],
      [[10], 'Shipped は 3 番目のアームに合います。<b>..</b> はこのアームで不要なフィールドを読み飛ばします。', 3400, 'rs-c3-out'],
      [[11], 'Cancelled のアームを消すとビルドが失敗します。<b>E0004, non-exhaustive patterns</b> です。あとで状態を増やすと、更新が必要な match をコンパイラーがすべて挙げます。', 4400, 'rs-c3-err'],
      [[14, 15], 'Rust に null はありません。ないかもしれない値は <b>Option</b> で、Some(value) か None です。', 3600],
      [[18], '<b>if let</b> は気になるケースだけを扱います。ブロックは find が Some を返したときだけ実行されます。', 3600, 'rs-c3-out3'],
      [[7], 'enum と match によって、「すべてのケースを扱った？」がコードレビューの質問からコンパイル時のチェックに変わります。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ownership-moves': {
      facts: [['所有者', '値に責任を持つ変数。スコープを抜けると値はドロップされる'],
        ['ムーブ', 'Copy でない値を代入・受け渡しすると所有権が移り、元の名前は使えなくなる'],
        ['Copy', 'スタックだけで完結する小さな型（整数、bool、char、f64、Copy 型のタプル）はムーブではなく複製される'],
        ['Clone', '明示的で、高くつくこともあるディープコピー: .clone()'],
        ['Drop', 'スコープの終わりに自動で走る後片付け。宣言と逆の順番']],
      pitfalls: ['コンパイラーを黙らせるためにあちこちで .clone() すること。動きますが、借用で済むデータまでコピーします。',
        'let b = a; が int のように String をコピーすると思うこと。',
        'String を関数に渡したあと、呼び出し側でもう一度使おうとすること。'],
      uses: ['ガベージコレクターなしのメモリ安全性。Rust が組み込み機器、ゲームエンジン、低レイテンシーのサービスに向く理由です。',
        'メモリ以外のリソース（ファイル、ソケット、ロック）も、所有者が終わると Drop で閉じられます。'],
      interview: [{ q: 'Rust のムーブ、コピー、クローンの違いは何ですか？', a: 'ムーブは所有権を移し、元の束縛を無効にします（String、Vec）。コピーは i32 のような Copy 型のビットを暗黙に複製します。クローンは明示的に頼むディープコピーで、メモリ確保が起きることがあります。' },
        { q: 'Rust はガベージコレクターなしでどうやってメモリを解放しますか？', a: 'どの値にも所有者は 1 人です。所有者がスコープを抜けるとコンパイラーが drop を挿入するので、メモリはコンパイル時に分かる地点で解放されます。' }]
    },
    'borrowing-refs': {
      facts: [['&T', '共有参照: 読み取り専用、同時にいくつでも'],
        ['&mut T', '排他参照: 読み書きでき、同時に 1 つだけ。共有参照とも並存しない'],
        ['借用チェッカー', '借用ルールを強制するコンパイラーの処理'],
        ['非レキシカルライフタイム（NLL）', '借用は閉じかっこではなく、最後に使われた所で終わる'],
        ['スライス（&str、&[T]）', 'String や配列の一部を借用したビュー']],
      pitfalls: ['Vec の要素への参照を持ったまま push すること（push で再確保されることがある）。',
        '読むだけのメソッドで &mut self を取ること。理由もなくほかの読み手を締め出します。',
        'マルチバイト文字（たとえば日本語）の途中のバイト位置で String をスライスすること。実行時にパニックします。'],
      uses: ['関数は &str や &[T] を受け取るので、呼び出し側は所有権を保ったまま、いろいろな入力を渡せます。',
        '同じルールのおかげで、コンパイラーはマルチスレッドのコードにデータ競合がないことを証明できます。'],
      interview: [{ q: '借用のルールを説明してください。', a: 'どの時点でも、共有参照（&T）をいくつでも持つか、可変参照（&mut T）をちょうど 1 つ持つかのどちらかです。そしてどの参照も、使われている間ずっと有効でなければなりません。' },
        { q: 'Vec の要素への参照が生きている間の push を、Rust が拒否するのはなぜですか？', a: 'push はバッファを再確保して要素を移動させるかもしれず、参照が解放済みのメモリを指すことになります。借用チェッカーは共有と可変の借用が重なるのを見て拒否します。' }]
    },
    'enums-match': {
      facts: [['enum', 'いくつかのバリアントのうちちょうど 1 つになる型。各バリアントは自分のデータを持てる'],
        ['match', 'パターンで分岐する。すべての可能性を網羅する必要がある'],
        ['Option<T>', 'Some(T) か None: null に代わる型安全な仕組み'],
        ['if let', '1 つのパターンだけを照合し、残りは無視する'],
        ['_ と ..', 'ワイルドカードパターンと「残りのフィールドは無視」']],
      pitfalls: ['何でも受ける _ アームは新しいバリアントを隠し、更新すべき所をコンパイラーが教えられなくなります。',
        'None を扱わずに Option に .unwrap() を呼ぶこと。',
        '1 つの enum の代わりに、ありえない組み合わせを許す bool フラグ（is_paid、is_shipped）を複数使うこと。'],
      uses: ['注文、支払い、接続の状態を、ありえない状態が書けないようにモデル化する。',
        'パーサーやプロトコルのメッセージ: メッセージの種類ごとに enum のバリアントを 1 つ。'],
      interview: [{ q: 'Option<T> が null より安全なのはなぜですか？', a: '値がないかもしれないことを型が示し、None を先に扱わないと中の T を使えません。値がないことはクラッシュではなくコンパイル時の問題になります。' },
        { q: 'match における「網羅的」とはどういう意味ですか？', a: 'とりうるすべての値を、どれかのアームがカバーしなければなりません。新しいバリアントが増えると、それを扱わない match はすべてコンパイルできなくなります。' }]
    }
  });
})();
