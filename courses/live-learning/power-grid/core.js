/* Power Grid & Transmission track: Foundations lessons (level 'core'):
 * the value chain and the bill, why lines run at high voltage, kW vs kWh and the daily load curve.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines
 * (translations keep one string per line, so the numbers stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with tpowergrid- (CSS: core.css). */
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

  /* ======================= 1. From power plant to plug ======================= */
  (function () {
    var p = P + 'c1-', ids = mk(p);
    /* [name, what, voltage, tone] */
    var NODES = [
      ['Generation', 'power plants', '20 kV → 500 kV', 'purple'],
      ['Transmission', 'high-voltage lines', '500 kV → 154 kV', 'blue'],
      ['Substations', 'step the voltage down', '154 → 6.6 kV', 'blue'],
      ['Distribution', 'local lines, pole transformers', '6.6 kV → 100 V', 'blue'],
      ['Customers', 'homes, shops, factories', '100 V / 200 V', 'green']
    ];
    /* the example bill: [key, label, yen, receiver, tone] */
    var KWH = 300;
    var BILL = [
      ['en', 'Energy', 4500, '→ generators', 'purple'],
      ['net', 'Network charge', 2700, '→ grid company', 'blue'],
      ['ret', 'Retail costs & margin', 1200, '→ retailer', 'green'],
      ['sur', 'Renewable surcharge', 900, '→ renewables support', 'amber']
    ];
    var TOTAL = BILL.reduce(function (s, b) { return s + b[2]; }, 0);
    var PER = Math.round(TOTAL / KWH);
    var PCT = BILL.map(function (b) { return Math.round(100 * b[2] / TOTAL); });
    if (TOTAL !== 9300 || PER !== 31 || PCT.join() !== '48,29,13,10' || NODES.length !== 5) throw new Error('value-chain: data');

    var NX = function (k) { return 16 + 156 * k; }, NW = 132;
    var N = ids('n0 n1 n2 n3 n4'), V = ids('v0 v1 v2 v3 v4'), W = ids('w0 w1 w2 w3'), B = ids('b0 b1 b2');
    var ALL = N.concat(V, B, ids('bill bar leg moral'));
    var html = svg(W.map(function (id, k) {
      return wire(id, 'M ' + (NX(k) + NW + 3) + ' 74 L ' + (NX(k + 1) - 5) + ' 74', { cls: P + 'wb ' + P + 'thick' });
    }).join(''));
    NODES.forEach(function (n, k) {
      html += box(N[k], NX(k), 36, NW, hd(n[0]) + '<small>' + n[1] + '</small>', n[3], P + 'node ' + p + 'node');
      html += chip(V[k], NX(k), 128, NW, n[2], n[3]);
    });
    html += I(B[0], NX(0), 172, 'Generation · competitive', { w: NW, cls: p + 'br purple hidden' });
    html += I(B[1], NX(1), 172, 'Transmission & distribution · regulated monopoly', { w: NX(3) + NW - NX(1), cls: p + 'br blue hidden' });
    html += I(B[2], NX(4), 172, 'Retail · competitive', { w: NW, cls: p + 'br green hidden' });
    html += box(p + 'bill', 16, 222, 200, hd('Example bill') + field('Usage', fmt(KWH) + ' kWh') + field('Total', '¥' + fmt(TOTAL)) + field('Per kWh', '¥' + PER), 'gray');
    html += I(p + 'bar', 236, 222, tf('<div class="{0}c1-bar">', P) + BILL.map(function (b, k) {
      return tf('<i class="{0}" style="width:{1}%"></i>', b[4], PCT[k]);
    }).join('') + '</div>', { w: 548, cls: 'hidden' });
    html += I(p + 'leg', 236, 262, BILL.map(function (b, k) {
      return tf('<div class="{0} {1}row"><i class="{1}sw"></i>', b[4], P) + '<b>' + b[1] + '</b><em>' + b[3] + '</em>' +
        tf('<span>¥{0} · {1}%</span></div>', fmt(b[2]), PCT[k]);
    }).join(''), { w: 548, cls: 'hidden' });
    html += moral(p + 'moral', 'Power flows down the chain; money flows back up.');

    var st = function (a, on, w, to) { paint(a, ALL, on); wires(a, W, w); mark(a, [p + 'leg'], to ? [p + 'leg'] : [], P + 'to'); };
    var chain = function (k) { return N.slice(0, k + 1).concat(V.slice(0, k + 1)); };

    S.push({
      level: 'core', id: 'value-chain', title: 'From Power Plant to Plug', pillar: 'Value chain', file: 'value-chain.md',
      tag: 'Electricity flows <b>generation → transmission → distribution → customer</b>, and the bill flows back to pay three different businesses.',
      code: [
        '# From power plant to plug',
        'Generation: plants make power at about 20 kV,',
        '  then step it up to as high as 500 kV',
        'Transmission: high-voltage lines carry bulk power far',
        'Substations: step down, 154 kV → 66 kV → 6.6 kV',
        'Distribution: pole transformers → 100 V / 200 V',
        'Customers: use it the instant it is made',
        '',
        '# Three businesses',
        '- Generation, retail: open to competition',
        '- Transmission & distribution: regulated monopoly',
        '',
        '# Example bill: 300 kWh = ¥9,300',
        '- Energy ¥4,500 → generators',
        '- Network charge ¥2,700 → grid company',
        '- Retail costs & margin ¥1,200 → retailer',
        '- Renewable surcharge ¥900 → renewables support',
        '',
        '# Takeaway',
        'Power flows down the chain; money flows back up'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'A <b>power plant</b> spins a generator at about <b>20 kV</b>. A transformer at the plant steps it up, as high as <b>500 kV</b> on Japan\'s main lines.',
          run: function (a) { st(a, chain(0), []); a.flash(N[0]); }, wait: 3800 },
        { line: [3], say: '<b>Transmission lines</b> carry that bulk power over long distances, from big plants to the regions that use it.',
          run: function (a) { st(a, chain(1), W.slice(0, 1)); a.send(N[0], N[1], '⚡'); }, wait: 3400 },
        { line: [4], say: '<b>Substations</b> lower the voltage in stages: 154 kV, then 66 kV, then <b>6.6 kV</b> for the local network.',
          run: function (a) { st(a, chain(2), W.slice(0, 2)); a.send(N[1], N[2], '⚡'); }, wait: 3400 },
        { line: [5], say: 'On the <b>distribution</b> network, pole transformers make the 100 V and 200 V that homes in Japan use.',
          run: function (a) { st(a, chain(3), W.slice(0, 3)); a.send(N[2], N[3], '⚡'); }, wait: 3400 },
        { line: [6], say: 'Customers draw power the moment they switch on. The whole chain runs in <b>real time</b>, with almost nothing stored along the way.',
          run: function (a) { st(a, chain(4), W); a.send(N[3], N[4], '⚡'); }, wait: 3600 },
        { line: [8, 9, 10], say: 'Three businesses share the chain. Generation and retail compete; the wires in the middle are a <b>regulated monopoly</b> run by grid companies.',
          run: function (a) { st(a, chain(4).concat(B), W); a.flash(B[1]); }, wait: 4000 },
        { line: [12], say: 'An example household bill: <b>300 kWh</b> in a month for <b>¥9,300</b>, about ¥31 per kWh.',
          run: function (a) { st(a, chain(4).concat(B, ids('bill bar leg')), W); a.flash(p + 'bill'); }, wait: 3600 },
        { line: [13, 14, 15, 16], say: 'The retailer collects the bill and passes most of it on: energy to generators, a <b>network (wheeling) charge</b> to the grid company, a surcharge for renewables.',
          run: function (a) { st(a, chain(4).concat(B, ids('bill bar leg')), W, true); a.flash(p + 'leg'); }, wait: 4400 },
        { line: [18, 19], say: 'Power flows down the chain; money flows back up. Keep this map in mind: every later lesson zooms into one part of it.',
          run: function (a) { st(a, chain(4).concat(B, ids('bill bar leg moral')), W, true); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Why lines run at high voltage ======================= */
  (function () {
    var p = P + 'c2-', ids = mk(p);
    var PMW = 100, R = 5;                 /* send 100 MW over a line with 5 ohm resistance (simplified, one wire) */
    var KV = [50, 100, 500];
    var AMP = KV.map(function (v) { return PMW * 1e6 / (v * 1e3); });
    var LOSS = AMP.map(function (i) { return i * i * R / 1e6; });              /* MW */
    var GOT = LOSS.map(function (l) { return Math.round((PMW - l) * 10) / 10; });
    var num = function (x) { return String(Math.round(x * 10) / 10); };
    if (AMP.join() !== '2000,1000,200' || LOSS.map(num).join() !== '20,5,0.2' || GOT.join() !== '80,95,99.8') throw new Error('high-voltage: data');

    var SC = ids('s0 s1 s2'), ROWS = ids('f0 f1 f2');
    var ALL = ids('plant city r cur heat form lim moral').concat(SC, ROWS);
    var html = svg(wire(p + 'line', 'M 172 72 L 626 72', { cls: P + 'wm ' + p + 'line', marker: 'none' }));
    html += box(p + 'plant', 20, 30, 150, hd('Power plant') + field('Sends', PMW + ' MW'), 'purple');
    html += box(p + 'city', 630, 30, 150, hd('City') + field('Gets', '–', p + 'got'), 'green');
    html += chip(p + 'r', 296, 90, 206, 'Line resistance R = 5 Ω', 'gray');
    html += chip(p + 'cur', 210, 30, 150, '', 'blue');
    html += chip(p + 'heat', 440, 30, 150, '', 'red');
    html += box(p + 'form', 20, 150, 300, hd('Two rules') +
      tf('<div id="{0}" class="{1}txt">', ROWS[0], P) + '<b>P = V × I</b> · power = voltage × current</div>' +
      tf('<div id="{0}" class="{1}txt">', ROWS[1], P) + '<b>Loss = I² × R</b> · heat grows with current squared</div>' +
      tf('<div id="{0}" class="{1}txt">', ROWS[2], P) + '<b>10× V → 1/10 I → 1/100 loss</b></div>', 'blue');
    KV.forEach(function (v, k) {
      html += box(SC[k], 340 + 150 * k, 150, 140, hd(v + ' kV') +
        field('I', fmt(AMP[k]) + ' A') + field('Loss', num(LOSS[k]) + ' MW') + tf('<small>{0}% lost</small>', num(LOSS[k])) +
        tf('<span class="{0}hbar"><i style="--v:{1}"></i></span>', P, Math.max(1, Math.round(100 * LOSS[k] / LOSS[0]))), 'gray', p + 'sc');
    });
    html += box(p + 'lim', 340, 300, 440, '<small>Higher voltage costs more: taller towers, wider gaps, more insulation and big transformers at both ends. Japan\'s top AC level is 500 kV.</small>', 'amber');
    html += moral(p + 'moral', 'High voltage, low current, small losses.');

    /* show scenario k on the line (or none: -1) */
    var line = function (a, k) {
      var hot = k === 0, warm = k === 1;
      a.rm(p + 'line', P + 'wm ' + P + 'wr ' + P + 'wa ' + P + 'wg');
      a.add(p + 'line', k < 0 ? P + 'wm' : hot ? P + 'wr' : warm ? P + 'wa' : P + 'wg');
      a.css(p + 'line', 'stroke-width', k < 0 ? '6' : String([14, 9, 4][k]));
      a.text(p + 'cur', k < 0 ? '' : tf('Current <b>{0} A</b>', fmt(AMP[k])));
      a.text(p + 'heat', k < 0 ? '' : tf('Heat loss <b>{0} MW</b>', num(LOSS[k])));
      a.text(p + 'got', k < 0 ? '–' : num(GOT[k]) + ' MW');
      SC.forEach(function (id, j) { if (j === k) a.add(id, P + 'hl'); else a.rm(id, P + 'hl'); });
    };
    var st = function (a, on, k) { paint(a, ALL, ids(on)); wires(a, [p + 'line'], [p + 'line']); line(a, k); };

    S.push({
      level: 'core', id: 'high-voltage', title: 'Why Lines Run at High Voltage', pillar: 'Physics', file: 'high-voltage.md',
      tag: 'Wires turn current into heat. Raising the voltage cuts the current, and the loss falls with the <b>square</b> of it.',
      code: [
        '# Why lines run at high voltage',
        'Example: send 100 MW over a line with R = 5 Ω',
        '(simplified: one wire, resistance only)',
        '',
        'P = V × I     power = voltage × current',
        'Loss = I² × R  heat in the wires',
        '',
        '50 kV  → 2,000 A → loss 20 MW (20%)',
        '100 kV → 1,000 A → loss 5 MW (5%)',
        '500 kV →   200 A → loss 0.2 MW (0.2%)',
        '',
        '10× voltage → 1/10 current → 1/100 loss',
        '',
        '# Limits',
        '- Taller towers, more insulation, transformers',
        '',
        'Takeaway: high voltage, low current, small losses'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'A plant must send <b>100 MW</b> to a city. The line\'s wires have a resistance of <b>5 Ω</b>. (A simplified model: one wire, resistance only.)',
          run: function (a) { st(a, 'plant city r', -1); }, wait: 3800 },
        { line: [4], say: 'Power is voltage times current: <b>P = V × I</b>. The same 100 MW can travel as high voltage with low current, or low voltage with high current.',
          run: function (a) { st(a, 'plant city r form f0', -1); a.flash(ROWS[0]); }, wait: 4000 },
        { line: [5], say: 'Current heats the wires. The loss is <b>I² × R</b>, so it grows with the <b>square</b> of the current.',
          run: function (a) { st(a, 'plant city r form f0 f1', -1); a.flash(ROWS[1]); }, wait: 3600 },
        { line: [7], say: 'At <b>50 kV</b> the line carries 2,000 A and loses <b>20 MW</b> as heat: a fifth of the power never arrives.',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 s0', 0); a.send(p + 'plant', p + 'city', '100 MW'); }, wait: 4000 },
        { line: [8], say: 'At <b>100 kV</b> the current halves to 1,000 A, and the loss falls <b>four times</b>, to 5 MW.',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 s0 s1', 1); a.send(p + 'plant', p + 'city', '100 MW'); }, wait: 3800 },
        { line: [9], say: 'At <b>500 kV</b> only 200 A flows. The loss is just <b>0.2 MW</b>, and the city receives 99.8 MW.',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 s0 s1 s2', 2); a.send(p + 'plant', p + 'city', '100 MW'); }, wait: 3800 },
        { line: [11], say: '<b>Ten times the voltage</b> gives a tenth of the current and a <b>hundredth</b> of the loss. That is why bulk power travels at high voltage.',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 f2 s0 s1 s2', 2); a.flash(ROWS[2]); }, wait: 4200 },
        { line: [13, 14], say: 'Higher voltage has its own costs: taller towers, wider clearances, more insulation, and transformers at both ends. Grids settle on a few standard levels.',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 f2 s0 s1 s2 lim', 2); }, wait: 4200 },
        { line: [16], say: 'High voltage, low current, small losses. Real grids still lose a few percent of their energy on the way, mostly as heat in lines and transformers.',
          run: function (a) { st(a, 'plant city r cur heat form f0 f1 f2 s0 s1 s2 lim moral', 2); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. kW, kWh and the daily load curve ======================= */
  (function () {
    var p = P + 'c3-', ids = mk(p);
    /* Midori City, one weekday: average demand in each hour, MW (hour 0 = 00:00-01:00) */
    var D = [520, 500, 490, 485, 490, 520, 600, 700, 780, 820, 840, 850, 845, 860, 870, 880, 890, 930, 960, 940, 880, 780, 680, 580];
    var SUM = D.reduce(function (s, v) { return s + v; }, 0);
    var PEAK = Math.max.apply(null, D), PH = D.indexOf(PEAK);
    var LOW = Math.min.apply(null, D), LH = D.indexOf(LOW);
    var AVG = Math.round(SUM / 24), LF = Math.round(100 * SUM / 24 / PEAK);
    var RAMP = D[9] - D[5], TOP = 900, TOPH = D.filter(function (v) { return v > TOP; }).length;
    if (D.length !== 24 || SUM !== 17690 || PEAK !== 960 || PH !== 18 || LOW !== 485 || LH !== 3 || AVG !== 737 || LF !== 77 || RAMP !== 300 || TOPH !== 3) throw new Error('load-curve: data');

    var X = function (h) { return 70 + 20 * h; }, Y = function (v) { return 360 - 0.28 * v; };
    var pts = D.map(function (v, h) { return X(h) + ' ' + Y(v).toFixed(1); });
    var curve = 'M ' + pts.join(' L ');
    var area = curve + ' L ' + X(23) + ' 360 L ' + X(0) + ' 360 Z';
    var topArea = 'M ' + D.map(function (v, h) { return X(h) + ' ' + Y(Math.max(v, TOP)).toFixed(1); }).join(' L ') + ' Z';
    var ROWS = ids('rv rp re ra rl');
    var SPS = ids('area top');
    var W = ids('curve base avg ramp topl');
    var ALL = ids('kw stats vdot vlbl pdot plbl rlbl tlbl moral ax0 ax1 ax2 hx0 hx1 hx2 hx3 hx4 axes').concat(ROWS);
    var html = svg(
      tf('<path id="{0}axes" class="{1}axis {1}sp" d="M 62 80 L 62 360 L 540 360"></path>', p, P) +
      tf('<path id="{0}area" class="{1}area {1}sp" d="{2}"></path>', p, P, area) +
      tf('<path id="{0}top" class="{1}area {1}redf {1}sp" d="{2}"></path>', p, P, topArea) +
      wire(p + 'curve', curve, { cls: P + 'wb ' + P + 'thick', marker: 'none' }) +
      wire(p + 'base', 'M 66 ' + Y(LOW).toFixed(1) + ' L 536 ' + Y(LOW).toFixed(1), { cls: P + 'wg ' + P + 'dash', marker: 'none' }) +
      wire(p + 'avg', 'M 66 ' + Y(AVG).toFixed(1) + ' L 536 ' + Y(AVG).toFixed(1), { cls: P + 'wp ' + P + 'dash', marker: 'none' }) +
      wire(p + 'topl', 'M 66 ' + Y(TOP).toFixed(1) + ' L 536 ' + Y(TOP).toFixed(1), { cls: P + 'wr ' + P + 'dash', marker: 'none' }) +
      wire(p + 'ramp', 'M ' + (X(5) - 6) + ' ' + (Y(D[5]) + 18).toFixed(1) + ' L ' + (X(9) - 6) + ' ' + (Y(D[9]) + 18).toFixed(1), { cls: P + 'wa ' + P + 'thick' })
    );
    [0, 500, 1000].forEach(function (v, k) { html += I(p + 'ax' + k, 14, Y(v) - 8, fmt(v), { w: 42, cls: P + 'lbl hidden', style: 'text-align:right' }); });
    [0, 6, 12, 18, 24].forEach(function (h, k) { html += I(p + 'hx' + k, X(h) - 20, 366, (h < 10 ? '0' : '') + h + ':00', { w: 40, cls: P + 'lbl hidden', style: 'text-align:center' }); });
    html += I(p + 'vdot', X(LH) - 6, Y(LOW) - 6, '', { cls: P + 'c3-dot green hidden' });
    html += I(p + 'vlbl', X(LH) - 30, Y(LOW) + 12, tf('Valley <b>{0} MW</b>', LOW), { cls: P + 'chip green hidden' });
    html += I(p + 'pdot', X(PH) - 6, Y(PEAK) - 6, '', { cls: P + 'c3-dot red hidden' });
    html += I(p + 'plbl', X(PH) - 60, Y(PEAK) - 42, tf('Peak <b>{0} MW</b>', PEAK), { cls: P + 'chip red hidden' });
    html += I(p + 'rlbl', X(8) + 10, Y(D[8]) + 56, tf('+{0} MW in 4 h', RAMP), { cls: P + 'chip amber hidden' });
    html += I(p + 'tlbl', X(4), Y(TOP) - 34, tf('Above {0} MW: only {1} h a day', TOP, TOPH), { cls: P + 'chip red hidden' });
    html += box(p + 'kw', 556, 40, 228, hd('Power vs energy') + field('1 kW for 3 h', '3 kWh') + field('3 kW for 1 h', '3 kWh') +
      '<small>kW = how fast energy is used · kWh = how much in total</small>', 'blue');
    html += box(p + 'stats', 556, 40, 228, hd('Midori City · one day') +
      tf('<div id="{0}">', ROWS[0]) + field('Valley', LOW + ' MW') + '</div>' +
      tf('<div id="{0}">', ROWS[1]) + field('Peak', PEAK + ' MW') + '</div>' +
      tf('<div id="{0}">', ROWS[2]) + field('Energy', fmt(SUM) + ' MWh') + '</div>' +
      tf('<div id="{0}">', ROWS[3]) + field('Average', AVG + ' MW') + '</div>' +
      tf('<div id="{0}">', ROWS[4]) + field('Load factor', LF + '%') + '</div>', 'gray');
    html += moral(p + 'moral', 'Energy pays the bills; the peak sizes the grid.');

    var CHART = 'axes ax0 ax1 ax2 hx0 hx1 hx2 hx3 hx4';
    var st = function (a, on, w, sp) {
      paint(a, ALL, ids(on));
      wires(a, W, ids(w));
      mark(a, SPS, ids(sp || ''), P + 'on');
      if (on.indexOf('axes') >= 0) a.add(p + 'axes', P + 'on'); else a.rm(p + 'axes', P + 'on');
    };

    S.push({
      level: 'core', id: 'load-curve', title: 'kW, kWh and the Daily Load Curve', pillar: 'Demand', file: 'load-curve.md',
      tag: 'Power (<b>kW</b>) is a rate and energy (<b>kWh</b>) is an amount. The day\'s <b>load curve</b> shows both, and the peak decides how big the grid must be.',
      code: [
        '# kW and kWh',
        'kW: power, a rate (like speed)',
        'kWh: energy, an amount (like distance)',
        '1 kW × 3 h = 3 kW × 1 h = 3 kWh',
        '',
        '# Load curve (Midori City, one weekday)',
        'Demand hour by hour, in MW',
        'Valley 03:00: 485 MW (base load)',
        'Morning ramp 05:00 → 09:00: +300 MW',
        'Peak 18:00: 960 MW',
        '',
        'Energy = area under the curve = 17,690 MWh',
        'Average 737 MW · load factor 77%',
        '',
        '# Why the peak matters',
        'Capacity above 900 MW is used 3 h a day',
        '',
        'Takeaway: energy pays the bills; the peak sizes the grid'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2, 3], say: 'Power (<b>kW</b>) is a rate, like speed. Energy (<b>kWh</b>) is an amount, like distance: 1 kW for 3 hours and 3 kW for 1 hour are both <b>3 kWh</b>.',
          run: function (a) { st(a, 'kw', ''); a.flash(p + 'kw'); }, wait: 4200 },
        { line: [5, 6], say: 'Here is Midori City\'s demand over one weekday, hour by hour, in MW. This shape is the <b>load curve</b>.',
          run: function (a) { st(a, CHART + ' stats', 'curve'); }, wait: 3600 },
        { line: [7], say: 'At 03:00 demand bottoms out at <b>485 MW</b>. This always-on part is the <b>base load</b>.',
          run: function (a) { st(a, CHART + ' stats rv vdot vlbl', 'curve base'); }, wait: 3600 },
        { line: [8], say: 'From 05:00 to 09:00 demand climbs <b>300 MW</b> as the city wakes up. Plants must <b>ramp up</b> to follow it.',
          run: function (a) { st(a, CHART + ' stats rv vdot vlbl rlbl', 'curve base ramp'); }, wait: 3600 },
        { line: [9], say: 'The <b>peak</b> comes at 18:00: <b>960 MW</b>, when offices, homes, shops and lights all overlap.',
          run: function (a) { st(a, CHART + ' stats rv rp vdot vlbl pdot plbl', 'curve base'); a.flash(p + 'pdot'); }, wait: 3600 },
        { line: [11], say: 'Energy is the <b>area under the curve</b>. Adding up the 24 hours gives <b>17,690 MWh</b> for the day.',
          run: function (a) { st(a, CHART + ' stats rv rp re pdot plbl', 'curve', 'area'); }, wait: 3800 },
        { line: [12], say: 'Spread evenly, that is an <b>average of 737 MW</b>. Average ÷ peak is the <b>load factor</b>: 77%. Higher means the grid is used more evenly.',
          run: function (a) { st(a, CHART + ' stats rv rp re ra rl pdot plbl', 'curve avg', 'area'); }, wait: 4200 },
        { line: [14, 15], say: 'The grid must still be built for the peak. The capacity above 900 MW is needed for only <b>3 hours</b> a day, so it is costly per kWh.',
          run: function (a) { st(a, CHART + ' stats rv rp re ra rl tlbl', 'curve topl', 'top'); }, wait: 4200 },
        { line: [17], say: 'Energy pays the bills; the peak sizes the grid. Flattening the peak is worth real money, which is where demand response comes in later.',
          run: function (a) { st(a, CHART + ' stats rv rp re ra rl tlbl moral', 'curve topl', 'top'); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'value-chain': {
      facts: [
        ['Generation', 'Power plants of every kind; in Japan generation is open to competition.'],
        ['Transmission', 'High-voltage lines (in Japan up to 500 kV AC) and their substations.'],
        ['Distribution', 'Local networks at 6.6 kV and below, down to 100 V / 200 V for homes.'],
        ['Network charge', 'The regulated fee retailers pay grid companies to use the wires (託送料金 takusō ryōkin, "wheeling charge").'],
        ['Retail', 'Selling power to customers and billing them; open to all customers in Japan since 2016.']
      ],
      pitfalls: [
        'Thinking power is stored in the grid like water in a tank: supply must match use every moment.',
        'Mixing up the retailer (who bills you) with the grid company (who owns the wires and fixes outages).',
        'Assuming a cheaper retailer means different wires: every retailer uses the same network.'
      ],
      uses: [
        'Utility IT projects are scoped by part of the chain: generation, grid (T&D) or retail systems.',
        'Retail price plans are built from energy cost + network charge + surcharges + margin.'
      ],
      interview: [
        { q: 'Why is the grid a regulated monopoly when generation and retail are competitive?', a: 'Building two sets of wires to every house would waste money, so one company runs the network under regulated charges and must give every generator and retailer fair access.' },
        { q: 'Walk me through what happens between a power plant and a socket.', a: 'The plant generates at around 20 kV, a transformer steps it up for transmission, substations step it down in stages to 6.6 kV, and pole transformers make 100/200 V for homes.' }
      ]
    },
    'high-voltage': {
      facts: [
        ['P = V × I', 'Power equals voltage times current (for AC, also times the power factor).'],
        ['Loss = I² × R', 'Resistive (Joule) loss; doubling the current makes four times the heat.'],
        ['Transformer', 'Changes AC voltage up or down with very little loss; the reason grids use AC.'],
        ['HVDC', 'High-voltage direct current: used for long links, undersea cables and joining grids that are not in step.']
      ],
      pitfalls: [
        'Forgetting that real lines are three-phase AC: the simple model shows the trend, not exact numbers.',
        'Thinking higher voltage is always better: insulation, towers and transformers add cost.',
        'Treating all losses as line heat: transformers and other equipment lose energy too.'
      ],
      uses: [
        'Grid planners pick voltage levels and conductor sizes by trading capital cost against years of losses.',
        'Loss figures feed tariffs and the "loss factor" used when settling energy between areas.'
      ],
      interview: [
        { q: 'Why does raising voltage tenfold cut losses about a hundredfold?', a: 'For the same power the current drops tenfold, and loss is I² × R, so the loss drops by ten squared.' },
        { q: 'Why not use the highest voltage everywhere?', a: 'Equipment cost, clearance and safety grow with voltage; near customers you need low voltage anyway, so grids step down in stages.' }
      ]
    },
    'load-curve': {
      facts: [
        ['kW / MW', 'Power: the rate of energy use at one moment.'],
        ['kWh / MWh', 'Energy: power × time; what most bills charge for.'],
        ['Load curve', 'Demand over time, usually by hour or by 30-minute slot.'],
        ['Load factor', 'Average demand ÷ peak demand over a period.'],
        ['Base / peak load', 'The always-on floor of demand / the highest point of the day or year.']
      ],
      pitfalls: [
        'Writing "kW per hour": kW is already a rate; energy is kWh.',
        'Sizing the grid for average demand instead of the peak plus a reserve.',
        'Forgetting seasons: in Japan the yearly peak is usually on a hot summer afternoon or a cold winter day.'
      ],
      uses: [
        'Business customers often pay a demand charge based on their peak kW, plus energy in kWh.',
        'Grid operators publish demand curves and forecasts for every area, often by the hour.'
      ],
      interview: [
        { q: 'A factory uses 2,400 kWh in a day with a 200 kW peak. What is its load factor?', a: 'Average = 2,400 ÷ 24 = 100 kW, so the load factor is 100 ÷ 200 = 50%.' },
        { q: 'Why is a peaky load expensive to serve?', a: 'Plants and wires must be built for the peak but sit idle most of the day, so their cost is spread over few kWh.' }
      ]
    }
  });
})();
