/* OOP track — REAL-WORLD lessons (level 'pro'): applied cases at fictional companies.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (Java, like the rest of the track).
 * Every number on stage is computed from the fixed data below, with a check that throws if it drifts,
 * and every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * Every CSS class and element id is prefixed dop-p- (styles in realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dop-p-';
  /* 'a b c' -> 'dop-p-a dop-p-b dop-p-c' */
  var q = function (s) { return s.split(' ').map(function (x) { return P + x; }).join(' '); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var money = function (c) { return '$' + (c / 100).toFixed(2); };

  var S = [];

  /* ======================= 1. Refactoring a God Class ======================= */
  var GC_JOBS = [
    { name: 'validation', cls: 'OrderValidator', t: 'blue' },
    { name: 'pricing', cls: 'PriceCalculator', t: 'amber' },
    { name: 'storage', cls: 'OrderRepository', t: 'purple' },
    { name: 'notifications', cls: 'OrderNotifier', t: 'green' }
  ];
  /* [method, job index] */
  var GC_M = [
    ['checkItems()', 0], ['subtotal()', 1], ['saveOrder()', 2],
    ['sendEmail()', 3], ['checkStock()', 0], ['coupon()', 1],
    ['loadOrder()', 2], ['sendSms()', 3], ['checkAddress()', 0],
    ['addTax()', 1], ['shipping()', 1], ['buildReceipt()', 3]
  ];
  /* job index of each commit to OrderService.java last month */
  var GC_COMMITS = [1, 1, 3, 0, 1, 3, 2, 1, 0, 3];
  var GC_TESTS = 6;
  var GC_NM = GC_JOBS.map(function (j, k) { return GC_M.filter(function (m) { return m[1] === k; }).length; });
  var GC_NC = GC_JOBS.map(function (j, k) { return GC_COMMITS.filter(function (c) { return c === k; }).length; });
  var GC_TOTAL = GC_M.length + 1;   /* + place() */
  var GC_MAXM = Math.max.apply(null, GC_NM);
  var GC_MAXC = Math.max.apply(null, GC_NC);
  if (GC_NM.join() !== '3,4,2,3' || GC_NC.join() !== '2,4,1,3' || GC_TOTAL !== 13 ||
      GC_COMMITS.length !== 10 || GC_MAXM !== 4) throw new Error('op-refactor-god-class: data');
  var GC_OF = function (j) { return range(GC_M.length).filter(function (k) { return GC_M[k][1] === j; }); };
  var gcMid = function (k) { return 'gc-m' + k; };
  var gcCard = function (j) {
    return I(P + 'gc-c' + j, 410, 30 + j * 82,
      '<div class="hd">class ' + GC_JOBS[j].cls + ' <small class="' + P + 'sub hidden" id="' + P + 'gc-c' + j + 's">' +
        GC_NM[j] + ' methods · ' + GC_NC[j] + ' commits</small></div>' +
      '<div class="' + P + 'chips">' + GC_OF(j).map(function (k) {
        return '<span class="chip ' + P + 'm ' + GC_JOBS[j].t + '">' + GC_M[k][0] + '</span>';
      }).join('') + '</div>', { w: 370, cls: 'card ' + GC_JOBS[j].t + ' hidden' });
  };
  var gcExtract = function (a, j) {
    var ids = GC_OF(j).map(function (k) { return P + gcMid(k); });
    a.send(ids[0], P + 'gc-c' + j, GC_JOBS[j].cls, 'ok');
    a.later(700, function () {
      a.add(ids, P + 'gone');
      a.show(P + 'gc-c' + j);
    });
  };
  var GC_WIRES = range(4).map(function (j) {
    var y = 30 + j * 82 + 36;
    return wire(P + 'gc-w' + j, 'M 352 78 C 384 78, 380 ' + y + ', 408 ' + y);
  }).join('');

  S.push({
    level: 'pro', id: 'op-refactor-god-class', title: 'Refactoring a God Class', pillar: 'Refactoring', file: 'OrderService.java',
    tag: 'One class that does everything slows every team down. Pin its behaviour with tests, then <b>move one job at a time</b>.',
    code: [
      '// before: 4 jobs in 1 class, 13 methods',
      'class OrderService {',
      '    void place(Order o) { ... }',
      '    void checkStock(Order o) { ... }',
      '    long addTax(long cents) { ... }',
      '    void sendEmail(Order o) { ... }',
      '}',
      '// 1. pin today\'s behaviour with tests',
      '@Test void sampleOrderStaysSame() {...}',
      '// 2. extract one job at a time',
      'class PriceCalculator {',
      '    long total(Order o) { ... }',
      '}',
      'class OrderService {   // 3. coordinator',
      '    private final OrderValidator check;',
      '    private final PriceCalculator price;',
      '    private final OrderRepository repo;',
      '    private final OrderNotifier notify;',
      '    void place(Order o) {',
      '        check.validate(o);',
      '        o.setTotal(price.total(o));',
      '        repo.save(o);',
      '        notify.confirm(o);',
      '    }',
      '}'
    ].join('\n'),
    html: svg(GC_WIRES) +
      I(P + 'gc-svc', 20, 30,
        '<div class="hd">class OrderService <small class="' + P + 'sub" id="' + P + 'gc-n">' + GC_TOTAL + ' methods</small></div>' +
        '<div class="' + P + 'chips">' +
          '<span class="chip ' + P + 'm purple" id="' + P + 'gc-mp">place()</span>' +
          GC_M.map(function (m, k) { return '<span class="chip ' + P + 'm" id="' + P + gcMid(k) + '">' + m[0] + '</span>'; }).join('') +
        '</div>' +
        '<div class="' + P + 'legend hidden" id="' + P + 'gc-leg">' + GC_JOBS.map(function (j) {
          return '<span class="' + j.t + '"><i></i>' + j.name + '</span>';
        }).join('') + '</div>', { w: 332, cls: 'card gray hidden' }) +
      I(P + 'gc-cm', 20, 252,
        '<div class="hd">commits to OrderService.java · last month</div>' +
        GC_JOBS.map(function (j, k) {
          return '<div class="' + P + 'brow ' + j.t + '"><span class="' + P + 'bl">' + j.name + '</span>' +
            '<span class="' + P + 'bar"><i id="' + P + 'gc-b' + k + '"></i></span><b>' + GC_NC[k] + '</b></div>';
        }).join('') +
        '<p class="' + P + 'note">' + GC_COMMITS.length + ' commits from ' + GC_JOBS.length + ' teams, all in one file</p>',
        { w: 332, cls: 'card red hidden' }) +
      GC_JOBS.map(function (j, k) { return gcCard(k); }).join('') +
      I(P + 'gc-t', 410, 362, '✓ <b>' + GC_TESTS + ' / ' + GC_TESTS + '</b> pinned tests pass', { cls: 'chip green hidden' }) +
      I(P + 'gc-after', 20, 252,
        '<div class="hd">after the refactor</div>' +
        '<div class="field"><span>largest class</span><b>' + GC_MAXM + ' methods, was ' + GC_TOTAL + '</b></div>' +
        '<div class="field"><span>teams per class</span><b>1, was ' + GC_JOBS.length + '</b></div>' +
        '<div class="field"><span>a pricing change edits</span><b>PriceCalculator only</b></div>',
        { w: 332, cls: 'card green hidden' }) +
      moral('gc-moral', 404, 'Pin the behaviour with tests, then move one job at a time'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'At Kumo Market, <code>OrderService</code> started small. Two years later it has <b>' + GC_TOTAL + ' methods</b>, and every team edits it.', run: function (a) {
        a.show(q('gc-svc'));
      }, wait: 2600 },
      { line: [0], say: 'Group the methods by the job they do: validation, pricing, storage and notifications. <b>4 jobs</b> means 4 different reasons to change one class.', run: function (a) {
        a.show(q('gc-leg'));
        GC_M.forEach(function (m, k) { tone(a, P + gcMid(k), GC_JOBS[m[1]].t); });
      }, wait: 3000 },
      { line: [1], say: 'Last month: <b>' + GC_COMMITS.length + ' commits from ' + GC_JOBS.length + ' teams</b>, all in this one file. Pricing alone made ' + GC_NC[1] + '. Merge conflicts every week.', run: function (a) {
        a.show(q('gc-cm'));
        GC_NC.forEach(function (n, k) { a.css(P + 'gc-b' + k, 'width', (n / GC_MAXC * 100) + '%'); });
      }, wait: 3000 },
      { line: [7, 8], say: 'Before moving anything, <b>pin today’s behaviour</b>: ' + GC_TESTS + ' tests push sample orders through <code>place()</code> and check the totals and e-mails.', run: function (a) {
        a.show(q('gc-t'));
        a.flash(q('gc-t'));
      }, wait: 2800 },
      { line: [9, 10, 11, 12], say: 'Extract one job: the ' + GC_NM[1] + ' pricing methods move to <code>PriceCalculator</code>. Run the ' + GC_TESTS + ' tests: still green.', run: function (a) {
        gcExtract(a, 1);
        a.set(q('gc-n'), (GC_TOTAL - GC_NM[1]) + ' methods');
        a.later(800, function () { a.flash(q('gc-t')); });
      }, wait: 3000 },
      { line: [9], say: 'Repeat for validation, storage and notifications, and <b>run the tests after every move</b>. Small steps keep the shop working all the time.', run: function (a) {
        [0, 2, 3].forEach(function (j, s) { a.later(s * 500, function () { gcExtract(a, j); }); });
        a.set(q('gc-n'), '1 method');
        a.later(2200, function () { a.flash(q('gc-t')); });
      }, wait: 3400 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22], say: 'What is left only <b>coordinates</b>: <code>place()</code> calls the four helpers through fields set in the constructor.', run: function (a) {
        a.add(q('gc-leg'), P + 'gone');
        tone(a, q('gc-svc'), 'purple');
        a.draw(range(4).map(function (j) { return P + 'gc-w' + j; }));
        a.add(q('gc-mp'), 'glow');
      }, wait: 3000 },
      { line: [20], say: 'A pricing change now edits <b>1 class with ' + GC_NM[1] + ' methods</b> instead of a file with ' + GC_TOTAL + ', and each class has one owning team.', run: function (a) {
        a.rm(q('gc-mp'), 'glow');
        a.hide(q('gc-cm'));
        a.show(q('gc-after') + ' ' + range(4).map(function (j) { return P + 'gc-c' + j + 's'; }).join(' '));
        a.add(q('gc-c1'), 'glow');
      }, wait: 3200 },
      { line: [13], say: 'Same behaviour, smaller pieces: the tests proved nothing broke on the way.', run: function (a) {
        a.rm(q('gc-c1'), 'glow');
        a.show(q('gc-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Designing a Payment Module ======================= */
  var PM_ORDER = 12000;   /* cents */
  var PM_M = [
    { cls: 'Card', key: 'card', bps: 290, fix: 30, t: 'blue' },
    { cls: 'Wallet', key: 'wallet', bps: 250, fix: 0, t: 'purple' },
    { cls: 'PayLater', key: 'paylater', bps: 400, fix: 0, t: 'amber' }
  ];
  var pmFee = function (m, c) { return Math.floor(c * m.bps / 10000) + m.fix; };   /* Java long division */
  var pmRule = function (m) { return (m.bps / 100).toFixed(1) + '%' + (m.fix ? ' + ' + m.fix + '¢' : ''); };
  var PM_FEE = PM_M.map(function (m) { return pmFee(m, PM_ORDER); });
  var PM_TOT = PM_FEE.map(function (f) { return PM_ORDER + f; });
  var PM_PLACES = ['checkout()', 'refund()', 'receipt()'];
  var PM_FORGOT = 1;   /* the place someone forgot to update */
  var PM_DBL = String(0.1 + 0.2);
  if (PM_FEE.join() !== '378,300,480' || PM_TOT.join() !== '12378,12300,12480' ||
      PM_DBL !== '0.30000000000000004' || 10 + 20 !== 30 || PM_PLACES.length !== 3) throw new Error('op-payment-module: data');

  var PM_X = [430, 543, 656];
  var pmImpl = function (m, k) {
    return I(P + 'pm-i' + k, PM_X[k], 168, '<div class="hd center">' + m.cls + '</div>' +
      '<div class="' + P + 'rule">' + pmRule(m) + '</div>', { w: 104, cls: 'card ' + m.t + ' hidden' });
  };
  var PM_WIRES = PM_M.map(function (m, k) {
    var x = PM_X[k] + 52;
    return wire(P + 'pm-w' + k, 'M ' + x + ' 166 C ' + x + ' 150, 595 152, 595 136', { marker: 'm-tri', cls: 'dashed' });
  }).join('');
  var pmRow = function (m, k) {
    return '<div class="field hidden ' + P + 'frow" id="' + P + 'pm-r' + k + '"><span>' + m.key + '</span><i>' + pmRule(m) +
      '</i><b class="' + m.t + '">' + money(PM_FEE[k]) + '</b></div>';
  };
  var pmPay = function (a, k) {
    a.send(P + 'pm-i' + k, P + 'pm-co', PM_M[k].key, 'ok');
    a.set(q('pm-cm'), PM_M[k].key);
    a.set(q('pm-cf'), money(PM_FEE[k]));
    a.set(q('pm-ct'), money(PM_TOT[k]));
    tone(a, q('pm-co'), PM_M[k].t);
  };

  S.push({
    level: 'pro', id: 'op-payment-module', title: 'Designing a Payment Module', pillar: 'Design case', file: 'Payments.java',
    tag: 'Put each payment method behind one <b>interface</b>, so adding a new one is a new class, not edits all over the code.',
    code: [
      '// before: switch (type) in 3 methods',
      'interface PaymentMethod {',
      '    String id();',
      '    long fee(long cents); // no double',
      '}',
      'class Card implements PaymentMethod {',
      '    public String id() { return "card"; }',
      '    public long fee(long c) {',
      '        return c * 290 / 10_000 + 30;',
      '    }',
      '}',
      'class Wallet implements PaymentMethod {',
      '    // "wallet": c * 250 / 10_000',
      '}',
      '// new method: 1 new class, 0 edits',
      'class PayLater implements PaymentMethod {',
      '    // "paylater": c * 400 / 10_000',
      '}',
      'class Checkout {',
      '    Map<String, PaymentMethod> byId;',
      '    long total(String id, long cents) {',
      '        var m = byId.get(id);',
      '        return cents + m.fee(cents);',
      '    }',
      '}'
    ].join('\n'),
    html: svg(PM_WIRES) +
      I(P + 'pm-before', 20, 30, '<div class="hd">before · OrderFlow.java</div>' +
        PM_PLACES.map(function (p, k) {
          return '<div class="field" id="' + P + 'pm-b' + k + '"><span>' + p + '</span><b id="' + P + 'pm-bv' + k + '">switch: card, wallet</b></div>';
        }).join(''), { w: 520, cls: 'card gray hidden' }) +
      I(P + 'pm-bx', 20, 190, PM_PLACES.length + ' places to edit, 1 forgotten: refunds crash', { cls: 'badge red hidden' }) +
      I(P + 'pm-if', 430, 30, '<div class="hd">«interface» PaymentMethod</div>' +
        '<div class="field"><span>id()</span><i>String</i></div>' +
        '<div class="field"><span>fee(cents)</span><i>long</i></div>', { w: 330, cls: 'card blueprint purple hidden' }) +
      PM_M.map(pmImpl).join('') +
      I(P + 'pm-co', 430, 250, '<div class="hd">Checkout.total(id, 12000)</div>' +
        '<div class="field"><span>method</span><b id="' + P + 'pm-cm">–</b></div>' +
        '<div class="field"><span>fee</span><b id="' + P + 'pm-cf">–</b></div>' +
        '<div class="field"><span>total</span><b id="' + P + 'pm-ct">–</b></div>', { w: 330, cls: 'card gray hidden' }) +
      I(P + 'pm-tab', 20, 30, '<div class="hd">fee on a ' + money(PM_ORDER) + ' order</div>' +
        PM_M.map(pmRow).join(''), { w: 360, cls: 'card gray hidden' }) +
      I(P + 'pm-cents', 20, 200, '<div class="hd">money as long cents</div>' +
        '<div class="field ' + P + 'dbl"><span>double: 0.1 + 0.2</span><b class="red">' + PM_DBL + '</b></div>' +
        '<div class="field ' + P + 'dbl"><span>cents: 10 + 20</span><b class="green">30</b></div>', { w: 380, cls: 'card amber hidden' }) +
      I(P + 'pm-cmp', 20, 200, '<div class="hd">adding PayLater</div>' +
        '<div class="field"><span>before</span><b class="red">' + PM_PLACES.length + ' edits, 1 missed</b></div>' +
        '<div class="field"><span>after</span><b class="green">1 new class, 0 edits</b></div>', { w: 360, cls: 'card green hidden' }) +
      moral('pm-moral', 404, 'Code to the interface: new payment method = new class, no edits'),
    steps: [
      { line: [0], say: 'Kumo Pay’s checkout takes card and wallet. The old code <b>switches on a type string</b> in ' + PM_PLACES.length + ' different methods.', run: function (a) {
        a.show(q('pm-before'));
      }, wait: 2600 },
      { line: [0], say: 'Product asks for “pay later”. Someone must find and edit <b>all ' + PM_PLACES.length + ' switches</b>. They miss <code>refund()</code>, and refunds crash in production.', run: function (a) {
        PM_PLACES.forEach(function (p, k) {
          var bad = k === PM_FORGOT;
          a.set(P + 'pm-bv' + k, bad ? 'switch: card, wallet ✗' : 'switch: card, wallet, paylater');
          tone(a, P + 'pm-bv' + k, bad ? 'red' : 'amber');
        });
        a.show(q('pm-bx'));
        a.flash(P + 'pm-b' + PM_FORGOT, 'shake');
      }, wait: 3200 },
      { line: [1, 2, 3, 4], say: 'The redesign: turn the part that varies into an <b>interface</b>. Every payment method knows its id and its fee.', run: function (a) {
        a.hide(q('pm-before pm-bx'));
        a.show(q('pm-if'));
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9, 10, 11, 12, 13], say: '<code>Card</code> and <code>Wallet</code> implement it. On a ' + money(PM_ORDER) + ' order the card fee is <b>' + money(PM_FEE[0]) + '</b> and the wallet fee is <b>' + money(PM_FEE[1]) + '</b>.', run: function (a) {
        a.show(q('pm-i0 pm-i1 pm-tab pm-r0 pm-r1'));
        a.draw(q('pm-w0 pm-w1'));
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: '<code>Checkout</code> only knows the interface. It looks up the method by id and adds its fee: card gives <b>' + money(PM_TOT[0]) + '</b>.', run: function (a) {
        a.show(q('pm-co'));
        pmPay(a, 0);
      }, wait: 3000 },
      { line: [3, 8], say: 'Fees are <b>whole cents in a long</b>, never a double: in a double, 0.1 + 0.2 is ' + PM_DBL + '. Cents stay exact.', run: function (a) {
        a.show(q('pm-cents'));
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'Now “pay later” is <b>one new class</b> registered in the map. Checkout, Card and Wallet need <b>0 edits</b>.', run: function (a) {
        a.show(q('pm-i2 pm-r2'));
        a.draw(q('pm-w2'));
        a.flash(q('pm-i2'));
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'The same <code>total()</code> call works for it at once: fee <b>' + money(PM_FEE[2]) + '</b>, total <b>' + money(PM_TOT[2]) + '</b>.', run: function (a) {
        pmPay(a, 2);
      }, wait: 2800 },
      { line: [14], say: 'Before: ' + PM_PLACES.length + ' edits and one missed. After: 1 new class and nothing else touched.', run: function (a) {
        a.hide(q('pm-cents'));
        a.show(q('pm-cmp pm-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Testing with Test Doubles ======================= */
  var TD_RATE = 50;   /* cents per late day */
  var TD_TODAY = Date.UTC(2026, 2, 10);   /* March 10 */
  var TD_CASES = [
    { due: Date.UTC(2026, 2, 4), dueTxt: 'Mar 4' },
    { due: Date.UTC(2026, 2, 12), dueTxt: 'Mar 12' }
  ];
  var tdDays = function (c) { return Math.round((TD_TODAY - c.due) / 86400000); };
  var TD_D = TD_CASES.map(tdDays);
  var TD_FEE = TD_D.map(function (d) { return Math.max(0, d) * TD_RATE; });
  var TD_N = 40, TD_REAL_MS = 1200, TD_FAKE_MS = 2;
  var TD_REAL = TD_N * TD_REAL_MS, TD_FAKE = TD_N * TD_FAKE_MS;
  if (TD_D.join() !== '6,-2' || TD_FEE.join() !== '300,0' || TD_REAL !== 48000 || TD_FAKE !== 80) throw new Error('op-test-doubles: data');
  var tdSec = function (ms) { return (ms / 1000) + ' s'; };
  var tdCalls = function (k) { return k < 0 || !TD_FEE[k] ? '[ ]' : '[' + TD_FEE[k] + ']'; };

  var TD_W = {
    pc: 'M 288 88 C 262 88, 262 105, 236 105', pp: 'M 288 118 C 262 118, 262 225, 236 225',
    tc: 'M 512 88 C 545 88, 545 105, 578 105', tp: 'M 512 118 C 545 118, 545 225, 578 225'
  };
  var tdRun = function (a, k) {
    var c = TD_CASES[k], f = TD_FEE[k];
    a.show(q('td-run'));
    a.set(q('td-rh'), 'test ' + (k + 1) + ' · bill(' + c.dueTxt + ')');
    a.set(q('td-rd'), String(TD_D[k]));
    a.set(q('td-rf'), f + '¢');
    tone(a, q('td-rf'), f ? 'amber' : 'gray');
    a.set(q('td-calls'), tdCalls(k));
    if (f) a.send(P + 'td-lf', P + 'td-spy', 'charge(' + f + ')', 'ok');
    a.show(q('td-ok'));
    a.set(q('td-okt'), f ? 'calls == [' + f + ']' : 'calls == [ ]');
    a.later(700, function () { a.flash(q('td-ok')); });
  };

  S.push({
    level: 'pro', id: 'op-test-doubles', title: 'Testing with Test Doubles', pillar: 'Testing', file: 'LateFeesTest.java',
    tag: 'Pass collaborators in through interfaces, then swap in a <b>stub</b> clock and a <b>spy</b> gateway to get fast, repeatable tests.',
    code: [
      'interface Clock { LocalDate today(); }',
      'interface Gateway { void charge(long c); }',
      '// prod: SystemClock, BankGateway',
      'record LateFees(Clock clock, Gateway pay) {',
      '    void bill(LocalDate due) {',
      '        long d = DAYS.between(due,',
      '                clock.today());',
      '        long fee = Math.max(0, d) * 50;',
      '        if (fee > 0) pay.charge(fee);',
      '    }',
      '}',
      '// test double: records every call',
      'class SpyGateway implements Gateway {',
      '    List<Long> calls = new ArrayList<>();',
      '    public void charge(long c) {',
      '        calls.add(c);',
      '    }',
      '}',
      '@Test void sixDaysLateCosts300() {',
      '    var spy = new SpyGateway();',
      '    Clock mar10 = () -> MAR_10; // stub',
      '    new LateFees(mar10, spy).bill(MAR_4);',
      '    assertEquals(List.of(300L), spy.calls);',
      '}',
      '// due MAR_12: fee 0, spy.calls == []'
    ].join('\n'),
    html: svg(Object.keys(TD_W).map(function (k) { return wire(P + 'td-w' + k, TD_W[k]); }).join('')) +
      I(P + 'td-lp', 20, 40, '<b>production</b>', { cls: 'label hidden' }) +
      I(P + 'td-lt', 580, 40, '<b>test</b>', { cls: 'label hidden' }) +
      I(P + 'td-lf', 290, 40, '<div class="hd">record LateFees</div>' +
        '<div class="field"><span>clock</span><b id="' + P + 'td-fc">Clock</b></div>' +
        '<div class="field"><span>pay</span><b id="' + P + 'td-fp">Gateway</b></div>', { w: 220, cls: 'card blue hidden' }) +
      I(P + 'td-sc', 20, 70, '<div class="hd">SystemClock</div>' +
        '<div class="field"><span>today()</span><b class="red">real date</b></div>', { w: 214, cls: 'card gray hidden' }) +
      I(P + 'td-bg', 20, 190, '<div class="hd">BankGateway</div>' +
        '<div class="field"><span>charge()</span><b class="red">real money</b></div>' +
        '<div class="field"><span>per call</span><b class="red">' + TD_REAL_MS + ' ms</b></div>', { w: 214, cls: 'card gray hidden' }) +
      I(P + 'td-fx', 580, 70, '<div class="hd">FixedClock <small class="' + P + 'sub">stub</small></div>' +
        '<div class="field"><span>today()</span><b class="green">Mar 10</b></div>', { w: 200, cls: 'card green hidden' }) +
      I(P + 'td-spy', 580, 190, '<div class="hd">SpyGateway <small class="' + P + 'sub">spy</small></div>' +
        '<div class="field"><span>calls</span><b id="' + P + 'td-calls">[ ]</b></div>' +
        '<div class="field"><span>per call</span><b class="green">' + TD_FAKE_MS + ' ms</b></div>', { w: 200, cls: 'card green hidden' }) +
      I(P + 'td-run', 290, 164, '<div class="hd" id="' + P + 'td-rh">test</div>' +
        '<div class="field"><span>today</span><i>Mar 10</i></div>' +
        '<div class="field"><span>days late</span><b id="' + P + 'td-rd">–</b></div>' +
        '<div class="field"><span>fee</span><b id="' + P + 'td-rf">–</b></div>', { w: 220, cls: 'card amber hidden' }) +
      I(P + 'td-ok', 580, 300, '✓ <span id="' + P + 'td-okt">passed</span>', { cls: 'badge green hidden' }) +
      I(P + 'td-terms', 20, 70, '<div class="hd">kinds of test double</div>' +
        '<div class="' + P + 'term"><b>stub</b><span>returns a fixed answer (FixedClock)</span></div>' +
        '<div class="' + P + 'term"><b>spy</b><span>records the calls it gets (SpyGateway)</span></div>' +
        '<div class="' + P + 'term"><b>fake</b><span>a small working version, such as an in-memory database</span></div>' +
        '<div class="' + P + 'term"><b>mock</b><span>is told which calls to expect and fails the test otherwise</span></div>',
        { w: 250, cls: 'card purple hidden' }) +
      I(P + 'td-time', 20, 330, '<div class="' + P + 'brow red"><span class="' + P + 'bl">real bank + clock</span>' +
          '<span class="' + P + 'bar"><i id="' + P + 'td-b0"></i></span><b>' + tdSec(TD_REAL) + '</b></div>' +
        '<div class="' + P + 'brow green"><span class="' + P + 'bl">stub + spy</span>' +
          '<span class="' + P + 'bar"><i id="' + P + 'td-b1"></i></span><b>' + tdSec(TD_FAKE) + '</b></div>',
        { w: 760, cls: 'card gray ' + P + 'tight hidden' }) +
      moral('td-moral', 404, 'Inject what you do not control, then replace it in tests'),
    steps: [
      { line: [0, 1, 3], say: 'Pageturn Library charges <b>' + TD_RATE + '¢ per late day</b>. <code>LateFees</code> gets its clock and its payment gateway from outside, as two interfaces.', run: function (a) {
        a.show(q('td-lf'));
      }, wait: 2800 },
      { line: [2, 6, 8], say: 'In production the clock reads the real date and the gateway moves <b>real money</b>. A test using them is slow, costs money and gives a different answer every day.', run: function (a) {
        a.show(q('td-lp td-sc td-bg'));
        a.draw(q('td-wpc td-wpp'));
        a.set(q('td-fc'), 'SystemClock'); a.set(q('td-fp'), 'BankGateway');
        tone(a, q('td-fc td-fp'), 'red');
      }, wait: 3200 },
      { line: [20], say: 'In the test, a <b>stub</b> clock always answers March 10. A lambda is enough because <code>Clock</code> has one method.', run: function (a) {
        a.show(q('td-lt td-fx'));
        a.rm(q('td-wpc'), 'drawn'); a.draw(q('td-wtc'));
        a.set(q('td-fc'), 'FixedClock'); tone(a, q('td-fc'), 'green');
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15, 16, 17, 19], say: 'A <b>spy</b> gateway charges nobody. It only writes each call into a list, so the test can check it afterwards.', run: function (a) {
        a.show(q('td-spy'));
        a.rm(q('td-wpp'), 'drawn'); a.draw(q('td-wtp'));
        a.set(q('td-fp'), 'SpyGateway'); tone(a, q('td-fp'), 'green');
        a.add(q('td-sc td-bg'), 'dim');
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8, 21, 22], say: 'Test 1: due March 4, so <b>' + TD_D[0] + ' days late</b>. Fee = ' + TD_D[0] + ' × ' + TD_RATE + ' = <b>' + TD_FEE[0] + '¢</b>, and the spy shows exactly one charge of ' + TD_FEE[0] + '.', run: function (a) {
        tdRun(a, 0);
      }, wait: 3200 },
      { line: [7, 8, 24], say: 'Test 2: due March 12, so ' + TD_D[1] + ' days, which <code>max(0, d)</code> turns into a fee of 0. <b>No charge</b>: the spy’s list stays empty.', run: function (a) {
        tdRun(a, 1);
      }, wait: 3200 },
      { line: [11, 20], say: 'These are two kinds of <b>test double</b>. A fake and a mock are two more: pick the simplest one that lets you check what matters.', run: function (a) {
        a.hide(q('td-lp td-sc td-bg'));
        a.rm(q('td-wpc td-wpp'), 'drawn');
        a.show(q('td-terms'));
      }, wait: 3400 },
      { line: [18, 19, 20, 21, 22, 23], say: 'For ' + TD_N + ' tests: the real bank takes <b>' + tdSec(TD_REAL) + '</b>, the doubles take <b>' + tdSec(TD_FAKE) + '</b>, and the results never change with the date.', run: function (a) {
        a.show(q('td-time'));
        a.css(q('td-b0'), 'width', '100%');
        a.css(q('td-b1'), 'width', Math.max(1, TD_FAKE / TD_REAL * 100) + '%');
      }, wait: 3200 },
      { line: [3], say: 'The design made the test easy: because <code>LateFees</code> never creates its own clock or gateway, a test can hand it safe ones.', run: function (a) {
        a.show(q('td-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Designing a Library API ======================= */
  var LA_APPS = 37;
  var LA_FROM = [1, 4, 0];
  var LA_A = { pub: ['conn', 'cache', 'getRates', 'listType'], deprecates: false };
  var LA_B = { pub: ['create', 'rates', 'getRates'], deprecates: true };
  var LA_CH = [
    { m: 'conn', kind: 'change', txt: 'Swap HttpConn for a faster HTTP library' },
    { m: 'cache', kind: 'change', txt: 'Give the cache an expiry time' },
    { m: 'listType', kind: 'change', txt: 'Return a read-only list' },
    { m: 'getRates', kind: 'rename', txt: 'Rename getRates() to rates()' },
    { m: 'timeout', kind: 'add', txt: 'Add a timeout setting' }
  ];
  var laBreaks = function (d, c) {
    if (c.kind === 'add' || d.pub.indexOf(c.m) < 0) return false;
    return !(c.kind === 'rename' && d.deprecates);
  };
  var LA_RES = [LA_A, LA_B].map(function (d) { return LA_CH.map(function (c) { return laBreaks(d, c); }); });
  var LA_NB = LA_RES.map(function (r) { return r.filter(Boolean).length; });
  var LA_ADDS = LA_CH.some(function (c) { return c.kind === 'add'; });
  var laBump = function (nb) {
    var v = LA_FROM.slice();
    if (nb) { v = [v[0] + 1, 0, 0]; } else if (LA_ADDS) { v = [v[0], v[1] + 1, 0]; } else { v[2]++; }
    return v.join('.');
  };
  var LA_V = LA_NB.map(laBump);
  if (LA_NB.join() !== '4,0' || LA_V.join() !== '2.0.0,1.5.0' || LA_A.pub.length !== 4 || LA_B.pub.length !== 3) throw new Error('op-library-api: data');

  /* member rows: [key, visibility, text] */
  var LA_MA = [['conn', 'public', 'HttpConn conn'], ['cache', 'public', 'HashMap cache'],
    ['getRates', 'public', 'getRates(country)'], ['listType', 'public', '→ returns ArrayList&lt;Rate&gt;']];
  var LA_MB = [['net', 'private', 'Transport net'], ['cache', 'private', 'Map cache'],
    ['create', 'public', 'static create()'], ['rates', 'public', 'rates(to) → List&lt;Rate&gt;'],
    ['getRates', 'public', '@Deprecated getRates(to)']];
  var laCls = function (id, title, rows, d) {
    return I(P + id, 20, 30, '<div class="hd">' + title + '</div>' + rows.map(function (r, k) {
      var pub = d.pub.indexOf(r[0]) >= 0;
      return '<div class="' + P + 'mem" id="' + P + id + k + '"><i class="' + P + 'vis ' + (pub ? 'amber' : 'gray') + '">' + r[1] + '</i>' +
        '<span>' + r[2] + '</span></div>';
    }).join(''), { w: 330, cls: 'card gray hidden' });
  };
  var laFill = function (a, di) {
    LA_CH.forEach(function (c, k) {
      a.later(k * 220, function () {
        var b = LA_RES[di][k], id = P + 'la-r' + k + (di ? 'b' : 'a');
        a.set(id, b ? '✗' : '✓');
        tone(a, id, b ? 'red' : 'green');
      });
    });
  };
  var laVer = function (a, di) {
    a.show(q('la-ver') + ' ' + P + 'la-v' + di);
  };

  S.push({
    level: 'pro', id: 'op-library-api', title: 'Designing a Library API', pillar: 'API design', file: 'RateClient.java',
    tag: 'Every public member of a library is a <b>promise</b> to its users. Keep the surface small so you can change the inside freely.',
    code: [
      '// design A: everything public (v1.4)',
      'public class RateClient {',
      '    public HttpConn conn;',
      '    public HashMap<String, Rate> cache;',
      '    public ArrayList<Rate> getRates(',
      '            String country) { ... }',
      '}',
      '// design B: a small, stable surface',
      'public final class RateClient {',
      '    private final Transport net;',
      '    private final Map<String, Rate> cache;',
      '    private RateClient(Transport t) {...}',
      '    public static RateClient create() {',
      '        return new RateClient(',
      '                Transport.defaults());',
      '    }',
      '    public List<Rate> rates(String to) {',
      '        ...',
      '    }',
      '    @Deprecated(since = "1.5")',
      '    public List<Rate> getRates(String to) {',
      '        return rates(to);',
      '    }',
      '}'
    ].join('\n'),
    html: svg() +
      laCls('la-a', 'design A · class RateClient', LA_MA, LA_A) +
      laCls('la-b', 'design B · final class RateClient', LA_MB, LA_B) +
      I(P + 'la-sa', 20, 248, LA_A.pub.length + ' public promises to ' + LA_APPS + ' apps', { cls: 'chip amber hidden' }) +
      I(P + 'la-sb', 20, 248, LA_B.pub.length + ' public promises, internals hidden', { cls: 'chip green hidden' }) +
      I(P + 'la-th', 370, 30, '<span class="' + P + 'txt">planned change for next release</span>' +
        '<span class="' + P + 'cell">A</span><span class="' + P + 'cell">B</span>', { w: 410, h: 22, cls: P + 'tr ' + P + 'head hidden' }) +
      LA_CH.map(function (c, k) {
        return I(P + 'la-r' + k, 370, 58 + k * 50, '<span class="' + P + 'txt">' + c.txt + '</span>' +
          '<span class="' + P + 'cell" id="' + P + 'la-r' + k + 'a">–</span><span class="' + P + 'cell" id="' + P + 'la-r' + k + 'b">–</span>',
          { w: 410, h: 44, cls: P + 'tr gray hidden' });
      }).join('') +
      I(P + 'la-ver', 20, 290, '<div class="hd">next version (now ' + LA_FROM.join('.') + ')</div>' +
        '<div class="field hidden" id="' + P + 'la-v0"><span>design A</span><b class="red">' + LA_V[0] + ' · ' + LA_APPS + ' apps change</b></div>' +
        '<div class="field hidden" id="' + P + 'la-v1"><span>design B</span><b class="green">' + LA_V[1] + ' · 0 apps change</b></div>',
        { w: 330, cls: 'card gray hidden' }) +
      moral('la-moral', 404, 'Small public surface, private details: change the inside freely'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'Shipwise sells a shipping-rate library used by <b>' + LA_APPS + ' customer apps</b>. Design A makes everything public.', run: function (a) {
        a.show(q('la-a'));
      }, wait: 2600 },
      { line: [2, 3, 4], say: 'Every public field, method and return type is a <b>promise</b>: some app out there may read <code>conn</code> or expect an <code>ArrayList</code>.', run: function (a) {
        a.show(q('la-sa'));
        a.add(range(LA_MA.length).map(function (k) { return P + 'la-a' + k; }), P + 'hot');
      }, wait: 3000 },
      { line: [0], say: 'The team plans 5 changes for the next release. With design A, <b>' + LA_NB[0] + ' of 5 break</b> someone’s code, because each touches something public.', run: function (a) {
        a.show(q('la-th') + ' ' + range(LA_CH.length).map(function (k) { return P + 'la-r' + k; }).join(' '));
        laFill(a, 0);
      }, wait: 3400 },
      { line: [0], say: 'Breaking changes force a <b>major version</b>: ' + LA_FROM.join('.') + ' becomes ' + LA_V[0] + ', and all ' + LA_APPS + ' apps must change their code to upgrade.', run: function (a) {
        laVer(a, 0);
        a.flash(q('la-v0'), 'shake');
      }, wait: 3000 },
      { line: [7, 8, 9, 10, 11], say: 'Design B hides how it works: fields are <b>private</b>, the class is <b>final</b>, and objects come from a factory, <code>create()</code>.', run: function (a) {
        a.hide(q('la-a la-sa'));
        a.show(q('la-b'));
      }, wait: 3000 },
      { line: [12, 16], say: 'Only <b>' + LA_B.pub.length + ' things are public</b>, and <code>rates()</code> returns the <code>List</code> interface, so the list type inside can change.', run: function (a) {
        a.show(q('la-sb'));
        a.add(q('la-b2 la-b3'), P + 'hot');
      }, wait: 3000 },
      { line: [19, 20, 21], say: 'Renaming without breaking: the old <code>getRates()</code> stays as a <b>deprecated</b> alias. Old code still compiles and gets a warning; remove it in 2.0.', run: function (a) {
        a.add(q('la-b4'), P + 'hot');
        a.flash(q('la-b4'));
      }, wait: 3000 },
      { line: [8, 20], say: 'The same 5 changes against design B: <b>' + LA_NB[1] + ' break</b>. The release is a minor version, ' + LA_V[1] + ', and no app has to change.', run: function (a) {
        laFill(a, 1);
        laVer(a, 1);
      }, wait: 3400 },
      { line: [7], say: 'What you hide, you can change. What you publish, you must keep.', run: function (a) {
        a.show(q('la-moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'op-refactor-god-class': {
      facts: [
        ['God class', 'One class that knows and does too much; it usually has many fields, many methods and many reasons to change'],
        ['Characterization test', 'A test that records what the code does today, right or wrong, so a refactor can prove it changed nothing'],
        ['Extract Class', 'Move a group of fields and methods that belong together into a new class, then delegate to it'],
        ['Signals', 'Merge conflicts in one file, methods that never touch each other’s fields, and names with “and” or “Manager”']
      ],
      pitfalls: [
        'Rewriting the whole class at once: a big-bang rewrite stops feature work and hides new bugs.',
        'Refactoring without tests: you cannot tell a clean-up from a behaviour change.',
        'Splitting by technical layer only (all “helpers” together) instead of by the job and the team that changes it.'
      ],
      uses: [
        'Paying down a hotspot that appears in most bug reports or most merge conflicts.',
        'Letting two teams work in parallel without touching the same file.',
        'Preparing a part of a monolith to become its own module or service later.'
      ],
      interview: [
        { q: 'How do you refactor a large class safely?', a: 'Add characterization tests around its public behaviour, then extract one cohesive group of methods at a time into a new class, run the tests after every step, and keep each change small enough to review.' },
        { q: 'How do you decide where to split?', a: 'Group methods by the fields they use and by who asks for changes. Methods that change together and use the same data belong together; each group should have one reason to change.' },
        { q: 'What does the leftover class do after the split?', a: 'It becomes a thin coordinator: it receives the new classes through its constructor and calls them in order, with no business rules of its own.' }
      ]
    },
    'op-payment-module': {
      facts: [
        ['Open/Closed', 'Open for extension, closed for modification: new behaviour arrives as a new class, not as edits'],
        ['Replace conditional with polymorphism', 'A switch on a type code becomes one method on an interface, implemented per type'],
        ['Registry', 'A <code>Map&lt;String, PaymentMethod&gt;</code> turns an id from a request into the right object'],
        ['Money', 'Store amounts as whole cents in a <code>long</code> (or use <code>BigDecimal</code>); never use float or double']
      ],
      pitfalls: [
        'Copying the same switch into many methods: each new case must be added everywhere, and one is always missed.',
        'Using <code>double</code> for prices: rounding errors appear in totals and refunds.',
        'Making the interface too wide (refund, payout, report…) so every new method must fake parts it does not support.'
      ],
      uses: [
        'Payment, shipping or tax rules that differ by country or provider.',
        'Plugging in a test implementation that never charges a real card.',
        'Turning features on per customer by registering or removing an implementation.'
      ],
      interview: [
        { q: 'Why replace a switch on a type with an interface?', a: 'The switch is usually repeated in many places, so every new type means edits all over the code. With an interface, each type keeps its own logic in one class and the callers do not change.' },
        { q: 'How would you store money in Java?', a: 'As a long count of the smallest unit (cents), or as BigDecimal with an explicit rounding mode. Never as double, because binary floating point cannot represent most decimal fractions exactly.' },
        { q: 'Is a switch ever fine?', a: 'Yes, when it appears in one place, such as a factory that builds the right object from an id. The problem is the same switch copied into many methods.' }
      ]
    },
    'op-test-doubles': {
      facts: [
        ['Test double', 'Any object that stands in for a real collaborator during a test'],
        ['Stub vs spy', 'A stub returns fixed answers; a spy also records how it was called so the test can check it'],
        ['Fake vs mock', 'A fake is a small working version (in-memory database); a mock is set up with expected calls and fails if they do not happen'],
        ['Seam', 'A place where you can swap behaviour without editing the code, here the constructor parameters of LateFees']
      ],
      pitfalls: [
        'Creating collaborators with <code>new</code> inside the class: nothing can be swapped, so tests hit the real thing.',
        'Mocking everything and checking every call: tests then break on harmless refactors.',
        'Reading the real clock with <code>LocalDate.now()</code> inside business logic: tests pass or fail depending on the day.'
      ],
      uses: [
        'Code that depends on time, randomness, the network, e-mail or payments.',
        'Unit tests that run in milliseconds in CI on every push.',
        'Simulating failures that are hard to cause for real, such as a gateway time-out.'
      ],
      interview: [
        { q: 'What is the difference between a stub and a mock?', a: 'A stub only provides canned answers so the code under test can run. A mock also carries expectations about how it should be called and fails the test if those calls do not happen.' },
        { q: 'How do you test code that uses the current date?', a: 'Pass in a clock (Java has java.time.Clock) instead of calling now() directly, and give the test a fixed clock.' },
        { q: 'When should you not use a test double?', a: 'For simple value objects and pure functions, and in a few integration tests that must prove the real database or service works.' }
      ]
    },
    'op-library-api': {
      facts: [
        ['API surface', 'Everything users can see: public classes, methods, fields, parameter and return types'],
        ['Semantic versioning', 'MAJOR.MINOR.PATCH: breaking change → major, new feature → minor, bug fix → patch'],
        ['Static factory', '<code>create()</code> instead of a public constructor lets you return a subclass, cache objects or change wiring later'],
        ['Deprecation', 'Keep the old name working, mark it <code>@Deprecated</code>, point to the new one, and remove it only in the next major version']
      ],
      pitfalls: [
        'Public fields: users read and write them directly, so you can never change the type or add a check.',
        'Returning concrete types such as <code>ArrayList</code> or <code>HashMap</code> instead of <code>List</code> or <code>Map</code>.',
        'Leaving classes open for subclassing by accident: users override methods and depend on internal call order.'
      ],
      uses: [
        'Shared libraries used by other teams or customers (SDKs, client libraries, internal platform code).',
        'Module boundaries inside one large application.',
        'Planning a release: list each change and check whether it touches the public surface.'
      ],
      interview: [
        { q: 'What makes a change breaking for a Java library?', a: 'Removing or renaming a public member, changing a public type or signature, or changing behaviour callers rely on. Adding a new method or class is usually not breaking.' },
        { q: 'Why prefer interfaces in return types?', a: 'Callers depend only on the contract (List), so you can switch the implementation (ArrayList, an unmodifiable list) without breaking them.' },
        { q: 'How do you rename a public method safely?', a: 'Add the new method, make the old one delegate to it and mark it @Deprecated, release that as a minor version, and remove the old method only in the next major version.' }
      ]
    }
  });
})();
