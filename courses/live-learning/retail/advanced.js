/* Retail track: Advanced lessons (level 'adv'): demand forecasting, omnichannel and one inventory,
 * rules, risks and AI. Uses the kit window.TRETAIL from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tretail- (CSS: advanced.css).
 * People, companies and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var K = window.TRETAIL;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. Demand forecasting ======================= */
  (function () {
    var st = K.stage('tretail-a1-');
    var I = st.I;
    var nt = K.notes('demand-forecast', [
      ['h1', '# Demand Forecasting · one bento, one store'],
      ['data', 'Week 1 known · forecast week 2 · compare with actual'],
      ['', ''],
      ['h2', '# Two simple methods'],
      ['avg', 'A. Average of last 7 days (flat line)'],
      ['naive', 'B. Same weekday last week (keeps the weekly shape)'],
      ['err', 'MAPE = average of |actual − forecast| ÷ actual'],
      ['bias', 'Bias = total forecast − total actual'],
      ['', ''],
      ['h3', '# Drivers beyond history'],
      ['drv', 'Weather · local events · promotions · holidays · paydays'],
      ['', ''],
      ['h4', '# Cost of being wrong'],
      ['over', 'Over: unsold bento is thrown away (cost ¥300)'],
      ['under', 'Under: lost margin ¥200 and an unhappy customer'],
      ['ratio', 'Critical ratio = 200 ÷ (200 + 300) = 40%'],
      ['', ''],
      ['h5', '# In Japan’s convenience stores'],
      ['hyp', '仮説発注 kasetsu hacchū · hypothesis ordering by staff'],
      ['ml', 'ML suggests, people adjust, results feed back'],
      ['', ''],
      ['take', '→ Forecast the shape, measure the error, price the mistakes']
    ]);
    var at = nt.at;
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var W1 = [30, 28, 31, 29, 34, 46, 40], W2 = [31, 27, 33, 30, 36, 48, 42];
    var AVG = sum(W1) / 7;
    var FA = W2.map(function () { return AVG; }), FB = W1.slice();
    var mae = function (f) { return sum(W2.map(function (v, i) { return Math.abs(v - f[i]); })) / 7; };
    var mape = function (f) { return sum(W2.map(function (v, i) { return Math.abs(v - f[i]) / v; })) / 7; };
    var BIAS_A = sum(FA) - sum(W2), BIAS_B = sum(FB) - sum(W2);
    var COST = 300, PRICE = 500, OVER = COST, UNDER = PRICE - COST, RATIO = UNDER / (UNDER + OVER);
    if (AVG !== 34 || sum(W2) !== 247 || pct(mape(FA), 1) !== '15.1%' || pct(mape(FB), 1) !== '4.4%' || mae(FA).toFixed(1) !== '5.6' ||
      mae(FB).toFixed(1) !== '1.6' || BIAS_A !== -9 || BIAS_B !== -9 || RATIO !== 0.4) throw new Error('demand-forecast: data');
    var BASE = 290, PX = 4, X0 = 40, DX = 38, BW = 26;
    var yAt = function (v) { return Math.round(BASE - v * PX); };
    var bx = function (d) { return X0 + d * DX; };
    var wk1 = range(7).map(function (d) { return 'b' + d; }).join(' ');
    var wk2 = range(7).map(function (d) { return 'b' + (d + 7); }).join(' ');
    var fa = range(7).map(function (d) { return 'fa' + d; }).join(' ');
    var fb = range(7).map(function (d) { return 'fb' + d; }).join(' ');
    var axis = 'axis wl0 wl1 ' + range(14).map(function (d) { return 'x' + d; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'adv', id: 'demand-forecast', title: 'Demand Forecasting', pillar: 'Forecasting', file: 'forecast.md',
      tag: 'A good forecast keeps the <b>shape</b> of demand, is measured honestly, and knows which <b>mistake</b> costs more.',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 14 * DX + 2, h: 2, cls: 'tretail-axis' }) +
        range(14).map(function (d) {
          var v = d < 7 ? W1[d] : W2[d - 7];
          return I('b' + d, bx(d), yAt(v), '<span>' + v + '</span>', { w: BW, h: BASE - yAt(v), cls: 'tretail-col tretail-abar ' + (d < 7 ? 'gray' : 'blue') }) +
            I('x' + d, bx(d) - 6, BASE + 5, DAYS[d % 7], { w: BW + 12, cls: 'tretail-xl' });
        }).join('') +
        I('wl0', bx(0), BASE + 24, 'Week 1 · known', { w: 7 * DX - 12, cls: 'tretail-cap' }) +
        I('wl1', bx(7), BASE + 24, 'Week 2 · actual', { w: 7 * DX - 12, cls: 'tretail-cap' }) +
        range(7).map(function (d) {
          return I('fa' + d, bx(d + 7) - 4, yAt(FA[d]) - 2, '', { w: BW + 8, h: 4, cls: 'tretail-afc amber' }) +
            I('fb' + d, bx(d + 7) - 4, yAt(FB[d]) - 2, '', { w: BW + 8, h: 4, cls: 'tretail-afc green' });
        }).join('') +
        I('side', 590, 56, '', { w: 194, cls: 'card gray tretail-side' }) +
        I('ea', 590, 250, K.tile('A · 7-day average', 'MAPE ' + pct(mape(FA), 1), 'bias ' + BIAS_A), { w: 194, cls: 'tretail-tile amber' }) +
        I('eb', 590, 250, K.tile('B · same weekday', 'MAPE ' + pct(mape(FB), 1), 'bias ' + BIAS_B), { w: 194, cls: 'tretail-tile green' }) +
        /* drivers */
        I('dr', 40, 60, hd('What history alone misses') +
          li('<b>Weather</b>: rain keeps walk-in shoppers home; a hot day sells cold drinks and noodles.') +
          li('<b>Local events</b>: a festival or a match near the store.') +
          li('<b>Promotions</b>: our own and the competitor’s.') +
          li('<b>Calendar</b>: holidays, Golden Week, paydays, school terms.'), { w: 520, cls: 'card blue tretail-card' }) +
        /* cost of error */
        I('c0', 40, 70, K.tile('One bento too many', '−' + yen(OVER), 'thrown away at cost'), { w: 250, cls: 'tretail-tile red' }) +
        I('c1', 310, 70, K.tile('One bento too few', '−' + yen(UNDER), 'lost margin'), { w: 250, cls: 'tretail-tile amber' }) +
        I('c2', 40, 180, K.tile('Critical ratio', pct(RATIO), yen(UNDER) + ' ÷ (' + yen(UNDER) + ' + ' + yen(OVER) + ') → order a little below the average forecast'), { w: 520, cls: 'tretail-tile purple' }) +
        /* hypothesis ordering loop */
        I('h0', 40, 80, K.node('ML forecast', 'history + weather + events'), { w: 160, h: 70, cls: 'tretail-node blue' }) +
        I('h1', 220, 80, K.node('Staff hypothesis', '仮説 · “school trip on Fri”'), { w: 160, h: 70, cls: 'tretail-node purple' }) +
        I('h2', 400, 80, K.node('Order', '発注'), { w: 160, h: 70, cls: 'tretail-node green' }) +
        I('h3', 220, 200, K.node('Check results', 'sold out at 19:00? waste?'), { w: 160, h: 70, cls: 'tretail-node amber' }) +
        LL.svg(st.W('hw0', 'M 202 115 L 216 115', {}) + st.W('hw1', 'M 382 115 L 396 115', {}) +
          st.W('hw2', 'M 480 152 L 384 222', {}) + st.W('hw3', 'M 218 235 L 120 152', {})) +
        I('moral', 0, 392, '<span>Forecast the shape, measure the error, price the mistakes</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'data'), say: 'One store, one bento: last week’s sales are known. Weekends sell far more than weekdays: <b>demand has a shape</b>.', run: function (a) {
          side(a, 'Week 1', ['Total ' + sum(W1) + ' bento.', 'Saturday ' + W1[5] + ', Tuesday ' + W1[1] + '.']);
          st.paint(a, axis + ' ' + wk1 + ' side');
        }, wait: 3600 },
        { line: at('data'), say: 'We must order week 2 before it happens. Here is what <b>actually</b> sold, so we can judge two forecasts.', run: function (a) {
          side(a, 'Week 2', ['Total ' + sum(W2) + ' bento.', 'Same shape, a little higher.']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' side');
        }, wait: 3600 },
        { line: at('h2', 'avg', 'err'), say: 'Method A forecasts the <b>7-day average</b>, ' + AVG + ' every day. It misses the weekend badly: MAPE ' + pct(mape(FA), 1) + '.', run: function (a) {
          side(a, 'A · flat average', ['Too many on Tuesday, far too few on Saturday.', 'MAPE: the average error as a % of actual sales.']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fa + ' side ea');
        }, wait: 4000 },
        { line: at('naive'), say: 'Method B uses the <b>same weekday last week</b>. It keeps the shape and cuts the error to ' + pct(mape(FB), 1) + '.', run: function (a) {
          side(a, 'B · same weekday', ['Simple, and often a hard benchmark to beat.', 'Always compare a fancy model with it.']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fb + ' side eb');
        }, wait: 4000 },
        { line: at('bias'), say: 'Both are <b>biased</b> low: they forecast ' + (-BIAS_A) + ' bento fewer than sold, because demand grew. Bias needs its own check.', run: function (a) {
          side(a, 'Bias vs error', ['Error: how far off, either way.', 'Bias: always too high or too low? Add a trend.']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fb + ' side eb');
        }, wait: 3800 },
        { line: at('h3', 'drv'), say: 'History is not enough. <b>Drivers</b> like weather, events and promotions move demand, and good forecasts include them.', run: function (a) {
          side(a, 'Drivers', ['Feed known future events into the model.', 'Remove one-off spikes from history.']);
          st.paint(a, 'dr side');
        }, wait: 3800 },
        { line: at('h4', 'over', 'under', 'ratio'), say: 'Mistakes cost differently: an extra bento loses ' + yen(OVER) + ', a missing one ' + yen(UNDER) + '. So order at the <b>' + pct(RATIO) + '</b> point, a little below average.', run: function (a) {
          side(a, 'Price the mistakes', ['For long-life goods the ratio flips: running out costs more than holding one more.', 'This is the “newsvendor” idea.']);
          st.paint(a, 'c0 c1 c2 side');
        }, wait: 4400 },
        { line: at('h5', 'hyp', 'ml'), say: 'Japanese convenience stores are known for <b>hypothesis ordering</b> (仮説発注): staff add local knowledge to the forecast, then check the result.', run: function (a) {
          side(a, 'People + model', ['The model sees patterns; staff see the school trip on Friday.', 'Checking results every day closes the loop.']);
          st.paint(a, 'h0 h1 h2 h3 hw0 hw1 hw2 hw3 side');
          a.later(0, function () { a.send(st.id('h0'), st.id('h1'), 'forecast'); });
          a.later(500, function () { a.send(st.id('h2'), st.id('h3'), 'sales'); });
        }, wait: 4200 },
        { line: at('take'), say: 'Forecast the <b>shape</b>, measure error and bias, and price the mistakes: that is a forecast a store can use.', run: function (a) {
          side(a, 'Checklist', ['Benchmark: same weekday last week.', 'Track MAPE and bias per item.', 'Order quantity from the cost of errors.']);
          st.paint(a, axis + ' ' + wk1 + ' ' + wk2 + ' ' + fb + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'demand-forecast': {
        facts: [['MAPE', 'Mean absolute percentage error: average of |actual − forecast| ÷ actual.'],
          ['Bias', 'Total forecast − total actual; shows a forecast that is always high or low.'],
          ['Seasonal naive', 'Forecast = same period last cycle (same weekday last week); a strong baseline.'],
          ['Critical ratio', 'Under-cost ÷ (under-cost + over-cost): the service level that balances the two mistakes.'],
          ['仮説発注', 'Hypothesis ordering: staff set orders from a stated reason (weather, event) and check it later.']],
        pitfalls: ['Judging a model only by accuracy and ignoring bias.', 'Training on sales instead of demand: a sold-out day hides the real demand.',
          'Leaving promotions and holidays in the history as if they were normal days.'],
        uses: ['Daily orders of fresh and short-life food.', 'Staff scheduling from forecast traffic.', 'Buying seasonal goods months ahead.'],
        interview: [{ q: 'Your model’s MAPE is good, but stores keep running out of stock on Saturdays. What do you check?',
          a: 'Error by weekday and the bias: a low average error can hide a steady under-forecast on peak days. Also check that sold-out days were treated as censored demand, not as true demand.' }]
      }
    });
  })();

  /* ======================= 2. Omnichannel and one inventory ======================= */
  (function () {
    var st = K.stage('tretail-a2-');
    var I = st.I;
    var nt = K.notes('omnichannel', [
      ['h1', '# Omnichannel'],
      ['ch', 'One customer, many channels: store, web, app'],
      ['silo', 'Separate stock per channel → “sold out” online, 8 on the shelf'],
      ['', ''],
      ['h2', '# One inventory view'],
      ['atp', 'Available to promise = on hand − reserved − buffer'],
      ['', ''],
      ['h3', '# Fulfilment options'],
      ['bopis', 'Click & collect (BOPIS): order online, pick up in store'],
      ['sfs', 'Ship from store · return anywhere'],
      ['oms', 'The OMS (order management system) routes each order'],
      ['', ''],
      ['h4', '# Accuracy decides'],
      ['acc', '100 orders × 5% wrong records = 5 failed pickups'],
      ['buf', 'Bigger buffer: fewer failures, less stock offered online'],
      ['', ''],
      ['take', '→ Omnichannel is an inventory accuracy problem']
    ]);
    var at = nt.at;
    var ON_HAND = 8, RESERVED = 2, BUFFER = 2, ATP = ON_HAND - RESERVED - BUFFER;
    var ORDERS = 100, ACC = [0.95, 0.98], FAILS = ACC.map(function (x) { return Math.round(ORDERS * (1 - x)); });
    var SKUS = 400, HIDDEN = SKUS * BUFFER;
    if (ATP !== 4 || FAILS.join() !== '5,2' || HIDDEN !== 800) throw new Error('omnichannel: data');
    /* channel nodes around the customer */
    var CH = [['Store', 'shelf stock', 'green', 40, 70], ['Web shop', 'DC stock', 'blue', 300, 40], ['App', 'members', 'purple', 560, 70]];
    var chs = 'c0 c1 c2 cust cw0 cw1 cw2';
    var side = function (a, html) { st.text(a, 'note', html); };
    var row = function (k, lab, v, tone, x) { return I(k, x, 210, K.tile(lab, String(v)), { w: 120, cls: 'tretail-tile ' + tone }); };
    S.push({
      level: 'adv', id: 'omnichannel', title: 'Omnichannel and One Inventory', pillar: 'Omnichannel', file: 'omnichannel.md',
      tag: 'Customers see <b>one shop</b>; behind it, every channel must share <b>one, accurate</b> stock picture.',
      code: nt.code,
      html:
        LL.svg(st.W('cw0', 'M 202 110 L 318 176', { marker: 'none' }) + st.W('cw1', 'M 400 102 L 400 158', { marker: 'none' }) +
          st.W('cw2', 'M 598 110 L 482 176', { marker: 'none' })) +
        CH.map(function (c, k) { return I('c' + k, c[3], c[4], K.node(c[0], c[1]), { w: 200, h: 60, cls: 'tretail-node ' + c[2] }); }).join('') +
        I('cust', 320, 160, K.node('Customer', 'one shop in their mind'), { w: 160, h: 56, cls: 'tretail-node amber' }) +
        I('s0', 40, 150, K.tile('Store stock', String(ON_HAND)), { w: 200, cls: 'tretail-tile green' }) +
        I('s1', 560, 150, K.tile('Web shows', 'sold out', 'DC stock 0'), { w: 200, cls: 'tretail-tile red' }) +
        row('t0', 'On hand', ON_HAND, 'gray', 40) + I('op0', 164, 228, '−', { w: 24, cls: 'tretail-val' }) +
        row('t1', 'Reserved', RESERVED, 'amber', 190) + I('op1', 314, 228, '−', { w: 24, cls: 'tretail-val' }) +
        row('t2', 'Buffer', BUFFER, 'purple', 340) + I('op2', 464, 228, '=', { w: 24, cls: 'tretail-val' }) +
        row('t3', 'Can promise', ATP, 'green', 490) +
        /* click & collect flow */
        I('f0', 30, 70, K.node('1 · Order online', 'reserve 1 unit'), { w: 170, h: 60, cls: 'tretail-node blue' }) +
        I('f1', 220, 70, K.node('2 · Store picks', 'within 2 hours'), { w: 170, h: 60, cls: 'tretail-node green' }) +
        I('f2', 410, 70, K.node('3 · Ready message', 'app / email'), { w: 170, h: 60, cls: 'tretail-node purple' }) +
        I('f3', 600, 70, K.node('4 · Collect', 'counter or locker'), { w: 170, h: 60, cls: 'tretail-node amber' }) +
        LL.svg(range(3).map(function (k) { return st.W('fw' + k, 'M ' + (202 + k * 190) + ' 100 L ' + (216 + k * 190) + ' 100', {}); }).join('')) +
        I('oms', 220, 170, K.node('OMS', 'routes: DC, store, ship-from-store'), { w: 360, h: 60, cls: 'tretail-node gray' }) +
        /* accuracy */
        I('a0', 40, 70, K.tile('Record accuracy ' + pct(ACC[0]), FAILS[0] + ' failed', 'of ' + ORDERS + ' pickups'), { w: 250, cls: 'tretail-tile red' }) +
        I('a1', 310, 70, K.tile('Record accuracy ' + pct(ACC[1]), FAILS[1] + ' failed', 'of ' + ORDERS + ' pickups'), { w: 250, cls: 'tretail-tile green' }) +
        I('a2', 40, 180, K.tile('Buffer ' + BUFFER + ' × ' + SKUS + ' SKUs', HIDDEN + ' units', 'kept back from online sale'), { w: 520, cls: 'tretail-tile purple' }) +
        I('note', 16, 300, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>Omnichannel is an inventory accuracy problem</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'ch'), say: 'A customer may browse in the app, buy on the web and return in the store. To them it is <b>one shop</b>.', run: function (a) {
          side(a, li('Omnichannel: every channel shares customers, stock, prices and promotions.'));
          st.paint(a, chs + ' note');
        }, wait: 3600 },
        { line: at('silo'), say: 'With <b>separate stock</b> per channel, the web says sold out while ' + ON_HAND + ' units sit on the store shelf. A sale is lost.', run: function (a) {
          side(a, li('Channel silos are common when the web shop was added later with its own system and DC.', 'tretail-bad'));
          st.paint(a, chs + ' s0 s1 note');
        }, wait: 3800 },
        { line: at('h2', 'atp'), say: 'One inventory view: <b>available to promise</b> = ' + ON_HAND + ' on hand − ' + RESERVED + ' reserved − ' + BUFFER + ' buffer = <b>' + ATP + '</b> we can safely sell online.', run: function (a) {
          side(a, li('Reserved: already promised to other orders. Buffer: protects shoppers in the store and covers record errors.'));
          st.paint(a, 'c0 c1 c2 t0 t1 t2 t3 op0 op1 op2 note');
        }, wait: 4200 },
        { line: at('h3', 'bopis'), say: '<b>Click & collect</b>: the order reserves a unit, the store picks it, the customer is told, then collects.', run: function (a) {
          side(a, li('Also called BOPIS (buy online, pick up in store). No delivery cost, and the customer often buys more in the store.'));
          st.paint(a, 'f0 f1 f2 f3 fw0 fw1 fw2 note');
          range(3).forEach(function (k) { a.later(k * 420, function () { a.send(st.id('f' + k), st.id('f' + (k + 1)), '▪'); }); });
        }, wait: 4000 },
        { line: at('sfs', 'oms'), say: 'An <b>OMS</b> (order management system) decides where each order is filled: DC, store pickup or <b>ship from store</b>.', run: function (a) {
          side(a, li('Returns anywhere: an online order can come back to any store, and its stock must be booked there.'));
          st.paint(a, 'f0 f1 f2 f3 fw0 fw1 fw2 oms note');
        }, wait: 3800 },
        { line: at('h4', 'acc'), say: 'Everything rests on <b>record accuracy</b>. At ' + pct(ACC[0]) + ', ' + FAILS[0] + ' of every ' + ORDERS + ' pickups fail because the item is not really there.', run: function (a) {
          side(a, li('A failed pickup is worse than “sold out”: the customer made the trip.', 'tretail-bad'));
          st.paint(a, 'a0 note');
        }, wait: 3800 },
        { line: at('acc'), say: 'Raise accuracy to ' + pct(ACC[1]) + ' with cycle counts and better receiving, and failures fall to <b>' + FAILS[1] + '</b>.', run: function (a) {
          side(a, li('Cycle counting: count a few shelves every day instead of everything once a year. RFID tags help in fashion.', 'tretail-good'));
          st.paint(a, 'a0 a1 note');
        }, wait: 3800 },
        { line: at('buf'), say: 'A bigger <b>buffer</b> also cuts failures, but a buffer of ' + BUFFER + ' over ' + SKUS + ' SKUs keeps ' + HIDDEN + ' units off the web shop.', run: function (a) {
          side(a, li('Set buffers by item: high for fast sellers with poor accuracy, low for slow, well-counted items.'));
          st.paint(a, 'a0 a1 a2 note');
        }, wait: 4000 },
        { line: at('take'), say: 'Omnichannel looks like a website project, but it is really an <b>inventory accuracy</b> project.', run: function (a) {
          side(a, li('First fix the stock records, then promise them to customers.'));
          st.paint(a, 'c0 c1 c2 t0 t1 t2 t3 op0 op1 op2 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'omnichannel': {
        facts: [['Omnichannel', 'All channels share customers, stock, prices and orders, so the customer sees one shop.'],
          ['ATP (available to promise)', 'On hand − reserved − safety buffer; what may be sold online now.'],
          ['BOPIS / click & collect', 'Buy online, pick up in store (counter or locker).'],
          ['OMS', 'Order management system: captures orders and decides where each is fulfilled.'],
          ['Cycle counting', 'Counting a small part of the stock every day to keep records accurate.']],
        pitfalls: ['Showing raw store stock online without reserving or buffering it.', 'Launching click & collect before stock accuracy is measured.',
          'Rewarding stores only on their own till sales, so staff ignore online pickups and returns.'],
        uses: ['Store pickup lockers and counters.', 'Ship-from-store to reach customers faster.', 'Showing “in stock at your store” on product pages.'],
        interview: [{ q: 'On hand 8, reserved 2, buffer 2. How many can you promise online, and why keep the buffer?',
          a: '8 − 2 − 2 = 4. The buffer protects walk-in shoppers and covers record errors, so online promises are kept.' }]
      }
    });
  })();

  /* ======================= 3. Rules, risks and AI ======================= */
  (function () {
    var st = K.stage('tretail-a3-');
    var I = st.I;
    var nt = K.notes('risk-and-ai', [
      ['h1', '# Rules every store lives with (as of 2026)'],
      ['pay', 'Card payments: PCI DSS security standard'],
      ['data', 'Personal data: Japan’s APPI (point cards, ID-POS)'],
      ['price', 'Prices: Japan requires tax-inclusive display (総額表示)'],
      ['food', 'Food: labelling, expiry dates, recalls'],
      ['', ''],
      ['h2', '# Shrink: where stock disappears'],
      ['shr', 'Theft · admin and price errors · damage · fraud'],
      ['', ''],
      ['h3', '# AI use cases'],
      ['ai', 'Forecasting · markdowns · shelf images · scheduling'],
      ['md', 'Dynamic markdown: 8 bento left at 20:00'],
      ['risk', 'Risks: privacy of cameras, wrong prices, over-trust'],
      ['', ''],
      ['take', '→ Start with value, keep people in the loop'],
      ['', ''],
      ['legal', 'General education, not legal advice']
    ]);
    var at = nt.at;
    /* rules: [title, line, tone] */
    var RULES = [['Payments', 'PCI DSS: protect card data', 'blue'], ['Personal data', 'APPI: purpose, consent, security', 'purple'],
      ['Price display', '総額表示: price incl. tax', 'green'], ['Food', 'labels, expiry, allergens', 'amber'], ['Product safety', 'recalls, traceability', 'red']];
    /* Kita store shrink estimate (yen): [cause, amount, tone] */
    var SHR = [['Shoplifting', 630000, 'red'], ['Admin & price errors', 540000, 'amber'], ['Damage & spoilage', 360000, 'gray'], ['Staff & vendor fraud', 270000, 'purple']];
    var SHR_T = sum(SHR.map(function (s) { return s[1]; }));
    /* AI ideas: [name, value 0-1, effort 0-1, tone] */
    var AI = [['Demand forecasting', 0.9, 0.6, 'green'], ['Dynamic markdowns', 0.7, 0.3, 'green'], ['Staff scheduling', 0.5, 0.2, 'blue'],
      ['Shelf image checks', 0.55, 0.82, 'amber'], ['Product copy (gen AI)', 0.25, 0.2, 'gray']];
    /* markdown example */
    var LEFT = 8, PRICE = 500, COSTU = 300, MD = 400, SELL_FULL = 3, SELL_MD = 7;
    var REV_FULL = SELL_FULL * PRICE, REV_MD = SELL_MD * MD, WASTE_FULL = (LEFT - SELL_FULL) * COSTU, WASTE_MD = (LEFT - SELL_MD) * COSTU;
    if (SHR_T !== 1800000 || REV_FULL !== 1500 || REV_MD !== 2800 || WASTE_FULL !== 1500 || WASTE_MD !== 300 || MD / PRICE !== 0.8) throw new Error('risk-and-ai: data');
    var rules = range(5).map(function (k) { return 'r' + k; }).join(' ');
    var SX = 200, SP = 0.0004;
    var shr = range(4).map(function (k) { return 'sl' + k + ' sb' + k; }).join(' ');
    var GX = 60, GY = 60, GW = 480, GH = 250;
    var ai = range(5).map(function (k) { return 'ai' + k; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'adv', id: 'risk-and-ai', title: 'Rules, Risks and AI in Retail', pillar: 'Risk & AI', file: 'risk-ai.md',
      tag: 'Stores run under <b>rules</b> and lose money to <b>shrink</b>; AI helps most where the value is clear and people stay in charge.',
      code: nt.code,
      html:
        RULES.map(function (r, k) {
          return I('r' + k, 30 + (k % 3) * 186, 60 + Math.floor(k / 3) * 120, hd(r[0]) + li(r[1]), { w: 176, cls: 'card tretail-card ' + r[2] });
        }).join('') +
        I('scap', 30, 56, 'Kita store · shrink ' + yen(SHR_T) + ' a year (store estimate)', { w: 540, cls: 'tretail-cap' }) +
        SHR.map(function (s, k) {
          return I('sl' + k, 20, 92 + k * 50, s[0], { w: SX - 30, h: 36, cls: 'tretail-blab' }) +
            I('sb' + k, SX, 92 + k * 50, '<span>' + yen(s[1]) + ' · ' + pct(s[1] / SHR_T) + '</span>', { w: Math.round(s[1] * SP) + 110, h: 36, cls: 'tretail-bar ' + s[2] });
        }).join('') +
        /* value / effort grid */
        I('grid', GX, GY, '', { w: GW, h: GH, cls: 'tretail-agrid' }) +
        I('gz', GX, GY, '', { w: GW / 2, h: GH / 2, cls: 'tretail-azone' }) +
        I('gy', GX - 48, GY + GH / 2 - 10, 'value ↑', { w: 44, cls: 'tretail-xl' }) +
        I('gx', GX, GY + GH + 6, 'effort →', { w: GW, cls: 'tretail-xl' }) +
        I('gq', GX + 8, GY + 8, 'start here: high value, low effort', { w: 200, cls: 'tretail-cap' }) +
        AI.map(function (x, k) {
          return I('ai' + k, Math.round(GX + x[2] * GW) - 75, Math.round(GY + (1 - x[1]) * GH) - 14, x[0], { w: 150, cls: 'tretail-tag ' + x[3] });
        }).join('') +
        /* markdown example */
        I('m0', 30, 70, K.tile('Keep ' + yen(PRICE), 'sell ' + SELL_FULL + ' · ' + yen(REV_FULL), 'waste ' + (LEFT - SELL_FULL) + ' = ' + yen(WASTE_FULL) + ' at cost'), { w: 260, cls: 'tretail-tile red' }) +
        I('m1', 310, 70, K.tile('20% off: ' + yen(MD), 'sell ' + SELL_MD + ' · ' + yen(REV_MD), 'waste ' + (LEFT - SELL_MD) + ' = ' + yen(WASTE_MD) + ' at cost'), { w: 260, cls: 'tretail-tile green' }) +
        I('m2', 30, 190, hd('How the AI decides') + li('Predicts sales left tonight at each price, from history, time and weather.') +
          li('Electronic shelf labels (ESL) show the new price; the POS charges it.'), { w: 540, cls: 'card blue tretail-card' }) +
        I('k0', 30, 70, hd('AI risks') + li('<b>Privacy</b>: cameras and member data fall under APPI; tell customers, limit use.', 'tretail-bad') +
          li('<b>Wrong prices</b>: shelf, POS and web must agree, and the display must include tax.', 'tretail-bad') +
          li('<b>Over-trust</b>: staff stop checking a model that is quietly wrong.', 'tretail-bad'), { w: 540, cls: 'card red tretail-card' }) +
        I('side', 590, 56, '', { w: 194, cls: 'card gray tretail-side' }) +
        I('moral', 0, 392, '<span>Start with value, keep people in the loop</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'pay', 'data', 'price', 'food'), say: 'Every store works under <b>rules</b>: card security, personal data, price display, food labelling and product safety.', run: function (a) {
          side(a, 'Rules', ['Details change: check the current law with experts.', 'General education, not legal advice.']);
          st.paint(a, rules + ' side');
          st.mark(a, rules, '', 'tretail-dim');
        }, wait: 3800 },
        { line: at('pay', 'data'), say: '<b>PCI DSS</b> sets how card data is protected; Japan’s <b>APPI</b> governs personal data such as point-card and ID-POS records.', run: function (a) {
          side(a, 'Data rules', ['Say why you collect data and use it only for that.', 'Keep card data out of your own systems where you can (tokens).']);
          st.paint(a, rules + ' side');
          st.mark(a, rules, 'r2 r3 r4', 'tretail-dim');
        }, wait: 4000 },
        { line: at('price', 'food'), say: 'In Japan, shelf prices must show the <b>tax-inclusive total</b> (総額表示); food needs correct labels and expiry dates.', run: function (a) {
          side(a, 'Shelf rules', ['Price display: required since April 2021.', 'Wrong labels can force a recall.']);
          st.paint(a, rules + ' side');
          st.mark(a, rules, 'r0 r1', 'tretail-dim');
        }, wait: 4000 },
        { line: at('h2', 'shr'), say: 'Kita store loses ' + yen(SHR_T) + ' a year to <b>shrink</b>. Theft is the biggest part, but <b>admin and price errors</b> are close behind.', run: function (a) {
          side(a, 'Shrink causes', ['Errors are cheaper to fix than theft: better receiving and price checks.', 'Measure by cause before buying cameras.']);
          st.paint(a, 'scap ' + shr + ' side');
        }, wait: 4000 },
        { line: at('h3', 'ai'), say: 'AI ideas are many. Place each on <b>value vs effort</b>: forecasting and markdowns pay back first; shelf cameras cost more to run.', run: function (a) {
          side(a, 'Pick use cases', ['Value: money saved or earned, waste cut.', 'Effort: data, hardware, change for staff.']);
          st.paint(a, 'grid gz gy gx gq ' + ai + ' side');
        }, wait: 4200 },
        { line: at('md'), say: '<b>Dynamic markdown</b>: ' + LEFT + ' bento left at 20:00. Cutting 20% sells ' + SELL_MD + ' instead of ' + SELL_FULL + ': more money in, waste from ' + (LEFT - SELL_FULL) + ' to ' + (LEFT - SELL_MD) + '.', run: function (a) {
          side(a, 'Markdown maths', ['Cost is already spent: compare money in and waste.', 'Less food loss, too.']);
          st.paint(a, 'm0 m1 m2 side');
        }, wait: 4400 },
        { line: at('risk'), say: 'AI brings its own <b>risks</b>: camera and data privacy, wrong prices across shelf, POS and web, and staff who stop checking.', run: function (a) {
          side(a, 'Guard rails', ['Pilot in a few stores first.', 'Let staff override and log why.']);
          st.paint(a, 'k0 side');
        }, wait: 4000 },
        { line: at('take'), say: 'Respect the rules, measure shrink by cause, and start AI where <b>value is clear</b> with people in the loop.', run: function (a) {
          side(a, 'Takeaway', ['Rules first, then value, then scale.']);
          st.paint(a, 'grid gz gy gx gq ' + ai + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'risk-and-ai': {
        facts: [['PCI DSS', 'Payment Card Industry Data Security Standard: rules for anyone who stores, processes or sends card data.'],
          ['APPI', 'Japan’s Act on the Protection of Personal Information: purpose, consent for some uses, security, breach reporting.'],
          ['総額表示 (sōgaku hyōji)', 'Japan’s rule that prices shown to consumers include consumption tax (required from April 2021).'],
          ['ESL', 'Electronic shelf labels: prices changed centrally, used for fast markdowns.'],
          ['Shrink causes', 'Shoplifting, internal theft, vendor fraud, admin and pricing errors, damage.']],
        pitfalls: ['Buying cameras before measuring which shrink cause is really biggest.',
          'A markdown model that changes shelf prices without the POS and web agreeing.',
          'Collecting camera or member data “just in case”, with no stated purpose.'],
        uses: ['Evening markdowns on fresh food.', 'Loss-prevention reviews per store.', 'Privacy reviews before launching a new data use.'],
        interview: [{ q: 'A store wants AI cameras to cut shrink. What do you ask first?',
          a: 'How much shrink there is and by which cause. If admin and pricing errors are a big share, process fixes are cheaper. Then privacy: purpose, notices and data retention under APPI, and a pilot with a clear success measure. (General education, not legal advice.)' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
