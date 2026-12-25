/* Go track: Intermediate lessons (level 'mid'): structs and methods, interfaces, errors, generics.
 * Uses the stage kit window.GOL from core.js. Each lesson's R(a, k) paints the full picture of step k.
 * Every class and id starts with tgolang- (CSS: intermediate.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.GOL, I = K.I, svg = K.svg, wire = K.wire, esc = K.esc;
  var S = [];

  /* ======================= 4. Structs and methods ======================= */
  var D4 = { START: 5000, PAY: 1200, BIG: 9000 };
  var D4_AFTER = D4.START - D4.PAY;
  if (D4_AFTER !== 3800 || D4_AFTER >= D4.BIG) throw new Error('go-structs-methods: data drifted');
  var C4 = { code: {
    type: 'type Wallet struct', f: [['Owner', 'string'], ['Balance', 'int']],
    ken: 'ken', owner: '"Ken"',
    m: [['CanPay(yen) bool', 'value'], ['Pay(yen) error', 'pointer']],
    copyHd: 'w (a copy inside badPay)', payHd: '(w *Wallet) Pay', ptr: '→ &ken',
    err: 'ken.Pay(9000) → ErrLowBalance'
  } };
  var R4 = function (a, k) {
    K.on(a, 'tgolang-c4-ty', true);
    K.cls(a, 'tgolang-c4-tf0 tgolang-c4-tf1', 'tgolang-hot', k === 6);
    K.on(a, 'tgolang-c4-ken', k >= 1);
    a.text('tgolang-c4-kbv', String(k >= 4 ? D4_AFTER : D4.START));
    K.tone(a, 'tgolang-c4-ken', k >= 4 ? 'blue' : 'green');
    K.on(a, 'tgolang-c4-ms', k >= 2);
    K.cls(a, 'tgolang-c4-m0', 'tgolang-hot', k === 2 || k === 7);
    K.cls(a, 'tgolang-c4-m1', 'tgolang-hot', k === 4 || k === 5 || k === 7);
    K.on(a, 'tgolang-c4-cp tgolang-c4-wc', k === 3);
    K.on(a, 'tgolang-c4-pay tgolang-c4-wp', k === 4 || k === 5);
    K.on(a, 'tgolang-c4-err', k === 5);
    K.on(a, 'tgolang-c4-exp', k === 6);
    K.on(a, 'tgolang-c4-rule', k === 7);
    K.on(a, 'tgolang-c4-moral', k >= 8);
  };
  S.push({
    level: 'mid', id: 'go-structs-methods', title: 'Structs and Methods', pillar: 'Types', file: 'wallet.go',
    tag: 'A <b>struct</b> groups fields; a <b>method</b> is a function with a receiver. A <b>pointer receiver</b> changes the original, a value receiver gets a copy.',
    code: [
      '// wallet.go · Kumo Pay (fictional)',
      'type Wallet struct {',
      '    Owner   string',
      '    Balance int // yen',
      '}',
      '',
      'func (w Wallet) CanPay(yen int) bool {',
      '    return w.Balance >= yen',
      '}',
      '',
      'func (w *Wallet) Pay(yen int) error {',
      '    if !w.CanPay(yen) {',
      '        return ErrLowBalance',
      '    }',
      '    w.Balance -= yen',
      '    return nil',
      '}',
      '',
      '// takes a copy: the caller sees nothing',
      'func badPay(w Wallet, yen int) {',
      '    w.Balance -= yen',
      '}',
      '',
      'ken := Wallet{Owner: "Ken",',
      '    Balance: 5000}',
      'badPay(ken, 1200)    // ken: 5000',
      'ken.Pay(1200)        // ken: 3800',
      'err := ken.Pay(9000) // ErrLowBalance'
    ].join('\n'),
    html: svg(wire('tgolang-c4-wc', 'M 390 132 L 390 166', { cls: 'dashed' }) +
        wire('tgolang-c4-wp', 'M 530 210 C 500 210, 500 90, 492 80', { cls: 'tgolang-blue' })) +
      K.box('tgolang-c4-ty', 20, 16, 230, '<div class="tgolang-hd">' + esc(C4.code.type) + '</div>' +
        C4.code.f.map(function (r, i) { return K.field('tgolang-c4-tf' + i, r[0], r[1]); }).join(''), 'purple') +
      K.box('tgolang-c4-ken', 290, 16, 200, '<div class="tgolang-hd">' + C4.code.ken + '</div>' +
        K.field('tgolang-c4-ko', 'Owner', esc(C4.code.owner)) + K.field('tgolang-c4-kb', 'Balance', ''), 'green') +
      K.box('tgolang-c4-ms', 530, 16, 250, '<div class="tgolang-hd">Methods of Wallet</div>' +
        C4.code.m.map(function (r, i) { return K.field('tgolang-c4-m' + i, esc(r[0]), r[1]); }).join(''), 'blue') +
      K.box('tgolang-c4-cp', 290, 170, 200, '<div class="tgolang-hd">' + esc(C4.code.copyHd) + '</div>' +
        K.field('tgolang-c4-co', 'Owner', esc(C4.code.owner)) + K.field('tgolang-c4-cb', 'Balance', String(D4_AFTER)), 'amber') +
      K.box('tgolang-c4-pay', 530, 170, 250, '<div class="tgolang-hd">' + esc(C4.code.payHd) + '</div>' +
        K.field('tgolang-c4-pw', 'w', esc(C4.code.ptr)) + '<div class="tgolang-sub">Works on the original value</div>', 'blue') +
      K.chip('tgolang-c4-err', 530, 290, esc(C4.code.err), 'red') +
      K.note('tgolang-c4-exp', 20, 170, 240, 'A capital first letter <b>exports</b> a name: Owner, Balance, Pay. badPay is only visible inside its package.', 'purple') +
      K.note('tgolang-c4-rule', 20, 300, 470, 'In real code, do not mix: once one method needs a pointer receiver, give all methods of the type pointer receivers.', 'amber') +
      K.moral('tgolang-c4-moral', 'Value receivers read a copy; pointer receivers change the original'),
    steps: K.steps(R4, [
      [[1, 2, 3, 4], 'A <b>struct</b> groups named fields into one type. Go has no classes: structs plus methods do that job.', 3400],
      [[23, 24], 'A <b>struct literal</b> makes a value. Naming the fields keeps it readable and safe when fields are added later.', 3600, 'tgolang-c4-ken'],
      [[6, 7, 8], 'A <b>method</b> is a function with a <b>receiver</b> before its name. CanPay only reads, so a value receiver is fine.', 3800, 'tgolang-c4-ms'],
      [[18, 19, 20, 21, 25], 'Go passes arguments <b>by value</b>. badPay changes its own copy to 3800; ken still has <b>5000</b>.', 4000, 'tgolang-c4-cp'],
      [[10, 14, 26], 'A <b>pointer receiver</b> (*Wallet) works on the original: ken.Pay(1200) brings ken to <b>3800</b>. Go takes &amp;ken for you.', 4200, 'tgolang-c4-kbv'],
      [[11, 12, 27], 'Pay checks first: 3800 is less than 9000, so it returns <b>ErrLowBalance</b> and the balance stays the same.', 3800, 'tgolang-c4-err'],
      [[2, 3, 10], 'A capital first letter <b>exports</b> a name (Owner, Pay). Lower-case names like badPay stay inside the package.', 3800, 'tgolang-c4-exp'],
      [[6, 10], 'This example mixes receivers to show the difference. Real code keeps one kind per type, usually pointers.', 3800, 'tgolang-c4-rule'],
      [[10], 'Value receivers read a copy; <b>pointer receivers</b> change the original.', 3200]
    ])
  });

  /* ======================= 5. Interfaces ======================= */
  var C5 = { code: {
    iface: 'Send(to, msg string) error',
    impl: [['Email', 'From: "desk@hoshi.example"'], ['SMS', 'Sender: "HOSHI"'], ['*fake', 'sent: []string']],
    remind: 'Remind(n Notifier, to)',
    ival: [['Email', '{desk@hoshi.example}'], ['SMS', '{HOSHI}']],
    check: 'var _ Notifier = (*fake)(nil)  ✓ build',
    small: ['io.Reader     Read(p []byte) (int, error)', 'io.Writer     Write(p []byte) (int, error)', 'fmt.Stringer  String() string', 'error         Error() string']
  } };
  var R5 = function (a, k) {
    K.on(a, 'tgolang-c5-if', true);
    K.on(a, 'tgolang-c5-i0 tgolang-c5-w0', k >= 1);
    K.on(a, 'tgolang-c5-i1 tgolang-c5-w1', k >= 2);
    K.on(a, 'tgolang-c5-i2 tgolang-c5-w2', k >= 6);
    K.on(a, 'tgolang-c5-rm tgolang-c5-wr', k >= 3);
    K.on(a, 'tgolang-c5-iv', k === 4 || k === 5);
    var v = C5.code.ival[k >= 5 ? 1 : 0];
    a.text('tgolang-c5-iv0v', esc(v[0]));
    a.text('tgolang-c5-iv1v', esc(v[1]));
    K.cls(a, 'tgolang-c5-i0', 'glow', k === 4);
    K.cls(a, 'tgolang-c5-i1', 'glow', k === 5);
    K.cls(a, 'tgolang-c5-i2', 'glow', k === 6);
    K.on(a, 'tgolang-c5-ck', k === 7);
    K.on(a, 'tgolang-c5-sm', k === 8);
    K.on(a, 'tgolang-c5-moral', k >= 9);
    if (k === 4) a.send('tgolang-c5-rm', 'tgolang-c5-i0', 'Send');
    if (k === 5) a.send('tgolang-c5-rm', 'tgolang-c5-i1', 'Send');
  };
  S.push({
    level: 'mid', id: 'go-interfaces', title: 'Interfaces', pillar: 'Interfaces', file: 'notify.go',
    tag: 'An <b>interface</b> lists methods. Any type that has them <b>satisfies</b> it automatically, so code can depend on behaviour, not on concrete types.',
    code: [
      '// notify.go · Hoshi Clinic (fictional)',
      'type Notifier interface {',
      '    Send(to, msg string) error',
      '}',
      '',
      'type Email struct{ From string }',
      'func (Email) Send(to, msg string) error {',
      '    return smtpSend(to, msg)',
      '}',
      'type SMS struct{ Sender string }',
      'func (SMS) Send(to, msg string) error {',
      '    return gatewaySend(to, msg)',
      '}',
      '',
      'func Remind(n Notifier, to string) error {',
      '    return n.Send(to, "Visit at 10:00")',
      '}',
      '',
      'Remind(Email{From: "desk@hoshi.example"},',
      '    "mika@example.com")',
      'Remind(SMS{Sender: "HOSHI"},',
      '    "090-0000-0000")',
      '',
      '// in tests: a fake that records calls',
      'type fake struct{ sent []string }',
      'func (f *fake) Send(to, _ string) error {',
      '    f.sent = append(f.sent, to)',
      '    return nil',
      '}',
      'var _ Notifier = (*fake)(nil) // check'
    ].join('\n'),
    html: svg(wire('tgolang-c5-w0', 'M 556 50 L 504 50', { cls: 'tgolang-ok' }) +
        wire('tgolang-c5-w1', 'M 556 150 C 530 150, 524 86, 500 74', { cls: 'tgolang-ok' }) +
        wire('tgolang-c5-w2', 'M 556 252 C 516 252, 504 100, 470 86', { cls: 'tgolang-ok' }) +
        wire('tgolang-c5-wr', 'M 244 176 C 280 176, 300 120, 330 90', { cls: 'tgolang-blue' })) +
      K.box('tgolang-c5-if', 300, 16, 210, '<div class="tgolang-hd">Notifier interface</div>' + K.code(C5.code.iface), 'purple') +
      C5.code.impl.map(function (r, i) {
        return K.box('tgolang-c5-i' + i, 560, 16 + i * 102, 220, '<div class="tgolang-hd">' + esc(r[0]) + '</div>' + K.code(r[1], '', true) +
          '<div class="tgolang-sub">has Send(to, msg) ✓</div>', 'green');
      }).join('') +
      K.box('tgolang-c5-rm', 20, 140, 224, '<div class="tgolang-hd">' + esc(C5.code.remind) + '</div><div class="tgolang-sub">Knows only the interface, not Email or SMS</div>', 'blue') +
      K.box('tgolang-c5-iv', 20, 262, 260, '<div class="tgolang-hd">Interface value n</div>' +
        K.field('tgolang-c5-iv0', 'type', '') + K.field('tgolang-c5-iv1', 'value', ''), 'amber') +
      K.chip('tgolang-c5-ck', 290, 300, esc(C5.code.check), 'green') +
      K.box('tgolang-c5-sm', 20, 232, 520, '<div class="tgolang-hd">Small interfaces from the standard library</div>' +
        C5.code.small.map(function (s) { return K.code(s); }).join(''), 'purple') +
      K.moral('tgolang-c5-moral', 'Depend on small interfaces; any type with the methods fits'),
    steps: K.steps(R5, [
      [[1, 2, 3], 'An <b>interface</b> is a list of methods. Notifier asks for one: Send(to, msg) error.', 3400],
      [[5, 6, 7, 8], 'Email has a Send method with that exact signature, so it <b>satisfies</b> Notifier. There is no "implements" keyword.', 3800, 'tgolang-c5-i0'],
      [[9, 10, 11, 12], 'SMS satisfies it too. Neither type mentions Notifier: the compiler checks the match <b>implicitly</b>.', 3600, 'tgolang-c5-i1'],
      [[14, 15, 16], 'Remind accepts <b>any Notifier</b>. It depends on behaviour, not on a concrete type.', 3400, 'tgolang-c5-rm'],
      [[18, 19], 'An interface value holds two things: the <b>concrete type</b> and the <b>value</b>. Here it is Email, so the call runs Email.Send.', 4000, 'tgolang-c5-iv'],
      [[20, 21], 'Same function, different value: now the type is <b>SMS</b>, and the reminder goes out by text message.', 3600, 'tgolang-c5-iv0v'],
      [[23, 24, 25, 26, 27, 28], 'Tests pass a <b>fake</b> that records calls instead of sending. No mocking library needed.', 3600, 'tgolang-c5-i2'],
      [[29], 'This line costs nothing at run time and fails the <b>build</b> if *fake ever stops satisfying Notifier.', 3600, 'tgolang-c5-ck'],
      [[1, 2], 'The standard library is built on <b>small interfaces</b>: io.Reader, io.Writer, fmt.Stringer, error. One method each.', 3800, 'tgolang-c5-sm'],
      [[14], 'Depend on <b>small interfaces</b>; any type with the right methods fits.', 3200]
    ])
  });

  /* ======================= 6. Errors as values ======================= */
  var D6 = { STOCK: 3, QTY: 5, ORDER: 42 };
  if (!(D6.STOCK < D6.QTY)) throw new Error('go-errors: data drifted');
  var C6 = { code: {
    sent: 'ErrOutOfStock', sentV: 'errors.New("out of stock")',
    frames: ['main()', 'PlaceOrder(42, "matcha", 5)', 'reserve("matcha", 5)'],
    stock: 'stock["matcha"]', qty: 'qty',
    pre3: 'order 42: ', pre2: 'reserve matcha: ', base: 'out of stock',
    out: 'order 42: reserve matcha: out of stock',
    is: 'errors.Is(err, ErrOutOfStock) → true', http: '409 Conflict · "Sold out"',
    check: 'if err != nil { … }'
  } };
  var FY6 = [16, 108, 200];
  var R6 = function (a, k) {
    K.on(a, 'tgolang-c6-se', true);
    K.on(a, 'tgolang-c6-f0', true);
    K.on(a, 'tgolang-c6-f1 tgolang-c6-f2', k >= 1);
    K.cls(a, 'tgolang-c6-sk', 'tgolang-badf', k >= 1);
    K.cls(a, 'tgolang-c6-f2', 'tgolang-hotframe', k === 1 || k === 2);
    K.cls(a, 'tgolang-c6-f1', 'tgolang-hotframe', k === 3);
    K.cls(a, 'tgolang-c6-f0', 'tgolang-hotframe', k >= 4 && k <= 7);
    K.on(a, 'tgolang-c6-ec', k >= 2 && k <= 4);
    a.move('tgolang-c6-ec', 236, (k <= 2 ? FY6[2] : k === 3 ? FY6[1] : FY6[0]) + 40);
    K.on(a, 'tgolang-c6-chk', k === 3);
    K.on(a, 'tgolang-c6-ch', k >= 2);
    K.cls(a, 'tgolang-c6-L3', 'tgolang-off', k < 4);
    K.cls(a, 'tgolang-c6-L1', 'tgolang-hit', k === 6 || k === 7);
    K.on(a, 'tgolang-c6-term', k >= 5);
    K.tset(a, 'tgolang-c6-term', '$ go run .\n' + C6.code.out);
    K.on(a, 'tgolang-c6-is', k === 6 || k === 7);
    K.on(a, 'tgolang-c6-http', k === 7);
    K.on(a, 'tgolang-c6-pn', k === 8);
    K.on(a, 'tgolang-c6-moral', k >= 9);
  };
  S.push({
    level: 'mid', id: 'go-errors', title: 'Errors as Values', pillar: 'Errors', file: 'order.go',
    tag: 'In Go a failure is a normal <b>return value</b> of type error. You check it, <b>wrap</b> it with context, and test for it with <b>errors.Is</b>.',
    code: [
      '// order.go · Mochi Mart (fictional)',
      'var ErrOutOfStock =',
      '    errors.New("out of stock")',
      '',
      'func reserve(item string, qty int) error {',
      '    if stock[item] < qty {',
      '        return fmt.Errorf("reserve %s: %w",',
      '            item, ErrOutOfStock)',
      '    }',
      '    stock[item] -= qty',
      '    return nil',
      '}',
      '',
      'func PlaceOrder(id int, item string,',
      '    qty int) error {',
      '    err := reserve(item, qty)',
      '    if err != nil {',
      '        return fmt.Errorf("order %d: %w",',
      '            id, err)',
      '    }',
      '    return nil',
      '}',
      '',
      'err := PlaceOrder(42, "matcha", 5)',
      'fmt.Println(err)',
      '// order 42: reserve matcha: out of stock',
      'if errors.Is(err, ErrOutOfStock) {',
      '    // "sold out" page, HTTP 409',
      '}',
      '// panic only for bugs, never for',
      '// expected failures like this one'
    ].join('\n'),
    html: C6.code.frames.map(function (f, i) {
        return K.box('tgolang-c6-f' + i, 20, FY6[i], 290, '<div class="tgolang-frame">' + esc(f) + '</div>' +
          (i === 2 ? K.field('tgolang-c6-sk', esc(C6.code.stock) + ' &lt; ' + C6.code.qty, D6.STOCK + ' &lt; ' + D6.QTY) : '<div class="tgolang-sub">' + (i === 0 ? 'Caller: decides what the user sees' : 'Adds the order number') + '</div>'), 'blue');
      }).join('') +
      K.chip('tgolang-c6-ec', 236, FY6[2] + 40, 'err', 'red') +
      K.chip('tgolang-c6-chk', 120, FY6[1] + 62, esc(C6.code.check), 'amber') +
      K.box('tgolang-c6-se', 340, 16, 300, '<div class="tgolang-hd">' + C6.code.sent + '</div>' + K.code(C6.code.sentV), 'red') +
      I('tgolang-c6-ch', 340, 118, '<div class="tgolang-hd" style="--c: var(--muted)">The error value, wrapped</div>' +
        '<div class="tgolang-layer" id="tgolang-c6-L3"><span class="tgolang-pre">' + esc(C6.code.pre3) + '</span>' +
        '<div class="tgolang-layer" id="tgolang-c6-L2"><span class="tgolang-pre">' + esc(C6.code.pre2) + '</span>' +
        '<div class="tgolang-layer" id="tgolang-c6-L1">' + esc(C6.code.base) + '</div></div></div>', { w: 440, cls: 'hidden' }) +
      K.term('tgolang-c6-term', 340, 262, 440) +
      K.chip('tgolang-c6-is', 340, 330, esc(C6.code.is), 'green') +
      K.chip('tgolang-c6-http', 340, 290, esc(C6.code.http), 'amber') +
      K.note('tgolang-c6-pn', 20, 300, 300, '<b>panic</b> stops the program. Keep it for bugs that should never happen, not for a sold-out item.', 'red') +
      K.moral('tgolang-c6-moral', 'Check every error, wrap it with context, test it with errors.Is'),
    steps: K.steps(R6, [
      [[1, 2], 'In Go an <b>error</b> is a plain value. A package-level <b>sentinel</b> like ErrOutOfStock names one known failure.', 3600],
      [[4, 5], 'main calls PlaceOrder, which calls reserve. Only 3 matcha are in stock and the order wants 5.', 3600, 'tgolang-c6-sk'],
      [[6, 7], 'reserve <b>returns</b> an error instead of throwing. fmt.Errorf with <b>%w</b> wraps the sentinel and adds the item.', 4000, 'tgolang-c6-ch'],
      [[15, 16], 'The caller checks <b>if err != nil</b> right after the call. Errors travel up only when you pass them on.', 3800, 'tgolang-c6-chk'],
      [[17, 18], 'PlaceOrder wraps again with the order number. Each layer adds <b>context</b>, so the final message tells the whole story.', 4000, 'tgolang-c6-L3'],
      [[23, 24, 25], 'Printed, the chain reads like a path: <b>order 42: reserve matcha: out of stock</b>.', 3600, 'tgolang-c6-term'],
      [[26], '<b>errors.Is</b> unwraps layer by layer until it finds ErrOutOfStock. Never compare error text with ==.', 3800, 'tgolang-c6-L1'],
      [[27], 'Now the caller can choose the right response: a "sold out" page, for example HTTP <b>409</b>.', 3400, 'tgolang-c6-http'],
      [[29, 30], '<b>panic</b> is for bugs (a broken invariant), not for expected failures like a sold-out item.', 3600, 'tgolang-c6-pn'],
      [[16], 'Check every error, <b>wrap</b> it with context, and test it with <b>errors.Is</b>.', 3200]
    ])
  });

  /* ======================= 7. Generics ======================= */
  var D7 = { IN: [100, 250] };
  var D7_OUT = D7.IN.map(function (p) { return p + '円'; });
  var D7_CALLS = [[3, 7], [2.5, 1.5], ['kiwi', 'apple']].map(function (p) { return p[0] > p[1] ? p[0] : p[1]; });
  if (D7_CALLS.join() !== '7,2.5,kiwi' || D7_OUT.join() !== '100円,250円') throw new Error('go-generics: data drifted');
  var C7 = { code: {
    dup: ['func MaxInt(a, b int) int', 'func MaxF64(a, b float64) float64', 'func MaxStr(a, b string) string'],
    gen: 'func Max[T cmp.Ordered](a, b T) T',
    allow: ['int  int8 … int64  uint …', 'float32  float64', 'string'],
    calls: [['Max(3, 7) → 7', 'T = int'], ['Max(2.5, 1.5) → 2.5', 'T = float64'], ['Max("kiwi", "apple") → "kiwi"', 'T = string'], ['Max([]int{1}, nil)', '✗ compile error']],
    map: 'Map[T, U any](xs []T, f func(T) U) []U', f: 'func(p int) string'
  } };
  var R7 = function (a, k) {
    K.on(a, 'tgolang-c7-d0 tgolang-c7-d1 tgolang-c7-d2', true);
    K.cls(a, 'tgolang-c7-d0 tgolang-c7-d1 tgolang-c7-d2', 'tgolang-dimmed', k >= 1);
    K.on(a, 'tgolang-c7-gen', k >= 1);
    K.on(a, 'tgolang-c7-gate', k >= 2);
    for (var i = 0; i < 4; i++) K.on(a, 'tgolang-c7-c' + i, k >= 3 + i);
    K.on(a, 'tgolang-c7-map', k >= 7);
    K.on(a, 'tgolang-c7-in0 tgolang-c7-in1 tgolang-c7-fx tgolang-c7-o0 tgolang-c7-o1 tgolang-c7-wa tgolang-c7-wb', k >= 8);
    K.on(a, 'tgolang-c7-moral', k >= 9);
  };
  S.push({
    level: 'mid', id: 'go-generics', title: 'Generics', pillar: 'Generics', file: 'generic.go',
    tag: '<b>Type parameters</b> let one function work for many types, with a <b>constraint</b> that says which types are allowed. All checked at compile time.',
    code: [
      '// generic.go · type parameters',
      'func MaxInt(a, b int) int { … }',
      'func MaxF64(a, b float64) float64 { … }',
      'func MaxStr(a, b string) string { … }',
      '',
      'func Max[T cmp.Ordered](a, b T) T {',
      '    if a > b {',
      '        return a',
      '    }',
      '    return b',
      '}',
      '',
      'Max(3, 7)            // 7: T is int',
      'Max(2.5, 1.5)        // 2.5: float64',
      'Max("kiwi", "apple") // "kiwi"',
      '// Max([]int{1}, nil) ✗ []int does',
      '// not satisfy cmp.Ordered',
      '',
      'func Map[T, U any](xs []T,',
      '    f func(T) U) []U {',
      '    out := make([]U, 0, len(xs))',
      '    for _, x := range xs {',
      '        out = append(out, f(x))',
      '    }',
      '    return out',
      '}',
      'labels := Map([]int{100, 250},',
      '    func(p int) string {',
      '        return fmt.Sprint(p, "円")',
      '    }) // ["100円" "250円"]'
    ].join('\n'),
    html: svg(wire('tgolang-c7-wa', 'M 160 345 L 196 345') + wire('tgolang-c7-wb', 'M 376 345 L 410 345')) +
      C7.code.dup.map(function (s, i) { return K.box('tgolang-c7-d' + i, 20, 16 + i * 52, 340, K.code(s), 'gray'); }).join('') +
      K.box('tgolang-c7-gen', 20, 176, 340, '<div class="tgolang-hd">One generic function</div>' + K.code(C7.code.gen), 'blue') +
      K.box('tgolang-c7-gate', 400, 16, 380, '<div class="tgolang-hd">cmp.Ordered allows</div>' +
        C7.code.allow.map(function (s) { return '<span class="tgolang-type">' + esc(s) + '</span> '; }).join('') +
        '<div class="tgolang-sub">Types that support &lt; and &gt;</div>', 'purple') +
      C7.code.calls.map(function (c, i) {
        return K.chip('tgolang-c7-c' + i, 400, 122 + i * 40, esc(c[0]) + ' <span class="tgolang-type">' + esc(c[1]) + '</span>', i === 3 ? 'red' : 'green');
      }).join('') +
      K.box('tgolang-c7-map', 20, 250, 340, K.code(C7.code.map) + '<div class="tgolang-sub"><b>any</b> = no restriction on the type</div>', 'blue') +
      D7.IN.map(function (v, i) { return K.chip('tgolang-c7-in' + i, 20 + i * 70, 330, String(v), 'gray'); }).join('') +
      K.chip('tgolang-c7-fx', 200, 330, esc(C7.code.f), 'amber') +
      D7_OUT.map(function (v, i) { return K.chip('tgolang-c7-o' + i, 414 + i * 100, 330, '"' + v + '"', 'green'); }).join('') +
      K.moral('tgolang-c7-moral', 'Write the algorithm once, keep full type checks'),
    steps: K.steps(R7, [
      [[1, 2, 3], 'Without generics you copy the same function for each type: MaxInt, MaxF64, MaxStr. Same logic three times.', 3600],
      [[5, 6, 7, 8, 9, 10], 'A <b>type parameter</b> [T …] lets one function work for many types. Generics arrived in <b>Go 1.18</b>.', 3600, 'tgolang-c7-gen'],
      [[5], 'The <b>constraint</b> cmp.Ordered says which types T may be: integers, floats and strings, the types that support &lt; and &gt;.', 4000, 'tgolang-c7-gate'],
      [[12], 'Max(3, 7): the compiler <b>infers</b> T = int from the arguments and returns <b>7</b>.', 3200, 'tgolang-c7-c0'],
      [[13], 'Max(2.5, 1.5): now T = float64 and the result is <b>2.5</b>. One body, type-checked for each use.', 3400, 'tgolang-c7-c1'],
      [[14], 'Strings compare byte by byte, so "kiwi" comes after "apple" and the result is <b>"kiwi"</b>.', 3400, 'tgolang-c7-c2'],
      [[15, 16], 'A slice has no &lt; operator, so it does not satisfy the constraint: a <b>compile error</b>, not a crash at run time.', 3800, 'tgolang-c7-c3'],
      [[18, 19, 20, 21, 22, 23, 24, 25], 'Map has two type parameters: T in, U out. <b>any</b> means no restriction at all.', 3600, 'tgolang-c7-map'],
      [[26, 27, 28, 29], 'Map turns []int{100, 250} into []string{"100円", "250円"} with the function you pass in.', 3600],
      [[5], 'Use generics when the <b>algorithm</b> is the same for many types, interfaces when types share <b>behaviour</b>. Go 1.21 also added built-in min and max.', 4200]
    ])
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'go-structs-methods': {
      facts: [['Struct literal', 'Wallet{Owner: "Ken", Balance: 5000}'], ['Value receiver', 'func (w Wallet) M(): works on a copy'],
        ['Pointer receiver', 'func (w *Wallet) M(): can change the original'], ['Exported', 'Starts with a capital letter; visible to other packages'],
        ['Embedding', 'A struct field with no name promotes the inner type\'s methods']],
      pitfalls: ['Passing a big struct by value copies it each call. Use a pointer when the struct is large or must change.',
        'A struct with a sync.Mutex inside must not be copied after first use; use pointer receivers.',
        'Unkeyed literals like Wallet{"Ken", 5000} break when someone adds a field. Name the fields.'],
      uses: ['Domain types (Order, Customer, Invoice) with methods that keep their rules in one place.',
        'Config structs filled from JSON or environment variables, with zero values as sensible defaults.'],
      interview: [{ q: 'When do you choose a pointer receiver?', a: 'When the method must change the receiver, when the struct is large, or when it holds something that must not be copied (like a mutex). Keep one receiver kind per type for consistency.' },
        { q: 'Does Go have inheritance?', a: 'No. Go uses composition: you embed one struct in another to reuse fields and methods, and interfaces for polymorphism.' }]
    },
    'go-interfaces': {
      facts: [['Implicit satisfaction', 'A type satisfies an interface by having its methods; no keyword'],
        ['Interface value', 'A pair: (concrete type, value); nil only when both are nil'],
        ['any', 'Alias for interface{}: any value at all'], ['Type switch', 'switch v := x.(type) { case Email: … }'],
        ['Method sets', 'Methods on *T are not in T\'s method set: use &v or (*T)(nil)']],
      pitfalls: ['Returning a nil *MyErr as an error gives a non-nil interface (type set, value nil). Return a literal nil instead.',
        'Defining a big interface next to its only implementation. Define small interfaces where they are used (the consumer side).',
        'Overusing any: you lose compile-time checks and need type assertions everywhere.'],
      uses: ['io.Reader and io.Writer let the same code read from a file, a network socket or a test buffer.',
        'Swapping a real payment or mail client for a fake in unit tests.'],
      interview: [{ q: 'What does "accept interfaces, return structs" mean?', a: 'Functions take the smallest interface they need, so callers can pass anything that fits, but return concrete types, so callers get every method and field without assertions.' },
        { q: 'Why can a nil pointer stored in an error interface fail an err != nil check?', a: 'The interface holds a type (the pointer type) and a nil value. An interface is nil only when both parts are nil, so err != nil is true.' }]
    },
    'go-errors': {
      facts: [['error', 'Built-in interface: Error() string'], ['%w in fmt.Errorf', 'Wraps an error so errors.Is / errors.As can find it'],
        ['errors.Is(err, target)', 'Is target anywhere in the chain?'], ['errors.As(err, &t)', 'Find an error of a given type in the chain'],
        ['errors.Join', 'Combine several errors into one (Go 1.20+)']],
      pitfalls: ['Ignoring an error with _ hides real failures; at least log it.',
        'Comparing err.Error() strings breaks as soon as someone rewords a message. Use errors.Is or errors.As.',
        'Wrapping with %v instead of %w keeps the text but breaks errors.Is.',
        'Logging and returning the same error at every layer produces duplicate log lines; handle it once, at the top.'],
      uses: ['Mapping domain errors (not found, conflict, invalid input) to HTTP status codes in one place.',
        'Retrying only temporary failures, detected with errors.Is or errors.As.'],
      interview: [{ q: 'Why does Go return errors instead of throwing exceptions?', a: 'Errors are values, so the possible failure is visible in the function signature and handled right where it happens. Control flow stays explicit; panic is kept for real bugs.' },
        { q: 'What is the difference between errors.Is and errors.As?', a: 'errors.Is checks whether a specific error value (like a sentinel) is in the chain. errors.As looks for an error of a given type and gives you that value, so you can read its fields.' }]
    },
    'go-generics': {
      facts: [['Type parameter', 'func F[T C](x T): T is chosen per call'], ['Constraint', 'An interface that limits T, e.g. cmp.Ordered'],
        ['any / comparable', 'No limit / types that support == (map keys)'], ['~int', 'Any type whose underlying type is int'],
        ['slices, maps packages', 'Generic helpers in the standard library (Go 1.21+)']],
      pitfalls: ['Making everything generic: if only one type is used today, write the plain function.',
        'Methods cannot have their own type parameters; only functions and types can.',
        'Floats are ordered, but NaN compares false with everything, so Max with NaN may surprise you.'],
      uses: ['Reusable collection helpers: filter, map, group by, set types.',
        'Typed caches and result types without interface{} and type assertions.'],
      interview: [{ q: 'When would you pick generics over an interface?', a: 'When the same algorithm runs on many types and the code needs the concrete type back (for example Max or a typed set). Interfaces fit when types share behaviour through methods.' },
        { q: 'What does the comparable constraint allow?', a: 'Types that support == and !=, which is what map keys need. Slices, maps and functions are not comparable.' }]
    }
  });
})();
