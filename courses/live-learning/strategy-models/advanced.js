/* Strategy & Business Models track: Advanced lessons (level 'adv'):
 * lasting advantage (VRIO and moats), platforms and network effects, LTV, CAC and payback.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Steps build on each other; a jump replays every earlier step with transitions off.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Every class and id starts with stm3- (CSS: advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var S = [];

  /* ======================= 8. Lasting Advantage: VRIO ======================= */
  /* [resource, passes [valuable, rare, hard to copy, organised]] */
  var VR = [
    ['Paper filing system', [0, 0, 0, 0]],
    ['Forklifts and racks', [1, 0, 0, 0]],
    ['Cold storage in Hokkaido', [1, 1, 0, 0]],
    ['Years of customer order data', [1, 1, 1, 0]],
    ['Own route-planning software', [1, 1, 1, 1]]
  ];
  var RESULT = [['Disadvantage', 'red'], ['Parity', 'gray'], ['Temporary edge', 'amber'], ['Unused edge', 'purple'], ['Lasting edge', 'green']];
  var FAIL = VR.map(function (v) { var f = v[1].indexOf(0); return f < 0 ? 4 : f; });
  if (FAIL.join() !== '0,1,2,3,4') throw new Error('vrio: data drifted');
  var GATES = ['Valuable?', 'Rare?', 'Hard to copy?', 'Organised?'];
  var GX = function (g) { return 226 + g * 100; };
  var RY = function (r) { return 62 + r * 56; };
  var vrHtml =
    GATES.map(function (g, k) { return I('stm3-vr-g' + k, GX(k), 18, '<b>' + 'VRIO'.charAt(k) + '</b>' + g, { w: 92, cls: 'stm3-gate hidden' }); }).join('') +
    GATES.map(function (g, k) { return I('stm3-vr-gl' + k, GX(k) + 45, 50, '', { w: 2, h: 290, cls: 'stm3-gline hidden' }); }).join('') +
    VR.map(function (v, r) {
      return I('stm3-vr-r' + r, 20, RY(r), v[0], { w: 190, h: 44, cls: 'card gray stm3-res hidden' }) +
        range(4).map(function (g) {
          return I('stm3-vr-x' + r + g, GX(g) + 31, RY(r) + 10, g < FAIL[r] ? '✓' : '✗', { w: 28, h: 26, cls: 'stm3-mark ' + (g < FAIL[r] ? 'green' : 'red') + ' hidden' });
        }).join('') +
        I('stm3-vr-k' + r, 202, RY(r) + 16, '', { w: 14, h: 14, cls: 'stm3-tok hidden' }) +
        I('stm3-vr-o' + r, 632, RY(r) + 9, RESULT[FAIL[r]][0], { w: 148, cls: 'stm3-res-tag ' + RESULT[FAIL[r]][1] + ' hidden' });
    }).join('');
  /* evaluate gate g for every row still alive */
  var gate = function (a, g) {
    a.show('stm3-vr-g' + g + ' stm3-vr-gl' + g); a.add('stm3-vr-g' + g, 'stm3-on');
    VR.forEach(function (v, r) {
      if (FAIL[r] < g) return;
      a.move('stm3-vr-k' + r, GX(g) + 38, RY(r) + 16); a.show('stm3-vr-x' + r + g);
      if (FAIL[r] === g) {
        a.add('stm3-vr-k' + r, 'stm3-stop'); a.show('stm3-vr-o' + r); tone(a, 'stm3-vr-r' + r, RESULT[g][1]);
      }
    });
  };
  S.push({
    level: 'adv', id: 'vrio', title: 'Lasting Advantage: VRIO', pillar: 'Advantage', file: 'vrio.md',
    tag: 'Only resources that are valuable, rare, <b>hard to copy</b> and <b>put to use</b> give a lasting edge.',
    code: [
      '# VRIO',
      'Which resources give a lasting edge?',
      'Kaze Fulfilment, a warehouse firm, checks five',
      '',
      '# Four questions, in order',
      '- V: Valuable? Does it cut cost or add value?',
      '- R: Rare? Do few rivals have it?',
      '- I: Hard to copy? Costly or slow to imitate?',
      '- O: Organised? Do we actually use it?',
      '',
      '# Results',
      '- Fails V: a disadvantage',
      '- Fails R: parity, everyone has it',
      '- Fails I: a temporary edge',
      '- Fails O: an unused edge',
      '- Passes all four: a lasting edge',
      '',
      '# Why some things are hard to copy',
      '- Built over years; many linked parts;',
      '  know-how that lives in people and data',
      '',
      '# Moats',
      '- Network effects, switching costs, scale,',
      '  brand, patents and licences',
      '',
      '# Source',
      '- Jay Barney, resource-based view (1991)'
    ].join('\n'),
    html:
      I('stm3-vr-hd', 20, 22, 'Kaze Fulfilment', { w: 190, cls: 'stm3-cap hidden' }) +
      vrHtml +
      I('stm3-vr-why', 20, 352, '<span class="stm3-lbl">Hard to copy because:</span> <span class="chip">Built over 8 years</span> <span class="chip">Many linked parts</span> <span class="chip">Know-how in people</span>',
        { w: 760, cls: 'stm3-chips hidden' }) +
      I('stm3-vr-moat', 20, 352, '<span class="stm3-lbl">Moats:</span> <span class="chip blue">Network effects</span> <span class="chip blue">Switching costs</span> <span class="chip blue">Scale</span> <span class="chip blue">Brand</span> <span class="chip blue">Patents</span>',
        { w: 760, cls: 'stm3-chips hidden' }) +
      moral('stm3-vr-moral', 'A lasting edge is valuable, rare, hard to copy, and used'),
    steps: [
      { line: [0, 1, 2], say: '<b>Kaze Fulfilment</b> runs warehouses. Which of its five resources could give it a <b>lasting edge</b>?', run: function (a) {
        a.show('stm3-vr-hd'); VR.forEach(function (v, r) { a.show('stm3-vr-r' + r + ' stm3-vr-k' + r); });
      }, wait: 3400 },
      { line: [4, 5, 11], say: 'Gate 1: is it <b>valuable</b>? The paper filing system slows everyone down. It fails at once: a <b>disadvantage</b>.', run: function (a) {
        gate(a, 0);
      }, wait: 4000 },
      { line: [6, 12], say: 'Gate 2: is it <b>rare</b>? Every warehouse has forklifts and racks. Useful, but only <b>parity</b>.', run: function (a) {
        gate(a, 1);
      }, wait: 3800 },
      { line: [7, 13], say: 'Gate 3: is it <b>hard to copy</b>? A rival could build cold storage in about two years. That edge is <b>temporary</b>.', run: function (a) {
        gate(a, 2);
      }, wait: 4000 },
      { line: [8, 14], say: 'Gate 4: is the firm <b>organised</b> to use it? Years of order data sit in a database nobody analyses: an <b>unused edge</b>.', run: function (a) {
        gate(a, 3);
      }, wait: 4000 },
      { line: [15], say: 'The route-planning software passes all four gates. It is the one <b>lasting edge</b>, so protect it and invest in it.', run: function (a) {
        a.show('stm3-vr-o4'); tone(a, 'stm3-vr-r4', 'green'); a.add('stm3-vr-r4', 'glow'); a.move('stm3-vr-k4', 600, RY(4) + 16); a.add('stm3-vr-k4', 'stm3-win');
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'Why can rivals not copy it? It was <b>built over eight years</b>, has many linked parts, and its know-how lives in people and data.', run: function (a) {
        a.show('stm3-vr-why');
      }, wait: 4000 },
      { line: [21, 22, 23], say: 'Lasting edges are often called <b>moats</b>: network effects, switching costs, scale, brand, patents and licences.', run: function (a) {
        a.hide('stm3-vr-why'); a.show('stm3-vr-moat');
      }, wait: 3800 },
      { line: [25, 26], say: 'A lasting edge is valuable, rare, <b>hard to copy</b>, and actually <b>used</b>.', run: function (a) {
        a.show('stm3-vr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. Platforms and Network Effects ======================= */
  var HX = 96, CXP = 444, NY = function (k) { return 58 + k * 50; };
  var BOOKING = 4000, TAKE = 0.15, BOOKINGS = 5000;
  var FEE = BOOKING * TAKE, MONTHLY = FEE * BOOKINGS;
  var matches = function (h, c) { return h * c; };
  if (FEE !== 600 || MONTHLY !== 3000000 || matches(3, 3) !== 9 || matches(6, 6) !== 36 || matches(6, 6) / matches(3, 3) !== 4) throw new Error('platforms: data drifted');
  var pfLines = '', pfNodes = '';
  range(6).forEach(function (i) {
    range(6).forEach(function (j) {
      pfLines += wire('stm3-pf-l' + i + j, 'M ' + (HX + 14) + ' ' + (NY(i) + 14) + ' L ' + (CXP + 14) + ' ' + (NY(j) + 14), { cls: 'stm3-match', marker: 'none' });
    });
    pfNodes += I('stm3-pf-h' + i, HX, NY(i), '⌂', { w: 28, h: 28, cls: 'stm3-node blue hidden' }) +
      I('stm3-pf-c' + i, CXP, NY(i), '✦', { w: 28, h: 28, cls: 'stm3-node green hidden' });
  });
  var lineIds = function (n) { var o = []; range(n).forEach(function (i) { range(n).forEach(function (j) { o.push('stm3-pf-l' + i + j); }); }); return o.join(' '); };
  var nodeIds = function (n, side) { return range(n).map(function (k) { return 'stm3-pf-' + side + k; }).join(' '); };
  var grow = function (a, n) {
    a.show(nodeIds(n, 'h') + ' ' + nodeIds(n, 'c')); a.draw(lineIds(n));
    a.text('stm3-pf-nh', String(n)); a.text('stm3-pf-nc', String(n)); a.set('stm3-pf-nm', String(matches(n, n)));
  };
  S.push({
    level: 'adv', id: 'platforms', title: 'Platforms and Network Effects', pillar: 'Business models', file: 'platforms.md',
    tag: 'A platform <b>connects two groups</b>; each side gets more valuable as the other grows.',
    code: [
      '# Platforms',
      'Pipeline: make a product, sell it',
      'Platform: connect two groups, take a share',
      '',
      '# Network effects',
      '- 3 households × 3 cleaners = 9 possible matches',
      '- 6 × 6 = 36: double the users, four times the matches',
      '- Cross-side: more cleaners → shorter waits',
      '  → more households → more jobs → more cleaners',
      '',
      '# The cold start',
      '- Nobody joins an empty market',
      '- Subsidise one side first (guaranteed hours)',
      '- Start small: one city ward, then expand',
      '',
      '# Money',
      '- Take rate: 15% of a ¥4,000 booking = ¥600',
      '- 5,000 bookings a month = ¥3M',
      '',
      '# Risks',
      '- Going around the platform after the first match',
      '- Multi-homing: users on two rival apps'
    ].join('\n'),
    html:
      I('stm3-pf-lh', HX - 40, 20, 'Households', { w: 110, cls: 'stm3-side blue hidden' }) +
      I('stm3-pf-lc', CXP - 40, 20, 'Cleaners', { w: 110, cls: 'stm3-side green hidden' }) +
      svg(pfLines +
        wire('stm3-pf-loop1', 'M 150 34 C 210 0, 330 0, 390 34', { cls: 'stm3-loop' }) +
        wire('stm3-pf-loop2', 'M 390 360 C 330 392, 210 392, 150 360', { cls: 'stm3-loop' }) +
        wire('stm3-pf-by', 'M ' + (HX + 28) + ' ' + (NY(5) + 26) + ' C 220 372, 340 372, ' + CXP + ' ' + (NY(5) + 26), { cls: 'stm3-bypass dashed' })) +
      pfNodes +
      I('stm3-pf-hub', 190, 170, '<b>Tasuki</b><small>cleaning app · Nagoya</small>', { w: 160, cls: 'card purple stm3-hub hidden' }) +
      I('stm3-pf-empty', 170, 236, 'Nobody joins an empty market', { w: 200, cls: 'stm3-warn hidden' }) +
      I('stm3-pf-sub', CXP - 66, 340, 'Guaranteed hours, month 1', { w: 160, cls: 'stm3-badge green hidden' }) +
      I('stm3-pf-ward', 150, 132, 'Start: one ward', { w: 240, cls: 'stm3-badge2 hidden' }) +
      I('stm3-pf-stats', 540, 20, '<div class="hd">Possible matches</div>' +
        '<div class="field"><i>Households</i><b id="stm3-pf-nh">0</b></div><div class="field"><i>Cleaners</i><b id="stm3-pf-nc">0</b></div>' +
        '<div class="field stm3-tot"><i>Matches</i><b id="stm3-pf-nm">0</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('stm3-pf-money', 540, 176, '<div class="hd">Take rate</div><div class="stm3-eq">¥4,000 booking × 15% = <b>¥600</b></div>' +
        '<div class="stm3-eq">5,000 bookings a month = <b>¥3M</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('stm3-pf-risk', 540, 268, '<div class="hd">Risks</div><div class="stm3-eq">✗ Going around the app</div><div class="stm3-eq">✗ Users on two rival apps</div>',
        { w: 240, cls: 'card red hidden' }) +
      moral('stm3-pf-moral', 'Platforms win by solving the cold start, then letting each side grow the other'),
    steps: [
      { line: [0, 1, 2], say: 'A pipeline makes a product and sells it. A <b>platform</b> like Tasuki connects households with home cleaners and takes a share.', run: function (a) {
        a.show('stm3-pf-hub stm3-pf-lh stm3-pf-lc stm3-pf-stats');
      }, wait: 3800 },
      { line: [4, 5], say: 'With 3 households and 3 cleaners there are <b>9 possible matches</b>.', run: function (a) {
        grow(a, 3);
      }, wait: 3200 },
      { line: [6], say: 'Double both sides to 6 and there are <b>36</b>: twice the users, four times the matches. Value grows faster than size.', run: function (a) {
        grow(a, 6);
      }, wait: 3800 },
      { line: [7, 8], say: 'Each side attracts the other: more cleaners mean <b>shorter waits</b>, which bring more households, which bring more jobs.', run: function (a) {
        a.draw('stm3-pf-loop1 stm3-pf-loop2');
      }, wait: 4000 },
      { line: [10, 11], say: 'But day one is empty. No cleaners, so no households; no households, so no cleaners: the <b>cold start</b>.', run: function (a) {
        a.hide(nodeIds(6, 'h') + ' ' + nodeIds(6, 'c')); a.rm(lineIds(6) + ' stm3-pf-loop1 stm3-pf-loop2', 'drawn');
        a.text('stm3-pf-nh', '0'); a.text('stm3-pf-nc', '0'); a.text('stm3-pf-nm', '0'); a.show('stm3-pf-empty');
      }, wait: 3800 },
      { line: [12, 13], say: 'Fix it: <b>subsidise one side</b> (cleaners get guaranteed hours in month one) and start in <b>one ward</b>, so supply is dense.', run: function (a) {
        a.hide('stm3-pf-empty'); a.show('stm3-pf-sub stm3-pf-ward'); a.show(nodeIds(4, 'c'));
        a.later(700, function () { grow(a, 4); });
      }, wait: 4200 },
      { line: [15, 16, 17], say: 'The money: Tasuki keeps a <b>15% take rate</b>, ¥600 of each ¥4,000 booking. 5,000 bookings a month bring ¥3M.', run: function (a) {
        a.later(0, function () { grow(a, 6); }); a.show('stm3-pf-money'); a.draw('stm3-pf-loop1 stm3-pf-loop2');
      }, wait: 4000 },
      { line: [19, 20, 21], say: 'Watch two risks: after one good match, people may <b>go around</b> the app, and both sides may also use a rival app.', run: function (a) {
        a.draw('stm3-pf-by'); a.show('stm3-pf-risk'); a.hide('stm3-pf-sub');
      }, wait: 4000 },
      { say: 'Platforms win by solving the <b>cold start</b>, then letting each side grow the other.', run: function (a) {
        a.show('stm3-pf-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 10. LTV, CAC and Payback ======================= */
  var ARPU = 5000, GM = 0.8, CH = 0.025, CH2 = 0.05, SPEND = 30000000, NEWC = 600;
  var MARGIN = ARPU * GM, LIFE = 1 / CH, LTV = MARGIN / CH, LTV2 = MARGIN / CH2, CAC = SPEND / NEWC;
  var RATIO = LTV / CAC, RATIO2 = LTV2 / CAC, SIMPLE = CAC / MARGIN;
  var cum = function (m, ch) { return MARGIN / ch * (1 - Math.pow(1 - ch, m)); };
  var payback = function (ch) { for (var m = 1; m < 100; m++) if (cum(m, ch) >= CAC) return m; return 0; };
  if (MARGIN !== 4000 || Math.round(LIFE) !== 40 || Math.round(LTV) !== 160000 || Math.round(LTV2) !== 80000 || CAC !== 50000 ||
    Math.abs(RATIO - 3.2) > 1e-9 || Math.abs(RATIO2 - 1.6) > 1e-9 || SIMPLE !== 12.5 || payback(CH) !== 15 || payback(CH2) !== 20) {
    throw new Error('ltv-cac: data drifted');
  }
  /* chart: months 0..48 -> x 360..760; yen 0..180k -> y 350..50 */
  var LX = function (m) { return +(360 + m * 400 / 48).toFixed(1); };
  var LY = function (v) { return +(350 - v * 300 / 180000).toFixed(1); };
  var curve = function (ch) { return 'M ' + range(49).map(function (m) { return LX(m) + ' ' + LY(cum(m, ch)); }).join(' L '); };
  var hline = function (v) { return 'M ' + LX(0) + ' ' + LY(v) + ' L ' + LX(48) + ' ' + LY(v); };
  S.push({
    level: 'adv', id: 'ltv-cac', title: 'LTV, CAC and Payback', pillar: 'Money', file: 'ltv-cac.md',
    tag: 'What a customer is <b>worth over time</b>, what it <b>costs to win</b> them, and how long until you get it back.',
    code: [
      '# LTV, CAC and Payback',
      'Nami Books: cloud accounting for small firms',
      '',
      '# Lifetime value (LTV)',
      '- ¥5,000 a month × 80% gross margin = ¥4,000',
      '- 2.5% leave each month → average life 40 months',
      '- LTV = ¥4,000 ÷ 0.025 = ¥160,000',
      '',
      '# Customer acquisition cost (CAC)',
      '- ¥30M sales and marketing ÷ 600 new customers',
      '- CAC = ¥50,000',
      '',
      '# Payback and ratio',
      '- Simple payback: ¥50,000 ÷ ¥4,000 = 12.5 months',
      '- With churn, it takes 15 months',
      '- LTV ÷ CAC = 3.2 (about 3 is a common rule of thumb)',
      '',
      '# If churn doubles to 5%',
      '- LTV ¥80,000, ratio 1.6, payback 20 months',
      '',
      '# Levers',
      '- Cut churn, raise price, upsell, cheaper channels'
    ].join('\n'),
    html:
      I('stm3-lc-u', 20, 20, '<div class="hd">One customer</div>' +
        '<div class="field"><i>Price a month</i><b>¥5,000</b></div>' +
        '<div class="field"><i>Gross margin 80%</i><b>¥4,000</b></div>' +
        '<div class="field hidden" id="stm3-lc-f2"><i>Churn a month</i><b id="stm3-lc-ch">2.5%</b></div>' +
        '<div class="field hidden" id="stm3-lc-f3"><i>Average life</i><b id="stm3-lc-life">40 months</b></div>', { w: 300, cls: 'card blue stm3-kpi hidden' }) +
      I('stm3-lc-k', 20, 184, '<div class="field stm3-ltv hidden" id="stm3-lc-f4"><i>LTV</i><b id="stm3-lc-ltv">¥160,000</b></div>' +
        '<div class="field stm3-cac hidden" id="stm3-lc-f5"><i>CAC</i><b>¥50,000</b></div>' +
        '<div class="field hidden" id="stm3-lc-f6"><i>Payback</i><b id="stm3-lc-pb">15 months</b></div>' +
        '<div class="field hidden" id="stm3-lc-f7"><i>LTV ÷ CAC</i><b id="stm3-lc-r">3.2</b></div>', { w: 300, cls: 'card purple stm3-kpi hidden' }) +
      I('stm3-lc-chart', 330, 20, '', { w: 450, h: 366, cls: 'stm3-chart hidden' }) +
      svg(
        wire('stm3-lc-ax', 'M 360 44 L 360 350 L 770 350', { cls: 'stm3-axis', marker: 'none' }) +
        wire('stm3-lc-ltvl', hline(LTV), { cls: 'stm3-l-ltv dashed', marker: 'none' }) +
        wire('stm3-lc-ltvl2', hline(LTV2), { cls: 'stm3-l-ltv2 dashed', marker: 'none' }) +
        wire('stm3-lc-cacl', hline(CAC), { cls: 'stm3-l-cac', marker: 'none' }) +
        wire('stm3-lc-cur', curve(CH), { cls: 'stm3-l-cur', marker: 'none' }) +
        wire('stm3-lc-cur2', curve(CH2), { cls: 'stm3-l-cur2', marker: 'none' }) +
        wire('stm3-lc-pbl', 'M ' + LX(15) + ' 350 L ' + LX(15) + ' ' + LY(CAC), { cls: 'stm3-l-pb dashed', marker: 'none' }) +
        wire('stm3-lc-pbl2', 'M ' + LX(20) + ' 350 L ' + LX(20) + ' ' + LY(CAC), { cls: 'stm3-l-pb2 dashed', marker: 'none' })
      ) +
      I('stm3-lc-x0', 350, 356, '0', { w: 20, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x1', LX(12) - 20, 356, '12', { w: 40, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x2', LX(24) - 20, 356, '24', { w: 40, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x3', LX(36) - 20, 356, '36', { w: 40, cls: 'stm3-tick hidden' }) +
      I('stm3-lc-x4', LX(48) - 40, 356, '48', { w: 40, cls: 'stm3-tick stm3-r hidden' }) +
      I('stm3-lc-xl', 560, 370, 'Months as a customer', { w: 210, cls: 'stm3-tick stm3-r hidden' }) +
      I('stm3-lc-tl', 370, LY(LTV) - 20, 'LTV ¥160,000', { w: 160, cls: 'stm3-ll stm3-c-ltv hidden' }) +
      I('stm3-lc-tl2', 610, LY(LTV2) - 20, 'LTV at 5%: ¥80,000', { w: 160, cls: 'stm3-ll stm3-c-ltv2 stm3-r hidden' }) +
      I('stm3-lc-cl', 610, LY(CAC) + 4, 'CAC ¥50,000', { w: 160, cls: 'stm3-ll stm3-c-cac stm3-r hidden' }) +
      I('stm3-lc-pl', LX(15) - 30, LY(CAC) - 46, 'Paid back<br>month 15', { w: 80, cls: 'stm3-ll stm3-c-cur hidden' }) +
      I('stm3-lc-pl2', LX(20) + 6, LY(CAC) + 20, 'At 5%:<br>month 20', { w: 80, cls: 'stm3-ll stm3-c-cur2 hidden' }) +
      I('stm3-lc-lev', 20, 322, '<span class="stm3-lbl">Levers:</span> <span class="chip green">Cut churn</span> <span class="chip green">Raise price</span> <span class="chip green">Upsell</span> <span class="chip green">Cheaper channels</span>',
        { w: 300, cls: 'stm3-chips hidden' }) +
      moral('stm3-lc-moral', 'Growth pays only when LTV clearly beats CAC'),
    steps: [
      { line: [0, 1, 3, 4], say: '<b>Nami Books</b> sells cloud accounting. A customer pays ¥5,000 a month; after serving costs, <b>¥4,000</b> is gross margin.', run: function (a) {
        a.show('stm3-lc-u');
      }, wait: 3600 },
      { line: [5], say: 'Each month <b>2.5%</b> of customers leave. On average a customer stays 1 ÷ 0.025 = <b>40 months</b>.', run: function (a) {
        a.show('stm3-lc-f2 stm3-lc-f3');
      }, wait: 3600 },
      { line: [6], say: 'So lifetime value is ¥4,000 ÷ 0.025 = <b>¥160,000</b>: the margin a typical customer brings over their whole life.', run: function (a) {
        a.show('stm3-lc-k stm3-lc-f4 stm3-lc-chart stm3-lc-x0 stm3-lc-x1 stm3-lc-x2 stm3-lc-x3 stm3-lc-x4 stm3-lc-xl stm3-lc-tl');
        a.draw('stm3-lc-ax stm3-lc-ltvl');
      }, wait: 4000 },
      { line: [8, 9, 10], say: 'Winning customers costs money: ¥30M of sales and marketing brought 600 new ones, so <b>CAC is ¥50,000</b>.', run: function (a) {
        a.show('stm3-lc-f5 stm3-lc-cl'); a.draw('stm3-lc-cacl');
      }, wait: 3800 },
      { line: [12, 13, 14], say: 'The margin builds up month by month. Simple maths says 12.5 months, but churn slows it: the CAC is <b>paid back in month 15</b>.', run: function (a) {
        a.draw('stm3-lc-cur'); a.later(800, function () { a.draw('stm3-lc-pbl'); a.show('stm3-lc-pl stm3-lc-f6'); });
      }, wait: 4400 },
      { line: [15], say: 'LTV ÷ CAC = <b>3.2</b>. Many investors look for about 3, a rule of thumb rather than a law.', run: function (a) {
        a.show('stm3-lc-f7'); tone(a, 'stm3-lc-k', 'green');
      }, wait: 3600 },
      { line: [17, 18], say: 'If churn doubles to <b>5%</b>, LTV halves to ¥80,000, the ratio falls to 1.6, and payback slips to month 20.', run: function (a) {
        a.set('stm3-lc-ch', '5%'); a.text('stm3-lc-life', '20 months'); a.set('stm3-lc-ltv', '¥80,000'); a.text('stm3-lc-pb', '20 months'); a.set('stm3-lc-r', '1.6');
        tone(a, 'stm3-lc-k', 'red'); a.draw('stm3-lc-ltvl2 stm3-lc-cur2'); a.show('stm3-lc-tl2');
        a.later(800, function () { a.draw('stm3-lc-pbl2'); a.show('stm3-lc-pl2'); });
      }, wait: 4400 },
      { line: [20, 21], say: 'The levers: <b>cut churn</b> first, then raise price, upsell, and find cheaper ways to win customers.', run: function (a) {
        a.show('stm3-lc-lev');
      }, wait: 3600 },
      { say: 'Growth pays only when <b>LTV clearly beats CAC</b>.', run: function (a) {
        a.show('stm3-lc-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'vrio': {
      facts: [
        ['VRIO', 'Valuable, Rare, Inimitable (hard to copy), Organised: Jay Barney’s test for resources'],
        ['Competitive parity', 'A resource many rivals have: needed to compete, but no edge'],
        ['Temporary advantage', 'Valuable and rare, but rivals can copy it in time'],
        ['Sustained advantage', 'Passes all four tests; it lasts until the market changes'],
        ['Moat', 'An informal name for a lasting advantage that protects profits']
      ],
      pitfalls: [
        'Listing things every rival also has (“good staff”, “modern website”) as strengths.',
        'Forgetting the O: an asset nobody uses gives no edge.',
        'Assuming a patent or a brand lasts forever; check how fast rivals catch up.',
        'Judging resources alone; often the edge is how many of them fit together.'
      ],
      uses: [
        'Choosing where to invest: protect and grow the resources that pass all four tests.',
        'Due diligence on a company: which of its claimed advantages are hard to copy?',
        'Deciding what to build in-house and what to buy or outsource.'
      ],
      interview: [
        { q: 'Why is a valuable and rare resource not always a lasting advantage?', a: 'Because rivals may copy it or find a substitute. It only lasts if it is also hard to imitate, for example because it was built over years or depends on many linked parts, and if the firm is organised to use it.' },
        { q: 'Name three kinds of moat.', a: 'Network effects (each user makes it better for others), switching costs (leaving is painful), and economies of scale (bigger means cheaper). Brand and patents or licences are others.' }
      ]
    },
    'platforms': {
      facts: [
        ['Platform', 'A business that creates value by connecting two or more groups'],
        ['Network effect', 'A product becomes more valuable as more people use it'],
        ['Cross-side effect', 'More users on one side make the platform better for the other side'],
        ['Cold start', 'The early problem that neither side wants to join an empty platform'],
        ['Take rate', 'The share of each transaction the platform keeps'],
        ['Multi-homing', 'Users who use several rival platforms at the same time']
      ],
      pitfalls: [
        'Launching everywhere at once, so both sides stay thin in every area.',
        'Charging both sides from day one, before anyone gets value.',
        'Setting the take rate so high that users meet once and then deal directly.',
        'Ignoring quality: more bad matches make a network less valuable, not more.'
      ],
      uses: [
        'Marketplaces for rooms, rides, freelancers and second-hand goods.',
        'App stores and payment networks that connect developers or shops with users.',
        'B2B platforms that match factories with buyers for spare capacity.'
      ],
      interview: [
        { q: 'How would you solve the cold start for a new marketplace?', a: 'Start in one small area so the network feels full, subsidise the harder side (guaranteed earnings or free listings), and sometimes supply the first side yourself. Then expand area by area.' },
        { q: 'Why do people go around a platform, and how do you stop it?', a: 'After a good first match they can save the fee by dealing directly. Platforms keep them with value that only exists inside: payments, insurance, reviews, scheduling and a fair take rate.' }
      ]
    },
    'ltv-cac': {
      facts: [
        ['LTV', 'Lifetime value: the gross margin a customer brings over their whole relationship'],
        ['Simple LTV', 'Monthly margin ÷ monthly churn (assumes churn stays constant)'],
        ['CAC', 'Customer acquisition cost: sales and marketing spend ÷ new customers won'],
        ['Payback period', 'Months until a customer’s cumulative margin covers its CAC'],
        ['LTV ÷ CAC', 'Value created per yen spent on winning customers; about 3 is a common rule of thumb']
      ],
      pitfalls: [
        'Using revenue instead of gross margin in LTV, which overstates it.',
        'Counting only ad spend in CAC and leaving out sales salaries and tools.',
        'Using one average when different channels and customer groups behave very differently.',
        'Trusting a long LTV for a young company that has only a few months of churn data.'
      ],
      uses: [
        'Deciding how much to spend on each marketing channel.',
        'Checking whether a subscription business can grow without running out of cash.',
        'Explaining to leaders why reducing churn is worth investing in.'
      ],
      interview: [
        { q: 'Margin is ¥4,000 a month and monthly churn 2.5%. What is LTV?', a: 'Simple LTV is ¥4,000 ÷ 0.025 = ¥160,000, because the average customer stays 1 ÷ 0.025 = 40 months.' },
        { q: 'LTV ÷ CAC looks great, but the company is short of cash. How can that be?', a: 'Payback may be long: you pay CAC today and get it back over many months. Fast growth then needs a lot of cash up front. Shorter payback, annual prepayment or cheaper channels help.' }
      ]
    }
  });
})();
