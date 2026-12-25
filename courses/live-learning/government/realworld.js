/* Government & Public Services track: Real-world lessons (level 'pro'):
 * Japan's public IT market and sales calendar, a client case (a city moves to the standard system),
 * and an incident (a benefit payment goes wrong).
 * Uses the window.TGOV toolkit from core.js. Every step paints its full end state; all numbers come from
 * the fixed data below, with checks that throw if they drift. Facts about Japan are stated as of 2026.
 * People, places, companies and figures are fictional examples (Hoshizora City, Kawasemi Systems).
 * CSS: realworld.css (prefix tgov-). */
(function () {
  'use strict';
  var K = window.TGOV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];
  var MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  /* ======================= 10. Japan's public IT market and its calendar ======================= */
  var N10 = K.notes('gov-japan-market', [
    ['h', '# Japan’s public IT market'],
    ['', ''],
    ['h2', '# Buyers'],
    ['b1', 'Ministries and agencies, led by the Digital Agency'],
    ['b2', '47 prefectures and 1,741 municipalities'],
    ['b3', 'Small towns often buy jointly'],
    ['', ''],
    ['h3', '# Sellers'],
    ['s1', 'Large system integrators and their partners'],
    ['s2', 'Package vendors for local government work'],
    ['s3', 'Cloud providers, SaaS and GovTech start-ups'],
    ['', ''],
    ['h4', '# The calendar'],
    ['c1', 'National: budget requests by the end of August'],
    ['c2', 'Local: requests in autumn, the assembly votes Feb–March'],
    ['c3', 'Tenders from April; acceptance by 31 March'],
    ['', ''],
    ['h5', '# To bid'],
    ['q1', 'National tenders need the unified qualification'],
    ['q2', 'Local bodies keep their own bidder lists'],
    ['', ''],
    ['h6', '# Japanese terms'],
    ['j1', '概算要求 · budget request (national)'],
    ['j2', '全省庁統一資格 · unified bidding qualification'],
    ['j3', '入札公告 · tender notice']
  ]);
  /* Kawasemi Systems (fictional) wants Hoshizora City's FY2027 project: milestones [label, year, month] */
  var MS10 = [['First talk with the city', 2026, 6], ['City’s budget request', 2026, 10], ['Assembly vote', 2027, 3], ['Tender and contract', 2027, 5]];
  var mIdx = function (m) { return m[1] * 12 + m[2]; };
  var LEAD10 = mIdx(MS10[3]) - mIdx(MS10[0]);
  var MUN10 = 1741, PREF10 = 47;
  K.check(LEAD10 === 11 && MUN10 === 1718 + 23 && MONTHS.length === 12, 'gov-japan-market');
  var BUY10 = K.ids('tgov-p1-b', 3), SEL10 = K.ids('tgov-p1-s', 3);
  var NC10 = K.ids('tgov-p1-n', 12), LC10 = K.ids('tgov-p1-l', 12);
  var MN10 = K.ids('tgov-p1-m', 4), MW10 = K.ids('tgov-p1-mw', 3);
  var ALL10 = BUY10.concat(SEL10, NC10, LC10, MN10, ['tgov-p1-bc', 'tgov-p1-sc', 'tgov-p1-joint', 'tgov-p1-nc', 'tgov-p1-lc', 'tgov-p1-nt', 'tgov-p1-lt', 'tgov-p1-tt',
    'tgov-p1-lead', 'tgov-p1-side', 'tgov-p1-side2', 'tgov-p1-moral']);
  var st10 = K.stepper({ all: ALL10, wires: MW10, side: 'tgov-p1-side' });
  var map10 = BUY10.concat(SEL10, ['tgov-p1-bc', 'tgov-p1-sc']);
  var cal10 = NC10.concat(LC10, ['tgov-p1-nc', 'tgov-p1-lc']);
  /* months to highlight on each calendar row (indexes into MONTHS) */
  var calMark10 = function (a, nat, loc) {
    K.mark(a, NC10, nat.map(function (k) { return 'tgov-p1-n' + k; }), 'tgov-on');
    K.mark(a, LC10, loc.map(function (k) { return 'tgov-p1-l' + k; }), 'tgov-on');
  };
  S.push({
    level: 'pro', id: 'gov-japan-market', title: 'Japan’s Public IT Market and Its Calendar', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Public buyers spend on a <b>fixed yearly rhythm</b>: to win next year’s project, you talk to them before this year’s budget request.',
    code: N10.code,
    html: svg(MW10.map(function (id, k) { return wire(id, 'M ' + (212 + k * 186) + ' 150 L ' + (226 + k * 186) + ' 150', {}); }).join('')) +
      cap('tgov-p1-bc', 40, 56, 340, 'Buyers') +
      cap('tgov-p1-sc', 420, 56, 340, 'Sellers') +
      [['National government', 'ministries · Digital Agency', 'purple'], ['Prefectures', fm('{0} · wide-area systems', PREF10), 'blue'], ['Municipalities', fm('{0} · resident services', K.num(MUN10)), 'green']]
        .map(function (b, k) { return node('tgov-p1-b' + k, 40, 80 + k * 84, 340, 70, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', b[2]); }).join('') +
      [['System integrators', 'large projects, many partners', 'amber'], ['Package vendors', 'standard local systems', 'blue'], ['Cloud, SaaS, GovTech', 'newer and smaller players', 'green']]
        .map(function (b, k) { return node('tgov-p1-s' + k, 420, 80 + k * 84, 340, 70, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', b[2]); }).join('') +
      tag('tgov-p1-joint', 40, 340, 720, 'Small towns often buy <b>jointly</b>, sometimes with help from the prefecture', 'green') +
      cap('tgov-p1-nc', 40, 64, 720, 'National budget (ministries)') +
      MONTHS.map(function (m, k) { return I('tgov-p1-n' + k, 40 + k * 60, 88, m, { w: 56, h: 40, cls: 'tgov-cell gray hidden' }); }).join('') +
      tag('tgov-p1-nt', 40, 136, 720, 'Aug: requests to the Ministry of Finance · Dec: Cabinet draft · by March: Diet vote', 'purple') +
      cap('tgov-p1-lc', 40, 186, 720, 'Local budget (Hoshizora City)') +
      MONTHS.map(function (m, k) { return I('tgov-p1-l' + k, 40 + k * 60, 210, m, { w: 56, h: 40, cls: 'tgov-cell gray hidden' }); }).join('') +
      tag('tgov-p1-lt', 40, 258, 720, 'Autumn: departments ask · Feb–Mar: the assembly votes', 'green') +
      tag('tgov-p1-tt', 40, 306, 720, 'From April: tender notices · by 31 March: acceptance and payment', 'amber') +
      MS10.map(function (m, k) {
        return node('tgov-p1-m' + k, 40 + k * 186, 110, 172, 80, '<b>' + MONTHS[(m[2] + 8) % 12] + ' ' + m[1] + '</b><small>' + m[0] + '</small>', ['blue', 'purple', 'amber', 'green'][k]);
      }).join('') +
      tag('tgov-p1-lead', 40, 220, 720, fm('From first talk to contract: <b>{0} months</b>', LEAD10), 'red') +
      I('tgov-p1-side', 40, 60, '', { w: 340, cls: 'card gray tgov-side hidden' }) +
      I('tgov-p1-side2', 420, 60, hd('Local tenders') + li('Each prefecture or city keeps its own bidder list') + li('Register before the notice comes out') + li('Many now use online bidding'), { w: 340, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-p1-moral', 0, 400, 800, 'Sell to next year’s budget, not this year’s'),
    steps: [
      st10({ line: N10.at('h', 'h2', 'b1', 'b2'), say: fm('The buyers: ministries and agencies, with the <b>Digital Agency</b> setting shared rules, plus {0} prefectures and {1} municipalities.', PREF10, K.num(MUN10)),
        on: BUY10.concat(['tgov-p1-bc']), run: function (a) { BUY10.forEach(function (id, k) { a.later(k * 250, function () { a.flash(id); }); }); } }),
      st10({ line: N10.at('b3'), say: 'Many towns have only a few IT staff. They often buy <b>jointly</b> with neighbours, which makes one tender larger and one vendor more important.',
        on: BUY10.concat(['tgov-p1-bc', 'tgov-p1-joint']), run: function (a) { a.flash('tgov-p1-b2'); } }),
      st10({ line: N10.at('h3', 's1', 's2', 's3'), say: 'The sellers: big <b>system integrators</b> with chains of partners, package vendors for local systems, and newer cloud, SaaS and GovTech firms.',
        on: map10.concat(['tgov-p1-joint']), wait: 4200 }),
      st10({ line: N10.at('h4', 'c1'), say: 'The national rhythm: ministries send <b>budget requests</b> to the Ministry of Finance by the end of August; the Cabinet sets a draft in December; the Diet votes.',
        on: ['tgov-p1-nc', 'tgov-p1-nt'].concat(NC10), run: function (a) { calMark10(a, [4, 8, 11], []); }, wait: 4400 }),
      st10({ line: N10.at('c2'), say: 'Cities run the same cycle a little later: departments ask in <b>autumn</b>, the mayor’s office trims, and the assembly votes in February or March.',
        on: cal10.concat(['tgov-p1-nt', 'tgov-p1-lt']), run: function (a) { calMark10(a, [4, 8, 11], [6, 7, 10, 11]); }, wait: 4200 }),
      st10({ line: N10.at('c3'), say: 'Once the year starts in April, <b>tender notices</b> come out. Work must be accepted and paid by 31 March, so vendors plan for a busy winter.',
        on: cal10.concat(['tgov-p1-nt', 'tgov-p1-lt', 'tgov-p1-tt']), run: function (a) { calMark10(a, [0, 1, 2, 11], [0, 1, 2, 11]); } }),
      st10({ line: N10.at('c2', 'c3'), say: fm('Kawasemi Systems wants Hoshizora City’s FY2027 project. It must talk to the city in June 2026, before the budget request: <b>{0} months</b> before a contract.', LEAD10),
        on: MN10.concat(['tgov-p1-lead']), w: MW10, run: function (a) { MN10.forEach(function (id, k) { a.later(k * 300, function () { a.flash(id); }); }); }, wait: 4600 }),
      st10({ line: N10.at('h5', 'q1', 'q2'), say: 'To bid at all you must be registered. National tenders use the <b>unified qualification</b>, graded by company size; local bodies keep their own lists.',
        on: ['tgov-p1-side2'], side: ['National tenders', 'Unified qualification (全省庁統一資格)', 'One registration for all ministries', 'Grades A to D by company size'], wait: 4400 }),
      st10({ line: N10.at('h6', 'j1', 'j2', 'j3'), say: 'The rule of thumb for anyone selling to government in Japan: <b>sell to next year’s budget</b>. By the time a tender is public, the shape is set.',
        on: MN10.concat(['tgov-p1-lead', 'tgov-p1-moral']), w: MW10 })
    ]
  });

  /* ======================= 11. Case: a city moves to the standard system ======================= */
  var N11 = K.notes('gov-case-renewal', [
    ['h', '# Case: a city moves to the standard system'],
    ['brief', 'Hoshizora City, 82,000 residents, resident tax system'],
    ['', ''],
    ['h2', '# 1. Fit and gap'],
    ['fit', 'Compare 140 local customisations with the standard'],
    ['res', 'Most go: change the work, not the system'],
    ['', ''],
    ['h3', '# 2. Data migration'],
    ['map', 'Cleanse, map to standard data, load'],
    ['reh', 'Rehearse three times; count errors each time'],
    ['', ''],
    ['h4', '# 3. Cut-over'],
    ['cut', 'Freeze, final load, check totals, go live'],
    ['', ''],
    ['h5', '# 4. After go-live'],
    ['run', 'Watch help-desk calls; fix the top issues'],
    ['', ''],
    ['h6', '# Lessons'],
    ['l1', 'Business owners decide gaps, not the vendor'],
    ['l2', 'Reconcile totals at every rehearsal'],
    ['', ''],
    ['h7', '# Japanese terms'],
    ['j1', 'フィット＆ギャップ · fit and gap'],
    ['j2', 'データ移行 · data migration'],
    ['j3', '本番切替 · cut-over']
  ]);
  /* Hoshizora City resident tax move (fictional). Customisations: [outcome, count, tone] */
  var CU11 = [['Drop: use the standard', 98, 'green'], ['Change the work instead', 30, 'blue'], ['Keep as a separate add-on', 12, 'amber']];
  var CUT11 = K.sum(CU11.map(function (c) { return c[1]; }));
  var DROPP11 = Math.round(100 * CU11[0][1] / CUT11);
  var REC11 = 61500, RH11 = [1845, 369, 12];
  var RHP11 = RH11.map(function (e) { return Math.round(10000 * e / REC11) / 100; });
  var TAX11 = 4812350;                      /* total tax due, ¥ thousand: must match old and new */
  var CALL11 = [120, 70, 35, 20];           /* help-desk calls per day, weeks 1-4 */
  var CALLP11 = Math.round(100 * (CALL11[0] - CALL11[3]) / CALL11[0]);
  K.check(CUT11 === 140 && DROPP11 === 70 && RHP11.join() === '3,0.6,0.02' && CALLP11 === 83, 'gov-case-renewal');
  var CS11 = K.ids('tgov-p2-cs', 3), CL11 = K.ids('tgov-p2-cl', 3);
  var PN11 = K.ids('tgov-p2-pn', 4), PW11 = K.ids('tgov-p2-pw', 3);
  var RL11 = K.ids('tgov-p2-rl', 3), RB11 = K.ids('tgov-p2-rb', 3);
  var WK11 = K.ids('tgov-p2-wk', 4), WL11 = K.ids('tgov-p2-wl', 4);
  var CO11 = K.ids('tgov-p2-co', 4);
  var ALL11 = CS11.concat(CL11, PN11, RL11, RB11, WK11, WL11, CO11, ['tgov-p2-city', 'tgov-p2-old', 'tgov-p2-team', 'tgov-p2-due', 'tgov-p2-all', 'tgov-p2-cc',
    'tgov-p2-rc', 'tgov-p2-oldt', 'tgov-p2-newt', 'tgov-p2-eq', 'tgov-p2-wc', 'tgov-p2-side', 'tgov-p2-moral']);
  var st11 = K.stepper({ all: ALL11, wires: PW11.concat(['tgov-p2-w0', 'tgov-p2-w1']), side: 'tgov-p2-side' });
  var SGW11 = 720;
  var segX11 = function (k) { return 40 + Math.round(SGW11 * K.sum(CU11.slice(0, k).map(function (c) { return c[1]; })) / CUT11); };
  var segW11 = function (k) { return Math.round(SGW11 * CU11[k][1] / CUT11); };
  var RPX11 = 140, WPX11 = 4;
  var CUTS11 = [['Fri 17:00', 'old system frozen'], ['Sat', 'final load'], ['Sun', 'totals checked'], ['Mon 08:30', 'counters open']];
  S.push({
    level: 'pro', id: 'gov-case-renewal', title: 'Case: A City Moves to the Standard System', pillar: 'Client project', file: 'case-standard.md',
    tag: 'A real migration is mostly <b>decisions and data</b>: drop customisations, rehearse the move, and prove the totals match.',
    code: N11.code,
    html: svg(PW11.map(function (id, k) { return wire(id, 'M ' + (204 + k * 186) + ' 130 L ' + (226 + k * 186) + ' 130', {}); }).join('') +
        wire('tgov-p2-w0', 'M 250 145 L 300 145', {}) + wire('tgov-p2-w1', 'M 500 145 L 550 145', {})) +
      node('tgov-p2-old', 40, 100, 210, 90, '<b>Old tax system</b><small>12 years old · 140 customisations</small>', 'gray') +
      node('tgov-p2-city', 300, 100, 200, 90, '<b>Hoshizora City</b><small>tax department</small>', 'green') +
      node('tgov-p2-team', 550, 100, 210, 90, '<b>Kawasemi Systems</b><small>migration partner</small>', 'blue') +
      tag('tgov-p2-due', 40, 230, 720, 'Goal: standard system on the Government Cloud before next year’s tax run', 'amber') +
      cap('tgov-p2-cc', 40, 64, 720, fm('{0} local customisations, one by one', CUT11)) +
      I('tgov-p2-all', 40, 96, '<span>' + fm('{0} customisations to review', CUT11) + '</span>', { w: SGW11, h: 56, cls: 'tgov-seg gray hidden' }) +
      CU11.map(function (c, k) {
        return I('tgov-p2-cs' + k, segX11(k), 96, '<span>' + c[1] + '</span>', { w: segW11(k), h: 56, cls: 'tgov-seg ' + c[2] + ' hidden' }) +
          tag('tgov-p2-cl' + k, 40, 176 + k * 44, 420, fm('{0}: <b>{1}</b>', c[0], c[1]), c[2]);
      }).join('') +
      [['Old database', 'local codes', 'gray'], ['Cleanse', 'fix bad addresses', 'amber'], ['Map', 'to standard data', 'blue'], ['Standard system', 'Government Cloud', 'green']]
        .map(function (p, k) { return node('tgov-p2-pn' + k, 40 + k * 186, 90, 164, 80, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', p[2]); }).join('') +
      cap('tgov-p2-rc', 40, 196, 720, fm('Records that failed to load, out of {0}', K.num(REC11))) +
      RH11.map(function (e, k) {
        return I('tgov-p2-rl' + k, 40, 226 + k * 46, fm('Rehearsal {0}', k + 1), { w: 140, h: 36, cls: 'tgov-blab hidden' }) +
          I('tgov-p2-rb' + k, 190, 226 + k * 46, '<span>' + fm('{0} · {1}%', K.num(e), RHP11[k]) + '</span>', { w: Math.max(6, RHP11[k] * RPX11), h: 36, cls: 'tgov-bar ' + ['red', 'amber', 'green'][k] + ' hidden' });
      }).join('') +
      CUTS11.map(function (c, k) { return node('tgov-p2-co' + k, 40 + k * 186, 70, 164, 76, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', k === 3 ? 'green' : 'blue'); }).join('') +
      node('tgov-p2-oldt', 40, 190, 300, 100, '<b>Old system</b><small>' + fm('{0} records · ¥{1} thousand due', K.num(REC11), K.num(TAX11)) + '</small>', 'gray') +
      node('tgov-p2-newt', 460, 190, 300, 100, '<b>New system</b><small>' + fm('{0} records · ¥{1} thousand due', K.num(REC11), K.num(TAX11)) + '</small>', 'green') +
      tag('tgov-p2-eq', 350, 222, 100, '= match', 'green') +
      cap('tgov-p2-wc', 40, 64, 720, 'Help-desk calls per day after go-live') +
      CALL11.map(function (c, k) {
        return I('tgov-p2-wl' + k, 40, 96 + k * 50, fm('Week {0}', k + 1), { w: 100, h: 36, cls: 'tgov-blab hidden' }) +
          I('tgov-p2-wk' + k, 150, 96 + k * 50, '<span>' + c + '</span>', { w: c * WPX11, h: 36, cls: 'tgov-bar ' + (k === 0 ? 'red' : k === 3 ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('tgov-p2-side', 420, 80, '', { w: 340, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-p2-moral', 0, 400, 800, 'Decide the gaps, rehearse the data, prove the totals'),
    steps: [
      st11({ line: N11.at('h', 'brief'), say: 'Hoshizora City must move its resident tax system to the <b>national standard</b> on the Government Cloud. Kawasemi Systems is its migration partner.',
        on: 'tgov-p2-old tgov-p2-city tgov-p2-team tgov-p2-due', w: 'tgov-p2-w0 tgov-p2-w1', wait: 4000 }),
      st11({ line: N11.at('h2', 'fit'), say: fm('Step one is <b>fit and gap</b>. Over twelve years the old system collected {0} local customisations. Each one is checked against the standard.', CUT11),
        on: 'tgov-p2-cc tgov-p2-all', run: function (a) { a.flash('tgov-p2-all'); } }),
      st11({ line: N11.at('res'), say: fm('<b>{0}%</b> are simply dropped. Thirty need the work to change instead, and only {1} stay as separate add-ons outside the standard.', DROPP11, CU11[2][1]),
        on: CS11.concat(CL11, ['tgov-p2-cc']), wait: 4400 }),
      st11({ line: N11.at('l1'), say: 'Who decides each gap? The <b>tax department</b>, not the vendor. A gap is a business choice: change how staff work, or pay to keep the difference.',
        on: CS11.concat(['tgov-p2-cc']), side: ['Gap decisions', 'Owner: head of the tax department', 'Vendor explains the options', 'Each decision logged with a reason'], wait: 4200 }),
      st11({ line: N11.at('h3', 'map'), say: 'Step two is <b>data</b>. Old records use local codes and messy addresses. They are cleansed, mapped to the standard data, and loaded.',
        on: PN11, w: PW11, run: function (a) { a.send('tgov-p2-pn0', 'tgov-p2-pn3', 'records'); } }),
      st11({ line: N11.at('reh', 'l2'), say: fm('Three <b>rehearsals</b>, each with every record. Failed loads fall from {0} to {1} to just {2}, each one fixed by hand before the real move.', K.num(RH11[0]), RH11[1], RH11[2]),
        on: PN11.concat(RL11, RB11, ['tgov-p2-rc']), w: PW11, wait: 4600 }),
      st11({ line: N11.at('h4', 'cut'), say: 'Step three is the <b>cut-over</b>, over one weekend: freeze the old system on Friday, load on Saturday, check on Sunday, open on Monday.',
        on: CO11, run: function (a) { CO11.forEach(function (id, k) { a.later(k * 300, function () { a.flash(id); }); }); } }),
      st11({ line: N11.at('cut', 'l2'), say: fm('Before going live, prove it: the <b>record count and total tax due</b> match exactly, {0} records and ¥{1} thousand. No match, no go.', K.num(REC11), K.num(TAX11)),
        on: CO11.concat(['tgov-p2-oldt', 'tgov-p2-newt', 'tgov-p2-eq']), run: function (a) { a.flash('tgov-p2-eq'); }, wait: 4400 }),
      st11({ line: N11.at('h5', 'run', 'h6', 'h7'), say: fm('Step four: support. Help-desk calls fall from {0} a day to {1} in four weeks (−{2}%) as the top issues are fixed. Decide, rehearse, prove.', CALL11[0], CALL11[3], CALLP11),
        on: WK11.concat(WL11, ['tgov-p2-wc', 'tgov-p2-moral']), wait: 4400 })
    ]
  });

  /* ======================= 12. Incident: a benefit payment goes wrong ======================= */
  var N12 = K.notes('gov-incident-payment', [
    ['h', '# Incident: a benefit payment goes wrong'],
    ['what', 'One-off support payment, 3,200 households'],
    ['', ''],
    ['h2', '# Detect and contain'],
    ['det', 'The bank file total does not match the plan'],
    ['stop', 'Stop the next run; keep the evidence'],
    ['', ''],
    ['h3', '# Size it'],
    ['size', 'Some households paid twice'],
    ['', ''],
    ['h4', '# Tell people and put it right'],
    ['tell', 'Mayor briefed, public notice, letter to each family'],
    ['back', 'Ask kindly for repayment; open a help line'],
    ['', ''],
    ['h5', '# Root cause and prevention'],
    ['rc', 'A changed file layout, never tested end to end'],
    ['prev', 'Control totals, a second check, a dry run'],
    ['', ''],
    ['h6', '# Japanese terms'],
    ['j1', '二重払い · double payment'],
    ['j2', '返還のお願い · request to repay'],
    ['j3', '再発防止策 · measures against recurrence']
  ]);
  /* Hoshizora City one-off support payment (fictional) */
  var HH12 = 3200, AMT12 = 30000, DUP12 = 41, BACK12 = 37;
  var PLAN12 = HH12 * AMT12, OVER12 = DUP12 * AMT12, FILE12 = PLAN12 + OVER12;
  var BACKP12 = Math.round(100 * BACK12 / DUP12);
  K.check(PLAN12 === 96000000 && OVER12 === 1230000 && FILE12 === 97230000 && BACKP12 === 90, 'gov-incident-payment');
  var yen = function (v) { return '¥' + K.num(v); };
  var PL12 = K.ids('tgov-p3-p', 4), PW12 = K.ids('tgov-p3-pw', 3);
  var TL12 = K.ids('tgov-p3-t', 4), WH12 = K.ids('tgov-p3-y', 4), YW12 = K.ids('tgov-p3-yw', 3);
  var ALL12 = PL12.concat(TL12, WH12, ['tgov-p3-plan', 'tgov-p3-file', 'tgov-p3-diff', 'tgov-p3-stop', 'tgov-p3-hh', 'tgov-p3-ok', 'tgov-p3-dup', 'tgov-p3-hc',
    'tgov-p3-bc', 'tgov-p3-bb', 'tgov-p3-ba', 'tgov-p3-side', 'tgov-p3-moral']);
  var base12 = K.stepper({ all: ALL12, wires: PW12.concat(YW12), side: 'tgov-p3-side' });
  /* every step resets the pipeline tones first, so a jump never keeps an old colour */
  var st12 = function (o) {
    var r = o.run;
    o.run = function (a) { K.tone(a, 'tgov-p3-p1', 'purple'); K.tone(a, 'tgov-p3-p2', 'amber'); if (r) r(a); };
    return base12(o);
  };
  var pipe12 = PL12.slice();
  var HHW12 = 720, OKW12 = Math.round(HHW12 * (HH12 - DUP12) / HH12);
  var DUPW12 = Math.max(60, HHW12 - OKW12);
  var BPX12 = 12;
  S.push({
    level: 'pro', id: 'gov-incident-payment', title: 'Incident: A Benefit Payment Goes Wrong', pillar: 'Operations', file: 'payment-incident.md',
    tag: 'When public money goes out wrong, <b>stop, size, tell, fix</b>, then change the process so it cannot happen the same way again.',
    code: N12.code,
    html: svg(PW12.map(function (id, k) { return wire(id, 'M ' + (204 + k * 186) + ' 110 L ' + (226 + k * 186) + ' 110', {}); }).join('') +
        YW12.map(function (id, k) { return wire(id, 'M ' + (204 + k * 186) + ' 290 L ' + (226 + k * 186) + ' 290', {}); }).join('')) +
      [['Benefit system', 'list of households', 'blue'], ['Payment file', 'one line per payment', 'purple'], ['Bank', 'transfers the money', 'amber'], ['Households', fm('{0} · ¥{1} each', K.num(HH12), K.num(AMT12)), 'green']]
        .map(function (p, k) { return node('tgov-p3-p' + k, 40 + k * 186, 70, 164, 80, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', p[2]); }).join('') +
      node('tgov-p3-plan', 40, 180, 330, 80, '<b>Planned total</b><small>' + fm('{0} × ¥{1} = {2}', K.num(HH12), K.num(AMT12), yen(PLAN12)) + '</small>', 'green') +
      node('tgov-p3-file', 430, 180, 330, 80, '<b>Bank’s file total</b><small>' + yen(FILE12) + '</small>', 'red') +
      tag('tgov-p3-diff', 200, 280, 400, fm('Difference: <b>+{0}</b>', yen(OVER12)), 'red') +
      tag('tgov-p3-stop', 40, 320, 720, '09:40 · next run <b>stopped</b> · files and logs kept as evidence', 'amber') +
      cap('tgov-p3-hc', 40, 180, 720, fm('{0} households', K.num(HH12))) +
      I('tgov-p3-ok', 40, 206, '<span>' + fm('{0} paid correctly', K.num(HH12 - DUP12)) + '</span>', { w: HHW12 - DUPW12, h: 50, cls: 'tgov-seg green hidden' }) +
      I('tgov-p3-dup', 40 + HHW12 - DUPW12, 206, '<span>' + DUP12 + '</span>', { w: DUPW12, h: 50, cls: 'tgov-seg red hidden' }) +
      tag('tgov-p3-hh', 40, 276, 720, fm('<b>{0} households</b> paid twice · {1} overpaid · none missed', DUP12, yen(OVER12)), 'red') +
      I('tgov-p3-side', 40, 60, '', { w: 400, cls: 'card gray tgov-side hidden' }) +
      cap('tgov-p3-bc', 40, 230, 720, fm('Repaid after four weeks: {0} of {1} households ({2}%)', BACK12, DUP12, BACKP12)) +
      I('tgov-p3-bb', 40, 260, '<span>' + DUP12 + '</span>', { w: DUP12 * BPX12, h: 36, cls: 'tgov-bar gray hidden' }) +
      I('tgov-p3-ba', 40, 306, '<span>' + BACK12 + '</span>', { w: BACK12 * BPX12, h: 36, cls: 'tgov-bar green hidden' }) +
      [['Why double?', 'file had a line twice'], ['Why?', 'bank changed the layout'], ['Why missed?', 'test used old layout'], ['Why no catch?', 'no total check']]
        .map(function (w, k) { return node('tgov-p3-y' + k, 40 + k * 186, 250, 164, 80, '<b>' + w[0] + '</b><small>' + w[1] + '</small>', k === 3 ? 'red' : 'amber'); }).join('') +
      [['Control total', 'file = plan, or no send'], ['Second check', 'another person approves'], ['Dry run', 'test file with the bank'], ['Change notice', 'bank tells IT first']]
        .map(function (t, k) { return node('tgov-p3-t' + k, 40 + k * 186, 250, 164, 80, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', 'green'); }).join('') +
      K.moral('tgov-p3-moral', 0, 400, 800, 'Check the total before money leaves; tell people early'),
    steps: [
      st12({ line: N12.at('h', 'what'), say: fm('Hoshizora City pays a one-off support payment of ¥{0} to <b>{1} households</b>. The benefit system writes a file; the bank sends the money.', K.num(AMT12), K.num(HH12)),
        on: pipe12, w: PW12, run: function (a) { a.send('tgov-p3-p0', 'tgov-p3-p3', '¥'); } }),
      st12({ line: N12.at('h2', 'det'), say: fm('Next morning the bank’s report shows <b>{0}</b>, not the planned {1}. A resident also calls: “I was paid twice.”', yen(FILE12), yen(PLAN12)),
        on: pipe12.concat(['tgov-p3-plan', 'tgov-p3-file', 'tgov-p3-diff']), w: PW12, run: function (a) { a.flash('tgov-p3-diff'); }, wait: 4400 }),
      st12({ line: N12.at('stop'), say: 'First, <b>contain</b>: stop the next payment run and keep the files and logs untouched. Fixing comes after you know what happened.',
        on: pipe12.concat(['tgov-p3-plan', 'tgov-p3-file', 'tgov-p3-diff', 'tgov-p3-stop']), w: PW12.slice(0, 1), run: function (a) {
          K.tone(a, 'tgov-p3-p2', 'red'); a.flash('tgov-p3-stop');
        }, wait: 4200 }),
      st12({ line: N12.at('h3', 'size'), say: fm('Then <b>size</b> it: {0} households were paid twice, {1} too much in all. No household was missed. Now the city knows what to say.', DUP12, yen(OVER12)),
        on: pipe12.concat(['tgov-p3-hc', 'tgov-p3-ok', 'tgov-p3-dup', 'tgov-p3-hh']), w: PW12, run: function (a) { K.tone(a, 'tgov-p3-p2', 'amber'); a.flash('tgov-p3-dup'); }, wait: 4200 }),
      st12({ line: N12.at('h4', 'tell'), say: 'Tell people <b>early and plainly</b>: brief the mayor, publish a notice the same day, and send each affected family a letter with an apology.',
        side: ['Same day', 'Mayor and assembly briefed', 'Public notice on the city website', 'Letter and a call to each family', 'Report to the assembly later'], wait: 4200 }),
      st12({ line: N12.at('back'), say: fm('Ask for repayment <b>kindly</b>, with a help line and options for families who already spent it. After four weeks {0} of {1} have repaid.', BACK12, DUP12),
        on: ['tgov-p3-bc', 'tgov-p3-bb', 'tgov-p3-ba'], side: ['Putting it right', 'Bank transfer or counter payment', 'Instalments if needed', 'One named contact'], wait: 4400 }),
      st12({ line: N12.at('h5', 'rc'), say: 'Find the <b>root cause</b> by asking why until you reach a process: the bank changed its file layout, and the test still used the old one.',
        on: pipe12.concat(WH12), w: PW12.concat(YW12), run: function (a) { WH12.forEach(function (id, k) { a.later(k * 300, function () { a.flash(id); }); }); }, wait: 4400 }),
      st12({ line: N12.at('prev'), say: 'Prevention changes the process: a <b>control total</b> that blocks any file not equal to the plan, a second approver, and a dry run with the bank.',
        on: pipe12.concat(TL12), w: PW12, run: function (a) { K.tone(a, 'tgov-p3-p1', 'green'); }, wait: 4400 }),
      st12({ line: N12.at('h6', 'j1', 'j2', 'j3'), say: 'Stop, size, tell, fix, prevent. The cheapest control here was one line of code: <b>check the total before money leaves</b>.',
        on: pipe12.concat(TL12, ['tgov-p3-moral']), w: PW12, run: function (a) { K.tone(a, 'tgov-p3-p1', 'green'); } })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-japan-market': {
      facts: [
        ['概算要求', 'Ministries’ budget requests to the Ministry of Finance, due by the end of August each year'],
        ['政府予算案', 'The Cabinet’s draft budget, usually decided in late December, then voted by the Diet'],
        ['全省庁統一資格', 'One registration for bidding at all ministries, graded A to D by company size and record'],
        ['入札参加資格', 'Local governments keep their own lists of registered bidders'],
        ['Joint procurement', 'Several municipalities buying one system together, often with prefecture support'],
        ['Fiscal year', '1 April to 31 March for both national and local government']
      ],
      pitfalls: [
        'Pitching in January for “this year”: the budget was set months ago.',
        'Not registering as a bidder until a tender notice appears.',
        'Ignoring small towns, which together form a large share of the market.'
      ],
      uses: [
        'Building a sales plan that meets departments before their autumn budget requests.',
        'Watching tender notices from April to plan bid teams.',
        'Partnering with a package vendor to reach many municipalities.'
      ],
      interview: [
        { q: 'When should a vendor approach a city for a project starting next April?', a: 'In spring or early summer, so the department can include it in its autumn budget request before the assembly votes in February or March.' },
        { q: 'Who are the main sellers in Japan’s public IT market?', a: 'Large system integrators with partner chains, package vendors for local systems, and a growing group of cloud, SaaS and GovTech firms.' }
      ]
    },
    'gov-case-renewal': {
      facts: [
        ['Fit and gap', 'Comparing current work and customisations with a standard to decide what to drop, change or keep'],
        ['Add-on (オプション/別システム)', 'A function kept outside the standard system, connected through standard interfaces'],
        ['Migration rehearsal', 'A full trial load of production-like data, repeated until errors are near zero'],
        ['Reconciliation', 'Proving counts and totals match between the old and new systems'],
        ['Cut-over', 'The planned switch from old to new, usually with a freeze and a go/no-go check'],
        ['Hypercare', 'Extra support in the first weeks after go-live']
      ],
      pitfalls: [
        'Letting the vendor decide gaps, so business owners do not accept the result.',
        'Rehearsing with a small sample instead of all records.',
        'Going live without a written go/no-go rule based on totals.'
      ],
      uses: [
        'Running fit-and-gap workshops with each department.',
        'Tracking failed-record counts across rehearsals as a KPI.',
        'Planning a weekend cut-over around counter opening hours.'
      ],
      interview: [
        { q: 'What does a good go/no-go check look like for a tax system cut-over?', a: 'Record counts and money totals match between old and new, key test cases pass, and the business owner signs off; any mismatch means no go.' },
        { q: 'Why should the business, not the vendor, decide gaps?', a: 'Each gap is a choice about how staff work or what to pay for; the owner must live with it and explain it.' }
      ]
    },
    'gov-incident-payment': {
      facts: [
        ['Control total', 'A sum of amounts and counts checked against the plan before a file is sent'],
        ['Four-eyes check', 'A second person approves a payment run before it goes out'],
        ['Dry run', 'Sending a test file through the real path, without real money, after any change'],
        ['Containment', 'Stopping further damage first, while keeping evidence for the root cause'],
        ['5 whys', 'Asking why repeatedly until the cause is a process you can change'],
        ['再発防止策', 'Measures to prevent recurrence, often reported to the assembly and the public']
      ],
      pitfalls: [
        'Fixing data quietly before sizing and recording the incident.',
        'Blaming one person instead of the missing control.',
        'Waiting for every detail before telling the public.'
      ],
      uses: [
        'Adding a control-total check to every payment file.',
        'Agreeing with the bank on how file layout changes are announced and tested.',
        'Writing a plain-language public notice and family letter.'
      ],
      interview: [
        { q: 'A payment file was sent with duplicates. What do you do first?', a: 'Stop further runs and keep evidence, then size the impact, tell the right people early, put it right for those affected, and fix the root cause.' },
        { q: 'Which control would have caught this incident?', a: 'A control total comparing the file’s count and amount with the approved plan, blocking the send on any difference.' }
      ]
    }
  });
})();
