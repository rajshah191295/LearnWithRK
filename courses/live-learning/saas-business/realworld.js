/* SaaS Business track — Real world (level 'pro'): a client case on SMB churn, selling SaaS in Japan, and a
 * board decision between growth and efficiency.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by a fixed KEY.
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (shared styles in core.css, own styles in realworld.css). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var cm = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yk = function (k) { return '¥' + cm(k) + 'k'; };
  var yM = function (m) { return '¥' + cm(m) + 'M'; };
  var stager = function (pre, MAP, extra) {
    return function (a, n) {
      var on = [], off = [];
      Object.keys(MAP).forEach(function (k) {
        var r = MAP[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        (n >= lo && n <= hi ? on : off).push(pre + k);
      });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };
  var row = function (id, l, m, r, cls) {
    return '<div class="tsaasbusine-row ' + (cls || '') + '" id="' + id + '"><i>' + l + '</i><span>' + m + '</span><b>' + r + '</b></div>';
  };
  var hbar = function (id, label, pct, max, val, tn) {
    return '<div class="tsaasbusine-hr" id="' + id + '"><i>' + label + '</i><div class="tsaasbusine-ht"><b class="' + tn + '" id="' + id + 'w" style="width:' +
      Math.round(pct / max * 100) + '%"></b></div><span id="' + id + 'v">' + val + '</span></div>';
  };

  var S = [];

  /* ======================= 11. Client Case: Cutting SMB Churn ======================= */
  (function () {
    var P = 'tsaasbusine-p-ch-';
    var N = [
      ['t', '# Case: Cutting SMB Churn'],
      ['t1', 'Client: Kumo Schedule, booking software'],
      ['t2', 'for clinics, salons and studios'],
      ['', ''],
      ['b', '# The brief'],
      ['b1', '- 1,500 customers, ¥20k a month each'],
      ['b2', '- 4.0% of customers cancel every month'],
      ['b3', '- Goal: find the cause, fix it in a quarter'],
      ['', ''],
      ['d', '# Diagnose with data'],
      ['d1', '- Split new customers by first-week setup:'],
      ['d2', '  calendar connected within 7 days or not'],
      ['d3', '- Activated churn 1.0%, others 6.0%'],
      ['d4', '- Only 40% activate'],
      ['', ''],
      ['i', '# Listen to customers'],
      ['i1', '- Calendar setup needs an IT person'],
      ['i2', '- No help to import old bookings'],
      ['', ''],
      ['f', '# Fix and measure'],
      ['f1', '- Guided setup and booking import'],
      ['f2', '- A setup call in week 1 for every account'],
      ['f3', '- Target: activation, checked weekly'],
      ['', ''],
      ['r', '# Result after two cohorts'],
      ['r1', '- Activation 40% → 70%'],
      ['r2', '- Churn 4.0% → 2.5% a month'],
      ['r3', '- Hand over: dashboard, owner, review date']
    ];
    var at = finder(N, 'churn-rescue');
    var CUST = 1500, ARPA = 20, GM = 80;
    var CH_ACT = 1.0, CH_NOT = 6.0, ACT0 = 40, ACT1 = 70;
    var churn = function (act) { return Math.round((act * CH_ACT + (100 - act) * CH_NOT)) / 100; };
    var C0 = churn(ACT0), C1 = churn(ACT1);
    var MRR = CUST * ARPA;
    var LOST0 = Math.round(MRR * C0 / 100), LOST1 = Math.round(MRR * C1 / 100);
    var LIFE0 = Math.round(100 / C0), LIFE1 = Math.round(100 / C1);
    var GP = ARPA * GM / 100, LTV0 = GP * LIFE0, LTV1 = GP * LIFE1;
    if (C0 !== 4 || C1 !== 2.5 || MRR !== 30000 || LOST0 !== 1200 || LOST1 !== 750 || LIFE0 !== 25 || LIFE1 !== 40 || LTV0 !== 400 || LTV1 !== 640) {
      throw new Error('churn-rescue: data drifted');
    }
    var paintAt = stager(P, {
      br: 0, b4: 0, sp: 1, s0: 2, s1: 2, s2: 2, iv: [3, 3], pl: [4, 6], res: 5, r2: 6, r3: 6, ho: 7, moral: 8
    }, function (a, n) {
      var act = n >= 5 ? ACT1 : ACT0;
      a.text(P + 's2', f('Share of new customers activated: <b>{a}%</b>', { a: act }));
      tone(a, P + 's2', n >= 5 ? 'green' : 'amber');
      a.css(P + 's0w', 'width', n >= 2 ? Math.round(CH_ACT / 7 * 100) + '%' : '0%');
      a.css(P + 's1w', 'width', n >= 2 ? Math.round(CH_NOT / 7 * 100) + '%' : '0%');
      a.text(P + 'b4v', n >= 6 ? f('{a}% → <b>{b}%</b>', { a: C0.toFixed(1), b: C1.toFixed(1) }) : C0.toFixed(1) + '%');
      tone(a, P + 'b4', n >= 6 ? 'green' : 'red');
    });
    S.push({
      level: 'pro', id: 'churn-rescue', title: 'Client Case: Cutting SMB Churn', pillar: 'Client case', file: 'churn-rescue.md',
      tag: 'A consulting case: find <b>why</b> small customers cancel, fix the first week, and prove the result with cohorts.',
      code: notes(N),
      html:
        I(P + 'br', 20, 16, '<div class="hd">' + 'Client: Kumo Schedule' + '</div>' +
          row(P + 'b0', 'Customers', 'SMB', cm(CUST)) +
          row(P + 'b1', 'Price', 'per month', yk(ARPA)) +
          row(P + 'b2', 'MRR', '', yk(MRR)) +
          '<div class="tsaasbusine-row red" id="' + P + 'b4"><i>' + 'Monthly churn' + '</i><span></span><b id="' + P + 'b4v"></b></div>',
          { w: 340, cls: 'card gray hidden' }) +
        I(P + 'sp', 380, 16, '<div class="hd">' + 'Churn by first-week setup' + '</div>' +
          hbar(P + 's0', 'Activated', CH_ACT, 7, f('{c}% / mo', { c: CH_ACT.toFixed(1) }), 'green') +
          hbar(P + 's1', 'Not activated', CH_NOT, 7, f('{c}% / mo', { c: CH_NOT.toFixed(1) }), 'red') +
          '<div class="tsaasbusine-chip-l amber" id="' + P + 's2"></div>',
          { w: 400, cls: 'card blue hidden' }) +
        I(P + 'iv', 20, 196, '<div class="hd">' + 'What customers said' + '</div>' +
          '<div class="tsaasbusine-q">' + '“We waited a week for our IT person to connect the calendar.”' + '</div>' +
          '<div class="tsaasbusine-q">' + '“Typing in two years of old bookings by hand? We gave up.”' + '</div>',
          { w: 760, cls: 'card amber hidden' }) +
        I(P + 'pl', 20, 196, '<div class="hd">' + 'The fix' + '</div>' +
          '<div class="tsaasbusine-chip-l blue">' + 'Guided setup: connect a calendar in 3 clicks' + '</div>' +
          '<div class="tsaasbusine-chip-l blue">' + 'Import old bookings from a spreadsheet' + '</div>' +
          '<div class="tsaasbusine-chip-l blue">' + 'A 20-minute setup call in week 1' + '</div>',
          { w: 340, cls: 'card blue hidden' }) +
        I(P + 'res', 380, 196, '<div class="hd">' + 'Before → after' + '</div>' +
          row(P + 'r0', 'Activation', '', f('{a}% → {b}%', { a: ACT0, b: ACT1 })) +
          row(P + 'r1', 'MRR lost / month', '', yk(LOST0) + ' → ' + yk(LOST1)) +
          row(P + 'r2', 'Customer lifetime', '', f('{a} → {b} months', { a: LIFE0, b: LIFE1 })) +
          row(P + 'r3', 'LTV (gross profit)', '', yk(LTV0) + ' → ' + yk(LTV1)),
          { w: 400, cls: 'card green hidden' }) +
        I(P + 'ho', 20, 196, '<div class="hd">' + 'Handover' + '</div>' +
          '<div class="tsaasbusine-txt">' + 'Weekly activation dashboard · owner: Head of CS · review after 3 more cohorts' + '</div>',
          { w: 340, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Find the moment customers fail, fix it, and prove it with cohorts'),
      steps: [
        step(at('t', 't1', 't2', 'b', 'b1', 'b2'), f('Kumo Schedule has {n} small customers. Each month <b>{c}%</b> cancel: {l} of MRR lost.', { n: cm(CUST), c: C0.toFixed(1), l: yk(LOST0) }), paintAt, 0),
        step(at('b3', 'd', 'd1', 'd2'), 'You start with data, not opinions. Split new customers by one first-week action: did they <b>connect a calendar</b>?', paintAt, 1),
        step(at('d3', 'd4'), f('Activated customers churn <b>{a}%</b> a month; the rest churn <b>{b}%</b>. Only {p}% activate.', { a: CH_ACT.toFixed(1), b: CH_NOT.toFixed(1), p: ACT0 }), paintAt, 2),
        step(at('i', 'i1', 'i2'), 'Interviews explain the numbers: setup needs an <b>IT person</b>, and nobody helps import old bookings.', paintAt, 3),
        step(at('f', 'f1', 'f2', 'f3'), 'The fix targets the first week: <b>guided setup</b>, booking import, and a short call. The goal is activation.', paintAt, 4),
        step(at('r', 'r1'), f('Two monthly cohorts later, activation rises from {a}% to <b>{b}%</b>.', { a: ACT0, b: ACT1 }), paintAt, 5),
        step(at('r2'), f('Churn falls to <b>{c}%</b>. Lifetime grows from {l0} to {l1} months, and LTV from {v0} to <b>{v1}</b>.', { c: C1.toFixed(1), l0: LIFE0, l1: LIFE1, v0: yk(LTV0), v1: yk(LTV1) }), paintAt, 6),
        step(at('r3'), 'Before you leave: a dashboard, a named <b>owner</b>, and a review date, so the gain does not fade.', paintAt, 7),
        step(at('t'), 'Find the moment customers fail, fix it, and <b>prove it with cohorts</b>.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 12. Selling SaaS in Japan ======================= */
  (function () {
    var P = 'tsaasbusine-p-jp-';
    var N = [
      ['t', '# Selling SaaS in Japan'],
      ['t1', 'Same product, different buying habits'],
      ['', ''],
      ['h', '# How companies buy'],
      ['h1', '- Ringi (稟議): a written proposal'],
      ['h2', '  approved by several managers'],
      ['h3', '- Many fiscal years start in April'],
      ['h4', '- B2B often pays by invoice and bank transfer'],
      ['h5', '- Qualified invoices (適格請求書) since Oct 2023'],
      ['', ''],
      ['c', '# Channels'],
      ['c1', '- Partners and resellers (販売代理店)'],
      ['c2', '  bring trust and reach'],
      ['c3', '- The partner keeps a margin on each deal'],
      ['', ''],
      ['m', '# Must-haves'],
      ['m1', '- Japanese UI, documents and support'],
      ['m2', '- Data stored in Japan, if asked'],
      ['m3', '- Trial → proof of concept → contract'],
      ['m4', '- References from known Japanese customers']
    ];
    var at = finder(N, 'japan-saas-market');
    var SIGNUPS = 2000, PAID = 20, PAID_PCT = Math.round(PAID / SIGNUPS * 1000) / 10;
    var APPROVERS = ['Staff', 'Section chief', 'Department head', 'IT department', 'Executive'];
    var LIST = 1200, MARGIN = 25, NET = LIST * (100 - MARGIN) / 100;
    var DIRECT = 8, PARTNER = 30, TD = DIRECT * LIST, TP = PARTNER * NET;
    if (PAID_PCT !== 1 || NET !== 900 || TD !== 9600 || TP !== 27000) throw new Error('japan-saas-market: data drifted');
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var paintAt = stager(P, {
      in: [0, 0], rg: [1, 6], cal: 2, pay: 3, pq: 4, chn: 5, pm: 6, mh: 7, moral: 8
    }, function (a, n) {
      APPROVERS.forEach(function (x, k) { tone(a, P + 'a' + k, n >= 1 ? 'green' : 'gray'); });
      tone(a, P + 'pq', n >= 4 ? 'green' : 'gray');
    });
    S.push({
      level: 'pro', id: 'japan-saas-market', title: 'Selling SaaS in Japan', pillar: 'Japan market', file: 'japan-saas-market.md',
      tag: 'In Japan, B2B SaaS is bought through <b>ringi</b>, budget cycles, invoices and partners. Plan for how customers buy.',
      code: notes(N),
      html:
        I(P + 'in', 20, 16, '<div class="hd">' + 'Lumen Desk · helpdesk SaaS from Singapore' + '</div>' +
          row(P + 'i0', 'Japanese signups', 'free trial', cm(SIGNUPS)) +
          row(P + 'i1', 'Paid by credit card', '', f('{n} ({p}%)', { n: PAID, p: PAID_PCT }), 'tsaasbusine-hot'),
          { w: 760, cls: 'card gray hidden' }) +
        I(P + 'rg', 20, 16, '<div class="hd">' + 'Ringi: one proposal, five approvals' + '</div><div class="tsaasbusine-stamps">' +
          APPROVERS.map(function (x, k) { return '<div class="tsaasbusine-stamp gray" id="' + P + 'a' + k + '">' + x + '</div>'; }).join('<i>→</i>') + '</div>',
          { w: 760, cls: 'card gray hidden' }) +
        I(P + 'cal', 20, 128, '<div class="hd">' + 'A common budget year' + '</div><div class="tsaasbusine-cal">' +
          MONTHS.map(function (m, k) { return '<span class="' + (k < 3 ? 'amber' : k === 3 ? 'green' : 'gray') + '">' + m + '</span>'; }).join('') + '</div>' +
          '<div class="tsaasbusine-sub">' + 'Jan–Mar: next year’s budget is set · Apr: new fiscal year' + '</div>',
          { w: 370, cls: 'card amber hidden' }) +
        I(P + 'pay', 410, 128, '<div class="hd">' + 'How they want to pay' + '</div>' +
          row(P + 'p0', 'Credit card, monthly', '', 'rare', 'tsaasbusine-strike') +
          row(P + 'p1', 'Invoice + bank transfer', '', 'yearly') +
          '<div class="tsaasbusine-chip-l gray" id="' + P + 'pq">' + 'Qualified invoice with registration number' + '</div>',
          { w: 370, cls: 'card blue hidden' }) +
        I(P + 'chn', 20, 262, '<div class="hd">' + 'Deals per year' + '</div>' +
          hbar(P + 'c0', 'Direct', DIRECT, PARTNER, String(DIRECT), 'blue') +
          hbar(P + 'c1', 'Partners', PARTNER, PARTNER, String(PARTNER), 'green'),
          { w: 370, cls: 'card green hidden' }) +
        I(P + 'pm', 410, 262, '<div class="hd">' + f('Partner keeps {m}%', { m: MARGIN }) + '</div>' +
          row(P + 'm0', 'Net per partner deal', yk(LIST) + ' list', yk(NET)) +
          row(P + 'm1', 'Direct total', DIRECT + ' × ' + yk(LIST), yk(TD)) +
          row(P + 'm2', 'Partner total', PARTNER + ' × ' + yk(NET), yk(TP), 'tsaasbusine-tot'),
          { w: 370, cls: 'card purple hidden' }) +
        I(P + 'mh', 20, 16, '<div class="hd">' + 'Must-haves before launch' + '</div><div class="tsaasbusine-g4">' +
          ['Japanese UI, documents and support', 'Data stored in Japan, if asked', 'Trial, then a proof of concept', 'References from Japanese customers'].map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>',
          { w: 760, cls: 'card green hidden' }) +
        moral(P + 'moral', 'Sell the way Japanese customers buy: ringi, budgets, invoices, partners'),
      steps: [
        step(at('t', 't1'), f('Lumen Desk wins in Singapore with card sign-ups. In Japan, {s} companies try it, but only <b>{n}</b> pay by card.', { s: cm(SIGNUPS), n: PAID }), paintAt, 0),
        step(at('h', 'h1', 'h2'), 'A Japanese company often buys through <b>ringi</b>: a written proposal that several managers approve in turn.', paintAt, 1),
        step(at('h3'), 'Many companies start the fiscal year in <b>April</b> and set budgets in January to March. Miss that window and wait a year.', paintAt, 2),
        step(at('h4'), 'B2B buyers often want an <b>invoice and bank transfer</b>, paid yearly, not a credit card each month.', paintAt, 3),
        step(at('h5'), 'Since October 2023, buyers need <b>qualified invoices</b> with the seller’s registration number to claim consumption tax credits.', paintAt, 4),
        step(at('c', 'c1', 'c2'), f('Lumen Desk signs <b>partners</b>: system integrators and resellers. They close {p} deals a year; direct sales close {d}.', { p: PARTNER, d: DIRECT }), paintAt, 5),
        step(at('c3'), f('A partner keeps {m}% of each {l} deal, so Lumen nets {n}. Still, partners bring <b>{tp}</b> against {td} direct.', { m: MARGIN, l: yk(LIST), n: yk(NET), tp: yk(TP), td: yk(TD) }), paintAt, 6),
        step(at('m', 'm1', 'm2', 'm3', 'm4'), 'Before launch: Japanese UI and <b>support</b>, data in Japan if asked, a proof of concept, and local references.', paintAt, 7),
        step(at('t', 't1'), 'Sell the way Japanese customers buy: <b>ringi, budgets, invoices, partners</b>.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 13. Board Decision: Growth vs Efficiency ======================= */
  (function () {
    var P = 'tsaasbusine-p-bd-';
    var N = [
      ['t', '# Board Decision: Growth vs Efficiency'],
      ['t1', 'Hikari Cloud, ARR ¥1,000M'],
      ['', ''],
      ['k', '# Two health checks'],
      ['k1', '- Rule of 40: growth % + profit margin %'],
      ['k2', '  should be 40 or more'],
      ['k3', '- Burn multiple: net burn ÷ net new ARR'],
      ['k4', '  (lower is better; under 1 is efficient)'],
      ['k5', '- Runway: cash ÷ monthly burn'],
      ['', ''],
      ['o', '# Three plans for next year'],
      ['o1', '- A: hire sales fast, growth first'],
      ['o2', '- B: cut costs, profit first'],
      ['o3', '- C: fix retention, then grow'],
      ['', ''],
      ['d', '# Decide with a trigger'],
      ['d1', '- Choose C; review every quarter'],
      ['d2', '- If NRR < 106% by Q2, switch to B']
    ];
    var at = finder(N, 'board-tradeoff');
    var ARR = 1000, CASH = 600;
    /* plan: growth %, operating margin % (on revenue of about ¥1,000M) */
    var NOW = [30, -15];
    var PLANS = [['A', 45, -40], ['B', 25, 5], ['C', 35, -5]];
    var r40 = function (g, m) { return g + m; };
    var burn = function (m) { return m < 0 ? -m * ARR / 100 : 0; };
    var runway = function (m) { var b = burn(m); return b ? Math.round(CASH / (b / 12)) : 0; };
    var bmul = function (g, m) { var b = burn(m); return b ? (b / (g * ARR / 100)).toFixed(2) : '—'; };
    var R0 = r40(NOW[0], NOW[1]), B0 = burn(NOW[1]), RW0 = runway(NOW[1]), BM0 = bmul(NOW[0], NOW[1]);
    var PR = PLANS.map(function (p) { return [r40(p[1], p[2]), burn(p[2]), runway(p[2]), bmul(p[1], p[2])]; });
    if (R0 !== 15 || B0 !== 150 || RW0 !== 48 || BM0 !== '0.50' ||
      PR.map(function (r) { return r.join('/'); }).join() !== '5/400/18/0.89,30/0/0/—,30/50/144/0.14') throw new Error('board-tradeoff: data drifted');
    var sg = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%'; };
    var RL = ['Growth', 'Margin', 'Rule of 40', 'Burn / year', 'Runway'];
    var cellv = function (k, r) {
      var p = PLANS[k], x = PR[k];
      return [sg(p[1]), sg(p[2]), String(x[0]), yM(x[1]), x[2] ? f('{m} mo', { m: x[2] }) : 'No burn'][r];
    };
    var PN = ['Grow fast', 'Profit first', 'Retention, then grow'];
    var grid = '<div class="tsaasbusine-grid tsaasbusine-pg"><div class="tsaasbusine-gh"></div>' +
      PLANS.map(function (p, k) { return '<div class="tsaasbusine-gh" id="' + P + 'h' + k + '"><b>' + f('Plan {p}', { p: p[0] }) + '</b><span>' + PN[k] + '</span></div>'; }).join('') +
      RL.map(function (l, r) {
        return '<div class="tsaasbusine-gm gray">' + l + '</div>' +
          PLANS.map(function (p, k) { return '<div class="tsaasbusine-gc gray" id="' + P + 'c' + k + r + '">' + cellv(k, r) + '</div>'; }).join('');
      }).join('') + '</div>';
    var MAP = { now: 0, r40: [1, 6], bm: [2, 6], pl: 3, dec: 7, moral: 8 };
    PLANS.forEach(function (p, k) { MAP['h' + k] = 3 + k; RL.forEach(function (l, r) { MAP['c' + k + r] = 3 + k; }); });
    var paintAt = stager(P, MAP, function (a, n) {
      PLANS.forEach(function (p, k) {
        RL.forEach(function (l, r) {
          var t = 'gray';
          if (n >= 6 && r === 2) t = PR[k][0] >= 30 ? 'green' : 'red';
          if (n >= 6 && r === 4) t = k === 0 ? 'red' : 'green';
          if (n >= 6 && r === 0) t = k === 1 ? 'amber' : 'gray';
          if (n >= 7 && k === 2) t = 'green';
          tone(a, P + 'c' + k + r, t);
        });
      });
      tone(a, P + 'r40', n >= 1 ? 'red' : 'gray');
    });
    S.push({
      level: 'pro', id: 'board-tradeoff', title: 'Board Decision: Growth vs Efficiency', pillar: 'Trade-off', file: 'board-tradeoff.md',
      tag: 'Grow fast or make money? Use the <b>Rule of 40</b>, burn multiple and runway to compare plans, then decide with a trigger.',
      code: notes(N),
      html:
        I(P + 'now', 20, 16, '<div class="hd">' + 'Hikari Cloud · today' + '</div>' +
          row(P + 'n0', 'ARR', '', yM(ARR)) +
          row(P + 'n1', 'Growth / margin', '', sg(NOW[0]) + ' / ' + sg(NOW[1])) +
          row(P + 'n2', 'Cash', f('burn {b} a year', { b: yM(B0) }), yM(CASH)),
          { w: 360, cls: 'card gray hidden' }) +
        I(P + 'r40', 400, 16, '<div class="hd">' + 'Rule of 40' + '</div>' +
          '<div class="tsaasbusine-big">' + f('{g} + ({m}) = {r}', { g: NOW[0], m: '−' + Math.abs(NOW[1]), r: R0 }) + '</div>' +
          '<div class="tsaasbusine-sub">' + 'Target: 40 or more' + '</div>' +
          '<div class="tsaasbusine-row" id="' + P + 'bm"><i>' + 'Burn multiple' + '</i><span>' + yM(B0) + ' ÷ ' + yM(NOW[0] * ARR / 100) + '</span><b>' + BM0 + '</b></div>',
          { w: 380, cls: 'card gray hidden' }) +
        I(P + 'dec', 400, 16, '<div class="hd">' + 'Board decision' + '</div>' +
          '<div class="tsaasbusine-txt">' + '<b>Plan C</b>, reviewed every quarter. Trigger: if NRR is below 106% by Q2, switch to Plan B.' + '</div>',
          { w: 380, cls: 'card green hidden' }) +
        I(P + 'pl', 20, 164, grid, { w: 760, cls: 'card gray hidden' }) +
        moral(P + 'moral', 'Pay for growth only when retention makes it stick'),
      steps: [
        step(at('t', 't1'), f('Hikari Cloud has <b>{a}</b> ARR, grows {g} a year at a {m} margin, and holds {c} of cash.', { a: yM(ARR), g: sg(NOW[0]), m: sg(NOW[1]), c: yM(CASH) }), paintAt, 0),
        step(at('k', 'k1', 'k2'), f('<b>Rule of 40</b>: growth plus margin = {g} − {m} = <b>{r}</b>. Well below 40.', { g: NOW[0], m: Math.abs(NOW[1]), r: R0 }), paintAt, 1),
        step(at('k3', 'k4', 'k5'), f('<b>Burn multiple</b>: {b} burned for {n} of new ARR = {x}. Efficient today, with {w} months of runway.', { b: yM(B0), n: yM(NOW[0] * ARR / 100), x: BM0, w: RW0 }), paintAt, 2),
        step(at('o', 'o1'), f('<b>Plan A</b>: hire sales fast. Growth {g}, but margin {m}: runway falls to <b>{w} months</b>.', { g: sg(PLANS[0][1]), m: sg(PLANS[0][2]), w: PR[0][2] }), paintAt, 3),
        step(at('o2'), f('<b>Plan B</b>: cut costs. Profitable at {m}, Rule of 40 = {r}, but growth slows to {g} and rivals gain ground.', { m: sg(PLANS[1][2]), r: PR[1][0], g: sg(PLANS[1][1]) }), paintAt, 4),
        step(at('o3'), f('<b>Plan C</b>: fix onboarding and expansion first, then grow. Growth {g}, margin {m}, runway {w} months.', { g: sg(PLANS[2][1]), m: sg(PLANS[2][2]), w: PR[2][2] }), paintAt, 5),
        step(at('k1', 'k5'), 'B and C both score <b>30</b>. A scores 5 and needs new money within 18 months, in whatever market exists then.', paintAt, 6),
        step(at('d', 'd1', 'd2'), 'The board picks <b>C</b> with a written trigger, so the plan changes on data, not on mood.', paintAt, 7, function (a) { a.flash(P + 'dec'); }),
        step(at('t'), 'Pay for growth only when <b>retention</b> makes it stick.', paintAt, 8)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'churn-rescue': {
      facts: [
        ['Activation', 'The first-week action that predicts a customer will stay (here: calendar connected)'],
        ['Cohort', 'Customers who started in the same month, compared over time'],
        ['Logo churn', 'Share of customers who cancel in a period'],
        ['Customer lifetime', 'About 1 ÷ monthly churn: 4% → 25 months'],
        ['Leading indicator', 'A metric that moves before churn does, so you can act early']
      ],
      pitfalls: [
        'Starting with a solution (“add features”) before the data shows where customers fail.',
        'Claiming success from one good month instead of comparing full cohorts.',
        'Mixing up correlation and cause: test the fix on new cohorts and compare.',
        'Leaving without an owner, so the dashboard stops being read after the project.'
      ],
      uses: [
        'Customer success and product teams pick one activation metric and review it weekly.',
        'Consultants present a before/after cohort chart as proof of impact.',
        'Onboarding redesigns often start from interviews with customers who left.'
      ],
      interview: [
        { q: '40% of customers activate and churn 1%; the rest churn 6%. What is blended churn?', a: '0.4 × 1% + 0.6 × 6% = 4.0% a month. At 70% activation it falls to 2.5%.' },
        { q: 'How would you prove an onboarding fix cut churn?', a: 'Compare cohorts that started after the fix with earlier ones over the same months, check the activation rate moved first, and watch at least two or three cohorts.' }
      ]
    },
    'japan-saas-market': {
      facts: [
        ['Ringi (稟議)', 'A written proposal passed to several managers for approval before a purchase'],
        ['Fiscal year', 'Many Japanese companies run April to March, so budgets are set early in the calendar year'],
        ['Invoice payment (請求書払い)', 'Paying by bank transfer against an invoice, common in B2B'],
        ['Qualified invoice system', 'Since 1 October 2023, buyers need invoices with the seller’s registration number to claim input consumption tax'],
        ['Reseller / distributor (販売代理店)', 'A partner that sells your product and keeps a margin'],
        ['PoC (概念実証)', 'A short paid or free trial on real work before a full contract']
      ],
      pitfalls: [
        'Expecting self-serve card sign-ups to convert the same way as in other markets.',
        'Translating the UI but leaving support, contracts and invoices in English.',
        'Pitching in February for a budget that was already fixed for April.',
        'Signing many partners without training them, so none of them sells.'
      ],
      uses: [
        'Foreign SaaS companies often enter Japan with a local partner and a Japanese-speaking support team.',
        'Sales teams prepare ringi-ready documents: cost, effect, security answers, references.',
        'Billing teams add invoice and bank-transfer payment and yearly contracts.'
      ],
      interview: [
        { q: 'A partner keeps 25% of a ¥1,200k deal. What does the vendor net, and why use partners anyway?', a: '¥900k. Partners bring trust, local reach and support capacity; 30 partner deals at ¥900k beat 8 direct deals at ¥1,200k.' },
        { q: 'What changes would you make to sell a self-serve SaaS in Japan?', a: 'Japanese UI and support, invoice payment with qualified invoices, yearly contracts, materials that fit ringi, and partners for reach.' }
      ]
    },
    'board-tradeoff': {
      facts: [
        ['Rule of 40', 'Revenue growth % + profit margin % (often EBITDA or free cash flow); 40+ is the common target'],
        ['Burn multiple', 'Net cash burn ÷ net new ARR; under 1 is efficient, above 2 is a warning sign'],
        ['Runway', 'Months until cash runs out at the current burn'],
        ['NRR', 'Net revenue retention; higher NRR makes each yen of growth cheaper'],
        ['Trigger', 'A pre-agreed metric and date that switches the plan']
      ],
      pitfalls: [
        'Chasing growth with a short runway and hoping to raise money later.',
        'Cutting customer success to hit a margin target, which raises churn next year.',
        'Comparing Rule of 40 scores that use different profit measures.',
        'Making a plan with no review point, so a failing plan runs all year.'
      ],
      uses: [
        'Boards and investors compare SaaS companies with the Rule of 40 and burn multiple.',
        'CFOs model two or three scenarios with runway before the annual plan.',
        'Leadership teams set quarterly triggers for hiring speed.'
      ],
      interview: [
        { q: 'Growth 35%, margin −5%. Rule of 40 score?', a: '35 + (−5) = 30, below the target of 40.' },
        { q: 'Two plans have the same Rule of 40 score. How do you choose?', a: 'Look at runway and risk, how durable the growth is (retention), and what happens if the plan misses. Then add a trigger to switch.' }
      ]
    }
  });
})();
