/* Rust Basics track: Intermediate lessons (level 'mid'). Uses the stage kit window.RSK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Each lesson has one render function R(a, k) that paints the complete picture of step k.
 * Code shown on stage lives under a `code` key, so it stays in English in Japanese.
 * Every class and id starts with rs- (CSS: intermediate.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var K = window.RSK, svg = K.svg, wire = K.wire;
  var S = [];

  /* ======================= 4. Result and the ? operator ======================= */
  var M1 = { PRICE: 450, QTY: 3, FALLBACK: 1 };
  M1.TOTAL = M1.PRICE * M1.QTY;
  K.check(M1.TOTAL === 1350, 'result-errors');
  var CM1 = { code: {
    ok: 'Ok(T)', er: 'Err(E)',
    in1: 'line_total("450", "3")', in2: 'line_total("450", "three")',
    out: 'Ok(' + M1.TOTAL + ')', err: 'Err(ParseIntError { kind: InvalidDigit })',
    unw: 'parse_qty("x").unwrap_or(1)', unwOut: '→ ' + M1.FALLBACK,
    panic: "thread 'main' panicked at src/main.rs:\ncalled `Result::unwrap()` on an `Err` value: ParseIntError { kind: InvalidDigit }",
    t: ['?', 'unwrap_or / match', 'expect("why")']
  } };
  var ST1 = ['価格を解析', '数量を解析', 'p × q'];
  var RM1 = function (a, k) {
    var rail = k >= 1 && k <= 6;
    K.vis(a, k, {
      'rs-m1-ok rs-m1-er': function () { return k <= 6; },
      'rs-m1-s0 rs-m1-s1 rs-m1-s2 rs-m1-okl': function () { return rail; },
      'rs-m1-in': function () { return k >= 2 && k <= 6; },
      'rs-m1-out': [2, 2], 'rs-m1-erl rs-m1-eout': function () { return k >= 3 && k <= 6; },
      'rs-m1-q': [4, 4], 'rs-m1-unw': [5, 6], 'rs-m1-pan': [6, 6], 'rs-m1-tab': 7, 'rs-m1-moral': 8
    });
    a.text('rs-m1-in', K.esc(k >= 3 ? CM1.code.in2 : CM1.code.in1));
    K.tone(a, 'rs-m1-s0', k >= 2 ? 'green' : 'gray');
    K.tone(a, 'rs-m1-s1', k === 2 ? 'green' : k >= 3 ? 'red' : 'gray');
    K.tone(a, 'rs-m1-s2', k === 2 ? 'green' : 'gray');
    K.cls(a, 'rs-m1-s2', 'rs-gone', k >= 3 && k <= 6);
    K.tone(a, 'rs-m1-ok', k === 2 ? 'green' : 'gray');
    K.tone(a, 'rs-m1-er', k >= 3 ? 'red' : 'gray');
    K.cls(a, 'rs-m1-tq', 'rs-hot', k === 7);
  };
  S.push({
    level: 'mid', id: 'result-errors', title: 'Result と ? 演算子', pillar: 'エラー', file: 'order.rs',
    tag: 'Rust に例外はありません。失敗しうる関数は <b>Result</b> を返し、<b>?</b> の 1 文字でエラーを呼び出し元へ渡します。',
    code: [
      '// enum Result<T, E> { Ok(T), Err(E) }',
      'use std::num::ParseIntError;',
      'type R<T> = Result<T, ParseIntError>;',
      '',
      'fn parse_qty(s: &str) -> R<u32> {',
      '    s.trim().parse::<u32>()',
      '}',
      'fn line_total(price: &str, qty: &str) -> R<u32> {',
      '    let p = price.trim().parse::<u32>()?;',
      '    let q = parse_qty(qty)?;   // Err? return it',
      '    Ok(p * q)',
      '}',
      'fn main() {',
      '    println!("{:?}", line_total("450", "3"));',
      '    println!("{:?}", line_total("450", "three"));',
      '    let n = parse_qty("x").unwrap_or(1);  // 1',
      '    let m = parse_qty("x").unwrap();  // panics!',
      '}'
    ].join('\n'),
    html: svg(wire('rs-m1-okl', 'M 30 186 L 676 186', { cls: 'rs-ok', marker: 'none' }) +
        wire('rs-m1-erl', 'M 355 212 L 355 262 L 436 262', { cls: 'rs-bad' })) +
      K.box('rs-m1-ok', 30, 24, 220, K.hd(CM1.code.ok) + K.sub('欲しかった値')) +
      K.box('rs-m1-er', 270, 24, 220, K.hd(CM1.code.er) + K.sub('何が悪かったか（データとして）')) +
      K.chip('rs-m1-in', 520, 40, '', 'purple') +
      ST1.map(function (t, i) { return K.box('rs-m1-s' + i, 60 + i * 220, 162, 150, '<div class="rs-hd" style="text-align:center">' + K.esc(t) + '</div>'); }).join('') +
      K.chip('rs-m1-out', 680, 172, K.esc(CM1.code.out), 'green') +
      K.chip('rs-m1-eout', 440, 248, K.esc(CM1.code.err), 'red') +
      K.note('rs-m1-q', 30, 300, 420, 'Err に <b>?</b>: この関数からすぐにエラーを返す。Ok なら値を取り出して続ける。', 'purple') +
      K.box('rs-m1-unw', 30, 300, 330, K.code(CM1.code.unw) + K.sub('1 になる: 安全なデフォルト'), 'green') +
      K.err('rs-m1-pan', 380, 296, 400, K.esc(CM1.code.panic)) +
      K.box('rs-m1-tab', 110, 60, 580, '<div class="rs-hd">どれを、いつ使う？</div>' +
        K.field('rs-m1-tq', K.esc(CM1.code.t[0]), '上へ渡す: 呼び出し元が決める') +
        K.field('rs-m1-th', K.esc(CM1.code.t[1]), 'ここで扱う: フォールバックを使う') +
        K.field('rs-m1-te', K.esc(CM1.code.t[2]), '失敗がバグであるときだけ'), 'blue') +
      K.moral('rs-m1-moral', 'エラーは値: ? で上へ渡し、端で決める'),
    steps: K.steps(RM1, [
      [[0, 2], '失敗しうる関数は <b>Result</b> を返します。成功なら Ok(value)、失敗なら Err(error)。呼び出し側は、どちらを受け取ったかを無視できません。', 3800],
      [[7, 8, 9, 10], 'line_total には 3 つの駅があります。価格を解析し、数量を解析し、掛け算します。解析はそれぞれ Result を返します。', 3400],
      [[13], '"450" と "3" はどちらも解析できるので、すべての駅で Ok の線路のまま進みます。<b>Ok(1350)</b> です。', 3400, 'rs-m1-out'],
      [[14, 9], '"three" は数字ではないので、parse_qty は 2 番目の駅で <b>Err</b> を返します。', 3400, 'rs-m1-eout'],
      [[9], '<b>?</b> 演算子: Err ならすぐに関数から返し、Ok なら値を取り出して進みます。掛け算は実行されません。', 4200, 'rs-m1-q'],
      [[15], 'プログラムの端で、エラーが何を意味するかを決めます。<b>unwrap_or(1)</b> は不正な数量を安全なデフォルトに変えます。', 3600, 'rs-m1-unw'],
      [[16], 'Err に <b>unwrap()</b> すると<b>パニック</b>します。スレッドがメッセージを出して止まります。ちょっとしたテストなら問題なく、サーバーなら障害です。', 3800, 'rs-m1-pan'],
      [[8, 9], '目安: エラーは <b>?</b> で上へ渡し、対処できる場所で扱い、<b>expect</b> はバグにあたるケースだけに使います。', 4000],
      [[10], 'エラーはふつうの値なので、何が失敗しうるかをシグネチャがすべての呼び出し元に正確に伝えます。', 3600]
    ])
  });

  /* ======================= 5. Traits and generics ======================= */
  var M2 = { RATE: 12, TEA: [100, 50], MUG: 1500 };
  M2.GEN = M2.TEA.reduce(function (s, g) { return s + g * M2.RATE; }, 0);
  M2.DYN = M2.TEA[0] * M2.RATE + M2.MUG;
  K.check(M2.GEN === 1800 && M2.DYN === 2700, 'traits-generics');
  var CM2 = { code: {
    tr: 'trait Priced', req: 'fn yen(&self) -> u32', def: 'fn label(&self) → "¥…"',
    tea: 'struct Tea { grams }', teaR: 'yen = grams × ' + M2.RATE, mug: 'struct Mug { yen }', mugR: 'yen = self.yen',
    gen: 'fn total<T: Priced>(items: &[T])', dyn: 'fn cart_total(&[Box<dyn Priced>])',
    in1: '[Tea{100}, Tea{50}]', in2: '[Tea{100}, Mug{1500}]', out1: '= ' + M2.GEN, out2: '= ' + M2.DYN,
    mono: 'total::<Tea>', err: 'error[E0277]: the trait bound `String: Priced` is not satisfied',
    implT: 'impl Priced for Tea', implM: 'impl Priced for Mug', in3: '["tea".to_string()]'
  } };
  var RM2 = function (a, k) {
    var dyn = k >= 6;
    K.vis(a, k, {
      'rs-m2-tr': 0, 'rs-m2-def': 1, 'rs-m2-tea rs-m2-mug rs-m2-wt rs-m2-wm': 2,
      'rs-m2-gen': function () { return k >= 3 && !dyn; }, 'rs-m2-dyn': 6,
      'rs-m2-in rs-m2-wi rs-m2-wo': 3, 'rs-m2-out': function () { return k === 3 || k === 4 || k >= 7; },
      'rs-m2-mono rs-m2-mn': [4, 4], 'rs-m2-err': [5, 5], 'rs-m2-vt': 6, 'rs-m2-moral': 8
    });
    a.text('rs-m2-in', K.esc(dyn ? CM2.code.in2 : CM2.code.in1));
    a.text('rs-m2-out', K.esc(dyn ? CM2.code.out2 : CM2.code.out1));
    K.tone(a, 'rs-m2-out', k === 5 ? 'gray' : 'green');
    K.wtone(a, 'rs-m2-wi rs-m2-wo', k === 5 ? 'rs-bad' : 'rs-ok');
    K.tone(a, 'rs-m2-in', k === 5 ? 'red' : 'purple');
    if (k === 5) a.text('rs-m2-in', K.esc(CM2.code.in3));
    K.tone(a, 'rs-m2-mug', k >= 3 && k <= 5 ? 'gray' : 'blue');
    K.cls(a, 'rs-m2-mug', 'rs-gone', k >= 3 && k <= 5);
  };
  S.push({
    level: 'mid', id: 'traits-generics', title: 'トレイトとジェネリクス', pillar: '抽象化', file: 'pricing.rs',
    tag: '<b>トレイト</b>は型ができることを表します。<b>ジェネリクス</b>と<b>トレイトオブジェクト</b>を使うと、1 つの関数が多くの型で動き、コンパイル時にチェックされます。',
    code: [
      'trait Priced {',
      '    fn yen(&self) -> u32;',
      '    fn label(&self) -> String {   // default',
      '        format!("¥{}", self.yen())',
      '    }',
      '}',
      'struct Tea { grams: u32 }',
      'struct Mug { yen: u32 }',
      'impl Priced for Tea {',
      '    fn yen(&self) -> u32 { self.grams * 12 }',
      '}',
      'impl Priced for Mug {',
      '    fn yen(&self) -> u32 { self.yen }',
      '}',
      'fn total<T: Priced>(items: &[T]) -> u32 {',
      '    items.iter().map(|i| i.yen()).sum()',
      '}',
      '// total(&[Tea { grams: 100 },',
      '//         Tea { grams: 50 }]) == 1800',
      '// total(&["tea".to_string()]);  // E0277',
      'fn cart_total(items: &[Box<dyn Priced>]) -> u32 {',
      '    items.iter().map(|i| i.yen()).sum()',
      '}',
      '// cart_total(&[Box::new(Tea { grams: 100 }),',
      '//   Box::new(Mug { yen: 1500 })]) == 2700'
    ].join('\n'),
    html: svg(wire('rs-m2-wt', 'M 150 158 C 150 128 280 132 300 116', { cls: 'rs-blue' }) + wire('rs-m2-wm', 'M 650 158 C 650 128 520 132 500 116', { cls: 'rs-blue' }) +
        wire('rs-m2-wi', 'M 214 282 L 246 282', { cls: 'rs-ok' }) + wire('rs-m2-wo', 'M 552 282 L 584 282', { cls: 'rs-ok' })) +
      K.box('rs-m2-tr', 270, 20, 260, K.hd(CM2.code.tr) + K.code(CM2.code.req) + '<div id="rs-m2-def" class="rs-sub hidden">' + K.esc(CM2.code.def) + ' (デフォルト)</div>', 'purple') +
      K.box('rs-m2-tea', 40, 160, 220, K.hd(CM2.code.tea) + K.code(CM2.code.teaR) + K.sub(K.esc(CM2.code.implT)), 'blue') +
      K.box('rs-m2-mug', 540, 160, 220, K.hd(CM2.code.mug) + K.code(CM2.code.mugR) + K.sub(K.esc(CM2.code.implM)), 'blue') +
      K.chip('rs-m2-in', 40, 268, '', 'purple') +
      K.box('rs-m2-gen', 250, 258, 300, K.code(CM2.code.gen), 'blue') +
      K.box('rs-m2-dyn', 250, 258, 300, K.code(CM2.code.dyn), 'amber') +
      K.chip('rs-m2-out', 590, 268, '', 'green') +
      K.chip('rs-m2-mono', 40, 330, K.esc(CM2.code.mono), 'blue') +
      K.note('rs-m2-mn', 200, 322, 560, '使う型ごとに total のコピーが 1 つ: <b>静的ディスパッチ</b>で、実行時の検索はありません。', 'blue') +
      K.err('rs-m2-err', 40, 326, 720, K.esc(CM2.code.err)) +
      K.note('rs-m2-vt', 40, 322, 720, '<b>Box&lt;dyn Priced&gt;</b> はポインターを 2 つ持ちます。データへのポインターと <b>vtable</b> へのポインターです。正しい yen() は実行時に見つけます。', 'amber') +
      K.moral('rs-m2-moral', 'トレイトは型ができることを表し、ジェネリクスと dyn で 1 つの関数を使い回す'),
    steps: K.steps(RM2, [
      [[0, 1], '<b>トレイト</b>は契約です。Priced を実装する型は <b>yen(&self) -> u32</b> を提供しなければなりません。', 3400],
      [[2, 3, 4], 'トレイトには<b>デフォルトメソッド</b>を持たせられます。label() は yen() を使って 1 回だけ書かれ、実装するすべての型が無料で使えます。', 3600, 'rs-m2-def'],
      [[6, 7, 8, 9, 10, 11, 12, 13], 'Tea と Mug は無関係な構造体です。それぞれが自分のやり方でトレイトを<b>実装</b>します。お茶は重さで、マグは固定価格で値段が決まります。', 4000],
      [[14, 15, 17, 18], '<b>ジェネリック</b>関数は、Priced を実装するどんな T でも動きます。100 g と 50 g のお茶は 1200 + 600 = <b>1800</b> 円です。', 4000, 'rs-m2-out'],
      [[14], 'コンパイラーは使われる型ごとに別のコピー、ここでは total::&lt;Tea&gt; を書きます。この<b>静的ディスパッチ</b>は手書きのコードと同じ速さです。', 3800, 'rs-m2-mono'],
      [[19], '境界（バウンド）はコンパイル時にチェックされます。String を渡すと <b>E0277</b>: String は Priced を実装していません。', 3600, 'rs-m2-err'],
      [[20, 21], '1 つのリストに型を混ぜるには、<b>トレイトオブジェクト</b> Box&lt;dyn Priced&gt; を使います。各要素は <b>vtable</b> へのポインターを持ち、yen() は実行時に検索されます。', 4200],
      [[23, 24], '100 g のお茶と 1500 円のマグを 1 つのカートに: 1200 + 1500 = <b>2700</b> 円です。', 3400, 'rs-m2-out'],
      [[0], '型がコンパイル時に分かるならジェネリクス、1 つのコレクションに違う型を入れるなら dyn。', 3600]
    ])
  });

  /* ======================= 6. Collections and iterators ======================= */
  var M3 = { SALES: [['sencha', 3], ['matcha', 2], ['sencha', 4], ['hojicha', 1]], MIN: 2 };
  M3.QTY = M3.SALES.map(function (s) { return s[1]; });
  M3.BIG = M3.QTY.filter(function (q) { return q >= M3.MIN; });
  M3.UNITS = M3.BIG.reduce(function (s, q) { return s + q; }, 0);
  M3.BY = {}; M3.SALES.forEach(function (s) { M3.BY[s[0]] = (M3.BY[s[0]] || 0) + s[1]; });
  K.check(M3.BIG.join() === '3,2,4' && M3.UNITS === 9 && M3.BY.sencha === 7, 'collections-iterators');
  var CM3 = { code: {
    vec: 'sales: Vec<(&str, u32)>', st: ['.map(|&(_, q)| q)', '.filter(|&q| q >= 2)', '.collect()'],
    tup: M3.SALES.map(function (s) { return '("' + s[0] + '", ' + s[1] + ')'; }),
    big: 'big = [' + M3.BIG.join(', ') + ']', units: 'units = ' + M3.UNITS,
    map: 'by_tea: HashMap<&str, u32>', first: ['"sencha": 3'],
    all: ['"sencha": ' + M3.BY.sencha, '"matcha": ' + M3.BY.matcha, '"hojicha": ' + M3.BY.hojicha],
    entry: '*by_tea.entry(tea).or_insert(0) += q',
    it: ['iter()', 'iter_mut()', 'into_iter()']
  } };
  var IT3 = ['各要素を借用', '要素をその場で変更', '所有権を取る'];
  var RM3 = function (a, k) {
    K.vis(a, k, {
      'rs-m3-vl rs-m3-t0 rs-m3-t1 rs-m3-t2 rs-m3-t3': 0, 'rs-m3-s0 rs-m3-s1 rs-m3-s2 rs-m3-w0 rs-m3-w1': 1,
      'rs-m3-lazy': [1, 1], 'rs-m3-q0 rs-m3-q1 rs-m3-q2 rs-m3-q3': 2, 'rs-m3-big rs-m3-units': 4,
      'rs-m3-map': 5, 'rs-m3-en': [5, 6], 'rs-m3-it': 7, 'rs-m3-moral': 8
    });
    K.tone(a, 'rs-m3-s0', k === 2 ? 'green' : 'blue');
    K.tone(a, 'rs-m3-s1', k === 3 ? 'green' : 'blue');
    K.tone(a, 'rs-m3-s2', k === 4 ? 'green' : 'blue');
    [0, 1, 2, 3].forEach(function (i) {
      var drop = k >= 3 && M3.QTY[i] < M3.MIN;
      K.tone(a, 'rs-m3-q' + i, drop ? 'red' : k >= 3 ? 'green' : 'gray');
      K.cls(a, 'rs-m3-q' + i, 'rs-strike', drop);
      a.move('rs-m3-q' + i, (k >= 3 ? 300 : 40) + i * 52, 192);
    });
    a.text('rs-m3-cells', (k >= 6 ? CM3.code.all : CM3.code.first).map(function (c) { return '<span>' + K.esc(c) + '</span>'; }).join(''));
    K.tone(a, 'rs-m3-map', k === 6 ? 'green' : 'purple');
  };
  S.push({
    level: 'mid', id: 'collections-iterators', title: 'コレクションとイテレーター', pillar: 'データ', file: 'sales.rs',
    tag: '<b>Vec</b> と <b>HashMap</b> がデータを持ち、<b>イテレーターチェーン</b>がそれをどう処理するかを遅延評価で表し、ふつうのループにコンパイルされます。',
    code: [
      'use std::collections::HashMap;',
      '',
      'fn main() {',
      '    let sales: Vec<(&str, u32)> = vec![',
      '        ("sencha", 3), ("matcha", 2),',
      '        ("sencha", 4), ("hojicha", 1)];',
      '    let big: Vec<u32> = sales.iter()',
      '        .map(|&(_, q)| q)',
      '        .filter(|&q| q >= 2)',
      '        .collect();             // [3, 2, 4]',
      '    let units: u32 = big.iter().sum();  // 9',
      '    let mut by_tea = HashMap::new();',
      '    for &(tea, q) in &sales {',
      '        *by_tea.entry(tea).or_insert(0) += q;',
      '    }',
      '    // {"sencha": 7, "matcha": 2, "hojicha": 1}',
      '    println!("{} {}", sales.len(), units);  // 4 9',
      '}'
    ].join('\n'),
    html: svg(wire('rs-m3-w0', 'M 234 132 L 286 132') + wire('rs-m3-w1', 'M 494 132 L 546 132')) +
      K.lbl('rs-m3-vl', 30, 14, '<span style="text-transform:none">' + K.esc(CM3.code.vec) + '</span>') +
      CM3.code.tup.map(function (t, i) { return K.chip('rs-m3-t' + i, 30 + i * 186, 38, K.esc(t), 'amber'); }).join('') +
      CM3.code.st.map(function (t, i) { return K.box('rs-m3-s' + i, 30 + i * 260, 110, 200, K.code(t), 'blue'); }).join('') +
      K.note('rs-m3-lazy', 30, 186, 740, 'まだ何も実行されていません。map や filter のようなアダプターは<b>遅延</b>評価で、何かが消費するまで処理を記述するだけです。', 'purple') +
      M3.QTY.map(function (q, i) { return K.chip('rs-m3-q' + i, 40 + i * 52, 192, String(q), 'gray'); }).join('') +
      K.chip('rs-m3-big', 560, 186, K.esc(CM3.code.big), 'green') + K.chip('rs-m3-units', 560, 224, K.esc(CM3.code.units), 'green') +
      K.box('rs-m3-map', 30, 268, 430, K.hd(CM3.code.map) + '<div class="rs-cells" id="rs-m3-cells"></div>', 'purple') +
      K.box('rs-m3-en', 476, 268, 310, K.code(CM3.code.entry) + K.sub('新しいキー: まず 0 を入れてから足す')) +
      K.box('rs-m3-it', 476, 262, 310, CM3.code.it.map(function (r, i) { return K.field('rs-m3-i' + i, K.esc(r), IT3[i]); }).join(''), 'blue') +
      K.moral('rs-m3-moral', 'データの流れはイテレーターで書く。Rust がそれを無駄のないループにする'),
    steps: K.steps(RM3, [
      [[3, 4, 5], '売上 4 行を <b>Vec</b> に入れます。Vec は要素をヒープに所有する、伸び縮みする配列です。', 3200],
      [[6, 7, 8], '<b>イテレーターチェーン</b>は処理を記述します。数量を取り出し、2 以上を残す。まだ何も動きません。アダプターは<b>遅延</b>評価です。', 4000],
      [[9, 7], '<b>collect()</b> が要素を引き出します。map は (tea, qty) の組を数量だけに変えます: 3, 2, 4, 1。', 3800],
      [[8], 'filter はクロージャーが true を返した値だけを残すので、<b>1</b> は落とされます。', 3200],
      [[9, 10], '結果は <b>[3, 2, 4]</b> で、sum() で合計すると <b>9</b> です。インデックス変数も、1 つずれのミスもありません。', 3600, 'rs-m3-units'],
      [[11, 12, 13], '<b>HashMap</b> でお茶ごとにまとめます。entry(tea).or_insert(0) は新しいキーに 0 を入れ、+= で数量を足します。', 4000],
      [[15], '4 行すべてのあと: sencha は 3 + 4 = <b>7</b>、matcha 2、hojicha 1。（HashMap は順序を保ちません。）', 3800, 'rs-m3-map'],
      [[12, 16], 'ループは <b>&sales</b> を回るので、借用するだけです。sales はそのあとも使え、プログラムは 4 9 と出力します。', 3800, 'rs-m3-it'],
      [[6, 7, 8, 9], 'イテレーターチェーンはゼロコストの抽象化です。読みやすいコードを、コンパイラーが手書きのループと同じように最適化します。', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'result-errors': {
      facts: [['Result<T, E>', '成功なら Ok(T)、失敗なら Err(E)'],
        ['? 演算子', 'Err なら（From で変換して）早期リターン。そうでなければ Ok の値を返す'],
        ['panic!', '回復不能なエラー: 巻き戻して現在のスレッドを止める'],
        ['unwrap / expect', 'Ok の値を取り出すかパニック。expect は自分のメッセージを付ける'],
        ['map_err / ok_or', 'エラー型を別の型に変える、または Option を Result に変える']],
      pitfalls: ['自分で制御できない入力に対して、サーバーのコードで unwrap() を使うこと。',
        'どこでも String をエラー型として返すこと。呼び出し側が何が起きたかで match できません。',
        '戻り値の型を Result に変えずに main() で ? を使うこと。'],
      uses: ['ファイル、ネットワークのメッセージ、ユーザー入力の解析。そこでは失敗はふつうで想定内です。',
        'ライブラリは独自のエラー enum を定義し、アプリケーションはそれらを 1 つの上位エラーにまとめることがよくあります。'],
      interview: [{ q: 'エラーを返す代わりにパニックするのはどんなときですか？', a: '続けるとバグになるとき。壊れた不変条件や、ありえないはずの状態です。不正な入力やファイルがないなど想定内の失敗は、呼び出し元が扱える Result にします。' },
        { q: '? 演算子は型の違うエラーをどう扱いますか？', a: 'エラーに From::from を呼びます。自分のエラー型が中のエラーに対して From を実装していれば、? は返す前に自動で変換します。' }]
    },
    'traits-generics': {
      facts: [['trait', '型が提供を約束するメソッドの集まり'],
        ['T: Trait（トレイト境界）', 'ジェネリック型はそのトレイトを実装していなければならない'],
        ['impl Trait', '「Trait を実装するある型」の省略形。引数や戻り値の型で使う'],
        ['dyn Trait', 'トレイトオブジェクト: 具体的な型は vtable を通して実行時に決まる'],
        ['derive', '#[derive(Debug, Clone, PartialEq)] でよく使うトレイトの実装を生成']],
      pitfalls: ['ジェネリクスの方がシンプルで速いのに、どこでも Box<dyn Trait> を使うこと。',
        'メソッドだらけの巨大なトレイトを作ること。小さなトレイトの方が組み合わせやすいです。',
        'トレイトか型のどちらかが自分のクレートで定義されていないと実装できないこと（孤児ルール）を忘れること。'],
      uses: ['Display、Debug、Iterator、From、Into: 自分の型を差し込める標準トレイト。',
        'プラグイン型の設計: 設定から選んだ Box<dyn Handler> の一覧。'],
      interview: [{ q: 'Rust の静的ディスパッチと動的ディスパッチの違いは？', a: 'ジェネリクスは単相化されます。コンパイラーが具体的な型ごとにコピーを書くので、呼び出しは直接でインライン化もできます。dyn Trait は実行時に vtable を検索し、少しのコストで 1 つのコレクションに型を混ぜられます。' },
        { q: 'トレイトのデフォルトメソッドとは何ですか？', a: 'トレイト自体に本体を持つメソッドで、ふつうは必須メソッドを使って作ります。実装する型は無料で使え、上書きもできます。' }]
    },
    'collections-iterators': {
      facts: [['Vec<T>', 'ヒープ上の伸び縮みする配列'],
        ['HashMap<K, V>', '順序の保証がないキーと値のマップ'],
        ['iter / iter_mut / into_iter', '要素を借用する、可変で借用する、所有権を取る'],
        ['遅延アダプター', 'map、filter、take などは、collect、sum、for ループのような消費者が動くまで何もしない'],
        ['entry API', 'entry(k).or_insert(v): なければ挿入し、その場で更新']],
      pitfalls: ['あとでまだ使う Vec に into_iter() を呼ぶこと（Vec がムーブされる）。',
        'HashMap が挿入順に出力されると思うこと。キーを並べたいなら BTreeMap を使います。',
        'チェーンを作って消費者を忘れること。何も起きず、コンパイラーがイテレーターは遅延評価だと警告します。'],
      uses: ['ログ行、売上、メトリクスを読みやすい数行で集計する。',
        'インデックスを使うループを、分かりやすいイテレーターチェーンに置き換えるデータパイプライン。'],
      interview: [{ q: 'Rust のイテレーターが遅延評価とはどういう意味ですか？', a: 'map や filter のようなアダプターは処理の記述を作るだけです。要素が処理されるのは、collect、sum、for ループのような消費者が引き出したときです。' },
        { q: 'HashMap で単語を数えるには？', a: '単語を順に回して *map.entry(word).or_insert(0) += 1; とします。entry API はキーが初めて出たときに 0 を入れます。' }]
    }
  });
})();
