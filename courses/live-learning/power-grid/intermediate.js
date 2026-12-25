/* Power Grid & Transmission track: Intermediate lessons (level 'mid'):
 * balancing supply and demand with the merit order, frequency and reserves, grid IT systems and reliability KPIs.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with tpowergrid-
 * (shared kit in core.css, lesson styles in intermediate.css). */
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

  /* ======================= 4. Balancing supply and demand: the merit order ======================= */
  (function () {
    var p = P + 'm1-', ids = mk(p);
    /* [key, name, MW available, example running cost ¥/kWh, tone] */
    var PL = [
      ['so', 'Solar', 300, 0, 'amber'],
      ['hy', 'Hydro', 100, 1, 'blue'],
      ['co', 'Coal', 400, 8, 'gray'],
      ['cc', 'LNG CC', 300, 12, 'green'],
      ['pk', 'LNG peaker', 150, 20, 'purple'],
      ['oi', 'Oil', 100, 30, 'red']
    ];
    /* [demand MW, solar available?] */
    var CASES = [[500, false], [820, true], [960, false]];
    var calc = function (c) {
      var cum = 0, out = { x: {}, on: [], last: -1 };
      PL.forEach(function (pl, k) {
        if (k === 0 && !c[1]) return;
        out.x[k] = cum;
        out.on.push(k);
        if (out.last < 0 && cum + pl[2] >= c[0]) out.last = k;
        cum += pl[2];
      });
      out.avail = cum; out.spare = cum - c[0]; out.price = PL[out.last][3];
      return out;
    };
    var R = CASES.map(calc);
    if (R.map(function (r) { return r.last + ':' + r.price + ':' + r.spare; }).join() !== '2:8:550,3:12:530,5:30:90' ||
      Math.round(100 * R[2].spare / CASES[2][0]) !== 9) throw new Error('merit-order: data');
    var EXTRA = 30, ACTUAL = CASES[2][0] + EXTRA, SPARE2 = R[2].spare - EXTRA;
    if (ACTUAL !== 990 || SPARE2 !== 60) throw new Error('merit-order: data 2');

    var X0 = 70, K = 0.33, BASE = 340, HY = 7;
    var bh = function (k) { return Math.max(6, PL[k][3] * HY); };
    var BL = ids('b0 b1 b2 b3 b4 b5'), RW = ids('r0 r1 r2 r3 r4 r5');
    var ALL = BL.concat(ids('scale plants disp dline dlbl axes y0 y1 y2 y3 x0 x1 x2 cap price fc moral'));
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 110 L 62 340 L 530 340"></path>', p, P) +
      wire(p + 'price', 'M 64 ' + (BASE - 30 * HY) + ' L 530 ' + (BASE - 30 * HY), { cls: P + 'wr ' + P + 'dash', marker: 'none' }));
    [0, 10, 20, 30].forEach(function (v, k) { html += I(p + 'y' + k, 18, BASE - v * HY - 8, '¥' + v, { w: 38, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    [0, 500, 1000].forEach(function (v, k) { html += I(p + 'x' + k, X0 + v * K - 30, 346, fmt(v) + (k === 2 ? ' MW' : ''), { w: 70, cls: P + 'lbl hidden', style: 'text-align:center' }); });
    html += I(p + 'cap', 70, 368, 'Running cost (¥/kWh) by plant, cheapest first', { cls: P + 'lbl hidden' });
    PL.forEach(function (pl, k) {
      html += I(BL[k], X0, BASE - bh(k), '', { w: Math.round(pl[2] * K) - 2, h: bh(k), cls: P + 'blk ' + pl[4] + ' hidden', style: 'background:color-mix(in srgb, var(--c) 70%, transparent)' });
    });
    html += I(p + 'dline', X0, 100, '', { w: 0, h: 240, cls: 'hidden', style: 'border-left:2.5px dashed var(--red);z-index:6' });
    html += I(p + 'dlbl', X0 - 70, 96, '', { w: 140, cls: P + 'chip red hidden', style: 'z-index:7' });
    html += box(p + 'plants', 560, 22, 224, hd('Plants in the area') + PL.map(function (pl, k) {
      return tf('<div id="{0}" class="{1}row {2}"><i class="{1}sw"></i>', RW[k], P, pl[4]) + '<b>' + pl[1] + '</b>' + tf('<span>{0} MW · ¥{1}</span></div>', pl[2], pl[3]);
    }).join(''), 'gray');
    html += box(p + 'disp', 560, 250, 224, hd('Dispatch') + field('Demand', '–', p + 'vd') + field('Last plant', '–', p + 'vl') +
      field('Price', '–', p + 'vp') + field('Spare', '–', p + 'vs'), 'blue');
    /* the balance: supply = demand */
    html += I(p + 'scale', 90, 140, tf('<div class="{0}m1-beam"></div><div class="{0}m1-piv"></div>', P) +
      tf('<div class="{0}m1-pan {0}m1-l">', P) + 'Supply<b>500 MW</b></div>' +
      tf('<div class="{0}m1-pan {0}m1-r">', P) + 'Demand<b>500 MW</b></div>', { w: 380, h: 160, cls: 'hidden' });
    html += box(p + 'fc', 70, 150, 300, hd('Real time, 18:00') + field('Forecast', fmt(CASES[2][0]) + ' MW') + field('Actual', fmt(ACTUAL) + ' MW') +
      field('Reserves called', '+' + EXTRA + ' MW') + field('Spare left', SPARE2 + ' MW'), 'red');
    html += moral(p + 'moral', 'Cheapest first; the last plant needed sets the price.');

    var NAMES = ['Night 00:00', 'Noon 12:00', 'Evening 18:00'];
    var show = function (a, c, extra, spare) {
      var r = R[c], on = ['plants', 'disp', 'axes', 'y0', 'y1', 'y2', 'y3', 'x0', 'x1', 'x2', 'cap', 'dline', 'dlbl'].concat(extra || []);
      var vis = r.on.map(function (k) { return 'b' + k; });
      paint(a, ALL, ids(on.concat(vis)));
      PL.forEach(function (pl, k) {
        if (k in r.x) a.move(BL[k], X0 + Math.round(r.x[k] * K), BASE - bh(k));
        var used = k in r.x && (k <= r.last);
        if (used) a.rm([BL[k], RW[k]], P + 'dim'); else a.add([BL[k], RW[k]], P + 'dim');
        if (k === r.last) a.add([BL[k], RW[k]], P + 'hl'); else a.rm([BL[k], RW[k]], P + 'hl');
        if (spare && !used && k in r.x) a.add(BL[k], P + 'hl');
      });
      var dx = X0 + Math.round(CASES[c][0] * K);
      a.move(p + 'dline', dx, 100);
      a.move(p + 'dlbl', dx - 70, 72);
      a.text(p + 'dlbl', tf('{0} · <b>{1} MW</b>', NAMES[c], fmt(CASES[c][0])));
      a.text(p + 'vd', fmt(CASES[c][0]) + ' MW');
      a.text(p + 'vl', PL[r.last][1]);
      a.text(p + 'vp', '¥' + r.price + '/kWh');
      a.text(p + 'vs', r.spare + ' MW');
      wires(a, [p + 'price'], extra && extra.indexOf('price') >= 0 ? [p + 'price'] : []);
    };
    var flat = function (a, on) {
      paint(a, ALL, ids(on));
      PL.forEach(function (pl, k) { a.move(BL[k], X0 + Math.round(PL.slice(0, k).reduce(function (s, q) { return s + q[2]; }, 0) * K), BASE - bh(k)); a.rm([BL[k], RW[k]], P + 'dim ' + P + 'hl'); });
      'vd vl vp vs'.split(' ').forEach(function (v) { a.text(p + v, '–'); });
      wires(a, [p + 'price'], []);
    };

    S.push({
      level: 'mid', id: 'merit-order', title: 'Balancing Supply and Demand', pillar: 'Operations', file: 'merit-order.md',
      tag: 'Supply must equal demand every second. Operators run plants <b>cheapest first</b>, and the last plant needed sets the price.',
      code: [
        '# Supply = demand, every second',
        'Little storage: plants follow demand',
        'Plan day-ahead, adjust in real time',
        '',
        '# Merit order (cheapest to run first)',
        'Example costs, ¥/kWh: solar 0 · hydro 1 · coal 8',
        '  LNG combined cycle (CC) 12 · LNG peaker 20 · oil 30',
        '',
        'Night 500 MW → last plant: coal → ¥8',
        'Noon 820 MW, with solar → last plant: LNG CC → ¥12',
        'Evening 960 MW → last plant: oil → ¥30',
        'Spare capacity at the evening peak: 90 MW (9%)',
        '',
        '# The marginal plant sets the price',
        'In a single-price auction, every accepted seller gets it',
        '',
        '# Real time',
        'Forecast 960, actual 990 → reserves cover 30 MW',
        '',
        'Takeaway: cheapest first; the last plant sets the price'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'The grid has almost no storage, so <b>supply must equal demand every second</b>. Operators plan the day ahead, then adjust in real time.',
          run: function (a) { flat(a, ['scale']); }, wait: 3800 },
        { line: [4, 5, 6], say: 'Plants are lined up by <b>running cost</b>: the <b>merit order</b>. Sun and water cost almost nothing to run; fuel plants cost more. Width = MW, height = ¥/kWh.',
          run: function (a) { flat(a, BL.map(function (b, k) { return 'b' + k; }).concat(['plants', 'axes', 'y0', 'y1', 'y2', 'y3', 'x0', 'x1', 'x2', 'cap', 'disp'])); }, wait: 4400 },
        { line: [8], say: 'At night there is no sun and demand is <b>500 MW</b>. Hydro and coal cover it; coal is the last plant needed, so the price is <b>¥8</b>.',
          run: function (a) { show(a, 0); }, wait: 4000 },
        { line: [9], say: 'At noon demand is <b>820 MW</b>, but 300 MW of solar slides in at zero cost and pushes the stack right. LNG combined cycle sets <b>¥12</b>.',
          run: function (a) { show(a, 1); }, wait: 4200 },
        { line: [10], say: 'At 18:00 the sun has set just as demand peaks at <b>960 MW</b>. The expensive oil plant is needed, and the price jumps to <b>¥30</b>.',
          run: function (a) { show(a, 2); }, wait: 4200 },
        { line: [11], say: 'Only <b>90 MW</b> (9%) is left spare at the peak. That thin margin is what operators watch on a hot evening.',
          run: function (a) { show(a, 2, [], true); a.flash(p + 'vs'); }, wait: 3800 },
        { line: [13, 14], say: 'The <b>marginal plant</b> sets the price. In a single-price auction, every accepted seller is paid it, so cheap plants earn a margin on top of their costs.',
          run: function (a) { show(a, 2, ['price']); }, wait: 4400 },
        { line: [16, 17], say: 'Real life misses the plan: at 18:00 demand is <b>990 MW</b>, not 960. Reserves cover the extra 30 MW within minutes, leaving only 60 MW spare.',
          run: function (a) { flat(a, ['plants', 'disp', 'fc']); a.text(p + 'vd', fmt(ACTUAL) + ' MW'); a.text(p + 'vl', PL[5][1]); a.text(p + 'vp', '¥30/kWh'); a.text(p + 'vs', SPARE2 + ' MW'); a.flash(p + 'fc'); }, wait: 4200 },
        { line: [19], say: 'Cheapest first; the last plant needed sets the price. The next lesson shows how the grid feels that 30 MW gap: through its <b>frequency</b>.',
          run: function (a) { show(a, 2, ['price', 'moral']); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 5. Frequency and reserves ======================= */
  (function () {
    var p = P + 'm2-', ids = mk(p);
    var LOST = 1000, AREA = 30000;
    /* [seconds after the trip, Hz]: an example 50 Hz area */
    var F = [[0, 50.00], [1, 49.93], [2, 49.86], [4, 49.77], [6, 49.74], [10, 49.79], [30, 49.88], [120, 49.93], [300, 49.97], [600, 49.99], [900, 50.00]];
    var NADIR = Math.min.apply(null, F.map(function (f) { return f[1]; }));
    var AT = F.filter(function (f) { return f[1] === NADIR; })[0][0];
    var at = function (t) { return F.filter(function (f) { return f[0] === t; })[0][1]; };
    if (NADIR !== 49.74 || AT !== 6 || at(30) !== 49.88 || at(300) !== 49.97 || at(900) !== 50 || LOST * 30 !== AREA) throw new Error('frequency: data');
    var X = function (t) { return 80 + 380 * Math.log10(1 + t) / Math.log10(901); };
    var Y = function (f) { return 120 + (50.1 - f) * 400; };
    var seg = function (t0, t1) {
      return 'M ' + F.filter(function (f) { return f[0] >= t0 && f[0] <= t1; }).map(function (f) { return X(f[0]).toFixed(1) + ' ' + Y(f[1]).toFixed(1); }).join(' L ');
    };
    var SEG = ids('s0 s1 s2 s3'), BANDS = ids('k0 k1 k2 k3'), RES = ids('q0 q1 q2');
    var CUTS = [[0, 2], [2, 30], [30, 300], [300, 900]];
    var ALL = BANDS.concat(ids('gauge hz ev rule up dn axes t0 t1 t2 t3 t4 f0 f1 f2 dot dlbl res ufls moral'));
    var html = svg(tf('<path id="{0}axes" class="{1}axis" d="M 62 110 L 62 320 L 480 320"></path>', p, P) +
      wire(p + 'pre', 'M 62 ' + Y(50) + ' L 80 ' + Y(50), { cls: P + 'wb ' + P + 'thick', marker: 'none' }) +
      SEG.map(function (id, k) { return wire(id, seg(CUTS[k][0], CUTS[k][1]), { cls: P + 'wb ' + P + 'thick', marker: 'none' }); }).join('') +
      wire(p + 'nom', 'M 64 ' + Y(50) + ' L 478 ' + Y(50), { cls: P + 'wm ' + P + 'dash', marker: 'none' }));
    var BT = ['Inertia', 'Primary', 'Secondary', 'Tertiary'], BC = ['gray', 'green', 'blue', 'purple'];
    CUTS.forEach(function (c, k) {
      var x0 = Math.round(X(c[0])), x1 = Math.round(X(c[1]));
      html += I(BANDS[k], x0, 112, '<span>' + BT[k] + '</span>', { w: x1 - x0, h: 206, cls: p + 'band ' + BC[k] + ' hidden' });
    });
    [[0, '0 s'], [2, '2 s'], [30, '30 s'], [300, '5 min'], [900, '15 min']].forEach(function (t, k) {
      html += I(p + 't' + k, X(t[0]) - 26, 326, t[1], { w: 52, cls: P + 'lbl hidden', style: 'text-align:center' });
    });
    [50, 49.9, 49.7].forEach(function (f, k) { html += I(p + 'f' + k, 6, Y(f) - 8, f.toFixed(2), { w: 50, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    html += I(p + 'dot', X(AT) - 6, Y(NADIR) - 6, '', { cls: P + 'c3-dot red hidden' });
    html += I(p + 'dlbl', X(AT) + 12, Y(NADIR) + 4, tf('Low point <b>{0} Hz</b>', NADIR.toFixed(2)), { cls: P + 'chip red hidden' });
    html += I(p + 'rule', 70, 70, 'Time since the trip (log scale) →', { cls: P + 'lbl hidden' });
    html += I(p + 'gauge', 570, 26, tf('<div class="{0}m2-arc"></div><i class="{0}m2-ndl" id="{1}ndl"></i>', P, p) +
      tf('<span class="{0}m2-l0">49.5</span><span class="{0}m2-l1">50.0</span><span class="{0}m2-l2">50.5</span>', P), { w: 200, h: 112, cls: 'hidden' });
    html += I(p + 'hz', 590, 142, '50.00 Hz', { w: 160, cls: P + 'chip blue hidden', style: 'font-size:15px' });
    html += I(p + 'dn', 70, 140, 'Demand > supply → machines slow → frequency falls', { w: 400, cls: P + 'chip red hidden' });
    html += I(p + 'up', 70, 190, 'Supply > demand → machines speed up → frequency rises', { w: 400, cls: P + 'chip green hidden' });
    html += box(p + 'ev', 560, 182, 224, '<b>Plant trip: −1,000 MW</b><small>in an area serving 30,000 MW</small>', 'red');
    html += box(p + 'res', 560, 250, 224, hd('Reserves') +
      tf('<div id="{0}" class="{1}row green">', RES[0], P) + '<b>Primary</b><span>seconds</span></div>' +
      tf('<div id="{0}" class="{1}row blue">', RES[1], P) + '<b>Secondary</b><span>minutes</span></div>' +
      tf('<div id="{0}" class="{1}row purple">', RES[2], P) + '<b>Tertiary</b><span>15 min +</span></div>', 'gray');
    html += box(p + 'ufls', 70, 340, 410, '<small>If the loss is bigger than the reserves, relays automatically switch off blocks of customers (<b>UFLS</b>) to save the rest of the grid.</small>', 'amber');
    html += moral(p + 'moral', 'Frequency is the live scoreboard of balance.');

    var CHART = ['axes', 't0', 't1', 't2', 't3', 't4', 'f0', 'f1', 'f2', 'rule', 'gauge', 'hz', 'ev', 'res'];
    var hz = function (a, f) {
      a.css(p + 'ndl', '--a', ((f - 50) * 180).toFixed(1) + 'deg');
      a.text(p + 'hz', f.toFixed(2) + ' Hz');
      tone(a, p + 'hz', f < 49.8 ? 'red' : f < 49.95 ? 'amber' : 'blue');
    };
    /* n = how many curve segments are drawn (0-4) */
    var st = function (a, on, n, f, res) {
      paint(a, ALL, ids(on));
      wires(a, [p + 'pre', p + 'nom'].concat(SEG), n < 0 ? [] : [p + 'pre', p + 'nom'].concat(SEG.slice(0, n)));
      hz(a, f);
      mark(a, RES, res < 0 ? [] : [RES[res]], P + 'hl');
      mark(a, RES, res < 0 ? RES : RES.filter(function (r, k) { return k !== res; }), P + 'dim');
    };

    S.push({
      level: 'mid', id: 'frequency', title: 'Frequency: the Grid\'s Heartbeat', pillar: 'Stability', file: 'frequency.md',
      tag: 'When supply and demand drift apart, every generator speeds up or slows down together. <b>Frequency</b> shows it, and three layers of <b>reserves</b> fix it.',
      code: [
        '# Frequency: the grid\'s heartbeat',
        'All big generators spin in step: 50 Hz (east Japan), 60 Hz (west)',
        'Example: a 50 Hz area serving 30,000 MW',
        'Demand > supply → machines slow → frequency falls',
        'Supply > demand → frequency rises',
        '',
        '# Event: a 1,000 MW plant trips at t = 0',
        '0–2 s  inertia slows the fall',
        '2–30 s  primary reserve (governors): low point 49.74 Hz',
        '30 s–5 min  secondary reserve (AGC / LFC) → near 50 Hz',
        '5–15 min  tertiary reserve frees the fast reserves',
        '',
        '# If the reserves are not enough',
        'UFLS: relays shed blocks of load automatically',
        '',
        'Takeaway: frequency is the live scoreboard of balance'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Every large generator in an area spins in step with the others. Their shared speed is the grid\'s <b>frequency</b>: 50 Hz in eastern Japan, 60 Hz in the west.',
          run: function (a) { st(a, ['gauge', 'hz'], -1, 50, -1); }, wait: 4200 },
        { line: [3, 4], say: 'If demand is bigger than supply, the machines give up some spin and <b>frequency falls</b>. If supply is bigger, it rises. Frequency is the balance, made visible.',
          run: function (a) {
            st(a, ['gauge', 'hz', 'dn', 'up'], -1, 50, -1);
            if (!a.instant) { hz(a, 49.8); a.later(1300, function () { hz(a, 50.2); }); a.later(2600, function () { hz(a, 50); }); }
          }, wait: 4200 },
        { line: [6], say: 'At t = 0 a <b>1,000 MW plant trips</b> off the grid. Demand has not changed, so the area is suddenly 1,000 MW short.',
          run: function (a) { st(a, CHART, 0, 50, -1); a.flash(p + 'ev'); }, wait: 3800 },
        { line: [7], say: 'In the first seconds the spinning mass of every machine releases stored energy. This <b>inertia</b> slows the fall, but cannot stop it.',
          run: function (a) { st(a, CHART.concat(['k0']), 1, at(2), -1); }, wait: 3800 },
        { line: [8], say: 'Within seconds, plant <b>governors</b> sense the drop and open up on their own: the <b>primary reserve</b>. The fall stops at <b>49.74 Hz</b> and settles near 49.88 Hz.',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'dot', 'dlbl']), 2, at(30), 0); }, wait: 4400 },
        { line: [9], say: 'Over the next minutes, the control centre\'s <b>AGC / LFC</b> orders chosen plants up until frequency is back near 50 Hz: the <b>secondary reserve</b>.',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'dot']), 3, at(300), 1); }, wait: 4200 },
        { line: [10], say: 'Then the <b>tertiary reserve</b> takes over the load, so the fast reserves are free again for the next trip. Frequency is back at 50.00 Hz.',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'k3', 'dot']), 4, at(900), 2); }, wait: 4000 },
        { line: [12, 13], say: 'If a loss is bigger than the reserves, frequency keeps falling. Then relays switch off blocks of customers automatically (<b>UFLS</b>): a planned partial outage that saves the whole grid.',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'k3', 'dot', 'ufls']), 4, at(900), -1); a.flash(p + 'ufls'); }, wait: 4600 },
        { line: [15], say: 'Frequency is the live scoreboard of balance. Every control room watches it, and the reserve markets you will meet later pay plants to stand ready.',
          run: function (a) { st(a, CHART.concat(['k0', 'k1', 'k2', 'k3', 'dot', 'moral']), 4, at(900), -1); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 6. Grid IT systems and reliability KPIs ======================= */
  (function () {
    var p = P + 'm3-', ids = mk(p);
    var CUST = 1000000;
    /* this year's outages at Aozora Grid: [customers out, minutes] */
    var EV = [[12000, 90], [3000, 240], [50000, 20], [800, 600]];
    var CI = EV.reduce(function (s, e) { return s + e[0]; }, 0);
    var CMI = EV.reduce(function (s, e) { return s + e[0] * e[1]; }, 0);
    var SAIDI = CMI / CUST, SAIFI = CI / CUST, CAIDI = Math.round(10 * CMI / CI) / 10;
    if (CI !== 65800 || CMI !== 3280000 || SAIDI !== 3.28 || SAIFI.toFixed(3) !== '0.066' || CAIDI !== 49.8) throw new Error('grid-systems: data');

    /* [key, name, what, x, y, w, tone] */
    var BX = [
      ['sub', 'Substations & lines', 'RTUs, relays, switches', 20, 36, 160, 'gray'],
      ['met', 'Smart meters', '30-min readings', 20, 176, 160, 'gray'],
      ['der', 'Solar & batteries', 'DER', 20, 296, 160, 'gray'],
      ['sca', 'SCADA', 'telemetry + control', 226, 36, 160, 'blue'],
      ['hes', 'Head-end (HES)', 'collects meter data', 226, 176, 160, 'green'],
      ['ems', 'EMS / ADMS', 'run the grid', 430, 36, 160, 'blue'],
      ['mdm', 'MDMS', 'validate, store', 430, 176, 160, 'green'],
      ['fcs', 'Forecasting', 'demand & solar', 430, 296, 160, 'purple'],
      ['oms', 'OMS', 'outages & crews', 630, 36, 154, 'red'],
      ['bil', 'Billing & settlement', 'retailers, CIS', 630, 176, 154, 'green'],
      ['mkt', 'Market & OCCTO', 'plans, data', 630, 296, 154, 'purple']
    ];
    var B = {};
    BX.forEach(function (b) { B[b[0]] = b; });
    /* wires: [key, from, to] (left-to-right on the same row, or down a column) */
    var WS = [['w0', 'sub', 'sca'], ['w1', 'sca', 'ems'], ['w2', 'ems', 'oms'], ['w3', 'met', 'hes'], ['w4', 'hes', 'mdm'], ['w5', 'mdm', 'bil'],
      ['w6', 'der', 'fcs'], ['w7', 'fcs', 'mkt'], ['w8', 'mdm', 'fcs']];
    var path = function (f, t) {
      var a = B[f], b = B[t];
      if (a[4] === b[4]) return 'M ' + (a[3] + a[5] + 3) + ' ' + (a[4] + 34) + ' L ' + (b[3] - 5) + ' ' + (b[4] + 34);
      return 'M ' + (a[3] + a[5] / 2) + ' ' + (a[4] + 72) + ' L ' + (b[3] + b[5] / 2) + ' ' + (b[4] - 5);
    };
    var W = WS.map(function (w) { return p + w[0]; });
    var html = svg(WS.map(function (w) { return wire(p + w[0], path(w[1], w[2]), { cls: P + 'wm' }); }).join(''));
    BX.forEach(function (b) { html += box(p + b[0], b[3], b[4], b[5], hd(b[1]) + '<small>' + b[2] + '</small>', b[6], P + 'node'); });
    html += I(p + 'gis', 226, 122, '<b>GIS</b> · the network model every system shares', { w: 558, cls: P + 'chip blue hidden' });
    html += I(p + 'kpi', 20, 30, tf('<table class="{0}tbl">', P) +
      '<tr><th>Outage</th><th>Customers out</th><th>Minutes</th><th>Customer-minutes</th></tr>' +
      EV.map(function (e, k) { return tf('<tr><td>#{0}</td><td>{1}</td><td>{2}</td><td>{3}</td></tr>', k + 1, fmt(e[0]), e[1], fmt(e[0] * e[1])); }).join('') +
      tf('<tr class="{0}tot"><td>', P) + 'Total' + tf('</td><td>{0}</td><td></td><td>{1}</td></tr></table>', fmt(CI), fmt(CMI)), { w: 440, cls: 'card gray hidden' });
    html += box(p + 'k1', 490, 30, 294, hd('SAIDI') + '<small>customer-minutes ÷ all customers</small>' + tf('<div class="{0}m3-big">{1} min</div>', P, SAIDI.toFixed(2)), 'blue');
    html += box(p + 'k2', 490, 140, 294, hd('SAIFI') + '<small>customers out ÷ all customers</small>' + tf('<div class="{0}m3-big">{1}</div>', P, SAIFI.toFixed(3)), 'purple');
    html += box(p + 'k3', 490, 250, 294, hd('CAIDI') + '<small>SAIDI ÷ SAIFI: minutes per interruption</small>' + tf('<div class="{0}m3-big">{1} min</div>', P, CAIDI), 'amber');
    html += box(p + 'cust', 20, 250, 440, '<b>Aozora Grid</b> · 1,000,000 customers · one year<small>Real reporting usually splits out major disasters.</small>', 'gray');
    html += moral(p + 'moral', 'One network model, many systems, a few KPIs everyone watches.');

    var ARCH = BX.map(function (b) { return b[0]; });
    var ALL = ids(ARCH.concat(['gis', 'kpi', 'k1', 'k2', 'k3', 'cust', 'moral']));
    var st = function (a, on, w) { paint(a, ALL, ids(on)); wires(a, W, ids(w)); };

    S.push({
      level: 'mid', id: 'grid-systems', title: 'Grid IT Systems and KPIs', pillar: 'Systems', file: 'grid-systems.md',
      tag: 'From substations and smart meters up to SCADA, EMS, MDMS and OMS: how data moves through a grid company, and the <b>reliability KPIs</b> it reports.',
      code: [
        '# Field (OT)',
        'Substations, lines, switches, smart meters, DER',
        '',
        '# Control centre',
        'SCADA: telemetry + remote control, every few seconds',
        'EMS (transmission) · ADMS (distribution) · GIS model',
        '',
        '# Meter data chain',
        'Smart meter → HES → MDMS → billing & settlement',
        'OMS: last gasp + calls + alarms → find fault, send crews',
        'Forecasting: meter history + weather + DER',
        '  → day-ahead plans, market & OCCTO submissions',
        '',
        '# Reliability KPIs (Aozora Grid, 1,000,000 customers)',
        '4 outages: 65,800 customers out',
        '3,280,000 customer-minutes lost',
        'SAIDI = 3,280,000 ÷ 1,000,000 = 3.28 min',
        'SAIFI = 65,800 ÷ 1,000,000 = 0.066 · CAIDI = 49.8 min',
        '',
        'Takeaway: one network model, many systems, a few KPIs'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Down in the field: substations and lines with their relays and switches, millions of smart meters, and more and more solar and batteries (<b>DER</b>).',
          run: function (a) { st(a, ['sub', 'met', 'der'], ''); }, wait: 3800 },
        { line: [3, 4], say: '<b>SCADA</b> collects measurements and switch positions from substations every few seconds, and sends commands back.',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca'], 'w0'); a.send(p + 'sub', p + 'sca', 'MW, kV'); }, wait: 3600 },
        { line: [5], say: 'On top, the <b>EMS</b> runs the transmission grid (state estimation, AGC, contingency checks) and the <b>ADMS</b> runs distribution switching and voltage. Both rely on the <b>GIS</b> network model.',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca', 'ems', 'gis'], 'w0 w1'); a.send(p + 'sca', p + 'ems', 'state'); }, wait: 4600 },
        { line: [7, 8], say: 'Smart meters send 30-minute readings to the <b>head-end system</b>. The <b>MDMS</b> validates and stores them, then feeds billing and settlement for every retailer.',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca', 'ems', 'gis', 'hes', 'mdm', 'bil'], 'w0 w1 w3 w4 w5'); a.send(p + 'met', p + 'hes', 'kWh'); a.later(700, function () { a.send(p + 'hes', p + 'mdm', 'kWh'); }); }, wait: 4400 },
        { line: [9], say: 'When a meter loses power it can send a "last gasp". The <b>OMS</b> combines these with customer calls and SCADA alarms to find the fault and send crews.',
          run: function (a) { st(a, ['sub', 'met', 'der', 'sca', 'ems', 'gis', 'hes', 'mdm', 'bil', 'oms'], 'w0 w1 w2 w3 w4 w5'); a.send(p + 'met', p + 'oms', 'last gasp', 'red'); a.flash(p + 'oms'); }, wait: 4200 },
        { line: [10, 11], say: 'Meter history, weather and DER output feed <b>forecasting</b>, which drives day-ahead plans and the data sent to the market and to OCCTO.',
          run: function (a) { st(a, ARCH.concat(['gis']), 'w0 w1 w2 w3 w4 w5 w6 w7 w8'); a.send(p + 'fcs', p + 'mkt', 'plan'); }, wait: 4200 },
        { line: [13, 14, 15], say: 'Reliability KPIs come from the outage records. Aozora Grid serves <b>1,000,000</b> customers and had four outages this year: <b>3,280,000</b> customer-minutes in all.',
          run: function (a) { st(a, ['kpi', 'cust'], ''); a.flash(p + 'kpi'); }, wait: 4400 },
        { line: [16, 17], say: '<b>SAIDI</b> = 3.28 minutes per customer per year. <b>SAIFI</b> = 0.066 interruptions per customer. <b>CAIDI</b> = SAIDI ÷ SAIFI, about 49.8 minutes per interruption.',
          run: function (a) { st(a, ['kpi', 'cust', 'k1', 'k2', 'k3'], ''); }, wait: 4600 },
        { line: [19], say: 'One network model, many systems, a few KPIs everyone watches. Japan\'s grids are known for very low SAIDI in normal years.',
          run: function (a) { st(a, ['kpi', 'cust', 'k1', 'k2', 'k3', 'moral'], ''); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'merit-order': {
      facts: [
        ['Merit order', 'Plants sorted by short-run (running) cost; the cheapest run first.'],
        ['Marginal plant', 'The last, most expensive plant needed to meet demand; it sets the price in a single-price market.'],
        ['Dispatch', 'The operator\'s instructions telling each plant how much to produce.'],
        ['Reserve margin', 'Spare capacity above demand, kept for trips and forecast errors.'],
        ['JEPX', 'Japan Electric Power Exchange: Japan\'s wholesale market, with a day-ahead auction in 30-minute slots.']
      ],
      pitfalls: [
        'Thinking the price is the average cost of all plants: in a single-price auction the marginal plant sets it.',
        'Forgetting that cheap plants have limits too: hydro water, solar daylight, minimum output of thermal units.',
        'Planning only for forecast demand, with no margin for errors and plant trips.'
      ],
      uses: [
        'Utilities and traders model the merit order to forecast wholesale prices.',
        'Grid operators check the evening peak margin every day, especially in summer and winter.'
      ],
      interview: [
        { q: 'Why can adding solar lower the midday market price?', a: 'Solar has almost zero running cost, so it enters at the bottom of the merit order and pushes costlier plants out; a cheaper plant becomes marginal.' },
        { q: 'What happens to prices when the sun sets on a winter evening?', a: 'Solar disappears while demand is still high, so expensive peaking plants become marginal and the price rises.' }
      ]
    },
    'frequency': {
      facts: [
        ['Frequency', 'How many AC cycles per second: 50 Hz in eastern Japan, 60 Hz in the west.'],
        ['Inertia', 'Energy stored in spinning machines; slows how fast frequency changes.'],
        ['Primary reserve', 'Automatic governor response within seconds (一次調整力).'],
        ['Secondary reserve', 'Central control (AGC / LFC) over minutes that brings frequency back (二次調整力).'],
        ['Tertiary reserve', 'Slower reserve that replaces the fast ones (三次調整力).'],
        ['UFLS', 'Under-frequency load shedding: automatic disconnection of load blocks as a last defence.']
      ],
      pitfalls: [
        'Thinking frequency drops only when a plant fails: a big demand swing or a lost interconnector does the same.',
        'Ignoring falling inertia: inverter-based solar and wind add little natural inertia unless designed to.',
        'Treating reserves as free: plants that stand ready give up energy sales, so they must be paid.'
      ],
      uses: [
        'Grid operators buy primary, secondary and tertiary products in Japan\'s balancing market (需給調整市場).',
        'Batteries are used for very fast frequency response because they react in milliseconds.'
      ],
      interview: [
        { q: 'What does a falling frequency tell an operator?', a: 'Demand is larger than supply right now; the size and speed of the fall show how large the gap is.' },
        { q: 'Why do grids need three kinds of reserve?', a: 'Fast automatic response stops the fall, central control restores the frequency, and slower reserves take over so the fast ones are ready for the next event.' }
      ]
    },
    'grid-systems': {
      facts: [
        ['SCADA', 'Supervisory control and data acquisition: telemetry and remote control of field equipment.'],
        ['EMS / ADMS', 'Energy management (transmission) and advanced distribution management systems.'],
        ['HES / MDMS', 'Head-end system that talks to meters, and meter data management that validates and stores readings.'],
        ['OMS', 'Outage management: finds faults, tracks affected customers and crews.'],
        ['SAIDI / SAIFI / CAIDI', 'Average outage minutes per customer / interruptions per customer / minutes per interruption.']
      ],
      pitfalls: [
        'Letting each system keep its own copy of the network model: GIS, ADMS and OMS then disagree.',
        'Mixing IT and OT security rules: control systems need stricter separation and change control.',
        'Comparing SAIDI across companies without checking whether major disasters are excluded.'
      ],
      uses: [
        'IT vendors build and integrate MDMS, OMS and data platforms for grid companies.',
        'Regulators and grid companies publish reliability KPIs every year.'
      ],
      interview: [
        { q: 'A meter sends a last gasp. Which systems use it, and how?', a: 'The HES receives it and passes it to the OMS, which groups many last gasps to locate the faulty section and send crews faster.' },
        { q: 'How do you compute SAIDI?', a: 'Add up customer-minutes of interruption over the period and divide by the total number of customers served.' }
      ]
    }
  });
})();
