/* Human Resources & HR Tech track: Intermediate lessons (level 'mid'): the HR systems map (sample architecture),
 * the hiring funnel in an ATS, and payroll as data (a simplified gross-to-net example checked in code).
 * Uses the THR helper kit from core.js. Notes are [key, text] pairs found by key.
 * Every step paints its full end state; every number comes from fixed data with checks that throw.
 * People, companies and figures are fictional examples; rates are example rates, not official tables.
 * CSS: intermediate.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var T = window.THR, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 1. The HR systems map ======================= */
  var A_N = T.notes('hr-systems', [
    ['h1', '# The HR systems map'],
    ['d1', 'HRIS = system of record for people'],
    ['d2', 'Who works here, in which job, under which contract'],
    ['s0', ''],
    ['h2', '# Data flows'],
    ['f1', '- ATS → HRIS: a hire becomes an employee'],
    ['f2', '- HRIS → identity: accounts on day one, closed on the last day'],
    ['f3', '- HRIS → talent and attendance: people and teams'],
    ['f4', '- Attendance → payroll: hours worked'],
    ['f5', '- Payroll → accounting, bank, government'],
    ['s1', ''],
    ['h3', '# Integration rules'],
    ['r1', '- One employee ID in every system'],
    ['r2', '- Each field has one owner system'],
    ['r3', '- Every interface is monitored'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'The HRIS is the source; the others subscribe']
  ]);
  /* nodes: [key, name, sub, tone, x, y] (HRIS is drawn as a database) */
  var A_NODE = [['ats', 'ATS', 'candidates', 'green', 14, 35], ['idp', 'Identity', 'IT accounts', 'gray', 330, 35],
    ['tal', 'Talent & learning', 'goals, reviews', 'purple', 14, 180], ['att', 'Attendance', 'clock-in, leave', 'amber', 330, 180],
    ['acc', 'Accounting', 'journals', 'blue', 14, 320], ['pay', 'Payroll', 'gross to net', 'red', 172, 320], ['ext', 'Bank & government', 'transfers, filings', 'gray', 330, 320]];
  var A_NW = 116, A_NH = 50;
  /* wires: [from point, to point, label] */
  var A_WIRE = [[100, 85, 196, 170], [264, 170, 360, 85], [170, 205, 134, 205], [290, 205, 326, 205],
    [230, 242, 230, 316], [362, 230, 276, 316], [170, 345, 134, 345], [290, 345, 326, 345]];
  var A_IF = A_WIRE.length;
  T.check(A_IF === 8 && A_NODE.length === 7, 'hr-systems');
  var A_B = A_NODE.map(function (n) { return 'thrtech-sy-' + n[0]; }), A_W = T.ids('thrtech-sy-w', A_IF);
  var A_ALL = A_B.concat(['thrtech-sy-hris', 'thrtech-sy-side', 'thrtech-sy-moral']);
  var aOn = function (a, keys) { mark(a, A_B, keys.map(function (k) { return 'thrtech-sy-' + k; }), 'thrtech-on'); };
  var aBase = function (a, on, w, side) {
    aOn(a, on); a.text('thrtech-sy-side', side);
    paint(a, A_ALL, A_B.concat('thrtech-sy-hris thrtech-sy-side')); wires(a, A_W, w);
  };
  var aW = function (list) { return list.map(function (k) { return 'thrtech-sy-w' + k; }); };
  S.push({
    level: 'mid', id: 'hr-systems', title: 'The HR Systems Map', pillar: 'Architecture', file: 'systems.md',
    tag: 'A sample architecture: the <b>HRIS</b> is the system of record, and ATS, identity, attendance and payroll exchange data with it.',
    code: A_N.code,
    html: svg(A_WIRE.map(function (p, k) { return wire('thrtech-sy-w' + k, T.line(p[0], p[1], p[2], p[3]), {}); }).join('')) +
      A_NODE.map(function (n) { return I('thrtech-sy-' + n[0], n[4], n[5], '<b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: A_NW, h: A_NH, cls: 'thrtech-node ' + n[3] + ' hidden' }); }).join('') +
      I('thrtech-sy-hris', 172, 168, '<b>HRIS</b><small>system of record</small>', { w: 116, h: 74, cls: 'thrtech-db hidden' }) +
      T.side('thrtech-sy-side') +
      T.moral('thrtech-sy-moral', 'The HRIS is the source; the others subscribe'),
    steps: [
      { line: A_N.at('h1'), say: 'A mid-sized company runs HR on <b>several systems</b>. This map is a typical sample architecture.', run: function (a) {
        aBase(a, [], [], hd('Seven systems around one') + li('Each box is a separate product or module, often from different vendors.') +
          li('The lines are the <b>interfaces</b>: where data moves between them.'));
      }, wait: 3400 },
      { line: A_N.at('d1', 'd2'), say: 'In the middle is the <b>HRIS</b>, the system of record: who works here, in which job, for which manager, on which contract.', run: function (a) {
        aBase(a, [], [], hd('HRIS: system of record') + kv([['Employee ID', 'E-1042'], ['Job, grade', 'Store lead, G3'], ['Manager', 'E-0877'], ['Contract', 'Full-time']]) +
          li('If two systems disagree about a person, the HRIS wins.', 'thrtech-yes'));
        a.flash('thrtech-sy-hris');
      }, wait: 3800 },
      { line: A_N.at('h2', 'f1'), say: 'When a candidate accepts an offer, the <b>ATS</b> sends the hire to the HRIS. Nobody types the name twice.', run: function (a) {
        aBase(a, ['ats'], aW([0]), hd('Hire event') + li('ATS → HRIS: name, job, start date, pay offered.') + li('The candidate record becomes an employee record with a new ID.'));
        a.send('thrtech-sy-ats', 'thrtech-sy-hris', 'new hire');
      }, wait: 3600 },
      { line: A_N.at('f2'), say: 'The HRIS tells the <b>identity</b> system to create accounts before day one, and to close them on the last day.', run: function (a) {
        aBase(a, ['ats', 'idp'], aW([0, 1]), hd('Joiner, mover, leaver') + li('Joiner: accounts and access by role.') + li('Mover: access changes with the new job.') +
          li('Leaver: everything closed on the last day.', 'thrtech-no'));
        a.send('thrtech-sy-hris', 'thrtech-sy-idp', 'accounts');
      }, wait: 3800 },
      { line: A_N.at('f3'), say: 'Talent and attendance systems read <b>people and teams</b> from the HRIS: who reports to whom, who works which shift.', run: function (a) {
        aBase(a, ['ats', 'idp', 'tal', 'att'], aW([0, 1, 2, 3]), hd('People feed') + li('Talent: org chart, goals, review cycles.') + li('Attendance: work rules, shifts, leave balances.'));
        a.send('thrtech-sy-hris', 'thrtech-sy-tal', 'org'); a.send('thrtech-sy-hris', 'thrtech-sy-att', 'people');
      }, wait: 3600 },
      { line: A_N.at('f4'), say: 'Each month, <b>payroll</b> takes pay data from the HRIS and hours worked from attendance.', run: function (a) {
        aBase(a, ['ats', 'idp', 'tal', 'att', 'pay'], aW([0, 1, 2, 3, 4, 5]), hd('Payroll inputs') + li('From the HRIS: salary, allowances, tax and insurance details.') +
          li('From attendance: hours, overtime, night work, leave taken.'));
        a.send('thrtech-sy-att', 'thrtech-sy-pay', 'hours'); a.send('thrtech-sy-hris', 'thrtech-sy-pay', 'pay data');
      }, wait: 3600 },
      { line: A_N.at('f5'), say: 'Payroll sends a <b>journal</b> to accounting, a transfer file to the bank, and filings to the tax and insurance offices.', run: function (a) {
        aBase(a, A_NODE.map(function (n) { return n[0]; }), A_W, hd('Payroll outputs') + li('Accounting: salary cost and amounts owed, by department.') +
          li('Bank: one transfer per employee for payday.') + li('Government: tax and social insurance reports.'));
        a.send('thrtech-sy-pay', 'thrtech-sy-acc', 'journal'); a.send('thrtech-sy-pay', 'thrtech-sy-ext', 'transfers');
      }, wait: 3800 },
      { line: A_N.at('h3', 'r1', 'r2', 'r3'), say: f('That is <b>{0} interfaces</b>. Each needs one shared employee ID, a clear owner for each field, and monitoring.', A_IF), run: function (a) {
        aBase(a, A_NODE.map(function (n) { return n[0]; }), A_W, hd(f('{0} interfaces', A_IF)) + li('<b>Real time</b> (API, events) for hires and leavers: access must change at once.') +
          li('<b>Batch</b> (nightly or monthly files) for hours and payroll results.') + li('A failed interface means a wrong payslip or an open account.', 'thrtech-no'));
      }, wait: 4200 },
      { line: A_N.at('h4', 't1'), say: 'The HRIS is the <b>source</b>; every other system subscribes to it. Get that right and the rest stays in step.', run: function (a) {
        aBase(a, A_NODE.map(function (n) { return n[0]; }), A_W, hd('Design check') + li('Is there exactly one system of record for people?') + li('Can you trace one person through all seven systems by ID?'));
        a.show('thrtech-sy-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The hiring funnel ======================= */
  var B_N = T.notes('hiring-funnel', [
    ['h1', '# The hiring funnel'],
    ['d1', 'The ATS tracks every candidate, stage by stage'],
    ['s0', ''],
    ['h2', '# Stage counts and conversion'],
    ['c1', '- Applied → screened in → interviewed → offered → accepted'],
    ['c2', '- Conversion = next stage ÷ this stage'],
    ['c3', '- Fix the biggest leak first'],
    ['s1', ''],
    ['h3', '# Where hires come from'],
    ['o1', '- Source of hire: yield per channel'],
    ['s2', ''],
    ['h4', '# Speed and cost'],
    ['k1', '- Time to hire: job opened → offer accepted'],
    ['k2', '- Cost per hire = all hiring costs ÷ hires'],
    ['s3', ''],
    ['h5', '# Clean data'],
    ['q1', '- Scorecards and rejection reasons, not free text'],
    ['q2', '- Delete rejected candidates’ data on schedule'],
    ['s4', ''],
    ['h6', '# Takeaway'],
    ['t1', 'Measure each stage, fix the biggest leak']
  ]);
  var B_ST = [['Applied', 600], ['Screened in', 150], ['Interviewed', 40], ['Offered', 10], ['Accepted', 8]];
  var B_CONV = B_ST.slice(1).map(function (s, k) { return s[1] / B_ST[k][1]; });
  /* sources: [channel, applicants, hires] */
  var B_SRC = [['Job boards', 500, 3], ['Referrals', 60, 3], ['Agencies', 40, 2]];
  var B_DAYS = [['Screening', 7], ['Interviews', 18], ['Offer', 6], ['Decision', 7]], B_TTH = T.sum(B_DAYS.map(function (d) { return d[1]; }));
  var B_COST = [['Job boards', 1000000], ['Agency fees', 3500000], ['Recruiter time', 500000]], B_CTOT = T.sum(B_COST.map(function (c) { return c[1]; }));
  var B_HIRES = B_ST[4][1], B_CPH = B_CTOT / B_HIRES;
  T.check(T.sum(B_SRC.map(function (s) { return s[1]; })) === B_ST[0][1] && T.sum(B_SRC.map(function (s) { return s[2]; })) === B_HIRES &&
    B_CONV.map(function (c) { return T.pct(c); }).join() === '25.0%,26.7%,25.0%,80.0%' && B_TTH === 38 && B_CTOT === 5000000 && B_CPH === 625000, 'hiring-funnel');
  var B_X = 124, B_MAXW = 300, B_ROWY = function (k) { return 34 + 60 * k; };
  var B_W = function (n) { return Math.round(36 + B_MAXW * n / B_ST[0][1]); };
  var B_L = T.ids('thrtech-fn-l', 5), B_B = T.ids('thrtech-fn-b', 5), B_C = T.ids('thrtech-fn-c', 4);
  var B_ALL = B_L.concat(B_B, B_C, ['thrtech-fn-tag', 'thrtech-fn-side', 'thrtech-fn-moral']);
  var bBars = function (a, n, hot) {
    B_ST.forEach(function (s, k) { a.css('thrtech-fn-b' + k, 'width', (k < n ? B_W(s[1]) : 0) + 'px'); });
    mark(a, B_C, (hot || []).map(function (k) { return 'thrtech-fn-c' + k; }), 'thrtech-on');
  };
  var bShow = function (a, n, conv, extra) {
    paint(a, B_ALL, B_L.concat(B_B.slice(0, n), conv ? B_C : [], ['thrtech-fn-side'], extra || []));
  };
  S.push({
    level: 'mid', id: 'hiring-funnel', title: 'The Hiring Funnel in an ATS', pillar: 'Recruiting', file: 'funnel.md',
    tag: 'An ATS turns hiring into a <b>funnel</b> you can measure: stage counts, conversion, source, time and cost per hire.',
    code: B_N.code,
    html: B_ST.map(function (s, k) {
      return I('thrtech-fn-l' + k, 10, B_ROWY(k), s[0], { w: 106, h: 40, cls: 'thrtech-blab hidden' }) +
        I('thrtech-fn-b' + k, B_X, B_ROWY(k), '<span>' + num(s[1]) + '</span>', { w: 0, h: 40, cls: 'thrtech-bar ' + (k === 4 ? 'green' : 'blue') + ' hidden' });
    }).join('') +
      B_CONV.map(function (c, k) { return I('thrtech-fn-c' + k, 372, B_ROWY(k + 1) + 8, '↓ ' + T.pct(c), { w: 82, cls: 'thrtech-tag gray hidden' }); }).join('') +
      I('thrtech-fn-tag', 10, 334, '', { w: 450, cls: 'thrtech-tag amber hidden' }) +
      T.side('thrtech-fn-side') +
      T.moral('thrtech-fn-moral', 'Measure each stage, fix the biggest leak'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: 'Kumo Foods is hiring store staff. Every candidate lives in the <b>ATS</b>, with a stage, a source and a history.', run: function (a) {
        bBars(a, 1);
        a.text('thrtech-fn-side', hd('One pipeline') + li(f('<b>{0}</b> people applied this season.', num(B_ST[0][1]))) +
          li('The ATS records every move: screened, interviewed, offered, hired or rejected, with dates.'));
        bShow(a, 1);
      }, wait: 3400 },
      { line: B_N.at('h2', 'c1'), say: f('Stage by stage the numbers fall: {0} applied, {1} accepted. That shape is the <b>funnel</b>.', num(B_ST[0][1]), B_HIRES), run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('Stage counts') + kv(B_ST.map(function (s) { return [s[0], num(s[1])]; })));
        bShow(a, 5);
      }, wait: 3600 },
      { line: B_N.at('c2'), say: '<b>Conversion</b> = next stage ÷ this stage. It shows where candidates drop out, not just how many.', run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('Conversion') + kv(B_CONV.map(function (c, k) { return [B_ST[k][0] + ' → ' + B_ST[k + 1][0], T.pct(c)]; })) +
          li(f('Overall: {0} ÷ {1} = <b>{2}</b>', B_HIRES, num(B_ST[0][1]), T.pct(B_HIRES / B_ST[0][1]))));
        bShow(a, 5, true);
      }, wait: 3800 },
      { line: B_N.at('c3'), say: f('The biggest leak is <b>screening</b>: only {0} pass. A clearer job ad would bring fewer, better applicants.', T.pct(B_CONV[0], 0)), run: function (a) {
        bBars(a, 5, [0, 3]);
        a.text('thrtech-fn-side', hd('Read the leaks') + li(f('Screening passes {0}: is the ad attracting the wrong people?', T.pct(B_CONV[0], 0)), 'thrtech-no') +
          li(f('Offers accepted {0}: ask the 2 who declined why.', T.pct(B_CONV[3], 0))));
        bShow(a, 5, true);
      }, wait: 3800 },
      { line: B_N.at('h3', 'o1'), say: 'Split by <b>source</b>: referrals turn 5% of applicants into hires, job boards under 1%.', run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('Source of hire') + kv(B_SRC.map(function (s) { return [s[0], f('{0} → {1} ({2})', s[1], s[2], T.pct(s[2] / s[1]))]; })) +
          li('Agencies yield well too, but each hire costs a large fee.'));
        bShow(a, 5, true);
      }, wait: 3800 },
      { line: B_N.at('h4', 'k1'), say: f('<b>Time to hire</b> is {0} days. Interviews take {1} of them: good candidates accept other offers while they wait.', B_TTH, B_DAYS[1][1]), run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-tag', f('Time to hire: <b>{0} days</b>', B_TTH) + ' = ' + B_DAYS.map(function (d) { return d[1]; }).join(' + '));
        a.text('thrtech-fn-side', hd('Days per stage') + kv(B_DAYS.map(function (d) { return [d[0], f('{0} days', d[1])]; }).concat([['Time to hire', f('{0} days', B_TTH), 1]])));
        bShow(a, 5, true, 'thrtech-fn-tag');
      }, wait: 3800 },
      { line: B_N.at('k2'), say: f('<b>Cost per hire</b> = all hiring costs ÷ hires = {0} ÷ {1} = <b>{2}</b>.', yen(B_CTOT), B_HIRES, yen(B_CPH)), run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-tag', f('Cost per hire: {0} ÷ {1} = <b>{2}</b>', yen(B_CTOT), B_HIRES, yen(B_CPH)));
        a.text('thrtech-fn-side', hd('Hiring costs this season') + kv(B_COST.map(function (c) { return [c[0], yen(c[1])]; }).concat([['Total', yen(B_CTOT), 1]])) +
          li('Count internal time too, or the number looks better than it is.'));
        bShow(a, 5, true, 'thrtech-fn-tag');
      }, wait: 4000 },
      { line: B_N.at('h5', 'q1', 'q2'), say: 'These numbers are only as good as the data: use <b>scorecards</b> and fixed rejection reasons, and delete old candidate data on schedule.', run: function (a) {
        bBars(a, 5);
        a.text('thrtech-fn-side', hd('Clean ATS data') + li('Scorecards with the same criteria for every candidate.') + li('Rejection reasons from a fixed list, not free text.') +
          li('Rejected candidates’ data kept only as long as your policy says.', 'thrtech-yes'));
        bShow(a, 5, true);
      }, wait: 4000 },
      { line: B_N.at('h6', 't1'), say: 'Measure <b>each stage</b>, then fix the biggest leak first.', run: function (a) {
        bBars(a, 5, [0]);
        a.text('thrtech-fn-side', hd('Four hiring KPIs') + li('Conversion per stage') + li('Source of hire') + li(f('Time to hire ({0} days)', B_TTH)) + li(f('Cost per hire ({0})', yen(B_CPH))));
        bShow(a, 5, true, 'thrtech-fn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Payroll as data: gross to net ======================= */
  var C_N = T.notes('gross-to-net', [
    ['h1', '# Payroll as data'],
    ['d1', 'Inputs + rules → payslip'],
    ['d2', 'Simplified example; rates are examples'],
    ['s0', ''],
    ['h2', '# Earnings'],
    ['e1', '- Base salary (from the HRIS)'],
    ['e2', '- Overtime = hours × hourly rate × 1.25'],
    ['e3', '- Commuting allowance (tax-free up to a limit)'],
    ['e4', '= Gross pay'],
    ['s1', ''],
    ['h3', '# Deductions'],
    ['x1', '- Social insurance: health, pension, employment'],
    ['x2', '- Income tax: withheld every month'],
    ['x3', '- Resident tax: fixed amount set by the city'],
    ['s2', ''],
    ['h4', '# Net pay'],
    ['n1', 'Net = gross − all deductions'],
    ['n2', 'Check: the sums must reconcile, every month'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Every payslip line is data plus a dated rule']
  ]);
  var C_BASE = 320000, C_HRS = 160, C_RATE = C_BASE / C_HRS, C_OTH = 10, C_PREM = 1.25, C_OT = C_OTH * C_RATE * C_PREM, C_COMM = 15000;
  var C_GROSS = C_BASE + C_OT + C_COMM;
  /* example social insurance rates (employee share), simplified to actual pay instead of the standard monthly grade */
  var C_SIR = [['Health insurance', 0.05], ['Pension', 0.0915], ['Employment insurance', 0.0055]];
  var C_SIV = C_SIR.map(function (r) { return Math.round(C_GROSS * r[1]); }), C_SI = T.sum(C_SIV);
  var C_TAXABLE = C_GROSS - C_COMM - C_SI, C_TAXR = 0.03, C_TAX = Math.floor(C_TAXABLE * C_TAXR), C_RES = 15000;
  var C_DED = C_SI + C_TAX + C_RES, C_NET = C_GROSS - C_DED;
  T.check(C_RATE === 2000 && C_OT === 25000 && C_GROSS === 360000 && C_SIV.join() === '18000,32940,1980' && C_SI === 52920 &&
    C_TAXABLE === 292080 && C_TAX === 8762 && C_NET === 283318 && C_NET + C_DED === C_GROSS, 'gross-to-net');
  /* the split bar: [id, amount, tone, label] */
  var C_SEG = [['thrtech-gn-s0', C_NET, 'green', 'Net pay'], ['thrtech-gn-s1', C_SI, 'amber', 'Social insurance'], ['thrtech-gn-s2', C_TAX, 'red', 'Income tax'], ['thrtech-gn-s3', C_RES, 'purple', 'Resident tax']];
  T.check(C_SEG.map(function (s) { return T.pct(s[1] / C_GROSS); }).join() === '78.7%,14.7%,2.4%,4.2%', 'gross-to-net split');
  var C_BX = 330, C_BW = 450;
  var C_ALL = ['thrtech-gn-earn', 'thrtech-gn-ded', 'thrtech-gn-side', 'thrtech-gn-leg', 'thrtech-gn-moral'].concat(C_SEG.map(function (s) { return s[0]; }));
  /* earnings rows shown: n (0..4); deductions rows: m (0..4) */
  var cSlip = function (a, n, m) {
    var e = [['Base salary', yen(C_BASE)], [f('Overtime {0} h', C_OTH), yen(C_OT)], ['Commuting', yen(C_COMM)], ['Gross pay', yen(C_GROSS)]];
    a.text('thrtech-gn-earn', hd('Payslip · Aiko Mori · Dec') + e.map(function (r, k) { return fld(r[0], r[1], k >= n ? 'thrtech-off' : k === 3 ? 'thrtech-good' : ''); }).join(''));
    var d = [['Social insurance', '−' + yen(C_SI)], ['Income tax', '−' + yen(C_TAX)], ['Resident tax', '−' + yen(C_RES)], ['Net pay', yen(C_NET)]];
    a.text('thrtech-gn-ded', hd('Deductions → net') + d.map(function (r, k) { return fld(r[0], r[1], k >= m ? 'thrtech-off' : k === 3 ? 'thrtech-good' : ''); }).join(''));
  };
  var cBar = function (a, on) {
    var x = C_BX;
    C_SEG.forEach(function (s) {
      var w = on ? Math.round(s[1] / C_GROSS * C_BW) : 0;
      a.css(s[0], 'left', x + 'px'); a.css(s[0], 'width', w + 'px'); x += w;
    });
  };
  var cShow = function (a, bar, extra) {
    cBar(a, bar);
    paint(a, C_ALL, ['thrtech-gn-earn', 'thrtech-gn-ded', 'thrtech-gn-side'].concat(bar ? C_SEG.map(function (s) { return s[0]; }).concat('thrtech-gn-leg') : [], extra || []));
  };
  S.push({
    level: 'mid', id: 'gross-to-net', title: 'Payroll as Data: Gross to Net', pillar: 'Payroll', file: 'gross-to-net.md',
    tag: 'A worked, simplified payslip: <b>earnings</b> make gross pay, <b>deductions</b> take it to net, and every line follows a rule.',
    code: C_N.code,
    html: I('thrtech-gn-earn', 14, 22, '', { w: 300, cls: 'card blue thrtech-card thrtech-slip hidden' }) +
      I('thrtech-gn-ded', 14, 202, '', { w: 300, cls: 'card amber thrtech-card thrtech-slip hidden' }) +
      I('thrtech-gn-side', 330, 22, '', { w: 450, cls: 'card gray thrtech-side hidden' }) +
      C_SEG.map(function (s) { return I(s[0], C_BX, 290, '', { w: 0, h: 30, cls: 'thrtech-bar ' + s[2] + ' hidden' }); }).join('') +
      I('thrtech-gn-leg', C_BX, 328, C_SEG.map(function (s) { return '<span class="chip ' + s[2] + '">' + s[3] + ' ' + T.pct(s[1] / C_GROSS) + '</span>'; }).join(' '), { w: C_BW, cls: 'thrtech-legend hidden' }) +
      T.moral('thrtech-gn-moral', 'Every payslip line is data plus a dated rule'),
    steps: [
      { line: C_N.at('h1', 'd1', 'd2'), say: 'Payroll is <b>data plus rules</b>. Let us build one simplified December payslip for Aiko, line by line.', run: function (a) {
        cSlip(a, 0, 0);
        a.text('thrtech-gn-side', hd('Inputs + rules → payslip') + kv([['Master data (HRIS)', 'salary, allowances, tax info'], ['Monthly data', 'hours from attendance'], ['Rules', 'rates and tables, by date']]) +
          li('Rates here are <b>examples</b>. Real ones depend on the insurer, the year and the person.'));
        cShow(a, false);
      }, wait: 3800 },
      { line: C_N.at('h2', 'e1'), say: f('Start with the <b>base salary</b> from the HRIS: {0} a month.', yen(C_BASE)), run: function (a) {
        cSlip(a, 1, 0);
        a.text('thrtech-gn-side', hd('Base salary') + li(f('Monthly salary in her contract: <b>{0}</b>.', yen(C_BASE))) + li('It comes from master data, so a wrong HRIS record means a wrong payslip.'));
        cShow(a, false); a.flash('thrtech-gn-earn');
      }, wait: 3400 },
      { line: C_N.at('e2'), say: f('<b>Overtime</b>: hourly rate {0} ÷ {1} h = {2}; {3} h × {2} × {4} = {5}.', yen(C_BASE), C_HRS, yen(C_RATE), C_OTH, C_PREM, yen(C_OT)), run: function (a) {
        cSlip(a, 2, 0);
        a.text('thrtech-gn-side', hd('Overtime') + kv([['Hourly rate', f('{0} ÷ {1} h = {2}', yen(C_BASE), C_HRS, yen(C_RATE))], ['Premium', '× 1.25'],
          ['Overtime pay', f('{0} h × {1} × 1.25 = {2}', C_OTH, yen(C_RATE), yen(C_OT)), 1]]) +
          li('Hours come from attendance records, not from memory.'));
        cShow(a, false);
      }, wait: 4000 },
      { line: C_N.at('e3', 'e4'), say: f('Add the <b>commuting allowance</b>, {0}. Gross pay is <b>{1}</b>.', yen(C_COMM), yen(C_GROSS)), run: function (a) {
        cSlip(a, 4, 0);
        a.text('thrtech-gn-side', hd('Gross pay') + kv([['Base', yen(C_BASE)], ['Overtime', yen(C_OT)], ['Commuting', yen(C_COMM)], ['Gross', yen(C_GROSS), 1]]) +
          li('Commuting pay is tax-free up to a limit, but it still counts for social insurance.'));
        cShow(a, false);
      }, wait: 3800 },
      { line: C_N.at('h3', 'x1'), say: f('<b>Social insurance</b>: health, pension and employment insurance, as a share of pay: {0} in total.', yen(C_SI)), run: function (a) {
        cSlip(a, 4, 1);
        a.text('thrtech-gn-side', hd('Social insurance (employee share)') +
          kv(C_SIR.map(function (r, k) { return [r[0] + ' ' + (r[1] * 100).toFixed(2) + '%', yen(C_SIV[k])]; }).concat([['Total', yen(C_SI), 1]])) +
          li('Simplified: real premiums use a <b>standard monthly pay grade</b>, not this month’s pay. The employer pays a similar share on top.'));
        cShow(a, false);
      }, wait: 4400 },
      { line: C_N.at('x2'), say: f('<b>Income tax</b> is withheld on taxable pay: {0} − {1} − {2} = {3}. At an example {4}: {5}.', yen(C_GROSS), yen(C_COMM), yen(C_SI), yen(C_TAXABLE), T.pct(C_TAXR, 0), yen(C_TAX)), run: function (a) {
        cSlip(a, 4, 2);
        a.text('thrtech-gn-side', hd('Income tax') + kv([['Gross', yen(C_GROSS)], ['− commuting (tax-free)', yen(C_COMM)], ['− social insurance', yen(C_SI)], ['Taxable pay', yen(C_TAXABLE), 1],
          [f('Example rate {0}', T.pct(C_TAXR, 0)), yen(C_TAX)]]) +
          li('In reality a monthly <b>withholding table</b> gives the amount, based on pay and dependents.'));
        cShow(a, false);
      }, wait: 4400 },
      { line: C_N.at('x3'), say: f('<b>Resident tax</b> is a fixed {0} a month. The city sets it from last year’s income; the employer just deducts it.', yen(C_RES)), run: function (a) {
        cSlip(a, 4, 3);
        a.text('thrtech-gn-side', hd('Resident tax') + li('Calculated by the city from the previous year’s income.') + li('Deducted in 12 equal-ish parts, from June to the next May.') +
          li('Payroll does not calculate it: it stores the amount the city sends.', 'thrtech-yes'));
        cShow(a, false);
      }, wait: 3800 },
      { line: C_N.at('h4', 'n1'), say: f('<b>Net pay</b> = {0} − {1} = <b>{2}</b>. About {3} of gross reaches Aiko’s bank account.', yen(C_GROSS), yen(C_DED), yen(C_NET), T.pct(C_NET / C_GROSS, 0)), run: function (a) {
        cSlip(a, 4, 4);
        a.text('thrtech-gn-side', hd('Gross to net') + kv([['Gross', yen(C_GROSS)], ['Deductions', '−' + yen(C_DED)], ['Net pay', yen(C_NET), 1]]) +
          li('The bar below shows where each yen of gross goes.'));
        cShow(a, true);
      }, wait: 4000 },
      { line: C_N.at('n2', 'h5', 't1'), say: 'Payroll systems check every run: sums <b>reconcile</b>, rates carry an effective date, and every line maps to an account.', run: function (a) {
        cSlip(a, 4, 4);
        a.text('thrtech-gn-side', hd('Checks on every run') + li(f('Net + deductions = gross: {0} + {1} = {2} ✓', yen(C_NET), yen(C_DED), yen(C_GROSS)), 'thrtech-yes') +
          li('Each rate has a start date, so last year’s payslip can be re-run exactly.') + li('Each line maps to an accounting account for the journal.'));
        cShow(a, true, 'thrtech-gn-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hr-systems': {
      facts: [['System of record', 'The one system whose data wins when copies disagree; for people, usually the HRIS'],
        ['Joiner-mover-leaver (JML)', 'The access process driven by HR events: create, change, remove'],
        ['Interface', 'A data flow between two systems, real time (API, events) or batch (files)'],
        ['Field ownership', 'Each field is edited in one system only; the others read it']],
      pitfalls: ['Letting managers edit job titles in three systems, so the org chart never matches payroll.',
        'Running leaver updates in a weekly batch, so ex-staff keep access for days.',
        'Interfaces with no alert: a failed file is found only when someone is paid wrongly.'],
      uses: ['Drawing this map is the first step of almost every HR system project.',
        'Security audits trace leavers from the HRIS to the identity system.'],
      interview: [{ q: 'Why should the HRIS, not the identity system, drive account creation?', a: 'Because the HRIS knows the business event (hire, move, leave) and the date. If HR events trigger accounts automatically, access starts and ends on time and is tied to the job, not to an IT ticket.' }]
    },
    'hiring-funnel': {
      facts: [['Conversion rate', 'Candidates reaching the next stage ÷ candidates in this stage'],
        ['Time to hire', 'Days from the job being opened (or the candidate applying) to the offer being accepted; say which'],
        ['Cost per hire', 'Total external and internal hiring costs ÷ number of hires'],
        ['Source of hire', 'The channel a hire came from: job board, referral, agency, direct']],
      pitfalls: ['Celebrating many applicants when screening conversion is very low.',
        'Leaving recruiter and interviewer time out of cost per hire.',
        'Free-text rejection reasons that cannot be counted or checked for bias.'],
      uses: ['Weekly hiring reviews: which stage is stuck, which role needs a new ad.',
        'Moving budget from slow, costly channels to referrals.'],
      interview: [{ q: '600 applied, 150 passed screening, 40 were interviewed, 10 got offers, 8 accepted. Where would you look first?', a: 'Screening, where only 25% pass: the ad or the channel may attract the wrong applicants. Then the 80% offer acceptance: ask the two who declined why.' }]
    },
    'gross-to-net': {
      facts: [['Gross pay', 'All earnings before deductions: salary, overtime, allowances'],
        ['Net pay', 'What reaches the bank account after deductions'],
        ['Withholding', 'Income tax deducted by the employer each month and paid to the tax office'],
        ['Standard monthly remuneration', 'The pay grade Japanese social insurance premiums are based on (標準報酬月額)']],
      pitfalls: ['Hard-coding a rate instead of storing it with an effective date.',
        'Treating commuting pay the same for tax and for social insurance.',
        'Rounding each line differently from the official rules, so totals drift by a yen.'],
      uses: ['Explaining a payslip to an employee line by line.',
        'Testing a new payroll system against the old one, employee by employee.'],
      interview: [{ q: 'Why does payroll store rates with effective dates?', a: 'Rates change (often in April or with the fiscal year). With dates, each period uses the rule valid then, back pay can be recalculated, and old payslips can be reproduced exactly for audits.' }]
    }
  });
})();
