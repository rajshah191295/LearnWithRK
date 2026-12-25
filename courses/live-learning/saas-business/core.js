/* SaaS Business track — Foundations (level 'core'): how a SaaS company makes money, the MRR bridge and the
 * main pricing models. Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note
 * lines by a fixed KEY (not by text, so the Japanese copy stays aligned).
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that throws
 * if it drifts. Every step paints its full end state (paintAt(a, n)), so a deep link lands on the same picture.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with tsaasbusine- (core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Total: {v}', { v: 3 }) — one whole sentence per translatable string */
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
  var yk = function (k) { return '¥' + cm(k) + 'k'; };                 /* ¥ thousands */
  var ym = function (k) { return '¥' + (k / 1000).toFixed(2) + 'M'; };  /* ¥ thousands -> ¥M */
  /* MAP: { idSuffix: firstStep | [firstStep, lastStep] }. WIRES: { idSuffix: firstStep } (drawn from then on). */
  var stager = function (pre, MAP, WIRES, extra) {
    return function (a, n) {
      var on = [], off = [];
      Object.keys(MAP).forEach(function (k) {
        var r = MAP[k], lo = typeof r === 'number' ? r : r[0], hi = typeof r === 'number' ? 99 : r[1];
        (n >= lo && n <= hi ? on : off).push(pre + k);
      });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
      Object.keys(WIRES || {}).forEach(function (k) {
        if (n >= WIRES[k]) a.add(pre + k, 'drawn'); else a.rm(pre + k, 'drawn');
      });
      if (extra) extra(a, n);
    };
  };
  var step = function (line, say, paint, n, fx, wait) {
    return { line: line, say: say, run: function (a) { paint(a, n); if (fx) fx(a); }, wait: wait || 3600 };
  };

  var S = [];

  /* ======================= 1. How a SaaS Company Makes Money ======================= */
  (function () {
    var P = 'tsaasbusine-c-sm-';
    var N = [
      ['t', '# How a SaaS Company Makes Money'],
      ['t1', 'Software as a Service: customers rent'],
      ['t2', 'the software instead of buying it'],
      ['', ''],
      ['l', '# License vs subscription'],
      ['l1', '- License: a big fee up front, then upkeep'],
      ['l2', '- Subscription: a fee every month or year'],
      ['l3', '- By year 3 the subscription earns more'],
      ['', ''],
      ['m', '# MRR and ARR'],
      ['m1', '- MRR: monthly recurring revenue,'],
      ['m2', '  the sum of every active plan'],
      ['m3', '- ARR = MRR × 12'],
      ['m4', '- One-off setup fees are not MRR'],
      ['', ''],
      ['v', '# The value chain'],
      ['v1', '- Build → host → sell → onboard'],
      ['v2', '  → support → renew'],
      ['v3', '- Costs come first; revenue repeats'],
      ['v4', '  only while customers renew']
    ];
    var at = finder(N, 'subscription-model');
    /* one customer, three years, ¥ thousands */
    var LIC_FEE = 3000, MAINT = 600, SUB_M = 150, YEARS = 3;
    var LIC = [], SUB = [];
    for (var y = 1; y <= YEARS; y++) { LIC.push(LIC_FEE + MAINT * (y - 1)); SUB.push(SUB_M * 12 * y); }
    /* Tsubame Works plans: name, price per month (¥k), customers */
    var PLANS = [['Starter', 30, 40], ['Team', 80, 25], ['Business', 250, 8]];
    var MRR = PLANS.reduce(function (s, p) { return s + p[1] * p[2]; }, 0);
    var CUST = PLANS.reduce(function (s, p) { return s + p[2]; }, 0);
    var ARR = MRR * 12, SETUP = 500;
    var CHAIN = ['Build', 'Host', 'Sell', 'Onboard', 'Support', 'Renew'];
    if (LIC.join() !== '3000,3600,4200' || SUB.join() !== '1800,3600,5400' || MRR !== 5200 || CUST !== 73 || ARR !== 62400) {
      throw new Error('subscription-model: data drifted');
    }
    var MAXV = 5400, BAR_H = 150;
    var bh = function (v) { return Math.round(v / MAXV * BAR_H) + 'px'; };
    var chart = '<div class="hd">' + 'Revenue from one customer (cumulative)' + '</div>' +
      '<div class="tsaasbusine-legend"><span class="chip amber">' + 'License' + '</span> <span class="chip blue">' + 'Subscription' + '</span></div>' +
      '<div class="tsaasbusine-chart" style="height:180px">' +
      [0, 1, 2].map(function (g) {
        var x = 22 + g * 110;
        return '<div id="' + P + 'g' + g + '">' +
          '<div class="tsaasbusine-bar amber" id="' + P + 'l' + g + '" style="left:' + x + 'px;bottom:24px;width:42px"><span>' + yk(LIC[g]) + '</span></div>' +
          '<div class="tsaasbusine-bar blue" id="' + P + 's' + g + '" style="left:' + (x + 50) + 'px;bottom:24px;width:42px"><span>' + yk(SUB[g]) + '</span></div>' +
          '<div class="tsaasbusine-xl" style="left:' + (x - 4) + 'px;width:100px">' + f('Year {n}', { n: g + 1 }) + '</div></div>';
      }).join('') + '</div>';
    var row = function (id, l, m, r, cls) {
      return '<div class="tsaasbusine-row ' + (cls || '') + '" id="' + id + '"><i>' + l + '</i><span>' + m + '</span><b>' + r + '</b></div>';
    };
    var paintAt = stager(P, {
      chart: 0, g0: 0, g1: 1, g2: 1,
      mrr: 2, r0: 2, r1: 2, r2: 2, tot: 3, arr: 4, fee: 5,
      k0: 6, k1: 6, k2: 6, k3: 6, k4: 6, k5: 6, loop: 7,
      moral: 8
    }, { w0: 6, w1: 6, w2: 6, w3: 6, w4: 6, wl: 7 }, function (a, n) {
      [0, 1, 2].forEach(function (g) {
        var on = g === 0 || n >= 1;
        a.css(P + 'l' + g, 'height', on ? bh(LIC[g]) : '0px');
        a.css(P + 's' + g, 'height', on ? bh(SUB[g]) : '0px');
      });
      [0, 1, 2, 3, 4, 5].forEach(function (k) {
        tone(a, P + 'k' + k, n >= 7 ? (k < 3 ? 'amber' : k === 5 ? 'green' : 'blue') : 'gray');
      });
    });
    S.push({
      level: 'core', id: 'subscription-model', title: 'How a SaaS Company Makes Money', pillar: 'Business model', file: 'subscription-model.md',
      tag: 'A <b>SaaS</b> company rents its software by the month, so its key number is <b>recurring revenue</b>: MRR and ARR.',
      code: notes(N),
      html:
        svg(
          [0, 1, 2, 3, 4].map(function (k) { var x = 134 + k * 130; return wire(P + 'w' + k, 'M' + x + ' 314 L' + (x + 12) + ' 314'); }).join('') +
          wire(P + 'wl', 'M725 338 C725 380 75 380 75 340')
        ) +
        I(P + 'chart', 20, 16, chart, { w: 360, h: 262, cls: 'card gray hidden' }) +
        I(P + 'mrr', 400, 16, '<div class="hd">' + 'Tsubame Works · MRR in October' + '</div>' +
          PLANS.map(function (p, k) { return row(P + 'r' + k, p[0], yk(p[1]) + ' × ' + p[2], yk(p[1] * p[2])); }).join('') +
          row(P + 'tot', 'MRR', f('{n} customers', { n: CUST }), ym(MRR), 'tsaasbusine-tot') +
          row(P + 'arr', 'ARR', 'MRR × 12', ym(ARR), 'tsaasbusine-tot') +
          row(P + 'fee', 'Setup fee', 'one-off: not MRR', yk(SETUP), 'tsaasbusine-strike'),
          { w: 380, cls: 'card blue hidden' }) +
        CHAIN.map(function (c, k) {
          return I(P + 'k' + k, 16 + k * 130, 292, c, { w: 118, cls: 'card gray tsaasbusine-step hidden' });
        }).join('') +
        I(P + 'loop', 250, 342, 'Renewals pay back the cost of the first four steps', { w: 300, cls: 'tsaasbusine-note hidden' }) +
        moral(P + 'moral', 'Recurring revenue is earned again every month, by keeping customers'),
      steps: [
        step(at('l', 'l1', 'l2'), f('A <b>license</b> is one big payment: {lic} in year 1. A <b>subscription</b> of {m} a month brings {sub} in year 1.', { lic: yk(LIC[0]), m: yk(SUB_M), sub: yk(SUB[0]) }), paintAt, 0),
        step(at('l3'), f('Add upkeep of {mt} a year to the license. By year 3 the subscription has earned <b>{sub}</b> against {lic}.', { mt: yk(MAINT), sub: yk(SUB[2]), lic: yk(LIC[2]) }), paintAt, 1),
        step(at('m', 'm1', 'm2'), 'Tsubame Works sells three plans. <b>MRR</b> adds up price × customers for every active plan.', paintAt, 2),
        step(at('m2'), f('{a} + {b} + {c} = <b>{t} MRR</b> from {n} customers.', { a: yk(PLANS[0][1] * PLANS[0][2]), b: yk(PLANS[1][1] * PLANS[1][2]), c: yk(PLANS[2][1] * PLANS[2][2]), t: ym(MRR), n: CUST }), paintAt, 3, function (a) { a.flash(P + 'tot'); }),
        step(at('m3'), f('<b>ARR</b> is MRR × 12 = {arr}. Investors use it to compare SaaS companies of any size.', { arr: ym(ARR) }), paintAt, 4, function (a) { a.flash(P + 'arr'); }),
        step(at('m4'), f('A {fee} <b>setup fee</b> this month is real cash, but it will not repeat, so it is <b>not MRR</b>.', { fee: yk(SETUP) }), paintAt, 5, function (a) { a.flash(P + 'fee'); }),
        step(at('v', 'v1', 'v2'), 'The <b>value chain</b>: build the product, host it, sell it, onboard the customer, support them, and win the <b>renewal</b>.', paintAt, 6),
        step(at('v3', 'v4'), 'Building, hosting and selling cost money <b>before</b> the customer pays much. Only <b>renewals</b> pay that back.', paintAt, 7, function (a) { a.flash(P + 'k5'); }),
        step(at('t', 't1', 't2'), 'Recurring revenue is earned again <b>every month</b>, by keeping customers.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 2. The MRR Bridge ======================= */
  (function () {
    var P = 'tsaasbusine-c-mb-';
    var N = [
      ['t', '# The MRR Bridge'],
      ['t1', 'Start + new + expansion'],
      ['t2', '  − contraction − churn = end'],
      ['', ''],
      ['g', '# Gains'],
      ['g1', '- New: first payments of new customers'],
      ['g2', '- Expansion: more seats or a bigger plan'],
      ['', ''],
      ['l', '# Losses'],
      ['l1', '- Contraction: fewer seats, smaller plan'],
      ['l2', '- Churn: the customer cancels'],
      ['', ''],
      ['k', '# Read the month'],
      ['k1', '- Net new MRR = end − start'],
      ['k2', '- Gross MRR churn ='],
      ['k3', '  (contraction + churn) ÷ start'],
      ['k4', '- Quick ratio = gains ÷ losses']
    ];
    var at = finder(N, 'mrr-movements');
    var START = 5200, START_N = 73;
    /* movement: amount ¥k, sign, customers added/lost */
    var MOV = [[300, 1, 5], [260, 1, 0], [60, -1, 0], [110, -1, -2]];
    var LBL = ['New', 'Expansion', 'Contraction', 'Churn'];
    var END = MOV.reduce(function (s, m) { return s + m[0] * m[1]; }, START);
    var END_N = MOV.reduce(function (s, m) { return s + m[2]; }, START_N);
    var NET = END - START, GAIN = MOV[0][0] + MOV[1][0], LOSS = MOV[2][0] + MOV[3][0];
    var GROWTH = (NET / START * 100).toFixed(1), GCH = (LOSS / START * 100).toFixed(1), QR = (GAIN / LOSS).toFixed(1);
    if (END !== 5590 || END_N !== 76 || NET !== 390 || GROWTH !== '7.5' || GCH !== '3.3' || QR !== '3.3') throw new Error('mrr-movements: data drifted');
    /* waterfall: axis from BASE to TOP over SPAN px */
    var BASE = 4800, TOP = 5800, SPAN = 220, B0 = 30;
    var px = function (v) { return (v - BASE) * SPAN / (TOP - BASE); };
    var COLS = [];   /* [lowValue, highValue, tone, label, valueText] */
    COLS.push([BASE, START, 'gray', 'Start', yk(START)]);
    var run = START;
    MOV.forEach(function (m, k) {
      var nx = run + m[0] * m[1];
      COLS.push([Math.min(run, nx), Math.max(run, nx), m[1] > 0 ? 'green' : 'red', LBL[k], (m[1] > 0 ? '+' : '−') + yk(m[0])]);
      run = nx;
    });
    COLS.push([BASE, END, 'blue', 'End', yk(END)]);
    var chart = '<div class="hd">' + 'MRR bridge · October (¥k)' + '</div>' +
      '<div class="tsaasbusine-chart" style="height:272px">' +
      COLS.map(function (c, k) {
        var x = 16 + k * 78;
        return '<div class="tsaasbusine-bar ' + c[2] + '" id="' + P + 'b' + k + '" style="left:' + x + 'px;width:50px;bottom:' + (B0 + px(c[0])).toFixed(1) + 'px;height:' + (px(c[1]) - px(c[0])).toFixed(1) + 'px"><span>' + c[4] + '</span></div>' +
          '<div class="tsaasbusine-xl" id="' + P + 'x' + k + '" style="left:' + (x - 14) + 'px;width:78px">' + c[3] + '</div>';
      }).join('') + '</div>' +
      '<div class="tsaasbusine-sub">' + f('The axis starts at {v}, so small moves are visible.', { v: ym(BASE) }) + '</div>';
    var rows = [['Start', yk(START)]].concat(MOV.map(function (m, k) { return [(m[1] > 0 ? '+ ' : '− ') + LBL[k], yk(m[0])]; })).concat([['= End', yk(END)]]);
    var bars = []; for (var b = 0; b < COLS.length; b++) bars.push(b);
    var MAP = { chart: 0, sum: 0, met: 6, m0: 6, m1: 7, m2: 7, moral: 8 };
    bars.forEach(function (k) { MAP['b' + k] = k; MAP['x' + k] = k; MAP['q' + k] = k; });
    var paintAt = stager(P, MAP);
    S.push({
      level: 'core', id: 'mrr-movements', title: 'The MRR Bridge: New, Expansion, Contraction, Churn', pillar: 'Metrics', file: 'mrr-movements.md',
      tag: 'Every month MRR moves for four reasons: <b>new</b>, <b>expansion</b>, <b>contraction</b> and <b>churn</b>. The bridge shows each one.',
      code: notes(N),
      html:
        I(P + 'chart', 20, 16, chart, { w: 500, h: 350, cls: 'card gray hidden' }) +
        I(P + 'sum', 540, 16, '<div class="hd">' + 'The bridge' + '</div>' +
          rows.map(function (r, k) {
            return '<div class="tsaasbusine-row' + (k === 0 || k === 5 ? ' tsaasbusine-tot' : '') + '" id="' + P + 'q' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
          }).join(''),
          { w: 240, cls: 'card blue hidden' }) +
        I(P + 'met', 540, 252, '<div class="hd">' + 'Read the month' + '</div>' +
          '<div class="tsaasbusine-row" id="' + P + 'm0"><i>' + 'Net new MRR' + '</i><b>' + f('{v} (+{g}%)', { v: yk(NET), g: GROWTH }) + '</b></div>' +
          '<div class="tsaasbusine-row" id="' + P + 'm1"><i>' + 'Gross MRR churn' + '</i><b>' + GCH + '%</b></div>' +
          '<div class="tsaasbusine-row" id="' + P + 'm2"><i>' + 'Quick ratio' + '</i><b>' + QR + '</b></div>',
          { w: 240, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Report the four movements, not just the total'),
      steps: [
        step(at('t', 't1'), f('On 1 October, <b>{n} customers</b> pay {v} a month: the <b>starting MRR</b>.', { n: START_N, v: yk(START) }), paintAt, 0),
        step(at('g', 'g1'), f('<b>New MRR</b>: {c} new customers start paying, +{v}. This is what sales and marketing bring in.', { c: MOV[0][2], v: yk(MOV[0][0]) }), paintAt, 1),
        step(at('g2'), f('<b>Expansion</b>: existing customers add seats or move up a plan, +{v}, with no cost to find them.', { v: yk(MOV[1][0]) }), paintAt, 2),
        step(at('l', 'l1'), f('<b>Contraction</b>: some customers drop seats or move to a smaller plan, −{v}. They stay, but pay less.', { v: yk(MOV[2][0]) }), paintAt, 3),
        step(at('l2'), f('<b>Churn</b>: {c} customers cancel, −{v}. Their revenue is gone from next month on.', { c: -MOV[3][2], v: yk(MOV[3][0]) }), paintAt, 4),
        step(at('t2'), f('End of month: <b>{v}</b> from {n} customers. The bridge always adds up to the end MRR.', { v: yk(END), n: END_N }), paintAt, 5, function (a) { a.flash(P + 'q5'); }),
        step(at('k', 'k1'), f('<b>Net new MRR</b> = {e} − {s} = {v}, a growth of <b>{g}%</b> in one month.', { e: yk(END), s: yk(START), v: yk(NET), g: GROWTH }), paintAt, 6),
        step(at('k2', 'k3', 'k4'), f('<b>Gross MRR churn</b> = ({c} + {h}) ÷ {s} = {g}%. <b>Quick ratio</b> = {gain} ÷ {loss} = {q}: gains are over 3× the losses.', { c: MOV[2][0], h: MOV[3][0], s: cm(START), g: GCH, gain: GAIN, loss: LOSS, q: QR }), paintAt, 7),
        step(at('t', 't1', 't2'), 'Report the <b>four movements</b>, not just the total: each one has a different owner and a different fix.', paintAt, 8)
      ]
    });
  })();

  /* ======================= 3. Pricing Models ======================= */
  (function () {
    var P = 'tsaasbusine-c-pr-';
    var N = [
      ['t', '# Pricing Models'],
      ['t1', 'What does the customer pay for?'],
      ['', ''],
      ['s', '# Per seat'],
      ['s1', '- A price per user per month'],
      ['s2', '- Simple; but users share logins'],
      ['', ''],
      ['u', '# Usage-based'],
      ['u1', '- A price per unit used (jobs, API calls)'],
      ['u2', '- Fair; but the bill is hard to predict'],
      ['', ''],
      ['r', '# Tiers and hybrid'],
      ['r1', '- Tiers: good / better / best packages'],
      ['r2', '- Hybrid: platform fee + usage'],
      ['', ''],
      ['f', '# Freemium'],
      ['f1', '- Free plan to start; a few upgrade'],
      ['f2', '- Free users still cost money to serve'],
      ['', ''],
      ['x', '# Choose the value metric'],
      ['x1', '- The unit that grows when the customer'],
      ['x2', '  gets more value']
    ];
    var at = finder(N, 'pricing-models');
    /* customers: name, users, jobs per month */
    var CUS = [['Kobo Paint', 5, 200], ['Minato Build', 30, 1500], ['Aoba Group', 120, 4000]];
    var SEAT = 3000, PER_JOB = 60, BASE = 20000, HY_JOB = 40;   /* yen */
    var TIERS = [['Starter', 30000, 10], ['Team', 80000, 40], ['Business', 250000, 150]];
    var tierOf = function (users) { for (var k = 0; k < TIERS.length; k++) if (users <= TIERS[k][2]) return TIERS[k]; return TIERS[TIERS.length - 1]; };
    var BILL = [
      CUS.map(function (c) { return c[1] * SEAT / 1000; }),
      CUS.map(function (c) { return c[2] * PER_JOB / 1000; }),
      CUS.map(function (c) { return tierOf(c[1])[1] / 1000; }),
      CUS.map(function (c) { return (BASE + c[2] * HY_JOB) / 1000; })
    ];
    var LOW = 3000, HIGH = 5000;   /* Aoba Group's jobs in a slow and a busy month */
    var FREE = 2000, CONV = 3, FREE_COST = 200, PAID_PRICE = 30;
    var PAID = FREE * CONV / 100, FREE_MRR = PAID * PAID_PRICE, FREE_SPEND = FREE * FREE_COST / 1000;
    if (BILL.map(function (r) { return r.join('/'); }).join(' ') !== '15/90/360 12/90/240 30/80/250 28/80/180' ||
        PAID !== 60 || FREE_MRR !== 1800 || FREE_SPEND !== 400 || LOW * PER_JOB / 1000 !== 180 || HIGH * PER_JOB / 1000 !== 300) {
      throw new Error('pricing-models: data drifted');
    }
    var MODELS = ['Per seat', 'Usage', 'Tiers', 'Hybrid'];
    var MTONE = ['blue', 'green', 'purple', 'amber'];
    var grid = '<div class="tsaasbusine-grid"><div class="tsaasbusine-gh">' + 'Bill per month' + '</div>' +
      CUS.map(function (c, k) {
        return '<div class="tsaasbusine-gh" id="' + P + 'h' + k + '"><b>' + c[0] + '</b><span>' + f('{u} users · {j} jobs', { u: c[1], j: cm(c[2]) }) + '</span></div>';
      }).join('') +
      MODELS.map(function (m, r) {
        return '<div class="tsaasbusine-gm ' + MTONE[r] + '" id="' + P + 'm' + r + '">' + m + '</div>' +
          BILL[r].map(function (v, k) { return '<div class="tsaasbusine-gc ' + MTONE[r] + '" id="' + P + 'c' + r + k + '">' + yk(v) + '</div>'; }).join('');
      }).join('') + '</div>';
    var NOTE = [
      ['Per seat', f('{p} per user per month. Easy to buy and to forecast.', { p: '¥' + cm(SEAT) })],
      ['Per seat: the risk', 'Customers share logins and keep seats low to save money, so usage hides.'],
      ['Usage-based', f('¥{p} per job scheduled. Small users pay little; the bill follows value.', { p: PER_JOB })],
      ['Usage: the risk', f('Aoba runs {lo} to {hi} jobs a month, so its bill swings from {a} to {b}.', { lo: cm(LOW), hi: cm(HIGH), a: yk(LOW * PER_JOB / 1000), b: yk(HIGH * PER_JOB / 1000) })],
      ['Tiers', f('Starter up to {s}, Team up to {t}, Business up to {b} users. Business adds SSO and audit logs.', { s: TIERS[0][2], t: TIERS[1][2], b: TIERS[2][2] })],
      ['Hybrid', f('{b} platform fee + ¥{j} per job: a steady base that still grows with use.', { b: yk(BASE / 1000), j: HY_JOB })]
    ];
    var paintAt = stager(P, {
      tbl: 0, m0: 1, c00: 1, c01: 1, c02: 1, m1: 3, c10: 3, c11: 3, c12: 3, m2: 5, c20: 5, c21: 5, c22: 5, m3: 6, c30: 6, c31: 6, c32: 6,
      note: [1, 6], free: 7, val: 8, moral: 9
    }, null, function (a, n) {
      if (n >= 1 && n <= 6) {
        var t = NOTE[n - 1];
        a.text(P + 'nh', t[0]); a.text(P + 'nb', t[1]);
        tone(a, P + 'note', n === 2 || n === 4 ? 'red' : MTONE[[0, 0, 1, 1, 2, 3][n - 1]]);
      }
      var hl = n === 2 ? 0 : n === 4 ? 1 : -1;
      [0, 1, 2, 3].forEach(function (r) {
        if (r === hl) a.add(P + 'm' + r, 'tsaasbusine-hot'); else a.rm(P + 'm' + r, 'tsaasbusine-hot');
      });
    });
    S.push({
      level: 'core', id: 'pricing-models', title: 'Pricing Models: Seats, Usage, Tiers, Freemium', pillar: 'Pricing', file: 'pricing-models.md',
      tag: 'The same product can be sold <b>per seat</b>, <b>by usage</b>, in <b>tiers</b> or as <b>freemium</b>. Each one gives a different bill and a different risk.',
      code: notes(N),
      html:
        I(P + 'tbl', 20, 16, grid, { w: 520, cls: 'card gray hidden' }) +
        I(P + 'note', 560, 16, '<div class="hd" id="' + P + 'nh">' + 'Per seat' + '</div><div class="tsaasbusine-txt" id="' + P + 'nb"></div>', { w: 220, cls: 'card blue hidden' }) +
        I(P + 'free', 20, 250, '<div class="hd">' + 'Freemium funnel' + '</div>' +
          '<div class="tsaasbusine-funnel"><div class="tsaasbusine-fb gray" style="width:100%"><span>' + f('{n} free workspaces', { n: cm(FREE) }) + '</span></div>' +
          '<div class="tsaasbusine-fb green" style="width:34%"><span>' + f('{c}% upgrade = {p} paid', { c: CONV, p: PAID }) + '</span></div></div>' +
          '<div class="tsaasbusine-row"><i>' + 'Paid MRR' + '</i><b>' + yk(FREE_MRR) + '</b></div>' +
          '<div class="tsaasbusine-row"><i>' + f('Cost to serve free users (¥{c} each)', { c: FREE_COST }) + '</i><b>' + yk(FREE_SPEND) + '</b></div>',
          { w: 520, cls: 'card green hidden' }) +
        I(P + 'val', 560, 222, '<div class="hd">' + 'Value metric' + '</div><div class="tsaasbusine-txt">' + 'The unit that grows when the customer gets more value: users, jobs, invoices, GB.' + '</div>', { w: 220, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'Charge for the unit that grows with the customer’s value'),
      steps: [
        step(at('t', 't1'), 'Three customers of very different sizes use the same scheduling product. <b>What should each one pay?</b>', paintAt, 0),
        step(at('s', 's1'), f('<b>Per seat</b>: {p} per user. Kobo pays {a}, Aoba pays {c}. The bill grows as the team grows.', { p: '¥' + cm(SEAT), a: yk(BILL[0][0]), c: yk(BILL[0][2]) }), paintAt, 1),
        step(at('s2'), 'The catch: customers <b>share logins</b> and keep seats low to save money, so the price fights adoption.', paintAt, 2),
        step(at('u', 'u1'), f('<b>Usage-based</b>: ¥{p} per job. Kobo pays only {a}; the bill follows the value each customer gets.', { p: PER_JOB, a: yk(BILL[1][0]) }), paintAt, 3),
        step(at('u2'), f('The catch: Aoba’s bill swings from {a} to {b} with busy months. Finance teams find it <b>hard to budget</b>.', { a: yk(LOW * PER_JOB / 1000), b: yk(HIGH * PER_JOB / 1000) }), paintAt, 4),
        step(at('r', 'r1'), '<b>Tiers</b> package limits and features: good, better, best. Customers pick a box; the top tier adds enterprise features.', paintAt, 5),
        step(at('r2'), f('<b>Hybrid</b>: a {b} platform fee plus ¥{j} per job. A steady base that still grows with use; common for AI features.', { b: yk(BASE / 1000), j: HY_JOB }), paintAt, 6),
        step(at('f', 'f1', 'f2'), f('<b>Freemium</b>: {n} free workspaces, {c}% upgrade, so {m} of MRR. But serving the free users costs {s} a month.', { n: cm(FREE), c: CONV, m: yk(FREE_MRR), s: yk(FREE_SPEND) }), paintAt, 7),
        step(at('x', 'x1', 'x2'), 'Pick the <b>value metric</b>: the unit that grows when the customer gets more value. Price on that.', paintAt, 8),
        step(at('t1'), 'Charge for the unit that <b>grows with the customer’s value</b>.', paintAt, 9)
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'subscription-model': {
      facts: [
        ['SaaS', 'Software as a Service: software run by the vendor and used over the internet for a recurring fee'],
        ['MRR', 'Monthly recurring revenue: the normalised monthly value of all active subscriptions'],
        ['ARR', 'Annual recurring revenue: MRR × 12, or the yearly value of recurring contracts'],
        ['One-off revenue', 'Setup, training and consulting fees; real revenue but not part of MRR'],
        ['Annual contract', 'Paid yearly, often up front; counted in MRR as one twelfth per month'],
        ['Gross margin', '(Revenue − cost of serving it) ÷ revenue; SaaS often aims for 70–80% or more']
      ],
      pitfalls: [
        'Counting a one-off setup fee or a pilot payment as MRR, which makes growth look bigger than it is.',
        'Adding a full annual contract to one month’s MRR instead of one twelfth.',
        'Counting signed contracts that have not started yet as current MRR.',
        'Forgetting that hosting and support costs grow with customers, so margin matters as much as revenue.'
      ],
      uses: [
        'A monthly board report that opens with MRR, ARR and the number of paying customers.',
        'A software vendor moving from licenses to subscriptions plans for a few years of lower revenue before it catches up.',
        'Investors valuing a SaaS company as a multiple of ARR, adjusted for growth and retention.'
      ],
      interview: [
        { q: 'A customer signs a ¥1.2M annual contract. What does it add to MRR?', a: '¥1.2M ÷ 12 = ¥100k of MRR. The yearly amount is ARR; MRR is always the monthly value.' },
        { q: 'Why can a company switching from licenses to SaaS see revenue drop first?', a: 'Licenses bring a big payment at once, while subscriptions spread the same value over months. Revenue catches up only after customers have paid for long enough.' }
      ]
    },
    'mrr-movements': {
      facts: [
        ['New MRR', 'MRR from customers who started paying this period'],
        ['Expansion MRR', 'Extra MRR from existing customers: more seats, upgrades, add-ons, usage'],
        ['Contraction MRR', 'Lost MRR from customers who stay but pay less'],
        ['Churned MRR', 'MRR lost when customers cancel'],
        ['Reactivation', 'A churned customer who comes back; often shown as its own line'],
        ['Quick ratio', '(New + expansion) ÷ (contraction + churn); above 4 is often called very healthy']
      ],
      pitfalls: [
        'Looking only at end MRR: strong new sales can hide rising churn for months.',
        'Mixing logo churn (customers) and revenue churn (MRR); one big customer can make them very different.',
        'Booking a downgrade as churn plus new, which inflates both numbers.',
        'Changing the definitions mid-year, so this year cannot be compared with last year.'
      ],
      uses: [
        'Finance and RevOps build the bridge each month from billing data, by plan and by segment.',
        'Sales owns new MRR, customer success owns expansion and churn, product watches contraction.',
        'A sudden jump in contraction after a price change shows customers trimming seats.'
      ],
      interview: [
        { q: 'Start MRR ¥5,200k, new ¥300k, expansion ¥260k, contraction ¥60k, churn ¥110k. What is end MRR?', a: '5,200 + 300 + 260 − 60 − 110 = ¥5,590k, so net new MRR is ¥390k.' },
        { q: 'Why is expansion MRR so valuable?', a: 'It comes from customers you already won, so there is almost no acquisition cost, and it shows the product is spreading inside the account.' }
      ]
    },
    'pricing-models': {
      facts: [
        ['Per seat', 'Price per named user; simple, grows with headcount'],
        ['Usage-based', 'Price per unit consumed (API calls, GB, jobs); grows with use'],
        ['Tiered', 'Packages with limits and features, e.g. Starter, Team, Business'],
        ['Hybrid', 'A fixed platform fee plus usage or credits'],
        ['Freemium', 'A free plan with limits, hoping a share of users upgrade'],
        ['Value metric', 'The billing unit that tracks the value the customer gets']
      ],
      pitfalls: [
        'Choosing a value metric customers cannot predict or control, which causes bill shock and churn.',
        'Per-seat pricing for a product many casual users should touch, which blocks adoption.',
        'Freemium without a clear upgrade trigger: free users stay free and still cost money.',
        'Too many tiers and add-ons, so buyers cannot tell which plan fits them.'
      ],
      uses: [
        'Collaboration tools often price per seat; cloud and API products price by usage.',
        'Many products add a hybrid AI add-on: a monthly fee with a pool of credits.',
        'Enterprise tiers bundle security features such as SSO and audit logs that big buyers require.'
      ],
      interview: [
        { q: 'When would you choose usage-based over per-seat pricing?', a: 'When value tracks volume rather than people, e.g. API calls or jobs processed, and when small customers should be able to start cheaply. Add caps or budgets so bills stay predictable.' },
        { q: 'How do you judge whether freemium works?', a: 'Compare the paid MRR it creates with the cost of serving free users and the conversion rate over time. It works when upgrades are frequent and free users are cheap to serve.' }
      ]
    }
  });
})();
