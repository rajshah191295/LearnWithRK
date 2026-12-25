/* Personal Finance Basics track: Intermediate lessons (level 'mid'): compounding, debt, insurance.
 * Stage is 800 x 450 px. Notes panel; steps name their note lines by key (make() throws if one is missing).
 * Every step paints its full end state (make() + paint(a, k)), so a deep link matches playback.
 * Every class and id starts with pfb- (shared kit CSS in core.css, level visuals in intermediate.css).
 * People, companies and figures are fictional examples. Rates are example rates, not forecasts.
 * General education, not financial advice; for insurance rules check the official source. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var check = function (ok, id) { if (!ok) throw new Error(id + ': data drifted'); };
  var moral = function (id, html) { return I(id, 0, 398, '<span>' + html + '</span>', { w: 800, cls: 'moral hidden' }); };
  var row = function (id, label, t) {
    return '<div class="pfb-row"><span>' + label + '</span><div class="pfb-track"><i class="pfb-fill ' + t + '" id="' + id + '"></i>' +
      '<em class="pfb-mark hidden" id="' + id + '-m"></em></div><b id="' + id + '-v"></b></div>';
  };
  var field = function (label, val, id) { return '<div class="field"><i>' + label + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + val + '</b></div>'; };
  /* L: { level, id, title, pillar, tag, notes: [[key, line]], html, show: { itemId: fromStep | [from, to) }, paint(a, k), steps: [[keys, say, wait]] } */
  var make = function (L) {
    var keys = L.notes.map(function (n) { return n[0]; });
    var at = function (ks) {
      return ks.map(function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error(L.id + ': no note ' + k); return i; });
    };
    var items = Object.keys(L.show);
    return {
      level: L.level, id: L.id, title: L.title, pillar: L.pillar, file: L.id + '.md', tag: L.tag,
      code: L.notes.map(function (n) { return n[1]; }).join('\n'),
      html: L.html,
      steps: L.steps.map(function (st, k) {
        var step = { say: st[1], wait: st[2] || 3600, run: function (a) {
          var on = [], off = [];
          items.forEach(function (id) {
            var r = [].concat(L.show[id]);
            (k >= r[0] && (r.length < 2 || k < r[1]) ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          if (L.paint) L.paint(a, k);
        } };
        if (st[0] && st[0].length) step.line = at(st[0]);
        return step;
      })
    };
  };
  var S = [];

  /* ======================= 4. Interest and Compounding ======================= */
  var CI = { monthly: 30000, years: 20, rates: [0, 0.03, 0.05], lump: 1000000, lateYears: 10, maxV: 13000000 };
  var fv = function (P, annual, n) { var r = annual / 12; return r ? P * (Math.pow(1 + r, n) - 1) / r : P * n; };
  var ciEnd = CI.rates.map(function (r) { return Math.round(fv(CI.monthly, r, CI.years * 12)); });
  var ciGrowth = ciEnd[2] - ciEnd[0], ciLate = Math.round(fv(CI.monthly, CI.rates[2], CI.lateYears * 12));
  var ciY1 = CI.lump * CI.rates[2], ciY2 = (CI.lump + ciY1) * CI.rates[2], ci72 = 72 / (CI.rates[2] * 100);
  check(ciEnd[0] === 7200000 && ciEnd[1] === 9849060 && ciEnd[2] === 12331010 && ciGrowth === 5131010 && ciLate === 4658468 &&
    ciY1 === 50000 && ciY2 === 52500 && ci72 === 14.4, 'pf-compound');
  var CX0 = 50, CX1 = 450, CY0 = 270, CY1 = 20;
  var cx = function (yr) { return CX0 + (CX1 - CX0) * yr / CI.years; };
  var cy = function (v) { return CY0 - (CY0 - CY1) * v / CI.maxV; };
  var ciPath = function (r, years, offset) {
    var d = '';
    for (var y = 0; y <= years; y++) d += (y ? ' L' : 'M') + cx(y + offset).toFixed(1) + ' ' + cy(fv(CI.monthly, r, y * 12)).toFixed(1);
    return d;
  };
  var ciSvg = '<svg viewBox="0 0 470 300" width="470" height="300" aria-hidden="true">' +
    [0, 5000000, 10000000].map(function (v) { return '<line class="pfb-gridl" x1="' + CX0 + '" x2="' + CX1 + '" y1="' + cy(v) + '" y2="' + cy(v) + '"/><text class="pfb-axt" x="' + (CX0 - 6) + '" y="' + (cy(v) + 4) + '" text-anchor="end">¥' + (v / 1000000) + 'M</text>'; }).join('') +
    [0, 5, 10, 15, 20].map(function (y) { return '<text class="pfb-axt" x="' + cx(y) + '" y="' + (CY0 + 18) + '" text-anchor="middle">' + y + '</text>'; }).join('') +
    '<path id="pfb-ci-p0" class="pfb-path gray" pathLength="1" d="' + ciPath(0, 20, 0) + '"/>' +
    '<path id="pfb-ci-p1" class="pfb-path blue" pathLength="1" d="' + ciPath(CI.rates[1], 20, 0) + '"/>' +
    '<path id="pfb-ci-p2" class="pfb-path green" pathLength="1" d="' + ciPath(CI.rates[2], 20, 0) + '"/>' +
    '<path id="pfb-ci-p3" class="pfb-path amber pfb-dash" pathLength="1" d="' + ciPath(CI.rates[2], CI.lateYears, CI.lateYears) + '"/>' +
    '<line id="pfb-ci-gap" class="pfb-gapl" x1="' + (cx(20) + 8) + '" x2="' + (cx(20) + 8) + '" y1="' + cy(ciEnd[2]) + '" y2="' + cy(ciEnd[0]) + '"/>' +
    '</svg>';
  S.push(make({
    level: 'mid', id: 'pf-compound', title: 'Interest and Compounding', pillar: 'Growth',
    tag: 'Interest that earns interest: why <b>time</b> matters more than the size of each deposit.',
    notes: [
      ['h1', '# Compounding'],
      ['def', 'Interest is added, then earns interest too'],
      ['simple', '- Simple interest: paid on the deposit only'],
      ['comp', '- Compound interest: paid on deposit + past interest'],
      ['', ''],
      ['h2', '# A monthly plan'],
      ['plan', '- ¥30,000 a month for 20 years'],
      ['r0', '- 0%: you get back what you paid in'],
      ['r3', '- 3% a year: a third more'],
      ['r5', '- 5% a year: growth becomes a big share'],
      ['', ''],
      ['h3', '# Time is the lever'],
      ['late', '- Start 10 years later: far less at the end'],
      ['', ''],
      ['h4', '# Rule of 72'],
      ['r72', '- 72 ÷ yearly rate ≈ years to double'],
      ['', ''],
      ['h5', '# Be careful'],
      ['risk', '- Investment returns are never guaranteed'],
      ['infl', '- Inflation shrinks money that earns nothing']
    ],
    html:
      I('pfb-ci-chart', 16, 40, ciSvg + '<span class="pfb-axn">Years</span>', { w: 470, h: 300, cls: 'hidden' }) +
      I('pfb-ci-ex', 510, 44, '<div class="hd">¥1,000,000 at 5% a year</div>' +
        '<div class="field" id="pfb-ci-y1"><i>Year 1</i><b>+' + yen(ciY1) + '</b></div>' +
        '<div class="field" id="pfb-ci-y2"><i>Year 2</i><b>+' + yen(ciY2) + '</b></div>' +
        '<div class="pfb-sm" id="pfb-ci-y3">Year 2 also earns on the ' + yen(ciY1) + ' from year 1.</div>', { w: 270, cls: 'card green pfb-card hidden' }) +
      I('pfb-ci-res', 510, 44, '<div class="hd">After 20 years</div>' +
        '<div class="field" id="pfb-ci-f0"><i>Paid in (0%)</i><b>' + yen(ciEnd[0]) + '</b></div>' +
        '<div class="field" id="pfb-ci-f1"><i>At 3%</i><b>' + yen(ciEnd[1]) + '</b></div>' +
        '<div class="field" id="pfb-ci-f2"><i>At 5%</i><b>' + yen(ciEnd[2]) + '</b></div>' +
        '<div class="field" id="pfb-ci-f3"><i>Growth at 5%</i><b>' + yen(ciGrowth) + '</b></div>', { w: 270, cls: 'card blue pfb-card hidden' }) +
      I('pfb-ci-late', 510, 236, '<div class="hd">Start 10 years later</div><div class="pfb-big amber">' + yen(ciLate) + '</div><div class="pfb-sm">same ¥30,000 a month, 5%, only 10 years</div>', { w: 270, cls: 'card amber pfb-card hidden' }) +
      I('pfb-ci-72', 510, 236, '<div class="hd">Rule of 72</div><div class="pfb-eq">72 ÷ 5 = <b>' + ci72 + '</b> years</div><div class="pfb-sm">about the time for money at 5% a year to double</div>', { w: 270, cls: 'card purple pfb-card hidden' }) +
      I('pfb-ci-risk', 510, 236, '<div class="hd">Real life</div>Returns go up and down and are <b>not guaranteed</b>. Cash that earns nothing loses value to <b>inflation</b>.', { w: 270, cls: 'card red pfb-card hidden' }) +
      I('pfb-ci-leg', 70, 352, '<div class="pfb-chips"><span class="chip gray">0%</span><span class="chip blue">3%</span><span class="chip green">5%</span><span class="chip amber">5%, start 10 years later</span></div>', { w: 420, cls: 'hidden' }) +
      moral('pfb-ci-moral', 'Start early: time does the heavy lifting'),
    show: { 'pfb-ci-ex': [0, 2], 'pfb-ci-y2': 1, 'pfb-ci-y3': 1, 'pfb-ci-chart': 2, 'pfb-ci-res': 2, 'pfb-ci-leg': [2, 8], 'pfb-ci-f1': 3, 'pfb-ci-f2': 4, 'pfb-ci-f3': 5, 'pfb-ci-gap': 5,
      'pfb-ci-late': [6, 7], 'pfb-ci-72': [7, 8], 'pfb-ci-risk': 8, 'pfb-ci-moral': 8 },
    paint: function (a, k) {
      ['pfb-ci-p0', 'pfb-ci-p1', 'pfb-ci-p2', 'pfb-ci-p3'].forEach(function (id, i) {
        var on = i === 3 ? k === 6 : k >= 2 + i;
        if (on) a.add(id, 'pfb-drawn'); else a.rm(id, 'pfb-drawn');
      });
      a.rm('pfb-ci-f3', 'pfb-on'); if (k === 5) a.add('pfb-ci-f3', 'pfb-on');
    },
    steps: [
      [['h1', 'def'], '<b>Compounding</b>: interest is added to your money, and then it earns interest too. ¥1,000,000 at 5% earns ¥50,000 in year 1.', 4000],
      [['simple', 'comp'], 'In year 2 it earns <b>¥52,500</b>, not ¥50,000: the extra ¥2,500 is interest on last year’s interest.', 3800],
      [['h2', 'plan', 'r0'], 'Now a plan: <b>¥30,000 a month for 20 years</b>. At 0% that is simply ¥7,200,000 paid in.', 3800],
      [['r3'], 'At <b>3% a year</b>, compounded monthly, the same deposits grow to about ¥9,849,060.', 3600],
      [['r5'], 'At <b>5% a year</b>, they reach about ¥12,331,010. The curve bends upward in the later years.', 3600],
      [['r5'], 'Of that, <b>¥5,131,010 is growth</b>, money you never paid in. Most of it arrives in the last 10 years.', 3800],
      [['h3', 'late'], 'Start <b>10 years later</b> with the same ¥30,000 and 5%, and you end with only ¥4,658,468.', 3800],
      [['h4', 'r72'], 'A quick check, the <b>rule of 72</b>: 72 ÷ 5 = 14.4, so money at 5% a year doubles in about 14 years.', 3800],
      [['h5', 'risk', 'infl'], 'Returns are <b>not guaranteed</b> and can fall, while cash that earns nothing loses to inflation. Start early: time does the heavy lifting.', 4200]
    ]
  }));

  /* ======================= 5. Debt and the Revolving Trap ======================= */
  var DB = { bal: 300000, apr: 0.15, pays: [10000, 30000], maxM: 40, maxI: 80000 };
  var payoff = function (B, apr, pay) {
    var m = 0, interest = 0;
    while (B > 0 && m < 600) { var i = Math.round(B * apr / 12); interest += i; B += i; B -= Math.min(pay, B); m++; }
    return [m, interest];
  };
  var dbA = payoff(DB.bal, DB.apr, DB.pays[0]), dbB = payoff(DB.bal, DB.apr, DB.pays[1]);
  var dbI1 = DB.bal * DB.apr / 12, dbP1 = DB.pays[0] - dbI1, dbSaved = dbA[1] - dbB[1];
  check(dbA[0] === 38 && dbA[1] === 78356 && dbB[0] === 11 && dbB[1] === 22510 && dbI1 === 3750 && dbP1 === 6250 && dbSaved === 55846, 'pf-debt');
  var DEBTS = [['Credit card', 300000, 15], ['Store loan', 80000, 9], ['Car loan', 900000, 2.5]];
  var dbList = function (id, order) {
    return order.map(function (j, n) { return '<div class="pfb-step" id="' + id + n + '"><i>' + (n + 1) + '</i>' + DEBTS[j][0] + ' · ' + yen(DEBTS[j][1]) + ' · ' + DEBTS[j][2] + '%</div>'; }).join('');
  };
  var dpc = function (v, max) { return (v / max * 100).toFixed(1) + '%'; };
  S.push(make({
    level: 'mid', id: 'pf-debt', title: 'Debt and the Revolving Trap', pillar: 'Debt',
    tag: 'Why small fixed payments on a <b>15% card balance</b> cost so much, and which debt to clear first.',
    notes: [
      ['h1', '# Debt'],
      ['def', 'Borrowed money you repay with interest'],
      ['apr', '- 15% a year is 1.25% of the balance each month'],
      ['', ''],
      ['h2', '# The revolving trap'],
      ['rev', '- Revolving plans: a small fixed payment each month'],
      ['slow', '- Most of a small payment is eaten by interest'],
      ['', ''],
      ['h3', '# Pay more, pay less'],
      ['more', '- A bigger payment clears it fast and saves interest'],
      ['', ''],
      ['h4', '# Several debts?'],
      ['aval', '- Avalanche: highest rate first, lowest total cost'],
      ['snow', '- Snowball: smallest balance first, quick wins'],
      ['', ''],
      ['h5', '# Good and bad debt'],
      ['good', '- Low rate, builds value: a sensible mortgage'],
      ['bad', '- High rate for things you use up: card balances'],
      ['stop', '- Stop new borrowing while you pay off']
    ],
    html:
      I('pfb-db-card', 30, 44, '<div class="pfb-cc"><span>REVOLVING</span><b>' + yen(DB.bal) + '</b><small>15% a year · 1.25% a month</small></div>', { w: 290, cls: 'hidden' }) +
      I('pfb-db-m1', 30, 210, '<div class="hd">Month 1 with ¥10,000</div>' +
        '<div class="field"><i>Interest 1.25%</i><b>' + yen(dbI1) + '</b></div>' +
        '<div class="field"><i>Cuts the balance</i><b>' + yen(dbP1) + '</b></div>', { w: 290, cls: 'card red pfb-card hidden' }) +
      I('pfb-db-ord', 30, 210, '<div class="hd" id="pfb-db-oh"></div><div id="pfb-db-oa">' + dbList('pfb-db-a', [0, 1, 2]) + '</div><div id="pfb-db-ob">' + dbList('pfb-db-b', [1, 0, 2]) + '</div>',
        { w: 290, cls: 'card purple pfb-card hidden' }) +
      I('pfb-db-cmp', 350, 44, '<div class="hd">Paying off ' + yen(DB.bal) + ' at 15%</div>' +
        '<div class="pfb-sm">Months to clear</div>' + row('pfb-db-ma', '¥10,000/mo', 'red') + row('pfb-db-mb', '¥30,000/mo', 'green') +
        '<div class="pfb-sm" style="margin-top:10px">Total interest</div>' + row('pfb-db-ia', '¥10,000/mo', 'red') + row('pfb-db-ib', '¥30,000/mo', 'green'),
        { w: 420, cls: 'card gray pfb-card hidden' }) +
      I('pfb-db-save', 350, 262, '<span class="pfb-tag green">Paying ¥30,000 saves ' + yen(dbSaved) + ' in interest</span>', { cls: 'hidden' }) +
      I('pfb-db-gb', 350, 262, '<div class="pfb-chips"><span class="chip green">Low-rate mortgage</span><span class="chip green">Study loan, low rate</span>' +
        '<span class="chip red">Card balance 15%</span><span class="chip red">Cash advance</span></div>', { w: 420, cls: 'hidden' }) +
      I('pfb-db-stop', 350, 320, '<span class="pfb-tag red">Card in the drawer until the balance is ¥0</span>', { cls: 'hidden' }) +
      moral('pfb-db-moral', 'Clear high-rate debt first, and stop adding to it'),
    show: { 'pfb-db-card': 0, 'pfb-db-m1': [1, 5], 'pfb-db-cmp': 2, 'pfb-db-save': [4, 6], 'pfb-db-ord': 5, 'pfb-db-gb': 6, 'pfb-db-stop': 7, 'pfb-db-moral': 8 },
    paint: function (a, k) {
      var M = [['pfb-db-ma', dbA[0], DB.maxM, ' months', 2], ['pfb-db-mb', dbB[0], DB.maxM, ' months', 3], ['pfb-db-ia', dbA[1], DB.maxI, '', 2], ['pfb-db-ib', dbB[1], DB.maxI, '', 3]];
      M.forEach(function (m) {
        var on = k >= m[4];
        a.css(m[0], 'width', on ? dpc(m[1], m[2]) : '0%');
        a.text(m[0] + '-v', on ? (m[3] ? m[1] + m[3] : yen(m[1])) : '');
      });
      var snow = k >= 5 && k % 2 === 0 && k < 7;
      a.text('pfb-db-oh', snow ? 'Snowball: smallest balance first' : 'Avalanche: highest rate first');
      if (snow) { a.hide('pfb-db-oa'); a.show('pfb-db-ob'); } else { a.show('pfb-db-oa'); a.hide('pfb-db-ob'); }
    },
    steps: [
      [['h1', 'def', 'apr'], 'Ren has a <b>¥300,000</b> card balance at 15% a year. That is 1.25% of the balance every month.', 3600],
      [['h2', 'rev', 'slow'], 'He pays a fixed ¥10,000 a month. In month 1, <b>¥3,750</b> is interest, so only ¥6,250 cuts the balance.', 4000],
      [['slow'], 'At ¥10,000 a month it takes <b>38 months</b> and costs ¥78,356 in interest. That is the revolving trap.', 3800],
      [['h3', 'more'], 'At <b>¥30,000 a month</b> it is gone in 11 months, with ¥22,510 of interest.', 3600],
      [['more'], 'The bigger payment saves <b>¥55,846</b>. Every extra yen goes straight to the balance.', 3400],
      [['h4', 'aval'], 'Several debts? The <b>avalanche</b> pays the highest rate first: the card at 15%. It costs the least in total.', 3800],
      [['snow'], 'The <b>snowball</b> pays the smallest balance first for a quick win. It costs more, but helps some people keep going.', 3800],
      [['h5', 'good', 'bad', 'stop'], 'Low-rate debt that builds value differs from high-rate debt for things you use up. And <b>stop new borrowing</b> while you pay off.', 4000],
      [[], 'Clear <b>high-rate debt</b> first, and stop adding to it.', 3200]
    ]
  }));

  /* ======================= 6. Insurance: Cover the Big Risks ======================= */
  var IN_Q = { insure: [36, 40], avoid: [248, 40], cash: [36, 200], budget: [248, 200] }; /* quadrant chip homes inside the grid */
  var IN_RISK = [ /* [label, quadrant, step it lands, slot in quadrant] */
    ['Doctor visit for a cold', 'budget', 1, 0], ['Cracked phone screen', 'cash', 2, 0], ['Your bike hits someone', 'insure', 3, 0],
    ['Earner dies, kids at home', 'insure', 4, 1], ['Betting with borrowed money', 'avoid', 5, 0]
  ];
  var IN_BILL = { total: 1000000, copay: 30 };
  var inPay = IN_BILL.total * IN_BILL.copay / 100;
  check(inPay === 300000 && IN_RISK.length === 5, 'pf-insurance');
  var GX = 30, GY = 44;
  S.push(make({
    level: 'mid', id: 'pf-insurance', title: 'Insurance: Cover the Big Risks', pillar: 'Protection',
    tag: 'Sort risks by <b>how likely</b> and <b>how costly</b>: insure what would ruin you, pay small things from cash.',
    notes: [
      ['h1', '# Insurance'],
      ['def', 'Pay a small, sure cost to avoid a huge, rare one'],
      ['', ''],
      ['h2', '# Sort each risk'],
      ['budget', '- Common and cheap: budget for it'],
      ['cash', '- Rare and cheap: pay from savings'],
      ['insure', '- Rare and very costly: insure it'],
      ['avoid', '- Common and costly: avoid or reduce it'],
      ['', ''],
      ['h3', '# Japan note: health'],
      ['pub', '- Public health insurance: most adults pay 30%'],
      ['cap', '- High-Cost Medical Expense Benefit caps a month'],
      ['', ''],
      ['h4', '# Before you buy'],
      ['have', '- List what you already have: public, employer'],
      ['gap', '- Buy only for the gap that is left'],
      ['src', '- Rules change: check the official source']
    ],
    html:
      I('pfb-in-grid', GX, GY, '<div class="pfb-quad red" id="pfb-in-qi"><b>Insure it</b></div><div class="pfb-quad amber" id="pfb-in-qa"><b>Avoid or reduce</b></div>' +
        '<div class="pfb-quad gray" id="pfb-in-qc"><b>Pay from savings</b></div><div class="pfb-quad blue" id="pfb-in-qb"><b>Budget for it</b></div>' +
        '<span class="pfb-ax pfb-ax-x">How likely →</span><span class="pfb-ax pfb-ax-y">How costly →</span>', { w: 444, h: 340, cls: 'pfb-quads hidden' }) +
      IN_RISK.map(function (r, i) { return I('pfb-in-r' + i, GX + IN_Q[r[1]][0], GY + IN_Q[r[1]][1] + r[3] * 44, r[0], { w: 180, cls: 'pfb-risk hidden' }); }).join('') +
      I('pfb-in-why', 500, 44, '<div class="hd" id="pfb-in-wh"></div><div id="pfb-in-wt"></div>', { w: 280, cls: 'card gray pfb-card hidden' }) +
      I('pfb-in-jp', 490, 44, '<div class="hd">Hospital bill ' + yen(IN_BILL.total) + '</div>' +
        row('pfb-in-b0', 'Total', 'gray') + row('pfb-in-b1', 'Your 30%', 'amber') + row('pfb-in-b2', 'Monthly cap', 'green') +
        '<div class="pfb-sm">The cap depends on income; the rest is refunded. Check the official source.</div>', { w: 290, cls: 'card blue pfb-card pfb-narrow hidden' }) +
      I('pfb-in-have', 500, 44, '<div class="hd">Already covered?</div><div class="pfb-chips"><span class="chip blue">Public health insurance</span><span class="chip blue">Employer cover</span><span class="chip green">Emergency fund</span></div>' +
        '<div class="pfb-sm" style="margin-top:8px">Add only what is still missing, such as liability or term life cover.</div>', { w: 280, cls: 'card green pfb-card hidden' }) +
      moral('pfb-in-moral', 'Insure what would ruin you; pay small risks from cash'),
    show: { 'pfb-in-grid': 0, 'pfb-in-r0': 1, 'pfb-in-r1': 2, 'pfb-in-r2': 3, 'pfb-in-r3': 4, 'pfb-in-r4': 5, 'pfb-in-why': [0, 6], 'pfb-in-jp': [6, 7], 'pfb-in-have': 7, 'pfb-in-moral': 8 },
    paint: function (a, k) {
      var W = [
        ['The deal', 'You pay a small, <b>sure</b> premium so a rare, <b>huge</b> cost does not land on you.'],
        ['Common and cheap', 'You will pay this every year. Put it in the <b>budget</b>; public insurance already pays most of it.'],
        ['Rare and cheap', 'Annoying but affordable. Your <b>emergency fund</b> covers it; a small policy usually costs more than it pays.'],
        ['Rare and very costly', 'Damages to another person can be huge. <b>Personal liability</b> cover is often cheap.'],
        ['Rare and very costly', 'A family losing its income needs a lump sum. <b>Term life</b> cover fits for the years children depend on you.'],
        ['Common and costly', 'No policy fixes this. <b>Avoid</b> it or make it smaller.']
      ];
      var w = W[Math.min(k, 5)];
      a.text('pfb-in-wh', w[0]); a.text('pfb-in-wt', w[1]);
      var tones = ['gray', 'blue', 'gray', 'red', 'red', 'amber'];
      a.rm('pfb-in-why', TONES); a.add('pfb-in-why', tones[Math.min(k, 5)]);
      var Q = ['', 'pfb-in-qb', 'pfb-in-qc', 'pfb-in-qi', 'pfb-in-qi', 'pfb-in-qa'];
      a.rm('pfb-in-qi pfb-in-qa pfb-in-qc pfb-in-qb', 'pfb-on');
      if (k >= 1 && k <= 5) a.add(Q[k], 'pfb-on');
      var B = [[IN_BILL.total, yen(IN_BILL.total)], [inPay, yen(inPay)], [inPay * 0.3, 'by income']];
      B.forEach(function (b, i) { a.css('pfb-in-b' + i, 'width', k >= 6 ? (b[0] / IN_BILL.total * 100) + '%' : '0%'); a.text('pfb-in-b' + i + '-v', k >= 6 ? b[1] : ''); });
    },
    steps: [
      [['h1', 'def'], '<b>Insurance</b> is a trade: a small, sure cost now so a rare, huge cost does not ruin you. Sort each risk on two axes.', 4000],
      [['h2', 'budget'], 'A doctor visit for a cold is <b>common and cheap</b>. Budget for it; no extra policy needed.', 3600],
      [['cash'], 'A cracked phone screen is <b>rare and cheap</b>. Pay it from savings; small policies often cost more than they pay.', 3800],
      [['insure'], 'Your bike hits someone and you must pay damages: <b>rare and very costly</b>. Liability cover is cheap and worth it.', 3800],
      [['insure'], 'The family earner dies while the children are young: also <b>rare and very costly</b>. Term life cover fits those years.', 3800],
      [['avoid'], 'Betting with borrowed money is <b>common and costly</b> harm. No policy fixes it: avoid it.', 3600],
      [['h3', 'pub', 'cap'], 'Japan note: on a ¥1,000,000 bill, most adults pay <b>30%</b> (¥300,000), and the <b>High-Cost Medical Expense Benefit</b> caps a month by income.', 4600],
      [['h4', 'have', 'gap', 'src'], 'Before you buy, list what you <b>already have</b>: public cover, employer cover, savings. Buy only for the gap.', 4000],
      [[], 'Insure what would <b>ruin</b> you; pay small risks from cash.', 3200]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-compound': {
      facts: [
        ['Compound interest', 'interest added to the balance earns interest itself in later periods'],
        ['Simple interest', 'interest paid on the original amount only'],
        ['Future value', 'what a series of deposits grows to at a given rate and time'],
        ['Rule of 72', '72 ÷ yearly rate (in %) ≈ years to double; a quick mental check, not exact'],
        ['Real return', 'return after inflation; what your money can actually buy'],
        ['Monthly compounding', 'interest is added every month: yearly rate ÷ 12 each month']
      ],
      pitfalls: [
        'Treating an example rate as a promise: investment returns go up and down.',
        'Waiting for a “better time” to start and losing years of compounding.',
        'Forgetting fees and taxes, which compound against you.',
        'Ignoring inflation when comparing cash today with money in 20 years.'
      ],
      uses: [
        'Estimating what a monthly saving plan could become by retirement.',
        'Seeing why high-interest debt grows so fast: compounding works against you too.',
        'Comparing “start now with less” vs “start later with more”.'
      ],
      interview: [
        { q: 'Why does the 5% line bend upward?', a: 'Each year’s interest is added to the balance, so later years earn on a bigger base: growth on growth.' },
        { q: 'How long does money at 6% a year take to double?', a: 'About 12 years by the rule of 72 (72 ÷ 6).' },
        { q: 'What two things can a beginner control?', a: 'When they start and how much they put in each month. The return itself is not in their control.' }
      ]
    },
    'pf-debt': {
      facts: [
        ['APR', 'the yearly interest rate on a loan or card balance'],
        ['Revolving payment', 'a fixed monthly payment on a card balance (リボ払い in Japan); the balance can stay for years'],
        ['Principal', 'the amount borrowed, not counting interest'],
        ['Avalanche method', 'pay minimums on all debts, put every extra yen on the highest rate'],
        ['Snowball method', 'pay minimums on all debts, put every extra yen on the smallest balance'],
        ['Cash advance', 'borrowing cash on a card; usually a high rate from the first day']
      ],
      pitfalls: [
        'Looking only at the monthly payment and never at the months or the total interest.',
        'Paying off a card and then using it again for new spending.',
        'Saving at 0% while carrying a 15% card balance.',
        'Rolling debt into a new loan with a lower payment but a longer term and higher total cost.'
      ],
      uses: [
        'Choosing how much extra to pay each month and seeing the effect on months and interest.',
        'Ordering several debts with the avalanche or snowball method.',
        'Checking a revolving plan’s statement for how much of each payment is interest.'
      ],
      interview: [
        { q: 'Why is paying off a 15% card like a 15% return?', a: 'Every yen repaid stops 15% interest a year from being charged. That saving is sure, unlike an investment return.' },
        { q: 'When might the snowball method be the better choice?', a: 'When motivation is the problem. Quick wins keep some people going, even if the avalanche costs less on paper.' },
        { q: 'Why is a revolving plan risky?', a: 'The fixed payment feels small, but most of it can be interest, so the balance shrinks slowly and new spending adds to it.' }
      ]
    },
    'pf-insurance': {
      facts: [
        ['Premium', 'what you pay for the insurance, monthly or yearly'],
        ['Risk matrix', 'sorting risks by likelihood and cost to decide: budget, save, insure or avoid'],
        ['Term life insurance', 'pays a lump sum if the insured dies during a set term; no savings part'],
        ['Personal liability cover', 'pays damages you owe others, for example after a bike accident'],
        ['Co-payment', 'your share of a medical bill; in Japan most working-age adults pay 30%'],
        ['High-Cost Medical Expense Benefit', '高額療養費制度: caps a month’s medical costs by income; check the official source for the current limits']
      ],
      pitfalls: [
        'Buying many small policies for cheap risks while a big risk, like liability, has no cover.',
        'Forgetting public and employer cover, and paying twice for the same risk.',
        'Mixing insurance and saving in one product without comparing the costs.',
        'Never reviewing cover after life changes: marriage, children, a new home.'
      ],
      uses: [
        'Reviewing your insurance once a year and after big life events.',
        'Deciding whether a phone or appliance warranty is worth it.',
        'Choosing life cover for the years children depend on your income.'
      ],
      interview: [
        { q: 'Why not insure a cracked phone screen?', a: 'It is affordable from savings. Over time, small policies usually cost more than they pay out.' },
        { q: 'Which risks are worth insuring?', a: 'Rare events that would cost more than you could ever pay, such as large damages to others or losing a family income.' },
        { q: 'Why check public insurance first in Japan?', a: 'Public health insurance and the monthly cap already cover a large share of medical costs, so extra private cover may be small or unneeded.' }
      ]
    }
  });
})();
