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
    level: 'adv', id: 'lifetimes', title: 'Lifetimes', pillar: 'Ownership', file: 'lifetimes.rs',
    tag: 'A <b>lifetime</b> is the stretch of code where a reference is valid. The compiler checks that no reference outlives the data it points to.',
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
      I('rs-a1-scope', 280, 34, '<span class="region-l">inner { } block</span>', { w: 220, h: 116, cls: 'region hidden' }) +
      I('rs-a1-sl', 30, 70, K.esc(CA1.code.s), { cls: 'chip amber hidden' }) + span('rs-a1-sb', 300, 78, 180, 'amber') +
      I('rs-a1-rl', 30, 116, K.esc(CA1.code.r), { cls: 'chip blue hidden' }) + span('rs-a1-rb', 340, 124, 140, 'blue') +
      span('rs-a1-rx', 480, 124, 170, 'red') +
      K.chip('rs-a1-drop', 410, 160, K.esc(CA1.code.drop), 'amber') + K.chip('rs-a1-use', 600, 160, K.esc(CA1.code.use), 'red') +
      K.err('rs-a1-e1', 30, 214, 740, K.esc(CA1.code.e1) + K.sub('r is used after s is gone: it would point at freed memory.')) +
      K.note('rs-a1-why', 30, 214, 740, 'The borrow checker compares the two spans: every reference must end <b>before</b> its owner is dropped. No dangling pointer reaches run time.', 'green') +
      K.box('rs-a1-sig', 30, 24, 740, '<div class="rs-code" id="rs-a1-sigc"></div>') +
      K.err('rs-a1-e2', 30, 90, 740, K.esc(CA1.code.e2) + K.sub('The result borrows from x or from y, and the signature does not say which.')) +
      I('rs-a1-ov', 222, 136, '<span class="region-l">' + K.esc(CA1.code.ov) + ': both alive</span>', { w: 486, h: 92, cls: 'region rs-ovr hidden' }) +
      I('rs-a1-al', 30, 160, K.esc(CA1.code.a), { cls: 'chip blue hidden' }) + span('rs-a1-ab', 190, 168, 560, 'blue') +
      I('rs-a1-bl', 30, 196, K.esc(CA1.code.b), { cls: 'chip blue hidden' }) + span('rs-a1-bb', 230, 204, 470, 'blue') +
      I('rs-a1-wl', 30, 244, K.esc(CA1.code.w), { cls: 'chip green hidden' }) + span('rs-a1-wb', 270, 252, 360, 'green') +
      K.chip('rs-a1-wv', 640, 244, K.esc(CA1.code.wv), 'green') +
      K.box('rs-a1-ex', 30, 296, 740, K.code(CA1.code.ex) + K.sub('An Excerpt can never outlive the text it points into.'), 'purple') +
      K.moral('rs-a1-moral', 'Lifetimes do not change how long data lives; they prove references never outlive it'),
    steps: K.steps(RA1, [
      [[2, 3, 4], '<b>s</b> is created inside an inner block. Its <b>lifetime</b>, the code where it is valid, ends at the closing brace of that block.', 3800],
      [[5], 'r borrows s. A reference has a lifetime too: from where it is made to where it is <b>last used</b>.', 3400],
      [[6, 7], 's is dropped at the brace, but r is used afterwards. It would read freed memory: <b>E0597, `s` does not live long enough</b>.', 4200, 'rs-a1-e1'],
      [[5, 6, 7], 'The borrow checker compares the two spans: every reference must end before its owner does. Dangling pointers never reach run time.', 3800],
      [[10, 11], 'longest returns one of two references. Without annotations the compiler cannot tell which input the result borrows from: <b>E0106</b>.', 4000, 'rs-a1-e2'],
      [[10, 11], "The lifetime <b>'a</b> ties them together: the result is valid only while <b>both</b> x and y are. It is a promise the compiler checks at every call.", 4200, 'rs-a1-ov'],
      [[15, 16, 17], '"kabusecha" (9 letters) is longer than "sencha" (6), so w borrows b. w is only used while a and b are alive, so this compiles.', 4000, 'rs-a1-wv'],
      [[20], 'A struct that holds a reference needs a lifetime too: an Excerpt can never outlive the text it points into.', 3600],
      [[12], 'Most lifetimes are inferred. You write them only when a function or struct returns or stores borrowed data.', 3600]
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
  var ST2 = ['no borrow', 'no borrow', 'no borrow', 'shared only', 'one writer', 'one reader', 'no borrow', 'two writers: panic', 'no borrow'];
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
    level: 'adv', id: 'smart-pointers', title: 'Box, Rc and RefCell', pillar: 'Memory', file: 'shared.rs',
    tag: '<b>Box</b> puts one value on the heap, <b>Rc</b> lets several owners share it, and <b>RefCell</b> moves the borrow check to run time.',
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
      K.lbl('rs-a2-ls', 30, 14, 'Stack') +
      I('rs-a2-big', 30, 42, K.esc(CA2.code.big), { cls: 'chip gray hidden' }) +
      I('rs-a2-menu', 30, 152, K.esc(CA2.code.menu), { cls: 'chip gray hidden' }) +
      I('rs-a2-sa', 30, 212, K.esc(CA2.code.sa), { cls: 'chip blue hidden' }) +
      I('rs-a2-sad', 30, 212, K.esc(CA2.code.sad), { cls: 'chip red rs-strike hidden' }) +
      I('rs-a2-sb', 30, 272, K.esc(CA2.code.sb), { cls: 'chip blue hidden' }) +
      K.box('rs-a2-box', 420, 28, 340, K.hd('Box (heap)') + K.code(CA2.code.boxH) + K.sub('1024 bytes, one owner'), 'amber') +
      K.box('rs-a2-rc', 420, 140, 340, K.hd(CA2.code.rc) +
        K.field('rs-a2-fc', K.esc(CA2.code.count), '0') + K.field('rs-a2-fs', K.esc(CA2.code.state), '') + K.field('rs-a2-fi', K.esc(CA2.code.its), ''), 'purple') +
      K.chip('rs-a2-out', 420, 300, K.esc(CA2.code.out), 'green') +
      K.note('rs-a2-n0', 30, 330, 740, '<b>Box&lt;T&gt;</b>: one owner, data on the heap. Use it for large values, recursive types and trait objects.', 'amber') +
      K.note('rs-a2-n2', 30, 330, 740, '<b>Rc::clone</b> copies a pointer and adds 1 to the count. The Menu itself is not copied.', 'blue') +
      K.note('rs-a2-n3', 30, 330, 740, 'Rc only gives shared (&amp;) access. To change the Menu through it, wrap it in <b>RefCell</b>.', 'purple') +
      K.note('rs-a2-n6', 30, 330, 740, 'Dropping an Rc subtracts 1. When the count reaches <b>0</b>, the Menu is freed.', 'blue') +
      K.note('rs-a2-n7', 30, 330, 740, 'Two borrow_mut() at once: RefCell checks the rules <b>at run time</b> and panics. Rc cycles leak, so use Weak for back links.', 'red') +
      K.moral('rs-a2-moral', 'Box for the heap, Rc to share, RefCell to change shared data'),
    steps: K.steps(RA2, [
      [[6], '<b>Box</b> is the simplest smart pointer: the value lives on the heap, the stack holds a pointer, and there is still exactly one owner.', 3800],
      [[7, 8], 'Sometimes one value needs <b>several owners</b>. Rc::new puts the Menu on the heap with a reference count of 1.', 3600],
      [[9, 10], 'Each Rc::clone adds an owner and raises the count to <b>3</b>. Only the pointer is copied.', 3400, 'rs-a2-fc'],
      [[7], 'Rc gives only shared access, because many owners could look at once. <b>RefCell</b> adds controlled mutation.', 3600],
      [[11, 12], 'shop_a calls <b>borrow_mut()</b>: RefCell records one writer, and "yuzu tea" is pushed.', 3600, 'rs-a2-fi'],
      [[13, 14], 'shop_b calls <b>borrow()</b> and sees the same Menu: 1 item. The count is still 3.', 3600, 'rs-a2-out'],
      [[15], 'drop(shop_a) lowers the count to <b>2</b>. The Menu is freed only when the last owner is gone.', 3400, 'rs-a2-fc'],
      [[11], 'RefCell enforces "many readers or one writer" <b>while the program runs</b>: break it and the program panics instead of failing to compile.', 4200, 'rs-a2-fs'],
      [[16], 'For threads, the same pair becomes <b>Arc</b> and <b>Mutex</b> (next lesson).', 3400]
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
  var SS3 = ['safe to move to another thread', 'safe to share by & between threads', 'Send + Sync when T is Send'];
  var RA3 = function (a, k) {
    K.vis(a, k, {
      'rs-a3-ctr': 0, 'rs-a3-n0': [0, 0],
      'rs-a3-t0 rs-a3-t1 rs-a3-t2 rs-a3-t3 rs-a3-w0 rs-a3-w1 rs-a3-w2 rs-a3-w3': 1, 'rs-a3-fa': 1,
      'rs-a3-e1': [2, 2], 'rs-a3-e2': [3, 3], 'rs-a3-n4': [4, 4], 'rs-a3-n5': [5, 5], 'rs-a3-n6': [6, 6], 'rs-a3-ss': 7, 'rs-a3-moral': 8
    });
    var val = k <= 3 ? 0 : k === 4 ? A3.MID : A3.TOTAL;
    a.text('rs-a3-val', String(val));
    a.text('rs-a3-faiv', String(k >= 1 && k <= 3 ? 1 + A3.THREADS : k === 4 ? 1 + A3.SNAP.filter(function (n) { return n < A3.EACH; }).length : 1));
    a.text('rs-a3-lock', k === 4 ? 'locked by thread 1' : 'unlocked');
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
    level: 'adv', id: 'fearless-concurrency', title: 'Threads Without Data Races', pillar: 'Concurrency', file: 'counter.rs',
    tag: '<b>Arc</b> shares ownership across threads and <b>Mutex</b> lets one thread in at a time. Code that could race does not compile.',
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
        '<div id="rs-a3-fa" class="hidden">' + K.field('rs-a3-fai', 'Arc strong count', '1') + '</div>', 'purple') +
      K.note('rs-a3-n0', 30, 290, 740, 'One counter, shared by 4 threads. <b>Arc</b>: shared ownership with an atomic count. <b>Mutex</b>: one thread inside at a time.', 'purple') +
      K.err('rs-a3-e1', 30, 290, 740, K.esc(CA3.code.e1) + K.sub('Fix: <b>move</b> gives each thread its own Arc clone.')) +
      K.err('rs-a3-e2', 30, 290, 740, K.esc(CA3.code.e2) + K.sub('The count in Rc is not atomic, so Rc is not <b>Send</b>. Arc is.')) +
      K.note('rs-a3-n4', 30, 290, 740, '<b>lock()</b> waits until the Mutex is free. The guard unlocks it automatically when it is dropped.', 'green') +
      K.note('rs-a3-n5', 30, 290, 740, '<b>join()</b> waits for every thread. 4 threads × 250 = <b>1000</b>, every time.', 'green') +
      K.note('rs-a3-n6', 30, 290, 740, 'Without the lock, two threads could both read 411 and both write 412: a lost update. Rust refuses to compile unsynchronised shared writes.', 'red') +
      K.box('rs-a3-ss', 30, 260, 740, CA3.code.ss.map(function (r, i) { return K.field('rs-a3-s' + i, K.esc(r[0]), SS3[i]); }).join(''), 'blue') +
      K.moral('rs-a3-moral', 'If it compiles, it has no data races'),
    steps: K.steps(RA3, [
      [[4], 'One order counter will be shared by four threads. <b>Arc</b> gives shared ownership; <b>Mutex</b> guards the value inside.', 3800],
      [[6, 7], 'Each thread gets its own <b>Arc::clone</b>, so the strong count is 5 while they run. Only the pointer is copied.', 3600, 'rs-a3-fa'],
      [[8], 'Forget <b>move</b> and the closure would borrow orders from main, which might end first: <b>E0373</b>.', 3800, 'rs-a3-e1'],
      [[7, 8], 'Use Rc instead of Arc and you get <b>E0277</b>: Rc is not Send, because its count is not updated atomically.', 3800, 'rs-a3-e2'],
      [[9, 10], 'Inside, <b>lock()</b> lets one thread change the counter at a time. Thread 1 holds the lock; the others wait.', 3800, 'rs-a3-ctr'],
      [[14, 15, 16, 17], 'After <b>join()</b> every thread has finished: 4 × 250 = <b>1000</b>, the same result on every run.', 3600, 'rs-a3-val'],
      [[10], 'A data race needs shared data, a writer and no sync. The type system rules out that mix before the program runs.', 3800],
      [[0], 'Two marker traits make this work: <b>Send</b> and <b>Sync</b>. The compiler derives them and checks them at every thread::spawn.', 3800],
      [[17], 'Locks still cost time and can deadlock, but data races are gone: that is what "fearless concurrency" means.', 3600]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lifetimes': {
      facts: [["'a", 'A named lifetime: a region of code where a reference is valid'],
        ['Elision', 'Simple cases (one input reference, or &self) need no annotations'],
        ["'static", 'Valid for the whole program, like string literals'],
        ['E0597', 'A borrowed value does not live long enough'],
        ['E0106', 'A missing lifetime specifier in a signature or struct']],
      pitfalls: ["Adding 'static to silence an error: it usually forces data to be leaked or owned.",
        'Returning a reference to a local variable: return an owned value (String) instead.',
        'Storing references in long-lived structs when owning the data would be simpler.'],
      uses: ['Zero-copy parsers that return slices of the input instead of new Strings.',
        'APIs that hand out views into a buffer without copying it.'],
      interview: [{ q: 'Do lifetime annotations change how long a value lives?', a: 'No. They only describe relationships between references so the compiler can check them. How long data lives is decided by its owner and scope.' },
        { q: 'Why does longest need a lifetime but a function taking one &str does not?', a: 'With one input reference, elision rules assume the output borrows from it. With two, the compiler cannot guess which input the result comes from, so you must say.' }]
    },
    'smart-pointers': {
      facts: [['Box<T>', 'Single owner, value on the heap'],
        ['Rc<T>', 'Reference-counted shared ownership, single thread only'],
        ['RefCell<T>', 'Interior mutability: borrow rules checked at run time'],
        ['Weak<T>', 'A non-owning pointer that does not keep the value alive; breaks Rc cycles'],
        ['Arc<T>', 'Like Rc, with an atomic count, so it can cross threads']],
      pitfalls: ['Rc<RefCell<T>> everywhere: it compiles, but hides ownership and moves bugs to run time.',
        'Two Rc values pointing at each other: the counts never reach 0 and the memory leaks.',
        'Holding a borrow() across a call that does borrow_mut() on the same RefCell: a run-time panic.'],
      uses: ['Tree and graph structures, such as a UI widget tree where children are shared.',
        'Box<dyn Trait> for plugin lists and recursive enums such as an expression tree.'],
      interview: [{ q: 'When would you use Rc instead of Box?', a: 'When one value genuinely needs several owners and you cannot tell which will finish last, for example nodes shared by several parents. Box is for a single owner.' },
        { q: 'What is interior mutability?', a: 'Changing data through a shared reference, made safe by a type such as RefCell (run-time checks) or Mutex (locking) instead of compile-time borrow rules.' }]
    },
    'fearless-concurrency': {
      facts: [['thread::spawn', 'Starts an OS thread running a closure'],
        ['move closure', 'Takes ownership of captured variables'],
        ['Arc<T>', 'Atomically reference-counted shared ownership'],
        ['Mutex<T>', 'Mutual exclusion; lock() returns a guard that unlocks on drop'],
        ['Send / Sync', 'Marker traits: safe to move to, or share between, threads']],
      pitfalls: ['Holding a MutexGuard for a long time (or across slow I/O) and blocking every other thread.',
        'Locking two mutexes in different orders in different threads: a deadlock.',
        'Calling unwrap() on lock() without thinking about poisoning after a panic.'],
      uses: ['Parallel processing of independent jobs, such as image resizing or report generation.',
        'Shared caches and counters in web services; channels (mpsc) for producer and consumer pipelines.'],
      interview: [{ q: 'How does Rust prevent data races at compile time?', a: 'Shared mutable access needs synchronisation: &mut is exclusive, and types that are not thread safe (such as Rc or RefCell) are not Send or Sync, so the compiler refuses to share them across threads.' },
        { q: 'Why does a spawned thread usually need a move closure?', a: 'The thread may outlive the function that spawned it, so it cannot borrow local variables. move transfers ownership into the closure.' }]
    }
  });
})();
