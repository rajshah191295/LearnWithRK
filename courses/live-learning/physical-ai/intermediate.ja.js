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
    level: 'mid', id: 'path-planning', title: '地図上の経路計画', pillar: 'プランニング', file: 'plan_route.py',
    tag: 'すべての障害物をロボットのサイズ分だけ膨張させ、グリッド上で A* を実行し、経路を直線区間に<b>平滑化</b>します。新たな障害物で道がふさがれたら<b>再計画</b>します。',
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
      I('ph2-pp-ml', 24, 22, '占有格子地図 · <b>' + PP_C + ' × ' + PP_R + '</b> セル · 1 セル <b>' + PP_CELL + ' m</b>', { cls: 'label hidden' }) +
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
      I('ph2-pp-gap', 96, 128, '<span id="ph2-pp-gapt">隙間 0.8 m</span>', { cls: 'chip amber hidden' }) +
      I('ph2-pp-bot', ppX(PP_S[1]) - PP_BOT / 2, ppY(PP_S[0]) - PP_BOT / 2, '<i class="ph2-bdir"></i>', { w: PP_BOT, h: PP_BOT, cls: 'ph2-bot slow blue hidden' }) +
      I('ph2-pp-card', 444, 52, '<div class="hd">プランナー</div>' +
        ppField(0, 'ロボット半径') + ppField(1, '膨張量') + ppField(2, '空きセル') + ppField(3, 'A* 展開数') +
        ppField(4, 'グリッド経路') + ppField(5, '平滑化後の経路') + ppField(6, '状態'), { w: 332, cls: 'card blue hidden' }) +
      I('ph2-pp-nt', 24, 346, '<span id="ph2-pp-ntt">–</span>', { w: 752, cls: 'ph2-note hidden' }) +
      moral('ph2-pp-moral', 398, 'ロボットの実サイズで計画し、環境が変わったら再計画する'),
    steps: [
      { line: 2, say: '地図は<b>占有格子地図</b>です。各 ' + PP_CELL + ' m のセルは空きか占有（壁、棚）のどちらかです。ロボットは現在地から <b>G</b> まで移動する必要があります。', run: function (a) {
        a.show('ph2-pp-ml ph2-pp-grid ph2-pp-goal ph2-pp-bot ph2-pp-card ph2-pp-nt');
        ppPaint(a, 0, false, null, null);
        ppBot(a, PP_S);
        ppFields(a, [PP_RAD + ' m', '–', String(PP.free0), '–', '–', '–', '準備完了']);
        a.set('ph2-pp-ntt', '灰色のセルは占有です。この地図は LiDAR スキャンで作られました。プランナーには空きか占有かしか見えません。');
      }, wait: 2800 },
      { line: [1, 2], say: 'ロボットを<b>点</b>とみなして計画すると、A* は ' + (2 * PP_CELL).toFixed(1) + ' m の隙間をすり抜け、わずか <b>' + PP.ptN + '</b> ステップです。しかしロボットの幅は ' + (2 * PP_RAD).toFixed(1) + ' m あります。', run: function (a) {
        ppPaint(a, 0, false, null, null);
        a.draw('ph2-pp-l0');
        a.show('ph2-pp-gap');
        tone(a, 'ph2-pp-gap', 'amber'); a.text('ph2-pp-gapt', '隙間 ' + (2 * PP_CELL).toFixed(1) + ' m');
        a.later(700, function () { a.show('ph2-pp-ghost'); });
        ppFields(a, [null, '0 セル', String(PP.free0), String(PP.ptE), PP.ptN + ' ステップ · ' + m(PP.ptN), '–', '点ロボット']);
        a.set('ph2-pp-ntt', '赤い円は隙間にいる実際のロボットです。両側の棚に接触していて、誤差の余地がまったくありません。');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8], say: '<b>膨張</b>：すべての障害物を半径分（' + PP_RAD + ' m = ' + PP_INF + ' セル）膨らませます。これでロボットを点として扱えるようになり、隙間は<b>ふさがります</b>。', run: function (a) {
        a.show('ph2-pp-gap ph2-pp-ghost'); a.draw('ph2-pp-l0');
        ppPaint(a, 1, false, null, null);
        a.add('ph2-pp-l0', 'dim');
        tone(a, 'ph2-pp-gap', 'red'); a.text('ph2-pp-gapt', '✗ 隙間が閉じた');
        ppFields(a, [null, PP_INF + ' セル', String(PP.free1), '–', '–', '–', '地図を膨張']);
        a.set('ph2-pp-ntt', '琥珀色のセルは安全バッファです。ロボットの中心は決してそこに入ってはいけません。空きセルは ' + PP.free0 + ' → ' + PP.free1 + '。');
      }, wait: 3200 },
      { line: [19, 20], say: '膨張後のグリッドで <b>A*</b> を実行します。<b>' + PP.e1 + '</b> セルを展開し、唯一の迂回路である右側の通路に向かいます。', run: function (a) {
        a.hide('ph2-pp-gap ph2-pp-ghost'); a.rm('ph2-pp-l0', 'drawn dim');
        ppPaint(a, 1, false, PP_A1.order, null);
        ppFields(a, [null, null, String(PP.free1), String(PP.e1), '–', '–', '探索中']);
        a.set('ph2-pp-ntt', '青いセルは展開済みです。ヒューリスティック（G までの距離）が探索をゴールの方へ引き寄せます。');
      }, wait: 3000 },
      { line: 20, say: '経路が見つかりました：<b>' + PP.n1 + '</b> グリッドステップ = <b>' + m(PP.n1) + '</b>。各ステップは上下左右に 1 セルの移動です。', run: function (a) {
        a.rm('ph2-pp-l0', 'drawn dim');
        ppPaint(a, 1, false, PP_A1.order, PP_A1.path);
        a.draw('ph2-pp-l1');
        ppFields(a, [null, null, null, String(PP.e1), PP.n1 + ' ステップ · ' + m(PP.n1), '–', '経路発見']);
        a.set('ph2-pp-ntt', PP.n1 + ' 回の小さな移動と急な角：実際のロボットは何度も止まって向きを変えることになります。');
      }, wait: 2800 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 21], say: '<b>平滑化</b>します：各点から、直線で到達できる最も遠い点へ飛びます。 ' + PP.n1 + ' ステップが <b>' + (PP_W1.length - 1) + ' 区間</b>、 ' + m2(PP.l1) + '。', run: function (a) {
        ppPaint(a, 1, false, null, PP_A1.path);
        a.draw('ph2-pp-l1 ph2-pp-l2'); a.add('ph2-pp-l1', 'dim');
        ppFields(a, [null, null, null, String(PP.e1), PP.n1 + ' ステップ · ' + m(PP.n1), (PP_W1.length - 1) + ' 区間 · ' + m2(PP.l1), '経路準備完了']);
        a.set('ph2-pp-ntt', '直線チェックには膨張後の地図を使うので、近道が安全バッファを横切ることはありません。');
      }, wait: 3200 },
      { line: [21, 22], say: 'ロボットは最初の区間を通路まで走ります。LiDAR が、行く手をふさぐ<b>駐車中のカート</b>を検出します。', run: function (a) {
        a.rm('ph2-pp-l1', 'drawn dim'); a.draw('ph2-pp-l2');
        ppPaint(a, 1, false, null, null);
        ppBot(a, PP_W1[1]);
        a.later(1900, function () {
          ppPaint(a, 1, true, null, null);
          a.add('ph2-pp-l2', 'ph2-bad');
          if (!a.instant) a.send('ph2-pp-bot', ppCell(ppK(PP_CART[0], PP_CART[1])), 'lidar', 'bad');
          ppFields(a, [null, null, String(PP.free3), null, null, null, '✗ 経路がふさがれた']);
          tone(a, 'ph2-pp-card', 'red');
        });
        a.set('ph2-pp-ntt', 'カートを地図に追加し、同様に膨張させます。古い経路は今や占有領域を通っています。');
      }, wait: 3600 },
      { line: [22, 23, 24], say: 'ロボットの現在地から<b>再計画</b>します：A* は <b>' + PP.e2 + '</b> セルを展開して左側の通路を見つけます。<b>' + PP.n2 + '</b> ステップで、平滑化すると ' + (PP_W2.length - 1) + ' 区間です。', run: function (a) {
        ppBot(a, PP_HERE);
        a.rm('ph2-pp-l2', 'ph2-bad'); a.rm('ph2-pp-l2', 'drawn');
        tone(a, 'ph2-pp-card', 'green');
        ppPaint(a, 1, true, PP_A2.order, PP_A2.path);
        a.later(1500, function () { a.draw('ph2-pp-l3'); });
        ppFields(a, [null, null, String(PP.free3), String(PP.e2), PP.n2 + ' ステップ · ' + m(PP.n2), (PP_W2.length - 1) + ' 区間 · ' + m2(PP.l2), '再計画済み']);
        a.set('ph2-pp-ntt', '実際のロボットは 1 秒間に何度も再計画するので、人やカートが入り込んできても同じように対処できます。');
      }, wait: 3400 },
      { line: [21, 24], say: 'ロボットは新しい経路をたどって棚の反対側を回り、<b>G</b> に到達します。', run: function (a) {
        a.rm('ph2-pp-l2', 'drawn'); a.draw('ph2-pp-l3');
        tone(a, 'ph2-pp-card', 'green');
        ppPaint(a, 1, true, null, null);
        ppBot(a, PP_HERE);
        ppDrive(a, PP_W2);
        ppFields(a, [null, null, null, null, null, null, '✓ ゴール到達']);
        a.later(1900 * (PP_W2.length - 1) - 200, function () { a.add('ph2-pp-goal', 'glow'); });
        a.set('ph2-pp-ntt', '最初の計画より長い（' + m2(PP.l2) + ' 対 ' + m2(PP.l1) + '）ですが、現時点で最短の安全な経路です。');
      }, wait: 6400 },
      { line: [19, 20, 21], say: 'サイズ分膨張させ、探索し、平滑化し、地図が変わるたびに再計画します。', run: function (a) {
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
  var pdSet = function (d) { return d.settle === null ? 'なし' : d.settle.toFixed(1) + ' s'; };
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
    level: 'mid', id: 'pid-control', title: 'PID 制御', pillar: '制御', file: 'hover_pid.py',
    tag: '<b>誤差</b>をモーター指令に変換します。<b>P</b> は目標へ押し、<b>I</b> は残った誤差を取り除き、<b>D</b> はオーバーシュートにブレーキをかけます。',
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
      I('ph2-pd-reg', 24, 38, '<span class="region-l">高さの時間変化</span>', { w: 500, h: 300, cls: 'region hidden' }) +
      svg(
        path('ph2-pd-ax', [[PD_X0, PD_YB], [PD_X1 + 6, PD_YB]], 'ph2-axis', false) +
        path('ph2-pd-ay', [[PD_X0, PD_YB], [PD_X0, pdY(16)]], 'ph2-axis', false) +
        path('ph2-pd-tg', [[PD_X0, pdY(PD_TGT)], [PD_DRONE_X + PD_DW + 8, pdY(PD_TGT)]], 'dashed ph2-target', false) +
        path('ph2-pd-err', [[PD_X0 + 10, PD_YB], [PD_X0 + 10, pdY(PD_TGT) + 4]], 'ph2-ln red', true) +
        pdCurves.map(function (id, k) { return path(id, pdCurve(k), 'ph2-ln ph2-curve ' + PD_RUNS[k].tn, false); }).join('')
      ) +
      pdTicksY.map(function (v, k) { return pdTick('ph2-pd-ty' + k, PD_X0 - 46, pdY(v) - 8, v + ' m', 'ph2-right'); }).join('') +
      pdTicksX.map(function (v, k) { return pdTick('ph2-pd-tx' + k, pdX(v) - 20, PD_YB + 6, v + ' s', 'ph2-center'); }).join('') +
      I('ph2-pd-tl', PD_X1 - 92, pdY(PD_TGT) - 22, '目標 ' + PD_TGT + ' m', { cls: 'ph2-tl hidden' }) +
      I('ph2-pd-el', PD_X0 + 18, pdY(5) - 10, '誤差 = <b>' + PD_TGT + ' m</b>', { cls: 'chip red hidden' }) +
      PD_RUNS.map(function (r, k) { return I('ph2-pd-lg' + k, 196 + k * 82, 46, r.nm, { w: 76, cls: 'chip ph2-lg ' + r.tn + ' hidden' }); }).join('') +
      I('ph2-pd-gnd', PD_DRONE_X - 6, PD_YB + 25, '', { w: PD_DW + 12, h: 3, cls: 'ph2-gnd hidden' }) +
      I('ph2-pd-dr', PD_DRONE_X, pdY(0) - 13, '<svg viewBox="0 0 60 40" width="60" height="40" aria-hidden="true">' +
        '<rect class="ph2-rot" x="2" y="3" width="20" height="4" rx="2"/><rect class="ph2-rot" x="38" y="3" width="20" height="4" rx="2"/>' +
        '<rect class="ph2-arm" x="10" y="7" width="40" height="4" rx="2"/><rect class="ph2-body" x="20" y="8" width="20" height="10" rx="4"/>' +
        '<path class="ph2-rope" d="M30 18 V25"/><rect class="ph2-box" x="23" y="25" width="14" height="12" rx="2"/></svg>',
        { w: PD_DW, h: PD_DH, cls: 'ph2-drone gray hidden' }) +
      I('ph2-pd-card', 614, 38, '<div class="hd">コントローラー</div>' +
        '<div class="field"><i>Kp</i><b id="ph2-pd-g0">–</b></div>' +
        '<div class="field"><i>Ki</i><b id="ph2-pd-g1">–</b></div>' +
        '<div class="field"><i>Kd</i><b id="ph2-pd-g2">–</b></div>' +
        '<div class="field"><i>ピーク</i><b id="ph2-pd-r0">–</b></div>' +
        '<div class="field"><i>最終値</i><b id="ph2-pd-r1">–</b></div>' +
        '<div class="field"><i>整定時間</i><b id="ph2-pd-r2">–</b></div>', { w: 162, cls: 'card gray hidden' }) +
      I('ph2-pd-tab', 540, 38, '<div class="hd">同じドローン、4 通りの調整</div>' +
        '<div class="ph2-tr ph2-th"><span>ゲイン</span><span>ピーク</span><span>最終値</span><span>整定</span></div>' +
        PD_RUNS.map(function (r, k) {
          return '<div class="ph2-tr ' + r.tn + '"><span><b>' + r.nm + '</b></span><span>' + f2(PD[k].peak) + '</span><span>' + f2(PD[k].end) +
            '</span><span>' + (PD[k].settle === null ? 'なし' : PD[k].settle.toFixed(1)) + '</span></div>';
        }).join('') +
        '<div class="ph2-tn">高さ（m）、最終値は ' + PD_SEC + ' 秒時点 · 整定：この範囲内に収まるまでの秒数 ±' + PD_TOL + ' m（目標 10 m）</div>', { w: 236, cls: 'card gray hidden' }) +
      I('ph2-pd-nt', 24, 346, '<span id="ph2-pd-ntt">–</span>', { w: 752, cls: 'ph2-note hidden' }) +
      moral('ph2-pd-moral', 398, 'P は押し、I は残りを取り除き、D はブレーキをかける'),
    steps: [
      { line: [0, 1], say: '配送ドローンは <b>' + PD_TGT + ' m</b> の高さまで上昇し、そこで静止しなければなりません。荷物によって、基本推力で支えられる分より <b>' + PD_PARCEL + ' m/s²</b> 余分に下へ引っ張られます。', run: function (a) {
        a.show(['ph2-pd-reg', 'ph2-pd-tl', 'ph2-pd-gnd', 'ph2-pd-dr', 'ph2-pd-card', 'ph2-pd-nt'].concat(pdTickIds));
        a.draw(pdAxes);
        tone(a, 'ph2-pd-card ph2-pd-dr', 'gray');
        pdDrone(a, 0);
        a.set('ph2-pd-ntt', '制御ループは 1 秒間に 20 回動きます。高度を読み取り、推力の指令値を計算し、これを繰り返します。');
      }, wait: 2800 },
      { line: [7, 8, 13], say: '各ティックはまず <b>誤差</b> = 目標 − 高度 を求めます。地上では <b>' + PD_TGT + ' m</b> です。指令値 <b>u</b> はこの誤差から作られます。', run: function (a) {
        a.draw('ph2-pd-err'); a.show('ph2-pd-el');
        a.set('ph2-pd-ntt', 'u = Kp × 誤差 + Ki × (誤差の積算) + Kd × (誤差の変化)。各項にはそれぞれ役割があります。');
      }, wait: 2800 },
      { line: [20, 8, 13], say: '<b>P のみ</b>（Kp 2）：誤差に比例して押し上げます。オーバーシュートして <b>' + f2(PD[0].peak) + ' m</b> に達したあと、<b>' + f2(PD[0].end) + ' m</b> に落ち着きます。1 m 足りません。', run: function (a) {
        a.rm('ph2-pd-err', 'drawn'); a.hide('ph2-pd-el');
        pdRun(a, 0);
        a.set('ph2-pd-ntt', 'なぜ届かないのでしょうか？荷物を支えるには u = 2 が必要ですが、P が 2 を出すのは誤差がまだ 1 m あるときだけです（2 × 1 = 2）。');
      }, wait: 3400 },
      { line: 21, say: 'P を <b>6</b> に上げると、残る誤差は ' + f2(PD_TGT - PD[1].end) + ' m まで縮みますが、ドローンは <b>' + f2(PD[1].peak) + ' m</b> (' + pdOver(PD[1]) + ' のオーバーシュート) まで跳ね上がり、ふらつきます。', run: function (a) {
        pdRun(a, 1);
        a.set('ph2-pd-ntt', 'P を大きくするほど押す力が強くなります。目標に近づきますが、オーバーシュートも増えます。P だけでは最後の誤差を消すことはできません。');
      }, wait: 3400 },
      { line: [9, 10, 22], say: '<b>I</b>（Ki 2）を加えます。誤差を時間とともに積算するので、誤差が <b>ゼロ</b> になるまで押す力が増え続けます。最終高度：<b>' + f2(PD[2].end) + ' m</b> です。', run: function (a) {
        pdRun(a, 2);
        a.set('ph2-pd-ntt', 'アンチワインドアップ：I は目標から ' + PD_BAND + ' m 以内にいるときだけ積算するので、上昇中に溜まりすぎません。ただし、オーバーシュートはまだ残っています。');
      }, wait: 3400 },
      { line: [11, 12, 23], say: '<b>D</b>（Kd 3）を加えます。誤差が変化する <b>速さ</b> に反応し、上昇にブレーキをかけます。オーバーシュートはなく、整定時間は <b>' + pdSet(PD[3]) + '</b>。', run: function (a) {
        a.show('ph2-pd-dr ph2-pd-card'); a.hide('ph2-pd-tab');
        pdRun(a, 3);
        a.set('ph2-pd-ntt', 'D はショックアブソーバーのような働きをします。D が大きすぎると、ドローンの反応が鈍くなり、センサーノイズも増幅されます。');
      }, wait: 3400 },
      { line: [20, 21, 22, 23], say: '同じドローン、同じ物理条件で、4 通りのチューニングを試しました。変えたのは <b>ゲイン</b> だけです。', run: function (a) {
        pdRun(a, 3);
        a.rm(pdCurves, 'dim'); a.rm(pdLeg, 'glow');
        a.hide('ph2-pd-dr ph2-pd-card'); a.show('ph2-pd-tab');
        a.set('ph2-pd-ntt', 'エンジニアはまず P を調整し、次に I で定常偏差を取り除き、最後に D でオーバーシュートを抑えます。そして飛ばす前にシミュレーションで検証します。');
      }, wait: 3400 },
      { line: 13, say: 'PID で 10 m にホバリング中：P = <b>' + f2(PD[3].parts[0]) + '</b>, D = <b>' + f2(PD[3].parts[2]) + '</b>, I = <b>' + f2(PD[3].parts[1]) + '</b>。荷物を支えているのは I 項だけです。', run: function (a) {
        pdRun(a, 3);
        a.rm(pdCurves, 'dim'); a.rm(pdLeg, 'glow');
        a.hide('ph2-pd-tab'); a.show('ph2-pd-dr ph2-pd-card');
        a.set('ph2-pd-ntt', '静止時は誤差もその変化も 0 なので、P と D は何も出力しません。I の積算値は、荷物を支えるのにちょうど必要な値に落ち着いています： ' + f2(PD[3].parts[1]) + ' m/s²。');
      }, wait: 3400 },
      { line: [8, 11, 13], say: '誤差を測り、押して、積算して、ブレーキをかける。これを 1 秒間に何度も繰り返します。', run: function (a) {
        a.show('ph2-pd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Sim-to-real ======================= */
  var SR_EP = 2000000, SR_SEC = 10, SR_COPIES = 64, SR_FAST = 20;
  var SR_DAYS = SR_EP * SR_SEC / 3600 / 24, SR_HOURS = SR_EP * SR_SEC / 3600 / (SR_COPIES * SR_FAST);
  /* world settings: the fixed sim value, the real warehouse, and the randomised training range */
  var SR_P = [
    { nm: '摩擦', lo: 0, hi: 1.5, sim: 0.8, real: 0.45, r: [0.3, 1.2], u: '', f: function (v) { return String(+v.toFixed(2)); } },
    { nm: '照明', lo: 0, hi: 2, sim: 1.0, real: 1.4, r: [0.5, 1.6], u: '%', f: function (v) { return String(Math.round(v * 100)); } },
    { nm: 'カメラノイズ', lo: 0, hi: 4, sim: 0.5, real: 2.2, r: [0, 3], u: ' px', f: function (v) { return v.toFixed(1); } },
    { nm: '箱の質量', lo: 0, hi: 2.5, sim: 1.0, real: 1.3, r: [0.5, 1.8], u: ' kg', f: function (v) { return v.toFixed(1); } }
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
      var t = 'シム <b>' + p.f(p.sim) + '</b>';  /* the unit is shown once, at the end of the line */
      if (mode >= 1) t += ' · 実機 <b class="ph2-rv">' + p.f(p.real) + '</b>';
      if (mode >= 2) t += ' · 学習時 <b class="ph2-gv">' + p.f(p.r[0]) + '–' + p.f(p.r[1]) + '</b>';
      t += p.u;
      a.text('ph2-sr-pv' + i, t);
    });
  };
  var srSample = function (a, s) {                     /* move the sample dots to episode s (or hide them) */
    if (s < 0) { a.rm(srXs, 'ph2-on'); return; }
    a.add(srXs, 'ph2-on');
    SR_P.forEach(function (p, i) { a.css('ph2-sr-xs' + i, 'left', srPos(p, SR_SAMPLES[s][i])); });
    a.text('ph2-sr-ept', 'エピソード ' + (s + 1) + ': ' + SR_P.map(function (p, i) { return p.nm + ' <b>' + p.f(SR_SAMPLES[s][i]) + p.u + '</b>'; }).join(' · '));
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
    level: 'mid', id: 'sim-to-real', title: 'Sim-to-Real（シミュレーションから実機へ）', pillar: 'ロボット学習', file: 'sim_to_real.py',
    tag: 'ロボットを <b>シミュレーション</b> で速く、安全に、安価に学習させ、<b>ドメインランダム化</b> で <b>リアリティギャップ</b> を埋めてから実機でテストします。',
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
      I('ph2-sr-pc', 24, 40, '<div class="hd">世界の設定</div>' + SR_P.map(srRow).join('') +
        '<div class="ph2-leg"><span><b class="ph2-sd"></b>シミュレーション</span><span><b class="ph2-rm"></b>実際の倉庫</span>' +
        '<span><i class="ph2-band"></i>学習範囲</span></div>', { w: 400, h: 254, cls: 'card blue hidden' }) +
      I('ph2-sr-rc', 448, 40, '<div class="hd">把持成功率</div><div class="ph2-chart">' +
        '<div class="ph2-grp"><div class="ph2-gb">' + srBarCol(0, 'sim', 'blue') + srBarCol(1, 'real', 'amber') + '</div>' +
        '<div class="ph2-gl">固定された 1 つの世界</div><div class="ph2-gap red" id="ph2-sr-g0">差 ' + SR_GAP0.toFixed(1) + ' pts</div></div>' +
        '<div class="ph2-grp"><div class="ph2-gb">' + srBarCol(2, 'sim', 'blue') + srBarCol(3, 'real', 'amber') + '</div>' +
        '<div class="ph2-gl">ランダム化した世界</div><div class="ph2-gap green" id="ph2-sr-g1">差 ' + SR_GAP1.toFixed(1) + ' pts</div></div>' +
        '</div>', { w: 328, h: 254, cls: 'card gray hidden' }) +
      I('ph2-sr-spd', 24, 306, '<div class="ph2-sr ph2-srow red"><span class="ph2-sl">実機アーム 1 台・連続稼働</span><span class="ph2-sb"><i style="width:100%"></i></span><b>' +
        Math.round(SR_DAYS) + ' 日</b></div>' +
        '<div class="ph2-sr ph2-srow green"><span class="ph2-sl">' + SR_COPIES + ' 個のシミュレーション · ' + SR_FAST + '× 速度</span><span class="ph2-sb"><i style="width:' +
        pct(SR_HOURS / 24 / SR_DAYS) + '"></i></span><b>' + SR_HOURS.toFixed(1) + ' 時間</b></div>', { w: 752, cls: 'ph2-note gray hidden' }) +
      I('ph2-sr-fail', 24, 306, '<div class="ph2-fl">失敗の内訳 · ' + (SR_T.fixed.real[1] - SR_T.fixed.real[0]) + ' 回の実機把持の失敗</div><div class="ph2-stack">' +
        SR_FAIL.map(function (n, k) {
          return '<i class="' + ['red', 'amber', 'purple'][k] + '" style="width:' + pct(n / (SR_T.fixed.real[1] - SR_T.fixed.real[0])) + '"><b>' + n + '</b> ' +
            ['滑った（摩擦が低い）', 'グレア（照明が明るい）', '深度のずれ（カメラのノイズ）'][k] + '</i>';
        }).join('') + '</div>', { w: 752, cls: 'ph2-note gray hidden' }) +
      I('ph2-sr-ep', 24, 306, '<div class="ph2-fl">ドメインランダム化 · ' + (SR_EP / 1e6) + ' M エピソード（毎回異なる世界）</div>' +
        '<div class="ph2-ept" id="ph2-sr-ept">–</div>', { w: 752, cls: 'ph2-note green hidden' }) +
      I('ph2-sr-test', 24, 306, '<div class="ph2-fl">実機での段階的なテスト</div><div class="ph2-steps">' +
        ['まず低速で', '柔らかいフォームの箱', '非常停止ボタンに人を配置', '失敗を記録 → シミュレーションへ'].map(function (t, k) {
          return '<span><b>' + (k + 1) + '</b>' + t + '</span>';
        }).join('') + '</div>', { w: 752, cls: 'ph2-note purple hidden' }) +
      moral('ph2-sr-moral', 398, '多くの世界で学習させれば、現実もその 1 つにすぎなくなる'),
    steps: [
      { line: [13, 14, 15], say: '把持ポリシーの学習には約 <b>200 万</b> 回の試行が必要です。実機のアーム 1 台では、休みなく動かしても <b>' + Math.round(SR_DAYS) + ' 日</b> かかります。シミュレーションなら <b>' + SR_HOURS.toFixed(1) + ' 時間</b> です。', run: function (a) {
        a.show('ph2-sr-pc ph2-sr-rc');
        a.hide('ph2-sr-g0 ph2-sr-g1');
        a.rm(srBands, 'ph2-on'); a.rm(srReals, 'ph2-on'); srSample(a, -1);
        srVals(a, 0); srBars(a, 0);
        srStrip(a, 0);
      }, wait: 3200 },
      { line: [2, 3, 8, 9, 20, 21, 22], say: '<b>1 つの固定された</b> シミュレーション世界で学習させます。摩擦も照明も 1 通りで、カメラはほぼ完璧です。シミュレーションでの成功率は <b>' + p1(rate(SR_T.fixed.sim)) + '</b> です。', run: function (a) {
        srStrip(a, -1);
        a.later(300, function () { srBar(a, 0, true); });
      }, wait: 3000 },
      { line: 23, say: 'これを実機に移すと：<b>' + SR_T.fixed.real[0] + ' / ' + SR_T.fixed.real[1] + '</b> の把持が成功し、成功率は <b>' + p1(rate(SR_T.fixed.real)) + '</b>。差は ' + SR_GAP0.toFixed(1) + ' ポイントです。', run: function (a) {
        srBars(a, 1);
        a.later(400, function () { srBar(a, 1, true); a.show('ph2-sr-g0'); });
      }, wait: 3000 },
      { line: [2, 3], say: 'これが <b>リアリティギャップ</b> です。実際の倉庫は違います。ほこりをかぶった箱は滑り、日光がまぶしく、カメラにはノイズが乗ります。', run: function (a) {
        srBars(a, 2); a.show('ph2-sr-g0');
        a.add(srReals, 'ph2-on'); srVals(a, 1);
        srStrip(a, 1);
      }, wait: 3400 },
      { line: [4, 5, 6, 10, 11, 16], say: '<b>ドメインランダム化</b>：学習の各エピソードで、広い範囲から新しい設定を抽出します。ポリシーは、もはや 1 つの決まった世界に頼れなくなります。', run: function (a) {
        a.add(srReals, 'ph2-on'); a.add(srBands, 'ph2-on'); srVals(a, 2);
        srStrip(a, 2);
        srSample(a, 0);
        a.later(900, function () { srSample(a, 1); });
        a.later(1800, function () { srSample(a, 2); });
      }, wait: 3600 },
      { line: [20, 21, 22], say: '再学習します。シミュレーションでのスコアは少し <b>下がり</b>、<b>' + p1(rate(SR_T.rand.sim)) + '</b> になります。非常に滑りやすい世界や暗い世界があり、タスクが難しくなったためです。', run: function (a) {
        srSample(a, -1); srStrip(a, -1);
        srBars(a, 2);
        a.later(300, function () { srBar(a, 2, true); });
      }, wait: 3200 },
      { line: [23, 24], say: '実機では：<b>' + SR_T.rand.real[0] + ' / ' + SR_T.rand.real[1] + '</b> — <b>' + p1(rate(SR_T.rand.real)) + '</b>。現実の値はどれも学習時の範囲内に収まっているため、差は縮まり、わずか ' + SR_GAP1.toFixed(1) + ' ポイントです。', run: function (a) {
        srBars(a, 3);
        a.later(400, function () { srBar(a, 3, true); a.show('ph2-sr-g1'); a.add(srReals, 'ph2-in'); });
      }, wait: 3400 },
      { line: 23, say: 'それでも実機テストは <b>段階的に</b> 行います。低速で、柔らかい物体を使い、非常停止ボタンには人が付きます。失敗はすべて記録し、シミュレーションにフィードバックします。', run: function (a) {
        srBars(a, 4); a.show('ph2-sr-g0 ph2-sr-g1'); a.add(srReals, 'ph2-in');
        srStrip(a, 3);
      }, wait: 3400 },
      { line: [10, 16, 23], say: '幅広い世界をシミュレーションし、そのうえで現実世界では慎重にテストする。', run: function (a) {
        a.show('ph2-sr-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'path-planning': {
      facts: [
        ['占有格子地図', '地図をセルに分割し、各セルに空き・占有・未知（多くの場合は確率）を持たせる。LiDAR や深度スキャンから構築（SLAM）'],
        ['インフレーション（障害物の膨張）', '障害物をロボットの半径分だけ膨らませ、プランナーがロボットを点として扱えるようにする。実際のスタックでは、その外側に緩やかな「コスト」領域を加えて余裕を持った距離を保つ'],
        ['平滑化', '見通し線によるショートカットで、階段状のセル移動を数本の直線区間に変える。さらにスプラインで角を丸め、滑らかに走行できるようにする'],
        ['再計画', 'グローバルプランナー（A*、D* Lite）は地図が変わると再計画する。ローカルプランナーは動く人に 1 秒間に何度も反応する']
      ],
      pitfalls: [
        '膨張処理を忘れる。経路が壁すれすれになり、実機のロボットが棚をこすったり、隙間に挟まったりします。',
        '膨らませすぎる。狭くても安全に通れる出入口が消え、プランナーが「経路なし」と判断します。',
        '未知のセルを空きとして扱う。ロボットが一度も見たことのない空間へ自信満々に進んでしまいます。',
        '膨張後の地図ではなく元の地図でショートカットする。スムージングによって安全マージンを突き抜けてしまいます。'
      ],
      uses: [
        '棚の間や廊下を移動する倉庫ロボットや病院の配送ロボット。',
        '家具を避けながら掃除範囲を網羅する経路を計画するロボット掃除機。',
        'ROS 2 Nav2：インフレーションレイヤーを持つコストマップ、グローバルプランナー、ローカルコントローラー。'
      ],
      interview: [
        { q: 'ロボットの形状全体で計画せず、障害物を膨らませるのはなぜですか？', a: 'ロボットの半径分だけ膨らませると、問題が点の経路計画に変わり、はるかに単純で高速になります。膨張後の地図の空きセルはどれも、ロボットの中心が安全にいられる場所です。' },
        { q: 'グローバルプランナーとローカルプランナーの違いは何ですか？', a: 'グローバルプランナーは地図全体からルートを見つけ（たとえば A*）、ときどき実行されます。ローカルプランナーは、1 秒間に何度も最新のセンサーデータを使い、近くの障害物をリアルタイムに避けながらそのルートをたどります。' },
        { q: '4 近傍グリッドの経路を、走行前にスムージングするのが一般的なのはなぜですか？', a: 'その経路は軸に沿った細かな移動と鋭い角でできているからです。スムージングにより不要な曲がりがなくなり、ルートが短くなり、運動制御器に渡すウェイポイントが少なく緩やかになります。' }
      ]
    },

    'pid-control': {
      facts: [
        ['数式', '<code>u = Kp·e + Ki·∑e·dt + Kd·Δe/dt</code>。<code>e</code> = 目標 − 計測値'],
        ['P', '目標から遠いほど強く押す。一定の負荷（重力、坂道）があると、P だけでは必ず誤差が残る'],
        ['I', '誤差を時間で積算するため、誤差がゼロになるまで増え続ける。定常偏差を取り除くが、オーバーシュートやワインドアップを起こすことがある'],
        ['D', '誤差の変化の速さに反応し、オーバーシュートする前にブレーキをかける。ノイズに敏感なため、通常はフィルタをかける']
      ],
      pitfalls: [
        '積分ワインドアップ。出力が飽和している間や目標から遠い間に I 項が増え続け、大きなオーバーシュートを起こします。値を制限するか、目標付近でだけ積算しましょう。',
        'ノイズの多いセンサーに、ローパスフィルタなしで D を使う。モーターへの指令値が細かく揺れます。',
        'いきなり実機でチューニングする。まずシミュレーションで始め、実機では小さなゲインから使いましょう。',
        'ループ周期を無視する。100 Hz で調整したゲインは、10 Hz では違う振る舞いをします。'
      ],
      uses: [
        'ドローンのフライトコントローラー：高度、ロール、ピッチ、ヨーごとに別々の PID ループ。',
        'クルーズコントロール、ロボットの車輪速度、ロボットアームのモーター位置。',
        'サーモスタット、オーブン、産業用プロセス制御。'
      ],
      interview: [
        { q: 'P のみの制御器では、重力があると定常偏差が残るのはなぜですか？', a: '負荷を支えるには、制御器がゼロでない指令値を出力する必要があります。P のみでは指令値は Kp × 誤差なので、ゼロでない指令値にはゼロでない誤差が必要です。レッスンでは、Kp = 2 のとき 2 m/s² を出すには誤差 1 m が必要でした。' },
        { q: '積分ワインドアップとは何ですか？どう防ぎますか？', a: '誤差が長い間大きいままだと（たとえば上昇中やモーターが飽和している間）、積分値が非常に大きくなり、システムがオーバーシュートします。積分値を制限する、飽和中は積分を止める、目標付近でだけ積分する、といった方法で防ぎます。' },
        { q: 'PID 制御器を手動でチューニングするにはどうしますか？', a: 'I と D をゼロにし、応答が速くなって振動し始めるまで P を上げます。次に D を加えて振動を抑え、最後に小さな I を加えて残った定常偏差を取り除きます。外乱やノイズを加えて再確認します。' }
      ]
    },

    'sim-to-real': {
      facts: [
        ['シミュレーションする理由', '何千もの複製を実時間より速く並列実行でき、ハードウェアを壊さず、完全にリセットできる'],
        ['リアリティギャップ', 'シミュレーションと現実世界の違い：摩擦、質量、モーターの遅延、照明、テクスチャ、センサーノイズ'],
        ['ドメインランダム化', 'エピソードごとにこれらの設定をランダムに変え、現実世界がサンプルの 1 つにすぎないように見せる'],
        ['システム同定', '逆のアプローチ。実機（質量、摩擦、遅延）を計測し、シミュレーションをそれに近づける']
      ],
      pitfalls: [
        '現実の値を含まない範囲でランダム化する。ギャップは残ったままです。',
        '範囲が広すぎる。タスクが達成不能になり、ポリシーが過度に慎重な振る舞いを学習します。',
        'シミュレーションでの成功率だけで判断する。重要なのは実機テストの数字だけです。',
        '段階的な実機テストを省く。シミュレーションで動くポリシーでも、アームを人や棚に勢いよくぶつけることがあります。'
      ],
      uses: [
        'シミュレーションで歩行を学習し、屋外を歩く脚型ロボット。',
        '把持や手の中での物体操作を学習するロボットハンドやアーム。',
        '公道試験の前に、何百万キロものシミュレーション走行やまれなエッジケースで検証される自動運転スタック。'
      ],
      interview: [
        { q: 'ポリシーがシミュレーションでは高スコアなのに、実機では低スコアになることがあるのはなぜですか？', a: 'シミュレーションの特定の世界（1 通りの摩擦、完璧な照明、ノイズなし）に過学習しているからです。現実世界は異なる（リアリティギャップ）ため、それらの値に依存した振る舞いは失敗します。' },
        { q: 'ドメインランダム化を加えた後、シミュレーションでの成功率が下がることがあるのはなぜですか？', a: '非常に滑りやすい世界や暗い世界を含む、より難しく多様な世界でポリシーが試されるようになったからです。現実世界での成功率が大きく上がるなら、シミュレーションでの小さな低下は問題ありません。' },
        { q: 'ランダム化以外に、リアリティギャップを埋める方法には何がありますか？', a: 'シミュレーションを実機に合わせるシステム同定、現実的なセンサーノイズや遅延の追加、フォトリアルなレンダリング、少量の実データによるポリシーのファインチューニングがあります。' }
      ]
    }
  });
})();
