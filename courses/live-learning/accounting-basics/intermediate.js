/* Accounting & Finance for Non-finance People track: Intermediate lessons (level 'mid'):
 * accruals and depreciation, ratios, budgets and variance.
 * Stage is 800 x 450 px; notes panel lines are found by fixed keys. Every step paints its full end state.
 * Every class and id starts with taccounting- (CSS: core.css shared pieces + intermediate.css).
 * People, companies and figures are fictional examples. General education, not financial advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var keys = [];
    var st = {
      id: function (k) { return k.split(' ').map(function (x) { return pre + x; }).join(' '); },
      I: function (k, x, y, html, o) {
        o = o || {}; keys.push(k);
        return I(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      moral: function (text) { return st.I('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      paint: function (a, shown) {
        var on = shown ? shown.split(' ') : [];
        var off = keys.filter(function (k) { return on.indexOf(k) < 0; });
        if (off.length) a.hide(st.id(off.join(' ')));
        if (on.length) a.show(st.id(shown));
      },
      tone: function (a, k, t) { a.rm(st.id(k), TONES); if (t) a.add(st.id(k), t); }
    };
    return st;
  };
  var m1 = function (v) { return (v < 0 ? '−' : '') + '¥' + Math.abs(v).toFixed(1) + 'M'; };
  var T = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var near = function (x, y) { return Math.abs(x - y) < 1e-6; };
  var list = function (pre, n) { var o = []; for (var i = 0; i < n; i++) o.push(pre + i); return o.join(' '); };

  var S = [];

  /* ======================= 1. Accruals and Depreciation ======================= */
  (function () {
    var st = stage('taccounting-m1-');
    var COST = 6.0, LIFE = 5, DEP = COST / LIFE;
    var BV = []; for (var y = 1; y <= LIFE; y++) BV.push(COST - DEP * y);
    var SUB = 120000, MONTHLY = SUB / 12;
    if (!near(DEP, 1.2) || !near(BV[0], 4.8) || !near(BV[4], 0) || MONTHLY !== 10000) throw new Error('accruals: data drifted');
    var N = notes('accruals-depreciation', [
      ['t', '# Accruals and Depreciation'],
      ['t2', 'When does a cost or a sale count?'],
      ['', ''],
      ['b', '# A roaster for ¥6.0M, paid in cash'],
      ['b1', '- Cash leaves in year 1'],
      ['b2', '- It helps earn sales for 5 years'],
      ['', ''],
      ['m', '# Matching'],
      ['m1', '- Put costs in the years they help earn sales'],
      ['', ''],
      ['d', '# Depreciation (straight-line)'],
      ['d1', '- ¥6.0M ÷ 5 years = ¥1.2M a year'],
      ['d2', '- Book value: 4.8 → 3.6 → 2.4 → 1.2 → 0'],
      ['d3', '- Cash flow adds it back: no cash that year'],
      ['', ''],
      ['r', '# The same idea for sales'],
      ['r1', '- Paid ¥120,000 up front for 12 months'],
      ['r2', '- Earn ¥10,000 a month; the rest is owed'],
      ['r3', '- Deferred revenue = a liability'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Accrual basis: record value when earned or used']
    ]);
    var X0 = 170, DX = 120, BW = 70, B1 = 190, B2 = 340, K = 20;
    var cx = function (i) { return X0 + i * DX; };
    var html = st.I('rl1', 10, 100, 'Cash paid', { w: 140, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('rl2', 10, 300, 'Cost in the P&amp;L', { w: 140, cls: 'taccounting-lbl taccounting-left' }) +
      st.I('base1', 150, B1, '', { w: 600, cls: 'taccounting-base' }) +
      st.I('base2', 150, B2, '', { w: 600, cls: 'taccounting-base' }) +
      st.I('cash0', cx(0), B1 - COST * K, '', { w: BW, h: COST * K, cls: 'taccounting-bar red' }) +
      st.I('cv0', cx(0) - 25, B1 - COST * K - 19, m1(-COST), { w: BW + 50, cls: 'taccounting-val' }) +
      st.I('ghost', cx(0), B2 - COST * K, '', { w: BW, h: COST * K, cls: 'taccounting-bar red taccounting-ghost' }) +
      st.I('gv', cx(0) + BW + 6, B2 - 60, '<span class="taccounting-tag red">Year 1 profit hit by ¥6.0M?</span>', { w: 230 });
    for (var i = 0; i < LIFE; i++) {
      html += st.I('yr' + i, cx(i) - 25, B1 + 6, T('Year {n}', { n: i + 1 }), { w: BW + 50, cls: 'taccounting-lbl' });
      if (i) html += st.I('cz' + i, cx(i) - 25, B1 - 19, '¥0', { w: BW + 50, cls: 'taccounting-val' });
      html += st.I('e' + i, cx(i), B2 - DEP * K, '', { w: BW, h: DEP * K, cls: 'taccounting-bar amber' }) +
        st.I('ev' + i, cx(i) - 25, B2 - DEP * K - 19, m1(-DEP), { w: BW + 50, cls: 'taccounting-val' }) +
        st.I('bv' + i, cx(i) - 25, B2 + 8, '<span class="taccounting-tag purple">' + m1(BV[i]) + '</span>', { w: BW + 50, cls: 'taccounting-chips' });
    }
    html += st.I('match', 400, 30, '<div class="hd">matching</div><div class="taccounting-note">The roaster helps earn sales for 5 years, so its cost belongs in those <b>5 years</b>.</div>', { w: 380, cls: 'card blue' }) +
      st.I('add', 400, 30, '<div class="hd">cash flow statement</div><div class="taccounting-note">Depreciation is added back: <b>+¥1.2M</b> a year. The cash left in year 1, under investing.</div>', { w: 380, cls: 'card green' }) +
      st.I('def', 400, 22, '<div class="hd">deferred revenue</div>' +
        '<div class="taccounting-ln"><span>Cash received in April</span><b>¥120,000</b></div>' +
        '<div class="taccounting-ln"><span>Revenue earned each month</span><b>¥10,000</b></div>' +
        '<div class="taccounting-ln"><span>Still owed to the customer, end of April</span><b>¥110,000</b></div>', { w: 380, cls: 'card purple' }) +
      st.moral('Record value when it is earned or used, not when cash moves');
    var BASE = 'rl1 rl2 base1 base2 cash0 cv0 ' + list('yr', 5) + ' cz1 cz2 cz3 cz4';
    var DEPS = list('e', 5) + ' ' + list('ev', 5);
    S.push({
      level: 'mid', id: 'accruals-depreciation', title: 'Accruals and Depreciation', pillar: 'Timing', file: 'accruals.md',
      tag: '<b>Accrual accounting</b> puts costs and sales in the period they belong to. <b>Depreciation</b> spreads a big purchase over its life.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 'b', 'b1', 'b2'), say: 'Hoshi buys a roaster for <b>¥6.0M</b> cash in year 1. It will roast beans, and earn sales, for about <b>5 years</b>.', run: function (a) {
          st.paint(a, BASE);
        }, wait: 3400 },
        { line: N.at('b1'), say: 'If all ¥6.0M were a cost in year 1, that year would look terrible and the next four <b>too good</b>.', run: function (a) {
          st.paint(a, BASE + ' ghost gv'); a.flash(st.id('ghost'));
        }, wait: 3600 },
        { line: N.at('m', 'm1'), say: 'The <b>matching</b> idea: put a cost in the same years as the sales it helps earn.', run: function (a) {
          st.paint(a, BASE + ' ghost gv match');
        }, wait: 3400 },
        { line: N.at('d', 'd1'), say: '<b>Depreciation</b> spreads it: ¥6.0M ÷ 5 years = <b>¥1.2M</b> a year. This is the straight-line method.', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS); a.flash(st.id(list('e', 5)));
        }, wait: 3600 },
        { line: N.at('d2'), say: 'The roaster’s <b>book value</b> falls by ¥1.2M a year: ¥4.8M, ¥3.6M, ¥2.4M, ¥1.2M, then ¥0.', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5));
        }, wait: 3800 },
        { line: N.at('b1', 'd1'), say: 'Year 1: <b>¥6.0M</b> of cash out but only ¥1.2M of cost. Years 2–5: no cash out, yet ¥1.2M of cost each year.', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5)); a.flash(st.id('cash0 e0'));
        }, wait: 3800 },
        { line: N.at('d3'), say: 'That is why the cash flow statement <b>adds back</b> depreciation: a real cost, but no cash paid that year.', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5) + ' add');
        }, wait: 3600 },
        { line: N.at('r', 'r1', 'r2', 'r3'), say: 'Sales work the same way. A café pays <b>¥120,000</b> for a 12-month bean subscription: Hoshi earns ¥10,000 a month and owes the rest as <b>deferred revenue</b>.', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5) + ' def'); a.flash(st.id('def'));
        }, wait: 4200 },
        { line: N.at('k', 'k1'), say: 'Accrual accounting records value when it is <b>earned or used</b>, not when cash moves. Cash timing lives in the cash flow statement.', run: function (a) {
          st.paint(a, BASE + ' ' + DEPS + ' ' + list('bv', 5) + ' moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Ratios That Tell a Story ======================= */
  (function () {
    var st = stage('taccounting-m2-');
    var H = { rev: 120, cogs: 48, op: 18, net: 11.9, eq: 40, recv: 15, ca: 45, cl: 20 };
    var K2 = { rev: 200, cogs: 110, op: 14, net: 8, eq: 100, recv: 40, ca: 80, cl: 50 };
    var R = function (c) {
      return [c.rev, (c.rev - c.cogs) / c.rev * 100, c.op / c.rev * 100, c.net / c.eq * 100, c.ca / c.cl, c.recv / c.rev * 365];
    };
    var FMT = [
      function (v) { return '¥' + v + 'M'; },
      function (v) { return v.toFixed(1) + '%'; },
      function (v) { return v.toFixed(1) + '%'; },
      function (v) { return Math.round(v) + '%'; },
      function (v) { return v.toFixed(2); },
      function (v) { return T('{v} d', { v: v.toFixed(1) }); }
    ];
    var RH = R(H), RK = R(K2);
    var SH = RH.map(function (v, i) { return FMT[i](v); }), SK = RK.map(function (v, i) { return FMT[i](v); });
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    if (RH[0] !== 120 || r1(RH[1]) !== 60 || r1(RH[2]) !== 15 || Math.round(RH[3]) !== 30 || RH[4] !== 2.25 || r1(RH[5]) !== 45.6 ||
      RK[0] !== 200 || r1(RK[1]) !== 45 || r1(RK[2]) !== 7 || Math.round(RK[3]) !== 8 || RK[4] !== 1.6 || r1(RK[5]) !== 73) throw new Error('ratios: data drifted');
    var ROWS = [
      ['Revenue', 'size, not quality'],
      ['Gross margin', 'gross profit ÷ revenue'],
      ['Operating margin', 'operating profit ÷ revenue'],
      ['ROE', 'net profit ÷ equity'],
      ['Current ratio', 'current assets ÷ current liabilities'],
      ['Days to collect', 'receivables ÷ revenue × 365, lower is better']
    ];
    var WIN = ['k', 'h', 'h', 'h', 'h', 'h'];
    var N = notes('ratios', [
      ['t', '# Ratios That Tell a Story'],
      ['t2', 'Two fictional roasters, one year'],
      ['', ''],
      ['s', '# Size'],
      ['s1', '- Revenue: Hoshi ¥120M · Kumo ¥200M'],
      ['', ''],
      ['p', '# Profitability'],
      ['p1', '- Gross margin = gross profit ÷ revenue'],
      ['p2', '- Operating margin = operating profit ÷ revenue'],
      ['p3', '- ROE = net profit ÷ equity'],
      ['', ''],
      ['l', '# Safety and cash'],
      ['l1', '- Current ratio = current assets ÷ current liabilities'],
      ['l2', '- Days to collect (DSO) = receivables ÷ revenue × 365'],
      ['', ''],
      ['c', '# Use them well'],
      ['c1', '- Same industry, same period, same rules'],
      ['c2', '- A ratio is a clue, not a verdict'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- Bigger is not the same as better']
    ]);
    var Y0 = 70, DY = 50, BX = 220, BMAX = 380;
    var html = st.I('leg', BX, 18, '<span class="chip blue">Hoshi Coffee</span> <span class="chip amber">Kumo Beans</span>', { w: 380, cls: 'taccounting-chips' });
    ROWS.forEach(function (r, i) {
      var y = Y0 + i * DY, mx = Math.max(RH[i], RK[i]);
      html += st.I('r' + i, 6, y, '<b>' + r[0] + '</b><br><small>' + r[1] + '</small>', { w: 206, cls: 'taccounting-lbl taccounting-left' }) +
        st.I('h' + i, BX, y + 1, '', { w: Math.round(RH[i] / mx * BMAX), h: 17, cls: 'taccounting-bar taccounting-hbar blue' }) +
        st.I('k' + i, BX, y + 21, '', { w: Math.round(RK[i] / mx * BMAX), h: 17, cls: 'taccounting-bar taccounting-hbar amber' }) +
        st.I('hv' + i, 606, y, SH[i], { w: 80, cls: 'taccounting-val' }) +
        st.I('kv' + i, 606, y + 21, SK[i], { w: 80, cls: 'taccounting-val' }) +
        st.I('w' + i, 694, y + 8, '<span class="taccounting-tag ' + (WIN[i] === 'h' ? 'blue">Hoshi' : 'amber">Kumo') + '</span>', { w: 96, cls: 'taccounting-chips' });
    });
    html += st.I('cav', 20, 362, '<span class="chip purple">Compare the same industry, period and rules. A ratio is a clue, not a verdict.</span>', { w: 760, cls: 'taccounting-chips' }) +
      st.moral('Ratios turn yen into questions you can compare');
    var row = function (n) { var o = ['leg']; for (var i = 0; i < n; i++) o.push('r' + i, 'h' + i, 'k' + i, 'hv' + i, 'kv' + i); return o.join(' '); };
    S.push({
      level: 'mid', id: 'ratios', title: 'Ratios That Tell a Story', pillar: 'Analysis', file: 'ratios.md',
      tag: 'Ratios make companies of different sizes comparable: <b>margins</b>, <b>returns</b>, <b>safety</b> and <b>cash speed</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 's', 's1'), say: 'Two fictional roasters. <b>Kumo Beans</b> sells more: ¥200M against Hoshi’s ¥120M. But is it the better business?', run: function (a) {
          st.paint(a, row(1));
        }, wait: 3600 },
        { line: N.at('p', 'p1'), say: '<b>Gross margin</b>: Hoshi keeps <b>60.0%</b> of each sale after product costs, Kumo only 45.0%.', run: function (a) {
          st.paint(a, row(2));
        }, wait: 3400 },
        { line: N.at('p2'), say: '<b>Operating margin</b>, after salaries and rent: 15.0% against <b>7.0%</b>. Kumo’s overheads eat most of its gross profit.', run: function (a) {
          st.paint(a, row(3));
        }, wait: 3600 },
        { line: N.at('p3'), say: '<b>ROE</b> (return on equity) shows how hard the owners’ money works: about <b>30%</b> at Hoshi, 8% at Kumo.', run: function (a) {
          st.paint(a, row(4));
        }, wait: 3600 },
        { line: N.at('l', 'l1'), say: 'The <b>current ratio</b> checks short-term safety: 2.25 and 1.60. Both can pay their bills due this year.', run: function (a) {
          st.paint(a, row(5));
        }, wait: 3600 },
        { line: N.at('l2'), say: '<b>Days to collect</b> (DSO): Hoshi gets paid in about <b>46 days</b>, Kumo in 73. Here a shorter bar is better.', run: function (a) {
          st.paint(a, row(6));
        }, wait: 3600 },
        { line: N.at('k1'), say: 'Kumo wins on <b>size</b> only. Hoshi earns more on each yen of sales and of equity, and collects its cash faster.', run: function (a) {
          st.paint(a, row(6) + ' ' + list('w', 6)); a.flash(st.id(list('w', 6)));
        }, wait: 3800 },
        { line: N.at('c', 'c1', 'c2'), say: 'Compare companies in the <b>same industry</b>, the same period and under the same accounting rules. A ratio is a clue that tells you where to ask.', run: function (a) {
          st.paint(a, row(6) + ' ' + list('w', 6) + ' cav');
        }, wait: 3800 },
        { line: N.at('k', 'k1'), say: 'Ratios turn raw yen into <b>questions you can compare</b>. Bigger is not the same as better.', run: function (a) {
          st.paint(a, row(6) + ' ' + list('w', 6) + ' moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Budgets and Variance ======================= */
  (function () {
    var st = stage('taccounting-m3-');
    var BQ = 10000, BP = 1200, AQ = 9000, AP = 1300, UC = 500;
    var BUD = BQ * BP / 1e6, ACT = AQ * AP / 1e6, VAR = ACT - BUD;
    var VOL = (AQ - BQ) * BP / 1e6, PRICE = (AP - BP) * AQ / 1e6;
    var GPB = BQ * (BP - UC) / 1e6, GPA = AQ * (AP - UC) / 1e6;
    if (!near(BUD, 12) || !near(ACT, 11.7) || !near(VAR, -0.3) || !near(VOL, -1.2) || !near(PRICE, 0.9) || !near(VOL + PRICE, VAR) || !near(GPB, 7) || !near(GPA, 7.2)) throw new Error('budget-variance: data drifted');
    var N = notes('budget-variance', [
      ['t', '# Budgets and Variance'],
      ['t2', 'Hoshi Coffee, bean sales in May'],
      ['', ''],
      ['b', '# Budget (the plan)'],
      ['b1', '- 10,000 bags × ¥1,200 = ¥12.0M'],
      ['', ''],
      ['a', '# Actual'],
      ['a1', '- 9,000 bags × ¥1,300 = ¥11.7M'],
      ['a2', '- Variance: −¥0.3M (unfavourable)'],
      ['', ''],
      ['s', '# Split the variance'],
      ['s1', '- Volume: (9,000 − 10,000) × ¥1,200 = −¥1.2M'],
      ['s2', '- Price: (¥1,300 − ¥1,200) × 9,000 = +¥0.9M'],
      ['', ''],
      ['q', '# Ask what it means'],
      ['q1', '- Price up 8%, bags down 10%'],
      ['q2', '- Beans cost ¥500 a bag: gross profit ¥7.2M vs ¥7.0M plan'],
      ['', ''],
      ['k', '# Takeaway'],
      ['k1', '- A variance is a question, not a verdict']
    ]);
    var BASEV = 9.0, KV = 60, BY = 330, CX = 380, CDX = 100, CBW = 62;
    var hh = function (v) { return (v - BASEV) * KV; };
    var bar = function (k, i, lo, hi, t, val, label) {
      var x = CX + i * CDX;
      return st.I('b' + k, x + (CDX - CBW) / 2, BY - hh(hi), '', { w: CBW, h: Math.max(3, hh(hi) - hh(lo)), cls: 'taccounting-bar ' + t }) +
        st.I('v' + k, x, BY - hh(hi) - 19, val, { w: CDX, cls: 'taccounting-val' }) +
        st.I('l' + k, x, BY + 6, label, { w: CDX, cls: 'taccounting-lbl' });
    };
    var card = function (k, y, hd, line, big, t) {
      return st.I(k, 20, y, '<div class="hd">' + hd + '</div><div class="taccounting-note">' + line + '</div><div class="taccounting-big">' + big + '</div>', { w: 320, cls: 'card ' + t });
    };
    var html =
      card('bud', 20, 'budget', '10,000 bags × ¥1,200', m1(BUD), 'blue') +
      card('act', 124, 'actual', '9,000 bags × ¥1,300', m1(ACT), 'purple') +
      card('var', 228, 'variance', 'actual − budget · unfavourable', m1(VAR), 'red') +
      st.I('base', CX, BY, '', { w: CDX * 4, cls: 'taccounting-base' }) +
      bar('0', 0, BASEV, BUD, 'blue', m1(BUD), 'Budget') +
      bar('1', 1, BUD + VOL, BUD, 'red', '−1.2', 'Volume') +
      bar('2', 2, BUD + VOL, ACT, 'green', '+0.9', 'Price') +
      bar('3', 3, BASEV, ACT, 'purple', m1(ACT), 'Actual') +
      st.I('axis', CX, 362, 'Axis starts at ¥9.0M', { w: CDX * 4, cls: 'taccounting-lbl' }) +
      st.I('story', CX, 20, '<div class="hd">the story</div><div class="taccounting-note">Price up 8%, bags down 10%. Was the trade worth it?</div>', { w: 400, cls: 'card amber' }) +
      st.I('gp', CX, 20, '<div class="hd">check profit (beans cost ¥500 a bag)</div>' +
        '<div class="taccounting-ln"><span>Plan: 10,000 × ¥700</span><b>¥7.0M</b></div>' +
        '<div class="taccounting-ln"><span>Actual: 9,000 × ¥800</span><b>¥7.2M</b></div>', { w: 400, cls: 'card green' }) +
      st.moral('A variance is a question, not a verdict: split it to find the story');
    var CARDS = 'bud act var';
    var CH = function (k) { return 'base axis b0 v0 l0 b3 v3 l3' + (k > 1 ? ' b1 v1 l1' : '') + (k > 2 ? ' b2 v2 l2' : ''); };
    S.push({
      level: 'mid', id: 'budget-variance', title: 'Budgets and Variance', pillar: 'Planning', file: 'variance.md',
      tag: 'A <b>budget</b> is the plan; a <b>variance</b> is the gap. Split the gap into <b>volume</b> and <b>price</b> to find the story.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('t', 't2', 'b', 'b1'), say: 'The plan for May: sell <b>10,000 bags</b> at <b>¥1,200</b>, so the budget is ¥12.0M of revenue.', run: function (a) {
          st.paint(a, 'bud');
        }, wait: 3400 },
        { line: N.at('a', 'a1'), say: 'Actual: Hoshi raised the price to ¥1,300 and sold 9,000 bags, for <b>¥11.7M</b>.', run: function (a) {
          st.paint(a, 'bud act');
        }, wait: 3400 },
        { line: N.at('a2'), say: '¥11.7M − ¥12.0M = <b>−¥0.3M</b>: an <b>unfavourable</b> variance. It looks small, so nobody worries… yet.', run: function (a) {
          st.paint(a, CARDS); a.flash(st.id('var'));
        }, wait: 3600 },
        { line: N.at('s'), say: 'Put budget and actual side by side and build a <b>bridge</b> between them. (The axis starts at ¥9.0M to show the detail.)', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(1));
        }, wait: 3600 },
        { line: N.at('s1'), say: '<b>Volume variance</b>: 1,000 fewer bags × the planned ¥1,200 = <b>−¥1.2M</b>.', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(2)); a.flash(st.id('b1'));
        }, wait: 3600 },
        { line: N.at('s2'), say: '<b>Price variance</b>: ¥100 more per bag × the 9,000 bags sold = <b>+¥0.9M</b>. Together: −1.2 + 0.9 = −0.3.', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3)); a.flash(st.id('b2'));
        }, wait: 3800 },
        { line: N.at('q', 'q1'), say: 'The small −¥0.3M hides <b>two big moves</b>: a price rise, and 10% fewer bags. Was the trade worth it?', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3) + ' story');
        }, wait: 3600 },
        { line: N.at('q2'), say: 'Check profit, not just sales. Beans cost ¥500 a bag, so gross profit is <b>¥7.2M</b> against the plan’s ¥7.0M: the price rise paid off, for now.', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3) + ' gp'); a.flash(st.id('gp'));
        }, wait: 4000 },
        { line: N.at('k', 'k1'), say: 'A variance is a <b>question</b>, not a verdict. Split it, then ask which customers left and whether they will come back.', run: function (a) {
          st.paint(a, CARDS + ' ' + CH(3) + ' gp moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'accruals-depreciation': {
      facts: [
        ['Accrual basis (発生主義)', 'record sales when earned and costs when used, whatever the cash timing'],
        ['Depreciation (減価償却)', 'spreads the cost of a long-lived asset over its useful life'],
        ['Straight-line method (定額法)', 'the same amount each year: cost ÷ useful life'],
        ['Declining-balance method (定率法)', 'a fixed rate on the remaining book value, so larger amounts early; common in Japan'],
        ['Book value', 'cost minus the depreciation so far'],
        ['Deferred revenue', 'cash received for work not yet done; a liability until it is earned']
      ],
      pitfalls: [
        'Expecting a big purchase to hit this month’s profit in full.',
        'Treating cash received in advance as revenue on the day it arrives.',
        'Assuming useful lives are free choices: tax rules and company policy set them. In Japan, check the official tables (法定耐用年数) with your accountant.'
      ],
      uses: [
        'Planning a laptop or server purchase: the yearly cost is the depreciation, the cash is up front.',
        'Understanding why an annual software contract shows as a monthly cost.',
        'Reading why a subscription business has a large “contract liability” or deferred revenue.'
      ],
      interview: [
        { q: 'Why not just record every purchase as a cost when you pay?', a: 'Because a long-lived asset helps earn sales for years. Spreading its cost matches costs to the sales they produce, so each year’s profit is fair. The cash timing is still visible in the cash flow statement.' },
        { q: 'A customer prepays a year of service. How does it appear?', a: 'Cash goes up and a liability, deferred revenue, is recorded. Each month one twelfth moves from the liability to revenue as the service is delivered.' }
      ]
    },
    'ratios': {
      facts: [
        ['Gross margin', 'gross profit ÷ revenue: pricing power and product cost'],
        ['Operating margin', 'operating profit ÷ revenue: efficiency after overheads'],
        ['ROE', 'net profit ÷ equity: the return on the owners’ money'],
        ['Current ratio', 'current assets ÷ current liabilities: short-term safety'],
        ['DSO (days sales outstanding)', 'receivables ÷ revenue × 365: how fast customers pay'],
        ['Inventory days', 'inventory ÷ cost of sales × 365: how long stock sits before it sells']
      ],
      pitfalls: [
        'Comparing ratios across industries: a supermarket and a software firm have very different normal margins.',
        'Reading one ratio alone: a high ROE can come from heavy debt instead of strong profit.',
        'Mixing periods: a quarter’s profit against a year’s balance sheet gives nonsense unless you annualise it.'
      ],
      uses: [
        'Choosing between two suppliers or partners.',
        'Preparing questions before a meeting with a client’s finance team.',
        'Tracking your own unit’s health month by month.'
      ],
      interview: [
        { q: 'A company has a 35% ROE. Is that good?', a: 'Possibly, but I would check why. High margins and good asset use are healthy; very high debt also raises ROE because equity is small. I would look at operating margin and the debt level too.' },
        { q: 'Which ratio would you check first for a new customer asking for credit terms?', a: 'Short-term safety and payment speed: the current ratio, cash, and how fast it pays its own suppliers. A payment history or credit report also helps.' }
      ]
    },
    'budget-variance': {
      facts: [
        ['Budget (予算)', 'the plan in numbers for a period, usually by month'],
        ['Variance (差異)', 'actual minus budget'],
        ['Favourable / unfavourable', 'a variance that raises / lowers profit compared with the plan'],
        ['Volume variance', '(actual units − budget units) × budget price'],
        ['Price variance', '(actual price − budget price) × actual units'],
        ['Forecast', 'an updated expectation during the year; the budget usually stays fixed as the yardstick']
      ],
      pitfalls: [
        'Only looking at the total: two big opposite moves can hide in a small net number.',
        'Judging a sales variance without checking the profit effect.',
        'Treating the budget as a target to hit at any cost, which invites games like pushing sales into the wrong month.'
      ],
      uses: [
        'Monthly reviews of your team’s spend against plan.',
        'Explaining to management why sales missed the plan but profit beat it.',
        'Deciding whether to change prices again next season.'
      ],
      interview: [
        { q: 'Sales are 5% under budget. What do you do first?', a: 'Split the gap: is it fewer units, lower prices or a different product mix? Then check profit, find which customers or products moved, and decide whether it is timing or a trend.' },
        { q: 'What is the difference between a budget and a forecast?', a: 'The budget is the plan agreed before the year starts and stays fixed as a yardstick. A forecast is updated during the year with what we now expect.' }
      ]
    }
  });
})();
