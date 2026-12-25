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
  var XN = ['猫', '犬', '狐'], XT = ['blue', 'purple', 'green'];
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
    level: 'adv', id: 'softmax-cross-entropy', title: 'ソフトマックス・交差エントロピー・オーバーフロー', pillar: '確率', file: 'softmax.py',
    tag: '<b>ソフトマックス</b>は生のスコアを確率に変え、<b>交差エントロピー</b>は正解に割り当てた確率の −log を損失として課します。素朴に計算すると、どちらもオーバーフローします。',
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
      T.row('tmathml-x-hd', 450, 24, 330, [[46, 'クラス'], [58, 'ロジット', '', 'r'], [60, 'exp', '', 'r'], [56, 'p', '', 'r'], [62, 'p − y', '', 'r']], 'tmathml-th') +
      xRows.map(function (id, k) {
        return T.row(id, 450, 54 + k * 34, 330, [[46, '<b>' + XN[k] + '</b>'], [58, '', id + 'c0', 'r m'], [60, '', id + 'c1', 'r m'], [56, '', id + 'c2', 'r m b'], [62, '', id + 'c3', 'r m']], XT[k]);
      }).join('') +
      I('tmathml-x-sum', 450, 160, '<span id="tmathml-x-sumt">–</span>', { w: 330, cls: 'tmathml-tr gray hidden' }) +
      I('tmathml-x-ce', 450, 206, '<div class="hd">−log p(正解クラス)</div><div class="field"><i>p = 0.99</i><b>0.01</b></div>' +
        '<div class="field"><i>p = 0.659</i><b>0.417</b></div><div class="field"><i>p = 0.01</i><b>4.61</b></div>', { w: 330, cls: 'card amber hidden' }) +
      I('tmathml-x-err', 450, 206, '<b>exp(1000)</b> は float64 では inf（最大値 ≈ 1.8 × 10³⁰⁸）<br>inf ÷ inf = <b>nan</b> → 損失が nan に', { w: 330, cls: 'tmathml-err hidden' }) +
      T.note('tmathml-x-n', 450, 306, 330, '–', 'gray') +
      T.moral('tmathml-x-moral', 398, 'ロジットは安定した log-softmax に渡す。大きな数を exp しない'),
    steps: [
      { line: [1], say: '分類器の最後には、クラスごとに生のスコアが 1 つずつ出ます。これが<b>ロジット</b>で、猫 2.0、犬 1.0、狐 0.1 です。まだ確率ではありません。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XZ, 90, fx(XZ, 1)); xCols(a, [fx(XZ, 1)]); xCap(a, 'ロジット');
        xNote(a, 'gray', 'ロジットは負の値も含め、どんな実数にもなり得ます。');
      }, wait: 3400 },
      { line: [3], say: 'ステップ 1：<b>exp</b> はすべてのスコアを正にし、順序はそのまま保ちます。7.389、2.718、1.105。大きな差はさらに大きくなります。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XE, 27, fx(XE, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3)]); xCap(a, 'exp(ロジット)');
        xNote(a, 'blue', 'exp(2.0) ≈ 7.389：ロジットが 1 増えると e ≈ 2.718 倍になります。');
      }, wait: 3400 },
      { line: [4, 5], say: 'ステップ 2：合計 11.213 で割ります。これでバーは合計 1 の<b>確率</b>になりました。猫 0.659、犬 0.242、狐 0.099 です。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-n'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3)]); xCap(a, 'ソフトマックス = 確率');
        a.text('tmathml-x-sumt', 'Σ exp = <b>11.213</b> · Σ p = <b>1.000</b>');
        xNote(a, 'blue', 'p = exp(z) ÷ Σ exp(z)：これが<b>ソフトマックス</b>です。');
      }, wait: 3600 },
      { line: [7, 8, 9], say: '写真は本当に猫です。<b>交差エントロピー</b>は正解クラスだけを見ます。−ln 0.659 = <b>0.417</b>。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-n'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3)]); xCap(a, 'ソフトマックス = 確率');
        a.add('tmathml-x-b0', 'glow'); a.add('tmathml-x-b1 tmathml-x-b2', 'dim');
        a.text('tmathml-x-sumt', '正解 = 猫 · 損失 = −ln(0.659) = <b>0.417</b>');
        xNote(a, 'amber', 'ワンホットラベル y = [1, 0, 0] なので、p(猫) だけが効きます。');
      }, wait: 3600 },
      { line: [10], say: '−log は 1 の近くでは穏やかで、0 の近くでは容赦がありません。<b>自信満々の誤答</b>（p = 0.01）は 4.61 で、自信のある正答の 400 倍以上です。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-ce'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3)]); xCap(a, 'ソフトマックス = 確率');
        a.add('tmathml-x-b0', 'glow');
        a.text('tmathml-x-sumt', '正解 = 猫 · 損失 = −ln(0.659) = <b>0.417</b>');
      }, wait: 3800 },
      { line: [11, 12], say: 'ロジットに対する勾配は単純に <b>p − y</b> です。猫を 0.341 上げ、犬と狐はそれぞれ取った分だけ下げます。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-sum tmathml-x-n'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3), fx(XG, 3)]); xCap(a, 'ソフトマックス = 確率');
        a.text('tmathml-x-sumt', 'p − y = [<b>−0.341</b>, 0.242, 0.099]');
        xNote(a, 'green', '勾配降下法はこれを引きます。猫のロジットは上がり、ほかは下がります。');
      }, wait: 3600 },
      { line: [14, 15, 16], say: '今度はロジットが 1000、999、998 の場合です。exp(1000) は浮動小数点数に収まらず <b>inf</b> になり、inf ÷ inf は <b>nan</b> です。損失が壊れます。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-err'); xSet(a, [1, 1, 1], 200, ['inf', 'inf', 'inf'], 'red'); xCols(a, [['1000', '999', '998'], ['inf', 'inf', 'inf'], ['nan', 'nan', 'nan']]);
        xCap(a, 'exp(1000) → オーバーフロー');
      }, wait: 3800 },
      { line: [17, 18], say: '対策：先に最大のロジットを引きます。[0, −1, −2] でも<b>同じ</b>ソフトマックス（0.665、0.245、0.090）になります。ずらした分は割り算で打ち消し合うからです。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XSP, 200, fx(XSP, 3)); xCols(a, [['0', '−1', '−2'], fx(XSE, 3), fx(XSP, 3)]); xCap(a, 'softmax(z − max z)');
        xNote(a, 'green', 'exp(z − m) ÷ Σ exp(z − m) = exp(z) ÷ Σ exp(z)。最大の exp は exp(0) = 1 になります。');
      }, wait: 3800 },
      { line: [20, 21, 22], say: 'フレームワークはさらに一歩進んでいます。交差エントロピーは<b>ロジット</b>を受け取り、内部で安定した log-softmax を使います。ソフトマックスの後に手で log を取ってはいけません。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-n'); xSet(a, XSP, 200, fx(XSP, 3)); xCols(a, [['0', '−1', '−2'], fx(XSE, 3), fx(XSP, 3)]); xCap(a, 'softmax(z − max z)');
        xNote(a, 'purple', 'log(softmax(z)) = (z − m) − log Σ exp(z − m)：オーバーフローせず、小さな確率でも log(0) になりません。');
      }, wait: 3800 },
      { line: [8], say: '確率にはソフトマックス、損失には交差エントロピー、実データには安定化を。', run: function (a) {
        xPaint(a, xBase + 'tmathml-x-cap tmathml-x-moral'); xSet(a, XP, 200, fx(XP, 3)); xCols(a, [fx(XZ, 1), fx(XE, 3), fx(XP, 3), fx(XG, 3)]); xCap(a, 'ソフトマックス = 確率');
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
    a.text('tmathml-p-vart', '角度 ' + deg + '° → 影の分散 = <b>' + f(pSpread(deg), 2) + '</b>');
  };
  var pAll = 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-line ' + pFeet.join(' ') + ' ' + pDrops.join(' ') + ' tmathml-p-line2 tmathml-p-cov tmathml-p-var ' +
    'tmathml-p-n tmathml-p-ev tmathml-p-moral';
  var pPaint = T.paint(pAll);
  var pBase = 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-cov ';
  var pProj = ' tmathml-p-line ' + pFeet.join(' ') + ' ' + pDrops.join(' ') + ' tmathml-p-var';
  var pNote = function (a, tone, html) { T.tone(a, 'tmathml-p-n', tone); a.text('tmathml-p-n', html); };

  S.push({
    level: 'adv', id: 'pca-eigen', title: 'PCA：共分散の固有ベクトル', pillar: '線形代数', file: 'pca.py',
    tag: '<b>PCA</b> はデータが最も広がる方向を見つけます。その方向は共分散行列の<b>固有ベクトル</b>で、固有値がその広がりです。',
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
      I('tmathml-p-cov', 430, 24, '<div class="hd">共分散 C</div><div class="tmathml-mtx"><span class="tmathml-br">[</span><span class="tmathml-mcols tmathml-wide">' +
        '<b class="blue">3.125</b><b class="purple">1.875</b><b class="purple">1.875</b><b class="blue">3.125</b></span><span class="tmathml-br">]</span></div>', { w: 350, cls: 'card gray hidden' }) +
      I('tmathml-p-var', 430, 176, '<span id="tmathml-p-vart">–</span>', { w: 350, cls: 'tmathml-tr green hidden' }) +
      I('tmathml-p-ev', 430, 176, '<div class="hd">C の固有ペア</div><div class="field"><i>u₁ = [0.707, 0.707]</i><b>λ₁ = 5.00</b></div>' +
        '<div class="field"><i>u₂ = [0.707, −0.707]</i><b>λ₂ = 1.25</b></div><div class="field"><i>PC1 の割合</i><b>5 ÷ 6.25 = 80%</b></div>', { w: 350, cls: 'card purple hidden' }) +
      T.note('tmathml-p-n', 430, 300, 350, '–', 'gray') +
      T.moral('tmathml-p-moral', 398, '主成分 = 共分散の固有ベクトル'),
    steps: [
      { line: [1, 2, 3], say: '2 つの特徴量が<b>一緒に増える</b>傾向のある 8 個のサンプルです。PCA は必ず<b>中心化</b>したデータから始めます。ここでは平均はすでに (0, 0) です。', run: function (a) {
        pPaint(a, 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-n');
        pNote(a, 'gray', '目標：各点を<b>1 つ</b>の数で表し、失う情報をできるだけ少なくすること。');
      }, wait: 3400 },
      { line: [4, 5], say: '<b>共分散行列</b>がこれを要約します。対角成分は各特徴量の分散（3.125）、非対角成分 1.875 は正なので、2 つの特徴量は一緒に動きます。', run: function (a) {
        pPaint(a, pBase + 'tmathml-p-n');
        pNote(a, 'blue', '中心化した X では C = Xᵀ X ÷ n。C[0, 1] &gt; 0：x₁ が大きいと x₂ も大きくなりがちです。');
      }, wait: 3800 },
      { line: [7, 8, 9, 10], say: 'すべての点を直線に影のように射影します。x₁ 軸上では影の分散は <b>3.125</b>。これは x₁ 自身の分散そのものです。', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 0);
        pNote(a, 'gray', '単位方向 u に沿った分散 = uᵀ C u。');
      }, wait: 3600 },
      { line: [10], say: '直線を 20° に回すと、影はさらに広がって <b>4.33</b> になります。直線が点の雲にうまく沿ってきました。', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 20);
        pNote(a, 'gray', 'uᵀ C u = 3.125 + 1.875 × sin(2 × 20°) ≈ 4.33');
      }, wait: 3400 },
      { line: [11], say: '<b>45°</b> で広がりは最大の <b>5.00</b> になります。これ以上データのばらつきを保てる方向はありません。これが<b>第 1 主成分</b>です。', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 45);
        pNote(a, 'green', '影は点をほぼ再現しています。この直線に沿って失うものはわずかです。');
      }, wait: 3800 },
      { line: [13, 14, 15, 16], say: '探索は要りません。その方向は C の<b>固有ベクトル</b>で、C u₁ = 5 u₁ です。C はそれを伸ばすだけで、伸び率 λ₁ = 5 がその方向の分散です。', run: function (a) {
        pPaint(a, pBase + pProj + ' tmathml-p-n'); pProject(a, 45);
        pNote(a, 'purple', 'C @ [1, 1] = [3.125 + 1.875, 1.875 + 3.125] = [5, 5] = 5 × [1, 1]');
      }, wait: 3800 },
      { line: [14], say: '第 2 固有ベクトルは −45° の<b>直交</b>方向で、λ₂ = 1.25。残りの広がりです。共分散の固有ベクトルは必ず直角に交わります。', run: function (a) {
        pPaint(a, 'tmathml-p-plot ' + pDots.join(' ') + ' tmathml-p-cov tmathml-p-line tmathml-p-line2 tmathml-p-ev'); pProject(a, 45);
      }, wait: 3800 },
      { line: [17, 18], say: '全分散は 5 + 1.25 = 6.25 なので、PC1 が <b>80%</b> を説明します。PC1 だけを残せば各点は 1 つの数になり、広がりの 80% が保たれます。', run: function (a) {
        pPaint(a, 'tmathml-p-plot tmathml-p-cov tmathml-p-line ' + pFeet.join(' ') + ' tmathml-p-ev tmathml-p-n'); pProject(a, 45);
        pNote(a, 'green', 'C のトレース = 3.125 + 3.125 = 6.25 = λ₁ + λ₂。寄与率：[0.8, 0.2]。');
      }, wait: 3800 },
      { line: [20], say: 'トレードオフ：先に標準化しないと PCA は<b>単位の大きい</b>特徴量に引っ張られます。見つけられるのは直線的な方向だけで、主成分は特徴量の混合なので説明しにくくなります。', run: function (a) {
        pPaint(a, 'tmathml-p-plot tmathml-p-cov tmathml-p-line ' + pFeet.join(' ') + ' tmathml-p-ev tmathml-p-n'); pProject(a, 45);
        pNote(a, 'red', 'ルール：標準化し、PCA は学習データだけで当てはめ、k は寄与率の曲線で選びます。');
      }, wait: 4000 },
      { line: [13, 17], say: '圧縮、高次元データの可視化、ノイズ除去はどれもこの考え方を使います。', run: function (a) {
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
  var kCardA = ['1 と 10', '0.18（上限 0.2）', '–'];

  S.push({
    level: 'adv', id: 'conditioning-scaling', title: '細い谷：条件数とスケーリング', pillar: '最適化', file: 'conditioning.py',
    tag: '損失のある方向が別の方向よりずっと急だと、勾配降下法は<b>ジグザグ</b>に進み、這うように遅くなります。曲率の比である<b>条件数</b>が、その悪さを予測します。',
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
      I('tmathml-k-card', 470, 24, '<div class="hd">勾配降下法</div><div class="field"><i>曲率</i><b id="tmathml-k-c0">–</b></div>' +
        '<div class="field"><i>学習率</i><b id="tmathml-k-c1">–</b></div><div class="field"><i>L &lt; 0.001 までの回数</i><b id="tmathml-k-c2">–</b></div>', { w: 310, cls: 'card blue hidden' }) +
      T.note('tmathml-k-n', 470, 170, 310, '–', 'gray') +
      I('tmathml-k-fix', 470, 170, '<div class="hd">ほかの対策</div><div class="field"><i>モメンタム</i><b>ジグザグを平均で打ち消す</b></div>' +
        '<div class="field"><i>Adam、RMSProp</i><b>重みごとの歩幅</b></div><div class="field"><i>正規化</i><b>活性値のスケールを保つ</b></div>', { w: 310, cls: 'card purple hidden' }) +
      T.moral('tmathml-k-moral', 398, '丸いお椀は速く学習できる。特徴量をスケーリングしよう'),
    steps: [
      { line: [1, 2], say: '重みは 2 つ、損失は <b>L = ½(w₁² + 10·w₂²)</b>。等高線は細長い楕円で、横切る方向が沿う方向の 10 倍急な細い谷です。', run: function (a) {
        kPaint(a, 'tmathml-k-plot ' + kEll.join(' ') + ' tmathml-k-min tmathml-k-start tmathml-k-n'); kPlace(a, KPATH, 0, false);
        kNote(a, 'gray', '楕円 1 つが損失の 1 つの水準です。最小値は中心 (0, 0)。スタート：(−4, 1)。');
      }, wait: 3600 },
      { line: [4, 5], say: 'スタート地点の勾配は <b>[−4, 10]</b>。最小値の方ではなく、主に谷を<b>横切る</b>方向を指しています。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 1, false); kCard(a, ['1 と 10', '0.18', '–']);
        kNote(a, 'amber', '1 歩目は (−3.28, −0.80) に着地：谷底を飛び越えてしまいました。');
      }, wait: 3600 },
      { line: [6], say: '急な方向が学習率に上限をかけます。曲率 10 なら lr は <b>2 ÷ 10 = 0.2</b> 未満でなければなりません。ここでは 0.18 を使います。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 1, false); kCard(a, kCardA);
        kNote(a, 'red', '0.2 を超えると w₂ は毎回大きくなり、学習は発散します。');
      }, wait: 3600 },
      { line: [7, 8, 9], say: '10 ステップ：w₂ は毎回符号が反転し（×−0.8）、w₁ は<b>這うように</b>進みます（×0.82）。経路は谷を横切ってジグザグします。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 10, false); kCard(a, kCardA);
        kNote(a, 'amber', '10 ステップ後：(−0.55, 0.11)。緩やかな方向が遅い方向です。');
      }, wait: 3800 },
      { line: [11, 12, 13, 14, 15, 16], say: '損失を 13 から 0.001 未満に下げるには <b>24 ステップ</b>かかります。歩幅が急な壁に合わせてあるので、谷底に沿っては臆病すぎるのです。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 10, false); kCard(a, ['1 と 10', '0.18（上限 0.2）', '24']);
        kNote(a, 'amber', 'w₁ は 1 ステップで 0.82 倍にしか縮みません。4 × 0.82ⁿ が十分小さくなるまで待つことになります。');
      }, wait: 3800 },
      { line: [17], say: '<b>条件数</b> κ = 最大 ÷ 最小の曲率 = 10。κ が大きいほど、素の勾配降下法は多くのステップを必要とします。実際のモデルの κ は巨大になり得ます。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH, 10, false); kCard(a, ['1 と 10', '0.18（上限 0.2）', '24']);
        kNote(a, 'purple', 'よくある原因は、スケールが大きく違う特徴量です。その重みの曲率も大きく違ってしまいます。');
      }, wait: 3800 },
      { line: [19, 20, 21], say: 'w₂ を √10 倍にスケールし直すと、お椀は<b>丸く</b>なります。どの勾配も中心を指し、lr は 0.9 まで上げられ、わずか <b>3 ステップ</b>で済みます。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-n'); kPlace(a, KPATH2, 3, true); kCard(a, ['1 と 1', '0.9（上限 2）', '3']);
        kNote(a, 'green', '同じ初期損失（13）、同じアルゴリズム。スケーリングだけで 24 ステップ → <b>3 ステップ</b>。');
      }, wait: 4000 },
      { line: [8], say: '手でスケールし直せないときはオプティマイザが助けてくれます。<b>モメンタム</b>はジグザグを打ち消し、<b>Adam</b> は重みごとに歩幅を与えます。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-fix'); kPlace(a, KPATH, 10, false); kCard(a, ['1 と 10', '0.18（上限 0.2）', '24']);
      }, wait: 3800 },
      { line: [19], say: 'だから入力の標準化は、学習を速くする最も安上がりな方法の 1 つなのです。', run: function (a) {
        kPaint(a, kBase + 'tmathml-k-path tmathml-k-end tmathml-k-fix tmathml-k-moral'); kPlace(a, KPATH2, 3, true); kCard(a, ['1 と 1', '0.9（上限 2）', '3']);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'softmax-cross-entropy': {
      facts: [
        ['ソフトマックス', 'pᵢ = exp(zᵢ) ÷ Σⱼ exp(zⱼ)：正の値で、合計 1、ロジットの順序を保つ'],
        ['平行移動に不変', '任意の定数 c で softmax(z + c) = softmax(z)。だから max(z) を引いても何も変わらない'],
        ['交差エントロピー', '−Σ yᵢ log pᵢ。ワンホットラベルなら −log p(正解クラス)'],
        ['勾配', 'ソフトマックスと交差エントロピーを合わせると ∂loss/∂z = p − y'],
        ['Log-sum-exp', 'log Σ exp(zᵢ) = m + log Σ exp(zᵢ − m)、安定した計算方法']
      ],
      pitfalls: [
        '自分でソフトマックスをかけてから、ロジットを期待する損失関数に確率を渡す：ソフトマックスが二重にかかる。',
        'log(softmax(z)) を 2 段階で計算する：小さな確率が 0 に丸められ、log(0) = −inf になる。',
        'ソフトマックスの出力を較正された確信度と読む：モデルは自信満々に間違えることがある。'
      ],
      uses: [
        'ほぼすべての分類器の最終層、そして言語モデルの次トークン予測。',
        'Transformer のアテンションの重みは、クエリとキーのスコアに対するソフトマックス。',
        '温度：ソフトマックスの前にロジットを T で割ると、出力は鋭く（T &lt; 1）または平らに（T &gt; 1）なる。'
      ],
      interview: [
        { q: 'ソフトマックスで exp の前に最大のロジットを引くのはなぜですか？', a: '大きな数の exp は inf にオーバーフローし、割り算で nan になります。ソフトマックスは平行移動に不変なので、最大値を引いても確率はまったく同じで、最大の exp は exp(0) = 1 になります。' },
        { q: '分類で二乗誤差より交差エントロピーが好まれるのはなぜですか？', a: 'ソフトマックスと組み合わせると勾配が単純な p − y になり、モデルが自信満々に間違えているときも大きいままなので、学習が止まりません。またラベルの負の対数尤度でもあります。' }
      ]
    },
    'pca-eigen': {
      facts: [
        ['共分散行列', '中心化した X で C = Xᵀ X ÷ n。C[i, i] は分散、C[i, j] は共分散'],
        ['固有ベクトル', 'C u = λ u となる方向 u：行列はそれを伸ばすだけ'],
        ['主成分', 'C の固有ベクトルを固有値の順に並べたもの。互いに直交する'],
        ['寄与率', 'λₖ ÷ Σλ：成分 k に沿った分散が全分散に占める割合'],
        ['SVD', 'ライブラリは通常、より安定な X の特異値分解で PCA を計算する']
      ],
      pitfalls: [
        '標準化を省く：円の特徴量が分の特徴量を圧倒するのは、単位のせいでしかない。',
        '学習／テスト分割の前にデータ全体で PCA を当てはめる（データリーク）。',
        'PCA に曲がった構造を期待する：見つかるのは直線的な方向だけ。'
      ],
      uses: [
        '保存や高速なモデルの前に、埋め込みやセンサーデータを圧縮する。',
        '高次元データを 2 次元にプロットして、クラスタや外れ値を探す。',
        '分散が最も小さい成分を捨ててノイズを除去する。'
      ],
      interview: [
        { q: 'PCA で共分散行列の固有値は何を意味しますか？', a: '各固有値は、その固有ベクトルに沿ったデータの分散です。大きい順に並べると成分の順序になり、合計に占める割合が寄与率です。' },
        { q: '成分の数はどう選びますか？', a: '累積寄与率をプロットして目標（例えば 90〜95%）に届く最小の k を選ぶか、その成分を使うモデルの検証性能で k を選びます。' }
      ]
    },
    'conditioning-scaling': {
      facts: [
        ['曲率', 'ある方向で傾きがどれだけ速く変わるか（2 階微分）。ここでは 1 と 10'],
        ['条件数', 'κ = 最大 ÷ 最小の曲率（ヘッセ行列の固有値）。κ = 1 は丸いお椀'],
        ['歩幅の上限', '素の勾配降下法が安定するには lr &lt; 2 ÷（最大の曲率）が必要'],
        ['モメンタム', '前のステップの一部を加える。行き来する成分は打ち消し合い、一定の成分は積み上がる'],
        ['Adam', '各重みのステップを勾配の大きさの移動推定値で割る：重みごとの歩幅']
      ],
      pitfalls: [
        '細い谷での遅い学習を学習率を上げて直そうとする：急な方向が発散する。',
        '後から追加した特徴量のスケーリングを忘れ、ある入力だけ範囲が急に巨大になる。',
        '入力が標準化されていないだけなのに、学習の遅さをモデル構造のせいにする。'
      ],
      uses: [
        '線形モデル、SVM、ニューラルネットワークの前に入力を標準化する。',
        '深いネットワーク内のバッチ正規化やレイヤー正規化が、各層の条件を良く保つ。',
        'オプティマイザの選択：Adam は条件の悪さに強いので、よく使われる既定値。'
      ],
      interview: [
        { q: '特徴量のスケーリングで勾配降下法が速くなるのはなぜですか？', a: 'スケールが大きく違う特徴量は、曲率が大きく違う損失曲面を作ります。最大の曲率が学習率を制限するので、平らな方向の進みが遅くなります。スケーリングでお椀が丸くなれば、1 つの学習率がどの方向にも合います。' },
        { q: 'ジグザグする損失の経路から何がわかりますか？', a: '学習率が急な方向で決まる上限に近く、ほかの方向は緩やか、つまり問題の条件が悪い状態です。学習率を少し下げる、モメンタムを加える、適応的なオプティマイザを使う、または入力をスケールし直します。' }
      ]
    }
  });
})();
