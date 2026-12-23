/* OOP track — Intermediate lessons: SOLID (S + O), exceptions, immutability, Liskov substitution.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (Java, like the rest of the track).
 * Every number on stage is computed from the fixed data in this file (checks throw if they drift), and every
 * step sets its end state, so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: intermediate.css. Every class and element id is prefixed dop-m-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dop-m-';
  /* 'a b c' → 'dop-m-a dop-m-b dop-m-c' (ids for the a.* calls) */
  var p = function (s) { return s.split(' ').map(function (k) { return P + k; }).join(' '); };
  var J = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var W = function (id, d, o) { return wire(P + id, d, o); };
  var ID = function (k) { return ' id="' + P + k + '"'; };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(p(ids), TONES); if (t) a.add(p(ids), t); };
  var moral = function (id, y, text) { return J(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= M1. SOLID: Single responsibility + Open/closed ======================= */
  var SP_ITEMS = [240, 60];                       /* desk + lamp */
  var SP_T = SP_ITEMS[0] + SP_ITEMS[1];
  var SP_RATE = 0.10, SP_COUPON = 20;
  var SP_OFF1 = Math.round(SP_T * SP_RATE);       /* member discount */
  var SP_OFF2 = SP_OFF1 + SP_COUPON;              /* member + coupon */
  var SP_PAY1 = SP_T - SP_OFF1, SP_PAY2 = SP_T - SP_OFF2;
  var SP_JOBS = [
    { m: 'total()', why: 'tax rules', cls: 'class Invoice', t: 'blue', req: 'New tax rule' },
    { m: 'print()', why: 'page layout', cls: 'class Printer', t: 'purple', req: 'New PDF layout' },
    { m: 'save()', why: 'database', cls: 'class InvoiceRepo', t: 'amber', req: 'Move to a new database' }
  ];
  if (SP_T !== 300 || SP_OFF1 !== 30 || SP_PAY1 !== 270 || SP_OFF2 !== 50 || SP_PAY2 !== 250 || SP_JOBS.length !== 3)
    throw new Error('solid-principles: data');
  var SP_CY = function (k) { return 50 + k * 92; };

  S.push({
    level: 'mid', id: 'solid-principles', title: 'SOLID: Single Responsibility & Open/Closed', pillar: 'SOLID · S O', file: 'Invoice.java',
    tag: 'Give each class <b>one reason to change</b>, and add new behaviour by <b>adding</b> code, not editing working code.',
    code: [
      '// ✗ one class, three jobs',
      'class Invoice {',
      '    double total() { /* maths */ }',
      '    String print() { /* layout */ }',
      '    void save()    { /* SQL */ }',
      '}',
      '// ✓ S: one reason to change each',
      'class Invoice     { /* total() */ }',
      'class Printer     { /* print() */ }',
      'class InvoiceRepo { /* save()  */ }',
      '',
      '// ✓ O: open to extend, closed to edit',
      'interface Discount { double off(double t); }',
      'Discount member = t -> t * 0.10;',
      'Discount coupon = t -> 20;',
      '',
      'double pay(double t, List<Discount> ds) {',
      '    double off = 0;',
      '    for (Discount d : ds) off += d.off(t);',
      '    return t - off;',
      '}',
      'pay(' + SP_T + ', List.of(member));          // ' + SP_PAY1,
      'pay(' + SP_T + ', List.of(member, coupon));  // ' + SP_PAY2
    ].join('\n'),
    html: svg() +
      J('sp-ls', 20, 16, '<span class="region-l">S · single responsibility</span>', { w: 370, h: 366, cls: 'region hidden' }) +
      J('sp-rs', 410, 16, '<span class="region-l">O · open / closed</span>', { w: 370, h: 366, cls: 'region hidden' }) +
      /* the god class */
      J('sp-god', 40, 46, '<div class="hd">class Invoice</div>' +
        SP_JOBS.map(function (j, k) {
          return '<div class="field"' + ID('sp-gf' + k) + '><span>' + j.m + '</span><i>' + j.why + '</i></div>';
        }).join(''), { w: 330, cls: 'card gray hidden' }) +
      SP_JOBS.map(function (j, k) {
        return J('sp-c' + k, 40, 214 + k * 40, j.req, { cls: 'chip ' + j.t + ' hidden' });
      }).join('') +
      J('sp-bad', 40, 340, SP_JOBS.length + ' reasons to change, 1 class', { cls: 'badge red hidden' }) +
      /* after the split */
      SP_JOBS.map(function (j, k) {
        return J('sp-s' + k, 40, SP_CY(k), '<div class="hd">' + j.cls + '</div>' +
          '<div class="field"><span>' + j.m + '</span><i>' + j.why + '</i></div>', { w: 330, cls: 'card ' + j.t + ' hidden' });
      }).join('') +
      J('sp-good', 40, 340, '✓ 1 reason to change per class', { cls: 'badge green hidden' }) +
      /* open / closed */
      J('sp-pay', 430, 46, '<div class="hd">pay(' + SP_T + ', discounts)</div>' +
        '<div class="field"><span>total</span><b>' + SP_T + '</b></div>' +
        '<div class="field"><span>off</span><b' + ID('sp-off') + '>0</b></div>' +
        '<div class="field"><span>to pay</span><b' + ID('sp-to') + '>' + SP_T + '</b></div>', { w: 330, cls: 'card blue hidden' }) +
      J('sp-lock', 430, 206, '🔒 pay() is never edited', { cls: 'badge amber hidden' }) +
      J('sp-if', 430, 250, '«interface» <b>Discount</b>', { cls: 'label hidden' }) +
      J('sp-d0', 430, 276, 'member −10%', { cls: 'chip big blue hidden' }) +
      J('sp-d1', 600, 276, 'coupon −' + SP_COUPON, { cls: 'chip big purple hidden' }) +
      J('sp-new', 600, 251, 'new rule = new object', { cls: 'label hidden' }) +
      J('sp-ok', 430, 340, '✓ open to extend, closed to edit', { cls: 'badge green hidden' }) +
      moral('sp-moral', 398, 'One reason to change per class; extend by adding, not by editing'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'One <code>Invoice</code> class does three jobs: the maths, the page layout and the database work.', run: function (a) {
        a.show(p('sp-ls sp-god'));
      }, wait: 2600 },
      { line: [2, 3, 4], say: 'Each job changes for a <b>different reason</b>. Three teams now edit one class, and each edit can break the other two jobs.', run: function (a) {
        a.show(p('sp-c0 sp-c1 sp-c2'));
        [0, 1, 2].forEach(function (k) { a.send(P + 'sp-c' + k, P + 'sp-gf' + k, '✎', 'bad'); });
        a.later(750, function () { tone(a, 'sp-god', 'red'); a.flash(p('sp-god'), 'shake'); a.show(p('sp-bad')); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: '<b>S</b>ingle responsibility: split the class so that each one has exactly <b>one</b> reason to change.', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.spawn(P + 'sp-s' + k, P + 'sp-god'); });
        a.hide(p('sp-god sp-c0 sp-c1 sp-c2 sp-bad'));
        a.later(500, function () { a.show(p('sp-good')); });
      }, wait: 2800 },
      { line: [11, 12, 16], say: 'Now the discounts. <code>pay()</code> knows only the <code>Discount</code> interface, never a concrete rule.', run: function (a) {
        a.rm(p('sp-s0 sp-s1 sp-s2 sp-good'), 'glow');
        a.show(p('sp-rs sp-pay sp-if'));
      }, wait: 2600 },
      { line: [13, 18, 21], say: 'The member discount takes 10% of ' + SP_T + ', which is ' + SP_OFF1 + ', so the customer pays <b>' + SP_PAY1 + '</b>.', run: function (a) {
        a.show(p('sp-d0'));
        a.send(P + 'sp-d0', P + 'sp-off', '−' + SP_OFF1, 'ok');
        a.later(750, function () { a.set(p('sp-off'), String(SP_OFF1)); a.set(p('sp-to'), String(SP_PAY1)); a.add(p('sp-d0'), 'glow'); });
      }, wait: 2800 },
      { line: 14, say: 'Marketing wants a coupon. It is a <b>new</b> Discount object. Nobody opens <code>pay()</code> to add it.', run: function (a) {
        a.rm(p('sp-d0'), 'glow');
        a.show(p('sp-d1 sp-new sp-lock')); a.flash(p('sp-d1'));
      }, wait: 2700 },
      { line: [17, 18, 22], say: '<code>pay()</code> simply adds up every discount it is given: ' + SP_OFF1 + ' + ' + SP_COUPON + ' = ' + SP_OFF2 + ' off, so <b>' + SP_PAY2 + '</b>.', run: function (a) {
        a.send(P + 'sp-d0', P + 'sp-off', '−' + SP_OFF1, 'ok');
        a.later(300, function () { a.send(P + 'sp-d1', P + 'sp-off', '−' + SP_COUPON, 'ok'); });
        a.later(1050, function () { a.set(p('sp-off'), String(SP_OFF2)); a.set(p('sp-to'), String(SP_PAY2)); a.add(p('sp-d0 sp-d1'), 'glow'); });
      }, wait: 3000 },
      { line: [11, 16, 17, 18, 19, 20], say: '<b>O</b>pen/closed: open to extension (add a Discount), closed to modification (tested <code>pay()</code> code stays the same).', run: function (a) {
        a.rm(p('sp-d0 sp-d1'), 'glow');
        a.hide(p('sp-lock')); a.show(p('sp-ok')); a.add(p('sp-pay'), 'glow');
      }, wait: 3000 },
      { say: 'Small, focused classes plus interfaces make change cheap and safe.', run: function (a) {
        a.rm(p('sp-pay'), 'glow');
        a.show(p('sp-moral'));
      }, wait: 3500 }
    ]
  });

  /* ======================= M2. Exceptions ======================= */
  var EX_BAL0 = 100, EX_AMT = [30, 120];
  var EX_BAL1 = EX_BAL0 - EX_AMT[0];               /* after the first payment */
  var EX_SHORT = EX_AMT[1] - EX_BAL1;              /* how much is missing */
  if (EX_BAL1 !== 70 || EX_SHORT !== 50 || !(EX_AMT[0] <= EX_BAL0) || !(EX_AMT[1] > EX_BAL1)) throw new Error('exceptions: data');
  var EX_FY = [240, 150, 60];                      /* main, checkout, pay (newest on top) */
  var EX_EX = 270;
  var EX_CHK = [EX_AMT[0] + ' > ' + EX_BAL0 + ' ? no', EX_AMT[1] + ' > ' + EX_BAL1 + ' ? yes'];

  S.push({
    level: 'mid', id: 'exceptions', title: 'Exceptions: throw, catch, finally', pillar: 'Errors', file: 'Checkout.java',
    tag: 'A <b>thrown</b> exception jumps up the call stack to the nearest matching <b>catch</b>; <b>finally</b> always runs.',
    code: [
      'class NoFunds extends Exception {',
      '    NoFunds(String m) { super(m); }',
      '}',
      'class Wallet {',
      '    int balance = ' + EX_BAL0 + ';',
      '    void pay(int amt) throws NoFunds {',
      '        if (amt > balance)',
      '            throw new NoFunds("short by "',
      '                + (amt - balance));',
      '        balance -= amt;',
      '    }',
      '}',
      'void checkout(int amt) throws NoFunds {',
      '    wallet.pay(amt);      // no catch here',
      '    print("paid " + amt);',
      '}',
      'try {',
      '    checkout(' + EX_AMT[0] + ');         // ok: ' + EX_BAL1 + ' left',
      '    checkout(' + EX_AMT[1] + ');        // throws',
      '} catch (NoFunds e) {',
      '    log(e.getMessage());  // short by ' + EX_SHORT,
      '} finally {',
      '    closeReceipt();       // always runs',
      '}'
    ].join('\n'),
    html: svg() +
      J('ex-st', 20, 16, '<span class="region-l">call stack</span>', { w: 400, h: 366, cls: 'region hidden' }) +
      J('ex-f2', 40, EX_FY[2], '<div class="hd">pay(<span' + ID('ex-a2') + '>' + EX_AMT[0] + '</span>)</div>' +
        '<div class="row"><span class="chip"' + ID('ex-chk') + '>' + EX_CHK[0] + '</span></div>', { w: 360, cls: 'card blue hidden' }) +
      J('ex-f1', 40, EX_FY[1], '<div class="hd">checkout(<span' + ID('ex-a1') + '>' + EX_AMT[0] + '</span>)</div>' +
        '<div class="row"><span class="chip">wallet.pay(amt)</span><span class="chip"' + ID('ex-pr') + '>print(…)</span></div>', { w: 360, cls: 'card blue hidden' }) +
      J('ex-f0', 40, EX_FY[0], '<div class="hd">main()</div>' +
        '<div class="row"><span class="chip purple"' + ID('ex-try') + '>try</span>' +
        '<span class="chip"' + ID('ex-catch') + '>catch (NoFunds e)</span>' +
        '<span class="chip"' + ID('ex-fin') + '>finally</span></div>', { w: 360, cls: 'card gray hidden' }) +
      J('ex-top', 44, 346, '↑ newest call on top', { cls: 'label hidden' }) +
      J('ex-err', EX_EX, EX_FY[2] + 8, '⚡ NoFunds', { cls: 'chip red hidden' }) +
      J('ex-wal', 450, 40, '<div class="hd">Wallet wallet</div>' +
        '<div class="field"><span>balance</span><b' + ID('ex-bal') + '>' + EX_BAL0 + '</b></div>', { w: 320, cls: 'card green hidden' }) +
      J('ex-con', 450, 150, '<div class="hd">console</div>' +
        '<div class="dop-m-ln hidden"' + ID('ex-o0') + '>paid ' + EX_AMT[0] + '</div>' +
        '<div class="dop-m-ln dop-m-lnr hidden"' + ID('ex-o1') + '>log: short by ' + EX_SHORT + '</div>' +
        '<div class="dop-m-ln dop-m-lng hidden"' + ID('ex-o2') + '>receipt closed</div>', { w: 320, h: 150, cls: 'card gray hidden' }) +
      J('ex-skip', 450, 320, 'print("paid ' + EX_AMT[1] + '") skipped', { cls: 'badge amber hidden' }) +
      moral('ex-moral', 398, 'throw jumps to the nearest matching catch; finally always runs'),
    steps: [
      { line: 16, say: '<code>main()</code> opens a <code>try</code> block. The wallet holds ' + EX_BAL0 + '.', run: function (a) {
        a.show(p('ex-st ex-f0 ex-top ex-wal ex-con')); a.add(p('ex-try'), 'glow');
      }, wait: 2400 },
      { line: [17, 12, 13, 5, 6, 9], say: '<code>checkout(' + EX_AMT[0] + ')</code> calls <code>pay(' + EX_AMT[0] + ')</code>. ' + EX_AMT[0] + ' is not more than ' + EX_BAL0 + ', so the balance drops to <b>' + EX_BAL1 + '</b>.', run: function (a) {
        a.rm(p('ex-try'), 'glow');
        a.show(p('ex-f1')); a.later(400, function () { a.show(p('ex-f2')); });
        a.later(1000, function () { a.set(p('ex-bal'), String(EX_BAL1)); });
      }, wait: 2800 },
      { line: [14, 17], say: 'Both calls return normally, “paid ' + EX_AMT[0] + '” is printed, and their frames leave the stack.', run: function (a) {
        a.hide(p('ex-f2')); a.later(300, function () { a.hide(p('ex-f1')); a.show(p('ex-o0')); });
      }, wait: 2400 },
      { line: [18, 12, 13, 5, 6], say: 'Next, <code>checkout(' + EX_AMT[1] + ')</code> calls <code>pay(' + EX_AMT[1] + ')</code>. This time ' + EX_AMT[1] + ' is more than ' + EX_BAL1 + '.', run: function (a) {
        a.text(p('ex-a1 ex-a2'), String(EX_AMT[1])); a.text(p('ex-chk'), EX_CHK[1]); tone(a, 'ex-chk', 'red');
        a.show(p('ex-f1')); a.later(400, function () { a.show(p('ex-f2')); });
      }, wait: 2600 },
      { line: [7, 8], say: '<code>throw</code> creates a NoFunds exception with the message “short by ' + EX_SHORT + '” (' + EX_AMT[1] + ' − ' + EX_BAL1 + '). <code>balance -= amt</code> never runs.', run: function (a) {
        tone(a, 'ex-f2', 'red'); a.show(p('ex-err')); a.flash(p('ex-err'));
        a.flash(p('ex-bal'));
      }, wait: 3000 },
      { line: [5, 10], say: '<code>pay()</code> has no catch, so the exception leaves it at once. Its frame is thrown away.', run: function (a) {
        a.hide(p('ex-f2')); a.move(p('ex-err'), EX_EX, EX_FY[1] + 8); tone(a, 'ex-f1', 'red');
      }, wait: 2600 },
      { line: [12, 13, 14], say: '<code>checkout()</code> has no catch either. Its <code>print</code> is <b>skipped</b>, and the exception keeps rising.', run: function (a) {
        a.add(p('ex-pr'), 'dop-m-strike'); a.show(p('ex-skip'));
        a.later(700, function () { a.hide(p('ex-f1')); a.move(p('ex-err'), EX_EX, EX_FY[0] + 8); });
      }, wait: 2900 },
      { line: [19, 20], say: '<code>main()</code> has a catch for <b>this type</b>. It stops the exception and logs the message.', run: function (a) {
        tone(a, 'ex-catch ex-err', 'green'); a.add(p('ex-catch'), 'glow'); a.show(p('ex-o1'));
      }, wait: 2700 },
      { line: [21, 22], say: '<code>finally</code> runs whether or not anything was thrown: the place to close files, connections and receipts.', run: function (a) {
        a.rm(p('ex-catch'), 'glow'); tone(a, 'ex-fin', 'amber'); a.add(p('ex-fin'), 'glow'); a.show(p('ex-o2'));
      }, wait: 2900 },
      { say: 'Handle an error where you can do something useful about it, and clean up in finally.', run: function (a) {
        a.rm(p('ex-fin'), 'glow'); a.show(p('ex-moral'));
      }, wait: 3500 }
    ]
  });

  /* ======================= M3. Immutability ======================= */
  var IM_P0 = 500, IM_Q = 0, IM_ADD = 250;
  var IM_B = IM_P0 + IM_ADD;
  var IM_IN = ['new', 'sale'], IM_VIP = 'vip';
  var IM_TAGS = IM_IN.slice();                    /* List.copyOf: a separate copy */
  var IM_IN2 = IM_IN.concat([IM_VIP]);
  if (IM_B !== 750 || IM_TAGS.length !== 2 || IM_IN2.length !== 3) throw new Error('immutability: data');
  var imChips = function (arr, t) { return arr.map(function (s) { return '<span class="chip ' + t + '">"' + s + '"</span>'; }).join(''); };

  S.push({
    level: 'mid', id: 'immutability', title: 'Immutable Objects', pillar: 'Safe state', file: 'Money.java',
    tag: 'An <b>immutable</b> object never changes after it is built, so any code can share it safely.',
    code: [
      '// ✗ mutable: a shared object can change',
      'class Price { int cents; }',
      'Price p = new Price(); p.cents = ' + IM_P0 + ';',
      'Price q = p;          // same object!',
      'q.cents = ' + IM_Q + ';          // p.cents is ' + IM_Q + ' too',
      '',
      '// ✓ immutable: final fields, no setters',
      'final class Money {',
      '    private final int cents;',
      '    Money(int c) { cents = c; }',
      '    int cents() { return cents; }',
      '    Money plus(int c) {',
      '        return new Money(cents + c);',
      '    }',
      '}',
      'Money a = new Money(' + IM_P0 + ');',
      'Money b = a.plus(' + IM_ADD + ');  // a new object',
      '// a is still ' + IM_P0 + ', b is ' + IM_B,
      '',
      '// collections: copy, then freeze',
      'List<String> tags = List.copyOf(input);',
      'input.add("' + IM_VIP + '");   // tags not affected',
      'tags.add("x");      // throws: read-only'
    ].join('\n'),
    html: svg(
      W('im-wp', 'M 136 76 C 180 76, 180 104, 218 104') +
      W('im-wq', 'M 136 146 C 180 146, 180 122, 218 122') +
      W('im-wa', 'M 520 70 L 592 70') +
      W('im-wb', 'M 520 160 L 592 160') +
      W('im-wc', 'M 276 316 L 436 316')) +
      J('im-l', 20, 16, '<span class="region-l">✗ mutable</span>', { w: 370, h: 210, cls: 'region hidden' }) +
      J('im-r', 410, 16, '<span class="region-l">✓ immutable</span>', { w: 370, h: 210, cls: 'region hidden' }) +
      J('im-c', 20, 240, '<span class="region-l">collections</span>', { w: 760, h: 142, cls: 'region hidden' }) +
      /* mutable */
      J('im-p', 44, 60, 'Price p', { w: 92, cls: 'chip big blue hidden' }) +
      J('im-q', 44, 130, 'Price q', { w: 92, cls: 'chip big purple hidden' }) +
      J('im-po', 220, 72, '<div class="hd">Price</div>' +
        '<div class="field"><span>cents</span><b' + ID('im-pc') + '>' + IM_P0 + '</b></div>', { w: 150, cls: 'card gray hidden' }) +
      J('im-bad', 44, 186, 'p.cents is ' + IM_Q + ' too: nobody touched p', { cls: 'badge red hidden' }) +
      /* immutable */
      J('im-a', 430, 54, 'Money a', { w: 90, cls: 'chip big blue hidden' }) +
      J('im-b', 430, 144, 'Money b', { w: 90, cls: 'chip big green hidden' }) +
      J('im-ao', 596, 40, '<div class="hd">Money</div>' +
        '<div class="field"><span>🔒 cents</span><b>' + IM_P0 + '</b></div>', { w: 172, cls: 'card blue hidden' }) +
      J('im-bo', 596, 132, '<div class="hd">Money</div>' +
        '<div class="field"><span>🔒 cents</span><b>' + IM_B + '</b></div>', { w: 172, cls: 'card green hidden' }) +
      J('im-ok', 430, 192, '✓ a is still ' + IM_P0, { cls: 'badge green hidden' }) +
      /* collections */
      J('im-in', 44, 274, '<div class="hd">input · size <span' + ID('im-ins') + '>' + IM_IN.length + '</span></div>' +
        '<div class="row">' + imChips(IM_IN, 'blue') + '<span class="chip amber hidden"' + ID('im-vip') + '>"' + IM_VIP + '"</span></div>', { w: 232, cls: 'card blue hidden' }) +
      J('im-cp', 296, 290, 'List.copyOf', { cls: 'label hidden' }) +
      J('im-tg', 440, 274, '<div class="hd">🔒 tags · size ' + IM_TAGS.length + '</div>' +
        '<div class="row">' + imChips(IM_TAGS, 'green') + '</div>', { w: 200, cls: 'card green hidden' }) +
      J('im-x', 654, 302, '✗ read-only', { cls: 'badge red hidden' }) +
      moral('im-moral', 398, 'Immutable objects never change, so sharing them is always safe'),
    steps: [
      { line: [1, 2], say: 'A mutable <code>Price</code> object holds ' + IM_P0 + ' cents. Variable <code>p</code> points at it.', run: function (a) {
        a.show(p('im-l im-p im-po')); a.draw(p('im-wp'));
      }, wait: 2400 },
      { line: 3, say: '<code>q = p</code> copies the <b>reference</b>, not the object. Both names now point at the same Price.', run: function (a) {
        a.show(p('im-q')); a.draw(p('im-wq'));
      }, wait: 2400 },
      { line: 4, say: 'Code holding <code>q</code> sets cents to ' + IM_Q + ', and <code>p</code> sees ' + IM_Q + ' too. A change far away broke “your” data.', run: function (a) {
        a.send(P + 'im-q', P + 'im-pc', String(IM_Q), 'bad');
        a.later(750, function () { a.set(p('im-pc'), String(IM_Q)); tone(a, 'im-po', 'red'); a.flash(p('im-po'), 'shake'); a.show(p('im-bad')); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 10], say: 'An <b>immutable</b> class: <code>final</code> class, <code>private final</code> fields, no setters. Once built, a Money never changes.', run: function (a) {
        a.show(p('im-r im-a im-ao')); a.draw(p('im-wa'));
      }, wait: 2800 },
      { line: [11, 12, 16], say: '<code>plus(' + IM_ADD + ')</code> does not touch <code>a</code>. It returns a <b>new</b> Money holding ' + IM_B + '.', run: function (a) {
        a.send(P + 'im-ao', P + 'im-bo', '+' + IM_ADD, 'ok');
        a.later(700, function () { a.spawn(P + 'im-bo', P + 'im-ao'); });
        a.later(1100, function () { a.show(p('im-b')); a.draw(p('im-wb')); });
      }, wait: 2900 },
      { line: [15, 17], say: '<code>a</code> is still ' + IM_P0 + ', so you can pass it to any method or thread without making a copy first.', run: function (a) {
        a.show(p('im-ok')); a.add(p('im-ao'), 'glow');
      }, wait: 2700 },
      { line: [19, 20], say: 'For collections, <code>List.copyOf</code> makes a <b>read-only copy</b> of the input list.', run: function (a) {
        a.rm(p('im-ao'), 'glow');
        a.show(p('im-c im-in im-cp')); a.draw(p('im-wc'));
        a.later(600, function () { a.show(p('im-tg')); });
      }, wait: 2800 },
      { line: 21, say: 'Later someone adds “' + IM_VIP + '” to input. <code>tags</code> still holds ' + IM_TAGS.length + ' items, because it is a separate copy.', run: function (a) {
        a.show(p('im-vip')); a.set(p('im-ins'), String(IM_IN2.length)); a.add(p('im-tg'), 'glow');
      }, wait: 2800 },
      { line: 22, say: 'And nobody can change <code>tags</code> itself: <code>add()</code> throws UnsupportedOperationException.', run: function (a) {
        a.rm(p('im-tg'), 'glow');
        a.send(P + 'im-cp', P + 'im-tg', '"x"', 'bad');
        a.later(750, function () { a.flash(p('im-tg'), 'shake'); a.show(p('im-x')); });
      }, wait: 2800 },
      { say: 'Make state that never needs to change immutable; there is then nothing to protect.', run: function (a) {
        a.show(p('im-moral'));
      }, wait: 3500 }
    ]
  });

  /* ======================= M4. SOLID: Liskov substitution ======================= */
  var LV_W = 5, LV_H = 4, LV_U = 17;              /* resize() arguments; px per unit on stage */
  /* run resize() on a Rect and on a Square: returns the (w, h) after each setter */
  var lvRun = function (square) {
    var s = { w: 0, h: 0 }, out = [];
    if (square) { s.w = s.h = LV_W; } else { s.w = LV_W; }
    out.push({ w: s.w, h: s.h });
    if (square) { s.w = s.h = LV_H; } else { s.h = LV_H; }
    out.push({ w: s.w, h: s.h });
    return out;
  };
  var LV_R = lvRun(false), LV_S = lvRun(true);
  var LV_EXP = LV_W * LV_H;
  var LV_RA = LV_R[1].w * LV_R[1].h, LV_SA = LV_S[1].w * LV_S[1].h;
  if (LV_EXP !== 20 || LV_RA !== 20 || LV_SA !== 16 || LV_S[0].w !== 5 || LV_S[1].w !== 4) throw new Error('liskov-substitution: data');
  var lvPanel = function (k, title) {
    var c = k ? 'b' : 'a';
    return '<div class="hd"' + ID('lv-' + c + 'h') + '>' + title + '</div>' +
      '<div class="dop-m-read">w <b' + ID('lv-' + c + 'w') + '>0</b> · h <b' + ID('lv-' + c + 'h2') + '>0</b> · area <b' + ID('lv-' + c + 'a') + '>0</b></div>' +
      '<div class="dop-m-shape"' + ID('lv-' + c + 's') + '></div>';
  };
  var lvShow = function (a, c, st) {
    a.set(p('lv-' + c + 'w'), String(st.w)); a.set(p('lv-' + c + 'h2'), String(st.h));
    a.css(p('lv-' + c + 's'), 'width', st.w * LV_U + 'px'); a.css(p('lv-' + c + 's'), 'height', st.h * LV_U + 'px');
  };

  S.push({
    level: 'mid', id: 'liskov-substitution', title: 'SOLID: Liskov Substitution', pillar: 'SOLID · L', file: 'Shapes.java',
    tag: 'A subclass must work <b>anywhere</b> its parent works: it may add behaviour, but never break the parent’s promises.',
    code: [
      'class Rect {',
      '    protected int w, h;',
      '    void setWidth(int x)  { w = x; }',
      '    void setHeight(int y) { h = y; }',
      '    int area() { return w * h; }',
      '}',
      'class Square extends Rect {  // is-a?',
      '    void setWidth(int x)  { w = h = x; }',
      '    void setHeight(int y) { w = h = y; }',
      '}',
      'void resize(Rect r) {',
      '    r.setWidth(' + LV_W + ');',
      '    r.setHeight(' + LV_H + ');',
      '    assert r.area() == ' + LV_EXP + '; // Rect\'s promise',
      '}',
      'resize(new Rect());    // ' + LV_W + ' × ' + LV_H + ' = ' + LV_RA + ' ✓',
      'resize(new Square());  // ' + LV_H + ' × ' + LV_H + ' = ' + LV_SA + ' ✗',
      '',
      '// ✓ fix: replace the classes above',
      'interface Shape { int area(); }',
      'record Rect(int w, int h) implements Shape',
      '    { public int area() { return w * h; } }',
      'record Square(int s) implements Shape',
      '    { public int area() { return s * s; } }'
    ].join('\n'),
    html: svg(W('lv-wx', 'M 135 196 L 135 150', { marker: 'm-tri' })) +
      J('lv-rc', 30, 30, '<div class="hd">class Rect</div>' +
        '<div class="field"><span>setWidth</span><i>w only</i></div>' +
        '<div class="field"><span>setHeight</span><i>h only</i></div>', { w: 210, cls: 'card blue hidden' }) +
      J('lv-isa', 146, 160, 'extends · is-a?', { cls: 'label hidden' }) +
      J('lv-sc', 30, 198, '<div class="hd">class Square</div>' +
        '<div class="field"><span>setWidth</span><i>w = h</i></div>' +
        '<div class="field"><span>setHeight</span><i>w = h</i></div>', { w: 210, cls: 'card purple hidden' }) +
      J('lv-fn', 268, 30, '<div class="hd">resize(Rect r)</div>' +
        '<div class="field"><span>setWidth</span><b>' + LV_W + '</b></div>' +
        '<div class="field"><span>setHeight</span><b>' + LV_H + '</b></div>' +
        '<div class="field"><span>expects area</span><b>' + LV_EXP + '</b></div>', { w: 222, cls: 'card amber hidden' }) +
      J('lv-pr', 268, 194, 'Rect’s promise: setting the width leaves the height alone.', { w: 222, cls: 'dop-m-note hidden' }) +
      J('lv-broke', 268, 300, '✗ Square can’t stand in for Rect', { cls: 'badge red hidden' }) +
      /* result panels */
      J('lv-pa', 520, 30, lvPanel(0, 'resize(new Rect())'), { w: 260, h: 170, cls: 'card gray hidden' }) +
      J('lv-pb', 520, 214, lvPanel(1, 'resize(new Square())'), { w: 260, h: 170, cls: 'card gray hidden' }) +
      J('lv-ra', 660, 150, '✓ ' + LV_RA + ' = ' + LV_EXP, { cls: 'badge green hidden' }) +
      J('lv-rb', 660, 334, '✗ ' + LV_SA + ' ≠ ' + LV_EXP, { cls: 'badge red hidden' }) +
      J('lv-rb2', 660, 334, '✓ ' + LV_SA, { cls: 'badge green hidden' }) +
      /* the fix */
      J('lv-fix', 30, 30, '<div class="hd">«interface» Shape</div>' +
        '<div class="field"><span>int area()</span><i>the only promise</i></div>', { w: 460, cls: 'card blueprint purple hidden' }) +
      J('lv-r1', 30, 130, '<div class="hd">record Rect(' + LV_W + ', ' + LV_H + ')</div>' +
        '<div class="field"><span>area()</span><b>' + LV_RA + '</b></div>', { w: 222, cls: 'card blue hidden' }) +
      J('lv-r2', 268, 130, '<div class="hd">record Square(' + LV_H + ')</div>' +
        '<div class="field"><span>area()</span><b>' + LV_SA + '</b></div>', { w: 222, cls: 'card green hidden' }) +
      J('lv-ok', 30, 236, 'No setters: nothing a subtype can break', { cls: 'badge green hidden' }) +
      moral('lv-moral', 398, 'A subclass must keep every promise its parent makes'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5], say: '<code>Rect</code> has two independent setters: setting the width leaves the height alone.', run: function (a) {
        a.show(p('lv-rc'));
      }, wait: 2500 },
      { line: [6, 7, 8], say: 'In maths a square <i>is a</i> rectangle, so <code>Square extends Rect</code> and keeps both sides equal in every setter.', run: function (a) {
        a.show(p('lv-sc lv-isa')); a.draw(p('lv-wx'));
      }, wait: 2800 },
      { line: [10, 11, 12, 13, 14], say: '<code>resize()</code> accepts any Rect and trusts Rect’s promise: width ' + LV_W + ', height ' + LV_H + ', area ' + LV_EXP + '.', run: function (a) {
        a.show(p('lv-fn lv-pr'));
      }, wait: 2800 },
      { line: [15, 11, 12, 13], say: 'With a real Rect: ' + LV_W + ' × ' + LV_H + ' = <b>' + LV_RA + '</b>. The promise holds.', run: function (a) {
        a.show(p('lv-pa'));
        a.later(300, function () { lvShow(a, 'a', LV_R[0]); });
        a.later(900, function () { lvShow(a, 'a', LV_R[1]); a.set(p('lv-aa'), String(LV_RA)); a.show(p('lv-ra')); tone(a, 'lv-pa', 'green'); });
      }, wait: 2900 },
      { line: [16, 11, 7], say: 'With a Square: <code>setWidth(' + LV_W + ')</code> sets <b>both</b> sides to ' + LV_S[0].w + '…', run: function (a) {
        a.show(p('lv-pb')); tone(a, 'lv-sc', 'purple'); a.add(p('lv-sc'), 'glow');
        a.later(400, function () { lvShow(a, 'b', LV_S[0]); });
      }, wait: 2600 },
      { line: [12, 8], say: '…then <code>setHeight(' + LV_H + ')</code> sets both sides to ' + LV_S[1].h + '. The width changed behind <code>resize()</code>’s back.', run: function (a) {
        lvShow(a, 'b', LV_S[1]); a.flash(p('lv-bw'));
      }, wait: 2800 },
      { line: [13, 16], say: 'area() is ' + LV_SA + ', not ' + LV_EXP + ', so the assert fails. Square <b>cannot be substituted</b> for Rect: this inheritance breaks LSP.', run: function (a) {
        a.rm(p('lv-sc'), 'glow');
        a.set(p('lv-ba'), String(LV_SA)); a.show(p('lv-rb lv-broke')); tone(a, 'lv-pb', 'red'); a.flash(p('lv-pb'), 'shake');
      }, wait: 3200 },
      { line: [18, 19, 20, 21, 22, 23], say: 'Fix: drop the false is-a. Both shapes implement <code>Shape</code>, which promises only <code>area()</code>, and neither has setters.', run: function (a) {
        a.hide(p('lv-rc lv-sc lv-isa lv-fn lv-pr lv-broke lv-rb')); a.rm(p('lv-wx'), 'drawn');
        a.show(p('lv-fix'));
        a.later(400, function () { a.show(p('lv-r1 lv-r2 lv-ok')); });
      }, wait: 3000 },
      { line: [21, 23], say: '' + LV_RA + ' and ' + LV_SA + ' are both right for what each shape is. Code that takes a <code>Shape</code> now works with either one.', run: function (a) {
        a.text(p('lv-ah'), 'new Rect(' + LV_W + ', ' + LV_H + ')'); a.text(p('lv-bh'), 'new Square(' + LV_H + ')');
        tone(a, 'lv-pb', 'green'); a.show(p('lv-rb2')); a.add(p('lv-pa lv-pb'), 'glow');
      }, wait: 3000 },
      { say: 'If a subtype has to weaken a promise, it is not really a subtype: share an interface instead.', run: function (a) {
        a.rm(p('lv-pa lv-pb'), 'glow'); a.show(p('lv-moral'));
      }, wait: 3500 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" notes for the intermediate lessons ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'solid-principles': {
      facts: [
        ['SOLID', 'Five design rules: <b>S</b>ingle responsibility, <b>O</b>pen/closed, <b>L</b>iskov substitution, <b>I</b>nterface segregation, <b>D</b>ependency inversion.'],
        ['S', 'A class should have one reason to change, meaning one group of people who ask for its changes.'],
        ['O', 'Software should be open for extension and closed for modification: add a new class instead of editing tested code.'],
        ['How', 'Interfaces plus small classes. A new rule becomes a new implementation, for example a lambda for a functional interface.']
      ],
      pitfalls: [
        'Splitting too far: one method per class makes code hard to follow. Group by reason to change, not by line count.',
        'Building “extension points” for changes that never come. Add the interface when the second case appears.',
        'A long <code>if/else</code> or <code>switch</code> on a type code is a sign that the class is not closed for modification.'
      ],
      uses: [
        'Pricing engines: each discount or tax rule is its own small class.',
        'Report exporters: <code>CsvExporter</code>, <code>PdfExporter</code> behind one <code>Exporter</code> interface.',
        'Plug-in systems: an app loads new features without recompiling its core.'
      ],
      interview: [
        { q: 'What does “one reason to change” mean?', a: 'A class should serve one actor or concern. If finance, design and operations all ask for edits to the same class, it has three responsibilities and should be split.' },
        { q: 'How do you add a new behaviour without editing existing code?', a: 'Depend on an interface and add a new implementation (a new class or lambda). The calling code stays the same, which is the open/closed principle.' },
        { q: 'Which SOLID rule does Interface segregation add?', a: 'Clients should not depend on methods they do not use: prefer several small interfaces to one large one.' }
      ]
    },

    'exceptions': {
      facts: [
        ['Checked', 'Subclasses of <code>Exception</code> (not <code>RuntimeException</code>): the compiler forces you to catch them or declare <code>throws</code>.'],
        ['Unchecked', '<code>RuntimeException</code> and its subclasses, such as <code>NullPointerException</code>: usually programming bugs.'],
        ['Propagation', 'An uncaught exception leaves each method at once and travels up the call stack to the first matching <code>catch</code>.'],
        ['finally', 'Runs after the try (and any catch), whether or not an exception was thrown. try-with-resources closes resources for you.']
      ],
      pitfalls: [
        'An empty <code>catch {}</code> hides the error. At least log it, or let it propagate.',
        'Catching <code>Exception</code> everywhere also swallows bugs you did not expect.',
        'Returning from <code>finally</code> discards the exception that was on its way.',
        'Naming: Java convention ends exception class names with “Exception”, e.g. <code>NoFundsException</code>.'
      ],
      uses: [
        'Validating input: throw <code>IllegalArgumentException</code> for a bad argument.',
        'Business rules: a custom <code>InsufficientFundsException</code> carries details for the caller.',
        'Resources: <code>try (var in = new FileInputStream(f)) { … }</code> always closes the file.'
      ],
      interview: [
        { q: 'Checked vs unchecked exceptions?', a: 'Checked exceptions must be caught or declared, for expected failures the caller can handle (I/O, business rules). Unchecked ones extend RuntimeException and usually signal bugs.' },
        { q: 'When does finally not run?', a: 'Almost always it runs. Exceptions: the JVM exits (<code>System.exit</code>), the thread is killed, or the machine crashes.' },
        { q: 'Where should you catch an exception?', a: 'Where you can do something useful: retry, use a default, or tell the user. Otherwise let it propagate to a layer that can.' }
      ]
    },

    'immutability': {
      facts: [
        ['Recipe', '<code>final</code> class, <code>private final</code> fields, no setters, set everything in the constructor.'],
        ['Changes', 'Methods like <code>plus()</code> return a <b>new</b> object instead of changing this one.'],
        ['Records', '<code>record Money(int cents) {}</code> gives final fields, a constructor, <code>equals</code> and <code>hashCode</code> in one line.'],
        ['Collections', '<code>List.copyOf</code>, <code>List.of</code> and <code>Map.of</code> create unmodifiable collections.']
      ],
      pitfalls: [
        'A <code>final</code> field that holds a mutable list can still be changed through the list: copy it defensively.',
        '<code>Collections.unmodifiableList(x)</code> is only a read-only <b>view</b>; changes to <code>x</code> still show through.',
        'Returning an internal array or list from a getter lets callers change your object.'
      ],
      uses: [
        '<code>String</code>, <code>Integer</code>, <code>LocalDate</code> and <code>BigDecimal</code> are all immutable.',
        'Map keys and set elements: their hash code must never change.',
        'Sharing data between threads without locks.'
      ],
      interview: [
        { q: 'Why are immutable objects thread-safe?', a: 'Their state never changes after construction, so threads cannot see a half-updated object and no locking is needed.' },
        { q: 'How do you make a class with a List field immutable?', a: 'Copy the list in the constructor (<code>List.copyOf</code>), keep it private and final, and never expose a mutable version.' },
        { q: 'What is the cost of immutability?', a: 'Every change creates a new object. Usually cheap, but for heavy updates use a mutable builder, then freeze the result.' }
      ]
    },

    'liskov-substitution': {
      facts: [
        ['Rule', 'If S is a subtype of T, code that uses a T must work correctly when given an S.'],
        ['Contract', 'A subtype may not demand more (stronger preconditions) or promise less (weaker postconditions) than its parent.'],
        ['Test', 'Run the parent’s tests against the subclass. If any fail, the is-a is false.'],
        ['SOLID', 'The “L”. It decides when inheritance is safe; composition is the usual way out.']
      ],
      pitfalls: [
        'Overriding a method to throw <code>UnsupportedOperationException</code> breaks callers that trusted the parent.',
        'Using <code>instanceof</code> checks to handle one subclass specially is a sign the hierarchy breaks LSP.',
        'Real-world “is a” (a square is a rectangle) does not always mean code “is a”: behaviour decides.'
      ],
      uses: [
        'Collections: any <code>List</code> implementation works where a <code>List</code> is expected.',
        'Plug-in interfaces: every <code>PaymentGateway</code> must honour the same contract.',
        'Test doubles: a fake repository must behave like the real one for tests to mean anything.'
      ],
      interview: [
        { q: 'Why does Square extends Rectangle break LSP?', a: 'Rectangle promises that its sides can be set independently. Square must change both sides together, so code that relies on the promise gets a wrong area.' },
        { q: 'How do you fix an LSP violation?', a: 'Remove the false inheritance: share a smaller interface that both types can honour fully, or use composition.' },
        { q: 'How does LSP relate to design by contract?', a: 'A subtype may weaken preconditions and strengthen postconditions, never the reverse, and must keep the parent’s invariants.' }
      ]
    }
  });
})();
