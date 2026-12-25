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
  var ST1 = ['parse price', 'parse qty', 'p × q'];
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
    level: 'mid', id: 'result-errors', title: 'Result and the ? Operator', pillar: 'Errors', file: 'order.rs',
    tag: 'Rust has no exceptions. A function that can fail returns <b>Result</b>, and <b>?</b> passes an error up to the caller in one character.',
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
      K.box('rs-m1-ok', 30, 24, 220, K.hd(CM1.code.ok) + K.sub('the value you wanted')) +
      K.box('rs-m1-er', 270, 24, 220, K.hd(CM1.code.er) + K.sub('what went wrong, as data')) +
      K.chip('rs-m1-in', 520, 40, '', 'purple') +
      ST1.map(function (t, i) { return K.box('rs-m1-s' + i, 60 + i * 220, 162, 150, '<div class="rs-hd" style="text-align:center">' + K.esc(t) + '</div>'); }).join('') +
      K.chip('rs-m1-out', 680, 172, K.esc(CM1.code.out), 'green') +
      K.chip('rs-m1-eout', 440, 248, K.esc(CM1.code.err), 'red') +
      K.note('rs-m1-q', 30, 300, 420, '<b>?</b> on Err: return the error from this function now. On Ok: take the value out and carry on.', 'purple') +
      K.box('rs-m1-unw', 30, 300, 330, K.code(CM1.code.unw) + K.sub('gives 1: a safe default'), 'green') +
      K.err('rs-m1-pan', 380, 296, 400, K.esc(CM1.code.panic)) +
      K.box('rs-m1-tab', 110, 60, 580, '<div class="rs-hd">Which tool, when?</div>' +
        K.field('rs-m1-tq', K.esc(CM1.code.t[0]), 'pass it up: the caller decides') +
        K.field('rs-m1-th', K.esc(CM1.code.t[1]), 'handle it here, with a fallback') +
        K.field('rs-m1-te', K.esc(CM1.code.t[2]), 'only if failure would be a bug'), 'blue') +
      K.moral('rs-m1-moral', 'Errors are values: pass them up with ?, decide at the edge'),
    steps: K.steps(RM1, [
      [[0, 2], 'A function that can fail returns <b>Result</b>: Ok(value) on success or Err(error) on failure. The caller cannot ignore which one it got.', 3800],
      [[7, 8, 9, 10], 'line_total has three stations: parse the price, parse the quantity, multiply. Each parse returns a Result.', 3400],
      [[13], '"450" and "3" both parse, so every station stays on the Ok track: <b>Ok(1350)</b>.', 3400, 'rs-m1-out'],
      [[14, 9], '"three" is not a number, so parse_qty returns <b>Err</b> at the second station.', 3400, 'rs-m1-eout'],
      [[9], 'The <b>?</b> operator: if this is Err, return it from the function right now; if Ok, take the value and go on. The multiply never runs.', 4200, 'rs-m1-q'],
      [[15], 'At the edge of the program you decide what an error means. <b>unwrap_or(1)</b> turns a bad quantity into a safe default.', 3600, 'rs-m1-unw'],
      [[16], '<b>unwrap()</b> on an Err <b>panics</b>: the thread stops with a message. Fine in a quick test, an outage in a server.', 3800, 'rs-m1-pan'],
      [[8, 9], 'Rule of thumb: pass errors up with <b>?</b>, handle them where you can act, and keep <b>expect</b> for cases that would be a bug.', 4000],
      [[10], 'Because errors are ordinary values, the signature tells every caller exactly what can go wrong.', 3600]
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
    level: 'mid', id: 'traits-generics', title: 'Traits and Generics', pillar: 'Abstraction', file: 'pricing.rs',
    tag: 'A <b>trait</b> says what a type can do. <b>Generics</b> and <b>trait objects</b> let one function work with many types, checked at compile time.',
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
      K.box('rs-m2-tr', 270, 20, 260, K.hd(CM2.code.tr) + K.code(CM2.code.req) + '<div id="rs-m2-def" class="rs-sub hidden">' + K.esc(CM2.code.def) + ' (default)</div>', 'purple') +
      K.box('rs-m2-tea', 40, 160, 220, K.hd(CM2.code.tea) + K.code(CM2.code.teaR) + K.sub(K.esc(CM2.code.implT)), 'blue') +
      K.box('rs-m2-mug', 540, 160, 220, K.hd(CM2.code.mug) + K.code(CM2.code.mugR) + K.sub(K.esc(CM2.code.implM)), 'blue') +
      K.chip('rs-m2-in', 40, 268, '', 'purple') +
      K.box('rs-m2-gen', 250, 258, 300, K.code(CM2.code.gen), 'blue') +
      K.box('rs-m2-dyn', 250, 258, 300, K.code(CM2.code.dyn), 'amber') +
      K.chip('rs-m2-out', 590, 268, '', 'green') +
      K.chip('rs-m2-mono', 40, 330, K.esc(CM2.code.mono), 'blue') +
      K.note('rs-m2-mn', 200, 322, 560, 'One copy of total per type used: <b>static dispatch</b>, no lookup at run time.', 'blue') +
      K.err('rs-m2-err', 40, 326, 720, K.esc(CM2.code.err)) +
      K.note('rs-m2-vt', 40, 322, 720, 'Each <b>Box&lt;dyn Priced&gt;</b> holds two pointers: to the data and to a <b>vtable</b>. The right yen() is found at run time.', 'amber') +
      K.moral('rs-m2-moral', 'Traits say what a type can do; generics and dyn reuse one function'),
    steps: K.steps(RM2, [
      [[0, 1], 'A <b>trait</b> is a contract: any type that implements Priced must provide <b>yen(&self) -> u32</b>.', 3400],
      [[2, 3, 4], 'Traits can have <b>default methods</b>. label() is written once in terms of yen(), and every implementer gets it for free.', 3600, 'rs-m2-def'],
      [[6, 7, 8, 9, 10, 11, 12, 13], 'Tea and Mug are unrelated structs. Each one <b>implements</b> the trait its own way: tea is priced by weight, a mug has a fixed price.', 4000],
      [[14, 15, 17, 18], 'A <b>generic</b> function works for any T that implements Priced. Teas of 100 g and 50 g cost 1200 + 600 = <b>1800</b> yen.', 4000, 'rs-m2-out'],
      [[14], 'The compiler writes a separate copy for each type you use, here total::&lt;Tea&gt;. This <b>static dispatch</b> is as fast as hand-written code.', 3800, 'rs-m2-mono'],
      [[19], 'The bound is checked at compile time. Pass Strings and you get <b>E0277</b>: String does not implement Priced.', 3600, 'rs-m2-err'],
      [[20, 21], 'To mix types in one list, use a <b>trait object</b>, Box&lt;dyn Priced&gt;. Each item carries a <b>vtable</b> pointer, and yen() is looked up at run time.', 4200],
      [[23, 24], 'A 100 g tea and a 1500 yen mug in one cart: 1200 + 1500 = <b>2700</b> yen.', 3400, 'rs-m2-out'],
      [[0], 'Generics when the type is known at compile time; dyn when one collection must hold different types.', 3600]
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
  var IT3 = ['borrows each item', 'changes items in place', 'takes ownership'];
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
    level: 'mid', id: 'collections-iterators', title: 'Collections and Iterators', pillar: 'Data', file: 'sales.rs',
    tag: '<b>Vec</b> and <b>HashMap</b> hold your data; <b>iterator chains</b> say what to do with it, lazily, and compile down to plain loops.',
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
      K.note('rs-m3-lazy', 30, 186, 740, 'Nothing has run yet. Adapters like map and filter are <b>lazy</b>: they only describe the work until something consumes it.', 'purple') +
      M3.QTY.map(function (q, i) { return K.chip('rs-m3-q' + i, 40 + i * 52, 192, String(q), 'gray'); }).join('') +
      K.chip('rs-m3-big', 560, 186, K.esc(CM3.code.big), 'green') + K.chip('rs-m3-units', 560, 224, K.esc(CM3.code.units), 'green') +
      K.box('rs-m3-map', 30, 268, 430, K.hd(CM3.code.map) + '<div class="rs-cells" id="rs-m3-cells"></div>', 'purple') +
      K.box('rs-m3-en', 476, 268, 310, K.code(CM3.code.entry) + K.sub('new key: insert 0 first, then add')) +
      K.box('rs-m3-it', 476, 262, 310, CM3.code.it.map(function (r, i) { return K.field('rs-m3-i' + i, K.esc(r), IT3[i]); }).join(''), 'blue') +
      K.moral('rs-m3-moral', 'Describe the data flow with iterators; Rust turns it into a tight loop'),
    steps: K.steps(RM3, [
      [[3, 4, 5], 'Four sales lines in a <b>Vec</b>: a growable array that owns its items on the heap.', 3200],
      [[6, 7, 8], 'An <b>iterator chain</b> describes the work: take the quantity, keep values of 2 or more. Nothing runs yet: adapters are <b>lazy</b>.', 4000],
      [[9, 7], '<b>collect()</b> pulls the items through. map turns each (tea, qty) pair into just the quantity: 3, 2, 4, 1.', 3800],
      [[8], 'filter keeps a value only when the closure returns true, so <b>1</b> is dropped.', 3200],
      [[9, 10], 'The result is <b>[3, 2, 4]</b>, and sum() adds it up to <b>9</b>. No index variables, no off-by-one mistakes.', 3600, 'rs-m3-units'],
      [[11, 12, 13], 'A <b>HashMap</b> groups by tea. entry(tea).or_insert(0) inserts 0 for a new key, then += adds the quantity.', 4000],
      [[15], 'After all four lines: sencha 3 + 4 = <b>7</b>, matcha 2, hojicha 1. (A HashMap does not keep any order.)', 3800, 'rs-m3-map'],
      [[12, 16], 'The loop goes over <b>&sales</b>, so it only borrows. sales is still usable afterwards, and the program prints 4 9.', 3800, 'rs-m3-it'],
      [[6, 7, 8, 9], 'Iterator chains are a zero-cost abstraction: readable code that the compiler optimises like a hand-written loop.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'result-errors': {
      facts: [['Result<T, E>', 'Ok(T) on success, Err(E) on failure'],
        ['? operator', 'Returns early with the Err (converted with From); otherwise gives the Ok value'],
        ['panic!', 'Unrecoverable error: unwinds and stops the current thread'],
        ['unwrap / expect', 'Take the Ok value or panic; expect adds your own message'],
        ['map_err / ok_or', 'Turn one error type into another, or an Option into a Result']],
      pitfalls: ['Using unwrap() in server code on input you do not control.',
        'Returning String as the error type everywhere: callers cannot match on what went wrong.',
        'Using ? in main() without changing its return type to Result.'],
      uses: ['Parsing files, network messages and user input, where failure is normal and expected.',
        'Libraries define their own error enums; applications often collect them into one top-level error.'],
      interview: [{ q: 'When would you panic instead of returning an error?', a: 'When continuing would be a bug: a broken invariant or a state that should be impossible. Expected failures, like bad input or a missing file, should be a Result the caller can handle.' },
        { q: 'What does the ? operator do with an error of a different type?', a: 'It calls From::from on the error, so if your error type implements From for the inner error, ? converts it automatically before returning.' }]
    },
    'traits-generics': {
      facts: [['trait', 'A set of methods a type promises to provide'],
        ['T: Trait (bound)', 'The generic type must implement that trait'],
        ['impl Trait', 'Shorthand for "some type that implements Trait", in arguments or return types'],
        ['dyn Trait', 'A trait object: the concrete type is chosen at run time via a vtable'],
        ['derive', '#[derive(Debug, Clone, PartialEq)] generates common trait impls']],
      pitfalls: ['Using Box<dyn Trait> everywhere when a generic would be simpler and faster.',
        'Making a huge trait with many methods; small traits compose better.',
        'Forgetting that you can only implement a trait for a type if the trait or the type is defined in your crate (the orphan rule).'],
      uses: ['Display, Debug, Iterator, From and Into: standard traits your types plug into.',
        'Plugin-style designs: a list of Box<dyn Handler> chosen from configuration.'],
      interview: [{ q: 'Static vs dynamic dispatch in Rust?', a: 'Generics are monomorphised: the compiler writes a copy per concrete type, so calls are direct and can be inlined. dyn Trait uses a vtable lookup at run time, which allows mixed types in one collection at a small cost.' },
        { q: 'What is a default method in a trait?', a: 'A method with a body in the trait itself, usually built on the required methods. Implementers get it for free and can override it.' }]
    },
    'collections-iterators': {
      facts: [['Vec<T>', 'Growable array on the heap'],
        ['HashMap<K, V>', 'Key-value map with no guaranteed order'],
        ['iter / iter_mut / into_iter', 'Borrow, borrow mutably, or take ownership of the items'],
        ['Lazy adapters', 'map, filter, take and similar do nothing until a consumer like collect, sum or a for loop runs'],
        ['entry API', 'entry(k).or_insert(v): insert if missing, then update in place']],
      pitfalls: ['Calling into_iter() on a Vec you still need afterwards (it moves the Vec).',
        'Expecting HashMap to print in insertion order; use BTreeMap for sorted keys.',
        'Building a chain and forgetting the consumer: nothing happens, and the compiler warns that iterators are lazy.'],
      uses: ['Aggregating log lines, sales or metrics in a few readable lines.',
        'Data pipelines where clear iterator chains replace index-based loops.'],
      interview: [{ q: 'What does it mean that Rust iterators are lazy?', a: 'Adapters such as map and filter only build a description of the work. The items are processed when a consumer such as collect, sum or a for loop pulls them.' },
        { q: 'How do you count words with a HashMap?', a: 'Loop over the words and do *map.entry(word).or_insert(0) += 1; the entry API inserts 0 the first time a key appears.' }]
    }
  });
})();
