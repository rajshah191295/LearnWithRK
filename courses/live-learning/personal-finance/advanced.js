/* Personal Finance Basics track: Advanced lessons (level 'adv'): income tax brackets, NISA and iDeCo, investing basics.
 * Stage is 800 x 450 px. Notes panel; steps name their note lines by key (make() throws if one is missing).
 * Every step paints its full end state (make() + paint(a, k)), so a deep link matches playback.
 * Every class and id starts with pfb- (shared kit CSS in core.css, level visuals in advanced.css).
 * Japan tax figures as of 2026: education only, check the National Tax Agency / FSA for current rules.
 * People, companies and figures are fictional examples. Rates are example rates. Not financial advice. */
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

  /* ======================= 7. How Income Tax Works ======================= */
  /* Japan national income tax brackets on taxable income (as of 2026; check the National Tax Agency for changes) */
  var TX_B = [[1950000, 5], [3300000, 10], [6950000, 20], [9000000, 23], [18000000, 33], [40000000, 40], [Infinity, 45]];
  var TX = { income: 5000000, ded: 100000, x0: 40, sx: 500 / 7000000, base: 330, sy: 8 };
  var taxOn = function (x) {
    var t = 0, lo = 0;
    TX_B.forEach(function (b) { if (x > lo) t += (Math.min(x, b[0]) - lo) * b[1] / 100; lo = b[0]; });
    return t;
  };
  var txSlice = [0, 1, 2].map(function (i) { var lo = i ? TX_B[i - 1][0] : 0; return (Math.min(TX.income, TX_B[i][0]) - lo) * TX_B[i][1] / 100; });
  var txTotal = taxOn(TX.income), txAvg = txTotal / TX.income * 100, txAfter = taxOn(TX.income - TX.ded), txSave = txTotal - txAfter;
  check(txSlice[0] === 97500 && txSlice[1] === 135000 && txSlice[2] === 340000 && txTotal === 572500 && txTotal === TX.income * 0.2 - 427500 &&
    Math.abs(txAvg - 11.45) < 1e-9 && txAfter === 552500 && txSave === 20000, 'pf-income-tax');
  var txX = function (v) { return Math.round(TX.x0 + v * TX.sx); };
  var slab = function (id, lo, hi, rate, t, html) {
    return I(id, txX(lo), TX.base - rate * TX.sy, html, { w: txX(hi) - txX(lo) - 3, h: rate * TX.sy, cls: 'pfb-slab ' + t + ' hidden' });
  };
  var txM = function (v) { return '¥' + (v / 1000000) + 'M'; };
  S.push(make({
    level: 'adv', id: 'pf-income-tax', title: 'How Income Tax Works', pillar: 'Tax',
    tag: 'Brackets tax each <b>slice</b> of income at its own rate: marginal vs average rate, and what a deduction is worth.',
    notes: [
      ['h1', '# Progressive income tax'],
      ['def', 'Higher slices of income pay higher rates'],
      ['', ''],
      ['h2', '# From pay to taxable income'],
      ['gt', '- Gross − employment income deduction − deductions'],
      ['', ''],
      ['h3', '# Slice by slice (Japan, national)'],
      ['b1', '- First ¥1.95M: 5%'],
      ['b2', '- ¥1.95M to ¥3.3M: 10%'],
      ['b3', '- ¥3.3M to ¥6.95M: 20%, and so on up to 45%'],
      ['', ''],
      ['h4', '# Two different rates'],
      ['avg', '- Average rate = total tax ÷ taxable income'],
      ['marg', '- Marginal rate = tax on your next yen'],
      ['myth', '- A raise never cuts take-home: only the top slice pays more'],
      ['', ''],
      ['h5', '# Deductions'],
      ['ded', '- A deduction saves you its amount × marginal rate'],
      ['', ''],
      ['h6', '# Also'],
      ['res', '- Resident tax: about 10%, a year later'],
      ['sur', '- Reconstruction surtax: 2.1% of income tax (as of 2026)'],
      ['src', '- Check the National Tax Agency for changes']
    ],
    html:
      I('pfb-tx-chain', 30, 44, '<div class="pfb-chips"><span class="chip blue">Gross income</span><span class="chip gray">− Employment income deduction</span>' +
        '<span class="chip gray">− Basic, social insurance… deductions</span><span class="chip purple">= Taxable ' + txM(TX.income) + '</span></div>', { w: 520, cls: 'hidden' }) +
      I('pfb-tx-tot', 30, 44, '<div class="pfb-chips"><span class="pfb-tag purple">Tax ' + yen(txTotal) + '</span><span class="pfb-tag blue">Average ' + txAvg.toFixed(2) + '%</span>' +
        '<span class="pfb-tag red" id="pfb-tx-mg">Marginal 20%</span></div>', { w: 520, cls: 'hidden' }) +
      slab('pfb-tx-s0', 0, TX_B[0][0], 5, 'blue', '5% · ' + yen(txSlice[0])) +
      slab('pfb-tx-s1', TX_B[0][0], TX_B[1][0], 10, 'green', '10%<br>' + yen(txSlice[1])) +
      slab('pfb-tx-s2', TX_B[1][0], TX.income, 20, 'amber', '20%<br>' + yen(txSlice[2])) +
      slab('pfb-tx-gh', TX.income, TX_B[2][0], 20, 'gray pfb-ghost', 'Unused') +
      I('pfb-tx-axis', TX.x0, TX.base + 2, '', { w: 500, cls: 'pfb-axis' }) +
      [0, TX_B[0][0], TX_B[1][0], TX.income, TX_B[2][0]].map(function (v, i) {
        return I('pfb-tx-t' + i, txX(v) - 30, TX.base + 8, txM(v), { w: 60, cls: 'pfb-tick hidden' });
      }).join('') +
      I('pfb-tx-mk', txX(TX.income) - 1, 120, '<span>You</span>', { h: TX.base - 120, cls: 'pfb-vmark hidden' }) +
      I('pfb-tx-tab', 584, 100, '<div class="hd">Brackets (national)</div>' + TX_B.map(function (b, i) {
        var lo = i ? TX_B[i - 1][0] : 0;
        return '<div class="pfb-brk" id="pfb-tx-k' + i + '"><span>' + (b[0] === Infinity ? '> ' + txM(lo) : '≤ ' + txM(b[0])) + '</span><b>' + b[1] + '%</b></div>';
      }).join(''), { w: 196, cls: 'card gray pfb-card hidden' }) +
      I('pfb-tx-ded', 584, 100, '<div class="hd">¥100,000 deduction</div>' + field('Taxable', yen(TX.income - TX.ded)) + field('Tax', yen(txAfter)) +
        '<div class="pfb-big green">−' + yen(txSave).slice(1) + '</div><div class="pfb-sm">= ¥100,000 × 20% marginal</div>', { w: 196, cls: 'card green pfb-card hidden' }) +
      I('pfb-tx-also', 584, 100, '<div class="hd">Also on your pay</div><div class="pfb-step"><i>+</i>Resident tax ≈ 10%</div><div class="pfb-step"><i>+</i>Surtax 2.1% of income tax</div>' +
        '<div class="pfb-sm">Rules change: check the National Tax Agency.</div>', { w: 196, cls: 'card blue pfb-card hidden' }) +
      moral('pfb-tx-moral', 'Only the top slice pays the top rate'),
    show: { 'pfb-tx-tab': [0, 7], 'pfb-tx-chain': [1, 5], 'pfb-tx-s0': 2, 'pfb-tx-t0': 2, 'pfb-tx-t1': 2, 'pfb-tx-s1': 3, 'pfb-tx-t2': 3,
      'pfb-tx-s2': 4, 'pfb-tx-gh': 4, 'pfb-tx-t3': 4, 'pfb-tx-t4': 4, 'pfb-tx-mk': 4, 'pfb-tx-tot': 5, 'pfb-tx-ded': [7, 8], 'pfb-tx-also': 8, 'pfb-tx-moral': 8 },
    paint: function (a, k) {
      for (var i = 0; i < TX_B.length; i++) a.rm('pfb-tx-k' + i, 'pfb-on');
      if (k >= 2 && k <= 4) a.add('pfb-tx-k' + (k - 2), 'pfb-on');
      if (k === 6) a.add('pfb-tx-k2', 'pfb-on');
      a.rm('pfb-tx-mg pfb-tx-s2', 'pfb-on'); if (k === 6) a.add('pfb-tx-mg pfb-tx-s2', 'pfb-on');
    },
    steps: [
      [['h1', 'def'], 'Japan’s national income tax is <b>progressive</b>: income is cut into slices, and higher slices pay higher rates, from 5% to 45%.', 4000],
      [['h2', 'gt'], 'Tax is charged on <b>taxable income</b>: gross pay minus the employment income deduction and other deductions. Here ¥5,000,000.', 4200],
      [['h3', 'b1'], 'The first slice, up to ¥1.95M, pays <b>5%</b>: ¥97,500.', 3400],
      [['b2'], 'The next slice, ¥1.95M to ¥3.3M, pays <b>10%</b>: ¥135,000.', 3400],
      [['b3'], 'Only the part from ¥3.3M to ¥5M pays <b>20%</b>: ¥340,000. The rest of that bracket stays unused.', 3800],
      [['h4', 'avg'], 'Total tax is <b>¥572,500</b>. The <b>average rate</b> is 572,500 ÷ 5,000,000 = 11.45%, far below 20%.', 4000],
      [['marg', 'myth'], 'The <b>marginal rate</b> is 20%: the next ¥10,000 earned costs ¥2,000 in tax. A raise never lowers take-home pay.', 4200],
      [['h5', 'ded'], 'A <b>¥100,000 deduction</b> comes off the top slice, so it saves ¥100,000 × 20% = ¥20,000.', 3800],
      [['h6', 'res', 'sur', 'src'], 'On top come <b>resident tax</b> (about 10%) and a 2.1% surtax. Only the top slice pays the top rate.', 4000]
    ]
  }));

  /* ======================= 8. NISA and iDeCo ======================= */
  var NI = { gain: 1000000, rate: 20.315, tsumitate: 1200000, growth: 2400000, life: 18000000, growthLife: 12000000, ideco: 20000, marg: 20, res: 10 };
  var niTax = Math.round(NI.gain * NI.rate / 100), niKeep = NI.gain - niTax, niYear = NI.tsumitate + NI.growth;
  var idYear = NI.ideco * 12, idSave = idYear * (NI.marg + NI.res) / 100;
  check(niTax === 203150 && niKeep === 796850 && niYear === 3600000 && idYear === 240000 && idSave === 72000, 'pf-nisa-ideco');
  var NB = 330, NS = 220 / NI.gain;
  var nbar = function (id, x, v, top, t, txt) {
    return '<div class="pfb-bar ' + t + (v * NS < 30 ? ' pfb-low' : '') + '" id="' + id + '" style="top:' + Math.round(NB - top * NS) + 'px;height:' + Math.round(v * NS) + 'px">' + txt + '</div>';
  };
  S.push(make({
    level: 'adv', id: 'pf-nisa-ideco', title: 'Tax-Free Accounts: NISA and iDeCo', pillar: 'Tax',
    tag: 'Japan’s <b>NISA</b> keeps investment gains tax-free; <b>iDeCo</b> cuts tax today but locks money until 60.',
    notes: [
      ['h1', '# Tax on investment gains'],
      ['def', '- Normal account: gains taxed at 20.315%'],
      ['', ''],
      ['h2', '# NISA (new NISA since 2024)'],
      ['nisa', '- Gains and dividends are tax-free'],
      ['lim', '- Yearly: ¥1.2M tsumitate + ¥2.4M growth'],
      ['life', '- Lifetime ¥18M; space comes back after a sale'],
      ['', ''],
      ['h3', '# iDeCo (private pension)'],
      ['ideco', '- Contributions are deducted from taxable income'],
      ['lock', '- Generally locked until age 60; fees apply'],
      ['vary', '- Limits depend on your work: check the official source'],
      ['', ''],
      ['h4', '# A sensible order'],
      ['order', '- Emergency fund → NISA → iDeCo, by your needs']
    ],
    html:
      I('pfb-ni-chart', 30, 0, '<div class="pfb-axis" style="position:absolute;left:0;right:0;top:' + (NB + 1) + 'px"></div>' +
        '<div class="pfb-nc" style="left:20px">' + nbar('pfb-ni-k', 0, niKeep, niKeep, 'green', yen(niKeep)) + nbar('pfb-ni-t', 0, niTax, NI.gain, 'red pfb-neg', '−' + yen(niTax).slice(1)) +
        '<div class="pfb-lab" style="top:' + (NB + 8) + 'px">Normal account<small>tax 20.315%</small></div></div>' +
        '<div class="pfb-nc" style="left:180px" id="pfb-ni-n">' + nbar('pfb-ni-nk', 0, NI.gain, NI.gain, 'green', yen(NI.gain)) +
        '<div class="pfb-lab" style="top:' + (NB + 8) + 'px">NISA<small>tax ¥0</small></div></div>' +
        '<div class="pfb-sm" style="position:absolute;left:0;top:64px;width:320px">Same ' + yen(NI.gain) + ' gain</div>', { w: 330, h: NB, cls: 'hidden' }) +
      I('pfb-ni-lim', 390, 44, '<div class="hd">New NISA limits</div>' + field('Tsumitate / year', yen(NI.tsumitate)) + field('Growth / year', yen(NI.growth)) +
        field('Total / year', yen(niYear)) + '<div class="field" id="pfb-ni-lf"><i>Lifetime (growth ≤ ¥12M)</i><b>' + yen(NI.life) + '</b></div>' + field('Tax-free period', 'No end'),
        { w: 390, cls: 'card green pfb-card hidden' }) +
      I('pfb-ni-id', 390, 44, '<div class="hd">iDeCo example</div>' + field('Pay in', yen(NI.ideco) + ' / month') + field('Deducted a year', yen(idYear)) +
        field('Less tax at 20% + 10%', '≈ ' + yen(idSave)) + '<div class="field" id="pfb-ni-lk"><i>Take out</i><b>generally from 60</b></div>',
        { w: 390, cls: 'card blue pfb-card hidden' }) +
      I('pfb-ni-ord', 390, 44, '<div class="hd">A sensible order</div><div class="pfb-step green"><i>1</i>Emergency fund in cash</div>' +
        '<div class="pfb-step green"><i>2</i>NISA: flexible, sell any time</div><div class="pfb-step blue"><i>3</i>iDeCo: bigger tax cut, locked to 60</div>',
        { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-ni-src', 390, 300, '<span class="pfb-tag amber">Rules and limits change: check the official source</span>', { cls: 'hidden' }) +
      moral('pfb-ni-moral', 'Use tax-free space, but keep the safety net first'),
    show: { 'pfb-ni-chart': 0, 'pfb-ni-t': 1, 'pfb-ni-n': 2, 'pfb-ni-lim': [3, 5], 'pfb-ni-id': [5, 7], 'pfb-ni-ord': 7, 'pfb-ni-src': 6, 'pfb-ni-moral': 8 },
    paint: function (a, k) {
      a.rm('pfb-ni-lf pfb-ni-lk', 'pfb-on');
      if (k === 4) a.add('pfb-ni-lf', 'pfb-on');
      if (k === 6) a.add('pfb-ni-lk', 'pfb-on');
    },
    steps: [
      [['h1', 'def'], 'In a <b>normal account</b>, investment gains are taxed. Take a ¥1,000,000 gain.', 3400],
      [['def'], 'The tax is <b>20.315%</b> (income tax with surtax plus resident tax): ¥203,150 goes, ¥796,850 stays.', 3800],
      [['h2', 'nisa'], 'Inside <b>NISA</b>, the same gain is tax-free: you keep the full ¥1,000,000.', 3400],
      [['lim'], 'The new NISA (since 2024) allows <b>¥3.6M a year</b>: ¥1.2M in the tsumitate frame and ¥2.4M in the growth frame.', 4000],
      [['life'], 'The <b>lifetime limit</b> is ¥18M by purchase cost. Sell, and the space comes back the next year. There is no end date.', 4000],
      [['h3', 'ideco'], '<b>iDeCo</b> is a private pension. ¥20,000 a month is ¥240,000 a year off taxable income: about ¥72,000 less tax at 20% + 10%.', 4400],
      [['lock', 'vary'], 'The catch: money is generally <b>locked until 60</b>, there are account fees, and limits depend on your work. Check the official source.', 4200],
      [['h4', 'order'], 'A sensible <b>order</b>: emergency fund first, then NISA for flexible goals, then iDeCo for retirement.', 3800],
      [[], 'Use <b>tax-free space</b>, but keep the safety net first.', 3200]
    ]
  }));

  /* ======================= 9. Investing: Diversify, Average In, Keep Costs Low ======================= */
  var IV = { monthly: 30000, prices: [10000, 8000, 12000, 6000, 10000], fees: [0.1, 1.5], gross: 5, years: 20, firms: 1000, drop: 60 };
  var ivUnits = IV.prices.map(function (p) { return IV.monthly / p; });
  var ivTotalU = sum(ivUnits), ivPaid = IV.monthly * IV.prices.length, ivCost = ivPaid / ivTotalU, ivAvgP = sum(IV.prices) / IV.prices.length;
  var fv = function (P, annual, n) { var r = annual / 12; return P * (Math.pow(1 + r, n) - 1) / r; };
  var ivF = IV.fees.map(function (f) { return Math.round(fv(IV.monthly, (IV.gross - f) / 100, IV.years * 12)); });
  var ivFeeGap = ivF[0] - ivF[1], ivOne = IV.drop / IV.firms;
  check(ivTotalU === 17.25 && ivPaid === 150000 && Math.round(ivCost) === 8696 && ivAvgP === 9200 && ivF[0] === 12189636 && ivF[1] === 10406078 &&
    ivFeeGap === 1783558 && ivOne === 0.06, 'pf-invest-basics');
  var VB = 300, VS = 190 / 12000, VX = 50, VW = 62, VG = 14;
  var vcol = function (i) {
    var p = IV.prices[i], h = Math.round(p * VS);
    return I('pfb-iv-c' + i, VX + i * (VW + VG), 0,
      '<div class="pfb-bar blue" style="top:' + (VB - h) + 'px;height:' + h + 'px">' + (Math.round(ivUnits[i] * 100) / 100) + '</div>' +
      '<div class="pfb-lab" style="top:' + (VB + 8) + 'px">' + (i + 1) + '<small>' + yen(p) + '</small></div>', { w: VW, h: VB, cls: 'pfb-col hidden' });
  };
  var vline = function (id, v, t, label) {
    return I(id, VX - 10, VB - Math.round(v * VS), '', { w: 5 * (VW + VG) + 6, cls: 'pfb-hline ' + t + ' hidden' });
  };
  S.push(make({
    level: 'adv', id: 'pf-invest-basics', title: 'Investing: Diversify, Average In, Keep Costs Low', pillar: 'Investing',
    tag: 'Buy a little every month, spread the risk over many companies, and watch the <b>fees</b>: they compound too.',
    notes: [
      ['h1', '# Investing'],
      ['def', 'Owning assets that can grow, and can fall'],
      ['', ''],
      ['h2', '# Average in (dollar-cost averaging)'],
      ['dca', '- Same yen amount every month'],
      ['low', '- Low prices buy more units, high prices fewer'],
      ['avg', '- Your average cost ends below the average price'],
      ['note', '- It removes timing stress; it does not promise a profit'],
      ['', ''],
      ['h3', '# Fees compound too'],
      ['fee', '- A yearly fee comes out of every year’s return'],
      ['', ''],
      ['h4', '# Diversify'],
      ['div', '- One company can fall 60%; a broad fund spreads it'],
      ['', ''],
      ['h5', '# A simple plan'],
      ['plan', '- Low-cost, broad index fund, monthly, for years']
    ],
    html:
      I('pfb-iv-axis', VX - 10, VB + 1, '', { w: 5 * (VW + VG) + 6, cls: 'pfb-axis hidden' }) +
      [0, 1, 2, 3, 4].map(vcol).join('') +
      vline('pfb-iv-lp', ivAvgP, 'gray') +
      vline('pfb-iv-lc', ivCost, 'green') +
      I('pfb-iv-leg', 40, 354, '<div class="pfb-chips"><span class="chip gray">- - Average price ' + yen(ivAvgP) + '</span><span class="chip green">- - Your average cost ' + yen(ivCost) + '</span></div>', { w: 420, cls: 'hidden' }) +
      I('pfb-iv-hd', 40, 44, '<span class="pfb-tag blue">' + yen(IV.monthly) + ' every month · bar = units bought</span>', { cls: 'hidden' }) +
      I('pfb-iv-sum', 460, 44, '<div class="hd">After 5 months</div>' + field('Paid in', yen(ivPaid)) + field('Units', String(ivTotalU)) +
        field('Average price', yen(ivAvgP)) + '<div class="field" id="pfb-iv-ac"><i>Your average cost</i><b>' + yen(ivCost) + '</b></div>', { w: 320, cls: 'card green pfb-card hidden' }) +
      I('pfb-iv-dcan', 460, 230, '<div class="hd">Honest limits</div>If prices only rise, a lump sum early would have done better. Averaging in removes <b>timing stress</b>; it does not promise a profit.', { w: 320, cls: 'card amber pfb-card hidden' }) +
      I('pfb-iv-fee', 460, 44, '<div class="hd">' + yen(IV.monthly) + '/month, 20 years, 5% before fees</div>' +
        row('pfb-iv-f0', 'Fee 0.1%', 'green') + row('pfb-iv-f1', 'Fee 1.5%', 'red') +
        '<div class="pfb-sm" id="pfb-iv-fg">The higher fee costs ' + yen(ivFeeGap) + '.</div>', { w: 320, cls: 'card gray pfb-card pfb-narrow hidden' }) +
      I('pfb-iv-div', 460, 230, '<div class="hd">One company falls 60%</div>' + field('All in that company', '−60%') + field('Fund of 1,000 equal firms', '−' + ivOne + '%'),
        { w: 320, cls: 'card purple pfb-card hidden' }) +
      moral('pfb-iv-moral', 'Buy broad, buy steadily, keep costs low'),
    show: { 'pfb-iv-axis': 0, 'pfb-iv-hd': [1, 5], 'pfb-iv-c0': 0, 'pfb-iv-c1': 1, 'pfb-iv-c2': 1, 'pfb-iv-c3': 2, 'pfb-iv-c4': 2, 'pfb-iv-lp': 3, 'pfb-iv-lc': 3, 'pfb-iv-leg': [3, 8],
      'pfb-iv-sum': [3, 5], 'pfb-iv-dcan': [4, 5], 'pfb-iv-fee': 5, 'pfb-iv-fg': 6, 'pfb-iv-div': 7, 'pfb-iv-moral': 8 },
    paint: function (a, k) {
      a.rm('pfb-iv-c3', 'pfb-on'); if (k === 2) a.add('pfb-iv-c3', 'pfb-on');
      a.rm('pfb-iv-ac', 'pfb-on'); if (k === 3) a.add('pfb-iv-ac', 'pfb-on');
      [0, 1].forEach(function (i) {
        a.css('pfb-iv-f' + i, 'width', k >= 5 ? (ivF[i] / 13000000 * 100).toFixed(1) + '%' : '0%');
        a.text('pfb-iv-f' + i + '-v', k >= 5 ? '¥' + (ivF[i] / 1000000).toFixed(2) + 'M' : '');
      });
    },
    steps: [
      [['h1', 'def'], '<b>Investing</b> means owning things that can grow, like shares in companies, and that can also fall. Month 1: price ¥10,000.', 4000],
      [['h2', 'dca'], 'Mika invests the <b>same ¥30,000</b> every month, whatever the price. Month 2 is cheaper, month 3 dearer.', 3800],
      [['low'], 'In month 4 the price drops to ¥6,000, so her ¥30,000 buys <b>5 units</b> instead of 3.', 3600],
      [['avg'], 'After 5 months: 17.25 units for ¥150,000. Her <b>average cost</b> is about ¥8,696, below the ¥9,200 average price.', 4000],
      [['note'], 'Honest limits: averaging in removes <b>timing stress</b>, but it does not promise a profit.', 3600],
      [['h3', 'fee'], '<b>Fees</b> come out every year, so they compound too. Same plan, 5% before fees, for 20 years.', 3800],
      [['fee'], 'A 1.5% fee instead of 0.1% leaves about ¥10.41M instead of ¥12.19M: <b>¥1,783,558 less</b>.', 4000],
      [['h4', 'div'], 'One company can fall 60%. In a fund of 1,000 equal companies, that same fall moves you only <b>0.06%</b>.', 4000],
      [['h5', 'plan'], 'A simple plan: a <b>low-cost, broad index fund</b>, bought monthly, held for years. Buy broad, buy steadily, keep costs low.', 4200]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-income-tax': {
      facts: [
        ['Progressive tax', 'income is split into brackets; each slice is taxed at its own rate'],
        ['Taxable income', 'income after the employment income deduction and other deductions (所得控除)'],
        ['Marginal rate', 'the rate on the next yen you earn; 20% for ¥3.3M–¥6.95M of taxable income in Japan'],
        ['Average rate', 'total tax ÷ taxable income; always at or below the marginal rate'],
        ['Resident tax', '住民税: about 10% of the previous year’s income, collected from June'],
        ['Reconstruction surtax', '2.1% of income tax as of 2026; reforms may change it, so check the National Tax Agency']
      ],
      pitfalls: [
        'Believing a raise into a higher bracket lowers take-home pay; only the top slice pays the higher rate.',
        'Quoting the marginal rate as “my tax rate” when the average rate is much lower.',
        'Forgetting resident tax and social insurance when estimating take-home pay.',
        'Overvaluing a deduction: it saves its amount × your marginal rate, not the full amount.'
      ],
      uses: [
        'Estimating what a raise, a side job or a bonus will really add after tax.',
        'Valuing deductions such as iDeCo contributions at your marginal rate.',
        'Reading your 源泉徴収票 (withholding slip) at the end of the year.'
      ],
      interview: [
        { q: 'Taxable income ¥5M: what is the income tax, using the national brackets?', a: '¥97,500 + ¥135,000 + ¥340,000 = ¥572,500 (or 5,000,000 × 20% − 427,500), before the 2.1% surtax.' },
        { q: 'What is the difference between marginal and average rate?', a: 'Marginal is the rate on the next yen (20% here); average is total tax ÷ income (11.45% here).' },
        { q: 'What is a ¥100,000 deduction worth at a 20% marginal rate?', a: 'About ¥20,000 less income tax, plus some resident tax saving.' }
      ]
    },
    'pf-nisa-ideco': {
      facts: [
        ['NISA', 'a Japanese tax-free investment account; the new NISA started in January 2024'],
        ['Tsumitate frame', 'つみたて投資枠: up to ¥1.2M a year in selected long-term funds'],
        ['Growth frame', '成長投資枠: up to ¥2.4M a year in a wider range of shares and funds'],
        ['Lifetime limit', '¥18M by purchase cost, of which the growth frame can use up to ¥12M; space returns the year after a sale'],
        ['iDeCo', 'individual-type defined contribution pension; contributions are deducted from taxable income'],
        ['20.315%', 'tax on gains in a normal account: 15.315% income tax (with surtax) + 5% resident tax']
      ],
      pitfalls: [
        'Putting the emergency fund into iDeCo, where it is locked until about 60.',
        'Filling NISA with high-fee products or short-term trading.',
        'Forgetting that a loss inside NISA cannot be offset against gains in other accounts.',
        'Assuming limits never change: check the official source before you plan.'
      ],
      uses: [
        'Setting up a monthly tsumitate plan in a low-cost index fund.',
        'Using iDeCo to cut income and resident tax while saving for retirement.',
        'Choosing which account to fund first when money is limited.'
      ],
      interview: [
        { q: 'What does NISA change for a ¥1,000,000 gain?', a: 'In a normal account about ¥203,150 goes in tax; in NISA you keep the full amount.' },
        { q: 'Why might someone pick NISA before iDeCo?', a: 'NISA money can be withdrawn any time, so it suits goals before retirement; iDeCo is generally locked until 60.' },
        { q: 'What is the main tax benefit of iDeCo?', a: 'Contributions are deducted from taxable income, so you save tax at your marginal rate plus resident tax every year you pay in.' }
      ]
    },
    'pf-invest-basics': {
      facts: [
        ['Index fund', 'a fund that tracks a market index, holding many companies at a low cost'],
        ['Dollar-cost averaging', 'ドル・コスト平均法: investing the same amount at regular times'],
        ['Diversification', 'spreading money across many assets so one failure hurts less'],
        ['Expense ratio', '信託報酬: the yearly fee of a fund, taken from its assets'],
        ['Volatility', 'how much prices swing up and down'],
        ['Time horizon', 'how long until you need the money; short horizons should take less risk']
      ],
      pitfalls: [
        'Selling in a panic after a fall, turning a paper loss into a real one.',
        'Putting most of your money into one company, often your employer.',
        'Ignoring a 1–2% yearly fee because it looks small.',
        'Investing money you will need in the next few years.'
      ],
      uses: [
        'Setting up a monthly automatic purchase of a broad index fund.',
        'Comparing two funds by fee, spread of holdings and index tracked.',
        'Deciding how much risk fits your time horizon.'
      ],
      interview: [
        { q: 'Why does averaging in give an average cost below the average price?', a: 'A fixed yen amount buys more units when prices are low and fewer when they are high.' },
        { q: 'Why do fees matter so much over 20 years?', a: 'They come out of every year’s return, so the loss compounds: here ¥1.78M on the same plan.' },
        { q: 'What does diversification protect against, and what not?', a: 'It limits damage from one company failing. It does not stop the whole market from falling.' }
      ]
    }
  });
})();
