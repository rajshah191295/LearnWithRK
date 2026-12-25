/* Strategy & Business Models track: Foundations lessons (level 'core'):
 * strategy as choices, the business model canvas, unit economics and break-even, revenue models.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed lines of `code`
 * (each note line is translated one-to-one, so the indexes hold in Japanese too).
 * Steps build on each other; a jump replays every earlier step with transitions off, and `a.later`
 * runs at once while jumping, so a deep link lands on the same picture as playback.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Every class and id starts with stm1- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var S = [];

  /* ======================= 1. Strategy Is Choosing ======================= */
  /* [name, cost in ¥M, chosen?] */
  var OPTS = [
    ['Order-ahead app', 12, 1], ['Office coffee service', 8, 1], ['2 shops near stations', 10, 1], ['Expand to Seoul', 40, 0],
    ['Evening bar', 15, 0], ['Cut prices 20%', 20, 0], ['Sell beans online', 5, 0], ['Premium single-origin menu', 10, 0]
  ];
  var BUDGET = 30;
  var ALLCOST = OPTS.reduce(function (s, o) { return s + o[1]; }, 0);
  var PICKED = OPTS.reduce(function (s, o) { return s + (o[2] ? o[1] : 0); }, 0);
  if (ALLCOST !== 120 || PICKED !== BUDGET || ALLCOST / BUDGET !== 4) throw new Error('strategy-choices: data drifted');
  var CASCADE = [
    ['1 · Aspiration', 'Be the go-to coffee for Fukuoka office workers'],
    ['2 · Where to play', 'Office districts, weekday mornings'],
    ['3 · How to win', 'Good coffee in 2 minutes: order ahead, pick up'],
    ['4 · Capabilities', 'Mobile ordering and a fast bar workflow'],
    ['5 · Systems', 'Weekly report: pickup time, repeat visits']
  ];
  var chHtml = OPTS.map(function (o, k) {
    return I('stm1-sc-o' + k, 340 + (k % 2) * 225, 110 + Math.floor(k / 2) * 38,
      '<b>' + o[0] + '</b><i>¥' + o[1] + 'M</i>', { w: 215, cls: 'stm1-opt hidden' });
  }).join('');
  var cascHtml = CASCADE.map(function (c, k) {
    return I('stm1-sc-c' + k, 20, 30 + k * 72, '<div class="hd">' + c[0] + '</div><div class="stm1-ct hidden" id="stm1-sc-t' + k + '">' + c[1] + '</div>',
      { w: 300, cls: 'card gray stm1-casc hidden' });
  }).join('');
  var scSort = function (a) {
    var d = 0, n = 0;
    OPTS.forEach(function (o, k) {
      var id = 'stm1-sc-o' + k;
      if (o[2]) { a.move(id, 340, 140 + d * 38); tone(a, id, 'green'); a.rm(id, 'stm1-no'); d++; }
      else { a.move(id, 565, 140 + n * 38); tone(a, id, 'gray'); a.add(id, 'stm1-no'); n++; }
    });
  };
  S.push({
    level: 'core', id: 'strategy-choices', title: 'Strategy Is Choosing', pillar: 'Basics', file: 'strategy-choices.md',
    tag: 'A strategy is a <b>set of linked choices</b>, and saying no is part of it.',
    code: [
      '# Strategy Is Choosing',
      'A strategy is a set of choices that work together',
      '',
      '# Doing everything',
      '- Eight ideas cost ¥120M; the budget is ¥30M',
      '- Spreading thin means winning nowhere',
      '',
      '# The choice cascade',
      '- Aspiration: what winning means',
      '- Where to play: which customers and places',
      '- How to win: why customers pick you',
      '- Capabilities: what you must be great at',
      '- Systems: how you track and support it',
      '',
      '# Trade-offs',
      '- Saying no is part of the strategy',
      '- Test: could a rival sensibly choose the opposite?',
      '',
      '# Source',
      '- Cascade idea: A.G. Lafley & Roger Martin,',
      '  Playing to Win (2013)'
    ].join('\n'),
    html:
      cascHtml + chHtml +
      I('stm1-sc-bud', 340, 26, '<div class="hd">Cost of the ideas vs budget</div>' +
        '<div class="stm1-track"><i id="stm1-sc-fill"></i><em style="left:' + (BUDGET / ALLCOST * 100) + '%"></em></div>' +
        '<div class="stm1-cap"><b id="stm1-sc-sum">¥0M</b><span>Budget ¥30M</span></div>', { w: 440, cls: 'card gray hidden' }) +
      I('stm1-sc-h0', 340, 116, 'Doing ✓', { w: 215, cls: 'stm1-colh green hidden' }) +
      I('stm1-sc-h1', 565, 116, 'Not doing ✗', { w: 215, cls: 'stm1-colh gray hidden' }) +
      I('stm1-sc-test', 340, 334, '<div class="hd">Is it a real choice?</div>' +
        '<div class="stm1-tr"><span class="stm1-x">✗</span>“Serve great coffee”: nobody would choose the opposite</div>' +
        '<div class="stm1-tr"><span class="stm1-v">✓</span>“Mornings, no evening bar”: a rival could do the reverse</div>', { w: 440, cls: 'card purple stm1-test hidden' }) +
      moral('stm1-sc-moral', 'Strategy is choosing what to do, and what not to do'),
    steps: [
      { line: [0, 1], say: '<b>Komorebi Coffee</b> runs six cafés in Fukuoka. It has ¥30M to invest next year and <b>eight good ideas</b>.', run: function (a) {
        a.show(ids('stm1-sc-o', 8));
        range(8).forEach(function (k) { a.later(90 * k, function () { a.flash('stm1-sc-o' + k); }); });
      }, wait: 3200 },
      { line: [3, 4, 5], say: 'Together the ideas cost <b>¥120M</b>, four times the budget. Doing a little of everything means <b>winning nowhere</b>.', run: function (a) {
        a.show('stm1-sc-bud'); a.css('stm1-sc-fill', 'width', '100%'); tone(a, 'stm1-sc-bud', 'red');
        a.text('stm1-sc-sum', '¥' + ALLCOST + 'M');
      }, wait: 3600 },
      { line: [7], say: 'A strategy is a set of <b>linked choices</b>. The choice cascade asks five questions, in order.', run: function (a) {
        a.show(ids('stm1-sc-c', 5));
      }, wait: 3200 },
      { line: [8, 9], say: '<b>Aspiration</b>: what does winning mean? <b>Where to play</b>: office districts on weekday mornings, not everyone everywhere.', run: function (a) {
        a.show('stm1-sc-t0 stm1-sc-t1'); tone(a, 'stm1-sc-c0 stm1-sc-c1', 'blue');
      }, wait: 3800 },
      { line: [10], say: '<b>How to win</b>: why would office workers pick Komorebi? Good coffee in two minutes, ordered ahead.', run: function (a) {
        a.show('stm1-sc-t2'); tone(a, 'stm1-sc-c2', 'blue'); a.flash('stm1-sc-c2');
      }, wait: 3600 },
      { line: [14, 15], say: 'Now the ideas sort themselves. Three fit the choices and cost exactly ¥30M. The other five get a clear <b>no</b>.', run: function (a) {
        a.show('stm1-sc-h0 stm1-sc-h1'); scSort(a);
        a.css('stm1-sc-fill', 'width', (PICKED / ALLCOST * 100) + '%'); tone(a, 'stm1-sc-bud', 'green');
        a.text('stm1-sc-sum', '¥' + PICKED + 'M');
      }, wait: 4000 },
      { line: [11, 12], say: '<b>Capabilities</b> and <b>systems</b> make it real: what the team must be great at, and how it tracks progress every week.', run: function (a) {
        a.show('stm1-sc-t3 stm1-sc-t4'); tone(a, 'stm1-sc-c3 stm1-sc-c4', 'blue');
      }, wait: 3600 },
      { line: [16], say: 'A quick test: could a rival sensibly choose the <b>opposite</b>? If not, it is a wish, not a choice.', run: function (a) {
        a.show('stm1-sc-test');
      }, wait: 3800 },
      { line: [18, 19, 20], say: 'Strategy is choosing <b>what to do</b>, and <b>what not to do</b>.', run: function (a) {
        a.hide('stm1-sc-test'); a.show('stm1-sc-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. The Business Model Canvas ======================= */
  var PRICE = 900, VOL = 9000, VAR = 540, FIXED = 2880000;
  var REV = PRICE * VOL, VARTOT = VAR * VOL, COST = VARTOT + FIXED, PROFIT = REV - COST;
  if (REV !== 8100000 || VARTOT !== 4860000 || COST !== 7740000 || PROFIT !== 360000) throw new Error('business-model-canvas: data drifted');
  /* [header, content, x, y, w, h, side] side: L = efficiency, V = value proposition, R = customer side */
  var CX = function (c) { return 20 + c * 152; };
  var BLOCKS = [
    ['Customers', 'Office teams of 20–200 people in Osaka; the HR team pays', CX(4), 20, 146, 250, 'R'],
    ['Value', 'A healthy bento at every desk by 12:00, with no ordering hassle', CX(2), 20, 146, 250, 'V'],
    ['Channels', 'Sales visits and a web order form', CX(3), 148, 146, 122, 'R'],
    ['Relationships', 'One account manager and a weekly menu email', CX(3), 20, 146, 122, 'R'],
    ['Revenue', '¥900 a bento, billed monthly · 9,000 a month = ¥8.1M', 403, 276, 377, 84, 'R'],
    ['Resources', 'A central kitchen and 6 delivery vans', CX(1), 148, 146, 122, 'L'],
    ['Activities', 'Cooking, delivery routes, menu planning', CX(1), 20, 146, 122, 'L'],
    ['Partners', 'Local farms and a van leasing firm', CX(0), 20, 146, 250, 'L'],
    ['Costs', 'Food, packs, delivery ¥4.86M · kitchen, staff, vans ¥2.88M', 20, 276, 377, 84, 'L']
  ];
  var bcHtml = BLOCKS.map(function (b, k) {
    return I('stm1-bc-b' + k, b[2], b[3], '<div class="hd">' + b[0] + '</div><div class="stm1-bct hidden" id="stm1-bc-t' + k + '">' + b[1] + '</div>',
      { w: b[4], h: b[5], cls: 'card gray stm1-blk hidden' });
  }).join('');
  var fill = function (a, list, t) {
    list.forEach(function (k) { a.show('stm1-bc-t' + k); tone(a, 'stm1-bc-b' + k, t); a.flash('stm1-bc-b' + k); });
  };
  S.push({
    level: 'core', id: 'business-model-canvas', title: 'The Business Model Canvas', pillar: 'Business models', file: 'canvas.md',
    tag: 'Nine blocks on one page: <b>who</b> you serve, <b>what</b> you offer, and how the money works.',
    code: [
      '# Business Model Canvas',
      'One page, nine blocks: how a business',
      'creates, delivers and captures value',
      '',
      '# Right side: value and money',
      '- Customers: who exactly, and who pays',
      '- Value: the job you do for them',
      '- Channels + relationships: reach and keep them',
      '- Revenue: what they pay, and how',
      '',
      '# Left side: what it takes',
      '- Resources + activities: what you have and do',
      '- Partners: what others do for you',
      '- Costs: what all of that costs',
      '',
      '# Check the fit',
      '- Revenue − costs = profit (¥360k a month)',
      '- Every block should support the value',
      '',
      '# Source',
      '- Canvas: Alexander Osterwalder & Yves Pigneur,',
      '  Business Model Generation (2010)'
    ].join('\n'),
    html:
      bcHtml +
      I('stm1-bc-fit', 20, 362, '<span class="chip amber">← Efficiency side</span><b class="stm1-profit" id="stm1-bc-pr">¥8.1M − ¥7.74M = ¥360k profit a month</b><span class="chip blue">Value side →</span>',
        { w: 760, cls: 'stm1-fit hidden' }) +
      moral('stm1-bc-moral', 'Start with the customer, then make the left side pay for it'),
    steps: [
      { line: [0, 1, 2], say: '<b>Bento Hop</b> delivers healthy lunch boxes to offices in Osaka. The canvas puts its whole business on <b>one page</b>.', run: function (a) {
        a.show(ids('stm1-bc-b', 9));
      }, wait: 3400 },
      { line: [4, 5], say: 'Start on the right with <b>customers</b>. Be exact: office teams of 20 to 200, and the <b>HR team pays</b>, not the eater.', run: function (a) {
        fill(a, [0], 'blue');
      }, wait: 3800 },
      { line: [6], say: 'The <b>value</b> is the job done for them: a healthy lunch at every desk by noon, with nothing to organise.', run: function (a) {
        fill(a, [1], 'purple');
      }, wait: 3600 },
      { line: [7], say: '<b>Channels</b> reach customers; <b>relationships</b> keep them: one account manager and a weekly menu.', run: function (a) {
        fill(a, [2, 3], 'blue');
      }, wait: 3600 },
      { line: [8], say: '<b>Revenue</b>: ¥900 a bento, billed monthly to the company. 9,000 bentos a month bring in ¥8.1M.', run: function (a) {
        fill(a, [4], 'green');
      }, wait: 3600 },
      { line: [10, 11], say: 'Now the left side: what it takes. A central kitchen and vans (<b>resources</b>); cooking and routing (<b>activities</b>).', run: function (a) {
        fill(a, [5, 6], 'amber');
      }, wait: 3800 },
      { line: [12], say: '<b>Partners</b> do what Bento Hop should not: farms grow the food, a leasing firm owns the vans.', run: function (a) {
        fill(a, [7], 'amber');
      }, wait: 3400 },
      { line: [13], say: 'All of that has a <b>cost</b>: ¥4.86M that grows with every bento, plus ¥2.88M that does not.', run: function (a) {
        fill(a, [8], 'red');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'Check the fit: revenue minus costs leaves <b>¥360k a month</b>. Every block should support the value in the middle.', run: function (a) {
        a.show('stm1-bc-fit'); a.flash('stm1-bc-pr'); a.add('stm1-bc-b1', 'glow');
      }, wait: 4000 },
      { line: [19, 20, 21], say: 'Start with the <b>customer</b>, then make the left side pay for it.', run: function (a) {
        a.show('stm1-bc-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Unit Economics and Break-even ======================= */
  /* one bento: price and variable costs (yen); fixed costs per month (yen) */
  var UP = 900, PARTS = [['Food', 360], ['Packaging', 60], ['Delivery', 120]];
  var UVAR = PARTS.reduce(function (s, p) { return s + p[1]; }, 0);
  var UCM = UP - UVAR, UFIX = 2880000, NOW = 9000;
  var BE = UFIX / UCM, NOWPROFIT = (NOW - BE) * UCM;
  var UP2 = 800, UCM2 = UP2 - UVAR, BE2 = Math.round(UFIX / UCM2), BEUP = Math.round((BE2 / BE - 1) * 100);
  if (UVAR !== 540 || UCM !== 360 || UCM / UP !== 0.4 || BE !== 8000 || NOWPROFIT !== 360000 || UCM2 !== 260 || BE2 !== 11077 || BEUP !== 38) {
    throw new Error('unit-economics: data drifted');
  }
  /* chart: origin (440, 350); x 0..12,000 bentos -> 320 px; y ¥0..¥12M -> 300 px */
  var OX = 440, OY = 350, XS = 320 / 12000, YS = 300 / 12000000;
  var px = function (q) { return +(OX + q * XS).toFixed(1); };
  var py = function (v) { return +(OY - v * YS).toFixed(1); };
  var line = function (v0, perUnit) { return 'M ' + px(0) + ' ' + py(v0) + ' L ' + px(12000) + ' ' + py(v0 + perUnit * 12000); };
  var barW = 320 / UP;
  var seg = function (id, w, cls) { return '<i id="' + id + '" class="stm1-dim ' + cls + '" style="width:' + (w * barW).toFixed(1) + 'px"></i>'; };
  var dot = function (id, q, v, cls) { return I(id, px(q) - 6, py(v) - 6, '', { w: 12, h: 12, cls: 'stm1-dot ' + cls + ' hidden' }); };
  S.push({
    level: 'core', id: 'unit-economics', title: 'Unit Economics and Break-even', pillar: 'Money', file: 'unit-economics.md',
    tag: 'Know what <b>one unit</b> earns, and how many you must sell to <b>cover fixed costs</b>.',
    code: [
      '# Unit Economics',
      'Look at one unit first: one bento at ¥900',
      '',
      '# Variable costs (grow with each unit)',
      '- Food ¥360, packaging ¥60, delivery ¥120',
      '- Contribution margin: ¥900 − ¥540 = ¥360 (40%)',
      '',
      '# Fixed costs (same every month)',
      '- Kitchen rent, salaried staff, vans: ¥2.88M',
      '',
      '# Break-even',
      '- Units = fixed costs ÷ contribution',
      '- ¥2,880,000 ÷ ¥360 = 8,000 bentos a month',
      '- At 9,000: 1,000 × ¥360 = ¥360k profit',
      '',
      '# What if the price drops to ¥800?',
      '- Contribution falls to ¥260',
      '- Break-even jumps to 11,077 (+38%)',
      '',
      '# Rule',
      '- Small price cuts need big volume gains'
    ].join('\n'),
    html:
      I('stm1-ue-unit', 20, 24, '<div class="hd">One bento: <span id="stm1-ue-price">¥900</span></div>' +
        '<div class="stm1-bar" id="stm1-ue-bar">' + seg('stm1-ue-s0', 360, 'stm1-food') + seg('stm1-ue-s1', 60, 'stm1-pack') + seg('stm1-ue-s2', 120, 'stm1-deli') +
        seg('stm1-ue-s3', 360, 'stm1-cm') + '</div>' +
        '<div class="field stm1-lg hidden" id="stm1-ue-l0"><i>Food</i><b>¥360</b></div>' +
        '<div class="field stm1-lg hidden" id="stm1-ue-l1"><i>Packaging</i><b>¥60</b></div>' +
        '<div class="field stm1-lg hidden" id="stm1-ue-l2"><i>Delivery</i><b>¥120</b></div>' +
        '<div class="field stm1-lg stm1-lgcm hidden" id="stm1-ue-l3"><i>Contribution</i><b id="stm1-ue-cm">¥360 · 40%</b></div>',
        { w: 360, cls: 'card gray hidden' }) +
      I('stm1-ue-f', 20, 254, '<div class="hd">Break-even</div>' +
        '<div class="stm1-eq">Fixed costs ÷ contribution</div>' +
        '<div class="stm1-eq hidden" id="stm1-ue-e1"><b>¥2,880,000 ÷ ¥360 = 8,000</b></div>' +
        '<div class="stm1-eq stm1-warn hidden" id="stm1-ue-e2"><b>¥2,880,000 ÷ ¥260 = 11,077 (+38%)</b></div>',
        { w: 360, cls: 'card purple hidden' }) +
      I('stm1-ue-chart', 400, 20, '', { w: 380, h: 370, cls: 'stm1-chart hidden' }) +
      svg(
        wire('stm1-ue-ax', 'M ' + OX + ' 44 L ' + OX + ' ' + OY + ' L 770 ' + OY, { cls: 'stm1-axis', marker: 'none' }) +
        wire('stm1-ue-fix', line(UFIX, 0), { cls: 'stm1-l-fix', marker: 'none' }) +
        wire('stm1-ue-tc', line(UFIX, UVAR), { cls: 'stm1-l-tc', marker: 'none' }) +
        wire('stm1-ue-rev', line(0, UP), { cls: 'stm1-l-rev', marker: 'none' }) +
        wire('stm1-ue-rev2', line(0, UP2), { cls: 'stm1-l-rev2', marker: 'none' }) +
        wire('stm1-ue-now', 'M ' + px(NOW) + ' ' + OY + ' L ' + px(NOW) + ' ' + (py(NOW * UP) - 14), { cls: 'stm1-l-now dashed', marker: 'none' })
      ) +
      I('stm1-ue-x0', OX - 10, OY + 6, '0', { w: 20, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-x1', px(4000) - 30, OY + 6, '4,000', { w: 60, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-x2', px(8000) - 30, OY + 6, '8,000', { w: 60, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-x3', px(12000) - 44, OY + 6, '12,000', { w: 60, cls: 'stm1-tick hidden' }) +
      I('stm1-ue-y1', OX - 44, py(4e6) - 8, '¥4M', { w: 40, cls: 'stm1-tick stm1-tr hidden' }) +
      I('stm1-ue-y2', OX - 44, py(8e6) - 8, '¥8M', { w: 40, cls: 'stm1-tick stm1-tr hidden' }) +
      I('stm1-ue-y3', OX - 44, py(12e6) - 8, '¥12M', { w: 40, cls: 'stm1-tick stm1-tr hidden' }) +
      I('stm1-ue-xl', 560, OY + 22, 'Bentos a month', { w: 210, cls: 'stm1-axl hidden' }) +
      I('stm1-ue-lg', 452, 30, '<div class="stm1-c-fix hidden" id="stm1-ue-g0">Fixed costs</div><div class="stm1-c-tc hidden" id="stm1-ue-g1">Total cost</div>' +
        '<div class="stm1-c-rev hidden" id="stm1-ue-g2">Revenue at ¥900</div><div class="stm1-c-rev2 hidden" id="stm1-ue-g3">Revenue at ¥800</div>', { w: 150, cls: 'stm1-legend' }) +
      dot('stm1-ue-be', BE, BE * UP, 'purple') +
      I('stm1-ue-bel', 480, 140, 'Break-even: 8,000', { w: 140, cls: 'stm1-ll stm1-c-be stm1-tr hidden' }) +
      I('stm1-ue-nl', 688, 160, 'Now 9,000<br>+¥360k', { w: 92, cls: 'stm1-ll stm1-c-rev hidden' }) +
      dot('stm1-ue-be2', BE2, BE2 * UP2, 'red') +
      I('stm1-ue-b2l', 596, 92, 'At ¥800: 11,077', { w: 120, cls: 'stm1-ll stm1-c-rev2 hidden' }) +
      moral('stm1-ue-moral', 'Know your margin per unit before you chase volume'),
    steps: [
      { line: [0, 1], say: 'Back to Bento Hop. Unit economics starts small: look at <b>one bento</b>, sold for ¥900.', run: function (a) {
        a.show('stm1-ue-unit');
      }, wait: 3200 },
      { line: [3, 4], say: '<b>Variable costs</b> grow with every bento: food ¥360, packaging ¥60, delivery ¥120. Together ¥540.', run: function (a) {
        a.rm('stm1-ue-s0 stm1-ue-s1 stm1-ue-s2', 'stm1-dim'); a.show('stm1-ue-l0 stm1-ue-l1 stm1-ue-l2');
      }, wait: 3600 },
      { line: [5], say: 'What is left, <b>¥360 or 40%</b>, is the contribution margin. It pays the fixed costs, then becomes profit.', run: function (a) {
        a.show('stm1-ue-l3'); a.rm('stm1-ue-s3', 'stm1-dim'); a.flash('stm1-ue-s3');
      }, wait: 3600 },
      { line: [7, 8], say: '<b>Fixed costs</b> stay the same however many bentos are sold: ¥2.88M a month for the kitchen, staff and vans.', run: function (a) {
        a.show('stm1-ue-chart stm1-ue-x0 stm1-ue-x1 stm1-ue-x2 stm1-ue-x3 stm1-ue-y1 stm1-ue-y2 stm1-ue-y3 stm1-ue-xl stm1-ue-g0');
        a.draw('stm1-ue-ax stm1-ue-fix');
      }, wait: 3600 },
      { line: [8], say: 'Add ¥540 for every bento on top of the fixed costs, and you get the <b>total cost</b> line.', run: function (a) {
        a.draw('stm1-ue-tc'); a.show('stm1-ue-g1');
      }, wait: 3200 },
      { line: [10, 11, 12], say: 'Revenue rises ¥900 a bento. The lines cross at <b>break-even</b>: ¥2,880,000 ÷ ¥360 = <b>8,000 bentos</b> a month.', run: function (a) {
        a.draw('stm1-ue-rev'); a.show('stm1-ue-g2 stm1-ue-f stm1-ue-e1');
        a.later(700, function () { a.show('stm1-ue-be stm1-ue-bel'); a.flash('stm1-ue-be'); });
      }, wait: 4000 },
      { line: [13], say: 'Bento Hop sells 9,000. Only the bentos <b>past break-even</b> make profit: 1,000 × ¥360 = ¥360k.', run: function (a) {
        a.draw('stm1-ue-now'); a.show('stm1-ue-nl');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'A rival tempts them to cut the price to ¥800. Contribution falls to ¥260, and break-even jumps to <b>11,077</b>: 38% more bentos.', run: function (a) {
        a.text('stm1-ue-price', '¥800'); a.css('stm1-ue-s3', 'width', (UCM2 * barW).toFixed(1) + 'px');
        a.text('stm1-ue-cm', '¥260 · 33%'); a.show('stm1-ue-e2');
        a.draw('stm1-ue-rev2'); a.show('stm1-ue-g3 stm1-ue-be2 stm1-ue-b2l'); a.flash('stm1-ue-e2');
      }, wait: 4200 },
      { line: [19, 20], say: 'An 11% price cut needs 38% more volume. Know your <b>margin per unit</b> before you chase volume.', run: function (a) {
        a.show('stm1-ue-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Ways to Make Money ======================= */
  /* 1,000 users of a photo app, cumulative revenue (yen) over 12 months under three models */
  var USERS = 1000, MONTHS = 12;
  var ONE_P = 4800, ONE_RATE = 0.10;
  var SUB_P = 500, SUB_RATE = 0.15, CHURN = 0.05, CHURN_HI = 0.10;
  var AD_ARPU = 30;
  var cumOne = range(MONTHS).map(function () { return USERS * ONE_RATE * ONE_P; });
  var cumSub = function (churn) {
    var t = 0, out = [];
    range(MONTHS).forEach(function (m) { t += USERS * SUB_RATE * Math.pow(1 - churn, m) * SUB_P; out.push(t); });
    return out;
  };
  var SUB5 = cumSub(CHURN), SUB10 = cumSub(CHURN_HI);
  var cumAd = range(MONTHS).map(function (m) { return USERS * AD_ARPU * (m + 1); });
  var passMonth = function (sub) { for (var m = 0; m < MONTHS; m++) if (sub[m] > cumOne[m]) return m + 1; return 0; };
  var k = function (v) { return Math.round(v / 1000); };
  if (cumOne[11] !== 480000 || k(SUB5[11]) !== 689 || k(SUB10[11]) !== 538 || cumAd[11] !== 360000 ||
    passMonth(SUB5) !== 8 || passMonth(SUB10) !== 10) throw new Error('revenue-models: data drifted');
  var RMAX = 700000, RH = 74;
  var ROWS = [
    ['One-time purchase', '¥4,800 once · 10% buy', 44, '¥480k'],
    ['Subscription', '¥500 a month · 15% join', 134, '¥689k'],
    ['Advertising', 'Free · ¥30 a user a month', 224, '¥360k']
  ];
  var bars = function (r) {
    return range(MONTHS).map(function (m) {
      return I('stm1-rm-c' + r + '-' + m, 4 + m * 30, 0, '<i id="stm1-rm-b' + r + '-' + m + '"></i>', { w: 22, h: 80, cls: 'stm1-col' });
    }).join('');
  };
  var setBars = function (a, r, vals) {
    vals.forEach(function (v, m) { a.css('stm1-rm-b' + r + '-' + m, 'height', (v / RMAX * RH).toFixed(1) + 'px'); });
  };
  var rmHtml = ROWS.map(function (row, r) {
    return I('stm1-rm-l' + r, 20, row[2], '<div class="hd">' + row[0] + '</div><div class="stm1-sub">' + row[1] + '</div>', { w: 170, h: 80, cls: 'card gray stm1-rml hidden' }) +
      I('stm1-rm-r' + r, 200, row[2], bars(r), { w: 360, h: 80, cls: 'stm1-rmrow hidden' }) +
      I('stm1-rm-t' + r, 578, row[2] + 14, '<b id="stm1-rm-v' + r + '">' + row[3] + '</b><small>after 12 months</small>', { w: 200, cls: 'stm1-tot hidden' });
  }).join('');
  S.push({
    level: 'core', id: 'revenue-models', title: 'Ways to Make Money', pillar: 'Business models', file: 'revenue-models.md',
    tag: 'The same product earns very differently as a <b>one-time sale</b>, a <b>subscription</b> or with <b>ads</b>.',
    code: [
      '# Revenue Models',
      'Same app, same 1,000 users, 12 months',
      '',
      '# One-time purchase',
      '- ¥4,800 once; 10% buy = ¥480k in month 1',
      '- Then you must find new buyers',
      '',
      '# Subscription',
      '- ¥500 a month; 15% join; 5% leave each month',
      '- Passes one-time sales in month 8 (¥689k)',
      '- At 10% churn: ¥538k, passes in month 10',
      '',
      '# Advertising',
      '- Free; ¥30 per user per month = ¥360k',
      '- Needs huge scale; attention is the product',
      '',
      '# Other models',
      '- Freemium, usage-based, commission, licensing',
      '',
      '# Choose by',
      '- How customers get value over time',
      '- Who pays: the user, a business, an advertiser'
    ].join('\n'),
    html:
      I('stm1-rm-hd', 20, 10, 'Total revenue from 1,000 users, month 1 → month 12', { w: 560, cls: 'stm1-cap2 hidden' }) +
      rmHtml +
      I('stm1-rm-pass', 200 + 7 * 30 - 4, 128, '', { w: 30, h: 92, cls: 'stm1-pass hidden' }) +
      I('stm1-rm-pl', 578, 194, 'Passes one-time in month <b id="stm1-rm-pm">8</b>', { w: 200, cls: 'stm1-ptag hidden' }) +
      I('stm1-rm-other', 20, 320, '<span class="stm1-lbl">Also:</span> <span class="chip">Freemium</span> <span class="chip">Usage-based</span> <span class="chip">Commission</span> <span class="chip">Licensing</span>',
        { w: 760, cls: 'stm1-chips hidden' }) +
      I('stm1-rm-ask', 20, 356, '<span class="stm1-lbl">Ask:</span> <span class="chip purple">Value once or every month?</span> <span class="chip purple">Who pays?</span>',
        { w: 760, cls: 'stm1-chips hidden' }) +
      moral('stm1-rm-moral', 'Charge the way your customers get value'),
    steps: [
      { line: [0, 1], say: '<b>PixelNori</b>, a photo-editing app, has 1,000 users. How it <b>charges</b> them changes everything.', run: function (a) {
        a.show('stm1-rm-hd stm1-rm-l0 stm1-rm-l1 stm1-rm-l2');
        [0, 1, 2].forEach(function (r) { setBars(a, r, range(MONTHS).map(function () { return 0; })); });
      }, wait: 3200 },
      { line: [3, 4, 5], say: '<b>One-time purchase</b>: 100 people pay ¥4,800 in month 1. Cash arrives at once, then the line stays <b>flat</b>.', run: function (a) {
        a.show('stm1-rm-r0 stm1-rm-t0'); tone(a, 'stm1-rm-l0', 'amber'); setBars(a, 0, cumOne);
      }, wait: 3600 },
      { line: [7, 8], say: '<b>Subscription</b>: 150 people pay ¥500 every month, and 5% leave each month. Revenue <b>keeps adding up</b>.', run: function (a) {
        a.show('stm1-rm-r1 stm1-rm-t1'); tone(a, 'stm1-rm-l1', 'blue'); setBars(a, 1, SUB5);
      }, wait: 3800 },
      { line: [9], say: 'It <b>passes</b> the one-time model in month 8 and ends the year at about ¥689k.', run: function (a) {
        a.show('stm1-rm-pass stm1-rm-pl');
      }, wait: 3400 },
      { line: [10], say: 'But churn is the enemy. If <b>10%</b> leave each month, the year ends at ¥538k and the pass slips to month 10.', run: function (a) {
        setBars(a, 1, SUB10); a.set('stm1-rm-v1', '¥538k'); a.move('stm1-rm-pass', 200 + 9 * 30 - 4, 128); a.text('stm1-rm-pm', '10'); tone(a, 'stm1-rm-l1', 'red');
      }, wait: 4000 },
      { line: [12, 13, 14], say: 'Back to 5% churn. <b>Advertising</b>: everyone uses it free, and ads earn ¥30 a user a month: ¥360k. Ads need <b>huge scale</b>.', run: function (a) {
        setBars(a, 1, SUB5); a.text('stm1-rm-v1', '¥689k'); a.move('stm1-rm-pass', 200 + 7 * 30 - 4, 128); a.text('stm1-rm-pm', '8'); tone(a, 'stm1-rm-l1', 'blue');
        a.show('stm1-rm-r2 stm1-rm-t2'); tone(a, 'stm1-rm-l2', 'green'); setBars(a, 2, cumAd);
      }, wait: 4000 },
      { line: [16, 17], say: 'There are more: <b>freemium</b> (free base, paid extras), usage-based, commission on each sale, and licensing.', run: function (a) {
        a.show('stm1-rm-other');
      }, wait: 3400 },
      { line: [19, 20, 21], say: 'To choose, ask two questions: do customers get value <b>once or every month</b>? And <b>who pays</b>?', run: function (a) {
        a.show('stm1-rm-ask');
      }, wait: 3600 },
      { say: 'Charge the way your customers <b>get value</b>.', run: function (a) {
        a.show('stm1-rm-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'strategy-choices': {
      facts: [
        ['Strategy', 'An integrated set of choices that positions a business to win'],
        ['Where to play', 'The customers, products, regions and channels you compete in'],
        ['How to win', 'The reason customers choose you over the alternatives there'],
        ['Trade-off', 'Choosing one path closes another; rivals that copy you must give something up'],
        ['Goal vs strategy', '“Grow 20%” is a goal; the choices that get you there are the strategy']
      ],
      pitfalls: [
        'Calling a list of goals or projects a strategy.',
        'Avoiding every “no” to keep everyone happy, so budget and people are spread thin.',
        'Choosing words no rival would disagree with, such as “quality” or “customer first”.',
        'Writing the cascade once and never checking whether capabilities and systems match it.'
      ],
      uses: [
        'Yearly planning: rank projects by how well they fit the chosen where-to-play and how-to-win.',
        'A team charter: the same five questions work for a department, not only a company.',
        'Saying no to a client request that pulls the team away from its focus.'
      ],
      interview: [
        { q: 'How would you tell a real strategy from a list of goals?', a: 'A strategy makes choices with a cost: it names where we will and will not compete and why customers will pick us. A goal only names a result. I test it by asking whether a sensible rival could choose the opposite.' },
        { q: 'Our team has eight projects and budget for three. How do you pick?', a: 'First agree the where-to-play and how-to-win. Then score each project on fit and on cost, pick the ones that strengthen the same advantage, and say a clear no to the rest, with the reason.' }
      ]
    },
    'business-model-canvas': {
      facts: [
        ['Business model', 'How an organisation creates, delivers and captures value'],
        ['Customer segment', 'A group with the same needs; the user and the payer can differ'],
        ['Value proposition', 'The bundle of benefits that solves a customer job or pain'],
        ['Fixed cost', 'A cost that does not change with volume in the short term (rent, salaries)'],
        ['Variable cost', 'A cost that grows with each unit sold (ingredients, packaging)']
      ],
      pitfalls: [
        'Filling the left side first and inventing customers to fit what you already have.',
        'Writing “everyone” as the customer segment.',
        'Leaving out who actually pays when the user and the buyer are different.',
        'Treating the canvas as a one-off form instead of a hypothesis you test with customers.'
      ],
      uses: [
        'A one-page summary of a new business idea for a first discussion.',
        'Comparing your model with a rival’s, block by block, to see where they differ.',
        'Planning a change: draw today’s canvas and the target canvas side by side.'
      ],
      interview: [
        { q: 'Where do you start when filling in a business model canvas, and why?', a: 'With customer segments and the value proposition, because every block on the left exists to serve them. Then channels, relationships and revenue, and only then resources, activities, partners and costs.' },
        { q: 'What does the canvas not show well?', a: 'Competition, numbers over time and the order of steps. I pair it with a simple profit model and a look at rivals before deciding.' }
      ]
    },
    'unit-economics': {
      facts: [
        ['Unit economics', 'Revenue and costs for one unit: one product, order or customer'],
        ['Contribution margin', 'Price − variable cost per unit; what each sale adds toward fixed costs'],
        ['Contribution margin ratio', 'Contribution ÷ price (here ¥360 ÷ ¥900 = 40%)'],
        ['Break-even volume', 'Fixed costs ÷ contribution per unit'],
        ['Operating leverage', 'High fixed costs mean profit rises fast past break-even and falls fast below it']
      ],
      pitfalls: [
        'Comparing price with food cost only and forgetting packaging, delivery and payment fees.',
        'Treating every cost as fixed or every cost as variable.',
        'Cutting price without checking how much extra volume the lower margin needs.',
        'Reading break-even once; it moves whenever price, costs or the product mix change.'
      ],
      uses: [
        'Deciding whether a discount campaign can pay for itself.',
        'Setting a minimum order size for delivery so each order covers its cost.',
        'Checking a new product line before investing in fixed equipment.'
      ],
      interview: [
        { q: 'A product sells for ¥900 with ¥540 variable cost and ¥2.88M fixed costs a month. What is break-even?', a: 'Contribution is ¥360 a unit, so break-even is ¥2,880,000 ÷ ¥360 = 8,000 units a month.' },
        { q: 'Why can a 10% price cut be dangerous?', a: 'It comes straight out of the contribution margin. With a 40% margin, cutting ¥100 from ¥900 removes 28% of the contribution, so you need about 38% more units to earn the same.' }
      ]
    },
    'revenue-models': {
      facts: [
        ['One-time sale', 'The customer pays once to own the product'],
        ['Subscription', 'A regular payment for ongoing access; recurring revenue'],
        ['Churn', 'The share of customers who leave in a period, often per month'],
        ['Freemium', 'A free basic version with paid upgrades; a small share usually pays'],
        ['Usage-based', 'The price follows how much is used (per call, per GB, per ride)'],
        ['Take rate', 'The commission a marketplace keeps from each transaction']
      ],
      pitfalls: [
        'Copying a subscription model when customers only need the product once.',
        'Ignoring churn: a subscription with high churn can earn less than a one-time sale.',
        'Counting free users as customers in an advertising model without checking ad revenue per user.',
        'Changing the model for existing customers without notice or a reason they accept.'
      ],
      uses: [
        'Software moving from licences to subscriptions to get steady, predictable revenue.',
        'Cloud services charging by usage so small customers can start cheaply.',
        'Marketplaces charging a commission only when a sale happens.'
      ],
      interview: [
        { q: 'When is a subscription a bad fit?', a: 'When customers get the value once (a wedding album, a one-off repair) or use it rarely. Then they cancel quickly and churn eats the revenue; a one-time price or usage pricing fits better.' },
        { q: 'Why do investors often value recurring revenue highly?', a: 'It is more predictable: you start each month with most of last month’s revenue, so you can plan spending. That only holds if churn stays low.' }
      ]
    }
  });
})();
