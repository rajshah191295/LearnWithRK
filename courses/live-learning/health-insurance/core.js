/* Health Insurance & Claims track: Foundations lessons (level 'core'): universal coverage and insurer types, the money flow, co-payments and the high-cost cap.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by exact text
 * (finder throws if a line is missing). Every step paints its full end state, so a deep link or a jump lands
 * on the same picture as playback. Every number on stage comes from the fixed data in the file, with checks
 * that throw if it drifts. Every class and id starts with hic1- (CSS: core.css).
 * People, companies and figures are fictional examples. Japan rules in outline, as of 2026.
 * General education, not legal, medical or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with values filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="hic1-li">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hic1-c hidden' }); };
  var node = function (id, x, y, w, h, t, html) { return I(id, x, y, html, { w: w, h: h, cls: 'hic1-node ' + t + ' hidden' }); };
  var tag = function (id, x, y, w, t, html) { return I(id, x, y, html, { w: w, cls: 'hic1-tag ' + t + ' hidden' }); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hic1-moral hidden' }); };
  var sidebox = function (id) { return I(id, 540, 16, '', { w: 244, cls: 'card gray hic1-side hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('health-insurance ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var list = function (on) { return (Array.isArray(on) ? on.join(' ') : on).split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {}, shown = list(on);
    shown.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (shown.length) a.show(shown);
  };
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Universal coverage: who insures whom ======================= */
  var kaCode = [
    '# 国民皆保険: universal coverage',
    '- Since 1961, everyone living in Japan must join a public plan',
    '- Which plan depends on your work and your age',
    '',
    '# Employee plans (被用者保険)',
    '- 健康保険組合: societies set up by large companies or groups',
    '- 協会けんぽ: one national insurer, mostly for small and mid firms',
    '- 共済組合: mutual aid associations for public servants',
    '- Dependants (被扶養者) are covered without their own premium',
    '',
    '# National Health Insurance (国民健康保険)',
    '- Self-employed, freelancers, people without a job, many retirees',
    '- Run by municipalities, together with the prefecture since 2018',
    '- No dependants: every household member is insured',
    '',
    '# Late-stage elderly system (後期高齢者医療制度)',
    '- Everyone aged 75 and over, since 2008',
    '- Run by a prefecture-wide union (広域連合)',
    '',
    '# One life, many insurers (fictional)',
    '- Haruto Kimura: student, large firm, startup, freelance, age 75',
    '',
    '# Takeaway',
    '- The insurer changes with your job and age; the cover never stops'
  ];
  var kaAt = finder('kaiho', kaCode);
  /* insurer kinds: [Japanese name, English name, who] */
  var KA_COLS = [
    ['健保組合', 'Health insurance society', 'Large companies'],
    ['協会けんぽ', 'Kyokai Kenpo', 'Small and mid firms'],
    ['国民健康保険', 'National Health Insurance', 'Self-employed and others'],
    ['後期高齢者医療', 'Late-stage elderly system', 'Everyone 75+']
  ];
  var KA_TONE = ['blue', 'purple', 'green', 'amber'];
  var KA_X = KA_COLS.map(function (c, k) { return 20 + k * 126; });
  /* Haruto's life: [age, column, insurer (each one is a different organisation)] */
  var KA_LIFE = [
    [20, 0, 'His father’s society'],
    [23, 0, 'Sakura Systems society'],
    [31, 1, 'Kyokai Kenpo'],
    [38, 2, 'Town NHI'],
    [75, 3, 'Prefecture union']
  ];
  var KA_KINDS = KA_LIFE.map(function (l) { return l[1]; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).length;
  if (KA_LIFE.length !== 5 || KA_KINDS !== 4 || KA_X[3] !== 398) throw new Error('kaiho: data');
  var KA_C = ids('hic1k-col', 4), KA_T = ids('hic1k-t', 5);
  var KA_ALL = KA_C.concat(KA_T, ['hic1k-intro', 'hic1k-grp', 'hic1k-me', 'hic1k-dep', 'hic1k-prem', 'hic1k-sum', 'hic1k-side', 'hic1k-moral']);
  /* put Haruto in a column at a life stage */
  var kaMe = function (a, k) {
    var l = KA_LIFE[k];
    a.text('hic1k-me', '<div class="hic1-who">🧑</div><b>' + f('Age {0}', l[0]) + '</b><small>' + l[2] + '</small>');
    a.move('hic1k-me', KA_X[l[1]] + 4, 196);
    mark(a, KA_C, KA_C[l[1]], 'hic1-hl');
    mark(a, KA_T, KA_T[k], 'hic1-hl');
  };
  var kaNone = function (a) { mark(a, KA_C, '', 'hic1-hl'); mark(a, KA_T, '', 'hic1-hl'); };
  S.push({
    level: 'core', id: 'hik-kaiho', title: 'Universal Coverage: Who Insures Whom', pillar: 'System', file: 'kaiho.md',
    tag: 'Everyone in Japan has public health insurance; <b>your job and age decide which insurer</b> holds your card.',
    code: kaCode.join('\n'),
    html:
      card('hic1k-intro', 30, 60, 470, 'blue', hd('国民皆保険 · universal coverage') +
        fld('Since', '1961') + fld('Who must join', 'Everyone living in Japan') + fld('Which plan', 'Set by work and age')) +
      I('hic1k-grp', 20, 26, 'Employee plans (被用者保険)', { w: 244, cls: 'hic1-grp hidden' }) +
      KA_COLS.map(function (c, k) {
        return node(KA_C[k], KA_X[k], 56, 118, 250, KA_TONE[k] + ' hic1-col', '<b>' + c[0] + '</b><small>' + c[1] + '</small><i>' + c[2] + '</i>');
      }).join('') +
      I('hic1k-me', KA_X[0] + 4, 196, '', { w: 110, cls: 'hic1-me hidden' }) +
      tag('hic1k-dep', 20, 316, 244, 'blue', '<b>Dependant</b> · covered with no premium of his own') +
      tag('hic1k-prem', 20, 316, 244, 'blue', '<b>Member</b> · premium shared with his employer') +
      KA_LIFE.map(function (l, k) {
        return I(KA_T[k], 20 + k * 100, 356, f('Age {0}', l[0]), { w: 92, cls: 'hic1-step hidden' });
      }).join('') +
      card('hic1k-sum', 30, 60, 470, 'green', '') +
      sidebox('hic1k-side') +
      moral('hic1k-moral', 'The insurer changes with your job and age; the cover never stops'),
    steps: [
      { line: kaAt('# 国民皆保険: universal coverage', '- Since 1961, everyone living in Japan must join a public plan', '- Which plan depends on your work and your age'), say: 'Since <b>1961</b>, everyone living in Japan must belong to a public health insurance plan: <b>国民皆保険</b>.', run: function (a) {
        side(a, 'hic1k-side', 'Universal coverage', ['No one chooses to stay out: joining is required by law.', 'Foreign residents staying longer than three months join too.', 'What differs is <b>which insurer</b> covers you.']);
        paint(a, KA_ALL, 'hic1k-intro hic1k-side'); kaNone(a);
      }, wait: 3600 },
      { line: kaAt('# Employee plans (被用者保険)', '- 健康保険組合: societies set up by large companies or groups', '- 協会けんぽ: one national insurer, mostly for small and mid firms'), say: 'Employees join an <b>employee plan</b>: a large company’s own <b>health insurance society</b>, or <b>Kyokai Kenpo</b> for most smaller firms.', run: function (a) {
        side(a, 'hic1k-side', 'Employee plans', ['<b>健康保険組合</b>: one company or an industry group runs its own insurer.', '<b>協会けんぽ</b>: one national insurer; its rate is set per prefecture.', 'Public servants: <b>共済組合</b> (mutual aid associations).']);
        paint(a, KA_ALL, 'hic1k-grp hic1k-col0 hic1k-col1 hic1k-side'); kaNone(a);
      }, wait: 4000 },
      { line: kaAt('# National Health Insurance (国民健康保険)', '- Self-employed, freelancers, people without a job, many retirees', '- Run by municipalities, together with the prefecture since 2018'), say: 'Everyone not in an employee plan and under 75 joins <b>National Health Insurance</b>, run by the city or town with the prefecture.', run: function (a) {
        side(a, 'hic1k-side', 'National Health Insurance', ['Self-employed people, freelancers, people between jobs, many retirees.', 'Municipalities run it; since 2018 the <b>prefecture</b> shares the role.', 'Premiums are set per household.']);
        paint(a, KA_ALL, 'hic1k-grp hic1k-col0 hic1k-col1 hic1k-col2 hic1k-side'); kaNone(a);
      }, wait: 3800 },
      { line: kaAt('# Late-stage elderly system (後期高齢者医療制度)', '- Everyone aged 75 and over, since 2008', '- Run by a prefecture-wide union (広域連合)'), say: 'At <b>75</b>, everyone moves to the <b>late-stage elderly system</b>, whatever plan they had before.', run: function (a) {
        side(a, 'hic1k-side', 'Age 75 and over', ['One system for everyone 75+, started in <b>2008</b>.', 'Each prefecture has a union of its municipalities (広域連合) that runs it.', 'Younger people’s plans help fund it (next lesson).']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-side'); kaNone(a);
      }, wait: 3800 },
      { line: kaAt('# One life, many insurers (fictional)', '- Haruto Kimura: student, large firm, startup, freelance, age 75', '- Dependants (被扶養者) are covered without their own premium'), say: 'Follow <b>Haruto Kimura</b>. At 20 he is a student and a <b>dependant</b> on his father’s society: covered, with no premium of his own.', run: function (a) {
        side(a, 'hic1k-side', 'Age 20: a dependant', ['His father works at a large manufacturer with its own society.', 'Haruto is a <b>被扶養者</b>: he uses the insurance but pays nothing.', 'Dependants exist only in employee plans.']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-dep hic1k-side ' + KA_T.join(' ')); kaMe(a, 0);
      }, wait: 4000 },
      { line: kaAt('- 健康保険組合: societies set up by large companies or groups'), say: 'At 23 he joins <b>Sakura Systems</b>, which has its own society. Same kind of insurer, but a <b>new insurer</b> and a new number.', run: function (a) {
        side(a, 'hic1k-side', 'Age 23: a member', ['Now he is the insured person (被保険者).', 'The premium is a share of his pay; the employer pays at least half.', 'His old eligibility ends; a new one starts the same day.']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-prem hic1k-side ' + KA_T.join(' ')); kaMe(a, 1);
      }, wait: 4000 },
      { line: kaAt('- 協会けんぽ: one national insurer, mostly for small and mid firms'), say: 'At 31 he moves to a 30-person startup with no society of its own, so he joins <b>Kyokai Kenpo</b>.', run: function (a) {
        side(a, 'hic1k-side', 'Age 31: a small firm', ['Small firms usually do not run a society.', 'Their staff join <b>協会けんぽ</b>, the largest single insurer.', 'Every job change means a new eligibility record.']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-prem hic1k-side ' + KA_T.join(' ')); kaMe(a, 2);
      }, wait: 3800 },
      { line: kaAt('- No dependants: every household member is insured'), say: 'At 38 he goes freelance and joins his town’s <b>National Health Insurance</b>. His wife and child are now members too, not dependants.', run: function (a) {
        side(a, 'hic1k-side', 'Age 38: freelance', ['NHI has <b>no dependants</b>: each person in the household is insured.', 'The household pays one premium bill.', 'There is no employer paying half any more.']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-side ' + KA_T.join(' ')); kaMe(a, 3);
      }, wait: 4000 },
      { line: kaAt('- Everyone aged 75 and over, since 2008'), say: 'At <b>75</b> he moves to the late-stage elderly system run by the prefecture’s union.', run: function (a) {
        side(a, 'hic1k-side', 'Age 75', ['The move happens on his 75th birthday.', 'He does not apply: the union sends his eligibility.', 'Most people over 75 pay 10% at the counter.']);
        paint(a, KA_ALL, KA_C.join(' ') + ' hic1k-grp hic1k-me hic1k-side ' + KA_T.join(' ')); kaMe(a, 4);
      }, wait: 3600 },
      { line: kaAt('# Takeaway', '- The insurer changes with your job and age; the cover never stops'), say: f('One life, <b>{0} insurers</b> of <b>{1} kinds</b>. Each change is a moment when claims can go to the wrong insurer.', KA_LIFE.length, KA_KINDS), run: function (a) {
        a.text('hic1k-sum', hd('Haruto’s cover, age 20 to 75') + fld('Insurers', KA_LIFE.length) + fld('Kinds of insurer', KA_KINDS) + fld('Days without cover', '0'));
        side(a, 'hic1k-side', 'Why it matters for claims', ['A clinic must bill the insurer of <b>that day</b>.', 'Out-of-date details are a top reason for returned claims.', 'Online eligibility checks help (lesson: My Number card).']);
        paint(a, KA_ALL, 'hic1k-sum hic1k-side hic1k-moral ' + KA_T.join(' ')); kaNone(a);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Where the money comes from and goes ======================= */
  var mfCode = [
    '# Three sources of money',
    '- Premiums: about half of national medical spending',
    '- Taxes (public funds): almost 4 in 10',
    '- Patients’ co-payments: about 1 in 8',
    '',
    '# One insurer up close (fictional)',
    '- Sakura Systems Health Insurance Society',
    '- 12,000 members and 9,000 dependants',
    '',
    '# Premium income',
    '- Monthly pay × premium rate, shared by employer and employee',
    '- 12,000 × ¥400,000 × 9% × 12 months = ¥5,184 million',
    '',
    '# Where it goes',
    '- Benefits: the insurer’s share of members’ medical bills',
    '- Contributions that support the elderly systems',
    '- Health programmes (check-ups, advice) and running costs',
    '',
    '# Not for profit',
    '- Goal: balance the year, not make money',
    '- Costs rise faster than pay: the rate goes up',
    '',
    '# Takeaway',
    '- A public insurer balances premiums against care and support'
  ];
  var mfAt = finder('money-flow', mfCode);
  /* national sources, rounded, recent years (% of national medical expenditure) */
  var MF_NAT = [['Premiums', 50, 'blue'], ['Public funds (taxes)', 38, 'amber'], ['Patients', 12, 'green']];
  /* the society, in ¥ million a year (fictional) */
  var MF = { mem: 12000, dep: 9000, pay: 400000, rate: 9, er: 5, ee: 4 };
  var MF_INC = MF.mem * MF.pay * MF.rate / 100 * 12 / 1e6;
  var MF_OUT = [['Benefits', 2600, 'blue'], ['Elderly support', 2100, 'amber'], ['Health programmes', 250, 'green'], ['Running costs', 150, 'gray']];
  var MF_SPEND = sum(MF_OUT.map(function (o) { return o[1]; }));
  var MF_BAL = MF_INC - MF_SPEND;
  var MF_BEN2 = MF_OUT[0][1] * 1.05;
  var MF_BAL2 = MF_INC - (MF_SPEND - MF_OUT[0][1] + MF_BEN2);
  var MF_MON = MF.pay * MF.rate / 100, MF_ER = MF.pay * MF.er / 100, MF_EE = MF.pay * MF.ee / 100;
  var MF_ELD = Math.round(1000 * MF_OUT[1][1] / MF_INC) / 10;
  if (sum(MF_NAT.map(function (n) { return n[1]; })) !== 100 || MF_INC !== 5184 || MF_SPEND !== 5100 || MF_BAL !== 84 ||
    MF_BEN2 !== 2730 || MF_BAL2 !== -46 || MF_MON !== 36000 || MF_ER + MF_EE !== MF_MON || MF_ELD !== 40.5) throw new Error('money-flow: data');
  var MF_SC = 0.09; /* px per ¥ million */
  var MF_O = ids('hic1m-o', 4);
  var mfX = function (ben) {
    var x = 30, out = [];
    MF_OUT.forEach(function (o, k) { var v = k === 0 ? ben : o[1]; out.push([x, Math.round(v * MF_SC)]); x += v * MF_SC; });
    return out;
  };
  var MF_ALL = MF_O.concat(['hic1m-nat', 'hic1m-natl', 'hic1m-soc', 'hic1m-calc', 'hic1m-inc', 'hic1m-incl', 'hic1m-outl', 'hic1m-leg', 'hic1m-eld', 'hic1m-side', 'hic1m-moral']);
  /* show the outflow bars, the first n of them, with benefits at `ben` */
  var mfBars = function (a, n, ben) {
    var xs = mfX(ben);
    MF_O.forEach(function (id, k) { a.move(id, Math.round(xs[k][0]), 262); a.css(id, 'width', xs[k][1] + 'px'); });
    a.text('hic1m-o0', ben >= 2000 ? f('Benefits {0}', num(ben)) : '');
    return MF_O.slice(0, n).join(' ');
  };
  var mfLeg = function (a, n, ben, hl) {
    var rows = MF_OUT.slice(0, n).map(function (o, k) {
      return '<tr' + (k === hl ? ' class="hic1-hl"' : '') + '><td>' + o[0] + '</td><td class="hic1-n">' + num(k === 0 ? ben : o[1]) + '</td></tr>';
    }).join('');
    a.text('hic1m-leg', '<table class="hic1-tbl"><tr><th>' + 'Spending' + '</th><th class="hic1-n">' + '¥ million' + '</th></tr>' + rows + '</table>');
  };
  S.push({
    level: 'core', id: 'hik-money-flow', title: 'Where the Money Comes From and Goes', pillar: 'Money', file: 'money.md',
    tag: 'Premiums, taxes and co-payments fund care; a public insurer <b>balances the year</b> instead of making a profit.',
    code: mfCode.join('\n'),
    html:
      I('hic1m-nat', 30, 70, MF_NAT.map(function (n) {
        return '<span class="' + n[2] + '" style="width:' + n[1] + '%">' + n[1] + '%</span>';
      }).join(''), { w: 470, cls: 'hic1-stack hidden' }) +
      card('hic1m-natl', 30, 130, 470, 'gray', hd('Who pays for medical care in Japan (rounded)') +
        MF_NAT.map(function (n) { return fld(n[0], n[1] + '%'); }).join('')) +
      card('hic1m-soc', 30, 20, 470, 'blue', hd('Sakura Systems Health Insurance Society (fictional)') +
        fld('Members · dependants', num(MF.mem) + ' · ' + num(MF.dep)) + fld('Average monthly pay', yen(MF.pay))) +
      card('hic1m-calc', 30, 128, 470, 'gray', hd(f('Premium per member: {0}% of pay', MF.rate)) +
        fld(f('Employer {0}%', MF.er), yen(MF_ER)) + fld(f('Employee {0}%', MF.ee), yen(MF_EE)) + fld('Total each month', yen(MF_MON))) +
      I('hic1m-incl', 30, 196, f('Premium income: ¥{0} million a year', num(MF_INC)), { w: 470, cls: 'hic1-cap hidden' }) +
      I('hic1m-inc', 30, 218, f('Income {0}', num(MF_INC)), { w: Math.round(MF_INC * MF_SC), h: 34, cls: 'hic1-bar blue hidden' }) +
      I('hic1m-outl', 30, 300, 'Spending, same scale', { w: 300, cls: 'hic1-cap hidden' }) +
      MF_OUT.map(function (o, k) { return I(MF_O[k], 30, 262, '', { w: 10, h: 34, cls: 'hic1-bar ' + o[2] + ' hidden' }); }).join('') +
      card('hic1m-leg', 250, 300, 250, 'gray', '') +
      card('hic1m-eld', 30, 318, 210, 'amber', hd('Elderly support') + '<div class="hic1-big">' + MF_ELD + '%</div><small class="hic1-cap">' + 'of premium income' + '</small>') +
      sidebox('hic1m-side') +
      moral('hic1m-moral', 'A public insurer balances premiums against care and support'),
    steps: [
      { line: mfAt('# Three sources of money', '- Premiums: about half of national medical spending', '- Taxes (public funds): almost 4 in 10', '- Patients’ co-payments: about 1 in 8'), say: 'Japan’s medical care is paid from three sources: <b>premiums</b> (about half), <b>taxes</b> (almost 4 in 10) and <b>patients</b> (about 1 in 8).', run: function (a) {
        side(a, 'hic1m-side', 'Three sources', ['Shares are rounded and move a little each year.', 'Taxes flow mostly to NHI and the 75+ system.', 'Patients pay through co-payments at the counter.']);
        paint(a, MF_ALL, 'hic1m-nat hic1m-natl hic1m-side');
      }, wait: 4000 },
      { line: mfAt('# One insurer up close (fictional)', '- Sakura Systems Health Insurance Society', '- 12,000 members and 9,000 dependants'), say: f('Zoom in on one insurer: the fictional <b>Sakura Systems</b> society, with {0} members and {1} dependants.', num(MF.mem), num(MF.dep)), run: function (a) {
        side(a, 'hic1m-side', 'A health insurance society', ['Set up by one company group for its staff.', 'Run by a board with employer and employee members.', 'It sets its own premium rate within legal limits.']);
        paint(a, MF_ALL, 'hic1m-soc hic1m-side');
      }, wait: 3600 },
      { line: mfAt('# Premium income', '- Monthly pay × premium rate, shared by employer and employee'), say: f('The premium is a share of pay. At {0}% of {1}, that is {2} a month; here the employer pays {3}.', MF.rate, yen(MF.pay), yen(MF_MON), yen(MF_ER)), run: function (a) {
        side(a, 'hic1m-side', 'Premium = pay × rate', ['Pay is grouped into bands (標準報酬月額).', 'The employer pays at least half; some societies pay more.', 'Dependants add no premium.']);
        paint(a, MF_ALL, 'hic1m-soc hic1m-calc hic1m-side');
      }, wait: 4000 },
      { line: mfAt('- 12,000 × ¥400,000 × 9% × 12 months = ¥5,184 million'), say: f('Across {0} members and 12 months, premium income is <b>¥{1} million</b> a year (simplified: monthly pay only).', num(MF.mem), num(MF_INC)), run: function (a) {
        side(a, 'hic1m-side', 'Income', ['Bonuses also carry premiums; we leave them out here.', 'Income moves with pay and headcount, not with illness.']);
        mfBars(a, 0, MF_OUT[0][1]);
        paint(a, MF_ALL, 'hic1m-soc hic1m-calc hic1m-inc hic1m-incl hic1m-side');
      }, wait: 3800 },
      { line: mfAt('# Where it goes', '- Benefits: the insurer’s share of members’ medical bills'), say: f('The biggest outflow is <b>benefits</b>: the insurer’s share of every bill its members ran up, ¥{0} million.', num(MF_OUT[0][1])), run: function (a) {
        side(a, 'hic1m-side', 'Benefits', ['Paid through the claims system (レセプト), month by month.', 'The patient paid the co-payment; the insurer pays the rest.']);
        var on = mfBars(a, 1, MF_OUT[0][1]); mfLeg(a, 1, MF_OUT[0][1], 0);
        paint(a, MF_ALL, 'hic1m-soc hic1m-calc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
      }, wait: 3800 },
      { line: mfAt('- Contributions that support the elderly systems'), say: f('Next: <b>contributions to the elderly systems</b>, ¥{0} million or <b>{1}%</b> of premium income, money that never reaches its own members.', num(MF_OUT[1][1]), MF_ELD), run: function (a) {
        side(a, 'hic1m-side', 'Supporting older people', ['The 75+ system is funded about <b>half by taxes</b>, about 40% by younger plans and about 10% by its own members.', 'Costs for people aged 65–74 are also shared between plans.']);
        var on = mfBars(a, 2, MF_OUT[0][1]); mfLeg(a, 2, MF_OUT[0][1], 1);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-eld hic1m-side ' + on);
      }, wait: 4200 },
      { line: mfAt('- Health programmes (check-ups, advice) and running costs'), say: 'Smaller items: <b>health programmes</b> such as check-ups and lifestyle advice, and the costs of running the society.', run: function (a) {
        side(a, 'hic1m-side', 'Prevention and running costs', ['Insurers must offer check-ups to members aged 40–74 (特定健診).', 'Prevention is the one lever an insurer controls directly.']);
        var on = mfBars(a, 4, MF_OUT[0][1]); mfLeg(a, 4, MF_OUT[0][1], 2);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
      }, wait: 3800 },
      { line: mfAt('# Not for profit', '- Goal: balance the year, not make money'), say: f('Spending is ¥{0} million against income of ¥{1} million: a small surplus of <b>¥{2} million</b>. The goal is balance, not profit.', num(MF_SPEND), num(MF_INC), num(MF_BAL)), run: function (a) {
        side(a, 'hic1m-side', 'Balance', [f('Surplus: ¥{0} million ({1}% of income).', MF_BAL, Math.round(1000 * MF_BAL / MF_INC) / 10), 'Surpluses go to reserves or a lower rate.', 'There are no shareholders.']);
        var on = mfBars(a, 4, MF_OUT[0][1]); mfLeg(a, 4, MF_OUT[0][1], -1);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
      }, wait: 4000 },
      { line: mfAt('- Costs rise faster than pay: the rate goes up'), say: f('If benefits rise just <b>5%</b> to ¥{0} million, the year ends ¥{1} million short. The usual answer is a higher premium rate.', num(MF_BEN2), num(-MF_BAL2)), run: function (a) {
        side(a, 'hic1m-side', 'Under pressure', ['An ageing population raises both benefits and elderly support.', 'Some societies with high costs have closed and moved their staff to 協会けんぽ.']);
        var on = mfBars(a, 4, MF_BEN2); mfLeg(a, 4, MF_BEN2, 0);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-leg hic1m-side ' + on);
        a.flash('hic1m-o0');
      }, wait: 4000 },
      { line: mfAt('# Takeaway', '- A public insurer balances premiums against care and support'), say: 'A public insurer is a <b>balancing machine</b>: premiums in; care, elderly support and prevention out.', run: function (a) {
        side(a, 'hic1m-side', 'Remember', ['Three sources: premiums, taxes, co-payments.', 'Benefits and elderly support are the big outflows.', 'Balance, not profit.']);
        var on = mfBars(a, 4, MF_OUT[0][1]); mfLeg(a, 4, MF_OUT[0][1], -1);
        paint(a, MF_ALL, 'hic1m-soc hic1m-inc hic1m-incl hic1m-outl hic1m-side hic1m-moral ' + on);
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Co-payments and the high-cost cap ======================= */
  var cpCode = [
    '# Who pays what at the counter (as of 2026)',
    '- Before primary school: 20%',
    '- From school age to 69: 30%',
    '- Age 70–74: 20% (30% with working-level income)',
    '- Age 75 and over: 10% (20% or 30% by income)',
    '- Many municipalities also help with children’s share',
    '',
    '# High-cost medical expense benefit (高額療養費)',
    '- A monthly cap on what one person pays, set by age and income',
    '- Middle band, under 70 (2025 table): ¥80,100 + (total − ¥267,000) × 1%',
    '- From the 4th capped month in 12 months, the cap falls to ¥44,400',
    '',
    '# One month in hospital (fictional)',
    '- Total cost ¥800,000; 30% would be ¥240,000',
    '- Cap ¥85,430, so the insurer pays ¥154,570 more',
    '',
    '# At the counter',
    '- With a My Number card (or a limit certificate), pay only the cap',
    '- Not counted: meals, private-room charges, uninsured care',
    '',
    '# Takeaway',
    '- The rate sets the share; the cap limits the worst month'
  ];
  var cpAt = finder('copay', cpCode);
  /* [rate %, age label, tone] */
  var CP_AGE = [[20, 'Before school', 'green'], [30, 'School age to 69', 'blue'], [20, 'Age 70–74', 'purple'], [10, 'Age 75+', 'amber']];
  var CP = { total: 800000, rate: 30, base: 80100, thr: 267000, many: 44400 };
  var CP_30 = CP.total * CP.rate / 100;
  var CP_CAP = CP.base + (CP.total - CP.thr) / 100;
  var CP_HC = CP_30 - CP_CAP;
  var CP_INS = CP.total - CP_30;
  if (CP_30 !== 240000 || CP_CAP !== 85430 || CP_HC !== 154570 || CP_INS !== 560000 || CP_INS + CP_HC + CP_CAP !== CP.total) throw new Error('copay: data');
  var CP_SC = 470 / CP.total;
  var CP_S = ids('hic1c-s', 4), CP_X = ['hic1c-x0', 'hic1c-x2', 'hic1c-x3'];
  var CP_BARS = ['hic1c-bi', 'hic1c-bp', 'hic1c-bh'];
  var CP_ALL = CP_S.concat(CP_X, CP_BARS, ['hic1c-who', 'hic1c-cap', 'hic1c-l0', 'hic1c-l1', 'hic1c-l2', 'hic1c-bt', 'hic1c-desk', 'hic1c-side', 'hic1c-moral']);
  /* the cost bar: insurer 70%, then patient (all 30%, or cap + high-cost benefit) */
  var cpBar = function (a, capped) {
    var wi = Math.round(CP_INS * CP_SC), wp = Math.round((capped ? CP_CAP : CP_30) * CP_SC), wh = Math.round(CP_HC * CP_SC);
    a.css('hic1c-bi', 'width', wi + 'px'); a.move('hic1c-bi', 30, 214);
    a.css('hic1c-bh', 'width', wh + 'px'); a.move('hic1c-bh', 30 + wi, 214);
    a.css('hic1c-bp', 'width', wp + 'px'); a.move('hic1c-bp', 30 + wi + (capped ? wh : 0), 214);
    a.text('hic1c-l0', fld('Insurer (70%)', yen(CP_INS)));
    a.text('hic1c-l1', capped ? fld('High-cost benefit', yen(CP_HC)) : '');
    a.text('hic1c-l2', fld(capped ? 'Patient pays (cap)' : 'Patient (30%)', yen(capped ? CP_CAP : CP_30)));
  };
  S.push({
    level: 'core', id: 'hik-copay', title: 'Co-payments and the High-Cost Cap', pillar: 'Patients', file: 'copay.md',
    tag: 'The patient pays <b>10–30%</b> by age and income, and a <b>monthly cap</b> stops a big bill from ruining anyone.',
    code: cpCode.join('\n'),
    html:
      CP_AGE.map(function (c, k) {
        return node(CP_S[k], 30 + k * 120, 50, 110, 84, c[2], '<span class="hic1-big">' + c[0] + '%</span><small>' + c[1] + '</small>');
      }).join('') +
      tag('hic1c-x0', 30, 150, 110, 'green', 'Many towns cover this') +
      tag('hic1c-x2', 270, 150, 110, 'purple', '30% with working-level income') +
      tag('hic1c-x3', 390, 150, 110, 'amber', '20% or 30% by income') +
      card('hic1c-who', 30, 30, 200, 'blue', '<div class="hic1-who">🧑‍💼</div>' + hd('Aoi Tanaka, 45') + '<small class="hic1-cap">' + 'Middle income band · 10 days in hospital in May' + '</small>') +
      card('hic1c-cap', 250, 30, 250, 'purple', hd('Monthly cap (middle band, under 70)') +
        '<small class="hic1-cap">' + '¥80,100 + (¥800,000 − ¥267,000) × 1%' + '</small>' + fld('Cap', yen(CP_CAP))) +
      I('hic1c-bt', 30, 190, f('Total cost of the month: {0}', yen(CP.total)), { w: 470, cls: 'hic1-cap hidden' }) +
      I('hic1c-bi', 30, 214, 'Insurer', { w: 329, h: 36, cls: 'hic1-bar blue hidden' }) +
      I('hic1c-bh', 359, 214, '', { w: 91, h: 36, cls: 'hic1-bar purple hidden' }) +
      I('hic1c-bp', 359, 214, '', { w: 141, h: 36, cls: 'hic1-bar red hidden' }) +
      I('hic1c-l0', 30, 262, '', { w: 230, cls: 'hic1-bl blue hidden' }) +
      I('hic1c-l1', 270, 262, '', { w: 230, cls: 'hic1-bl purple hidden' }) +
      I('hic1c-l2', 270, 300, '', { w: 230, cls: 'hic1-bl red hidden' }) +
      card('hic1c-desk', 30, 300, 230, 'green', '') +
      sidebox('hic1c-side') +
      moral('hic1c-moral', 'The rate sets the share; the cap limits the worst month'),
    steps: [
      { line: cpAt('# Who pays what at the counter (as of 2026)', '- From school age to 69: 30%'), say: 'At the counter, most adults pay <b>30%</b> of the cost; the insurer pays the other 70%.', run: function (a) {
        side(a, 'hic1c-side', 'The co-payment', ['Called 一部負担金 or 窓口負担.', 'The rate is set by law, the same for every insurer.', 'The clinic claims the rest from the insurer.']);
        paint(a, CP_ALL, 'hic1c-s1 hic1c-side'); mark(a, CP_S, 'hic1c-s1', 'hic1-hl');
      }, wait: 3400 },
      { line: cpAt('- Before primary school: 20%', '- Age 70–74: 20% (30% with working-level income)', '- Age 75 and over: 10% (20% or 30% by income)'), say: 'Young children pay <b>20%</b>, people aged 70–74 pay <b>20%</b>, and people 75 and over pay <b>10%</b>.', run: function (a) {
        side(a, 'hic1c-side', 'By age', ['Children pay 20% until they start primary school.', 'From 70 the share falls, because older people use more care.']);
        paint(a, CP_ALL, CP_S.join(' ') + ' hic1c-side'); mark(a, CP_S, CP_S.join(' '), 'hic1-hl');
      }, wait: 3600 },
      { line: cpAt('- Age 70–74: 20% (30% with working-level income)', '- Age 75 and over: 10% (20% or 30% by income)', '- Many municipalities also help with children’s share'), say: 'Older people with higher incomes pay more (<b>20% or 30%</b>), and many towns pay children’s share for them.', run: function (a) {
        side(a, 'hic1c-side', 'By income', ['Over 70 with income like a worker’s: 30%.', 'Since October 2022 some people 75+ pay 20%.', 'Child aid (子ども医療費助成) differs by town.']);
        paint(a, CP_ALL, CP_S.join(' ') + ' ' + CP_X.join(' ') + ' hic1c-side'); mark(a, CP_S, '', 'hic1-hl');
      }, wait: 4000 },
      { line: cpAt('# One month in hospital (fictional)', '- Total cost ¥800,000; 30% would be ¥240,000'), say: f('Aoi Tanaka, 45, spends 10 days in hospital. The month costs {0}; at 30% she would owe <b>{1}</b>.', yen(CP.total), yen(CP_30)), run: function (a) {
        side(a, 'hic1c-side', 'A big month', ['Surgery and a hospital stay add up fast.', f('{0} is a lot for most households.', yen(CP_30)), 'This is where the cap comes in.']);
        cpBar(a, false);
        paint(a, CP_ALL, 'hic1c-who hic1c-bt hic1c-bi hic1c-bp hic1c-l0 hic1c-l2 hic1c-side');
      }, wait: 4000 },
      { line: cpAt('# High-cost medical expense benefit (高額療養費)', '- A monthly cap on what one person pays, set by age and income'), say: 'The <b>high-cost medical expense benefit</b> caps what one person pays in a calendar month, by age and income.', run: function (a) {
        side(a, 'hic1c-side', '高額療養費', ['Counted per person, per month, per hospital or clinic (with rules for adding them up).', 'Lower incomes have lower caps.', 'Part of every public plan.']);
        cpBar(a, false);
        paint(a, CP_ALL, 'hic1c-who hic1c-bt hic1c-bi hic1c-bp hic1c-l0 hic1c-l2 hic1c-side');
      }, wait: 3800 },
      { line: cpAt('- Middle band, under 70 (2025 table): ¥80,100 + (total − ¥267,000) × 1%'), say: f('For her income band the cap is ¥80,100 plus 1% of the cost above ¥267,000: <b>{0}</b>.', yen(CP_CAP)), run: function (a) {
        side(a, 'hic1c-side', 'The formula', ['Middle band: yearly income of roughly ¥3.7–7.7 million.', 'The fixed part is most of the cap; the 1% part grows slowly.', 'Caps are under review from 2026: check the current table.']);
        cpBar(a, false);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bp hic1c-l0 hic1c-l2 hic1c-side');
      }, wait: 4200 },
      { line: cpAt('- Cap ¥85,430, so the insurer pays ¥154,570 more'), say: f('So she pays <b>{0}</b> and the insurer pays <b>{1}</b> more. Her share falls from 30% to about {2}%.', yen(CP_CAP), yen(CP_HC), Math.round(100 * CP_CAP / CP.total)), run: function (a) {
        side(a, 'hic1c-side', 'The benefit', [f('High-cost benefit: {0}.', yen(CP_HC)), 'The insurer bears it, on top of its 70%.', 'Big bills are exactly what insurance is for.']);
        cpBar(a, true);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bh hic1c-bp hic1c-l0 hic1c-l1 hic1c-l2 hic1c-side');
      }, wait: 4000 },
      { line: cpAt('- From the 4th capped month in 12 months, the cap falls to ¥44,400'), say: f('If she needs care again and hits the cap often, from the <b>4th capped month</b> in 12 months her cap falls to {0}.', yen(CP.many)), run: function (a) {
        side(a, 'hic1c-side', 'Long illness', ['Called 多数回該当.', 'It protects people on long treatment, such as cancer care.', f('{0} a month instead of about {1}.', yen(CP.many), yen(CP_CAP))]);
        cpBar(a, true);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bh hic1c-bp hic1c-l0 hic1c-l1 hic1c-l2 hic1c-side');
      }, wait: 4000 },
      { line: cpAt('# At the counter', '- With a My Number card (or a limit certificate), pay only the cap', '- Not counted: meals, private-room charges, uninsured care'), say: 'With her <b>My Number card</b> the hospital sees her income band and charges only the cap. Meals and private rooms are <b>not</b> counted.', run: function (a) {
        a.text('hic1c-desk', hd('At the hospital desk') + fld('She pays', yen(CP_CAP)) + fld('Plus meals, room extras', 'not capped'));
        side(a, 'hic1c-side', 'No big up-front bill', ['Without it she could pay 30% and claim the rest back later.', 'A limit certificate (限度額適用認定証) does the same job.']);
        cpBar(a, true);
        paint(a, CP_ALL, 'hic1c-who hic1c-cap hic1c-bt hic1c-bi hic1c-bh hic1c-bp hic1c-l0 hic1c-l1 hic1c-desk hic1c-side');
      }, wait: 4200 },
      { line: cpAt('# Takeaway', '- The rate sets the share; the cap limits the worst month'), say: 'Two numbers explain what a patient pays: the <b>rate</b> by age and income, and the <b>monthly cap</b>.', run: function (a) {
        side(a, 'hic1c-side', 'Remember', ['10%, 20% or 30% at the counter.', 'A monthly cap per person.', 'Insurers carry the big bills.']);
        cpBar(a, true);
        paint(a, CP_ALL, CP_S.join(' ') + ' hic1c-side hic1c-moral'); mark(a, CP_S, '', 'hic1-hl');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hik-kaiho': {
      facts: [
        ['国民皆保険', 'Universal health insurance: every resident must join a public plan (since 1961).'],
        ['被保険者 / 被扶養者', 'Insured person / dependant. Dependants exist only in employee plans and pay no premium of their own.'],
        ['健康保険組合', 'Health insurance society set up by a large company or an industry group.'],
        ['協会けんぽ', 'Japan Health Insurance Association: one national insurer for staff of firms without a society; rates set per prefecture.'],
        ['共済組合', 'Mutual aid associations covering national and local public servants and private-school staff.'],
        ['国民健康保険', 'National Health Insurance for people outside employee plans and under 75; municipalities and prefectures run it.'],
        ['後期高齢者医療制度', 'The system for everyone 75+ (and some people 65–74 with disabilities), run by a union of municipalities in each prefecture.']
      ],
      pitfalls: [
        'Thinking “the government” is one insurer: there are thousands of insurers, and each claim must go to the right one.',
        'Forgetting that a job change ends the old eligibility the same day: care after that must not be billed to the old insurer.',
        'Assuming NHI has dependants: each household member is insured, and the household pays the premium.'
      ],
      uses: [
        'Clinic reception checks which insurer covers the patient on the day of the visit.',
        'HR teams enrol new staff in the company society or 協会けんぽ and remove leavers.',
        'System vendors keep insurer numbers (保険者番号) and member numbers in every claim.'
      ],
      interview: [
        { q: 'Which public plan covers a 40-year-old freelance designer, and her 10-year-old son?', a: 'Both are in their municipality’s National Health Insurance. NHI has no dependants, so the son is an insured member of the same household, and the household pays the premium.' },
        { q: 'Why do job changes matter so much for claims?', a: 'Eligibility moves to a new insurer on the day of the change. A claim sent to the old insurer is returned, which delays payment and adds rework.' }
      ]
    },
    'hik-money-flow': {
      facts: [
        ['国民医療費', 'National medical care expenditure: the yearly total of insured care, reported by MHLW.'],
        ['保険料 / 公費 / 患者負担', 'Premiums, public funds (taxes) and patient payments: the three sources, roughly 50 / 38 / 12%.'],
        ['標準報酬月額', 'Standard monthly remuneration: pay grouped into bands, the base for employee premiums.'],
        ['後期高齢者支援金', 'Support contribution younger plans pay toward the 75+ system.'],
        ['前期高齢者納付金', 'Payments that share the cost of people aged 65–74 fairly between plans.'],
        ['特定健診・特定保健指導', 'Specific health check-ups and guidance insurers must offer to members aged 40–74.']
      ],
      pitfalls: [
        'Reading a health insurance society like a company: surpluses lower the rate or go to reserves; there is no profit target.',
        'Ignoring elderly support: for many societies it is a large share of premium income and outside their control.',
        'Mixing up national shares (premiums, taxes, patients) with one insurer’s budget.'
      ],
      uses: [
        'Society boards set next year’s premium rate from forecasts of benefits and elderly support.',
        'Consultants model the effect of ageing members on a society’s balance.',
        'Insurers judge health programmes by their effect on future benefits.'
      ],
      interview: [
        { q: 'A society’s benefits rise 5% while pay stays flat. What happens?', a: 'Income stays flat while spending grows, so the surplus turns into a deficit. The society draws on reserves and usually raises its premium rate; some societies in this position have closed and moved members to 協会けんぽ.' },
        { q: 'Why does a society spend money on check-ups?', a: 'It is required for members aged 40–74, and preventing serious illness lowers future benefits. It is the one cost lever an insurer controls directly.' }
      ]
    },
    'hik-copay': {
      facts: [
        ['一部負担金', 'The co-payment at the counter: 10%, 20% or 30% by age and income.'],
        ['高額療養費', 'High-cost medical expense benefit: a monthly cap per person, set by age and income.'],
        ['限度額適用認定証', 'Limit certificate: lets a hospital charge only the cap; the My Number card can do the same.'],
        ['多数回該当', 'From the 4th capped month in 12 months, a lower cap applies.'],
        ['世帯合算', 'Adding up a household’s bills in the same insurer to reach the cap (with a minimum per bill for under-70s).'],
        ['子ども医療費助成', 'Municipal aid that pays all or part of children’s co-payments; rules differ by town.']
      ],
      pitfalls: [
        'Quoting the cap formula as permanent: the government has been revising the caps; check the current MHLW table.',
        'Counting meals, private-room charges or uninsured care toward the cap: they are not included.',
        'Thinking the cap is per year: it is per calendar month, so a stay from 25 May to 5 June is two months.'
      ],
      uses: [
        'Hospital billing staff apply the right cap at discharge from the patient’s eligibility data.',
        'Insurers pay high-cost benefits directly or refund members who paid the full 30%.',
        'Private insurers design products around what the cap leaves unpaid.'
      ],
      interview: [
        { q: 'A 45-year-old in the middle band has a ¥800,000 month. What does she pay?', a: '¥80,100 + (¥800,000 − ¥267,000) × 1% = ¥85,430. The insurer pays its 70% (¥560,000) plus the high-cost benefit (¥154,570).' },
        { q: 'Why does a hospital stay across two months cost a patient more?', a: 'The cap applies per calendar month, so each month has its own cap. One stay split across two months can hit two caps.' }
      ]
    }
  });
})();
