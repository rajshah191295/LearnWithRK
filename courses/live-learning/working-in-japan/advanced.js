/* Working in Japan as an Engineer track: Advanced lessons (level 'adv'):
 * changing jobs without visa trouble, comparing offers per hour and per risk, Japanese at work (emails and keigo).
 * Stage is 800 x 450 px; NOTES panel lines are found by key with `at`. Every step paints its full end state.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Visa and labour rules: general education as of 2026,
 * not legal advice; check the Immigration Services Agency and your city hall. CSS: core.css (wj-) + advanced.css (wj3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 7. Changing jobs without visa trouble ======================= */
  var jN = notes('wij-job-change', [
    ['h1', '# Resign properly'],
    ['r1', '- Law: an open-ended contract ends 2 weeks after notice'],
    ['r2', '- Company rules often ask for 1 month: follow them if you can'],
    ['r3', '- Hand over your work; use your remaining paid leave'],
    ['', ''],
    ['h2', '# Immigration'],
    ['i1', '- Report the change within 14 days (contract ended, new contract)'],
    ['i2', '- The new duties must fit your status of residence'],
    ['i3', '- Optional: Certificate of Authorized Employment (就労資格証明書)'],
    ['', ''],
    ['h3', '# Between jobs'],
    ['g1', '- Join National Health Insurance and Pension at city hall'],
    ['g2', '- Resident tax: you may have to pay it yourself (普通徴収)'],
    ['g3', '- 3+ months without your work activity can risk your status'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t1', '- Plan the paperwork before you hand in your notice']
  ]);
  var J_LEGAL = 14, J_RULE = 30, J_LEAVE = 8, J_START = 41, J_REPORT = 14;
  var J_GAP = J_START - J_RULE - 1, J_END_BY = J_RULE + J_REPORT, J_NEW_BY = J_START + J_REPORT, J_AXIS = 60;
  if (J_GAP !== 10 || J_END_BY !== 44 || J_NEW_BY !== 55 || J_NEW_BY > J_AXIS || J_GAP >= 90) throw new Error('wij-job-change: data');
  var J_PX = 12, J_X0 = 40;
  var jx = function (d) { return J_X0 + d * J_PX; };
  var J_MARKS = [[0, 'notice'], [J_LEGAL, 'legal end'], [J_RULE, 'last day'], [J_START, 'new job'], [J_NEW_BY, 'report 2']];
  var J_COLS = [
    ['Hoshi Cloud (old)', 'gray', ['Day 0: resignation notice', f('Law: could end on day {0}', J_LEGAL), f('Company rule: 1 month, last day {0}', J_RULE), f('Handover + {0} days of leave', J_LEAVE), 'Return the health insurance card']],
    ['City hall', 'amber', ['Join National Health Insurance + Pension', 'Resident tax: pay it yourself']],
    ['Immigration', 'blue', [f('By day {0}: contract ended', J_END_BY), f('By day {0}: new contract', J_NEW_BY), 'Duties must fit the status']],
    ['Ame Data (new)', 'green', ['Offer: data engineer ✓ fits 技人国', f('Day {0}: first day', J_START), 'Optional: 就労資格証明書']]
  ];
  var J_CX = [20, 284, 456, 628], J_CW = [250, 160, 160, 152];
  var J_LINES = [];
  J_COLS.forEach(function (c, k) { c[2].forEach(function (t, j) { J_LINES.push('wj3-jl' + k + j); }); });
  var J_MK = ids('wj3-jm', J_MARKS.length);
  var J_ALL = J_LINES.concat(J_MK, ['wj3-jaxis', 'wj3-jgap', 'wj3-jtok', 'wj3-jc0', 'wj3-jc1', 'wj3-jc2', 'wj3-jc3', 'wj3-jrisk', 'wj3-jmoral']);
  var J_BASE = 'wj3-jaxis wj3-jtok wj3-jc0 wj3-jc1 wj3-jc2 wj3-jc3';
  var jLines = function (on) { return on.map(function (p) { return 'wj3-jl' + p; }).join(' '); };
  var jMarks = function (n) { return J_MK.slice(0, n).join(' '); };
  var jTok = function (a, d) { a.move('wj3-jtok', jx(d) - 45, 12); };
  S.push({
    level: 'adv', id: 'wij-job-change', title: 'Changing Jobs Without Visa Trouble', pillar: 'Career moves', file: 'job-change.md',
    tag: 'A job change touches <b>four offices</b>: the old employer, city hall, Immigration and the new employer.',
    code: jN.code,
    html:
      I('wj3-jaxis', J_X0, 62, '<div class="wj3-axis" style="width:' + (J_AXIS * J_PX) + 'px"></div>', { w: J_AXIS * J_PX, cls: 'hidden' }) +
      I('wj3-jgap', jx(J_RULE + 1), 56, '<span>' + f('{0}-day gap', J_GAP) + '</span>', { w: J_GAP * J_PX, cls: 'wj3-gap hidden' }) +
      J_MARKS.map(function (m, k) {
        return I('wj3-jm' + k, jx(m[0]) - 30, 70, '<i></i><b>' + f('day {0}', m[0]) + '</b><small>' + m[1] + '</small>', { w: 60, cls: 'wj3-mark hidden' });
      }).join('') +
      I('wj3-jtok', jx(0) - 45, 12, '👤 Priya', { w: 90, cls: 'wj-tok hidden' }) +
      J_COLS.map(function (c, k) {
        return I('wj3-jc' + k, J_CX[k], 128, hd(c[0]) + c[2].map(function (t, j) { return '<div class="wj-li" id="wj3-jl' + k + j + '">' + t + '</div>'; }).join(''),
          { w: J_CW[k], cls: 'card ' + c[1] + ' hidden' });
      }).join('') +
      I('wj3-jrisk', 20, 352, 'Long gaps matter: 3 months or more without the work your status is for can put the status at risk', { w: 760, cls: 'wj-tag red hidden' }) +
      moral('wj3-jmoral', 'Plan the paperwork before you hand in your notice'),
    steps: [
      { line: jN.at('h1', 'r1'), say: f('Priya is moving from Hoshi Cloud to Ame Data. On day 0 she gives notice. By law an open-ended contract can end <b>{0} days</b> after notice.', J_LEGAL), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(2) + ' ' + jLines(['00', '01'])); jTok(a, 0);
      }, wait: 4000 },
      { line: jN.at('r2'), say: f('Her company’s rules ask for <b>one month</b>. She follows them to leave on good terms: her last day is day {0}.', J_RULE), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02'])); jTok(a, J_RULE);
      }, wait: 3800 },
      { line: jN.at('r3'), say: f('She hands over her work with written notes and uses her remaining <b>{0} days</b> of paid leave, then returns her health insurance card.', J_LEAVE), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04'])); jTok(a, J_RULE);
      }, wait: 4000 },
      { line: jN.at('h2', 'i1'), say: f('Immigration must hear about it: within <b>{0} days</b> of the old contract ending, so by day {1}. It can be done online.', J_REPORT, J_END_BY), run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20'])); jTok(a, J_RULE);
      }, wait: 4000 },
      { line: jN.at('i2', 'i3'), say: 'The key check happens before she signs: the new duties must <b>fit her status</b>. A data engineer role fits; a certificate from Immigration can confirm it.', run: function (a) {
        paint(a, J_ALL, J_BASE + ' ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20', '22', '30', '32'])); jTok(a, J_RULE);
      }, wait: 4400 },
      { line: jN.at('h3', 'g1'), say: f('Between jobs she has no company insurance. For the {0}-day gap she joins <b>National Health Insurance</b> and the National Pension at city hall.', J_GAP), run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20', '22', '30', '32', '10'])); jTok(a, J_RULE + 3);
      }, wait: 4200 },
      { line: jN.at('g2'), say: 'Her <b>resident tax</b> was taken from her pay. Now she may get a bill to pay it herself (普通徴収) until the new employer takes over.', run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap ' + jMarks(3) + ' ' + jLines(['00', '01', '02', '03', '04', '20', '22', '30', '32', '10', '11'])); jTok(a, J_RULE + 6);
      }, wait: 4000 },
      { line: jN.at('g3'), say: f('Day {0}: her first day at Ame Data. A second report, for the new contract, is due by day {1}. Long gaps are risky: keep them short.', J_START, J_NEW_BY), run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap wj3-jrisk ' + jMarks(5) + ' ' + J_LINES.join(' ')); jTok(a, J_START);
      }, wait: 4400 },
      { line: jN.at('h4', 't1'), say: 'Four offices, two deadlines of 14 days and one status check. Make the list <b>before</b> you resign, and check each rule with the official source.', run: function (a) {
        paint(a, J_ALL, J_BASE + ' wj3-jgap ' + jMarks(5) + ' ' + J_LINES.join(' ') + ' wj3-jmoral'); jTok(a, J_START);
      }, wait: 3800 }
    ]
  });

  /* ======================= 8. Comparing offers per hour and per risk ======================= */
  var qN = notes('wij-compare-offers', [
    ['h1', '# Two offers'],
    ['a1', '- A: in-house product company, 年収 ¥7.2M'],
    ['b1', '- B: foreign-capital firm (外資系), 年収 ¥8.4M'],
    ['', ''],
    ['h2', '# Make them comparable'],
    ['n1', '- Fixed overtime: is it inside the number?'],
    ['n2', '- Bonus: paid every year, or performance-based?'],
    ['n3', '- Stock (RSU), retirement pay (退職金), allowances'],
    ['', ''],
    ['h3', '# Pay per hour'],
    ['p1', '- Total pay ÷ hours you expect to work'],
    ['p2', '- Then look at the range, not one number'],
    ['', ''],
    ['h4', '# Negotiate politely'],
    ['g1', '- Ask in writing: a number and a reason'],
    ['g2', '- Japanese firms: pay grades limit the room'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Compare per hour and per risk, not the headline']
  ]);
  var Q_HOURS = 1920;                                          /* scheduled hours a year: 160 a month */
  var QA = { month: 480000, bonusMonths: 3, otH: 10 };
  QA.hourly = QA.month / 160; QA.otRate = QA.hourly * 1.25;
  QA.head = QA.month * 12 + QA.month * QA.bonusMonths; QA.ot = QA.otRate * QA.otH * 12;
  QA.total = QA.head + QA.ot; QA.hours = Q_HOURS + QA.otH * 12; QA.per = QA.total / QA.hours;
  var QB = { head: 8400000, fixedH: 45, otH: 40, bonusPct: 10 };
  QB.bonus = QB.head * QB.bonusPct / 100; QB.hours = Q_HOURS + QB.otH * 12;
  QB.per = QB.head / QB.hours; QB.perMax = (QB.head + QB.bonus) / QB.hours;
  if (QA.head !== 7200000 || QA.ot !== 450000 || QA.total !== 7650000 || QA.hours !== 2040 || QA.per !== 3750 ||
    QB.hours !== 2400 || QB.per !== 3500 || QB.perMax !== 3850 || QB.otH > QB.fixedH) throw new Error('wij-compare-offers: data');
  var Q_PX = 340 / 9240000;                                    /* px per yen (largest bar: B with bonus) */
  var Q_HPX = 340 / 2400;                                      /* px per hour */
  var man = function (n) { return '¥' + (n / 1000000).toFixed(2) + 'M'; };
  var Q_ALL = ['wj3-qa', 'wj3-qb', 'wj3-qah', 'wj3-qbh', 'wj3-qap', 'wj3-qbp', 'wj3-qneg', 'wj3-qmoral'];
  var qCard = function (id, x, title, sub, toneName, segs) {
    return I(id, x, 16, hd(title) + '<div class="wj-cap">' + sub + '</div><div class="wj-stack">' +
      segs.map(function (s) { return '<i class="wj-seg ' + s[1] + (s[2] ? ' ' + s[2] : '') + '" id="' + s[0] + '"></i>'; }).join('') + '</div>' +
      '<div class="wj-cap" id="' + id + 't"></div><div class="row" id="' + id + 'c"></div>', { w: 370, cls: 'card ' + toneName + ' hidden' });
  };
  /* stage state: n = how far the comparison has gone (0 headline .. 3 extras) */
  var qBars = function (a, n) {
    a.css('wj3-qa0', 'width', (QA.month * 12 * Q_PX).toFixed(1) + 'px');
    a.css('wj3-qa1', 'width', (QA.month * QA.bonusMonths * Q_PX).toFixed(1) + 'px');
    a.css('wj3-qa2', 'width', (n >= 1 ? QA.ot * Q_PX : 0).toFixed(1) + 'px');
    a.css('wj3-qb0', 'width', (QB.head * Q_PX).toFixed(1) + 'px');
    a.css('wj3-qb1', 'width', (n >= 2 ? QB.bonus * Q_PX : 0).toFixed(1) + 'px');
    a.text('wj3-qat', n >= 1 ? f('{0} + overtime paid on top {1} = <b>{2}</b>', man(QA.head), man(QA.ot), man(QA.total)) : f('headline 年収 <b>{0}</b>', man(QA.head)));
    a.text('wj3-qbt', n >= 2 ? f('{0} incl. {1} h fixed overtime; bonus 0 to {2}', man(QB.head), QB.fixedH, man(QB.bonus)) :
      n >= 1 ? f('{0} already includes {1} h of overtime a month', man(QB.head), QB.fixedH) : f('headline 年収 <b>{0}</b>', man(QB.head)));
    a.text('wj3-qac', n >= 3 ? '<span class="chip green">退職金 plan</span><span class="chip gray">bonus paid 3 years running</span>' : '');
    a.text('wj3-qbc', n >= 3 ? '<span class="chip purple">RSU stock</span><span class="chip gray">no 退職金</span>' : '');
  };
  var qHours = function (a, on) {
    a.css('wj3-qah0', 'width', (on ? QA.hours * Q_HPX : 0).toFixed(1) + 'px');
    a.css('wj3-qbh0', 'width', (on ? QB.hours * Q_HPX : 0).toFixed(1) + 'px');
  };
  S.push({
    level: 'adv', id: 'wij-compare-offers', title: 'Comparing Offers per Hour and per Risk', pillar: 'Negotiation', file: 'offers.md',
    tag: 'The bigger 年収 is not always the better offer: normalise <b>overtime, bonus and hours</b> first.',
    code: qN.code,
    html:
      qCard('wj3-qa', 20, 'Offer A · Hikari Apps (in-house)', f('月給 {0} · bonus {1} months · overtime paid extra', yen(QA.month), QA.bonusMonths), 'green',
        [['wj3-qa0', 'blue'], ['wj3-qa1', 'green'], ['wj3-qa2', 'amber']]) +
      qCard('wj3-qb', 410, 'Offer B · Northwind KK (外資系)', f('年収 {0} incl. fixed overtime · bonus target {1}%', yen(QB.head), QB.bonusPct), 'purple',
        [['wj3-qb0', 'purple'], ['wj3-qb1', 'gray', 'wj3-dash']]) +
      I('wj3-qah', 20, 206, '<div class="wj-cap">' + f('Hours a year: {0} + {1} h overtime a month', Q_HOURS, QA.otH) + '</div><div class="wj-stack"><i class="wj-seg green" id="wj3-qah0"><span>' + f('{0} h', QA.hours) + '</span></i></div>', { w: 370, cls: 'hidden' }) +
      I('wj3-qbh', 410, 206, '<div class="wj-cap">' + f('Hours a year: {0} + {1} h overtime a month', Q_HOURS, QB.otH) + '</div><div class="wj-stack"><i class="wj-seg purple" id="wj3-qbh0"><span>' + f('{0} h', QB.hours) + '</span></i></div>', { w: 370, cls: 'hidden' }) +
      I('wj3-qap', 20, 290, '', { w: 370, cls: 'card green wj-big hidden' }) +
      I('wj3-qbp', 410, 290, '', { w: 370, cls: 'card purple wj-big hidden' }) +
      I('wj3-qneg', 20, 206, hd('A polite counter-offer (email)') +
        li('“Thank you for the offer. I would like to join. Given my 6 years of payments experience, could you review the base pay?”') +
        li('One number, one reason, in writing; expect less room where pay follows grade tables'), { w: 760, cls: 'card blue hidden' }) +
      moral('wj3-qmoral', 'Compare per hour and per risk, not the headline'),
    steps: [
      { line: qN.at('h1', 'a1', 'b1'), say: f('Lena has two offers. On paper B pays more: <b>{0}</b> against {1}. Before deciding, she puts them in the same shape.', man(QB.head), man(QA.head)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 0); qHours(a, false);
      }, wait: 4000 },
      { line: qN.at('h2', 'n1'), say: f('B’s number already includes <b>{0} hours</b> of overtime a month. A pays overtime on top: about {1} hours a month adds {2} a year.', QB.fixedH, QA.otH, man(QA.ot)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 1); qHours(a, false);
      }, wait: 4400 },
      { line: qN.at('n2'), say: f('Bonuses differ in <b>risk</b>. A has paid {0} months every year; B’s bonus is performance-based, anywhere from zero to {1}.', QA.bonusMonths, man(QB.bonus)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 2); qHours(a, false);
      }, wait: 4200 },
      { line: qN.at('n3'), say: 'Then the extras that never show in 年収: <b>stock</b> (RSU) at B, a <b>retirement pay</b> plan (退職金) at A. Ask how each one is paid.', run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb'); qBars(a, 3); qHours(a, false);
      }, wait: 4000 },
      { line: qN.at('h3', 'p1'), say: f('Now the hours. B’s team expects about {0} hours of overtime a month: <b>{1} hours</b> a year against A’s {2}.', QB.otH, QB.hours, QA.hours), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh'); qBars(a, 3); qHours(a, false);
        a.later(100, function () { qHours(a, true); });
      }, wait: 4200 },
      { line: qN.at('p1'), say: f('Pay per hour: A is {0} ÷ {1} = <b>{2}</b>. B, without bonus, is {3} ÷ {4} = <b>{5}</b>. The “smaller” offer pays more per hour.', man(QA.total), QA.hours, yen(QA.per), man(QB.head), QB.hours, yen(QB.per)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh wj3-qap wj3-qbp'); qBars(a, 3); qHours(a, true);
        a.text('wj3-qap', hd('A · per hour') + '<b class="wj-num">' + yen(QA.per) + '</b><small>overtime paid by the hour</small>');
        a.text('wj3-qbp', hd('B · per hour') + '<b class="wj-num">' + yen(QB.per) + '</b><small>no bonus</small>');
      }, wait: 4800 },
      { line: qN.at('p2'), say: f('With the full bonus, B reaches <b>{0}</b> an hour. So B is a range, {1} to {0}; A is close to certain. Which risk suits her?', yen(QB.perMax), yen(QB.per)), run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh wj3-qap wj3-qbp'); qBars(a, 3); qHours(a, true);
        a.text('wj3-qap', hd('A · per hour') + '<b class="wj-num">' + yen(QA.per) + '</b><small>close to certain</small>');
        a.text('wj3-qbp', hd('B · per hour') + '<b class="wj-num">' + f('{0}–{1}', yen(QB.per), yen(QB.perMax)) + '</b><small>depends on the bonus</small>');
      }, wait: 4600 },
      { line: qN.at('h4', 'g1', 'g2'), say: 'If she wants A but more pay, she asks <b>in writing</b>: thanks first, one number, one reason. Japanese firms often have grade tables, so the room is smaller.', run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qneg'); qBars(a, 3);
      }, wait: 4400 },
      { line: qN.at('h5', 't1'), say: 'Headline 年収 is where the comparison starts, not where it ends. Compare <b>per hour</b> and <b>per risk</b>.', run: function (a) {
        paint(a, Q_ALL, 'wj3-qa wj3-qb wj3-qah wj3-qbh wj3-qap wj3-qbp wj3-qmoral'); qBars(a, 3); qHours(a, true);
        a.text('wj3-qap', hd('A · per hour') + '<b class="wj-num">' + yen(QA.per) + '</b><small>close to certain</small>');
        a.text('wj3-qbp', hd('B · per hour') + '<b class="wj-num">' + f('{0}–{1}', yen(QB.per), yen(QB.perMax)) + '</b><small>depends on the bonus</small>');
      }, wait: 3800 }
    ]
  });

  /* ======================= 9. Japanese at work: emails and keigo ======================= */
  var kN = notes('wij-business-japanese', [
    ['h1', '# How much Japanese do you need?'],
    ['l1', '- English-first teams: little at work, much more in daily life'],
    ['l2', '- Most Japanese companies: business level, often JLPT N2 or higher'],
    ['l3', '- Client-facing SIer roles: strong keigo and reading'],
    ['', ''],
    ['h2', '# A work email, block by block'],
    ['e1', '- 宛名 atena: the name, with さん or 様'],
    ['e2', '- 挨拶 aisatsu: お疲れ様です inside, お世話になっております outside'],
    ['e3', '- 名乗り nanori: say who you are'],
    ['e4', '- 本文 honbun: the point first, then the details'],
    ['e5', '- 結び musubi: よろしくお願いいたします'],
    ['', ''],
    ['h3', '# Keigo in one line'],
    ['k1', '- 丁寧語 polite · 尊敬語 raise them · 謙譲語 lower yourself'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t1', '- Learn the email frame first: it carries you far']
  ]);
  var K_LEVEL = [['English-first team', 'daily-life Japanese helps', 'green'], ['Japanese company', 'business level, often N2+', 'amber'], ['Client-facing SIer', 'strong keigo and reading', 'red']];
  /* [label, inside version, outside version] */
  var K_BLOCKS = [
    ['宛名 · name', '佐藤さん', '株式会社ツバメ<br>田中様'],
    ['挨拶 · greeting', 'お疲れ様です。', 'いつもお世話になっております。'],
    ['名乗り · who you are', '開発部のアルンです。', 'ホシクラウドのアルンです。'],
    ['本文 · the point first', 'ログイン機能のレビューをお願いできますか。金曜までだと助かります。', 'ログイン機能の仕様について、ご確認をお願いいたします。'],
    ['結び · closing', 'よろしくお願いいたします。', '何卒よろしくお願いいたします。']
  ];
  var K_LADDER = [['尊敬語 · raise them', 'おっしゃる', 'the client says', 'purple'], ['丁寧語 · polite', '言います', 'I / we say (neutral)', 'blue'], ['謙譲語 · lower yourself', '申す', 'I say, humbly', 'amber']];
  if (K_BLOCKS.length !== 5 || K_LADDER.length !== 3) throw new Error('wij-business-japanese: data');
  var K_B = ids('wj3-kb', 5), K_L = ids('wj3-kl', 3), K_V = ids('wj3-kv', 3), K_W = ids('wj3-kw', 3);
  var K_ALL = K_B.concat(K_L, K_V, ['wj3-kmail', 'wj3-kside', 'wj3-kbase', 'wj3-kmoral']);
  var kMail = function (a, n, outside) {
    K_B.forEach(function (id, k) {
      a.text(id, '<span class="wj3-klab">' + K_BLOCKS[k][0] + '</span><span class="wj3-kjp">' + K_BLOCKS[k][outside ? 2 : 1] + '</span>');
      if (k < n) a.show(id); else a.hide(id);
      a.rm(id, 'wj3-knew');
    });
  };
  var kSide = function (a, html) { a.text('wj3-kside', html); };
  S.push({
    level: 'adv', id: 'wij-business-japanese', title: 'Japanese at Work: Emails and Keigo', pillar: 'Language', file: 'japanese-at-work.md',
    tag: 'A Japanese work email has a fixed <b>frame</b>; learn it and the right level of keigo, and most messages write themselves.',
    code: kN.code,
    html:
      K_LEVEL.map(function (l, k) { return I('wj3-kv' + k, 20 + k * 260, 16, hd(l[0]) + li(l[1]), { w: 240, cls: 'card ' + l[2] + ' hidden' }); }).join('') +
      I('wj3-kmail', 20, 16, hd('✉ メール · to the team leader'), { w: 440, h: 370, cls: 'card gray hidden' }) +
      K_BLOCKS.map(function (b, k) { return I('wj3-kb' + k, 34, 46 + k * 70, '', { w: 412, cls: 'wj3-kblock hidden' }); }).join('') +
      I('wj3-kside', 480, 16, '', { w: 300, cls: 'card blue hidden' }) +
      svg(wire('wj3-kw0', 'M 330 160 L 256 84', {}) + wire('wj3-kw1', 'M 500 192 L 554 192', {}) + wire('wj3-kw2', 'M 330 224 L 256 290', {})) +
      I('wj3-kbase', 300, 160, '<b>言う</b><small>to say</small>', { w: 200, h: 64, cls: 'wj-node hidden' }) +
      K_LADDER.map(function (r, k) {
        return I('wj3-kl' + k, k === 1 ? 560 : 40, k === 0 ? 20 : k === 1 ? 160 : 290, hd(r[0]) + '<div class="wj3-kjp">' + r[1] + '</div><small class="wj3-kn">' + r[2] + '</small>', { w: 210, cls: 'card ' + r[3] + ' hidden' });
      }).join('') +
      moral('wj3-kmoral', 'Learn the email frame first: it carries you far'),
    steps: [
      { line: kN.at('h1', 'l1', 'l2', 'l3'), say: 'How much Japanese you need depends on the job. English-first teams need little at work; most Japanese companies expect <b>business level</b>; client-facing roles need strong keigo.', run: function (a) {
        paint(a, K_ALL, K_V.join(' ')); a.rm(K_W, 'drawn');
      }, wait: 4400 },
      { line: kN.at('h2', 'e1'), say: 'Arun writes to his leader. Every work email follows the same frame. First the <b>name</b>: inside the company, さん; to clients, 様.', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 1, false); a.flash('wj3-kb0');
        kSide(a, hd('1 · 宛名') + li('Inside: <b>佐藤さん</b>') + li('Outside: company name, then <b>田中様</b>'));
      }, wait: 4000 },
      { line: kN.at('e2'), say: 'Then the <b>greeting</b>. To colleagues, お疲れ様です; to people outside the company, お世話になっております.', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 2, false); a.flash('wj3-kb1');
        kSide(a, hd('2 · 挨拶') + li('It is a set phrase, not small talk') + li('One line, then move on'));
      }, wait: 3800 },
      { line: kN.at('e3'), say: 'Next he <b>names himself</b> with his team: 開発部のアルンです. The reader knows at once who is writing.', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 3, false); a.flash('wj3-kb2');
        kSide(a, hd('3 · 名乗り') + li('Team + name, even if they know you') + li('Outside: company + name'));
      }, wait: 3600 },
      { line: kN.at('e4'), say: 'The body puts <b>the point first</b>: what he asks and by when. Details and background come after, if needed.', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 4, false); a.flash('wj3-kb3');
        kSide(a, hd('4 · 本文') + li('The request and the deadline first') + li('Soft forms like 〜できますか keep it polite'));
      }, wait: 3800 },
      { line: kN.at('e5'), say: 'It ends with <b>よろしくお願いいたします</b>. It closes almost every work message, in chat too.', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 5, false); a.flash('wj3-kb4');
        kSide(a, hd('5 · 結び') + li('The safe, standard closing') + li('More formal: 何卒よろしくお願いいたします'));
      }, wait: 3600 },
      { line: kN.at('e1', 'e2', 'e3'), say: 'To a client, the same frame gets more formal: company and 様, お世話になっております, his company’s name and a humbler request.', run: function (a) {
        paint(a, K_ALL, 'wj3-kmail wj3-kside'); a.rm(K_W, 'drawn'); kMail(a, 5, true); a.add(K_B.join(' '), 'wj3-knew');
        kSide(a, hd('Inside → outside') + li('Same five blocks') + li('More formal words in each one'));
      }, wait: 4400 },
      { line: kN.at('h3', 'k1'), say: 'Keigo has three parts. <b>尊敬語</b> raises the other person (おっしゃる), <b>謙譲語</b> lowers yourself (申す), and <b>丁寧語</b> is simply polite (言います).', run: function (a) {
        paint(a, K_ALL, 'wj3-kbase ' + K_L.join(' '));
        K_W.forEach(function (id, k) { a.rm(id, 'drawn'); a.later(300 + 400 * k, function () { a.draw(id); }); });
      }, wait: 4600 },
      { line: kN.at('h4', 't1'), say: 'You do not need perfect keigo on day one. Learn the five-block frame and a few set phrases: they carry most of your daily messages.', run: function (a) {
        paint(a, K_ALL, 'wj3-kbase wj3-kmoral ' + K_L.join(' ')); a.draw(K_W);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-job-change': {
      facts: [
        ['2 weeks', 'Civil Code: an open-ended employment contract ends two weeks after notice'],
        ['所属機関の届出', 'Notification to Immigration within 14 days when a contract ends or a new one starts'],
        ['就労資格証明書', 'Certificate of Authorized Employment: optional proof that new work fits your status'],
        ['国民健康保険', 'National Health Insurance, run by the city, for people outside company insurance'],
        ['普通徴収', 'Paying resident tax yourself instead of through payroll']
      ],
      pitfalls: [
        'Signing for a role whose duties do not fit your status of residence.',
        'Forgetting the two 14-day reports to Immigration.',
        'Leaving a gap without health insurance and pension.'
      ],
      uses: [
        'A one-page checklist with the four offices and their deadlines.',
        'Asking the new employer’s HR to confirm the duties in writing.'
      ],
      interview: [
        { q: 'What must a foreign engineer check before accepting a new job in Japan?', a: 'That the new duties fit the status of residence, then plan the Immigration reports within 14 days, insurance and pension for any gap, and the notice period.' }
      ]
    },
    'wij-compare-offers': {
      facts: [
        ['Pay per hour', 'Total expected pay divided by the hours you expect to work'],
        ['固定残業代', 'Fixed overtime inside the salary; check the hours it covers'],
        ['RSU', 'Restricted stock units: company shares that vest over time'],
        ['退職金', 'Retirement allowance; many Japanese companies have one, many foreign firms do not'],
        ['等級', 'Pay grade: many Japanese firms set pay by grade tables']
      ],
      pitfalls: [
        'Comparing headline 年収 without checking fixed overtime.',
        'Treating a target bonus as guaranteed.',
        'Negotiating by phone with no written number or reason.'
      ],
      uses: [
        'A small table: base, overtime, bonus range, hours, pay per hour.',
        'A short, polite counter-offer email.'
      ],
      interview: [
        { q: 'Offer B has the higher 年収 but pays less per hour. How can that happen?', a: 'Its number includes fixed overtime and the team works more hours, so the pay is spread over more time; a bonus that is not guaranteed also widens the range.' }
      ]
    },
    'wij-business-japanese': {
      facts: [
        ['お疲れ様です', 'Standard greeting to colleagues inside the company'],
        ['お世話になっております', 'Standard greeting to clients and partners outside'],
        ['様', 'Formal name suffix used for clients and in writing'],
        ['尊敬語', 'Respectful forms that raise the other person'],
        ['謙譲語', 'Humble forms that lower yourself or your side']
      ],
      pitfalls: [
        'Using お疲れ様です with a client you have never met.',
        'Hiding the request in the last paragraph.',
        'Using humble forms for the client’s actions.'
      ],
      uses: [
        'Saving templates for requests, reports and apologies.',
        'Asking a colleague to check your first client emails.'
      ],
      interview: [
        { q: 'How do you write to a client you have not met?', a: 'Company name and 様, お世話になっております, your company and name, the point and deadline first, and よろしくお願いいたします.' }
      ]
    }
  });
})();
