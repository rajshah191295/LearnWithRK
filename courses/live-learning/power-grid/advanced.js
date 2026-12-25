/* Power Grid & Transmission track: Advanced lessons (level 'adv'):
 * smart meters and demand response, outages (N-1, cascades, FLISR, black start), renewables, forecasting and AI.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; Japan facts are stated as of the mid-2020s.
 * Every class and id starts with tpowergrid- (shared kit in core.css, lesson styles in advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowergrid-';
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
  var S = [];

  /* ======================= 7. Smart meters and demand response ======================= */
  (function () {
    var p = P + 'a1-', ids = mk(p);
    /* Kawana Foods (a factory), kW in each 30-minute slot from 16:00; the DR event covers slots 2-5 (17:00-19:00) */
    var BASE = [700, 720, 800, 820, 840, 830, 760, 720];
    var ACT = [700, 720, 580, 600, 620, 610, 760, 720];
    var EVS = [2, 3, 4, 5], COMMIT = 200, PRICE = 40;
    var CUT = EVS.map(function (k) { return BASE[k] - ACT[k]; });
    var AVG = CUT.reduce(function (s, v) { return s + v; }, 0) / CUT.length;
    var KWH = CUT.reduce(function (s, v) { return s + v * 0.5; }, 0);
    var PCT = Math.round(100 * AVG / COMMIT), PAY = KWH * PRICE;
    if (CUT.join() !== '220,220,220,220' || AVG !== 220 || KWH !== 440 || PCT !== 110 || PAY !== 17600) throw new Error('demand-response: data');

    var SX = function (k) { return 74 + 56 * k; }, BW = 40, BY = 330, KY = 0.22;
    var U = ids('u0 u1 u2 u3 u4 u5 u6 u7'), O = ids('o2 o3 o4 o5'), DL = ids('d2 d3 d4 d5'), TL = ids('t0 t1 t2 t3');
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 110 L 62 330 L 530 330"></path>', p, P) +
      wire(p + 'ra', 'M 262 200 L 536 63', { cls: P + 'wg' }) + wire(p + 'rb', 'M 262 212 L 536 123', { cls: P + 'wb' }) + wire(p + 'rc', 'M 262 224 L 536 183', { cls: P + 'wp' }));
    html += I(p + 'ev', SX(2) - 8, 80, '<span>DR event 17:00–19:00</span>', { w: 56 * 4, h: 250, cls: p + 'ev hidden' });
    BASE.forEach(function (v, k) {
      html += I(U[k], SX(k), BY - v * KY, '', { w: BW, h: v * KY, cls: P + 'blk blue hidden', style: 'background:color-mix(in srgb, var(--c) 60%, transparent)' });
    });
    EVS.forEach(function (k, j) {
      html += I(O[j], SX(k) - 2, BY - BASE[k] * KY - 2, '', { w: BW + 4, h: BASE[k] * KY + 2, cls: p + 'base hidden' });
      html += I(DL[j], SX(k) - 8, BY - BASE[k] * KY - 22, '−' + CUT[j], { w: BW + 16, cls: P + 'lbl ' + p + 'cut hidden', style: 'text-align:center' });
    });
    [0, 2, 4, 6].forEach(function (k, j) { html += I(TL[j], SX(k) - 10, 336, (16 + k / 2) + ':00', { w: 60, cls: P + 'lbl hidden' }); });
    html += I(p + 'yl', 66, 356, 'kW per 30-minute slot', { cls: P + 'lbl hidden' });
    html += box(p + 'old', 40, 40, 220, hd('Old meter') + '<small>Read by a person once a month</small>' + field('Last month', '412,000 kWh'), 'gray');
    html += box(p + 'new', 40, 170, 220, hd('Smart meter') + '<small>Every 30 minutes, sent automatically: 48 values a day</small>' +
      tf('<div class="{0}a1-spark">', P) + BASE.map(function (v) { return tf('<i style="height:{0}px"></i>', Math.round(v / 25)); }).join('') + '</div>', 'green');
    html += chip(p + 'ca', 540, 50, 244, '<b>A route</b> → grid company (MDMS)', 'green');
    html += chip(p + 'cb', 540, 110, 244, '<b>B route</b> → customer\'s own EMS', 'blue');
    html += chip(p + 'cc', 540, 170, 244, '<b>C route</b> → third parties', 'purple');
    html += box(p + 'cust', 560, 30, 224, hd('Kawana Foods') + field('Aggregator', 'Hikari DR') + field('Commitment', '−' + COMMIT + ' kW') + field('Price (example)', '¥' + PRICE + '/kWh'), 'gray');
    html += box(p + 'set', 560, 186, 224, hd('Settlement') +
      tf('<div id="{0}s0">', p) + field('Cut per slot', AVG + ' kW') + '</div>' +
      tf('<div id="{0}s1">', p) + field('Energy cut', KWH + ' kWh') + '</div>' +
      tf('<div id="{0}s2">', p) + field('Delivered', PCT + '%') + '</div>' +
      tf('<div id="{0}s3">', p) + field('Payment', '¥' + fmt(PAY)) + '</div>', 'green');
    html += moral(p + 'moral', 'Measure it every 30 minutes, and "use less at the peak" becomes something you can pay for.');

    var CH = ['axes', 'yl', 't0', 't1', 't2', 't3'].concat(U.map(function (u, k) { return 'u' + k; }));
    var ALL = U.concat(O, DL, TL, ids('axes yl ev old new ca cb cc cust set s0 s1 s2 s3 moral'));
    var W = ids('ra rb rc');
    /* act: event slots show the actual (lower) use */
    var st = function (a, on, w, act) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w || ''));
      if (on.indexOf('axes') >= 0) a.add(p + 'axes', P + 'on'); else a.rm(p + 'axes', P + 'on');
      EVS.forEach(function (k) {
        var v = act ? ACT[k] : BASE[k];
        a.css(U[k], 'height', (v * KY) + 'px');
        a.move(U[k], SX(k), BY - v * KY);
        tone(a, U[k], act ? 'green' : 'blue');
      });
    };
    var OB = O.map(function (o, j) { return 'o' + EVS[j]; }), DB = DL.map(function (d, j) { return 'd' + EVS[j]; });

    S.push({
      level: 'adv', id: 'demand-response', title: 'Smart Meters and Demand Response', pillar: 'Smart grid', file: 'demand-response.md',
      tag: 'Smart meters measure every 30 minutes, so a customer who <b>uses less at the peak</b> can be measured against a baseline and paid for it.',
      code: [
        '# Smart meters',
        'Old meter: one reading a month · smart meter: every 30 min',
        'Japan data routes: A (grid company), B (customer EMS),',
        '  C (third parties, through the grid company)',
        '',
        '# Demand response (DR) at Kawana Foods',
        'Event 17:00–19:00: cut at least 200 kW (via Hikari DR)',
        'Baseline: what it would have used (similar past days)',
        'Actual: pre-cool freezers, pause one line',
        'Cut = baseline − actual = 220 kW per slot',
        'Energy cut = 220 kW × 2 h = 440 kWh',
        '',
        '# Settlement (example price ¥40/kWh)',
        'Delivered 110% of the commitment → ¥17,600',
        '',
        'Takeaway: measured every 30 min, a cut at the peak can be paid for'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'An old meter is read by a person once a month: one number. A <b>smart meter</b> records every 30 minutes and sends it automatically, 48 values a day.',
          run: function (a) { st(a, ['old', 'new'], ''); a.flash(p + 'new'); }, wait: 4000 },
        { line: [2, 3], say: 'In Japan the data travels three ways: the <b>A route</b> to the grid company, the <b>B route</b> to the customer\'s own energy system, and the <b>C route</b> to third parties.',
          run: function (a) { st(a, ['old', 'new', 'ca', 'cb', 'cc'], 'ra rb rc'); }, wait: 4400 },
        { line: [5], say: 'Here is Kawana Foods, a factory, on a normal afternoon: about <b>800 kW</b> in the early evening, just when the grid peaks.',
          run: function (a) { st(a, CH.concat(['cust']), ''); }, wait: 3800 },
        { line: [6], say: 'The day before, aggregator Hikari DR calls a <b>DR event</b>: cut at least 200 kW from 17:00 to 19:00.',
          run: function (a) { st(a, CH.concat(['cust', 'ev']), ''); a.flash(p + 'ev'); }, wait: 3800 },
        { line: [7], say: 'First the <b>baseline</b>: what the factory would have used without the event, estimated from similar recent days.',
          run: function (a) { st(a, CH.concat(['cust', 'ev']).concat(OB), ''); }, wait: 3800 },
        { line: [8], say: 'During the event the factory pre-cools its freezers and pauses one line. The smart meter records the <b>actual</b> use, slot by slot.',
          run: function (a) { st(a, CH.concat(['cust', 'ev']).concat(OB), '', true); }, wait: 4000 },
        { line: [9, 10], say: 'Cut = baseline − actual = <b>220 kW</b> in every slot. Over two hours that is <b>440 kWh</b> not used at the peak.',
          run: function (a) { st(a, CH.concat(['cust', 'ev', 'set', 's0', 's1']).concat(OB, DB), '', true); }, wait: 4000 },
        { line: [12, 13], say: 'Settlement: 220 kW against a 200 kW commitment is <b>110%</b>. At an example ¥40 per kWh, Kawana Foods earns <b>¥17,600</b>.',
          run: function (a) { st(a, CH.concat(['cust', 'ev', 'set', 's0', 's1', 's2', 's3']).concat(OB, DB), '', true); a.flash(p + 'set'); }, wait: 4200 },
        { line: [15], say: 'Measured every 30 minutes, "use less at the peak" becomes something you can pay for. The hard part is a fair baseline that cannot be gamed.',
          run: function (a) { st(a, CH.concat(['cust', 'ev', 'set', 's0', 's1', 's2', 's3', 'moral']).concat(OB, DB), '', true); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 8. Outages, N-1 and restoration ======================= */
  (function () {
    var p = P + 'a2-', ids = mk(p);
    var LOAD = 900, RATE = 600;
    var two = LOAD / 2, oneLeft = LOAD, three = LOAD / 3, afterThree = LOAD / 2;
    var pct = function (mw) { return Math.round(100 * mw / RATE); };
    /* feeder sections: customers in each; the fault is in section 2 */
    var SEC = [1200, 900, 700, 600], FAULT = 2;
    var OUT = SEC.reduce(function (s, v) { return s + v; }, 0);
    var BACK_UP = SEC[0] + SEC[1], BACK_TIE = SEC[3], LEFT = OUT - BACK_UP - BACK_TIE;
    if (two !== 450 || pct(two) !== 75 || pct(oneLeft) !== 150 || three !== 300 || afterThree !== 450 || OUT !== 3400 || BACK_UP !== 2100 || BACK_TIE !== 600 || LEFT !== 700 || SEC[FAULT] !== LEFT) throw new Error('outages: data');

    var LY = [78, 118, 158], LN = ['A', 'B', 'C'];
    var L = ids('l0 l1 l2'), F = ids('f0 f1 f2');
    var SX = function (k) { return 150 + 132 * k; }, SW = 108;
    var SECS = ids('c0 c1 c2 c3'), SWS = ids('k0 k1 k2 k3 tie');
    var html = svg(L.map(function (id, k) { return wire(id, 'M 172 ' + LY[k] + ' L 606 ' + LY[k], { cls: P + 'wg ' + P + 'thick', marker: 'none' }); }).join('') +
      wire(p + 'feed', 'M 112 312 L 676 312', { cls: P + 'wm ' + P + 'thick', marker: 'none' }));
    html += box(p + 'grid', 30, 50, 140, hd('Grid') + '<small>power from the bulk system</small>', 'purple');
    html += box(p + 'city', 610, 50, 174, hd('City') + field('Load', LOAD + ' MW') + tf('<div id="{0}cst" class="{1}txt"></div>', p, P), 'green');
    L.forEach(function (id, k) { html += I(F[k], 290, LY[k] - 14, '', { w: 200, cls: P + 'chip green hidden' }); });
    html += box(p + 'n1', 30, 196, 360, hd('N-1 check') + tf('<div id="{0}n1t" class="{1}txt"></div>', p, P), 'amber');
    html += I(p + 'bolt', 230, LY[0] - 44, '⚡', { cls: p + 'bolt hidden' });
    html += box(p + 'hok', 30, 40, 754, hd('When a whole area goes dark') +
      '<small>Restoration starts from <b>black-start</b> plants (often hydro) that can start without outside power, then rebuilds the grid island by island. In September 2018, after a large earthquake, the whole Hokkaido area went dark; most customers had power back within about two days.</small>', 'red');
    /* distribution feeder */
    html += box(p + 'sub', 20, 284, 92, hd('Substation') + '<small>breaker</small>', 'purple');
    SEC.forEach(function (c, k) {
      html += box(SECS[k], SX(k), 290, SW, tf('<b>{0}</b>', fmt(c)) + '<small>customers</small>', 'green', p + 'sec');
    });
    [130, SX(1) - 14, SX(2) - 14, SX(3) - 14].forEach(function (x, k) { html += I(SWS[k], x - 7, 305, '', { w: 14, h: 14, cls: p + 'sw green hidden' }); });
    html += I(SWS[4], SX(3) + SW + 12, 305, '', { w: 14, h: 14, cls: p + 'sw gray hidden' });
    html += box(p + 'nb', 690, 290, 94, hd('Next feeder') + '<small>tie switch</small>', 'blue');
    html += I(p + 'out', 20, 248, '', { w: 300, cls: P + 'chip red hidden' });
    html += moral(p + 'moral', 'Plan for N-1, isolate fast, restore in sections.');

    var ALL = F.concat(SECS, SWS, ids('grid city n1 bolt hok sub nb out moral'));
    var LT = function (k) { return 'Line ' + LN[k]; };
    /* lines: array of MW per line (null = not built, -1 = tripped) */
    var lines = function (a, mw, cityState) {
      var on = [];
      mw.forEach(function (v, k) {
        if (v === null) { a.rm(L[k], 'drawn'); return; }
        a.draw(L[k]); on.push(F[k]);
        a.rm(L[k], P + 'wg ' + P + 'wa ' + P + 'wr ' + P + 'wm ' + P + 'dash');
        if (v < 0) { a.add(L[k], P + 'wm ' + P + 'dash'); a.text(F[k], tf('{0}: <b>tripped</b>', LT(k))); tone(a, F[k], 'gray'); return; }
        var c = pct(v) > 100 ? 'r' : pct(v) > 80 ? 'a' : 'g';
        a.add(L[k], P + 'w' + c);
        a.text(F[k], tf('{0}: <b>{1} / {2} MW</b>', LT(k), v, RATE));
        tone(a, F[k], c === 'r' ? 'red' : c === 'a' ? 'amber' : 'green');
      });
      tone(a, p + 'city', cityState === 'dark' ? 'red' : 'green');
      a.text(p + 'cst', cityState === 'dark' ? '<b>Blackout</b>' : 'Supplied');
      return on;
    };
    /* feeder state: 'ok' | 'fault' | 'fixed' */
    var feeder = function (a, s) {
      SEC.forEach(function (c, k) {
        var dark = s === 'fault' || (s === 'fixed' && k === FAULT);
        tone(a, SECS[k], dark ? 'red' : k === FAULT + 1 && s === 'fixed' ? 'blue' : 'green');
      });
      tone(a, SWS[0], s === 'fault' ? 'red' : 'green');
      tone(a, SWS[1], 'green');
      tone(a, SWS[2], s === 'fixed' ? 'red' : 'green');
      tone(a, SWS[3], s === 'fixed' ? 'red' : 'green');
      tone(a, SWS[4], s === 'fixed' ? 'green' : 'gray');
      a.text(p + 'out', s === 'fault' ? tf('Customers out: <b>{0}</b>', fmt(OUT)) : tf('Customers out: {0} → <b>{1}</b>', fmt(OUT), fmt(LEFT)));
    };
    var T = ['grid', 'city'];
    var D = ['sub', 'nb', 'c0', 'c1', 'c2', 'c3', 'k0', 'k1', 'k2', 'k3', 'tie'];
    var st = function (a, on, mw, city, n1, fs) {
      var f = mw ? lines(a, mw, city) : [];
      if (!mw) L.forEach(function (id) { a.rm(id, 'drawn'); });
      paint(a, ALL, ids(on).concat(f));
      if (n1) a.text(p + 'n1t', n1);
      if (fs) { feeder(a, fs); a.draw(p + 'feed'); } else a.rm(p + 'feed', 'drawn');
    };
    var N1BAD = tf('If line A trips, line B must carry <b>{0} MW</b> = {1}% of its rating. ✗ Not N-1 secure.', oneLeft, pct(oneLeft));
    var N1OK = tf('Three lines carry {0} MW each. If one trips, the other two carry <b>{1} MW</b> each = {2}%. ✓ N-1 secure.', three, afterThree, pct(afterThree));

    S.push({
      level: 'adv', id: 'outages', title: 'Outages, N-1 and Restoration', pillar: 'Reliability', file: 'outages.md',
      tag: 'Grids are planned to survive the loss of <b>any one element</b> (N-1). When something still fails, protection isolates it and the network is restored in sections.',
      code: [
        '# Transmission: the N-1 rule',
        'City load 900 MW · each line rated 600 MW',
        'Two lines: 450 MW each (75%)',
        'N-1 check: lose one line → 900 MW on the other = 150%',
        '→ not N-1 secure',
        'Lightning trips line A → line B overloaded',
        'Line B trips too → blackout (a cascade)',
        '',
        '# Fix',
        'Three lines: 300 MW each; lose one → 450 MW (75%) ✓',
        '',
        '# Distribution: FLISR',
        'Fault in section 3 → breaker opens → 3,400 customers out',
        'Isolate the faulty section, close the breaker and the tie',
        '→ only 700 customers wait for the repair',
        '',
        '# Whole-area blackout',
        'Restart from black-start plants, island by island',
        '(Hokkaido, September 2018)',
        'Takeaway: plan for N-1, isolate fast, restore in sections'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'A city needs <b>900 MW</b>, fed by two lines rated <b>600 MW</b> each. Each carries 450 MW, 75% of its rating. It looks fine.',
          run: function (a) { st(a, T, [two, two, null], 'ok'); }, wait: 3800 },
        { line: [3, 4], say: 'The <b>N-1 rule</b> asks: if any one element fails, does everything stay within limits? Here, losing one line puts 900 MW on the other. Not secure.',
          run: function (a) { st(a, T.concat(['n1']), [two, two, null], 'ok', N1BAD); a.flash(p + 'n1'); }, wait: 4400 },
        { line: [5], say: 'Lightning strikes line A. Protection relays clear the fault in a fraction of a second, and line B now carries all 900 MW: <b>150%</b> of its rating.',
          run: function (a) { st(a, T.concat(['n1', 'bolt']), [-1, oneLeft, null], 'ok', N1BAD); }, wait: 4200 },
        { line: [6], say: 'Overload protection trips line B as well, and the city goes dark. One failure triggered the next: a <b>cascade</b>.',
          run: function (a) { st(a, T.concat(['n1']), [-1, -1, null], 'dark', N1BAD); a.flash(p + 'city'); }, wait: 3800 },
        { line: [8, 9], say: 'The fix: build a third line, or limit the flow. With three lines at 300 MW each, losing any one leaves 450 MW per line. <b>N-1 secure</b>.',
          run: function (a) { st(a, T.concat(['n1']), [three, three, three], 'ok', N1OK); a.flash(p + 'n1'); }, wait: 4200 },
        { line: [11, 12], say: 'Down on a distribution feeder, a tree touches the line in section 3. The substation breaker opens and all four sections, <b>3,400 customers</b>, lose power.',
          run: function (a) { st(a, D.concat(['out']), null, 'ok', null, 'fault'); a.flash(p + 'c2'); }, wait: 4200 },
        { line: [13, 14], say: '<b>FLISR</b> locates the fault, opens the switches on both sides, recloses the breaker and closes the tie to the next feeder. Only <b>700</b> customers wait for the crew.',
          run: function (a) { st(a, D.concat(['out']), null, 'ok', null, 'fixed'); a.flash(p + 'out'); }, wait: 4600 },
        { line: [16, 17, 18], say: 'When a whole area goes dark, restoration starts from <b>black-start</b> plants and rebuilds the grid island by island. Hokkaido went through this in September 2018.',
          run: function (a) { st(a, D.concat(['out', 'hok']), null, 'ok', null, 'fixed'); }, wait: 4600 },
        { line: [19], say: 'Plan for N-1, isolate fast, restore in sections. Reliability is designed in long before the storm arrives.',
          run: function (a) { st(a, D.concat(['out', 'hok', 'moral']), null, 'ok', null, 'fixed'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 9. Renewables, forecasting and AI ======================= */
  (function () {
    var p = P + 'a3-', ids = mk(p);
    /* a spring weekday in an area with a lot of solar, MW by hour */
    var DEM = [600, 580, 570, 565, 570, 600, 660, 720, 760, 780, 790, 795, 790, 795, 800, 810, 830, 880, 920, 900, 850, 780, 700, 640];
    var SOL = [0, 0, 0, 0, 0, 0, 20, 120, 280, 430, 540, 600, 620, 590, 500, 360, 190, 50, 0, 0, 0, 0, 0, 0];
    var NET = DEM.map(function (v, h) { return v - SOL[h]; });
    var MUST = 300, BAT = 100, BATE = 400;
    var CURT = NET.reduce(function (s, v) { return s + Math.max(0, MUST - v); }, 0);
    var SOAK = NET.reduce(function (s, v) { return s + Math.min(BAT, Math.max(0, MUST - v)); }, 0);
    var LOWN = Math.min.apply(null, NET), LOWH = NET.indexOf(LOWN);
    var RAMP = NET[18] - NET[15];
    var FH = [9, 10, 11, 12, 13, 14, 15], FC = [400, 520, 640, 680, 640, 520, 380];
    var ERR = FH.map(function (h, k) { return Math.abs(FC[k] - SOL[h]); });
    var MAE = Math.round(ERR.reduce(function (s, v) { return s + v; }, 0) / ERR.length);
    var BIG = Math.max.apply(null, ERR), BIGH = FH[ERR.indexOf(BIG)];
    if (LOWN !== 170 || LOWH !== 12 || CURT !== 380 || SOAK !== 345 || SOAK > BATE || CURT - SOAK !== 35 || RAMP !== 470 || MAE !== 34 || BIG !== 60 || BIGH !== 12 || Math.max.apply(null, SOL) !== 620) throw new Error('renewables-ai: data');

    var X = function (h) { return 70 + 19.5 * h; }, Y = function (v) { return 330 - 0.24 * v; };
    var line = function (arr) { return 'M ' + arr.map(function (v, h) { return X(h).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' L '); };
    var solArea = line(SOL) + ' L ' + X(23) + ' 330 L ' + X(0) + ' 330 Z';
    /* curtailment: between the must-run line and the net load where the net load is below it (hours 9-14) */
    var cut = [];
    for (var h = 9; h <= 14; h++) cut.push(X(h).toFixed(1) + ' ' + Y(Math.min(NET[h], MUST)).toFixed(1));
    var cutArea = 'M ' + cut.join(' L ') + ' L ' + X(14).toFixed(1) + ' ' + Y(MUST).toFixed(1) + ' L ' + X(9).toFixed(1) + ' ' + Y(MUST).toFixed(1) + ' Z';
    var fcLine = 'M ' + FH.map(function (h, k) { return X(h).toFixed(1) + ' ' + Y(FC[k]).toFixed(1); }).join(' L ');
    var SP = ids('sol cut');
    var W = ids('dem net must ramp fc');
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 90 L 62 330 L 530 330"></path>', p, P) +
      tf('<path id="{0}sol" class="{1}area {1}amber {1}sp" d="{2}"></path>', p, P, solArea) +
      tf('<path id="{0}cut" class="{1}area {1}redf {1}sp" d="{2}"></path>', p, P, cutArea) +
      wire(p + 'dem', line(DEM), { cls: P + 'wb ' + P + 'thick', marker: 'none' }) +
      wire(p + 'net', line(NET), { cls: P + 'wp ' + P + 'thick', marker: 'none' }) +
      wire(p + 'must', 'M 64 ' + Y(MUST) + ' L 528 ' + Y(MUST), { cls: P + 'wr ' + P + 'dash', marker: 'none' }) +
      wire(p + 'fc', fcLine, { cls: P + 'wa ' + P + 'dash', marker: 'none' }) +
      wire(p + 'ramp', 'M ' + (X(15) + 14) + ' ' + (Y(NET[15]) + 6).toFixed(1) + ' L ' + (X(18) + 10) + ' ' + (Y(NET[18]) + 22).toFixed(1), { cls: P + 'wr ' + P + 'thick' }));
    [0, 500, 1000].forEach(function (v, k) { html += I(p + 'y' + k, 14, Y(v) - 8, fmt(v), { w: 42, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    [0, 6, 12, 18].forEach(function (hh, k) { html += I(p + 'x' + k, X(hh) - 20, 336, (hh < 10 ? '0' : '') + hh + ':00', { w: 40, cls: P + 'lbl hidden', style: 'text-align:center' }); });
    html += I(p + 'ld', X(19) - 10, Y(DEM[19]) - 34, 'Demand', { cls: P + 'chip blue hidden' });
    html += I(p + 'ls', X(9) - 10, Y(SOL[11]) + 60, 'Solar', { cls: P + 'chip amber hidden' });
    html += I(p + 'ln', X(4) - 10, Y(NET[4]) + 18, 'Net load = demand − solar', { cls: P + 'chip purple hidden' });
    html += I(p + 'lm', X(19), Y(MUST) + 8, tf('Must-run {0} MW', MUST), { cls: P + 'chip red hidden' });
    html += I(p + 'lr', 395, 236, tf('+{0} MW in 3 h', RAMP), { cls: P + 'chip red hidden' });
    html += I(p + 'lf', X(5) - 20, Y(FC[3]) - 30, 'Day-ahead AI forecast', { cls: P + 'chip amber hidden' });
    var R = ids('r0 r1 r2 r3');
    html += box(p + 'st', 556, 30, 228, hd('The day in numbers') +
      tf('<div id="{0}">', R[0]) + field('Solar peak', Math.max.apply(null, SOL) + ' MW') + '</div>' +
      tf('<div id="{0}">', R[1]) + field('Net low', tf('{0} MW, {1}:00', LOWN, LOWH)) + '</div>' +
      tf('<div id="{0}">', R[2]) + field('Curtailed', CURT + ' MWh') + '</div>' +
      tf('<div id="{0}">', R[3]) + field('Evening ramp', '+' + RAMP + ' MW') + '</div>', 'gray');
    html += box(p + 'bat', 556, 196, 228, hd('Add a battery') + field('Size', BAT + ' MW / ' + BATE + ' MWh') + field('Soaks up', SOAK + ' MWh') + field('Still curtailed', (CURT - SOAK) + ' MWh') +
      '<small>…and gives it back in the evening ramp.</small>', 'green');
    html += box(p + 'ai', 556, 196, 228, hd('Solar forecast, 09–15') + field('Mean abs. error', MAE + ' MW') + field('Worst miss', tf('{0} MW at {1}:00', BIG, BIGH)) +
      '<small>Weather models + satellite cloud images + plant data. The error sets how much reserve to hold.</small>', 'amber');
    html += moral(p + 'moral', 'The sun is free; balancing it is the work.');

    var CH = ['axes', 'y0', 'y1', 'y2', 'x0', 'x1', 'x2', 'x3'];
    var ALL = ids(CH.concat(['ld', 'ls', 'ln', 'lm', 'lr', 'lf', 'st', 'bat', 'ai', 'moral'])).concat(R);
    var st = function (a, on, w, sp) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w));
      mark(a, SP, ids(sp || ''), P + 'on');
      if (on.indexOf('axes') >= 0) a.add(p + 'axes', P + 'on'); else a.rm(p + 'axes', P + 'on');
    };

    S.push({
      level: 'adv', id: 'renewables-ai', title: 'Renewables, Forecasting and AI', pillar: 'Digital & AI', file: 'renewables-ai.md',
      tag: 'Solar reshapes the day into a <b>duck curve</b>: a midday surplus that may be curtailed and a steep evening ramp. Batteries and AI forecasts help keep the balance.',
      code: [
        '# A spring weekday with a lot of solar',
        'Demand: low at night, peak 920 MW at 18:00',
        'Solar: up to 620 MW at noon, zero at night',
        'Net load = demand − solar (what other plants cover)',
        '→ the "duck curve"',
        '',
        'Must-run plants: at least 300 MW',
        'Net load at 12:00: only 170 MW',
        'Curtailment (出力制御): 380 MWh of solar switched off',
        'Evening ramp 15:00 → 18:00: +470 MW',
        '',
        'Battery 100 MW / 400 MWh: soaks up 345 MWh',
        '→ only 35 MWh curtailed, released in the evening',
        '',
        '# AI forecasting',
        'Day-ahead solar forecast, 09:00–15:00',
        'Mean absolute error 34 MW · worst miss 60 MW (cloud)',
        'Takeaway: the sun is free; balancing it is the work'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'A spring weekday in an area with a lot of solar. Demand alone looks familiar: low at night, a broad day, a <b>peak of 920 MW</b> at 18:00.',
          run: function (a) { st(a, CH.concat(['ld', 'st']), 'dem'); }, wait: 3800 },
        { line: [2], say: '<b>Solar</b> rises to 620 MW around noon and falls to zero before the evening peak.',
          run: function (a) { st(a, CH.concat(['ld', 'ls', 'st', 'r0']), 'dem', 'sol'); }, wait: 3600 },
        { line: [3, 4], say: 'Other plants only have to cover the <b>net load</b>: demand minus solar. Its sagging belly and steep neck give it a name: the <b>duck curve</b>.',
          run: function (a) { st(a, CH.concat(['ld', 'ls', 'ln', 'st', 'r0']), 'dem net', 'sol'); }, wait: 4200 },
        { line: [6, 7], say: 'Some plants cannot go below a minimum: here <b>300 MW</b> must keep running for stability and reserves. At noon the net load is only <b>170 MW</b>.',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'st', 'r0', 'r1']), 'dem net must', 'sol'); }, wait: 4200 },
        { line: [8], say: 'The surplus has nowhere to go, so the operator orders solar to switch off: <b>curtailment</b> (出力制御). Here 380 MWh of free energy is thrown away.',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'st', 'r0', 'r1', 'r2']), 'dem net must', 'sol cut'); }, wait: 4400 },
        { line: [9], say: 'Then the sun sets as demand rises: net load climbs <b>470 MW in three hours</b>. Fast-ramping plants, hydro and imports must follow it.',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'lr', 'st', 'r0', 'r1', 'r2', 'r3']), 'dem net must ramp', 'sol cut'); }, wait: 4200 },
        { line: [11, 12], say: 'A <b>100 MW / 400 MWh battery</b> charges at noon and soaks up 345 MWh of the surplus. Only 35 MWh is curtailed, and the energy helps cover the evening ramp.',
          run: function (a) { st(a, CH.concat(['ln', 'lm', 'lr', 'st', 'r0', 'r1', 'r2', 'r3', 'bat']), 'dem net must ramp', 'sol cut'); a.flash(p + 'bat'); }, wait: 4600 },
        { line: [14, 15, 16], say: 'All of this runs on forecasts. An <b>AI model</b> built on weather data and satellite cloud images predicted solar a day ahead; its mean error was <b>34 MW</b>, worst at noon.',
          run: function (a) { st(a, CH.concat(['ls', 'lf', 'st', 'r0', 'r1', 'r2', 'r3', 'ai']), 'dem fc', 'sol'); }, wait: 4600 },
        { line: [17], say: 'The sun is free; balancing it is the work. Better forecasts mean smaller reserves, less curtailment and cheaper power.',
          run: function (a) { st(a, CH.concat(['ls', 'lf', 'st', 'r0', 'r1', 'r2', 'r3', 'ai', 'moral']), 'dem fc', 'sol'); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'demand-response': {
      facts: [
        ['Smart meter', 'Meter that records use in intervals (30 minutes in Japan) and sends it remotely.'],
        ['A / B / C route', 'Japan\'s smart meter data paths: to the grid company, to the customer\'s own EMS, to third parties through the grid company.'],
        ['Demand response', 'Paying customers to change when they use power, usually to cut it at peaks.'],
        ['Baseline', 'Estimate of what a customer would have used without the event.'],
        ['Aggregator', 'A company that bundles many customers\' flexibility and sells it as one resource.'],
        ['Negawatt', 'A cut in demand treated like supply (ネガワット).']
      ],
      pitfalls: [
        'A baseline that can be gamed: using extra power on "similar days" inflates later payments.',
        'Ignoring the rebound: shifted load often comes back right after the event.',
        'Counting a cut that would have happened anyway, such as a planned holiday shutdown.'
      ],
      uses: [
        'Aggregators offer factory, building and battery flexibility in capacity and balancing markets.',
        'Retailers run household peak-saving programmes with points or discounts on tight days.'
      ],
      interview: [
        { q: 'How do you measure a "reduction" that is, by definition, power not used?', a: 'Against a baseline built from similar past days, sometimes adjusted for the morning of the event; the cut is baseline minus metered actual.' },
        { q: 'Why does DR need smart meters?', a: 'Payment needs proof by time slot: monthly readings cannot show what happened between 17:00 and 19:00.' }
      ]
    },
    'outages': {
      facts: [
        ['N-1', 'The system stays within limits after losing any single element (line, transformer, unit).'],
        ['Protection relay', 'Detects a fault and trips breakers, usually within a fraction of a second.'],
        ['Cascade', 'One outage overloads other elements and triggers further trips.'],
        ['FLISR', 'Fault location, isolation and service restoration on distribution feeders.'],
        ['Black start', 'Restarting a grid from plants that can start without outside power.']
      ],
      pitfalls: [
        'Reading N-1 as "one spare line": it means every single contingency must be checked, at every load level.',
        'Testing black start on paper only: real restarts need drills, fuel and communications that work without grid power.',
        'Forgetting that protection settings must change when the network changes.'
      ],
      uses: [
        'Planners run contingency analysis in the EMS every few minutes on the live grid.',
        'Distribution automation restores most customers within minutes after a feeder fault.'
      ],
      interview: [
        { q: 'Why can a grid that is fine at 75% loading still be unsafe?', a: 'Safety is judged after a contingency: if losing one line would overload the others, the grid is not N-1 secure even though nothing is overloaded now.' },
        { q: 'What does FLISR do?', a: 'It finds the faulty section from fault indicators, opens switches around it, and re-energises the healthy sections from the substation and from neighbouring feeders.' }
      ]
    },
    'renewables-ai': {
      facts: [
        ['Net load', 'Demand minus variable renewables: what controllable plants must supply.'],
        ['Duck curve', 'The midday dip and steep evening rise of net load in solar-heavy grids.'],
        ['Curtailment (出力制御)', 'Ordering renewables to reduce output when supply would exceed what the grid can absorb; frequent in Kyushu since 2018.'],
        ['Must-run', 'Minimum output that some plants and reserves must keep for stability.'],
        ['MAE', 'Mean absolute error of a forecast, in MW.']
      ],
      pitfalls: [
        'Judging a forecast by its average error only: rare large misses are what drain reserves.',
        'Treating batteries as infinite: energy (MWh) limits how long they can absorb or supply.',
        'Forgetting that interconnectors can export surplus to neighbouring areas before curtailing.'
      ],
      uses: [
        'Grid operators and solar owners use AI forecasts for day-ahead plans and intraday trading.',
        'Grid-scale batteries earn from price shifting and from balancing-market products.'
      ],
      interview: [
        { q: 'Why does solar make the evening harder, not easier?', a: 'Solar output falls just as demand rises, so controllable plants must ramp up very fast over a few hours.' },
        { q: 'How does a better forecast save money?', a: 'Smaller expected errors mean less reserve held back, fewer expensive last-minute actions and less curtailment.' }
      ]
    }
  });
})();
