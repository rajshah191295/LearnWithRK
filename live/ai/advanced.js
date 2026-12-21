/* AI & Machine Learning track — ADVANCED lessons: gradient boosting, regularization &
 * dropout, diffusion models. Appended by the engine after the core lessons.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage comes from fixed data (no runtime randomness), so a fast-forward
 * (a.instant) lands on exactly the same picture as live playback. SVG shapes are shown/
 * hidden with `xai-off` and moved by setting their CSS `d`, which transitions smoothly. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var neg = function (s) { return String(s).replace('-', '−'); };
  var fx = function (v, d) { return neg((Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d)); };
  var sg = function (v, d) { return (v >= 0 ? '+' : '') + fx(v, d); };

  var pth = function (id, d, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var on = function (a, list) { a.rm(list, 'xai-off'); };
  var off = function (a, list) { a.add(list, 'xai-off'); };
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'xai-dot ' + cls }); };
  var poly = function (pts) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' ');
  };

  var S = [];

  /* ======================= 1. Gradient Boosting ======================= */
  /* stumps (max_depth=1) fitted to residuals, lr = 0.5 — values from the code on the right */
  var GY = [1, 2, 4, 6, 7, 10];
  var GLR = 0.5;
  var GT = [ /* best split (x <= th) and the leaf means of the residuals */
    { th: 3.5, L: -8 / 3, R: 8 / 3 },
    { th: 5.5, L: -0.7333333, R: 3.6666667 },
    { th: 2.5, L: -1.8, R: 0.9 }
  ];
  var GP = [[5, 5, 5, 5, 5, 5]];
  GT.forEach(function (t, m) {
    GP.push(GP[m].map(function (p, i) { return p + GLR * ((i + 1) <= t.th ? t.L : t.R); }));
  });
  var gMSE = GP.map(function (p) { return p.reduce(function (s, v, i) { return s + (GY[i] - v) * (GY[i] - v); }, 0) / 6; });
  var gRes = GP.map(function (p) { return p.map(function (v, i) { return GY[i] - v; }); });
  var gStump = GT.map(function (t) { return range(6).map(function (i) { return (i + 1) <= t.th ? t.L : t.R; }); });
  var gpx = function (x) { return 60 + (x - 0.5) * 62; };
  var gpy = function (v) { return 280 - 21 * v; };
  var GB = 345, GK = 7; /* residual chart baseline + px per unit */
  var gStep = function (vals, fy) {
    var d = 'M 60 ' + f1(fy(vals[0]));
    vals.forEach(function (v, i) {
      var xr = 60 + 62 * (i + 1);
      d += ' L ' + xr + ' ' + f1(fy(v));
      if (i < 5) d += ' L ' + xr + ' ' + f1(fy(vals[i + 1]));
    });
    return d;
  };
  var gResSeg = function (m, i) { var x = gpx(i + 1); return 'M ' + x + ' ' + f1(gpy(GY[i])) + ' L ' + x + ' ' + f1(gpy(GP[m][i])); };
  var gBar = function (r, i) {
    var x = gpx(i + 1), t = f1(GB - GK * r);
    return 'M ' + (x - 13) + ' ' + GB + ' L ' + (x + 13) + ' ' + GB + ' L ' + (x + 13) + ' ' + t + ' L ' + (x - 13) + ' ' + t + ' Z';
  };
  var gState = function (a, m) {
    setD(a, 'gb-pred', gStep(GP[m], gpy));
    range(6).forEach(function (i) { setD(a, 'gb-r' + i, gResSeg(m, i)); setD(a, 'gb-b' + i, gBar(gRes[m][i], i)); });
    a.set('gb-m', fx(gMSE[m], 2));
    a.move('gb-fl', 446, f1(gpy(GP[m][5]) - 9));
    a.css('gb-bar', 'width', Math.max(2, gMSE[m] / gMSE[0] * 100).toFixed(1) + '%');
  };
  var gFit = function (a, m) {
    setD(a, 'gb-stump', gStep(gStump[m], function (v) { return GB - GK * v; }));
    on(a, 'gb-stump');
    a.show('gb-t' + m);
    a.add('gb-t' + m, 'xai-hot');
    if (m > 0) a.rm('gb-t' + (m - 1), 'xai-hot');
  };
  var gTreeTxt = function (t) { return 'x≤' + t.th + ' ? ' + fx(t.L, 2) + ' : ' + sg(t.R, 2); };

  S.push({
    id: 'gradient-boosting', title: 'Gradient Boosting', pillar: 'Ensembles', file: 'boosting.py',
    tag: 'Each small tree fits the <b>residuals</b> of the ensemble so far, and is added with a small learning rate.',
    code: [
      'import numpy as np',
      'from sklearn.tree import (',
      '    DecisionTreeRegressor as Tree)',
      '',
      'X = np.arange(1, 7).reshape(-1, 1)',
      'y = np.array([1, 2, 4, 6, 7, 10.])',
      'lr = 0.5                    # shrinkage',
      '',
      'pred = np.full(6, y.mean())  # F0 = 5.0',
      'for m in range(3):',
      '    r = y - pred            # residuals',
      '    t = Tree(max_depth=1)   # a stump',
      '    t.fit(X, r)             # fit the errors',
      '    pred += lr * t.predict(X)',
      '',
      'mse = ((y - pred) ** 2).mean()  # 0.77'
    ].join('\n'),
    html: svg(
      '<path class="xai-axis" d="M 60 280 L 440 280 M 60 288 L 60 62"/>' +
      '<path id="gb-base" class="xai-axis xai-thin xai-off" d="M 60 345 L 440 345"/>' +
      range(6).map(function (i) { return pth('gb-b' + i, gBar(gRes[0][i], i), 'xai-bar red xai-off'); }).join('') +
      pth('gb-stump', gStep(gStump[0], function (v) { return GB - GK * v; }), 'xai-stump amber xai-off') +
      range(6).map(function (i) { return pth('gb-r' + i, gResSeg(0, i), 'xai-resid red xai-off'); }).join('') +
      pth('gb-pred', gStep(GP[0], gpy), 'xai-curve purple xai-off')
    ) +
      I('gb-ay', 68, 52, 'y', { cls: 'label' }) +
      [0, 5, 10].map(function (v) { return I('gb-ty' + v, 34, gpy(v) - 7, String(v), { w: 20, cls: 'xai-tick' }); }).join('') +
      range(6).map(function (i) { return I('gb-tx' + i, gpx(i + 1) - 10, 286, String(i + 1), { w: 20, cls: 'xai-tick' }); }).join('') +
      I('gb-rl', 448, 337, 'residuals', { cls: 'label hidden' }) +
      I('gb-fl', 446, 166, 'F(x)', { cls: 'xai-flab purple hidden' }) +
      GY.map(function (v, i) { return dot('gb-p' + i, gpx(i + 1), gpy(v), 15, 'blue hidden'); }).join('') +
      I('gb-ens', 500, 60, '<div class="hd">F = F₀ + 0.5 · Σ treeₘ</div>' +
        '<div class="field" id="gb-f0"><i>F₀ = mean(y)</i><b>5.00</b></div>' +
        GT.map(function (t, m) {
          return '<div class="field xai-tree hidden" id="gb-t' + m + '"><i>tree ' + (m + 1) + '</i><b>' + gTreeTxt(t) + '</b></div>';
        }).join(''), { w: 270, cls: 'card purple hidden' }) +
      I('gb-mc', 500, 246, '<div class="hd">train MSE</div>' +
        '<div class="field"><i>after this step</i><b id="gb-m">9.33</b></div>' +
        '<div class="xai-meter"><span id="gb-bar" style="width:100%"></span></div>', { w: 270, cls: 'card red hidden' }) +
      moral(392, 'Boosting: many weak trees, each correcting the last — added in small steps'),
    steps: [
      { line: [4, 5], say: 'Six training points: predict <b>y</b> from <b>x</b>.', run: function (a) {
        a.show('gb-p0 gb-p1 gb-p2 gb-p3 gb-p4 gb-p5');
      }, wait: 2000 },
      { line: 8, say: 'Start with a constant: the mean, <b>F₀ = 5.0</b>. Training MSE is 9.33.', run: function (a) {
        on(a, 'gb-pred'); a.show('gb-fl gb-ens gb-mc');
      }, wait: 2400 },
      { line: 10, say: 'Residuals <code>r = y − F₀</code> = −4, −3, −1, 1, 2, 5: what the model still gets wrong.', run: function (a) {
        on(a, 'gb-r0 gb-r1 gb-r2 gb-r3 gb-r4 gb-r5 gb-base gb-b0 gb-b1 gb-b2 gb-b3 gb-b4 gb-b5'); a.show('gb-rl');
      }, wait: 2700 },
      { line: [11, 12], say: 'Tree 1, a depth-1 stump, fits the residuals: <code>x ≤ 3.5 → −2.67, else +2.67</code>.', run: function (a) {
        gFit(a, 0);
      }, wait: 2700 },
      { line: 13, say: 'Add only half of it (<code>lr = 0.5</code>): predictions 3.67 / 6.33, MSE 9.33 → <b>4.00</b>.', run: function (a) {
        gState(a, 1);
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: 'Tree 2 fits the <b>new</b> residuals (split at 5.5); MSE → <b>1.98</b>.', run: function (a) {
        gFit(a, 1);
        a.later(1100, function () { gState(a, 2); });
      }, wait: 3200 },
      { line: [10, 11, 12, 13], say: 'Tree 3 splits at 2.5; MSE → <b>0.77</b>. The residual bars keep shrinking.', run: function (a) {
        gFit(a, 2);
        a.later(1100, function () { gState(a, 3); });
      }, wait: 3200 },
      { line: 15, say: 'Small trees + shrinkage, many rounds: a strong model built from weak ones.', run: function (a) {
        a.rm('gb-t2', 'xai-hot'); off(a, 'gb-stump'); a.add('gb-mc', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Regularization & Dropout ======================= */
  var RN = 8, RD = 8;
  var RNOISE = [0.1, -0.2, 0.25, -0.1, 0.15, -0.25, 0.1, -0.15];
  var RX = range(RN).map(function (i) { return i / (RN - 1); });
  var RY = RX.map(function (x, i) { return Math.sin(2 * Math.PI * x) + RNOISE[i]; });
  var RXT = [0.07, 0.36, 0.64, 0.93];
  var RYT = RXT.map(function (x) { return Math.sin(2 * Math.PI * x); });
  var vrow = function (v) { return range(RD).map(function (j) { return Math.pow(v, RD - 1 - j); }); };
  var solve = function (A, b) {
    A = A.map(function (r) { return r.slice(); }); b = b.slice();
    var m = b.length, c, r, k, p, t;
    for (c = 0; c < m; c++) {
      p = c;
      for (r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      t = A[c]; A[c] = A[p]; A[p] = t; t = b[c]; b[c] = b[p]; b[p] = t;
      for (r = c + 1; r < m; r++) {
        var f = A[r][c] / A[c][c];
        for (k = c; k < m; k++) A[r][k] -= f * A[c][k];
        b[r] -= f * b[c];
      }
    }
    var w = range(m).map(function () { return 0; });
    for (r = m - 1; r >= 0; r--) { var s = b[r]; for (k = r + 1; k < m; k++) s -= A[r][k] * w[k]; w[r] = s / A[r][r]; }
    return w;
  };
  /* closed form of  min mean((Xw - y)^2) + lam * |w|^2  — same as fit() in the code */
  var rFit = function (lam) {
    var X = RX.map(vrow);
    var A = range(RD).map(function (i) {
      return range(RD).map(function (j) {
        return X.reduce(function (s, r) { return s + r[i] * r[j]; }, 0) / RN + (i === j ? lam : 0);
      });
    });
    var b = range(RD).map(function (i) { return X.reduce(function (s, r, k) { return s + r[i] * RY[k]; }, 0) / RN; });
    return solve(A, b);
  };
  var rEval = function (w, v) { return vrow(v).reduce(function (s, f, j) { return s + f * w[j]; }, 0); };
  var rpx = function (x) { return 60 + 330 * x; };
  var rpy = function (v) { return 160 - 64 * v; };
  var rCurve = function (w) {
    return poly(range(101).map(function (k) {
      var x = k / 100, v = Math.max(-1.6, Math.min(1.6, rEval(w, x)));
      return [rpx(x), rpy(v)];
    }));
  };
  var W_BIG = rFit(0), W_L2 = rFit(1e-4);
  /* dropout: hidden activations and two pre-chosen training masks (1 = kept) */
  var DH = [0.8, 0.4, 1.2, 0.6, 0.9];
  var DM = [[1, 0, 1, 1, 0], [0, 1, 1, 0, 1]];
  var DIN = [130, 180, 230, 280], DHY = [105, 155, 205, 255, 305], DOY = 205;
  var DXI = 480, DXH = 610, DXO = 740;
  var neuron = function (id, x, y, txt, cls) { return I(id, x - 20, y - 20, txt, { w: 40, h: 40, cls: 'xai-neu ' + cls }); };
  var dEdges = function () {
    var s = '';
    DIN.forEach(function (yi, i) { DHY.forEach(function (yh, h) { s += '<path id="de-' + i + '-' + h + '" class="xai-edge xai-off" d="M ' + DXI + ' ' + yi + ' L ' + DXH + ' ' + yh + '"/>'; }); });
    DHY.forEach(function (yh, h) { s += '<path id="do-' + h + '" class="xai-edge xai-off" d="M ' + DXH + ' ' + yh + ' L ' + DXO + ' ' + DOY + '"/>'; });
    return s;
  };
  var edgesOf = function (h) { return range(4).map(function (i) { return 'de-' + i + '-' + h; }).concat(['do-' + h]).join(' '); };
  var allEdges = range(5).map(edgesOf).join(' ');
  var dMask = function (a, mask, scale) {
    range(5).forEach(function (h) {
      var keep = !mask || mask[h];
      a.rm('dh' + h, 'xai-drop xai-scaled');
      a.rm(edgesOf(h), 'xai-cut');
      if (!keep) { a.add('dh' + h, 'xai-drop'); a.add(edgesOf(h), 'xai-cut'); a.set('dh' + h, '0'); }
      else { a.set('dh' + h, f1(DH[h] * scale)); if (scale !== 1) a.add('dh' + h, 'xai-scaled'); }
    });
  };
  var rRow = function (id, name, cls) {
    return '<div class="xai-tr ' + cls + ' hidden" id="' + id + '"><span>' + name + '</span><b id="' + id + '-tr">–</b><b id="' + id + '-te">–</b><b id="' + id + '-w">–</b></div>';
  };

  S.push({
    id: 'regularization', title: 'Regularization & Dropout', pillar: 'Generalization', file: 'regularize.py',
    tag: 'Penalize large weights (<b>L2</b>) or randomly silence neurons (<b>dropout</b>) so the model fits the signal, not the noise.',
    code: [
      'import numpy as np',
      '',
      'x = np.linspace(0, 1, 8)',
      'noise = np.array([.1, -.2, .25, -.1,',
      '                  .15, -.25, .1, -.15])',
      'y = np.sin(2 * np.pi * x) + noise',
      'X = np.vander(x, 8)        # degree-7 poly',
      'n, I = len(x), np.eye(8)',
      '',
      'def fit(lam):  # min MSE + lam * |w|^2',
      '    A = X.T @ X / n + lam * I',
      '    return np.linalg.solve(A, X.T @ y / n)',
      '',
      'w_big = fit(0.0)    # no penalty',
      'w_l2 = fit(1e-4)    # L2 / ridge',
      'x_te = np.array([.07, .36, .64, .93])',
      'y_te = np.sin(2 * np.pi * x_te)',
      'def mse(w, x, y):',
      '    p = np.vander(x, 8) @ w',
      '    return ((p - y) ** 2).mean()',
      '',
      'import torch.nn as nn',
      'net = nn.Sequential(',
      '    nn.Linear(4, 5), nn.ReLU(),',
      '    nn.Dropout(p=0.5),  # train: drop, x2',
      '    nn.Linear(5, 1))',
      'net.train()   # new random mask per batch',
      'net.eval()    # all units on, no dropping'
    ].join('\n'),
    html: svg(
      '<path class="xai-axis" d="M 50 160 L 400 160 M 50 266 L 50 56"/>' +
      pth('rg-big', rCurve(W_BIG), 'xai-curve red xai-off') +
      pth('rg-l2', rCurve(W_L2), 'xai-curve green xai-off') +
      dEdges()
    ) +
      I('rg-ax', 406, 152, 'x', { cls: 'label' }) +
      [1, -1].map(function (v) { return I('rg-ty' + (v + 1), 26, rpy(v) - 7, neg(v), { w: 20, cls: 'xai-tick' }); }).join('') +
      RX.map(function (x, i) { return dot('rg-p' + i, rpx(x), rpy(RY[i]), 14, 'blue hidden'); }).join('') +
      RXT.map(function (x, i) { return dot('rg-q' + i, rpx(x), rpy(RYT[i]), 14, 'xai-hollow amber hidden'); }).join('') +
      I('rg-tbl', 40, 278, '<div class="xai-tr xai-th"><span></span><b>train MSE</b><b>test MSE</b><b>‖w‖²</b></div>' +
        rRow('rg-a', 'λ = 0', 'red') + rRow('rg-b', 'λ = 1e-4', 'green'), { w: 370, cls: 'card hidden' }) +
      I('rg-reg', 428, 52, '<span class="region-l">dropout p = 0.5</span>', { w: 356, h: 330, cls: 'region hidden' }) +
      DIN.map(function (y, i) { return neuron('di' + i, DXI, y, 'x' + (i + 1), 'gray hidden'); }).join('') +
      DHY.map(function (y, h) { return neuron('dh' + h, DXH, y, f1(DH[h]), 'purple hidden'); }).join('') +
      neuron('dout', DXO, DOY, 'ŷ', 'blue hidden') +
      I('rg-mode', 444, 340, 'train · batch 1', { cls: 'badge hidden' }) +
      I('rg-note', 592, 346, 'kept × 1/(1−p) = ×2', { cls: 'label hidden' }) +
      moral(394, 'Regularize: keep weights small (L2) or drop units at random — generalize better'),
    steps: [
      { line: [2, 3, 4, 5], say: 'Eight noisy samples of a sine wave.', run: function (a) {
        a.show('rg-p0 rg-p1 rg-p2 rg-p3 rg-p4 rg-p5 rg-p6 rg-p7');
      }, wait: 2000 },
      { line: [6, 9, 10, 11, 13], say: 'A degree-7 polynomial with <b>no penalty</b> passes through every point: train MSE = 0.', run: function (a) {
        on(a, 'rg-big'); a.show('rg-tbl rg-a'); a.set('rg-a-tr', '0.000');
      }, wait: 2600 },
      { line: [15, 16, 17, 18, 19], say: 'On held-out points it misses badly (test MSE 0.531): huge weights, ‖w‖² ≈ 6×10⁸, make the wiggles.', run: function (a) {
        a.show('rg-q0 rg-q1 rg-q2 rg-q3'); a.set('rg-a-te', '0.531'); a.set('rg-a-w', '6.1e8');
      }, wait: 3000 },
      { line: [9, 10, 14], say: 'Add <code>λ‖w‖²</code> to the MSE: weights stay small, train MSE rises to 0.056, test MSE <b>drops to 0.032</b>.', run: function (a) {
        a.add('rg-big', 'xai-faint'); on(a, 'rg-l2'); a.show('rg-b');
        a.set('rg-b-tr', '0.056'); a.set('rg-b-te', '0.032'); a.set('rg-b-w', '229');
      }, wait: 3200 },
      { line: [22, 23, 24, 25], say: 'Dropout is another regularizer: hidden units are zeroed at random during training.', run: function (a) {
        a.show('rg-reg di0 di1 di2 di3 dh0 dh1 dh2 dh3 dh4 dout'); on(a, allEdges);
      }, wait: 2400 },
      { line: [24, 26], say: 'Batch 1: units 2 and 5 are dropped; survivors are scaled by <b>1/(1−p) = 2</b>.', run: function (a) {
        dMask(a, DM[0], 2); a.show('rg-mode rg-note'); a.text('rg-mode', 'train · batch 1'); a.rm('rg-mode', 'green');
      }, wait: 2800 },
      { line: [24, 26], say: 'Batch 2: a fresh mask (units 1 and 4 off) — no unit can rely on a particular partner.', run: function (a) {
        dMask(a, DM[1], 2); a.set('rg-mode', 'train · batch 2');
      }, wait: 2800 },
      { line: 27, say: 'Inference (<code>net.eval()</code>): every unit is on, nothing dropped — expected activations match training.', run: function (a) {
        dMask(a, null, 1); a.set('rg-mode', 'eval · all on'); a.add('rg-mode', 'green'); a.text('rg-note', 'no dropping, no rescale');
      }, wait: 3000 },
      { say: 'Both trade a little training fit for much better behaviour on new data.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Diffusion Models ======================= */
  var IMG0 = ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'];
  var IMG1 = ['..####..', '.#....#.', '#.#..#.#', '#......#', '#......#', '#.####.#', '.#....#.', '..####..'];
  var toVals = function (img) { return img.join('').split('').map(function (ch) { return ch === '#' ? 1 : -1; }); };
  var X0 = toVals(IMG0), XG = toVals(IMG1);
  /* fixed Gaussian noise: seeded LCG + Box-Muller (deterministic, same every load) */
  var gauss = function (seed, n) {
    var s = seed >>> 0, out = [];
    var u = function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 1) / 4294967297; };
    while (out.length < n) {
      var r = Math.sqrt(-2 * Math.log(u())), th = 2 * Math.PI * u();
      out.push(r * Math.cos(th), r * Math.sin(th));
    }
    return out.slice(0, n);
  };
  var STAR = 3, STAR_EPS = -0.6; /* the tracked pixel (row 0, col 3) and its noise value */
  var EPS = gauss(7, 64); EPS[STAR] = STAR_EPS;
  var EPS2 = gauss(42, 64);
  /* linear beta schedule, T = 1000, abar[t] = prod_{s<=t} (1 - beta_s) */
  var ABAR = (function () {
    var r = [], p = 1;
    for (var t = 0; t < 1000; t++) { p *= 1 - (1e-4 + (0.02 - 1e-4) * t / 999); r.push(p); }
    return r;
  })();
  var noisy = function (x0, eps, t) {
    var ab = ABAR[t];
    return x0.map(function (v, k) { return Math.sqrt(ab) * v + Math.sqrt(1 - ab) * eps[k]; });
  };
  var pxCol = function (v) {
    var p = Math.max(0, Math.min(1, (v + 1.5) / 3));
    return 'color-mix(in srgb, var(--c, var(--purple)) ' + Math.round(p * 100) + '%, var(--surface-2))';
  };
  var grid = function (id, x, y, vals, star) {
    return I(id, x, y, '<div class="xai-px">' + vals.map(function (v, k) {
      return '<i' + (star && k === STAR ? ' class="xai-star"' : '') + ' style="background:' + pxCol(v) + '"></i>';
    }).join('') + '</div>', { cls: 'xai-frame purple hidden' });
  };
  var DT = [150, 400, 999];
  var FX = [24, 154, 284, 414];
  var r3 = function (v) { return Math.round(v * 1000) / 1000; };
  var starRow = function (t) {
    var ab = ABAR[t], sa = r3(Math.sqrt(ab)), sb = r3(Math.sqrt(1 - ab));
    return { t: t, ab: ab, sa: sa, sb: sb, xt: sa * 1 + sb * STAR_EPS };
  };
  var dPix = function (a, t) {
    var r = starRow(t);
    a.set('df-t', 'pixel ★ at t = ' + t);
    a.set('df-ab', r.ab < 0.001 ? r.ab.toFixed(5) : r.ab.toFixed(3));
    a.set('df-a', r.sa.toFixed(3) + ' × 1');
    a.set('df-b', r.sb.toFixed(3) + ' × ' + neg(String(STAR_EPS)));
    a.set('df-x', fx(r.xt, 3));
  };
  var abLab = function (t) { var ab = ABAR[t]; return 't = ' + t + ' · ᾱ ' + (ab < 0.001 ? '≈ 0' : '= ' + ab.toFixed(2)); };

  S.push({
    id: 'diffusion', title: 'Diffusion Models', pillar: 'Generative AI', file: 'diffusion.py',
    tag: 'Destroy images with noise step by step, train a network to <b>predict that noise</b>, then run the process in reverse.',
    code: [
      'import torch',
      'T = 1000',
      'beta = torch.linspace(1e-4, 0.02, T)',
      'alpha = 1 - beta',
      'abar = torch.cumprod(alpha, dim=0)',
      '# x0: 8x8 image scaled to [-1, 1]',
      'def q_sample(x0, t, eps):     # forward',
      '    ab = abar[t]',
      '    return ab.sqrt()*x0 + (1-ab).sqrt()*eps',
      '',
      '# training step: predict the added noise',
      't = torch.randint(0, T, (1,))',
      'eps = torch.randn_like(x0)',
      'xt = q_sample(x0, t, eps)',
      'loss = ((model(xt, t) - eps) ** 2).mean()',
      '',
      '# sampling: pure noise -> image',
      'x = torch.randn_like(x0)             # x_T',
      'for t in reversed(range(T)):',
      '    e = model(x, torch.tensor([t]))',
      '    x = x - beta[t]/(1-abar[t]).sqrt()*e',
      '    x = x / alpha[t].sqrt()',
      '    if t > 0:',
      '        z = torch.randn_like(x)',
      '        x = x + beta[t].sqrt() * z'
    ].join('\n'),
    html: svg(
      [0, 1, 2].map(function (k) {
        return wire('df-fa' + k, 'M ' + (FX[k] + 108) + ' 132 L ' + (FX[k + 1] - 3) + ' 132', { cls: 'xai-arr' });
      }).join('') +
      [0, 1, 2].map(function (k) {
        return wire('df-ra' + k, 'M ' + (FX[k + 1] - 3) + ' 284 L ' + (FX[k] + 108) + ' 284', { cls: 'xai-arr green' });
      }).join('')
    ) +
      I('df-form', 24, 48, 'forward:&nbsp; x<sub>t</sub> = √ᾱ<sub>t</sub> · x₀ + √(1−ᾱ<sub>t</sub>) · ε', { cls: 'xai-formula hidden' }) +
      grid('df-f0', FX[0], 80, X0, true) +
      DT.map(function (t, k) { return grid('df-f' + (k + 1), FX[k + 1], 80, noisy(X0, EPS, t), true); }).join('') +
      I('df-l0', FX[0], 188, 'x₀ (clean)', { w: 106, cls: 'xai-cap hidden' }) +
      DT.map(function (t, k) { return I('df-l' + (k + 1), FX[k + 1] - 6, 188, abLab(t), { w: 118, cls: 'xai-cap hidden' }); }).join('') +
      I('df-rt', 24, 210, 'reverse:&nbsp; x ← (x − β<sub>t</sub>/√(1−ᾱ<sub>t</sub>) · ε̂) / √α<sub>t</sub> + noise', { cls: 'xai-formula green hidden' }) +
      grid('df-r3', FX[3], 236, noisy(XG, EPS2, 999), false) +
      grid('df-r2', FX[2], 236, noisy(XG, EPS2, 400), false) +
      grid('df-r1', FX[1], 236, noisy(XG, EPS2, 150), false) +
      grid('df-r0', FX[0], 236, XG, false) +
      I('df-m3', FX[3] - 6, 344, 'x<sub>T</sub> ~ N(0, I)', { w: 118, cls: 'xai-cap hidden' }) +
      I('df-m2', FX[2] - 6, 344, 't = 400', { w: 118, cls: 'xai-cap hidden' }) +
      I('df-m1', FX[1] - 6, 344, 't = 150', { w: 118, cls: 'xai-cap hidden' }) +
      I('df-m0', FX[0] - 6, 344, 'new sample x̂₀', { w: 118, cls: 'xai-cap hidden' }) +
      I('df-pix', 548, 48, '<div class="hd" id="df-t">pixel ★ at t = 0</div>' +
        '<div class="field"><i>ᾱ<sub>t</sub></i><b id="df-ab">1.000</b></div>' +
        '<div class="field"><i>√ᾱ<sub>t</sub>·x₀</i><b id="df-a">1.000 × 1</b></div>' +
        '<div class="field"><i>√(1−ᾱ<sub>t</sub>)·ε</i><b id="df-b">0.000 × −0.6</b></div>' +
        '<div class="field"><i>x<sub>t</sub></i><b id="df-x">1.000</b></div>', { w: 236, cls: 'card amber xai-sub hidden' }) +
      I('df-train', 548, 236, '<div class="hd">training</div>' +
        '<div class="field"><i>t, ε</i><b>random</b></div>' +
        '<div class="field"><i>ε̂</i><b>model(x<sub>t</sub>, t)</b></div>' +
        '<div class="field"><i>loss</i><b>mean((ε̂ − ε)²)</b></div>', { w: 236, cls: 'card blue xai-sub hidden' }) +
      moral(394, 'Diffusion: learn to predict the noise, then remove it one step at a time'),
    steps: [
      { line: 5, say: 'A training image <b>x₀</b>: 8×8 pixels scaled to [−1, 1].', run: function (a) {
        a.show('df-f0 df-l0');
      }, wait: 2000 },
      { line: [2, 3, 4], say: 'A fixed schedule: <code>ᾱ<sub>t</sub> = ∏(1 − β<sub>s</sub>)</code> falls from ≈1 toward 0 over T = 1000 steps.', run: function (a) {
        a.show('df-form df-pix');
      }, wait: 2600 },
      { line: [6, 7, 8], say: 'Jump straight to t = 150: pixel ★ (x₀ = 1, ε = −0.6) becomes <b>0.609</b> — mostly image, some noise.', run: function (a) {
        a.draw('df-fa0'); a.show('df-f1 df-l1'); dPix(a, 150);
      }, wait: 2900 },
      { line: [6, 7, 8], say: 'At t = 400 little is left; at t = 999 (ᾱ ≈ 0.00004) it is <b>pure Gaussian noise</b>.', run: function (a) {
        a.draw('df-fa1'); a.show('df-f2 df-l2'); dPix(a, 400);
        a.later(1200, function () { a.draw('df-fa2'); a.show('df-f3 df-l3'); dPix(a, 999); });
      }, wait: 3300 },
      { line: [11, 12, 13, 14], say: 'Training: noise x₀ at a random t and teach the network to <b>predict ε</b> (MSE loss).', run: function (a) {
        a.show('df-train'); a.add('df-train', 'glow');
      }, wait: 2900 },
      { line: 17, say: 'Generation starts from <b>fresh</b> noise <code>x_T ~ N(0, I)</code>.', run: function (a) {
        a.rm('df-train', 'glow'); a.show('df-rt df-r3 df-m3');
      }, wait: 2400 },
      { line: [18, 19, 20, 21, 22, 23, 24], say: 'Each step subtracts the predicted noise ε̂ and rescales — structure emerges.', run: function (a) {
        a.draw('df-ra2'); a.show('df-r2 df-m2');
        a.later(1200, function () { a.draw('df-ra1'); a.show('df-r1 df-m1'); });
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: 'After all T steps: a clean image — a <b>new</b> sample, not a copy of x₀.', run: function (a) {
        a.draw('df-ra0'); a.show('df-r0 df-m0'); a.add('df-r0', 'glow');
      }, wait: 2800 },
      { say: 'Scaled up (U-Net, latents, text conditioning) this recipe powers Stable Diffusion.', run: function (a) {
        a.rm('df-r0', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
