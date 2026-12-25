/* Payments & Cards track: Real world lessons (level 'pro'): an acquirer outage during a sale (incident and
 * blameless review), the Japan payments market, and a client project choosing a PSP for a Japanese retailer.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by a fixed key (notes() rows are [key, text]).
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with pay- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return args[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="pay-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var box = function (title, sub) { return '<b>' + title + '</b><small>' + sub + '</small>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral pay-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('payments pro ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Incident: acquirer outage in the year-end sale ======================= */
  var OI = notes('pay-outage', [
    ['h1', '# 20:00 · Sakura Mart’s year-end sale starts'],
    ['n', '200 card payments a minute; approval rate 93%'],
    ['', ''],
    ['h2', '# Timeline'],
    ['e1', '20:12 Acquirer A times out; approvals fall to 61%'],
    ['e2', '20:14 Alert on approval rate per acquirer'],
    ['e3', '20:16 Timeouts are “unknown”: no blind retries'],
    ['e4', '20:19 Router fails over to acquirer B: 90%'],
    ['e5', '21:05 A is healthy; traffic moves back step by step'],
    ['', ''],
    ['h3', '# Impact'],
    ['i1', '- 7 min × 200 × (93% − 61%) = 448 failed payments'],
    ['i2', '- 180 shoppers retried and paid; 268 orders lost'],
    ['', ''],
    ['h4', '# Blameless review: actions'],
    ['a1', '- Fail over automatically on approval rate, after 2 min'],
    ['a2', '- Idempotency key on every retry; reverse unknown auths'],
    ['a3', '- Game day: switch acquirers on purpose every quarter'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Watch approvals per acquirer, and fail over automatically']
  ]);
  var OI_PM = 200, OI_OK = 93, OI_LOW = 61, OI_B = 90, OI_T0 = 12, OI_T1 = 19, OI_RET = 180, OI_AOV = 6000;
  var OI_MIN = OI_T1 - OI_T0, OI_FAIL = OI_MIN * OI_PM * (OI_OK - OI_LOW) / 100, OI_LOST = OI_FAIL - OI_RET, OI_LOSTY = OI_LOST * OI_AOV;
  if (OI_MIN !== 7 || OI_FAIL !== 448 || OI_LOST !== 268 || OI_LOSTY !== 1608000) throw new Error('pay-outage: data drifted');
  var OX = function (m) { return 70 + 10 * m; };
  var OY = function (r) { return Math.round(206 - (r - 50) * 3.2); };
  var OI_WD = [
    f('M {0} {1} L {2} {1}', OX(0), OY(OI_OK), OX(OI_T0)),
    f('M {0} {1} L {2} {3} L {4} {3}', OX(OI_T0), OY(OI_OK), OX(OI_T0 + 1), OY(OI_LOW), OX(OI_T1)),
    f('M {0} {1} L {2} {3} L {4} {3}', OX(OI_T1), OY(OI_LOW), OX(OI_T1 + 1), OY(OI_B), OX(65)),
    f('M {0} {1} L {2} {3} L {4} {3}', OX(65), OY(OI_B), OX(66), OY(OI_OK), OX(70)),
    'M 612 290 L 656 262', 'M 612 312 L 656 346'
  ];
  var OI_W = ids('pay-oi-w', OI_WD.length), OI_LW = OI_W.slice(0, 4);
  var OI_ALLI = ['pay-oi-frame', 'pay-oi-y0', 'pay-oi-y1', 'pay-oi-x0', 'pay-oi-x1', 'pay-oi-x2', 'pay-oi-rd', 'pay-oi-pin', 'pay-oi-pl',
    'pay-oi-ev', 'pay-oi-rt', 'pay-oi-qa', 'pay-oi-qb', 'pay-oi-imp', 'pay-oi-act', 'pay-oi-moral'];
  var OI_CH = 'pay-oi-frame pay-oi-y0 pay-oi-y1 pay-oi-x0 pay-oi-x1 pay-oi-x2 pay-oi-rd';
  var OI_SYS = 'pay-oi-rt pay-oi-qa pay-oi-qb';
  var OI_EV = [
    hd('20:00 · all normal') + li(f('{0} payments a minute, {1}% approved', OI_PM, OI_OK)) + li('All traffic goes to acquirer A'),
    hd('20:12 · acquirer A slows down') + li('Requests time out after 10 seconds') + li('The PSP returns them to shops as declines'),
    hd('20:14 · the alert fires') + li('Errors looked normal: timeouts came back as declines') + li('The approval rate for acquirer A caught it'),
    hd('20:16 · unknown results') + li('A timeout may still be approved at the issuer') + li('Retry only with the same idempotency key; reverse the rest'),
    hd('20:19 · fail over') + li('On-call switches the router to acquirer B') + li(f('B approves {0}%: fewer domestic approvals than A', OI_B)),
    hd('21:05 · back to normal') + li('Acquirer A is healthy again') + li('Traffic moves back: 10%, then 50%, then 100%')
  ];
  var OI_PIN = [null, OI_T0, 14, 16, OI_T1, 65];
  var OI_RD = [OI_OK, OI_LOW, OI_LOW, OI_LOW, OI_B, OI_OK];
  /* router traffic: [share to A, share to B, A tone] */
  var OI_RT = [[100, 0, 'green'], [100, 0, 'red'], [100, 0, 'red'], [100, 0, 'red'], [0, 100, 'red'], [100, 0, 'green']];
  var clock = function (m) { var h = 20 + Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
  var oiPaint = function (a, on, ev, segs) {
    paint(a, OI_ALLI, OI_CH + ' ' + on);
    wires(a, OI_W, OI_LW.slice(0, segs).join(' ') + (on.indexOf('pay-oi-rt') >= 0 ? ' pay-oi-w4 pay-oi-w5' : ''));
    var p = OI_PIN[ev];
    if (p === null) a.hide('pay-oi-pin pay-oi-pl');
    else { a.show('pay-oi-pin pay-oi-pl'); a.move('pay-oi-pin', OX(p) - 1, 40); a.move('pay-oi-pl', OX(p) - 40, 18); a.text('pay-oi-pl', clock(p)); }
    a.text('pay-oi-rd', f('Approval rate <b>{0}%</b>', OI_RD[ev]));
    a.text('pay-oi-ev', OI_EV[ev]);
    var rt = OI_RT[ev];
    a.text('pay-oi-qa', box('Acquirer A', f('domestic · {0}% of traffic', rt[0])));
    a.text('pay-oi-qb', box('Acquirer B', f('backup · {0}% of traffic', rt[1])));
    tone(a, 'pay-oi-qa', rt[2]);
    mark(a, ['pay-oi-qa', 'pay-oi-qb'], rt[0] ? ['pay-oi-qa'] : ['pay-oi-qb'], 'pay-on');
  };

  S.push({
    level: 'pro', id: 'pay-outage', title: 'Incident: An Acquirer Outage in the Big Sale', pillar: 'Incident', file: 'outage.md',
    tag: 'During a year-end sale one acquirer starts timing out. Follow the <b>approval rate</b> minute by minute, the <b>failover</b>, the lost orders and the <b>blameless review</b>.',
    code: OI.code,
    html:
      I('pay-oi-frame', OX(0), 40, '', { w: 700, h: 170, cls: 'pay-axis hidden' }) +
      I('pay-oi-y0', 8, OY(100) - 6, '100%', { w: 56, cls: 'pay-lab hidden', style: 'text-align:right' }) +
      I('pay-oi-y1', 8, OY(50) - 14, '50%', { w: 56, cls: 'pay-lab hidden', style: 'text-align:right' }) +
      I('pay-oi-x0', OX(0) - 30, 214, '20:00', { w: 60, cls: 'pay-lab hidden' }) +
      I('pay-oi-x1', OX(30) - 30, 214, '20:30', { w: 60, cls: 'pay-lab hidden' }) +
      I('pay-oi-x2', OX(60) - 30, 214, '21:00', { w: 60, cls: 'pay-lab hidden' }) +
      I('pay-oi-rd', 380, 4, '', { w: 260, cls: 'pay-read hidden', style: 'text-align:center' }) +
      I('pay-oi-pin', OX(OI_T0) - 1, 40, '', { w: 2, h: 170, cls: 'pay-pin hidden' }) +
      I('pay-oi-pl', OX(OI_T0) - 40, 18, '20:12', { w: 80, cls: 'pay-lab pay-pinl hidden' }) +
      svg(OI_WD.map(function (d, k) { return wire(OI_W[k], d, k < 4 ? { cls: 'pay-line', marker: 'none' } : {}); }).join('')) +
      I('pay-oi-ev', 20, 246, OI_EV[0], { w: 450, cls: 'card blue pay-card hidden' }) +
      I('pay-oi-rt', 492, 270, box('Router', 'PSP'), { w: 118, cls: 'pay-box purple hidden' }) +
      I('pay-oi-qa', 660, 236, '', { w: 132, cls: 'pay-box green hidden' }) +
      I('pay-oi-qb', 660, 320, '', { w: 132, cls: 'pay-box gray hidden' }) +
      I('pay-oi-imp', 20, 246, hd('Impact') + li(f('{0} min × {1} a minute × ({2}% − {3}%) = <b>{4}</b> failed payments', OI_MIN, OI_PM, OI_OK, OI_LOW, OI_FAIL)) +
        li(f('{0} shoppers retried and paid · <b>{1}</b> orders lost × {2} = <b>{3}</b>', OI_RET, OI_LOST, yen(OI_AOV), yen(OI_LOSTY))), { w: 760, cls: 'card red pay-card hidden' }) +
      I('pay-oi-act', 20, 246, hd('Blameless review: actions, each with an owner') + li('Fail over automatically when approvals drop for 2 minutes') +
        li('Same idempotency key on every retry; reverse unknown authorisations') + li('Game day: switch acquirers on purpose every quarter'), { w: 760, cls: 'card green pay-card hidden' }) +
      moral('pay-oi-moral', 396, 'Watch approvals per acquirer, and fail over automatically'),
    steps: [
      { line: OI.at('h1', 'n'), say: f('20:00: Sakura Mart’s year-end sale starts. {0} card payments a minute, <b>{1}%</b> approved, all routed to acquirer A.', OI_PM, OI_OK), run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 0, 1);
      }, wait: 3800 },
      { line: OI.at('h2', 'e1'), say: f('20:12: acquirer A starts to <b>time out</b>. The PSP gives up after 10 seconds and returns a decline. Approvals fall to <b>{0}%</b>.', OI_LOW), run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 1, 2); a.flash('pay-oi-qa');
      }, wait: 4200 },
      { line: OI.at('e2'), say: 'The error rate looked normal, because timeouts came back as declines. What fired was the alert on <b>approval rate per acquirer</b>. Two minutes lost.', run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 2, 2);
      }, wait: 4200 },
      { line: OI.at('e3'), say: 'A timeout is not a decline: the issuer may have <b>approved</b>. Blind retries could charge twice, so retries reuse the <b>idempotency key</b> and unknown ones are reversed.', run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 3, 2);
      }, wait: 4400 },
      { line: OI.at('e4'), say: f('20:19: on-call switches the router to <b>acquirer B</b>. Approvals recover to {0}%: lower than A, because B is tuned for foreign cards.', OI_B), run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 4, 3); a.send('pay-oi-rt', 'pay-oi-qb', 'all traffic');
      }, wait: 4200 },
      { line: OI.at('e5'), say: '21:05: A is healthy again. Traffic moves back <b>step by step</b>, 10%, 50%, 100%, watching approvals at each step, not all at once.', run: function (a) {
        oiPaint(a, 'pay-oi-ev ' + OI_SYS, 5, 4);
      }, wait: 4000 },
      { line: OI.at('h3', 'i1', 'i2'), say: f('Impact: {0} minutes at {1} a minute, with {2} points fewer approvals, is <b>{3}</b> failed payments. {4} shoppers retried; {5} orders, <b>{6}</b>, were lost.', OI_MIN, OI_PM, OI_OK - OI_LOW, OI_FAIL, OI_RET, OI_LOST, yen(OI_LOSTY)), run: function (a) {
        oiPaint(a, 'pay-oi-imp', 5, 4);
      }, wait: 4800 },
      { line: OI.at('h4', 'a1', 'a2', 'a3'), say: 'The <b>blameless review</b> asks why the system let it happen, not who: automatic failover on approval rate, safe retries, and a quarterly game day.', run: function (a) {
        oiPaint(a, 'pay-oi-act', 5, 4);
      }, wait: 4400 },
      { line: OI.at('h5', 't'), say: 'In payments, “up” is not enough. Measure <b>approvals per acquirer</b>, have a second route ready, and practise switching before the big sale.', run: function (a) {
        oiPaint(a, 'pay-oi-imp pay-oi-moral', 5, 4);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. The Japan payments market ======================= */
  var JP = notes('pay-japan', [
    ['h1', '# Paying in Japan: many methods, one checkout'],
    ['c', '- Credit cards: the largest cashless method'],
    ['c2', '- One-time payment is the default; instalments exist'],
    ['q', '- QR code wallets: shop shows the code, or the customer does'],
    ['e', '- Transit and e-money IC cards: a fast tap (FeliCa)'],
    ['k', '- Online: konbini, bank transfer, carrier billing, COD'],
    ['', ''],
    ['h2', '# Policy'],
    ['g', '- Government goal (2018): 40% cashless by 2025'],
    ['s', '- Card security guidelines: EMV 3DS, no stored card numbers'],
    ['', ''],
    ['h3', '# Hinoki Online checkout mix (example)'],
    ['m', '- Card 62% · QR 14% · konbini 9% · COD 6% · other 9%'],
    ['', ''],
    ['h4', '# Design for Japan'],
    ['d1', '- Show the methods shoppers expect, in Japanese'],
    ['d2', '- Konbini orders: hold stock until paid, with a deadline'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'In Japan, the right mix of methods is part of the product']
  ]);
  /* [id suffix, title, sub, tone] */
  var JP_T = [
    ['cc', 'Credit cards', 'JCB, Visa, Mastercard and more', 'blue'],
    ['qr', 'QR code wallets', 'phone app · scan or show', 'red'],
    ['ic', 'IC cards', 'transit and e-money · tap', 'green'],
    ['kb', 'Konbini payment', 'pay cash at a convenience store', 'amber'],
    ['bk', 'Bank transfer', 'including Pay-easy', 'purple'],
    ['cb', 'Carrier billing · COD', 'phone bill · cash on delivery', 'gray']
  ];
  var JP_ID = JP_T.map(function (t) { return 'pay-jp-' + t[0]; });
  /* example checkout mix of a fictional online shop: [label, %, tone] */
  var JP_MIX = [['Card', 62, 'blue'], ['QR', 14, 'red'], ['Konbini', 9, 'amber'], ['COD', 6, 'gray'], ['Carrier', 5, 'gray'], ['Bank', 4, 'purple']];
  var JP_OTHER = JP_MIX[4][1] + JP_MIX[5][1];
  if (sum(JP_MIX.map(function (m) { return m[1]; })) !== 100 || JP_OTHER !== 9) throw new Error('pay-japan: data drifted');
  var JP_DI = ['pay-jp-dcc', 'pay-jp-dqr', 'pay-jp-dic', 'pay-jp-don', 'pay-jp-pol', 'pay-jp-mix', 'pay-jp-co', 'pay-jp-des'];
  var JP_ALLI = JP_ID.concat(JP_DI, ['pay-jp-moral']);
  var jpPaint = function (a, on, hot) {
    paint(a, JP_ALLI, JP_ID.join(' ') + ' ' + on);
    JP_ID.forEach(function (id, k) { if (hot === null || hot.indexOf(k) >= 0) a.rm(id, 'pay-dim'); else a.add(id, 'pay-dim'); });
    mark(a, JP_ID, hot === null ? [] : hot.map(function (k) { return JP_ID[k]; }), 'pay-on');
  };
  var JP_MIXH = hd('Hinoki Online checkout mix (fictional example)') + '<div class="pay-stack">' + JP_MIX.map(function (m) {
    return '<span class="' + m[2] + '" style="width:' + m[1] + '%">' + (m[1] >= 9 ? m[0] + ' ' + m[1] + '%' : m[1] + '%') + '</span>';
  }).join('') + '</div>' + li(f('Without konbini, QR and COD, about <b>{0}%</b> of orders would need another way to pay', 100 - JP_MIX[0][1] - JP_MIX[4][1] - JP_MIX[5][1]));
  var JP_CO = hd('お支払い方法 · Payment method') + ['Credit card (one-time / instalments)', 'QR code wallet', 'Konbini payment (pay within 3 days)', 'Cash on delivery (+¥330)']
    .map(function (t, k) { return '<div class="pay-radio' + (k === 0 ? ' pay-sel' : '') + '"><i></i>' + t + '</div>'; }).join('');

  S.push({
    level: 'pro', id: 'pay-japan', title: 'The Japan Payments Market', pillar: 'Japan', file: 'japan.md',
    tag: 'Japanese shoppers pay with <b>credit cards</b>, <b>QR wallets</b>, <b>IC cards</b> and, online, at the <b>konbini</b>. Map the methods, the policy and what a good Japanese checkout offers.',
    code: JP.code,
    html:
      JP_T.map(function (t, k) {
        return I(JP_ID[k], 12 + (k % 3) * 262, 10 + Math.floor(k / 3) * 86, box(t[1], t[2]), { w: 250, cls: 'pay-box ' + t[3] + ' hidden' });
      }).join('') +
      I('pay-jp-dcc', 12, 190, hd('Credit cards') + li('Japan has its own international brand: <b>JCB</b>') + li('One-time payment (一括払い) is the default') +
        li('Instalments (分割払い), revolving (リボ払い) and bonus-month payment (ボーナス払い) are offered too'), { w: 776, cls: 'card blue pay-card hidden' }) +
      I('pay-jp-dqr', 12, 190, hd('QR code wallets') + li('<b>MPM</b>: the shop shows a printed code, the shopper scans it (cheap for small shops)') +
        li('<b>CPM</b>: the shopper shows a code, the shop’s scanner reads it') + li('JPQR is a common code standard, so one sticker can serve several wallets'), { w: 776, cls: 'card red pay-card hidden' }) +
      I('pay-jp-dic', 12, 190, hd('Transit and e-money IC cards') + li('Contactless FeliCa chips: a very fast tap at ticket gates') +
        li('Prepaid and topped up; also used in shops and vending machines') + li('Also inside phones, so the phone works as the card'), { w: 776, cls: 'card green pay-card hidden' }) +
      I('pay-jp-don', 12, 190, hd('Online-only methods') + li('<b>Konbini</b>: the shopper gets a payment number and pays cash at a convenience store') +
        li('<b>Bank transfer</b> and <b>carrier billing</b> (added to the phone bill)') + li('<b>Cash on delivery</b>: the courier collects the money, for a fee'), { w: 776, cls: 'card amber pay-card hidden' }) +
      I('pay-jp-pol', 12, 190, hd('Policy') + li('Government goal from 2018: <b>40%</b> of consumer spending cashless by 2025') +
        li('Card security guidelines: online shops do not store card numbers, and use EMV 3-D Secure') + li('Card rules come from the Installment Sales Act; QR wallets from the Payment Services Act'),
        { w: 776, cls: 'card purple pay-card hidden' }) +
      I('pay-jp-mix', 12, 190, JP_MIXH, { w: 776, cls: 'card gray pay-card hidden' }) +
      I('pay-jp-co', 12, 190, JP_CO, { w: 380, cls: 'card blue pay-card hidden' }) +
      I('pay-jp-des', 408, 190, hd('Design notes') + li('Methods and labels shoppers expect, in Japanese') + li('Konbini: hold stock until paid, cancel after the deadline') +
        li('Show fees (COD) before the order, not after'), { w: 380, cls: 'card green pay-card hidden' }) +
      moral('pay-jp-moral', 396, 'In Japan, the right mix of methods is part of the product'),
    steps: [
      { line: JP.at('h1'), say: 'Japan has <b>many ways to pay</b>, and shoppers expect their favourite at checkout. Six groups cover most of them.', run: function (a) {
        jpPaint(a, '', null);
      }, wait: 3600 },
      { line: JP.at('c', 'c2'), say: '<b>Credit cards</b> are the largest cashless method. Japan has its own brand, JCB. One-time payment is the default, but instalments and bonus-month payment exist.', run: function (a) {
        jpPaint(a, 'pay-jp-dcc', [0]);
      }, wait: 4400 },
      { line: JP.at('q'), say: '<b>QR code wallets</b> grew fast. In <b>MPM</b> the shop shows a printed code; in <b>CPM</b> the shopper shows a code to the shop’s scanner. A sticker is cheap for small shops.', run: function (a) {
        jpPaint(a, 'pay-jp-dqr', [1]);
      }, wait: 4400 },
      { line: JP.at('e'), say: '<b>Transit and e-money IC cards</b> use FeliCa chips for a very fast tap at ticket gates, and work in shops and vending machines too, also from a phone.', run: function (a) {
        jpPaint(a, 'pay-jp-dic', [2]);
      }, wait: 4200 },
      { line: JP.at('k'), say: 'Online, many shoppers prefer not to type a card: <b>konbini payment</b> (pay cash at a convenience store), bank transfer, carrier billing and cash on delivery.', run: function (a) {
        jpPaint(a, 'pay-jp-don', [3, 4, 5]);
      }, wait: 4400 },
      { line: JP.at('h2', 'g', 's'), say: 'Policy pushes cashless: a 2018 government goal of <b>40% by 2025</b>, and card security guidelines that ask online shops not to store card numbers and to use EMV 3DS.', run: function (a) {
        jpPaint(a, 'pay-jp-pol', null);
      }, wait: 4600 },
      { line: JP.at('h3', 'm'), say: f('A fictional shop, Hinoki Online: cards are {0}% of orders, but QR, konbini and COD together are <b>{1}%</b>. Cut them and those shoppers may leave.', JP_MIX[0][1], 100 - JP_MIX[0][1] - JP_MIX[4][1] - JP_MIX[5][1]), run: function (a) {
        jpPaint(a, 'pay-jp-mix', null);
      }, wait: 4400 },
      { line: JP.at('h4', 'd1', 'd2'), say: 'A good Japanese checkout lists the expected methods in Japanese, shows fees up front, and <b>holds stock</b> for konbini orders until they are paid or the deadline passes.', run: function (a) {
        jpPaint(a, 'pay-jp-co pay-jp-des', null);
      }, wait: 4400 },
      { line: JP.at('h5', 't'), say: 'Entering Japan is not only about cards. Offer the right <b>mix of methods</b>, follow the security guidelines, and design the flow around how people really pay.', run: function (a) {
        jpPaint(a, 'pay-jp-mix pay-jp-moral', null);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Client project: choosing a PSP ======================= */
  var PC = notes('pay-psp-choice', [
    ['h1', '# Client: Sakura Mart, ¥1 billion of card attempts a year'],
    ['r', '- Needs: cards, konbini, QR wallets, 3DS, network tokens'],
    ['', ''],
    ['h2', '# Two offers'],
    ['oa', '- PSP A: blended 3.0%, approval rate 92%'],
    ['ob', '- PSP B: interchange++ about 2.5%, approval rate 94%'],
    ['', ''],
    ['h3', '# One year, side by side'],
    ['fa', '- Approved sales and fees for each offer'],
    ['g', '- B saves ¥4.1m of fees and adds ¥5.0m of margin'],
    ['m', '- One-off switch cost ¥6m: paid back in 8 months'],
    ['', ''],
    ['h4', '# Risks and plan'],
    ['k', '- Migrate tokens vault to vault; keep A as a backup route'],
    ['p', '- Route 10% → 50% → 100%; watch approvals and disputes'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Compare total cost and approvals, not the headline rate']
  ]);
  var PC_ATT = 1000000000, PC_MG = 25, PC_SW = 6000000;
  /* [name, approval %, fee rate in 0.1%] */
  var PC_O = [['PSP A', 92, 30], ['PSP B', 94, 25]];
  var PC_APP = PC_O.map(function (o) { return PC_ATT * o[1] / 100; });
  var PC_FEE = PC_O.map(function (o, k) { return PC_APP[k] * o[2] / 1000; });
  var PC_SAVE = PC_FEE[0] - PC_FEE[1], PC_EXTRA = PC_APP[1] - PC_APP[0], PC_MARG = PC_EXTRA * PC_MG / 100;
  var PC_GAIN = PC_SAVE + PC_MARG, PC_PB = Math.ceil(12 * PC_SW / PC_GAIN);
  if (PC_APP.join() !== '920000000,940000000' || PC_FEE.join() !== '27600000,23500000' || PC_SAVE !== 4100000 || PC_MARG !== 5000000 || PC_GAIN !== 9100000 || PC_PB !== 8)
    throw new Error('pay-psp-choice: data drifted');
  var PC_RI = ids('pay-pc-r', 3);
  var PC_ROWS = [
    ['Approved sales', yen(PC_APP[0]), yen(PC_APP[1]), '+' + yen(PC_EXTRA)],
    ['Card fees', yen(PC_FEE[0]), yen(PC_FEE[1]), yen(-PC_SAVE)],
    [f('Margin on extra sales ({0}%)', PC_MG), '–', '+' + yen(PC_MARG), '+' + yen(PC_MARG)]
  ];
  var pcRow = function (r) { return r.map(function (c) { return '<span>' + c + '</span>'; }).join(''); };
  var PC_ALLI = ['pay-pc-brief', 'pay-pc-oa', 'pay-pc-ob', 'pay-pc-th', 'pay-pc-pb', 'pay-pc-risk', 'pay-pc-roll', 'pay-pc-moral'].concat(PC_RI);
  var PC_B0 = hd('Client brief · Sakura Mart (fictional retailer)') + li(f('<b>{0}</b> of online card attempts a year · {1}% gross margin', yen(PC_ATT), PC_MG)) +
    li('Their current PSP, A, wants to renew; PSP B has made an offer');
  var PC_B1 = hd('Client brief · Sakura Mart (fictional retailer)') + li(f('<b>{0}</b> of online card attempts a year · {1}% gross margin', yen(PC_ATT), PC_MG)) +
    li('Must have: cards, konbini, QR wallets, EMV 3DS, network tokens, Japanese support');
  /* rollout: [label, share to B %] */
  var PC_RO = [['Weeks 1–2', 10], ['Weeks 3–4', 50], ['Week 5 on', 100]];
  var PC_ROLL = hd('Rollout plan: route traffic to B step by step') + PC_RO.map(function (r) {
    return '<div class="pay-hb pay-hb2"><span>' + r[0] + '</span><i class="green" style="width:' + r[1] + '%"></i><b>' + r[1] + '%</b></div>';
  }).join('') + li('Go to the next step only if approvals and disputes stay on target');
  var pcPaint = function (a, on, brief, rows, hot) {
    paint(a, PC_ALLI, 'pay-pc-brief ' + on);
    a.text('pay-pc-brief', brief ? PC_B1 : PC_B0);
    PC_RI.forEach(function (id, k) { if (k < rows) a.show(id); else a.hide(id); });
    mark(a, ['pay-pc-oa', 'pay-pc-ob'], hot || [], 'pay-on');
  };

  S.push({
    level: 'pro', id: 'pay-psp-choice', title: 'Client Project: Choosing a PSP in Japan', pillar: 'Client project', file: 'psp-choice.md',
    tag: 'A Japanese retailer must pick between two payment offers. Compare <b>total cost</b> and <b>approval rate</b>, work out the payback, and plan a safe <b>switch</b>.',
    code: PC.code,
    html:
      I('pay-pc-brief', 12, 8, PC_B0, { w: 776, cls: 'card blue pay-card hidden' }) +
      I('pay-pc-oa', 12, 112, hd('PSP A · blended') + li(f('{0}% on every card', (PC_O[0][2] / 10).toFixed(1))) + li(f('Approval rate {0}%', PC_O[0][1])),
        { w: 380, cls: 'card gray pay-card hidden' }) +
      I('pay-pc-ob', 408, 112, hd('PSP B · interchange++') + li(f('Interchange + scheme fees + markup: about {0}%', (PC_O[1][2] / 10).toFixed(1))) +
        li(f('Approval rate {0}%: local acquiring and network tokens', PC_O[1][1])), { w: 380, cls: 'card green pay-card hidden' }) +
      I('pay-pc-th', 12, 222, '<span>One year</span><span>PSP A</span><span>PSP B</span><span>B − A</span>', { w: 776, cls: 'pay-r4 pay-r4h hidden' }) +
      PC_ROWS.map(function (r, k) { return I(PC_RI[k], 12, 252 + k * 32, pcRow(r), { w: 776, cls: 'pay-r4 hidden' }); }).join('') +
      I('pay-pc-pb', 12, 352, f('Gain {0} a year · switch cost {1} · payback <b>{2} months</b>', yen(PC_GAIN), yen(PC_SW), PC_PB), { w: 776, cls: 'pay-tag green hidden' }) +
      I('pay-pc-risk', 12, 112, hd('Risks and how to handle them') + li('Saved cards: migrate tokens vault to vault under PCI DSS, never by spreadsheet') +
        li('Keep PSP A as a backup route for the first months') + li('Test konbini and QR flows end to end before launch'), { w: 776, cls: 'card amber pay-card hidden' }) +
      I('pay-pc-roll', 12, 262, PC_ROLL, { w: 776, cls: 'card green pay-card hidden' }) +
      moral('pay-pc-moral', 396, 'Compare total cost and approvals, not the headline rate'),
    steps: [
      { line: PC.at('h1'), say: f('Client: Sakura Mart, a fictional retailer with <b>{0}</b> of online card attempts a year. Its PSP wants to renew, and a rival has made an offer.', yen(PC_ATT)), run: function (a) {
        pcPaint(a, '', false, 0);
      }, wait: 3800 },
      { line: PC.at('r'), say: 'First, the <b>must-haves</b>: any offer that lacks konbini, QR wallets, EMV 3DS or network tokens is out, however cheap it is.', run: function (a) {
        pcPaint(a, '', true, 0); a.flash('pay-pc-brief');
      }, wait: 3800 },
      { line: PC.at('h2', 'oa'), say: f('<b>PSP A</b> offers a blended {0}% on every card, with a {1}% approval rate. Easy to read.', (PC_O[0][2] / 10).toFixed(1), PC_O[0][1]), run: function (a) {
        pcPaint(a, 'pay-pc-oa', true, 0, ['pay-pc-oa']);
      }, wait: 3800 },
      { line: PC.at('ob'), say: f('<b>PSP B</b> offers interchange++, about {0}% on Sakura Mart’s card mix, and {1}% approvals thanks to local acquiring and network tokens.', (PC_O[1][2] / 10).toFixed(1), PC_O[1][1]), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob', true, 0, ['pay-pc-ob']);
      }, wait: 4200 },
      { line: PC.at('h3', 'fa'), say: f('Side by side for one year: B approves <b>{0}</b> more sales, and its fees are {1} lower, even on the larger volume.', yen(PC_EXTRA), yen(PC_SAVE)), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th', true, 2);
      }, wait: 4400 },
      { line: PC.at('g'), say: f('The extra sales are worth their margin: {0}% of {1} = {2}. Together with the fee saving, B is worth <b>{3}</b> a year.', PC_MG, yen(PC_EXTRA), yen(PC_MARG), yen(PC_GAIN)), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th', true, 3);
      }, wait: 4400 },
      { line: PC.at('m'), say: f('Switching costs {0} once: integration, testing and token migration. It is paid back in about <b>{1} months</b>.', yen(PC_SW), PC_PB), run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th pay-pc-pb', true, 3); a.flash('pay-pc-pb');
      }, wait: 4200 },
      { line: PC.at('h4', 'k'), say: 'Now the <b>risks</b>: saved cards must move vault to vault under PCI DSS, PSP A stays as a backup route, and konbini and QR flows are tested end to end.', run: function (a) {
        pcPaint(a, 'pay-pc-risk pay-pc-pb', true, 0);
      }, wait: 4400 },
      { line: PC.at('p'), say: 'Then a <b>staged rollout</b>: 10% of traffic to B, then 50%, then all, moving on only while approvals and disputes stay on target.', run: function (a) {
        pcPaint(a, 'pay-pc-risk pay-pc-roll', true, 0);
      }, wait: 4200 },
      { line: PC.at('h5', 't'), say: 'The cheaper headline rate is not the whole story. Total cost, <b>approval rate</b>, must-haves and a safe migration decide the winner.', run: function (a) {
        pcPaint(a, 'pay-pc-oa pay-pc-ob pay-pc-th pay-pc-pb pay-pc-moral', true, 3);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pay-outage': {
      facts: [
        ['Timeout', 'no answer in time; the result at the issuer is unknown, not a decline'],
        ['Reversal', 'cancels an authorisation, releasing the hold; used for unknown or unwanted approvals'],
        ['Failover', 'moving traffic to another acquirer or route when one is unhealthy'],
        ['Approval-rate alert', 'an alert on approvals per acquirer, issuer or card type; catches failures that error rates miss'],
        ['Idempotency key', 'a unique key per payment request, so retries never create a second charge'],
        ['Blameless review', 'a post-incident review that looks for system causes and actions, not people to blame']
      ],
      pitfalls: [
        'Alerting only on HTTP errors: declines and timeouts can look like normal traffic.',
        'Retrying timed-out payments without the same idempotency key: double charges.',
        'Switching all traffic back at once after recovery, before the first route is proven healthy.'
      ],
      uses: [
        'Peak-season readiness: test failover and capacity before big sales.',
        'Smart routing: send traffic by acquirer health, cost and approval rate.',
        'Incident reports for merchants: impact in failed payments and estimated lost sales.'
      ],
      interview: [
        { q: 'How do you handle a payment that timed out?', a: 'Treat its status as unknown. Query the status or send a reversal, and retry only with the same idempotency key so the customer is never charged twice.' },
        { q: 'Why monitor approval rate per acquirer?', a: 'Many failures do not raise errors: timeouts, issuer problems or bad routing show up as declines. A drop in approvals per acquirer catches them early and can trigger failover.' }
      ]
    },
    'pay-japan': {
      facts: [
        ['JCB', 'Japan’s own international card brand'],
        ['一括払い · 分割払い · リボ払い · ボーナス払い', 'one-time, instalments, revolving and bonus-month payment options on Japanese credit cards'],
        ['MPM / CPM', 'merchant-presented mode (shop shows the QR code) / consumer-presented mode (shopper shows it)'],
        ['JPQR', 'a common QR code standard for payments in Japan'],
        ['FeliCa', 'the contactless chip used by Japanese transit and e-money IC cards'],
        ['Konbini payment', 'the shopper pays an online order in cash at a convenience store with a payment number'],
        ['Cashless goal', 'a 2018 government goal of 40% cashless consumer spending by 2025']
      ],
      pitfalls: [
        'Launching with cards only and losing shoppers who prefer konbini, QR or cash on delivery.',
        'Shipping konbini orders before payment: many are never paid.',
        'Translating the checkout word by word instead of using the terms Japanese shoppers know.'
      ],
      uses: [
        'Market entry plans for foreign e-commerce brands.',
        'Choosing a PSP that supports Japanese local methods in one integration.',
        'Small shops adding a QR sticker to accept wallets at low cost.'
      ],
      interview: [
        { q: 'What should a foreign online shop offer at checkout in Japan?', a: 'Credit cards including JCB with EMV 3DS, plus the popular local methods such as QR wallets, konbini payment and possibly cash on delivery or carrier billing, all in natural Japanese.' },
        { q: 'What is the difference between MPM and CPM QR payments?', a: 'In MPM the merchant shows a code and the shopper scans it with the wallet app. In CPM the shopper shows a code on the phone and the merchant’s scanner reads it.' }
      ]
    },
    'pay-psp-choice': {
      facts: [
        ['Total cost of acceptance', 'all fees plus fraud and dispute costs, divided by volume'],
        ['Approval uplift', 'extra approved sales from a higher approval rate; worth their margin, not their full value'],
        ['Payback period', 'one-off cost ÷ yearly gain, in months'],
        ['Token migration', 'moving saved cards securely from one PSP’s vault to another, under PCI DSS'],
        ['Staged rollout', 'moving a share of traffic at a time, with go / no-go checks'],
        ['Must-have filter', 'remove offers that miss a required method before comparing price']
      ],
      pitfalls: [
        'Comparing headline rates only and ignoring approval rates and fixed fees.',
        'Counting extra approved sales as profit, instead of their margin.',
        'Forgetting saved cards: without token migration, subscribers must re-enter cards.'
      ],
      uses: [
        'PSP selection and renewal negotiations.',
        'Business cases for adding a second acquirer or network tokens.',
        'Migration plans with a backup route and staged traffic.'
      ],
      interview: [
        { q: 'How would you compare two PSP offers?', a: 'Filter on must-have features, then compare one year of total cost and approved sales on the client’s real card mix, value extra approvals at margin, add one-off switching costs, and work out the payback.' },
        { q: 'How do you switch PSPs safely?', a: 'Migrate tokens vault to vault, keep the old PSP as a backup route, test every method end to end, and move traffic in stages with clear go / no-go checks.' }
      ]
    }
  });
})();
