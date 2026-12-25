/* Marketing Basics & Digital Marketing track: Foundations lessons (level 'core').
 * 1. What marketing really does (need, 4Ps, exchange)  2. Segment, target, position  3. The customer funnel.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Steps build on each other and every step sets its own end state (a.later runs at once while jumping),
 * so a deep link lands on the same picture as playback. Every number on stage comes from the data arrays
 * at the top of each lesson, checked by a throw. Ids start with mkb1-, shared classes with mkb- (core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var card = function (id, x, y, w, hd, body, t, extra) {
    return I(id, x, y, (hd ? '<div class="hd">' + hd + '</div>' : '') + body, { w: w, cls: 'card ' + (t || 'gray') + ' hidden ' + (extra || '') });
  };
  var ln = function (html, id) { return '<div class="mkb-ln"' + (id ? ' id="' + id + '"' : '') + '>' + html + '</div>'; };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var S = [];

  /* ======================= 1. What Marketing Really Does ======================= */
  var PRICE = 1800, SUB = 1600;
  var DISC = PRICE - SUB;
  if (DISC !== 200 || Math.round(DISC / PRICE * 100) !== 11) throw new Error('marketing-value: data drifted');
  S.push({
    level: 'core', id: 'marketing-value', title: 'What Marketing Really Does', pillar: 'Basics', file: 'marketing-value.md',
    tag: 'Marketing starts with a <b>customer need</b> and shapes the product, price, place and promotion around it.',
    code: [
      '# What Marketing Really Does',
      'Find a need, then deliver value',
      'that people choose to pay for',
      '',
      '# Start from the customer',
      '- Who are they? What problem do they have?',
      '- Selling is one part; marketing starts earlier',
      '',
      '# The 4Ps (marketing mix)',
      '- Product: what solves the need',
      '- Price: what it is worth to them',
      '- Place: where and how they buy',
      '- Promotion: how they hear about it',
      '',
      '# The exchange',
      '- Value goes to the customer, money comes back',
      '- Feedback shows what to improve',
      '',
      '# Takeaway',
      '- Need first, product and message second'
    ].join('\n'),
    html:
      svg(wire('mkb1-mv-w1', 'M590 262 L214 262', { marker: 'm-arrow' }) + wire('mkb1-mv-w2', 'M214 302 L590 302', { marker: 'm-arrow' })) +
      card('mkb1-mv-aya', 20, 40, 190, 'Customer: Aya',
        ln('29, office worker, Osaka') + ln('<b>Need:</b> good coffee at home', 'mkb1-mv-need') + ln('<b>Pain:</b> no time to visit a café', 'mkb1-mv-pain'), 'blue') +
      card('mkb1-mv-kumo', 590, 40, 190, 'Kumo Roasters',
        ln('Small roaster in Osaka') + ln('Beans roasted every week') + ln('<b>Problem:</b> few sales', 'mkb1-mv-few'), 'amber') +
      card('mkb1-mv-sell', 240, 60, 330, 'Two ways to start',
        ln('<span class="mkb-x">Selling: “Buy our beans!”</span>', 'mkb1-mv-s0') + ln('<b>Marketing:</b> “What does Aya need, and how can we fit it?”', 'mkb1-mv-s1'), 'purple') +
      card('mkb1-mv-p0', 232, 40, 165, 'Product', ln('200 g bag, roasted ≤ 3 days before it ships'), 'green', 'mkb1-p') +
      card('mkb1-mv-p1', 413, 40, 165, 'Price', ln(yen(PRICE) + ' a bag, ' + yen(SUB) + ' on a monthly plan'), 'green', 'mkb1-p') +
      card('mkb1-mv-p2', 232, 148, 165, 'Place', ln('Online shop; fits in the mailbox'), 'green', 'mkb1-p') +
      card('mkb1-mv-p3', 413, 148, 165, 'Promotion', ln('Instagram brewing tips + a trial bag'), 'green', 'mkb1-p') +
      I('mkb1-mv-val', 320, 249, 'value: fresh coffee, no trip', { cls: 'chip green mkb1-ex hidden' }) +
      I('mkb1-mv-pay', 345, 289, yen(SUB) + ' a month', { cls: 'chip amber mkb1-ex hidden' }) +
      I('mkb1-mv-fb', 110, 338, '<span class="chip purple">Review: “Can you grind it for me?”</span> <span class="chip green">→ add a ground option</span>', { w: 580, cls: 'mkb-chips hidden' }) +
      moral('mkb1-mv-moral', 'Need first, product and message second'),
    steps: [
      { line: [0, 1, 2], say: 'Kumo Roasters makes great beans but has <b>few sales</b>. Marketing does not start with ads: it starts with a question, <b>who needs this?</b>', run: function (a) {
        a.show('mkb1-mv-kumo'); a.flash('mkb1-mv-few');
      }, wait: 3600 },
      { line: [4, 5], say: 'Meet Aya. Her <b>need</b> is good coffee at home; her <b>pain</b> is that she has no time to visit a café.', run: function (a) {
        a.show('mkb1-mv-aya'); a.flash('mkb1-mv-need mkb1-mv-pain');
      }, wait: 3400 },
      { line: [6], say: '<b>Selling</b> pushes what you already have. <b>Marketing</b> starts earlier: it shapes what you offer so it fits the need.', run: function (a) {
        a.show('mkb1-mv-sell'); a.flash('mkb1-mv-s1');
      }, wait: 3600 },
      { line: [8, 9], say: 'The <b>4Ps</b> are the choices that shape the offer. <b>Product</b>: a small bag roasted just before it ships, so it is always fresh.', run: function (a) {
        a.hide('mkb1-mv-sell'); a.show('mkb1-mv-p0'); a.flash('mkb1-mv-p0');
      }, wait: 3600 },
      { line: [10], say: '<b>Price</b>: ' + yen(PRICE) + ' a bag, or ' + yen(SUB) + ' on a monthly plan. The ' + yen(DISC) + ' saving rewards staying.', run: function (a) {
        a.show('mkb1-mv-p1'); a.flash('mkb1-mv-p1');
      }, wait: 3400 },
      { line: [11], say: '<b>Place</b>: an online shop, and a bag that fits the mailbox, so Aya never has to be home. That answers her pain.', run: function (a) {
        a.show('mkb1-mv-p2'); a.flash('mkb1-mv-p2'); a.add('mkb1-mv-pain', 'mkb-good');
      }, wait: 3600 },
      { line: [12], say: '<b>Promotion</b>: brewing tips on Instagram and a trial bag, so people like Aya find Kumo and can try it with little risk.', run: function (a) {
        a.show('mkb1-mv-p3'); a.flash('mkb1-mv-p3'); a.add('mkb1-mv-need', 'mkb-good');
      }, wait: 3600 },
      { line: [14, 15], say: 'Now an <b>exchange</b> happens: value goes to Aya, and money comes back to Kumo every month.', run: function (a) {
        a.draw('mkb1-mv-w1 mkb1-mv-w2'); a.show('mkb1-mv-val mkb1-mv-pay');
        a.send('mkb1-mv-kumo', 'mkb1-mv-aya', 'coffee'); a.later(500, function () { a.send('mkb1-mv-aya', 'mkb1-mv-kumo', yen(SUB), 'ok'); });
      }, wait: 3600 },
      { line: [16], say: '<b>Feedback</b> closes the loop. Reviews show what to improve next, so marketing never really ends.', run: function (a) {
        a.show('mkb1-mv-fb'); a.flash('mkb1-mv-fb');
      }, wait: 3400 },
      { line: [18, 19], say: 'Start from the <b>need</b>; the product and the message come second.', run: function (a) {
        a.show('mkb1-mv-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Segment, Target, Position ======================= */
  /* segments: people (thousands), spend a month (yen), tone; one dot = 1,000 buyers */
  var SEG = [
    { n: 12, spend: 1500, t: 'blue', name: 'Busy commuters', fit: 'Strong: a mailbox plan fits', cls: 'mkb-good' },
    { n: 5, spend: 3000, t: 'purple', name: 'Coffee hobbyists', fit: 'Medium: few rare beans', cls: '' },
    { n: 9, spend: 800, t: 'amber', name: 'Budget students', fit: 'Weak: cannot beat the price', cls: 'mkb-bad' }
  ];
  var MIX = 'CHSCCSHCSCCSHCSCCSCHSCCSHS';
  var KEY = { C: 0, H: 1, S: 2 };
  var cnt = [0, 0, 0];
  MIX.split('').forEach(function (c) { cnt[KEY[c]]++; });
  var market = SEG.map(function (s) { return s.n * 1000 * s.spend; });
  if (MIX.length !== 26 || cnt[0] !== SEG[0].n || cnt[1] !== SEG[1].n || cnt[2] !== SEG[2].n ||
      market[0] !== 18000000 || market[1] !== 15000000 || market[2] !== 7200000) throw new Error('stp-positioning: data drifted');
  var mYen = function (v) { return '¥' + (v / 1e6).toFixed(1) + 'M'; };
  /* dot start positions (mixed grid) and cluster positions per segment */
  var seen = [0, 0, 0];
  var DOTS = MIX.split('').map(function (c, i) {
    var g = KEY[c], k = seen[g]++;
    var cols = g === 0 ? 4 : 3, x0 = [36, 142, 226][g];
    return { g: g, x: 36 + (i % 7) * 38, y: 84 + Math.floor(i / 7) * 34, cx: x0 + (k % cols) * 22, cy: 84 + Math.floor(k / cols) * 22 };
  });
  var dotIds = DOTS.map(function (d, i) { return 'mkb1-sp-d' + i; });
  /* positioning map: convenience (x) and quality (y), 0..10 */
  var RIV = [
    { name: 'Instant coffee', x: 9, y: 2 },
    { name: 'Supermarket beans', x: 7, y: 4 },
    { name: 'Specialty café', x: 2, y: 9 },
    { name: 'Café chain beans', x: 4, y: 6 }
  ];
  var ME = { x: 8.5, y: 8.5 };
  var px = function (p) { return { l: 46 + p.x * 38, t: 40 + (10 - p.y) * 26 }; };
  var mapPts = RIV.map(function (r, i) {
    var q = px(r);
    return '<i class="mkb1-pt gray" style="left:' + q.l + 'px;top:' + q.t + 'px"></i>' +
      '<span class="mkb1-pl" style="' + (r.x > 6 ? 'right:' + (458 - q.l) + 'px' : 'left:' + (q.l + 12) + 'px') + ';top:' + (q.t - 22) + 'px">' + r.name + '</span>';
  }).join('');
  var mq = px(ME);
  S.push({
    level: 'core', id: 'stp-positioning', title: 'Segment, Target, Position', pillar: 'Strategy', file: 'stp.md',
    tag: 'Split the market into groups, choose the one you serve best, and own a <b>clear place in their mind</b>.',
    code: [
      '# Segment, Target, Position',
      'Not everyone is your customer',
      '',
      '# 1. Segment',
      '- Split the market into groups with shared needs',
      '- By need and behaviour, not only age',
      '',
      '# 2. Target',
      '- Size: how many, how much they spend',
      '- Fit: can we serve them better than others?',
      '',
      '# 3. Position',
      '- Pick a clear place in the customer\u2019s mind',
      '- A map shows the gap rivals leave',
      '',
      '# Positioning statement',
      '- For [target] who [need], [brand] is the [category]',
      '- that [key benefit], unlike [alternative]',
      '',
      '# Takeaway',
      '- Choose who you serve, then be clearly different'
    ].join('\n'),
    html:
      card('mkb1-sp-box', 20, 40, 290, 'Home coffee buyers', '<div class="mkb-sm">1 dot = 1,000 people near Kumo</div>', 'gray', 'mkb1-box') +
      DOTS.map(function (d, i) { return I(dotIds[i], d.x, d.y + 10, '', { cls: 'mkb1-dot gray hidden' }); }).join('') +
      SEG.map(function (s, g) {
        return I('mkb1-sp-l' + g, [22, 128, 210][g], 166, s.name + '<small>' + s.n + ',000</small>', { w: [100, 80, 96][g], cls: 'mkb1-cl ' + s.t + ' hidden' });
      }).join('') +
      card('mkb1-sp-tab', 330, 40, 450, 'Which group to serve?',
        '<div class="mkb-tr mkb-th"><span>group</span><span>people</span><span>spend / month</span><span>market / month</span><span id="mkb1-sp-fh">fit for Kumo</span></div>' +
        SEG.map(function (s, g) {
          return '<div class="mkb-tr ' + s.t + '" id="mkb1-sp-r' + g + '"><span><b>' + s.name + '</b></span><span>' + s.n + ',000</span><span>' + yen(s.spend) +
            '</span><span><b>' + mYen(market[g]) + '</b></span><span class="mkb1-fit" id="mkb1-sp-f' + g + '">' + s.fit + '</span></div>';
        }).join('') +
        '<div class="mkb-sm" id="mkb1-sp-why">Market = people × spend. Biggest is not enough: we must also win there.</div>', 'gray', 'mkb1-tab') +
      card('mkb1-sp-map', 330, 40, 450, 'Positioning map',
        '<div class="mkb1-plane"></div><span class="mkb1-ax mkb1-axx">more convenient →</span><span class="mkb1-ax mkb1-axy">higher quality →</span>' + mapPts +
        '<i class="mkb1-gap hidden" id="mkb1-sp-gap" style="left:' + mq.l + 'px;top:' + mq.t + 'px"></i>' +
        '<i class="mkb1-pt mkb1-me green hidden" id="mkb1-sp-me" style="left:' + mq.l + 'px;top:' + mq.t + 'px"></i>' +
        '<span class="mkb1-pl hidden" id="mkb1-sp-mel" style="right:' + (412 - mq.l + 14) + 'px;top:' + (mq.t + 16) + 'px"><b>Kumo plan</b></span>', 'purple', 'mkb1-map') +
      card('mkb1-sp-st', 20, 40, 290, 'Positioning statement',
        ln('For <b>busy commuters</b> who want café-quality coffee at home,') +
        ln('<b>Kumo</b> is the bean subscription that delivers beans roasted within 3 days to your mailbox,') +
        ln('unlike <b>supermarket bags</b> that may sit on a shelf for weeks.'), 'green', 'mkb1-st') +
      moral('mkb1-sp-moral', 'Choose who you serve, then be clearly different'),
    steps: [
      { line: [0, 1], say: 'Kumo cannot please everyone. Here are its possible buyers: <b>26 dots</b>, each one 1,000 people.', run: function (a) {
        a.show('mkb1-sp-box'); a.show(dotIds.join(' '));
      }, wait: 3200 },
      { line: [3, 4, 5], say: '<b>Segment</b>: group people by shared needs and behaviour. Three groups appear, each wanting something different.', run: function (a) {
        DOTS.forEach(function (d, i) { a.move(dotIds[i], d.cx, d.cy + 10); tone(a, dotIds[i], SEG[d.g].t); });
        a.show('mkb1-sp-l0 mkb1-sp-l1 mkb1-sp-l2');
      }, wait: 3600 },
      { line: [7, 8], say: '<b>Size</b> each group: people × monthly spend. Commuters are the biggest market at <b>' + mYen(market[0]) + '</b> a month.', run: function (a) {
        a.show('mkb1-sp-tab'); a.add('mkb1-sp-f0 mkb1-sp-f1 mkb1-sp-f2 mkb1-sp-fh', 'hidden');
      }, wait: 3600 },
      { line: [9], say: 'Size is not enough. <b>Fit</b> asks: can Kumo serve this group better than others? A mailbox plan fits commuters well.', run: function (a) {
        a.rm('mkb1-sp-f0 mkb1-sp-f1 mkb1-sp-f2 mkb1-sp-fh', 'hidden'); a.flash('mkb1-sp-f0 mkb1-sp-f1 mkb1-sp-f2');
      }, wait: 3600 },
      { line: [7, 8, 9], say: '<b>Target</b>: Kumo chooses busy commuters, a big group it can serve well. The others are not wrong, just not first.', run: function (a) {
        a.add('mkb1-sp-r0', 'mkb-good'); a.add('mkb1-sp-r1 mkb1-sp-r2', 'mkb-dim');
        DOTS.forEach(function (d, i) { if (d.g) a.add(dotIds[i], 'mkb-dim'); });
        a.add('mkb1-sp-l1 mkb1-sp-l2', 'mkb-dim');
      }, wait: 3600 },
      { line: [11, 12], say: '<b>Position</b>: where do you stand in the customer\u2019s mind? A map of two needs shows where each rival sits.', run: function (a) {
        a.hide('mkb1-sp-tab'); a.show('mkb1-sp-map');
      }, wait: 3600 },
      { line: [13], say: 'The top-right corner is empty: nobody offers <b>high quality and high convenience</b>. That gap becomes Kumo\u2019s place.', run: function (a) {
        a.show('mkb1-sp-gap'); a.later(700, function () { a.show('mkb1-sp-me mkb1-sp-mel'); });
      }, wait: 3800 },
      { line: [15, 16, 17], say: 'A <b>positioning statement</b> puts it in one sentence: target, need, category, key benefit and the alternative.', run: function (a) {
        a.hide('mkb1-sp-box mkb1-sp-l0 mkb1-sp-l1 mkb1-sp-l2'); a.hide(dotIds.join(' ')); a.show('mkb1-sp-st');
      }, wait: 4000 },
      { line: [19, 20], say: 'Choose <b>who you serve</b>, then be <b>clearly different</b> for them.', run: function (a) {
        a.show('mkb1-sp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. The Customer Funnel ======================= */
  var STG = ['Aware', 'Interested', 'Considering', 'Buy', 'Loyal'];
  var N0 = [40000, 2000, 300, 120, 48];
  var GOAL = [4, 15, 65, 40];   /* target conversion % from each stage to the next */
  var FIXED_BUY = 60;           /* cart -> buy % after the fix */
  var rate = function (arr, k) { return Math.round(arr[k + 1] / arr[k] * 100); };
  var N1 = N0.slice(); N1[3] = N0[2] * FIXED_BUY / 100; N1[4] = N1[3] * rate(N0, 3) / 100;
  var EXTRA = N1[3] - N0[3];
  var REACH_NEEDED = N0[0] * N1[3] / N0[3];
  if (rate(N0, 0) !== 5 || rate(N0, 1) !== 15 || rate(N0, 2) !== 40 || rate(N0, 3) !== 40 ||
      N1[3] !== 180 || N1[4] !== 72 || EXTRA !== 60 || REACH_NEEDED !== 60000) throw new Error('customer-funnel: data drifted');
  var fw = function (n) { return Math.round(120 + 55 * Math.log10(n)); };
  var fx = function (n) { return 230 - fw(n) / 2; };
  var fy = function (k) { return 40 + k * 54; };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var bar = function (k, n) { return STG[k] + ' <b id="mkb1-fn-n' + k + '">' + num(n) + '</b>'; };
  var rt = function (k, arr) { return '→ ' + rate(arr, k) + '% <i>goal ' + GOAL[k] + '%</i>'; };
  S.push({
    level: 'core', id: 'customer-funnel', title: 'The Customer Funnel', pillar: 'Journey', file: 'funnel.md',
    tag: 'People move through stages and many drop out at each one: find the <b>worst step</b> and fix it first.',
    code: [
      '# The Customer Funnel',
      'People move in stages, and many drop out at each one',
      '',
      '# The stages',
      '- Aware: they see you',
      '- Interested: they visit or follow',
      '- Considering: they compare, add to cart',
      '- Buy: they pay',
      '- Loyal: they come back and tell friends',
      '',
      '# Read the funnel',
      '- Conversion rate = next stage ÷ this stage',
      '- Compare each rate with your goal',
      '',
      '# Fix the leak',
      '- The worst step first, not the top',
      '- Often cheaper than buying more reach',
      '',
      '# Takeaway',
      '- Find where people drop out, and fix that step'
    ].join('\n'),
    html:
      STG.map(function (s, k) {
        return I('mkb1-fn-b' + k, fx(N0[k]), fy(k), bar(k, N0[k]), { w: fw(N0[k]), cls: 'mkb1-fb ' + ['blue', 'blue', 'purple', 'green', 'amber'][k] + ' hidden' });
      }).join('') +
      [0, 1, 2, 3].map(function (k) {
        return I('mkb1-fn-r' + k, 430, fy(k) + 34, rt(k, N0), { cls: 'mkb1-rt mkb1-nogoal hidden' });
      }).join('') +
      I('mkb1-fn-log', 20, 312, 'bar width: log scale · one month of Kumo\u2019s shop', { w: 420, cls: 'mkb-sm hidden' }) +
      card('mkb1-fn-sv', 590, 40, 190, 'Checkout survey', ln('“Shipping <b>¥800</b> only showed up at the last step.”') + '<div class="mkb-sm">most common reason to leave</div>', 'red') +
      card('mkb1-fn-fx', 590, 186, 190, 'The fix', ln('Show shipping on the product page') + ln('Free shipping over ¥3,000'), 'green') +
      card('mkb1-fn-ad', 470, 318, 310, 'Or buy more reach?',
        '<div class="mkb-sm">+' + EXTRA + ' buyers from ads alone needs reach ' + num(REACH_NEEDED) + ' (+' + num(REACH_NEEDED - N0[0]) + ')</div>', 'amber') +
      moral('mkb1-fn-moral', 'Find where people drop out, and fix that step'),
    steps: [
      { line: [0, 1], say: 'In one month, <b>' + num(N0[0]) + '</b> people saw Kumo\u2019s posts or ads. That is the top of the funnel.', run: function (a) {
        a.show('mkb1-fn-b0 mkb1-fn-log');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8], say: 'At each stage some people leave: aware, interested, considering, buy, <b>loyal</b>. Only ' + N0[4] + ' came back the next month.', run: function (a) {
        [1, 2, 3, 4].forEach(function (k) { a.later(300 * k, function () { a.show('mkb1-fn-b' + k); }); });
      }, wait: 3800 },
      { line: [10, 11], say: 'The <b>conversion rate</b> is the next stage ÷ this stage. For example ' + num(N0[1]) + ' ÷ ' + num(N0[0]) + ' = <b>' + rate(N0, 0) + '%</b> visited.', run: function (a) {
        a.show('mkb1-fn-r0 mkb1-fn-r1 mkb1-fn-r2 mkb1-fn-r3');
      }, wait: 3800 },
      { line: [12], say: 'Compare each rate with its <b>goal</b>. Cart to purchase is ' + rate(N0, 2) + '% against a goal of ' + GOAL[2] + '%: that is the <b>leak</b>.', run: function (a) {
        a.rm('mkb1-fn-r0 mkb1-fn-r1 mkb1-fn-r2 mkb1-fn-r3', 'mkb1-nogoal'); a.add('mkb1-fn-r0 mkb1-fn-r1 mkb1-fn-r3', 'mkb-good'); a.add('mkb1-fn-r2', 'mkb-bad'); a.add('mkb1-fn-b2', 'shake');
      }, wait: 3800 },
      { line: [14], say: 'Why do people leave with a full cart? The <b>checkout survey</b> says shipping cost appeared only at the very end.', run: function (a) {
        a.show('mkb1-fn-sv'); a.flash('mkb1-fn-sv');
      }, wait: 3600 },
      { line: [15], say: 'Fix the <b>worst step first</b>: show shipping early and make it free over ¥3,000. No new ads needed.', run: function (a) {
        a.show('mkb1-fn-fx'); a.flash('mkb1-fn-fx');
      }, wait: 3400 },
      { line: [15], say: 'Cart to purchase rises to <b>' + FIXED_BUY + '%</b>. Buyers: ' + N0[3] + ' → <b>' + N1[3] + '</b>; loyal customers: ' + N0[4] + ' → ' + N1[4] + '.', run: function (a) {
        a.rm('mkb1-fn-r2', 'mkb-bad'); a.add('mkb1-fn-r2', 'mkb-good'); a.text('mkb1-fn-r2', rt(2, N1));
        [3, 4].forEach(function (k) {
          a.text('mkb1-fn-n' + k, num(N1[k])); a.css('mkb1-fn-b' + k, 'width', fw(N1[k]) + 'px'); a.css('mkb1-fn-b' + k, 'left', fx(N1[k]) + 'px');
        });
        a.flash('mkb1-fn-b3 mkb1-fn-b4');
      }, wait: 3800 },
      { line: [16], say: 'To win the same +' + EXTRA + ' buyers with ads alone, Kumo would need reach of <b>' + num(REACH_NEEDED) + '</b>. Fixing the leak is far cheaper.', run: function (a) {
        a.show('mkb1-fn-ad'); a.flash('mkb1-fn-ad');
      }, wait: 3800 },
      { line: [18, 19], say: 'Find <b>where people drop out</b>, and fix that step first.', run: function (a) {
        a.show('mkb1-fn-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'marketing-value': {
      facts: [
        ['Marketing', 'finding out what people need and offering something of value that they choose to pay for'],
        ['4Ps', 'product, price, place, promotion: the marketing mix, a framework from E. Jerome McCarthy (1960)'],
        ['Value', 'the benefit the customer gets compared with what it costs them in money, time and effort'],
        ['Exchange', 'value goes to the customer and money (or attention, data) comes back'],
        ['Feedback loop', 'reviews, returns and questions tell you what to change next']
      ],
      pitfalls: [
        'Starting with “we need more ads” before checking that the offer fits a real need.',
        'Treating marketing as only promotion and ignoring product, price and place.',
        'Describing features (“200 g, medium roast”) instead of the benefit to the customer.',
        'Never reading reviews or support questions, the cheapest market research there is.'
      ],
      uses: [
        'Planning a new product or service: check the need, then set the 4Ps together.',
        'Explaining to a team why sales are low: is it the product, price, place or promotion?',
        'Writing a website or shop page that starts from the customer\u2019s problem.'
      ],
      interview: [
        { q: 'What is the difference between marketing and selling?', a: 'Selling persuades people to buy what you have. Marketing starts earlier: it finds a need and shapes the product, price, place and promotion to fit it, so selling becomes easier.' },
        { q: 'Name the 4Ps and give one example of each.', a: 'Product (a fresh 200 g bag), price (a lower monthly-plan price), place (online shop, mailbox delivery), promotion (brewing tips on Instagram and a trial bag).' }
      ]
    },
    'stp-positioning': {
      facts: [
        ['Segmentation', 'splitting a market into groups that share needs or behaviour'],
        ['Targeting', 'choosing which group(s) to serve, by size, growth, fit and competition'],
        ['Positioning', 'the clear, different place you want to hold in the target\u2019s mind'],
        ['Positioning map', 'a chart of two things buyers care about, showing rivals and gaps'],
        ['Market size', 'a simple estimate: number of people × what each spends in a period']
      ],
      pitfalls: [
        'Segmenting only by age or gender when needs and behaviour explain buying better.',
        'Choosing the biggest segment even though a strong rival already owns it.',
        'A positioning that says “best quality at the lowest price”: it is not believable or different.',
        'Finding a gap on the map that is empty because nobody actually wants it.'
      ],
      uses: [
        'Deciding which customers a small business should talk to first.',
        'Writing one positioning statement the whole team uses for ads, website and sales.',
        'Checking a new idea against rivals before spending on it.'
      ],
      interview: [
        { q: 'How would you choose a target segment?', a: 'Compare segments on size (people × spend), growth, how well we can serve them compared with rivals, and how easy they are to reach. Pick one we can win, not just the biggest.' },
        { q: 'What makes a good positioning statement?', a: 'It names the target and their need, the category, one key benefit that is true and different, and the alternative it beats.' }
      ]
    },
    'customer-funnel': {
      facts: [
        ['Funnel', 'the stages people pass through: aware, interested, considering, buy, loyal'],
        ['Conversion rate', 'people who reach the next stage ÷ people at this stage'],
        ['Drop-off', 'people who leave between two stages; 1 − conversion rate'],
        ['Cart abandonment', 'people who add to cart but do not pay; surprise costs are a common reason'],
        ['Retention', 'customers who buy again; often the cheapest growth there is']
      ],
      pitfalls: [
        'Only pushing more people into the top while a leak lower down wastes most of them.',
        'Judging a stage without a goal or a past month to compare with.',
        'Guessing the reason for a leak instead of asking customers or watching recordings.',
        'Forgetting the loyal stage: repeat buyers and referrals make the funnel cheaper.'
      ],
      uses: [
        'A monthly report that shows each stage, each rate and its goal.',
        'Choosing between “more ads” and “fix checkout” with numbers.',
        'Setting goals for a new campaign per stage, not only for sales.'
      ],
      interview: [
        { q: 'Traffic is up but sales are flat. Where do you look?', a: 'Walk down the funnel: compare each conversion rate with last month and the goal, find the step that got worse, then find why (survey, recordings, tracking) before changing anything.' },
        { q: 'Why can fixing checkout beat buying more ads?', a: 'Every visitor you already paid for passes through checkout. Raising its rate lifts sales from all traffic at once, with no extra media cost.' }
      ]
    }
  });
})();
