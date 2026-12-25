/* Math for ML track: Advanced lessons (level 'adv').
 * Softmax and cross-entropy (with numerical stability), PCA as eigenvectors of the covariance,
 * ill-conditioned losses and why scaling speeds up gradient descent.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tmathml- (CSS: core.css + advanced.css).
 * Uses the prose-free helpers window.TMML from core.js (loaded first).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TMML, f = T.f;
  var S = [];

  /* ======================= 1. Softmax and cross-entropy ======================= */
  var XZ = [2.0, 1.0, 0.1];
  var XE = XZ.map(Math.exp);
  var XSUM = XE.reduce(function (s, v) { return s + v; }, 0);
  var XP = XE.map(function (v) { return v / XSUM; });
  var XLOSS = -Math.log(XP[0]);
  var XG = XP.map(function (p, k) { return p - (k === 0 ? 1 : 0); });
  var XS = [0, -1, -2];
  var XSE = XS.map(Math.exp), XSS = XSE.reduce(function (s, v) { return s + v; }, 0), XSP = XSE.map(function (v) { return v / XSS; });
  var x3 = function (v) { return v.map(function (x) { return x.toFixed(3); }).join(); };
  if (x3(XE) !== '7.389,2.718,1.105' || XSUM.toFixed(3) !== '11.213' || x3(XP) !== '0.659,0.242,0.099' || XLOSS.toFixed(3) !== '0.417' ||
    x3(XG) !== '-0.341,0.242,0.099' || x3(XSP) !== '0.665,0.245,0.090' || isFinite(Math.exp(1000)) ||
    (-Math.log(0.01)).toFixed(2) !== '4.61' || (-Math.log(0.99)).toFixed(2) !== '0.01') throw new Error('softmax-cross-entropy: data');
  var XN = ['cat', 'dog', 'fox'], XT = ['blue', 'purple', 'green'];
  var xBars = [0, 1, 2].map(function (k) { return 'tmathml-x-b' + k; });
  var xRows = [0, 1, 2].map(function (k) { return 'tmathml-x-r' + k; });
  var xAll = 'tmathml-x-base ' + xBars.join(' ') + ' tmathml-x-cap tmathml-x-hd ' + xRows.join(' ') + ' tmathml-x-sum tmathml-x-n tmathml-x-ce tmathml-x-err tmathml-x-moral';
  var xPaint = T.paint(xAll);
  var xBase = 'tmathml-x-base ' + xBars.join(' ') + ' tmathml-x-hd ' + xRows.join(' ') + ' ';
  /* bars: heights (px, max 200) and labels */
  var xSet = function (a, vals, scale, labels, tone) {
    vals.forEach(function (v, k) {
      a.css('tmathml-x-b' + k + 'f', 'height', Math.max(0, Math.min(200, v * scale)) + 'px');
      a.text('tmathml-x-b' + k + 'v', labels[k]);
      T.tone(a, 'tmathml-x-b' + k, tone || XT[k]);
    });
    a.rm(xBars, 'glow dim');
  };
  /* table columns: logits, exp, p, extra */
  var xCols = function (a, cols) {
    xRows.forEach(function (id, k) { [0, 1, 2, 3].forEach(function (j) { a.text(id + 'c' + j, cols[j] ? cols[j][k] : ''); }); });
  };
  var fx = function (v, d) { return v.map(function (x) { return f(x, d); }); };
  var xNote = function (a, tone, html) { T.tone(a, 'tmathml-x-n', tone); a.text('tmathml-x-n', html); };
  var xCap = function (a, html) { a.text('tmathml-x-cap', html); };

  S.push({
    level: 'adv', id: 'softmax-cross-entropy', title: 'Softmax, Cross-Entropy & Overflow', pillar: 'Probability', file: 'softmax.py',
    tag: '<b>Softmax</b> turns raw scores into probabilities; <b>cross-entropy</b> charges −log of the probability given to the right answer. Done naively, both overflow.',
    code: [
      'import numpy as np',
      'z = np.array([2.0, 1.0, 0.1])        # logits: cat, dog, fox',
      '',
      'e = np.exp(z)                         # [7.389 2.718 1.105]',
      'p = e / e.sum()                       # sum = 11.213',
      'print(p.round(3))                     # [0.659 0.242 0.099]',
      '',
      'y = np.array([1, 0, 0])               # true class: cat',
      'loss = -np.log(p[0])                  # cross-entropy',
      'print(round(loss, 3))                 # 0.417',
      'print(-np.log([0.99, 0.01]))          # ≈ [0.01  4.605]',
      'grad = p - y                          # dLoss/dz',
      'print(grad.round(3))                  # [-0.341  0.242  0.099]',
      '',
      'big = np.array([1000.0, 999.0, 998.0])',
      'print(np.exp(big))                    # [inf inf inf]  overflow',
      'print(np.exp(big) / np.exp(big).sum())   # [nan nan nan]',
      's = big - big.max()                   # [ 0. -1. -2.]',
      'print((np.exp(s) / np.exp(s).sum()).round(3))   # [0.665 0.245 0.09 ]',
      '',
      'def log_softmax(z):                   # stable: never exp a big number',
      '    s = z - z.max()',
      '    return s - np.log(np.exp(s).sum())'
    ].join('\n'),
    html: T.svg('<path id="tmathml-x-base" class="tmathml-axis hidden" d="' + T.seg(40, 330, 420, 330) + '"/>') +
      xBars.map(function (id, k) {
        return I(id, 60 + k * 125, 110, '<span class="tmathml-bval" id="' + id + 'v"></span><span class="tmathml-bar" id="' + id + 'f"></span>' +
          '<span class="tmathml-bname">' + XN[k] + '</span>', { w: 90, h: 244, cls: 'tmathml-bars ' + XT[k] + ' hidden' });
      }).join('') +
      I('tmathml-x-cap', 40, 64, '–', { w: 380, cls: 'tmathml-tag hidden' }) +
      T.row('tmathml-x-hd', 450, 24, 330, [[46, 'class'], [58, 'logit', '', 'r'], [60, 'exp', '', 'r'], [56, 'p', '', 'r'], [62, 'p − y', '', 'r']], 'tmathml-th') +
      xRows.map(function (id, k) {
        return T.row(id, 450, 54 + k * 34, 330, [[46, '<b>' + XN[k] + '</b>'], [58, '', id + 'c0', 'r m'], [60, '', id + 'c1', 'r m'], [56, '', id + 'c2', 'r m b'], [62, '', id + 'c3', 'r m']], XT[k]);
      }).join('') +
      I('tmathml-x-sum', 450, 160, '<span id="tmathml-x-sumt">–</span>', { w: 330, cls: 'tmathml-tr gray hidden' }) +
      I('tmathml-x-ce', 450, 206, '<div class="hd">−log p(true class)</div><div class="field"><i>p = 0.99</i><b>0.01</b></div>' +
        '<div class="field"><i>p = 0.659</i><b>0.417</b></div><div class="field"><i>p = 0.01</i><b>4.61</b></div>', { w: 330, cls: 'card amber hidden' }) +
      I('tmathml-x-err', 450, 206, '<b>exp(1000)</b> = inf in float64 (largest ≈ 1.8 × 10³⁰⁸)<br>inf ÷ inf = <b>nan</b> → the loss is nan', { w: 330, cls: 'tmathml-err hidden' }) +
      T.note('tmathml-x-n', 450, 306, 330, '–', 'gray') +
      T.moral('tmathml-x-moral', 398, 'Feed logits to a stable log-softmax; never exp big numbers'),
    steps: [
      { line: [1], say: 'A classifier ends with one raw score per class, the <b>logits</b>: 2.0 for cat, 1.0 for dog, 0.1 for fox. They are not probabilities yet.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XZ, 90, fx(XZ, 1)); xCols(a, [fx(XZ, 1)]); xCap(a, 'logits');
        xNote(a, 'gray', 'Logits can be any real number, negative too.');
      }, wait: 3400 },
      { line: [3], say: 'Step 1: <b>exp</b> makes every score positive and keeps their order: 7.389, 2.718, 1.105. Big gaps get bigger.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XE, 27, fx(XE, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3)]); xCap(a, 'exp(logits)');
        xNote(a, 'blue', 'exp(2.0) ≈ 7.389: one point of logit = a factor of e ≈ 2.718.');
      }, wait: 3400 },
      { line: [4, 5], say: 'Step 2: divide by the total, 11.213. Now the bars are <b>probabilities</b> that add up to 1: cat 0.659, dog 0.242, fox 0.099.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-n'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3)]); xCap(a, 'softmax = probabilities');
        a.text('tmathml-x-sumt', 'Σ exp = <b>11.213</b> · Σ p = <b>1.000</b>');
        xNote(a, 'blue', 'p = exp(z) ÷ Σ exp(z): the <b>softmax</b>.');
      }, wait: 3600 },
      { line: [7, 8, 9], say: 'The photo really is a cat. <b>Cross-entropy</b> looks only at the true class: −ln 0.659 = <b>0.417</b>.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-n'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3)]); xCap(a, 'softmax = probabilities');
        a.add('tmathml-x-b0', 'glow'); a.add('tmathml-x-b1 tmathml-x-b2', 'dim');
        a.text('tmathml-x-sumt', 'true class = cat · loss = −ln(0.659) = <b>0.417</b>');
        xNote(a, 'amber', 'One-hot label y = [1, 0, 0], so only p(cat) counts.');
      }, wait: 3600 },
      { line: [10], say: '−log is gentle near 1 and brutal near 0. A <b>confident wrong</b> answer (p = 0.01) costs 4.61, over 400 times a confident right one.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-ce'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3)]); xCap(a, 'softmax = probabilities');
        a.add('tmathml-x-b0', 'glow');
        a.text('tmathml-x-sumt', 'true class = cat · loss = −ln(0.659) = <b>0.417</b>');
      }, wait: 3800 },
      { line: [11, 12], say: 'Its gradient with respect to the logits is simply <b>p − y</b>: raise cat by 0.341, lower dog and fox by what they took.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-n'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3), fx(XG, 3)]); xCap(a, 'softmax = probabilities');
        a.text('tmathml-x-sumt', 'p − y = [<b>−0.341</b>, 0.242, 0.099]');
        xNote(a, 'green', 'Gradient descent subtracts it: cat’s logit goes up, the others go down.');
      }, wait: 3600 },
      { line: [14, 15, 16], say: 'Now logits of 1000, 999 and 998. exp(1000) does not fit in a float: it becomes <b>inf</b>, and inf ÷ inf is <b>nan</b>. The loss is ruined.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-err'); xSet(a, [1, 1, 1], 200, ['inf', 'inf', 'inf'], 'red'); xCols(a, [['1000', '999', '998'], ['inf', 'inf', 'inf'], ['nan', 'nan', 'nan']]);
        xCap(a, 'exp(1000) → overflow');
      }, wait: 3800 },
      { line: [17, 18], say: 'Fix: subtract the largest logit first. [0, −1, −2] gives the <b>same</b> softmax (0.665, 0.245, 0.090), because the shift cancels in the division.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XSP, 200, fx(XSP, 3)); xCols(a, [['0', '−1', '−2'], fx(XSE, 3), fx(XSP, 3)]); xCap(a, 'softmax(z − max z)');
        xNote(a, 'green', 'exp(z − m) ÷ Σ exp(z − m) = exp(z) ÷ Σ exp(z). Largest exp is now exp(0) = 1.');
      }, wait: 3800 },
      { line: [20, 21, 22], say: 'Frameworks go one step further: their cross-entropy takes <b>logits</b> and uses a stable log-softmax inside. Never apply softmax and then log by hand.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XSP, 200, fx(XSP, 3)); xCols(a, [['0', '−1', '−2'], fx(XSE, 3), fx(XSP, 3)]); xCap(a, 'softmax(z − max z)');
        xNote(a, 'purple', 'log(softmax(z)) = (z − m) − log Σ exp(z − m): no overflow, and no log(0) for tiny probabilities.');
      }, wait: 3800 },
      { line: [8], say: 'Softmax for probabilities, cross-entropy for the loss, stability for real data.', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-moral'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3), fx(XG, 3)]); xCap(a, 'softmax = probabilities');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. PCA: eigenvectors of the covariance ======================= */
  var PX = [[2.5, 1.5], [1.5, 2.5], [-1.5, -2.5], [-2.5, -1.5], [2, 0], [0, 2], [0, -2], [-2, 0]];
  var PC = [[0, 0], [0, 0]];
  PX.forEach(function (p) { for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) PC[i][j] += p[i] * p[j] / PX.length; });
  var pSpread = function (deg) {
    var t = deg * Math.PI / 180, u = [Math.cos(t), Math.sin(t)];
    return PC[0][0] * u[0] * u[0] + 2 * PC[0][1] * u[0] * u[1] + PC[1][1] * u[1] * u[1];
  };
  /* eigenvalues of a symmetric 2x2 */
  var pTr = PC[0][0] + PC[1][1], pDet = PC[0][0] * PC[1][1] - PC[0][1] * PC[0][1];
  var pL1 = pTr / 2 + Math.sqrt(pTr * pTr / 4 - pDet), pL2 = pTr / 2 - Math.sqrt(pTr * pTr / 4 - pDet);
  var pMean = [0, 1].map(function (j) { return PX.reduce(function (s, p) { return s + p[j]; }, 0); });
  if (pMean.join() !== '0,0' || PC[0][0] !== 3.125 || PC[0][1] !== 1.875 || PC[1][1] !== 3.125 || !T.near(pL1, 5) || !T.near(pL2, 1.25) ||
    !T.near(pSpread(0), 3.125) || pSpread(20).toFixed(2) !== '4.33' || !T.near(pSpread(45), 5) || !T.near(pSpread(-45), 1.25) ||
    !T.near(pL1 / (pL1 + pL2), 0.8)) throw new Error('pca-eigen: data');
  var PO = [215, 225], PS = 48;
  var ppx = function (x) { return PO[0] + x * PS; }, ppy = function (y) { return PO[1] - y * PS; };
  var pDots = PX.map(function (p, k) { return 'tmathml-p-d' + k; });
  var pFeet = PX.map(function (p, k) { return 'tmathml-p-f' + k; });
  var pDrops = PX.map(function (p, k) { return 'tmathml-p-k' + k; });
  /* line through the origin at deg, its feet and drops */
  var pLineD = function (deg) { var t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return T.seg(ppx(-3.6 * c), ppy(-3.6 * s), ppx(3.6 * c), ppy(3.6 * s)); };
  var pFoot = function (p, deg) { var t = deg * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], d = p[0] * u[0] + p[1] * u[1]; return [d * u[0], d * u[1]]; };
  var pProject = function (a, deg) {
    T.d(a, 'tmathml-p-line', pLineD(deg));
    PX.forEach(function (p, k) {
      var q = pFoot(p, deg);
      T.at(a, pFeet[k], ppx(q[0]), ppy(q[1]));
      T.mv(a, pDrops[k], ppx(p[0]), ppy(p[1]), ppx(q[0]), ppy(q[1]));
    });
    a.text('tmathml-p-vart', 'angle ' + deg + '° → variance of shadows = <b>' + f(pSpread(deg), 2) + '</b>');
  };
  var pAll = 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-line ' + pFeet.join(' ') + ' ' + pDrops.join(' ') + ' tmathml-p-line2 tmathml-p-cov tmathml-p-var ' +
    'tmathml-p-n tmathml-p-ev tmathml-p-moral';
  var pPaint = T.paint(pAll);
  var pBase = 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-cov ';
  var pProj = ' tmathml-p-line ' + pFeet.join(' ') + ' ' + pDrops.join(' ') + ' tmathml-p-var';
  var pNote = function (a, tone, html) { T.tone(a, 'tmathml-p-n', tone); a.text('tmathml-p-n', html); };

  S.push({
    level: 'adv', id: 'pca-eigen', title: 'PCA: Eigenvectors of the Covariance', pillar: 'Linear algebra', file: 'pca.py',
    tag: '<b>PCA</b> finds the direction in which the data spreads most. That direction is an <b>eigenvector</b> of the covariance matrix, and its eigenvalue is the spread.',
    code: [
      'import numpy as np',
      'X = np.array([[2.5, 1.5], [1.5, 2.5], [-1.5, -2.5], [-2.5, -1.5],',
      '              [2.0, 0.0], [0.0, 2.0], [0.0, -2.0], [-2.0, 0.0]])',
      'X = X - X.mean(axis=0)               # centre (already mean 0)',
      'C = X.T @ X / len(X)                 # covariance (divide by n)',
      'print(C)                             # [[3.125 1.875] [1.875 3.125]]',
      '',
      'def spread(deg):                     # variance of the shadows',
      '    t = np.radians(deg)',
      '    return (X @ np.array([np.cos(t), np.sin(t)])).var()',
      'print(spread(0), spread(20).round(2))   # 3.125 4.33',
      'print(spread(45).round(3))           # 5.0  (the maximum)',
      '',
      'vals, vecs = np.linalg.eigh(C)       # ascending order',
      'print(vals)                          # [1.25 5.  ]',
      'u1 = vecs[:, 1]                      # ±[0.707 0.707]',
      'print(np.allclose(C @ u1, 5 * u1))   # True: C u = λ u',
      'print(vals / vals.sum())             # [0.2 0.8]',
      'Z = X @ u1                           # 8 points -> 8 numbers',
      '',
      '# np.cov(X.T) divides by n - 1: same axes, bigger numbers'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-p-plot" class="hidden">' + T.grid(PO[0], PO[1], PS, -3, 3, -3, 3) + '</g>' +
      T.path('tmathml-p-line2', pLineD(-45), 'tmathml-curve purple hidden') +
      T.path('tmathml-p-line', pLineD(0), 'tmathml-curve green hidden') +
      PX.map(function (p, k) { return T.line(pDrops[k], ppx(p[0]), ppy(p[1]), ppx(p[0]), ppy(0), 'tmathml-dash hidden'); }).join('') +
      PX.map(function (p, k) { return T.dot(pFeet[k], ppx(p[0]), ppy(0), 4.5, 'tmathml-pt hidden'); }).join('') +
      PX.map(function (p, k) { return T.dot(pDots[k], ppx(p[0]), ppy(p[1]), 6.5, 'tmathml-ptb hidden'); }).join('')) +
      I('tmathml-p-xl', ppx(3) + 8, ppy(0) - 8, 'x₁', { cls: 'tmathml-tick' }) +
      I('tmathml-p-yl', ppx(0) + 6, ppy(3) - 18, 'x₂', { cls: 'tmathml-tick' }) +
      I('tmathml-p-cov', 430, 24, '<div class="hd">Covariance C</div><div class="tmathml-mtx"><span class="tmathml-br">[</span><span class="tmathml-mcols tmathml-wide">' +
        '<b class="blue">3.125</b><b class="purple">1.875</b><b class="purple">1.875</b><b class="blue">3.125</b></span><span class="tmathml-br">]</span></div>', { w: 350, cls: 'card gray hidden' }) +
      I('tmathml-p-var', 430, 176, '<span id="tmathml-p-vart">–</span>', { w: 350, cls: 'tmathml-tr green hidden' }) +
      I('tmathml-p-ev', 430, 176, '<div class="hd">Eigen-pairs of C</div><div class="field"><i>u₁ = [0.707, 0.707]</i><b>λ₁ = 5.00</b></div>' +
        '<div class="field"><i>u₂ = [0.707, −0.707]</i><b>λ₂ = 1.25</b></div><div class="field"><i>PC1 share</i><b>5 ÷ 6.25 = 80%</b></div>', { w: 350, cls: 'card purple hidden' }) +
      T.note('tmathml-p-n', 430, 300, 350, '–', 'gray') +
      T.moral('tmathml-p-moral', 398, 'Principal components = eigenvectors of the covariance'),
    steps: [
      { line: [1, 2, 3], say: 'Eight samples with two features that tend to <b>rise together</b>. PCA always starts from <b>centred</b> data: here the mean is already (0, 0).', run: function (a) {
        pPaint(a, 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-n');
        pNote(a, 'gray', 'Goal: describe each point with <b>one</b> number and lose as little as possible.');
      }, wait: 3400 },
      { line: [4, 5], say: 'The <b>covariance matrix</b> sums it up. The diagonal holds each feature’s variance (3.125); the off-diagonal 1.875 is positive, so the features move together.', run: function (a) {
        pPaint(a, pBase + 'tmathml-p-n');
        pNote(a, 'blue', 'C = Xᵀ X ÷ n for centred X. C[0, 1] &gt; 0: when x₁ is high, x₂ tends to be high.');
      }, wait: 3800 },
      { line: [7, 8, 9, 10], say: 'Project every point onto a line, like shadows. On the x₁ axis the shadows have a variance of <b>3.125</b>: that is just x₁’s own variance.', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 0);
        pNote(a, 'gray', 'Variance along a unit direction u = uᵀ C u.');
      }, wait: 3600 },
      { line: [10], say: 'Turn the line to 20°: the shadows spread more, <b>4.33</b>. The line now follows the cloud better.', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 20);
        pNote(a, 'gray', 'uᵀ C u = 3.125 + 1.875 × sin(2 × 20°) ≈ 4.33');
      }, wait: 3400 },
      { line: [11], say: 'At <b>45°</b> the spread peaks at <b>5.00</b>. No other direction keeps more of the data’s variation: this is the <b>first principal component</b>.', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 45);
        pNote(a, 'green', 'The shadows almost reproduce the points: little is lost along this line.');
      }, wait: 3800 },
      { line: [13, 14, 15, 16], say: 'No search is needed. That direction is an <b>eigenvector</b> of C: C u₁ = 5 u₁. C only stretches it, and the stretch λ₁ = 5 is the variance along it.', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 45);
        pNote(a, 'purple', 'C @ [1, 1] = [3.125 + 1.875, 1.875 + 3.125] = [5, 5] = 5 × [1, 1]');
      }, wait: 3800 },
      { line: [14], say: 'The second eigenvector is <b>perpendicular</b>, at −45°, with λ₂ = 1.25: the spread that is left. Eigenvectors of a covariance are always at right angles.', run: function (a) {
        pPaint(a, 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-cov tmathml-p-line tmathml-p-line2 tmathml-p-ev'); pProject(a, 45);
      }, wait: 3800 },
      { line: [17, 18], say: 'Total variance is 5 + 1.25 = 6.25, so PC1 explains <b>80%</b>. Keep only it and each point becomes one number, with 80% of the spread kept.', run: function (a) {
        pPaint(a, 'tmathml-p-plot tmathml-p-cov tmathml-p-line ' + pFeet.join(' ') + ' tmathml-p-ev tmathml-p-n'); pProject(a, 45);
        pNote(a, 'green', 'Trace of C = 3.125 + 3.125 = 6.25 = λ₁ + λ₂. Explained variance ratio: [0.8, 0.2].');
      }, wait: 3800 },
      { line: [20], say: 'Trade-offs: PCA follows the <b>biggest-unit</b> feature unless you standardise first, it only finds straight directions, and components mix features, so they are harder to explain.', run: function (a) {
        pPaint(a, 'tmathml-p-plot tmathml-p-cov tmathml-p-line ' + pFeet.join(' ') + ' tmathml-p-ev tmathml-p-n'); pProject(a, 45);
        pNote(a, 'red', 'Rule: standardise, fit PCA on training data only, and pick k by the explained-variance curve.');
      }, wait: 4000 },
      { line: [13, 17], say: 'Compression, plots of high-dimensional data and noise removal all use this idea.', run: function (a) {
        pPaint(a, 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-cov tmathml-p-line tmathml-p-line2 tmathml-p-ev tmathml-p-moral'); pProject(a, 45);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Conditioning and scaling ======================= */
  var KC = [1, 10], KLR = 0.18, KW0 = [-4, 1];
  var kRun = function (c, lr, w, n) { var out = [w.slice()]; for (var k = 0; k < n; k++) { w = [w[0] - lr * c[0] * w[0], w[1] - lr * c[1] * w[1]]; out.push(w.slice()); } return out; };
  var kLoss = function (c, w) { return 0.5 * (c[0] * w[0] * w[0] + c[1] * w[1] * w[1]); };
  var kSteps = function (c, lr, w) { var n = 0; while (kLoss(c, w) >= 0.001 && n < 10000) { w = [w[0] - lr * c[0] * w[0], w[1] - lr * c[1] * w[1]]; n++; } return n; };
  var KPATH = kRun(KC, KLR, KW0, 10);
  var KW0S = [-4, Math.sqrt(10)], KPATH2 = kRun([1, 1], 0.9, KW0S, 3);
  var KN1 = kSteps(KC, KLR, KW0), KN2 = kSteps([1, 1], 0.9, KW0S);
  if (KN1 !== 24 || KN2 !== 3 || kLoss(KC, KW0) !== 13 || !T.near(kLoss([1, 1], KW0S), 13) || KPATH[1].map(function (v) { return v.toFixed(2); }).join() !== '-3.28,-0.80' ||
    KPATH[10].map(function (v) { return v.toFixed(3); }).join() !== '-0.550,0.107' || 2 / KC[1] !== 0.2) throw new Error('conditioning-scaling: data');
  var KO = [230, 225], KS = 45;
  var kx = function (w) { return KO[0] + w * KS; }, ky = function (w) { return KO[1] - w * KS; };
  var KR = [1, 2, 3, 4, 5];
  var kEll = KR.map(function (r, k) { return 'tmathml-k-e' + k; });
  var kPathD = function (pts) { var p = []; for (var k = 0; k < 11; k++) { var q = pts[Math.min(k, pts.length - 1)]; p.push([kx(q[0]), ky(q[1])]); } return T.poly(p); };
  var kShape = function (a, round) {
    KR.forEach(function (r, k) {
      a.css(kEll[k], 'rx', (r * KS) + 'px');
      a.css(kEll[k], 'ry', T.r(r * KS / (round ? 1 : Math.sqrt(10))) + 'px');
    });
  };
  var kAll = 'tmathml-k-plot ' + kEll.join(' ') + ' tmathml-k-min tmathml-k-path tmathml-k-start tmathml-k-end tmathml-k-card tmathml-k-n tmathml-k-fix tmathml-k-moral';
  var kPaint = T.paint(kAll);
  var kBase = 'tmathml-k-plot ' + kEll.join(' ') + ' tmathml-k-min tmathml-k-start tmathml-k-card ';
  var kPlace = function (a, pts, n, round) {
    kShape(a, round);
    T.d(a, 'tmathml-k-path', kPathD(pts.slice(0, n + 1)));
    T.at(a, 'tmathml-k-start', kx(pts[0][0]), ky(pts[0][1]));
    var e = pts[Math.min(n, pts.length - 1)];
    T.at(a, 'tmathml-k-end', kx(e[0]), ky(e[1]));
  };
  var kCard = function (a, rows) { rows.forEach(function (r, k) { a.text('tmathml-k-c' + k, r); }); };
  var kNote = function (a, tone, html) { T.tone(a, 'tmathml-k-n', tone); a.text('tmathml-k-n', html); };
  var kCardA = ['1 and 10', '0.18 (limit 0.2)', '–'];

  S.push({
    level: 'adv', id: 'conditioning-scaling', title: 'Narrow Valleys: Conditioning & Scaling', pillar: 'Optimisation', file: 'conditioning.py',
    tag: 'When one direction of the loss is far steeper than another, gradient descent <b>zig-zags</b> and crawls. The ratio of curvatures, the <b>condition number</b>, predicts how badly.',
    code: [
      'import numpy as np',
      'c = np.array([1.0, 10.0])            # curvature of each weight',
      'def grad(w): return c * w            # L = 0.5 * (w1**2 + 10 * w2**2)',
      '',
      'w = np.array([-4.0, 1.0])',
      'print(grad(w))                       # [-4. 10.]  mostly across the valley',
      'lr = 0.18                            # must stay below 2 / 10 = 0.2',
      'for k in range(10):',
      '    w = w - lr * grad(w)             # w2 flips sign, w1 crawls',
      'print(w.round(3))                    # [-0.55   0.107]',
      '',
      'def steps_to(c, lr, w, tol=1e-3):    # steps until the loss < tol',
      '    n = 0',
      '    while 0.5 * (c * w**2).sum() >= tol:',
      '        w, n = w - lr * c * w, n + 1',
      '    return n',
      'print(steps_to(c, 0.18, np.array([-4.0, 1.0])))   # 24',
      'print(c.max() / c.min())             # 10.0  condition number',
      '',
      '# rescale w2 by sqrt(10): both curvatures become 1',
      'c2 = np.array([1.0, 1.0])',
      'print(steps_to(c2, 0.9, np.array([-4.0, np.sqrt(10)])))   # 3'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-k-plot" class="hidden">' + T.grid(KO[0], KO[1], KS, -4, 4, -3, 3) + '</g>' +
      KR.map(function (r, k) {
        return '<ellipse id="' + kEll[k] + '" class="tmathml-ell hidden" cx="' + KO[0] + '" cy="' + KO[1] + '" rx="' + r * KS + '" ry="' + T.r(r * KS / Math.sqrt(10)) + '"/>';
      }).join('') +
      T.path('tmathml-k-path', kPathD([KW0]), 'tmathml-kpath hidden') +
      T.dot('tmathml-k-min', KO[0], KO[1], 5, 'tmathml-ptg hidden') +
      T.dot('tmathml-k-end', kx(KW0[0]), ky(KW0[1]), 5.5, 'tmathml-pt hidden') +
      T.dot('tmathml-k-start', kx(KW0[0]), ky(KW0[1]), 7, 'tmathml-ptq hidden')) +
      I('tmathml-k-xl', kx(4) + 6, ky(0) - 18, 'w₁', { cls: 'tmathml-tick' }) +
      I('tmathml-k-yl', kx(0) + 6, ky(3) - 18, 'w₂', { cls: 'tmathml-tick' }) +
      I('tmathml-k-card', 470, 24, '<div class="hd">Gradient descent</div><div class="field"><i>curvatures</i><b id="tmathml-k-c0">–</b></div>' +
        '<div class="field"><i>learning rate</i><b id="tmathml-k-c1">–</b></div><div class="field"><i>steps to L &lt; 0.001</i><b id="tmathml-k-c2">–</b></div>', { w: 310, cls: 'card blue hidden' }) +
      T.note('tmathml-k-n', 470, 170, 310, '–', 'gray') +
      I('tmathml-k-fix', 470, 170, '<div class="hd">Other fixes</div><div class="field"><i>Momentum</i><b>averages out the zig-zag</b></div>' +
        '<div class="field"><i>Adam, RMSProp</i><b>step size per weight</b></div><div class="field"><i>Normalisation</i><b>keeps activations scaled</b></div>', { w: 310, cls: 'card purple hidden' }) +
      T.moral('tmathml-k-moral', 398, 'Round bowls train fast; scale your features'),
    steps: [
      { line: [1, 2], say: 'Two weights, loss <b>L = ½(w₁² + 10·w₂²)</b>. The contour lines are long thin ellipses: a narrow valley, 10 times steeper across than along.', run: function (a) {
        kPaint(a, 'tmathml-k-plot ' + kEll.join(' ') + ' tmathml-k-min tmathml-k-start tmathml-k-n'); kPlace(a, KPATH, 0, false);
        kNote(a, 'gray', 'Each ellipse is one loss level. The minimum is the centre, (0, 0). Start: (−4, 1).');
      }, wait: 3600 },
      { line: [4, 5], say: 'The gradient at the start is <b>[−4, 10]</b>. It points mostly <b>across</b> the valley, not towards the minimum.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 1, false); kCard(a, ['1 and 10', '0.18', '–']);
        kNote(a, 'amber', 'First step lands at (−3.28, −0.80): it jumped over the valley floor.');
      }, wait: 3600 },
      { line: [6], say: 'The steep direction caps the learning rate: curvature 10 means lr must stay under <b>2 ÷ 10 = 0.2</b>. We use 0.18.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 1, false); kCard(a, kCardA);
        kNote(a, 'red', 'Above 0.2, w₂ would grow every step and training would diverge.');
      }, wait: 3600 },
      { line: [7, 8, 9], say: 'Ten steps: w₂ flips sign every time (×−0.8) while w₁ <b>crawls</b> (×0.82). The path zig-zags across the valley.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 10, false); kCard(a, kCardA);
        kNote(a, 'amber', 'After 10 steps: (−0.55, 0.11). The shallow direction is the slow one.');
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15, 16], say: 'To push the loss from 13 below 0.001 takes <b>24 steps</b>. The step size suits the steep wall, so it is far too timid along the floor.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 10, false); kCard(a, ['1 and 10', '0.18 (limit 0.2)', '24']);
        kNote(a, 'amber', 'w₁ shrinks by only 0.82 per step: 4 × 0.82ⁿ must get tiny.');
      }, wait: 3800 },
      { line: [17], say: 'The <b>condition number</b> κ = largest ÷ smallest curvature = 10. The bigger κ, the more steps plain gradient descent needs. Real models can have huge κ.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 10, false); kCard(a, ['1 and 10', '0.18 (limit 0.2)', '24']);
        kNote(a, 'purple', 'Features on very different scales are a common cause: their weights get very different curvatures.');
      }, wait: 3800 },
      { line: [19, 20, 21], say: 'Rescale w₂ by √10 and the bowl becomes <b>round</b>. Every gradient now points at the centre, lr can go to 0.9, and it takes just <b>3 steps</b>.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH2, 3, true); kCard(a, ['1 and 1', '0.9 (limit 2)', '3']);
        kNote(a, 'green', 'Same starting loss (13). Same algorithm. 24 steps → <b>3 steps</b>, only from the scaling.');
      }, wait: 4000 },
      { line: [8], say: 'When you cannot rescale by hand, optimisers help: <b>momentum</b> cancels the zig-zag, and <b>Adam</b> gives each weight its own step size.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-fix'); kPlace(a, KPATH, 10, false); kCard(a, ['1 and 10', '0.18 (limit 0.2)', '24']);
      }, wait: 3800 },
      { line: [19], say: 'That is why standardising inputs is one of the cheapest speed-ups in training.', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-fix tmathml-k-moral'); kPlace(a, KPATH2, 3, true); kCard(a, ['1 and 1', '0.9 (limit 2)', '3']);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'softmax-cross-entropy': {
      facts: [
        ['Softmax', 'pᵢ = exp(zᵢ) ÷ Σⱼ exp(zⱼ): positive, sums to 1, keeps the order of the logits'],
        ['Shift-invariant', 'softmax(z + c) = softmax(z) for any constant c, so subtracting max(z) changes nothing'],
        ['Cross-entropy', '−Σ yᵢ log pᵢ; with a one-hot label it is −log p(true class)'],
        ['Gradient', '∂loss/∂z = p − y for softmax + cross-entropy together'],
        ['Log-sum-exp', 'log Σ exp(zᵢ) = m + log Σ exp(zᵢ − m), the stable way to compute it']
      ],
      pitfalls: [
        'Applying softmax yourself and then passing probabilities to a loss that expects logits: the softmax is applied twice.',
        'Computing log(softmax(z)) in two steps: tiny probabilities round to 0 and log(0) = −inf.',
        'Reading softmax outputs as calibrated confidence: models can be confidently wrong.'
      ],
      uses: [
        'The last layer of almost every classifier, and the next-token step of language models.',
        'Attention weights in transformers are a softmax over query–key scores.',
        'Temperature: dividing logits by T before softmax makes the output sharper (T &lt; 1) or flatter (T &gt; 1).'
      ],
      interview: [
        { q: 'Why subtract the maximum logit before exp in softmax?', a: 'exp of a large number overflows to inf and the division gives nan. Softmax is shift-invariant, so subtracting the max gives identical probabilities while the largest exp is exp(0) = 1.' },
        { q: 'Why is cross-entropy preferred to squared error for classification?', a: 'With softmax it gives the simple gradient p − y, which stays large when the model is confidently wrong, so learning does not stall; it is also the negative log-likelihood of the labels.' }
      ]
    },
    'pca-eigen': {
      facts: [
        ['Covariance matrix', 'C = Xᵀ X ÷ n for centred X; C[i, i] is a variance, C[i, j] a covariance'],
        ['Eigenvector', 'A direction u with C u = λ u: the matrix only stretches it'],
        ['Principal components', 'Eigenvectors of C sorted by eigenvalue; they are orthogonal'],
        ['Explained variance', 'λₖ ÷ Σλ: the share of total variance along component k'],
        ['SVD', 'Libraries usually compute PCA with the singular value decomposition of X, which is more stable']
      ],
      pitfalls: [
        'Skipping standardisation: a feature in yen dominates one in minutes only because of its unit.',
        'Fitting PCA on the full dataset before the train/test split (data leakage).',
        'Expecting PCA to find curved structure: it only finds linear directions.'
      ],
      uses: [
        'Compressing embeddings or sensor data before storage or a faster model.',
        'Plotting high-dimensional data in 2-D to look for clusters and outliers.',
        'Removing noise by dropping the components with the smallest variance.'
      ],
      interview: [
        { q: 'What do the eigenvalues of the covariance matrix mean in PCA?', a: 'Each eigenvalue is the variance of the data along its eigenvector. Sorting them gives the order of the components, and their share of the sum is the explained variance ratio.' },
        { q: 'How do you choose the number of components?', a: 'Plot the cumulative explained variance and pick the smallest k that reaches a target (for example 90–95%), or choose k by validation performance of the model that uses them.' }
      ]
    },
    'conditioning-scaling': {
      facts: [
        ['Curvature', 'How fast the slope changes in one direction (the second derivative); here 1 and 10'],
        ['Condition number', 'κ = largest ÷ smallest curvature (eigenvalues of the Hessian); κ = 1 is a round bowl'],
        ['Step-size limit', 'Plain gradient descent needs lr &lt; 2 ÷ (largest curvature) to stay stable'],
        ['Momentum', 'Adds a fraction of the previous step, so back-and-forth parts cancel and steady parts build up'],
        ['Adam', 'Divides each weight’s step by a running estimate of its gradient size: a per-weight step size']
      ],
      pitfalls: [
        'Raising the learning rate to fix slow training in a narrow valley: the steep direction then diverges.',
        'Forgetting to scale new features added later, so one input suddenly has a huge range.',
        'Blaming the model architecture for slow training when the inputs simply are not standardised.'
      ],
      uses: [
        'Standardising inputs before linear models, SVMs and neural networks.',
        'Batch and layer normalisation inside deep networks keep layers well conditioned.',
        'Choosing an optimiser: Adam is a common default because it copes with poor conditioning.'
      ],
      interview: [
        { q: 'Why does feature scaling speed up gradient descent?', a: 'Features on very different scales create a loss surface with very different curvatures. The largest curvature limits the learning rate, so progress along the flat directions is slow. Scaling makes the bowl rounder, so one learning rate suits every direction.' },
        { q: 'What does a zig-zagging loss path tell you?', a: 'The learning rate is near the limit set by a steep direction while other directions are shallow: the problem is ill-conditioned. Lower the rate slightly, add momentum, use an adaptive optimiser or rescale the inputs.' }
      ]
    }
  });
})();
