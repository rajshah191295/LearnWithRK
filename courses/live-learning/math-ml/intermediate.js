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
    level: 'mid', id: 'gradient-descent', title: 'Gradient Descent & the Learning Rate', pillar: 'Optimisation', file: 'descent.py',
    tag: '<b>Gradient descent</b> repeats one rule: step against the slope. The <b>learning rate</b> decides whether you crawl, arrive, bounce or blow up.',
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
      T.row('tmathml-g-shd', 470, 24, 310, [[56, 'lr', '', 'm'], [104, '× per step', '', 'r'], [110, 'result', '', 'r']], 'tmathml-th') +
      [['0.1', '0.8', 'slow, steady', 'green'], ['0.45', '0.1', 'fast', 'green'], ['1.0', '−1', 'bounces', 'amber'], ['1.05', '−1.1', 'blows up', 'red']].map(function (r, k) {
        return T.row(gSum[k], 470, 54 + k * 34, 310, [[56, r[0], '', 'm b'], [104, r[1], '', 'r m'], [110, r[2], '', 'r']], r[3]);
      }).join('') +
      T.note('tmathml-g-n', 470, 268, 310, '–', 'gray') +
      I('tmathml-g-vec', 470, 196, '<div class="hd">Many weights</div><div class="field"><i>w</i><b>[0, 0]</b></div>' +
        '<div class="field"><i>∇L</i><b>[−6, 2]</b></div><div class="field"><i>w − 0.1 ∇L</i><b>[0.6, −0.2]</b></div>', { w: 310, cls: 'card purple hidden' }) +
      T.moral('tmathml-g-moral', 398, 'Step against the gradient, with a step size the curve can take'),
    steps: [
      { line: [0, 1], say: 'Start from a guess, <b>w = 0</b>. The loss there is 10 and the slope L′(0) = <b>−6</b>: downhill is to the right.', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 1));
        gNote(a, 'gray', 'Same loss as the derivatives lesson. The minimum is at w = 3, L = 1.');
      }, wait: 3400 },
      { line: [3, 4, 5], say: 'The update rule: <b>w ← w − lr × L′(w)</b>. With a learning rate of 0.1: 0 − 0.1 × (−6) = <b>0.6</b>.', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 2));
        gNote(a, 'blue', 'w = 0 − 0.1 × (−6) = <b>0.6</b>. The minus sign turns “uphill” into “downhill”.');
      }, wait: 3600 },
      { line: [9], say: 'Repeat. After five steps w = 2.017 and the loss has fallen from 10 to <b>1.97</b>.', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 6));
        gNote(a, 'blue', 'Loss: 10 → 6.76 → 4.69 → 3.36 → 2.51 → <b>1.97</b>');
      }, wait: 3600 },
      { line: [5], say: 'The steps <b>shrink by themselves</b> (0.6, 0.48, 0.38 …) because the slope shrinks near the bottom. Each step keeps 0.8 of the distance to w = 3.', run: function (a) {
        gPaint(a, gBase + gRun(a, 0, 6));
        gNote(a, 'green', 'Distance to the minimum × (1 − 2 × lr) per step: 1 − 2 × 0.1 = <b>0.8</b>.');
      }, wait: 3800 },
      { line: [10], say: 'Raise the learning rate to <b>0.45</b> and w jumps to 2.7, then 2.97, then 2.997: almost there in three steps.', run: function (a) {
        gPaint(a, gBase + gRun(a, 1, 4));
        gNote(a, 'green', '1 − 2 × 0.45 = <b>0.1</b>: each step keeps only a tenth of the distance.');
      }, wait: 3600 },
      { line: [11], say: 'At <b>lr = 1.0</b> each step overshoots to the mirror point: 0 → 6 → 0 → 6. The loss stays at 10 for ever.', run: function (a) {
        gPaint(a, gBase + gRun(a, 2, 4));
        gNote(a, 'amber', '1 − 2 × 1.0 = <b>−1</b>: same distance, other side. Training looks stuck.');
      }, wait: 3600 },
      { line: [12], say: 'At <b>lr = 1.05</b> every overshoot is bigger than the last. The loss climbs 10 → 11.89 → 14.18 → 16.94: training <b>diverges</b>.', run: function (a) {
        gPaint(a, gBase + gRun(a, 3, 4));
        gNote(a, 'red', '1 − 2 × 1.05 = <b>−1.1</b>: the distance grows 10% per step, until it overflows.');
      }, wait: 3800 },
      { line: [9, 10, 11, 12], say: 'One rule explains all four runs. A steeper curve (bigger second derivative) needs a <b>smaller</b> learning rate; here anything under 1.0 settles.', run: function (a) {
        gPaint(a, 'tmathml-g-plot tmathml-g-shd ' + gSum.join(' ') + ' tmathml-g-n');
        gNote(a, 'blue', 'Stable when |1 − lr × curvature| &lt; 1. Curvature here is 2, so lr &lt; <b>2 ÷ 2 = 1</b>. In practice: try 0.001, 0.01, 0.1 and watch the loss.');
      }, wait: 4000 },
      { line: [14, 15, 16, 17, 18], say: 'A real model has millions of weights. The <b>gradient</b> ∇L is the vector of all their slopes, and the same rule moves every weight at once.', run: function (a) {
        gPaint(a, 'tmathml-g-plot tmathml-g-shd ' + gSum.join(' ') + ' tmathml-g-vec');
      }, wait: 3800 },
      { line: [5], say: 'Training a network is this loop, run millions of times.', run: function (a) {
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
    return I('tmathml-c-' + k, x, y, '<div class="hd">' + hd + '</div><div class="field"><i>value</i><b id="tmathml-c-' + k + 'v">?</b></div>' +
      (grad ? '<div class="field tmathml-gf"><i>grad</i><b id="tmathml-c-' + k + 'g"></b></div>' : ''), { w: w, cls: 'card tmathml-node ' + tone + ' hidden' });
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
    level: 'mid', id: 'chain-rule-backprop', title: 'The Chain Rule Is Backpropagation', pillar: 'Calculus', file: 'backprop.py',
    tag: 'A model is a chain of small steps. The <b>forward pass</b> computes the loss; the <b>backward pass</b> multiplies local slopes from right to left to get every weight’s gradient.',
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
      cNode('x', 30, 24, 100, 'x (input)', 'gray', false) +
      cNode('w', 30, 124, 100, 'w', 'purple', true) +
      cNode('b', 30, 234, 100, 'b', 'purple', true) +
      cNode('mul', 196, 80, 120, 'u = w · x', 'blue', true) +
      cNode('add', 356, 140, 120, 'z = u + b', 'blue', true) +
      cNode('err', 516, 140, 120, 'e = z − 4', 'blue', true) +
      cNode('loss', 666, 140, 114, 'L = e²', 'amber', true) +
      T.note('tmathml-c-n', 190, 284, 590, '–', 'gray') +
      I('tmathml-c-chain', 190, 340, '∂L/∂w = <span class="tmathml-chip red">−4</span> × <span class="tmathml-chip gray">1</span> × <span class="tmathml-chip gray">1</span> × ' +
        '<span class="tmathml-chip blue">x = 2</span> = <span class="tmathml-chip purple">−8</span>', { cls: 'tmathml-chainrow hidden' }) +
      T.moral('tmathml-c-moral', 398, 'Backprop = the chain rule, one node at a time, right to left'),
    steps: [
      { line: [0, 1], say: 'One neuron as a chain of tiny steps: <b>u = w·x</b>, <b>z = u + b</b>, <b>e = z − t</b>, <b>L = e²</b>. Input x = 2, target t = 4.', run: function (a) {
        cPaint(a, cBase); cFill(a, ['x', 'w', 'b'], {});
        cNote(a, 'gray', 'Each box does one simple thing whose slope we know. That is all backprop needs.');
      }, wait: 3600 },
      { line: [3, 4, 5], say: 'The <b>forward pass</b> runs left to right: u = 0.5 × 2 = 1, then z = 1 + 1 = <b>2</b>.', run: function (a) {
        cPaint(a, cBase); cFill(a, ['x', 'w', 'b', 'mul', 'add'], {});
        a.add('tmathml-c-add', 'glow');
        cNote(a, 'blue', 'Forward: every box stores its value. The backward pass will need them.');
      }, wait: 3400 },
      { line: [6, 7], say: 'The prediction is 2 but the target is 4, so e = −2 and the loss <b>L = 4</b>.', run: function (a) {
        cPaint(a, cBase); cFill(a, ALLF, {});
        a.add('tmathml-c-loss', 'glow');
        cNote(a, 'amber', 'L = (2 − 4)² = <b>4</b>. Question: how should w and b change to make it smaller?');
      }, wait: 3400 },
      { line: [9, 10], say: 'The <b>backward pass</b> starts at the loss. L = e², so ∂L/∂e = 2e = <b>−4</b>.', run: function (a) {
        cPaint(a, cBase + 'tmathml-c-k4'); cFill(a, ALLF, { loss: 1, err: gE });
        a.add('tmathml-c-err', 'glow');
        cNote(a, 'red', 'Local slope of e² is 2e = 2 × (−2) = <b>−4</b>: raising e would lower the loss.');
      }, wait: 3600 },
      { line: [11, 12], say: 'Subtracting t and adding b have a local slope of <b>1</b>, so the gradient passes through unchanged: ∂L/∂z = ∂L/∂u = −4.', run: function (a) {
        cPaint(a, cBase + 'tmathml-c-k4 tmathml-c-k3 tmathml-c-k1'); cFill(a, ALLF, { loss: 1, err: gE, add: gZ, mul: gU });
        a.add('tmathml-c-add tmathml-c-mul', 'glow');
        cNote(a, 'red', 'Chain rule: gradient in = gradient out × local slope = −4 × 1 = <b>−4</b>.');
      }, wait: 3600 },
      { line: [13], say: 'At the multiply box the local slope of w·x with respect to w is <b>x = 2</b>, so ∂L/∂w = −4 × 2 = <b>−8</b>.', run: function (a) {
        cPaint(a, cBase + 'tmathml-c-k4 tmathml-c-k3 tmathml-c-k1 tmathml-c-k0'); cFill(a, ALLF, { loss: 1, err: gE, add: gZ, mul: gU, w: gW });
        a.add('tmathml-c-w', 'glow');
        cNote(a, 'red', 'This is why the forward pass keeps its values: the gradient of w needs x.');
      }, wait: 3600 },
      { line: [14], say: 'b joins at the add box with slope 1, so ∂L/∂b = <b>−4</b>. Every weight now has its gradient.', run: function (a) {
        cPaint(a, cBase + cBw.join(' ')); cFill(a, ALLF, GR);
        a.add('tmathml-c-b', 'glow');
        cNote(a, 'red', 'One forward pass + one backward pass gives the gradient of <b>every</b> weight, whatever the count.');
      }, wait: 3600 },
      { line: [10, 11, 12, 13], say: 'Written out, it is just the <b>chain rule</b>: multiply the local slopes along the path from L back to w.', run: function (a) {
        cPaint(a, cBase + cBw.join(' ') + ' tmathml-c-chain'); cFill(a, ALLF, GR);
        cNote(a, 'purple', '∂L/∂w = ∂L/∂e · ∂e/∂z · ∂z/∂u · ∂u/∂w');
      }, wait: 3800 },
      { line: [16, 17, 18], say: 'One gradient-descent step with lr 0.05: w = 0.5 + 0.4 = <b>0.9</b>, b = 1 + 0.2 = <b>1.2</b>. Run forward again: the loss falls from 4 to <b>1</b>.', run: function (a) {
        cPaint(a, cBase);
        cFill(a, ALLF, {}, { x: CX, w: cW2, b: cB2, mul: cW2 * CX, add: cW2 * CX + cB2, err: cW2 * CX + cB2 - CT, loss: cL2 });
        a.add('tmathml-c-loss', 'glow');
        cNote(a, 'green', 'w − 0.05 × (−8) = 0.9 · b − 0.05 × (−4) = 1.2 · new L = (3 − 4)² = <b>1</b>');
      }, wait: 4000 },
      { line: [9], say: 'PyTorch’s <b>loss.backward()</b> does exactly this, for millions of boxes.', run: function (a) {
        cPaint(a, cBase + cBw.join(' ') + ' tmathml-c-moral'); cFill(a, ALLF, GR);
        cNote(a, 'gray', 'Autograd records the forward boxes, then walks them backwards multiplying local slopes.');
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
  var zHeadA = ['x (min)', 'x − 14', '(x − 14)²'];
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
    level: 'mid', id: 'scaling-statistics', title: 'Mean, Variance & Feature Scaling', pillar: 'Statistics', file: 'scaling.py',
    tag: 'The <b>mean</b> is the centre, the <b>standard deviation</b> the typical distance from it. Divide by it and features in minutes and in yen share <b>one scale</b>.',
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
      zTicks('tmathml-z-lal', ZYA + 10, [6, 10, 14, 18, 20], zax, 'minutes', 'blue') +
      I('tmathml-z-mul', zax(ZAM) - 30, ZYA - 46, 'mean 14', { cls: 'tmathml-tag green hidden' }) +
      zTicks('tmathml-z-lbl', ZYB + 10, [1000, 3000, 5000], zbx, 'yen', 'amber') +
      zTicks('tmathml-z-lzl', ZYZ + 22, [-2, -1, 0, 1, 2], zzx, 'z-score', 'purple') +
      T.row('tmathml-z-hd', 490, 24, 290, [[80, '', 'tmathml-z-h0', 'r'], [90, '', 'tmathml-z-h1', 'r'], [90, '', 'tmathml-z-h2', 'r']], 'tmathml-th') +
      zRows.map(function (id, k) {
        return T.row(id, 490, 54 + k * 32, 290, [[80, '', id + 'c0', 'r m b'], [90, '', id + 'c1', 'r m'], [90, '', id + 'c2', 'r m']], 'gray');
      }).join('') +
      I('tmathml-z-tot', 490, 216, '<span id="tmathml-z-tott">–</span>', { w: 290, cls: 'tmathml-tr green hidden' }) +
      T.note('tmathml-z-n', 490, 262, 290, '–', 'gray') +
      T.moral('tmathml-z-moral', 398, 'Centre with the mean, scale with the standard deviation'),
    steps: [
      { line: [1], say: 'Five deliveries took <b>12, 15, 9, 18 and 16 minutes</b>. On a number line they spread around a middle.', run: function (a) {
        zPaint(a, zLineA + ' ' + zTable); zPlace(a, false); zFill(a, zHeadA, zColsA(0));
      }, wait: 3200 },
      { line: [3], say: 'The <b>mean</b> is the sum divided by the count: 70 ÷ 5 = <b>14</b>. It is the balance point of the dots.', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul ' + zTable + ' tmathml-z-tot'); zPlace(a, false); zFill(a, zHeadA, zColsA(0));
        a.text('tmathml-z-tott', 'Σx = 70 · mean = 70 ÷ 5 = <b>14</b>');
      }, wait: 3400 },
      { line: [4], say: 'Each <b>deviation</b> is the distance from the mean: −2, 1, −5, 4, 2. They always add up to <b>0</b>, so their plain average tells you nothing.', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul ' + zDevs.join(' ') + ' ' + zTable + ' tmathml-z-tot'); zPlace(a, false); zFill(a, zHeadA, zColsA(1));
        a.text('tmathml-z-tott', 'Σ(x − 14) = −2 + 1 − 5 + 4 + 2 = <b>0</b>');
      }, wait: 3600 },
      { line: [5], say: 'Square them first, so signs cannot cancel, then average: <b>variance</b> = 50 ÷ 5 = <b>10</b> square minutes.', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul ' + zDevs.join(' ') + ' ' + zTable + ' tmathml-z-tot'); zPlace(a, false); zFill(a, zHeadA, zColsA(2));
        a.text('tmathml-z-tott', 'Σ(x − 14)² = 50 · variance = 50 ÷ 5 = <b>10</b>');
      }, wait: 3600 },
      { line: [6], say: 'Its square root, the <b>standard deviation</b>, is back in minutes: √10 ≈ <b>3.16</b>. Here 3 of the 5 deliveries lie within one SD of the mean.', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul tmathml-z-band ' + zTable + ' tmathml-z-tot tmathml-z-n'); zPlace(a, false); zFill(a, zHeadA, zColsA(2));
        a.text('tmathml-z-tott', 'SD = √10 ≈ <b>3.16</b> min');
        zNote(a, 'amber', 'Shaded band: 14 ± 3.16 → 10.84 to 17.16 minutes.');
      }, wait: 3800 },
      { line: [8, 9], say: 'A second feature, <b>order value in yen</b>: mean 3,000, SD 800. Its numbers are about 250 times bigger, only because of the unit.', run: function (a) {
        zPaint(a, zLineA + ' tmathml-z-mu tmathml-z-mul tmathml-z-band ' + zLineB + ' ' + zTable + ' tmathml-z-n'); zPlace(a, false);
        zFill(a, ['x (yen)', 'x − 3000', 'z'], [ZB.map(function (v) { return String(v); }), ZB.map(function (v) { return f(v - ZBM, 0); }), ['', '', '', '', '']]);
        zNote(a, 'red', 'Distances, dot products and gradients would be ruled by yen. A model would barely “see” minutes.');
      }, wait: 3800 },
      { line: [11, 12], say: 'The <b>z-score</b> (x − mean) ÷ SD puts both features on one scale: mean 0, SD 1. Watch both sets land on the same line.', run: function (a) {
        zPaint(a, 'tmathml-z-la tmathml-z-lal tmathml-z-lb tmathml-z-lbl ' + zDots.join(' ') + ' tmathml-z-lz tmathml-z-lzl ' + zTable + ' tmathml-z-n'); zPlace(a, true);
        zFill(a, ['', 'z (min)', 'z (yen)'], [['', '', '', '', ''], ZAZ.map(function (v) { return f(v, 2); }), ZBZ.map(function (v) { return f(v, 1); })]);
        zNote(a, 'purple', 'Blue dots: minutes. Amber dots: yen. Same scale now, so neither wins by its unit.');
      }, wait: 4000 },
      { line: [14, 15, 16, 17], say: 'Compute the mean and SD on the <b>training</b> data only, then reuse them for new rows. A 20-minute delivery scores (20 − 14) ÷ 3.16 ≈ <b>1.90</b>.', run: function (a) {
        zPaint(a, 'tmathml-z-la tmathml-z-lal tmathml-z-lb tmathml-z-lbl ' + zDots.join(' ') + ' tmathml-z-lz tmathml-z-lzl ' + zTable + ' tmathml-z-n'); zPlace(a, true);
        zFill(a, ['', 'z (min)', 'z (yen)'], [['', '', '', '', ''], ZAZ.map(function (v) { return f(v, 2); }), ZBZ.map(function (v) { return f(v, 1); })]);
        zNote(a, 'red', 'Fitting the scaler on all data, test rows included, leaks test information into training: <b>data leakage</b>.');
      }, wait: 4000 },
      { line: [11, 12], say: 'Scaled features train faster and make distance-based models fair.', run: function (a) {
        zPaint(a, 'tmathml-z-la tmathml-z-lal tmathml-z-lb tmathml-z-lbl ' + zDots.join(' ') + ' tmathml-z-lz tmathml-z-lzl ' + zTable + ' tmathml-z-moral'); zPlace(a, true);
        zFill(a, ['', 'z (min)', 'z (yen)'], [['', '', '', '', ''], ZAZ.map(function (v) { return f(v, 2); }), ZBZ.map(function (v) { return f(v, 1); })]);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gradient-descent': {
      facts: [
        ['Update rule', 'w ← w − lr × ∇L(w): move every weight against its slope'],
        ['Learning rate', 'The step size. Too small: slow. Too big: bouncing or divergence'],
        ['Gradient', 'The vector of partial derivatives ∂L/∂wᵢ; it points uphill, so we subtract it'],
        ['Stability (1-D bowl)', 'For L = c·(w − m)², each step multiplies the distance by 1 − 2c·lr; stable when that is between −1 and 1'],
        ['Mini-batch', 'In practice the gradient is estimated from a small batch of rows: stochastic gradient descent (SGD)']
      ],
      pitfalls: [
        'Reading a flat loss as “converged” when the learning rate is so high that it is bouncing.',
        'Keeping one learning rate for the whole run: schedules (warm-up, decay) usually train better.',
        'Changing the batch size without revisiting the learning rate.'
      ],
      uses: [
        'Every neural network, linear and logistic regression trained with SGD, Adam and friends.',
        'A learning-rate sweep (0.001, 0.003, 0.01 …) is one of the first experiments on any new model.',
        'Loss curves in experiment trackers are read with this lesson in mind: falling, flat, zig-zag or exploding.'
      ],
      interview: [
        { q: 'Your training loss goes up and then becomes NaN. What is the first thing you try?', a: 'Lower the learning rate (for example by 10×). A loss that grows step by step is the classic sign of overshooting; also check the data and add gradient clipping if spikes remain.' },
        { q: 'Why subtract the gradient rather than add it?', a: 'The gradient points in the direction of steepest increase of the loss. Moving the opposite way decreases it fastest for a small step.' }
      ]
    },
    'chain-rule-backprop': {
      facts: [
        ['Chain rule', 'If L depends on e, and e on z: ∂L/∂z = ∂L/∂e × ∂e/∂z'],
        ['Forward pass', 'Compute and store every intermediate value, left to right'],
        ['Backward pass', 'Start with ∂L/∂L = 1 and multiply local slopes right to left'],
        ['Local slopes', '+ passes the gradient through; × sends each side the other side’s value; e² gives 2e'],
        ['Autograd', 'Frameworks record the operations and run the backward pass for you (loss.backward())']
      ],
      pitfalls: [
        'Forgetting to reset gradients between steps in frameworks that add them up (optimizer.zero_grad()).',
        'Using an operation with no useful slope (rounding, argmax) in the middle of the model: the gradient is zero there.',
        'Running out of memory on long chains: the forward values must be kept for the backward pass.'
      ],
      uses: [
        'Training every deep network, from image classifiers to large language models.',
        'Saliency maps: the gradient of the output with respect to the input shows which pixels mattered.',
        'Gradient checking a new layer against a numerical estimate before trusting it.'
      ],
      interview: [
        { q: 'Why is backpropagation efficient?', a: 'One backward pass reuses the stored forward values and shared partial products, so it gets the gradient of every weight for roughly the cost of a couple of forward passes, instead of one pass per weight.' },
        { q: 'What are vanishing gradients?', a: 'When many local slopes smaller than 1 are multiplied along a long chain, the product shrinks towards zero and early layers barely learn. Activations like ReLU, residual connections and normalisation help.' }
      ]
    },
    'scaling-statistics': {
      facts: [
        ['Mean', 'Σx ÷ n: the balance point'],
        ['Variance', 'Mean of squared deviations; np.var uses ÷ n by default (ddof=0)'],
        ['Sample variance', '÷ (n − 1) instead (ddof=1): 50 ÷ 4 = 12.5 for this data; pandas .var() uses it by default'],
        ['Standard deviation', '√variance, in the data’s own unit'],
        ['z-score', '(x − mean) ÷ SD: how many SDs from the mean; the scaled feature has mean 0 and SD 1']
      ],
      pitfalls: [
        'Fitting the scaler on the full dataset before the train/test split: test information leaks into training.',
        'Mixing ddof=0 (NumPy) and ddof=1 (pandas) and wondering why numbers differ slightly.',
        'Dividing by an SD of 0 for a constant column: drop it or guard against it.'
      ],
      uses: [
        'Standardising inputs before k-nearest neighbours, k-means, SVMs, PCA and gradient-trained models.',
        'Spotting outliers: a z-score above about 3 is worth a look.',
        'Normalisation layers inside networks apply the same idea to activations.'
      ],
      interview: [
        { q: 'Do tree-based models need feature scaling?', a: 'Usually not: a split compares one feature with a threshold, so monotone rescaling does not change which splits are possible. Distance-based and gradient-trained models do need it.' },
        { q: 'Why square deviations instead of taking their plain average?', a: 'Deviations from the mean always sum to zero. Squaring removes the signs (and weighs big misses more), so the average measures spread.' }
      ]
    }
  });
})();
