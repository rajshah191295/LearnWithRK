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
    a.text('rs-c1-h1s', k >= 7 ? 'freed at the closing brace' : k >= 1 ? 'owned by b' : 'owned by a');
    a.text('rs-c1-h2s', k >= 7 ? 'freed at the closing brace' : 'owned by c (its own copy)');
    K.tone(a, 'rs-c1-h1 rs-c1-h2', k >= 7 ? 'red' : 'amber');
    K.cls(a, 'rs-c1-h1 rs-c1-h2', 'rs-gone', k >= 7);
    K.tone(a, 'rs-c1-b', k === 1 ? 'blue' : 'gray');
  };
  S.push({
    level: 'core', id: 'ownership-moves', title: 'Ownership and Moves', pillar: 'Ownership', file: 'main.rs',
    tag: 'Every value in Rust has <b>one owner</b>. Assigning it <b>moves</b> ownership, and the value is freed when its owner goes out of scope.',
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
      K.lbl('rs-c1-ls', 20, 18, 'Stack · main()') + K.lbl('rs-c1-lh', 470, 18, 'Heap') +
      K.box('rs-c1-a', 20, 44, 260, K.hd(C1.code.a) + K.cells(C1.code.cells)) +
      K.chip('rs-c1-mv', 200, 50, 'moved', 'red') +
      K.box('rs-c1-b', 20, 132, 260, K.hd(C1.code.b) + K.cells(C1.code.cells)) +
      K.box('rs-c1-c', 20, 220, 260, K.hd(C1.code.c) + K.cells(C1.code.cells)) +
      K.box('rs-c1-h1', 470, 62, 230, K.code(C1.code.heap) + K.sub('', 'rs-c1-h1s'), 'amber') +
      K.box('rs-c1-h2', 470, 232, 230, K.code(C1.code.heap) + K.sub('', 'rs-c1-h2s'), 'amber') +
      K.chip('rs-c1-n', 20, 312, K.esc(C1.code.n), 'blue') + K.chip('rs-c1-m', 118, 312, K.esc(C1.code.m), 'blue') +
      K.note('rs-c1-cp', 216, 306, 230, '<b>i32 is Copy</b>: the bits are duplicated, both stay usable.', 'blue') +
      K.err('rs-c1-err', 470, 310, 310, K.esc(C1.code.err) + K.sub(K.esc(C1.code.errAt))) +
      K.note('rs-c1-why', 470, 310, 310, 'If a and b both owned the text, both would free it: a <b>double free</b>. One owner, one free.', 'red') +
      K.chip('rs-c1-out', 470, 318, K.esc(C1.code.out), 'green') +
      K.chip('rs-c1-drop', 470, 318, K.esc(C1.code.drop), 'red') +
      K.note('rs-c1-take', 470, 306, 310, '<b>take(b)</b> would move b into the function. After the call, b cannot be used.', 'purple') +
      K.moral('rs-c1-moral', 'One owner per value: when the owner goes, the value goes'),
    steps: K.steps(R1, [
      [[1, 2], 'Each value has exactly <b>one owner</b>. <b>a</b> lives on the stack (pointer, length, capacity); the text "matcha" lives on the <b>heap</b>.', 3800],
      [[3], '<b>let b = a</b> does not copy the text. It <b>moves</b> ownership: b gets the pointer, and a is no longer valid.', 3800, 'rs-c1-b'],
      [[4], 'Use a after the move and the compiler stops you: <b>E0382, borrow of moved value</b>. The bug never reaches run time.', 3800, 'rs-c1-err'],
      [[3], 'Why so strict? If a and b both owned the heap text, both would free it at the end. One owner means exactly <b>one free</b>.', 3800],
      [[5], 'Need two independent copies? Ask for one with <b>.clone()</b>. It copies the heap data, so it costs time and memory.', 3600, 'rs-c1-h2'],
      [[6, 7], 'Small fixed-size values like <b>i32</b>, bool and char are <b>Copy</b>: assignment duplicates the bits, and both stay usable.', 3600],
      [[8], 'b, c, n and m are all valid here, so the program prints <b>matcha matcha 5 5</b>.', 3200, 'rs-c1-out'],
      [[9], 'At the closing brace each owner is <b>dropped</b> in reverse order and its heap memory freed. No garbage collector, no manual free.', 4000],
      [[11], 'Passing a String to a function moves it too. When the caller still needs it, pass a <b>reference</b> instead (next lesson).', 3800]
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
    a.text('rs-c2-st', r[2] === 'bad' ? 'Rejected: a reader and a writer at once' : r[2] === 'ok' ? 'Allowed' : 'Many readers OR one writer');
    K.tone(a, 'rs-c2-rule', k === 5 || k === 8 ? 'purple' : 'gray');
    K.tone(a, 'rs-c2-w', k === 4 ? 'red' : 'amber');
    K.wtone(a, 'rs-c2-ww', k === 4 ? 'rs-bad' : 'rs-amber');
    K.cls(a, 'rs-c2-s', 'rs-hl', k === 6);
    K.tone(a, 'rs-c2-menu', k === 3 ? 'amber' : 'gray');
  };
  S.push({
    level: 'core', id: 'borrowing-refs', title: 'Borrowing and References', pillar: 'Ownership', file: 'main.rs',
    tag: 'A reference lets code use a value without owning it. The rule: <b>many readers or one writer</b>, never both at the same time.',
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
      K.box('rs-c2-rule', 560, 40, 220, '<div class="rs-hd">The borrow rule</div>' +
        K.field('rs-c2-fr', K.esc(C2.code.readers), '0') + K.field('rs-c2-fw', K.esc(C2.code.writers), '0') + K.sub('', 'rs-c2-st')) +
      K.chip('rs-c2-out', 560, 200, K.esc(C2.code.out1), 'green') +
      K.chip('rs-c2-out2', 560, 200, K.esc(C2.code.out2), 'green') +
      K.err('rs-c2-err', 300, 306, 480, K.esc(C2.code.err)) +
      K.note('rs-c2-why', 40, 250, 290, 'A data race needs two accesses at once, one of them a write. This rule makes it <b>impossible to compile</b>.', 'purple') +
      K.note('rs-c2-sl', 40, 250, 290, '<b>&str</b> slice: a view of bytes 0..4 of the String. Nothing is copied.', 'amber') +
      K.moral('rs-c2-moral', 'Many readers or one writer, never both at once'),
    steps: K.steps(R2, [
      [[6, 7], '<b>menu</b> owns a Vec with one tea in it. Other code can use it without taking ownership: it <b>borrows</b> it.', 3400],
      [[8], '<b>&menu</b> is a shared reference: read-only. You can have <b>as many readers as you like</b> at the same time.', 3600],
      [[0, 1, 9], 'total_len(r1) is 6 and r2.len() is 1, so it prints <b>7</b>. A borrow ends at its last use, so r1 and r2 are done now.', 4000, 'rs-c2-out'],
      [[3, 4, 10], '<b>&mut menu</b> is an exclusive reference: one writer and no readers. add_tea pushes "hojicha" through it.', 3800, 'rs-c2-i1'],
      [[11, 12], 'Keep a reader alive while you write, and the compiler refuses: <b>E0502</b>. The push could move the Vec while r3 still looks at it.', 4200, 'rs-c2-err'],
      [[11], 'This one rule, <b>many readers or one writer</b>, rules out data races and dangling pointers at compile time.', 3600, 'rs-c2-rule'],
      [[13], 'A <b>slice</b> borrows part of a value: &menu[1][0..4] is a view of "hoji", with no copy.', 3600],
      [[14], 'Now the lengths are 6 + 7, so the program prints <b>hoji 13</b>.', 3200, 'rs-c2-out2'],
      [[15], 'References never outlive their owner and always follow the rule, so Rust has no null pointers and no use-after-free.', 3800]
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
    level: 'core', id: 'enums-match', title: 'Enums, match and Option', pillar: 'Types', file: 'orders.rs',
    tag: 'An <b>enum</b> lists every state a value can be in, and <b>match</b> makes you handle each one. Option replaces null.',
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
      K.note('rs-c3-nn', 430, 40, 340, 'No null in Rust. A value that may be missing has type <b>Option</b>, and you must handle None before you use it.', 'purple') +
      K.box('rs-c3-if', 430, 150, 340, K.code(C3.code.iflet) + K.sub('runs only for Some, so it prints "10% off"')) +
      K.chip('rs-c3-out3', 430, 250, K.esc(C3.code.out3), 'green') +
      K.moral('rs-c3-moral', 'Model states as an enum; match makes you handle every one'),
    steps: K.steps(R3, [
      [[0, 1, 2, 3, 4, 5], 'An <b>enum</b> lists every state a value can be in. An order is exactly one of these four, never anything else.', 3600],
      [[2, 3], 'Variants can <b>carry data</b>: Paid has an amount, Shipped also has a tracking number. Each state holds only what it needs.', 3800],
      [[6, 7], '<b>match</b> checks the value against each arm in turn and runs the first one whose pattern fits.', 3400],
      [[9, 19], 'Paid { yen: 4800 } fits the second arm. The pattern also <b>pulls out</b> yen, so the label is "paid ¥4800".', 3800, 'rs-c3-out'],
      [[10], 'Shipped fits the third arm. <b>..</b> skips the fields this arm does not need.', 3400, 'rs-c3-out'],
      [[11], 'Delete the Cancelled arm and the build fails: <b>E0004, non-exhaustive patterns</b>. Add a new state later and the compiler lists every match to update.', 4400, 'rs-c3-err'],
      [[14, 15], 'Rust has no null. A value that may be missing is an <b>Option</b>: Some(value) or None.', 3600],
      [[18], '<b>if let</b> handles just the case you care about. The block only runs when find returns Some.', 3600, 'rs-c3-out3'],
      [[7], 'Enums plus match turn "did we handle every case?" from a code review question into a compile check.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ownership-moves': {
      facts: [['Owner', 'The variable responsible for a value; when it goes out of scope, the value is dropped'],
        ['Move', 'Assigning or passing a non-Copy value transfers ownership; the old name becomes unusable'],
        ['Copy', 'Small stack-only types (integers, bool, char, f64, tuples of Copy types) are duplicated instead of moved'],
        ['Clone', 'An explicit, possibly expensive deep copy: .clone()'],
        ['Drop', 'Cleanup that runs automatically at the end of scope, in reverse order of declaration']],
      pitfalls: ['Adding .clone() everywhere to silence the compiler: it works, but copies data you could have borrowed.',
        'Expecting let b = a; to copy a String like it would copy an int.',
        'Passing a String into a function and then trying to use it again in the caller.'],
      uses: ['Memory safety without a garbage collector: why Rust fits embedded devices, game engines and low-latency services.',
        'Resources beyond memory (files, sockets, locks) are closed by Drop when their owner ends.'],
      interview: [{ q: 'What is the difference between a move, a copy and a clone in Rust?', a: 'A move transfers ownership and invalidates the old binding (String, Vec). A copy duplicates bits implicitly for Copy types like i32. A clone is an explicit deep copy you ask for, which may allocate.' },
        { q: 'How does Rust free memory without a garbage collector?', a: 'Each value has one owner. When the owner goes out of scope, the compiler inserts a drop, so memory is freed at a point known at compile time.' }]
    },
    'borrowing-refs': {
      facts: [['&T', 'Shared reference: read-only, any number at once'],
        ['&mut T', 'Exclusive reference: read and write, only one at a time and no shared ones alongside'],
        ['Borrow checker', 'The compiler pass that enforces the borrowing rules'],
        ['Non-lexical lifetimes', 'A borrow ends at its last use, not at the closing brace'],
        ['Slice (&str, &[T])', 'A borrowed view of part of a String or array']],
      pitfalls: ['Holding a reference into a Vec while pushing to it (the push may reallocate).',
        'Taking &mut self in a method that only reads: it blocks other readers for no reason.',
        'Slicing a String at a byte index inside a multi-byte character (for example Japanese text) panics at run time.'],
      uses: ['Functions take &str or &[T] so callers keep ownership and can pass many kinds of input.',
        'The same rule lets the compiler prove multithreaded code free of data races.'],
      interview: [{ q: 'State the borrowing rules.', a: 'At any time you can have either any number of shared references (&T) or exactly one mutable reference (&mut T), and every reference must be valid for as long as it is used.' },
        { q: 'Why does Rust reject pushing to a Vec while a reference to one of its items is alive?', a: 'The push may reallocate the buffer and move the items, leaving the reference pointing at freed memory. The borrow checker sees a shared and a mutable borrow overlapping and refuses.' }]
    },
    'enums-match': {
      facts: [['enum', 'A type that is exactly one of several variants, each with its own data'],
        ['match', 'Branches on a value by pattern; must cover every possibility'],
        ['Option<T>', 'Some(T) or None: the type-safe replacement for null'],
        ['if let', 'Matches one pattern and ignores the rest'],
        ['_ and ..', 'Wildcard pattern and "ignore the remaining fields"']],
      pitfalls: ['A catch-all _ arm hides new variants: the compiler can no longer tell you what to update.',
        'Calling .unwrap() on an Option instead of handling None.',
        'Using several bool flags (is_paid, is_shipped) that allow impossible combinations instead of one enum.'],
      uses: ['Order, payment and connection states modelled so that impossible states cannot be written.',
        'Parsers and protocol messages: one enum variant per message type.'],
      interview: [{ q: 'Why is Option<T> safer than null?', a: 'The type says the value may be missing, and you cannot use the inner T without handling None first, so a missing value is a compile-time concern instead of a crash.' },
        { q: 'What does "exhaustive" mean for match?', a: 'Every possible value must be covered by some arm. If a new variant is added, every match that does not handle it fails to compile.' }]
    }
  });
})();
