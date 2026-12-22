/* Physical AI track — intermediate lessons: path planning on a map, PID control, sim-to-real.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (a real A* search, a real PID
 * simulation, fixed trial counts), with checks that throw if the data drift.
 * Every step sets its end state explicitly so fast-forward lands on the same picture as playback.
 * CSS: intermediate.css (every class and id prefixed ph2-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var path = function (id, pts, cls, mk) {
    return '<path id="' + id + '" class="wire ' + cls + '" d="' + pts.map(function (p, k) {
      return (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ') + '" pathLength="1"' + (mk ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };

  var S = [];

  /* ======================= 1. Path planning on a map ======================= */
  /* a 7.2 m x 4.8 m corner of a warehouse: walls, two shelves and a 2-cell gap between them */
  var PP_MAP = [
    '##################',
    '#................#',
    '#................#',
    '#................#',
    '#................#',
    '#...####..####...#',
    '#................#',
    '#................#',
    '#................#',
    '#................#',
    '#................#',
    '##################'
  ];
  var PP_R = PP_MAP.length, PP_C = PP_MAP[0].length;
  var PP_CELL = 0.4, PP_RAD = 0.4, PP_INF = Math.ceil(PP_RAD / PP_CELL);
  var PP_S = [8, 10], PP_T = [2, 8], PP_CART = [5, 15];
  var ppK = function (r, c) { return r * PP_C + c; };
  var PP_G0 = [];
  PP_MAP.forEach(function (row) { for (var c = 0; c < PP_C; c++) PP_G0.push(row.charAt(c) === '#' ? 1 : 0); });
  var ppInflate = function (g, r) {
    var o = g.slice();
    for (var y = 0; y < PP_R; y++) for (var x = 0; x < PP_C; x++) if (g[ppK(y, x)]) {
      for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
        var yy = y + dy, xx = x + dx;
        if (yy >= 0 && yy < PP_R && xx >= 0 && xx < PP_C) o[ppK(yy, xx)] = 1;
      }
    }
    return o;
  };
  /* 4-connected A*, Manhattan heuristic; ties go to the node closer to the goal */
  var PP_DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  var ppAstar = function (g, s, t) {
    var h = function (r, c) { return Math.abs(r - t[0]) + Math.abs(c - t[1]); };
    var open = [{ r: s[0], c: s[1], g: 0, h: h(s[0], s[1]), n: 0 }], best = {}, came = {}, closed = {}, order = [], cnt = 1;
    best[ppK(s[0], s[1])] = 0;
    while (open.length) {
      open.sort(function (a, b) { return (a.g + a.h) - (b.g + b.h) || a.h - b.h || a.n - b.n; });
      var cur = open.shift(), k = ppK(cur.r, cur.c);
      if (closed[k]) continue;
      closed[k] = 1; order.push(k);
      if (cur.r === t[0] && cur.c === t[1]) break;
      PP_DIRS.forEach(function (d) {
        var nr = cur.r + d[0], nc = cur.c + d[1];
        if (nr < 0 || nr >= PP_R || nc < 0 || nc >= PP_C || g[ppK(nr, nc)]) return;
        var nk = ppK(nr, nc), ng = cur.g + 1;
        if (best[nk] === undefined || ng < best[nk]) { best[nk] = ng; came[nk] = k; open.push({ r: nr, c: nc, g: ng, h: h(nr, nc), n: cnt++ }); }
      });
    }
    var p = [], q = ppK(t[0], t[1]);
    if (!closed[q]) return { path: null, order: order };
    while (q !== undefined) { p.unshift([Math.floor(q / PP_C), q % PP_C]); q = came[q]; }
    return { path: p, order: order };
  };
  /* straight line a→b sampled twice per cell: does it touch a blocked cell? */
  var ppLineFree = function (g, a, b) {
    var n = 2 * Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) + 1;
    for (var i = 0; i < n; i++) {
      var f = n === 1 ? 0 : i / (n - 1);
      if (g[ppK(Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f))]) return false;
    }
    return true;
  };
  var ppSmooth = function (g, p) {
    var out = [p[0]], i = 0;
    while (i < p.length - 1) {
      var j = p.length - 1;
      while (!ppLineFree(g, p[i], p[j])) j--;
      out.push(p[j]); i = j;
    }
    return out;
  };
  var ppLen = function (w) { var s = 0; for (var i = 1; i < w.length; i++) s += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); return s; };
  var ppFree = function (g) { return g.filter(function (v) { return !v; }).length; };
  var ppStr = function (w) { return w.map(function (p) { return p.join(','); }).join('|'); };

  var PP_G1 = ppInflate(PP_G0, PP_INF);
  var PP_G2 = PP_G0.slice(); PP_G2[ppK(PP_CART[0], PP_CART[1])] = 1;
  var PP_G3 = ppInflate(PP_G2, PP_INF);
  var PP_PT = ppAstar(PP_G0, PP_S, PP_T);              /* plan for a point robot on the raw map */
  var PP_A1 = ppAstar(PP_G1, PP_S, PP_T);              /* plan on the inflated map */
  var PP_W1 = ppSmooth(PP_G1, PP_A1.path);
  var PP_HERE = PP_W1[1];                              /* robot reaches the aisle, then sees the cart */
  var PP_A2 = ppAstar(PP_G3, PP_HERE, PP_T);
  var PP_W2 = ppSmooth(PP_G3, PP_A2.path);
  var PP = {
    free0: ppFree(PP_G0), free1: ppFree(PP_G1), free3: ppFree(PP_G3),
    ptN: PP_PT.path.length - 1, ptE: PP_PT.order.length,
    n1: PP_A1.path.length - 1, e1: PP_A1.order.length, l1: ppLen(PP_W1),
    n2: PP_A2.path.length - 1, e2: PP_A2.order.length, l2: ppLen(PP_W2)
  };
  var m = function (cells) { return (cells * PP_CELL).toFixed(1) + ' m'; };
  var m2 = function (cells) { return (cells * PP_CELL).toFixed(2) + ' m'; };
  if (PP_INF !== 1 || PP.free0 !== 152 || PP.free1 !== 76 || PP.free3 !== 73 ||
    PP.ptN !== 8 || PP.ptE !== 9 || !PP_G1[ppK(5, 8)] || !PP_G1[ppK(5, 9)] ||
    PP.n1 !== 18 || PP.e1 !== 47 || ppStr(PP_W1) !== '8,10|7,15|2,15|2,8' || m2(PP.l1) !== '6.84 m' ||
    PP.n2 !== 24 || PP.e2 !== 50 || ppStr(PP_W2) !== '7,15|7,2|2,2|2,8' || m2(PP.l2) !== '9.60 m' ||
    PP_PT.path.filter(function (p) { return p[0] === 5; }).join() !== '5,9') throw new Error('path-planning: data');

  /* geometry: 22 px cells from (24, 52) */
  var PP_X0 = 24, PP_Y0 = 52, PP_PX = 22, PP_BOT = 44;
  var ppX = function (c) { return PP_X0 + c * PP_PX + PP_PX / 2; };
  var ppY = function (r) { return PP_Y0 + r * PP_PX + PP_PX / 2; };
  var ppPts = function (w) { return w.map(function (p) { return [ppX(p[1]), ppY(p[0])]; }); };
  var ppCell = function (k) { return 'ph2-pp-c' + k; };
  var PP_ALL = range(PP_R * PP_C).map(ppCell);
  var ppPaint = function (a, inf, cart, exp, pth) {
    a.rm(PP_ALL, 'ph2-inf ph2-exp ph2-pth ph2-cart');
    var g0 = cart ? PP_G2 : PP_G0, g1 = cart ? PP_G3 : PP_G1;
    if (inf) a.add(range(PP_R * PP_C).filter(function (k) { return g1[k] && !g0[k]; }).map(ppCell), 'ph2-inf');
    if (cart) a.add(ppCell(ppK(PP_CART[0], PP_CART[1])), 'ph2-cart');
    if (pth) a.add(pth.map(function (p) { return ppCell(ppK(p[0], p[1])); }), 'ph2-pth');
    if (exp) exp.forEach(function (k, i) { a.later(i * 28, function () { a.add(ppCell(k), 'ph2-exp'); }); });
  };
  var ppBot = function (a, p) { a.move('ph2-pp-bot', ppX(p[1]) - PP_BOT / 2, ppY(p[0]) - PP_BOT / 2); };
  var ppDrive = function (a, w) {                      /* glide leg by leg along waypoints w[1..] */
    w.slice(1).forEach(function (p, k) { a.later(k * 1900, function () { ppBot(a, p); }); });
  };
  var ppField = function (k, label) {
    return '<div class="field"><i>' + label + '</i><b id="ph2-pp-f' + k + '">–</b></div>';
  };
  var ppFields = function (a, v) { v.forEach(function (t, k) { if (t !== null) a.set('ph2-pp-f' + k, t); }); };
  var PP_LINES = ['ph2-pp-l0', 'ph2-pp-l1', 'ph2-pp-l2', 'ph2-pp-l3'];

  S.push({
    level: 'mid', id: 'path-planning', title: 'Path Planning on a Map', pillar: 'Planning', file: 'plan_route.py',
    tag: 'Grow every obstacle by the robot’s size, run A* on the grid, <b>smooth</b> the path into straight legs, and <b>replan</b> when something new blocks the way.',
    code: [
      'import numpy as np',
      'from planner import astar, line_free',
      'grid = np.array(MAP)     # ' + PP_CELL + ' m cells',
      'def inflate(g, r=' + PP_INF + '):     # robot radius',
      '    out = g.copy()       # ' + PP_RAD + ' m = ' + PP_INF + ' cell',
      '    for y, x in zip(*np.nonzero(g)):',
      '        y0, x0 = max(y-r, 0), max(x-r, 0)',
      '        out[y0:y+r+1, x0:x+r+1] = 1',
      '    return out',
      '',
      'def smooth(g, p):        # skip corners',
      '    out, i = [p[0]], 0',
      '    while i < len(p) - 1:',
      '        j = len(p) - 1',
      '        while not line_free(g, p[i], p[j]):',
      '            j -= 1',
      '        out.append(p[j]); i = j',
      '    return out',
      '',
      'safe = inflate(grid)',
      'path = astar(safe, start, goal)  # ' + PP.n1 + ' steps',
      'route = smooth(safe, path)       # ' + (PP_W1.length - 1) + ' legs',
      'if lidar.new_obstacle():    # cart: replan',
      '    safe = inflate(grid | lidar.map())',
      '    path = astar(safe, here, goal)'
    ].join('\n'),
    html:
      I('ph2-pp-ml', 24, 22, 'occupancy grid · <b>' + PP_C + ' × ' + PP_R + '</b> cells of <b>' + PP_CELL + ' m</b>', { cls: 'label hidden' }) +
      I('ph2-pp-grid', PP_X0, PP_Y0, range(PP_R * PP_C).map(function (k) {
        return '<i id="' + ppCell(k) + '" class="ph2-c' + (PP_G0[k] ? ' ph2-occ' : '') + '"></i>';
      }).join(''), { w: PP_C * PP_PX, h: PP_R * PP_PX, cls: 'ph2-grid hidden' }) +
      svg(
        path('ph2-pp-l0', ppPts(PP_PT.path), 'ph2-ln ph2-thin red', true) +
        path('ph2-pp-l1', ppPts(PP_A1.path), 'ph2-ln ph2-thin green', false) +
        path('ph2-pp-l2', ppPts(PP_W1), 'ph2-ln purple', true) +
        path('ph2-pp-l3', ppPts(PP_W2), 'ph2-ln green', true)
      ) +
      I('ph2-pp-goal', ppX(PP_T[1]) - 11, ppY(PP_T[0]) - 11, 'G', { w: 22, h: 22, cls: 'ph2-goal green hidden' }) +
      I('ph2-pp-ghost', ppX(8.5) - PP_BOT / 2, ppY(5) - PP_BOT / 2, '', { w: PP_BOT, h: PP_BOT, cls: 'ph2-ghost red hidden' }) +
      I('ph2-pp-gap', 96, 128, '<span id="ph2-pp-gapt">gap 0.8 m</span>', { cls: 'chip amber hidden' }) +
      I('ph2-pp-bot', ppX(PP_S[1]) - PP_BOT / 2, ppY(PP_S[0]) - PP_BOT / 2, '<i class="ph2-bdir"></i>', { w: PP_BOT, h: PP_BOT, cls: 'ph2-bot slow blue hidden' }) +
      I('ph2-pp-card', 444, 52, '<div class="hd">planner</div>' +
        ppField(0, 'robot radius') + ppField(1, 'inflate by') + ppField(2, 'free cells') + ppField(3, 'A* expanded') +
        ppField(4, 'grid path') + ppField(5, 'smoothed route') + ppField(6, 'status'), { w: 332, cls: 'card blue hidden' }) +
      I('ph2-pp-nt', 24, 346, '<span id="ph2-pp-ntt">–</span>', { w: 752, cls: 'ph2-note hidden' }) +
      moral('ph2-pp-moral', 398, 'Plan for the robot’s real size, then replan when the world changes'),
    steps: [
      { line: 2, say: 'The map is an <b>occupancy grid</b>: each ' + PP_CELL + ' m cell is free or occupied (walls, shelves). The robot must get from its spot to <b>G</b>.', run: function (a) {
        a.show('ph2-pp-ml ph2-pp-grid ph2-pp-goal ph2-pp-bot ph2-pp-card ph2-pp-nt');
        ppPaint(a, 0, false, null, null);
        ppBot(a, PP_S);
        ppFields(a, [PP_RAD + ' m', '–', String(PP.free0), '–', '–', '–', 'ready']);
        a.set('ph2-pp-ntt', 'Gray cells are occupied. A lidar scan built this map; the planner only sees free or occupied.');
      }, wait: 2800 },
      { line: [1, 2], say: 'Plan as if the robot were a <b>point</b>: A* squeezes through the ' + (2 * PP_CELL).toFixed(1) + ' m gap, only <b>' + PP.ptN + '</b> steps. But the robot is ' + (2 * PP_RAD).toFixed(1) + ' m wide.', run: function (a) {
        ppPaint(a, 0, false, null, null);
        a.draw('ph2-pp-l0');
        a.show('ph2-pp-gap');
        tone(a, 'ph2-pp-gap', 'amber'); a.text('ph2-pp-gapt', 'gap ' + (2 * PP_CELL).toFixed(1) + ' m');
        a.later(700, function () { a.show('ph2-pp-ghost'); });
        ppFields(a, [null, '0 cells', String(PP.free0), String(PP.ptE), PP.ptN + ' steps · ' + m(PP.ptN), '–', 'point robot']);
        a.set('ph2-pp-ntt', 'The red circle is the real robot in the gap: it touches both shelves, with no room for error.');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8], say: '<b>Inflate</b> every obstacle by the radius (' + PP_RAD + ' m = ' + PP_INF + ' cell). Now the robot can be treated as a point, and the gap is <b>closed</b>.', run: function (a) {
        a.show('ph2-pp-gap ph2-pp-ghost'); a.draw('ph2-pp-l0');
        ppPaint(a, 1, false, null, null);
        a.add('ph2-pp-l0', 'dim');
        tone(a, 'ph2-pp-gap', 'red'); a.text('ph2-pp-gapt', '✗ gap closed');
        ppFields(a, [null, PP_INF + ' cell', String(PP.free1), '–', '–', '–', 'map inflated']);
        a.set('ph2-pp-ntt', 'Amber cells are the safety buffer: the robot’s centre must never enter them. Free cells drop from ' + PP.free0 + ' to ' + PP.free1 + '.');
      }, wait: 3200 },
      { line: [19, 20], say: '<b>A*</b> runs on the inflated grid. It expands <b>' + PP.e1 + '</b> cells, heading for the only way round: the right-hand aisle.', run: function (a) {
        a.hide('ph2-pp-gap ph2-pp-ghost'); a.rm('ph2-pp-l0', 'drawn dim');
        ppPaint(a, 1, false, PP_A1.order, null);
        ppFields(a, [null, null, String(PP.free1), String(PP.e1), '–', '–', 'searching']);
        a.set('ph2-pp-ntt', 'Blue cells were expanded. The heuristic (distance to G) pulls the search toward the goal.');
      }, wait: 3000 },
      { line: 20, say: 'Path found: <b>' + PP.n1 + '</b> grid steps = <b>' + m(PP.n1) + '</b>. Every step is one cell up, down, left or right.', run: function (a) {
        a.rm('ph2-pp-l0', 'drawn dim');
        ppPaint(a, 1, false, PP_A1.order, PP_A1.path);
        a.draw('ph2-pp-l1');
        ppFields(a, [null, null, null, String(PP.e1), PP.n1 + ' steps · ' + m(PP.n1), '–', 'path found']);
        a.set('ph2-pp-ntt', PP.n1 + ' tiny moves with sharp corners: a real robot would stop and turn again and again.');
      }, wait: 2800 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 21], say: '<b>Smooth</b> it: from each point, jump to the farthest point you can reach in a straight line. ' + PP.n1 + ' steps become <b>' + (PP_W1.length - 1) + ' legs</b>, ' + m2(PP.l1) + '.', run: function (a) {
        ppPaint(a, 1, false, null, PP_A1.path);
        a.draw('ph2-pp-l1 ph2-pp-l2'); a.add('ph2-pp-l1', 'dim');
        ppFields(a, [null, null, null, String(PP.e1), PP.n1 + ' steps · ' + m(PP.n1), (PP_W1.length - 1) + ' legs · ' + m2(PP.l1), 'route ready']);
        a.set('ph2-pp-ntt', 'The straight-line check uses the inflated map, so a shortcut never cuts through the safety buffer.');
      }, wait: 3200 },
      { line: [21, 22], say: 'The robot drives the first leg to the aisle. Its lidar sees a <b>parked cart</b> right in the way.', run: function (a) {
        a.rm('ph2-pp-l1', 'drawn dim'); a.draw('ph2-pp-l2');
        ppPaint(a, 1, false, null, null);
        ppBot(a, PP_W1[1]);
        a.later(1900, function () {
          ppPaint(a, 1, true, null, null);
          a.add('ph2-pp-l2', 'ph2-bad');
          if (!a.instant) a.send('ph2-pp-bot', ppCell(ppK(PP_CART[0], PP_CART[1])), 'lidar', 'bad');
          ppFields(a, [null, null, String(PP.free3), null, null, null, '✗ route blocked']);
          tone(a, 'ph2-pp-card', 'red');
        });
        a.set('ph2-pp-ntt', 'The cart is added to the map and inflated too. The old route now runs through occupied space.');
      }, wait: 3600 },
      { line: [22, 23, 24], say: '<b>Replan</b> from where the robot stands: A* expands <b>' + PP.e2 + '</b> cells and finds the left aisle — <b>' + PP.n2 + '</b> steps, smoothed to ' + (PP_W2.length - 1) + ' legs.', run: function (a) {
        ppBot(a, PP_HERE);
        a.rm('ph2-pp-l2', 'ph2-bad'); a.rm('ph2-pp-l2', 'drawn');
        tone(a, 'ph2-pp-card', 'green');
        ppPaint(a, 1, true, PP_A2.order, PP_A2.path);
        a.later(1500, function () { a.draw('ph2-pp-l3'); });
        ppFields(a, [null, null, String(PP.free3), String(PP.e2), PP.n2 + ' steps · ' + m(PP.n2), (PP_W2.length - 1) + ' legs · ' + m2(PP.l2), 'replanned']);
        a.set('ph2-pp-ntt', 'Real robots replan many times a second, so a person or cart that steps in is handled the same way.');
      }, wait: 3400 },
      { line: [21, 24], say: 'The robot follows the new route round the other end of the shelves and reaches <b>G</b>.', run: function (a) {
        a.rm('ph2-pp-l2', 'drawn'); a.draw('ph2-pp-l3');
        tone(a, 'ph2-pp-card', 'green');
        ppPaint(a, 1, true, null, null);
        ppBot(a, PP_HERE);
        ppDrive(a, PP_W2);
        ppFields(a, [null, null, null, null, null, null, '✓ at goal']);
        a.later(1900 * (PP_W2.length - 1) - 200, function () { a.add('ph2-pp-goal', 'glow'); });
        a.set('ph2-pp-ntt', 'Longer than the first plan (' + m2(PP.l2) + ' vs ' + m2(PP.l1) + '), but it is the shortest safe way now.');
      }, wait: 6400 },
      { line: [19, 20, 21], say: 'Inflate for size, search, smooth, and replan whenever the map changes.', run: function (a) {
        a.show('ph2-pp-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. PID control ======================= */
  /* a delivery drone holds 10 m; its parcel pulls it down 2 m/s² more than the base thrust holds */
  var PD_DT = 0.05, PD_TGT = 10, PD_PARCEL = 2, PD_DRAG = 1, PD_SEC = 20, PD_BAND = 2, PD_TOL = 0.2;
  var PD_N = Math.round(PD_SEC / PD_DT);
  var pdFly = function (kp, ki, kd) {
    var h = 0, v = 0, integ = 0, prev = PD_TGT - h, hs = [0], parts = null;
    for (var k = 0; k < PD_N; k++) {
      var err = PD_TGT - h;
      if (Math.abs(err) < PD_BAND) integ += err * PD_DT;      /* anti-windup: sum only near the target */
      var der = (err - prev) / PD_DT;
      prev = err;
      parts = [kp * err, ki * integ, kd * der];
      var u = parts[0] + parts[1] + parts[2];
      var acc = u - PD_PARCEL - PD_DRAG * v;
      v += acc * PD_DT; h += v * PD_DT;
      hs.push(h);
    }
    var settle = null;
    for (var j = hs.length - 1; j >= 0; j--) if (Math.abs(hs[j] - PD_TGT) > PD_TOL) { settle = j < hs.length - 1 ? (j + 1) * PD_DT : null; break; }
    return { hs: hs, peak: Math.max.apply(null, hs), end: hs[hs.length - 1], settle: settle, parts: parts };
  };
  var PD_RUNS = [
    { k: [2, 0, 0], nm: 'P · Kp 2', tn: 'blue' },
    { k: [6, 0, 0], nm: 'P · Kp 6', tn: 'purple' },
    { k: [6, 2, 0], nm: 'PI', tn: 'amber' },
    { k: [6, 2, 3], nm: 'PID', tn: 'green' }
  ];
  var PD = PD_RUNS.map(function (r) { return pdFly(r.k[0], r.k[1], r.k[2]); });
  var f2 = function (v) { return Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2); };
  var pdOver = function (d) { return Math.max(0, Math.round((d.peak - PD_TGT) / PD_TGT * 100)) + '%'; };
  var pdSet = function (d) { return d.settle === null ? 'never' : d.settle.toFixed(1) + ' s'; };
  if (PD_N !== 400 || f2(PD[0].peak) !== '11.70' || f2(PD[0].end) !== '9.00' || PD[0].settle !== null ||
    f2(PD[1].peak) !== '14.65' || f2(PD[1].end) !== '9.67' || PD[1].settle !== null ||
    f2(PD[2].peak) !== '14.65' || f2(PD[2].end) !== '10.00' || pdSet(PD[2]) !== '10.5 s' ||
    f2(PD[3].peak) !== '10.00' || f2(PD[3].end) !== '10.00' || pdSet(PD[3]) !== '2.0 s' ||
    pdOver(PD[0]) !== '17%' || pdOver(PD[1]) !== '47%' || pdOver(PD[3]) !== '0%' ||
    PD[3].parts.map(f2).join() !== '0.00,2.00,0.00') throw new Error('pid-control: simulation');

  /* chart geometry: 0–20 s across, 0–16 m up */
  var PD_X0 = 70, PD_X1 = 500, PD_YB = 306, PD_YM = 15;
  var pdX = function (t) { return PD_X0 + t / PD_SEC * (PD_X1 - PD_X0); };
  var pdY = function (h) { return PD_YB - h * PD_YM; };
  var pdCurve = function (k) { return PD[k].hs.map(function (h, i) { return [pdX(i * PD_DT), pdY(Math.max(-1, Math.min(17, h)))]; }); };
  var PD_DRONE_X = 538, PD_DW = 60, PD_DH = 40;
  var pdDrone = function (a, h) { a.move('ph2-pd-dr', PD_DRONE_X, pdY(h) - 13); };
  var pdCurves = ids('ph2-pd-k', 4), pdLeg = ids('ph2-pd-lg', 4);
  /* show curves 0..k (older ones dimmed), the drone at run k's final height, run k's numbers */
  var pdRun = function (a, k) {
    a.draw(pdCurves.slice(0, k + 1)); a.rm(pdCurves.slice(k + 1), 'drawn');
    a.rm(pdCurves, 'dim'); a.add(pdCurves.slice(0, k), 'dim');
    a.show(pdLeg.slice(0, k + 1)); a.hide(pdLeg.slice(k + 1));
    a.rm(pdLeg, 'glow'); a.add('ph2-pd-lg' + k, 'glow');
    var d = PD[k], g = PD_RUNS[k].k;
    tone(a, 'ph2-pd-card ph2-pd-dr', PD_RUNS[k].tn);
    a.set('ph2-pd-g0', String(g[0])); a.set('ph2-pd-g1', String(g[1])); a.set('ph2-pd-g2', String(g[2]));
    a.set('ph2-pd-r0', f2(d.peak) + ' m'); a.set('ph2-pd-r1', f2(d.end) + ' m'); a.set('ph2-pd-r2', pdSet(d));
    if (a.instant) pdDrone(a, d.end);
    else { pdDrone(a, d.peak); a.later(1300, function () { pdDrone(a, d.end); }); }
  };
  var pdTick = function (id, x, y, t, cls) { return I(id, x, y, t, { w: 40, cls: 'ph2-tick ' + (cls || '') + ' hidden' }); };
  var pdTicksY = [0, 5, 10, 15], pdTicksX = [0, 5, 10, 15, 20];
  var pdAxes = ['ph2-pd-ax', 'ph2-pd-ay', 'ph2-pd-tg'];
  var pdTickIds = pdTicksY.map(function (_, k) { return 'ph2-pd-ty' + k; }).concat(pdTicksX.map(function (_, k) { return 'ph2-pd-tx' + k; }));

  S.push({
    level: 'mid', id: 'pid-control', title: 'PID Control', pillar: 'Control', file: 'hover_pid.py',
    tag: 'Turn the <b>error</b> into a motor command: <b>P</b> pushes toward the target, <b>I</b> removes the error that is left, <b>D</b> brakes the overshoot.',
    code: [
      'dt, target = ' + PD_DT + ', ' + PD_TGT.toFixed(1) + '  # 20 Hz, hold 10 m',
      'PARCEL, DRAG = ' + PD_PARCEL.toFixed(1) + ', ' + PD_DRAG.toFixed(1) + '   # m/s² down, drag',
      '',
      'def fly(kp, ki, kd, seconds=' + PD_SEC + '):',
      '    h = v = integral = 0.0',
      '    prev = target - h',
      '    heights = []',
      '    for _ in range(int(seconds / dt)):',
      '        err = target - h     # how far off?',
      '        if abs(err) < ' + PD_BAND + ':     # anti-windup',
      '            integral += err * dt',
      '        deriv = (err - prev) / dt  # trend',
      '        prev = err',
      '        u = kp*err + ki*integral + kd*deriv',
      '        acc = u - PARCEL - DRAG * v',
      '        v += acc * dt',
      '        h += v * dt',
      '        heights.append(h)',
      '    return heights',
      '',
      'fly(2, 0, 0)  # P: overshoot, ends ' + f2(PD[0].end) + ' m',
      'fly(6, 0, 0)  # more P: ' + f2(PD[1].end) + ' m, wobbly',
      'fly(6, 2, 0)  # PI: reaches ' + f2(PD[2].end) + ' m',
      'fly(6, 2, 3)  # PID: fast, no overshoot'
    ].join('\n'),
    html:
      I('ph2-pd-reg', 24, 38, '<span class="region-l">height over time</span>', { w: 500, h: 300, cls: 'region hidden' }) +
      svg(
        path('ph2-pd-ax', [[PD_X0, PD_YB], [PD_X1 + 6, PD_YB]], 'ph2-axis', false) +
        path('ph2-pd-ay', [[PD_X0, PD_YB], [PD_X0, pdY(16)]], 'ph2-axis', false) +
        path('ph2-pd-tg', [[PD_X0, pdY(PD_TGT)], [PD_DRONE_X + PD_DW + 8, pdY(PD_TGT)]], 'dashed ph2-target', false) +
        path('ph2-pd-err', [[PD_X0 + 10, PD_YB], [PD_X0 + 10, pdY(PD_TGT) + 4]], 'ph2-ln red', true) +
        pdCurves.map(function (id, k) { return path(id, pdCurve(k), 'ph2-ln ph2-curve ' + PD_RUNS[k].tn, false); }).join('')
      ) +
      pdTicksY.map(function (v, k) { return pdTick('ph2-pd-ty' + k, PD_X0 - 46, pdY(v) - 8, v + ' m', 'ph2-right'); }).join('') +
      pdTicksX.map(function (v, k) { return pdTick('ph2-pd-tx' + k, pdX(v) - 20, PD_YB + 6, v + ' s', 'ph2-center'); }).join('') +
      I('ph2-pd-tl', PD_X1 - 92, pdY(PD_TGT) - 22, 'target ' + PD_TGT + ' m', { cls: 'ph2-tl hidden' }) +
      I('ph2-pd-el', PD_X0 + 18, pdY(5) - 10, 'error = <b>' + PD_TGT + ' m</b>', { cls: 'chip red hidden' }) +
      PD_RUNS.map(function (r, k) { return I('ph2-pd-lg' + k, 196 + k * 82, 46, r.nm, { w: 76, cls: 'chip ph2-lg ' + r.tn + ' hidden' }); }).join('') +
      I('ph2-pd-gnd', PD_DRONE_X - 6, PD_YB + 25, '', { w: PD_DW + 12, h: 3, cls: 'ph2-gnd hidden' }) +
      I('ph2-pd-dr', PD_DRONE_X, pdY(0) - 13, '<svg viewBox="0 0 60 40" width="60" height="40" aria-hidden="true">' +
        '<rect class="ph2-rot" x="2" y="3" width="20" height="4" rx="2"/><rect class="ph2-rot" x="38" y="3" width="20" height="4" rx="2"/>' +
        '<rect class="ph2-arm" x="10" y="7" width="40" height="4" rx="2"/><rect class="ph2-body" x="20" y="8" width="20" height="10" rx="4"/>' +
        '<path class="ph2-rope" d="M30 18 V25"/><rect class="ph2-box" x="23" y="25" width="14" height="12" rx="2"/></svg>',
        { w: PD_DW, h: PD_DH, cls: 'ph2-drone gray hidden' }) +
      I('ph2-pd-card', 614, 38, '<div class="hd">controller</div>' +
        '<div class="field"><i>Kp</i><b id="ph2-pd-g0">–</b></div>' +
        '<div class="field"><i>Ki</i><b id="ph2-pd-g1">–</b></div>' +
        '<div class="field"><i>Kd</i><b id="ph2-pd-g2">–</b></div>' +
        '<div class="field"><i>peak</i><b id="ph2-pd-r0">–</b></div>' +
        '<div class="field"><i>final</i><b id="ph2-pd-r1">–</b></div>' +
        '<div class="field"><i>settles</i><b id="ph2-pd-r2">–</b></div>', { w: 162, cls: 'card gray hidden' }) +
      I('ph2-pd-tab', 540, 38, '<div class="hd">same drone, four tunings</div>' +
        '<div class="ph2-tr ph2-th"><span>gains</span><span>peak</span><span>final</span><span>settle</span></div>' +
        PD_RUNS.map(function (r, k) {
          return '<div class="ph2-tr ' + r.tn + '"><span><b>' + r.nm + '</b></span><span>' + f2(PD[k].peak) + '</span><span>' + f2(PD[k].end) +
            '</span><span>' + (PD[k].settle === null ? 'never' : PD[k].settle.toFixed(1)) + '</span></div>';
        }).join('') +
        '<div class="ph2-tn">heights in m, final at ' + PD_SEC + ' s · settle: seconds until it stays within ±' + PD_TOL + ' m of 10 m</div>', { w: 236, cls: 'card gray hidden' }) +
      I('ph2-pd-nt', 24, 346, '<span id="ph2-pd-ntt">–</span>', { w: 752, cls: 'ph2-note hidden' }) +
      moral('ph2-pd-moral', 398, 'P pushes, I removes what is left, D brakes'),
    steps: [
      { line: [0, 1], say: 'A delivery drone must climb to and hold <b>' + PD_TGT + ' m</b>. Its parcel pulls it down by <b>' + PD_PARCEL + ' m/s²</b> more than the base thrust holds.', run: function (a) {
        a.show(['ph2-pd-reg', 'ph2-pd-tl', 'ph2-pd-gnd', 'ph2-pd-dr', 'ph2-pd-card', 'ph2-pd-nt'].concat(pdTickIds));
        a.draw(pdAxes);
        tone(a, 'ph2-pd-card ph2-pd-dr', 'gray');
        pdDrone(a, 0);
        a.set('ph2-pd-ntt', 'A control loop runs 20 times a second: read the height, compute a thrust command, repeat.');
      }, wait: 2800 },
      { line: [7, 8, 13], say: 'Each tick starts with the <b>error</b> = target − height. On the ground it is <b>' + PD_TGT + ' m</b>. The command <b>u</b> is built from it.', run: function (a) {
        a.draw('ph2-pd-err'); a.show('ph2-pd-el');
        a.set('ph2-pd-ntt', 'u = Kp × error + Ki × (sum of error) + Kd × (change of error). Each part has its own job.');
      }, wait: 2800 },
      { line: [20, 8, 13], say: '<b>P only</b> (Kp 2): push in proportion to the error. It overshoots to <b>' + f2(PD[0].peak) + ' m</b>, then settles at <b>' + f2(PD[0].end) + ' m</b>: 1 m short.', run: function (a) {
        a.rm('ph2-pd-err', 'drawn'); a.hide('ph2-pd-el');
        pdRun(a, 0);
        a.set('ph2-pd-ntt', 'Why short? To hold the parcel, P needs u = 2, and P only gives 2 when the error is still 1 m (2 × 1 = 2).');
      }, wait: 3400 },
      { line: 21, say: 'Turn P up to <b>6</b>: the error left shrinks to ' + f2(PD_TGT - PD[1].end) + ' m, but the drone shoots to <b>' + f2(PD[1].peak) + ' m</b> (' + pdOver(PD[1]) + ' overshoot) and wobbles.', run: function (a) {
        pdRun(a, 1);
        a.set('ph2-pd-ntt', 'More P = stronger push. Closer to the target, but more overshoot. P alone can never remove the last bit of error.');
      }, wait: 3400 },
      { line: [9, 10, 22], say: 'Add <b>I</b> (Ki 2): it adds up the error over time, so the push keeps growing until the error is <b>zero</b>. Final height: <b>' + f2(PD[2].end) + ' m</b>.', run: function (a) {
        pdRun(a, 2);
        a.set('ph2-pd-ntt', 'Anti-windup: I only sums when within ' + PD_BAND + ' m of the target, so it does not pile up during the climb. The overshoot is still there.');
      }, wait: 3400 },
      { line: [11, 12, 23], say: 'Add <b>D</b> (Kd 3): it reacts to how <b>fast</b> the error changes and brakes the climb. No overshoot, settled in <b>' + pdSet(PD[3]) + '</b>.', run: function (a) {
        a.show('ph2-pd-dr ph2-pd-card'); a.hide('ph2-pd-tab');
        pdRun(a, 3);
        a.set('ph2-pd-ntt', 'D acts like a shock absorber. Too much D makes the drone sluggish and amplifies sensor noise.');
      }, wait: 3400 },
      { line: [20, 21, 22, 23], say: 'Same drone, same physics, four tunings. Only the <b>gains</b> changed.', run: function (a) {
        pdRun(a, 3);
        a.rm(pdCurves, 'dim'); a.rm(pdLeg, 'glow');
        a.hide('ph2-pd-dr ph2-pd-card'); a.show('ph2-pd-tab');
        a.set('ph2-pd-ntt', 'Engineers tune P first, then I to remove the steady error, then D to damp the overshoot — and test in simulation before flying.');
      }, wait: 3400 },
      { line: 13, say: 'Hovering at 10 m with PID: P = <b>' + f2(PD[3].parts[0]) + '</b>, D = <b>' + f2(PD[3].parts[2]) + '</b>, I = <b>' + f2(PD[3].parts[1]) + '</b>. The I term alone carries the parcel.', run: function (a) {
        pdRun(a, 3);
        a.rm(pdCurves, 'dim'); a.rm(pdLeg, 'glow');
        a.hide('ph2-pd-tab'); a.show('ph2-pd-dr ph2-pd-card');
        a.set('ph2-pd-ntt', 'At rest the error and its change are 0, so P and D give nothing. The sum in I settled at exactly what the parcel needs: ' + f2(PD[3].parts[1]) + ' m/s².');
      }, wait: 3400 },
      { line: [8, 11, 13], say: 'Measure the error, then push, sum and brake — many times a second.', run: function (a) {
        a.show('ph2-pd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Sim-to-real ======================= */
  var SR_EP = 2000000, SR_SEC = 10, SR_COPIES = 64, SR_FAST = 20;
  var SR_DAYS = SR_EP * SR_SEC / 3600 / 24, SR_HOURS = SR_EP * SR_SEC / 3600 / (SR_COPIES * SR_FAST);
  /* world settings: the fixed sim value, the real warehouse, and the randomised training range */
  var SR_P = [
    { nm: 'friction', lo: 0, hi: 1.5, sim: 0.8, real: 0.45, r: [0.3, 1.2], u: '', f: function (v) { return String(+v.toFixed(2)); } },
    { nm: 'lighting', lo: 0, hi: 2, sim: 1.0, real: 1.4, r: [0.5, 1.6], u: '%', f: function (v) { return String(Math.round(v * 100)); } },
    { nm: 'camera noise', lo: 0, hi: 4, sim: 0.5, real: 2.2, r: [0, 3], u: ' px', f: function (v) { return v.toFixed(1); } },
    { nm: 'box mass', lo: 0, hi: 2.5, sim: 1.0, real: 1.3, r: [0.5, 1.8], u: ' kg', f: function (v) { return v.toFixed(1); } }
  ];
  var SR_SAMPLES = [[0.52, 0.71, 2.6, 1.62], [1.08, 1.48, 0.4, 0.74], [0.36, 1.17, 1.7, 1.21]];
  /* grasp trials: successes / tries */
  var SR_T = {
    fixed: { sim: [968, 1000], real: [21, 50] },
    rand: { sim: [912, 1000], real: [42, 50] }
  };
  var SR_FAIL = [13, 9, 7];                            /* fixed-world policy, real robot: slipped, glare, misjudged */
  var rate = function (t) { return t[0] / t[1]; };
  var srDot = function (v) { return String(v).replace(/^0/, ''); };
  var p1 = function (v) { return (100 * v).toFixed(1) + '%'; };
  var SR_GAP0 = 100 * (rate(SR_T.fixed.sim) - rate(SR_T.fixed.real)), SR_GAP1 = 100 * (rate(SR_T.rand.sim) - rate(SR_T.rand.real));
  var srIn = function (p, v) { return v >= p.r[0] && v <= p.r[1]; };
  if (Math.round(SR_DAYS) !== 231 || SR_HOURS.toFixed(1) !== '4.3' ||
    p1(rate(SR_T.fixed.sim)) !== '96.8%' || p1(rate(SR_T.fixed.real)) !== '42.0%' ||
    p1(rate(SR_T.rand.sim)) !== '91.2%' || p1(rate(SR_T.rand.real)) !== '84.0%' ||
    SR_GAP0.toFixed(1) !== '54.8' || SR_GAP1.toFixed(1) !== '7.2' ||
    SR_FAIL[0] + SR_FAIL[1] + SR_FAIL[2] !== SR_T.fixed.real[1] - SR_T.fixed.real[0] ||
    !SR_P.every(function (p, i) {
      return srIn(p, p.real) && srIn(p, p.sim) && Math.abs(p.real - p.sim) > 0.2 &&
        SR_SAMPLES.every(function (s) { return srIn(p, s[i]); });
    })) throw new Error('sim-to-real: data');

  var srPos = function (p, v) { return pct((v - p.lo) / (p.hi - p.lo)); };
  var srRow = function (p, i) {
    return '<div class="ph2-pr"><span class="ph2-pn">' + p.nm + '</span><span class="ph2-trk">' +
      '<i class="ph2-band" id="ph2-sr-bd' + i + '" style="left:' + srPos(p, p.r[0]) + ';width:' + pct((p.r[1] - p.r[0]) / (p.hi - p.lo)) + '"></i>' +
      '<b class="ph2-sd" id="ph2-sr-sd' + i + '" style="left:' + srPos(p, p.sim) + '"></b>' +
      '<b class="ph2-xs" id="ph2-sr-xs' + i + '" style="left:' + srPos(p, p.sim) + '"></b>' +
      '<b class="ph2-rm" id="ph2-sr-rm' + i + '" style="left:' + srPos(p, p.real) + '"></b>' +
      '</span></div><div class="ph2-pv" id="ph2-sr-pv' + i + '">–</div>';
  };
  var srBands = ids('ph2-sr-bd', 4), srSims = ids('ph2-sr-sd', 4), srReals = ids('ph2-sr-rm', 4), srXs = ids('ph2-sr-xs', 4);
  /* value line under each track; mode 0 = sim only, 1 = + real, 2 = + randomised range */
  var srVals = function (a, mode) {
    SR_P.forEach(function (p, i) {
      var t = 'sim <b>' + p.f(p.sim) + '</b>';  /* the unit is shown once, at the end of the line */
      if (mode >= 1) t += ' · real <b class="ph2-rv">' + p.f(p.real) + '</b>';
      if (mode >= 2) t += ' · train <b class="ph2-gv">' + p.f(p.r[0]) + '–' + p.f(p.r[1]) + '</b>';
      t += p.u;
      a.text('ph2-sr-pv' + i, t);
    });
  };
  var srSample = function (a, s) {                     /* move the sample dots to episode s (or hide them) */
    if (s < 0) { a.rm(srXs, 'ph2-on'); return; }
    a.add(srXs, 'ph2-on');
    SR_P.forEach(function (p, i) { a.css('ph2-sr-xs' + i, 'left', srPos(p, SR_SAMPLES[s][i])); });
    a.text('ph2-sr-ept', 'episode ' + (s + 1) + ': ' + SR_P.map(function (p, i) { return p.nm + ' <b>' + p.f(SR_SAMPLES[s][i]) + p.u + '</b>'; }).join(' · '));
  };
  var SR_BARS = [SR_T.fixed.sim, SR_T.fixed.real, SR_T.rand.sim, SR_T.rand.real];
  var srBar = function (a, k, on) {
    a.css('ph2-sr-b' + k, 'height', on ? pct(rate(SR_BARS[k])) : '0%');
    a.text('ph2-sr-v' + k, on ? p1(rate(SR_BARS[k])) : '');
  };
  var srBars = function (a, n) { range(4).forEach(function (k) { srBar(a, k, k < n); }); };
  var srStrips = ['ph2-sr-spd', 'ph2-sr-fail', 'ph2-sr-ep', 'ph2-sr-test'];
  var srStrip = function (a, k) { srStrips.forEach(function (id, j) { if (j === k) a.show(id); else a.hide(id); }); };
  var srBarCol = function (k, lbl, tn) {
    return '<div class="ph2-col ' + tn + '"><b id="ph2-sr-v' + k + '"></b><span class="ph2-cbar"><i id="ph2-sr-b' + k + '"></i></span><small>' + lbl + '</small></div>';
  };

  S.push({
    level: 'mid', id: 'sim-to-real', title: 'Sim-to-Real', pillar: 'Robot learning', file: 'sim_to_real.py',
    tag: 'Train a robot in <b>simulation</b> — fast, safe and cheap — then close the <b>reality gap</b> with <b>domain randomization</b> before testing on the real robot.',
    code: [
      'import random',
      '# Sim, Policy, test, real_robot: stand-ins',
      'FIXED = dict(friction=0.8, light=1.0,',
      '    noise=0.5, mass=1.0)',
      'RANGES = dict(friction=(0.3, 1.2),',
      '    light=(0.5, 1.6), noise=(0, 3),',
      '    mass=(0.5, 1.8))',
      'def make_world(randomize):',
      '    if not randomize:',
      '        return Sim(**FIXED)  # one world',
      '    return Sim(**{k: random.uniform(lo, hi)',
      '        for k, (lo, hi) in RANGES.items()})',
      '',
      'def train(randomize, episodes=2_000_000):',
      '    policy = Policy()   # 64 sims, 20x',
      '    for _ in range(episodes):',
      '        world = make_world(randomize)',
      '        policy.learn(world.run(policy))',
      '    return policy',
      '',
      'for rnd in (False, True):',
      '    p = train(rnd)',
      '    sim = test(p, lambda: make_world(rnd))',
      '    real = test(p, real_robot, n=50)',
      '    print(sim, real)  # ' + srDot(rate(SR_T.fixed.sim)) + ' ' + srDot(rate(SR_T.fixed.real)) + ' | ' + srDot(rate(SR_T.rand.sim)) + ' ' + srDot(rate(SR_T.rand.real))
    ].join('\n'),
    html: svg() +
      I('ph2-sr-pc', 24, 40, '<div class="hd">world settings</div>' + SR_P.map(srRow).join('') +
        '<div class="ph2-leg"><span><b class="ph2-sd"></b>sim</span><span><b class="ph2-rm"></b>real warehouse</span>' +
        '<span><i class="ph2-band"></i>training range</span></div>', { w: 400, h: 254, cls: 'card blue hidden' }) +
      I('ph2-sr-rc', 448, 40, '<div class="hd">grasp success</div><div class="ph2-chart">' +
        '<div class="ph2-grp"><div class="ph2-gb">' + srBarCol(0, 'sim', 'blue') + srBarCol(1, 'real', 'amber') + '</div>' +
        '<div class="ph2-gl">one fixed world</div><div class="ph2-gap red" id="ph2-sr-g0">gap ' + SR_GAP0.toFixed(1) + ' pts</div></div>' +
        '<div class="ph2-grp"><div class="ph2-gb">' + srBarCol(2, 'sim', 'blue') + srBarCol(3, 'real', 'amber') + '</div>' +
        '<div class="ph2-gl">randomized worlds</div><div class="ph2-gap green" id="ph2-sr-g1">gap ' + SR_GAP1.toFixed(1) + ' pts</div></div>' +
        '</div>', { w: 328, h: 254, cls: 'card gray hidden' }) +
      I('ph2-sr-spd', 24, 306, '<div class="ph2-sr ph2-srow red"><span class="ph2-sl">1 real arm, non-stop</span><span class="ph2-sb"><i style="width:100%"></i></span><b>' +
        Math.round(SR_DAYS) + ' days</b></div>' +
        '<div class="ph2-sr ph2-srow green"><span class="ph2-sl">' + SR_COPIES + ' sims at ' + SR_FAST + '× speed</span><span class="ph2-sb"><i style="width:' +
        pct(SR_HOURS / 24 / SR_DAYS) + '"></i></span><b>' + SR_HOURS.toFixed(1) + ' hours</b></div>', { w: 752, cls: 'ph2-note gray hidden' }) +
      I('ph2-sr-fail', 24, 306, '<div class="ph2-fl">why the ' + (SR_T.fixed.real[1] - SR_T.fixed.real[0]) + ' real grasps failed</div><div class="ph2-stack">' +
        SR_FAIL.map(function (n, k) {
          return '<i class="' + ['red', 'amber', 'purple'][k] + '" style="width:' + pct(n / (SR_T.fixed.real[1] - SR_T.fixed.real[0])) + '"><b>' + n + '</b> ' +
            ['slipped (lower friction)', 'glare (brighter light)', 'depth off (noisy camera)'][k] + '</i>';
        }).join('') + '</div>', { w: 752, cls: 'ph2-note gray hidden' }) +
      I('ph2-sr-ep', 24, 306, '<div class="ph2-fl">domain randomization · ' + (SR_EP / 1e6) + ' M episodes, each in a different world</div>' +
        '<div class="ph2-ept" id="ph2-sr-ept">–</div>', { w: 752, cls: 'ph2-note green hidden' }) +
      I('ph2-sr-test', 24, 306, '<div class="ph2-fl">testing on the real robot, step by step</div><div class="ph2-steps">' +
        ['slow speed first', 'soft foam boxes', 'person at the e-stop', 'log failures → sim'].map(function (t, k) {
          return '<span><b>' + (k + 1) + '</b>' + t + '</span>';
        }).join('') + '</div>', { w: 752, cls: 'ph2-note purple hidden' }) +
      moral('ph2-sr-moral', 398, 'Train in many worlds, so the real one is just one more'),
    steps: [
      { line: [13, 14, 15], say: 'A grasping policy needs about <b>2 million</b> tries. On one real arm that is <b>' + Math.round(SR_DAYS) + ' days</b> non-stop. In simulation: <b>' + SR_HOURS.toFixed(1) + ' hours</b>.', run: function (a) {
        a.show('ph2-sr-pc ph2-sr-rc');
        a.hide('ph2-sr-g0 ph2-sr-g1');
        a.rm(srBands, 'ph2-on'); a.rm(srReals, 'ph2-on'); srSample(a, -1);
        srVals(a, 0); srBars(a, 0);
        srStrip(a, 0);
      }, wait: 3200 },
      { line: [2, 3, 8, 9, 20, 21, 22], say: 'Train in <b>one fixed</b> simulated world: one friction, one light level, a near-perfect camera. In sim it succeeds <b>' + p1(rate(SR_T.fixed.sim)) + '</b> of the time.', run: function (a) {
        srStrip(a, -1);
        a.later(300, function () { srBar(a, 0, true); });
      }, wait: 3000 },
      { line: 23, say: 'Move it to the real robot: <b>' + SR_T.fixed.real[0] + ' of ' + SR_T.fixed.real[1] + '</b> grasps work — <b>' + p1(rate(SR_T.fixed.real)) + '</b>. A gap of ' + SR_GAP0.toFixed(1) + ' points.', run: function (a) {
        srBars(a, 1);
        a.later(400, function () { srBar(a, 1, true); a.show('ph2-sr-g0'); });
      }, wait: 3000 },
      { line: [2, 3], say: 'This is the <b>reality gap</b>. The real warehouse differs: dusty boxes slip, sunlight glares, the camera is noisy.', run: function (a) {
        srBars(a, 2); a.show('ph2-sr-g0');
        a.add(srReals, 'ph2-on'); srVals(a, 1);
        srStrip(a, 1);
      }, wait: 3400 },
      { line: [4, 5, 6, 10, 11, 16], say: '<b>Domain randomization</b>: every training episode draws new settings from wide ranges. The policy can no longer rely on one exact world.', run: function (a) {
        a.add(srReals, 'ph2-on'); a.add(srBands, 'ph2-on'); srVals(a, 2);
        srStrip(a, 2);
        srSample(a, 0);
        a.later(900, function () { srSample(a, 1); });
        a.later(1800, function () { srSample(a, 2); });
      }, wait: 3600 },
      { line: [20, 21, 22], say: 'Retrain. In sim it scores a bit <b>lower</b> — <b>' + p1(rate(SR_T.rand.sim)) + '</b> — because the task is now harder: some worlds are very slippery or dark.', run: function (a) {
        srSample(a, -1); srStrip(a, -1);
        srBars(a, 2);
        a.later(300, function () { srBar(a, 2, true); });
      }, wait: 3200 },
      { line: [23, 24], say: 'On the real robot: <b>' + SR_T.rand.real[0] + ' of ' + SR_T.rand.real[1] + '</b> — <b>' + p1(rate(SR_T.rand.real)) + '</b>. Every real value sits inside a training range, so the gap shrinks to ' + SR_GAP1.toFixed(1) + ' points.', run: function (a) {
        srBars(a, 3);
        a.later(400, function () { srBar(a, 3, true); a.show('ph2-sr-g1'); a.add(srReals, 'ph2-in'); });
      }, wait: 3400 },
      { line: 23, say: 'Real tests still come <b>in stages</b>: slow, soft objects, a person at the emergency stop. Every failure is logged and fed back into the sim.', run: function (a) {
        srBars(a, 4); a.show('ph2-sr-g0 ph2-sr-g1'); a.add(srReals, 'ph2-in');
        srStrip(a, 3);
      }, wait: 3400 },
      { line: [10, 16, 23], say: 'Simulate a wide range of worlds, then test carefully in the real one.', run: function (a) {
        a.show('ph2-sr-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'path-planning': {
      facts: [
        ['Occupancy grid', 'The map is split into cells; each holds free, occupied or unknown (often a probability). Built from lidar or depth scans (SLAM)'],
        ['Inflation', 'Grow obstacles by the robot radius so the planner can treat the robot as a point. Real stacks add a soft “cost” zone beyond it to keep extra distance'],
        ['Smoothing', 'Line-of-sight shortcuts turn a staircase of cell moves into a few straight legs; splines then round the corners for smooth driving'],
        ['Replanning', 'A global planner (A*, D* Lite) replans when the map changes; a local planner reacts to moving people many times a second']
      ],
      pitfalls: [
        'Forgetting to inflate: the path hugs walls and the real robot scrapes shelves or gets stuck in gaps.',
        'Inflating far too much: narrow but safe doorways disappear and the planner says “no path”.',
        'Treating unknown cells as free — the robot drives confidently into space it has never seen.',
        'Shortcutting on the raw map instead of the inflated one, so smoothing cuts through the safety buffer.'
      ],
      uses: [
        'Warehouse robots and hospital delivery robots moving between shelves and corridors.',
        'Robot vacuums planning coverage routes around furniture.',
        'ROS 2 Nav2: costmaps with inflation layers, global planners and local controllers.'
      ],
      interview: [
        { q: 'Why do we inflate obstacles instead of planning with the robot’s full shape?', a: 'Inflating by the robot radius turns the problem into planning for a point, which is much simpler and faster. Every free cell in the inflated map is a place where the robot’s centre can safely be.' },
        { q: 'What is the difference between a global and a local planner?', a: 'The global planner finds a route over the whole map (for example A*) and runs now and then. The local planner follows that route while avoiding nearby obstacles in real time, using fresh sensor data many times a second.' },
        { q: 'Why is a 4-connected grid path usually smoothed before driving?', a: 'It is made of tiny axis-aligned moves with sharp corners. Smoothing removes needless turns, shortens the route, and gives the motion controller fewer, gentler waypoints.' }
      ]
    },

    'pid-control': {
      facts: [
        ['The formula', '<code>u = Kp·e + Ki·∑e·dt + Kd·Δe/dt</code>, where <code>e</code> = target − measured'],
        ['P', 'Pushes harder the further you are. With a steady load (gravity, a slope) P alone always leaves some error'],
        ['I', 'Sums the error over time, so it keeps growing until the error is zero. Removes steady error but can cause overshoot and windup'],
        ['D', 'Reacts to how fast the error changes: brakes before overshooting. Sensitive to noise, so it is usually filtered']
      ],
      pitfalls: [
        'Integral windup: while the output is saturated or far from target, the I term keeps growing and causes a huge overshoot. Clamp it or sum only near the target.',
        'Using D on a noisy sensor without a low-pass filter: the motor command jitters.',
        'Tuning on the real robot first — start in simulation, then use small gains on hardware.',
        'Ignoring the loop rate: gains tuned at 100 Hz behave differently at 10 Hz.'
      ],
      uses: [
        'Drone flight controllers: separate PID loops for height, roll, pitch and yaw.',
        'Cruise control, robot wheel speed, motor position in robot arms.',
        'Thermostats, ovens and industrial process control.'
      ],
      interview: [
        { q: 'Why does a P-only controller leave a steady-state error with gravity?', a: 'To hold the load the controller must output a non-zero command. With P only, the command is Kp × error, so a non-zero command needs a non-zero error. In the lesson: 2 m/s² needs error 1 m when Kp = 2.' },
        { q: 'What is integral windup and how do you prevent it?', a: 'When the error stays large for a long time (for example while climbing or while the motor is saturated), the integral grows huge and the system overshoots. Prevent it by clamping the integral, pausing it while saturated, or only integrating near the target.' },
        { q: 'How would you tune a PID controller by hand?', a: 'Set I and D to zero, raise P until the response is quick but starts to oscillate, add D to damp the oscillation, then add a small I to remove the remaining steady error. Re-check with disturbances and noise.' }
      ]
    },

    'sim-to-real': {
      facts: [
        ['Why simulate', 'Thousands of parallel copies running faster than real time, no broken hardware, and perfect resets'],
        ['Reality gap', 'Differences between sim and the real world: friction, mass, motor delays, lighting, textures, sensor noise'],
        ['Domain randomization', 'Randomise these settings each episode, so the real world looks like just another sample'],
        ['System identification', 'The opposite approach: measure the real robot (mass, friction, delay) and make the sim match it closely']
      ],
      pitfalls: [
        'Randomising ranges that do not cover the real value — the gap stays.',
        'Ranges that are far too wide: the task becomes impossible and the policy learns overly cautious behaviour.',
        'Judging only by sim success. The real test is the only number that matters.',
        'Skipping staged real tests: a policy that works in sim can still swing an arm fast into a person or a shelf.'
      ],
      uses: [
        'Legged robots learning to walk in simulation, then walking outdoors.',
        'Robot hands and arms learning grasping and in-hand manipulation.',
        'Self-driving stacks tested on millions of simulated kilometres and rare edge cases before road tests.'
      ],
      interview: [
        { q: 'Why can a policy score high in sim and low on the real robot?', a: 'It overfits to the exact simulated world: one friction, perfect lighting, no noise. The real world is different (the reality gap), so behaviours that relied on those exact values fail.' },
        { q: 'Why might sim success go down after adding domain randomization?', a: 'The policy is now tested on a harder, more varied set of worlds, including very slippery or dark ones. A small drop in sim is fine if the real-world success goes up a lot.' },
        { q: 'Besides randomization, how else can you close the reality gap?', a: 'System identification to make the sim match the real robot, adding realistic sensor noise and delays, photorealistic rendering, and fine-tuning the policy on a small amount of real data.' }
      ]
    }
  });
})();
