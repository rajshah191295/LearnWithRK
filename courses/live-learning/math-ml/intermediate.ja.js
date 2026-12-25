/* Math for ML track: Intermediate lessons (level 'mid').
 * Gradient descent and the learning rate, the chain rule as backpropagation, mean / variance / feature scaling.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tmathml- (CSS: core.css + intermediate.css).
 * Uses the prose-free helpers window.TMML from core.js (loaded first).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TMML, f = T.f;
  var S = [];

  /* ======================= 1. Gradient descent ======================= */
  var GL = function (w) { return (w - 3) * (w - 3) + 1; };
  var GD = function (w) { return 2 * (w - 3); };
  var GLR = [0.1, 0.45, 1.0, 1.05];
  var GSEQ = GLR.map(function (lr) {
    var w = 0, out = [];
    for (var k = 0; k < 6; k++) { out.push(w); w = w - lr * GD(w); }
    return out;
  });
  var r4 = function (v) { return Math.round(v * 10000) / 10000; };
  if (GSEQ[0].map(r4).join() !== '0,0.6,1.08,1.464,1.7712,2.017' || GSEQ[1].slice(0, 4).map(r4).join() !== '0,2.7,2.97,2.997' ||
    GSEQ[2].slice(0, 4).map(r4).join() !== '0,6,0,6' || GSEQ[3].slice(0, 4).map(r4).join() !== '0,6.3,-0.63,6.993' ||
    GL(GSEQ[3][3]).toFixed(2) !== '16.94' || GL(GSEQ[0][5]).toFixed(2) !== '1.97') throw new Error('gradient-descent: data');
  var GO = [108, 370], GSX = 48, GSY = 16;
  var gx = function (w) { return GO[0] + w * GSX; }, gy = function (l) { return GO[1] - l * GSY; };
  var gCurve = []; for (var w1 = -1.2; w1 <= 7.21; w1 += 0.1) gCurve.push([gx(w1), gy(GL(w1))]);
  var gPts = [0, 1, 2, 3, 4, 5].map(function (k) { return 'tmathml-g-p' + k; });
  var gRows = [0, 1, 2, 3, 4, 5].map(function (k) { return 'tmathml-g-r' + k; });
  var gSum = [0, 1, 2, 3].map(function (k) { return 'tmathml-g-s' + k; });
  var gAll = 'tmathml-g-plot tmathml-g-path ' + gPts.join(' ') + ' tmathml-g-hd ' + gRows.join(' ') + ' tmathml-g-shd ' + gSum.join(' ') +
    ' tmathml-g-n tmathml-g-vec tmathml-g-moral';
  var gPaint = T.paint(gAll);
  var gBase = 'tmathml-g-plot tmathml-g-path tmathml-g-hd tmathml-g-n ';
  /* show the first n points of sequence s, fill the table, draw the jumps */
  var gRun = function (a, s, n) {
    var seq = GSEQ[s], pts = [];
    for (var k = 0; k < 6; k++) {
      var w = seq[Math.min(k, n - 1)];
      pts.push([gx(w), gy(GL(w))]);
      T.at(a, gPts[k], gx(w), gy(GL(w)));
      a.text(gRows[k] + 'w', k < n ? f(r4(seq[k]), 3) : '');
      a.text(gRows[k] + 'd', k < n ? f(GD(seq[k]), 2) : '');
      a.text(gRows[k] + 'l', k < n ? f(GL(seq[k]), 2) : '');
    }
    T.d(a, 'tmathml-g-path', T.poly(pts));
    T.tone(a, gPts.join(' '), s === 3 ? 'red' : '');
    return gPts.slice(0, n).join(' ') + ' ' + gRows.slice(0, n).join(' ');
  };
  var gNote = function (a, tone, html) { T.tone(a, 'tmathml-g-n', tone); a.text('tmathml-g-n', html); };

  S.push({
    level: 'mid', id: 'gradient-descent', title: '勾配降下法と学習率', pillar: '最適化', file: 'descent.py',
    tag: '<b>勾配降下法</b>は 1 つのルールを繰り返すだけです：傾きと逆に進む。<b>学習率</b>が、這うように進むか、たどり着くか、跳ね返るか、爆発するかを決めます。',
    code: [
      'def L(w):  return (w - 3)**2 + 1',
      'def dL(w): return 2 * (w - 3)',
      '',
      'def descend(w, lr, steps):',
      '    for k in range(steps):',
      '        w = w - lr * dL(w)       # step against the slope',
      '        print(k + 1, round(w, 4), round(L(w), 4))',
      '    return w',
      '',
      'descend(0.0, lr=0.1, steps=5)   # w: 0.6 1.08 1.464 1.7712 2.017',
      'descend(0.0, lr=0.45, steps=3)  # w: 2.7 2.97 2.997',
      'descend(0.0, lr=1.0, steps=3)   # w: 6.0 0.0 6.0  (bounces)',
      'descend(0.0, lr=1.05, steps=3)  # w: 6.3 -0.63 6.993  (blows up)',
      '',
      '# many weights: the gradient is a vector',
      'import numpy as np',
      'w = np.array([0.0, 0.0])',
      'grad = np.array([-6.0, 2.0])     # dL/dw1, dL/dw2',
      'w = w - 0.1 * grad               # [ 0.6 -0.2]'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-g-plot" class="hidden">' + T.grid(GO[0], GO[1], GSX, -1, 7, 0, 0) +
        [3, 6, 9, 12, 15, 18].map(function (l) { return '<path class="tmathml-grid" d="' + T.seg(gx(-1), gy(l), gx(7), gy(l)) + '"/>'; }).join('') +
        '<path class="tmathml-axis" d="' + T.seg(gx(0), gy(0), gx(0), gy(18.5)) + '"/>' +
        '<path class="tmathml-curve blue" d="' + T.poly(gCurve) + '"/></g>' +
      T.path('tmathml-g-path', T.poly([[gx(0), gy(10)], [gx(0), gy(10)], [gx(0), gy(10)], [gx(0), gy(10)], [gx(0), gy(10)], [gx(0), gy(10)]]), 'tmathml-sec hidden') +
      gPts.map(function (id, k) { return T.dot(id, gx(0), gy(10), k ? 6 : 7, 'tmathml-pt hidden'); }).join('')) +
      [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(function (w) { return I('tmathml-g-x' + (w + 1), gx(w) - 5, gy(0) + 6, f(w, 0), { cls: 'tmathml-tick' }); }).join('') +
      I('tmathml-g-xl', gx(7) + 10, gy(0) - 10, 'w', { cls: 'tmathml-tick' }) +
      I('tmathml-g-yl', gx(0) + 8, gy(18.5) - 6, 'L(w) = (w − 3)² + 1', { cls: 'label' }) +
      T.row('tmathml-g-hd', 470, 24, 310, [[34, 'k', '', 'c'], [78, 'w', '', 'r'], [76, 'L′(w)', '', 'r'], [76, 'L(w)', '', 'r']], 'tmathml-th') +
      gRows.map(function (id, k) {
        return T.row(id, 470, 54 + k * 34, 310, [[34, String(k), '', 'c m'], [78, '', id + 'w', 'r m b'], [76, '', id + 'd', 'r m'], [76, '', id + 'l', 'r m']], 'gray');
      }).join('') +
      T.row('tmathml-g-shd', 470, 24, 310, [[56, 'lr', '', 'm'], [104, '1 回あたりの倍率', '', 'r'], [110, '結果', '', 'r']], 'tmathml-th') +
      [['0.1', '0.8', '遅いが安定', 'green'], ['0.45', '0.1', '速い', 'green'], ['1.0', '−1', '跳ね返る', 'amber'], ['1.05', '−1.1', '発散', 'red']].map(function (r, k) {
        return T.row(gSum[k], 470, 54 + k * 34, 310, [[56, r[0], '', 'm b'], [104, r[1], '', 'r m'], [110, r[2], '', 'r']], r[3]);
      }).join('') +
      T.note('tmathml-g-n', 470, 268, 310, '–', 'gray') +
      I('tmathml-g-vec', 470, 196, '<div class="hd">多くの重み</div><div class="field"><i>w</i><b>[0, 0]</b></div>' +
        '<div class="field"><i>∇L</i><b>[−6, 2]</b></div><div class="field"><i>w − 0.1 ∇L</i><b>[0.6, −0.2]</b></div>', { w: 310, cls: 'card purple hidden' }) +
      T.moral('tmathml-g-moral', 398, '勾配と逆に、曲線が受け止められる歩幅で進む'),
    steps: [
      { line: [0, 1], say: '当て推量の <b>w = 0</b> から始めます。そこでの損失は 10、傾きは L′(0) = <b>−6</b>：下り坂は右です。', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 1));
        gNote(a, 'gray', '微分のレッスンと同じ損失です。最小値は w = 3、L = 1。');
      }, wait: 3400 },
      { line: [3, 4, 5], say: '更新ルール：<b>w ← w − lr × L′(w)</b>。学習率 0.1 なら 0 − 0.1 × (−6) = <b>0.6</b>。', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 2));
        gNote(a, 'blue', 'w = 0 − 0.1 × (−6) = <b>0.6</b>。マイナス記号が「上り」を「下り」に変えます。');
      }, wait: 3600 },
      { line: [9], say: '繰り返します。5 ステップ後に w = 2.017、損失は 10 から <b>1.97</b> まで下がりました。', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 6));
        gNote(a, 'blue', '損失：10 → 6.76 → 4.69 → 3.36 → 2.51 → <b>1.97</b>');
      }, wait: 3600 },
      { line: [5], say: '谷底に近づくと傾きが小さくなるので、歩幅は<b>ひとりでに縮みます</b>（0.6、0.48、0.38 …）。毎回 w = 3 までの距離の 0.8 が残ります。', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 6));
        gNote(a, 'green', '最小値までの距離は 1 ステップで ×(1 − 2 × lr)：1 − 2 × 0.1 = <b>0.8</b>。');
      }, wait: 3800 },
      { line: [10], say: '学習率を <b>0.45</b> に上げると、w は 2.7、2.97、2.997 と跳び、3 ステップでほぼ到着します。', run: function (a) {
        gPaint(a, gBase + gRun(a, 1, 4));
        gNote(a, 'green', '1 − 2 × 0.45 = <b>0.1</b>：毎回距離の 10 分の 1 しか残りません。');
      }, wait: 3600 },
      { line: [11], say: '<b>lr = 1.0</b> では毎回鏡の位置まで行き過ぎます：0 → 6 → 0 → 6。損失はずっと 10 のままです。', run: function (a) {
        gPaint(a, gBase + gRun(a, 2, 4));
        gNote(a, 'amber', '1 − 2 × 1.0 = <b>−1</b>：同じ距離で反対側へ。学習が止まったように見えます。');
      }, wait: 3600 },
      { line: [12], say: '<b>lr = 1.05</b> では行き過ぎが毎回大きくなります。損失は 10 → 11.89 → 14.18 → 16.94 と増え、学習は<b>発散</b>します。', run: function (a) {
        gPaint(a, gBase + gRun(a, 3, 4));
        gNote(a, 'red', '1 − 2 × 1.05 = <b>−1.1</b>：距離が毎回 10% ずつ増え、やがてオーバーフローします。');
      }, wait: 3800 },
      { line: [9, 10, 11, 12], say: '1 つのルールで 4 つの実行をすべて説明できます。急な曲線（2 階微分が大きい）ほど学習率を<b>小さく</b>する必要があり、ここでは 1.0 未満なら収束します。', run: function (a) {
        gPaint(a, 'tmathml-g-plot tmathml-g-shd ' + gSum.join(' ') + ' tmathml-g-n');
        gNote(a, 'blue', '|1 − lr × 曲率| &lt; 1 なら安定。ここでの曲率は 2 なので lr &lt; <b>2 ÷ 2 = 1</b>。実際には 0.001、0.01、0.1 と試して損失を見ます。');
      }, wait: 4000 },
      { line: [14, 15, 16, 17, 18], say: '実際のモデルには何百万もの重みがあります。<b>勾配</b> ∇L はそのすべての傾きを並べたベクトルで、同じルールがすべての重みを一度に動かします。', run: function (a) {
        gPaint(a, 'tmathml-g-plot tmathml-g-shd ' + gSum.join(' ') + ' tmathml-g-vec');
      }, wait: 3800 },
      { line: [5], say: 'ネットワークの学習とは、このループを何百万回も回すことです。', run: function (a) {
        gPaint(a, 'tmathml-g-plot tmathml-g-shd ' + gSum.join(' ') + ' tmathml-g-vec tmathml-g-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Chain rule = backpropagation ======================= */
  var CX = 2, CT = 4, CW = 0.5, CB = 1, CLR = 0.05;
  var cU = CW * CX, cZ = cU + CB, cE = cZ - CT, cL = cE * cE;
  var gE = 2 * cE, gZ = gE, gU = gZ, gW = gU * CX, gB = gZ, gX = gU * CW;
  var cW2 = CW - CLR * gW, cB2 = CB - CLR * gB, cL2 = Math.pow(cW2 * CX + cB2 - CT, 2);
  if (cU !== 1 || cZ !== 2 || cE !== -2 || cL !== 4 || gE !== -4 || gW !== -8 || gB !== -4 || gX !== -2 ||
    !T.near(cW2, 0.9) || !T.near(cB2, 1.2) || !T.near(cL2, 1)) throw new Error('chain-rule-backprop: data');
  var cNodes = ['x', 'w', 'b', 'mul', 'add', 'err', 'loss'];
  var cNode = function (k, x, y, w, hd, tone, grad) {
    return I('tmathml-c-' + k, x, y, '<div class="hd">' + hd + '</div><div class="field"><i>値</i><b id="tmathml-c-' + k + 'v">?</b></div>' +
      (grad ? '<div class="field tmathml-gf"><i>勾配</i><b id="tmathml-c-' + k + 'g"></b></div>' : ''), { w: w, cls: 'card tmathml-node ' + tone + ' hidden' });
  };
  /* forward wires (blue) and backward wires (red, below them) */
  var CF = [['f0', 130, 62, 196, 116], ['f1', 130, 172, 196, 136], ['f2', 316, 128, 356, 176], ['f3', 130, 282, 356, 200], ['f4', 476, 186, 516, 186], ['f5', 636, 186, 666, 186]];
  var CBK = [['k0', 196, 150, 130, 186], ['k1', 356, 192, 316, 142], ['k2', 356, 214, 130, 296], ['k3', 516, 200, 476, 200], ['k4', 666, 200, 636, 200]];
  var cFw = CF.map(function (r) { return 'tmathml-c-' + r[0]; }).join(' ');
  var cBw = CBK.map(function (r) { return 'tmathml-c-' + r[0]; });
  var cAll = cNodes.map(function (k) { return 'tmathml-c-' + k; }).join(' ') + ' ' + cFw + ' ' + cBw.join(' ') + ' tmathml-c-n tmathml-c-chain tmathml-c-moral';
  var cPaint = T.paint(cAll);
  var cBase = cNodes.map(function (k) { return 'tmathml-c-' + k; }).join(' ') + ' ' + cFw + ' tmathml-c-n ';
  var CV = { x: CX, w: CW, b: CB, mul: cU, add: cZ, err: cE, loss: cL };
  /* fill values of the first nf forward nodes and the gradients listed */
  var cFill = function (a, fwd, grads, vals) {
    vals = vals || CV;
    cNodes.forEach(function (k) {
      a.text('tmathml-c-' + k + 'v', fwd.indexOf(k) >= 0 ? f(vals[k], vals[k] % 1 ? 1 : 0) : '?');
      if (k !== 'x') a.text('tmathml-c-' + k + 'g', grads[k] == null ? '' : f(grads[k], 0));
    });
    a.rm(cNodes.map(function (k) { return 'tmathml-c-' + k; }), 'glow');
  };
  var cNote = function (a, tone, html) { T.tone(a, 'tmathml-c-n', tone); a.text('tmathml-c-n', html); };
  var ALLF = ['x', 'w', 'b', 'mul', 'add', 'err', 'loss'];
  var GR = { loss: 1, err: gE, add: gZ, mul: gU, w: gW, b: gB };

  S.push({
    level: 'mid', id: 'chain-rule-backprop', title: '連鎖律こそが誤差逆伝播', pillar: '微積分', file: 'backprop.py',
    tag: 'モデルは小さなステップの連鎖です。<b>順伝播</b>で損失を計算し、<b>逆伝播</b>で局所的な傾きを右から左へ掛け合わせて、すべての重みの勾配を求めます。',
    code: [
      'x, t = 2.0, 4.0                # input, target',
      'w, b = 0.5, 1.0                # weights',
      '',
      '# forward pass: left to right',
      'u = w * x                      # 1.0',
      'z = u + b                      # 2.0',
      'e = z - t                      # -2.0',
      'L = e ** 2                     # 4.0',
      '',
      '# backward pass: right to left',
      'dL_de = 2 * e                  # -4.0',
      'dL_dz = dL_de * 1              # de/dz = 1',
      'dL_du = dL_dz * 1              # dz/du = 1',
      'dL_dw = dL_du * x              # du/dw = x  -> -8.0',
      'dL_db = dL_dz * 1              # dz/db = 1  -> -4.0',
      '',
      'lr = 0.05',
      'w, b = w - lr * dL_dw, b - lr * dL_db   # 0.9 1.2',
      'print((w * x + b - t) ** 2)    # 1.0 (was 4.0)'
    ].join('\n'),
    html: T.svg(
      CF.map(function (r) { return T.vec('tmathml-c-' + r[0], r[1], r[2], r[3], r[4], 'blue'); }).join('') +
      CBK.map(function (r) { return T.vec('tmathml-c-' + r[0], r[1], r[2], r[3], r[4], 'red'); }).join('')) +
      cNode('x', 30, 24, 100, 'x（入力）', 'gray', false) +
      cNode('w', 30, 124, 100, 'w', 'purple', true) +
      cNode('b', 30, 234, 100, 'b', 'purple', true) +
      cNode('mul', 196, 80, 120, 'u = w · x', 'blue', true) +
      cNode('add', 356, 140, 120, 'z = u + b', 'blue', true) +
      cNode('err', 516, 140, 120, 'e = z − 4', 'blue', true) +
      cNode('loss', 666, 140, 114, 'L = e²', 'amber', true) +
      T.note('tmathml-c-n', 190, 284, 590, '–', 'gray') +
      I('tmathml-c-chain', 190, 340, '∂L/∂w = <span class="tmathml-chip red">−4</span> × <span class="tmathml-chip gray">1</span> × <span class="tmathml-chip gray">1</span> × ' +
        '<span class="tmathml-chip blue">x = 2</span> = <span class="tmathml-chip purple">−8</span>', { cls: 'tmathml-chainrow hidden' }) +
      T.moral('tmathml-c-moral', 398, '逆伝播 = 連鎖律を、1 ノードずつ、右から左へ'),
    steps: [
      { line: [0, 1], say: '1 個のニューロンを小さなステップの連鎖として見ます：<b>u = w·x</b>、<b>z = u + b</b>、<b>e = z − t</b>、<b>L = e²</b>。入力 x = 2、目標 t = 4。', run: function (a) {
        cPaint(a, cBase); cFill(a, ['x', 'w', 'b'], {});
        cNote(a, 'gray', '各箱は傾きがわかっている単純なことを 1 つするだけ。逆伝播に必要なのはそれだけです。');
      }, wait: 3600 },
      { line: [3, 4, 5], say: '<b>順伝播</b>は左から右へ進みます。u = 0.5 × 2 = 1、次に z = 1 + 1 = <b>2</b>。', run: function (a) {
        cPaint(a, cBase); cFill(a, ['x', 'w', 'b', 'mul', 'add'], {});
        a.add('tmathml-c-add', 'glow');
        cNote(a, 'blue', '順伝播：各箱は自分の値を保存します。逆伝播でそれが必要になります。');
      }, wait: 3400 },
      { line: [6, 7], say: '予測は 2 ですが目標は 4 なので、e = −2、損失は <b>L = 4</b> です。', run: function (a) {
        cPaint(a, cBase); cFill(a, ALLF, {});
        a.add('tmathml-c-loss', 'glow');
        cNote(a, 'amber', 'L = (2 − 4)² = <b>4</b>。問い：損失を小さくするには w と b をどう変えればよいか？');
      }, wait: 3400 },
      { line: [9, 10], say: '<b>逆伝播</b>は損失から始まります。L = e² なので ∂L/∂e = 2e = <b>−4</b>。', run: function (a) {
        cPaint(a, cBase + 'tmathml-c-k4'); cFill(a, ALLF, { loss: 1, err: gE });
        a.add('tmathml-c-err', 'glow');
        cNote(a, 'red', 'e² の局所的な傾きは 2e = 2 × (−2) = <b>−4</b>：e を上げると損失が下がります。');
      }, wait: 3600 },
      { line: [11, 12], say: 't を引く箱と b を足す箱の局所的な傾きは <b>1</b> なので、勾配はそのまま通り抜けます：∂L/∂z = ∂L/∂u = −4。', run: function (a) {
        cPaint(a, cBase + 'tmathml-c-k4 tmathml-c-k3 tmathml-c-k1'); cFill(a, ALLF, { loss: 1, err: gE, add: gZ, mul: gU });
        a.add('tmathml-c-add tmathml-c-mul', 'glow');
        cNote(a, 'red', '連鎖律：入ってくる勾配 = 出ていく勾配 × 局所的な傾き = −4 × 1 = <b>−4</b>。');
      }, wait: 3600 },
      { line: [13], say: '掛け算の箱では、w·x の w に関する局所的な傾きは <b>x = 2</b> なので、∂L/∂w = −4 × 2 = <b>−8</b>。', run: function (a) {
        cPaint(a, cBase + 'tmathml-c-k4 tmathml-c-k3 tmathml-c-k1 tmathml-c-k0'); cFill(a, ALLF, { loss: 1, err: gE, add: gZ, mul: gU, w: gW });
        a.add('tmathml-c-w', 'glow');
        cNote(a, 'red', 'だから順伝播は値を保存しておくのです。w の勾配には x が必要です。');
      }, wait: 3600 },
      { line: [14], say: 'b は傾き 1 で足し算の箱に加わるので、∂L/∂b = <b>−4</b>。これですべての重みに勾配が揃いました。', run: function (a) {
        cPaint(a, cBase + cBw.join(' ')); cFill(a, ALLF, GR);
        a.add('tmathml-c-b', 'glow');
        cNote(a, 'red', '順伝播 1 回 + 逆伝播 1 回で、重みがいくつあっても<b>すべて</b>の重みの勾配が得られます。');
      }, wait: 3600 },
      { line: [10, 11, 12, 13], say: '式で書けば、ただの<b>連鎖律</b>です。L から w へ戻る経路に沿って局所的な傾きを掛け合わせます。', run: function (a) {
        cPaint(a, cBase + cBw.join(' ') + ' tmathml-c-chain'); cFill(a, ALLF, GR);
        cNote(a, 'purple', '∂L/∂w = ∂L/∂e · ∂e/∂z · ∂z/∂u · ∂u/∂w');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'lr 0.05 で勾配降下を 1 ステップ：w = 0.5 + 0.4 = <b>0.9</b>、b = 1 + 0.2 = <b>1.2</b>。もう一度順伝播すると、損失は 4 から <b>1</b> に下がります。', run: function (a) {
        cPaint(a, cBase);
        cFill(a, ALLF, {}, { x: CX, w: cW2, b: cB2, mul: cW2 * CX, add: cW2 * CX + cB2, err: cW2 * CX + cB2 - CT, loss: cL2 });
        a.add('tmathml-c-loss', 'glow');
        cNote(a, 'green', 'w − 0.05 × (−8) = 0.9 · b − 0.05 × (−4) = 1.2 · 新しい L = (3 − 4)² = <b>1</b>');
      }, wait: 4000 },
      { line: [9], say: 'PyTorch の <b>loss.backward()</b> は、何百万個もの箱に対してまさにこれをしています。', run: function (a) {
        cPaint(a, cBase + cBw.join(' ') + ' tmathml-c-moral'); cFill(a, ALLF, GR);
        cNote(a, 'gray', '自動微分は順伝播の箱を記録し、それを逆にたどって局所的な傾きを掛け合わせます。');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Mean, variance, scaling ======================= */
  var ZA = [12, 15, 9, 18, 16];
  var ZB = [1800, 2600, 3000, 4200, 3400];
  var mean = function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; };
  var pvar = function (v) { var m = mean(v); return mean(v.map(function (x) { return (x - m) * (x - m); })); };
  var ZAM = mean(ZA), ZAV = pvar(ZA), ZAS = Math.sqrt(ZAV), ZBM = mean(ZB), ZBS = Math.sqrt(pvar(ZB));
  var ZAD = ZA.map(function (x) { return x - ZAM; });
  var ZAZ = ZA.map(function (x) { return (x - ZAM) / ZAS; }), ZBZ = ZB.map(function (x) { return (x - ZBM) / ZBS; });
  if (ZAM !== 14 || ZAV !== 10 || ZAS.toFixed(2) !== '3.16' || ZAD.join() !== '-2,1,-5,4,2' || ZBM !== 3000 || ZBS !== 800 ||
    ZAZ.map(function (v) { return v.toFixed(2); }).join() !== '-0.63,0.32,-1.58,1.26,0.63' || ZBZ.join() !== '-1.5,-0.5,0,1.5,0.5' ||
    ((20 - ZAM) / ZAS).toFixed(2) !== '1.90' || ZA.filter(function (x) { return Math.abs(x - ZAM) < ZAS; }).length !== 3) throw new Error('scaling-statistics: data');
  var zax = function (v) { return 60 + (v - 6) * 24; }, zbx = function (v) { return 60 + (v - 1000) * 0.084; }, zzx = function (v) { return 228 + v * 80; };
  var ZYA = 80, ZYB = 260, ZYZ = 350;
  var zDots = ZA.map(function (v, k) { return 'tmathml-z-a' + k; }).concat(ZB.map(function (v, k) { return 'tmathml-z-b' + k; }));
  var zDevs = ZA.map(function (v, k) { return 'tmathml-z-d' + k; });
  var zRows = [0, 1, 2, 3, 4].map(function (k) { return 'tmathml-z-r' + k; });
  var zAll = 'tmathml-z-la tmathml-z-lal ' + zDots.slice(0, 5).join(' ') + ' tmathml-z-mu tmathml-z-mul ' + zDevs.join(' ') + ' tmathml-z-band ' +
    'tmathml-z-lb tmathml-z-lbl ' + zDots.slice(5).join(' ') + ' tmathml-z-lz tmathml-z-lzl tmathml-z-hd ' + zRows.join(' ') + ' tmathml-z-tot tmathml-z-n tmathml-z-moral';
  var zPaint = T.paint(zAll);
  var zLineA = 'tmathml-z-la tmathml-z-lal ' + zDots.slice(0, 5).join(' ');
  var zLineB = 'tmathml-z-lb tmathml-z-lbl ' + zDots.slice(5).join(' ');
  var zTable = 'tmathml-z-hd ' + zRows.join(' ');
  /* dots back on their own lines, or on the z line */
  var zPlace = function (a, onZ) {
    ZA.forEach(function (v, k) { T.at(a, 'tmathml-z-a' + k, onZ ? zzx(ZAZ[k]) : zax(v), onZ ? ZYZ - 9 : ZYA); });
    ZB.forEach(function (v, k) { T.at(a, 'tmathml-z-b' + k, onZ ? zzx(ZBZ[k]) : zbx(v), onZ ? ZYZ + 9 : ZYB); });
  };
  var zFill = function (a, head, cols) {
    head.forEach(function (h, j) { a.text('tmathml-z-h' + j, h); });
    zRows.forEach(function (id, k) { cols.forEach(function (c, j) { a.text(id + 'c' + j, c[k]); }); });
  };
  var zHeadA = ['x（分）', 'x − 14', '(x − 14)²'];
  var zColsA = function (n) {
    return [ZA.map(function (v) { return String(v); }), ZAD.map(function (v) { return n > 0 ? f(v, 0) : ''; }), ZAD.map(function (v) { return n > 1 ? String(v * v) : ''; })];
  };
  var zNote = function (a, tone, html) { T.tone(a, 'tmathml-z-n', tone); a.text('tmathml-z-n', html); };
  /* tick labels of one number line, in one box; the unit name sits after the last tick */
  var zTicks = function (id, y, vals, xf, unit, tone) {
    return I(id, 0, y, vals.map(function (v) {
      return '<span class="tmathml-tick" style="position:absolute;top:0;left:' + T.r(xf(v) - 14) + 'px;width:28px;text-align:center">' + (v >= 1000 ? v.toLocaleString('en-US') : f(v, 0)) + '</span>';
    }).join('') + '<span class="tmathml-tag ' + tone + '" style="position:absolute;top:0;left:' + T.r(xf(vals[vals.length - 1]) + 22) + 'px">' + unit + '</span>', { w: 480, h: 16, cls: 'hidden' });
  };

  S.push({
    level: 'mid', id: 'scaling-statistics', title: '平均・分散・特徴量のスケーリング', pillar: '統計', file: 'scaling.py',
    tag: '<b>平均</b>は中心、<b>標準偏差</b>はそこからの典型的な距離です。標準偏差で割れば、分単位の特徴量も円単位の特徴量も<b>同じ尺度</b>になります。',
    code: [
      'import numpy as np',
      'mins = np.array([12, 15, 9, 18, 16])     # delivery time (min)',
      '',
      'mu = mins.mean()                         # 70 / 5 = 14.0',
      'dev = mins - mu                          # [-2  1 -5  4  2], sums to 0',
      'var = (dev ** 2).mean()                  # 50 / 5 = 10.0  (= np.var)',
      'sd = np.sqrt(var)                        # 3.162  (= np.std)',
      '',
      'yen = np.array([1800, 2600, 3000, 4200, 3400])  # order value',
      'print(yen.mean(), yen.std())             # 3000.0 800.0',
      '',
      'z_min = (mins - mu) / sd                 # [-0.63 0.32 -1.58 1.26 0.63]',
      'z_yen = (yen - yen.mean()) / yen.std()   # [-1.5 -0.5  0.   1.5  0.5]',
      '',
      '# fit on training rows only, reuse on new rows',
      'train_mu, train_sd = mu, sd',
      'new = np.array([20])',
      'print((new - train_mu) / train_sd)       # [1.897]'
    ].join('\n'),
    html: T.svg(
      '<path id="tmathml-z-band" class="mv tmathml-area amber hidden" d="M ' + T.r(zax(ZAM - ZAS)) + ' ' + (ZYA - 14) + ' L ' + T.r(zax(ZAM + ZAS)) + ' ' + (ZYA - 14) +
        ' L ' + T.r(zax(ZAM + ZAS)) + ' ' + (ZYA + 14) + ' L ' + T.r(zax(ZAM - ZAS)) + ' ' + (ZYA + 14) + ' Z"/>' +
      '<g id="tmathml-z-la" class="hidden"><path class="tmathml-axis" d="' + T.seg(zax(6), ZYA, zax(20), ZYA) + '"/>' +
        [6, 8, 10, 12, 14, 16, 18, 20].map(function (v) { return '<path class="tmathml-axis" d="' + T.seg(zax(v), ZYA - 4, zax(v), ZYA + 4) + '"/>'; }).join('') + '</g>' +
      '<g id="tmathml-z-lb" class="hidden"><path class="tmathml-axis" d="' + T.seg(zbx(1000), ZYB, zbx(5000), ZYB) + '"/>' +
        [1000, 2000, 3000, 4000, 5000].map(function (v) { return '<path class="tmathml-axis" d="' + T.seg(zbx(v), ZYB - 4, zbx(v), ZYB + 4) + '"/>'; }).join('') + '</g>' +
      '<g id="tmathml-z-lz" class="hidden"><path class="tmathml-axis" d="' + T.seg(zzx(-2), ZYZ, zzx(2), ZYZ) + '"/>' +
        [-2, -1, 0, 1, 2].map(function (v) { return '<path class="tmathml-axis" d="' + T.seg(zzx(v), ZYZ - 4, zzx(v), ZYZ + 4) + '"/>'; }).join('') + '</g>' +
      '<path id="tmathml-z-mu" class="mv tmathml-tan hidden" d="' + T.seg(zax(ZAM), ZYA - 24, zax(ZAM), ZYA + 116) + '"/>' +
      ZAD.map(function (d, k) {
        var y = ZYA + 30 + k * 18;
        return '<path id="tmathml-z-d' + k + '" class="mv tmathml-vec ' + (d < 0 ? 'red' : 'green') + ' hidden" d="' + T.seg(zax(ZAM), y, zax(ZA[k]), y) + '"/>';
      }).join('') +
      ZA.map(function (v, k) { return T.dot('tmathml-z-a' + k, zax(v), ZYA, 7, 'tmathml-ptb hidden'); }).join('') +
      ZB.map(function (v, k) { return T.dot('tmathml-z-b' + k, zbx(v), ZYB, 7, 'tmathml-pt hidden'); }).join('')) +
      zTicks('tmathml-z-lal', ZYA + 10, [6, 10, 14, 18, 20], zax, '分', 'blue') +
      I('tmathml-z-mul', zax(ZAM) - 30, ZYA - 46, '平均 14', { cls: 'tmathml-tag green hidden' }) +
      zTicks('tmathml-z-lbl', ZYB + 10, [1000, 3000, 5000], zbx, '円', 'amber') +
      zTicks('tmathml-z-lzl', ZYZ + 22, [-2, -1, 0, 1, 2], zzx, 'z スコア', 'purple') +
      T.row('tmathml-z-hd', 490, 24, 290, [[80, '', 'tmathml-z-h0', 'r'], [90, '', 'tmathml-z-h1', 'r'], [90, '', 'tmathml-z-h2', 'r']], 'tmathml-th') +
      zRows.map(function (id, k) {
        return T.row(id, 490, 54 + k * 32, 290, [[80, '', id + 'c0', 'r m b'], [90, '', id + 'c1', 'r m'], [90, '', id + 'c2', 'r m']], 'gray');
      }).join('') +
      I('tmathml-z-tot', 490, 216, '<span id="tmathml-z-tott">–</span>', { w: 290, cls: 'tmathml-tr green hidden' }) +
      T.note('tmathml-z-n', 490, 262, 290, '–', 'gray') +
      T.moral('tmathml-z-moral', 398, '平均で中心をそろえ、標準偏差で尺度をそろえる'),
    steps: [
      { line: [1], say: '5 件の配達にかかった時間は <b>12、15、9、18、16 分</b>。数直線上で、真ん中のまわりに散らばっています。', run: function (a) {
        zPaint(a, zLineA + ' ' + zTable); zPlace(a, false); zFill(a, zHeadA, zColsA(0));
      }, wait: 3200 },
      { line: [3], say: '<b>平均</b>は合計を個数で割ったもの：70 ÷ 5 = <b>14</b>。点のつり合いの位置です。', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul ' + zTable + ' tmathml-z-tot'); zPlace(a, false); zFill(a, zHeadA, zColsA(0));
        a.text('tmathml-z-tott', 'Σx = 70 · 平均 = 70 ÷ 5 = <b>14</b>');
      }, wait: 3400 },
      { line: [4], say: '<b>偏差</b>は平均からの距離です：−2、1、−5、4、2。合計は必ず <b>0</b> になるので、そのまま平均しても何もわかりません。', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul ' + zDevs.join(' ') + ' ' + zTable + ' tmathml-z-tot'); zPlace(a, false); zFill(a, zHeadA, zColsA(1));
        a.text('tmathml-z-tott', 'Σ(x − 14) = −2 + 1 − 5 + 4 + 2 = <b>0</b>');
      }, wait: 3600 },
      { line: [5], say: '符号が打ち消し合わないよう先に 2 乗してから平均します：<b>分散</b> = 50 ÷ 5 = <b>10</b>（分の 2 乗）。', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul ' + zDevs.join(' ') + ' ' + zTable + ' tmathml-z-tot'); zPlace(a, false); zFill(a, zHeadA, zColsA(2));
        a.text('tmathml-z-tott', 'Σ(x − 14)² = 50 · 分散 = 50 ÷ 5 = <b>10</b>');
      }, wait: 3600 },
      { line: [6], say: 'その平方根の<b>標準偏差</b>なら単位は分に戻ります：√10 ≈ <b>3.16</b>。ここでは 5 件中 3 件が平均から 1 標準偏差以内にあります。', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul tmathml-z-band ' + zTable + ' tmathml-z-tot tmathml-z-n'); zPlace(a, false); zFill(a, zHeadA, zColsA(2));
        a.text('tmathml-z-tott', '標準偏差 = √10 ≈ <b>3.16</b> 分');
        zNote(a, 'amber', '影の帯：14 ± 3.16 → 10.84〜17.16 分。');
      }, wait: 3800 },
      { line: [8, 9], say: '2 つ目の特徴量は<b>注文金額（円）</b>：平均 3,000、標準偏差 800。数値はおよそ 250 倍大きいですが、それは単位のせいにすぎません。', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul tmathml-z-band ' + zLineB + ' ' + zTable + ' tmathml-z-n'); zPlace(a, false);
        zFill(a, ['x（円）', 'x − 3000', 'z'], [ZB.map(function (v) { return String(v); }), ZB.map(function (v) { return f(v - ZBM, 0); }), ['', '', '', '', '']]);
        zNote(a, 'red', '距離も内積も勾配も、円に支配されてしまいます。モデルには分がほとんど「見え」ません。');
      }, wait: 3800 },
      { line: [11, 12], say: '<b>z スコア</b> (x − 平均) ÷ 標準偏差で、2 つの特徴量は平均 0、標準偏差 1 の同じ尺度になります。両方が同じ直線に着地する様子を見てください。', run: function (a) {
        zPaint(a, 'tmathml-z-la tmathml-z-lal tmathml-z-lb tmathml-z-lbl ' + zDots.join(' ') + ' tmathml-z-lz tmathml-z-lzl ' + zTable + ' tmathml-z-n'); zPlace(a, true);
        zFill(a, ['', 'z（分）', 'z（円）'], [['', '', '', '', ''], ZAZ.map(function (v) { return f(v, 2); }), ZBZ.map(function (v) { return f(v, 1); })]);
        zNote(a, 'purple', '青い点：分。黄色の点：円。尺度が同じになったので、どちらも単位のせいで勝つことはありません。');
      }, wait: 4000 },
      { line: [14, 15, 16, 17], say: '平均と標準偏差は<b>学習</b>データだけで計算し、新しい行にも同じ値を使います。20 分の配達は (20 − 14) ÷ 3.16 ≈ <b>1.90</b> です。', run: function (a) {
        zPaint(a, 'tmathml-z-la tmathml-z-lal tmathml-z-lb tmathml-z-lbl ' + zDots.join(' ') + ' tmathml-z-lz tmathml-z-lzl ' + zTable + ' tmathml-z-n'); zPlace(a, true);
        zFill(a, ['', 'z（分）', 'z（円）'], [['', '', '', '', ''], ZAZ.map(function (v) { return f(v, 2); }), ZBZ.map(function (v) { return f(v, 1); })]);
        zNote(a, 'red', 'テスト行も含めた全データでスケーラーを当てはめると、テストの情報が学習に漏れます。これが<b>データリーク</b>です。');
      }, wait: 4000 },
      { line: [11, 12], say: 'スケーリングした特徴量は学習が速く、距離に基づくモデルを公平にします。', run: function (a) {
        zPaint(a, 'tmathml-z-la tmathml-z-lal tmathml-z-lb tmathml-z-lbl ' + zDots.join(' ') + ' tmathml-z-lz tmathml-z-lzl ' + zTable + ' tmathml-z-moral'); zPlace(a, true);
        zFill(a, ['', 'z（分）', 'z（円）'], [['', '', '', '', ''], ZAZ.map(function (v) { return f(v, 2); }), ZBZ.map(function (v) { return f(v, 1); })]);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gradient-descent': {
      facts: [
        ['更新ルール', 'w ← w − lr × ∇L(w)：すべての重みを、それぞれの傾きと逆に動かす'],
        ['学習率', '歩幅。小さすぎると遅い。大きすぎると跳ね返るか発散する'],
        ['勾配', '偏微分 ∂L/∂wᵢ を並べたベクトル。上り坂を指すので、引き算する'],
        ['安定性（1 次元のお椀）', 'L = c·(w − m)² では、1 ステップで距離が 1 − 2c·lr 倍になる。これが −1 と 1 の間なら安定'],
        ['ミニバッチ', '実際には勾配を少数の行のバッチから推定する：確率的勾配降下法（SGD）']
      ],
      pitfalls: [
        '学習率が高すぎて跳ね返っているだけなのに、平らな損失を「収束した」と読む。',
        '最初から最後まで 1 つの学習率を使う：スケジュール（ウォームアップ、減衰）のほうが普通はよく学習する。',
        '学習率を見直さずにバッチサイズを変える。'
      ],
      uses: [
        'あらゆるニューラルネットワーク、SGD や Adam などで学習する線形回帰・ロジスティック回帰。',
        '学習率のスイープ（0.001、0.003、0.01 …）は、新しいモデルで最初に行う実験の 1 つ。',
        '実験管理ツールの損失曲線は、このレッスンを念頭に読む：下がる、平ら、ジグザグ、爆発。'
      ],
      interview: [
        { q: '学習の損失が上がっていき、やがて NaN になりました。最初に何を試しますか？', a: '学習率を下げます（例えば 10 分の 1 に）。ステップごとに増えていく損失は行き過ぎの典型的なサインです。データも確認し、スパイクが残るなら勾配クリッピングを加えます。' },
        { q: '勾配を足すのではなく引くのはなぜですか？', a: '勾配は損失が最も急に増える方向を指します。逆向きに動けば、小さな一歩で最も速く損失が減ります。' }
      ]
    },
    'chain-rule-backprop': {
      facts: [
        ['連鎖律', 'L が e に、e が z に依存するなら：∂L/∂z = ∂L/∂e × ∂e/∂z'],
        ['順伝播', '途中の値をすべて左から右へ計算し、保存する'],
        ['逆伝播', '∂L/∂L = 1 から始め、局所的な傾きを右から左へ掛け合わせる'],
        ['局所的な傾き', '+ は勾配をそのまま通す。× は各辺にもう一方の値を送る。e² は 2e を与える'],
        ['自動微分', 'フレームワークが演算を記録し、逆伝播を代わりに実行する（loss.backward()）']
      ],
      pitfalls: [
        '勾配を足し合わせるフレームワークで、ステップ間に勾配をリセットし忘れる（optimizer.zero_grad()）。',
        'モデルの途中に役立つ傾きのない演算（丸め、argmax）を使う：そこで勾配が 0 になる。',
        '長い連鎖でメモリ不足になる：逆伝播のために順伝播の値を保持しなければならない。'
      ],
      uses: [
        '画像分類器から大規模言語モデルまで、あらゆる深層ネットワークの学習。',
        'サリエンシーマップ：入力に対する出力の勾配で、どのピクセルが効いたかを示す。',
        '新しい層を信用する前に、数値推定と比べて勾配チェックする。'
      ],
      interview: [
        { q: '誤差逆伝播が効率的なのはなぜですか？', a: '1 回の逆伝播で、保存した順伝播の値と共通の部分積を使い回すので、重みごとに 1 回ずつ計算する代わりに、順伝播 2 回分ほどのコストですべての重みの勾配が得られます。' },
        { q: '勾配消失とは何ですか？', a: '長い連鎖に沿って 1 より小さい局所的な傾きを何度も掛けると、積が 0 に向かって縮み、前のほうの層がほとんど学習しなくなります。ReLU などの活性化関数、残差接続、正規化が役立ちます。' }
      ]
    },
    'scaling-statistics': {
      facts: [
        ['平均', 'Σx ÷ n：つり合いの位置'],
        ['分散', '偏差の 2 乗の平均。np.var は既定で n で割る（ddof=0）'],
        ['標本分散', '代わりに (n − 1) で割る（ddof=1）：このデータでは 50 ÷ 4 = 12.5。pandas の .var() は既定でこちら'],
        ['標準偏差', '√分散。データと同じ単位'],
        ['z スコア', '(x − 平均) ÷ 標準偏差：平均から標準偏差何個分離れているか。スケーリング後の特徴量は平均 0、標準偏差 1']
      ],
      pitfalls: [
        '学習／テスト分割の前にデータ全体でスケーラーを当てはめる：テストの情報が学習に漏れる。',
        'ddof=0（NumPy）と ddof=1（pandas）を混ぜて、なぜ数値が少し違うのか悩む。',
        '定数の列で標準偏差 0 で割る：その列を落とすか、ガードを入れる。'
      ],
      uses: [
        'k 近傍法、k-means、SVM、PCA、勾配で学習するモデルの前に入力を標準化する。',
        '外れ値を見つける：z スコアがおよそ 3 を超えたら確認する価値がある。',
        'ネットワーク内の正規化層は、同じ考え方を活性値に適用している。'
      ],
      interview: [
        { q: '木ベースのモデルに特徴量のスケーリングは必要ですか？', a: '普通は不要です。分割は 1 つの特徴量としきい値を比べるだけなので、単調な変換をしても可能な分割は変わりません。距離に基づくモデルや勾配で学習するモデルには必要です。' },
        { q: '偏差をそのまま平均せず、2 乗するのはなぜですか？', a: '平均からの偏差の合計は必ず 0 になります。2 乗すれば符号が消え（大きな外れをより重く数え）、その平均で広がりを測れます。' }
      ]
    }
  });
})();
