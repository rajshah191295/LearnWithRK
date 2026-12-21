/* AI & Machine Learning track (part A) — gradient descent, linear regression, k-NN,
 * k-means and decision trees as looping, code-synced live animations.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every position comes from fixed per-step data, so fast-forward (a.instant) lands on
 * exactly the same picture as live playback. SVG shapes are shown/hidden with `aia-off`
 * and moved by setting their CSS `d` (paths), which transitions smoothly. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };

  /* SVG helpers: a path whose geometry lives in CSS `d` (so it can transition) */
  var pth = function (id, d, cls, arrow) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' +
      (arrow ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var on = function (a, list) { a.rm(list, 'aia-off'); };
  var off = function (a, list) { a.add(list, 'aia-off'); };
  /* a round dot item positioned by its centre */
  var dot = function (id, x, y, s, cls, html) { return I(id, x - s / 2, y - s / 2, html || '', { w: s, h: s, cls: 'aia-dot ' + cls }); };
  var place = function (a, id, x, y, s) { a.move(id, x - s / 2, y - s / 2); };

  var S = [];

  /* ======================= 1. Gradient Descent ======================= */
  var gx = function (w) { return 70 + (w + 2) * 40; };
  var gy = function (L) { return 340 - 10 * L; };
  var gLoss = function (w) { return (w - 3) * (w - 3); };
  var gGrad = function (w) { return 2 * (w - 3); };
  var GW = [-1, 1, 2, 2.5, 2.75, 2.875];
  var gNum = function (v) { return String(v).replace('-', '−'); };
  var gCurve = (function () {
    var d = '';
    for (var w = -2; w <= 8.001; w += 0.25) d += (d ? ' L ' : 'M ') + f1(gx(w)) + ' ' + f1(gy(gLoss(w)));
    return d;
  })();
  /* ball centre: curve point pushed 12px along the inward normal so it rests on the curve */
  var gBall = function (w) {
    var s = -gGrad(w) / 4, n = Math.sqrt(1 + s * s);
    return { x: gx(w) + 12 * s / n, y: gy(gLoss(w)) - 12 / n };
  };
  var gTan = function (w) {
    var s = gGrad(w) * 10 / 40, n = Math.sqrt(1 + s * s), px = gx(w), py = gy(gLoss(w));
    var dx = 95 / n, dy = 95 * s / n;
    return seg(px - dx, py + dy, px + dx, py - dy);
  };
  var gState = function (a, k) {
    var w = GW[k], b = gBall(w);
    place(a, 'ball', b.x, b.y, 22);
    setD(a, 'tan', gTan(w));
    a.set('g-k', String(k));
    a.set('g-w', gNum(w));
    a.set('g-g', gNum(gGrad(w)));
    a.set('g-l', String(+gLoss(w).toFixed(4)));
    if (k > 0) {
      a.show('tr' + (k - 1));
      setD(a, 'gstep', seg(gx(GW[k - 1]), 374, gx(w) - 2, 374));
    }
  };
  S.push({
    id: 'gradient-descent', title: 'Gradient Descent', pillar: 'Optimization', file: 'descent.py',
    tag: 'Find the lowest point of a loss curve by repeatedly stepping <b>downhill</b>, against the slope.',
    code: [
      'def loss(w):',
      '    return (w - 3) ** 2',
      '',
      'def grad(w):',
      '    return 2 * (w - 3)      # slope',
      '',
      'w, lr = -1.0, 0.25',
      'for step in range(5):',
      '    g = grad(w)',
      '    w = w - lr * g          # downhill',
      'print(w)                    # 2.875'
    ].join('\n'),
    html: svg(
      '<path class="aia-axis" d="M 56 340 L 488 340 M 56 340 L 56 72"/>' +
      '<path id="curve" class="aia-curve blue aia-off" d="' + gCurve + '"/>' +
      pth('tan', gTan(-1), 'aia-tan aia-off') +
      pth('gstep', seg(gx(-1), 374, gx(-1) + 1, 374), 'aia-stepbar amber aia-off', true) +
      wire('arc1', 'M 120 150 Q 270 40 420 150', { cls: 'aia-arc red' }) +
      wire('arc2', 'M 420 196 Q 270 150 120 196', { cls: 'aia-arc red' })
    ) +
      I('ax-w', 494, 331, 'w', { cls: 'label' }) +
      I('ax-l', 40, 50, 'loss', { cls: 'label' }) +
      [-1, 1, 3, 5, 7].map(function (w) { return I('tk' + (w + 1), gx(w) - 12, 347, gNum(w), { w: 24, cls: 'aia-tick' }); }).join('') +
      I('minl', gx(3) - 40, 290, 'minimum', { w: 80, cls: 'aia-tick hidden' }) +
      GW.slice(0, 5).map(function (w, k) { return dot('tr' + k, gx(w), gy(gLoss(w)), 9, 'aia-trail amber hidden'); }).join('') +
      dot('ghostA', gBall(-1).x, gBall(-1).y, 22, 'aia-ball red hidden') +
      dot('ghostB', gBall(7).x, gBall(7).y, 22, 'aia-ball red hidden') +
      I('ball', gBall(-1).x - 11, gBall(-1).y - 11, '', { w: 22, h: 22, cls: 'aia-dot aia-ball blue hidden' }) +
      I('gpanel', 528, 70, '<div class="hd">lr = 0.25</div>' +
        '<div class="field"><i>step</i><b id="g-k">0</b></div>' +
        '<div class="field"><i>w</i><b id="g-w">−1</b></div>' +
        '<div class="field"><i>grad(w)</i><b id="g-g">?</b></div>' +
        '<div class="field"><i>loss(w)</i><b id="g-l">16</b></div>', { w: 230, cls: 'card blue hidden' }) +
      I('gbad', 528, 262, '<div class="hd">lr = 1.0 — too big</div>' +
        '<div class="field"><i>w</i><b>−1 → 7 → −1 …</b></div>' +
        '<div class="field"><i>loss</i><b>16 → 16 → 16</b></div>', { w: 230, cls: 'card red hidden' }) +
      moral(398, 'Gradient descent: repeat w -= lr × gradient until the slope is ~0'),
    steps: [
      { line: [0, 1], say: 'A loss curve: <code>loss(w) = (w − 3)²</code> is lowest at <b>w = 3</b>.', run: function (a) {
        on(a, 'curve'); a.show('minl');
      }, wait: 2200 },
      { line: 6, say: 'Start from a poor guess: <b>w = −1</b>, where the loss is 16.', run: function (a) {
        a.show('ball gpanel'); a.hide('minl');
      }, wait: 2100 },
      { line: [3, 4, 8], say: 'The gradient is the <b>slope</b> here: <code>grad(−1) = −8</code>, so downhill is to the right.', run: function (a) {
        on(a, 'tan'); a.set('g-g', '−8');
      }, wait: 2500 },
      { line: 9, say: 'Step against the slope: w = −1 − 0.25 × (−8) = <b>1</b>. Loss drops to 4.', run: function (a) {
        on(a, 'gstep'); gState(a, 1);
      }, wait: 2500 },
      { line: [8, 9], say: 'Slope is −4 now, so the step is half as big: w = <b>2</b>, loss 1.', run: function (a) {
        gState(a, 2);
      }, wait: 2400 },
      { line: [7, 8, 9], say: 'Flatter slope, smaller steps: 2.5 → 2.75 → <b>2.875</b>.', run: function (a) {
        gState(a, 3);
        a.later(900, function () { gState(a, 4); });
        a.later(1800, function () { gState(a, 5); });
      }, wait: 3300 },
      { line: 10, say: 'After 5 steps w = 2.875 and loss ≈ 0.016 — converging on the minimum at 3.', run: function (a) {
        tone(a, 'ball', 'green'); a.add('ball', 'glow'); off(a, 'gstep'); a.show('minl');
      }, wait: 2600 },
      { line: 6, say: 'Too big a step overshoots: with <code>lr = 1.0</code>, w bounces −1 → 7 → −1 forever.', run: function (a) {
        a.hide('tr0 tr1 tr2 tr3 tr4 minl'); off(a, 'tan'); a.add('ball', 'dim'); a.rm('ball', 'glow');
        a.show('ghostA gbad');
        a.later(500, function () { a.draw('arc1'); a.show('ghostB'); });
        a.later(1300, function () { a.draw('arc2'); });
      }, wait: 3400 },
      { say: 'Pick <code>lr</code> small enough to settle, large enough to get there quickly.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Linear Regression ======================= */
  var RX = [1, 2, 3, 4, 5, 6], RY = [3, 2, 4, 5, 5, 8];
  var rx = function (x) { return 80 + x * 55; };
  var ry = function (y) { return 350 - y * 30; };
  /* real gradient-descent states (lr = 0.01) after k updates, from the code on the right */
  var RF = [
    { k: 0, w: 0, b: 0, ws: '0.00', bs: '0.00', mse: 23.8333, ms: '23.83' },
    { k: 1, w: 0.3733, b: 0.0900, ws: '0.37', bs: '0.09', mse: 11.4428, ms: '11.44' },
    { k: 2, w: 0.6271, b: 0.1521, ws: '0.63', bs: '0.15', mse: 5.7076, ms: '5.71' },
    { k: 5, w: 0.9962, b: 0.2466, ws: '1.00', bs: '0.25', mse: 1.2545, ms: '1.25' },
    { k: 100, w: 1.1178, b: 0.4958, ws: '1.12', bs: '0.50', mse: 0.7156, ms: '0.72' },
    { k: 2000, w: 1.0001, b: 0.9995, ws: '1.00', bs: '1.00', mse: 0.6667, ms: '0.67' }
  ];
  var rLine = function (f) { return seg(rx(0), ry(f.b), rx(7), ry(f.w * 7 + f.b)); };
  var rRes = function (f, i) { return seg(rx(RX[i]), ry(RY[i]), rx(RX[i]), ry(f.w * RX[i] + f.b)); };
  var rState = function (a, j) {
    var f = RF[j];
    setD(a, 'rline', rLine(f));
    RX.forEach(function (_, i) { setD(a, 'res' + i, rRes(f, i)); });
    a.set('r-k', String(f.k)); a.set('r-w', f.ws); a.set('r-b', f.bs); a.set('r-m', f.ms);
    a.css('r-bar', 'width', Math.max(2, f.mse / 23.8333 * 100).toFixed(1) + '%');
  };
  S.push({
    id: 'linear-regression', title: 'Linear Regression', pillar: 'Supervised learning', file: 'regression.py',
    tag: 'Fit a straight line <code>y = w·x + b</code> by shrinking the squared gaps between line and data.',
    code: [
      'import numpy as np',
      '',
      'x = np.array([1, 2, 3, 4, 5, 6])',
      'y = np.array([3, 2, 4, 5, 5, 8])',
      'w, b, lr = 0.0, 0.0, 0.01',
      '',
      'for epoch in range(2000):',
      '    pred = w * x + b',
      '    err = pred - y          # residuals',
      '    mse = (err ** 2).mean()',
      '    w -= lr * 2 * (err * x).mean()',
      '    b -= lr * 2 * err.mean()',
      '',
      'print(w, b)   # ~1.0  ~1.0'
    ].join('\n'),
    html: svg(
      '<path class="aia-axis" d="M 66 350 L 480 350 M 80 362 L 80 72"/>' +
      RX.map(function (_, i) { return pth('res' + i, rRes(RF[0], i), 'aia-res aia-off'); }).join('') +
      pth('rline', rLine(RF[0]), 'aia-rline purple aia-off')
    ) +
      I('ax-x', 486, 341, 'x', { cls: 'label' }) +
      I('ax-y', 74, 50, 'y', { cls: 'label' }) +
      range(7).map(function (x) { return I('tx' + x, rx(x) - 12, 357, String(x), { w: 24, cls: 'aia-tick' }); }).join('') +
      [2, 4, 6, 8].map(function (y) { return I('ty' + y, 52, ry(y) - 7, String(y), { w: 20, cls: 'aia-tick' }); }).join('') +
      RX.map(function (x, i) { return dot('pt' + i, rx(x), ry(RY[i]), 16, 'blue hidden'); }).join('') +
      I('rpanel', 528, 70, '<div class="hd">y = w·x + b</div>' +
        '<div class="field"><i>updates</i><b id="r-k">0</b></div>' +
        '<div class="field"><i>w</i><b id="r-w">0.00</b></div>' +
        '<div class="field"><i>b</i><b id="r-b">0.00</b></div>' +
        '<div class="field"><i>MSE</i><b id="r-m">?</b></div>' +
        '<div class="aia-meter red"><i id="r-bar"></i></div>', { w: 230, cls: 'card purple hidden' }) +
      moral(398, 'Linear regression: tune w and b to minimise the mean squared error'),
    steps: [
      { line: [2, 3], say: 'Six data points. Goal: the line <code>w·x + b</code> that fits them best.', run: function (a) {
        a.show(ids(range(6), 'pt'));
      }, wait: 2100 },
      { line: [4, 7], say: 'Start with <b>w = 0, b = 0</b>: a flat line along the axis — clearly wrong.', run: function (a) {
        on(a, 'rline'); a.show('rpanel');
      }, wait: 2200 },
      { line: [8, 9], say: 'Residuals are the vertical gaps. <b>MSE</b> = mean of their squares = <b>23.83</b>.', run: function (a) {
        on(a, ids(range(6), 'res')); a.set('r-m', '23.83');
      }, wait: 2600 },
      { line: [10, 11], say: 'One gradient step nudges <b>w</b> and <b>b</b> downhill: MSE 23.83 → 11.44.', run: function (a) {
        rState(a, 1);
      }, wait: 2500 },
      { line: [6, 7, 8, 9, 10, 11], say: 'More steps swing the line up toward the points: MSE falls to <b>1.25</b>.', run: function (a) {
        rState(a, 2);
        a.later(1000, function () { rState(a, 3); });
      }, wait: 2900 },
      { line: [6, 10, 11], say: 'Now the slow part: mostly <b>b</b> creeps up. After 100 updates, MSE 0.72.', run: function (a) {
        rState(a, 4);
      }, wait: 2500 },
      { line: 13, say: 'After 2000 updates: <b>y = 1.00·x + 1.00</b>, MSE 0.67 — the best line possible.', run: function (a) {
        rState(a, 5); tone(a, 'rpanel', 'green');
      }, wait: 2800 },
      { say: 'The leftover gaps are noise no straight line can remove.', run: function (a) { a.show('moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 3. k-Nearest Neighbours ======================= */
  var KB = [[1.5, 5.5], [2.5, 6.5], [3, 4.5], [4.2, 5.2], [2, 3.5], [1, 6.8]];
  var KA = [[7, 2.2], [7.5, 1.4], [8.4, 3], [6.5, 4.8], [8.6, 1.2], [7.6, 5.6]];
  var KQ = [5, 4];
  var kx = function (x) { return 60 + x * 40; };
  var ky = function (y) { return 360 - y * 40; };
  var KN = KB.map(function (p) { return { p: p, l: 'blue' }; }).concat(KA.map(function (p) { return { p: p, l: 'amber' }; }));
  KN.forEach(function (n, i) { n.i = i; n.d = Math.hypot(n.p[0] - KQ[0], n.p[1] - KQ[1]); });
  var KS = KN.slice().sort(function (p, q) { return p.d - q.d; });
  var KR = (KS[2].d + KS[3].d) / 2 * 40;
  var kNear = KS.slice(0, 3).map(function (n) { return n.i; });
  S.push({
    id: 'knn', title: 'k-Nearest Neighbors', pillar: 'Supervised learning', file: 'knn.py',
    tag: 'Classify a new point by asking its <b>k</b> closest labelled neighbours to vote.',
    code: [
      'from collections import Counter',
      'import math',
      '',
      'def knn(points, query, k=3):',
      '    dists = []',
      '    for (x, y), label in points:',
      '        d = math.dist((x, y), query)',
      '        dists.append((d, label))',
      '    dists.sort()          # nearest first',
      '    nearest = dists[:k]',
      '    votes = Counter(l for _, l in nearest)',
      '    return votes.most_common(1)[0][0]',
      '',
      "knn(points, (5, 4))       # -> 'blue'"
    ].join('\n'),
    html: svg(
      '<path class="aia-axis" d="M 46 360 L 470 360 M 46 360 L 46 60"/>' +
      '<circle id="ring" class="aia-ring aia-off" cx="' + kx(KQ[0]) + '" cy="' + ky(KQ[1]) + '" r="' + f1(KR) + '"/>' +
      KN.map(function (n) {
        return wire('dl' + n.i, seg(kx(KQ[0]), ky(KQ[1]), kx(n.p[0]), ky(n.p[1])), { cls: 'aia-dl', marker: 'none' });
      }).join('')
    ) +
      KN.map(function (n) { return dot('kp' + n.i, kx(n.p[0]), ky(n.p[1]), 16, n.l + ' hidden'); }).join('') +
      dot('kq', kx(KQ[0]), ky(KQ[1]), 26, 'aia-q-pt gray hidden', '?') +
      I('kleg', 60, 372, '<span class="chip blue">blue</span> <span class="chip amber">amber</span> <span class="chip gray">new</span>', {}) +
      I('klist', 500, 64, '<div class="hd">sorted by distance</div>' +
        KS.slice(0, 5).map(function (n, r) {
          return '<div class="aia-lrow" id="kr' + r + '"><span class="aia-sw ' + n.l + '"></span><b>' + n.d.toFixed(2) + '</b><i>' + n.l + '</i></div>';
        }).join('') + '<div class="aia-more">… 7 more</div>', { w: 260, cls: 'card hidden' }) +
      I('kvote', 500, 300, '<div class="hd">k = 3 votes</div><div class="aia-votes">' +
        '<span class="chip blue">blue <b>2</b></span><span class="chip amber">amber <b>1</b></span></div>', { w: 260, cls: 'card purple hidden' }) +
      moral(398, 'k-NN: no training — a point takes the majority label of its k nearest neighbours'),
    steps: [
      { line: [0, 3], say: 'Labelled data: two classes, <b>blue</b> and <b>amber</b>.', run: function (a) {
        a.show(ids(range(12), 'kp') + ' kleg');
      }, wait: 2100 },
      { line: 13, say: 'A new, unlabelled point arrives at (5, 4). Which class is it?', run: function (a) {
        a.show('kq'); a.flash('kq');
      }, wait: 2100 },
      { line: [5, 6, 7], say: 'Measure the distance from it to <b>every</b> labelled point.', run: function (a) {
        KN.forEach(function (n, k) { a.later(k * 90, function () { a.draw('dl' + n.i); }); });
      }, wait: 2400 },
      { line: 8, say: 'Sort the distances: the closest is <b>1.44</b> away.', run: function (a) {
        a.show('klist');
      }, wait: 2300 },
      { line: 9, say: 'Keep only the <b>k = 3</b> nearest; ignore everything else.', run: function (a) {
        on(a, 'ring');
        KN.forEach(function (n) {
          if (kNear.indexOf(n.i) < 0) { a.add('dl' + n.i, 'aia-faint'); a.add('kp' + n.i, 'dim'); }
          else { a.add('dl' + n.i, 'aia-near'); a.add('kp' + n.i, 'glow'); }
        });
        a.add('kr0 kr1 kr2', 'aia-pick'); a.add('kr3 kr4', 'dim');
      }, wait: 2500 },
      { line: 10, say: 'The 3 neighbours vote: <b>blue 2</b>, amber 1.', run: function (a) {
        a.show('kvote');
      }, wait: 2300 },
      { line: 11, say: 'Majority wins: the new point is classified <b>blue</b>.', run: function (a) {
        tone(a, 'kq', 'blue'); a.text('kq', ''); a.add('kq', 'glow'); a.flash('kq');
      }, wait: 2600 },
      { say: 'Bigger k smooths out noise; here k = 1, 3 and 5 all say <b>blue</b>.', run: function (a) {
        a.show('moral'); a.hide('kleg');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. k-Means Clustering ======================= */
  var MP = [[1.5, 6], [2.2, 7], [1, 7.4], [2.6, 6.2], [1.8, 5.2], [3, 7.3],
    [6.5, 6.8], [7.4, 7.5], [7.8, 6.4], [6.8, 5.8], [8.4, 7.2],
    [4.6, 2], [5.4, 1.2], [6, 2.4], [4.8, 0.9], [5.8, 3.2], [4.2, 3]];
  var MC0 = [[1, 4], [4.4, 6.6], [7.6, 2]];
  var MT = ['blue', 'amber', 'purple'];
  var mx = function (x) { return 60 + x * 50; };
  var my = function (y) { return 370 - y * 40; };
  /* run real k-means once, recording each iteration: centroids C, labels L, moved count, new means N */
  var MIT = (function () {
    var C = MC0, prev = null, out = [];
    for (var it = 0; it < 10; it++) {
      var L = MP.map(function (p) {
        var best = 0, bd = Infinity;
        C.forEach(function (c, j) { var d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd) { bd = d; best = j; } });
        return best;
      });
      var moved = prev ? L.filter(function (l, i) { return l !== prev[i]; }).length : MP.length;
      var N = C.map(function (c, j) {
        var m = MP.filter(function (_, i) { return L[i] === j; });
        return [m.reduce(function (s, p) { return s + p[0]; }, 0) / m.length, m.reduce(function (s, p) { return s + p[1]; }, 0) / m.length];
      });
      var same = N.every(function (c, j) { return Math.abs(c[0] - C[j][0]) + Math.abs(c[1] - C[j][1]) < 1e-9; });
      out.push({ C: C, L: L, moved: moved, prev: prev, N: N, same: same });
      if (same) break;
      prev = L; C = N;
    }
    return out;
  })();
  var mCent = function (a, C) { C.forEach(function (c, j) { place(a, 'cen' + j, mx(c[0]), my(c[1]), 30); }); };
  var mTrail = function (it, j) {
    var s = MIT[it].C[j], d = MIT[it].N[j];
    var x1 = mx(s[0]), y1 = my(s[1]), x2 = mx(d[0]), y2 = my(d[1]);
    var len = Math.hypot(x2 - x1, y2 - y1), k = Math.max(0, (len - 16) / len);
    return seg(x1, y1, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k);
  };
  var mAssign = function (it, line, say) {
    return { line: line, say: say, wait: 2700, run: function (a) {
      var r = MIT[it];
      a.rm(ids(range(MP.length), 'mp'), 'glow');
      r.L.forEach(function (l, i) {
        a.later(i * 60, function () {
          tone(a, 'mp' + i, MT[l]);
          if (r.prev && r.prev[i] !== l) { a.add('mp' + i, 'glow'); a.flash('mp' + i); }
        });
      });
      a.set('m-it', String(it + 1)); a.set('m-ph', 'assign'); a.set('m-mv', r.prev ? String(r.moved) : 'all');
    } };
  };
  var mUpdate = function (it, say) {
    return { line: [10, 11, 12, 15], say: say, wait: 2600, run: function (a) {
      a.rm(ids(range(MP.length), 'mp'), 'glow');
      mCent(a, MIT[it].N);
      range(3).forEach(function (j) { a.draw('tr' + it + '-' + j); });
      a.set('m-ph', 'update');
    } };
  };
  var mLast = MIT.length - 1;
  var mSteps = [
    { line: [2, 3], say: 'Unlabelled points — no classes given. Find <b>k = 3</b> groups.', run: function (a) {
      a.show(ids(range(MP.length), 'mp'));
    }, wait: 2100 },
    { line: 17, say: 'Drop <b>3 centroids</b> (✕) at random positions.', run: function (a) {
      a.show('cen0 cen1 cen2 mpanel');
    }, wait: 2100 },
    mAssign(0, [7, 8, 9], 'Each point takes the colour of its <b>nearest</b> centroid.'),
    mUpdate(0, 'Move every centroid to the <b>mean</b> of its points.')
  ];
  for (var mi = 1; mi < MIT.length; mi++) {
    if (mi < mLast) {
      mSteps.push(mAssign(mi, [7, 8, 9], 'Re-assign: <b>' + MIT[mi].moved + ' points</b> are now closer to a different centroid.'));
      mSteps.push(mUpdate(mi, 'Move the centroids to the new means again.'));
    } else {
      var lastStep = mAssign(mi, [9, 13, 14], 'Re-assign: <b>0 points</b> change, so the means stay put — stop.');
      var baseRun = lastStep.run;
      lastStep.run = function (a) { baseRun(a); a.set('m-ph', 'converged'); tone(a, 'mpanel', 'green'); };
      mSteps.push(lastStep);
    }
  }
  mSteps.push({ line: 16, say: 'No labels needed — but a different random start can end differently.', run: function (a) {
    a.show('moral');
  }, wait: 3600 });
  S.push({
    id: 'k-means', title: 'k-Means Clustering', pillar: 'Unsupervised learning', file: 'kmeans.py',
    tag: 'Group unlabelled points: assign each to the nearest centroid, then move each centroid to its group’s mean.',
    code: [
      'import numpy as np',
      '',
      'def kmeans(X, C, max_iter=10):',
      '    # X: (n, 2) points, C: (k, 2) guesses',
      '    for it in range(max_iter):',
      '        # distance of every point to',
      '        # every centroid, shape (n, k)',
      '        diff = X[:, None] - C',
      '        d = np.linalg.norm(diff, axis=2)',
      '        labels = d.argmin(axis=1)  # assign',
      '        new_C = np.array([',
      '            X[labels == j].mean(axis=0)',
      '            for j in range(len(C))])',
      '        if np.allclose(new_C, C):',
      '            break                  # stable',
      '        C = new_C                  # update',
      '    return labels, C',
      'labels, C = kmeans(X, C)'
    ].join('\n'),
    html: svg(
      '<path class="aia-axis" d="M 46 376 L 530 376 M 46 376 L 46 52"/>' +
      MIT.slice(0, mLast).map(function (_, it) {
        return range(3).map(function (j) { return wire('tr' + it + '-' + j, mTrail(it, j), { cls: 'aia-ktrail ' + MT[j] }); }).join('');
      }).join('')
    ) +
      MP.map(function (p, i) { return dot('mp' + i, mx(p[0]), my(p[1]), 16, 'gray hidden'); }).join('') +
      MC0.map(function (c, j) { return I('cen' + j, mx(c[0]) - 15, my(c[1]) - 15, '', { w: 30, h: 30, cls: 'aia-cent ' + MT[j] + ' hidden' }); }).join('') +
      I('mpanel', 560, 80, '<div class="hd">k-means, k = 3</div>' +
        '<div class="field"><i>iteration</i><b id="m-it">0</b></div>' +
        '<div class="field"><i>phase</i><b id="m-ph">init</b></div>' +
        '<div class="field"><i>points moved</i><b id="m-mv">—</b></div>', { w: 210, cls: 'card blue hidden' }) +
      moral(398, 'k-means: assign to the nearest centroid, move centroids to the mean, repeat'),
    steps: mSteps
  });

  /* ======================= 5. Decision Tree ======================= */
  /* node centres */
  var TN = {
    out: [400, 63], hum: [250, 183], ovc: [400, 183], wnd: [550, 183],
    hHi: [180, 303], hNo: [310, 303], wSt: [490, 303], wWk: [620, 303]
  };
  var tq = function (id, label, w) { var c = TN[id]; return I('t-' + id, c[0] - w / 2, c[1] - 23, label, { w: w, h: 46, cls: 'aia-q blue' }); };
  var tl = function (id, ans) { var c = TN[id]; return I('t-' + id, c[0] - 40, c[1] - 20, ans, { w: 80, h: 40, cls: 'aia-leaf ' + (ans === 'Yes' ? 'green' : 'red') }); };
  var te = function (id, p, q) {
    var s = TN[p], d = TN[q], dTop = /^(ovc|hHi|hNo|wSt|wWk)$/.test(q) ? 20 : 23;
    return wire('te-' + id, seg(s[0], s[1] + 23, d[0], d[1] - dTop), { cls: 'aia-edge', marker: 'none' });
  };
  var tlab = function (id, txt, x, y, w) { return I('tl-' + id, x - w / 2, y - 10, txt, { w: w, cls: 'aia-elab' }); };
  var feat = function (id, name, rows) {
    return '<div class="aia-fh" id="' + id + '-h">' + name + '</div>' + rows.map(function (r) {
      return '<div class="aia-frow" id="' + id + '-' + r[0] + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
    }).join('');
  };
  var CW = 116, CH = 84;
  /* card beside a node: left of it for sample A, right of it for sample B */
  var cardAt = function (a, id, node, side, halfW) {
    var c = TN[node], x = side < 0 ? c[0] - halfW - 10 - CW : c[0] + halfW + 10;
    a.move(id, x, c[1] - CH / 2);
  };
  var tAsk = function (a, card, row, node) {
    a.rm('fa-Outlook fa-Humidity fa-Wind fb-Outlook fb-Humidity fb-Wind', 'aia-ask');
    a.add(card + '-' + row, 'aia-ask');
    a.rm('t-out t-hum t-wnd', 'glow'); tone(a, 't-out t-hum t-wnd', 'blue');
    tone(a, 't-' + node, 'amber'); a.add('t-' + node, 'glow');
  };
  S.push({
    id: 'decision-tree', title: 'Decision Tree', pillar: 'Supervised learning', file: 'tree.py',
    tag: 'Predict by answering a chain of yes/no questions, from the root down to a leaf.',
    code: [
      'tree = {"Outlook": {',
      '    "Sunny": {"Humidity": {',
      '        "High": "No", "Normal": "Yes"}},',
      '    "Overcast": "Yes",',
      '    "Rain": {"Wind": {',
      '        "Strong": "No", "Weak": "Yes"}},',
      '}}',
      '',
      'def predict(node, sample):',
      '    while isinstance(node, dict):',
      '        feature = next(iter(node))  # ask',
      '        value = sample[feature]',
      '        node = node[feature][value]',
      '    return node                     # leaf',
      '',
      'a = {"Outlook": "Sunny",',
      '     "Humidity": "High", "Wind": "Weak"}',
      "predict(tree, a)    # -> 'No'"
    ].join('\n'),
    html: svg(
      te('sun', 'out', 'hum') + te('ovc', 'out', 'ovc') + te('rain', 'out', 'wnd') +
      te('hi', 'hum', 'hHi') + te('no', 'hum', 'hNo') + te('st', 'wnd', 'wSt') + te('wk', 'wnd', 'wWk')
    ) +
      tlab('sun', 'Sunny', 318, 123, 56) + tlab('ovc', 'Overcast', 400, 123, 76) + tlab('rain', 'Rain', 482, 123, 48) +
      tlab('hi', 'High', 207, 243, 46) + tlab('no', 'Normal', 288, 243, 60) +
      tlab('st', 'Strong', 512, 243, 58) + tlab('wk', 'Weak', 592, 243, 48) +
      tq('out', 'Outlook?', 130) + tq('hum', 'Humidity?', 130) + tl('ovc', 'Yes') + tq('wnd', 'Wind?', 130) +
      tl('hHi', 'No') + tl('hNo', 'Yes') + tl('wSt', 'No') + tl('wWk', 'Yes') +
      I('play', 40, 40, 'Play tennis?', { cls: 'badge purple hidden' }) +
      I('fa', TN.out[0] - 65 - 10 - CW, TN.out[1] - CH / 2,
        feat('fa', 'sample A', [['Outlook', 'Sunny'], ['Humidity', 'High'], ['Wind', 'Weak']]), { w: CW, h: CH, cls: 'aia-feat blue hidden' }) +
      I('fb', TN.out[0] + 65 + 10, TN.out[1] - CH / 2,
        feat('fb', 'sample B', [['Outlook', 'Rain'], ['Humidity', 'High'], ['Wind', 'Weak']]), { w: CW, h: CH, cls: 'aia-feat blue hidden' }) +
      moral(398, 'A decision tree is a chain of if / else questions learned from data'),
    steps: [
      { line: [0, 1, 2, 3, 4, 5, 6], say: 'A trained tree: each node asks about one feature; each leaf holds an answer.', run: function (a) {
        a.add('te-sun te-ovc te-rain te-hi te-no te-st te-wk', 'drawn'); a.show('play');
      }, wait: 2300 },
      { line: [15, 16], say: 'Sample <b>A</b>: Sunny, High humidity, Weak wind. Start at the <b>root</b>.', run: function (a) {
        a.spawn('fa', 't-out');
      }, wait: 2200 },
      { line: [9, 10, 11, 12], say: '<b>Outlook?</b> A says Sunny — follow the Sunny branch.', run: function (a) {
        tAsk(a, 'fa', 'Outlook', 'out');
        a.later(600, function () { a.add('te-sun', 'aia-lit'); a.add('tl-sun', 'aia-lit'); });
        a.later(1100, function () { cardAt(a, 'fa', 'hum', -1, 65); tAsk(a, 'fa', 'Humidity', 'hum'); });
      }, wait: 2600 },
      { line: [10, 11, 12], say: '<b>Humidity?</b> A says High — follow the High branch.', run: function (a) {
        a.add('te-hi tl-hi', 'aia-lit');
        a.later(600, function () { cardAt(a, 'fa', 'hHi', -1, 40); a.rm('fa-Humidity', 'aia-ask'); a.rm('t-hum', 'glow'); tone(a, 't-hum', 'blue'); });
      }, wait: 2300 },
      { line: [13, 17], say: 'A leaf is reached: <code>predict</code> returns <b>No</b> — no tennis today.', run: function (a) {
        a.add('t-hHi', 'glow'); tone(a, 'fa', 'red'); a.set('fa-h', 'A → <b>No</b>');
      }, wait: 2500 },
      { line: [9, 10, 11, 12], say: 'Sample <b>B</b>: Rain, High, Weak. <b>Outlook?</b> Rain — take the right branch.', run: function (a) {
        a.add('fa', 'dim'); a.rm('t-hHi', 'glow');
        a.rm('te-sun te-hi tl-sun tl-hi', 'aia-lit');
        a.spawn('fb', 't-out');
        tAsk(a, 'fb', 'Outlook', 'out');
        a.later(700, function () { a.add('te-rain tl-rain', 'aia-lit'); });
        a.later(1200, function () { cardAt(a, 'fb', 'wnd', 1, 65); tAsk(a, 'fb', 'Wind', 'wnd'); });
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: '<b>Wind?</b> Weak → leaf <b>Yes</b>. Humidity was never even asked on this path.', run: function (a) {
        a.add('te-wk tl-wk', 'aia-lit');
        a.later(600, function () {
          cardAt(a, 'fb', 'wWk', 1, 40); a.rm('fb-Wind', 'aia-ask'); a.rm('t-wnd', 'glow'); tone(a, 't-wnd', 'blue');
          a.add('t-wWk', 'glow'); tone(a, 'fb', 'green'); a.set('fb-h', 'B → <b>Yes</b>');
        });
      }, wait: 2800 },
      { say: 'Training picks the best-splitting questions; predicting just walks down.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.AI_SCENES = S.concat(window.AI_SCENES || []);
})();
