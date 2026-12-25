/* Water & Utilities track: Intermediate lessons (level 'mid'):
 * inside a treatment plant (with water-quality monitoring), district metered areas and night flow,
 * and the systems and data of a water utility (SCADA, GIS, smart meters) with its KPIs.
 * Stage is 800 x 450 px; NOTES panel, step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state; every number comes from the fixed data below, with checks that throw.
 * People, companies and figures are fictional examples. Every class and id starts with twaterutili- (CSS: intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'twaterutili-';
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
  var box = function (id, x, y, w, html, t, more, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Inside a treatment plant ======================= */
  (function () {
    var p = P + 'm1-', ids = mk(p);
    var STAGES = [
      ['Intake', 'screens keep out debris', 'gray'],
      ['Coagulation', 'PAC makes particles stick', 'blue'],
      ['Flocculation', 'slow mixing grows flocs', 'blue'],
      ['Sedimentation', 'flocs settle out', 'blue'],
      ['Sand filter', 'traps the finest particles', 'blue'],
      ['Chlorination', 'kills germs', 'green']
    ];
    var TURB = [15, 2.0, 0.05], STORM = 120;            /* turbidity (example units): raw, settled, filtered; raw after a storm */
    var PAC = [20, 45];                                  /* coagulant dose mg/L: normal, storm */
    var CL = [1.2, 0.6, 0.3], CLMIN = 0.1;               /* free chlorine mg/L: plant, reservoir, far tap; legal minimum at the tap */
    var CLPLACE = ['Plant', 'Reservoir', 'Far tap'];
    if (CL.some(function (c) { return c < CLMIN; }) || TURB[0] / TURB[2] !== 300 || STAGES.length !== 6) throw new Error('treatment: data');

    var SX = function (k) { return 20 + 126 * k; }, SW = 114;
    var B = ids('s0 s1 s2 s3 s4 s5'), WS = ids('w0 w1 w2 w3 w4');
    /* chlorine chart */
    var CX = [92, 252, 412], Y0 = 336, YS = 120;          /* y = Y0 - value * YS */
    var cy = function (v) { return Math.round(Y0 - v * YS); };
    var html = svg(WS.map(function (id, k) {
      return wire(id, 'M ' + (SX(k) + SW + 1) + ' 58 L ' + (SX(k + 1) - 3) + ' 58', { cls: P + 'wb' });
    }).join('') +
      tf('<g id="{0}" class="{1}sp">', p + 'chart', P) +
      tf('<path class="{0}axis" d="M 56 176 L 56 {1} L 450 {1}"/>', P, Y0) +
      tf('<path class="{0}thr" d="M 56 {1} L 450 {1}"/>', P, cy(CLMIN)) +
      tf('<polyline class="{0}curve" points="{1}"/>', P, CX.map(function (x, k) { return x + ',' + cy(CL[k]); }).join(' ')) +
      [0, 0.5, 1].map(function (v) { return tf('<text class="{0}svt" x="50" y="{1}" text-anchor="end">{2}</text>', P, cy(v) + 4, v); }).join('') +
      '</g>');
    STAGES.forEach(function (s, k) {
      html += box(B[k], SX(k), 22, SW, hd(s[0]) + '<small>' + s[1] + '</small>', s[2], P + 'node', 72);
    });
    html += chip(p + 't0', SX(0), 104, SW, '', 'amber');
    html += chip(p + 'pac', SX(1), 104, SW, '', 'blue');
    html += chip(p + 't1', SX(3), 104, SW, 'Turbidity ' + TURB[1], 'blue');
    html += chip(p + 't2', SX(4), 104, SW, 'Turbidity ' + TURB[2], 'green');
    html += chip(p + 'cl', SX(5), 104, SW, 'Chlorine ' + CL[0] + ' mg/L', 'green');
    html += I(p + 'ct', 60, 150, 'Free chlorine along the pipes (mg/L)', { cls: P + 'lbl hidden' });
    CL.forEach(function (c, k) {
      html += I(p + 'cd' + k, CX[k] - 6, cy(c) - 6, '', { cls: P + 'dot green hidden' });
      html += I(p + 'cv' + k, CX[k] - 50, Y0 + 8, '<b>' + CLPLACE[k] + '</b> ' + c, { w: 100, cls: P + 'lbl hidden', style: 'text-align:center' });
    });
    html += I(p + 'min', 300, cy(CLMIN) - 18, 'minimum ' + CLMIN + ' at the tap', { cls: P + 'lbl hidden', style: 'color:var(--red)' });
    html += box(p + 'mon', 490, 150, 290, hd('Online monitoring, every minute') +
      [['Turbidity', 'blue'], ['Residual chlorine', 'green'], ['pH and conductivity', 'purple'], ['Fish tank: early warning of toxic spills', 'amber']].map(function (r) {
        return tf('<div class="{0} {1}row"><i class="{1}sw"></i><b>{2}</b></div>', r[1], P, r[0]);
      }).join(''), 'gray');
    html += box(p + 'storm', 490, 290, 290, hd('Storm alarm') + '<small>Raw turbidity jumps from ' + TURB[0] + ' to ' + STORM +
      '. Operators raise the coagulant dose from ' + PAC[0] + ' to ' + PAC[1] + ' mg/L; filtered water stays at ' + TURB[2] + '.</small>', 'red');
    html += moral(p + 'moral', 'A chain of barriers, with sensors on every link.');
    var CHART = ids('ct min cd0 cd1 cd2 cv0 cv1 cv2');
    var ALL = B.concat(ids('t0 pac t1 t2 cl mon storm moral'), CHART);

    var st = function (a, n, on, o) {
      o = o || {};
      paint(a, ALL, B.slice(0, n).concat(ids(on), o.chart ? CHART : []));
      wires(a, WS, WS.slice(0, Math.max(0, n - 1)));
      mark(a, [p + 'chart'], o.chart ? [p + 'chart'] : [], P + 'on');
      a.text(p + 't0', 'Turbidity ' + (o.storm ? STORM : TURB[0]));
      tone(a, p + 't0', o.storm ? 'red' : 'amber');
      a.text(p + 'pac', 'PAC ' + (o.storm ? PAC[1] : PAC[0]) + ' mg/L');
      mark(a, B, o.hl === undefined ? [] : [B[o.hl]], P + 'hl');
    };

    S.push({
      level: 'mid', id: 'treatment', title: 'Inside a Treatment Plant', pillar: 'Treatment', file: 'treatment.md',
      tag: 'A conventional plant removes particles in stages, then <b>disinfects</b>; online sensors check the water at every step.',
      code: [
        '# Inside a treatment plant',
        'Intake: screens keep out leaves and fish',
        'Coagulation: PAC makes tiny particles stick',
        'Flocculation: slow mixing grows flocs',
        'Sedimentation: flocs settle; turbidity 15 → 2.0',
        'Rapid sand filter: turbidity 2.0 → 0.05',
        'Chlorination: 1.2 mg/L leaves the plant',
        '',
        '# Chlorine in the pipes',
        'Plant 1.2 → reservoir 0.6 → far tap 0.3 mg/L',
        'Japan: at least 0.1 mg/L free chlorine at the tap',
        '',
        '# Online monitoring',
        'turbidity · residual chlorine · pH · conductivity',
        'plus fish tanks that react to toxic spills',
        '',
        '# After a storm',
        'Raw turbidity 15 → 120: raise PAC 20 → 45 mg/L',
        '',
        '# Takeaway',
        'A chain of barriers, with sensors on every link'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'River water enters through <b>screens</b>. Its cloudiness, the <b>turbidity</b>, is 15 on a normal day (example units).',
          run: function (a) { st(a, 1, 't0', { hl: 0 }); }, wait: 3400 },
        { line: [2], say: 'A <b>coagulant</b> such as PAC (polyaluminium chloride) cancels the charges that keep tiny particles apart, so they can stick together.',
          run: function (a) { st(a, 2, 't0 pac', { hl: 1 }); }, wait: 3800 },
        { line: [3], say: '<b>Flocculation</b>: gentle paddles mix slowly, and the particles grow into soft clumps called <b>flocs</b>.',
          run: function (a) { st(a, 3, 't0 pac', { hl: 2 }); }, wait: 3400 },
        { line: [4], say: 'In <b>sedimentation</b> basins the heavy flocs settle to the bottom. Turbidity falls from 15 to <b>2.0</b>.',
          run: function (a) { st(a, 4, 't0 pac t1', { hl: 3 }); a.flash(p + 't1'); }, wait: 3400 },
        { line: [5], say: 'A <b>rapid sand filter</b> catches what is left: turbidity <b>0.05</b>. Filters are washed backwards every day or two.',
          run: function (a) { st(a, 5, 't0 pac t1 t2', { hl: 4 }); a.flash(p + 't2'); }, wait: 3600 },
        { line: [6], say: '<b>Chlorine</b> kills germs. The plant doses enough that some stays in the water: <b>1.2 mg/L</b> leaves the plant.',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl', { hl: 5 }); a.flash(p + 'cl'); }, wait: 3600 },
        { line: [8, 9, 10], say: 'Chlorine is used up along the pipes: 0.6 at the reservoir, 0.3 at the far tap. In Japan at least <b>0.1 mg/L</b> must remain at the tap.',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl', { chart: 1 }); a.flash(p + 'min'); }, wait: 4200 },
        { line: [12, 13, 14], say: '<b>Online sensors</b> report every minute to the control room, at the plant and out in the network. Many plants also keep fish in raw water as a living alarm.',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl mon', { chart: 1 }); a.flash(p + 'mon'); }, wait: 4200 },
        { line: [16, 17], say: 'After a storm raw turbidity jumps to <b>120</b>. Operators raise the coagulant dose to 45 mg/L, and the filtered water stays at 0.05.',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl mon storm', { chart: 1, storm: 1, hl: 1 }); a.flash(ids('t0 pac')); }, wait: 4200 },
        { line: [19, 20], say: 'No single step is perfect; together they make safe water. That is why every barrier has a sensor and an alarm.',
          run: function (a) { st(a, 6, 't0 pac t1 t2 cl mon storm moral', { chart: 1, storm: 1 }); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. District metered areas and night flow ======================= */
  (function () {
    var p = P + 'm2-', ids = mk(p);
    /* inflow to DMA Hinode-3, m³/h, hour 0 … 23 */
    var FLOW = [30, 25, 23, 22, 22, 26, 48, 80, 85, 70, 62, 60, 62, 58, 55, 56, 60, 72, 85, 88, 78, 62, 48, 36];
    var DAY = FLOW.reduce(function (s, v) { return s + v; }, 0);
    var MNF = Math.min.apply(null, FLOW), MNFH = FLOW.indexOf(MNF);
    var HOMES = 2000, LPH = 1.7, NONDOM = 2.6;           /* legitimate night use: litres per home per hour + businesses m³/h */
    var LEGIT = Math.round((HOMES * LPH / 1000 + NONDOM) * 10) / 10;
    var LEAKH = MNF - LEGIT;
    var NDF = 20;                                         /* night-day factor: hours, below 24 because daytime pressure is lower */
    var LEAKD = LEAKH * NDF;
    var SHARE = Math.round(100 * LEAKD / DAY);
    /* DMAs: [name, connections, leakage m³/day] */
    var DMAS = [['Hinode-1', 1500, 60], ['Hinode-2', 1800, 99], ['Hinode-3', HOMES, LEAKD]];
    var LPC = DMAS.map(function (d) { return Math.round(d[2] * 1000 / d[1]); });
    var MNF2 = 12, LEAK2 = (MNF2 - LEGIT) * NDF;
    if (DAY !== 1313 || MNF !== 22 || MNFH !== 3 || LEGIT !== 6 || LEAKH !== 16 || LEAKD !== 320 || SHARE !== 24 ||
      LPC.join() !== '40,55,160' || LEAK2 !== 120) throw new Error('night-flow: data');

    /* chart geometry */
    var X0 = 352, XW = 18, YB = 214, YK = 1.8;
    var hx = function (h) { return X0 + XW * h; }, fy = function (v) { return Math.round(YB - v * YK); };
    var pts = FLOW.map(function (v, h) { return hx(h) + ',' + fy(v); }).join(' ');
    var band = function (lo, hi, cls) {
      return tf('<path class="{0}" d="M {1} {2} L {3} {2} L {3} {4} L {1} {4} Z"/>', cls, hx(1), fy(hi), hx(5), fy(lo));
    };
    var html = svg(
      tf('<g id="{0}" class="{1}sp">', p + 'chart', P) +
      tf('<path class="{0}axis" d="M {1} 34 L {1} {2} L {3} {2}"/>', P, X0, YB, hx(23) + 6) +
      [0, 6, 12, 18].map(function (h) { return tf('<text class="{0}svt" x="{1}" y="{2}" text-anchor="middle">{3}:00</text>', P, hx(h), YB + 15, (h < 10 ? '0' : '') + h); }).join('') +
      [0, 50, 100].map(function (v) { return tf('<text class="{0}svt" x="{1}" y="{2}" text-anchor="end">{3}</text>', P, X0 - 5, fy(v) + 4, v); }).join('') +
      tf('<polyline class="{0}curve" points="{1}"/>', P, pts) + '</g>' +
      tf('<g id="{0}" class="{1}sp">', p + 'legit', P) + band(0, LEGIT, P + 'fillg') + '</g>' +
      tf('<g id="{0}" class="{1}sp">', p + 'leak', P) + band(LEGIT, MNF, P + 'fillr') + '</g>');
    /* DMA map */
    html += box(p + 'd0', 20, 20, 135, hd(DMAS[0][0]) + '<small>' + fmt(DMAS[0][1]) + ' connections</small>', 'gray', '', 78);
    html += box(p + 'd1', 165, 20, 135, hd(DMAS[1][0]) + '<small>' + fmt(DMAS[1][1]) + ' connections</small>', 'gray', '', 78);
    html += box(p + 'd2', 20, 108, 280, hd(DMAS[2][0]) + '<small>' + fmt(DMAS[2][1]) + ' connections · one metered inlet, boundary valves closed</small>', 'blue', '', 84);
    html += chip(p + 'meter', 236, 94, 64, 'Ⓜ inlet', 'blue');
    html += I(p + 'ylab', X0 - 30, 16, 'Inflow, m³/h', { cls: P + 'lbl hidden' });
    html += chip(p + 'pk', hx(19) - 66, fy(FLOW[19]) - 30, 132, 'evening peak ' + FLOW[19], 'amber');
    html += I(p + 'mnfd', hx(MNFH) - 6, fy(MNF) - 6, '', { cls: P + 'dot red hidden' });
    html += chip(p + 'mnf', hx(MNFH) - 40, fy(MNF) - 52, 128, 'MNF ' + MNF + ' m³/h at 03:00', 'red');
    html += box(p + 'calc', 20, 206, 290, hd('Night flow, Hinode-3') +
      field('Minimum night flow', MNF + ' m³/h') + field('Legitimate night use', LEGIT.toFixed(1) + ' m³/h', p + 'lg') +
      field('Leakage', LEAKH + ' m³/h', p + 'lk') + field('Per day (× ' + NDF + ' h)', '–', p + 'ld'), 'gray');
    html += box(p + 'rank', 330, 246, 450, hd('Leakage per connection per day') + DMAS.map(function (d, k) {
      return tf('<div class="{0}m2-r"><b>{1}</b>', P, d[0]) + tf('<span class="{0}hbar {1}"><i style="--v:{2}"></i></span>', P, k === 2 ? 'red' : 'gray', Math.round(100 * LPC[k] / 180)) +
        tf('<em>{0} L</em></div>', LPC[k]);
    }).join(''), 'gray');
    html += chip(p + 'fix', 330, 360, 450, '', 'green');
    html += moral(p + 'moral', 'The 3 a.m. number tells you where the leaks are.');
    var ALL = ids('d0 d1 d2 meter ylab pk mnfd mnf calc rank fix moral');
    var SPS = ids('chart legit leak');

    var st = function (a, on, sp, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      mark(a, SPS, ids(sp || ''), P + 'on');
      a.text(p + 'ld', o.day ? fmt(LEAKD) + ' m³ · ' + SHARE + '%' : '–');
      tone(a, p + 'd2', o.red ? 'red' : 'blue');
      a.text(p + 'fix', tf('After repairs: MNF {0} → leakage {1} m³/day (was {2})', MNF2, LEAK2, LEAKD));
    };

    S.push({
      level: 'mid', id: 'night-flow', title: 'District Metered Areas and Night Flow', pillar: 'Leak detection', file: 'night-flow.md',
      tag: 'Split the network into metered zones and read the inflow at <b>3 a.m.</b>: what customers cannot explain is leakage.',
      code: [
        '# District metered areas (DMAs)',
        'Zones of 500–3,000 connections',
        'Boundary valves closed, one or two metered inlets',
        'The inlet meter logs flow every 15 minutes',
        '',
        '# One day in Hinode-3',
        'Peaks: morning and evening',
        'Minimum night flow (MNF): 22 m³/h at 03:00',
        '',
        '# Leakage from the night flow',
        'Legitimate night use: 2,000 homes × 1.7 L/h + 2.6 = 6.0 m³/h',
        'Leakage = 22 − 6 = 16 m³/h',
        '× 20 hours (night pressure is higher) = 320 m³/day',
        '= 24% of the 1,313 m³ that entered',
        '',
        '# Rank the zones',
        'Litres per connection per day: 40 · 55 · 160',
        'After repairs: MNF 12 → 120 m³/day',
        '',
        '# Takeaway',
        'The 3 a.m. number tells you where the leaks are'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Split the network into <b>district metered areas</b>: close the boundary valves so each zone is fed through one or two metered inlets.',
          run: function (a) { st(a, 'd0 d1 d2 meter'); a.flash(p + 'meter'); }, wait: 4000 },
        { line: [3, 5], say: 'The inlet meter logs flow every 15 minutes. Here is one day in <b>Hinode-3</b>, by the hour.',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab', 'chart'); }, wait: 3400 },
        { line: [6], say: 'The shape follows people: a morning peak, a long day, and an <b>evening peak</b> of 88 m³/h.',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab pk', 'chart'); a.flash(p + 'pk'); }, wait: 3400 },
        { line: [7], say: 'At 3 a.m. most people sleep, yet water still flows: the <b>minimum night flow</b> is 22 m³/h.',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf', 'chart'); a.flash(p + 'mnf'); }, wait: 3600 },
        { line: [9, 10], say: 'Some night use is real: toilets, night shifts, a hospital. Estimated from the homes and businesses in the zone, it is <b>6.0 m³/h</b>.',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf calc', 'chart legit'); a.flash(p + 'lg'); }, wait: 4000 },
        { line: [11], say: 'What is left is <b>leakage</b>: 22 − 6 = <b>16 m³/h</b>, flowing out of holes day and night.',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf calc', 'chart legit leak', { red: 1 }); a.flash(p + 'lk'); }, wait: 3600 },
        { line: [12, 13], say: 'Pressure is higher at night, so leaks run faster then. Multiply by about <b>20 hours</b>, not 24: 320 m³ a day, <b>24%</b> of what entered.',
          run: function (a) { st(a, 'd0 d1 d2 meter ylab mnfd mnf calc', 'chart legit leak', { red: 1, day: 1 }); a.flash(p + 'ld'); }, wait: 4200 },
        { line: [15, 16], say: 'Compare zones fairly in <b>litres per connection per day</b>: 40, 55 and 160. Hinode-3 gets the leak crews first.',
          run: function (a) { st(a, 'd0 d1 d2 meter calc rank', '', { red: 1, day: 1 }); a.flash(p + 'rank'); }, wait: 4000 },
        { line: [17], say: 'After repairs the night flow drops to <b>12 m³/h</b>. Watching it every night shows new bursts within days, not months.',
          run: function (a) { st(a, 'd0 d1 d2 meter calc rank fix', '', { day: 1 }); a.flash(p + 'fix'); }, wait: 3800 },
        { line: [19, 20], say: 'District metering turns one big, invisible loss into small zones you can measure, rank and fix.',
          run: function (a) { st(a, 'd0 d1 d2 meter calc rank fix moral', '', { day: 1 }); }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Systems, data and KPIs ======================= */
  (function () {
    var p = P + 'm3-', ids = mk(p);
    var FIELD = [
      ['f0', 'Sensors', 'flow, pressure, level, quality'],
      ['f1', 'Pump stations', 'PLC / RTU controllers'],
      ['f2', 'Smart meters', 'hourly reads by radio'],
      ['f3', 'Acoustic loggers', 'listen for leaks at night']
    ];
    var SYS = [
      ['y0', 'SCADA + historian', 'watch and control in real time', 'purple'],
      ['y1', 'AMI head-end + MDM', 'collect and check meter reads', 'blue'],
      ['y2', 'GIS', 'every pipe, valve and hydrant', 'green'],
      ['y3', 'Billing (CIS)', 'customers, meters, bills', 'amber'],
      ['y4', 'Work management', 'repairs and work orders', 'gray']
    ];
    var KPIS = [
      ['NRW', '% of input'], ['Leakage', 'L/connection/day'], ['Breaks', 'per 100 km a year'],
      ['Renewal rate', '% of mains a year'], ['Water quality', '% of tests passed'], ['Cost recovery', '% of cost']
    ];
    if (FIELD.length !== 4 || SYS.length !== 5 || KPIS.length !== 6) throw new Error('water-systems: data');

    var FY = function (k) { return 24 + 68 * k; }, YY = function (k) { return 16 + 68 * k; };
    /* wires: field → systems, systems → platform */
    var WF = ids('a0 a1 a2 a3'), WY = ids('b0 b1 b2 b3 b4');
    var PX = 560, PY = 30, PH = 96;
    var html = svg(
      wire(WF[0], 'M 182 ' + (FY(0) + 30) + ' L 246 ' + (YY(0) + 22), { cls: P + 'wp' }) +
      wire(WF[1], 'M 182 ' + (FY(1) + 30) + ' L 246 ' + (YY(0) + 40), { cls: P + 'wp' }) +
      wire(WF[2], 'M 182 ' + (FY(2) + 30) + ' L 246 ' + (YY(1) + 30), { cls: P + 'wb' }) +
      wire(WF[3], 'M 182 ' + (FY(3) + 30) + ' C 214 ' + (FY(3) + 30) + ', 214 356, 250 356 L 522 356 L 522 ' + (PY + PH - 10) + ' L ' + (PX - 4) + ' ' + (PY + PH - 10), { cls: P + 'wa' }) +
      WY.map(function (id, k) {
        return wire(id, 'M 474 ' + (YY(k) + 28) + ' L ' + (PX - 4) + ' ' + (PY + 20 + 14 * k), { cls: P + 'w' + ['p', 'b', 'g', 'a', 'm'][k] });
      }).join(''));
    FIELD.forEach(function (f, k) { html += box(p + f[0], 20, FY(k), 160, hd(f[1]) + '<small>' + f[2] + '</small>', 'gray', '', 62); });
    SYS.forEach(function (s, k) { html += box(p + s[0], 250, YY(k), 222, hd(s[1]) + '<small>' + s[2] + '</small>', s[3], '', 58); });
    html += chip(p + 'dmz', 482, YY(0) + 2, 70, 'DMZ', 'red');
    html += box(p + 'ot', 20, 302, 166, hd('OT security') + '<small>SCADA stays on its own network; data leaves only as a one-way copy.</small>', 'red');
    html += box(p + 'plat', PX, PY, 220, hd('Data platform') + '<small>joins everything by asset ID, meter ID and DMA ID</small>', 'blue', '', PH);
    html += box(p + 'use', PX, 140, 220, hd('Uses') + '<small>dashboards · hydraulic model · leak alerts · pipe risk scores</small>', 'green');
    html += box(p + 'kpi', PX, 222, 220, hd('Utility KPIs') + KPIS.map(function (k) {
      return tf('<div class="{0}m3-k"><b>{1}</b><span>{2}</span></div>', P, k[0], k[1]);
    }).join(''), 'purple');
    html += moral(p + 'moral', 'SCADA sees flow, GIS sees pipes, billing sees money: join them by ID.');
    var F = ids('f0 f1 f2 f3'), Y = ids('y0 y1 y2 y3 y4');
    var ALL = F.concat(Y, ids('dmz ot plat use kpi moral'));
    var st = function (a, on, w, hl) {
      paint(a, ALL, ids(on));
      wires(a, WF.concat(WY), ids(w || ''));
      mark(a, ALL, ids(hl || ''), P + 'hl');
    };
    var base = 'f0 f1 f2 f3 y0 y1 y2 y3 y4', bw = 'a0 a1 a2';

    S.push({
      level: 'mid', id: 'water-systems', title: 'SCADA, GIS and Smart Meters', pillar: 'Systems & KPIs', file: 'water-systems.md',
      tag: 'A utility runs on a handful of systems: <b>SCADA</b> for flows, <b>GIS</b> for pipes, <b>billing</b> for customers. Value comes from joining them.',
      code: [
        '# Field',
        'Sensors: flow, pressure, reservoir level, water quality',
        'Pump stations: PLC / RTU controllers',
        'Smart meters: hourly reads by radio',
        'Acoustic loggers: listen for leaks at night',
        '',
        '# Operational systems',
        'SCADA + historian: real-time control, every reading kept',
        'AMI head-end + MDM: collect and validate meter reads',
        'GIS: the asset register on a map',
        'Billing (CIS) and work management',
        '',
        '# Security',
        'SCADA on its own OT network; one-way copy out via a DMZ',
        '',
        '# Data platform',
        'Join by asset ID, meter ID and DMA ID',
        'Uses: dashboards, hydraulic model, alerts, risk scores',
        '',
        '# KPIs',
        'NRW % · leakage L/conn/day · breaks per 100 km',
        'renewal rate % · quality compliance % · cost recovery %',
        '',
        '# Takeaway',
        'Join SCADA, GIS and billing by ID'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Out in the network, <b>sensors</b> measure flow, pressure, reservoir levels and water quality.',
          run: function (a) { st(a, 'f0', '', 'f0'); }, wait: 3200 },
        { line: [2, 7], say: 'Controllers at pump stations (<b>PLC / RTU</b>) send readings to <b>SCADA</b>, where operators watch and switch pumps and valves. The <b>historian</b> keeps every reading.',
          run: function (a) { st(a, 'f0 f1 y0', 'a0 a1', 'y0'); }, wait: 4200 },
        { line: [3, 8], say: '<b>Smart meters</b> send hourly reads by radio to a head-end; the <b>MDM</b> checks and stores them. Japanese utilities are piloting them to replace manual readings every month or two.',
          run: function (a) { st(a, 'f0 f1 f2 y0 y1', bw, 'f2 y1'); }, wait: 4400 },
        { line: [9], say: '<b>GIS</b> holds every pipe as a line with its material, diameter and year laid: the utility\'s asset register.',
          run: function (a) { st(a, 'f0 f1 f2 y0 y1 y2', bw, 'y2'); }, wait: 3600 },
        { line: [10], say: '<b>Billing</b> knows customers and meters; <b>work management</b> records each repair, ideally against the GIS ID of the pipe.',
          run: function (a) { st(a, base, bw, 'y3 y4'); }, wait: 3800 },
        { line: [12, 13], say: 'SCADA controls physical plant, so it sits on its own <b>OT network</b>. Data leaves only as a one-way copy through a <b>DMZ</b>.',
          run: function (a) { st(a, base + ' dmz ot', bw, 'dmz ot'); }, wait: 4000 },
        { line: [15, 16], say: 'A <b>data platform</b> copies all of it and joins records by <b>asset ID, meter ID and DMA ID</b>. Acoustic loggers often report straight here.',
          run: function (a) { st(a, base + ' dmz ot plat f3', bw + ' a3 b0 b1 b2 b3 b4', 'plat'); }, wait: 4200 },
        { line: [17], say: 'On top: dashboards, a <b>hydraulic model</b> of the network, leak alerts and pipe risk scores.',
          run: function (a) { st(a, base + ' dmz ot plat f3 use', bw + ' a3 b0 b1 b2 b3 b4', 'use'); }, wait: 3600 },
        { line: [19, 20, 21], say: 'The joined data feeds the <b>KPIs</b> a utility reports: NRW, leakage per connection, breaks per 100 km, renewal rate, quality and cost recovery.',
          run: function (a) { st(a, base + ' dmz ot plat f3 use kpi', bw + ' a3 b0 b1 b2 b3 b4', 'kpi'); }, wait: 4400 },
        { line: [23, 24], say: 'Each system sees one side of the utility. Without shared IDs, every analysis starts with weeks of spreadsheet matching.',
          run: function (a) { st(a, base + ' dmz ot plat f3 use kpi moral', bw + ' a3 b0 b1 b2 b3 b4', ''); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'treatment': {
      facts: [
        ['Turbidity', 'Cloudiness of water caused by particles; the main control value through a plant.'],
        ['Coagulation / flocculation', 'Adding a coagulant so particles stick, then slow mixing to grow flocs.'],
        ['Rapid sand filtration', 'The most common Japanese treatment method after coagulation and settling.'],
        ['Free residual chlorine', 'Chlorine left in the water; Japan requires at least 0.1 mg/L at the tap.'],
        ['Advanced treatment', 'Ozone and activated carbon, added by some cities to remove taste, odour and trace chemicals.']
      ],
      pitfalls: [
        'Thinking more chlorine is always safer: too much causes taste complaints and by-products.',
        'Ignoring the network: water can leave the plant perfect and still lose its chlorine in old pipes or tanks.',
        'Fixing the coagulant dose: raw water changes with rain and season, so doses are checked with jar tests and sensors.'
      ],
      uses: [
        'Operators adjust coagulant dose from online turbidity readings and jar tests, sometimes with a model that suggests the dose.',
        'Network chlorine sensors flag stale water at dead ends, which crews flush.'
      ],
      interview: [
        { q: 'Why does chlorine fall along the pipes?', a: 'It reacts with organic matter, pipe walls and biofilm over time, so long travel times and old pipes use it up.' },
        { q: 'What does a jump in filtered-water turbidity tell you?', a: 'A barrier has failed or is overloaded, for example a filter breakthrough; it is a warning for germs like Cryptosporidium that chlorine does not kill easily.' }
      ]
    },
    'night-flow': {
      facts: [
        ['DMA', 'District metered area: a zone with known, metered inlets.'],
        ['MNF', 'Minimum night flow: the lowest inflow, usually between 2 and 4 a.m.'],
        ['Legitimate night use', 'Estimated customer use at night, from homes and businesses in the zone.'],
        ['Night-day factor', 'Hours to multiply night leakage by to get a day, below 24 when daytime pressure is lower.'],
        ['Step test', 'Closing valves one by one at night to see which section the leak flow disappears from.']
      ],
      pitfalls: [
        'A boundary valve left open: the zone is no longer closed, so its numbers are meaningless.',
        'Comparing zones in m³ instead of per connection or per km of main.',
        'Forgetting large night users (hospitals, factories): their use looks like leakage.'
      ],
      uses: [
        'Utilities track every DMA\'s night flow daily and send leak crews where it rises.',
        'DMAs also allow pressure management and help isolate contamination events.'
      ],
      interview: [
        { q: 'Why measure leakage at night?', a: 'Customer use is lowest and most predictable, so most of the flow left over is leakage.' },
        { q: 'MNF is 30 m³/h, legitimate night use 5 m³/h, night-day factor 20 h. What is daily leakage?', a: '(30 − 5) × 20 = 500 m³ a day.' }
      ]
    },
    'water-systems': {
      facts: [
        ['SCADA', 'Supervisory control and data acquisition: real-time monitoring and control of plants and pumps.'],
        ['Historian', 'A time-series store of every SCADA reading.'],
        ['AMI / MDM', 'Advanced metering infrastructure (meters + network + head-end) and the meter data management system.'],
        ['GIS', 'Geographic information system: the asset register on a map.'],
        ['Hydraulic model', 'A simulation of flows and pressures in the network, calibrated with SCADA data.']
      ],
      pitfalls: [
        'Repair records that do not point to a GIS asset ID: the break history cannot be used for risk models.',
        'Connecting SCADA directly to the office network or the internet.',
        'Buying a dashboard before agreeing on KPI definitions.'
      ],
      uses: [
        'A typical first data project: link work orders to GIS pipes to build a break history.',
        'Smart-meter data finds leaks on the customer side (continuous flow at night) and estimates legitimate night use for DMAs.'
      ],
      interview: [
        { q: 'Why keep SCADA separate from IT systems?', a: 'It controls physical equipment, so an attack or a bad change could stop pumps or dose chemicals wrongly; separation limits that risk.' },
        { q: 'Which three IDs would you insist on in a utility data platform?', a: 'Asset ID (from GIS), meter or customer ID (from billing), and DMA ID, so flows, pipes and money can be joined.' }
      ]
    }
  });
})();
