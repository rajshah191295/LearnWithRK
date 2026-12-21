/* Neural Networks track, part 2 — how ARTIFICIAL neural networks work, step by step.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * One running example is used throughout (scenes 3, 4, 6, and the first row of scene 5):
 *   x = [1.0, 0.5], target y = 1, 2 inputs -> 2 hidden (ReLU) -> 1 output (sigmoid)
 *   W1 = [[0.5, -0.3], [0.4, 0.8]]  (rows = inputs, cols = hidden)   b1 = [0.1, 0.0]
 *   W2 = [[0.4], [0.8]]                                              b2 = [0.1]
 *   z1 = [0.8, 0.1], h = [0.8, 0.1], z2 = 0.5, y_hat = 0.6225, BCE loss = 0.4741
 * Every number on stage was computed in node from these values (scene 7 uses the weights and
 * losses of a real training run done offline). Each step's end state is derived from static
 * data, so fast-forward (a.instant) lands on exactly the same picture as live playback.
 * CSS classes live in track-ann.css (na-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  /* number -> text with a real minus sign */
  var num = function (v, d) {
    var s = d === undefined ? String(v) : v.toFixed(d);
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var sig = function (z) { return 1 / (1 + Math.exp(-z)); };
  /* plain SVG line (always visible unless given na-off) */
  var line = function (id, x1, y1, x2, y2, cls, sw) {
    return '<path id="' + id + '" class="' + cls + '" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '"' +
      (sw ? ' style="stroke-width:' + sw + '"' : '') + '/>';
  };
  /* path whose geometry lives in CSS `d` so it can transition */
  var pth = function (id, d, cls, arrow) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' +
      (arrow ? ' marker-end="url(#m-arrow)"' : '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };
  var on = function (a, ids) { a.rm(ids, 'na-off'); };
  var off = function (a, ids) { a.add(ids, 'na-off'); };
  /* round marker positioned by its centre */
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'na-dot ' + cls }); };
  var place = function (a, id, x, y, s) { a.move(id, x - s / 2, y - s / 2); };
  var node = function (id, x, y, name, val, cls, s) {
    s = s || 54;
    return I(id, x - s / 2, y - s / 2, '<small>' + name + '</small><b id="' + id + '-v">' + val + '</b>', { w: s, h: s, cls: 'na-node ' + (cls || 'gray') });
  };
  /* centred pill label */
  var pill = function (id, cx, cy, w, html, cls) { return I(id, cx - w / 2, cy - 11, html, { w: w, h: 22, cls: cls }); };
  var eq = function (a, id, html, t) { a.set(id, html); tone(a, id, t); };

  var S = [];

  /* ======================= 1. The Artificial Neuron ======================= */
  var AN = {
    x: [1.0, 0.5, 0.8], w: [0.6, -0.9, 0.4], b: -0.1, w1b: -0.2,
    inP: [[80, 110], [80, 205], [80, 300]], neu: [430, 205], out: [722, 205]
  };
  var anAt = function (i, t) { var p = AN.inP[i]; return [p[0] + (AN.neu[0] - p[0]) * t, p[1] + (AN.neu[1] - p[1]) * t]; };
  var anSw = function (w) { return (1 + 5 * Math.abs(w)).toFixed(2); };
  var anEdge = range(3).map(function (i) { return 'ae' + i; });
  S.push({
    id: 'artificial-neuron', title: 'The Artificial Neuron', pillar: 'Building blocks', section: 'Artificial networks', file: 'neuron.py',
    tag: 'Multiply each input by a <b>weight</b>, add them up with a <b>bias</b>, squash the sum with an <b>activation</b>.',
    code: [
      'import numpy as np',
      '',
      'def sigmoid(z):',
      '    return 1 / (1 + np.exp(-z))',
      '',
      'x = np.array([1.0, 0.5, 0.8])  # inputs',
      'w = np.array([0.6, -0.9, 0.4]) # weights',
      'b = -0.1                       # bias',
      '',
      'p = x * w        # [0.6, -0.45, 0.32]',
      'z = p.sum() + b  # 0.37',
      'out = sigmoid(z) # 0.591',
      '',
      'w[1] = -0.2      # change one weight',
      'out = sigmoid(x @ w + b)  # 0.673'
    ].join('\n'),
    html: svg(
      range(3).map(function (i) {
        var p = AN.inP[i];
        return line('ae' + i, p[0], p[1], AN.neu[0], AN.neu[1], 'na-edge ' + (AN.w[i] < 0 ? 'na-neg' : 'na-pos'), anSw(AN.w[i]));
      }).join('') +
      line('ab-e', AN.neu[0], 117, AN.neu[0], 165, 'na-edge na-pos na-faintline', 2) +
      wire('a-w1', 'M 472 205 L 532 205', {}) +
      wire('a-w2', 'M 612 205 L 688 205', {})
    ) +
      I('al-in', 30, 46, 'inputs', { w: 100, cls: 'label na-center' }) +
      I('al-ne', 370, 46, 'neuron', { w: 120, cls: 'label na-center' }) +
      range(3).map(function (i) { return node('ax' + i, AN.inP[i][0], AN.inP[i][1], 'x' + (i + 1), AN.x[i].toFixed(1), 'gray hidden'); }).join('') +
      range(3).map(function (i) {
        var at = anAt(i, 0.3);
        return pill('aw' + i, at[0], at[1], 78, '<small>w' + (i + 1) + '</small> <b id="aw' + i + '-v">' + num(AN.w[i], 1) + '</b>', 'na-wl hidden');
      }).join('') +
      range(3).map(function (i) {
        var at = anAt(i, 0.63);
        return pill('ap' + i, at[0], at[1], 64, num(AN.x[i] * AN.w[i], 2), 'na-prod gray hidden');
      }).join('') +
      pill('ab', AN.neu[0], 106, 96, '<small>bias</small> <b>' + num(AN.b, 2) + '</b>', 'na-wl hidden') +
      I('aneu', AN.neu[0] - 40, AN.neu[1] - 40, '<small>Σ + b</small><b id="aneu-v">Σ</b>', { w: 80, h: 80, cls: 'na-node gray' }) +
      I('aact', 534, 177, '<svg viewBox="0 0 60 30" width="60" height="30" aria-hidden="true"><path class="na-mini" d="M2 27 C 22 27 24 3 30 3 S 40 3 58 3"/></svg><small>sigmoid</small>',
        { w: 78, h: 56, cls: 'na-act gray' }) +
      node('aout', AN.out[0], AN.out[1], 'out', '·', 'gray', 62) +
      I('aeq', 40, 334, '<span class="chip big" id="aeq-t">out = σ(Σ wᵢ·xᵢ + b)</span>', { w: 720, cls: 'na-center' }) +
      moral(398, 'A neuron is a weighted vote: Σ wᵢ·xᵢ + b, squashed by an activation'),
    steps: [
      { line: 5, say: 'Three numbers arrive at the neuron: <b>x = [1.0, 0.5, 0.8]</b>.', run: function (a) {
        a.show('ax0 ax1 ax2'); tone(a, 'ax0 ax1 ax2', 'amber'); a.flash('ax0 ax1 ax2');
      }, wait: 2100 },
      { line: [6, 7], say: 'Each input has its own <b>weight</b> (blue +, red −, thicker = stronger) and the neuron has a <b>bias</b>.', run: function (a) {
        a.add(anEdge.concat('ab-e'), 'na-on'); a.show('aw0 aw1 aw2 ab');
      }, wait: 2600 },
      { line: 9, say: 'Multiply each input by its weight: 1.0·0.6 = <b>0.60</b>, 0.5·(−0.9) = <b>−0.45</b>, 0.8·0.4 = <b>0.32</b>.', run: function (a) {
        range(3).forEach(function (i) { a.send(AN.inP[i], anAt(i, 0.63), AN.x[i].toFixed(1)); });
        a.later(750, function () {
          a.show('ap0 ap1 ap2'); tone(a, 'ap0 ap2', 'blue'); tone(a, 'ap1', 'red');
        });
        eq(a, 'aeq-t', '1.0·0.6 = 0.60 &nbsp; 0.5·(−0.9) = −0.45 &nbsp; 0.8·0.4 = 0.32', 'blue');
      }, wait: 2900 },
      { line: 10, say: 'Add the products (0.47) and the bias (−0.1): the weighted sum is <b>z = 0.37</b>.', run: function (a) {
        range(3).forEach(function (i) { a.send(anAt(i, 0.63), AN.neu, '', 'na-dotp'); });
        a.send([AN.neu[0], 106], AN.neu, '', 'na-dotp');
        a.later(750, function () { a.set('aneu-v', '0.37'); tone(a, 'aneu', 'purple'); });
        eq(a, 'aeq-t', 'z = 0.60 − 0.45 + 0.32 − 0.10 = <b>0.37</b>', 'purple');
      }, wait: 2700 },
      { line: 11, say: 'The <b>activation</b> squashes z into (0, 1): sigmoid(0.37) = <b>0.591</b>.', run: function (a) {
        a.draw('a-w1'); tone(a, 'aact', 'purple');
        a.later(600, function () { a.draw('a-w2'); a.send([612, 205], AN.out, '0.37'); });
        a.later(1300, function () { a.set('aout-v', '0.591'); tone(a, 'aout', 'green'); a.add('aout', 'glow'); });
        eq(a, 'aeq-t', 'out = σ(0.37) = 1 / (1 + e<sup>−0.37</sup>) = <b>0.591</b>', 'green');
      }, wait: 2900 },
      { line: [13, 14], say: 'Change one weight, w2: −0.9 → <b>−0.2</b>. The product shrinks to −0.10, so z = 0.72 and out = <b>0.673</b>.', run: function (a) {
        a.rm('aout', 'glow');
        a.set('aw1-v', '−0.2'); a.add('aw1', 'na-up'); a.css('ae1', 'stroke-width', anSw(AN.w1b));
        a.later(500, function () { a.set('ap1', '−0.10'); });
        a.later(1000, function () { a.set('aneu-v', '0.72'); a.set('aout-v', '0.673'); a.add('aout', 'glow'); });
        eq(a, 'aeq-t', 'z = 0.60 − 0.10 + 0.32 − 0.10 = 0.72 → σ = <b>0.673</b>', 'amber');
      }, wait: 3000 },
      { line: 14, say: 'Think of it as a <b>weighted vote</b>: positive products push the output up, negative ones push it down.', run: function (a) {
        a.rm('aw1', 'na-up'); a.rm('aout', 'glow');
        tone(a, 'ap0 ap2', 'green'); tone(a, 'ap1', 'red');
        a.add('ap0 ap2', 'glow'); a.flash('ap0 ap1 ap2');
        eq(a, 'aeq-t', 'yes: +0.60 +0.32 &nbsp; no: −0.10 −0.10 (bias) → leans yes, 0.673', 'green');
      }, wait: 2900 },
      { say: 'Learning = finding the weights and bias that make these votes give the right answer.', run: function (a) {
        a.rm('ap0 ap2', 'glow'); a.hide('aeq'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Activation Functions ======================= */
  var AZ = [-2, -0.5, 1, 2];
  var acX = function (z) { return 220 + 40 * z; };
  var acY = function (v) { return 222 - 76 * v; };
  var ACT = {
    step: function (z) { return z >= 0 ? 1 : 0; },
    sigmoid: sig,
    tanh: function (z) { return Math.tanh(z); },
    relu: function (z) { return Math.max(0, z); },
    leaky: function (z) { return z > 0 ? z : 0.1 * z; },
    dsig: function (z) { var s = sig(z); return s * (1 - s); },
    drelu: function (z) { return z > 0 ? 1 : 0; }
  };
  var acCurve = function (f, z0, z1) {
    var pts = [];
    for (var z = z0; z <= z1 + 1e-9; z += 0.1) pts.push([acX(z), acY(f(z))]);
    return poly(pts);
  };
  var acStepD = 'M 60 222 L 220 222 M 220 146 L 380 146';
  var ROWS = [
    ['step', 'step', 'gray', [0, 0, 1, 1]],
    ['sigmoid', 'sigmoid', 'blue', [0.119, 0.378, 0.731, 0.881]],
    ['tanh', 'tanh', 'purple', [-0.964, -0.462, 0.762, 0.964]],
    ['relu', 'ReLU', 'green', [0, 0, 1, 2]],
    ['leaky', 'leaky', 'amber', [-0.2, -0.05, 1, 2]],
    ['dsig', 'σ′(z)', 'blue', [0.105, 0.235, 0.197, 0.105]],
    ['drelu', 'ReLU′', 'green', [0, 0, 1, 1]]
  ];
  var acFmt = function (v) { return num(v); };
  var acDots = function (a, f) {
    AZ.forEach(function (z, k) { place(a, 'zd' + k, acX(z), acY(ACT[f](z)), 12); });
  };
  S.push({
    id: 'activation-functions', title: 'Activation Functions', pillar: 'Building blocks', section: 'Artificial networks', file: 'activations.py',
    tag: 'The activation bends the weighted sum. Without that bend, a deep network is just one big linear function.',
    code: [
      'import numpy as np',
      '',
      'z = np.array([-2, -0.5, 1, 2])',
      '',
      'step    = (z >= 0) * 1.0',
      'sigmoid = 1 / (1 + np.exp(-z))',
      'tanh    = np.tanh(z)',
      'relu    = np.maximum(0, z)',
      'leaky   = np.where(z > 0, z, 0.1 * z)',
      '',
      '# without activations, layers collapse',
      'W1 = np.array([[1, -1], [2, 0]])',
      'W2 = np.array([[0.5, 1]])',
      'x  = np.array([1, 2])',
      'W2 @ (W1 @ x)               # [1.5]',
      '(W2 @ W1) @ x               # [1.5] same!',
      'W2 @ np.maximum(0, W1 @ x)  # [2.0]',
      '',
      '# derivatives, needed for backprop',
      'd_sigmoid = sigmoid * (1 - sigmoid)',
      'd_relu    = (z > 0) * 1.0'
    ].join('\n'),
    html: svg(
      '<path class="na-grid" d="M 60 146 L 380 146 M 60 70 L 380 70 M 60 298 L 380 298"/>' +
      '<path class="na-axis" d="M 56 222 L 384 222 M 220 50 L 220 318"/>' +
      wire('c-step', acStepD, { cls: 'na-curve gray', marker: 'none' }) +
      wire('c-sigmoid', acCurve(ACT.sigmoid, -4, 4), { cls: 'na-curve blue', marker: 'none' }) +
      wire('c-tanh', acCurve(ACT.tanh, -4, 4), { cls: 'na-curve purple', marker: 'none' }) +
      wire('c-leaky', acCurve(ACT.leaky, -4, 2.2), { cls: 'na-curve amber', marker: 'none' }) +
      wire('c-relu', acCurve(ACT.relu, -4, 2.2), { cls: 'na-curve green', marker: 'none' }) +
      wire('c-dsig', acCurve(ACT.dsig, -4, 4), { cls: 'na-curve na-dash blue', marker: 'none' }) +
      wire('c-drelu', acStepD, { cls: 'na-curve na-dash green', marker: 'none' })
    ) +
      I('ac-zl', 388, 213, 'z', { cls: 'label' }) +
      [-4, -2, 2, 4].map(function (z) { return I('ac-t' + (z + 4), acX(z) - 14, 229, num(z), { w: 28, cls: 'na-tick' }); }).join('') +
      [-1, 1, 2].map(function (v) { return I('ac-v' + (v + 1), 196, acY(v) - 7, num(v), { w: 20, cls: 'na-tick na-right' }); }).join('') +
      AZ.map(function (z, k) { return dot('zd' + k, acX(z), acY(0), 12, 'amber hidden'); }).join('') +
      I('ac-leg', 40, 338, ROWS.slice(0, 5).map(function (r) {
        return '<span class="na-key hidden ' + r[2] + '" id="lg-' + r[0] + '"><i></i>' + r[1] + '</span>';
      }).join(''), { w: 360, cls: 'na-keys' }) +
      I('ac-tab', 412, 40, '<div class="na-trow na-thead"><span>z</span>' + AZ.map(function (z) { return '<b>' + num(z) + '</b>'; }).join('') + '</div>' +
        ROWS.map(function (r) {
          return '<div class="na-trow hidden ' + r[2] + '" id="tr-' + r[0] + '"><span>' + r[1] + '</span>' +
            r[3].map(function (v) { return '<b>' + acFmt(v) + '</b>'; }).join('') + '</div>';
        }).join(''), { w: 374, cls: 'card gray na-table hidden' }) +
      I('ac-col', 412, 40, '<div class="hd">no activation: 2 layers → 1</div>' +
        '<div class="na-mono">W1 @ x &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= [−1, 2]</div>' +
        '<div class="na-mono">W2 @ (W1 @ x) &nbsp;= <b>1.5</b></div>' +
        '<div class="na-mono na-gap">W2 @ W1 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;= [2.5, −0.5]</div>' +
        '<div class="na-mono">(W2 @ W1) @ x &nbsp;= <b>1.5</b> ← same!</div>' +
        '<div class="na-mono na-gap">with ReLU: relu([−1, 2]) = [0, 2]</div>' +
        '<div class="na-mono">W2 @ [0, 2] &nbsp;&nbsp;&nbsp;= <b class="na-g">2.0</b> ← new</div>',
        { w: 374, cls: 'card purple hidden' }) +
      moral(398, 'Non-linear activations let stacked layers bend — and their slopes drive learning'),
    steps: [
      { line: 2, say: 'Four weighted sums <b>z = −2, −0.5, 1, 2</b> wait on the z-axis.', run: function (a) {
        a.show('zd0 zd1 zd2 zd3 ac-tab'); a.flash('zd0 zd1 zd2 zd3');
      }, wait: 2200 },
      { line: 4, say: '<b>Step</b>: fire (1) if z ≥ 0, else 0. All-or-nothing, like a biological spike.', run: function (a) {
        a.draw('c-step'); a.show('lg-step tr-step'); acDots(a, 'step');
      }, wait: 2500 },
      { line: 5, say: '<b>Sigmoid</b> is a smooth step: σ(z) = 1 / (1 + e<sup>−z</sup>) lands in (0, 1).', run: function (a) {
        a.add('c-step', 'na-faint'); a.draw('c-sigmoid'); a.show('lg-sigmoid tr-sigmoid'); acDots(a, 'sigmoid');
      }, wait: 2500 },
      { line: 6, say: '<b>tanh</b> is the same S-shape stretched to (−1, 1), centred on 0.', run: function (a) {
        a.add('c-sigmoid', 'na-faint'); a.draw('c-tanh'); a.show('lg-tanh tr-tanh'); acDots(a, 'tanh');
      }, wait: 2500 },
      { line: [7, 8], say: '<b>ReLU</b> = max(0, z): cheap and the default today. <b>Leaky ReLU</b> keeps a small 0.1·z slope below 0.', run: function (a) {
        a.add('c-tanh', 'na-faint'); a.draw('c-leaky'); a.draw('c-relu');
        a.show('lg-relu lg-leaky tr-relu tr-leaky'); acDots(a, 'relu');
      }, wait: 2900 },
      { line: [10, 11, 12, 13, 14, 15, 16], say: 'Why bend at all? With no activation, W2(W1x) = (W2W1)x = <b>1.5</b>: two layers collapse into one. ReLU gives <b>2.0</b>.', run: function (a) {
        a.hide('ac-tab'); a.show('ac-col');
        a.later(700, function () { a.flash('ac-col', 'pulse'); });
      }, wait: 3600 },
      { line: [18, 19, 20], say: 'Backprop needs the <b>slopes</b>: σ′ = σ(1 − σ) peaks at 0.25; ReLU′ is just 0 or 1.', run: function (a) {
        a.hide('ac-col'); a.show('ac-tab tr-dsig tr-drelu');
        a.add('c-step c-sigmoid c-tanh c-relu c-leaky', 'na-faint');
        a.draw('c-dsig'); a.draw('c-drelu'); acDots(a, 'dsig');
      }, wait: 3000 },
      { say: 'Pick ReLU for hidden layers, sigmoid for a yes/no output.', run: function (a) {
        a.hide('ac-leg'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The Forward Pass ======================= */
  /* matrix widget: rows x cols cells of 54 x 30 px */
  var CW = 54, CH = 30;
  var mat = function (id, x, y, rows, cols, vals, cls) {
    var w = cols * CW + 14, h = rows * CH + 10, inner = '';
    range(rows).forEach(function (r) {
      range(cols).forEach(function (c) {
        var v = vals[r][c];
        inner += '<i id="' + id + '-' + r + '-' + c + '" style="left:' + (7 + c * CW) + 'px;top:' + (5 + r * CH) + 'px">' + v + '</i>';
      });
    });
    return I(id, x, y, inner, { w: w, h: h, cls: 'na-mat ' + (cls || '') });
  };
  var shp = function (id, x, w, y, t) { return I(id, x, y, t, { w: w, cls: 'na-shape hidden' }); };
  var op = function (id, x, y, t, w) { return I(id, x, y, t, { w: w || 22, cls: 'na-op hidden' }); };
  var fpHot = function (a, ids) { a.rm(fpAll, 'na-hot'); if (ids) a.add(ids, 'na-hot'); };
  var fpAll = ['fx-0-0', 'fx-0-1', 'fw-0-0', 'fw-0-1', 'fw-1-0', 'fw-1-1', 'fb-0-0', 'fb-0-1', 'fz-0-0', 'fz-0-1',
    'fh-0-0', 'fh-0-1', 'fg-0-0', 'fg-0-1', 'fv-0-0', 'fv-1-0', 'fc-0-0', 'fs-0-0', 'fy-0-0'].join(' ');
  var fpCard = function (a, hd, body, t) { a.text('fp-card-h', hd); a.set('fp-card-b', body); tone(a, 'fp-card', t); };
  S.push({
    id: 'forward-pass', title: 'The Forward Pass', pillar: 'Building blocks', section: 'Artificial networks', file: 'forward.py',
    tag: 'A layer is a <b>matrix multiplication</b> plus a bias, then an activation. Shapes must line up at every arrow.',
    code: [
      'import numpy as np',
      '',
      'def relu(z):',
      '    return np.maximum(0, z)',
      'def sigmoid(z):',
      '    return 1 / (1 + np.exp(-z))',
      '',
      'X  = np.array([[1.0, 0.5]])   # (1,2)',
      'W1 = np.array([[0.5, -0.3],',
      '               [0.4,  0.8]])  # (2,2)',
      'b1 = np.array([0.1, 0.0])     # (2,)',
      'W2 = np.array([[0.4], [0.8]]) # (2,1)',
      'b2 = np.array([0.1])          # (1,)',
      '',
      'Z1 = X @ W1 + b1   # (1,2) [[0.8, 0.1]]',
      'H  = relu(Z1)      # (1,2) [[0.8, 0.1]]',
      'Z2 = H @ W2 + b2   # (1,1) [[0.5]]',
      'y_hat = sigmoid(Z2)  # [[0.6225]]'
    ].join('\n'),
    html: svg() +
      I('fl1', 20, 34, 'layer 1 · hidden', { cls: 'label' }) +
      mat('fx', 20, 70, 1, 2, [['1.0', '0.5']], 'hidden') + shp('sx', 20, 122, 116, 'X (1,2)') +
      op('o1', 144, 76, '@') +
      mat('fw', 168, 55, 2, 2, [['0.5', '−0.3'], ['0.4', '0.8']], 'hidden') + shp('sw', 168, 122, 131, 'W1 (2,2)') +
      op('o2', 292, 76, '+') +
      mat('fb', 316, 70, 1, 2, [['0.1', '0.0']], 'hidden') + shp('sb', 316, 122, 116, 'b1 (2,)') +
      op('o3', 440, 76, '=') +
      mat('fz', 462, 70, 1, 2, [['·', '·']], 'hidden') + shp('sz', 462, 122, 116, 'Z1 (1,2)') +
      op('o4', 586, 77, 'ReLU →', 78) +
      mat('fh', 666, 70, 1, 2, [['·', '·']], 'hidden') + shp('sh', 666, 122, 116, 'H (1,2)') +
      I('fl2', 20, 168, 'layer 2 · output', { cls: 'label' }) +
      mat('fg', 20, 204, 1, 2, [['0.8', '0.1']], 'hidden') + shp('sg', 20, 122, 250, 'H (1,2)') +
      op('o5', 144, 210, '@') +
      mat('fv', 168, 189, 2, 1, [['0.4'], ['0.8']], 'hidden') + shp('sv', 160, 84, 265, 'W2 (2,1)') +
      op('o6', 238, 210, '+') +
      mat('fc', 262, 204, 1, 1, [['0.1']], 'hidden') + shp('sc', 254, 84, 250, 'b2 (1,)') +
      op('o7', 332, 210, '=') +
      mat('fs', 356, 204, 1, 1, [['·']], 'hidden') + shp('ss', 348, 84, 250, 'Z2 (1,1)') +
      op('o8', 426, 211, 'σ →', 50) +
      I('fy', 482, 204, '<i id="fy-0-0" style="left:7px;top:5px;width:70px">·</i>', { w: 84, h: 40, cls: 'na-mat hidden' }) + shp('sy', 482, 84, 250, 'ŷ (1,1)') +
      I('fp-card', 578, 172, '<div class="hd" id="fp-card-h">z1[0]</div><div class="na-mono" id="fp-card-b"></div>', { w: 210, cls: 'card gray hidden' }) +
      I('fp-flow', 20, 318, '<span class="chip" id="fp-flow-t">(1,2) @ (2,2) → (1,2) → ReLU → (1,2) @ (2,1) → (1,1) → σ</span>', { w: 760, cls: 'na-center hidden' }) +
      moral(398, 'Forward pass = matrix multiply + bias + activation, layer after layer'),
    steps: [
      { line: 7, say: 'One example is a <b>row</b>: X = [1.0, 0.5] has shape <b>(1, 2)</b> — 1 example, 2 features.', run: function (a) {
        a.show('fx sx'); fpHot(a, 'fx-0-0 fx-0-1');
      }, wait: 2300 },
      { line: [8, 9, 10], say: 'W1 is <b>(2, 2)</b>: one column per hidden neuron. (1,2) @ (2,2) → (1,2) because the inner 2s match.', run: function (a) {
        fpHot(a); a.show('o1 fw sw o2 fb sb o3 fz sz');
      }, wait: 2700 },
      { line: 14, say: 'Hidden neuron 1 = row of X · column 1 of W1 + b: 1.0·0.5 + 0.5·0.4 + 0.1 = <b>0.8</b>.', run: function (a) {
        fpHot(a, 'fx-0-0 fx-0-1 fw-0-0 fw-1-0 fb-0-0');
        a.show('fp-card'); fpCard(a, 'Z1[0]  (neuron h1)', '1.0·0.5 + 0.5·0.4 + 0.1<br>= 0.5 + 0.2 + 0.1<br>= <b>0.8</b>', 'amber');
        a.later(700, function () { a.set('fz-0-0', '0.8'); a.add('fz-0-0', 'na-hot'); });
      }, wait: 2900 },
      { line: 14, say: 'Hidden neuron 2 uses column 2: 1.0·(−0.3) + 0.5·0.8 + 0.0 = <b>0.1</b>.', run: function (a) {
        fpHot(a, 'fx-0-0 fx-0-1 fw-0-1 fw-1-1 fb-0-1');
        a.set('fz-0-0', '0.8');
        fpCard(a, 'Z1[1]  (neuron h2)', '1.0·(−0.3) + 0.5·0.8<br>&nbsp;&nbsp;+ 0.0<br>= −0.3 + 0.4 + 0 = <b>0.1</b>', 'amber');
        a.later(700, function () { a.set('fz-0-1', '0.1'); a.add('fz-0-1', 'na-hot'); });
      }, wait: 2900 },
      { line: 15, say: '<b>ReLU</b> keeps positives and zeroes negatives: both are positive, so H = [0.8, 0.1].', run: function (a) {
        fpHot(a, 'fz-0-0 fz-0-1'); a.show('o4 fh sh');
        a.set('fz-0-0', '0.8'); a.set('fz-0-1', '0.1');
        fpCard(a, 'H = relu(Z1)', 'max(0, 0.8) = <b>0.8</b><br>max(0, 0.1) = <b>0.1</b>', 'green');
        a.later(600, function () { a.set('fh-0-0', '0.8'); a.set('fh-0-1', '0.1'); a.add('fh-0-0 fh-0-1', 'na-hot'); });
      }, wait: 2700 },
      { line: [11, 12, 16], say: 'Layer 2: H (1,2) @ W2 (2,1) + b2 = 0.8·0.4 + 0.1·0.8 + 0.1 = <b>0.5</b>, shape (1,1).', run: function (a) {
        a.show('fl2 fg sg o5 fv sv o6 fc sc o7 fs ss');
        a.set('fh-0-0', '0.8'); a.set('fh-0-1', '0.1');
        fpHot(a, 'fg-0-0 fg-0-1 fv-0-0 fv-1-0 fc-0-0');
        a.send('fh', 'fg', 'H');
        fpCard(a, 'Z2', '0.8·0.4 + 0.1·0.8 + 0.1<br>= 0.32 + 0.08 + 0.1<br>= <b>0.5</b>', 'blue');
        a.later(800, function () { a.set('fs-0-0', '0.5'); a.add('fs-0-0', 'na-hot'); });
      }, wait: 3000 },
      { line: 17, say: '<b>Sigmoid</b> turns 0.5 into a probability: ŷ = σ(0.5) = <b>0.6225</b>.', run: function (a) {
        a.set('fs-0-0', '0.5');
        fpHot(a, 'fs-0-0'); a.show('o8 fy sy');
        fpCard(a, 'ŷ = σ(Z2)', '1 / (1 + e<sup>−0.5</sup>)<br>= <b>0.6225</b>', 'purple');
        a.later(700, function () { a.set('fy-0-0', '0.6225'); a.add('fy-0-0', 'na-hot'); a.add('fy', 'glow'); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17], say: 'The shapes chain together; stack 4 examples in X and the same code gives 4 outputs, (4,2) → (4,1).', run: function (a) {
        a.set('fy-0-0', '0.6225'); a.rm('fy', 'glow');
        fpHot(a); a.hide('fp-card'); a.show('fp-flow');
        a.later(1500, function () { a.set('fp-flow-t', '(4,2) @ (2,2) → (4,2) → ReLU → (4,2) @ (2,1) → (4,1) → σ'); });
      }, wait: 3400 },
      { say: 'That is the whole prediction: ŷ = 0.6225 for target 1 — next we measure how wrong it is.', run: function (a) {
        a.hide('fp-flow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Measuring Error: Loss ======================= */
  var lpX = function (p) { return 384 + 376 * p; };
  var lpY = function (L) { return 318 - 48 * L; };
  var lnCurve = (function () {
    var pts = [], p;
    for (p = 0.0067; p < 0.05; p += 0.002) pts.push([lpX(p), lpY(-Math.log(p))]);
    for (p = 0.05; p <= 1.0001; p += 0.02) pts.push([lpX(p), lpY(-Math.log(Math.min(1, p)))]);
    return poly(pts);
  })();
  var sqCurve = (function () {
    var pts = [];
    for (var p = 0; p <= 1.0001; p += 0.05) pts.push([lpX(p), lpY((1 - p) * (1 - p))]);
    return poly(pts);
  })();
  var LP = [ /* p, mse text, bce text */
    { p: 0.6225, m: '0.1425', c: '0.4741' },
    { p: 0.05, m: '0.9025', c: '2.996' },
    { p: 0.01, m: '0.9801', c: '4.605' }
  ];
  var lpState = function (a, k) {
    var q = LP[k], ce = -Math.log(q.p), se = (1 - q.p) * (1 - q.p);
    place(a, 'lm-ce', lpX(q.p), lpY(ce), 14); place(a, 'lm-se', lpX(q.p), lpY(se), 14);
    a.move('ll-ce', lpX(q.p) + 12, lpY(ce) - 24);
    a.set('ll-ce', 'BCE ' + q.c);
    a.css('lmk-p', 'left', (q.p * 100).toFixed(1) + '%');
    a.css('lgap', 'left', (q.p * 100).toFixed(1) + '%'); a.css('lgap', 'width', ((1 - q.p) * 100).toFixed(1) + '%');
    a.set('lmk-pv', 'ŷ = ' + q.p); a.set('lmse-v', q.m); a.set('lbce-v', q.c);
  };
  S.push({
    id: 'loss-function', title: 'Measuring Error: Loss', pillar: 'Learning', section: 'Artificial networks', file: 'loss.py',
    tag: 'A loss function turns “how wrong was the prediction?” into <b>one number</b> that training can push down.',
    code: [
      'import numpy as np',
      'from forward import sigmoid',
      '',
      'y_hat = sigmoid(0.5)  # 0.6225',
      'y     = 1.0           # target',
      '',
      'mse = (y - y_hat) ** 2   # 0.1425',
      '',
      'def bce(y, p):  # binary cross-entropy',
      '    return -(y * np.log(p)',
      '             + (1 - y) * np.log(1 - p))',
      '',
      'bce(y, y_hat)       # 0.4741',
      '',
      '# confidently wrong (y = 1):',
      'bce(1, 0.05)        # 2.996',
      '(1 - 0.05) ** 2     # 0.9025',
      'bce(1, 0.01)        # 4.605',
      '',
      'loss = bce(Y, P).mean()  # one number'
    ].join('\n'),
    html: svg(
      '<path class="na-axis" d="M 380 318 L 772 318 M 384 322 L 384 64"/>' +
      '<path class="na-grid" d="M 384 270 L 760 270 M 384 222 L 760 222 M 384 174 L 760 174 M 384 126 L 760 126 M 384 78 L 760 78"/>' +
      wire('lc-ce', lnCurve, { cls: 'na-curve red', marker: 'none' }) +
      wire('lc-se', sqCurve, { cls: 'na-curve blue', marker: 'none' })
    ) +
      I('lax-p', 630, 326, 'prediction p', { w: 100, cls: 'na-tick na-right' }) +
      I('lax-l', 392, 44, 'loss (when target y = 1)', { cls: 'label' }) +
      [0, 0.5, 1].map(function (p, k) { return I('lt-p' + k, lpX(p) - 14, 324, String(p), { w: 28, cls: 'na-tick' }); }).join('') +
      [1, 2, 3, 4, 5].map(function (v) { return I('lt-l' + v, 358, lpY(v) - 7, String(v), { w: 20, cls: 'na-tick na-right' }); }).join('') +
      I('lk-ce', 596, 70, '<span class="na-key red"><i></i>−log p (BCE)</span>', { cls: 'na-keys hidden' }) +
      I('lk-se', 596, 94, '<span class="na-key blue"><i></i>(1 − p)² (MSE)</span>', { cls: 'na-keys hidden' }) +
      dot('lm-ce', lpX(0.6225), lpY(0.4741), 14, 'red hidden') +
      dot('lm-se', lpX(0.6225), lpY(0.1425), 14, 'blue hidden') +
      I('ll-ce', lpX(0.6225) + 12, lpY(0.4741) - 24, 'BCE 0.4741', { cls: 'na-val red hidden' }) +
      I('lmeter', 24, 50, '<div class="hd">prediction vs target</div>' +
        '<div class="na-meter"><i class="na-gap-bar" id="lgap"></i>' +
        '<span class="na-mk amber" id="lmk-p" style="left:62.3%"><b id="lmk-pv">ŷ = 0.6225</b></span>' +
        '<span class="na-mk green" style="left:100%"><b>y = 1</b></span></div>' +
        '<div class="na-scale"><span>0</span><span>1</span></div>', { w: 330, cls: 'card gray hidden' }) +
      I('lmse', 24, 162, '<div class="hd">MSE = (y − ŷ)²</div><div class="field"><i id="lmse-f">(1 − 0.6225)²</i><b id="lmse-v">0.1425</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I('lbce', 24, 244, '<div class="hd">BCE = −[y·log ŷ + (1−y)·log(1−ŷ)]</div><div class="field"><i id="lbce-f">−log(0.6225)</i><b id="lbce-v">0.4741</b></div>', { w: 330, cls: 'card red hidden' }) +
      I('lone', 24, 336, '<span class="chip big amber" id="lone-t">loss = 0.4741 ← the one number to minimise</span>', { w: 752, cls: 'na-center hidden' }) +
      moral(398, 'Loss = one number for “how wrong”; cross-entropy punishes confident mistakes hardest'),
    steps: [
      { line: [3, 4], say: 'The forward pass predicted <b>ŷ = 0.6225</b>, but the target is <b>y = 1</b>.', run: function (a) {
        a.show('lmeter');
      }, wait: 2300 },
      { line: 6, say: '<b>Mean squared error</b>: square the gap, (1 − 0.6225)² = <b>0.1425</b>.', run: function (a) {
        a.show('lmse'); a.flash('lmse', 'pulse');
      }, wait: 2400 },
      { line: [8, 9, 10, 12], say: '<b>Binary cross-entropy</b>: with y = 1 only −log ŷ is left, −log(0.6225) = <b>0.4741</b>.', run: function (a) {
        a.show('lbce'); a.flash('lbce', 'pulse');
      }, wait: 2700 },
      { line: 12, say: 'Plot −log p: it is 0 when p = 1 (perfectly sure and right) and rises as p falls.', run: function (a) {
        a.draw('lc-ce'); a.show('lk-ce lm-ce ll-ce');
      }, wait: 2600 },
      { line: 6, say: 'MSE’s curve (1 − p)² never goes above <b>1</b>, however wrong the prediction.', run: function (a) {
        a.draw('lc-se'); a.show('lk-se lm-se');
      }, wait: 2500 },
      { line: [14, 15, 16], say: 'Confidently wrong: ŷ = 0.05 for a true 1. BCE jumps to <b>2.996</b>; MSE only reaches 0.9025.', run: function (a) {
        lpState(a, 1); a.text('lmse-f', '(1 − 0.05)²'); a.text('lbce-f', '−log(0.05)');
        tone(a, 'lmeter', 'red'); a.flash('lbce', 'shake');
      }, wait: 2900 },
      { line: 17, say: 'At ŷ = 0.01, BCE = <b>4.605</b> and keeps climbing toward ∞; MSE is stuck below 1 (0.9801).', run: function (a) {
        lpState(a, 2); a.text('lmse-f', '(1 − 0.01)²'); a.text('lbce-f', '−log(0.01)');
        tone(a, 'lmeter', 'red'); a.flash('lbce', 'shake');
      }, wait: 2900 },
      { line: 19, say: 'Back to our ŷ = 0.6225: the mean loss over a batch is <b>one number</b>, and training’s job is to shrink it.', run: function (a) {
        lpState(a, 0); a.text('lmse-f', '(1 − 0.6225)²'); a.text('lbce-f', '−log(0.6225)');
        tone(a, 'lmeter', 'gray'); a.show('lone'); a.flash('lone', 'pulse');
      }, wait: 3000 },
      { say: 'Sigmoid outputs are scored with cross-entropy; next: which way to move the weights?', run: function (a) {
        a.hide('lone'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Gradient Descent on Weights ======================= */
  /* Mini-batch of 4 examples, given by their hidden outputs (row 1 is the running example). */
  var GH = [[0.8, 0.1], [2.0, 0.5], [2.5, 2.0], [0.0, 2.5]], GT = [1, 0, 1, 0], GB = 0.1;
  var gL = function (w5, w6) {
    return GH.reduce(function (s, h, k) {
      var p = sig(h[0] * w5 + h[1] * w6 + GB);
      return s - (GT[k] ? Math.log(p) : Math.log(1 - p));
    }, 0) / GH.length;
  };
  var gG = function (w5, w6) {
    var g = [0, 0];
    GH.forEach(function (h, k) { var e = sig(h[0] * w5 + h[1] * w6 + GB) - GT[k]; g[0] += e * h[0] / 4; g[1] += e * h[1] / 4; });
    return g;
  };
  /* 1-D curve: loss vs w6 (w5 = 0.4 frozen) */
  var gx = function (w) { return 230 + 58 * w; };
  var gy = function (L) { return 318 - 100 * (L - 0.5); };
  var g1 = function (w) { return gL(0.4, w); };
  var gCurve = (function () { var pts = []; for (var w = -3; w <= 3.0001; w += 0.1) pts.push([gx(w), gy(g1(w))]); return poly(pts); })();
  var gRun = function (w0, lr, n) { var r = [w0]; for (var k = 0; k < n; k++) r.push(r[k] - lr * gG(0.4, r[k])[1]); return r; };
  var GOOD = gRun(0.8, 1.0, 4), SLOW = gRun(0.8, 0.1, 5), WILD = gRun(0.8, 5, 4);
  var gTan = function (w) {
    var s = gG(0.4, w)[1] * 100 / 58, n = Math.sqrt(1 + s * s), px = gx(w), py = gy(g1(w)), dx = 70 / n;
    return seg(px - dx, py + dx * s, px + dx, py - dx * s);
  };
  var gBall = function (a, w) { place(a, 'gball', gx(w), gy(g1(w)) - 9, 18); };
  var gRead = function (a, w, gtxt, ltxt, lr) {
    a.set('gr-w', w); a.set('gr-g', gtxt); a.set('gr-l', ltxt); if (lr) a.set('gr-lr', lr);
  };
  /* 2-D contour map of loss(w5, w6) */
  var cX = function (w5) { return 452 + 80 * (w5 + 1.5); };
  var cY = function (w6) { return 60 + 80 * (1.5 - w6); };
  var LEVELS = [0.65, 0.72, 0.85, 1.05, 1.3, 1.6, 2.0];
  var contours = (function () {
    var nx = 64, ny = 56, x0 = -1.5, x1 = 2.5, y0 = -2, y1 = 1.5, dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, V = [];
    for (var i = 0; i <= nx; i++) { V.push([]); for (var j = 0; j <= ny; j++) V[i].push(gL(x0 + i * dx, y0 + j * dy)); }
    return LEVELS.map(function (lv) {
      var d = '';
      var P = function (i, j) { return [x0 + i * dx, y0 + j * dy]; };
      var lerp = function (pa, va, pb, vb) { var t = (lv - va) / (vb - va); return [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t]; };
      for (var i2 = 0; i2 < nx; i2++) {
        for (var j2 = 0; j2 < ny; j2++) {
          var c = [[i2, j2], [i2 + 1, j2], [i2 + 1, j2 + 1], [i2, j2 + 1]];
          var v = c.map(function (q) { return V[q[0]][q[1]]; });
          var cut = [];
          for (var e = 0; e < 4; e++) {
            var va = v[e], vb = v[(e + 1) % 4];
            if ((va < lv) !== (vb < lv)) cut.push(lerp(P(c[e][0], c[e][1]), va, P(c[(e + 1) % 4][0], c[(e + 1) % 4][1]), vb));
          }
          for (var s = 0; s + 1 < cut.length; s += 2) d += seg(cX(cut[s][0]), cY(cut[s][1]), cX(cut[s + 1][0]), cY(cut[s + 1][1])) + ' ';
        }
      }
      return d;
    });
  })();
  var PATH2 = (function () { var p = [[0.4, 0.8]]; for (var k = 0; k < 10; k++) { var g = gG(p[k][0], p[k][1]); p.push([p[k][0] - g[0], p[k][1] - g[1]]); } return p; })();
  S.push({
    id: 'nn-gradient-descent', title: 'Gradient Descent on Weights', pillar: 'Learning', section: 'Artificial networks', file: 'descent.py',
    tag: 'The loss is a landscape over the weights. The <b>gradient</b> points uphill, so step the other way: <code>w ← w − lr·∂L/∂w</code>.',
    code: [
      'import numpy as np',
      '',
      '# hidden outputs of a 4-example batch',
      'H = np.array([[0.8, 0.1], [2.0, 0.5],',
      '              [2.5, 2.0], [0.0, 2.5]])',
      'y = np.array([1, 0, 1, 0])',
      'w5, b = 0.4, 0.1   # frozen for now',
      '',
      'def loss(w5, w6):',
      '    p = sigmoid(H @ [w5, w6] + b)',
      '    return bce(y, p).mean()',
      '',
      'def grad_w6(w5, w6):',
      '    p = sigmoid(H @ [w5, w6] + b)',
      '    return ((p - y) * H[:, 1]).mean()',
      '',
      'w6, lr = 0.8, 1.0',
      'for step in range(4):',
      '    w6 -= lr * grad_w6(w5, w6)',
      '# lr = 0.1 crawls, lr = 5 bounces',
      '',
      '# 2-D: step both weights downhill',
      'g = grad(w5, w6)   # [0.278, 0.614]',
      'w5, w6 = w5 - lr*g[0], w6 - lr*g[1]'
    ].join('\n'),
    html: I('gc-bg', 452, 60, '', { w: 320, h: 280, cls: 'na-panel hidden' }) + svg(
      '<path class="na-axis" d="M 50 318 L 412 318 M 50 322 L 50 88"/>' +
      '<path id="g-curve" class="na-line blue na-off" d="' + gCurve + '"/>' +
      pth('g-tan', gTan(0.8), 'na-tan na-off') +
      SLOW.slice(0, 5).map(function (w, k) { return pth('gs' + k, seg(gx(w), gy(g1(w)), gx(SLOW[k + 1]), gy(g1(SLOW[k + 1]))), 'na-hop amber na-off'); }).join('') +
      WILD.slice(0, 4).map(function (w, k) {
        var xa = gx(w), xb = gx(WILD[k + 1]), ya = gy(g1(w)), yb = gy(g1(WILD[k + 1])), my = Math.min(ya, yb) - 34;
        return '<path id="gw' + k + '" class="na-hop red na-off" d="M ' + f1(xa) + ' ' + f1(ya) + ' Q ' + f1((xa + xb) / 2) + ' ' + f1(my) + ' ' + f1(xb) + ' ' + f1(yb) + '" marker-end="url(#m-arrow)"/>';
      }).join('') +
      contours.map(function (d, k) { return '<path class="na-iso na-off" id="iso' + k + '" style="opacity:' + (0.35 + 0.08 * (LEVELS.length - k)).toFixed(2) + '" d="' + d + '"/>'; }).join('') +
      pth('g-arrow', seg(cX(0.4), cY(0.8), cX(PATH2[1][0]), cY(PATH2[1][1])), 'na-garrow na-off', true) +
      '<path id="g-path" class="na-gpath na-off" d="' + poly(PATH2.map(function (p) { return [cX(p[0]), cY(p[1])]; })) + '"/>'
    ) +
      I('g-xl', 400, 326, 'w6', { cls: 'label' }) +
      I('g-yl', 56, 70, 'loss (batch mean)', { cls: 'label' }) +
      [-3, -2, -1, 0, 1, 2, 3].map(function (w) { return I('gtk' + (w + 3), gx(w) - 12, 324, num(w), { w: 24, cls: 'na-tick' }); }).join('') +
      [1, 1.5, 2].map(function (v, k) { return I('gtl' + k, 18, gy(v) - 7, String(v), { w: 26, cls: 'na-tick na-right' }); }).join('') +
      I('gmin', gx(-0.472) - 30, gy(0.628) + 6, 'minimum', { w: 60, cls: 'na-tick hidden' }) +
      I('gball', gx(0.8) - 9, gy(g1(0.8)) - 18, '', { w: 18, h: 18, cls: 'na-dot na-ball blue hidden' }) +
      I('gbatch', 452, 44, '<div class="hd">batch: hidden outputs → label</div>' +
        '<div class="na-mono">h = (0.8, 0.1) → 1 <span class="na-note">← our x</span></div>' +
        '<div class="na-mono">h = (2.0, 0.5) → 0</div>' +
        '<div class="na-mono">h = (2.5, 2.0) → 1</div>' +
        '<div class="na-mono">h = (0.0, 2.5) → 0</div>', { w: 330, cls: 'card gray hidden' }) +
      I('gread', 452, 196, '<div class="hd">w5 = 0.4 frozen, vary w6</div>' +
        '<div class="field"><i>w6</i><b id="gr-w">0.800</b></div>' +
        '<div class="field"><i>∂L/∂w6</i><b id="gr-g">?</b></div>' +
        '<div class="field"><i>lr</i><b id="gr-lr">1.0</b></div>' +
        '<div class="field"><i>loss</i><b id="gr-l">1.074</b></div>', { w: 330, cls: 'card blue hidden' }) +
      I('c-xl', 748, 344, 'w5', { cls: 'label hidden' }) +
      I('c-yl', 458, 62, 'w6', { cls: 'label hidden' }) +
      dot('c-min', cX(0.501), cY(-0.541), 12, 'green hidden') +
      dot('c-start', cX(0.4), cY(0.8), 14, 'blue hidden') +
      I('c-cap', 560, 344, 'contours of loss(w5, w6)', { cls: 'label hidden' }) +
      moral(398, 'Gradient descent: w ← w − lr·∂L/∂w, repeated, walks the weights downhill'),
    steps: [
      { line: [3, 4, 5, 8, 9, 10], say: 'Freeze every weight except <b>w6</b> and plot the batch loss against it: a valley.', run: function (a) {
        on(a, 'g-curve'); a.show('gbatch gread gball gmin');
      }, wait: 2600 },
      { line: [12, 13, 14], say: 'At w6 = 0.8 the slope is <b>∂L/∂w6 = 0.614</b> — positive, so downhill is to the left.', run: function (a) {
        on(a, 'g-tan'); a.set('gr-g', '0.614'); a.hide('gmin');
      }, wait: 2600 },
      { line: [16, 17, 18], say: 'Step against the slope: w6 = 0.8 − 1.0 × 0.614 = <b>0.186</b>. Loss falls 1.074 → 0.757.', run: function (a) {
        gBall(a, GOOD[1]); setD(a, 'g-tan', gTan(GOOD[1]));
        gRead(a, '0.186', '0.387', '0.757');
      }, wait: 2700 },
      { line: [17, 18], say: 'The slope flattens, so steps shrink: −0.201 → −0.361 → <b>−0.425</b>, loss 0.629 (minimum 0.628).', run: function (a) {
        var vals = [['−0.201', '0.161', '0.650'], ['−0.361', '0.064', '0.632'], ['−0.425', '0.027', '0.629']];
        [2, 3, 4].forEach(function (k, i) {
          a.later(i * 750, function () { gBall(a, GOOD[k]); setD(a, 'g-tan', gTan(GOOD[k])); gRead(a, vals[i][0], vals[i][1], vals[i][2]); });
        });
        a.later(2300, function () { tone(a, 'gball', 'green'); a.show('gmin'); });
      }, wait: 3400 },
      { line: 19, say: '<b>lr = 0.1</b> is too small: five steps only crawl 0.8 → 0.509 (loss 0.906).', run: function (a) {
        off(a, 'g-tan'); a.hide('gmin'); tone(a, 'gball', 'amber');
        gBall(a, 0.8); gRead(a, '0.800', '0.614', '1.074', '0.1');
        range(5).forEach(function (k) { a.later(300 + k * 380, function () { on(a, 'gs' + k); gBall(a, SLOW[k + 1]); }); });
        a.later(2300, function () { gRead(a, '0.509', '0.530', '0.906'); });
      }, wait: 3300 },
      { line: 19, say: '<b>lr = 5</b> is too big: w6 leaps across the valley, 0.8 → −2.271 → −0.079 → −1.253 → 0.309, never settling.', run: function (a) {
        off(a, 'gs0 gs1 gs2 gs3 gs4'); tone(a, 'gball', 'red');
        gBall(a, 0.8); gRead(a, '0.800', '0.614', '1.074', '5');
        range(4).forEach(function (k) { a.later(300 + k * 520, function () { on(a, 'gw' + k); gBall(a, WILD[k + 1]); }); });
        a.later(2400, function () { gRead(a, '0.309', '0.448', '0.808'); });
      }, wait: 3500 },
      { line: [21, 22], say: 'With two weights the loss is a <b>contour map</b>. −gradient = −(0.278, 0.614) points straight downhill.', run: function (a) {
        a.add('g-curve gw0 gw1 gw2 gw3', 'na-faint'); a.add('gball gtk0 gtk1 gtk2 gtk3 gtk4 gtk5 gtk6 gtl0 gtl1 gtl2', 'dim');
        a.hide('gbatch gread'); a.show('gc-bg c-xl c-yl c-cap c-start c-min');
        on(a, LEVELS.map(function (_, k) { return 'iso' + k; }));
        a.later(700, function () { on(a, 'g-arrow'); });
      }, wait: 3100 },
      { line: 23, say: 'Repeating the step (lr = 1) walks (0.4, 0.8) → (0.46, −0.49): loss <b>1.074 → 0.627</b>, next to the minimum.', run: function (a) {
        on(a, 'g-path'); a.add('g-path', 'drawn');
        a.later(1200, function () { a.add('c-min', 'glow'); });
      }, wait: 3200 },
      { say: 'Real networks do exactly this, in millions of dimensions at once.', run: function (a) {
        a.hide('c-cap'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Backpropagation & the Chain Rule ======================= */
  var BN = { x1: [60, 110], x2: [60, 290], h1: [240, 110], h2: [240, 290], y: [420, 200], L: [560, 200] };
  var BE = [ /* id, from, to, label pos, name, weight */
    ['e1', 'x1', 'h1', 0.5, 'w1', '0.5'], ['e2', 'x2', 'h1', 0.28, 'w2', '0.4'],
    ['e3', 'x1', 'h2', 0.28, 'w3', '−0.3'], ['e4', 'x2', 'h2', 0.5, 'w4', '0.8'],
    ['e5', 'h1', 'y', 0.5, 'w5', '0.4'], ['e6', 'h2', 'y', 0.5, 'w6', '0.8']
  ];
  var bpAt = function (e) { var p = BN[e[1]], q = BN[e[2]]; return [p[0] + (q[0] - p[0]) * e[3], p[1] + (q[1] - p[1]) * e[3]]; };
  var bpEdges = BE.map(function (e) { return e[0]; }).concat('eL');
  var NEWW = { w1: '0.5755', w2: '0.4378', w3: '−0.1490', w4: '0.8755', w5: '0.5510', w6: '0.8189' };
  S.push({
    id: 'backprop-chain-rule', title: 'Backpropagation & the Chain Rule', pillar: 'Learning', section: 'Artificial networks', file: 'backprop.py',
    tag: 'Each node knows its own <b>local derivative</b>. Multiply them backwards along the path and you get every weight’s gradient.',
    code: [
      '# x = [1.0, 0.5], target y = 1',
      'z1 = x @ W1 + b1     # [0.8, 0.1]',
      'h  = relu(z1)        # [0.8, 0.1]',
      'z2 = h @ W2 + b2     # [0.5]',
      'p  = sigmoid(z2)     # [0.6225]',
      'L  = -np.log(p)      # 0.4741',
      '',
      '# backward: chain rule, right to left',
      'dL_dp  = -1 / p           # -1.6065',
      'dp_dz2 = p * (1 - p)      #  0.2350',
      'dz2 = dL_dp * dp_dz2      # -0.3775',
      'dW2 = np.outer(h, dz2)    # w5 -0.3020',
      'db2 = dz2',
      'dh  = dz2 * W2[:, 0]      # h1 -0.1510',
      'dz1 = dh * (z1 > 0)       # relu\' = 1',
      'dW1 = np.outer(x, dz1)    # w1 -0.1510',
      'db1 = dz1',
      '',
      'lr = 0.5',
      'W1 -= lr * dW1;  b1 -= lr * db1',
      'W2 -= lr * dW2;  b2 -= lr * db2',
      '# forward again: p 0.7655, L 0.2672'
    ].join('\n'),
    html: svg(
      BE.map(function (e) { var p = BN[e[1]], q = BN[e[2]]; return line(e[0], p[0], p[1], q[0], q[1], 'na-edge na-pos na-on', 2.5); }).join('') +
      line('eL', BN.y[0], BN.y[1], BN.L[0], BN.L[1], 'na-edge na-on', 2.5)
    ) +
      BE.map(function (e) { var at = bpAt(e); return pill('bw-' + e[4], at[0], at[1], 86, '<small>' + e[4] + '</small> <b id="bw-' + e[4] + '-v">' + e[5] + '</b>', 'na-wl'); }).join('') +
      node('bx1', BN.x1[0], BN.x1[1], 'x1', '1.0', 'amber', 60) + node('bx2', BN.x2[0], BN.x2[1], 'x2', '0.5', 'amber', 60) +
      node('bh1', BN.h1[0], BN.h1[1], 'h1', '·', 'gray', 60) + node('bh2', BN.h2[0], BN.h2[1], 'h2', '·', 'gray', 60) +
      node('by', BN.y[0], BN.y[1], 'ŷ', '·', 'gray', 64) + node('bL', BN.L[0], BN.L[1], 'L', '·', 'gray', 60) +
      pill('d-Ly', 490, 158, 132, '∂L/∂ŷ = −1.6065', 'na-dl hidden') +
      pill('d-yz', 440, 254, 132, '∂ŷ/∂z2 = 0.2350', 'na-dl hidden') +
      pill('d-w5', 300, 190, 118, '∂z2/∂w5 = 0.8', 'na-dl hidden') +
      pill('d-h1', 345, 116, 118, '∂z2/∂h1 = 0.4', 'na-dl hidden') +
      pill('d-relu', 302, 66, 92, 'relu′ = 1', 'na-dl hidden') +
      pill('d-w1', 150, 76, 118, '∂z1/∂w1 = 1.0', 'na-dl hidden') +
      I('bgrad', 600, 46, '<div class="hd">∂L/∂·&nbsp;&nbsp;&nbsp;new (lr 0.5)</div>' +
        [['w1', '−0.1510', '0.5755'], ['w2', '−0.0755', '0.4378'], ['w3', '−0.3020', '−0.1490'], ['w4', '−0.1510', '0.8755'],
          ['w5', '−0.3020', '0.5510'], ['w6', '−0.0378', '0.8189'], ['b1₁', '−0.1510', '0.1755'], ['b1₂', '−0.3020', '0.1510'], ['b2', '−0.3775', '0.2888']]
          .map(function (r) { return '<div class="na-grow"><span>' + r[0] + '</span><i>' + r[1] + '</i><b class="na-new">' + r[2] + '</b></div>'; }).join(''),
        { w: 190, cls: 'card red na-gcard hidden' }) +
      I('beq', 20, 330, '<span class="chip big" id="beq-t">x = [1.0, 0.5], target y = 1</span>', { w: 760, cls: 'na-center' }) +
      moral(398, 'Backprop = chain rule: multiply local derivatives backwards, then step every weight'),
    steps: [
      { line: [1, 2, 3, 4, 5], say: 'Forward pass first: h = [0.8, 0.1], ŷ = <b>0.6225</b>, loss = −log ŷ = <b>0.4741</b>.', run: function (a) {
        [['x1', 'h1'], ['x2', 'h1'], ['x1', 'h2'], ['x2', 'h2']].forEach(function (p) { a.send(BN[p[0]], BN[p[1]], '', 'na-dotp'); });
        a.later(750, function () {
          a.set('bh1-v', '0.8'); a.set('bh2-v', '0.1'); tone(a, 'bh1 bh2', 'blue');
          a.send(BN.h1, BN.y, '', 'na-dotp'); a.send(BN.h2, BN.y, '', 'na-dotp');
        });
        a.later(1500, function () { a.set('by-v', '0.6225'); tone(a, 'by', 'purple'); a.send(BN.y, BN.L, '', 'na-dotp'); });
        a.later(2200, function () { a.set('bL-v', '0.4741'); tone(a, 'bL', 'red'); });
        eq(a, 'beq-t', 'z2 = 0.8·0.4 + 0.1·0.8 + 0.1 = 0.5 → ŷ = σ(0.5) = 0.6225', 'blue');
      }, wait: 3200 },
      { line: 8, say: 'Start at the end. Local derivative of the loss: ∂L/∂ŷ = −1/ŷ = <b>−1.6065</b>.', run: function (a) {
        a.add('eL', 'na-grad'); a.show('d-Ly'); a.add('bL', 'glow');
        a.send(BN.L, BN.y, '−1.61', 'bad');
        eq(a, 'beq-t', '∂L/∂ŷ = −1 / 0.6225 = <b>−1.6065</b>', 'red');
      }, wait: 2700 },
      { line: [9, 10], say: 'Through the sigmoid: ∂ŷ/∂z2 = ŷ(1 − ŷ) = 0.2350. Multiply: ∂L/∂z2 = <b>−0.3775</b> (= ŷ − y).', run: function (a) {
        a.rm('bL', 'glow'); a.show('d-yz'); a.add('by', 'glow'); tone(a, 'by', 'red');
        eq(a, 'beq-t', '∂L/∂z2 = −1.6065 × 0.2350 = <b>−0.3775</b>', 'red');
      }, wait: 2900 },
      { line: [11, 12], say: 'z2 = w5·h1 + …, so ∂z2/∂w5 = h1 = 0.8 and ∂L/∂w5 = −0.3775 × 0.8 = <b>−0.3020</b>.', run: function (a) {
        a.rm('by', 'glow'); a.add('e5', 'na-grad'); a.show('d-w5'); a.add('bw-w5', 'na-hit');
        a.send(BN.y, bpAt(BE[4]), '−0.38', 'bad');
        eq(a, 'beq-t', '∂L/∂w5 = −1.6065 × 0.2350 × <b>0.8</b> = <b>−0.3020</b>', 'red');
      }, wait: 2900 },
      { line: [13, 14], say: 'To reach h1: ∂z2/∂h1 = w5 = 0.4, and relu′(0.8) = 1, so ∂L/∂z1 = −0.3775 × 0.4 × 1 = <b>−0.1510</b>.', run: function (a) {
        a.rm('bw-w5', 'na-hit'); a.show('d-h1 d-relu'); tone(a, 'bh1', 'red'); a.add('bh1', 'glow');
        a.send(BN.y, BN.h1, '−0.15', 'bad');
        eq(a, 'beq-t', '∂L/∂z1 = −0.3775 × <b>0.4</b> × <b>1</b> = <b>−0.1510</b>', 'red');
      }, wait: 3000 },
      { line: [15, 16], say: 'Finally ∂z1/∂w1 = x1 = 1.0: the whole chain gives ∂L/∂w1 = <b>−0.1510</b>.', run: function (a) {
        a.rm('bh1', 'glow'); a.add('e1', 'na-grad'); a.show('d-w1'); a.add('bw-w1', 'na-hit');
        a.send(BN.h1, bpAt(BE[0]), '−0.15', 'bad');
        eq(a, 'beq-t', '∂L/∂w1 = −1.6065 × 0.2350 × 0.4 × 1 × 1.0 = <b>−0.1510</b>', 'red');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'Every weight gets its gradient the same way; all step by w ← w − 0.5·∂L/∂w.', run: function (a) {
        a.rm('bw-w1', 'na-hit'); a.hide('d-Ly d-yz d-w5 d-h1 d-relu d-w1');
        a.rm(bpEdges, 'na-grad'); tone(a, 'bh1 bh2 by bL', 'gray');
        a.set('bh1-v', '·'); a.set('bh2-v', '·'); a.set('by-v', '·'); a.set('bL-v', '·');
        a.show('bgrad');
        a.later(900, function () {
          Object.keys(NEWW).forEach(function (k) { a.set('bw-' + k + '-v', NEWW[k]); a.add('bw-' + k, 'na-up'); });
          a.add('bgrad', 'na-show-new');
        });
        eq(a, 'beq-t', 'e.g. w5: 0.4 − 0.5 × (−0.3020) = <b>0.5510</b>', 'green');
      }, wait: 3200 },
      { line: 21, say: 'Forward again with the new weights: ŷ = <b>0.7655</b>, and the loss drops <b>0.4741 → 0.2672</b>.', run: function (a) {
        Object.keys(NEWW).forEach(function (k) { a.set('bw-' + k + '-v', NEWW[k]); a.rm('bw-' + k, 'na-up'); });
        a.add('bgrad', 'na-show-new');
        [['x1', 'h1'], ['x2', 'h1'], ['x1', 'h2'], ['x2', 'h2']].forEach(function (p) { a.send(BN[p[0]], BN[p[1]], '', 'na-dotp'); });
        a.later(750, function () {
          a.set('bh1-v', '0.9699'); a.set('bh2-v', '0.4398'); tone(a, 'bh1 bh2', 'blue');
          a.send(BN.h1, BN.y, '', 'na-dotp'); a.send(BN.h2, BN.y, '', 'na-dotp');
        });
        a.later(1500, function () { a.set('by-v', '0.7655'); tone(a, 'by', 'green'); a.send(BN.y, BN.L, '', 'na-dotp'); });
        a.later(2200, function () { a.set('bL-v', '0.2672'); tone(a, 'bL', 'green'); a.add('bL', 'glow'); });
        eq(a, 'beq-t', 'loss: 0.4741 → <b>0.2672</b> after one update', 'green');
      }, wait: 3300 },
      { say: 'One backward pass costs about as much as a forward pass — that is why deep learning is practical.', run: function (a) {
        a.rm('bL', 'glow'); a.hide('beq'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 7. The Training Loop ======================= */
  /* Real run (done offline in node, same algorithm as the code): two moons, 60 train + 40 val points,
   * 2 -> 8 (ReLU) -> 1 (sigmoid), BCE, mini-batch SGD, lr 0.3, batch 10, 300 epochs, no shuffling.
   * Snapshot weights rounded to 4 decimals; losses to 3 decimals. */
  var TR = [[-0.68,0.88,0],[1.8,-0.28,1],[-0.6,0.41,0],[0.34,-0.11,1],[0.91,0.29,0],[0.65,-0.65,1],[-0.64,0.32,0],[0.97,-0.48,1],[0.24,0.68,0],[2.02,0.21,1],[-0.65,0.58,0],[0.94,-0.19,1],[0.5,0.57,0],[0.42,-0.4,1],[-0.21,1.16,0],[0.92,-0.53,1],[0.06,1.19,0],[0.96,-0.59,1],[-0.85,0.71,0],[0.65,-0.38,1],[-0.08,1.04,0],[0.36,0,1],[0.63,0.93,0],[0.55,-0.21,1],[-0.32,0.94,0],[1.02,-0.67,1],[-0.5,0.52,0],[0.05,-0.24,1],[0.45,1.12,0],[1.12,-0.39,1],[-1.11,0.75,0],[2.23,0,1],[1.25,0.35,0],[1.51,-0.63,1],[-0.72,0.17,0],[2,0.65,1],[0.65,0.69,0],[0.92,-0.57,1],[0.71,1.12,0],[0.82,-0.62,1],[-0.51,0.75,0],[0.51,-0.49,1],[-0.62,0.14,0],[2.02,0.11,1],[0.83,0.5,0],[1.86,0.61,1],[0.46,0.64,0],[0.03,-0.07,1],[0.6,0.72,0],[2.19,0.44,1],[-0.95,0.61,0],[1.63,-0.26,1],[-0.54,0.69,0],[0.29,-0.6,1],[-0.35,0.92,0],[1.62,0.02,1],[-0.99,0.48,0],[-0.13,0.01,1],[1,0.15,0],[0.35,-0.34,1]];
  var VA = [[-1.17,-0.08,0],[0.98,-0.52,1],[1.22,0.04,0],[0.42,0.37,1],[-1.02,0.19,0],[1.57,-0.48,1],[-0.3,1.11,0],[1.75,-0.38,1],[0.6,0.81,0],[2.02,0.49,1],[-0.18,0.66,0],[1.89,0.41,1],[-0.39,0.88,0],[0.5,-0.32,1],[-1.31,0.55,0],[1.45,0.09,1],[0.88,0.62,0],[0.99,-0.57,1],[0.31,1.06,0],[0.09,0.57,1],[-0.48,0.88,0],[2.06,0.13,1],[0.24,0.65,0],[1.66,-0.24,1],[-0.79,0.84,0],[0.84,-0.62,1],[0.42,0.77,0],[0.67,-0.4,1],[-1.33,0.08,0],[1.12,-0.2,1],[0.96,0.45,0],[0.43,-0.35,1],[0.84,0.59,0],[0.85,-0.35,1],[-0.75,0.33,0],[0.56,-0.29,1],[-0.93,0.45,0],[0.05,-0.09,1],[0.07,0.71,0],[2.01,0,1]];
  var TL = [0.605,0.429,0.336,0.277,0.237,0.21,0.191,0.177,0.166,0.158,0.151,0.146,0.142,0.139,0.136,0.134,0.132,0.131,0.13,0.129,0.128,0.127,0.126,0.126,0.125,0.125,0.124,0.124,0.124,0.123,0.123,0.123,0.123,0.122,0.122,0.122,0.122,0.122,0.121,0.121,0.121,0.121,0.121,0.121,0.121,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.12,0.119,0.119,0.119,0.119,0.119,0.119,0.119,0.119,0.119,0.119,0.119,0.118,0.118,0.118,0.118,0.118,0.118,0.118,0.117,0.117,0.117,0.117,0.117,0.117,0.116,0.116,0.116,0.116,0.116,0.115,0.115,0.115,0.115,0.114,0.114,0.114,0.114,0.113,0.113,0.113,0.113,0.112,0.112,0.112,0.112,0.111,0.111,0.111,0.11,0.11,0.11,0.109,0.109,0.108,0.108,0.108,0.107,0.107,0.106,0.106,0.105,0.105,0.104,0.104,0.103,0.103,0.102,0.102,0.101,0.1,0.1,0.099,0.099,0.098,0.097,0.097,0.096,0.095,0.094,0.094,0.093,0.092,0.092,0.091,0.09,0.09,0.089,0.089,0.088,0.086,0.085,0.085,0.084,0.084,0.082,0.081,0.081,0.08,0.078,0.078,0.077,0.075,0.075,0.074,0.073,0.072,0.072,0.07,0.07,0.069,0.068,0.067,0.067,0.065,0.065,0.063,0.063,0.062,0.062,0.06,0.06,0.058,0.058,0.057,0.057,0.056,0.056,0.054,0.054,0.053,0.053,0.052,0.052,0.05,0.05,0.05,0.049,0.049,0.047,0.047,0.047,0.046,0.045,0.045,0.044,0.044,0.043,0.043,0.042,0.042,0.042,0.041,0.04,0.04,0.04,0.039,0.038,0.038,0.038,0.037,0.037,0.036,0.036,0.036,0.035,0.035,0.035,0.034,0.034,0.034,0.033,0.033,0.033,0.032,0.032,0.032,0.031,0.031,0.031,0.03,0.03,0.03,0.03,0.029,0.029,0.029,0.028,0.028,0.028,0.028,0.027,0.027,0.027,0.027,0.026,0.026,0.026,0.026,0.026,0.025,0.025,0.025,0.025,0.024,0.024,0.024,0.024,0.024,0.023,0.023,0.023,0.023,0.023,0.023,0.022,0.022,0.022,0.022,0.021,0.021,0.021,0.021,0.02,0.02,0.02,0.02,0.019,0.019,0.019,0.019,0.018,0.018,0.018,0.018,0.018,0.017,0.017,0.017,0.017,0.017,0.017,0.017,0.016,0.016,0.016,0.016,0.016];
  var VL = [0.627,0.448,0.361,0.311,0.282,0.264,0.254,0.247,0.242,0.24,0.238,0.238,0.238,0.238,0.239,0.24,0.241,0.242,0.243,0.244,0.245,0.246,0.247,0.249,0.25,0.251,0.252,0.253,0.254,0.255,0.256,0.257,0.258,0.259,0.26,0.261,0.261,0.262,0.263,0.264,0.264,0.265,0.266,0.267,0.267,0.268,0.268,0.269,0.269,0.27,0.27,0.271,0.271,0.271,0.272,0.272,0.272,0.273,0.273,0.273,0.273,0.274,0.274,0.274,0.274,0.274,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.276,0.276,0.275,0.275,0.276,0.276,0.276,0.276,0.276,0.276,0.276,0.276,0.276,0.276,0.276,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.275,0.274,0.274,0.274,0.274,0.274,0.273,0.273,0.273,0.273,0.272,0.272,0.272,0.272,0.271,0.271,0.271,0.27,0.27,0.27,0.269,0.269,0.268,0.268,0.267,0.267,0.266,0.269,0.268,0.268,0.267,0.266,0.268,0.268,0.267,0.266,0.268,0.268,0.266,0.269,0.268,0.267,0.27,0.269,0.267,0.27,0.269,0.267,0.27,0.269,0.267,0.27,0.269,0.272,0.27,0.274,0.272,0.275,0.273,0.276,0.274,0.277,0.275,0.278,0.276,0.279,0.276,0.28,0.277,0.281,0.278,0.282,0.285,0.282,0.285,0.282,0.285,0.289,0.285,0.289,0.292,0.288,0.291,0.294,0.291,0.294,0.297,0.299,0.295,0.298,0.301,0.303,0.299,0.302,0.305,0.307,0.303,0.306,0.308,0.31,0.312,0.308,0.311,0.313,0.315,0.316,0.318,0.32,0.315,0.318,0.32,0.322,0.323,0.325,0.326,0.327,0.328,0.33,0.331,0.332,0.333,0.328,0.331,0.332,0.333,0.335,0.336,0.337,0.338,0.339,0.34,0.341,0.342,0.342,0.343,0.344,0.345,0.346,0.346,0.347,0.348,0.349,0.349,0.35,0.351,0.352,0.352,0.353,0.354,0.354,0.355,0.356,0.356,0.357,0.357,0.358,0.358,0.359,0.359,0.36,0.36,0.361,0.361,0.361,0.362,0.362,0.363,0.363,0.363,0.364,0.364,0.365,0.365,0.365,0.366,0.366,0.367,0.367,0.368,0.369,0.369,0.37,0.37,0.371,0.372];
  var SNAP = [{"W1":[[0.8,1.18,0.33,-0.13,0.86,-1.35,0.59,-0.73],[-0.6,0.62,-0.94,0.32,-0.46,0.27,-0.87,-0.3]],"b1":[0,0,0,0,0,0,0,0],"W2":[0.75,0.47,0.21,-0.48,0.04,0.25,0.23,0.56],"b2":0},{"W1":[[0.8043,1.1711,0.342,-0.1466,0.8573,-1.328,0.5987,-0.6578],[-0.684,0.5189,-0.9559,0.4782,-0.4709,0.242,-0.8901,-0.3545]],"b1":[0.0328,-0.0582,0.0269,0.2125,-0.0016,-0.0394,0.0241,-0.093],"W2":[0.8222,0.3025,0.2895,-0.6306,0.0904,0.0145,0.3168,0.505],"b2":-0.2795},{"W1":[[0.8296,1.1686,0.3924,-0.1884,0.8524,-1.3602,0.6397,-0.5753],[-0.9608,0.4228,-1.0338,0.9802,-0.537,0.2797,-0.9845,-0.4041]],"b1":[0.292,-0.0884,0.2175,0.5541,0.0203,0.0013,0.2064,-0.2024],"W2":[1.1162,0.0736,0.5676,-1.1803,0.2651,-0.333,0.6094,0.471],"b2":-0.5212},{"W1":[[0.7076,1.1608,0.3864,-0.1719,0.8237,-1.4184,0.5861,-0.5346],[-1.3073,0.4326,-1.1715,1.6048,-0.629,0.3429,-1.1563,-0.4196]],"b1":[0.6906,-0.0696,0.5219,0.686,0.0187,-0.0074,0.4999,-0.2562],"W2":[1.4781,-0.1434,0.9093,-1.7548,0.3691,-0.5583,0.9302,0.4626],"b2":-0.5402},{"W1":[[0.6598,1.0662,0.3962,-0.3173,0.9526,-1.505,0.5281,-0.5069],[-1.4993,0.4297,-1.2584,1.9817,-0.5091,0.4156,-1.2678,-0.4276]],"b1":[0.8801,0.0347,0.6827,0.895,-0.7331,-0.2003,0.6634,-0.2933],"W2":[1.58,-0.1234,1.0233,-1.9972,0.8563,-0.8102,1.0423,0.4607],"b2":-0.5929},{"W1":[[0.191,1.3086,-0.1446,0.1795,2.9924,-2.1369,0.2039,-0.5054],[-2.1327,0.5383,-1.7598,2.8092,0.9555,0.6342,-1.6884,-0.4283]],"b1":[1.1347,0.0877,0.7743,0.8038,-3.235,-0.2332,0.8567,-0.2948],"W2":[2.0874,-0.9408,1.5208,-2.6095,4.294,-1.7851,1.4667,0.4607],"b2":-0.5072}];
  var SNAP_E = [0, 1, 5, 20, 100, 300];
  var tdX = function (x) { return 24 + 85 * (x + 1.6); };
  var tdY = function (y) { return 56 + 85 * (1.5 - y); };
  var predict = function (s, x, y) {
    var z2 = s.b2;
    for (var j = 0; j < 8; j++) z2 += Math.max(0, x * s.W1[0][j] + y * s.W1[1][j] + s.b1[j]) * s.W2[j];
    return sig(z2);
  };
  /* class regions of a snapshot, as merged row runs of 4 px cells over the 357 x 212 plot */
  var regions = function (s) {
    var out = ['', ''], cs = 4, nx = 90, ny = 54;
    for (var r = 0; r < ny; r++) {
      var run = -1, cls = -1, py = 56 + r * cs, h = Math.min(cs, 268 - py);
      if (h <= 0) break;
      for (var c = 0; c <= nx; c++) {
        var k = -1;
        if (c < nx) {
          var px = 24 + c * cs + cs / 2, qx = (px - 24) / 85 - 1.6, qy = 1.5 - (py + h / 2 - 56) / 85;
          k = predict(s, qx, qy) > 0.5 ? 1 : 0;
        }
        if (k !== cls) {
          if (cls >= 0) { var x0 = 24 + run * cs, x1 = Math.min(24 + c * cs, 381); out[cls] += 'M' + x0 + ' ' + py + 'h' + (x1 - x0) + 'v' + h + 'h' + (x0 - x1) + 'z'; }
          run = c; cls = k;
        }
      }
    }
    return out;
  };
  /* loss plot: epochs on a square-root axis so the fast early drop is visible */
  var lcX = function (e) { return 446 + 330 * Math.sqrt(e / 300); };
  var lcY = function (v) { return 268 - 300 * v; };
  var lcPath = function (arr, e0, e1) { var pts = []; for (var e = e0; e <= e1; e++) pts.push([lcX(e), lcY(arr[e])]); return poly(pts); };
  var SEGS = [[0, 1], [1, 5], [5, 20], [20, 100], [100, 300]];
  var ACC = ['50%', '90%', '92%', '93%', '93%', '100%'];
  var tSnap = function (a, k) {
    SNAP_E.forEach(function (_, j) { a.rm('rg' + j, 'na-shown'); });
    a.add('rg' + k, 'na-shown');
    var e = SNAP_E[k];
    a.set('tc-e', String(e)); a.set('tc-l', TL[e].toFixed(3)); a.set('tc-a', ACC[k]);
  };
  var tPipe = function (a) {
    ['tp0', 'tp1', 'tp2', 'tp3'].forEach(function (id, i) {
      a.later(i * 420, function () { a.rm('tp0 tp1 tp2 tp3', 'na-act-on'); a.add(id, 'na-act-on'); });
    });
    a.later(4 * 420, function () { a.rm('tp0 tp1 tp2 tp3', 'na-act-on'); });
  };
  var trainIds = TR.map(function (_, i) { return 'tp-' + i; });
  S.push({
    id: 'training-loop', title: 'The Training Loop', pillar: 'Learning', section: 'Artificial networks', file: 'train.py',
    tag: 'Repeat <b>forward → loss → backward → update</b> on small batches, epoch after epoch, and watch the boundary bend.',
    code: [
      'import numpy as np',
      '',
      '# X (60,2), y (60,): two "moons"',
      '# Xv, yv: 40 held-out validation points',
      'W1 = rng.normal(0, 0.8, (2, 8))',
      'W2 = rng.normal(0, 0.5, (8, 1))',
      'b1, b2 = np.zeros(8), np.zeros(1)',
      'lr, bs = 0.3, 10',
      '',
      'for epoch in range(300):',
      '    for i in range(0, 60, bs): # 6 batches',
      '        Xb, yb = X[i:i+bs], y[i:i+bs]',
      '        p = forward(Xb)           # 1',
      '        L = bce(yb, p).mean()     # 2',
      '        grads = backward(Xb, yb)  # 3',
      '        for P, G in zip(params, grads):',
      '            P -= lr * G           # 4',
      '    train_loss.append(loss(X, y))',
      '    val_loss.append(loss(Xv, yv))'
    ].join('\n'),
    html: I('t-bg', 24, 56, '', { w: 357, h: 212, cls: 'na-panel' }) + svg(
      SNAP.map(function (s, k) {
        var r = regions(s);
        return '<g id="rg' + k + '" class="na-reg' + (k === 0 ? ' na-shown' : '') + '"><path class="na-r0" d="' + r[0] + '"/><path class="na-r1" d="' + r[1] + '"/></g>';
      }).join('') +
      '<path class="na-axis" d="M 446 268 L 780 268 M 446 272 L 446 60"/>' +
      '<path class="na-grid" d="M 446 208 L 776 208 M 446 148 L 776 148 M 446 88 L 776 88"/>' +
      SEGS.map(function (s, k) { return wire('lt' + k, lcPath(TL, s[0], s[1]), { cls: 'na-lc blue', marker: 'none' }); }).join('') +
      wire('lv', lcPath(VL, 0, 300), { cls: 'na-lc na-slow amber', marker: 'none' })
    ) +
      I('t-dl', 24, 34, 'data + decision boundary', { cls: 'label' }) +
      I('t-ll', 446, 34, 'loss per epoch (√ epoch axis)', { cls: 'label' }) +
      TR.map(function (p, i) { return dot('tp-' + i, tdX(p[0]), tdY(p[1]), 9, 'na-pt ' + (p[2] ? 'amber' : 'blue')); }).join('') +
      VA.map(function (p, i) { return dot('tv-' + i, tdX(p[0]), tdY(p[1]), 9, 'na-pt na-hollow hidden ' + (p[2] ? 'amber' : 'blue')); }).join('') +
      [0, 10, 50, 100, 300].map(function (e) { return I('tle' + e, lcX(e) - 16, 274, String(e), { w: 32, cls: 'na-tick' }); }).join('') +
      [0.2, 0.4, 0.6].map(function (v, k) { return I('tlv' + k, 414, lcY(v) - 7, String(v), { w: 28, cls: 'na-tick na-right' }); }).join('') +
      I('tk-tr', 650, 64, '<span class="na-key blue"><i></i>train</span>', { cls: 'na-keys hidden' }) +
      I('tk-va', 718, 64, '<span class="na-key amber"><i></i>val</span>', { cls: 'na-keys hidden' }) +
      dot('tbest', lcX(11), lcY(VL[11]), 12, 'green hidden') +
      I('tbest-l', 518, 202, '← best val · epoch 11', { w: 170, cls: 'na-val green hidden' }) +
      ['① forward', '② loss', '③ backward', '④ update'].map(function (t, i) {
        return I('tp' + i, 24 + i * 116, 300, t, { w: 104, cls: 'na-step' });
      }).join('') +
      I('tbatch', 24, 344, '<span class="na-bl">1 epoch = 6 batches of 10:</span>' + range(6).map(function (k) { return '<i id="tb' + k + '"></i>'; }).join(''), { w: 440, cls: 'na-batches' }) +
      I('tcount', 494, 296, '<div class="field"><i>epoch</i><b id="tc-e">0</b></div><div class="field"><i>loss</i><b id="tc-l">0.605</b></div>', { w: 150, cls: 'card gray na-count' }) +
      I('tacc', 654, 296, '<div class="field"><i>acc</i><b id="tc-a">50%</b></div><div class="field"><i>val</i><b id="tc-v">–</b></div>', { w: 128, cls: 'card gray na-count' }) +
      moral(398, 'Training = forward → loss → backward → update, on batch after batch'),
    steps: [
      { line: [2, 3, 4, 5, 6], say: '60 training points in two interleaved “moons”. With random weights the net calls everything one class: <b>50%</b>.', run: function (a) {
        tSnap(a, 0); a.flash(trainIds.join(' '));
      }, wait: 2900 },
      { line: [11, 12, 13, 14, 15, 16], say: 'Take one <b>mini-batch</b> of 10 points: forward → loss → backward → update. One small step.', run: function (a) {
        a.add(trainIds.slice(0, 10), 'na-pick'); tPipe(a); a.add('tb0', 'na-on');
      }, wait: 2600 },
      { line: [10, 17], say: 'All 6 batches = one <b>epoch</b> (6 updates). Train loss 0.605 → <b>0.429</b>, 90% correct.', run: function (a) {
        a.rm(trainIds, 'na-pick');
        range(5).forEach(function (k) { a.later(k * 260, function () { a.add('tb' + (k + 1), 'na-on'); }); });
        a.later(1400, function () { a.draw('lt0'); tSnap(a, 1); });
      }, wait: 2900 },
      { line: 9, say: 'Epoch 5: loss <b>0.210</b>; a nearly straight boundary runs between the moons (92%).', run: function (a) {
        a.draw('lt0'); a.draw('lt1'); tSnap(a, 2); tPipe(a);
      }, wait: 2600 },
      { line: 9, say: 'Epoch 20: loss <b>0.128</b> (93%). Progress slows: the last points sit where the moons interlock.', run: function (a) {
        a.draw('lt2'); tSnap(a, 3); tPipe(a);
      }, wait: 2700 },
      { line: 9, say: 'Epoch 100: loss <b>0.111</b>; the ReLU kinks let the boundary start to <b>bend</b>.', run: function (a) {
        a.draw('lt3'); tSnap(a, 4); tPipe(a);
      }, wait: 2600 },
      { line: 9, say: 'Epoch 300 = 1,800 updates: loss <b>0.016</b> and 100% of training points — the boundary bends around single points.', run: function (a) {
        a.draw('lt4'); tSnap(a, 5); a.show('tk-tr');
      }, wait: 3000 },
      { line: 18, say: 'On 40 <b>unseen</b> points, val loss bottoms at <b>0.238</b> (epoch 11) then climbs to <b>0.372</b>: overfitting.', run: function (a) {
        a.add(trainIds, 'dim'); a.show(VA.map(function (_, i) { return 'tv-' + i; }));
        a.draw('lv'); a.show('tk-va'); a.set('tc-v', '0.372');
        a.later(1400, function () { a.show('tbest tbest-l'); });
      }, wait: 3400 },
      { say: 'So we watch validation loss and keep the weights from its best epoch (early stopping).', run: function (a) {
        a.hide('tp0 tp1 tp2 tp3 tbatch tcount tacc'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.NN_SCENES = (window.NN_SCENES || []).concat(S);
})();
