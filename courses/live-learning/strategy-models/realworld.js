/* Strategy & Business Models track: Real-world lessons (level 'pro'):
 * a one-page strategy for a ryokan group, entering the Japan market, and a price-increase decision.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Steps build on each other; a jump replays every earlier step with transitions off.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Laws are named for orientation only: check the
 * official source. Every class and id starts with stm4- (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 11. A Strategy on One Page ======================= */
  var INNS = 5, ROOMS_EACH = 40, WD = 38, WE = 92, TARGET = 55, NIGHTS = 52 * 5, RATE = 15000;
  var ROOMS = INNS * ROOMS_EACH, EXTRA = ROOMS * (TARGET - WD) / 100, RN = EXTRA * NIGHTS, PRIZE = RN * RATE;
  if (ROOMS !== 200 || EXTRA !== 34 || NIGHTS !== 260 || RN !== 8840 || PRIZE !== 132600000) throw new Error('strategy-kernel: data drifted');
  var OCC_H = 110;
  var occBar = function (id, x, pct, label, cls) {
    return I(id, x, 50, '<div class="stm4-ob"><i id="' + id + '-f" class="' + cls + '"></i></div><b id="' + id + '-v">' + pct + '%</b><span>' + label + '</span>', { w: 110, cls: 'stm4-occ hidden' });
  };
  S.push({
    level: 'pro', id: 'strategy-kernel', title: 'A Strategy on One Page', pillar: 'Client case', file: 'one-page-strategy.md',
    tag: 'Replace slogans with a <b>diagnosis</b>, a <b>guiding policy</b> and <b>actions that fit together</b>.',
    code: [
      '# Case: Yuzuki Ryokan Group',
      'Five inns in Gunma, 200 rooms',
      'The president asks for next year’s strategy',
      '',
      '# The first draft (bad strategy)',
      '- “Be No. 1 in hospitality”: a slogan',
      '- “Grow sales 20%”: a goal',
      '- “Embrace DX”: a buzzword, no choice',
      '',
      '# The kernel of a good strategy',
      '- Diagnosis: what is really going on?',
      '- Guiding policy: our overall approach',
      '- Coherent actions that support each other',
      '',
      '# Size the prize (example figures)',
      '- Weekday occupancy 38% → 55% = 34 more rooms a night',
      '- 34 × 260 weekday nights = 8,840 room-nights',
      '- × ¥15,000 = ¥132.6M a year',
      '',
      '# Get it approved (Japan)',
      '- Nemawashi: talk to each key person first',
      '- Then the formal ringi approval goes smoothly',
      '',
      '# Source',
      '- Kernel idea: Richard Rumelt,',
      '  Good Strategy Bad Strategy (2011)'
    ].join('\n'),
    html:
      I('stm4-sk-msg', 20, 16, '<div class="hd">From: President Sato</div><div class="stm4-txt">“Please write our strategy for next year. One page.”</div>',
        { w: 360, cls: 'card blue hidden' }) +
      I('stm4-sk-draft', 20, 100, '<div class="hd">Draft 1</div>' +
        '<div class="stm4-dl" id="stm4-sk-d0">Be No. 1 in hospitality<em class="hidden" id="stm4-sk-e0">slogan</em></div>' +
        '<div class="stm4-dl" id="stm4-sk-d1">Grow sales 20%<em class="hidden" id="stm4-sk-e1">goal</em></div>' +
        '<div class="stm4-dl" id="stm4-sk-d2">Embrace DX<em class="hidden" id="stm4-sk-e2">buzzword</em></div>', { w: 360, cls: 'card gray hidden' }) +
      I('stm4-sk-occ', 400, 16, '<div class="hd">Room occupancy</div>', { w: 380, h: 190, cls: 'card gray hidden' }) +
      occBar('stm4-sk-wd', 470, WD, 'Weekdays', 'stm4-red') +
      occBar('stm4-sk-we', 610, WE, 'Weekends', 'stm4-green') +
      I('stm4-sk-k0', 20, 100, '<div class="hd">1 · Diagnosis</div><div class="stm4-txt">Weekends are full; weekday rooms sit empty. The problem is weekdays, not demand.</div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('stm4-sk-k1', 20, 192, '<div class="hd">2 · Guiding policy</div><div class="stm4-txt">Fill weekdays with guests who can travel midweek.</div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('stm4-sk-k2', 20, 268, '<div class="hd">3 · Coherent actions</div>' +
        '<div class="stm4-txt stm4-li hidden" id="stm4-sk-a0">Workcation plan: desk, fast Wi-Fi, 3 nights</div>' +
        '<div class="stm4-txt stm4-li hidden" id="stm4-sk-a1">English booking pages for overseas visitors</div>' +
        '<div class="stm4-txt stm4-li hidden" id="stm4-sk-a2">Weekday price 15% lower; staff days off on weekdays</div>', { w: 360, cls: 'card purple hidden' }) +
      I('stm4-sk-prize', 400, 216, '<div class="hd">Size of the prize</div>' +
        '<div class="stm4-eq">200 rooms × (55% − 38%) = 34 a night</div><div class="stm4-eq">34 × 260 nights = 8,840</div>' +
        '<div class="stm4-eq"><b>8,840 × ¥15,000 = ¥132.6M</b></div>', { w: 380, cls: 'card green hidden' }) +
      I('stm4-sk-nema', 400, 324, '<div class="hd">Before the meeting</div><div class="stm4-txt">Nemawashi with each inn manager, then the ringi</div>',
        { w: 380, cls: 'card amber hidden' }) +
      moral('stm4-sk-moral', 'Diagnose, choose a policy, act coherently: on one page'),
    steps: [
      { line: [0, 1, 2], say: 'You advise <b>Yuzuki Ryokan Group</b>, five inns in Gunma. The president asks for next year’s strategy, <b>on one page</b>.', run: function (a) {
        a.show('stm4-sk-msg');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'The managers’ first draft is a list of <b>slogans and goals</b>. It sounds fine but chooses nothing. This is bad strategy.', run: function (a) {
        a.show('stm4-sk-draft');
        [0, 1, 2].forEach(function (k) { a.later(400 * k, function () { a.add('stm4-sk-d' + k, 'stm4-bad'); a.show('stm4-sk-e' + k); }); });
      }, wait: 4000 },
      { line: [9, 10], say: 'Start with a <b>diagnosis</b>. The data shows weekends are 92% full, but weekdays only 38%.', run: function (a) {
        a.show('stm4-sk-occ stm4-sk-wd stm4-sk-we');
        a.css('stm4-sk-wd-f', 'height', (WD / 100 * OCC_H) + 'px'); a.css('stm4-sk-we-f', 'height', (WE / 100 * OCC_H) + 'px');
      }, wait: 3600 },
      { line: [10], say: 'So the real problem is <b>weekdays</b>. More advertising for weekends would only fight for rooms that are already full.', run: function (a) {
        a.hide('stm4-sk-draft'); a.show('stm4-sk-k0'); a.flash('stm4-sk-k0');
      }, wait: 3800 },
      { line: [11], say: 'The <b>guiding policy</b> is the approach: fill weekdays with guests who can travel midweek.', run: function (a) {
        a.show('stm4-sk-k1'); a.flash('stm4-sk-k1');
      }, wait: 3400 },
      { line: [12], say: '<b>Coherent actions</b> all push the same way: a workcation plan, English booking for overseas visitors, and a lower weekday price.', run: function (a) {
        a.show('stm4-sk-k2');
        [0, 1, 2].forEach(function (k) { a.later(350 * k, function () { a.show('stm4-sk-a' + k); }); });
      }, wait: 4200 },
      { line: [14, 15, 16, 17], say: 'Size the prize: raising weekdays from 38% to 55% adds 8,840 room-nights, about <b>¥132.6M</b> a year at ¥15,000.', run: function (a) {
        a.show('stm4-sk-prize'); a.css('stm4-sk-wd-f', 'height', (TARGET / 100 * OCC_H) + 'px'); a.set('stm4-sk-wd-v', TARGET + '%'); a.rm('stm4-sk-wd-f', 'stm4-red'); a.add('stm4-sk-wd-f', 'stm4-amber');
      }, wait: 4200 },
      { line: [19, 20, 21], say: 'In a Japanese company, talk to each manager <b>one by one first</b> (nemawashi). Then the formal ringi approval has no surprises.', run: function (a) {
        a.show('stm4-sk-nema');
      }, wait: 4000 },
      { line: [23, 24, 25], say: '<b>Diagnose</b>, choose a policy, act coherently: on one page.', run: function (a) {
        a.show('stm4-sk-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 12. Entering the Japan Market ======================= */
  var CRIT = [['Speed to first customers', 30], ['Trust with large firms', 30], ['Control of product and brand', 20], ['Cost and risk', 20]];
  var OPT = [['Direct', 'Own sales team', [2, 2, 5, 2]], ['Partner', 'Sell through an SIer', [4, 4, 3, 4]], ['Joint venture', 'New firm with a local partner', [3, 5, 2, 2]]];
  var TOT = OPT.map(function (o) { return o[2].reduce(function (s, v, k) { return s + v * CRIT[k][1]; }, 0) / 100; });
  var WSUM = CRIT.reduce(function (s, c) { return s + c[1]; }, 0);
  if (WSUM !== 100 || TOT.map(function (t) { return t.toFixed(1); }).join() !== '2.6,3.8,3.2') throw new Error('japan-market-entry: data drifted');
  var tblHtml = '<table class="stm4-tbl"><tr><th>Criterion</th><th>Weight</th>' +
    OPT.map(function (o, k) { return '<th class="stm4-oh hidden" id="stm4-je-h' + k + '"><b>' + o[0] + '</b><small>' + o[1] + '</small></th>'; }).join('') + '</tr>' +
    CRIT.map(function (c, r) {
      return '<tr class="hidden" id="stm4-je-r' + r + '"><td>' + c[0] + '</td><td class="stm4-w">' + c[1] + '%</td>' +
        OPT.map(function (o, k) { return '<td class="stm4-sc"><span class="hidden" id="stm4-je-s' + r + k + '">' + o[2][r] + '</span></td>'; }).join('') + '</tr>';
    }).join('') +
    '<tr class="stm4-totr hidden" id="stm4-je-tr"><td>Weighted score</td><td></td>' +
    TOT.map(function (t, k) { return '<td class="stm4-sc"><b id="stm4-je-t' + k + '">' + t.toFixed(1) + '</b></td>'; }).join('') + '</tr></table>';
  var FLOW = ['Pilot (PoC)', 'Ringi approval', 'Contract', 'Rollout'];
  S.push({
    level: 'pro', id: 'japan-market-entry', title: 'Entering the Japan Market', pillar: 'Japan market', file: 'japan-entry.md',
    tag: 'Localise, plan for the <b>buying process</b>, and choose the entry route with <b>weighted criteria</b>.',
    code: [
      '# Case: Ledgerly enters Japan',
      'Expense software, strong in its home market',
      'Goal: 50 Japanese customers in 2 years',
      '',
      '# Localise first',
      '- Japanese screens, support and contracts',
      '- Qualified Invoice System (since October 2023)',
      '- Rules for keeping records electronically',
      '- Many firms close their year in March',
      '- Check the official source (National Tax Agency)',
      '',
      '# How large firms buy',
      '- A pilot first, then a ringi approval',
      '- Several approvers: plan for a long cycle',
      '',
      '# Three entry routes, scored 1–5',
      '- Direct: own sales team',
      '- Partner: sell through a system integrator',
      '- Joint venture with a Japanese firm',
      '- Partner wins: 3.8 vs 3.2 vs 2.6',
      '',
      '# Plan',
      '- Year 1: one SIer partner, 3 reference customers',
      '- Year 2: a second partner, own success team'
    ].join('\n'),
    html:
      I('stm4-je-co', 20, 16, '<div class="hd">Ledgerly</div><div class="stm4-txt">Expense software from abroad</div><div class="stm4-goal">Goal: 50 customers in 2 years</div>',
        { w: 250, cls: 'card blue hidden' }) +
      I('stm4-je-loc', 290, 16, '<span class="chip">Japanese screens and support</span> <span class="chip">Qualified Invoice System (Oct 2023)</span> <span class="chip">Electronic record rules</span> <span class="chip">Year often ends in March</span>',
        { w: 490, cls: 'stm4-chips hidden' }) +
      I('stm4-je-flow', 20, 118, FLOW.map(function (f, k) { return '<span class="stm4-fs" id="stm4-je-f' + k + '">' + f + '</span>'; }).join('<i class="stm4-arr">→</i>') +
        '<span class="stm4-fn">Several approvers: plan for a long cycle</span>', { w: 760, cls: 'stm4-flow hidden' }) +
      I('stm4-je-plan', 20, 118, '<span class="stm4-ph">Year 1</span> One SIer partner, 3 reference customers <span class="stm4-ph">Year 2</span> Second partner, own success team',
        { w: 760, cls: 'stm4-plan hidden' }) +
      I('stm4-je-tbl', 20, 160, tblHtml, { w: 760, cls: 'stm4-tblw hidden' }) +
      I('stm4-je-risk', 20, 360, '<span class="stm4-lbl">Partner risk:</span> <span class="chip red">Less contact with customers</span> <span class="chip green">Fix: joint account plans + own success team</span>',
        { w: 760, cls: 'stm4-chips hidden' }) +
      moral('stm4-je-moral', 'In Japan, trust and references open doors'),
    steps: [
      { line: [0, 1, 2], say: '<b>Ledgerly</b>, an expense app from abroad, wants 50 Japanese customers in two years. Where should it start?', run: function (a) {
        a.show('stm4-je-co');
      }, wait: 3400 },
      { line: [4, 5, 6, 7, 8, 9], say: 'First, <b>localise</b>: Japanese screens and support, the invoice and record-keeping rules, and a year that often ends in March. Check the official source.', run: function (a) {
        a.show('stm4-je-loc');
      }, wait: 4400 },
      { line: [11, 12, 13], say: 'Large Japanese firms usually start with a <b>pilot</b>, then pass a <b>ringi</b>: a written proposal that several managers approve.', run: function (a) {
        a.show('stm4-je-flow');
        [0, 1, 2, 3].forEach(function (k) { a.later(450 * k, function () { a.add('stm4-je-f' + k, 'stm4-on'); }); });
      }, wait: 4200 },
      { line: [15, 16, 17, 18], say: 'Three routes in: an <b>own sales team</b>, a <b>partner</b> such as a system integrator (SIer), or a <b>joint venture</b>.', run: function (a) {
        a.show('stm4-je-tbl stm4-je-h0 stm4-je-h1 stm4-je-h2');
      }, wait: 3800 },
      { line: [15], say: 'Agree the <b>criteria and weights</b> before scoring, so nobody tunes the numbers to fit a favourite.', run: function (a) {
        a.show('stm4-je-r0 stm4-je-r1 stm4-je-r2 stm4-je-r3');
      }, wait: 3600 },
      { line: [19], say: 'Score 1 to 5 and weight. The <b>partner route wins with 3.8</b>: fast, trusted by large firms, and low cost.', run: function (a) {
        CRIT.forEach(function (c, r) { a.later(200 * r, function () { OPT.forEach(function (o, k) { a.show('stm4-je-s' + r + k); }); }); });
        a.later(900, function () { a.show('stm4-je-tr'); a.add('stm4-je-t1', 'stm4-win'); a.add('stm4-je-h1', 'stm4-win'); });
      }, wait: 4400 },
      { line: [17], say: 'Every route has a cost. A partner owns the customer contact, so Ledgerly plans <b>joint account plans</b> and its own success team.', run: function (a) {
        a.show('stm4-je-risk');
      }, wait: 4000 },
      { line: [21, 22, 23], say: 'The plan: one SIer partner and <b>three reference customers</b> in year one; references open the next doors.', run: function (a) {
        a.hide('stm4-je-flow'); a.show('stm4-je-plan');
      }, wait: 3800 },
      { say: 'In Japan, <b>trust and references</b> open doors. Plan for the buying process, not just the product.', run: function (a) {
        a.show('stm4-je-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 13. A Price Increase Decision ======================= */
  var N = 2000, P = 5000, V = 1000, P2 = 5500;
  var C1 = (P - V) * N, CM2 = P2 - V, BEN = Math.ceil(C1 / CM2), MAXLOSS = N - BEN;
  var scen = function (lossPct) { var n = Math.round(N * (1 - lossPct / 100)); return { n: n, c: n * CM2 }; };
  var S4 = scen(4), S15 = scen(15);
  if (C1 !== 8000000 || CM2 !== 4500 || BEN !== 1778 || MAXLOSS !== 222 || (MAXLOSS / N * 100).toFixed(1) !== '11.1' ||
    S4.n !== 1920 || S4.c !== 8640000 || S4.c - C1 !== 640000 || S15.n !== 1700 || S15.c !== 7650000 || S15.c - C1 !== -350000) {
    throw new Error('price-increase: data drifted');
  }
  var BASE = 300, BH = 220 / 10000000;
  var BARS = [['Today', C1, '¥8.0M', 'blue'], ['Lose 4%', S4.c, '¥8.64M', 'green'], ['Lose 11%', BEN * CM2, '¥8.0M', 'amber'], ['Lose 15%', S15.c, '¥7.65M', 'red']];
  var barHtml = BARS.map(function (b, k) {
    return I('stm4-pi-b' + k, 430 + k * 88, BASE - 240, '<i id="stm4-pi-f' + k + '"></i>', { w: 64, h: 240, cls: 'stm4-bar ' + b[3] + ' hidden' }) +
      I('stm4-pi-x' + k, 420 + k * 88, BASE + 4, b[0] + '<b class="' + b[3] + '">' + b[2] + '</b>', { w: 84, cls: 'stm4-bx hidden' });
  }).join('');
  var grow = function (a, k) { a.show('stm4-pi-b' + k + ' stm4-pi-x' + k); a.css('stm4-pi-f' + k, 'height', (BARS[k][1] * BH).toFixed(1) + 'px'); };
  S.push({
    level: 'pro', id: 'price-increase', title: 'A Price Increase Decision', pillar: 'Pricing', file: 'price-increase.md',
    tag: 'Before raising a price, work out <b>how many customers you can lose</b> and still come out ahead.',
    code: [
      '# Case: Kumo Shift raises its price?',
      'Shift-planning app for restaurants',
      '2,000 customers × ¥5,000 a month; serving cost ¥1,000',
      '',
      '# Today',
      '- Contribution: 2,000 × ¥4,000 = ¥8.0M a month',
      '',
      '# Proposal: +10% to ¥5,500',
      '- Contribution per customer: ¥4,500',
      '- Break-even: ¥8,000,000 ÷ ¥4,500 = 1,778 customers',
      '- We can lose up to 222 (11.1%) and still gain',
      '',
      '# Evidence and risk',
      '- Pilot region: 4% left → ¥8.64M (+¥640k)',
      '- If 15% left → ¥7.65M (−¥350k)',
      '',
      '# Keep customers',
      '- Explain why; give 2 months’ notice',
      '- Yearly plans keep the old price for 6 months',
      '- Ship a wanted feature with the change',
      '- In Japan: a formal price-revision letter',
      '',
      '# Decide',
      '- Raise to ¥5,500, watch churn monthly'
    ].join('\n'),
    html:
      I('stm4-pi-co', 20, 16, '<div class="hd">Kumo Shift</div><div class="stm4-txt">Shift-planning app for restaurants</div>' +
        '<div class="field"><i>Customers</i><b>2,000</b></div><div class="field"><i>Price a month</i><b id="stm4-pi-p">¥5,000</b></div>' +
        '<div class="field"><i>Contribution each</i><b id="stm4-pi-cm">¥4,000</b></div>', { w: 360, cls: 'card blue hidden' }) +
      I('stm4-pi-math', 20, 196, '<div class="hd">Break-even at ¥5,500</div>' +
        '<div class="stm4-eq">¥8,000,000 ÷ ¥4,500 = <b>1,778</b></div><div class="stm4-eq">Can lose up to <b>222 (11.1%)</b></div>', { w: 360, cls: 'card purple hidden' }) +
      I('stm4-pi-keep', 20, 196, '<div class="hd">Keep customers</div>' +
        '<div class="stm4-txt stm4-li">Explain why, 2 months ahead</div><div class="stm4-txt stm4-li">Yearly plans: old price for 6 months</div>' +
        '<div class="stm4-txt stm4-li">Ship a wanted feature with it</div><div class="stm4-txt stm4-li hidden" id="stm4-pi-jp">Japan: a formal price-revision letter</div>', { w: 360, cls: 'card green hidden' }) +
      I('stm4-pi-chart', 400, 16, '<div class="hd">Contribution a month</div>', { w: 380, h: 320, cls: 'card gray stm4-ch hidden' }) +
      barHtml +
      svg(wire('stm4-pi-be', 'M 416 ' + (BASE - C1 * BH).toFixed(1) + ' L 772 ' + (BASE - C1 * BH).toFixed(1), { cls: 'stm4-beline dashed', marker: 'none' })) +
      I('stm4-pi-memo', 400, 340, '<b>Recommend:</b> raise to ¥5,500 with notice; review churn monthly', { w: 380, cls: 'stm4-memo hidden' }) +
      moral('stm4-pi-moral', 'Know how many customers you can lose before you raise the price'),
    steps: [
      { line: [0, 1, 2, 4, 5], say: '<b>Kumo Shift</b> has 2,000 restaurant customers at ¥5,000 a month. Each costs ¥1,000 to serve, so the month brings <b>¥8.0M</b>.', run: function (a) {
        a.show('stm4-pi-co stm4-pi-chart'); grow(a, 0);
      }, wait: 4000 },
      { line: [7, 8], say: 'Costs are rising, and the CEO proposes <b>+10%</b>: ¥5,500. Each customer then brings ¥4,500 instead of ¥4,000.', run: function (a) {
        a.set('stm4-pi-p', '¥5,500'); a.set('stm4-pi-cm', '¥4,500');
      }, wait: 3800 },
      { line: [9, 10], say: 'To match today’s ¥8.0M they need only ¥8,000,000 ÷ ¥4,500 = <b>1,778</b> customers. They can lose up to 222 (11.1%) and still gain.', run: function (a) {
        a.show('stm4-pi-math'); a.draw('stm4-pi-be'); grow(a, 2);
      }, wait: 4400 },
      { line: [12, 13], say: 'Evidence beats opinion. A pilot in one region lost <b>4%</b> of customers: across the base that is ¥8.64M, <b>+¥640k a month</b>.', run: function (a) {
        grow(a, 1);
      }, wait: 4000 },
      { line: [14], say: 'The downside: if <b>15%</b> left, the month would bring ¥7.65M, ¥350k worse. So the plan must keep churn low.', run: function (a) {
        grow(a, 3);
      }, wait: 3800 },
      { line: [16, 17, 18, 19], say: 'Keep customers: explain the reason, give <b>two months’ notice</b>, protect yearly plans, and ship a feature they asked for.', run: function (a) {
        a.hide('stm4-pi-math'); a.show('stm4-pi-keep');
      }, wait: 4000 },
      { line: [20], say: 'In Japan, a formal <b>price-revision letter</b> that gives the reason and the start date is standard business practice.', run: function (a) {
        a.show('stm4-pi-jp'); a.flash('stm4-pi-jp');
      }, wait: 3600 },
      { line: [22, 23], say: 'Recommendation: raise to ¥5,500 with notice, and <b>review churn every month</b> against the 11.1% limit.', run: function (a) {
        a.show('stm4-pi-memo');
      }, wait: 3800 },
      { say: 'Know <b>how many customers you can lose</b> before you raise the price.', run: function (a) {
        a.show('stm4-pi-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'strategy-kernel': {
      facts: [
        ['Kernel', 'Diagnosis + guiding policy + coherent actions (Richard Rumelt, 2011)'],
        ['Diagnosis', 'A clear statement of the critical challenge, backed by evidence'],
        ['Guiding policy', 'The overall approach that rules some options in and others out'],
        ['Coherent actions', 'Steps that support each other and the policy'],
        ['Nemawashi', 'Informal one-to-one talks to build agreement before a decision meeting'],
        ['Ringi', 'A written proposal passed around for approval by several managers']
      ],
      pitfalls: [
        'Starting with goals (“+20%”) before understanding the problem.',
        'A diagnosis so vague it points to no action, such as “the market is tough”.',
        'Actions that pull in different directions, like weekend ads while the problem is weekdays.',
        'Springing a big proposal on a meeting in Japan without nemawashi first.'
      ],
      uses: [
        'A one-page strategy for a client, a business unit or a team.',
        'Reviewing a plan someone else wrote: find the diagnosis, the policy and the links.',
        'Preparing a board or management meeting where the decision must be clear.'
      ],
      interview: [
        { q: 'What makes a strategy “bad” in Rumelt’s sense?', a: 'Fluff instead of substance, no clear diagnosis of the challenge, goals mistaken for strategy, and objectives that do not lead to action. A good one has a diagnosis, a guiding policy and coherent actions.' },
        { q: 'How would you size the prize for filling empty weekday rooms?', a: 'Rooms × the occupancy gain × the number of weekday nights × the average room rate. Here 200 × 17% = 34 rooms, × 260 nights = 8,840 room-nights, × ¥15,000 ≈ ¥132.6M a year before costs.' }
      ]
    },
    'japan-market-entry': {
      facts: [
        ['SIer', 'System integrator: a firm that builds and runs IT systems for clients; many Japanese companies buy software through one'],
        ['PoC', 'Proof of concept: a small paid or free pilot before a full contract'],
        ['Ringi', 'Group approval by passing a written proposal to several managers'],
        ['Qualified Invoice System', 'Japan’s consumption-tax invoice rules that started in October 2023 (check the National Tax Agency)'],
        ['Weighted scoring', 'Rate options on agreed criteria, multiply by weights, compare totals']
      ],
      pitfalls: [
        'Translating the screens but not the contracts, support hours and documents.',
        'Expecting a fast sale: pilots and approvals take time, so plan cash for a long cycle.',
        'Choosing weights after seeing the scores, which only confirms a favourite.',
        'Handing everything to a partner and losing direct knowledge of customers.'
      ],
      uses: [
        'Planning the entry of a foreign software or service company into Japan.',
        'Choosing between building a sales team, partnering or forming a joint venture.',
        'Any decision with several options and criteria: vendors, office locations, hires.'
      ],
      interview: [
        { q: 'Why do many foreign software firms enter Japan through partners?', a: 'Large Japanese companies often trust and buy through their existing system integrators or resellers. A partner gives faster access, local support and credibility, at the cost of margin and some customer contact.' },
        { q: 'How do you keep weighted scoring honest?', a: 'Agree the criteria and weights with stakeholders before scoring, write down the evidence for each score, and test whether the winner changes if a weight moves a little.' }
      ]
    },
    'price-increase': {
      facts: [
        ['Price increase break-even', 'Current contribution ÷ new contribution per customer = customers you must keep'],
        ['Allowed loss', '1 − (old margin ÷ new margin); here 1 − 4,000 ÷ 4,500 ≈ 11.1%'],
        ['Price elasticity', 'How strongly demand changes when the price changes'],
        ['Grandfathering', 'Letting existing customers keep the old price for a while'],
        ['Price-revision notice', 'A formal letter (価格改定のお知らせ) explaining the new price, the reason and the start date']
      ],
      pitfalls: [
        'Looking only at revenue, not contribution; the margin decides how much loss you can absorb.',
        'Raising prices without warning or a reason customers can accept.',
        'Trusting a survey (“would you pay more?”) over a real test with real customers.',
        'Forgetting to watch churn after the change and to have a plan if it passes the limit.'
      ],
      uses: [
        'Passing on rising cloud, staff or material costs.',
        'Moving from a launch price to a sustainable price.',
        'Repackaging plans so heavy users pay more and light users stay.'
      ],
      interview: [
        { q: 'Price ¥5,000, variable cost ¥1,000, raise to ¥5,500. How many customers can you lose?', a: 'Margin goes from ¥4,000 to ¥4,500. You can lose 1 − 4,000 ÷ 4,500 ≈ 11.1% of customers and earn the same contribution.' },
        { q: 'How would you reduce churn from a price increase?', a: 'Give a clear reason and enough notice, protect long-term customers for a while, add visible value at the same time, and give account managers a script for questions.' }
      ]
    }
  });
})();
