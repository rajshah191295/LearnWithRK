/* Human Resources & HR Tech track: Real-world lessons (level 'pro'): a client project moving payroll to the cloud,
 * the Japanese HR calendar (the yearly rhythm every HR system must follow), and a payroll incident handled end to end.
 * Uses the THR helper kit from core.js. Notes are [key, text] pairs found by key.
 * Every step paints its full end state; every number comes from fixed data with checks that throw.
 * People, companies and figures are fictional examples (Hoshino Logistics, Kumo Foods). General education, not legal advice.
 * CSS: realworld.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var T = window.THR, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 1. Client case: moving payroll to the cloud ======================= */
  var A_N = T.notes('payroll-migration', [
    ['h1', '# Client: Hoshino Logistics'],
    ['d1', '1,200 employees, payroll on a server from 2008'],
    ['d2', 'Goal: cloud payroll before vendor support ends'],
    ['s0', ''],
    ['h2', '# Plan around the calendar'],
    ['p1', '- Go live in October: not April, not December'],
    ['p2', '- Move year-to-date pay and tax too'],
    ['s1', ''],
    ['h3', '# Parallel runs'],
    ['r1', '- Same inputs, both systems, compare every payslip'],
    ['r2', '- Every difference: fix it or explain it'],
    ['s2', ''],
    ['h4', '# Go / no-go'],
    ['g1', '- 0 unexplained differences'],
    ['g2', '- Bank file and accounting journal tested'],
    ['g3', '- Client payroll lead signs off'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Run in parallel until every difference is explained']
  ]);
  var A_HC = 1200;
  var A_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
  /* phases: [name, first month, months, tone] */
  var A_PH = [['Discovery', 0, 2, 'gray'], ['Build and data', 2, 4, 'blue'], ['Parallel runs', 6, 3, 'amber'], ['Go-live', 9, 1, 'green']];
  /* parallel runs: [name, payslips that differ] */
  var A_RUN = [['Run 1 · Jul', 46], ['Run 2 · Aug', 11], ['Run 3 · Sep', 0]];
  var A_C1 = [['Rounding rules', 18], ['Missing allowance codes', 15], ['Wrong insurance grade', 9], ['Commuting pass periods', 4]];
  var A_C2 = [['Mid-month joiners', 7], ['Back pay', 4]], A_EXPL = 2;
  var match = function (d) { return (A_HC - d) / A_HC; };
  T.check(T.sum(A_C1.map(function (c) { return c[1]; })) === A_RUN[0][1] && T.sum(A_C2.map(function (c) { return c[1]; })) === A_RUN[1][1] &&
    T.pct(match(A_RUN[0][1])) === '96.2%' && T.pct(match(A_RUN[1][1])) === '99.1%' && A_PH[3][1] === 9 &&
    A_PH.every(function (p, k) { return k === 0 || p[1] === A_PH[k - 1][1] + A_PH[k - 1][2]; }), 'payroll-migration');
  var A_X0 = 130, A_MW = 33, A_PY = function (k) { return 50 + 32 * k; }, A_DPX = 6;
  var A_M = T.ids('thrtech-mg-m', 10), A_PL = T.ids('thrtech-mg-pl', 4), A_PB = T.ids('thrtech-mg-pb', 4);
  var A_RL = T.ids('thrtech-mg-rl', 3), A_RB = T.ids('thrtech-mg-rb', 3);
  var A_ALL = A_M.concat(A_PL, A_PB, A_RL, A_RB, ['thrtech-mg-now', 'thrtech-mg-gate', 'thrtech-mg-side', 'thrtech-mg-moral']);
  /* o: { bars, now (month index or -1), runs (count), gate: tone|'' , side, moral } */
  var aShow = function (a, o) {
    A_PH.forEach(function (p, k) { a.css('thrtech-mg-pb' + k, 'width', (o.bars ? p[2] * A_MW - 2 : 0) + 'px'); });
    a.css('thrtech-mg-now', 'left', (A_X0 + A_MW * (o.now + 1) - 1) + 'px');
    A_RUN.forEach(function (r, k) {
      var on = k < (o.runs || 0);
      a.css('thrtech-mg-rb' + k, 'width', (on ? Math.max(r[1] * A_DPX, 96) : 0) + 'px');
      a.text('thrtech-mg-rb' + k, '<span>' + (on ? (r[1] ? f('{0} differ', r[1]) : '0 ✓') : '') + '</span>');
      T.tone(a, 'thrtech-mg-rb' + k, r[1] ? (r[1] > 20 ? 'red' : 'amber') : 'green');
    });
    a.text('thrtech-mg-side', o.side);
    var on = A_M.concat(A_PL, ['thrtech-mg-side']);
    if (o.bars) on = on.concat(A_PB);
    if (o.now >= 0) on.push('thrtech-mg-now');
    if (o.runs) on = on.concat(A_RL.slice(0, o.runs), A_RB.slice(0, o.runs));
    if (o.gate) { on.push('thrtech-mg-gate'); T.tone(a, 'thrtech-mg-gate', o.gate); a.text('thrtech-mg-gate', o.gateText); }
    if (o.moral) on.push('thrtech-mg-moral');
    paint(a, A_ALL, on);
  };
  S.push({
    level: 'pro', id: 'payroll-migration', title: 'Client Case: Moving Payroll to the Cloud', pillar: 'Client project', file: 'migration.md',
    tag: 'A payroll move is judged on one day, the first payday: plan around the calendar and <b>run both systems in parallel</b> until every difference is explained.',
    code: A_N.code,
    html: A_MON.map(function (m, k) { return I('thrtech-mg-m' + k, A_X0 + A_MW * k, 22, m, { w: A_MW, cls: 'thrtech-cap thrtech-mid hidden' }); }).join('') +
      A_PH.map(function (p, k) {
        return I('thrtech-mg-pl' + k, 10, A_PY(k), p[0], { w: 112, h: 26, cls: 'thrtech-blab hidden' }) +
          I('thrtech-mg-pb' + k, A_X0 + A_MW * p[1], A_PY(k), '', { w: 0, h: 26, cls: 'thrtech-bar ' + p[3] + ' hidden' });
      }).join('') +
      I('thrtech-mg-now', A_X0, 42, '', { w: 2, h: 136, cls: 'thrtech-line red hidden' }) +
      A_RUN.map(function (r, k) {
        return I('thrtech-mg-rl' + k, 10, 206 + 40 * k, r[0], { w: 112, h: 30, cls: 'thrtech-blab hidden' }) +
          I('thrtech-mg-rb' + k, A_X0, 206 + 40 * k, '', { w: 0, h: 30, cls: 'thrtech-bar red hidden' });
      }).join('') +
      I('thrtech-mg-gate', 14, 334, '', { w: 452, cls: 'thrtech-tag gray hidden' }) +
      T.side('thrtech-mg-side') +
      T.moral('thrtech-mg-moral', 'Run in parallel until every difference is explained'),
    steps: [
      { line: A_N.at('h1', 'd1', 'd2'), say: f('Your client, Hoshino Logistics, pays <b>{0}</b> people from a payroll server bought in 2008. Its vendor support ends next spring.', num(A_HC)), run: function (a) {
        aShow(a, { now: -1, side: hd('The client') + li(f('{0} employees, trucks and warehouses across Kanto.', num(A_HC))) +
          li('Payroll on an old server, with many Excel sheets around it.', 'thrtech-no') + li('Goal: cloud payroll, on time, with no wrong payday.') });
      }, wait: 3800 },
      { line: A_N.at('h2', 'p1'), say: 'The plan works back from go-live in <b>October</b>: not April (new joiners and rate changes), not December (year-end tax adjustment).', run: function (a) {
        aShow(a, { bars: 1, now: -1, side: hd('Why October?') + li('April: hundreds of joiners and new rates. Too busy.', 'thrtech-no') +
          li('December: the year-end tax adjustment. Too risky.', 'thrtech-no') + li('October leaves 3 parallel runs before, and 2 normal months before December.', 'thrtech-yes') });
      }, wait: 4200 },
      { line: A_N.at('p2'), say: 'Data migration: employee master data, pay history and the <b>year-to-date</b> pay and tax, because December’s tax adjustment covers the whole year.', run: function (a) {
        aShow(a, { bars: 1, now: 5, side: hd('What moves') + kv([['Employees', num(A_HC)], ['Pay elements', 'salary, allowances'], ['Year to date', 'Jan–Sep pay and tax']]) +
          li('Without the year-to-date figures, December’s tax adjustment would be wrong for everyone.', 'thrtech-no') });
      }, wait: 4200 },
      { line: A_N.at('h3', 'r1'), say: f('July: the first <b>parallel run</b>. Both systems get the same inputs; every net pay is compared. {0} payslips differ ({1} match).', A_RUN[0][1], T.pct(match(A_RUN[0][1]))), run: function (a) {
        aShow(a, { bars: 1, now: 6, runs: 1, side: hd('Parallel run 1') + kv([['Payslips', num(A_HC)], ['Same net pay', num(A_HC - A_RUN[0][1])], ['Different', String(A_RUN[0][1]), 1]]) +
          li('The old system keeps paying people. The new one runs beside it.') });
      }, wait: 4200 },
      { line: A_N.at('r2'), say: 'Each difference gets a cause. Most are <b>configuration</b>: rounding, missing allowance codes, wrong insurance grades.', run: function (a) {
        aShow(a, { bars: 1, now: 6, runs: 1, side: hd('Causes, run 1') + kv(A_C1.map(function (c) { return [c[0], String(c[1])]; }).concat([['Total', String(A_RUN[0][1]), 1]])) +
          li('Fix the rule, not the payslip: one rule fix clears many rows.', 'thrtech-yes') });
      }, wait: 4200 },
      { line: A_N.at('r2'), say: f('August: <b>{0}</b> differences left, from joiners in mid-month and back pay. Each is fixed or tested again.', A_RUN[1][1]), run: function (a) {
        aShow(a, { bars: 1, now: 7, runs: 2, side: hd('Causes, run 2') + kv(A_C2.map(function (c) { return [c[0], String(c[1])]; }).concat([['Total', String(A_RUN[1][1]), 1]])) +
          li(f('Match rate: {0}', T.pct(match(A_RUN[1][1])))) });
      }, wait: 4000 },
      { line: A_N.at('h4', 'g1', 'g2', 'g3'), say: f('September: <b>0 unexplained</b> differences. {0} remain, but the old system was wrong there, and the client agrees. The gate says go.', A_EXPL), run: function (a) {
        aShow(a, { bars: 1, now: 8, runs: 3, gate: 'green', gateText: '<b>GO</b> · all four checks passed',
          side: hd('Go / no-go checklist') + li('0 unexplained differences ✓', 'thrtech-yes') + li('Bank transfer file accepted by the bank ✓', 'thrtech-yes') +
            li('Accounting journal matches payroll totals ✓', 'thrtech-yes') + li('Client payroll lead signs off ✓', 'thrtech-yes') });
      }, wait: 4400 },
      { line: A_N.at('g3'), say: 'October: the new system pays for real. The team watches the <b>first payday</b> closely, and keeps the old system read-only for questions.', run: function (a) {
        aShow(a, { bars: 1, now: 9, runs: 3, gate: 'green', gateText: '<b>LIVE</b> · first payday on 25 Oct',
          side: hd('Hypercare') + li('A help line for employees in the first two paydays.') + li('Old system kept read-only, for history and questions.') +
            li('December’s tax adjustment is the final test.', 'thrtech-yes') });
      }, wait: 4000 },
      { line: A_N.at('h5', 't1'), say: 'Plan around the calendar, move the history, and <b>run in parallel</b> until every difference is fixed or explained.', run: function (a) {
        aShow(a, { bars: 1, now: 9, runs: 3, gate: 'green', gateText: '<b>LIVE</b> · first payday on 25 Oct', moral: 1,
          side: hd('Lessons for the next client') + li('Agree the go/no-go checks on day one.') + li('Count differences by cause, not only in total.') + li('Never pick April or December for go-live.') });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Japanese HR calendar ======================= */
  var B_N = T.notes('japan-hr-year', [
    ['h1', '# The Japanese HR year'],
    ['d1', 'Fiscal and school year: April to March'],
    ['s0', ''],
    ['h2', '# Month by month'],
    ['m1', '- Apr: new graduates join together'],
    ['m2', '- Jun: new resident tax amounts; summer bonus'],
    ['m3', '- Jul: social insurance pay report; labour insurance renewal'],
    ['m4', '- Sep: new insurance grades apply'],
    ['m5', '- Oct: job offers for next April'],
    ['m6', '- Nov–Dec: year-end tax adjustment; winter bonus'],
    ['m7', '- Jan: tax slips; pay reports to cities'],
    ['m8', '- Mar: recruiting opens for next year’s graduates'],
    ['s1', ''],
    ['h3', '# For HR systems'],
    ['x1', '- Peaks: Apr, Jun–Jul, Nov–Jan'],
    ['x2', '- No go-live or big change in a peak'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Know the calendar before you change HR systems']
  ]);
  /* months starting in April (fiscal year) */
  var B_MON = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  /* events: [note key, months (index into B_MON), tone, centre title, centre line, side heading, side lines] */
  var B_EV = [
    ['m1', [0], 'green', 'New graduates join', 'All on 1 April', 'April: the new year starts',
      ['Companies hire graduates as one group, and they all start on <b>1 April</b>.', 'Onboarding, training and many transfers happen at once.', 'Yearly pay raises often take effect now.']],
    ['m2', [2], 'amber', 'Resident tax · bonus', 'New amounts in June pay', 'June: resident tax and bonus',
      ['Cities send each employee’s new <b>resident tax</b> amount; it starts with June pay.', 'Many companies pay a summer bonus in June or July.']],
    ['m3', [3], 'red', 'Insurance pay report', 'Due by 10 July', 'July: two big filings',
      ['Report April–June pay to set each person’s <b>standard monthly pay</b> for social insurance.', 'Labour insurance yearly renewal: 1 June to 10 July.']],
    ['m4', [5], 'amber', 'New insurance grades', 'From September', 'September: new grades',
      ['The grades from July’s report apply from September.', 'Most employees see the change in their October pay.']],
    ['m5', [6], 'green', 'Job offers', '1 Oct for next April', 'October: offers for next year',
      ['Many companies hold offer ceremonies on <b>1 October</b> for students who join next April.']],
    ['m6', [7, 8], 'red', 'Year-end adjustment', 'Settled in December pay', 'November–December: year-end adjustment',
      ['Employees hand in forms for insurance, family and loan deductions.', 'Payroll settles the whole year’s income tax, usually in December pay.', 'A winter bonus is often paid in December.']],
    ['m7', [9], 'purple', 'Tax slips · city reports', 'By 31 January', 'January: reports out',
      ['Each employee gets a tax withholding slip for last year.', 'Pay reports go to each city by <b>31 January</b>; they set next June’s resident tax.']],
    ['m8', [11], 'green', 'Recruiting opens', '1 Mar · selection 1 Jun', 'March: the next hiring season',
      ['Under the government-requested schedule, company info for students opens on <b>1 March</b>.', 'Selection starts on 1 June and offers on 1 October.']]
  ];
  var B_PEAK = [0, 2, 3, 7, 8, 9];
  T.check(B_MON.length === 12 && B_EV.length === 8 && B_EV[6][1][0] === 9 && B_PEAK.length === 6, 'japan-hr-year');
  var B_C = { x: 232, y: 206 }, B_RX = 180, B_RY = 150, B_NW = 66, B_NH = 34;
  var B_PT = B_MON.map(function (m, k) {
    var t = (-90 + 30 * k) * Math.PI / 180;
    return { x: Math.round(B_C.x + B_RX * Math.cos(t)), y: Math.round(B_C.y + B_RY * Math.sin(t)) };
  });
  var B_M = T.ids('thrtech-yr-m', 12);
  var B_ALL = B_M.concat(['thrtech-yr-c', 'thrtech-yr-side', 'thrtech-yr-moral']);
  /* upto: events 0..upto are coloured; cur: the event highlighted (or -1); peak: show the peak months */
  var bRing = function (a, upto, cur, peak) {
    var tones = {}, on = [];
    B_EV.forEach(function (e, k) { if (k <= upto) e[1].forEach(function (m) { tones[m] = e[2]; if (k === cur) on.push('thrtech-yr-m' + m); }); });
    if (peak) B_PEAK.forEach(function (m) { tones[m] = 'red'; on.push('thrtech-yr-m' + m); });
    B_M.forEach(function (id, m) { T.tone(a, id, tones[m] || 'gray'); });
    mark(a, B_M, on, 'thrtech-on');
    mark(a, B_M, B_M.filter(function (id, m) { return !tones[m]; }), 'thrtech-dim');
  };
  var bStep = function (k) {
    var e = B_EV[k];
    return { line: B_N.at(e[0]), say: '<b>' + e[5] + '</b>. ' + e[6][0], run: function (a) {
      bRing(a, k, k);
      a.text('thrtech-yr-c', '<b>' + e[3] + '</b><small>' + e[4] + '</small>');
      a.text('thrtech-yr-side', hd(e[5]) + e[6].map(function (t) { return li(t); }).join(''));
      paint(a, B_ALL, B_M.concat(['thrtech-yr-c', 'thrtech-yr-side']));
    }, wait: 4000 };
  };
  S.push({
    level: 'pro', id: 'japan-hr-year', title: 'The Japanese HR Calendar', pillar: 'Japan market', file: 'hr-year.md',
    tag: 'Japanese HR runs on a fixed yearly rhythm, from <b>April joiners</b> to the <b>year-end tax adjustment</b>: every HR system and project must fit around it.',
    code: B_N.code,
    html: B_MON.map(function (m, k) { return I('thrtech-yr-m' + k, B_PT[k].x - B_NW / 2, B_PT[k].y - B_NH / 2, '<b>' + m + '</b>', { w: B_NW, h: B_NH, cls: 'thrtech-node gray hidden' }); }).join('') +
      I('thrtech-yr-c', B_C.x - 100, B_C.y - 46, '', { w: 200, cls: 'thrtech-emp thrtech-yrc hidden' }) +
      T.side('thrtech-yr-side') +
      T.moral('thrtech-yr-moral', 'Know the calendar before you change HR systems'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: 'In Japan the fiscal year and the school year both start in <b>April</b>. HR work follows the same yearly loop, and so do HR systems.', run: function (a) {
        bRing(a, -1, -1);
        a.text('thrtech-yr-c', '<b>One HR year</b><small>April → March</small>');
        a.text('thrtech-yr-side', hd('A fixed rhythm') + li('Some dates are set by law, some by long custom.') + li('Payroll and HR software must handle each one, for every employee, on time.'));
        paint(a, B_ALL, B_M.concat(['thrtech-yr-c', 'thrtech-yr-side']));
      }, wait: 3800 }
    ].concat(B_EV.map(function (e, k) { return bStep(k); })).concat([
      { line: B_N.at('h3', 'x1', 'x2', 'h4', 't1'), say: 'The red months are <b>peaks</b> for HR and payroll teams. Plan go-lives and big changes for the quiet months in between.', run: function (a) {
        bRing(a, B_EV.length - 1, -1, true);
        a.text('thrtech-yr-c', '<b>Peak months</b><small>Apr · Jun–Jul · Nov–Jan</small>');
        a.text('thrtech-yr-side', hd('For HR system projects') + li('No go-live in April, June–July or November–January.', 'thrtech-no') +
          li('Test each yearly event before it comes: year-end adjustment, insurance report.') + li('Good windows: May, August–October, February.', 'thrtech-yes'));
        paint(a, B_ALL, B_M.concat(['thrtech-yr-c', 'thrtech-yr-side', 'thrtech-yr-moral']));
      }, wait: 4200 }
    ])
  });

  /* ======================= 3. Incident: overtime paid at the wrong rate ======================= */
  var C_N = T.notes('payroll-incident', [
    ['h1', '# Incident: overtime underpaid'],
    ['d1', 'Found 3 July, by an employee question'],
    ['s0', ''],
    ['h2', '# 1. Detect and contain'],
    ['c1', '- Reproduce one payslip by hand'],
    ['c2', '- Fix the rule before the next run; freeze other changes'],
    ['s1', ''],
    ['h3', '# 2. Size the impact'],
    ['z1', '- Query every payslip, not only the one reported'],
    ['z2', '- Shortfall = hours over 60 × rate × 0.25'],
    ['s2', ''],
    ['h4', '# 3. Fix and tell'],
    ['f1', '- Pay it back in full, with tax and insurance recalculated'],
    ['f2', '- Tell each person: what, how much, when'],
    ['s3', ''],
    ['h5', '# 4. Prevent'],
    ['p1', '- Test case for 61 h; four-eyes on rule changes'],
    ['p2', '- Monthly check: over 60 h must show a 1.5 line'],
    ['s4', ''],
    ['h6', '# Takeaway'],
    ['t1', 'Detect, size, pay back, tell, prevent']
  ]);
  var C_RATE = 2500, C_H = 86, C_PAID = C_H * C_RATE * 1.25, C_DUE = 60 * C_RATE * 1.25 + (C_H - 60) * C_RATE * 1.5, C_KEN = C_DUE - C_PAID;
  /* affected payslips: [month, payslips, hours over 60, average hourly rate] */
  var C_AF = [['Apr', 9, 140, 2200], ['May', 8, 168, 2100], ['Jun', 6, 104, 2000]], C_PEOPLE = 14;
  var C_SH = C_AF.map(function (m) { return m[2] * m[3] * 0.25; });
  var C_SLIPS = T.sum(C_AF.map(function (m) { return m[1]; })), C_HRS = T.sum(C_AF.map(function (m) { return m[2]; })), C_TOT = T.sum(C_SH);
  T.check(C_PAID === 268750 && C_DUE === 285000 && C_KEN === 16250 && C_SLIPS === 23 && C_HRS === 412 &&
    C_SH.join() === '77000,88200,52000' && C_TOT === 217200 && C_PEOPLE <= C_SLIPS, 'payroll-incident');
  var C_PH = [['Detect', 'blue'], ['Contain', 'amber'], ['Size', 'purple'], ['Fix', 'green'], ['Tell', 'blue'], ['Prevent', 'gray']];
  var C_P = T.ids('thrtech-in-p', 6), C_W = T.ids('thrtech-in-w', 5);
  var C_ALL = C_P.concat(['thrtech-in-slip', 'thrtech-in-imp', 'thrtech-in-tag', 'thrtech-in-side', 'thrtech-in-moral']);
  /* ph: phase index reached; o: { slip, imp, tag, tagTone, side, moral } */
  var cShow = function (a, ph, o) {
    mark(a, C_P, ph >= 0 ? ['thrtech-in-p' + ph] : [], 'thrtech-on');
    mark(a, C_P, C_P.filter(function (id, k) { return k > ph; }), 'thrtech-dim');
    if (o.slip) a.text('thrtech-in-slip', o.slip);
    if (o.imp) a.text('thrtech-in-imp', o.imp);
    if (o.tag) { a.text('thrtech-in-tag', o.tag); T.tone(a, 'thrtech-in-tag', o.tagTone || 'gray'); }
    a.text('thrtech-in-side', o.side);
    var on = C_P.concat('thrtech-in-side');
    if (o.slip) on.push('thrtech-in-slip');
    if (o.imp) on.push('thrtech-in-imp');
    if (o.tag) on.push('thrtech-in-tag');
    if (o.moral) on.push('thrtech-in-moral');
    paint(a, C_ALL, on); wires(a, C_W, C_W.slice(0, Math.max(ph, 0)));
  };
  var SLIP_BAD = hd('Ken · April overtime') + fld(f('{0} h × {1} × 1.25', C_H, yen(C_RATE)), yen(C_PAID), 'thrtech-bad');
  var SLIP_FULL = hd('Ken · April overtime') + fld('Paid: all × 1.25', yen(C_PAID), 'thrtech-bad') +
    fld(f('Due: 60 h × 1.25 + {0} h × 1.5', C_H - 60), yen(C_DUE), 'thrtech-good') + fld('Short', yen(C_KEN));
  var impHtml = function (money) {
    return hd('All payslips, Apr–Jun') + kv(C_AF.map(function (m, k) {
      return [f('{0} · {1} payslips', m[0], m[1]), money ? yen(C_SH[k]) : f('{0} h over 60', m[2])];
    }).concat([[f('{0} payslips · {1} people', C_SLIPS, C_PEOPLE), money ? yen(C_TOT) : f('{0} h', C_HRS), 1]]));
  };
  S.push({
    level: 'pro', id: 'payroll-incident', title: 'Incident: Overtime Paid at the Wrong Rate', pillar: 'Incident', file: 'incident.md',
    tag: 'One employee’s question uncovers a payroll rule error: <b>contain it, size it, pay it back, tell people</b>, then make sure it cannot happen again.',
    code: C_N.code,
    html: svg(C_W.map(function (w, k) { return wire(w, T.line(14 + 76 * k + 70, 47, 14 + 76 * (k + 1) - 2, 47), {}); }).join('')) +
      C_PH.map(function (p, k) { return I('thrtech-in-p' + k, 14 + 76 * k, 26, '<b>' + p[0] + '</b>', { w: 68, h: 42, cls: 'thrtech-node ' + p[1] + ' hidden' }); }).join('') +
      I('thrtech-in-slip', 14, 82, '', { w: 452, cls: 'card blue thrtech-card thrtech-slip hidden' }) +
      I('thrtech-in-imp', 14, 232, '', { w: 452, cls: 'card purple thrtech-card hidden' }) +
      I('thrtech-in-tag', 14, 364, '', { w: 452, cls: 'thrtech-tag gray hidden' }) +
      T.side('thrtech-in-side') +
      T.moral('thrtech-in-moral', 'Detect, size, pay back, tell, prevent'),
    steps: [
      { line: C_N.at('h1', 'd1'), say: 'On 3 July Ken, a Kumo Foods team leader, asks payroll: “My April overtime looks low. Is it right?” One question starts an <b>incident</b>.', run: function (a) {
        cShow(a, 0, { slip: SLIP_BAD, side: hd('The question') + li(f('Ken worked <b>{0} h</b> of overtime in April.', C_H)) +
          li('His store opened in March with its own set of work rules.') + li('Payroll treats every pay question as possibly wider than one person.', 'thrtech-yes') });
      }, wait: 4000 },
      { line: C_N.at('h2', 'c1'), say: f('Payroll works the payslip by hand. Hours beyond 60 should be paid at 1.5; all {0} h were paid at 1.25. Ken is short <b>{1}</b>.', C_H, yen(C_KEN)), run: function (a) {
        cShow(a, 0, { slip: SLIP_FULL, side: hd('Reproduce') + li('The 60 h rule is missing from the new store’s work-rule set.', 'thrtech-no') +
          li('It was copied in March from an old template made before the rule applied to all companies.') });
      }, wait: 4200 },
      { line: C_N.at('c2'), say: 'Contain first: fix the rule, <b>dated from 1 April</b>, before the July run, and freeze other rule changes until the incident is closed.', run: function (a) {
        cShow(a, 1, { slip: SLIP_FULL, tag: 'Rule fixed · effective 1 Apr · other changes frozen', tagTone: 'amber',
          side: hd('Contain') + li('Stop new wrong payslips before fixing old ones.') + li('The effective date lets the system recalculate April to June.') +
            li('Tell the HR head and the payroll manager today.') });
      }, wait: 4000 },
      { line: C_N.at('h3', 'z1'), say: f('Size it: query <b>every</b> payslip from April to June with more than 60 h. {0} payslips, {1} people, {2} hours over 60.', C_SLIPS, C_PEOPLE, C_HRS), run: function (a) {
        cShow(a, 2, { slip: SLIP_FULL, imp: impHtml(false), tag: 'Rule fixed · effective 1 Apr · other changes frozen', tagTone: 'amber',
          side: hd('Size the impact') + li('Ken is not alone: the rule was missing for every store using that template.') +
            li('One query, all months since the change, all employees.', 'thrtech-yes') });
      }, wait: 4200 },
      { line: C_N.at('z2'), say: f('Shortfall = hours over 60 × hourly rate × 0.25. In total <b>{0}</b>. A small sum, but it is unpaid wages, so it must be paid in full.', yen(C_TOT)), run: function (a) {
        cShow(a, 2, { slip: SLIP_FULL, imp: impHtml(true), tag: f('Total shortfall: <b>{0}</b>', yen(C_TOT)), tagTone: 'red',
          side: hd('Shortfall') + li('Worked out with each person’s own hourly rate.') + li('Unpaid wages are a legal problem, whatever the amount.', 'thrtech-no') });
      }, wait: 4200 },
      { line: C_N.at('h4', 'f1'), say: 'Fix: pay the difference in July pay as a separate, clearly named line, with income tax and insurance <b>recalculated</b> on the extra pay.', run: function (a) {
        cShow(a, 3, { slip: SLIP_FULL, imp: impHtml(true), tag: f('July pay: “Overtime adjustment Apr–Jun” · {0}', yen(C_TOT)), tagTone: 'green',
          side: hd('Pay it back') + li('A separate line, so people can see what it is.') + li('Tax and insurance follow the payroll rules for back pay.') +
            li('Some companies pay at once in an extra run instead.') });
      }, wait: 4200 },
      { line: C_N.at('f2'), say: f('Tell: each of the {0} people gets a short note: what went wrong, how much, and when it will be paid, with an apology.', C_PEOPLE), run: function (a) {
        cShow(a, 4, { slip: SLIP_FULL, imp: impHtml(true), tag: f('July pay: “Overtime adjustment Apr–Jun” · {0}', yen(C_TOT)), tagTone: 'green',
          side: hd('Tell people') + li('Each person: their own amount and payday.') + li('Store managers briefed first, so they can answer questions.') +
            li('Keep the records of the fix with the wage records.') });
      }, wait: 4000 },
      { line: C_N.at('h5', 'p1', 'p2'), say: 'Prevent: a test case with <b>61 h</b> of overtime, a second person checking every rule change, and a monthly check of every payslip over 60 h.', run: function (a) {
        cShow(a, 5, { slip: SLIP_FULL, imp: impHtml(true), tag: 'Root cause: rule set copied from an old template', tagTone: 'gray',
          side: hd('Prevent') + li('Regression test: 61 h must give one hour at 1.5.', 'thrtech-yes') + li('Four-eyes review for every work-rule change.', 'thrtech-yes') +
            li('Blameless review: fix the process, not the person.') });
      }, wait: 4200 },
      { line: C_N.at('h6', 't1'), say: 'Detect, size, pay back, tell, prevent. A payroll team is trusted for <b>how it handles</b> a mistake, not only for having none.', run: function (a) {
        cShow(a, 5, { slip: SLIP_FULL, imp: impHtml(true), tag: 'Root cause: rule set copied from an old template', tagTone: 'gray', moral: 1,
          side: hd('Incident report') + li(f('Impact: {0} payslips, {1}', C_SLIPS, yen(C_TOT)))  + li('Cause: missing 60 h rule in one rule set') + li('Fixed: July pay · Prevented: test + review') });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'payroll-migration': {
      facts: [['Parallel run', 'Running the old and new payroll on the same inputs and comparing every payslip'],
        ['Year-to-date (YTD) figures', 'Pay and tax from January to the go-live month, needed for the year-end tax adjustment'],
        ['Go / no-go', 'A meeting with agreed checks that decides whether go-live happens'],
        ['Hypercare', 'Extra support in the first weeks after go-live']],
      pitfalls: ['Going live in April or December, the busiest payroll months.',
        'Migrating only current master data and forgetting the year-to-date totals.',
        'Accepting “small” differences without a cause for each one.'],
      uses: ['Any payroll or HRIS replacement project.',
        'Writing the test and cut-over plan in a proposal for an HR system client.'],
      interview: [{ q: 'The second parallel run still has 11 differences and go-live is in three weeks. What do you do?', a: 'Find a cause for each of the 11. Fix rules and run again. Go live only if the go/no-go checks are met: zero unexplained differences, bank file and journal tested, client sign-off. If not, move go-live to the next safe month instead of December.' }]
    },
    'japan-hr-year': {
      facts: [['新卒一括採用', 'Hiring new graduates as one group, who all start on 1 April'],
        ['算定基礎届', 'The July report of April–June pay that sets standard monthly pay for social insurance'],
        ['年末調整', 'Year-end adjustment: the employer settles each employee’s yearly income tax, usually in December pay'],
        ['給与支払報告書', 'Pay reports sent to cities by 31 January; they set the next resident tax']],
      pitfalls: ['Planning an HR system go-live in April or December.',
        'Forgetting that resident tax amounts change in June.',
        'Testing only monthly payroll and not the yearly events.'],
      uses: ['Planning HR projects and release freezes.',
        'Explaining to a foreign head office why Japanese payroll has so many yearly steps.'],
      interview: [{ q: 'Which months would you avoid for a payroll go-live in Japan, and why?', a: 'April (new graduates, transfers, new rates), June–July (resident tax change, bonus, social insurance report) and November–January (year-end adjustment and January reports). May or August–October are safer.' }]
    },
    'payroll-incident': {
      facts: [['Containment', 'Stopping new damage before repairing old damage'],
        ['Effective date', 'The date a rule applies from; it lets the system recalculate past periods'],
        ['Back pay', 'Money owed for past periods, paid later with tax and insurance worked out'],
        ['Blameless review', 'A review that looks for process causes instead of a person to blame']],
      pitfalls: ['Fixing only the payslip of the person who asked.',
        'Correcting the rule without an effective date, so past months stay wrong.',
        'Paying back quietly without telling people what happened.'],
      uses: ['Payroll incident playbooks.',
        'Regression test packs for payroll systems.'],
      interview: [{ q: 'An employee says their overtime looks low. Walk me through what you do.', a: 'Reproduce the payslip by hand. If the system is wrong, fix the rule with the right effective date before the next run, then query every payslip that could be affected, size the shortfall, pay it back with tax and insurance recalculated, tell each person, and add tests and reviews so it cannot recur.' }]
    }
  });
})();
