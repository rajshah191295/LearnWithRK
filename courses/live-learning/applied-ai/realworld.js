/* Applied AI track — real-world lessons: proving impact with A/B tests, build vs buy & ROI,
 * and one AI product end to end.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (the same values the Python code
 * would produce), with a check that throws if it drifts. Every step sets its end state explicitly,
 * so fast-forward (a.instant) lands on the same picture as live playback.
 * CSS: realworld.css. Every class and element id is prefixed ap4-. */
(function () {
  'use strict';
  var AND_J = ' and ';   /* list joiner; translated via force.json */
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var wire = function (id, d, cls, mk) {
    return '<path id="' + id + '" class="wire ' + (cls || '') + '" d="' + d + '" pathLength="1"' +
      (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  /* 12345.6 -> "12,346" */
  var commas = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var money = function (v) { return (v < 0 ? '−$' : '$') + commas(Math.abs(v)); };
  var kusd = function (v) { return (v < 0 ? '−$' : '+$') + Math.round(Math.abs(v) / 1000) + 'k'; };
  var pc = function (v, d) { return (100 * v).toFixed(d === undefined ? 2 : d) + '%'; };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var w100 = function (v) { return (100 * clamp(v)).toFixed(1) + '%'; };
  /* erfc via Abramowitz & Stegun 7.1.26 (error < 1.5e-7) — what Python's math.erfc returns */
  var erfc = function (x) {
    var t = 1 / (1 + 0.3275911 * x);
    var y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return y * Math.exp(-x * x);
  };

  var S = [];

  /* ======================= 1. Proving impact with A/B tests ======================= */
  var AB = { A: { v: 12000, o: 504 }, B: { v: 12000, o: 588 } };
  var AB_RA = AB.A.o / AB.A.v, AB_RB = AB.B.o / AB.B.v;
  var AB_DIFF = AB_RB - AB_RA, AB_LIFT = AB_DIFF / AB_RA;
  var AB_P = (AB.A.o + AB.B.o) / (AB.A.v + AB.B.v);
  var AB_SE = Math.sqrt(AB_P * (1 - AB_P) * (1 / AB.A.v + 1 / AB.B.v));
  var AB_Z = AB_DIFF / AB_SE;
  var AB_PV = erfc(AB_Z / Math.SQRT2);
  var AB_BASE = 0.042, AB_MDE = 0.008;           /* planned: last month's rate, smallest gap worth finding */
  var AB_N = 16 * AB_BASE * (1 - AB_BASE) / (AB_MDE * AB_MDE);
  var AB_TRAFFIC = 300000, AB_AOV = 40;          /* visitors per month, average order value */
  var AB_VALUE = AB_DIFF * AB_TRAFFIC * AB_AOV;
  var AB_AUC = [0.86, 0.91];
  if (pc(AB_RA) !== '4.20%' || pc(AB_RB) !== '4.90%' || pc(AB_LIFT, 1) !== '16.7%' || AB_Z.toFixed(2) !== '2.60' ||
    AB_PV.toFixed(3) !== '0.009' || !(AB_PV < 0.05) || Math.round(AB_N) !== 10059 || AB.A.v < AB_N ||
    Math.round(AB_VALUE) !== 84000 || pc(AB_P) !== '4.55%') throw new Error('ab-testing: data');
  var AB_SCALE = 0.06;                           /* bar = rate / 6% */

  var abCard = function (g, x, title, tn) {
    var p = 'ap4-ab-' + g;
    return I(p, x, 84, '<div class="hd">' + title + '</div>' +
      '<div class="field"><i>visitors</i><b id="' + p + 'v">–</b></div>' +
      '<div class="field"><i>orders</i><b id="' + p + 'o">–</b></div>' +
      '<div class="field"><i>conversion</i><span class="ap4-bar"><i id="' + p + 'b"></i></span><b id="' + p + 'r">–</b></div>',
      { w: 360, cls: 'card ' + tn + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'ab-testing', title: 'Proving Impact with A/B Tests', pillar: 'Experiments', file: 'ab_test.py',
    tag: 'Split real users at random, compare <b>conversion</b>, and check the gap is bigger than luck before you claim the AI made money.',
    code: [
      'import math',
      '',
      '# ShopCo: old recommender (A) vs new model (B)',
      'def group(user_id):',
      '    return "AB"[hash_id(user_id) % 2]  # 50/50',
      '',
      'A = {"visitors": 12000, "orders": 504}',
      'B = {"visitors": 12000, "orders": 588}',
      'rate = lambda g: g["orders"] / g["visitors"]',
      'lift = (rate(B) - rate(A)) / rate(A)  # +16.7%',
      '',
      '# two-proportion z-test: bigger than luck?',
      'p = (504 + 588) / 24000     # pooled rate',
      'se = math.sqrt(p * (1 - p) * (2 / 12000))',
      'z = (rate(B) - rate(A)) / se          # 2.60',
      'p_value = math.erfc(z / math.sqrt(2)) # .009',
      'significant = p_value < 0.05          # True',
      '',
      '# plan BEFORE the test (80% power, 5% alpha)',
      'base, mde = 0.042, 0.008  # rate, gap to find',
      'n = 16 * base * (1 - base) / mde**2   # 10,059',
      '',
      '# value: extra orders x average order value',
      'extra = (rate(B) - rate(A)) * 300_000 * 40'
    ].join('\n'),
    html: svg(
      wire('ap4-ab-wa', 'M360,48 L210,82', '', true) +
      wire('ap4-ab-wb', 'M440,48 L590,82', '', true)
    ) +
      I('ap4-ab-src', 235, 14, 'ShopCo · <b>' + commas(AB.A.v + AB.B.v) + '</b> visitors · random 50 / 50', { w: 330, cls: 'chip blue ap4-cc hidden' }) +
      abCard('a', 30, 'A · control — current recommender', 'gray') +
      abCard('b', 410, 'B · treatment — new AI model', 'blue') +
      I('ap4-ab-lift', 30, 240, '<div class="hd">lift</div>' +
        '<div class="field"><i>B − A</i><b>+' + (100 * AB_DIFF).toFixed(2) + ' pp</b></div>' +
        '<div class="field"><i>relative</i><b>+' + pc(AB_LIFT, 1) + '</b></div>', { w: 230, cls: 'card purple hidden' }) +
      I('ap4-ab-z', 275, 240, '<div class="hd">is it luck? z-test</div>' +
        '<div class="field"><i>pooled rate</i><b>' + pc(AB_P) + '</b></div>' +
        '<div class="field"><i>z = gap / SE</i><b>' + AB_Z.toFixed(2) + '</b></div>' +
        '<div class="field"><i>p-value</i><b id="ap4-ab-pv">?</b></div>', { w: 250, cls: 'card amber hidden' }) +
      I('ap4-ab-n', 540, 240, '<div class="hd">sample size</div>' +
        '<div class="field"><i>needed / group</i><b>' + commas(AB_N) + '</b></div>' +
        '<div class="field"><i>we ran</i><b>' + commas(AB.A.v) + ' ✓</b></div>', { w: 230, cls: 'card green hidden' }) +
      I('ap4-ab-off', 30, 240, '<div class="ap4-two">' +
        '<div><div class="hd">offline · test set</div>' +
        '<div class="field"><i>model AUC</i><b>' + AB_AUC[0].toFixed(2) + ' → ' + AB_AUC[1].toFixed(2) + '</b></div>' +
        '<p class="ap4-p">A better score on old data. A hint, not proof: an earlier model gained AUC offline and sold nothing more.</p></div>' +
        '<div><div class="hd">online · A/B test</div>' +
        '<div class="field"><i>orders</i><b>+' + pc(AB_LIFT, 1) + ' · p = ' + AB_PV.toFixed(3) + '</b></div>' +
        '<div class="field"><i>extra sales</i><b>' + money(AB_VALUE) + ' / month</b></div>' +
        '<p class="ap4-p">+' + (100 * AB_DIFF).toFixed(2) + ' pp × ' + commas(AB_TRAFFIC) + ' visits × $' + AB_AOV + ' per order</p></div>' +
        '</div>', { w: 740, cls: 'card green hidden' }) +
      moral('ap4-ab-moral', 398, 'Offline accuracy is a hint — a controlled test is the proof'),
    steps: [
      { line: [2, 3, 4], say: 'ShopCo built a new recommendation model. To test it, split live traffic <b>at random</b>: half see the old one (A), half the new one (B).', run: function (a) {
        a.show('ap4-ab-src ap4-ab-a ap4-ab-b');
        a.draw('ap4-ab-wa ap4-ab-wb');
      }, wait: 2800 },
      { line: [6, 7], say: 'After two weeks, each group has <b>' + commas(AB.A.v) + '</b> visitors. A placed <b>' + AB.A.o + '</b> orders, B placed <b>' + AB.B.o + '</b>.', run: function (a) {
        a.set('ap4-ab-av', commas(AB.A.v)); a.set('ap4-ab-bv', commas(AB.B.v));
        a.set('ap4-ab-ao', String(AB.A.o)); a.set('ap4-ab-bo', String(AB.B.o));
      }, wait: 2600 },
      { line: 8, say: '<b>Conversion rate</b> = orders ÷ visitors: <b>' + pc(AB_RA) + '</b> for A and <b>' + pc(AB_RB) + '</b> for B.', run: function (a) {
        a.css('ap4-ab-ab', 'width', w100(AB_RA / AB_SCALE)); a.css('ap4-ab-bb', 'width', w100(AB_RB / AB_SCALE));
        a.set('ap4-ab-ar', pc(AB_RA)); a.set('ap4-ab-br', pc(AB_RB));
      }, wait: 2600 },
      { line: 9, say: '<b>Lift</b>: B is ' + (100 * AB_DIFF).toFixed(2) + ' points higher, a <b>+' + pc(AB_LIFT, 1) + '</b> relative gain. But could that just be luck?', run: function (a) {
        a.show('ap4-ab-lift');
      }, wait: 2800 },
      { line: [11, 12, 13, 14], say: 'A <b>z-test</b> divides the gap by its standard error (the noise you expect by chance). Here <b>z = ' + AB_Z.toFixed(2) + '</b>.', run: function (a) {
        a.show('ap4-ab-z');
      }, wait: 3000 },
      { line: [15, 16], say: 'p-value = <b>' + AB_PV.toFixed(3) + '</b>: a gap this big would appear by chance less than 1% of the time. Below 0.05, so it is <b>significant</b>.', run: function (a) {
        a.set('ap4-ab-pv', AB_PV.toFixed(3) + ' ✓');
        tone(a, 'ap4-ab-z', 'green');
        a.add('ap4-ab-b', 'glow');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'The size was planned <b>before</b> the test: to detect +0.8 points from 4.2% you need about <b>' + commas(AB_N) + '</b> visitors per group. Never stop early because it looks good.', run: function (a) {
        a.rm('ap4-ab-b', 'glow');
        a.show('ap4-ab-n');
      }, wait: 3200 },
      { line: [22, 23], say: 'Offline, the model’s AUC rose ' + AB_AUC[0].toFixed(2) + ' → ' + AB_AUC[1].toFixed(2) + '. Only the A/B test turns that into money: <b>' + money(AB_VALUE) + '</b> of extra sales a month.', run: function (a) {
        a.hide('ap4-ab-lift ap4-ab-z ap4-ab-n');
        a.show('ap4-ab-off');
      }, wait: 3400 },
      { line: [14, 15, 16], say: 'Report the lift, the p-value and the money — not the model’s accuracy.', run: function (a) {
        a.show('ap4-ab-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Build vs buy & ROI ======================= */
  var BB_BEN = 250000, BB_MONTHS = 36;
  /* upfront $, run $/year, months to go live; control and delivery risk are judgement calls */
  var BB = [
    { name: 'build', s: 'build', up: 300000, run: 60000, live: 9, ctl: ['high', 'green'], risk: ['high', 'red'], tn: 'purple' },
    { name: 'buy (SaaS / API)', s: 'buy', up: 20000, run: 120000, live: 1, ctl: ['low', 'red'], risk: ['low · lock-in', 'amber'], tn: 'blue' },
    { name: 'fine-tune', s: 'fine-tune', up: 120000, run: 60000, live: 4, ctl: ['medium', 'amber'], risk: ['medium', 'amber'], tn: 'green' }
  ];
  BB.forEach(function (o) {
    var live = BB_MONTHS - o.live;
    o.benefit = BB_BEN * live / 12;
    o.cost = o.up + o.run * live / 12;
    o.roi = (o.benefit - o.cost) / o.cost;
    o.net = (BB_BEN - o.run) / 12;
    o.payback = o.live + Math.ceil(o.up / o.net);
    o.cum = [-o.up];
    for (var m = 1; m <= BB_MONTHS; m++) o.cum.push(o.cum[m - 1] + (m > o.live ? o.net : 0));
    /* the curve's first month at or above zero must equal the formula's payback month */
    o.firstPos = o.cum.findIndex(function (v) { return v >= -1e-6; });
  });
  var bbRoi = function (o) { return Math.round(o.roi * 100) + '%'; };
  if (BB.map(bbRoi).join() !== '29%,97%,138%' || BB.map(function (o) { return o.payback; }).join() !== '28,3,12' ||
    BB.some(function (o) { return o.firstPos !== o.payback; }) || Math.round(BB[2].cum[BB_MONTHS]) !== 386667 ||
    Math.round(BB[0].net) !== 15833) throw new Error('build-vs-buy-roi: data');
  /* chart geometry: months 0..36 across, -$300k..+$400k up */
  var BB_X0 = 92, BB_X1 = 520, BB_YT = 216, BB_YB = 352, BB_HI = 400000, BB_LO = -300000;
  var bbX = function (m) { return Math.round(BB_X0 + (BB_X1 - BB_X0) * m / BB_MONTHS); };
  var bbY = function (v) { return Math.round(BB_YT + (BB_YB - BB_YT) * (BB_HI - v) / (BB_HI - BB_LO)); };
  var bbPath = function (o) {
    return 'M' + o.cum.map(function (v, m) { return bbX(m) + ',' + bbY(v); }).join(' L');
  };
  var BB_COLS = '150px 86px 86px 80px 80px 1fr';
  var bbRow = function (k) {
    var o = BB[k], p = 'ap4-bb-r' + k;
    return I(p, 30, 38 + k * 30, '<span class="ap4-tn"><i></i>' + o.name + '</span><span>' + money(o.up) + '</span><span>' + money(o.run) +
      '</span><span>month ' + o.live + '</span><span id="' + p + 'c"></span><span id="' + p + 'k"></span>',
      { w: 660, h: 26, cls: 'ap4-tr ' + o.tn + ' hidden', style: 'grid-template-columns:' + BB_COLS + ';' });
  };
  var bbTag = function (t) { return '<span class="ap4-tag ' + t[1] + '">' + t[0] + '</span>'; };
  var bbLine = function (a, k) {
    a.draw('ap4-bb-l' + k);
    a.show('ap4-bb-d' + k + ' ap4-bb-dl' + k + ' ap4-bb-lg' + k);
  };

  S.push({
    level: 'pro', id: 'build-vs-buy-roi', title: 'Build vs Buy & ROI', pillar: 'Strategy', file: 'roi.py',
    tag: 'Compare <b>build</b>, <b>buy</b> and <b>fine-tune</b> on cost, time to value, control and risk — then do the 3-year <b>ROI</b> and <b>payback</b> maths.',
    code: [
      'import math',
      '',
      '# LogiCo: automate invoice data entry',
      'BENEFIT = 250_000  # $ saved per year once live',
      '',
      'options = {  # upfront $, run $/yr, live month',
      '    "build":     (300_000,  60_000, 9),',
      '    "buy":       ( 20_000, 120_000, 1),',
      '    "fine-tune": (120_000,  60_000, 4),',
      '}',
      '# control: build > fine-tune > buy',
      '# risk: build high, buy = vendor lock-in',
      '',
      'def three_years(up, run, live_at, months=36):',
      '    live = months - live_at    # in production',
      '    benefit = BENEFIT * live / 12',
      '    cost = up + run * live / 12',
      '    roi = (benefit - cost) / cost',
      '    net = (BENEFIT - run) / 12  # per live month',
      '    payback = live_at + math.ceil(up / net)',
      '    return roi, payback',
      '',
      'for name, opt in options.items():',
      '    print(name, three_years(*opt))',
      '# build 29%/m28 buy 97%/m3 fine-tune 138%/m12'
    ].join('\n'),
    html: svg(
      wire('ap4-bb-ax', 'M' + BB_X0 + ',' + (BB_YT - 6) + ' L' + BB_X0 + ',' + (BB_YB + 4), 'ap4-axis', false) +
      wire('ap4-bb-zero', 'M' + BB_X0 + ',' + bbY(0) + ' L' + BB_X1 + ',' + bbY(0), 'ap4-axis ap4-zero', false) +
      BB.map(function (o, k) { return wire('ap4-bb-l' + k, bbPath(o), 'ap4-ln ' + o.tn, false); }).join('')
    ) +
      I('ap4-bb-hd', 30, 12, '<span>option</span><span>upfront</span><span>run / year</span><span>live in</span><span>control</span><span>risk</span>',
        { w: 660, h: 22, cls: 'ap4-th hidden', style: 'grid-template-columns:' + BB_COLS + ';' }) +
      range(BB.length).map(bbRow).join('') +
      I('ap4-bb-ben', 30, 138, 'value once live: <b>' + money(BB_BEN) + ' / year</b>', { cls: 'chip amber hidden' }) +
      I('ap4-bb-ch', 30, 176, '<span class="region-l">cumulative net cash · 36 months</span>', { w: 510, h: 210, cls: 'region hidden' }) +
      BB.map(function (o, k) {
        return I('ap4-bb-lg' + k, [330, 392, 446][k], 182, '<i></i>' + o.s, { cls: 'ap4-lg ' + o.tn + ' hidden' });
      }).join('') +
      I('ap4-bb-yh', 34, bbY(BB_HI) - 7, '+$400k', { w: 52, cls: 'ap4-ax hidden' }) +
      I('ap4-bb-y0', 34, bbY(0) - 7, '$0', { w: 52, cls: 'ap4-ax hidden' }) +
      I('ap4-bb-yl', 34, bbY(BB_LO) - 7, '−$300k', { w: 52, cls: 'ap4-ax hidden' }) +
      [0, 12, 24, 36].map(function (m, k) {
        return I('ap4-bb-x' + k, bbX(m) - 20, BB_YB + 10, 'm' + m, { w: 40, cls: 'ap4-ax ap4-axc hidden' });
      }).join('') +
      BB.map(function (o, k) {
        var x = bbX(o.payback), y = bbY(o.cum[o.payback]);
        return I('ap4-bb-d' + k, x - 6, y - 6, '', { w: 12, h: 12, cls: 'ap4-dot ' + o.tn + ' hidden' }) +
          I('ap4-bb-dl' + k, x - 22, y - 30, 'm' + o.payback, { w: 44, cls: 'ap4-dl ' + o.tn + ' hidden' });
      }).join('') +
      I('ap4-bb-roi', 556, 176, '<div class="hd">3-year ROI · payback</div>' +
        '<div class="ap4-eq">(benefit − cost) / cost</div>' +
        BB.map(function (o, k) {
          return '<div class="field"><i>' + o.s + '</i><b id="ap4-bb-v' + k + '">–</b></div>';
        }).join(''), { w: 214, cls: 'card purple hidden' }) +
      I('ap4-bb-dec', 400, 130, 'Need it now → <b>buy</b>. Best 3-year value → <b>fine-tune</b>. <b>Build</b> only if AI is your edge.',
        { w: 370, cls: 'ap4-note green hidden' }) +
      moral('ap4-bb-moral', 398, 'Price the time to value, not just the cost'),
    steps: [
      { line: [2, 3], say: 'LogiCo’s staff type invoice data by hand. Automating it is worth <b>' + money(BB_BEN) + ' a year</b> — but only from the day it goes live.', run: function (a) {
        a.show('ap4-bb-ben ap4-bb-hd');
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9], say: 'Three options: <b>build</b> in-house, <b>buy</b> a SaaS / API product, or <b>fine-tune</b> an open model. Each has an upfront cost, a running cost and a go-live date.', run: function (a) {
        a.show(ids('ap4-bb-r', BB.length));
      }, wait: 3000 },
      { line: [10, 11], say: 'Money is not everything. Building gives the most <b>control</b> but the most delivery <b>risk</b>; buying is safe but locks you to a vendor.', run: function (a) {
        BB.forEach(function (o, k) { a.set('ap4-bb-r' + k + 'c', bbTag(o.ctl)); a.set('ap4-bb-r' + k + 'k', bbTag(o.risk)); });
      }, wait: 3000 },
      { line: [13, 14, 15, 16], say: 'Model the cash: pay upfront in month 0, then gain benefit − run cost each live month. <b>Build</b> sits at ' + kusd(-BB[0].up) +
        ' for ' + BB[0].live + ' months before it earns anything.', run: function (a) {
        a.show('ap4-bb-ch ap4-bb-yh ap4-bb-y0 ap4-bb-yl');
        a.show(ids('ap4-bb-x', 4));
        a.draw('ap4-bb-ax ap4-bb-zero');
        a.later(400, function () { bbLine(a, 0); });
      }, wait: 3200 },
      { line: [7, 18, 19], say: '<b>Buy</b> is live in month ' + BB[1].live + ' and pays back by <b>month ' + BB[1].payback + '</b>, but its high fee makes the line climb slowly.', run: function (a) {
        bbLine(a, 1);
      }, wait: 2800 },
      { line: [8, 18, 19], say: '<b>Fine-tune</b> pays back in <b>month ' + BB[2].payback + '</b>, then climbs fast. Build needs until <b>month ' + BB[0].payback + '</b>.', run: function (a) {
        bbLine(a, 2);
      }, wait: 2800 },
      { line: [15, 16, 17, 20], say: '<b>ROI</b> = (benefit − cost) ÷ cost over 3 years: build <b>' + bbRoi(BB[0]) + '</b>, buy <b>' + bbRoi(BB[1]) + '</b>, fine-tune <b>' + bbRoi(BB[2]) + '</b>.', run: function (a) {
        a.show('ap4-bb-roi');
        BB.forEach(function (o, k) { a.set('ap4-bb-v' + k, bbRoi(o) + ' · m' + o.payback); });
      }, wait: 3000 },
      { line: [22, 23, 24], say: 'Different winners for different goals: <b>buy</b> for speed, <b>fine-tune</b> for 3-year value. Build only when the AI <b>is</b> the product.', run: function (a) {
        a.show('ap4-bb-dec');
        a.add('ap4-bb-r2', 'glow');
      }, wait: 3200 },
      { line: 19, say: 'A cheaper option that goes live a year later can lose to a pricier one that ships now.', run: function (a) {
        a.show('ap4-bb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. An AI product, end to end ======================= */
  var CS_STORES = 200, CS_SALES = 4000000;       /* fresh-food sales per store per year */
  var CS_PILOT = { before: 6.0, after: 4.8 }, CS_CTRL = { before: 6.0, after: 6.0 };
  var CS_EFFECT = (CS_PILOT.before - CS_PILOT.after) - (CS_CTRL.before - CS_CTRL.after);   /* points of sales */
  var CS_VALUE = CS_STORES * CS_SALES * CS_EFFECT / 100;
  var CS_ACC = [35, 82];                         /* % of suggestions accepted, week 1 and week 8 */
  var CS_MAPE = [12, 11, 12, 13, 12, 16, 19, 12];/* weekly forecast error %, week 8 after retraining */
  var CS_THR = 15, CS_MAX = 25;
  var CS_ALERT = CS_MAPE.slice(0, 7).map(function (v, i) { return v > CS_THR ? i + 1 : 0; }).filter(Boolean);
  var CS_WAVES = [5, 40, 200];
  var CS_KPI = { waste: CS_PILOT.after, stockBefore: 2.3, stockAfter: 2.0, override: 100 - CS_ACC[1] };
  if (CS_EFFECT.toFixed(1) !== '1.2' || Math.round(CS_VALUE) !== 9600000 || CS_ALERT.join() !== '6,7' || CS_KPI.override !== 18 ||
    CS_MAPE[7] > CS_THR || CS_WAVES[2] !== CS_STORES) throw new Error('ai-case-study: data');
  var csM = function (v) { return '$' + (v / 1e6).toFixed(1) + 'M'; };

  var CS_PH = ['1 · pilot', '2 · production', '3 · monitoring', '4 · scale'];
  var csPhases = ids('ap4-cs-ph', 4);
  var csPhase = function (a, k) {
    csPhases.forEach(function (id, i) {
      a.rm(id, 'glow');
      tone(a, id, i < k ? 'green' : i === k ? 'amber' : 'gray');
      if (i === k) a.add(id, 'glow');
    });
  };
  /* pilot bars */
  var CS_BARS = [['pilot · before', CS_PILOT.before, 'gray'], ['pilot · after AI', CS_PILOT.after, 'green'],
    ['control · before', CS_CTRL.before, 'gray'], ['control · after', CS_CTRL.after, 'gray']];
  var csBarRow = function (k) {
    var b = CS_BARS[k];
    return I('ap4-cs-pb' + k, 44, 136 + k * 38, '<span class="ap4-bl">' + b[0] + '</span><span class="ap4-bar"><i id="ap4-cs-pb' + k + 'b"></i></span>' +
      '<b class="ap4-bv">' + b[1].toFixed(1) + '%</b>', { w: 442, h: 30, cls: 'ap4-prow ' + b[2] + ' hidden' });
  };
  /* production pipeline */
  var CS_SRC = ['POS sales', 'weather', 'promotions'];
  var CS_NODE_Y = 150;
  /* monitoring chart: bars from y 290 up, 140 px = 25% */
  var CS_MB = 288, CS_MH = 130;
  var csMx = function (i) { return 56 + i * 48; };
  var csMh = function (v) { return Math.round(CS_MH * v / CS_MAX); };
  var CS_P = {
    pilot: ['ap4-cs-pil', 'ap4-cs-pnote'].concat(ids('ap4-cs-pb', 4)),
    prod: ['ap4-cs-n0', 'ap4-cs-n1', 'ap4-cs-n2', 'ap4-cs-mgr', 'ap4-cs-fbl', 'ap4-cs-a0', 'ap4-cs-a1', 'ap4-cs-cm'].concat(ids('ap4-cs-s', 3)),
    prodW: ['ap4-cs-w0', 'ap4-cs-w1', 'ap4-cs-w2', 'ap4-cs-w3', 'ap4-cs-w4', 'ap4-cs-w5', 'ap4-cs-fb'],
    mon: ['ap4-cs-mch', 'ap4-cs-thr', 'ap4-cs-mal', 'ap4-cs-k0', 'ap4-cs-k1', 'ap4-cs-k2'].concat(ids('ap4-cs-m', 8), ids('ap4-cs-mv', 8), ids('ap4-cs-mw', 8)),
    scale: ['ap4-cs-val', 'ap4-cs-why'].concat(ids('ap4-cs-wv', 3))
  };
  var csOnly = function (a, keep) {
    Object.keys(CS_P).forEach(function (k) {
      if (keep.indexOf(k) !== -1) return;
      if (k === 'prodW') a.rm(CS_P[k], 'drawn'); else a.hide(CS_P[k]);
    });
  };
  var csMape = function (a, n) {
    range(8).forEach(function (i) {
      var on = i < n;
      a.css('ap4-cs-m' + i + 'b', 'height', on ? csMh(CS_MAPE[i]) + 'px' : '0px');
      if (on) a.show(['ap4-cs-mv' + i]); else a.hide(['ap4-cs-mv' + i]);
      tone(a, 'ap4-cs-m' + i, CS_MAPE[i] > CS_THR ? 'red' : i === 7 ? 'green' : 'blue');
    });
  };
  var csKpi = function (id, y, label, val, note, tn) {
    return I(id, 520, y, '<span class="ap4-kl">' + label + '</span><b class="ap4-kv">' + val + '</b><small>' + note + '</small>',
      { w: 250, h: 64, cls: 'ap4-tile ' + tn + ' hidden' });
  };

  S.push({
    level: 'pro', id: 'ai-case-study', title: 'An AI Product, End to End', pillar: 'Case study', file: 'freshcart.py',
    tag: 'Follow FreshCart’s food-waste AI from a <b>pilot</b> to <b>production</b>, <b>monitoring</b> and <b>scale</b> — and see why the people around it mattered as much as the model.',
    code: [
      '# FreshCart: AI orders to cut food waste',
      '# 1. Pilot: 5 stores, 8 weeks, vs 5 similar',
      'pilot   = {"before": 6.0, "after": 4.8}',
      'control = {"before": 6.0, "after": 6.0}',
      '',
      '# 2. Production: pipeline -> model -> workflow',
      'def nightly(store):',
      '    feats = features(sales, weather, promos)',
      '    forecast = model.predict(feats)  # per item',
      '    suggest = forecast - stock_on_hand(store)',
      '    final = manager_review(suggest)  # human',
      '    save_overrides(suggest, final)   # feedback',
      '',
      '# 3. Monitoring: drift + business KPIs, weekly',
      'def weekly_check(stores):',
      '    if mape(stores) > 0.15:          # alert',
      '        retrain(model, last_weeks=12)',
      '    report(waste, stockouts, override_rate)',
      '',
      '# 4. Scale in waves; move on only if KPIs hold',
      'for n in [5, 40, 200]:',
      '    roll_out(n); hold_kpis(weeks=4)',
      '',
      'value = 200 * 4_000_000 * 1.2 / 100  # $/yr'
    ].join('\n'),
    html: svg(
      range(3).map(function (k) {
        return wire('ap4-cs-ph-w' + k, 'M' + (178 + k * 166) + ',30 L' + (194 + k * 166) + ',30', '', true);
      }).join('') +
      range(3).map(function (k) {
        return wire('ap4-cs-w' + k, 'M150,' + (122 + k * 46) + ' L196,' + (CS_NODE_Y + 25), '', true);
      }).join('') +
      wire('ap4-cs-w3', 'M326,' + (CS_NODE_Y + 25) + ' L366,' + (CS_NODE_Y + 25), '', true) +
      wire('ap4-cs-w4', 'M496,' + (CS_NODE_Y + 25) + ' L546,' + (CS_NODE_Y + 25), '', true) +
      wire('ap4-cs-w5', 'M660,' + (CS_NODE_Y + 52) + ' L660,' + 240, '', true) +
      wire('ap4-cs-fb', 'M548,268 L431,268 L431,' + (CS_NODE_Y + 54), 'ap4-fb', true)
    ) +
      CS_PH.map(function (t, k) {
        return I('ap4-cs-ph' + k, 30 + k * 166, 12, t, { w: 148, h: 36, cls: 'ap4-phase gray hidden' });
      }).join('') +
      I('ap4-cs-goal', 30, 60, 'FreshCart · ' + CS_STORES + ' stores · <b>' + CS_PILOT.before.toFixed(1) + '%</b> of fresh food thrown away · goal: less waste, full shelves',
        { cls: 'chip red hidden' }) +
      /* pilot */
      I('ap4-cs-pil', 30, 100, '<span class="region-l">waste, % of sales · 8 weeks</span>', { w: 470, h: 190, cls: 'region hidden' }) +
      range(4).map(csBarRow).join('') +
      I('ap4-cs-pnote', 520, 100, '<b>Pilot stores: −' + (CS_PILOT.before - CS_PILOT.after).toFixed(1) + ' pp.</b> Similar control stores: no change. So the drop comes from the AI, not the season.<br><br>Effect: <b>' +
        CS_EFFECT.toFixed(1) + ' points</b> of sales.', { w: 250, cls: 'ap4-note green hidden' }) +
      /* production */
      CS_SRC.map(function (t, k) { return I('ap4-cs-s' + k, 30, 106 + k * 46, t, { w: 120, h: 32, cls: 'ap4-node blue hidden' }); }).join('') +
      I('ap4-cs-n0', 200, CS_NODE_Y, '<b>features</b><small>built nightly</small>', { w: 126, h: 50, cls: 'ap4-node purple hidden' }) +
      I('ap4-cs-n1', 370, CS_NODE_Y, '<b>forecast model</b><small>units per item</small>', { w: 126, h: 50, cls: 'ap4-node amber hidden' }) +
      I('ap4-cs-n2', 550, CS_NODE_Y, '<b>order screen</b><small>suggested order, with a reason</small>', { w: 220, h: 50, cls: 'ap4-node green hidden' }) +
      I('ap4-cs-mgr', 550, 244, '<b>store manager</b><small>accepts or edits each line</small>', { w: 220, h: 48, cls: 'ap4-node gray hidden' }) +
      I('ap4-cs-fbl', 200, 276, 'edits become training data ↻', { w: 226, cls: 'label ap4-right hidden' }) +
      I('ap4-cs-a0', 30, 314, '<span class="ap4-bl">week 1 · accepted</span><span class="ap4-bar"><i id="ap4-cs-a0b"></i></span><b class="ap4-bv">' + CS_ACC[0] + '%</b>',
        { w: 470, h: 30, cls: 'ap4-prow red hidden' }) +
      I('ap4-cs-a1', 30, 352, '<span class="ap4-bl">week 8 · accepted</span><span class="ap4-bar"><i id="ap4-cs-a1b"></i></span><b class="ap4-bv">' + CS_ACC[1] + '%</b>',
        { w: 470, h: 30, cls: 'ap4-prow green hidden' }) +
      I('ap4-cs-cm', 520, 310, '<b>Change management:</b> a 2-hour training, a reason next to each number (“rain + promo”), and the manager keeps the last word.',
        { w: 250, cls: 'ap4-note purple hidden' }) +
      /* monitoring */
      I('ap4-cs-mch', 30, 100, '<span class="region-l">forecast error (MAPE) by week</span>', { w: 470, h: 236, cls: 'region hidden' }) +
      I('ap4-cs-thr', 46, CS_MB - csMh(CS_THR), '<span>alert ' + CS_THR + '%</span>', { w: 440, h: 0, cls: 'ap4-thr hidden' }) +
      CS_MAPE.map(function (v, i) {
        return I('ap4-cs-m' + i, csMx(i), CS_MB - CS_MH, '<i id="ap4-cs-m' + i + 'b"></i>', { w: 34, h: CS_MH, cls: 'ap4-col blue hidden' }) +
          I('ap4-cs-mv' + i, csMx(i) - 8, CS_MB + 21, v + '%', { w: 50, cls: 'ap4-ax ap4-axc hidden' }) +
          I('ap4-cs-mw' + i, csMx(i) - 8, CS_MB + 6, 'w' + (i + 1), { w: 50, cls: 'ap4-ax ap4-axc hidden' });
      }).join('') +
      I('ap4-cs-mal', 30, 346, 'Weeks ' + CS_ALERT.join(AND_J) + ': a new summer range and a heatwave — the data <b>drifted</b>. Error passed ' + CS_THR + '% → alert → retrain.',
        { w: 470, cls: 'ap4-note red hidden' }) +
      csKpi('ap4-cs-k0', 100, 'waste', CS_KPI.waste.toFixed(1) + '%', 'was ' + CS_PILOT.before.toFixed(1) + '% · the goal', 'green') +
      csKpi('ap4-cs-k1', 174, 'stock-outs', CS_KPI.stockAfter.toFixed(1) + '%', 'was ' + CS_KPI.stockBefore.toFixed(1) + '% · guardrail held', 'green') +
      csKpi('ap4-cs-k2', 248, 'override rate', CS_KPI.override + '%', 'managers still edit — and that is fine', 'amber') +
      /* scale */
      CS_WAVES.map(function (n, k) {
        return I('ap4-cs-wv' + k, 30, 108 + k * 44, '<span class="ap4-bl">wave ' + (k + 1) + ' · ' + n + ' stores</span><span class="ap4-bar"><i id="ap4-cs-wv' + k + 'b"></i></span>' +
          '<b class="ap4-bv">KPIs held ✓</b>', { w: 470, h: 34, cls: 'ap4-prow blue hidden' });
      }).join('') +
      I('ap4-cs-val', 520, 100, '<div class="hd">value at ' + CS_STORES + ' stores</div>' +
        '<div class="ap4-eq">' + CS_STORES + ' × $4M sales × ' + CS_EFFECT.toFixed(1) + '%</div>' +
        '<div class="ap4-big">' + csM(CS_VALUE) + ' <small>/ year</small></div>', { w: 250, cls: 'card green hidden' }) +
      I('ap4-cs-why', 30, 252, '<div class="hd">why it worked</div><ul class="ap4-ul">' +
        '<li>proved with a control group before scaling</li>' +
        '<li>built into the order screen managers already use</li>' +
        '<li>human in the loop: managers keep the final say</li>' +
        '<li>drift alerts, retraining and KPI guardrails</li></ul>', { w: 740, cls: 'card purple hidden' }) +
      moral('ap4-cs-moral', 398, 'A model only creates value inside a workflow people trust'),
    steps: [
      { line: 0, say: 'FreshCart, a grocery chain, throws away <b>' + CS_PILOT.before.toFixed(1) + '%</b> of its fresh food. Store managers order by gut feel. The plan has four phases.', run: function (a) {
        a.show(csPhases); a.show('ap4-cs-goal');
        a.draw(ids('ap4-cs-ph-w', 3));
        csPhase(a, -1);
      }, wait: 2800 },
      { line: [1, 2, 3], say: '<b>Pilot</b>: 5 stores get AI order suggestions for 8 weeks; 5 similar stores do not. Waste falls ' + CS_PILOT.before.toFixed(1) + '% → <b>' +
        CS_PILOT.after.toFixed(1) + '%</b> in the pilot and stays flat in the control.', run: function (a) {
        csOnly(a, ['pilot']); csPhase(a, 0);
        a.show(CS_P.pilot);
        a.later(300, function () { CS_BARS.forEach(function (b, k) { a.css('ap4-cs-pb' + k + 'b', 'width', w100(b[1] / 8)); }); });
      }, wait: 3200 },
      { line: [5, 6, 7, 8, 9], say: '<b>Production</b>: every night a pipeline joins sales, weather and promotions into features. The model forecasts each item and the order screen shows a suggestion.', run: function (a) {
        csOnly(a, ['prod', 'prodW']); csPhase(a, 1);
        a.hide('ap4-cs-mgr ap4-cs-fbl ap4-cs-a0 ap4-cs-a1 ap4-cs-cm'); a.rm('ap4-cs-w5 ap4-cs-fb', 'drawn');
        a.show(ids('ap4-cs-s', 3)); a.show('ap4-cs-n0 ap4-cs-n1 ap4-cs-n2');
        a.draw('ap4-cs-w0 ap4-cs-w1 ap4-cs-w2 ap4-cs-w3 ap4-cs-w4');
      }, wait: 3200 },
      { line: [10, 11], say: '<b>Human in the loop</b>: the manager accepts or edits each line. Every edit is saved and becomes training data for the next model.', run: function (a) {
        a.show('ap4-cs-mgr ap4-cs-fbl');
        a.draw('ap4-cs-w5');
        a.later(400, function () { a.draw('ap4-cs-fb'); });
      }, wait: 3000 },
      { line: 10, say: 'In week 1 managers accepted only <b>' + CS_ACC[0] + '%</b> of suggestions. Training and a visible reason for each number lifted that to <b>' + CS_ACC[1] + '%</b> by week 8.', run: function (a) {
        a.show('ap4-cs-a0 ap4-cs-a1 ap4-cs-cm');
        a.later(300, function () { a.css('ap4-cs-a0b', 'width', CS_ACC[0] + '%'); a.css('ap4-cs-a1b', 'width', CS_ACC[1] + '%'); });
      }, wait: 3200 },
      { line: [13, 14, 15], say: '<b>Monitoring</b>: track forecast error every week. In weeks ' + CS_ALERT.join(AND_J) + ' a new product range and a heatwave pushed it past <b>' + CS_THR + '%</b> — data drift.', run: function (a) {
        csOnly(a, ['mon']); csPhase(a, 2);
        a.hide('ap4-cs-k0 ap4-cs-k1 ap4-cs-k2');
        a.show(['ap4-cs-mch', 'ap4-cs-thr', 'ap4-cs-mal'].concat(ids('ap4-cs-m', 8), ids('ap4-cs-mw', 8)));
        csMape(a, 7);
      }, wait: 3200 },
      { line: [16, 17], say: 'Retraining on the last 12 weeks brings error back to <b>' + CS_MAPE[7] + '%</b>. The KPIs that matter: waste <b>' + CS_KPI.waste.toFixed(1) +
        '%</b>, stock-outs did not rise, override rate <b>' + CS_KPI.override + '%</b>.', run: function (a) {
        csMape(a, 8);
        a.show('ap4-cs-k0 ap4-cs-k1 ap4-cs-k2');
      }, wait: 3400 },
      { line: [19, 20, 21], say: '<b>Scale</b> in waves: 5 → 40 → 200 stores. Each wave must hold its KPIs for 4 weeks before the next one starts.', run: function (a) {
        csOnly(a, ['scale']); csPhase(a, 3);
        a.hide('ap4-cs-val ap4-cs-why');
        CS_WAVES.forEach(function (n, k) {
          a.show('ap4-cs-wv' + k);
          a.later(350 * k, function () { a.css('ap4-cs-wv' + k + 'b', 'width', w100(n / CS_STORES)); });
        });
      }, wait: 3200 },
      { line: 23, say: 'At ' + CS_STORES + ' stores, ' + CS_EFFECT.toFixed(1) + ' points less waste on $4M of fresh sales each is worth <b>' + csM(CS_VALUE) + ' a year</b>.', run: function (a) {
        a.show('ap4-cs-val ap4-cs-why');
        csPhase(a, 4);
      }, wait: 3400 },
      { line: [10, 11], say: 'The model was the easy part. Trust, workflow and monitoring made it pay.', run: function (a) {
        a.show('ap4-cs-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ab-testing': {
      facts: [
        ['Lift', '<code>(rate_B − rate_A) / rate_A</code>; report the absolute gap in points too'],
        ['z-test', '<code>z = (p_B − p_A) / √(p(1−p)(1/n_A + 1/n_B))</code> with the pooled rate p'],
        ['p-value', 'The chance of a gap at least this big if B were really no better. Below 0.05 is the usual bar'],
        ['Sample size', 'About <code>16 · p(1−p) / δ²</code> per group for 80% power at 5% significance'],
        ['Guardrail metrics', 'Things that must not get worse: refunds, page speed, complaints, unsubscribes']
      ],
      pitfalls: [
        '<b>Peeking</b>: checking every day and stopping the moment p &lt; 0.05 makes false wins far more likely. Fix the size first.',
        'Splitting by something other than chance (new vs old users, one country first) — the groups differ before the test starts.',
        'Celebrating offline accuracy. A better AUC on last month’s data does not mean more sales.',
        'Testing ten metrics and reporting the one that “won” — decide the main metric up front.'
      ],
      uses: [
        'New recommendation, ranking or search models on e-commerce sites.',
        'Pricing, fraud-rule or credit-limit changes, measured on money and losses.',
        'AI features in apps (smart replies, summaries) measured on retention and task completion.'
      ],
      interview: [
        { q: 'Why can a model with better offline accuracy fail an A/B test?', a: 'The test set is old data and the metric is a proxy. Users react to what they see, there can be feedback loops, latency can hurt, and the business metric (orders, revenue) may not move with accuracy.' },
        { q: 'What is statistical power and why plan the sample size first?', a: 'Power is the chance of detecting a real effect of a given size. Planning the size first gives enough data to see the effect and stops you from ending the test early on a lucky streak.' },
        { q: 'What is a guardrail metric?', a: 'A metric that must not get worse while you optimise the main one — for example returns, latency or complaints. A win on conversion with a jump in refunds is not a win.' }
      ]
    },

    'build-vs-buy-roi': {
      facts: [
        ['ROI', '<code>(total benefit − total cost) / total cost</code> over a fixed horizon, often 3 years'],
        ['Payback period', 'First month when cumulative net cash turns positive'],
        ['Time to value', 'Months before the benefit starts; every month of delay is lost benefit'],
        ['Total cost of ownership', 'Upfront build + licences or API fees + infrastructure + people to run, monitor and retrain'],
        ['NPV', 'A stricter version that discounts future cash, e.g. at 8–10% a year']
      ],
      pitfalls: [
        'Comparing only upfront cost and ignoring running cost, monitoring and retraining.',
        'Assuming the benefit starts on day 1 — in practice it starts at go-live and ramps up with adoption.',
        'Forgetting vendor risk: price rises, lock-in, and data leaving the company.',
        'Building a commodity capability (OCR, translation) that a vendor already does well.'
      ],
      uses: [
        'Choosing between a SaaS document-AI product and an in-house model.',
        'Business cases and budget requests for AI projects.',
        'Deciding when to move from a paid API to a fine-tuned open model as volume grows.'
      ],
      interview: [
        { q: 'When would you build instead of buy?', a: 'When the AI is a core differentiator, the data is unique and sensitive, volume is high enough that API fees dominate, or no vendor meets the need. Otherwise buy first to learn fast.' },
        { q: 'Why can a cheaper option have a worse ROI?', a: 'Because benefit only starts at go-live. A cheap option that takes a year to deliver loses a year of benefit, which can outweigh the savings.' },
        { q: 'What goes into the cost of an AI system?', a: 'Build or licence cost, API or compute fees, data labelling, integration, monitoring, retraining, support staff, and the cost of errors.' }
      ]
    },

    'ai-case-study': {
      facts: [
        ['Pilot design', 'A small group of users or sites with a matched control group and one main KPI'],
        ['Production pipeline', 'Data ingestion → features → model → integration into the existing workflow'],
        ['Data drift', 'Inputs change (new products, seasons, behaviour) so accuracy drops; detect it with weekly error and input checks'],
        ['Human in the loop', 'People approve or edit AI output; their edits become labelled training data'],
        ['Adoption KPIs', 'Acceptance or override rate shows whether people trust and use the system']
      ],
      pitfalls: [
        'A great pilot that never reaches production because nobody planned the data pipeline or integration.',
        'Showing AI output in a separate tool that people must open — adoption stays low.',
        'Monitoring only model accuracy and not the business KPI and guardrails.',
        'Rolling out everywhere at once, so one problem hits every store or user.'
      ],
      uses: [
        'Retail demand forecasting and automatic replenishment.',
        'Claims triage in insurance, with adjusters approving AI decisions.',
        'Predictive maintenance with engineers confirming alerts before work orders.'
      ],
      interview: [
        { q: 'Why do many AI pilots never reach production?', a: 'No clear business KPI, no data pipeline, no owner, and no integration into daily work. A pilot proves the idea; production needs engineering, monitoring and change management.' },
        { q: 'How would you monitor a model in production?', a: 'Track input drift and prediction error, plus the business KPI and guardrails. Set alert thresholds, and have a retraining and rollback plan.' },
        { q: 'What does change management mean for an AI product?', a: 'Helping people adopt it: training, explaining outputs, letting them override, collecting feedback, and measuring adoption — not just shipping the model.' }
      ]
    }
  });
})();
