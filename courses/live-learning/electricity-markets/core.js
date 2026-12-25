/* Electricity Markets & Retail track: Foundations lessons (level 'core'):
 * how a power retailer makes money (wholesale vs retail), 48 thirty-minute slots a day, and reading a retail bill.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines
 * (translations keep one string per line, so the numbers stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest),
 * so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with telectricit- (CSS: core.css holds the shared kit). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen1 = function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(n).toFixed(1); };
  var S = [];

  /* ======================= 1. How a power retailer makes money ======================= */
  (function () {
    var p = P + 'c1-', ids = mk(p);
    var PRICE = 34.0;                     /* average retail price, ¥/kWh (all charges spread over kWh) */
    var MWH = 5000;                       /* Hoshizora Denki sells 5,000 MWh a month to 20,000 homes */
    var HOMES = 20000;
    /* where each ¥ per kWh goes: [key, label, note, ¥/kWh, tone] (bottom of the stack first) */
    var COST = [
      ['en', 'Wholesale energy', 'JEPX + contracts', 14.0, 'purple'],
      ['net', 'Wheeling charge', 'to the grid company', 9.0, 'blue'],
      ['sur', 'Renewable surcharge', 'passed on', 3.5, 'amber'],
      ['cap', 'Capacity contribution', 'passed on', 1.0, P + 'teal'],
      ['imb', 'Imbalance & balancing', 'forecast misses', 0.5, 'red'],
      ['ops', 'Own costs', 'billing, call centre, sales', 4.0, 'gray']
    ];
    var COSTS = COST.reduce(function (s, c) { return s + c[3]; }, 0);
    var MARGIN = Math.round((PRICE - COSTS) * 10) / 10;
    var MPCT = Math.round(100 * MARGIN / PRICE);
    var MONTH = Math.round(MARGIN * MWH * 1000 / 1e6);           /* ¥ million a month */
    var SPIKE = 18.0;
    var SMARGIN = Math.round((MARGIN - (SPIKE - COST[0][3])) * 10) / 10;
    var SMONTH = Math.round(SMARGIN * MWH * 1000 / 1e6);
    if (COSTS !== 32 || MARGIN !== 2 || MPCT !== 6 || MONTH !== 10 || SMARGIN !== -2 || SMONTH !== -10 || MWH * 1000 / HOMES !== 250) throw new Error('em-money: data');

    var BASE = 380, K = 6, BX = 110, BW = 90;
    var BL = ids('b0 b1 b2 b3 b4 b5'), RW = ids('r0 r1 r2 r3 r4 r5');
    var W = ids('w0 w1');
    var ALL = ids('whs ret home grid price ptag bm leg sum spk moral').concat(BL);
    var html = svg(
      wire(W[0], 'M 222 56 L 296 56', { cls: P + 'wp ' + P + 'thick' }) +
      wire(W[1], 'M 502 56 L 576 56', { cls: P + 'wg ' + P + 'thick' }));
    html += box(p + 'whs', 20, 20, 200, hd('Wholesale market') + '<small>Generators sell; JEPX prices change every 30 min</small>', 'purple', P + 'node');
    html += box(p + 'ret', 300, 20, 200, hd('Retailer') + '<small>Hoshizora Denki · buys ¥14, sells ¥34 per kWh</small>', 'green', P + 'node');
    html += box(p + 'home', 580, 20, 200, hd('Households') + tf('<small>{0} homes · {1} MWh a month</small>', fmt(HOMES), fmt(MWH)), 'blue', P + 'node');
    html += chip(p + 'grid', 300, 112, 480, 'The power itself travels on the grid company\'s wires', 'gray');
    COST.forEach(function (c, k) {
      html += I(BL[k], BX, BASE, '', { w: BW, h: 0, cls: P + 'blk ' + c[4] + ' hidden' });
    });
    html += I(p + 'bm', BX, BASE, '', { w: BW, h: 0, cls: P + 'blk green hidden' });
    html += I(p + 'price', 16, BASE - K * PRICE, '', { w: 200, cls: p + 'price hidden' });
    html += I(p + 'ptag', 16, BASE - K * PRICE - 34, 'Retail price<br>¥34 / kWh', { w: 90, cls: p + 'tag hidden' });
    var rows = COST.map(function (c, k) {
      return tf('<div id="{0}" class="{1} {2}row"><i class="{2}sw"></i>', RW[k], c[4], P) + '<b>' + c[1] + '</b><small>' + c[2] + '</small>' +
        tf('<span id="{0}v">{1}</span></div>', RW[k], yen1(c[3]));
    }).join('') + tf('<div id="{0}rm" class="green {1}row {1}tot"><i class="{1}sw"></i>', p, P) + '<b>Margin</b>' +
      tf('<span id="{0}rmv">{1}</span></div>', p, yen1(MARGIN));
    html += I(p + 'leg', 230, 148, rows, { w: 330, cls: 'card gray ' + P + 'box ' + p + 'legend hidden' });
    html += box(p + 'sum', 580, 148, 200, hd('Normal month') + field('Margin', yen1(MARGIN) + ' / kWh') + field('Share', MPCT + '%') +
      field('× ' + fmt(MWH) + ' MWh', '¥' + MONTH + 'M'), 'green');
    html += box(p + 'spk', 580, 276, 200, hd('Wholesale ¥18') + field('Margin', yen1(SMARGIN) + ' / kWh') + field('Month', '−¥' + Math.abs(SMONTH) + 'M'), 'red');
    html += moral(p + 'moral', 'A retailer lives on a thin spread between a fixed price and a moving cost.');

    /* stack the blocks for a given wholesale price */
    var stack = function (a, en, upto) {
      var vals = COST.map(function (c, k) { return k === 0 ? en : c[3]; });
      var cum = 0;
      vals.forEach(function (v, k) {
        a.css(BL[k], 'top', (BASE - K * (cum + v)) + 'px');
        a.css(BL[k], 'height', (K * v) + 'px');
        cum += v;
      });
      var m = Math.round((PRICE - cum) * 10) / 10;
      var top = m >= 0 ? BASE - K * PRICE : BASE - K * cum;
      a.css(p + 'bm', 'top', top + 'px');
      a.css(p + 'bm', 'height', (K * Math.abs(m)) + 'px');
      if (m < 0) a.add(p + 'bm', p + 'neg'); else a.rm(p + 'bm', p + 'neg');
      a.text(RW[0] + 'v', yen1(en));
      a.text(p + 'rmv', yen1(m));
      tone(a, p + 'rm', m < 0 ? 'red' : 'green');
      RW.forEach(function (id, k) { if (k < upto) a.rm(id, P + 'off'); else a.add(id, P + 'off'); });
      if (upto > COST.length) a.rm(p + 'rm', P + 'off'); else a.add(p + 'rm', P + 'off');
    };
    var st = function (a, on, w, upto, en, hl) {
      var show = ids(on).concat(BL.slice(0, Math.min(upto, BL.length)));
      paint(a, ALL, show);
      wires(a, W, ids(w));
      stack(a, en || COST[0][3], upto);
      mark(a, RW.concat(p + 'rm'), ids(hl || ''), P + 'hl');
    };
    var top3 = 'whs ret home';

    S.push({
      level: 'core', id: 'em-money', title: 'How a Power Retailer Makes Money', pillar: 'Business', file: 'retailer-money.md',
      tag: 'A retailer buys power on the <b>wholesale</b> market, sells it at a <b>retail</b> price set in advance, and keeps a thin spread after many pass-through costs.',
      code: [
        '# How a power retailer makes money',
        'Wholesale: generators sell, prices change every 30 min',
        'Retail: households pay a menu price, set in advance',
        'Retailer: Hoshizora Denki, 20,000 homes, 5,000 MWh a month',
        '',
        '# Where ¥34 per kWh goes (example prices)',
        '- Wholesale energy ¥14.0 (JEPX + contracts)',
        '- Wheeling charge ¥9.0 → grid company',
        '- Renewable surcharge ¥3.5 → passed on',
        '- Capacity contribution ¥1.0 → passed on',
        '- Imbalance & balancing ¥0.5',
        '- Own costs ¥4.0 (billing, call centre, sales)',
        '- Margin ¥2.0 (about 6%) → ¥10M a month',
        '',
        '# The risk',
        'Wholesale ¥14 → ¥18, retail price stays ¥34',
        'Margin ¥2.0 → −¥2.0: a ¥10M monthly loss',
        '',
        '# Takeaway',
        'A thin spread between a fixed price and a moving cost'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Two markets meet in a retailer. On the <b>wholesale</b> side generators sell power and the price moves every 30 minutes. On the <b>retail</b> side homes pay a menu price fixed in advance.',
          run: function (a) { st(a, top3, 'w0 w1', 0); a.flash(p + 'whs'); }, wait: 4400 },
        { line: [3], say: '<b>Hoshizora Denki</b>, our example retailer, owns no power plants and no wires. It buys power, the grid company delivers it, and Hoshizora sends the bill.',
          run: function (a) { st(a, top3 + ' grid', 'w0 w1', 0); a.flash(p + 'ret'); }, wait: 4000 },
        { line: [5, 6], say: 'Follow ¥34, the average price per kWh. The first and biggest slice, <b>¥14</b>, buys the energy itself on JEPX or through contracts.',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 1, null, 'r0'); }, wait: 4000 },
        { line: [7], say: 'The <b>wheeling charge</b> (託送料金) pays the regulated grid company for carrying the power: ¥9 per kWh here. Every retailer pays the same rate in an area.',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 2, null, 'r1'); }, wait: 4200 },
        { line: [8, 9], say: 'Some money only passes through: the <b>renewable surcharge</b> goes to the national support scheme, and the <b>capacity contribution</b> pays for enough plants to be ready years ahead.',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 4, null, 'r2 r3'); }, wait: 4400 },
        { line: [10, 11], say: 'Then the retailer\'s own costs: <b>imbalance</b> charges when its forecast misses, plus billing, the call centre and winning new customers.',
          run: function (a) { st(a, top3 + ' grid price ptag leg', 'w0 w1', 6, null, 'r4 r5'); }, wait: 4200 },
        { line: [12], say: 'What is left is the <b>margin</b>: ¥2 per kWh, about 6% of the price. On 5,000 MWh a month that is <b>¥10M</b>. Real, but thin.',
          run: function (a) { st(a, top3 + ' grid price ptag leg bm sum', 'w0 w1', 7, null, 'rm'); a.flash(p + 'sum'); }, wait: 4200 },
        { line: [14, 15, 16], say: 'Now a cold month pushes wholesale to <b>¥18</b>. The menu price cannot change overnight, so the costs rise above the price line and the margin becomes a <b>¥10M loss</b>.',
          run: function (a) { st(a, top3 + ' grid price ptag leg bm sum spk', 'w0 w1', 7, SPIKE, 'r0 rm'); a.flash(p + 'spk'); }, wait: 4800 },
        { line: [18, 19], say: 'That is the whole business in one picture: a fixed price, a moving cost and a thin spread. Every later lesson is about protecting that spread.',
          run: function (a) { st(a, top3 + ' grid price ptag leg bm sum spk moral', 'w0 w1', 7, SPIKE, 'r0 rm'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. 48 products a day ======================= */
  (function () {
    var p = P + 'c2-', ids = mk(p);
    /* Hoshizora's demand (MWh per 30-min slot) and the JEPX price (¥/kWh) at the start of each hour; the
       half-hour slot in between is the average of its neighbours (rounded to 0.1). A cold weekday. */
    var HD = [3.5, 3.2, 3.0, 2.9, 2.9, 3.2, 3.8, 4.6, 4.9, 4.5, 4.1, 3.8, 3.7, 3.6, 3.6, 3.8, 4.2, 5.0, 5.6, 5.7, 5.5, 5.0, 4.5, 3.9];
    var HP = [9, 8.5, 8, 8, 8, 8.5, 11, 15, 16, 13, 10, 8, 7, 6.5, 7, 9, 13, 19, 24, 22, 17, 14, 12, 10];
    var r1 = function (x) { return Math.round(x * 10) / 10; };
    var ex = function (a) { var o = []; a.forEach(function (v, h) { o.push(v); o.push(r1((v + a[(h + 1) % 24]) / 2)); }); return o; };
    var D = ex(HD), Q = ex(HP);
    var E = r1(D.reduce(function (s, v) { return s + v; }, 0));
    var C = Math.round(D.reduce(function (s, v, i) { return s + v * 1000 * Q[i]; }, 0));
    var WAVG = r1(C / (E * 1000)), SAVG = r1(Q.reduce(function (s, v) { return s + v; }, 0) / 48);
    var PK = 36, CH = 26;                                        /* slot index: 18:00–18:30 and 13:00–13:30 */
    var PKC = Math.round(D[PK] * 1000 * Q[PK]), CHC = Math.round(D[CH] * 1000 * Q[CH]);
    var METERS = 20000;
    if (D.length !== 48 || E !== 197.5 || C !== 2500970 || WAVG !== 12.7 || SAVG !== 11.8 || D[PK] !== 5.6 || Q[PK] !== 24 ||
      PKC !== 134400 || D[CH] !== 3.6 || Q[CH] !== 6.5 || CHC !== 23400 || METERS * 48 !== 960000) throw new Error('em-slots: data');

    var X0 = 60, SW = 10, BASE = 330, KD = 30, KP = 7;
    var BARS = D.map(function (v, i) { return p + 'q' + i; });
    var cx = function (i) { return X0 + SW * i + 4; };
    var pts = Q.map(function (v, i) { return cx(i) + ' ' + (BASE - KP * v); }).join(' L ');
    var ALL = ids('s1 s48 mid lgd lgp bars axl pk ch tot mtr dpk dch moral');
    var html = svg(
      tf('<path id="{0}axes" class="{1}axis" d="M 56 136 L 56 330 L 544 330"></path>', p, P));
    html += chip(p + 's1', 30, 24, 186, 'Slot 1 · 00:00–00:30', 'blue');
    html += chip(p + 'mid', 222, 24, 126, '48 slots a day', 'gray');
    html += chip(p + 's48', 354, 24, 186, 'Slot 48 · 23:30–24:00', 'blue');
    html += chip(p + 'lgd', 40, 72, 236, 'Bars: MWh bought per slot', 'blue');
    html += chip(p + 'lgp', 288, 72, 252, 'Line: JEPX price (¥/kWh)', 'red');
    html += I(p + 'bars', X0, 136, D.map(function (v, i) {
      return tf('<i id="{0}" class="{1}blk {2}bar" style="left:{3}px;top:{4}px;height:{5}px;width:8px"></i>', BARS[i], P, p, SW * i, 194 - Math.round(KD * v), Math.round(KD * v));
    }).join(''), { w: 480, h: 194, cls: p + 'bars hidden' });
    html += tf('<svg class="wires" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true" style="z-index:3"><path id="{0}pl" class="{1}pline {1}sp" d="M {2}"></path></svg>', p, P, pts);
    html += I(p + 'axl', 40, 336, [0, 6, 12, 18, 24].map(function (h, k) {
      return tf('<span class="{0}lbl" style="position:absolute;left:{1}px">{2}:00</span>', P, 120 * k, (h < 10 ? '0' : '') + h);
    }).join(''), { w: 520, cls: 'hidden' });
    html += I(p + 'dpk', cx(PK) - 5, BASE - KP * Q[PK] - 5, '', { cls: p + 'dot red hidden' });
    html += I(p + 'dch', cx(CH) - 5, BASE - KP * Q[CH] - 5, '', { cls: p + 'dot green hidden' });
    html += box(p + 'pk', 560, 20, 220, hd('Slot 37 · 18:00–18:30') + field('Avg load', fmt(D[PK] * 2000) + ' kW') +
      field('Energy', D[PK] + ' MWh') + tf('<div class="field" id="{0}pkc"><i>× ¥{1}</i><b>¥{2}</b></div>', p, Q[PK], fmt(PKC)), 'amber');
    html += box(p + 'ch', 560, 154, 220, hd('Slot 27 · 13:00–13:30') + field('Energy', D[CH] + ' MWh') +
      field('× ¥' + Q[CH], '¥' + fmt(CHC)), 'green');
    html += box(p + 'tot', 560, 258, 220, hd('The whole day') + field('Energy', E + ' MWh') + field('Cost', '¥' + fmt(C)) +
      field('Paid per kWh', '¥' + WAVG) + field('Plain average', '¥' + SAVG), 'purple');
    html += chip(p + 'mtr', 40, 362, 500, fmt(METERS) + ' smart meters × 48 readings = ' + fmt(METERS * 48) + ' values a day', 'gray');
    html += moral(p + 'moral', 'Power is traded as 48 products a day, not one.');

    var st = function (a, on, hl) {
      paint(a, ALL, ids(on));
      mark(a, [p + 'pl'], lst(on).indexOf('lgp') >= 0 ? [p + 'pl'] : [], P + 'on');
      mark(a, [BARS[PK]], hl === 'pk' || hl === 'both' ? [BARS[PK]] : [], P + 'hl');
      mark(a, [BARS[CH]], hl === 'ch' || hl === 'both' ? [BARS[CH]] : [], P + 'cheap');
    };
    var base = 's1 s48 mid axl';

    S.push({
      level: 'core', id: 'em-slots', title: 'Thirty-Minute Slots: 48 Products a Day', pillar: 'Market basics', file: 'thirty-minute-slots.md',
      tag: 'In Japan\'s market a day is cut into <b>48 slots of 30 minutes</b>. Each slot is bought, priced, metered and settled on its own.',
      code: [
        '# 48 slots a day',
        'Slot 1 = 00:00–00:30 … slot 48 = 23:30–24:00',
        'Hoshizora buys, plans and settles each slot',
        '  on its own (a cold weekday, example data)',
        '',
        '# kW and kWh in one slot',
        'Energy (kWh) = average kW × 0.5 h',
        'JEPX gives every slot its own price',
        '',
        'Slot 37: 5.6 MWh × ¥24 = ¥134,400',
        '  (avg load 11,200 kW for half an hour)',
        'Slot 27: 3.6 MWh × ¥6.5 = ¥23,400',
        '',
        '# The whole day',
        '197.5 MWh, cost ¥2,500,970',
        'Paid ¥12.7 per kWh; plain average price ¥11.8',
        'Demand peaks when prices peak',
        '',
        '# Metering',
        '20,000 meters × 48 = 960,000 readings a day',
        'Takeaway: 48 products a day, not one'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'The market does not sell "a day of power". It sells <b>48 slots</b> of 30 minutes each: slot 1 starts at midnight, slot 48 ends at the next midnight.',
          run: function (a) { st(a, base); a.flash(p + 'mid'); }, wait: 4000 },
        { line: [2, 3], say: 'Here is how much energy Hoshizora must buy in each slot on a cold weekday. Each bar is a separate purchase.',
          run: function (a) { st(a, base + ' lgd bars'); }, wait: 3600 },
        { line: [5, 6, 10], say: 'kW is the rate, kWh the amount. In slot 37 the homes draw <b>11,200 kW</b> on average for half an hour: 11,200 × 0.5 = <b>5,600 kWh</b>, or 5.6 MWh.',
          run: function (a) { st(a, base + ' lgd bars pk', 'pk'); a.flash(p + 'pk'); }, wait: 4400 },
        { line: [7], say: 'Every slot also has its own <b>JEPX price</b>. Cheap at night and at midday, highest in the winter evening.',
          run: function (a) { st(a, base + ' lgd lgp bars pk', 'pk'); }, wait: 3800 },
        { line: [9], say: 'The cost of a slot is energy × price. Slot 37 has big demand and the top price: 5.6 MWh × ¥24 = <b>¥134,400</b> for just 30 minutes.',
          run: function (a) { st(a, base + ' lgd lgp bars pk dpk', 'pk'); a.flash(p + 'pkc'); }, wait: 4200 },
        { line: [11], say: 'At 13:00 the price is ¥6.5. Slot 27 costs only <b>¥23,400</b>. Two slots on the same day, almost six times apart in cost.',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch dpk dch', 'both'); a.flash(p + 'ch'); }, wait: 4200 },
        { line: [13, 14, 15, 16], say: 'Add up all 48: 197.5 MWh for <b>¥2.5M</b>. Hoshizora paid <b>¥12.7</b> per kWh, more than the plain average price of ¥11.8, because its demand peaks when prices peak.',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch tot dpk dch', 'both'); a.flash(p + 'tot'); }, wait: 4800 },
        { line: [18, 19], say: 'Customers are measured the same way. Each <b>smart meter</b> records every 30 minutes, so 20,000 homes give 960,000 readings a day to settle slot by slot.',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch tot dpk dch mtr', 'both'); a.flash(p + 'mtr'); }, wait: 4400 },
        { line: [20], say: 'Forecasts, purchases, meters and bills all use the same 30-minute grid. Think in <b>slots</b>, not days.',
          run: function (a) { st(a, base + ' lgd lgp bars pk ch tot dpk dch mtr moral', 'both'); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Reading a retail bill ======================= */
  (function () {
    var p = P + 'c3-', ids = mk(p);
    var KWH = 260, AMP = 30;
    var T1 = 120, T2 = 300;                                     /* tier limits, kWh */
    var R = [30.00, 36.50, 40.00];                               /* example energy rates, ¥/kWh (tax included) */
    var BASIC = 900, FCA = 1.50, SUR = 3.50;
    var Q1 = Math.min(KWH, T1), Q2 = Math.max(0, Math.min(KWH, T2) - T1), Q3 = Math.max(0, KWH - T2);
    /* [key, label, calc, yen, who decides, tone] */
    var ROWS = [
      ['bas', 'Basic charge', AMP + ' A contract', BASIC, 'Retailer\'s menu', 'green'],
      ['t1', 'Energy charge, tier 1', Q1 + ' kWh × ¥' + R[0].toFixed(2), Math.round(Q1 * R[0]), 'Retailer\'s menu', 'green'],
      ['t2', 'Energy charge, tier 2', Q2 + ' kWh × ¥' + R[1].toFixed(2), Math.round(Q2 * R[1]), 'Retailer\'s menu', 'green'],
      ['fca', 'Fuel cost adjustment', KWH + ' kWh × +¥' + FCA.toFixed(2), Math.round(KWH * FCA), 'Formula: fuel import prices', 'amber'],
      ['sur', 'Renewable surcharge', KWH + ' kWh × ¥' + SUR.toFixed(2), Math.round(KWH * SUR), 'Same rate nationwide, set yearly', 'purple']
    ];
    var TOTAL = ROWS.reduce(function (s, r) { return s + r[3]; }, 0);
    var PER = Math.round(10 * TOTAL / KWH) / 10;
    if (Q3 !== 0 || ROWS.map(function (r) { return r[3]; }).join() !== '900,3600,5110,390,910' || TOTAL !== 10910 || PER !== 42) throw new Error('em-bill: data');

    var RY = function (k) { return 24 + 54 * k; };
    var RI = ROWS.map(function (r) { return p + 'r' + r[0]; }), WI = ROWS.map(function (r) { return p + 'w' + r[0]; });
    var ALL = ids('mtr tot moral').concat(RI, WI);
    var html = box(p + 'mtr', 20, 24, 170, hd('Smart meter') + tf('<div class="{0}meter">{1} kWh</div>', p, KWH) +
      '<small>This month · ' + AMP + ' A contract</small>' +
      tf('<span class="{0}hbar blue" style="--c:var(--blue)"><i style="--v:{1}"></i></span>', P, Math.round(100 * KWH / 350)) +
      '<small>Tier 1 to 120 kWh · tier 2 to 300 · tier 3 above</small>', 'blue');
    ROWS.forEach(function (r, k) {
      html += I(RI[k], 210, RY(k), tf('<div class="{0}row" style="margin:0">', P) + '<b>' + r[1] + '</b>' +
        tf('<span>¥{0}</span></div>', fmt(r[3])) + '<small>' + r[2] + '</small>', { w: 340, cls: 'card ' + r[5] + ' ' + P + 'box ' + p + 'bill hidden' });
      html += chip(WI[k], 570, RY(k) + 10, 210, r[4], r[5]);
    });
    html += I(p + 'tot', 210, RY(5), tf('<div class="{0}row" style="margin:0">', P) + '<b>Total this month</b>' +
      tf('<span>¥{0}</span></div>', fmt(TOTAL)) + '<small>¥' + PER.toFixed(1) + ' per kWh on average</small>', { w: 340, cls: 'card gray ' + P + 'box ' + p + 'bill hidden' });
    html += moral(p + 'moral', 'Only part of the bill is the retailer\'s own price.');

    var upto = function (k) { return RI.slice(0, k).concat(WI.slice(0, k)); };
    var st = function (a, k, more, hl, dim) {
      paint(a, ALL, [p + 'mtr'].concat(upto(k), ids(more || '')));
      mark(a, RI, ids(hl || ''), P + 'hl');
      mark(a, RI.concat(WI), dim ? RI.slice(3).concat(WI.slice(3)) : [], P + 'dim');
    };

    S.push({
      level: 'core', id: 'em-bill', title: 'Reading a Retail Electricity Bill', pillar: 'Tariffs', file: 'retail-bill.md',
      tag: 'A Japanese household bill has four parts: a <b>basic charge</b>, a tiered <b>energy charge</b>, the <b>fuel cost adjustment</b> and the <b>renewable surcharge</b>.',
      code: [
        '# A household bill (example prices, tax included)',
        'Usage this month: 260 kWh · contract 30 A',
        '',
        '# Basic charge (基本料金)',
        '30 A contract: ¥900, even at 0 kWh',
        '',
        '# Energy charge (電力量料金), three tiers',
        'Tier 1, up to 120 kWh: 120 × ¥30.00 = ¥3,600',
        'Tier 2, 120–300 kWh: 140 × ¥36.50 = ¥5,110',
        'Tier 3, over 300 kWh: ¥40.00 (not reached)',
        '',
        '# Fuel cost adjustment (燃料費調整額)',
        '260 × +¥1.50 = ¥390 (can be minus)',
        '',
        '# Renewable surcharge (再エネ賦課金)',
        '260 × ¥3.50 = ¥910',
        '',
        'Total ¥10,910 · about ¥42 per kWh',
        'Takeaway: only part of the bill is the retailer\'s own price'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Start at the meter: this home used <b>260 kWh</b> this month on a 30 A contract. Every line of the bill is built from these two facts.',
          run: function (a) { st(a, 0); a.flash(p + 'mtr'); }, wait: 3800 },
        { line: [3, 4], say: 'The <b>basic charge</b> depends on the contract size (here 30 amperes), not on use. It is due even in a month with zero kWh.',
          run: function (a) { st(a, 1, '', 'rbas'); }, wait: 4000 },
        { line: [6, 7], say: 'The <b>energy charge</b> grows with every kWh. The first 120 kWh cost the lowest rate, ¥30: a basic amount of living stays cheaper.',
          run: function (a) { st(a, 2, '', 'rt1'); }, wait: 4000 },
        { line: [8, 9], say: 'The next 140 kWh fall in <b>tier 2</b> at ¥36.50. Above 300 kWh a third, higher rate would apply. The tiers reward saving.',
          run: function (a) { st(a, 3, '', 'rt2'); }, wait: 4000 },
        { line: [11, 12], say: 'The <b>fuel cost adjustment</b> follows the average import price of fuels like LNG and coal from a few months earlier. Here +¥1.50 per kWh; when fuel is cheap it turns minus.',
          run: function (a) { st(a, 4, '', 'rfca'); }, wait: 4600 },
        { line: [14, 15], say: 'The <b>renewable surcharge</b> funds the support scheme for renewables. The government sets one rate per kWh for all of Japan each year; every retailer charges it.',
          run: function (a) { st(a, 5, '', 'rsur'); }, wait: 4600 },
        { line: [17], say: 'Total: <b>¥10,910</b>, about ¥42 per kWh. The same 260 kWh would cost more in a high-fuel month even if no menu price changed.',
          run: function (a) { st(a, 5, 'tot'); a.flash(p + 'tot'); }, wait: 4000 },
        { line: [3, 6], say: 'Where can a retailer compete? Only on its <b>menu</b>: the basic charge and the energy rates (and service). The other two lines come from a formula and a national rate.',
          run: function (a) { st(a, 5, 'tot', 'rbas rt1 rt2', true); }, wait: 4600 },
        { line: [18], say: 'So when you compare offers, compare the parts a retailer controls, and check how its fuel adjustment works.',
          run: function (a) { st(a, 5, 'tot moral', 'rbas rt1 rt2', true); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-money': {
      facts: [['Wholesale', 'Power sold in bulk by generators and traders, on JEPX or in bilateral contracts'],
        ['Retail', 'Power sold to end users under a supply contract and a tariff (menu)'],
        ['Wheeling charge (託送料金)', 'Regulated fee a retailer pays the grid company to deliver power to its customers'],
        ['Pass-through cost', 'A cost the retailer collects and hands on, such as the renewable surcharge'],
        ['Spread', 'Retail price minus all costs per kWh: the retailer\'s margin']],
      pitfalls: ['Reading revenue as profit: most of each yen leaves the retailer again within weeks.',
        'Pricing a fixed tariff on today\'s wholesale price, with no buffer for a cold month.',
        'Forgetting that own costs (billing, call centre, sales) are paid per customer, not per kWh.'],
      uses: ['A new retailer builds a per-kWh cost stack before launching a menu.',
        'Finance teams track margin per kWh by month and by customer segment.',
        'Risk teams stress-test the stack with a high wholesale price.'],
      interview: [{ q: 'Why are retail electricity margins so thin?', a: 'Most of the price is energy, wheeling and pass-through charges the retailer cannot change. It competes only on a small slice, and wholesale prices move while the tariff stays fixed.' },
        { q: 'What does a retailer without power plants actually own?', a: 'Customers, contracts, forecasting and trading skills, and the billing and service systems. The power comes from the market and the wires belong to the grid company.' }]
    },
    'em-slots': {
      facts: [['Slot (コマ)', 'A 30-minute period; a day has 48 of them'],
        ['kW vs kWh', 'kW is the rate of use; kWh = average kW × hours. In one slot, kWh = kW × 0.5'],
        ['Volume-weighted price', 'Total cost ÷ total kWh: what a retailer really paid per kWh'],
        ['30-minute meter value', 'A smart meter\'s reading for one slot, the basis of settlement']],
      pitfalls: ['Using the plain average market price as the cost of supply: demand-weighted cost is usually higher.',
        'Mixing up kW and kWh when converting a load to the energy of a slot.',
        'Forecasting a daily total and splitting it evenly into 48 slots.'],
      uses: ['Procurement teams buy power slot by slot for the next day.',
        'Pricing teams compare a customer\'s 30-minute profile with slot prices to judge if a menu is profitable.',
        'Settlement compares planned and metered energy for every slot.'],
      interview: [{ q: 'Why can two customers with the same monthly kWh cost a retailer different amounts?', a: 'Because cost is set per 30-minute slot. A customer who uses most power in expensive evening slots costs more than one who uses it at night or midday.' }]
    },
    'em-bill': {
      facts: [['Basic charge (基本料金)', 'Fixed monthly fee set by contract size (amperes or kVA, depending on the area and plan)'],
        ['Energy charge (電力量料金)', 'Price per kWh; regulated household tariffs use three rising tiers'],
        ['Fuel cost adjustment (燃料費調整額)', 'Per-kWh plus or minus that follows past average fuel import prices'],
        ['Renewable surcharge (再エネ賦課金)', 'Per-kWh charge funding renewables support; one national rate, set each fiscal year'],
        ['Meter reading date (検針日)', 'The day the billing month for a customer starts and ends']],
      pitfalls: ['Comparing plans only on the energy rate and ignoring the basic charge for small users.',
        'Assuming the fuel cost adjustment works the same way in every retailer\'s free-market plan.',
        'Treating the renewable surcharge as retailer revenue.'],
      uses: ['Billing systems compute each line from metered kWh and the tariff tables.',
        'Customer service explains a bill increase that came from the fuel adjustment, not a price change.',
        'Comparison sites rank plans on a full bill for typical usage levels.'],
      interview: [{ q: 'A customer\'s bill went up but the retailer changed no prices. Why might that be?', a: 'Higher use, a higher tier, a rise in the fuel cost adjustment after fuel prices went up, or a new yearly renewable surcharge rate.' }]
    }
  });
})();
