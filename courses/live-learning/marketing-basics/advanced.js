/* Marketing Basics & Digital Marketing track: Advanced lessons (level 'adv').
 * 7. Do your ads make money? (CPC, CVR, CPA, ROAS, break-even)  8. Measuring results (UTM, attribution)
 * 9. A/B testing without fooling yourself (two-proportion z-test).
 * Stage is 800 x 450 px; the right panel is a NOTES panel and step `line` numbers are 0-indexed note lines.
 * Steps build on each other and each sets its own end state, so a deep link matches playback.
 * Every number is computed from the data at the top of each lesson and checked by a throw.
 * Ids start with mkb3- (advanced.css); shared mkb- classes live in core.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(n).toLocaleString('en-US'); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 7. Do Your Ads Make Money? ======================= */
  var SPEND = 300000, CPC = 120, CVR = 3, AOV = 9000, MARGIN = 40, CVR2 = 3.6;
  var calc = function (cvr) {
    var clicks = SPEND / CPC, orders = Math.round(clicks * cvr / 100), rev = orders * AOV, gp = rev * MARGIN / 100;
    return { clicks: clicks, orders: orders, rev: rev, cpa: SPEND / orders, roas: Math.round(rev / SPEND * 100), gp: gp, profit: gp - SPEND };
  };
  var A0 = calc(CVR), A1 = calc(CVR2);
  var BE = Math.round(100 / MARGIN * 100);
  if (A0.clicks !== 2500 || A0.orders !== 75 || A0.rev !== 675000 || A0.cpa !== 4000 || A0.roas !== 225 || A0.gp !== 270000 || A0.profit !== -30000 ||
      BE !== 250 || A1.orders !== 90 || A1.rev !== 810000 || A1.roas !== 270 || A1.profit !== 24000) throw new Error('ad-unit-economics: data drifted');
  var MAXV = A1.rev;
  var w = function (v) { return (v / MAXV * 100).toFixed(1) + '%'; };
  var tile = function (id, x, small, big, sub, t) {
    return I(id, x, 40, '<small>' + small + '</small><b id="' + id + '-b">' + big + '</b><i id="' + id + '-i">' + sub + '</i>', { w: 170, cls: 'card mkb-tile mkb3-tl ' + t + ' hidden' });
  };
  var pbar = function (id, label, v, t) {
    return '<div class="mkb-bar"><span>' + label + '</span><div class="mkb-trk"><i class="mkb-fill ' + t + '" id="' + id + '"></i></div><b id="' + id + '-v">' + yen(v) + '</b></div>';
  };
  var setBars = function (a, r) {
    a.css('mkb3-ue-f0', 'width', w(r.rev)); a.text('mkb3-ue-f0-v', yen(r.rev));
    a.css('mkb3-ue-f1', 'width', w(r.gp)); a.text('mkb3-ue-f1-v', yen(r.gp));
    a.css('mkb3-ue-f2', 'width', w(SPEND));
  };
  S.push({
    level: 'adv', id: 'ad-unit-economics', title: 'Do Your Ads Make Money?', pillar: 'Ads math', file: 'ad-math.md',
    tag: 'Follow the budget from click to order to <b>profit</b>: a good-looking ROAS can still lose money.',
    code: [
      '# Do Your Ads Make Money?',
      'Follow one campaign from click to profit',
      '',
      '# The chain',
      '- Clicks = budget ÷ CPC (cost per click)',
      '- Orders = clicks × CVR (conversion rate)',
      '- Revenue = orders × AOV (average order value)',
      '',
      '# Two common scores',
      '- CPA = spend ÷ orders',
      '- ROAS = revenue ÷ spend',
      '',
      '# The trap',
      '- ROAS above 100% can still lose money',
      '- Break-even ROAS = 1 ÷ gross margin',
      '',
      '# Fix the weakest link',
      '- A better landing page → higher CVR',
      '',
      '# Takeaway',
      '- Judge ads by profit, not by revenue'
    ].join('\n'),
    html:
      tile('mkb3-ue-t0', 20, 'ad budget', yen(SPEND), 'one month', 'gray') +
      tile('mkb3-ue-t1', 215, 'clicks', num(A0.clicks), 'CPC ' + yen(CPC), 'blue') +
      tile('mkb3-ue-t2', 410, 'orders', num(A0.orders), 'CVR ' + CVR + '%', 'purple') +
      tile('mkb3-ue-t3', 605, 'revenue', yen(A0.rev), 'AOV ' + yen(AOV), 'green') +
      [0, 1, 2].map(function (k) { return I('mkb3-ue-a' + k, 194 + k * 195, 68, '→', { cls: 'mkb3-arrow hidden' }); }).join('') +
      card('mkb3-ue-cpa', 20, 150, 240, 'CPA = spend ÷ orders', '<div class="mkb-big" id="mkb3-ue-cpa-v">' + yen(A0.cpa) + '</div><div class="mkb-sm">cost to win one order</div>', 'blue', 'mkb3-sc') +
      card('mkb3-ue-roas', 280, 150, 240, 'ROAS = revenue ÷ spend', '<div class="mkb-big" id="mkb3-ue-roas-v">' + A0.roas + '%</div><div class="mkb-sm" id="mkb3-ue-roas-s">every ¥1 brings back ¥' + (A0.roas / 100).toFixed(2) + '</div>', 'green', 'mkb3-sc') +
      card('mkb3-ue-be', 540, 150, 240, 'Break-even ROAS', '<div class="mkb-big">' + BE + '%</div><div class="mkb-sm">1 ÷ ' + MARGIN + '% gross margin</div>', 'amber', 'mkb3-sc') +
      card('mkb3-ue-pf', 20, 262, 500, 'Profit check (gross margin ' + MARGIN + '%)',
        pbar('mkb3-ue-f0', 'revenue', A0.rev, 'green') + pbar('mkb3-ue-f1', 'gross profit', A0.gp, 'blue') + pbar('mkb3-ue-f2', 'ad spend', SPEND, 'red'),
        'gray', 'mkb3-pf') +
      I('mkb3-ue-res', 540, 262, 'Result: <b id="mkb3-ue-res-v">' + yen(A0.profit) + '</b> a month', { w: 240, cls: 'card red mkb3-res hidden' }) +
      I('mkb3-ue-fix', 540, 318, 'Landing page test: CVR ' + CVR + '% → ' + CVR2 + '%', { w: 240, cls: 'chip green mkb-wrap2 hidden' }) +
      moral('mkb3-ue-moral', 'Judge ads by profit, not by revenue'),
    steps: [
      { line: [0, 1], say: 'Mori Outdoor sells camping gear online and spends <b>' + yen(SPEND) + '</b> a month on search ads. Do they make money?', run: function (a) {
        a.show('mkb3-ue-t0');
      }, wait: 3200 },
      { line: [3, 4], say: 'Each click costs ' + yen(CPC) + ' (<b>CPC</b>), so the budget buys ' + num(SPEND) + ' ÷ ' + CPC + ' = <b>' + num(A0.clicks) + '</b> clicks.', run: function (a) {
        a.show('mkb3-ue-t1 mkb3-ue-a0'); a.send('mkb3-ue-t0', 'mkb3-ue-t1', '¥');
      }, wait: 3600 },
      { line: [5], say: CVR + '% of visitors buy (<b>CVR</b>): ' + num(A0.clicks) + ' × ' + CVR + '% = <b>' + A0.orders + '</b> orders.', run: function (a) {
        a.show('mkb3-ue-t2 mkb3-ue-a1');
      }, wait: 3400 },
      { line: [6], say: 'The average order is ' + yen(AOV) + ' (<b>AOV</b>), so revenue is ' + A0.orders + ' × ' + yen(AOV) + ' = <b>' + yen(A0.rev) + '</b>.', run: function (a) {
        a.show('mkb3-ue-t3 mkb3-ue-a2');
      }, wait: 3400 },
      { line: [8, 9, 10], say: '<b>CPA</b> is ' + yen(A0.cpa) + ' per order and <b>ROAS</b> is ' + A0.roas + '%. Every ¥1 of ads brings back ¥' + (A0.roas / 100).toFixed(2) + '. Looks great?', run: function (a) {
        a.show('mkb3-ue-cpa mkb3-ue-roas');
      }, wait: 3800 },
      { line: [12, 13], say: 'Revenue is not profit. With a ' + MARGIN + '% gross margin, only ' + yen(A0.gp) + ' is left to pay ' + yen(SPEND) + ' of ads: a <b>loss of ' + yen(-A0.profit) + '</b>.', run: function (a) {
        a.show('mkb3-ue-pf'); setBars(a, A0); a.show('mkb3-ue-res'); a.add('mkb3-ue-roas', 'shake');
      }, wait: 4000 },
      { line: [14], say: 'The <b>break-even ROAS</b> is 1 ÷ gross margin = 1 ÷ ' + MARGIN + '% = <b>' + BE + '%</b>. Below that, every sale loses money.', run: function (a) {
        a.show('mkb3-ue-be'); a.flash('mkb3-ue-be');
      }, wait: 3800 },
      { line: [16, 17], say: 'Fix the weakest link: a clearer landing page lifts CVR to ' + CVR2 + '%. Orders rise to ' + A1.orders + ', ROAS to ' + A1.roas + '%, profit to <b>+' + yen(A1.profit) + '</b>.', run: function (a) {
        a.show('mkb3-ue-fix');
        a.text('mkb3-ue-t2-b', String(A1.orders)); a.text('mkb3-ue-t2-i', 'CVR ' + CVR2 + '%'); a.text('mkb3-ue-t3-b', yen(A1.rev));
        a.text('mkb3-ue-cpa-v', yen(Math.round(A1.cpa))); a.text('mkb3-ue-roas-v', A1.roas + '%'); a.text('mkb3-ue-roas-s', 'every ¥1 brings back ¥' + (A1.roas / 100).toFixed(2));
        setBars(a, A1); a.text('mkb3-ue-res-v', '+' + yen(A1.profit)); tone(a, 'mkb3-ue-res', 'green');
        a.flash('mkb3-ue-t2 mkb3-ue-t3 mkb3-ue-res');
      }, wait: 4200 },
      { line: [19, 20], say: 'Judge ads by <b>profit</b>, not by revenue.', run: function (a) {
        a.show('mkb3-ue-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 8. Measuring Results: UTM and Attribution ======================= */
  var SALE = 12000;
  var TP = [
    { hd: 'Instagram ad', sub: 'day 1 · social', t: 'purple' },
    { hd: 'Blog post', sub: 'day 3 · organic', t: 'blue' },
    { hd: 'Email', sub: 'day 6 · newsletter', t: 'green' },
    { hd: 'Search ad', sub: 'day 8 · buys ' + yen(SALE), t: 'amber' }
  ];
  var MODELS = [
    { name: 'Last click', share: [0, 0, 0, 100] },
    { name: 'First click', share: [100, 0, 0, 0] },
    { name: 'Linear', share: [25, 25, 25, 25] },
    { name: 'Position-based', share: [40, 10, 10, 40] }
  ];
  MODELS.forEach(function (m) {
    var tot = m.share.reduce(function (x, y) { return x + y; }, 0);
    if (tot !== 100) throw new Error('attribution-utm: shares drifted');
  });
  if (SALE * MODELS[3].share[0] / 100 !== 4800 || SALE * MODELS[2].share[1] / 100 !== 3000) throw new Error('attribution-utm: data drifted');
  var setModel = function (a, mi) {
    var m = MODELS[mi];
    m.share.forEach(function (p, k) {
      a.text('mkb3-at-v' + k, yen(SALE * p / 100)); a.text('mkb3-at-p' + k, p + '%'); a.css('mkb3-at-f' + k, 'width', p + '%');
      a.rm('mkb3-at-c' + k, 'mkb-dim'); if (!p) a.add('mkb3-at-c' + k, 'mkb-dim');
    });
    MODELS.forEach(function (x, j) { a.rm('mkb3-at-m' + j, 'mkb3-act'); });
    a.add('mkb3-at-m' + mi, 'mkb3-act');
    a.show('mkb3-at-c0 mkb3-at-c1 mkb3-at-c2 mkb3-at-c3 mkb3-at-mods');
    a.flash('mkb3-at-c0 mkb3-at-c1 mkb3-at-c2 mkb3-at-c3');
  };
  S.push({
    level: 'adv', id: 'attribution-utm', title: 'Measuring Results: UTM and Attribution', pillar: 'Measurement', file: 'measure.md',
    tag: 'Tag every link so you know where visits come from, and know which <b>attribution model</b> you are reading.',
    code: [
      '# Measuring Results',
      'Know which work brought the sale',
      '',
      '# Tag your links (UTM)',
      '- utm_source: where (instagram, newsletter)',
      '- utm_medium: what kind (social, email, cpc)',
      '- utm_campaign: which campaign (spring_sale)',
      '',
      '# One sale, many touches',
      '- Ad → blog → email → search, then buy',
      '',
      '# Attribution models',
      '- Last click: all credit to the final touch',
      '- First click: all credit to the first touch',
      '- Linear: equal shares',
      '- Position-based: 40% first, 40% last, 20% middle',
      '',
      '# Use it well',
      '- No model is the full truth; keep one, compare over time',
      '- Test big bets with holdout experiments',
      '',
      '# Takeaway',
      '- Tag every link, and know which model you are reading'
    ].join('\n'),
    html:
      card('mkb3-at-url', 20, 40, 760, 'A tagged link in the Instagram ad',
        '<div class="mkb3-url">https://mori-outdoor.jp/sale?<span id="mkb3-at-u0">utm_source=instagram</span>&amp;<span id="mkb3-at-u1">utm_medium=social</span>&amp;<span id="mkb3-at-u2">utm_campaign=spring_sale</span></div>' +
        '<div class="mkb-chips" style="margin-top:6px">' +
        '<span class="chip amber hidden" id="mkb3-at-k0">source = where it came from</span>' +
        '<span class="chip amber hidden" id="mkb3-at-k1">medium = what kind of channel</span>' +
        '<span class="chip amber hidden" id="mkb3-at-k2">campaign = which campaign</span></div>', 'gray') +
      TP.map(function (p, k) {
        return card('mkb3-at-t' + k, 20 + k * 195, 162, 175, p.hd, '<div class="mkb-sm">' + p.sub + '</div>', p.t, 'mkb3-tp');
      }).join('') +
      TP.map(function (p, k) {
        return I('mkb3-at-c' + k, 20 + k * 195, 238, '<b id="mkb3-at-v' + k + '">¥0</b><i id="mkb3-at-p' + k + '">0%</i>' +
          '<div class="mkb-trk"><i class="mkb-fill ' + p.t + '" id="mkb3-at-f' + k + '"></i></div>', { w: 175, cls: 'card mkb3-cr ' + p.t + ' hidden' });
      }).join('') +
      I('mkb3-at-mods', 20, 316, MODELS.map(function (m, j) { return '<span class="chip" id="mkb3-at-m' + j + '">' + m.name + '</span>'; }).join(''), { w: 760, cls: 'mkb-chips mkb3-mods hidden' }) +
      I('mkb3-at-use', 20, 356, '<span class="chip green">Keep one model and compare months</span><span class="chip green">Holdout test: no ads for 10% of people, compare sales</span>',
        { w: 760, cls: 'mkb-chips hidden' }) +
      moral('mkb3-at-moral', 'Tag every link, and know which model you are reading'),
    steps: [
      { line: [0, 1, 3], say: 'A customer bought a ' + yen(SALE) + ' tent from Mori Outdoor. Which marketing earned it? First, <b>tag every link</b> so visits carry their origin.', run: function (a) {
        a.show('mkb3-at-url');
      }, wait: 3800 },
      { line: [4, 5, 6], say: '<b>UTM</b> tags are labels added to a link: <b>source</b> (where), <b>medium</b> (what kind) and <b>campaign</b> (which one). Analytics tools read them.', run: function (a) {
        [0, 1, 2].forEach(function (k) { a.later(400 * k, function () { a.add('mkb3-at-u' + k, 'mkb3-on'); a.show('mkb3-at-k' + k); }); });
      }, wait: 4200 },
      { line: [8, 9], say: 'Real buyers touch <b>many channels</b>: an Instagram ad, a blog post, an email, then a search ad, and only then they buy.', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.later(300 * k, function () { a.show('mkb3-at-t' + k); }); });
        a.later(1200, function () { a.send('mkb3-at-t0', 'mkb3-at-t3', 'customer'); });
      }, wait: 3800 },
      { line: [11, 12], say: '<b>Last click</b> gives all ' + yen(SALE) + ' to the search ad. Instagram and the blog look worthless.', run: function (a) {
        setModel(a, 0);
      }, wait: 3600 },
      { line: [13], say: '<b>First click</b> gives everything to the Instagram ad instead. Same sale, opposite story.', run: function (a) {
        setModel(a, 1);
      }, wait: 3400 },
      { line: [14], say: '<b>Linear</b> splits the credit equally: ' + yen(SALE / 4) + ' to each of the four touches.', run: function (a) {
        setModel(a, 2);
      }, wait: 3400 },
      { line: [15], say: '<b>Position-based</b> gives 40% to the first and last touch and splits 20% across the middle: ' + yen(SALE * 4 / 10) + ', ' + yen(SALE / 10) + ', ' + yen(SALE / 10) + ', ' + yen(SALE * 4 / 10) + '.', run: function (a) {
        setModel(a, 3);
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'No model is the full truth. Keep <b>one model</b> to compare over time, and test big bets with a <b>holdout</b>: hide ads from some people and compare.', run: function (a) {
        a.show('mkb3-at-use');
      }, wait: 4000 },
      { line: [21, 22], say: 'Tag every link, and know <b>which model</b> you are reading.', run: function (a) {
        a.show('mkb3-at-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. A/B Testing ======================= */
  var PEEK = { a: [20, 600], b: [27, 600] }, FULL = { a: [150, 5000], b: [190, 5000] };
  var zval = function (r) {
    var p = (r.a[0] + r.b[0]) / (r.a[1] + r.b[1]);
    return (r.b[0] / r.b[1] - r.a[0] / r.a[1]) / Math.sqrt(p * (1 - p) * (1 / r.a[1] + 1 / r.b[1]));
  };
  var Z1 = zval(PEEK), Z2 = zval(FULL), ZC = 1.96;
  var pc = function (x) { return (x[0] / x[1] * 100).toFixed(1) + '%'; };
  var LIFT = ((FULL.b[0] / FULL.b[1]) / (FULL.a[0] / FULL.a[1]) - 1) * 100;
  if (Z1.toFixed(2) !== '1.04' || Z2.toFixed(2) !== '2.21' || LIFT.toFixed(1) !== '26.7' || !(Z1 < ZC && Z2 > ZC)) throw new Error('ab-testing: data drifted');
  var abw = function (x) { return (x[0] / x[1] * 100 / 5 * 100).toFixed(1) + '%'; };   /* bar scale: 0..5% */
  var abBar = function (k, label, t) {
    return '<div class="mkb-bar"><span>' + label + '</span><div class="mkb-trk"><i class="mkb-fill ' + t + '" id="mkb3-ab-f' + k + '"></i></div><b id="mkb3-ab-v' + k + '"></b></div>';
  };
  var setAB = function (a, r, title) {
    a.text('mkb3-ab-res-h', title);
    a.css('mkb3-ab-f0', 'width', abw(r.a)); a.text('mkb3-ab-v0', r.a[0] + ' / ' + num(r.a[1]) + ' · ' + pc(r.a));
    a.css('mkb3-ab-f1', 'width', abw(r.b)); a.text('mkb3-ab-v1', r.b[0] + ' / ' + num(r.b[1]) + ' · ' + pc(r.b));
  };
  var page = function (id, x, hd, hero, t) {
    return card(id, x, 40, 180, hd, '<div class="mkb3-img"></div><div class="mkb3-hero">' + hero + '</div><span class="mkb3-btn ' + t + '">Shop the tents</span>', t, 'mkb3-page');
  };
  S.push({
    level: 'adv', id: 'ab-testing', title: 'A/B Testing Without Fooling Yourself', pillar: 'Experiments', file: 'ab-test.md',
    tag: 'Show two versions at random, set the sample size first, and only trust a gap <b>bigger than chance</b>.',
    code: [
      '# A/B Testing',
      'Let customers vote with their clicks',
      '',
      '# 1. A clear hypothesis',
      '- If we change X, metric Y improves, because Z',
      '',
      '# 2. Split traffic at random',
      '- Half see A, half see B, at the same time',
      '',
      '# 3. Don\u2019t peek and stop early',
      '- Early gaps are often just chance',
      '',
      '# 4. Plan the sample size first',
      '- Run full weeks, change one thing',
      '',
      '# 5. Read the result',
      '- Is the gap bigger than chance? (z > 1.96 ≈ 95%)',
      '',
      '# 6. Act and learn',
      '- Ship the winner, write it down, test the next idea',
      '',
      '# Takeaway',
      '- Decide the rules first, then let the data decide'
    ].join('\n'),
    html:
      page('mkb3-ab-pa', 20, 'Version A', 'Quality camping gear', 'blue') +
      page('mkb3-ab-pb', 220, 'Version B', 'Set up camp in 5 minutes', 'purple') +
      card('mkb3-ab-hy', 420, 40, 360, 'Hypothesis',
        '<div class="mkb-ln">If the headline shows the <b>benefit</b> (fast set-up), more visitors will buy, because new campers worry about set-up.</div>' +
        '<div class="mkb-sm">metric: purchase rate</div>', 'amber') +
      I('mkb3-ab-split', 20, 206, 'visitors → 50% A · 50% B, at random', { w: 380, cls: 'chip gray mkb-wrap2 hidden' }) +
      card('mkb3-ab-res', 420, 168, 360, '<span id="mkb3-ab-res-h"></span>',
        abBar(0, 'A', 'blue') + abBar(1, 'B', 'purple') + '<div class="mkb3-z" id="mkb3-ab-z"></div>', 'gray', 'mkb3-ab') +
      I('mkb3-ab-rules', 20, 252, '<span class="chip amber">sample size set first</span><span class="chip amber">2 full weeks</span><span class="chip amber">one change only</span>',
        { w: 380, cls: 'mkb-chips hidden' }) +
      I('mkb3-ab-next', 20, 340, '<span class="chip green">✓ ship B to everyone</span><span class="chip green">✓ log the result</span><span class="chip purple">next: test the photo</span>',
        { w: 760, cls: 'mkb-chips hidden' }) +
      moral('mkb3-ab-moral', 'Decide the rules first, then let the data decide'),
    steps: [
      { line: [0, 1], say: 'Mori Outdoor wants more tent sales from its landing page. Instead of arguing, they let customers <b>vote with their clicks</b>.', run: function (a) {
        a.show('mkb3-ab-pa mkb3-ab-pb');
      }, wait: 3400 },
      { line: [3, 4], say: 'Start with a <b>hypothesis</b>: what you change, which number should move, and why you think so.', run: function (a) {
        a.show('mkb3-ab-hy');
      }, wait: 3400 },
      { line: [6, 7], say: 'Visitors are split <b>at random</b>: half see A, half see B, at the same time, so the only difference is the headline.', run: function (a) {
        a.show('mkb3-ab-split');
        a.send('mkb3-ab-split', 'mkb3-ab-pa', 'A'); a.later(300, function () { a.send('mkb3-ab-split', 'mkb3-ab-pb', 'B'); });
      }, wait: 3600 },
      { line: [9], say: 'Day 2: B converts ' + pc(PEEK.b) + ' against A\u2019s ' + pc(PEEK.a) + '. Everyone wants to <b>stop and ship B</b>…', run: function (a) {
        a.show('mkb3-ab-res'); setAB(a, PEEK, 'Day 2 peek'); a.text('mkb3-ab-z', 'B is winning?'); tone(a, 'mkb3-ab-res', 'gray');
      }, wait: 3600 },
      { line: [10, 16], say: '…but with only ' + PEEK.a[1] + ' visitors each, z = ' + Z1.toFixed(2) + ', below ' + ZC + '. A gap this size often appears by <b>pure chance</b>.', run: function (a) {
        a.text('mkb3-ab-z', 'z = ' + Z1.toFixed(2) + ' < ' + ZC + ' → could be chance'); tone(a, 'mkb3-ab-res', 'red'); a.flash('mkb3-ab-z');
      }, wait: 4000 },
      { line: [12, 13], say: 'So they <b>set the sample size first</b>: ' + num(FULL.a[1]) + ' visitors per version, two full weeks, one change only.', run: function (a) {
        a.show('mkb3-ab-rules'); setAB(a, { a: [0, FULL.a[1]], b: [0, FULL.b[1]] }, 'Planned: ' + num(FULL.a[1]) + ' each'); a.text('mkb3-ab-z', 'running…'); tone(a, 'mkb3-ab-res', 'gray');
      }, wait: 3800 },
      { line: [15, 16], say: 'Final: A ' + pc(FULL.a) + ', B ' + pc(FULL.b) + ', a <b>' + LIFT.toFixed(1) + '% lift</b>. z = ' + Z2.toFixed(2) + ' is above ' + ZC + ', so the gap is very unlikely to be chance.', run: function (a) {
        setAB(a, FULL, 'Final: ' + num(FULL.a[1]) + ' each'); a.text('mkb3-ab-z', 'z = ' + Z2.toFixed(2) + ' > ' + ZC + ' → B wins, +' + LIFT.toFixed(1) + '%');
        tone(a, 'mkb3-ab-res', 'green'); a.flash('mkb3-ab-res');
      }, wait: 4200 },
      { line: [18, 19], say: '<b>Act and learn</b>: ship B, write down what was learned, and pick the next idea to test.', run: function (a) {
        a.show('mkb3-ab-next'); a.add('mkb3-ab-pb', 'glow');
      }, wait: 3600 },
      { line: [21, 22], say: 'Decide the <b>rules first</b>, then let the data decide.', run: function (a) {
        a.show('mkb3-ab-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ad-unit-economics': {
      facts: [
        ['CPC', 'cost per click: ad spend ÷ clicks'],
        ['CVR', 'conversion rate: orders (or sign-ups) ÷ visits'],
        ['CPA', 'cost per acquisition: ad spend ÷ orders'],
        ['ROAS', 'return on ad spend: revenue ÷ ad spend, often shown as a % or a ratio such as 2.25'],
        ['Break-even ROAS', '1 ÷ gross margin; at a 40% margin you need ROAS of 250% just to cover the ads']
      ],
      pitfalls: [
        'Reporting revenue or ROAS without checking the gross margin.',
        'Comparing CPA across products with very different prices.',
        'Ignoring repeat purchases: a first order can lose money and the customer can still be profitable (see lifetime value).',
        'Cutting the budget of a campaign without checking which link in the chain is weak.'
      ],
      uses: [
        'Setting a maximum CPA before a campaign starts: gross profit per order you can afford to spend.',
        'A weekly ads report that ends in profit, not clicks.',
        'Deciding whether to fix the landing page (CVR) or bid less (CPC).'
      ],
      interview: [
        { q: 'A campaign has ROAS of 200%. Is it good?', a: 'It depends on gross margin. At a 40% margin, break-even ROAS is 250%, so 200% loses money on the first order. At a 60% margin (break-even about 167%) it makes money.' },
        { q: 'Name three ways to lower CPA.', a: 'Raise conversion rate (better landing page, clearer offer), lower cost per click (better targeting, ad quality), or stop spending on keywords and audiences that do not convert.' }
      ]
    },
    'attribution-utm': {
      facts: [
        ['UTM parameters', 'tags added to a link (utm_source, utm_medium, utm_campaign, plus optional utm_term and utm_content)'],
        ['Touchpoint', 'any contact with the brand before the sale: an ad, a post, an email, a search'],
        ['Attribution model', 'the rule that shares the credit for a sale between touchpoints'],
        ['Data-driven attribution', 'a model that learns credit shares from your data; Google Analytics 4 uses it by default (check the current docs)'],
        ['Holdout test', 'hide the marketing from a random group and compare; the gap is the true extra effect (incrementality)']
      ],
      pitfalls: [
        'Untagged email or social links, so their visits show up as “direct” and the channel looks useless.',
        'Mixing spellings (Instagram, instagram, IG) so one source is split into three rows.',
        'Cutting a channel because last-click gives it no credit, then watching sales fall.',
        'Changing the attribution model and comparing the new numbers with old reports.'
      ],
      uses: [
        'A shared UTM naming sheet (lowercase, fixed list of sources and mediums) for the whole team.',
        'Monthly channel reports read with the same model each time.',
        'A holdout test before a big budget increase on one channel.'
      ],
      interview: [
        { q: 'Why might last-click attribution undervalue social ads?', a: 'Social ads often start the journey: people see them, then come back later by search or email. Last-click gives all the credit to that final touch, so the first touch looks worthless.' },
        { q: 'How do you know if a channel really adds sales?', a: 'Run an experiment: a holdout or a geo test where some people or areas see no ads, then compare sales. Attribution shares credit; experiments measure the extra effect.' }
      ]
    },
    'ab-testing': {
      facts: [
        ['A/B test', 'a controlled experiment: random visitors see version A or B and you compare one metric'],
        ['Hypothesis', '“If we change X, metric Y will improve, because Z”: written before the test'],
        ['Statistical significance', 'how unlikely the gap would be if there were no real difference; 95% is a common bar'],
        ['z-test for two rates', 'z = (rate B − rate A) ÷ standard error; |z| > 1.96 is about 95% confidence'],
        ['Sample size', 'set in advance from the base rate and the smallest lift worth finding; small lifts need many visitors']
      ],
      pitfalls: [
        'Peeking every day and stopping the moment one version leads (it inflates false wins).',
        'Changing several things at once, so you cannot say which one worked.',
        'Running only on weekdays or during a sale, so results do not hold in normal weeks.',
        'Calling a tiny gap “the winner” with a few hundred visitors.'
      ],
      uses: [
        'Testing headlines, offers and page layouts on a landing page.',
        'Testing email subject lines on part of the list before sending to all.',
        'Keeping a test log so the team does not repeat old tests.'
      ],
      interview: [
        { q: 'B is ahead after two days. Do you stop the test?', a: 'No. Early gaps are often chance. Run to the sample size and duration planned in advance (full weeks), then check whether the gap is significant.' },
        { q: 'The test was not significant. Was it a waste?', a: 'No. You learned that the change has no big effect, which saves you from shipping it on a hunch. Log it, and test a bolder idea next.' }
      ]
    }
  });
})();
