/* Strategy & Business Models track: Intermediate lessons (level 'mid'):
 * Porter's five forces, generic strategies on a value map, SWOT turned into actions (TOWS).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Steps build on each other; a jump replays every earlier step with transitions off.
 * Every number on stage comes from the data at the top of each lesson and is checked (throws on drift).
 * People, companies and figures are fictional examples. Every class and id starts with stm2- (CSS: intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 5. Five Forces ======================= */
  /* [title, score central Tokyo, reason, score suburban stations, reason, x, y] score 1 (weak) .. 5 (strong) */
  var FF = [
    ['Rivalry', 5, 'Dozens of operators, price fights', 2, 'Only a few operators near each station', 290, 150],
    ['New entrants', 3, 'Easy to lease a floor; fit-out costs money', 3, 'Same: still easy to enter', 290, 14],
    ['Substitutes', 4, 'Cafés, home working, spare office desks', 3, 'Small homes make home working hard', 290, 286],
    ['Buyer power', 3, 'Members switch monthly; big firms bargain', 3, 'Many small monthly members', 560, 150],
    ['Supplier power', 4, 'Prime-area landlords set high rents', 2, 'Empty shop floors, lower rents', 20, 150]
  ];
  var avg = function (col) { return FF.reduce(function (s, f) { return s + f[col]; }, 0) / FF.length; };
  var AVG1 = avg(1), AVG2 = avg(3);
  if (Math.abs(AVG1 - 3.8) > 1e-9 || Math.abs(AVG2 - 2.6) > 1e-9) throw new Error('five-forces: data drifted');
  var mTone = function (n) { return n >= 4 ? 'red' : n === 3 ? 'amber' : 'green'; };
  var ffCard = function (f, k) {
    return I('stm2-ff-c' + k, f[5], f[6], '<div class="hd">' + f[0] + '</div>' +
      (k === 0 ? '<div class="stm2-ind">Tokyo coworking spaces</div>' : '') +
      '<div class="stm2-meter"><i id="stm2-ff-m' + k + '"></i></div>' +
      '<div class="stm2-why hidden" id="stm2-ff-w' + k + '">' + f[2] + '</div>' +
      '<div class="stm2-why stm2-off" id="stm2-ff-v' + k + '">' + f[4] + '</div>', { w: 220, cls: 'card gray stm2-ff hidden' });
  };
  var setF = function (a, k, n) {
    a.css('stm2-ff-m' + k, 'width', (n * 20) + '%'); tone(a, 'stm2-ff-c' + k, mTone(n));
  };
  var ffShow = function (a, k) { a.show('stm2-ff-c' + k + ' stm2-ff-w' + k); setF(a, k, FF[k][1]); a.flash('stm2-ff-c' + k); };
  S.push({
    level: 'mid', id: 'five-forces', title: 'Five Forces: How Hard Is the Industry?', pillar: 'Analysis', file: 'five-forces.md',
    tag: 'Five forces decide how much profit an industry <b>leaves for its players</b>.',
    code: [
      '# Five Forces',
      'Why do some industries earn more than others?',
      'Michael Porter (1979): five forces squeeze profit',
      '',
      '# The forces (1 = weak, 5 = strong)',
      '- Rivalry among current players',
      '- Threat of new entrants',
      '- Threat of substitutes',
      '- Bargaining power of buyers',
      '- Bargaining power of suppliers',
      '',
      '# Central Tokyo coworking',
      '- Average pressure 3.8 of 5: a hard place',
      '',
      '# Change the segment',
      '- Booths near suburban stations: 2.6 of 5',
      '- Same industry, weaker forces',
      '',
      '# Use it',
      '- Score each force with evidence, not feelings',
      '- Look for the segment where forces are weaker'
    ].join('\n'),
    html:
      svg(
        wire('stm2-ff-a1', 'M 400 104 L 400 146', {}) +
        wire('stm2-ff-a2', 'M 400 284 L 400 246', {}) +
        wire('stm2-ff-a3', 'M 556 196 L 514 196', {}) +
        wire('stm2-ff-a4', 'M 244 196 L 286 196', {})
      ) +
      FF.map(ffCard).join('') +
      I('stm2-ff-score', 20, 14, '<div class="hd">Pressure on profit</div><div class="stm2-big"><b id="stm2-ff-avg">3.8</b> / 5</div>' +
        '<div class="stm2-meter"><i id="stm2-ff-am"></i></div>', { w: 220, cls: 'card gray hidden' }) +
      I('stm2-ff-seg', 560, 14, '<div class="hd">Segment</div><div class="stm2-ind" id="stm2-ff-sn">Central Tokyo, all comers</div>',
        { w: 220, cls: 'card blue hidden' }) +
      moral('stm2-ff-moral', 'Pick the ground where the forces are weaker'),
    steps: [
      { line: [0, 1, 2], say: '<b>Tokyo coworking spaces</b>: is it a good industry to be in? Porter’s <b>five forces</b> answer that.', run: function (a) {
        a.show('stm2-ff-c0 stm2-ff-seg'); a.css('stm2-ff-m0', 'width', '0%');
      }, wait: 3400 },
      { line: [4, 5], say: '<b>Rivalry</b> is fierce: dozens of operators fight on price. Strong force: <b>5 of 5</b>.', run: function (a) {
        ffShow(a, 0);
      }, wait: 3400 },
      { line: [6], say: '<b>New entrants</b>: anyone can lease a floor, though fit-out costs money. A middle force: 3.', run: function (a) {
        ffShow(a, 1); a.draw('stm2-ff-a1');
      }, wait: 3400 },
      { line: [7], say: '<b>Substitutes</b> do the same job another way: cafés, home working, spare desks in offices. Strong: 4.', run: function (a) {
        ffShow(a, 2); a.draw('stm2-ff-a2');
      }, wait: 3600 },
      { line: [8], say: '<b>Buyers</b> can leave every month, and big companies bargain hard. A middle force: 3.', run: function (a) {
        ffShow(a, 3); a.draw('stm2-ff-a3');
      }, wait: 3400 },
      { line: [9], say: '<b>Suppliers</b>: landlords in prime areas set the rent, the biggest cost. Strong: 4.', run: function (a) {
        ffShow(a, 4); a.draw('stm2-ff-a4');
      }, wait: 3400 },
      { line: [11, 12], say: 'Average pressure: <b>3.8 of 5</b>. The forces take most of the profit before any operator sees it.', run: function (a) {
        a.show('stm2-ff-score'); a.css('stm2-ff-am', 'width', (AVG1 * 20) + '%'); tone(a, 'stm2-ff-score', 'red');
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Now look at a <b>segment</b>: small booths near suburban stations. Fewer rivals and cheaper rents bring pressure down to <b>2.6</b>.', run: function (a) {
        a.set('stm2-ff-sn', 'Booths near suburban stations');
        FF.forEach(function (f, k) { a.add('stm2-ff-w' + k, 'stm2-off'); a.rm('stm2-ff-v' + k, 'stm2-off'); setF(a, k, f[3]); });
        a.text('stm2-ff-avg', '2.6'); a.css('stm2-ff-am', 'width', (AVG2 * 20) + '%'); tone(a, 'stm2-ff-score', 'amber');
      }, wait: 4400 },
      { line: [18, 19, 20], say: 'Score each force with evidence, then pick the ground where the forces are <b>weaker</b>.', run: function (a) {
        a.show('stm2-ff-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Cost, Difference or Focus ======================= */
  /* [name, price ¥, value score 0-10, cost per bowl ¥] */
  var RA = [
    ['Men-Ya Quick', 500, 4, 380],
    ['Kumo Ramen', 1400, 9, 900],
    ['Hana Vegan Ramen', 1200, 8, 800],
    ['Midway Ramen', 950, 4.5, 820]
  ];
  var fair = function (p) { return (p - 400) / 120; };          /* fair-value line: value 0 at ¥400, 10 at ¥1,600 */
  var mx = function (p) { return 60 + (p - 400) / 1200 * 400; };
  var my = function (v) { return 340 - v * 30; };
  var MARG = RA.map(function (r) { return r[1] - r[3]; });
  var PCT = RA.map(function (r, k) { return Math.round(MARG[k] / r[1] * 100); });
  var ABOVE = RA.map(function (r) { return r[2] > fair(r[1]); });
  if (MARG.join() !== '120,500,400,130' || PCT.join() !== '24,36,33,14' || ABOVE.join() !== 'true,true,true,false') throw new Error('generic-strategies: data drifted');
  var RT = ['blue', 'purple', 'green', 'red'];
  var BS = 165 / 1400;
  var raDots = RA.map(function (r, k) {
    return I('stm2-gs-d' + k, mx(r[1]) - 7, my(r[2]) - 7, '', { w: 14, h: 14, cls: 'stm2-dot ' + RT[k] + ' hidden' }) +
      I('stm2-gs-n' + k, mx(r[1]) + (k === 0 || k === 3 ? 12 : -150), my(r[2]) - 8, r[0], { w: 140, cls: 'stm2-dl ' + RT[k] + (k === 0 || k === 3 ? '' : ' stm2-r') + ' hidden' });
  }).join('');
  var raBars = RA.map(function (r, k) {
    return I('stm2-gs-b' + k, 510, 36 + k * 48, '<div class="stm2-bl"><b>' + r[0] + '</b><span>¥' + r[1].toLocaleString('en-US') + '</span></div>' +
      '<div class="stm2-mb"><i class="stm2-cost" style="width:' + (r[3] * BS).toFixed(1) + 'px"></i><i class="stm2-marg" style="width:' + (MARG[k] * BS).toFixed(1) + 'px"></i>' +
      '<em>+¥' + MARG[k] + ' · ' + PCT[k] + '%</em></div>', { w: 252, cls: 'stm2-brow ' + RT[k] + ' hidden' });
  }).join('');
  S.push({
    level: 'mid', id: 'generic-strategies', title: 'Cost, Difference or Focus', pillar: 'Positioning', file: 'generic-strategies.md',
    tag: 'Win on <b>lowest cost</b>, on being <b>different</b>, or by <b>focusing</b> on a niche; the middle is dangerous.',
    code: [
      '# Generic Strategies',
      'Customers weigh price against value',
      'Above the fair-value line = a good deal',
      '',
      '# Cost leadership',
      '- Lowest price, so you need the lowest cost',
      '- Thin margin per bowl, high volume',
      '',
      '# Differentiation',
      '- Unique value people pay more for',
      '- Premium price covers higher costs',
      '',
      '# Focus',
      '- Serve one narrow segment very well',
      '- With lower cost or with difference',
      '',
      '# Stuck in the middle',
      '- Not cheapest, not best: below the line',
      '- Thin margin and no reason to choose you',
      '',
      '# Source',
      '- Michael Porter, Competitive Strategy (1980)',
      '- Some firms do win both ways, with a real edge'
    ].join('\n'),
    html:
      I('stm2-gs-map', 20, 14, '', { w: 470, h: 372, cls: 'stm2-map hidden' }) +
      svg(
        wire('stm2-gs-ax', 'M 60 34 L 60 340 L 470 340', { cls: 'stm2-axis', marker: 'none' }) +
        wire('stm2-gs-fv', 'M ' + mx(400) + ' ' + my(0) + ' L ' + mx(1600) + ' ' + my(10), { cls: 'stm2-fv dashed', marker: 'none' }) +
        wire('stm2-gs-up', 'M ' + mx(950) + ' ' + (my(4.5) - 10) + ' L ' + mx(950) + ' ' + my(7.2), { cls: 'stm2-esc' }) +
        wire('stm2-gs-lf', 'M ' + (mx(950) - 10) + ' ' + my(4.5) + ' L ' + mx(700) + ' ' + my(4.5), { cls: 'stm2-esc' })
      ) +
      I('stm2-gs-yl', 24, 30, 'Value ↑', { w: 80, cls: 'stm2-axl hidden' }) +
      I('stm2-gs-xl', 300, 348, 'Price →', { w: 170, cls: 'stm2-axl stm2-r hidden' }) +
      I('stm2-gs-fl', 372, 124, 'Fair value', { w: 100, cls: 'stm2-fvl hidden' }) +
      I('stm2-gs-ring', mx(1200) - 30, my(8) - 30, '', { w: 60, h: 60, cls: 'stm2-ring hidden' }) +
      raDots + raBars +
      I('stm2-gs-stuck', 250, 224, 'Stuck in the middle', { w: 150, cls: 'stm2-tag red hidden' }) +
      I('stm2-gs-grid', 510, 236, '<div class="stm2-g stm2-g0"><b>Cost leadership</b><span>Men-Ya Quick</span></div>' +
        '<div class="stm2-g stm2-g1"><b>Differentiation</b><span>Kumo Ramen</span></div>' +
        '<div class="stm2-g stm2-g2"><b>Cost focus</b><span>—</span></div>' +
        '<div class="stm2-g stm2-g3"><b>Difference focus</b><span>Hana Vegan</span></div>' +
        '', { w: 270, h: 150, cls: 'stm2-grid hidden' }) +
      I('stm2-gs-hy', 110, 20, 'Doing both needs a real edge, like scale or technology', { w: 400, cls: 'stm2-note hidden' }) +
      moral('stm2-gs-moral', 'Be the cheapest, be different, or own a niche'),
    steps: [
      { line: [0, 1, 2], say: 'Four ramen chains in one city. Customers weigh <b>price</b> against <b>value</b>; above the dashed line is a good deal.', run: function (a) {
        a.show('stm2-gs-map stm2-gs-yl stm2-gs-xl stm2-gs-fl'); a.draw('stm2-gs-ax stm2-gs-fv');
      }, wait: 3600 },
      { line: [4, 5, 6], say: '<b>Men-Ya Quick</b> is the cost leader: ¥500 a bowl. It keeps only ¥120, so it needs the <b>lowest costs</b> and big volume.', run: function (a) {
        a.show('stm2-gs-d0 stm2-gs-n0 stm2-gs-b0'); a.flash('stm2-gs-d0');
      }, wait: 4000 },
      { line: [8, 9, 10], say: '<b>Kumo Ramen</b> differentiates: rich broth, a famous chef. People pay ¥1,400, and it keeps <b>¥500 a bowl</b>.', run: function (a) {
        a.show('stm2-gs-d1 stm2-gs-n1 stm2-gs-b1'); a.flash('stm2-gs-d1');
      }, wait: 3800 },
      { line: [12, 13, 14], say: '<b>Hana Vegan Ramen</b> focuses on one narrow group, vegans, and serves them better than anyone. Margin: 33%.', run: function (a) {
        a.show('stm2-gs-d2 stm2-gs-n2 stm2-gs-b2 stm2-gs-ring'); a.flash('stm2-gs-d2');
      }, wait: 3800 },
      { line: [16, 17, 18], say: '<b>Midway Ramen</b> is neither cheapest nor best. It sits below the line and keeps only <b>¥130</b>: stuck in the middle.', run: function (a) {
        a.show('stm2-gs-d3 stm2-gs-n3 stm2-gs-b3 stm2-gs-stuck'); a.flash('stm2-gs-d3');
      }, wait: 4000 },
      { line: [21], say: 'Porter’s grid: an advantage in <b>cost</b> or in <b>difference</b>, aimed at a broad market or a <b>narrow</b> one.', run: function (a) {
        a.show('stm2-gs-grid');
      }, wait: 3800 },
      { line: [18], say: 'Midway has two ways out: add real value and move <b>up</b>, or cut costs and move <b>left</b> to a lower price.', run: function (a) {
        a.draw('stm2-gs-up stm2-gs-lf'); a.flash('stm2-gs-d3');
      }, wait: 3600 },
      { line: [22], say: 'Some firms win on both cost and value, but only with a <b>real edge</b> such as scale or better technology.', run: function (a) {
        a.show('stm2-gs-hy');
      }, wait: 3400 },
      { say: 'Be the <b>cheapest</b>, be <b>different</b>, or own a <b>niche</b>.', run: function (a) {
        a.show('stm2-gs-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 7. From SWOT to Actions ======================= */
  var SW = [
    ['Strengths', 'inside · helps', ['S1 Quiet long-range motor', 'S2 140 loyal bike shops'], 20, 40, 'green'],
    ['Weaknesses', 'inside · hurts', ['W1 Little known online', 'W2 Price 20% above rivals'], 205, 40, 'red'],
    ['Opportunities', 'outside · helps', ['O1 Cycling tourism growing', 'O2 Older riders want e-assist'], 20, 200, 'blue'],
    ['Threats', 'outside · hurts', ['T1 Cheap imported e-bikes', 'T2 Battery costs rising'], 205, 200, 'amber']
  ];
  /* [label, action, impact 1-5, ease 1-5, items it links: [cell, item]] */
  var TW = [
    ['SO · strength × opportunity', 'Rental fleets for tourist towns', 5, 3, [[0, 0], [2, 0]]],
    ['ST · strength × threat', '3-year service plan at our shops', 4, 5, [[0, 1], [3, 0]]],
    ['WO · weakness × opportunity', 'Demo days with senior cycling clubs', 4, 4, [[1, 0], [2, 1]]],
    ['WT · weakness × threat', 'Battery leasing to cut the first price', 3, 2, [[1, 1], [3, 1]]]
  ];
  var SC = TW.map(function (t) { return t[2] * t[3]; });
  var ORDER = SC.map(function (s, k) { return k; }).sort(function (x, y) { return SC[y] - SC[x]; });
  if (SC.join() !== '15,20,16,6' || ORDER[0] !== 1 || ORDER[1] !== 2) throw new Error('swot-tows: data drifted');
  var swHtml = SW.map(function (c, k) {
    return I('stm2-sw-c' + k, c[3], c[4], '<div class="hd">' + c[0] + '</div><div class="stm2-swsub">' + c[1] + '</div>' +
      c[2].map(function (t, j) { return '<div class="stm2-it hidden" id="stm2-sw-i' + k + j + '">' + t + '</div>'; }).join(''),
      { w: 175, h: 150, cls: 'card gray stm2-sw hidden' });
  }).join('');
  var twHtml = TW.map(function (t, k) {
    return I('stm2-sw-t' + k, 400, 40 + k * 78, '<div class="hd">' + t[0] + '</div><div class="stm2-act">' + t[1] + '</div>' +
      '<div class="stm2-score hidden" id="stm2-sw-s' + k + '">Impact ' + t[2] + ' × ease ' + t[3] + ' = <b>' + SC[k] + '</b></div>' +
      '<span class="stm2-first hidden" id="stm2-sw-f' + k + '">Do first</span>', { w: 380, cls: 'card gray stm2-tw hidden' });
  }).join('');
  var link = function (a, k) {
    a.rm('stm2-sw-i00 stm2-sw-i01 stm2-sw-i10 stm2-sw-i11 stm2-sw-i20 stm2-sw-i21 stm2-sw-i30 stm2-sw-i31', 'stm2-hi');
    TW[k][4].forEach(function (p) { a.add('stm2-sw-i' + p[0] + p[1], 'stm2-hi'); });
    a.show('stm2-sw-t' + k); tone(a, 'stm2-sw-t' + k, 'purple'); a.flash('stm2-sw-t' + k);
  };
  S.push({
    level: 'mid', id: 'swot-tows', title: 'From SWOT to Actions', pillar: 'Analysis', file: 'swot-tows.md',
    tag: 'A SWOT list is only a start: <b>pair</b> its boxes to get actions, then <b>rank</b> them.',
    code: [
      '# SWOT',
      'Hikari Bikes, an e-bike maker in Shizuoka',
      '',
      '# Inside the company',
      '- Strengths: what we do better',
      '- Weaknesses: where we fall short',
      '',
      '# Outside the company',
      '- Opportunities: changes we can use',
      '- Threats: changes that can hurt us',
      '',
      '# TOWS: pair the boxes',
      '- SO: use a strength to grab an opportunity',
      '- ST: use a strength to block a threat',
      '- WO: use an opportunity to fix a weakness',
      '- WT: limit the damage where both meet',
      '',
      '# Rank',
      '- Impact (1–5) × ease (1–5)',
      '- Do the top two first: 20 and 16'
    ].join('\n'),
    html:
      I('stm2-sw-hd', 20, 12, 'Hikari Bikes · SWOT', { w: 360, cls: 'stm2-cap hidden' }) +
      I('stm2-sw-th', 400, 12, 'TOWS · actions', { w: 380, cls: 'stm2-cap hidden' }) +
      swHtml + twHtml +
      moral('stm2-sw-moral', 'Pair the boxes, then rank the actions'),
    steps: [
      { line: [0, 1], say: '<b>Hikari Bikes</b> makes e-bikes in Shizuoka. A SWOT has four boxes: two <b>inside</b> the company, two <b>outside</b>.', run: function (a) {
        a.show('stm2-sw-hd stm2-sw-c0 stm2-sw-c1 stm2-sw-c2 stm2-sw-c3');
      }, wait: 3600 },
      { line: [3, 4, 5], say: 'Inside: <b>strengths</b> are a quiet long-range motor and 140 loyal bike shops. <b>Weaknesses</b>: a little-known brand online and a price 20% above rivals.', run: function (a) {
        a.show('stm2-sw-i00 stm2-sw-i01'); tone(a, 'stm2-sw-c0', 'green');
        a.later(600, function () { a.show('stm2-sw-i10 stm2-sw-i11'); tone(a, 'stm2-sw-c1', 'red'); });
      }, wait: 4400 },
      { line: [7, 8], say: '<b>Opportunities</b> come from outside: more cycling tourism, and older riders who want electric help on hills.', run: function (a) {
        a.show('stm2-sw-i20 stm2-sw-i21'); tone(a, 'stm2-sw-c2', 'blue');
      }, wait: 3600 },
      { line: [9], say: '<b>Threats</b>: cheap imported e-bikes, and battery prices that keep rising.', run: function (a) {
        a.show('stm2-sw-i30 stm2-sw-i31'); tone(a, 'stm2-sw-c3', 'amber');
      }, wait: 3400 },
      { line: [11, 12], say: 'A list is not a plan. <b>TOWS</b> pairs the boxes. SO: use the long-range motor for <b>tourist rental fleets</b>.', run: function (a) {
        a.show('stm2-sw-th'); link(a, 0);
      }, wait: 4000 },
      { line: [13], say: 'ST: the 140 shops can offer a <b>3-year service plan</b>, something cheap imports cannot match.', run: function (a) {
        link(a, 1);
      }, wait: 3600 },
      { line: [14], say: 'WO: <b>demo days</b> with senior cycling clubs build the brand where buyers already are.', run: function (a) {
        link(a, 2);
      }, wait: 3400 },
      { line: [15], say: 'WT: <b>battery leasing</b> lowers the first price and moves the battery risk away from the rider.', run: function (a) {
        link(a, 3);
      }, wait: 3400 },
      { line: [17, 18, 19], say: 'Rank by <b>impact × ease</b>. The service plan (20) and demo days (16) go first; the rest wait.', run: function (a) {
        a.rm('stm2-sw-i00 stm2-sw-i01 stm2-sw-i10 stm2-sw-i11 stm2-sw-i20 stm2-sw-i21 stm2-sw-i30 stm2-sw-i31', 'stm2-hi');
        TW.forEach(function (t, k) { a.show('stm2-sw-s' + k); tone(a, 'stm2-sw-t' + k, 'gray'); });
        [ORDER[0], ORDER[1]].forEach(function (k) { tone(a, 'stm2-sw-t' + k, 'green'); a.show('stm2-sw-f' + k); });
      }, wait: 4000 },
      { say: '<b>Pair</b> the boxes, then <b>rank</b> the actions.', run: function (a) {
        a.show('stm2-sw-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'five-forces': {
      facts: [
        ['Five forces', 'Rivalry, new entrants, substitutes, buyer power, supplier power (Michael Porter, 1979)'],
        ['Barrier to entry', 'Anything that makes it hard for newcomers: scale, licences, brand, network, capital'],
        ['Substitute', 'A different product that does the same job (a video call instead of a business trip)'],
        ['Buyer power', 'Strong when buyers are few, large, or can switch cheaply'],
        ['Supplier power', 'Strong when there are few suppliers or their input is critical and unique']
      ],
      pitfalls: [
        'Scoring forces by feeling instead of evidence such as rival counts, switching costs and price trends.',
        'Drawing the industry too wide (“food”) or too narrow (“vegan ramen in one street”).',
        'Treating the result as fixed: regulation, technology and new players change the forces.',
        'Forgetting that the analysis is about the industry; your own strengths come later.'
      ],
      uses: [
        'Checking whether a new market is worth entering before writing a business plan.',
        'Explaining to investors why margins in an industry are high or low.',
        'Finding a segment where rivals are few and suppliers weak.'
      ],
      interview: [
        { q: 'Which force would you look at first for a food-delivery app?', a: 'Rivalry and buyer power: several apps compete with discounts, and customers and restaurants switch easily. Supplier power of riders matters too as labour rules change.' },
        { q: 'How can a company weaken a strong force?', a: 'Raise switching costs to reduce buyer power, sign long contracts or find more suppliers, build scale or a network that new entrants cannot copy, or move to a segment where the force is weaker.' }
      ]
    },
    'generic-strategies': {
      facts: [
        ['Cost leadership', 'Being the lowest-cost producer, so you can price low and still earn'],
        ['Differentiation', 'Offering something customers value enough to pay a premium for'],
        ['Focus', 'Serving a narrow segment with either a cost or a difference advantage'],
        ['Stuck in the middle', 'Porter’s warning about firms with no clear cost or difference advantage'],
        ['Value map', 'A chart of price against perceived value; the fair-value line shows equal deals']
      ],
      pitfalls: [
        'Cutting price without having lower costs: margin disappears and rivals match the price.',
        'Calling yourself “different” when customers do not notice or will not pay for it.',
        'Choosing a niche that is too small to support the business.',
        'Assuming a strong position lasts; rivals copy features and cost tricks over time.'
      ],
      uses: [
        'Deciding how to respond when a low-cost rival enters your market.',
        'Checking a new product’s price against the value customers see.',
        'Explaining why a company keeps or drops a premium brand.'
      ],
      interview: [
        { q: 'A chain is neither the cheapest nor the best in its market. What would you advise?', a: 'Pick a direction: find a value customers will pay for and invest in it, or redesign operations to cut cost and price lower. Or focus on one segment it can serve best. Staying in the middle keeps margins thin.' },
        { q: 'Can a company be both low cost and differentiated?', a: 'Sometimes, when it has a real edge like scale, better technology or a smarter process that lowers cost while adding value. Without such an edge, trying both usually means doing neither well.' }
      ]
    },
    'swot-tows': {
      facts: [
        ['SWOT', 'Strengths and weaknesses (inside) and opportunities and threats (outside)'],
        ['TOWS matrix', 'Pairs SWOT boxes into four kinds of action: SO, ST, WO, WT'],
        ['Internal factor', 'Something the company controls: skills, assets, costs, brand'],
        ['External factor', 'Something outside its control: market, rivals, laws, technology'],
        ['Impact × ease', 'A quick way to rank actions; check the top ones with real data']
      ],
      pitfalls: [
        'Long lists of vague items (“good people”) that lead to no decision.',
        'Putting internal items under opportunities, such as “we could build an app”.',
        'Stopping at the list without turning it into actions and owners.',
        'Ranking by enthusiasm instead of evidence about impact and effort.'
      ],
      uses: [
        'A planning workshop: a SWOT in 20 minutes, then TOWS pairs to find actions.',
        'Preparing for a client meeting: a SWOT of the client shows where you can help.',
        'Personal career planning: your strengths against openings in the job market.'
      ],
      interview: [
        { q: 'What is the main weakness of SWOT?', a: 'It describes but does not decide. Items are often vague and unranked. I fix that by pairing boxes into actions (TOWS), adding evidence, and ranking by impact and ease.' },
        { q: 'Give an example of an ST action.', a: 'Using a strength to block a threat, like a maker with a wide repair network offering a long service plan when cheap imports arrive.' }
      ]
    }
  });
})();
