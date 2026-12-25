/* Personal Finance Basics track: Real world lessons (level 'pro'): a first payslip in Tokyo, a bonus decision, going freelance.
 * Stage is 800 x 450 px. Notes panel; steps name their note lines by key (make() throws if one is missing).
 * Every step paints its full end state (make() + paint(a, k)), so a deep link matches playback.
 * Every class and id starts with pfb- (shared kit CSS in core.css, level visuals in realworld.css).
 * Japan rules described as of 2026: education only, check the official source (NTA, city office, pension service).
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

  /* ======================= 10. Case: A First Salary ======================= */
  var FS = { gross: 250000, health: 12000, pension: 23000, emp: 1500, itax: 5500, rtax2: 10000, plan: [118000, 50000, 30000], ef: 20000, nisa: 10000 };
  var fsDed1 = FS.health + FS.pension + FS.emp + FS.itax, fsTake1 = FS.gross - fsDed1, fsTake2 = fsTake1 - FS.rtax2;
  check(fsDed1 === 42000 && fsTake1 === 208000 && fsTake2 === 198000 && sum(FS.plan) === fsTake2 && FS.ef + FS.nisa === FS.plan[2], 'pf-first-salary');
  var slipRow = function (id, label, val, cls) { return '<div class="pfb-slip-r ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + '-v">' + val + '</b></div>'; };
  S.push(make({
    level: 'pro', id: 'pf-first-salary', title: 'Case: A First Salary in Tokyo', pillar: 'Payslip',
    tag: 'Haruto reads his first <b>payslip</b>, sees why take-home drops in year 2, and sets up a plan that survives it.',
    notes: [
      ['h1', '# Case: Haruto, new graduate, Tokyo'],
      ['gross', '- Gross pay ¥250,000 a month (example figures)'],
      ['', ''],
      ['h2', '# Reading the payslip'],
      ['si', '- Social insurance: health, pension, employment'],
      ['tax', '- Income tax: withheld every month'],
      ['res0', '- Resident tax: usually ¥0 in the first year'],
      ['take', '- Take-home year 1: ¥208,000'],
      ['nen', '- December: year-end adjustment settles income tax'],
      ['', ''],
      ['h3', '# The year-2 drop'],
      ['res', '- From June of year 2, resident tax starts'],
      ['take2', '- Take-home year 2: ¥198,000'],
      ['', ''],
      ['h4', '# A plan that survives it'],
      ['plan', '- Budget on ¥198,000 from day one'],
      ['auto', '- Payday transfers: emergency fund, then NISA'],
      ['src', '- Rates differ by employer and city: read your own slip']
    ],
    html:
      I('pfb-fs-slip', 30, 44, '<div class="hd" id="pfb-fs-hd"></div>' +
        slipRow('pfb-fs-g', 'Gross pay', yen(FS.gross), 'pfb-slip-g') +
        slipRow('pfb-fs-h', 'Health insurance', yen(-FS.health)) + slipRow('pfb-fs-p', 'Pension', yen(-FS.pension)) + slipRow('pfb-fs-e', 'Employment insurance', yen(-FS.emp)) +
        slipRow('pfb-fs-i', 'Income tax', yen(-FS.itax)) + slipRow('pfb-fs-r', 'Resident tax', '') +
        slipRow('pfb-fs-t', 'Take-home', '', 'pfb-slip-t'), { w: 330, cls: 'card gray pfb-card pfb-slip hidden' }) +
      I('pfb-fs-who', 390, 44, '<div class="hd">Haruto · 22 · first job</div>Starts at a Tokyo software firm in April. Contract: <b>' + yen(FS.gross) + '</b> a month.', { w: 390, cls: 'card blue pfb-card hidden' }) +
      I('pfb-fs-si', 390, 44, '<div class="hd">Social insurance</div>Health insurance, the pension and employment insurance. His employer pays its own share on top.', { w: 390, cls: 'card blue pfb-card hidden' }) +
      I('pfb-fs-tx', 390, 44, '<div class="hd">Taxes</div>Income tax is withheld every month. Resident tax is based on <b>last year’s</b> income: as a student he earned little, so it is ¥0 for now.', { w: 390, cls: 'card amber pfb-card hidden' }) +
      I('pfb-fs-ye', 390, 44, '<div class="hd">Year-end adjustment</div>In December his employer recalculates the year’s income tax. Often a small refund, sometimes a little extra.', { w: 390, cls: 'card purple pfb-card hidden' }) +
      I('pfb-fs-y2', 390, 44, '<div class="hd">June, year 2</div>Resident tax on year-1 income starts: <b>' + yen(-FS.rtax2) + '</b> a month. Same job, less take-home.', { w: 390, cls: 'card red pfb-card hidden' }) +
      I('pfb-fs-plan', 390, 44, '<div class="hd">Budget on ' + yen(fsTake2) + '</div>' +
        '<div class="pfb-split"><div class="blue" style="width:59.6%">Needs<small>' + yen(FS.plan[0]) + '</small></div><div class="amber" style="width:25.3%">Wants<small>' + yen(FS.plan[1]) + '</small></div>' +
        '<div class="green" style="width:15.1%">Save<small>' + yen(FS.plan[2]) + '</small></div></div>', { w: 390, cls: 'card green pfb-card hidden' }) +
      I('pfb-fs-auto', 390, 186, '<div class="hd">Payday, automatic</div><div class="pfb-step green"><i>1</i>Emergency fund ' + yen(FS.ef) + ' until 3 months</div>' +
        '<div class="pfb-step green"><i>2</i>NISA tsumitate ' + yen(FS.nisa) + '</div>', { w: 390, cls: 'card green pfb-card hidden' }) +
      I('pfb-fs-drop', 390, 186, '<span class="pfb-tag red">' + yen(fsTake1) + ' → ' + yen(fsTake2) + '</span>', { cls: 'hidden' }) +
      moral('pfb-fs-moral', 'Plan on year-2 take-home pay from day one'),
    show: { 'pfb-fs-slip': 0, 'pfb-fs-who': [0, 1], 'pfb-fs-h': 1, 'pfb-fs-p': 1, 'pfb-fs-e': 1, 'pfb-fs-si': [1, 2], 'pfb-fs-i': 2, 'pfb-fs-r': 2, 'pfb-fs-tx': [2, 4],
      'pfb-fs-t': 3, 'pfb-fs-ye': [4, 5], 'pfb-fs-y2': [5, 6], 'pfb-fs-drop': [5, 6], 'pfb-fs-plan': 6, 'pfb-fs-auto': 7, 'pfb-fs-moral': 8 },
    paint: function (a, k) {
      var y2 = k >= 5;
      a.text('pfb-fs-hd', y2 ? 'Payslip · year 2, from June' : 'Payslip · year 1');
      a.text('pfb-fs-r-v', y2 ? yen(-FS.rtax2) : '¥0');
      a.text('pfb-fs-t-v', y2 ? yen(fsTake2) : yen(fsTake1));
      a.rm('pfb-fs-r pfb-fs-t', 'pfb-on');
      if (k === 5) a.add('pfb-fs-r pfb-fs-t', 'pfb-on');
      if (k === 3) a.add('pfb-fs-t', 'pfb-on');
    },
    steps: [
      [['h1', 'gross'], 'Haruto starts his first job in Tokyo. His contract says <b>¥250,000</b> a month. (All figures are examples.)', 3600],
      [['h2', 'si'], 'First come <b>social insurance</b> premiums: health, pension and employment insurance, ¥36,500 together.', 3800],
      [['tax', 'res0'], '<b>Income tax</b> is withheld monthly. <b>Resident tax</b> is based on last year’s income, so in year 1 it is usually ¥0.', 4200],
      [['take'], 'His <b>take-home</b> in year 1 is ¥208,000. It is tempting to build his whole life on that number.', 3600],
      [['nen'], 'In December, the <b>year-end adjustment</b> settles his income tax for the year. No tax return needed for a simple salary.', 3800],
      [['h3', 'res', 'take2'], 'From <b>June of year 2</b>, resident tax on year-1 income starts: ¥10,000 a month. Take-home drops to ¥198,000.', 4200],
      [['h4', 'plan'], 'So he budgets on <b>¥198,000</b> from day one: needs ¥118,000, wants ¥50,000, savings ¥30,000.', 3800],
      [['auto', 'src'], 'On payday, <b>automatic transfers</b>: ¥20,000 to the emergency fund until it reaches 3 months, ¥10,000 into NISA.', 4000],
      [[], 'Plan on <b>year-2 take-home</b> pay from day one.', 3200]
    ]
  }));

  /* ======================= 11. Case: A Bonus Decision ======================= */
  var BO = { bonus: 480000, debt: 150000, apr: 15, fund: 200000, target: 450000, nisa: 50000, trip: 120000, tripSave: 15000 };
  var boEF = BO.target - BO.fund, boFun = BO.bonus - BO.debt - boEF - BO.nisa, boInt = BO.debt * BO.apr / 100, boMonths = BO.trip / BO.tripSave;
  var BO_B = [['Card debt 15%', BO.debt, 'red'], ['Emergency fund', boEF, 'green'], ['NISA', BO.nisa, 'blue'], ['Fun, guilt-free', boFun, 'amber']];
  var boLeft = [BO.bonus, BO.bonus - BO.debt, BO.bonus - BO.debt - boEF, BO.bonus - BO.debt - boEF - BO.nisa, 0];
  check(boEF === 250000 && boFun === 30000 && boInt === 22500 && boMonths === 8 && boLeft[3] === boFun && sum(BO_B.map(function (b) { return b[1]; })) === BO.bonus, 'pf-bonus');
  S.push(make({
    level: 'pro', id: 'pf-bonus', title: 'Case: A Bonus Decision', pillar: 'Priorities',
    tag: 'Mika gets a ¥480,000 bonus. A <b>priority ladder</b> gives every yen a job: debt, safety, growth, then fun.',
    notes: [
      ['h1', '# Case: Mika’s winter bonus'],
      ['sit', '- ¥480,000 after deductions; card debt ¥150,000 at 15%'],
      ['sit2', '- Emergency fund ¥200,000 of a ¥450,000 target'],
      ['', ''],
      ['h2', '# A priority ladder'],
      ['l1', '- 1. High-rate debt: a sure 15% “return”'],
      ['l2', '- 2. Emergency fund up to target'],
      ['l3', '- 3. Long-term investing: NISA'],
      ['l4', '- 4. Some guilt-free fun'],
      ['', ''],
      ['h3', '# The trip'],
      ['trip', '- Save ¥15,000 a month for 8 months instead'],
      ['', ''],
      ['h4', '# Japan note'],
      ['jp', '- Bonuses are common but never guaranteed'],
      ['fix', '- Do not build loans or fixed costs on bonuses']
    ],
    html:
      I('pfb-bo-pile', 280, 40, '<div class="pfb-pile"><small>Bonus left to assign</small><b id="pfb-bo-left"></b></div>', { w: 240, cls: 'hidden' }) +
      BO_B.map(function (b, i) {
        return I('pfb-bo-b' + i, 30 + i * 190, 140, '<div class="hd">' + (i + 1) + '. ' + b[0] + '</div><div class="pfb-jar"><i id="pfb-bo-f' + i + '"></i></div><div class="pfb-big" id="pfb-bo-v' + i + '"></div>',
          { w: 170, cls: 'card ' + b[2] + ' pfb-card pfb-bucket hidden' });
      }).join('') +
      I('pfb-bo-sit', 30, 300, '<div class="pfb-chips"><span class="chip red">Card debt ' + yen(BO.debt) + ' at 15%</span><span class="chip amber">Fund ' + yen(BO.fund) + ' / ' + yen(BO.target) + '</span>' +
        '<span class="chip blue">Wants a trip ' + yen(BO.trip) + '</span></div>', { w: 740, cls: 'hidden' }) +
      I('pfb-bo-int', 30, 300, '<span class="pfb-tag red">Interest avoided ≈ ' + yen(boInt) + ' a year, guaranteed</span>', { cls: 'hidden' }) +
      I('pfb-bo-trip', 30, 300, '<div class="pfb-chips"><span class="chip blue">Trip: ' + yen(BO.tripSave) + ' × 8 months = ' + yen(BO.trip) + '</span><span class="chip gray">Booked from savings, not the card</span></div>', { w: 740, cls: 'hidden' }) +
      I('pfb-bo-jp', 30, 300, '<div class="pfb-chips"><span class="chip purple">Often summer and winter</span><span class="chip red">Never guaranteed</span><span class="chip gray pfb-x">Loan with bonus repayments</span></div>', { w: 740, cls: 'hidden' }) +
      moral('pfb-bo-moral', 'Debt, then safety, then growth, then fun'),
    show: { 'pfb-bo-pile': 0, 'pfb-bo-sit': [0, 2], 'pfb-bo-b0': 1, 'pfb-bo-b1': 1, 'pfb-bo-b2': 1, 'pfb-bo-b3': 1, 'pfb-bo-int': [2, 3], 'pfb-bo-trip': [6, 7], 'pfb-bo-jp': 7, 'pfb-bo-moral': 8 },
    paint: function (a, k) {
      var done = Math.max(0, Math.min(4, k - 1));
      a.text('pfb-bo-left', yen(boLeft[done]));
      BO_B.forEach(function (b, i) {
        var on = i < done;
        a.css('pfb-bo-f' + i, 'height', on ? '100%' : '0%');
        a.text('pfb-bo-v' + i, on ? yen(b[1]) : '—');
        a.rm('pfb-bo-b' + i, 'pfb-on');
      });
      if (k >= 2 && k <= 5) { a.add('pfb-bo-b' + (k - 2), 'pfb-on'); if (!a.instant) a.send('pfb-bo-pile', 'pfb-bo-b' + (k - 2), yen(BO_B[k - 2][1])); }
    },
    steps: [
      [['h1', 'sit', 'sit2'], 'Mika’s winter bonus is <b>¥480,000</b> after deductions. She has card debt, a half-full emergency fund, and wants a trip.', 4000],
      [['h2', 'l1', 'l2', 'l3', 'l4'], 'Instead of deciding item by item, she uses a <b>priority ladder</b>: debt, safety, growth, fun.', 3800],
      [['l1'], 'First the <b>¥150,000 card debt</b> at 15%. Clearing it avoids about ¥22,500 of interest a year, a sure return.', 4000],
      [['l2'], 'Next, ¥250,000 brings the <b>emergency fund</b> to its ¥450,000 target.', 3600],
      [['l3'], 'Then ¥50,000 goes into <b>NISA</b> for the long term.', 3200],
      [['l4'], 'The last ¥30,000 is <b>guilt-free fun</b>. A plan with no fun rarely lasts.', 3400],
      [['h3', 'trip'], 'The trip waits: <b>¥15,000 a month for 8 months</b> pays ¥120,000 in cash, with no new card debt.', 3800],
      [['h4', 'jp', 'fix'], 'Japan note: bonuses are common but <b>never guaranteed</b>. Do not build loan payments or fixed costs on them.', 4000],
      [[], 'Debt, then <b>safety</b>, then growth, then fun.', 3200]
    ]
  }));

  /* ======================= 12. Case: Going Freelance ======================= */
  var FR = { income: [500000, 200000, 650000, 0, 450000, 600000], pot: 25, pay: 280000, start: 600000, max: 650000 };
  var frPot = FR.income.map(function (m) { return m * FR.pot / 100; });
  var frBuf = [], bal = FR.start;
  FR.income.forEach(function (m, i) { bal += m - frPot[i] - FR.pay; frBuf.push(bal); });
  var frTotal = sum(FR.income), frPotT = sum(frPot);
  check(frTotal === 2400000 && frPotT === 600000 && frBuf.join() === '695000,565000,772500,492500,550000,720000' && Math.min.apply(null, frBuf) > 0 &&
    frBuf[5] - FR.start === frTotal - frPotT - FR.pay * 6, 'pf-freelance');
  var FB = 290, FS2 = 200 / FR.max, FX = 40, FW = 50, FG = 14;
  var frCol = function (i) {
    var m = FR.income[i], h = Math.round(m * FS2), hp = Math.round(frPot[i] * FS2);
    return I('pfb-fr-c' + i, FX + i * (FW + FG), 0,
      (m ? '<div class="pfb-bar green" style="top:' + (FB - h) + 'px;height:' + h + 'px"></div>' +
        '<div class="pfb-bar amber pfb-potb" id="pfb-fr-p' + i + '" style="top:' + (FB - h) + 'px;height:' + hp + 'px"></div>' : '<div class="pfb-zero">¥0</div>') +
      '<div class="pfb-lab" style="top:' + (FB + 6) + 'px">' + (i + 1) + '<small>' + (m / 1000) + 'k</small></div>', { w: FW, h: FB, cls: 'pfb-col hidden' });
  };
  S.push(make({
    level: 'pro', id: 'pf-freelance', title: 'Case: Going Freelance', pillar: 'Freelance',
    tag: 'Yuki’s income now jumps around. A <b>tax pot</b>, a <b>fixed salary to herself</b> and a big buffer turn chaos into a plan.',
    notes: [
      ['h1', '# Case: Yuki leaves her company'],
      ['chg', '- Now pays National Health Insurance and Pension herself'],
      ['nowh', '- No employer withholding or year-end adjustment'],
      ['', ''],
      ['h2', '# Three rules'],
      ['irr', '- Income is irregular: some months are ¥0'],
      ['pot', '- 1. Put 25% of every payment in a tax pot (example)'],
      ['pay', '- 2. Pay yourself a fixed ¥280,000 a month'],
      ['buf', '- 3. The buffer account absorbs the swings'],
      ['', ''],
      ['h3', '# Once a year'],
      ['ret', '- File a tax return, usually mid-Feb to mid-March'],
      ['blue', '- Keep books and receipts; ask about the blue return'],
      ['src', '- Check the tax office or an accountant for your case']
    ],
    html:
      I('pfb-fr-axis', FX - 8, FB + 1, '', { w: 6 * (FW + FG) + 2, cls: 'pfb-axis hidden' }) +
      [0, 1, 2, 3, 4, 5].map(frCol).join('') +
      I('pfb-fr-payl', FX - 8, FB - Math.round(FR.pay * FS2), '<span>Pay ' + yen(FR.pay) + '</span>', { w: 6 * (FW + FG) + 2, cls: 'pfb-hline pfb-hl-out red hidden' }) +
      I('pfb-fr-buf', 30, 358, '<div class="pfb-bufrow">' + frBuf.map(function (b, i) { return '<i id="pfb-fr-b' + i + '">' + yen(b) + '</i>'; }).join('') + '</div>', { w: 420, cls: 'hidden' }) +
      I('pfb-fr-who', 460, 44, '<div class="hd">Yuki · 34 · designer</div>Leaves her company to freelance. Now she pays <b>National Health Insurance</b> and the <b>National Pension</b> herself, and no one withholds her tax.', { w: 320, cls: 'card blue pfb-card hidden' }) +
      I('pfb-fr-rules', 460, 44, '<div class="hd">Yuki’s three rules</div><div class="pfb-step amber" id="pfb-fr-r0"><i>1</i>25% of each payment → tax pot</div>' +
        '<div class="pfb-step red" id="pfb-fr-r1"><i>2</i>Fixed pay to herself ' + yen(FR.pay) + '</div><div class="pfb-step green" id="pfb-fr-r2"><i>3</i>Buffer absorbs the swings</div>', { w: 320, cls: 'card gray pfb-card hidden' }) +
      I('pfb-fr-tot', 460, 232, '<div class="hd">After 6 months</div>' + field('Earned', yen(frTotal)) + field('Tax pot', yen(frPotT)) + field('Buffer', yen(frBuf[5])), { w: 320, cls: 'card green pfb-card hidden' }) +
      I('pfb-fr-ret', 460, 232, '<div class="hd">Once a year</div>Tax return (確定申告), usually mid-February to mid-March. Keep books and receipts; ask about the <b>blue return</b> deduction.', { w: 320, cls: 'card purple pfb-card hidden' }) +
      I('pfb-fr-bl', 30, 336, '<span class="pfb-sm">Buffer at month end, started at ' + yen(FR.start) + '</span>', { w: 420, cls: 'hidden' }) +
      moral('pfb-fr-moral', 'Smooth irregular income: tax pot, fixed pay, big buffer'),
    show: { 'pfb-fr-who': [0, 2], 'pfb-fr-axis': 1, 'pfb-fr-c0': 1, 'pfb-fr-c1': 1, 'pfb-fr-c2': 1, 'pfb-fr-c3': 1, 'pfb-fr-c4': 1, 'pfb-fr-c5': 1, 'pfb-fr-rules': 2,
      'pfb-fr-payl': 3, 'pfb-fr-buf': [4, 8], 'pfb-fr-bl': [4, 8], 'pfb-fr-tot': [6, 7], 'pfb-fr-ret': 7, 'pfb-fr-moral': 8 },
    paint: function (a, k) {
      for (var i = 0; i < 6; i++) {
        if (FR.income[i]) { if (k >= 2) a.show('pfb-fr-p' + i); else a.hide('pfb-fr-p' + i); }
        var shown = k >= 5 || (k === 4 && i < 3);
        if (shown) a.show('pfb-fr-b' + i); else a.hide('pfb-fr-b' + i);
        a.rm('pfb-fr-b' + i, 'pfb-low');
      }
      if (k === 5) a.add('pfb-fr-b3', 'pfb-low');
      a.rm('pfb-fr-r0 pfb-fr-r1 pfb-fr-r2', 'pfb-dim');
      if (k === 2) a.add('pfb-fr-r1 pfb-fr-r2', 'pfb-dim');
      if (k === 3) a.add('pfb-fr-r2', 'pfb-dim');
    },
    steps: [
      [['h1', 'chg', 'nowh'], 'Yuki, a designer, goes <b>freelance</b>. Now she pays health insurance and pension herself, and no one withholds her tax.', 4000],
      [['h2', 'irr'], 'Her income <b>jumps around</b>: ¥2.4M in 6 months, an average of ¥400,000, but one month is ¥0.', 3800],
      [['pot'], 'Rule 1: <b>25% of every payment</b> goes straight into a tax pot (an example rate; size it for your own case).', 4000],
      [['pay'], 'Rule 2: she pays herself a <b>fixed ¥280,000</b> a month, whatever came in.', 3600],
      [['buf'], 'Rule 3: the <b>buffer</b> (it starts at ¥600,000) takes the rest in good months and pays her in thin ones.', 4000],
      [['buf'], 'Month 4 brings <b>¥0</b>. The buffer drops to ¥492,500, and her rent is still paid on time.', 3800],
      [['buf'], 'After 6 months: <b>¥600,000</b> waits in the tax pot and the buffer has grown to ¥720,000.', 3800],
      [['h3', 'ret', 'blue', 'src'], 'Once a year she files a <b>tax return</b> (確定申告), usually mid-February to mid-March. Good books make it easy.', 4200],
      [[], 'Smooth irregular income: <b>tax pot</b>, fixed pay, big buffer.', 3400]
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pf-first-salary': {
      facts: [
        ['給与明細', 'payslip: shows gross pay, each deduction and take-home pay'],
        ['Social insurance', 'health insurance, employees’ pension and employment insurance; the employer pays a share too'],
        ['源泉徴収', 'income tax withheld from each salary payment'],
        ['住民税', 'resident tax: based on the previous year’s income, taken from salary from June'],
        ['年末調整', 'year-end adjustment: the employer settles the year’s income tax in December'],
        ['Year-2 drop', 'take-home falls in year 2 when resident tax on year-1 income starts']
      ],
      pitfalls: [
        'Building rent and subscriptions on year-1 take-home pay, then feeling squeezed in June of year 2.',
        'Never reading the payslip, so errors or changes go unnoticed.',
        'Spending the first bonus before an emergency fund exists.',
        'Signing up for expensive insurance in the first week of work without checking what is already covered.'
      ],
      uses: [
        'Checking each payslip against your contract and the previous month.',
        'Setting a rent limit before choosing an apartment.',
        'Starting automatic saving from the very first salary.'
      ],
      interview: [
        { q: 'Why is resident tax usually ¥0 in the first year of work?', a: 'It is based on the previous year’s income. A student with little income owes little or none, so it starts in June of year 2.' },
        { q: 'What does the year-end adjustment do?', a: 'The employer recalculates the year’s income tax in December using your final pay and declared deductions, and settles the difference.' },
        { q: 'Why budget on year-2 take-home from the start?', a: 'So the June drop does not break the plan; the extra in year 1 simply goes to savings.' }
      ]
    },
    'pf-bonus': {
      facts: [
        ['Bonus (賞与)', 'extra pay, often twice a year in Japan; amount depends on company results and is not guaranteed'],
        ['Priority ladder', 'an order for spare money: high-rate debt, emergency fund, investing, fun'],
        ['Sure return', 'paying off 15% debt saves 15% a year with no risk'],
        ['Sinking fund', 'saving a fixed amount each month for a known cost such as a trip'],
        ['Lifestyle creep', 'spending rising with every raise or bonus, so savings never grow']
      ],
      pitfalls: [
        'Spending the bonus on the day it arrives, before deciding where it should go.',
        'Investing while carrying high-rate card debt.',
        'Taking a loan with large bonus-month repayments, then a smaller bonus arrives.',
        'Leaving no room for fun, then abandoning the whole plan.'
      ],
      uses: [
        'Deciding where a bonus, tax refund or gift should go.',
        'Writing your own priority ladder once, so future decisions are quick.',
        'Planning big purchases with a sinking fund instead of a card.'
      ],
      interview: [
        { q: 'Why pay off the card before investing?', a: 'The 15% saved on debt is guaranteed; an investment return is uncertain and usually lower.' },
        { q: 'Why include a fun bucket at all?', a: 'A plan that feels too strict is often dropped. A small planned treat keeps the rest on track.' },
        { q: 'Why not rely on bonuses for fixed costs?', a: 'Bonuses depend on company results and can be cut, while fixed costs and loan payments are still due.' }
      ]
    },
    'pf-freelance': {
      facts: [
        ['国民健康保険', 'National Health Insurance: run by the city; premiums depend on income and city'],
        ['国民年金', 'National Pension: a fixed monthly premium for self-employed people'],
        ['確定申告', 'tax return: filed once a year, usually mid-February to mid-March, for the previous year'],
        ['青色申告', 'blue return: with proper books and approval, gives a special deduction and other benefits'],
        ['Tax pot', 'a separate account where a fixed share of every payment waits for tax and insurance bills'],
        ['Owner’s salary', 'a fixed monthly amount you pay yourself from a business account, to smooth income']
      ],
      pitfalls: [
        'Spending a big month as if it were normal, then having no money for the tax bill.',
        'Forgetting that insurance and pension premiums now come as separate bills.',
        'Mixing business and personal money in one account, which makes the tax return hard.',
        'Keeping the same 3-month emergency fund as an employee; irregular income needs more.'
      ],
      uses: [
        'Setting up three accounts: income, tax pot, personal pay.',
        'Choosing the tax-pot rate with an accountant after the first year.',
        'Planning slow months, holidays and sick days into the buffer.'
      ],
      interview: [
        { q: 'Why pay yourself a fixed salary as a freelancer?', a: 'It turns irregular income into a steady personal budget; the buffer absorbs the swings.' },
        { q: 'Why keep a tax pot?', a: 'Tax and insurance bills arrive months after the income. Setting money aside at once stops a big month from being spent twice.' },
        { q: 'What changes about social insurance when you leave a company?', a: 'You move to National Health Insurance and the National Pension, pay the full premiums yourself, and no employer pays a share.' }
      ]
    }
  });
})();
