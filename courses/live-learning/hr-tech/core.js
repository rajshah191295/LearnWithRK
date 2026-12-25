/* Human Resources & HR Tech track: Foundations lessons (level 'core'): the employee lifecycle, how HR tech
 * makes money, and the people-cost terms (headcount, FTE, full cost, turnover).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes are [key, text] pairs and steps find
 * their lines by key (keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Kumo Foods, Aiko Mori ...). Prices are example prices.
 * This file also defines window.THR, the helper kit the other level files of this track reuse
 * (core.js always loads first). CSS: core.css (every class and id prefixed thrtech-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ======================= helper kit (shared by the whole track) ======================= */
  var TONES = 'gray blue green red amber purple';
  var T = window.THR = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return T.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* f('Stock {0} → {1}', 50, 30): one translatable sentence with numbered slots */
    f: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, k) { return String(args[+k + 1]); }); },
    num: function (n) { return Math.round(n).toLocaleString('en-US'); },
    yen: function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    pct: function (x, d) { return (x * 100).toFixed(d === undefined ? 1 : d) + '%'; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="thrtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    fld: function (k, v, cls) { return '<div class="field' + (cls ? ' ' + cls : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; },
    /* rows: [label, value] or [label, value, 'sum'] */
    kv: function (rows) {
      return '<div class="thrtech-kv">' + rows.map(function (r) {
        var c = r[2] ? ' class="thrtech-sum"' : '';
        return '<i' + c + '>' + r[0] + '</i><span' + c + '>' + r[1] + '</span>';
      }).join('') + '</div>';
    },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral thrtech-moral hidden' }); },
    side: function (id, x, y, w) { return I(id, x || 478, y || 34, '', { w: w || 302, cls: 'card gray thrtech-side hidden' }); },
    check: function (ok, name) { if (!ok) throw new Error('hr-tech ' + name + ': data drifted'); },
    /* notes panel from [key, text] pairs; at('k1', 'k2') -> line index (or array) by key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('hr-tech ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* 'a b' or ['a', 'b c'] -> ['a', 'b', 'c'] */
    split: function (on) { return [].concat(on).join(' ').split(/\s+/).filter(Boolean); },
    /* show exactly the ids in `on` among `all` */
    paint: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* add class c to exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    line: function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; },
    /* a line from (x1,y1) to (x2,y2) with a fraction t cut off each end */
    seg: function (x1, y1, x2, y2, t) {
      var dx = x2 - x1, dy = y2 - y1;
      return T.line(Math.round(x1 + dx * t), Math.round(y1 + dy * t), Math.round(x2 - dx * t), Math.round(y2 - dy * t));
    }
  };
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;

  var S = [];

  /* ======================= 1. The employee lifecycle ======================= */
  var A_N = T.notes('hr-lifecycle', [
    ['h1', '# The employee lifecycle'],
    ['d1', 'Every job runs through six stages:'],
    ['d2', 'hire → onboard → develop → pay → retain → leave'],
    ['s0', ''],
    ['h2', '# Each stage creates data'],
    ['l1', '- Hire: job opening, candidates, offer'],
    ['l2', '- Onboard: contract, bank account, IDs, accounts'],
    ['l3', '- Develop: goals, training, reviews'],
    ['l4', '- Pay: salary, hours, tax, social insurance'],
    ['l5', '- Retain: surveys, pay reviews, promotions'],
    ['l6', '- Leave: last day, final pay, access removed'],
    ['s1', ''],
    ['h3', '# One record ties it together'],
    ['r1', '- One employee ID from offer to exit'],
    ['r2', '- Turnover = leavers ÷ average headcount'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'One person, one record, six stages']
  ]);
  /* Kumo Foods, one year */
  var A_START = 400, A_HIRES = 60, A_LEAVERS = 48, A_END = A_START + A_HIRES - A_LEAVERS, A_AVG = (A_START + A_END) / 2;
  var A_TURN = A_LEAVERS / A_AVG;
  T.check(A_END === 412 && A_AVG === 406 && T.pct(A_TURN) === '11.8%', 'hr-lifecycle');
  /* [stage, systems, tone] */
  var A_ST = [['Hire', 'ATS', 'green'], ['Onboard', 'HRIS · onboarding', 'blue'], ['Develop', 'talent · learning', 'purple'],
    ['Pay', 'payroll · attendance', 'amber'], ['Retain', 'surveys · reviews', 'red'], ['Leave', 'Offboarding', 'gray']];
  var A_C = { x: 232, y: 212 }, A_RX = 170, A_RY = 140, A_BW = 136, A_BH = 52;
  var A_PT = A_ST.map(function (s, k) {
    var t = (-90 + 60 * k) * Math.PI / 180;
    return { x: Math.round(A_C.x + A_RX * Math.cos(t)), y: Math.round(A_C.y + A_RY * Math.sin(t)) };
  });
  var A_S = T.ids('thrtech-lc-s', 6), A_W = T.ids('thrtech-lc-w', 6);
  var A_ALL = A_S.concat(['thrtech-lc-rec', 'thrtech-lc-side', 'thrtech-lc-moral']);
  /* what the record shows after each stage: [status, [label, value]] */
  var A_REC = [['Offer accepted', ['Start', '1 Apr']], ['Active', ['Accounts', 'Created']], ['Active', ['Training', '2 courses']],
    ['Active', ['Salary', '¥320,000']], ['Active', ['Survey', '4.2 / 5']], ['Left', ['Access', 'Removed']]];
  /* side text per stage: [heading, line 1, line 2] */
  var A_SIDE = [
    ['Hire · ATS', 'A manager opens a <b>job requisition</b>. The ATS (applicant tracking system) collects the candidates.', 'Aiko gets an <b>offer</b> and accepts. Her candidate record becomes an employee record.'],
    ['Onboard · HRIS', 'Contract, bank account, tax and social insurance details, and her <b>My Number</b> are collected.', 'IT creates her accounts, so she can work on <b>day one</b>.'],
    ['Develop · talent and learning', 'Goals are set, training is assigned, and her manager writes <b>reviews</b>.', 'Skills and ratings are kept for later promotion decisions.'],
    ['Pay · payroll and attendance', 'Every month, attendance hours feed <b>payroll</b>: gross pay, tax, social insurance, net pay.', 'Payroll has no room for error: it must be right on payday.'],
    ['Retain · surveys and reviews', '<b>Engagement surveys</b>, pay reviews and promotions help keep good people.', 'Replacing someone usually costs far more than keeping them.'],
    ['Leave · offboarding', 'Last day, <b>final pay</b>, papers for the next employer, and access removed the same day.', 'Records are kept as long as the law requires, then deleted.']
  ];
  var aRec = function (a, k, cls) {
    var r = A_REC[k];
    a.text('thrtech-lc-rec', '<b>E-1042</b><small>Aiko Mori</small>' + fld('Status', r[0], k === 5 ? 'thrtech-bad' : '') + fld(r[1][0], r[1][1]));
    if (cls) a.add('thrtech-lc-rec', 'thrtech-alert'); else a.rm('thrtech-lc-rec', 'thrtech-alert');
  };
  var aStage = function (a, k) {
    mark(a, A_S, k < 0 ? [] : ['thrtech-lc-s' + k], 'thrtech-on');
    mark(a, A_S, A_S.filter(function (id, j) { return k >= 0 && j > k; }), 'thrtech-dim');
  };
  S.push({
    level: 'core', id: 'hr-lifecycle', title: 'The Employee Lifecycle', pillar: 'Lifecycle', file: 'lifecycle.md',
    tag: 'Every job runs through <b>hire → onboard → develop → pay → retain → leave</b>, and each stage has its own system and data.',
    code: A_N.code,
    html: svg(A_PT.map(function (p, k) { var q = A_PT[(k + 1) % 6]; return wire('thrtech-lc-w' + k, T.seg(p.x, p.y, q.x, q.y, 0.3), {}); }).join('')) +
      A_ST.map(function (s, k) {
        return I('thrtech-lc-s' + k, A_PT[k].x - A_BW / 2, A_PT[k].y - A_BH / 2, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: A_BW, h: A_BH, cls: 'thrtech-node ' + s[2] + ' hidden' });
      }).join('') +
      I('thrtech-lc-rec', A_C.x - 78, A_C.y - 58, '', { w: 156, cls: 'thrtech-emp blue hidden' }) +
      T.side('thrtech-lc-side') +
      T.moral('thrtech-lc-moral', 'One person, one record, six stages'),
    steps: [
      { line: A_N.at('h1', 'd1', 'd2'), say: 'Every job runs through six stages: <b>hire, onboard, develop, pay, retain, leave</b>. HR work and HR software follow this loop.', run: function (a) {
        aStage(a, -1);
        a.text('thrtech-lc-side', hd('Kumo Foods') + li(f('A food maker in Fukuoka with <b>{0}</b> employees.', A_START)) +
          li('Its HR team of six runs this loop for every one of them, every year.'));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side')); wires(a, A_W, A_W);
      }, wait: 3600 },
      { line: A_N.at('h2', 'l1'), say: '<b>Hire</b>: a manager opens a job, candidates apply, one gets an offer. Aiko accepts and gets employee ID E-1042.', run: function (a) {
        aStage(a, 0); aRec(a, 0);
        a.text('thrtech-lc-side', hd(A_SIDE[0][0]) + li(A_SIDE[0][1]) + li(A_SIDE[0][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s0');
      }, wait: 3800 },
      { line: A_N.at('l2'), say: '<b>Onboard</b>: contract, bank account and tax details go into the HRIS, and IT creates her accounts before day one.', run: function (a) {
        aStage(a, 1); aRec(a, 1);
        a.text('thrtech-lc-side', hd(A_SIDE[1][0]) + li(A_SIDE[1][1]) + li(A_SIDE[1][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s1');
      }, wait: 3800 },
      { line: A_N.at('l3'), say: '<b>Develop</b>: goals, training and reviews. This data later decides promotions and pay rises.', run: function (a) {
        aStage(a, 2); aRec(a, 2);
        a.text('thrtech-lc-side', hd(A_SIDE[2][0]) + li(A_SIDE[2][1]) + li(A_SIDE[2][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s2');
      }, wait: 3600 },
      { line: A_N.at('l4'), say: '<b>Pay</b>: every month, hours from attendance flow into payroll. It is the one stage that must be right on payday.', run: function (a) {
        aStage(a, 3); aRec(a, 3);
        a.text('thrtech-lc-side', hd(A_SIDE[3][0]) + li(A_SIDE[3][1]) + li(A_SIDE[3][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s3');
      }, wait: 3800 },
      { line: A_N.at('l5'), say: '<b>Retain</b>: surveys, pay reviews and promotions. Keeping a good person is cheaper than hiring a new one.', run: function (a) {
        aStage(a, 4); aRec(a, 4);
        a.text('thrtech-lc-side', hd(A_SIDE[4][0]) + li(A_SIDE[4][1]) + li(A_SIDE[4][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s4');
      }, wait: 3600 },
      { line: A_N.at('l6'), say: '<b>Leave</b>: final pay, papers for the next employer, and every account closed on the last day.', run: function (a) {
        aStage(a, 5); aRec(a, 5, true);
        a.text('thrtech-lc-side', hd(A_SIDE[5][0]) + li(A_SIDE[5][1]) + li(A_SIDE[5][2]));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
        a.flash('thrtech-lc-s5');
      }, wait: 3800 },
      { line: A_N.at('h3', 'r1', 'r2'), say: f('One employee ID ties every stage together. Over the year Kumo hires {0} and loses {1}: turnover is <b>{2}</b>.', A_HIRES, A_LEAVERS, T.pct(A_TURN)), run: function (a) {
        mark(a, A_S, A_S, 'thrtech-on'); mark(a, A_S, [], 'thrtech-dim');
        a.text('thrtech-lc-rec', '<b>E-1042</b><small>one ID, six stages</small>' + fld('Systems', '6') + fld('Records', '1'));
        a.rm('thrtech-lc-rec', 'thrtech-alert');
        a.text('thrtech-lc-side', hd('Kumo Foods, one year') + kv([['Start of year', num(A_START)], ['Hired', '+' + A_HIRES], ['Left', '−' + A_LEAVERS], ['End of year', num(A_END), 1]]) +
          li(f('Turnover = {0} ÷ average {1} = <b>{2}</b>', A_LEAVERS, A_AVG, T.pct(A_TURN))));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec')); wires(a, A_W, A_W);
      }, wait: 4200 },
      { line: A_N.at('h4', 't1'), say: 'One person, one record, six stages. Every HR system in this track owns <b>one part</b> of this loop.', run: function (a) {
        mark(a, A_S, A_S, 'thrtech-on'); mark(a, A_S, [], 'thrtech-dim');
        a.text('thrtech-lc-rec', '<b>E-1042</b><small>one ID, six stages</small>' + fld('Systems', '6') + fld('Records', '1'));
        a.rm('thrtech-lc-rec', 'thrtech-alert');
        a.text('thrtech-lc-side', hd('Next') + li('Who sells the software for each stage, and how they charge.') + li('What a person really costs, beyond salary.'));
        paint(a, A_ALL, A_S.concat('thrtech-lc-side thrtech-lc-rec thrtech-lc-moral')); wires(a, A_W, A_W);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. How HR tech makes money ======================= */
  var B_N = T.notes('hr-money', [
    ['h1', '# How HR tech makes money'],
    ['d1', 'Buyers: the HR head and the CFO'],
    ['s0', ''],
    ['h2', '# Four ways vendors charge'],
    ['m1', '- Software: per employee per month (PEPM)'],
    ['m2', '- Outsourcing (BPO): per payslip or per process'],
    ['m3', '- Job boards: per posting'],
    ['m4', '- Agencies: success fee, % of first-year pay'],
    ['s1', ''],
    ['h3', '# Why payroll software is sticky'],
    ['k1', '- Switching is risky: pay must never fail'],
    ['k2', '- So contracts run for years, churn is low'],
    ['s2', ''],
    ['h4', '# Read the spend'],
    ['r1', '- Hiring fees often beat software costs'],
    ['s3', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Per employee, per payslip, or per hire']
  ]);
  var B_HC = 400;
  var B_MOD = [['Core HR', 400], ['Payroll', 300], ['Attendance', 200]];
  var B_PEPM = T.sum(B_MOD.map(function (m) { return m[1]; })), B_SUITE = B_PEPM * B_HC * 12;
  var B_SLIP = 1200, B_BPO = B_SLIP * B_HC * 12;
  var B_POSTS = 10, B_POST = 250000, B_BOARDS = B_POSTS * B_POST;
  var B_FEE = 0.35, B_PAY = 5000000, B_AHIRES = 6, B_PERHIRE = B_FEE * B_PAY, B_AGENCY = B_PERHIRE * B_AHIRES;
  var B_TOTAL = B_SUITE + B_BOARDS + B_AGENCY, B_ASHARE = B_AGENCY / B_TOTAL;
  T.check(B_PEPM === 900 && B_SUITE === 4320000 && B_BPO === 5760000 && B_BOARDS === 2500000 && B_PERHIRE === 1750000 &&
    B_AGENCY === 10500000 && B_TOTAL === 17320000 && T.pct(B_ASHARE, 0) === '61%', 'hr-money');
  /* vendor cards: [name, how they charge, tone] */
  var B_V = [['HR software suite', 'subscription · PEPM', 'blue'], ['Payroll outsourcing (BPO)', 'Fee per payslip', 'purple'],
    ['Job boards', 'Fee per posting', 'amber'], ['Recruitment agencies', 'success fee · % of pay', 'red']];
  var B_VY = [34, 118, 202, 286], B_VX = 196, B_VW = 256;
  var B_C = T.ids('thrtech-mn-v', 4), B_W = T.ids('thrtech-mn-w', 4);
  var B_ALL = B_C.concat(['thrtech-mn-buy', 'thrtech-mn-side', 'thrtech-mn-moral']);
  /* vals[k] = yearly figure on card k (or '') */
  var bCards = function (a, vals, on) {
    B_V.forEach(function (v, k) {
      a.text('thrtech-mn-v' + k, hd(v[0]) + '<div class="thrtech-cap">' + v[1] + '</div>' + (vals[k] ? fld('Per year', vals[k]) : ''));
    });
    mark(a, B_C, on === undefined ? [] : ['thrtech-mn-v' + on], 'thrtech-alert');
  };
  var bShow = function (a, n, extra) {
    paint(a, B_ALL, B_C.slice(0, n).concat(['thrtech-mn-buy', 'thrtech-mn-side'], extra || []));
    wires(a, B_W, B_W.slice(0, n));
  };
  S.push({
    level: 'core', id: 'hr-money', title: 'How HR Tech Makes Money', pillar: 'Business', file: 'money.md',
    tag: 'HR tech vendors charge <b>per employee</b>, <b>per payslip</b> or <b>per hire</b>, and the hiring fees are often the biggest line.',
    code: B_N.code,
    html: svg(B_VY.map(function (y, k) { return wire('thrtech-mn-w' + k, T.line(150, 214, B_VX - 4, y + 36), { cls: 'dashed' }); }).join('')) +
      I('thrtech-mn-buy', 20, 172, '<b>Kumo Foods</b><small>' + f('{0} employees', B_HC) + '</small><small>pays ¥</small>', { w: 130, h: 84, cls: 'thrtech-node green hidden' }) +
      B_V.map(function (v, k) { return I('thrtech-mn-v' + k, B_VX, B_VY[k], '', { w: B_VW, cls: 'card thrtech-card ' + v[2] + ' hidden' }); }).join('') +
      T.side('thrtech-mn-side') +
      T.moral('thrtech-mn-moral', 'Per employee, per payslip, or per hire'),
    steps: [
      { line: B_N.at('h1', 'd1'), say: 'Who pays for HR tech? A company like Kumo Foods: the <b>HR head</b> chooses, the <b>CFO</b> signs off the budget.', run: function (a) {
        bCards(a, []);
        a.text('thrtech-mn-side', hd('The buyer') + li(f('Kumo Foods: <b>{0}</b> employees, an HR team of six.', B_HC)) +
          li('It pays vendors at several stages of the lifecycle. Let us follow the money.'));
        bShow(a, 0);
      }, wait: 3400 },
      { line: B_N.at('h2', 'm1'), say: f('An HR suite charges <b>per employee per month</b> (PEPM). Each module adds to the price: here ¥{0} PEPM.', B_PEPM), run: function (a) {
        bCards(a, [], 0);
        a.text('thrtech-mn-side', hd('Price list (example prices)') +
          kv(B_MOD.map(function (m) { return [m[0], yen(m[1]) + ' PEPM']; }).concat([['Total', yen(B_PEPM) + ' PEPM', 1]])) +
          li('More modules, higher price per person.'));
        bShow(a, 1);
      }, wait: 3800 },
      { line: B_N.at('m1'), say: f('{0} × {1} people × 12 months = <b>{2}</b> a year. When Kumo hires, the vendor’s revenue grows too.', yen(B_PEPM), B_HC, yen(B_SUITE)), run: function (a) {
        bCards(a, [yen(B_SUITE)], 0);
        a.text('thrtech-mn-side', hd('Recurring revenue') + li(f('{0} × {1} × 12 = <b>{2}</b>', yen(B_PEPM), B_HC, yen(B_SUITE))) +
          li('Vendors call this <b>ARR</b> (annual recurring revenue). It grows with the customer’s headcount.'));
        bShow(a, 1);
      }, wait: 3800 },
      { line: B_N.at('h3', 'k1', 'k2'), say: 'Payroll software is <b>sticky</b>. Changing it risks a wrong payday, so companies sign for years and rarely leave.', run: function (a) {
        bCards(a, [yen(B_SUITE)], 0);
        a.text('thrtech-mn-side', hd('Why customers stay') + li('A failed payday hurts every employee at once.', 'thrtech-no') +
          li('So moving payroll is a project of months, with parallel runs.') + li('Low churn makes payroll a prized product for vendors.', 'thrtech-yes'));
        bShow(a, 1);
      }, wait: 3800 },
      { line: B_N.at('m2'), say: f('Some companies <b>outsource</b> payroll instead. A BPO firm charges per payslip: {0} × {1} × 12 = {2} a year.', yen(B_SLIP), B_HC, yen(B_BPO)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO)], 1);
        a.text('thrtech-mn-side', hd('Outsourcing (BPO)') + li('BPO = business process outsourcing: the vendor’s staff run the process.') +
          li('You buy people and process, not only software. Kumo does not use it.'));
        bShow(a, 2);
      }, wait: 3800 },
      { line: B_N.at('m3'), say: f('To find candidates, Kumo pays <b>job boards</b> per posting: {0} postings × {1} = {2}.', B_POSTS, yen(B_POST), yen(B_BOARDS)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS)], 2);
        a.text('thrtech-mn-side', hd('Job boards') + li('Pay to advertise, whether or not anyone is hired.') +
          li(f('{0} postings × {1} = <b>{2}</b>', B_POSTS, yen(B_POST), yen(B_BOARDS))));
        bShow(a, 3);
      }, wait: 3600 },
      { line: B_N.at('m4'), say: f('<b>Agencies</b> charge only on success, about {0} of first-year pay in this example: {1} per hire.', T.pct(B_FEE, 0), yen(B_PERHIRE)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS), yen(B_AGENCY)], 3);
        a.text('thrtech-mn-side', hd('Recruitment agencies') + li(f('{0} × {1} = <b>{2}</b> per hire', T.pct(B_FEE, 0), yen(B_PAY), yen(B_PERHIRE))) +
          li(f('{0} hires this year = <b>{1}</b>', B_AHIRES, yen(B_AGENCY))));
        bShow(a, 4);
      }, wait: 3800 },
      { line: B_N.at('h4', 'r1'), say: f('Add up Kumo’s spend: agencies are <b>{0}</b> of it. That is why HR tech also sells referral and direct-hiring tools.', T.pct(B_ASHARE, 0)), run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS), yen(B_AGENCY)], 3);
        a.text('thrtech-mn-side', hd('Kumo’s HR spend this year') +
          kv([['HR suite', yen(B_SUITE)], ['Job boards', yen(B_BOARDS)], ['Agencies', yen(B_AGENCY)], ['Total', yen(B_TOTAL), 1]]) +
          li(f('Agencies = <b>{0}</b> of the total', T.pct(B_ASHARE, 0)), 'thrtech-no'));
        bShow(a, 4);
      }, wait: 4200 },
      { line: B_N.at('h5', 't1'), say: 'Per employee, per payslip, or per hire: knowing <b>how a vendor charges</b> tells you what it wants to grow.', run: function (a) {
        bCards(a, [yen(B_SUITE), yen(B_BPO), yen(B_BOARDS), yen(B_AGENCY)]);
        a.text('thrtech-mn-side', hd('Read a vendor by its price') + li('PEPM: it grows when you grow.') + li('Per payslip: it runs your process.') + li('Per hire: it wins when you hire from outside.'));
        bShow(a, 4, 'thrtech-mn-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. People costs: headcount, FTE, full cost, turnover ======================= */
  var C_N = T.notes('hr-cost', [
    ['h1', '# Counting people'],
    ['c1', 'Headcount: how many people'],
    ['c2', 'FTE: how much work time, in full-time units'],
    ['c3', 'FTE = weekly hours ÷ full-time hours (40)'],
    ['s0', ''],
    ['h2', '# What a person costs'],
    ['p1', '- Salary is only the start'],
    ['p2', '- Plus employer social insurance'],
    ['p3', '- Plus benefits and commuting pay'],
    ['s1', ''],
    ['h3', '# Turnover'],
    ['u1', 'Turnover = leavers ÷ average headcount'],
    ['u2', 'Each leaver costs hiring, training, lost output'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Count heads, FTE and full cost, not just salary']
  ]);
  /* store team: [count, weekly hours] */
  var C_GRP = [[10, 40], [12, 20], [4, 10]], C_FULL = 40;
  var C_HC = T.sum(C_GRP.map(function (g) { return g[0]; }));
  var C_FTE = T.sum(C_GRP.map(function (g) { return g[0] * g[1] / C_FULL; }));
  var C_SAL = 4800000, C_SIR = 0.15, C_SI = C_SAL * C_SIR, C_BEN = 180000, C_COST = C_SAL + C_SI + C_BEN, C_X = C_COST / C_SAL;
  var C_REPL = 1500000, C_TURNCOST = A_LEAVERS * C_REPL;
  T.check(C_HC === 26 && C_FTE === 17 && C_SI === 720000 && C_COST === 5700000 && C_X.toFixed(2) === '1.19' && C_TURNCOST === 72000000, 'hr-cost');
  var C_PEOPLE = [];
  C_GRP.forEach(function (g, gi) { for (var j = 0; j < g[0]; j++) C_PEOPLE.push({ g: gi, j: j, fill: g[1] / C_FULL }); });
  var C_P = T.ids('thrtech-cs-p', C_HC), C_ROWY = [62, 122, 182];
  var C_GL = ['Full-time · 40 h', 'Part-time · 20 h', 'Part-time · 10 h'];
  var C_BS = 13; /* px per person in the count bars */
  var C_MPX = 72; /* px per ¥1M in the cost bar */
  var C_SEG = [['thrtech-cs-c0', C_SAL, 'blue'], ['thrtech-cs-c1', C_SI, 'amber'], ['thrtech-cs-c2', C_BEN, 'purple']];
  var C_FIX = ['thrtech-cs-g0', 'thrtech-cs-g1', 'thrtech-cs-g2', 'thrtech-cs-hcl', 'thrtech-cs-hc', 'thrtech-cs-ftel', 'thrtech-cs-fte',
    'thrtech-cs-c0', 'thrtech-cs-c1', 'thrtech-cs-c2', 'thrtech-cs-cl', 'thrtech-cs-turn', 'thrtech-cs-side', 'thrtech-cs-moral'];
  var C_ALL = C_P.concat(C_FIX);
  var cX = function (k) { var p = C_PEOPLE[k]; return 30 + 34 * p.j; };
  /* fte: show partial fills; segs: how many cost segments */
  var cPeople = function (a, fte) {
    C_PEOPLE.forEach(function (p, k) { a.css('thrtech-cs-p' + k, '--f', fte ? String(p.fill) : '1'); });
  };
  var cBars = function (a, hc, fte) {
    a.css('thrtech-cs-hc', 'width', (hc ? C_HC * C_BS : 0) + 'px');
    a.css('thrtech-cs-fte', 'width', (fte ? C_FTE * C_BS : 0) + 'px');
  };
  var cCost = function (a, n) {
    var x = 30;
    C_SEG.forEach(function (s, k) {
      var w = k < n ? Math.round(s[1] / 1e6 * C_MPX) : 0;
      a.css(s[0], 'left', x + 'px'); a.css(s[0], 'width', w + 'px'); x += w;
    });
  };
  var cBase = function (a, o) {
    cPeople(a, o.fte); cBars(a, o.hc, o.fteBar); cCost(a, o.cost || 0);
    var on = C_P.concat(['thrtech-cs-g0', 'thrtech-cs-g1', 'thrtech-cs-g2', 'thrtech-cs-side']);
    if (o.hc) on.push('thrtech-cs-hcl', 'thrtech-cs-hc');
    if (o.fteBar) on.push('thrtech-cs-ftel', 'thrtech-cs-fte');
    if (o.cost) on.push('thrtech-cs-cl', 'thrtech-cs-c0', 'thrtech-cs-c1', 'thrtech-cs-c2');
    if (o.turn) on.push('thrtech-cs-turn');
    if (o.moral) on.push('thrtech-cs-moral');
    paint(a, C_ALL, on);
  };
  S.push({
    level: 'core', id: 'hr-cost', title: 'Headcount, FTE and the Full Cost of People', pillar: 'Key terms', file: 'people-cost.md',
    tag: 'HR counts <b>heads</b>, budgets count <b>FTE</b>, and a person costs more than their <b>salary</b>.',
    code: C_N.code,
    html: C_GL.map(function (t, k) { return I('thrtech-cs-g' + k, 30, C_ROWY[k] - 22, t, { w: 300, cls: 'thrtech-cap hidden' }); }).join('') +
      C_PEOPLE.map(function (p, k) { return I('thrtech-cs-p' + k, cX(k), C_ROWY[p.g], '<i></i>', { w: 26, h: 30, cls: 'thrtech-dot hidden' }); }).join('') +
      I('thrtech-cs-hcl', 30, 232, 'Headcount', { w: 92, h: 22, cls: 'thrtech-blab hidden' }) +
      I('thrtech-cs-hc', 130, 232, '<span>' + C_HC + '</span>', { w: 0, h: 22, cls: 'thrtech-bar blue hidden' }) +
      I('thrtech-cs-ftel', 30, 262, 'FTE', { w: 92, h: 22, cls: 'thrtech-blab hidden' }) +
      I('thrtech-cs-fte', 130, 262, '<span>' + C_FTE + '</span>', { w: 0, h: 22, cls: 'thrtech-bar green hidden' }) +
      I('thrtech-cs-cl', 30, 300, f('Full yearly cost of one employee: <b>{0}</b>', yen(C_COST)), { w: 430, cls: 'thrtech-cap hidden' }) +
      C_SEG.map(function (s) { return I(s[0], 30, 326, '', { w: 0, h: 30, cls: 'thrtech-bar ' + s[2] + ' hidden' }); }).join('') +
      I('thrtech-cs-turn', 30, 300, '', { w: 430, cls: 'thrtech-tag red hidden' }) +
      T.side('thrtech-cs-side') +
      T.moral('thrtech-cs-moral', 'Count heads, FTE and full cost, not just salary'),
    steps: [
      { line: C_N.at('h1'), say: 'One Kumo Foods store team. HR and finance count it <b>differently</b>, and both are right.', run: function (a) {
        a.text('thrtech-cs-side', hd('A store team') + li('Some people work full-time, some part-time.') + li('Each square is one person; the fill shows their weekly hours.'));
        cBase(a, {});
      }, wait: 3200 },
      { line: C_N.at('c1'), say: f('<b>Headcount</b> counts people: {0}. Each person needs a contract, a payslip and a review.', C_HC), run: function (a) {
        a.text('thrtech-cs-side', hd('Headcount') + kv(C_GRP.map(function (g, k) { return [C_GL[k], String(g[0])]; }).concat([['Headcount', String(C_HC), 1]])));
        cBase(a, { hc: 1 }); a.flash('thrtech-cs-hc');
      }, wait: 3400 },
      { line: C_N.at('c2', 'c3'), say: f('<b>FTE</b> (full-time equivalent) counts work time: 20 hours is 0.5 FTE. The team is <b>{0} FTE</b>.', C_FTE), run: function (a) {
        a.text('thrtech-cs-side', hd('FTE = hours ÷ 40') + kv(C_GRP.map(function (g, k) { return [f('{0} × {1} h ÷ 40', g[0], g[1]), String(g[0] * g[1] / C_FULL)]; }).concat([['FTE', String(C_FTE), 1]])));
        cBase(a, { hc: 1, fte: 1, fteBar: 1 }); a.flash('thrtech-cs-fte');
      }, wait: 3800 },
      { line: C_N.at('c2'), say: f('Both matter: the manager writes <b>{0} reviews</b>, but the budget pays for <b>{1} FTE</b> of work.', C_HC, C_FTE), run: function (a) {
        a.text('thrtech-cs-side', hd('Which number when?') + li(f('Headcount ({0}): contracts, payslips, reviews, desks, licences.', C_HC)) +
          li(f('FTE ({0}): budgets, shift plans, cost per hour of work.', C_FTE)) + li('Always say which one a report uses.', 'thrtech-yes'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1 });
      }, wait: 3800 },
      { line: C_N.at('h2', 'p1'), say: f('Now the money. Ken, a full-time team leader, earns <b>{0}</b> a year. That is only the start.', yen(C_SAL)), run: function (a) {
        a.text('thrtech-cs-side', hd('Ken’s yearly cost') + kv([['Salary', yen(C_SAL)]]));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, cost: 1 }); a.flash('thrtech-cs-c0');
      }, wait: 3400 },
      { line: C_N.at('p2', 'p3'), say: f('The employer also pays social insurance (about {0} here) and benefits. Ken really costs <b>{1}</b>, {2}× his salary.', T.pct(C_SIR, 0), yen(C_COST), C_X.toFixed(2)), run: function (a) {
        a.text('thrtech-cs-side', hd('Ken’s yearly cost') + kv([['Salary', yen(C_SAL)], [f('Employer social insurance ({0})', T.pct(C_SIR, 0)), yen(C_SI)],
          ['Benefits, commuting', yen(C_BEN)], ['Full cost', yen(C_COST), 1]]) +
          li('The rate is an example; real rates depend on the insurer and the year.'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, cost: 3 }); a.flash('thrtech-cs-c1 thrtech-cs-c2');
      }, wait: 4200 },
      { line: C_N.at('h3', 'u1'), say: f('<b>Turnover</b> = leavers ÷ average headcount. For all of Kumo: {0} ÷ {1} = <b>{2}</b> a year.', A_LEAVERS, A_AVG, T.pct(A_TURN)), run: function (a) {
        a.text('thrtech-cs-turn', f('Turnover = {0} ÷ {1} = <b>{2}</b>', A_LEAVERS, A_AVG, T.pct(A_TURN)));
        a.text('thrtech-cs-side', hd('Turnover') + li('Use the <b>average</b> headcount over the period, not the year-end count.') +
          li('Say what counts: do retirements and contract ends count as leavers?'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, turn: 1 });
      }, wait: 3800 },
      { line: C_N.at('u2'), say: f('If each leaver costs about {0} (fees, training, lost output), turnover costs Kumo <b>{1}</b> a year.', yen(C_REPL), yen(C_TURNCOST)), run: function (a) {
        a.text('thrtech-cs-turn', f('{0} leavers × {1} = <b>{2}</b> a year', A_LEAVERS, yen(C_REPL), yen(C_TURNCOST)));
        a.text('thrtech-cs-side', hd('The cost of leaving') + li('Agency or job-board fees for the replacement.') + li('Weeks of training before the new person is up to speed.') +
          li(f('Example: <b>{0}</b> per leaver.', yen(C_REPL)), 'thrtech-no'));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, turn: 1 }); a.flash('thrtech-cs-turn');
      }, wait: 4000 },
      { line: C_N.at('h4', 't1'), say: 'Count <b>heads, FTE and full cost</b>, and you can talk to HR and finance in their own numbers.', run: function (a) {
        a.text('thrtech-cs-side', hd('Three numbers') + li(f('Headcount <b>{0}</b> · FTE <b>{1}</b>', C_HC, C_FTE)) + li(f('Full cost <b>{0}×</b> salary', C_X.toFixed(2))) +
          li(f('Turnover <b>{0}</b>', T.pct(A_TURN))));
        cBase(a, { hc: 1, fte: 1, fteBar: 1, cost: 3, moral: 1 });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hr-lifecycle': {
      facts: [['Employee lifecycle', 'Hire, onboard, develop, pay, retain, leave: the stages every job passes through'],
        ['HRIS', 'HR information system: the system of record for who works here, in which job, under which contract'],
        ['ATS', 'Applicant tracking system: openings, candidates, interviews and offers'],
        ['Offboarding', 'The leaving process: final pay, papers, return of equipment, access removed']],
      pitfalls: ['Treating each stage as a separate project with its own copy of employee data.',
        'Removing system access days after someone leaves instead of on the last day.',
        'Measuring turnover against the year-end headcount instead of the average.'],
      uses: ['Mapping which system owns which stage before buying new HR software.',
        'Designing onboarding so a new hire has a laptop, accounts and a first task on day one.'],
      interview: [{ q: 'Walk me through the employee lifecycle and the data each stage creates.', a: 'Hire (requisition, candidates, offer), onboard (contract, bank, tax, accounts), develop (goals, training, reviews), pay (hours, gross to net), retain (surveys, pay reviews), leave (final pay, access removal). One employee ID should link them all.' }]
    },
    'hr-money': {
      facts: [['PEPM', 'Per employee per month: the usual price unit of HR software'],
        ['ARR', 'Annual recurring revenue: subscription revenue a vendor expects each year'],
        ['BPO', 'Business process outsourcing: a vendor’s staff run your payroll or another process'],
        ['Success fee', 'Agency fee paid only when a candidate is hired, often a share of first-year pay']],
      pitfalls: ['Comparing software prices but ignoring implementation and integration costs.',
        'Forgetting that a PEPM bill grows automatically with headcount.',
        'Looking only at software spend while agency fees are the bigger line.'],
      uses: ['Building a business case: software cost against hours saved and agency fees avoided.',
        'Negotiating a multi-year payroll contract with price caps.'],
      interview: [{ q: 'Why is payroll software considered a sticky product?', a: 'Because switching carries the risk of a wrong payday for every employee, takes months of parallel runs, and touches tax and social insurance. Customers sign long contracts and rarely churn.' }]
    },
    'hr-cost': {
      facts: [['Headcount', 'The number of people employed'],
        ['FTE', 'Full-time equivalent: total hours ÷ full-time hours'],
        ['Full cost of employment', 'Salary plus employer social insurance, benefits and allowances'],
        ['Turnover rate', 'Leavers in a period ÷ average headcount in that period']],
      pitfalls: ['Reporting headcount and FTE in one table without saying which is which.',
        'Budgeting a new hire at salary only, then finding the real cost is far higher.',
        'Mixing voluntary leavers with retirements and contract ends without saying so.'],
      uses: ['Workforce planning: how many FTE a new store needs, and at what full cost.',
        'Board reports on turnover by department and its cost.'],
      interview: [{ q: 'A team has 10 people at 40 h and 8 at 20 h a week. What is its headcount and FTE?', a: 'Headcount 18. FTE = 10 + 8 × 20/40 = 14.' }]
    }
  });
})();
