/* Personal Finance Basics track: Foundations lessons (level 'core'): cash flow, budgeting, emergency fund.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step names its note lines by key, and make()
 * throws if a key is missing, so notes and steps cannot drift apart (keys survive translation).
 * Every step paints its full end state: make() shows exactly the items whose step range covers the step,
 * and paint(a, k) sets every value for step k, so a deep link lands on the same picture as playback.
 * Every class and id starts with pfb- (CSS: core.css holds the shared kit).
 * People, companies and figures are fictional examples. General education, not financial advice. */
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

  /* ======================= 1. Income, Spending and Cash Flow ======================= */
  var CF = { gross: 350000, si: 52000, itax: 8000, rtax: 15000, fixed: [85000, 8000, 6000, 4000], vari: [50000, 12000, 35000, 25000] };
  var cfDed = CF.si + CF.itax + CF.rtax, cfTake = CF.gross - cfDed, cfFix = sum(CF.fixed), cfVar = sum(CF.vari);
  var cfLeft = cfTake - cfFix - cfVar, cfRate = Math.round(cfLeft / cfTake * 100);
  check(cfDed === 75000 && cfTake === 275000 && cfFix === 103000 && cfVar === 122000 && cfLeft === 50000 && cfRate === 18, 'pf-cash-flow');
  var CF_BASE = 336, CF_SC = 226 / CF.gross;
  var col = function (id, k, top, bottom, t, neg, label, sub) {
    var y = Math.round(CF_BASE - top * CF_SC), h = Math.round((top - bottom) * CF_SC);
    return I(id, 30 + k * 126, 0,
      '<div class="pfb-bar ' + t + (neg ? ' pfb-neg' : '') + (h < 30 ? ' pfb-low' : '') + '" style="top:' + y + 'px;height:' + h + 'px">' + yen(neg ? bottom - top : top - bottom) + '</div>' +
      '<div class="pfb-lab" style="top:' + (CF_BASE + 8) + 'px">' + label + '<small>' + sub + '</small></div>',
      { w: 104, h: CF_BASE, cls: 'pfb-col hidden' });
  };
  S.push(make({
    level: 'core', id: 'pf-cash-flow', title: 'Income, Spending and Cash Flow', pillar: 'Cash flow',
    tag: 'Follow one month of money: <b>take-home pay</b> in, fixed and variable costs out, a <b>surplus</b> left.',
    notes: [
      ['h1', '# Cash Flow'],
      ['def', 'Money in minus money out, every month'],
      ['', ''],
      ['h2', '# Gross vs take-home'],
      ['gross', '- Gross pay: the salary on your contract'],
      ['ded', '- Deductions: social insurance and taxes'],
      ['take', '- Take-home: what reaches your bank account'],
      ['', ''],
      ['h3', '# Where it goes'],
      ['fix', '- Fixed costs: rent, phone, insurance'],
      ['var', '- Variable costs: food, transport, fun'],
      ['', ''],
      ['h4', '# What is left'],
      ['left', '- Take-home − fixed − variable = surplus'],
      ['rate', '- Savings rate = surplus ÷ take-home'],
      ['neg', '- A negative month is paid by debt or savings'],
      ['', ''],
      ['h5', '# First habit'],
      ['track', '- Track one real month before you plan']
    ],
    html:
      I('pfb-cf-axis', 20, CF_BASE, '', { w: 760, cls: 'pfb-axis' }) +
      col('pfb-cf-c0', 0, CF.gross, 0, 'blue', false, 'Gross pay', 'contract') +
      col('pfb-cf-c1', 1, CF.gross, cfTake, 'red', true, 'Deductions', 'insurance, tax') +
      col('pfb-cf-c2', 2, cfTake, 0, 'green', false, 'Take-home', 'to the bank') +
      col('pfb-cf-c3', 3, cfTake, cfTake - cfFix, 'amber', true, 'Fixed costs', 'same each month') +
      col('pfb-cf-c4', 4, cfTake - cfFix, cfLeft, 'amber', true, 'Variable', 'your choices') +
      col('pfb-cf-c5', 5, cfLeft, 0, 'purple', false, 'Surplus', 'what is left') +
      I('pfb-cf-who', 400, 40, '<div class="hd">Aoi · 26 · office worker</div>Her contract says <b>' + yen(CF.gross) + '</b> a month. How much can she actually use?', { w: 360, cls: 'card blue pfb-card hidden' }) +
      I('pfb-cf-ded', 400, 40, '<div class="hd">Deductions this month</div>' +
        field('Social insurance', yen(CF.si)) + field('Income tax', yen(CF.itax)) + field('Resident tax', yen(CF.rtax)), { w: 360, cls: 'card red pfb-card hidden' }) +
      I('pfb-cf-fix', 400, 40, '<div class="hd">Fixed costs</div><div class="pfb-grid">' +
        field('Rent', yen(CF.fixed[0])) + field('Phone, net', yen(CF.fixed[1])) + field('Insurance', yen(CF.fixed[2])) + field('Subscriptions', yen(CF.fixed[3])) + '</div>', { w: 390, cls: 'card amber pfb-card hidden' }) +
      I('pfb-cf-var', 400, 40, '<div class="hd">Variable costs</div><div class="pfb-grid">' +
        field('Food', yen(CF.vari[0])) + field('Transport', yen(CF.vari[1])) + field('Going out', yen(CF.vari[2])) + field('Other', yen(CF.vari[3])) + '</div>', { w: 390, cls: 'card amber pfb-card hidden' }) +
      I('pfb-cf-eq', 400, 40, '<div class="hd">Surplus</div><div class="pfb-eq">' + yen(cfTake) + ' − ' + yen(cfFix) + ' − ' + yen(cfVar) + '<br>= <b>' + yen(cfLeft) + '</b></div>', { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-cf-rate', 400, 40, '<div class="hd">Savings rate</div><div class="pfb-big">' + cfRate + '%</div><div class="pfb-sm">' + yen(cfLeft) + ' ÷ ' + yen(cfTake) + '</div>', { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-cf-warn', 400, 40, '<div class="hd">If spending beats income</div>The gap does not vanish: it becomes <b>card debt</b> or a <b>shrinking savings</b> balance.', { w: 390, cls: 'card red pfb-card hidden' }) +
      moral('pfb-cf-moral', 'Plan with take-home pay and watch the surplus'),
    show: { 'pfb-cf-c0': 0, 'pfb-cf-who': [0, 1], 'pfb-cf-c1': 1, 'pfb-cf-ded': [1, 3], 'pfb-cf-c2': 2, 'pfb-cf-c3': 3, 'pfb-cf-fix': [3, 4],
      'pfb-cf-c4': 4, 'pfb-cf-var': [4, 5], 'pfb-cf-c5': 5, 'pfb-cf-eq': [5, 6], 'pfb-cf-rate': [6, 7], 'pfb-cf-warn': [7, 99], 'pfb-cf-moral': 8 },
    paint: function (a, k) { if (k === 2) a.flash('pfb-cf-c2'); if (k === 5) a.flash('pfb-cf-c5'); },
    steps: [
      [['h1', 'def', 'gross'], '<b>Cash flow</b> is money in minus money out. Aoi’s contract says ¥350,000 a month: her <b>gross pay</b>.', 3600],
      [['h2', 'ded'], 'Before anything reaches her, <b>deductions</b> come off: social insurance and taxes, ¥75,000 in this example.', 3800],
      [['take'], 'Her <b>take-home pay</b> is ¥275,000. This, not the gross figure, is the number to plan with.', 3600],
      [['h3', 'fix'], '<b>Fixed costs</b> barely change from month to month: rent, phone, insurance. Together ¥103,000.', 3600],
      [['var'], '<b>Variable costs</b> move with her choices: food, transport, going out. This month ¥122,000.', 3600],
      [['h4', 'left'], 'What is left is the <b>surplus</b>: 275,000 − 103,000 − 122,000 = ¥50,000.', 3800],
      [['rate'], 'Her <b>savings rate</b> is 50,000 ÷ 275,000, about 18%. One number that shows if she is moving forward.', 3800],
      [['neg'], 'A month with a <b>negative</b> surplus is never free: it is paid for with debt or with savings.', 3600],
      [['h5', 'track'], 'Start by <b>tracking</b> one real month. Plan with take-home pay and watch the surplus.', 3600]
    ]
  }));

  /* ======================= 2. Building a Budget ======================= */
  var BU = { take: 275000, split: [50, 30, 20], actual: [150000, 75000, 50000], phoneCut: 7000, max: 170000 };
  var buTarget = BU.split.map(function (p) { return BU.take * p / 100; });
  var buNeeds2 = BU.actual[0] - BU.phoneCut, buSave2 = BU.take - buNeeds2 - BU.actual[1], buSpend = BU.take - buSave2;
  check(sum(BU.split) === 100 && sum(BU.actual) === BU.take && buTarget[0] === 137500 && buTarget[1] === 82500 && buTarget[2] === 55000 &&
    buNeeds2 === 143000 && buSave2 === 57000 && buSave2 >= buTarget[2] && buSpend === 218000, 'pf-budget');
  var bpc = function (v) { return (v / BU.max * 100).toFixed(1) + '%'; };
  S.push(make({
    level: 'core', id: 'pf-budget', title: 'Building a Budget', pillar: 'Budget',
    tag: 'Split take-home pay into <b>needs, wants and savings</b>, compare with real spending, and save first.',
    notes: [
      ['h1', '# A Budget'],
      ['def', 'A plan that gives every yen a job'],
      ['', ''],
      ['h2', '# The 50/30/20 starting point'],
      ['needs', '- 50% needs: rent, food, utilities, transport'],
      ['wants', '- 30% wants: eating out, hobbies, travel'],
      ['save', '- 20% savings and debt payoff'],
      ['', ''],
      ['h3', '# Compare with real spending'],
      ['over', '- Find the category that runs over'],
      ['fix', '- Fix big items first: rent, phone, insurance'],
      ['', ''],
      ['h4', '# Pay yourself first'],
      ['auto', '- Move savings automatically on payday'],
      ['rest', '- Spend what is left, not save what is left'],
      ['', ''],
      ['h5', '# Adjust'],
      ['adj', '- High rent? Shift the split, keep a savings line']
    ],
    html:
      I('pfb-bu-whole', 40, 40, '<div class="pfb-split"><div class="gray" style="width:100%">Take-home pay<small>' + yen(BU.take) + ' a month</small></div></div>', { w: 720, cls: 'hidden' }) +
      I('pfb-bu-split', 40, 40, '<div class="pfb-split">' +
        '<div class="blue" id="pfb-bu-s0" style="width:' + BU.split[0] + '%">Needs ' + BU.split[0] + '%<small>' + yen(buTarget[0]) + '</small></div>' +
        '<div class="amber" id="pfb-bu-s1" style="width:' + BU.split[1] + '%">Wants ' + BU.split[1] + '%<small>' + yen(buTarget[1]) + '</small></div>' +
        '<div class="green" id="pfb-bu-s2" style="width:' + BU.split[2] + '%">Savings ' + BU.split[2] + '%<small>' + yen(buTarget[2]) + '</small></div></div>', { w: 720, cls: 'hidden' }) +
      I('pfb-bu-cmp', 40, 126, '<div class="hd">Aoi’s real month vs the plan  ▏= plan</div>' +
        row('pfb-bu-r0', 'Needs', 'blue') + row('pfb-bu-r1', 'Wants', 'amber') + row('pfb-bu-r2', 'Savings', 'green'), { w: 450, cls: 'card gray pfb-card hidden' }) +
      I('pfb-bu-fix', 520, 126, '<div class="hd">One big fix</div>Switch to a cheaper phone plan:<div class="pfb-big green">' + yen(-BU.phoneCut) + '</div><div class="pfb-sm">a month, every month, no daily effort</div>', { w: 240, cls: 'card green pfb-card hidden' }) +
      I('pfb-bu-pay', 40, 296, '<span class="pfb-tag blue">Payday ' + yen(BU.take) + '</span>', { cls: 'hidden' }) +
      I('pfb-bu-auto', 250, 296, '<span class="pfb-tag green">1. Savings ' + yen(buSave2) + ' (auto)</span>', { cls: 'hidden' }) +
      I('pfb-bu-left', 250, 340, '<span class="pfb-tag amber">2. Spend the rest ' + yen(buSpend) + '</span>', { cls: 'hidden' }) +
      I('pfb-bu-adj', 520, 280, '<div class="hd">A starting point</div>In a big city, rent can push needs past 50%. Shift the split, but keep a savings line.', { w: 240, cls: 'card purple pfb-card hidden' }) +
      moral('pfb-bu-moral', 'Give every yen a job, and pay yourself first'),
    show: { 'pfb-bu-whole': [0, 1], 'pfb-bu-split': 1, 'pfb-bu-cmp': 2, 'pfb-bu-fix': [5, 7], 'pfb-bu-pay': 6, 'pfb-bu-auto': 6, 'pfb-bu-left': 6, 'pfb-bu-adj': 7, 'pfb-bu-moral': 8 },
    paint: function (a, k) {
      var vals = [k >= 5 ? buNeeds2 : BU.actual[0], BU.actual[1], k >= 5 ? buSave2 : BU.actual[2]];
      var tones = [vals[0] > buTarget[0] ? 'red' : 'blue', 'green', vals[2] >= buTarget[2] ? 'green' : 'amber'];
      [0, 1, 2].forEach(function (i) {
        var id = 'pfb-bu-r' + i, on = k >= 2 + i;
        a.css(id, 'width', on ? bpc(vals[i]) : '0%');
        a.rm(id, TONES); a.add(id, tones[i]);
        a.css(id + '-m', 'left', bpc(buTarget[i]));
        if (on) a.show(id + '-m'); else a.hide(id + '-m');
        a.text(id + '-v', on ? yen(vals[i]) : '');
      });
      a.rm('pfb-bu-s0 pfb-bu-s1 pfb-bu-s2', 'pfb-on');
      if (k >= 2 && k <= 4) a.add('pfb-bu-s' + (k - 2), 'pfb-on');
    },
    steps: [
      [['h1', 'def'], 'A <b>budget</b> is a plan that gives every yen a job. Aoi starts from her take-home pay: ¥275,000.', 3400],
      [['h2', 'needs', 'wants', 'save'], 'A common starting point is <b>50/30/20</b>: half for needs, 30% for wants, 20% for savings.', 3800],
      [['h3', 'needs', 'over'], 'Her real <b>needs</b> are ¥150,000, over the ¥137,500 plan. Rent is the heavy part.', 3800],
      [['wants'], 'Her <b>wants</b> are ¥75,000, a little under the ¥82,500 plan. No problem there.', 3400],
      [['save'], 'So <b>savings</b> end at ¥50,000, short of the ¥55,000 goal. The gap comes from needs.', 3600],
      [['fix'], 'Fix one <b>big item</b> first: a cheaper phone plan saves ¥7,000 every month. Needs drop to ¥143,000, savings rise to ¥57,000.', 4200],
      [['h4', 'auto', 'rest'], '<b>Pay yourself first</b>: on payday ¥57,000 moves to savings automatically, and she spends the other ¥218,000.', 4000],
      [['h5', 'adj'], 'The split is a <b>starting point</b>, not a law. If rent is high, shift it, but keep a savings line.', 3600],
      [[], 'Give every yen a job, and <b>pay yourself first</b>.', 3200]
    ]
  }));

  /* ======================= 3. The Emergency Fund ======================= */
  var EF = { essentials: 150000, months: [3, 6], save: 50000, repair: 80000, max: 1000000, tankH: 280 };
  var efLow = EF.essentials * EF.months[0], efHigh = EF.essentials * EF.months[1];
  var efReach = efLow / EF.save, efAfter = efLow - EF.repair, efRefill = efAfter + 2 * EF.save;
  check(efLow === 450000 && efHigh === 900000 && efReach === 9 && efAfter === 370000 && efRefill === 470000, 'pf-emergency-fund');
  var efPx = function (v) { return Math.round(v / EF.max * EF.tankH) + 'px'; };
  var efLine = function (id, v, label, t) { return '<div class="pfb-line ' + t + '" id="' + id + '" style="bottom:' + efPx(v) + '"><span>' + label + '</span></div>'; };
  var EF_STATE = [ /* balance, caption under the tank, months of transfers so far, per step */
    [0, 'Month 0', 0], [0, 'Month 0', 0], [0, 'Month 0', 0], [efLow, 'Month 9', 9], [efAfter, 'Month 9: repair paid', 9],
    [efRefill, 'Month 11', 11], [efRefill, 'Month 11', 11], [efRefill, 'Month 11', 11], [efRefill, 'Month 11', 11]
  ];
  EF_STATE.forEach(function (st) { check(st[0] === (st[2] * EF.save - (st[0] < st[2] * EF.save ? EF.repair : 0)), 'pf-emergency-fund state'); });
  S.push(make({
    level: 'core', id: 'pf-emergency-fund', title: 'The Emergency Fund', pillar: 'Safety net',
    tag: 'A cash buffer of <b>3–6 months of essential costs</b> turns a bad month into an expense, not a debt.',
    notes: [
      ['h1', '# Emergency Fund'],
      ['def', 'Cash kept only for real emergencies'],
      ['ess', '- Base it on essential costs, not on income'],
      ['', ''],
      ['h2', '# How big?'],
      ['size', '- 3 months of essentials as a first target'],
      ['six', '- 6 months or more if income is less stable'],
      ['', ''],
      ['h3', '# What it is for'],
      ['for', '- Job loss, illness, urgent repairs'],
      ['notfor', '- Not for sales, trips or planned costs'],
      ['', ''],
      ['h4', '# Build and refill'],
      ['build', '- Automatic monthly transfer until full'],
      ['refill', '- Used it? Refill before other goals'],
      ['', ''],
      ['h5', '# Where to keep it'],
      ['where', '- Separate savings account, instant access'],
      ['safe', '- Not in shares: it must be there on a bad day']
    ],
    html:
      I('pfb-ef-tank', 90, 50, '<div class="pfb-tank-fill" id="pfb-ef-fill"></div>' +
        efLine('pfb-ef-l3', efLow, '3 months ' + yen(efLow), 'amber') + efLine('pfb-ef-l6', efHigh, '6 months ' + yen(efHigh), 'green'),
        { w: 150, h: EF.tankH, cls: 'pfb-tank hidden' }) +
      I('pfb-ef-val', 60, 338, '<span id="pfb-ef-v"></span><small id="pfb-ef-m"></small>', { w: 210, cls: 'pfb-tank-v hidden' }) +
      I('pfb-ef-ess', 440, 44, '<div class="hd">Essential costs a month</div>' +
        '<div class="pfb-grid">' + field('Rent', yen(85000)) + field('Food', yen(40000)) + field('Utilities', yen(12000)) + field('Transport', yen(13000)) + '</div>' +
        '<div class="pfb-eq" style="margin-top:6px">Total <b>' + yen(EF.essentials) + '</b></div>', { w: 340, cls: 'card blue pfb-card hidden' }) +
      I('pfb-ef-for', 440, 44, '<div class="hd">Real emergencies</div><div class="pfb-chips"><span class="chip red">Job loss</span><span class="chip red">Illness</span><span class="chip red">Urgent repair</span></div>' +
        '<div class="pfb-chips" style="margin-top:8px"><span class="chip gray pfb-x">A sale</span><span class="chip gray pfb-x">A trip</span><span class="chip gray pfb-x">Car tax</span></div>', { w: 340, cls: 'card red pfb-card hidden' }) +
      I('pfb-ef-dep', 440, 44, '<div class="hd">Automatic transfer</div><div class="pfb-big green">+' + yen(EF.save) + '</div><div class="pfb-sm">every payday: ' + yen(efLow) + ' ÷ ' + yen(EF.save) + ' = 9 months</div>', { w: 340, cls: 'card green pfb-card hidden' }) +
      I('pfb-ef-shock', 440, 44, '<div class="hd">Laptop breaks</div><div class="pfb-big red">' + yen(-EF.repair) + '</div><div class="pfb-sm">paid from the fund: no card debt, no interest</div>', { w: 340, cls: 'card red pfb-card hidden' }) +
      I('pfb-ef-ref', 440, 44, '<div class="hd">Refill first</div>Two more transfers bring it back to <b>' + yen(efRefill) + '</b>, above the 3-month line.', { w: 340, cls: 'card green pfb-card hidden' }) +
      I('pfb-ef-more', 440, 44, '<div class="hd">Aim for 6 months if</div><div class="pfb-chips"><span class="chip amber">Freelance income</span><span class="chip amber">One earner, kids</span><span class="chip amber">Unstable job</span></div>', { w: 340, cls: 'card amber pfb-card hidden' }) +
      I('pfb-ef-where', 440, 44, '<div class="hd">Where to keep it</div>' + field('Separate account', '✓') + field('Take out today', '✓') + field('Value can drop', '✗'), { w: 340, cls: 'card purple pfb-card hidden' }) +
      I('pfb-ef-strip', 330, 236, '<div class="hd">Monthly transfers · red = fund used</div><div class="pfb-months">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return '<i id="pfb-ef-m' + m + '">' + m + '</i>'; }).join('') + '</div>', { w: 450, cls: 'card gray pfb-card hidden' }) +
      moral('pfb-ef-moral', 'Cash first: a buffer keeps a bad month from becoming debt'),
    show: { 'pfb-ef-tank': 0, 'pfb-ef-val': 0, 'pfb-ef-ess': [0, 1], 'pfb-ef-for': [2, 3], 'pfb-ef-dep': [3, 4], 'pfb-ef-shock': [4, 5],
      'pfb-ef-ref': [5, 6], 'pfb-ef-more': [6, 7], 'pfb-ef-where': [7, 99], 'pfb-ef-moral': 8, 'pfb-ef-l3': 1, 'pfb-ef-l6': 1, 'pfb-ef-strip': 3 },
    paint: function (a, k) {
      var st = EF_STATE[k];
      a.css('pfb-ef-fill', 'height', efPx(st[0]));
      a.text('pfb-ef-v', yen(st[0])); a.text('pfb-ef-m', st[1]);
      for (var m = 1; m <= 12; m++) {
        a.rm('pfb-ef-m' + m, 'pfb-in pfb-out');
        if (m <= st[2]) a.add('pfb-ef-m' + m, 'pfb-in');
      }
      if (k >= 4) a.add('pfb-ef-m9', 'pfb-out');
      a.rm('pfb-ef-l6', 'pfb-on'); if (k === 6) a.flash('pfb-ef-l6');
      if (k === 4) a.flash('pfb-ef-v');
    },
    steps: [
      [['h1', 'def', 'ess'], 'An <b>emergency fund</b> is cash kept for real emergencies. Size it from <b>essential costs</b>: for Aoi, ¥150,000 a month.', 3800],
      [['h2', 'size', 'six'], 'A first target is <b>3 months</b> of essentials (¥450,000). Six months (¥900,000) is safer.', 3800],
      [['h3', 'for', 'notfor'], 'It is for <b>job loss, illness and urgent repairs</b>, not for sales, trips or costs you can plan for.', 3600],
      [['h4', 'build'], 'An <b>automatic</b> ¥50,000 transfer each payday fills the 3-month level in 9 months.', 3800],
      [['for'], 'Month 9: her laptop breaks. She pays ¥80,000 <b>from the fund</b>, not with a card. The balance drops to ¥370,000.', 4000],
      [['refill'], '<b>Refill first</b>: two more transfers bring it back to ¥470,000 before she restarts other goals.', 3600],
      [['six'], 'Aim for <b>6 months or more</b> when income is less stable: freelance work, one earner with children.', 3600],
      [['h5', 'where', 'safe'], 'Keep it in a <b>separate savings account</b> you can use today, not in shares that may be down on a bad day.', 3800],
      [[], 'Cash first: a <b>buffer</b> keeps a bad month from becoming debt.', 3200]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-cash-flow': {
      facts: [
        ['Gross pay', 'the salary before anything is taken off; the figure on a job offer'],
        ['Take-home pay', 'what reaches your account after social insurance and taxes (手取り in Japanese)'],
        ['Fixed costs', 'costs that stay about the same each month: rent, phone, insurance, subscriptions'],
        ['Variable costs', 'costs that move with your choices: food, transport, going out'],
        ['Surplus', 'take-home minus all spending; negative means you spent more than you earned'],
        ['Savings rate', 'surplus ÷ take-home; a simple progress number to track every month']
      ],
      pitfalls: [
        'Planning with the gross figure from the contract instead of take-home pay.',
        'Forgetting yearly costs (insurance renewals, gifts, travel) and calling a normal month an exception.',
        'Tracking only card spending and missing cash, transfers and app payments.',
        'Judging one unusual month instead of looking at two or three normal ones.'
      ],
      uses: [
        'Checking whether a job offer or a move to a new city really leaves you better off.',
        'Seeing where money goes before cutting anything: data first, then decisions.',
        'Talking about money with a partner using the same simple numbers.'
      ],
      interview: [
        { q: 'Why plan with take-home pay rather than gross pay?', a: 'Because deductions for social insurance and taxes never reach you. Only take-home pay can be spent or saved.' },
        { q: 'What does a savings rate of 18% mean?', a: 'That 18% of take-home pay is left after all spending, here ¥50,000 of ¥275,000.' },
        { q: 'Where does the money come from in a negative month?', a: 'From debt (a card or loan) or from savings. Either way the gap has to be paid later.' }
      ]
    },
    'pf-budget': {
      facts: [
        ['Budget', 'a plan for how take-home pay will be used before the month starts'],
        ['50/30/20', 'a simple starting split: 50% needs, 30% wants, 20% savings and debt payoff'],
        ['Needs', 'costs you must pay to live and work: housing, food, utilities, transport'],
        ['Wants', 'costs you choose: eating out, hobbies, travel, upgrades'],
        ['Pay yourself first', 'move savings out on payday, then spend the rest (先取り貯蓄 in Japanese)'],
        ['Sinking fund', 'a small monthly amount set aside for a known future cost, such as a trip or a renewal']
      ],
      pitfalls: [
        'Cutting small daily treats while the big items (rent, phone plan, insurance) stay untouched.',
        'Saving “whatever is left”: usually nothing is left.',
        'Making the budget so strict that it breaks in the second week.',
        'Treating 50/30/20 as a rule instead of a starting point to adjust.'
      ],
      uses: [
        'Setting up automatic transfers to a savings account on payday.',
        'Deciding how much rent you can afford before signing a lease.',
        'Reviewing subscriptions and plans once a year.'
      ],
      interview: [
        { q: 'Why fix big items before small ones?', a: 'One change to rent, a phone plan or insurance saves money every month with no daily effort; small cuts rarely add up as much.' },
        { q: 'What does “pay yourself first” mean in practice?', a: 'An automatic transfer to savings on payday, so you spend what is left instead of saving what is left.' },
        { q: 'Your needs are 60% because rent is high. Is the budget broken?', a: 'No. Shift the split, for example 60/20/20, and look for ways to lower the biggest need over time.' }
      ]
    },
    'pf-emergency-fund': {
      facts: [
        ['Emergency fund', 'cash kept only for real emergencies such as job loss, illness or urgent repairs'],
        ['Essential costs', 'what you must pay each month even in a bad month; the base for the target'],
        ['3–6 months', 'a common target range; more when income is irregular or one person supports a family'],
        ['Liquidity', 'how fast you can use money without losing value; an emergency fund needs high liquidity'],
        ['Refill rule', 'after using the fund, rebuild it before restarting other goals']
      ],
      pitfalls: [
        'Keeping the fund in shares or funds whose value may be down exactly when you need it.',
        'Mixing it with daily spending money, so it slowly disappears.',
        'Using it for planned costs such as car inspections or annual fees.',
        'Investing before having any buffer, then selling at a loss or borrowing in an emergency.'
      ],
      uses: [
        'Paying an unexpected repair or medical cost without a card balance.',
        'Covering the gap between jobs, or the waiting time before benefits arrive.',
        'Giving you the freedom to leave a bad job or turn down a bad deal.'
      ],
      interview: [
        { q: 'Why base the fund on essential costs rather than income?', a: 'In an emergency you cut wants, so what you must cover is essentials. That also makes the target reachable sooner.' },
        { q: 'Why not keep it invested to earn more?', a: 'Its job is to be there at full value on a bad day. Markets often fall at the same time as jobs are lost.' },
        { q: 'Who should aim for 6 months or more?', a: 'Freelancers, people with irregular income, single earners with dependants, or anyone in an unstable job.' }
      ]
    }
  });
})();
