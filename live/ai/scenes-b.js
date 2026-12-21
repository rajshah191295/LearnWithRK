/* AI & Machine Learning track, part B — neural nets, backprop, A*, Q-learning, attention.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the same fixed data the code describes, and every
 * step's end state is derived from static per-step data, so fast-forward (a.instant) lands on
 * exactly the same picture as live playback. CSS classes for these scenes live in track-b.css (aib-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = d === undefined ? String(v) : v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  /* plain SVG line (not a .wire, so it is visible without being "drawn") */
  var line = function (id, x1, y1, x2, y2, cls, sw) {
    return '<path id="' + id + '" class="' + cls + '" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '"' +
      (sw ? ' style="stroke-width:' + sw + '"' : '') + '/>';
  };
  /* an SVG layer painted ABOVE the items that come before it in the markup */
  var topSvg = function (inner) {
    return '<svg class="wires aib-top" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true">' + inner + '</svg>';
  };

  var S = [];

  /* ======================= 1. Neural Network ======================= */
  var NX = [110, 340, 570];
  var NY = [[130, 215, 300], [85, 170, 255, 340], [170, 255]];
  var XV = [1.0, 0.5, 0.2];
  var W1 = [[0.8, -0.4, 0.5], [-0.6, 0.9, 0.3], [0.5, 0.6, -0.5], [0.2, 0.4, 0.5]]; /* W1[hidden][input] */
  var B1 = [0.1, 0, 0.2, 0];
  var W2 = [[1.2, 0.5, 0.9, -0.4], [-0.5, 0.7, 0.3, 0.6]];                          /* W2[output][hidden] */
  var Z1 = W1.map(function (r, j) { return r[0] * XV[0] + r[1] * XV[1] + r[2] * XV[2] + B1[j]; });
  var H1 = Z1.map(function (z) { return Math.max(0, z); });                       /* [0.8, 0, 0.9, 0.5] */
  var Z2 = W2.map(function (r) { return r.reduce(function (s, w, j) { return s + w * H1[j]; }, 0); }); /* [1.57, 0.17] */
  var EX = Z2.map(function (z) { return Math.exp(z - Math.max(Z2[0], Z2[1])); });
  var PR = EX.map(function (e) { return e / (EX[0] + EX[1]); });                 /* [0.80, 0.20] */
  var hv = function (v) { return v === 0 ? '0' : num(+v.toFixed(2)); };
  var nnW1 = [], nnW2 = [];
  range(3).forEach(function (i) { range(4).forEach(function (j) { nnW1.push('n1-' + i + '-' + j); }); });
  range(4).forEach(function (j) { range(2).forEach(function (k) { nnW2.push('n2-' + j + '-' + k); }); });
  var nnNode = function (id, x, y, name, cls) {
    return I(id, x - 25, y - 25, '<small>' + name + '</small><b id="' + id + '-v">·</b>', { w: 50, h: 50, cls: 'aib-node ' + cls });
  };
  var dots = function (a, from, to) { a.send(from, to, '', 'aib-dot'); };
  var nnCard = function (a, hd, body) { a.text('nn-card-h', hd); a.set('nn-card-b', body); };

  S.push({
    id: 'neural-network', title: 'Neural Network', pillar: 'Deep learning', file: 'forward.py',
    tag: 'Layers of neurons: each one takes a <b>weighted sum</b> of the previous layer and applies an <b>activation</b>.',
    code: [
      'import numpy as np',
      '',
      'def relu(z):',
      '    return np.maximum(0, z)',
      '',
      'def softmax(z):',
      '    e = np.exp(z - z.max())',
      '    return e / e.sum()',
      '',
      '# W1: 4x3, W2: 2x4 (learned weights)',
      'x = np.array([1.0, 0.5, 0.2])  # input',
      'z1 = W1 @ x + b1     # weighted sums',
      'h = relu(z1)         # activation',
      'z2 = W2 @ h + b2     # output scores',
      'y = softmax(z2)      # probabilities',
      'pred = y.argmax()    # 0 = "cat"'
    ].join('\n'),
    html: svg(
      range(3).map(function (i) {
        return range(4).map(function (j) {
          var w = W1[j][i];
          return line('n1-' + i + '-' + j, NX[0], NY[0][i], NX[1], NY[1][j], 'aib-edge ' + (w < 0 ? 'aib-neg' : 'aib-pos'), (0.8 + 4 * Math.abs(w)).toFixed(2));
        }).join('');
      }).join('') +
      range(4).map(function (j) {
        return range(2).map(function (k) {
          var w = W2[k][j];
          return line('n2-' + j + '-' + k, NX[1], NY[1][j], NX[2], NY[2][k], 'aib-edge ' + (w < 0 ? 'aib-neg' : 'aib-pos'), (0.8 + 4 * Math.abs(w)).toFixed(2));
        }).join('');
      }).join('')) +
      I('nl0', NX[0] - 80, 26, 'input', { w: 160, cls: 'label aib-center' }) +
      I('nl1', NX[1] - 80, 26, 'hidden · ReLU', { w: 160, cls: 'label aib-center' }) +
      I('nl2', NX[2] - 80, 26, 'output · softmax', { w: 160, cls: 'label aib-center' }) +
      range(3).map(function (i) { return nnNode('nx' + i, NX[0], NY[0][i], 'x' + (i + 1), 'gray'); }).join('') +
      range(4).map(function (j) { return nnNode('nh' + j, NX[1], NY[1][j], 'h' + (j + 1), 'gray'); }).join('') +
      nnNode('no0', NX[2], NY[2][0], 'cat', 'gray') + nnNode('no1', NX[2], NY[2][1], 'dog', 'gray') +
      ['cat', 'dog'].map(function (c, k) {
        return I('np' + k, 610, NY[2][k] - 15, '<span class="aib-cls">' + c + '</span><span class="aib-bar"><i id="np' + k + '-bar"></i></span><b id="np' + k + '-v">–</b>',
          { w: 176, h: 30, cls: 'aib-prob gray hidden' });
      }).join('') +
      I('nn-leg', 40, 384, '<span class="aib-sw aib-pos"></span> positive weight <span class="aib-sw aib-neg"></span> negative · thicker = stronger', { cls: 'label' }) +
      I('nn-card', 598, 290, '<div class="hd" id="nn-card-h">neuron h3</div><div class="aib-mono" id="nn-card-b"></div>', { w: 190, cls: 'card purple hidden' }) +
      moral(398, 'A neural net = weighted sums + activations, layer after layer'),
    steps: [
      { line: 9, say: 'Every edge carries a <b>weight</b>: thicker = stronger, <b>blue</b> = positive, <b>red</b> = negative.', run: function (a) {
        a.add(nnW1.concat(nnW2), 'aib-on');
      }, wait: 2600 },
      { line: 10, say: 'The input values <b>1.0, 0.5, 0.2</b> enter the first layer.', run: function (a) {
        range(3).forEach(function (i) { a.set('nx' + i + '-v', XV[i].toFixed(1)); });
        tone(a, 'nx0 nx1 nx2', 'amber'); a.add('nx0 nx1 nx2', 'glow');
      }, wait: 2000 },
      { line: 11, say: 'Neuron <b>h3</b> multiplies each input by its edge weight, adds them up and adds its bias (0.2).', run: function (a) {
        a.rm('nx0 nx1 nx2', 'glow');
        a.add(nnW1.concat(nnW2), 'aib-faint');
        a.rm('n1-0-2 n1-1-2 n1-2-2', 'aib-faint'); a.add('n1-0-2 n1-1-2 n1-2-2', 'aib-hot');
        range(3).forEach(function (i) { dots(a, [NX[0], NY[0][i]], [NX[1], NY[1][2]]); });
        a.show('nn-card');
        nnCard(a, 'neuron h3', 'z = 1.0·0.5 + 0.5·0.6<br>&nbsp; + 0.2·(−0.5) + 0.2<br>&nbsp; = <b>0.9</b>');
        a.later(800, function () { a.set('nh2-v', hv(H1[2])); tone(a, 'nh2', 'blue'); a.add('nh2', 'glow'); });
      }, wait: 2900 },
      { line: [11, 12], say: 'All hidden neurons do the same; <b>ReLU</b> turns h2’s negative sum (−0.09) into 0.', run: function (a) {
        a.rm('nh2', 'glow');
        a.rm(nnW1, 'aib-faint'); a.add(nnW1, 'aib-hot');
        range(3).forEach(function (i) { range(4).forEach(function (j) { if (j !== 2) dots(a, [NX[0], NY[0][i]], [NX[1], NY[1][j]]); }); });
        nnCard(a, 'ReLU = max(0, z)', 'h3: relu(0.9) = <b>0.9</b><br>h2: relu(−0.09) = <b>0</b><br>h = [0.8, 0, 0.9, 0.5]');
        a.later(800, function () {
          range(4).forEach(function (j) { a.set('nh' + j + '-v', hv(H1[j])); tone(a, 'nh' + j, H1[j] > 0 ? 'blue' : 'gray'); });
          a.add('nh1', 'aib-off');
        });
      }, wait: 2900 },
      { line: 13, say: 'The hidden values flow on to the outputs as raw scores <b>1.57</b> and <b>0.17</b>.', run: function (a) {
        a.rm(nnW1, 'aib-hot'); a.add(nnW1, 'aib-faint');
        a.rm(nnW2, 'aib-faint'); a.add(nnW2, 'aib-hot');
        range(4).forEach(function (j) { if (H1[j] > 0) range(2).forEach(function (k) { dots(a, [NX[1], NY[1][j]], [NX[2], NY[2][k]]); }); });
        nnCard(a, 'z2 = W2 @ h', 'cat: 0.96 + 0.81 − 0.2<br>&nbsp;&nbsp;&nbsp;&nbsp; = <b>1.57</b><br>dog: <b>0.17</b>');
        a.later(800, function () {
          a.set('no0-v', num(+Z2[0].toFixed(2))); a.set('no1-v', num(+Z2[1].toFixed(2)));
          tone(a, 'no0 no1', 'purple');
        });
      }, wait: 2700 },
      { line: 14, say: '<b>Softmax</b> turns the scores into probabilities that add up to 1.', run: function (a) {
        a.show('np0 np1'); tone(a, 'np0 np1', 'purple');
        nnCard(a, 'softmax', 'softmax([1.57, 0.17])<br>= [<b>0.80</b>, <b>0.20</b>]');
        a.later(300, function () {
          range(2).forEach(function (k) { a.css('np' + k + '-bar', 'width', Math.round(PR[k] * 100) + '%'); a.set('np' + k + '-v', PR[k].toFixed(2)); });
        });
      }, wait: 2400 },
      { line: 15, say: 'The highest probability wins: the network predicts <b>cat</b> (80%).', run: function (a) {
        tone(a, 'no0 np0', 'green'); a.add('no0', 'glow'); a.flash('no0');
        a.add('no1 np1', 'aib-off');
      }, wait: 2300 },
      { say: 'Training never changes this recipe — it only changes the <b>weights</b>.', run: function (a) {
        a.hide('nn-card nn-leg'); a.rm(nnW1.concat(nnW2), 'aib-faint aib-hot'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Backpropagation ======================= */
  /* x = [1.0, 0.5], target t = 1.0, loss = (y - t)^2, lr = 0.2 */
  var BP = {
    x: [1.0, 0.5], t: 1.0, lr: 0.2,
    in: [[110, 130], [110, 290]], hid: [[330, 130], [330, 290]], out: [550, 210],
    W1: [[0.4, 0.4], [0.2, 0.6]],                 /* W1[hidden][input] → h = [0.6, 0.5] */
    W2: [0.5, 0.4]                                /* y = 0.30 + 0.20 = 0.50 */
  };
  (function () {
    var b = BP;
    b.h = b.W1.map(function (r) { return Math.max(0, r[0] * b.x[0] + r[1] * b.x[1]); });
    b.y = b.W2[0] * b.h[0] + b.W2[1] * b.h[1];
    b.loss = Math.pow(b.y - b.t, 2);
    b.dy = 2 * (b.y - b.t);                                   /* −1.0 */
    b.dW2 = b.h.map(function (h) { return b.dy * h; });        /* [−0.6, −0.5] */
    b.dz = b.W2.map(function (w, j) { return b.dy * w * (b.h[j] > 0 ? 1 : 0); }); /* [−0.5, −0.4] */
    b.dW1 = b.dz.map(function (d) { return b.x.map(function (x) { return d * x; }); });
    b.nW2 = b.W2.map(function (w, j) { return w - b.lr * b.dW2[j]; });            /* [0.62, 0.5] */
    b.nW1 = b.W1.map(function (r, j) { return r.map(function (w, i) { return w - b.lr * b.dW1[j][i]; }); });
    b.nh = b.nW1.map(function (r) { return Math.max(0, r[0] * b.x[0] + r[1] * b.x[1]); }); /* [0.725, 0.6] */
    b.ny = b.nW2[0] * b.nh[0] + b.nW2[1] * b.nh[1];                                  /* 0.75 */
    b.nloss = Math.pow(b.ny - b.t, 2);                                                /* 0.06 */
  })();
  var r2 = function (v) { return num(+v.toFixed(2)); };
  var wFmt = function (v) { return num(v, 2); };
  /* W1 edge (input i → hidden j): label 35% along the edge; W2 edge: label at the midpoint */
  var bpLab = function (p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  var bpW1 = [], bpW2 = ['b2-0', 'b2-1'];
  range(2).forEach(function (i) { range(2).forEach(function (j) { bpW1.push('b1-' + i + '-' + j); }); });
  var bpSw = function (w) { return (1 + 6 * Math.abs(w)).toFixed(2); };
  var bpLabel = function (id, at, w) {
    return I(id, at[0] - 46, at[1] - 11, '<b id="' + id + '-w">' + wFmt(w) + '</b><i id="' + id + '-g" class="aib-grad hidden"></i>', { w: 92, h: 22, cls: 'aib-wl' });
  };
  var bpNode = function (id, p, name, val) {
    return I(id, p[0] - 27, p[1] - 27, '<small>' + name + '</small><b id="' + id + '-v">' + val + '</b>', { w: 54, h: 54, cls: 'aib-node gray' });
  };
  var bpEq = function (a, html, t) { a.set('bp-eq-t', html); tone(a, 'bp-eq-t', t); };
  S.push({
    id: 'backpropagation', title: 'Backpropagation', pillar: 'Deep learning', file: 'train_step.py',
    tag: 'Measure the error at the output, send it <b>backwards</b> through the network, and nudge every weight downhill.',
    code: [
      '# forward',
      'h = relu(W1 @ x)          # hidden',
      'y = W2 @ h                # prediction',
      'loss = (y - t) ** 2',
      '',
      '# backward (chain rule)',
      'dy  = 2 * (y - t)',
      'dW2 = dy * h',
      'dh  = dy * W2',
      'dz  = dh * (h > 0)        # relu\'',
      'dW1 = np.outer(dz, x)',
      '',
      '# gradient descent step',
      'lr = 0.2',
      'W2 -= lr * dW2',
      'W1 -= lr * dW1'
    ].join('\n'),
    html: svg(
      range(2).map(function (i) {
        return range(2).map(function (j) { return line('b1-' + i + '-' + j, BP.in[i][0], BP.in[i][1], BP.hid[j][0], BP.hid[j][1], 'aib-edge aib-pos aib-on', bpSw(BP.W1[j][i])); }).join('');
      }).join('') +
      range(2).map(function (j) { return line('b2-' + j, BP.hid[j][0], BP.hid[j][1], BP.out[0], BP.out[1], 'aib-edge aib-pos aib-on', bpSw(BP.W2[j])); }).join('')) +
      range(2).map(function (i) {
        return range(2).map(function (j) { return bpLabel('bl1-' + i + '-' + j, bpLab(BP.in[i], BP.hid[j], 0.35), BP.W1[j][i]); }).join('');
      }).join('') +
      range(2).map(function (j) { return bpLabel('bl2-' + j, bpLab(BP.hid[j], BP.out, 0.5), BP.W2[j]); }).join('') +
      bpNode('bx0', BP.in[0], 'x1', '1.0') + bpNode('bx1', BP.in[1], 'x2', '0.5') +
      bpNode('bh0', BP.hid[0], 'h1', '·') + bpNode('bh1', BP.hid[1], 'h2', '·') +
      bpNode('by', BP.out, 'y', '·') +
      I('bd-h0', BP.hid[0][0] - 32, BP.hid[0][1] - 53, 'δ ' + r2(BP.dz[0]), { w: 64, cls: 'aib-blame hidden' }) +
      I('bd-h1', BP.hid[1][0] - 32, BP.hid[1][1] - 53, 'δ ' + r2(BP.dz[1]), { w: 64, cls: 'aib-blame hidden' }) +
      I('bd-y', BP.out[0] - 36, BP.out[1] - 53, 'dy ' + num(BP.dy, 1), { w: 72, cls: 'aib-blame hidden' }) +
      I('bp-loss', 610, 140, '<div class="hd">loss</div>' +
        '<div class="field"><i>target t</i><b>1.0</b></div>' +
        '<div class="field"><i>output y</i><b id="bp-y">–</b></div>' +
        '<div class="field"><i>(y − t)²</i><b id="bp-l">–</b></div>', { w: 172, cls: 'card gray' }) +
      I('bp-eq', 100, 344, '<span class="chip big" id="bp-eq-t">x = [1.0, 0.5]</span>', { w: 600, cls: 'aib-center' }) +
      moral(398, 'Training loop: forward → loss → backprop → nudge weights → repeat'),
    steps: [
      { line: [1, 2], say: 'Forward pass: the network predicts <b>y = 0.50</b>, but the target is <b>1.0</b>.', run: function (a) {
        range(2).forEach(function (i) { range(2).forEach(function (j) { a.send(BP.in[i], BP.hid[j], '', 'aib-dot'); }); });
        a.later(800, function () {
          a.set('bh0-v', r2(BP.h[0])); a.set('bh1-v', r2(BP.h[1])); tone(a, 'bh0 bh1', 'blue');
          range(2).forEach(function (j) { a.send(BP.hid[j], BP.out, '', 'aib-dot'); });
        });
        a.later(1600, function () { a.set('by-v', BP.y.toFixed(2)); tone(a, 'by', 'purple'); a.set('bp-y', BP.y.toFixed(2)); });
        bpEq(a, 'y = 0.5·0.6 + 0.4·0.5 = 0.50', 'blue');
      }, wait: 3000 },
      { line: 3, say: 'The <b>loss</b> measures how wrong it was: (0.50 − 1.0)² = 0.25.', run: function (a) {
        a.set('bp-l', BP.loss.toFixed(2)); tone(a, 'bp-loss', 'red'); a.flash('bp-loss', 'shake');
        bpEq(a, 'loss = (0.50 − 1.0)² = 0.25', 'red');
      }, wait: 2300 },
      { line: 6, say: 'Backprop starts at the output: the loss gradient <code>dy</code> is −1.0 (“go up”).', run: function (a) {
        a.show('bd-y'); tone(a, 'by', 'red'); a.add('by', 'glow');
        bpEq(a, 'dy = 2·(0.50 − 1.0) = −1.0', 'red');
      }, wait: 2300 },
      { line: [7, 8], say: 'The error flows back over each edge; a weight’s gradient = error × the value it carried.', run: function (a) {
        a.rm('by', 'glow');
        a.add(bpW2, 'aib-blamed');
        range(2).forEach(function (j) { a.send(BP.out, BP.hid[j], r2(BP.dz[j]), 'bad'); });
        a.later(800, function () {
          range(2).forEach(function (j) { a.text('bl2-' + j + '-g', '∇' + r2(BP.dW2[j])); a.show('bl2-' + j + '-g'); });
          a.show('bd-h0 bd-h1'); tone(a, 'bh0 bh1', 'red');
        });
        bpEq(a, 'dW2 = dy·h = [−0.6, −0.5]', 'red');
      }, wait: 2900 },
      { line: [9, 10], say: 'ReLU lets the error through (h &gt; 0), so it reaches the first-layer weights too.', run: function (a) {
        a.add(bpW1, 'aib-blamed');
        range(2).forEach(function (j) { range(2).forEach(function (i) { a.send(BP.hid[j], BP.in[i], r2(BP.dW1[j][i]), 'bad'); }); });
        a.later(800, function () {
          range(2).forEach(function (i) { range(2).forEach(function (j) { var id = 'bl1-' + i + '-' + j; a.text(id + '-g', '∇' + r2(BP.dW1[j][i])); a.show(id + '-g'); }); });
          tone(a, 'bx0 bx1', 'red');
        });
        bpEq(a, 'dW1 = outer(dz, x) = δ × input', 'red');
      }, wait: 2900 },
      { line: [13, 14, 15], say: 'Each weight takes a small step <b>against</b> its gradient: w −= 0.2 × ∇.', run: function (a) {
        a.rm(bpW1.concat(bpW2), 'aib-blamed');
        a.hide('bd-y bd-h0 bd-h1');
        tone(a, 'bx0 bx1 bh0 bh1 by', 'gray');
        range(2).forEach(function (i) { range(2).forEach(function (j) {
          var id = 'bl1-' + i + '-' + j;
          a.hide(id + '-g'); a.set(id + '-w', wFmt(BP.nW1[j][i])); a.add(id, 'aib-up');
          a.css('b1-' + i + '-' + j, 'stroke-width', bpSw(BP.nW1[j][i]));
        }); });
        range(2).forEach(function (j) {
          a.hide('bl2-' + j + '-g'); a.set('bl2-' + j + '-w', wFmt(BP.nW2[j])); a.add('bl2-' + j, 'aib-up');
          a.css('b2-' + j, 'stroke-width', bpSw(BP.nW2[j]));
        });
        a.set('bh0-v', '·'); a.set('bh1-v', '·'); a.set('by-v', '·');
        bpEq(a, 'e.g. 0.5 − 0.2·(−0.6) = 0.62', 'green');
      }, wait: 2800 },
      { line: [1, 2, 3], say: 'Next forward pass: y = 0.75 and the loss drops from 0.25 to <b>0.06</b>.', run: function (a) {
        a.rm(bpW1.concat(bpW2).map(function (e) { return e.replace('b', 'bl'); }), 'aib-up');
        range(2).forEach(function (i) { range(2).forEach(function (j) { a.send(BP.in[i], BP.hid[j], '', 'aib-dot'); }); });
        a.later(800, function () {
          a.set('bh0-v', String(+BP.nh[0].toFixed(3))); a.set('bh1-v', r2(BP.nh[1])); tone(a, 'bh0 bh1', 'blue');
          range(2).forEach(function (j) { a.send(BP.hid[j], BP.out, '', 'aib-dot'); });
        });
        a.later(1600, function () {
          a.set('by-v', BP.ny.toFixed(2)); tone(a, 'by', 'green');
          a.set('bp-y', BP.ny.toFixed(2)); a.set('bp-l', BP.nloss.toFixed(2)); tone(a, 'bp-loss', 'green');
        });
        bpEq(a, 'loss = (0.75 − 1.0)² ≈ 0.06', 'green');
      }, wait: 3200 },
      { say: 'Repeat this thousands of times and the loss keeps shrinking.', run: function (a) {
        a.hide('bp-eq'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. A* Pathfinding ======================= */
  var AR = 6, AC = 8, ACS = 54, AGX = 40, AGY = 56;
  var AWALL = ['0,3', '1,3', '2,3', '3,3', '3,4', '4,4'];
  var ASTART = [2, 1], AGOAL = [3, 6];
  var akey = function (p) { return p[0] + ',' + p[1]; };
  var aid = function (k) { return 'as-' + k.replace(',', '-'); };
  /* run the exact algorithm from the code panel: heap of (f, h, cell), 4-neighbour moves, cost 1 */
  var ASTAR = (function () {
    var hh = function (p) { return Math.abs(p[0] - AGOAL[0]) + Math.abs(p[1] - AGOAL[1]); };
    var cmp = function (p, q) { return p[0] - q[0] || p[1] - q[1] || p[2][0] - q[2][0] || p[2][1] - q[2][1]; };
    var pq = [[hh(ASTART), hh(ASTART), ASTART]], g = {}, came = {}, closed = {}, out = [];
    g[akey(ASTART)] = 0;
    while (pq.length) {
      pq.sort(cmp);
      var top = pq.shift(), cur = top[2], ck = akey(cur);
      if (ck === akey(AGOAL)) break;
      if (closed[ck]) continue;
      closed[ck] = 1;
      var pushed = [];
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) {
        var nb = [cur[0] + d[0], cur[1] + d[1]], nk = akey(nb);
        if (nb[0] < 0 || nb[0] >= AR || nb[1] < 0 || nb[1] >= AC || AWALL.indexOf(nk) >= 0) return;
        var ng = g[ck] + 1;
        if (ng >= (g[nk] === undefined ? 99 : g[nk])) return;
        g[nk] = ng; came[nk] = ck;
        var hn = hh(nb);
        pq.push([ng + hn, hn, nb]); pushed.push([nk, ng, hn]);
      });
      out.push({ k: ck, g: g[ck], h: hh(cur), pushed: pushed });
    }
    var path = [akey(AGOAL)];
    while (came[path[0]]) path.unshift(came[path[0]]);
    /* running open/closed counts after each expansion */
    var open = {}, nClosed = 0;
    open[akey(ASTART)] = 1;
    out.forEach(function (e) {
      delete open[e.k]; nClosed++;
      e.pushed.forEach(function (p) { open[p[0]] = 1; });
      e.nOpen = Object.keys(open).length; e.nClosed = nClosed;
    });
    return { exp: out, path: path, h0: hh(ASTART) };
  })();
  var acx = function (k) { return AGX + (+k.split(',')[1]) * ACS + ACS / 2; };
  var acy = function (k) { return AGY + (+k.split(',')[0]) * ACS + ACS / 2; };
  var allCells = [];
  range(AR).forEach(function (r) { range(AC).forEach(function (c) { if (AWALL.indexOf(r + ',' + c) < 0) allCells.push(aid(r + ',' + c)); }); });
  var aVals = function (a, k, g, h) {
    var id = aid(k);
    a.text(id + '-g', String(g)); a.text(id + '-h', String(h)); a.text(id + '-f', String(g + h));
  };
  var aExpand = function (a, e) {
    a.rm(allCells, 'glow');
    tone(a, aid(e.k), 'blue'); a.add(aid(e.k), 'glow');
    e.pushed.forEach(function (p) { aVals(a, p[0], p[1], p[2]); tone(a, aid(p[0]), 'amber'); a.flash(aid(p[0])); });
    a.text('a-cur-t', '(' + e.k + ')  f = ' + e.g + ' + ' + e.h + ' = <b>' + (e.g + e.h) + '</b>');
    a.text('a-cnt-o', String(e.nOpen)); a.text('a-cnt-c', String(e.nClosed));
  };
  var aStep = function (from, to, say, line) {
    return { line: line || [8, 9, 13, 14, 19], say: say, run: function (a) {
      a.show('a-cur a-cnt');
      ASTAR.exp.slice(from, to).forEach(function (e, i) { a.later(i * 380, function () { aExpand(a, e); }); });
    }, wait: Math.max(2400, (to - from) * 380 + 1500) };
  };
  var apathD = 'M ' + ASTAR.path.map(function (k) { return acx(k) + ' ' + acy(k); }).join(' L ');
  S.push({
    id: 'a-star', title: 'A* Pathfinding', pillar: 'Search', file: 'astar.py',
    tag: 'Always expand the cell with the lowest <b>f = g + h</b>: steps taken so far plus a guess of the distance left.',
    code: [
      'from heapq import heappush, heappop',
      '',
      'def h(p):  # Manhattan distance to goal',
      '    return abs(p[0]-G[0]) + abs(p[1]-G[1])',
      '',
      'def a_star(S, G):',
      '    pq = [(h(S), h(S), S)]  # (f, h, cell)',
      '    g, came, closed = {S: 0}, {}, set()',
      '    while pq:',
      '        f, _, cur = heappop(pq)',
      '        if cur == G:',
      '            return path(came, G)',
      '        if cur in closed: continue',
      '        closed.add(cur)',
      '        for nb in neighbors(cur):',
      '            ng = g[cur] + 1',
      '            if ng >= g.get(nb, 99): continue',
      '            g[nb], came[nb] = ng, cur',
      '            hn = h(nb)',
      '            heappush(pq, (ng + hn, hn, nb))'
    ].join('\n'),
    html: svg() +
      range(AR).map(function (r) {
        return range(AC).map(function (c) {
          var k = r + ',' + c, wall = AWALL.indexOf(k) >= 0;
          var tag = k === akey(ASTART) ? '<span class="aib-ctag">S</span>' : k === akey(AGOAL) ? '<span class="aib-ctag">G</span>' : '';
          return I(aid(k), AGX + c * ACS + 2, AGY + r * ACS + 2,
            wall ? '' : tag + '<b id="' + aid(k) + '-f"></b><i class="aib-g" id="' + aid(k) + '-g"></i><i class="aib-h" id="' + aid(k) + '-h"></i>',
            { w: ACS - 4, h: ACS - 4, cls: 'aib-cell ' + (wall ? 'aib-wall' : (k === akey(ASTART) ? 'purple' : k === akey(AGOAL) ? 'green' : 'gray')) });
        }).join('');
      }).join('') +
      topSvg('<path id="a-path" class="wire aib-path" d="' + apathD + '" pathLength="1"/>') +
      I('a-leg', 512, 60, '<span class="chip amber">open</span> <span class="chip blue">closed</span> <span class="chip green">path</span> <span class="chip aib-wallchip">wall</span>', { w: 270, cls: 'aib-legend' }) +
      I('a-key', 512, 128, '<span class="aib-cell aib-keycell gray"><b>f</b><i class="aib-g">g</i><i class="aib-h">h</i></span>' +
        '<span class="aib-keytxt"><b>g</b> = steps from S<br><b>h</b> = |Δrow| + |Δcol| to G<br><b>f</b> = g + h</span>', { w: 270, cls: 'aib-key' }) +
      I('a-cur', 512, 214, '<div class="hd">expanding</div><div class="aib-mono" id="a-cur-t">—</div>', { w: 270, cls: 'card blue hidden' }) +
      I('a-cnt', 512, 300, 'open <b id="a-cnt-o">1</b> · closed <b id="a-cnt-c">0</b>', { cls: 'chip big hidden' }) +
      moral(398, 'A*: g keeps it shortest, h points it at the goal'),
    steps: [
      { line: 5, say: 'Find the shortest path from <b>S</b> to <b>G</b>; grey cells are walls.', run: function () {}, wait: 2000 },
      { line: [2, 3, 6], say: 'h = <b>Manhattan distance</b> to G, a guess that never overestimates; S gets f = 0 + 6.', run: function (a) {
        aVals(a, akey(ASTART), 0, ASTAR.h0); tone(a, aid(akey(ASTART)), 'amber'); a.flash(aid(akey(ASTART)));
      }, wait: 2600 },
      aStep(0, 1, 'Pop S (lowest f), close it, and push its 4 neighbours with their f = g + h.'),
      aStep(1, 4, 'Keep popping the lowest f = 6 — the search heads straight for G…'),
      aStep(4, 11, '…until the wall blocks it: f rises to 8 and A* widens the search.'),
      aStep(11, 16, 'Going round the wall below, every cell has f = 10, the true detour length.'),
      { line: [9, 10, 11], say: '<b>G</b> is popped: follow <code>came</code> back from G to S — a 10-step shortest path.', run: function (a) {
        a.rm(allCells, 'glow');
        a.text('a-cur-t', '(' + akey(AGOAL) + ')  goal reached ✓');
        tone(a, 'a-cur', 'green');
        a.draw('a-path');
        ASTAR.path.forEach(function (k, i) { a.later(i * 90, function () { tone(a, aid(k), 'green'); }); });
      }, wait: 2800 },
      { say: 'With h = 0 this is Dijkstra; a good h skips most of the grid.', run: function (a) { a.show('moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 4. Q-Learning ======================= */
  var QR = 3, QC = 4, QCS = 100, QGX = 40, QGY = 64;
  var QWALL = '1,1', QGOAL = '0,3', QPIT = '1,3', QSTART = [2, 0];
  var ACTS = ['U', 'R', 'D', 'L'], ADIR = { U: [-1, 0], R: [0, 1], D: [1, 0], L: [0, -1] }, AARR = { U: '↑', R: '→', D: '↓', L: '←' };
  var qterm = function (k) { return k === QGOAL || k === QPIT; };
  var qmove = function (r, c, act) {
    var nr = r + ADIR[act][0], nc = c + ADIR[act][1];
    if (nr < 0 || nr >= QR || nc < 0 || nc >= QC || nr + ',' + nc === QWALL) return [r, c];
    return [nr, nc];
  };
  var QSTATES = [];
  range(QR).forEach(function (r) { range(QC).forEach(function (c) { var k = r + ',' + c; if (k !== QWALL && !qterm(k)) QSTATES.push([r, c]); }); });
  /* what 500 episodes converge to: Q[s,a] = r + 0.9 · max Q[s'] (deterministic world) */
  var QSTAR = (function () {
    var Q = {};
    for (var it = 0; it < 100; it++) {
      QSTATES.forEach(function (s) {
        ACTS.forEach(function (act) {
          var n = qmove(s[0], s[1], act), nk = n[0] + ',' + n[1];
          var r = nk === QGOAL ? 10 : nk === QPIT ? -10 : 0;
          var best = qterm(nk) ? 0 : Math.max.apply(null, ACTS.map(function (b) { return Q[nk + b] || 0; }));
          Q[s[0] + ',' + s[1] + act] = r + 0.9 * best;
        });
      });
    }
    return Q;
  })();
  var qBest = function (k) {
    var b = 'U';
    ACTS.forEach(function (act) { if (QSTAR[k + act] > QSTAR[k + b] + 1e-9) b = act; });
    return b;
  };
  var qid = function (k) { return 'qc-' + k.replace(',', '-'); };
  var qvid = function (k, act) { return qid(k) + '-' + act; };
  var allQv = [];
  QSTATES.forEach(function (s) { ACTS.forEach(function (act) { allQv.push(qvid(s[0] + ',' + s[1], act)); }); });
  var qcx = function (k) { return QGX + (+k.split(',')[1]) * QCS + QCS / 2; };
  var qcy = function (k) { return QGY + (+k.split(',')[0]) * QCS + QCS / 2; };
  var qAgentAt = function (a, k) { a.move('q-ag', qcx(k) - 19, qcy(k) - 19); };
  var qSetQ = function (a, k, act, v, txt) {
    var id = qvid(k, act);
    a.set(id, txt || num(v));
    a.rm(id, 'aib-qpos aib-qneg');
    if (v > 0) a.add(id, 'aib-qpos'); else if (v < 0) a.add(id, 'aib-qneg');
  };
  var qFmt = function (v) { return num(+v.toFixed(1)); };
  /* one episode: agent restarts at START and follows `path` (list of "r,c"); returns time of arrival */
  var qWalk = function (a, path, onEnd) {
    a.add('q-ag', 'hidden');
    a.later(250, function () { qAgentAt(a, path[0]); });
    a.later(450, function () { a.rm('q-ag', 'hidden'); });
    path.slice(1).forEach(function (k, i) { a.later(800 + i * 380, function () { qAgentAt(a, k); }); });
    var tEnd = 800 + (path.length - 1) * 380 + 200;
    if (onEnd) a.later(tEnd, onEnd);
    return tEnd;
  };
  var qBell = function (a, hd, body) { a.text('q-bell-h', hd); a.set('q-bell-b', body); };
  var qEp = function (a, n, mode) { a.set('q-ep-n', n); a.text('q-ep-m', mode); tone(a, 'q-ep-m', mode === 'explore' ? 'amber' : 'green'); };
  var qReward = function (a, k, txt, t) { a.show('q-rw'); a.set('q-rw', txt); tone(a, 'q-rw', t); a.flash(qid(k), 'shake'); };
  var EP_PIT = ['2,0', '1,0', '0,0', '0,1', '0,2', '1,2', '1,3'];
  var EP_GOAL = ['2,0', '1,0', '0,0', '0,1', '0,2', '0,3'];
  S.push({
    id: 'q-learning', title: 'Q-Learning', pillar: 'Reinforcement learning', file: 'qlearning.py',
    tag: 'Learn by trial and error: a table of <b>Q-values</b> scores every action in every state, updated from rewards.',
    code: [
      'Q = defaultdict(float)    # Q[s, a] = 0',
      'alpha, gamma, eps = 0.5, 0.9, 0.2',
      '',
      'for episode in range(500):',
      '    s = START',
      '    while s not in (GOAL, PIT):',
      '        if random() < eps:      # explore',
      '            a = choice(ACTS)',
      '        else:                   # exploit',
      '            a = greedy(Q, s)',
      '        s2, r = step(s, a)      # +10/-10/0',
      '        best = max(Q[s2, b] for b in ACTS)',
      '        Q[s, a] += alpha * (r + gamma * best',
      '                            - Q[s, a])',
      '        s = s2'
    ].join('\n'),
    html: svg() +
      range(QR).map(function (r) {
        return range(QC).map(function (c) {
          var k = r + ',' + c, x = QGX + c * QCS + 2, y = QGY + r * QCS + 2, o = { w: QCS - 4, h: QCS - 4 };
          if (k === QWALL) { o.cls = 'aib-qcell aib-wall'; return I(qid(k), x, y, '', o); }
          if (k === QGOAL) { o.cls = 'aib-qcell aib-qterm green'; return I(qid(k), x, y, '<b>+10</b><small>goal</small>', o); }
          if (k === QPIT) { o.cls = 'aib-qcell aib-qterm red'; return I(qid(k), x, y, '<b>−10</b><small>pit</small>', o); }
          o.cls = 'aib-qcell gray';
          return I(qid(k), x, y,
            ACTS.map(function (act) { return '<i class="aib-qv aib-q' + act + '" id="' + qvid(k, act) + '">0</i>'; }).join('') +
            '<b class="aib-arrow hidden" id="' + qid(k) + '-ar">' + AARR[qBest(k)] + '</b>', o);
        }).join('');
      }).join('') +
      I('q-ag', qcx('2,0') - 19, qcy('2,0') - 19, '🤖', { w: 38, h: 38, cls: 'aib-agent' }) +
      I('q-ep', 470, 64, 'episode <b id="q-ep-n">0</b> <span class="badge amber" id="q-ep-m">explore</span>', { cls: 'chip big' }) +
      I('q-par', 470, 116, 'α = 0.5 · γ = 0.9', { cls: 'chip' }) +
      I('q-bell', 470, 160, '<div class="hd" id="q-bell-h">Bellman update</div><div class="aib-mono" id="q-bell-b">Q ← Q + α·(r + γ·max Q′ − Q)</div>', { w: 310, cls: 'card purple' }) +
      I('q-rw', 470, 300, 'r = 0', { cls: 'badge gray hidden' }) +
      I('q-leg', 470, 344, 'each cell: Q for ↑ → ↓ ← at its edges', { cls: 'label' }) +
      moral(398, 'Q-learning: rewards flow back through Q-values until the best move is obvious'),
    steps: [
      { line: [0, 1], say: 'The agent knows nothing: every Q-value starts at <b>0</b>. Goal = +10, pit = −10.', run: function () {}, wait: 2400 },
      { line: [5, 6, 7, 10], say: 'Episode 1: the agent tries random actions (<b>explore</b>) and falls into the pit.', run: function (a) {
        qEp(a, '1', 'explore'); a.hide('q-rw');
        qWalk(a, EP_PIT, function () { qReward(a, QPIT, 'r = −10', 'red'); });
      }, wait: 3800 },
      { line: [11, 12, 13], say: 'Bellman update: Q[(1,2), →] moves halfway (α = 0.5) toward −10, giving <b>−5</b>.', run: function (a) {
        qSetQ(a, '1,2', 'R', -5);
        qBell(a, 'Q[(1,2), →]', '0 + 0.5·(−10 + 0.9·0 − 0)<br>= <b>−5</b>');
      }, wait: 2800 },
      { line: [3, 4, 10, 12], say: 'Episode 2 reaches the goal: Q[(0,2), →] = 0 + 0.5·(10 − 0) = <b>5</b>.', run: function (a) {
        qEp(a, '2', 'explore'); a.hide('q-rw');
        qWalk(a, EP_GOAL, function () {
          qReward(a, QGOAL, 'r = +10', 'green');
          qSetQ(a, '0,2', 'R', 5);
          qBell(a, 'Q[(0,2), →]', '0 + 0.5·(10 + 0.9·0 − 0)<br>= <b>5</b>');
        });
      }, wait: 3800 },
      { line: [11, 12, 13], say: 'Episode 3: the reward leaks one step back — Q[(0,1), →] becomes <b>2.25</b>.', run: function (a) {
        qEp(a, '3', 'explore'); a.hide('q-rw');
        var steps = EP_GOAL.length - 1;
        qWalk(a, EP_GOAL, function () { qReward(a, QGOAL, 'r = +10', 'green'); });
        a.later(800 + 3 * 380 + 150, function () {
          qSetQ(a, '0,1', 'R', 2.25);
          qBell(a, 'Q[(0,1), →]', '0 + 0.5·(0 + 0.9·5 − 0)<br>= <b>2.25</b>');
        });
        a.later(800 + steps * 380 + 300, function () {
          qSetQ(a, '0,2', 'R', 7.5);
          qBell(a, 'Q[(0,1), →] = <b>2.25</b>', 'Q[(0,2), →] = 5 + 0.5·(10 − 5)<br>= <b>7.5</b>');
        });
      }, wait: 4200 },
      { line: 3, say: 'After 500 episodes the values settle: each step farther from the goal is worth ×0.9.', run: function (a) {
        qEp(a, '500', 'explore'); a.hide('q-rw'); a.add('q-ag', 'hidden');
        QSTATES.forEach(function (s) {
          var k = s[0] + ',' + s[1];
          ACTS.forEach(function (act) { qSetQ(a, k, act, QSTAR[k + act], qFmt(QSTAR[k + act])); });
        });
        qBell(a, 'converged', 'Q[(0,1), →] = 0 + 0.9·10<br>= <b>9</b>');
      }, wait: 3000 },
      { line: [8, 9], say: 'The highest Q in each cell is the best action — together they form the learned <b>policy</b>.', run: function (a) {
        a.add(allQv, 'aib-qdim');
        QSTATES.forEach(function (s) { var k = s[0] + ',' + s[1]; a.show(qid(k) + '-ar'); a.add(qvid(k, qBest(k)), 'aib-qbest'); });
        qBell(a, 'greedy(Q, s)', 'pick the action with max Q[s, a]');
      }, wait: 2800 },
      { line: [9, 10], say: 'Acting greedily, the agent walks <b>straight to the goal</b> — no wandering.', run: function (a) {
        qEp(a, 'final', 'greedy');
        var path = ['2,0'], k = '2,0';
        while (!qterm(k)) { var p = k.split(','), n = qmove(+p[0], +p[1], qBest(k)); k = n[0] + ',' + n[1]; path.push(k); }
        qWalk(a, path, function () { qReward(a, QGOAL, 'r = +10 ✓', 'green'); });
        qBell(a, 'greedy(Q, s)', 'pick the action with max Q[s, a]');
      }, wait: 3800 },
      { say: 'No one told the agent the route — it learned it from rewards alone.', run: function (a) { a.show('moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 5. Attention ======================= */
  var WORDS = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired'];
  var ASC = [0.1, 2.4, 0.6, -0.3, 1.0, 0.2, 1.1];               /* q·k / √d for the query "it" */
  var AWT = (function () {
    var e = ASC.map(Math.exp), t = e.reduce(function (s, v) { return s + v; }, 0);
    return e.map(function (v) { return v / t; });               /* .05 .51 .08 .03 .13 .06 .14 */
  })();
  var AWR = AWT.map(function (w) { return +w.toFixed(2); });    /* rounded, still sums to 1.00 */
  var ATONE = ['gray', 'purple', 'blue', 'gray', 'amber', 'gray', 'green'];
  var awx = function (k) { return 100 + 100 * k; };
  var AQ = [400, 292];
  var beamD = function (k) { return 'M ' + AQ[0] + ' ' + AQ[1] + ' Q ' + awx(k) + ' ' + 236 + ' ' + awx(k) + ' ' + 164; };
  var beams = range(7).map(function (k) { return 'at-b' + k; });
  var SEGW = 262;
  S.push({
    id: 'attention', title: 'Attention', pillar: 'Transformers', file: 'attention.py',
    tag: 'The core of Transformers: each word builds its meaning as a <b>weighted mix</b> of every word it pays attention to.',
    code: [
      'import numpy as np',
      '',
      'def softmax(z):',
      '    e = np.exp(z - z.max())',
      '    return e / e.sum()',
      '',
      '# X: one embedding row per word (7 x d)',
      'Q, K, V = X @ Wq, X @ Wk, X @ Wv',
      '',
      'i = 4                         # "it"',
      'scores = K @ Q[i] / np.sqrt(d)',
      'w = softmax(scores)           # sums to 1',
      'out = w @ V                   # new "it"'
    ].join('\n'),
    html: svg(range(7).map(function (k) {
        return '<path id="at-b' + k + '" class="aib-beam" d="' + beamD(k) + '"/>';
      }).join('')) +
      range(7).map(function (k) {
        return I('at-w' + k, awx(k) - 44, 60, WORDS[k], { w: 88, h: 40, cls: 'aib-word ' + ATONE[k] + ' hidden' }) +
          I('at-kv' + k, awx(k) - 44, 106, '<i>q</i><i>k</i><i>v</i>', { w: 88, cls: 'aib-kv hidden' }) +
          I('at-s' + k, awx(k) - 34, 132, '<b id="at-s' + k + '-t"></b>', { w: 68, h: 26, cls: 'aib-score hidden' });
      }).join('') +
      I('at-sl', 8, 137, 'score', { cls: 'label hidden' }) +
      I('at-q', AQ[0] - 60, AQ[1], '<small>query</small><b id="at-q-t">it</b>', { w: 120, h: 50, cls: 'aib-word aib-query amber hidden' }) +
      I('at-l', 40, 304, '<b>q·k / √d</b> → softmax<br>= attention weights', { cls: 'label hidden' }) +
      I('at-out', 492, 300, '<div class="hd">new “it” = Σ wᵢ · vᵢ</div><div class="aib-stack">' +
        range(7).map(function (k) { return '<i id="at-g' + k + '" class="' + ATONE[k] + '"></i>'; }).join('') +
        '</div><div class="aib-stack-l" id="at-out-l">&nbsp;</div>', { w: 290, cls: 'card purple hidden' }) +
      moral(398, 'Attention: every word looks at every word and mixes in what is relevant'),
    steps: [
      { line: 6, say: 'A sentence enters the Transformer as one vector per word.', run: function (a) {
        range(7).forEach(function (k) { a.later(k * 120, function () { a.show('at-w' + k); }); });
      }, wait: 2100 },
      { line: 7, say: 'Each word is projected into a <b>query</b> (what I look for), a <b>key</b> (what I offer) and a <b>value</b>.', run: function (a) {
        range(7).forEach(function (k) { a.later(k * 90, function () { a.show('at-kv' + k); }); });
      }, wait: 2600 },
      { line: 9, say: 'To update <b>it</b>, its query is compared with the key of every word — itself included.', run: function (a) {
        a.spawn('at-q', 'at-w4'); a.add('at-w4', 'glow'); a.show('at-l');
        a.add(beams, 'aib-on');
      }, wait: 2400 },
      { line: 10, say: 'Dot products score how well each key matches: <b>cat</b> scores highest (2.4).', run: function (a) {
        a.rm('at-w4', 'glow'); a.show('at-sl'); a.text('at-sl', 'score');
        range(7).forEach(function (k) { a.show('at-s' + k); a.set('at-s' + k + '-t', num(ASC[k], 1)); tone(a, 'at-s' + k, k === 1 ? 'purple' : 'gray'); });
      }, wait: 2500 },
      { line: 11, say: '<b>Softmax</b> turns scores into weights that sum to 1 — beam width = weight; cat gets <b>0.51</b>.', run: function (a) {
        a.text('at-sl', 'weight');
        range(7).forEach(function (k) {
          a.set('at-s' + k + '-t', AWR[k].toFixed(2));
          a.css('at-b' + k, 'stroke-width', (1 + 18 * AWT[k]).toFixed(2));
          a.css('at-b' + k, 'opacity', (0.25 + 1.2 * AWT[k]).toFixed(2));
        });
        a.add('at-b1', 'aib-beam-top'); a.add('at-w1', 'glow');
      }, wait: 2800 },
      { line: 12, say: 'Each word sends its <b>value</b>, scaled by its weight, into the new vector for “it”.', run: function (a) {
        a.rm('at-w1', 'glow'); a.show('at-out');
        range(7).forEach(function (k) {
          a.send('at-w' + k, 'at-out', AWR[k].toFixed(2), k === 1 ? '' : 'aib-small');
          a.later(700, function () { a.css('at-g' + k, 'width', Math.round(AWR[k] * SEGW) + 'px'); });
        });
        a.later(900, function () { a.text('at-out-l', '<b>51%</b> cat · 14% tired · 13% it · …'); });
      }, wait: 3000 },
      { line: 12, say: 'Now the vector for <b>it</b> mostly carries the meaning of <b>cat</b> — what “it” refers to.', run: function (a) {
        a.set('at-q-t', 'it ≈ cat'); tone(a, 'at-q', 'purple'); a.add('at-q', 'glow'); a.add('at-w1', 'glow');
      }, wait: 2800 },
      { say: 'Transformers run this for every word at once, in many heads and layers.', run: function (a) {
        a.rm('at-q at-w1', 'glow'); a.hide('at-l'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.AI_SCENES = (window.AI_SCENES || []).concat(S);
})();
