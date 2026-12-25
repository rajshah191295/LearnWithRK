/* Human Resources & HR Tech track: Advanced lessons (level 'adv'): employee data privacy and access by role,
 * working-time rules coded in the attendance system (Japan's overtime caps), and AI in hiring with a fairness check.
 * Uses the THR helper kit from core.js. Notes are [key, text] pairs found by key.
 * Every step paints its full end state; every number comes from fixed data with checks that throw.
 * People, companies and figures are fictional examples. General education, not legal advice.
 * CSS: advanced.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var T = window.THR, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var S = [];

  /* ======================= 1. Employee data: privacy and access ======================= */
  var A_N = T.notes('hr-access', [
    ['h1', '# Employee data is sensitive'],
    ['d1', '- Personal data: name, address, bank account'],
    ['d2', '- Extra care: health data, My Number'],
    ['s0', ''],
    ['h2', '# Access by role (least privilege)'],
    ['r1', '- Each role sees only the fields its job needs'],
    ['r2', '- Managers see their own team only'],
    ['r3', '- Health results go to health staff, not managers'],
    ['s1', ''],
    ['h3', '# My Number'],
    ['m1', '- Use it only for tax and social insurance filings'],
    ['m2', '- Fewest people, stored apart, every view logged'],
    ['s2', ''],
    ['h4', '# Keep, review, delete'],
    ['k1', '- Review access rights every quarter'],
    ['k2', '- Keep records as long as the law requires, then delete'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Need to know: by role, by field, by date']
  ]);
  var A_F = ['Contact', 'Salary', 'Bank', 'Health', 'My Number'];
  var A_R = ['Colleague', 'Manager', 'HR', 'Payroll', 'Health staff'];
  /* who may see which field (1 = yes) */
  var A_M = [[1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 1, 0, 1], [1, 0, 0, 1, 0]];
  var A_CELLS = A_F.length * A_R.length, A_OPEN = T.sum(A_M.map(function (r) { return T.sum(r); }));
  var A_HR = 6, A_IT = 2, A_PAYROLL = 2, A_BEFORE = A_HR + A_IT, A_EMP = 412;
  T.check(A_CELLS === 25 && A_OPEN === 11 && T.pct(A_OPEN / A_CELLS, 0) === '44%' && A_BEFORE === 8, 'hr-access');
  var A_ALL = ['thrtech-ac-grid', 'thrtech-ac-count', 'thrtech-ac-log', 'thrtech-ac-side', 'thrtech-ac-moral'];
  /* mode: 'blank' | 'flat' | n (rows filled with the target rights); hot: columns to highlight */
  var aGrid = function (a, mode, hot) {
    hot = hot || [];
    var h = '<div class="thrtech-gh"></div>' + A_F.map(function (c, j) { return '<div class="thrtech-gh' + (hot.indexOf(j) >= 0 ? ' thrtech-hot' : '') + '">' + c + '</div>'; }).join('');
    A_R.forEach(function (r, i) {
      h += '<div class="thrtech-gr">' + r + '</div>';
      A_F.forEach(function (c, j) {
        var cls = 'thrtech-cell', t = '·';
        if (mode === 'flat') { cls += ' thrtech-open'; t = '✓'; }
        else if (typeof mode === 'number' && i < mode) { cls += A_M[i][j] ? ' thrtech-ok' : ' thrtech-ng'; t = A_M[i][j] ? '✓' : '✗'; }
        if (hot.indexOf(j) >= 0) cls += ' thrtech-hotc';
        h += '<div class="' + cls + '">' + t + '</div>';
      });
    });
    a.text('thrtech-ac-grid', h);
  };
  var aShow = function (a, side, extra) { a.text('thrtech-ac-side', side); paint(a, A_ALL, ['thrtech-ac-grid', 'thrtech-ac-side'].concat(extra || [])); };
  S.push({
    level: 'adv', id: 'hr-access', title: 'Employee Data: Privacy and Access', pillar: 'Privacy', file: 'access.md',
    tag: 'HR systems hold some of the most sensitive data a company has: give each role <b>only the fields its job needs</b>, and log the rest.',
    code: A_N.code,
    html: I('thrtech-ac-grid', 14, 26, '', { w: 452, cls: 'thrtech-grid thrtech-acgrid hidden' }) +
      I('thrtech-ac-count', 14, 252, '', { w: 452, cls: 'thrtech-tag gray hidden' }) +
      I('thrtech-ac-log', 14, 292, '', { w: 452, cls: 'card gray thrtech-card thrtech-log hidden' }) +
      T.side('thrtech-ac-side') +
      T.moral('thrtech-ac-moral', 'Need to know: by role, by field, by date'),
    steps: [
      { line: A_N.at('h1', 'd1'), say: f('Kumo Foods’ HRIS holds <b>{0}</b> employee records. Who should see which part of them?', A_EMP), run: function (a) {
        aGrid(a, 'blank');
        aShow(a, hd('What an HR record holds') + li('Name, address, phone: needed by many people.') + li('Salary and bank account: needed by few.') +
          li('Rows are roles, columns are kinds of data. We will fill in each cell.'));
      }, wait: 3600 },
      { line: A_N.at('d2'), say: 'Two kinds of data need <b>extra care</b>: health information and the My Number, Japan’s personal number for tax and social security.', run: function (a) {
        aGrid(a, 'blank', [3, 4]);
        aShow(a, hd('Data that needs extra care') + li('<b>Health data</b> (check-up results, illness) is “special care-required” personal information under Japan’s privacy law.') +
          li('<b>My Number</b> has its own law that limits what it may be used for.'));
      }, wait: 4000 },
      { line: A_N.at('h2'), say: f('The old way: one “HR” role that sees everything. {0} HR staff and {1} IT admins could open every field, even My Number.', A_HR, A_IT), run: function (a) {
        aGrid(a, 'flat');
        a.text('thrtech-ac-count', f('Open: <b>{0} of {0}</b> cells', A_CELLS));
        a.rm('thrtech-ac-count', T.TONES); a.add('thrtech-ac-count', 'red');
        aShow(a, hd('One role for everything') + li(f('<b>{0}</b> people can see every employee’s My Number.', A_BEFORE), 'thrtech-no') +
          li('One stolen password exposes the whole company.'), 'thrtech-ac-count');
      }, wait: 4000 },
      { line: A_N.at('r1', 'r2'), say: '<b>Least privilege</b>: start from nothing and add what each job needs. A colleague sees contact details; a manager also sees salaries, of their own team only.', run: function (a) {
        aGrid(a, 2);
        aShow(a, hd('Roles, not people') + li('Colleague: the company directory only.') + li('Manager: salary of <b>their own team</b>, for pay reviews.') +
          li('This is a row-level rule: the same field, but only some employees.'));
      }, wait: 4200 },
      { line: A_N.at('r1'), say: 'HR sees contact and salary for its decisions. <b>Payroll</b> also needs the bank account and the My Number, to pay people and file returns.', run: function (a) {
        aGrid(a, 4);
        aShow(a, hd('HR and payroll') + li('HR: contact and salary, for hiring, transfers and reviews.') +
          li('Payroll: bank account to pay, My Number for tax and social insurance filings.') + li('Neither needs health results.', 'thrtech-yes'));
      }, wait: 4000 },
      { line: A_N.at('r3'), say: f('Health check results go to <b>health staff</b> only. Now {0} of {1} cells are open ({2}), each for a reason.', A_OPEN, A_CELLS, T.pct(A_OPEN / A_CELLS, 0)), run: function (a) {
        aGrid(a, 5);
        a.text('thrtech-ac-count', f('Open: <b>{0} of {1}</b> cells ({2})', A_OPEN, A_CELLS, T.pct(A_OPEN / A_CELLS, 0)));
        a.rm('thrtech-ac-count', T.TONES); a.add('thrtech-ac-count', 'green');
        aShow(a, hd('Health data') + li('A manager learns that someone needs lighter work, not the diagnosis.') +
          li('Every open cell can be explained by a task.', 'thrtech-yes'), 'thrtech-ac-count');
      }, wait: 4000 },
      { line: A_N.at('h3', 'm1', 'm2'), say: f('My Number: now only <b>{0} payroll staff</b> can open it, down from {1}. It is stored apart, shown masked, and used only for filings.', A_PAYROLL, A_BEFORE), run: function (a) {
        aGrid(a, 5, [4]);
        a.text('thrtech-ac-count', f('People who can see My Number: {0} → <b>{1}</b>', A_BEFORE, A_PAYROLL));
        a.rm('thrtech-ac-count', T.TONES); a.add('thrtech-ac-count', 'green');
        aShow(a, hd('My Number rules') + li('Collect it only for tax and social insurance procedures.') + li('Keep it in a separate, encrypted store; show it masked.') +
          li('Delete it when it is no longer needed for those procedures.'), 'thrtech-ac-count');
      }, wait: 4200 },
      { line: A_N.at('h4', 'k1', 'k2'), say: 'Every view of sensitive data is <b>logged</b>. Access rights are reviewed each quarter, and records are deleted when the legal keeping period ends.', run: function (a) {
        aGrid(a, 5);
        a.text('thrtech-ac-log', hd('Access log') + fld('10:12 · payroll · E-1042', 'My Number viewed') + fld('10:15 · manager · E-0877', 'Salary, own team') +
          fld('10:31 · HR · E-1042', 'Health: denied', 'thrtech-bad'));
        aShow(a, hd('Keep it clean over time') + li('Quarterly review: does each person still need their role?') + li('A leaver’s access ends on the last day.') +
          li('Old records are deleted on schedule, not kept “just in case”.'), 'thrtech-ac-log');
      }, wait: 4200 },
      { line: A_N.at('h5', 't1'), say: 'Need to know: <b>by role, by field, by date</b>. Good HR software makes this the default, not an extra.', run: function (a) {
        aGrid(a, 5);
        aShow(a, hd('Design check') + li('Is every open cell tied to a task?') + li('Is every view of sensitive data logged?') + li('Is there a date when each record is deleted?'), 'thrtech-ac-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Working-time rules in the attendance system ======================= */
  var B_N = T.notes('overtime-rules', [
    ['h1', '# Working time rules (Japan)'],
    ['d1', 'Legal hours: 8 h a day, 40 h a week'],
    ['d2', 'Overtime needs a labour-management agreement (36 agreement)'],
    ['s0', ''],
    ['h2', '# Caps on overtime'],
    ['c1', '- Normal cap: 45 h a month, 360 h a year'],
    ['c2', '- Special clause: over 45 h in at most 6 months a year'],
    ['c3', '- Always under 100 h in a month (with holiday work)'],
    ['c4', '- Average of any 2–6 months: 80 h or less'],
    ['c5', '- Yearly overtime: 720 h or less'],
    ['s1', ''],
    ['h3', '# Premium pay'],
    ['p1', '- Overtime × 1.25; over 60 h in a month × 1.5'],
    ['s2', ''],
    ['h4', '# What the system does'],
    ['a1', '- Checks every rolling window, every day'],
    ['a2', '- Warns before the breach, not after'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Code the rules, warn before the breach']
  ]);
  /* Ken's overtime hours (including holiday work), January to June */
  var B_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], B_H = [40, 58, 72, 86, 82, 44];
  var B_PX = 2.4, B_BASE = 330, B_X0 = 70, B_DX = 64, B_BW = 44;
  var bY = function (h) { return Math.round(B_BASE - h * B_PX); };
  var avg = function (from, to) { var s = B_H.slice(from, to + 1); return T.sum(s) / s.length; };
  var B_OVER45 = B_H.filter(function (h) { return h > 45; }).length, B_YTD = T.sum(B_H);
  var B_NEED = 80 * 2 - B_H[3];
  var B_RATE = 2500, B_OT60 = 60 * B_RATE * 1.25, B_OTX = (B_H[3] - 60) * B_RATE * 1.5, B_APR = B_OT60 + B_OTX;
  T.check(avg(2, 3) === 79 && avg(1, 3) === 72 && avg(0, 3) === 64 && avg(3, 4) === 84 && avg(2, 4) === 80 && B_NEED === 74 &&
    B_OVER45 === 4 && B_YTD === 382 && Math.max.apply(null, B_H) < 100 && B_OT60 === 187500 && B_OTX === 97500 && B_APR === 285000, 'overtime-rules');
  var B_B = T.ids('thrtech-ot-b', 6), B_M = T.ids('thrtech-ot-m', 6), B_L = ['thrtech-ot-l45', 'thrtech-ot-l80', 'thrtech-ot-l100'];
  var B_ALL = B_B.concat(B_M, B_L, ['thrtech-ot-axis', 'thrtech-ot-cap', 'thrtech-ot-avg', 'thrtech-ot-side', 'thrtech-ot-moral']);
  /* n bars shown; tones: per bar 'blue' | 'amber' | 'red' */
  var bBars = function (a, n, tones) {
    B_H.forEach(function (h, k) {
      var on = k < n;
      a.css('thrtech-ot-b' + k, 'top', (on ? bY(h) : B_BASE) + 'px');
      a.css('thrtech-ot-b' + k, 'height', (on ? B_BASE - bY(h) : 0) + 'px');
      T.tone(a, 'thrtech-ot-b' + k, (tones && tones[k]) || (h > 45 ? 'amber' : 'blue'));
    });
  };
  var bShow = function (a, n, lines, side, extra) {
    a.text('thrtech-ot-side', side);
    paint(a, B_ALL, B_B.slice(0, n).concat(B_M, lines.map(function (k) { return B_L[k]; }), ['thrtech-ot-axis', 'thrtech-ot-cap', 'thrtech-ot-side'], extra || []));
  };
  S.push({
    level: 'adv', id: 'overtime-rules', title: 'Working-Time Rules in the Attendance System', pillar: 'Compliance', file: 'overtime.md',
    tag: 'Japan caps overtime by the month, the year and <b>rolling averages</b>; a good attendance system checks every window and warns before a breach.',
    code: B_N.code,
    html: I('thrtech-ot-cap', 20, 22, 'Ken · overtime hours per month', { w: 440, cls: 'thrtech-cap hidden' }) +
      I('thrtech-ot-axis', 40, B_BASE, '', { w: 420, h: 2, cls: 'thrtech-axis hidden' }) +
      B_H.map(function (h, k) {
        return I('thrtech-ot-b' + k, B_X0 + B_DX * k, B_BASE, '<span>' + h + '</span>', { w: B_BW, h: 0, cls: 'thrtech-bar thrtech-vbar blue hidden' }) +
          I('thrtech-ot-m' + k, B_X0 + B_DX * k - 6, B_BASE + 6, B_MON[k], { w: B_BW + 12, cls: 'thrtech-cap thrtech-mid hidden' });
      }).join('') +
      I('thrtech-ot-l45', 40, bY(45), '<span>45 h</span>', { w: 420, h: 2, cls: 'thrtech-hline amber hidden' }) +
      I('thrtech-ot-l80', 40, bY(80), '<span>80 h</span>', { w: 420, h: 2, cls: 'thrtech-hline red hidden' }) +
      I('thrtech-ot-l100', 40, bY(100), '<span>100 h</span>', { w: 420, h: 2, cls: 'thrtech-hline red hidden' }) +
      I('thrtech-ot-avg', 160, 358, '', { w: 300, cls: 'thrtech-tag red hidden' }) +
      T.side('thrtech-ot-side') +
      T.moral('thrtech-ot-moral', 'Code the rules, warn before the breach'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: 'The attendance system records every clock-in and clock-out. Work beyond the legal <b>8 hours a day, 40 a week</b> is overtime.', run: function (a) {
        bBars(a, 1);
        bShow(a, 1, [], hd('Ken, store team leader') + li(f('January: <b>{0} h</b> of overtime.', B_H[0])) +
          li('Each bar is one month of overtime, holiday work included.'));
      }, wait: 3600 },
      { line: B_N.at('d2', 'h2', 'c1'), say: 'Overtime is only allowed under a <b>36 agreement</b> with the workers. Its normal cap is 45 h a month and 360 h a year.', run: function (a) {
        bBars(a, 3);
        bShow(a, 3, [0], hd('The 36 agreement') + li('Named after Article 36 of the Labor Standards Act.') +
          li('Normal cap: <b>45 h</b> a month, <b>360 h</b> a year.') + li(f('February {0} h and March {1} h are above 45 h.', B_H[1], B_H[2]), 'thrtech-no'));
      }, wait: 4000 },
      { line: B_N.at('c2', 'c3'), say: f('A <b>special clause</b> allows more in busy months, at most 6 a year, but never 100 h or more in one month. April: {0} h.', B_H[3]), run: function (a) {
        bBars(a, 4);
        bShow(a, 4, [0, 2], hd('Special clause') + kv([['Months over 45 h', f('{0} of 6 allowed', 3)], ['Highest month', f('{0} h (limit: under 100)', B_H[3])]]) +
          li('Both limits count holiday work too.'));
      }, wait: 4000 },
      { line: B_N.at('c4'), say: f('The hardest rule: the <b>average</b> of any 2 to 6 months must stay at 80 h or less. At the end of April every window passes; March–April is {0} h.', avg(2, 3)), run: function (a) {
        bBars(a, 4);
        a.text('thrtech-ot-avg', f('May must stay at <b>{0} h</b> or less', B_NEED));
        a.rm('thrtech-ot-avg', T.TONES); a.add('thrtech-ot-avg', 'amber');
        bShow(a, 4, [0, 1, 2], hd('Rolling averages, end of April') +
          kv([['Mar–Apr', f('{0} h ✓', avg(2, 3))], ['Feb–Apr', f('{0} h ✓', avg(1, 3))], ['Jan–Apr', f('{0} h ✓', avg(0, 3))]]) +
          li(f('Forecast: 80 × 2 − {0} = <b>{1} h</b> left for May.', B_H[3], B_NEED), 'thrtech-yes'), 'thrtech-ot-avg');
      }, wait: 4400 },
      { line: B_N.at('c4'), say: f('Nobody acted on the warning. May is {0} h, so April–May averages <b>{1} h</b>: a breach of the law, even though no single month reached 100 h.', B_H[4], avg(3, 4)), run: function (a) {
        bBars(a, 5, [null, null, null, 'red', 'red']);
        a.text('thrtech-ot-avg', f('Apr–May average: <b>{0} h</b> &gt; 80 h', avg(3, 4)));
        a.rm('thrtech-ot-avg', T.TONES); a.add('thrtech-ot-avg', 'red');
        bShow(a, 5, [0, 1, 2], hd('Breach') + kv([['Apr–May', f('{0} h ✗', avg(3, 4))], ['Mar–May', f('{0} h ✓', avg(2, 4))]]) +
          li('Exactly 80 h passes: the limit is “80 h or less”.') + li('One bad window is enough. The system must check all of them.', 'thrtech-no'), 'thrtech-ot-avg');
      }, wait: 4400 },
      { line: B_N.at('c2', 'c5'), say: f('June drops to {0} h. Over six months Ken has {1} h, below the 720 h yearly limit, and {2} months over 45 h out of 6 allowed.', B_H[5], B_YTD, B_OVER45), run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0, 1, 2], hd('Year to date') + kv([['Overtime Jan–Jun', f('{0} h', B_YTD)], ['Yearly limit', '720 h'], ['Months over 45 h', f('{0} of 6', B_OVER45)]]) +
          li('Only 2 more months over 45 h are left for the rest of the year.'));
      }, wait: 4000 },
      { line: B_N.at('h3', 'p1'), say: f('Pay changes too: overtime beyond <b>60 h</b> in a month is paid at 1.5 instead of 1.25. Ken’s April overtime: <b>{0}</b>.', yen(B_APR)), run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0], hd(f('April pay · hourly rate {0}', yen(B_RATE))) +
          kv([['60 h × 1.25', yen(B_OT60)], [f('{0} h × 1.5', B_H[3] - 60), yen(B_OTX)], ['Overtime pay', yen(B_APR), 1]]) +
          li('This rule now applies to companies of every size.'));
      }, wait: 4200 },
      { line: B_N.at('h4', 'a1', 'a2'), say: 'So the system checks <b>every rolling window every day</b>, warns the manager while there is still time, and blocks extra shifts that would break a rule.', run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0, 1, 2], hd('Good attendance software') + li('Daily check of every 2–6 month window, with a forecast.') +
          li('Alerts to the manager and HR before the limit, not after.') + li('Over 80 h in a month, the worker can ask for a doctor’s interview.'));
      }, wait: 4200 },
      { line: B_N.at('h5', 't1'), say: 'Code the rules, check every window, and <b>warn before the breach</b>. A report that finds it next month is too late.', run: function (a) {
        bBars(a, 6, [null, null, null, 'red', 'red']);
        bShow(a, 6, [0, 1, 2], hd('Five limits to code') + li('45 h / 360 h normal caps') + li('Over 45 h in at most 6 months') + li('Under 100 h a month · 80 h average · 720 h a year'), 'thrtech-ot-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. AI in hiring, with guardrails ======================= */
  var C_N = T.notes('ai-hiring', [
    ['h1', '# AI in HR'],
    ['u1', '- Screening, scheduling, attrition risk, helpdesk'],
    ['u2', '- Higher risk when it decides about a person'],
    ['s0', ''],
    ['h2', '# Check the outcomes'],
    ['o1', '- Selection rate per group'],
    ['o2', '- Impact ratio = lower rate ÷ higher rate'],
    ['o3', '- Under 0.8 (four-fifths rule): investigate'],
    ['s1', ''],
    ['h3', '# Find and fix the cause'],
    ['f1', '- Proxy features learned from past hires'],
    ['f2', '- Remove them, retrain, test again'],
    ['s2', ''],
    ['h4', '# Guardrails'],
    ['g1', '- The model ranks, a person decides'],
    ['g2', '- Tell candidates; explain; allow review'],
    ['g3', '- EU AI Act: hiring AI is high-risk'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Test outcomes by group, keep a person in charge']
  ]);
  /* [group, applicants, passed before fix, passed after fix] */
  var C_G = [['Group A', 360, 108, 96], ['Group B', 240, 42, 54]];
  var C_APPS = C_G[0][1] + C_G[1][1], C_PASS = C_G[0][2] + C_G[1][2], C_PASS2 = C_G[0][3] + C_G[1][3];
  var C_R1 = C_G.map(function (g) { return g[2] / g[1]; }), C_R2 = C_G.map(function (g) { return g[3] / g[1]; });
  var C_IR1 = C_R1[1] / C_R1[0], C_IR2 = C_R2[1] / C_R2[0];
  T.check(C_APPS === 600 && C_PASS === 150 && C_PASS2 === 150 && T.pct(C_R1[0]) === '30.0%' && T.pct(C_R1[1]) === '17.5%' &&
    T.pct(C_R2[0]) === '26.7%' && T.pct(C_R2[1]) === '22.5%' && C_IR1.toFixed(2) === '0.58' && C_IR2.toFixed(2) === '0.84', 'ai-hiring');
  var C_U = [['CV screening', 'red'], ['Interview scheduling', 'green'], ['Attrition risk', 'amber'], ['HR helpdesk bot', 'blue']];
  /* features: [name, proxy?] */
  var C_FT = [['Food safety certificate', 0], ['Shift availability', 0], ['Years since graduation', 1], ['Career gap over 1 year', 1], ['Same school as past hires', 1]];
  var C_PX = 600; /* px per 100% selection rate */
  var C_UI = T.ids('thrtech-ai-u', 4), C_P = T.ids('thrtech-ai-p', 3), C_W = T.ids('thrtech-ai-w', 2);
  var C_BL = T.ids('thrtech-ai-bl', 2), C_BB = T.ids('thrtech-ai-b', 2);
  var C_ALL = C_UI.concat(C_P, C_BL, C_BB, ['thrtech-ai-ratio', 'thrtech-ai-feat', 'thrtech-ai-side', 'thrtech-ai-moral']);
  var cBars = function (a, rates) {
    C_G.forEach(function (g, k) {
      a.css('thrtech-ai-b' + k, 'width', (rates ? Math.round(rates[k] * C_PX) : 0) + 'px');
      a.text('thrtech-ai-b' + k, '<span>' + (rates ? T.pct(rates[k]) : '') + '</span>');
    });
  };
  var cRatio = function (a, ir) {
    a.text('thrtech-ai-ratio', f('Impact ratio <b>{0}</b>', ir.toFixed(2)));
    T.tone(a, 'thrtech-ai-ratio', ir < 0.8 ? 'red' : 'green');
  };
  var cFeat = function (a, mode) {
    a.text('thrtech-ai-feat', hd('What the model weighs') + '<div class="thrtech-feats">' + C_FT.map(function (ft) {
      var c = 'chip ' + (ft[1] && mode ? (mode === 'cut' ? 'gray thrtech-cut' : 'red') : 'blue');
      return '<span class="' + c + '">' + ft[0] + '</span>';
    }).join('') + '</div>');
  };
  var cShow = function (a, o) {
    mark(a, C_UI, o.use ? ['thrtech-ai-u0'] : [], 'thrtech-on');
    a.text('thrtech-ai-side', o.side);
    var on = C_UI.concat('thrtech-ai-side');
    if (o.pipe) on = on.concat(C_P);
    if (o.rates) on = on.concat(C_BL, C_BB);
    if (o.ratio) on.push('thrtech-ai-ratio');
    if (o.feat) on.push('thrtech-ai-feat');
    if (o.moral) on.push('thrtech-ai-moral');
    paint(a, C_ALL, on); wires(a, C_W, o.pipe ? C_W : []);
    cBars(a, o.rates);
  };
  S.push({
    level: 'adv', id: 'ai-hiring', title: 'AI in Hiring: Screening With Guardrails', pillar: 'AI', file: 'ai-hiring.md',
    tag: 'AI can sort 600 CVs in seconds, but it can also copy old bias: <b>test outcomes by group</b> and keep a person making the decision.',
    code: C_N.code,
    html: svg(wire('thrtech-ai-w0', T.line(144, 121, 166, 121), {}) + wire('thrtech-ai-w1', T.line(300, 121, 322, 121), {})) +
      C_U.map(function (u, k) { return I('thrtech-ai-u' + k, 14 + 114 * k, 22, '<b>' + u[0] + '</b>', { w: 106, h: 50, cls: 'thrtech-node ' + u[1] + ' hidden' }); }).join('') +
      I('thrtech-ai-p0', 14, 96, '<b>Applicants</b><small>' + num(C_APPS) + ' CVs</small>', { w: 130, h: 50, cls: 'thrtech-node gray hidden' }) +
      I('thrtech-ai-p1', 170, 96, '<b>Screening model</b><small>score 0–100</small>', { w: 130, h: 50, cls: 'thrtech-node purple hidden' }) +
      I('thrtech-ai-p2', 326, 96, '<b>Recruiter</b><small>' + f('top {0} reviewed', C_PASS) + '</small>', { w: 130, h: 50, cls: 'thrtech-node green hidden' }) +
      C_G.map(function (g, k) {
        return I('thrtech-ai-bl' + k, 14, 172 + 44 * k, f('{0} · {1}', g[0], g[1]), { w: 108, h: 34, cls: 'thrtech-blab hidden' }) +
          I('thrtech-ai-b' + k, 130, 172 + 44 * k, '', { w: 0, h: 34, cls: 'thrtech-bar ' + (k ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('thrtech-ai-ratio', 326, 196, '', { w: 140, cls: 'thrtech-tag red hidden' }) +
      I('thrtech-ai-feat', 14, 264, '', { w: 452, cls: 'card gray thrtech-card hidden' }) +
      T.side('thrtech-ai-side') +
      T.moral('thrtech-ai-moral', 'Test outcomes by group, keep a person in charge'),
    steps: [
      { line: C_N.at('h1', 'u1', 'u2'), say: 'AI is now in many HR tools. The risk depends on what it does: a helpdesk answer is low risk, a <b>decision about a person</b> is high.', run: function (a) {
        cShow(a, { side: hd('Four common uses') + li('<b>Screening</b>: ranks applicants. Decides who gets a chance.', 'thrtech-no') +
          li('<b>Attrition risk</b>: flags who may leave. Sensitive.') + li('<b>Scheduling</b> and <b>helpdesk</b>: save time, lower risk.', 'thrtech-yes') });
      }, wait: 4000 },
      { line: C_N.at('u1'), say: f('Kumo Foods buys a screening model. It scores <b>{0}</b> CVs, and the top {1} go to a recruiter.', num(C_APPS), C_PASS), run: function (a) {
        cShow(a, { use: 1, pipe: 1, side: hd('The screening pipeline') + li('The vendor trained the model on CVs of past hires.') +
          li('It saves the recruiter days of reading.') + li('But are its picks fair?') });
      }, wait: 3800 },
      { line: C_N.at('h2', 'o1'), say: f('Check the <b>outcomes</b>. Group A passes at {0}, group B at only {1}. The model never saw the group, yet the gap is large.', T.pct(C_R1[0]), T.pct(C_R1[1])), run: function (a) {
        cShow(a, { use: 1, pipe: 1, rates: C_R1, side: hd('Selection rate = passed ÷ applied') +
          kv(C_G.map(function (g, k) { return [g[0], f('{0} ÷ {1} = {2}', g[2], g[1], T.pct(C_R1[k]))]; })) +
          li('Groups such as gender or age band are collected separately, only to monitor fairness.') });
      }, wait: 4200 },
      { line: C_N.at('o2', 'o3'), say: f('Impact ratio = {0} ÷ {1} = <b>{2}</b>. Under 0.8, the “four-fifths rule” from US hiring guidance says: investigate.', T.pct(C_R1[1]), T.pct(C_R1[0]), C_IR1.toFixed(2)), run: function (a) {
        cRatio(a, C_IR1);
        cShow(a, { use: 1, pipe: 1, rates: C_R1, ratio: 1, side: hd('Impact ratio') + li(f('{0} ÷ {1} = <b>{2}</b>', T.pct(C_R1[1]), T.pct(C_R1[0]), C_IR1.toFixed(2)), 'thrtech-no') +
          li('Below 0.8 is a red flag, not proof of bias.') + li('It means: stop and find out why.') });
      }, wait: 4200 },
      { line: C_N.at('h3', 'f1'), say: 'The cause: the model learned from past hires and picked up <b>proxy features</b>, such as years since graduation or career gaps, that track the group.', run: function (a) {
        cRatio(a, C_IR1); cFeat(a, 'proxy');
        cShow(a, { use: 1, pipe: 1, rates: C_R1, ratio: 1, feat: 1, side: hd('Proxy features') + li('They look neutral, but follow age, family care or background.') +
          li('Past hiring patterns become future rules.', 'thrtech-no') });
      }, wait: 4200 },
      { line: C_N.at('f2'), say: f('Remove the proxies, retrain and test again: {0} and {1}, ratio <b>{2}</b>. Still {3} pass, chosen on job-related skills.', T.pct(C_R2[0]), T.pct(C_R2[1]), C_IR2.toFixed(2), C_PASS2), run: function (a) {
        cRatio(a, C_IR2); cFeat(a, 'cut');
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, feat: 1, side: hd('After the fix') +
          kv(C_G.map(function (g, k) { return [g[0], f('{0} ÷ {1} = {2}', g[3], g[1], T.pct(C_R2[k]))]; })) +
          li(f('Impact ratio <b>{0}</b>, above 0.8.', C_IR2.toFixed(2)), 'thrtech-yes') });
      }, wait: 4200 },
      { line: C_N.at('h4', 'g1', 'g2'), say: 'Guardrails: the model <b>ranks</b>, a recruiter <b>decides</b>. Candidates are told AI is used, can get the main reasons, and can ask for a human review.', run: function (a) {
        cRatio(a, C_IR2); cFeat(a, 'cut');
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, side: hd('Keep a person in charge') + li('Recruiters also read a sample of low-scored CVs.') +
          li('Every rejection has a reason a person can explain.') + li('Fairness is re-tested every month: data drifts.', 'thrtech-yes') });
      }, wait: 4200 },
      { line: C_N.at('g3'), say: 'The law is catching up. The <b>EU AI Act</b> treats AI for hiring and managing workers as high-risk. In Japan, privacy law covers the data, and government AI guidelines ask for fairness.', run: function (a) {
        cRatio(a, C_IR2);
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, side: hd('Rules and contracts') + li('EU AI Act: hiring AI is “high-risk”, with duties on testing, records and human oversight.') +
          li('Japan: the privacy law applies to candidate data; the AI Guidelines for Business ask for fairness and transparency.') +
          li('Contract: the vendor must share test results and allow audits.') });
      }, wait: 4400 },
      { line: C_N.at('h5', 't1'), say: 'Test outcomes <b>by group</b>, remove proxies, and keep a person in charge of every decision about a person.', run: function (a) {
        cRatio(a, C_IR2);
        cShow(a, { use: 1, pipe: 1, rates: C_R2, ratio: 1, moral: 1, side: hd('Before you switch AI on') + li('What decision does it touch?') + li('How will you test fairness, and how often?') + li('Who can overrule it?') });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hr-access': {
      facts: [['Least privilege', 'Each role gets only the access its tasks need, nothing by default'],
        ['Role-based access (RBAC)', 'Rights are given to roles (manager, payroll), and people get roles'],
        ['Special care-required personal information', 'Japan’s term (要配慮個人情報) for data such as health and medical history that needs extra protection'],
        ['My Number', 'Japan’s 12-digit personal number; employers collect it only for tax and social insurance procedures']],
      pitfalls: ['One “HR admin” role for the whole HR team, so everyone sees everything.',
        'Sending health check results to line managers.',
        'Keeping copies of My Number cards in a shared folder or in email.'],
      uses: ['Designing roles when a new HRIS goes live.',
        'Quarterly access reviews that audit and security teams ask for.'],
      interview: [{ q: 'A manager asks to see the health check results of her team. What do you do?', a: 'Refuse the raw results. Health staff see them and tell the manager only what work arrangements are needed, such as lighter duties. Health data needs extra care and is shared on a need-to-know basis.' }]
    },
    'overtime-rules': {
      facts: [['36 agreement (36協定)', 'Labour-management agreement under Article 36 of the Labor Standards Act; needed before any overtime'],
        ['Normal caps', '45 h a month and 360 h a year'],
        ['Special clause caps', 'Under 100 h in a month and 80 h or less on average over 2–6 months (both with holiday work); 720 h a year; over 45 h in at most 6 months'],
        ['Overtime premium', 'At least 25%; at least 50% for overtime beyond 60 h in a month']],
      pitfalls: ['Checking only single months and missing the 2–6 month averages.',
        'Leaving holiday work out of the 100 h and 80 h checks.',
        'Reports that find breaches a month later instead of forecasts that prevent them.'],
      uses: ['Configuring alerts and shift blocks in attendance software.',
        'Monthly working-time reports to managers and the health committee.'],
      interview: [{ q: 'March 72 h, April 86 h. How much overtime can May have?', a: 'At most 74 h, so the April–May average stays at 80 h or less (80 × 2 − 86). The system should warn the manager at the end of April.' }]
    },
    'ai-hiring': {
      facts: [['Selection rate', 'Candidates who pass ÷ candidates who applied, per group'],
        ['Impact ratio', 'The lower group’s selection rate ÷ the higher group’s'],
        ['Four-fifths rule', 'US hiring guidance: an impact ratio under 0.8 is a sign of possible adverse impact'],
        ['Proxy feature', 'A neutral-looking input that closely tracks a protected characteristic']],
      pitfalls: ['Assuming a model is fair because it never sees gender or age.',
        'Testing fairness once at launch and never again.',
        'Letting the model reject candidates with no person reviewing.'],
      uses: ['Vendor due diligence before buying a screening tool.',
        'Monthly fairness reports for HR and the legal team.'],
      interview: [{ q: 'Group A passes at 30%, group B at 17.5%. What do you conclude?', a: 'The impact ratio is 0.58, below the 0.8 four-fifths guide. That is not proof of bias, but it must be investigated: look for proxy features, check the training data, fix and re-test before using the model.' }]
    }
  });
})();
