/* Neural Networks track — INTERMEDIATE lessons: dropout, learning curves & early stopping,
 * learning-rate schedules, embedding layers.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed at load time from the fixed data below (no runtime
 * randomness), with checks that throw if the arithmetic drifts. Each step sets its end state
 * explicitly, so fast-forward (a.instant) lands on the same picture as live playback.
 * Every element id and CSS class is prefixed dnn-m- (styles in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var P = 'dnn-m-';
  /* id helper: K('dr-')('a b') -> 'dnn-m-dr-a dnn-m-dr-b' */
  var K = function (pre) {
    return function (s) { return (Array.isArray(s) ? s.join(' ') : String(s)).split(' ').map(function (k) { return P + pre + k; }).join(' '); };
  };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* number -> text with a real minus sign */
  var num = function (v, d) {
    var s = v.toFixed(d === undefined ? 2 : d);
    if (/^-0\.?0*$/.test(s)) s = s.slice(1);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };
  var line = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2) + '"/>';
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var check = function (ok, what) { if (!ok) throw new Error('neural intermediate: ' + what); };

  var S = [];

  /* ======================= 1. Dropout ======================= */
  var D = K('dr-');
  var DR_H = [0.8, 0.2, 0.5, 0.9, 0.4, 0.6];        /* hidden activations (after ReLU) */
  var DR_W = [0.5, -0.3, 0.8, 0.4, -0.6, 0.7];      /* hidden -> output weights */
  var DR_P = 0.5;                                    /* drop rate */
  var DR_U = [[0.31, 0.72, 0.12, 0.55, 0.91, 0.08],  /* the random draws of two batches */
    [0.64, 0.27, 0.83, 0.46, 0.19, 0.58]];
  var drZ = function (h) { return sum(h.map(function (x, i) { return DR_W[i] * x; })); };
  var DR_M = DR_U.map(function (u) { return u.map(function (x) { return x >= DR_P ? 1 : 0; }); });
  var DR_HS = DR_M.map(function (m) { return DR_H.map(function (x, i) { return x * m[i] / (1 - DR_P); }); });
  var DR_ZF = drZ(DR_H), DR_Z = DR_HS.map(drZ);
  /* every one of the 2^6 masks */
  var DR_ALL = range(64).map(function (k) {
    return drZ(DR_H.map(function (x, i) { return ((k >> i) & 1) ? x / (1 - DR_P) : 0; }));
  });
  var DR_MEAN = sum(DR_ALL) / 64, DR_MIN = Math.min.apply(null, DR_ALL), DR_MAX = Math.max.apply(null, DR_ALL);
  check(num(DR_ZF) === '1.28' && num(DR_Z[0]) === '0.12' && num(DR_Z[1]) === '2.44' &&
    DR_M[0].join('') === '010110' && DR_M[1].join('') === '101001' &&
    num(DR_MEAN) === '1.28' && num(DR_MIN) === '−0.60' && num(DR_MAX) === '3.16', 'dropout data');
  /* histogram: 16 bins of 0.25 from −0.75 */
  var DR_BINS = range(16).map(function () { return 0; });
  DR_ALL.forEach(function (z) { DR_BINS[Math.floor((z + 0.75) / 0.25 + 1e-9)] += 1; });
  check(sum(DR_BINS) === 64 && Math.max.apply(null, DR_BINS) === 9, 'dropout histogram');
  var drHx = function (z) { return 440 + 80 * (z + 0.75); };

  var DR_IN = [117, 165, 213], DR_HY = range(6).map(function (i) { return 60 + i * 42; });
  var DR_HX = 190, DR_OX = 330, DR_OY = 165;
  var drDropped = function (b, i) { return b >= 0 && DR_M[b][i] === 0; };
  /* b: -1 = no dropout, 0/1 = batch; ph: 0 = draws shown, 1 = mask applied, 2 = scaled, 3 = output computed */
  var drState = function (a, b, ph) {
    range(6).forEach(function (i) {
      var on = b >= 0, drop = on && ph >= 1 && DR_M[b][i] === 0;
      a.text(D('u' + i), on ? DR_U[b][i].toFixed(2) : '·');
      a.text(D('k' + i), on && ph >= 1 ? String(DR_M[b][i]) : '·');
      a.text(D('s' + i), on && ph >= 2 ? num(DR_HS[b][i], 1) : '·');
      tone(a, D('r' + i), on && ph >= 1 ? (drop ? 'red' : 'green') : null);
      if (drop) { a.add(D('h' + i), 'dnn-m-drop'); a.add(D(range(3).map(function (j) { return 'e' + j + '-' + i; }).concat('o' + i)), 'dnn-m-cut'); }
      else { a.rm(D('h' + i), 'dnn-m-drop'); a.rm(D(range(3).map(function (j) { return 'e' + j + '-' + i; }).concat('o' + i)), 'dnn-m-cut'); }
      a.text(D('hv' + i), on && ph >= 2 && !drop ? num(DR_HS[b][i], 1) : num(DR_H[i], 1));
      tone(a, D('h' + i), on && ph >= 2 && !drop ? 'green' : 'blue');
    });
    a.text(D('zb'), b >= 0 && ph >= 3 ? num(DR_Z[b]) : '–');
    a.text(D('zv'), b < 0 ? num(DR_ZF) : ph >= 3 ? num(DR_Z[b]) : '?');
    tone(a, D('out'), b < 0 ? 'purple' : ph >= 3 ? 'amber' : 'gray');
  };

  S.push({
    level: 'mid', id: 'dropout-regularization', title: 'Dropout', pillar: 'Regularization', file: 'dropout.py',
    tag: 'While training, switch off a random half of the units on every batch, so the network cannot lean on any one of them.',
    code: [
      'import numpy as np',
      'rng = np.random.default_rng()',
      '',
      'h = np.array([.8, .2, .5, .9, .4, .6])',
      'w = np.array([.5, -.3, .8, .4, -.6, .7])',
      'z_full = w @ h              # 1.28',
      '',
      'def dropout(h, p=0.5, train=True):',
      '    if not train:',
      '        return h            # eval: all on',
      '    u = rng.random(h.shape)',
      '    mask = u >= p        # keep if u >= p',
      '    return h * mask / (1 - p)',
      '',
      '# batch 1: mask [0 1 0 1 1 0]',
      'z1 = w @ dropout(h)         # 0.12',
      '# batch 2: mask [1 0 1 0 0 1]',
      'z2 = w @ dropout(h)         # 2.44',
      '',
      '# mean over all 2**6 = 64 masks: 1.28',
      'z_eval = w @ dropout(h, train=False)',
      '# PyTorch: nn.Dropout(0.5), model.eval()'
    ].join('\n'),
    html: svg(
      DR_IN.map(function (y, j) {
        return DR_HY.map(function (hy, i) { return line(D('e' + j + '-' + i), 60, y, DR_HX, hy, 'dnn-m-edge'); }).join('');
      }).join('') +
      DR_HY.map(function (hy, i) { return line(D('o' + i), DR_HX, hy, DR_OX, DR_OY, 'dnn-m-edge ' + (DR_W[i] < 0 ? 'red' : 'blue') + ' dnn-m-thick'); }).join('')
    ) +
      I(D('lin'), 20, 22, 'input', { w: 80, cls: 'label dnn-m-center' }) +
      I(D('lhid'), 140, 18, 'hidden', { w: 100, cls: 'label dnn-m-center' }) +
      I(D('lout'), 290, 104, 'output', { w: 80, cls: 'label dnn-m-center' }) +
      DR_IN.map(function (y, j) { return I(D('x' + j), 60 - 17, y - 17, 'x' + (j + 1), { w: 34, h: 34, cls: 'dnn-m-node gray' }); }).join('') +
      DR_HY.map(function (y, i) {
        return I(D('h' + i), DR_HX - 19, y - 19, '<b id="' + D('hv' + i) + '">' + num(DR_H[i], 1) + '</b>', { w: 38, h: 38, cls: 'dnn-m-node blue' }) +
          I(D('n' + i), DR_HX + 22, y - 18, String(i + 1), { w: 14, cls: 'dnn-m-tick' });
      }).join('') +
      I(D('out'), DR_OX - 28, DR_OY - 28, '<small>z</small><b id="' + D('zv') + '">' + num(DR_ZF) + '</b>', { w: 56, h: 56, cls: 'dnn-m-node purple' }) +
      I(D('tab'), 420, 36, '<div class="hd">one hidden layer · drop rate p = 0.5</div>' +
        '<div class="dnn-m-tr dnn-m-th"><span>#</span><span>h</span><span>w</span><span>u</span><span>keep</span><span>h′</span></div>' +
        range(6).map(function (i) {
          return '<div class="dnn-m-tr" id="' + D('r' + i) + '"><span>' + (i + 1) + '</span><b>' + num(DR_H[i], 1) + '</b><b>' + num(DR_W[i], 1) + '</b>' +
            '<b id="' + D('u' + i) + '">·</b><b id="' + D('k' + i) + '">·</b><b id="' + D('s' + i) + '">·</b></div>';
        }).join(''), { w: 365, cls: 'card gray hidden' }) +
      I(D('zc'), 420, 266, '<div class="hd">output z = w · h′</div>' +
        '<div class="field"><i>no dropout</i><b>' + num(DR_ZF) + '</b></div>' +
        '<div class="field"><i>this batch</i><b id="' + D('zb') + '">–</b></div>', { w: 365, cls: 'card purple hidden' }) +
      I(D('hc'), 420, 262, '<div class="hd">z for all 64 masks</div>', { w: 365, h: 122, cls: 'card amber hidden' }) +
      DR_BINS.map(function (c, b) {
        return c ? I(D('b' + b), 440 + b * 20 + 2, 358 - c * 6, '', { w: 16, h: c * 6, cls: 'dnn-m-bar amber hidden' }) : '';
      }).join('') +
      I(D('hax'), 440, 358, '', { w: 320, h: 2, cls: 'dnn-m-rule hidden' }) +
      I(D('hmean'), Math.round(drHx(DR_MEAN)) - 1, 296, '', { w: 3, h: 64, cls: 'dnn-m-vbar purple hidden' }) +
      I(D('hml'), Math.round(drHx(DR_MEAN)) + 6, 288, 'mean ' + num(DR_MEAN), { cls: 'dnn-m-val purple hidden' }) +
      I(D('hlo'), Math.round(drHx(DR_MIN)) - 22, 364, num(DR_MIN), { w: 44, cls: 'dnn-m-tick hidden' }) +
      I(D('hhi'), Math.round(drHx(DR_MAX)) - 22, 364, num(DR_MAX), { w: 44, cls: 'dnn-m-tick hidden' }) +
      I(D('eval'), 20, 318, 'model.eval(): every unit on, no scaling', { w: 380, cls: 'chip green dnn-m-center hidden' }) +
      moral(D('moral'), 'Dropout trains many thinned networks at once; at test time you use their average'),
    steps: [
      { line: [3, 4, 5], say: 'A hidden layer of 6 units feeds one output. With every unit on, z = w · h = <b>' + num(DR_ZF) + '</b>.', run: function (a) {
        a.show(D('tab'));
        drState(a, -1, 0);
      }, wait: 2600 },
      { line: [7, 10], say: 'In training, every unit draws a random number <b>u</b> between 0 and 1 on each batch.', run: function (a) {
        a.show(D('zc'));
        drState(a, 0, 0);
      }, wait: 2600 },
      { line: 11, say: 'A unit stays on only if u ≥ p = 0.5. In batch 1, units 1, 3 and 6 are <b>dropped</b>.', run: function (a) {
        drState(a, 0, 1);
      }, wait: 2800 },
      { line: 12, say: 'The kept units are scaled by 1 / (1 − p) = <b>×2</b>, so the expected total stays the same (“inverted dropout”).', run: function (a) {
        drState(a, 0, 2);
      }, wait: 3000 },
      { line: [14, 15], say: 'This thinner network outputs z = <b>' + num(DR_Z[0]) + '</b>, far from ' + num(DR_ZF) + '. The noise is on purpose.', run: function (a) {
        drState(a, 0, 2);
        range(6).forEach(function (i) { if (!drDropped(0, i)) a.send([DR_HX, DR_HY[i]], [DR_OX, DR_OY], '', 'dnn-m-dotp'); });
        a.later(700, function () { drState(a, 0, 3); });
      }, wait: 2800 },
      { line: [16, 17], say: 'Batch 2 draws new numbers: a <b>different</b> sub-network is trained, and it outputs z = <b>' + num(DR_Z[1]) + '</b>.', run: function (a) {
        drState(a, 1, 2);
        a.later(700, function () { drState(a, 1, 3); });
      }, wait: 3000 },
      { line: 19, say: 'Six units give 2⁶ = 64 possible sub-networks. Their outputs range from ' + num(DR_MIN) + ' to ' + num(DR_MAX) +
        ', but their mean is exactly <b>' + num(DR_MEAN) + '</b>.', run: function (a) {
        drState(a, 1, 3);
        a.hide(D('zc')); a.show(D('hc hax hlo hhi'));
        DR_BINS.forEach(function (c, b) { if (c) a.later(b * 50, function () { a.show(D('b' + b)); }); });
        a.later(900, function () { a.show(D('hmean hml')); });
      }, wait: 3400 },
      { line: [8, 9, 20, 21], say: 'At test time, <b>model.eval()</b> switches dropout off: all units on, no scaling, so z = ' + num(DR_ZF) + ' — the average of all 64.', run: function (a) {
        drState(a, -1, 0);
        a.show(D('eval'));
        a.later(300, function () { a.add(D('out'), 'glow'); });
      }, wait: 3200 },
      { say: 'No unit can rely on a partner always being there, so each one learns a feature that is useful on its own.', run: function (a) {
        a.rm(D('out'), 'glow'); a.hide(D('eval'));
        a.show(D('moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Overfitting & learning curves ======================= */
  var C = K('lc-');
  var r3 = function (v) { return Math.round(v * 1000) / 1000; };
  var LC_N = 31;                                     /* epochs 0..30 */
  /* toy curves shaped like real runs of three model sizes (fixed formulas, no randomness) */
  var LC_F = [
    { tr: function (e) { return 0.45 + 0.25 * Math.exp(-e / 4); }, va: function (e) { return 0.48 + 0.24 * Math.exp(-e / 4); } },
    { tr: function (e) { return 0.12 + 0.55 * Math.exp(-e / 5); }, va: function (e) { return 0.17 + 0.52 * Math.exp(-e / 5); } },
    { tr: function (e) { return 0.02 + 0.65 * Math.exp(-e / 4); }, va: function (e) { return 0.20 + 0.50 * Math.exp(-e / 4) + 0.012 * Math.max(0, e - 8); } }
  ];
  var LC = LC_F.map(function (f) {
    return { tr: range(LC_N).map(function (e) { return r3(f.tr(e)); }), va: range(LC_N).map(function (e) { return r3(f.va(e)); }) };
  });
  /* early stopping on the big model, exactly as in early_stop() */
  var LC_PAT = 3, LC_DELTA = 1e-3;
  var LC_ES = (function () {
    var va = LC[2].va, best = Infinity, bestE = -1, wait = 0, log = [];
    for (var e = 0; e < LC_N; e++) {
      if (va[e] < best - LC_DELTA) { best = va[e]; bestE = e; wait = 0; log.push(0); }
      else { wait += 1; log.push(wait); if (wait >= LC_PAT) return { best: best, bestE: bestE, stop: e, log: log }; }
    }
    return { best: best, bestE: bestE, stop: -1, log: log };
  })();
  var LC_GAP = LC[2].va[LC_N - 1] - LC[2].tr[LC_N - 1];
  check(LC_ES.bestE === 9 && LC_ES.stop === 12 && num(LC_ES.best, 3) === '0.265' && num(LC_GAP, 3) === '0.444' &&
    num(LC[0].tr[30], 3) === '0.450' && num(LC[0].va[30], 3) === '0.480' &&
    num(LC[1].tr[30], 3) === '0.121' && num(LC[1].va[30], 3) === '0.171' && num(LC[2].va[30], 3) === '0.464', 'curves data');
  var cx = function (e) { return 60 + 13 * e; };
  var cy = function (v) { return 300 - 300 * v; };
  var cPath = function (arr) { return poly(arr.map(function (v, e) { return [cx(e), cy(v)]; })); };
  var LC_CARDS = [
    { hd: 'small model · underfit', t: 'blue' },
    { hd: 'right-sized model · good fit', t: 'green' },
    { hd: 'big model · overfit', t: 'red' }
  ];
  var lcCells = function (from, to) { return C(range(to - from).map(function (k) { return 'c' + (from + k); })); };

  S.push({
    level: 'mid', id: 'overfitting-curves', title: 'Overfitting & Learning Curves', pillar: 'Generalization', file: 'curves.py',
    tag: 'Plot training and validation loss side by side: their shapes tell you whether to grow the model, shrink it, or stop early.',
    code: [
      '# one run per model size, 30 epochs',
      'for size in ["small", "right", "big"]:',
      '    model = make_model(size)',
      '    tr, va = fit(model, epochs=30)',
      '',
      'gap = va[-1] - tr[-1]     # big: 0.444',
      '',
      'def early_stop(model, patience=3):',
      '    best, wait = float("inf"), 0',
      '    for epoch in range(30):',
      '        train_one_epoch(model)',
      '        v = val_loss(model)',
      '        if v < best - 1e-3:   # improved',
      '            best, wait = v, 0',
      '            save(model)       # checkpoint',
      '        else:',
      '            wait += 1',
      '            if wait >= patience:',
      '                break         # epoch 12',
      '    load(model)               # epoch 9',
      '    return best               # 0.265'
    ].join('\n'),
    html: svg(
      '<path class="dnn-m-axis" d="M 60 302 L 60 56 M 56 300 L ' + (cx(30) + 14) + ' 300"/>' +
      '<path class="dnn-m-grid" d="' + [0.2, 0.4, 0.6, 0.8].map(function (v) { return 'M 60 ' + cy(v) + ' L ' + cx(30) + ' ' + cy(v); }).join(' ') + '"/>' +
      LC.map(function (c, k) {
        return wire(C('t' + k), cPath(c.tr), { cls: 'dnn-m-curve blue', marker: 'none' }) +
          wire(C('v' + k), cPath(c.va), { cls: 'dnn-m-curve amber', marker: 'none' });
      }).join('') +
      line(C('gap'), cx(30) + 9, cy(LC[2].tr[30]), cx(30) + 9, cy(LC[2].va[30]), 'dnn-m-vline red dnn-m-off') +
      line(C('stop'), cx(LC_ES.stop), 60, cx(LC_ES.stop), 300, 'dnn-m-vline dnn-m-dash red dnn-m-off')
    ) +
      I(C('yl'), 66, 34, 'loss', { cls: 'label' }) +
      I(C('key'), 250, 34, '<span class="dnn-m-key blue"><i></i>train</span><span class="dnn-m-key amber"><i></i>validation</span>', { cls: 'dnn-m-keys hidden' }) +
      [0, 0.2, 0.4, 0.6, 0.8].map(function (v, k) { return I(C('ty' + k), 20, cy(v) - 7, num(v, 1), { w: 32, cls: 'dnn-m-tick dnn-m-right' }); }).join('') +
      [0, 10, 20, 30].map(function (e) { return I(C('tx' + e), cx(e) - 14, 306, String(e), { w: 28, cls: 'dnn-m-tick' }); }).join('') +
      I(C('xl'), 2, 306, 'epoch', { w: 40, cls: 'dnn-m-tick dnn-m-right' }) +
      I(C('gapl'), cx(30) - 60, cy(0.25) - 8, 'gap ' + num(LC_GAP, 3), { w: 70, cls: 'dnn-m-val red dnn-m-right hidden' }) +
      I(C('best'), cx(LC_ES.bestE) - 7, cy(LC_ES.best) - 7, '', { w: 14, h: 14, cls: 'dnn-m-dot green hidden' }) +
      I(C('bestl'), cx(LC_ES.bestE) - 50, cy(LC_ES.best) - 32, 'lowest val · epoch ' + LC_ES.bestE, { w: 140, cls: 'dnn-m-val green hidden' }) +
      range(LC_N).map(function (e) { return I(C('c' + e), cx(e) - 6, 326, '', { w: 12, h: 18, cls: 'dnn-m-cell gray hidden' }); }).join('') +
      I(C('cl'), 54, 350, 'early stopping: green = val improved, amber = no improvement', { cls: 'dnn-m-tick hidden' }) +
      LC_CARDS.map(function (m, k) {
        return I(C('m' + k), 500, 44 + k * 74, '<div class="hd">' + m.hd + '</div>' +
          '<div class="field"><i>train · val</i><b>' + num(LC[k].tr[30], 3) + ' · ' + num(LC[k].va[30], 3) + '</b></div>',
          { w: 285, cls: 'card ' + m.t + ' hidden' });
      }).join('') +
      I(C('es'), 500, 270, '<div class="hd">early stopping · patience 3</div>' +
        '<div class="field"><i>best val loss</i><b id="' + C('bv') + '">–</b></div>' +
        '<div class="field"><i>no improvement</i><b id="' + C('wt') + '">0 / 3</b></div>', { w: 285, cls: 'card gray hidden' }) +
      moral(C('moral'), 'Watch the gap between train and validation loss; keep the weights from the best epoch'),
    steps: [
      { line: [0, 1, 2, 3], say: 'After every epoch we log two numbers: loss on the <b>training</b> data and on held-out <b>validation</b> data.', run: function (a) {
        a.show(C('key'));
      }, wait: 2600 },
      { line: [1, 2, 3], say: 'A <b>small</b> model: both curves stay high and close together. It is too simple to fit the data — <b>underfitting</b>.', run: function (a) {
        a.draw(C('t0 v0')); a.show(C('m0'));
      }, wait: 3000 },
      { line: [1, 2, 3], say: 'A <b>right-sized</b> model: both curves fall and level off with a small, steady gap of about 0.05.', run: function (a) {
        a.add(C('t0 v0'), 'dnn-m-faint');
        a.draw(C('t1 v1')); a.show(C('m1'));
      }, wait: 3000 },
      { line: [1, 2, 3, 5], say: 'A <b>big</b> model: training loss keeps falling toward ' + num(LC[2].tr[30], 2) + ', but validation loss turns and climbs — <b>overfitting</b>.', run: function (a) {
        a.add(C('t0 v0 t1 v1'), 'dnn-m-faint');
        a.draw(C('t2 v2')); a.show(C('m2'));
      }, wait: 3200 },
      { line: 5, say: 'The <b>gap</b> grows to ' + num(LC_GAP, 3) + '. Validation loss was lowest at epoch ' + LC_ES.bestE + ' (' + num(LC_ES.best, 3) + '); after that the model memorises the training set.', run: function (a) {
        a.rm(C('gap'), 'dnn-m-off'); a.show(C('gapl best bestl'));
      }, wait: 3400 },
      { line: [7, 8, 9, 10, 11, 12, 13, 14], say: '<b>Early stopping</b> checks validation loss after each epoch and saves a checkpoint whenever it improves.', run: function (a) {
        a.add(C('m0 m1'), 'dim'); a.show(C('es cl'));
        range(LC_ES.bestE + 1).forEach(function (e) {
          tone(a, C('c' + e), 'green');
          a.later(e * 70, function () { a.show(C('c' + e)); });
        });
        a.later((LC_ES.bestE + 1) * 70, function () { a.set(C('bv'), num(LC_ES.best, 3) + ' · epoch ' + LC_ES.bestE); a.text(C('wt'), '0 / 3'); });
      }, wait: 3000 },
      { line: [15, 16, 17, 18], say: 'Epochs 10, 11 and 12 bring no improvement. After <b>3</b> in a row (the patience) the loop stops at epoch ' + LC_ES.stop + '.', run: function (a) {
        a.text(C('bv'), num(LC_ES.best, 3) + ' · epoch ' + LC_ES.bestE);
        range(LC_ES.bestE + 1).forEach(function (e) { a.show(C('c' + e)); tone(a, C('c' + e), 'green'); });
        range(LC_ES.stop - LC_ES.bestE).forEach(function (k) {
          var e = LC_ES.bestE + 1 + k;
          tone(a, C('c' + e), 'amber');
          a.later(k * 500, function () { a.show(C('c' + e)); a.set(C('wt'), LC_ES.log[e] + ' / 3'); });
        });
        a.later(1600, function () { a.rm(C('stop'), 'dnn-m-off'); tone(a, C('es'), 'amber'); });
      }, wait: 3400 },
      { line: [19, 20], say: 'Then it reloads the epoch-' + LC_ES.bestE + ' checkpoint: validation loss ' + num(LC_ES.best, 3) + ' instead of ' + num(LC[2].va[30], 3) +
        ' at epoch 30, and 18 epochs of training are saved.', run: function (a) {
        a.rm(C('stop'), 'dnn-m-off'); a.text(C('wt'), '3 / 3');
        tone(a, C('es'), 'green'); a.add(C('best'), 'glow');
        a.add(lcCells(LC_ES.stop + 1, LC_N), 'dnn-m-skip'); a.show(lcCells(LC_ES.stop + 1, LC_N));
      }, wait: 3400 },
      { say: 'Other fixes for overfitting: more data, dropout, weight decay or a smaller model.', run: function (a) {
        a.rm(C('best'), 'glow'); a.hide(C('cl'));
        a.show(C('moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Learning-rate schedules ======================= */
  var L = K('ls-');
  var LS_BASE = 0.1, LS_T = 100, LS_WARM = 10, LS_RUNS = 400;
  var LS_SCHED = [
    function () { return LS_BASE; },
    function (t) { return LS_BASE * Math.pow(0.5, Math.floor(t / 25)); },
    function (t) {
      if (t < LS_WARM) return LS_BASE * (t + 1) / LS_WARM;
      var q = (t - LS_WARM) / (LS_T - LS_WARM);
      return LS_BASE * 0.5 * (1 + Math.cos(Math.PI * q));
    }
  ];
  /* train(): SGD on loss w², gradient 2w + noise, noise ~ U(−4, 4) from a fixed Park–Miller stream;
   * the mean loss after every step over 400 runs */
  var LS_MEAN = (function () {
    var seed = 42, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var M = LS_SCHED.map(function () { return range(LS_T + 1).map(function () { return 0; }); });
    for (var r = 0; r < LS_RUNS; r++) {
      var noise = range(LS_T).map(function () { return 8 * rnd() - 4; });
      LS_SCHED.forEach(function (lr, k) {
        var w = 3;
        M[k][0] += w * w / LS_RUNS;
        for (var t = 0; t < LS_T; t++) { w -= lr(t) * (2 * w + noise[t]); M[k][t + 1] += w * w / LS_RUNS; }
      });
    }
    return M;
  })();
  var LS_FIN = LS_MEAN.map(function (m) { return m[LS_T]; });
  var LS_FLOOR = sum(LS_MEAN[0].slice(50)) / (LS_T - 49);
  check(num(LS_FIN[0], 3) === '0.146' && num(LS_FIN[1], 3) === '0.022' && num(LS_FIN[2], 3) === '0.029' &&
    num(LS_FLOOR, 2) === '0.15' && num(LS_SCHED[1](75), 4) === '0.0125' && num(LS_SCHED[2](0), 2) === '0.01' &&
    num(LS_SCHED[2](55), 3) === '0.050' && num(LS_SCHED[2](99), 4) === '0.0000', 'lr schedule data');
  var lx = function (t) { return 50 + 3.2 * t; };
  var ly = function (v) { return 200 - 1200 * v; };
  var gx = function (t) { return 440 + 3.3 * t; };
  var gy = function (v) { return 320 - 80 * (Math.log(v) / Math.LN10 + 2); };
  var lrPath = function (k, t0, t1) {
    var pts = [];
    for (var t = t0; t <= t1; t++) pts.push([lx(t), ly(t < LS_T ? LS_SCHED[k](t) : k === 2 ? 0 : LS_SCHED[k](LS_T - 1))]);
    return poly(pts);
  };
  var lossPath = function (k) { return poly(LS_MEAN[k].map(function (v, t) { return [gx(t), gy(v)]; })); };
  var LS_TONE = ['red', 'blue', 'green'];
  var LS_ROWS = ['constant · lr 0.1', 'step decay · halve every 25', 'warmup 10 + cosine'];

  S.push({
    level: 'mid', id: 'lr-schedules', title: 'Learning-Rate Schedules', pillar: 'Training', file: 'lr_schedule.py',
    tag: 'Change the learning rate during training: large steps early to make progress, small steps late to settle into the minimum.',
    code: [
      'import math',
      '',
      'base, total, warm = 0.1, 100, 10',
      '',
      'def constant(t):',
      '    return base',
      '',
      'def step_decay(t):       # halve every 25',
      '    return base * 0.5 ** (t // 25)',
      '',
      'def warmup_cosine(t):',
      '    if t < warm:           # ramp up',
      '        return base * (t + 1) / warm',
      '    q = (t - warm) / (total - warm)',
      '    c = math.cos(math.pi * q)',
      '    return base * 0.5 * (1 + c)',
      '',
      '# noisy loss w**2: grad = 2w + noise',
      'def train(sched, noise, w=3.0):',
      '    for t in range(total):',
      '        g = 2 * w + noise[t]',
      '        w -= sched(t) * g',
      '    return w * w',
      '',
      '# mean over 400 runs, noise ~ U(-4, 4)'
    ].join('\n'),
    html: svg(
      '<path class="dnn-m-axis" d="M 50 202 L 50 62 M 46 200 L 374 200"/>' +
      '<path class="dnn-m-grid" d="M 50 ' + ly(0.05) + ' L 370 ' + ly(0.05) + ' M 50 ' + ly(0.1) + ' L 370 ' + ly(0.1) + '"/>' +
      '<path class="dnn-m-axis" d="M 440 322 L 440 70 M 436 320 L 774 320"/>' +
      '<path class="dnn-m-grid" d="' + [-1, 0, 1].map(function (p) { var y = gy(Math.pow(10, p)); return 'M 440 ' + y + ' L 770 ' + y; }).join(' ') + '"/>' +
      wire(L('r0'), lrPath(0, 0, LS_T), { cls: 'dnn-m-curve red', marker: 'none' }) +
      wire(L('r1'), lrPath(1, 0, LS_T), { cls: 'dnn-m-curve blue', marker: 'none' }) +
      wire(L('r2a'), lrPath(2, 0, LS_WARM), { cls: 'dnn-m-curve green', marker: 'none' }) +
      wire(L('r2b'), lrPath(2, LS_WARM, LS_T), { cls: 'dnn-m-curve green', marker: 'none' }) +
      range(3).map(function (k) { return wire(L('g' + k), lossPath(k), { cls: 'dnn-m-curve dnn-m-slow ' + LS_TONE[k], marker: 'none' }); }).join('') +
      line(L('floor'), 440, gy(LS_FLOOR), 770, gy(LS_FLOOR), 'dnn-m-vline dnn-m-dash red dnn-m-off')
    ) +
      I(L('lt'), 56, 40, 'learning rate per step', { cls: 'label' }) +
      I(L('gt'), 446, 48, 'mean loss (log scale)', { cls: 'label' }) +
      [0, 0.05, 0.1].map(function (v, k) { return I(L('ly' + k), 6, ly(v) - 7, num(v, 2), { w: 38, cls: 'dnn-m-tick dnn-m-right' }); }).join('') +
      [0, 25, 50, 75, 100].map(function (t) { return I(L('lx' + t), lx(t) - 14, 206, String(t), { w: 28, cls: 'dnn-m-tick' }); }).join('') +
      [[1, '10'], [0, '1'], [-1, '0.1'], [-2, '0.01']].map(function (p, k) { return I(L('gy' + k), 396, gy(Math.pow(10, p[0])) - 7, p[1], { w: 38, cls: 'dnn-m-tick dnn-m-right' }); }).join('') +
      [0, 50, 100].map(function (t) { return I(L('gx' + t), gx(t) - 14, 326, String(t), { w: 28, cls: 'dnn-m-tick' }); }).join('') +
      I(L('gxl'), gx(100) - 80, 344, 'step', { w: 80, cls: 'dnn-m-tick dnn-m-right' }) +
      I(L('fl'), 600, gy(LS_FLOOR) - 22, 'noise floor ≈ ' + num(LS_FLOOR, 2), { w: 170, cls: 'dnn-m-val red dnn-m-right hidden' }) +
      I(L('wl'), 74, 150, 'warmup', { w: 60, cls: 'dnn-m-val green hidden' }) +
      I(L('tab'), 30, 238, '<div class="hd">mean loss after 100 steps · 400 runs</div>' +
        range(3).map(function (k) {
          return '<div class="field ' + LS_TONE[k] + ' hidden" id="' + L('f' + k) + '"><i>' + LS_ROWS[k] + '</i><b id="' + L('fv' + k) + '">–</b></div>';
        }).join(''), { w: 360, cls: 'card gray hidden' }) +
      moral(L('moral'), 'Big steps to travel, small steps to settle: decay the learning rate'),
    steps: [
      { line: [2, 4, 5], say: 'So far the learning rate was one fixed number. Here it is <b>0.1</b> for all 100 steps.', run: function (a) {
        a.draw(L('r0')); a.show(L('tab f0'));
      }, wait: 2600 },
      { line: [17, 18, 19, 20, 21, 22], say: 'Train on a noisy loss. The loss falls fast, then jitters at a <b>noise floor</b> near ' + num(LS_FLOOR, 2) +
        ': every step is still big enough to kick w away from the minimum.', run: function (a) {
        a.draw(L('g0')); a.rm(L('floor'), 'dnn-m-off'); a.show(L('fl'));
        a.later(900, function () { a.set(L('fv0'), num(LS_FIN[0], 3)); });
      }, wait: 3400 },
      { line: [7, 8], say: '<b>Step decay</b> halves the rate every 25 steps: 0.1 → 0.05 → 0.025 → ' + num(LS_SCHED[1](75), 4) + '.', run: function (a) {
        a.text(L('fv0'), num(LS_FIN[0], 3));
        a.draw(L('r1')); a.show(L('f1'));
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21, 22], say: 'Each drop lowers the noise floor, so the loss steps down. It ends at <b>' + num(LS_FIN[1], 3) + '</b>.', run: function (a) {
        a.draw(L('g1'));
        a.later(900, function () { a.set(L('fv1'), num(LS_FIN[1], 3)); });
      }, wait: 3000 },
      { line: [10, 11, 12], say: '<b>Warmup</b> starts small and ramps up: 0.01, 0.02 … 0.1 over the first 10 steps. Big models and Adam are unstable with large early steps.', run: function (a) {
        a.text(L('fv1'), num(LS_FIN[1], 3));
        a.draw(L('r2a')); a.show(L('wl f2'));
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'Then <b>cosine decay</b> glides smoothly from 0.1 down to 0: half-way it is ' + num(LS_SCHED[2](55), 2) + ', and almost 0 at the last step.', run: function (a) {
        a.draw(L('r2a r2b'));
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'Warmup makes it slower at first, but the loss keeps falling as the steps shrink. It ends at <b>' + num(LS_FIN[2], 3) + '</b>.', run: function (a) {
        a.draw(L('g2'));
        a.later(900, function () { a.set(L('fv2'), num(LS_FIN[2], 3)); });
      }, wait: 3000 },
      { line: 24, say: 'Both decays end about <b>5×</b> lower than the constant rate. On this simple loss warmup brings no gain; it pays off in deep networks.', run: function (a) {
        range(3).forEach(function (k) { a.text(L('fv' + k), num(LS_FIN[k], 3)); });
        a.add(L('f1 f2'), 'dnn-m-hit'); a.add(L('tab'), 'glow');
      }, wait: 3400 },
      { say: 'In practice: warmup plus cosine (or step) decay, with the schedule updated every batch.', run: function (a) {
        a.rm(L('tab'), 'glow');
        a.show(L('moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Embedding layers ======================= */
  var M = K('em-');
  var EM_V = ['cat', 'dog', 'car', 'bus', 'red', 'blue'];
  var EM_G = [0, 0, 1, 1, 2, 2];                     /* which words appear together */
  var EM_E0 = [[0.3, -0.2], [-0.1, 0.4], [0.2, 0.3], [-0.3, -0.1], [0.1, -0.4], [-0.2, 0.1]];
  var EM_LR = 0.5, EM_STEPS = 20;
  var sigm = function (z) { return 1 / (1 + Math.exp(-z)); };
  var edot = function (a, b) { return a[0] * b[0] + a[1] * b[1]; };
  var ecos = function (a, b) { return edot(a, b) / Math.sqrt(edot(a, a) * edot(b, b)); };
  var EM_PAIRS = [];
  range(6).forEach(function (i) { range(6).forEach(function (j) { if (j > i) EM_PAIRS.push([i, j, EM_G[i] === EM_G[j] ? 1 : 0]); }); });
  /* step(): summed gradient of binary cross-entropy on sigmoid(E[i]·E[j]) */
  var emStep = function (E, pairs) {
    var d = E.map(function () { return [0, 0]; });
    pairs.forEach(function (q) {
      var i = q[0], j = q[1], e = sigm(edot(E[i], E[j])) - q[2];
      d[i][0] += e * E[j][0]; d[i][1] += e * E[j][1];
      d[j][0] += e * E[i][0]; d[j][1] += e * E[i][1];
    });
    return { E: E.map(function (r, k) { return [r[0] - EM_LR * d[k][0], r[1] - EM_LR * d[k][1]]; }), d: d };
  };
  var emLoss = function (E) {
    return sum(EM_PAIRS.map(function (q) { var p = sigm(edot(E[q[0]], E[q[1]])); return q[2] ? -Math.log(p) : -Math.log(1 - p); })) / EM_PAIRS.length;
  };
  var EM_ONE = emStep(EM_E0, [[1, 3, 0]]);           /* one pair: dog, bus, not together */
  var EM_P13 = sigm(edot(EM_E0[1], EM_E0[3]));
  var EM_E = EM_E0;
  for (var emk = 0; emk < EM_STEPS; emk++) EM_E = emStep(EM_E, EM_PAIRS).E;
  var EM_L0 = emLoss(EM_E0), EM_L1 = emLoss(EM_E);
  check(EM_PAIRS.length === 15 && num(EM_P13) === '0.50' && num(EM_ONE.d[1][0], 3) === '−0.149' && num(EM_ONE.d[1][1], 3) === '−0.050' &&
    num(EM_ONE.d[3][0], 3) === '−0.050' && num(EM_ONE.d[3][1], 3) === '0.199' && EM_ONE.d[0][0] === 0 && EM_ONE.d[5][1] === 0 &&
    num(EM_L0, 3) === '0.699' && num(EM_L1, 3) === '0.007' &&
    num(ecos(EM_E0[0], EM_E0[1])) === '−0.74' && num(ecos(EM_E[0], EM_E[1])) === '1.00' &&
    num(ecos(EM_E0[0], EM_E0[2])) === '0.00' && num(ecos(EM_E[0], EM_E[2])) === '−0.51', 'embedding data');
  var EM_TONE = ['amber', 'blue', 'purple'];
  var EM_C = [600, 236], EM_R = 105;
  var emAng = function (v) { return Math.atan2(v[1], v[0]); };
  var emAt = function (th, r) { return [EM_C[0] + r * Math.cos(th), EM_C[1] - r * Math.sin(th)]; };
  var emRay = function (v) { var p = emAt(emAng(v), EM_R); return 'M ' + EM_C[0] + ' ' + EM_C[1] + ' L ' + f1(p[0]) + ' ' + f1(p[1]); };
  var emPlace = function (a, E) {
    range(6).forEach(function (i) {
      var th = emAng(E[i]), p = emAt(th, EM_R), off = (i % 2 ? 1 : -1) * 0.16, q = emAt(th + off, EM_R + 30);
      a.move(M('p' + i), f1(p[0] - 7), f1(p[1] - 7));
      a.move(M('w' + i), f1(q[0] - 24), f1(q[1] - 10));
      a.css(M('ray' + i), 'd', 'path("' + emRay(E[i]) + '")');
    });
  };
  var emTable = function (a, E) {
    range(6).forEach(function (i) { a.text(M('a' + i), num(E[i][0])); a.text(M('b' + i), num(E[i][1])); });
  };
  var emGrad = function (a, show) {
    range(6).forEach(function (i) {
      a.text(M('g' + i), !show ? '·' : (i === 1 || i === 3) ? '[' + num(EM_ONE.d[i][0]) + ', ' + num(EM_ONE.d[i][1]) + ']' : '0');
    });
  };
  var emSel = function (a, rows, cls) { a.rm(M(range(6).map(function (i) { return 'r' + i; })), cls); if (rows.length) a.add(M(rows.map(function (i) { return 'r' + i; })), cls); };
  var emPathInit = range(6).map(function (i) { return emRay(EM_E0[i]); });
  var emLook = function (i) { return '[' + num(EM_E0[i][0]) + ', ' + num(EM_E0[i][1]) + ']'; };

  S.push({
    level: 'mid', id: 'embedding-layers', title: 'Embedding Layers', pillar: 'Layers', file: 'embedding.py',
    tag: 'An embedding layer is a learnable table: each word ID picks one row, and training moves rows of related words close together.',
    code: [
      'import numpy as np',
      '',
      'vocab = ["cat", "dog", "car",',
      '         "bus", "red", "blue"]',
      'ids = {w: i for i, w in enumerate(vocab)}',
      'E = E0.copy()          # (6, 2) learnable',
      '',
      'x = E[[ids["dog"], ids["bus"]]]  # lookup',
      'one_hot = np.eye(6)[[1, 3]]      # (2, 6)',
      'assert np.allclose(one_hot @ E, x)',
      '',
      '# pairs seen together -> 1, else 0',
      'def step(E, pairs, lr=0.5):',
      '    dE = np.zeros_like(E)',
      '    for i, j, y in pairs:',
      '        p = sigmoid(E[i] @ E[j])',
      '        dE[i] += (p - y) * E[j]',
      '        dE[j] += (p - y) * E[i]',
      '    return E - lr * dE',
      '',
      'step(E, [(1, 3, 0)])  # rows 1, 3 only',
      'for _ in range(20):',
      '    E = step(E, all_15_pairs)',
      '# PyTorch: nn.Embedding(6, 2)'
    ].join('\n'),
    html: svg(
      '<circle id="' + M('circ') + '" class="dnn-m-circ dnn-m-off" cx="' + EM_C[0] + '" cy="' + EM_C[1] + '" r="' + EM_R + '"/>' +
      '<path id="' + M('axes') + '" class="dnn-m-grid dnn-m-off" d="M ' + (EM_C[0] - EM_R - 8) + ' ' + EM_C[1] + ' L ' + (EM_C[0] + EM_R + 8) + ' ' + EM_C[1] +
        ' M ' + EM_C[0] + ' ' + (EM_C[1] - EM_R - 8) + ' L ' + EM_C[0] + ' ' + (EM_C[1] + EM_R + 8) + '"/>' +
      range(6).map(function (i) {
        return '<path id="' + M('ray' + i) + '" class="dnn-m-ray ' + EM_TONE[EM_G[i]] + ' dnn-m-off" d="' + emPathInit[i] + '" style=\'d: path("' + emPathInit[i] + '")\'/>';
      }).join('')
    ) +
      EM_V.map(function (w, i) {
        return I(M('v' + i), 30 + i * 61, 40, '<b>' + i + '</b> ' + w, { w: 56, cls: 'chip ' + EM_TONE[EM_G[i]] + ' dnn-m-chip hidden' });
      }).join('') +
      I(M('tab'), 30, 86, '<div class="hd">embedding table E · 6 words × 2 numbers</div>' +
        '<div class="dnn-m-er dnn-m-th"><span>id</span><span>word</span><span>e₀</span><span>e₁</span><span>gradient</span></div>' +
        range(6).map(function (i) {
          return '<div class="dnn-m-er" id="' + M('r' + i) + '"><span>' + i + '</span><span>' + EM_V[i] + '</span><b id="' + M('a' + i) + '">' + num(EM_E0[i][0]) +
            '</b><b id="' + M('b' + i) + '">' + num(EM_E0[i][1]) + '</b><b class="dnn-m-gr" id="' + M('g' + i) + '">·</b></div>';
        }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I(M('oh'), 420, 40, '<div class="hd">one-hot for “dog”</div><div class="dnn-m-oh">' +
        range(6).map(function (i) { return '<i class="' + (i === 1 ? 'dnn-m-one' : '') + '">' + (i === 1 ? 1 : 0) + '<small>' + i + '</small></i>'; }).join('') +
        '</div>', { w: 365, cls: 'card blue hidden' }) +
      I(M('lk'), 420, 150, '<div class="hd">lookup: one_hot @ E = E[ids]</div>' +
        '<div class="dnn-m-mono">dog → row 1 → ' + emLook(1) + '</div>' +
        '<div class="dnn-m-mono">bus → row 3 → ' + emLook(3) + '</div>', { w: 365, cls: 'card green hidden' }) +
      I(M('rl'), 420, 40, '<span class="region-l">direction of each row</span>', { w: 365, h: 345, cls: 'region hidden' }) +
      range(6).map(function (i) {
        var th = emAng(EM_E0[i]), p = emAt(th, EM_R), q = emAt(th + (i % 2 ? 1 : -1) * 0.16, EM_R + 30);
        return I(M('p' + i), f1(p[0] - 7), f1(p[1] - 7), '', { w: 14, h: 14, cls: 'dnn-m-dot ' + EM_TONE[EM_G[i]] + ' hidden' }) +
          I(M('w' + i), f1(q[0] - 24), f1(q[1] - 10), EM_V[i], { w: 48, cls: 'dnn-m-wl ' + EM_TONE[EM_G[i]] + ' hidden' });
      }).join('') +
      I(M('cs'), 428, 70, '<div class="field"><i>cos(cat, dog)</i><b id="' + M('cs0') + '">' + num(ecos(EM_E0[0], EM_E0[1])) + '</b></div>', { w: 174, cls: 'dnn-m-mini amber hidden' }) +
      I(M('cs1w'), 606, 70, '<div class="field"><i>cos(cat, car)</i><b id="' + M('cs1') + '">' + num(ecos(EM_E0[0], EM_E0[2])) + '</b></div>', { w: 174, cls: 'dnn-m-mini blue hidden' }) +
      I(M('par'), 30, 326, '<div class="hd">real size</div><div class="dnn-m-mono">50,000 words × 300 numbers</div><div class="dnn-m-mono">= <b>15,000,000</b> weights</div>',
        { w: 360, cls: 'card purple hidden' }) +
      moral(M('moral'), 'An embedding is a learned lookup table: related words end up pointing the same way'),
    steps: [
      { line: [2, 3, 4], say: 'A network needs numbers, not words. First give each word in the vocabulary an <b>ID</b>: cat = 0 … blue = 5.', run: function (a) {
        a.show(M(range(6).map(function (i) { return 'v' + i; })));
      }, wait: 2600 },
      { line: 8, say: 'A <b>one-hot</b> vector is all zeros except a 1 at the ID. It is long, mostly empty, and says nothing about meaning.', run: function (a) {
        a.show(M('oh'));
      }, wait: 2800 },
      { line: 5, say: 'An <b>embedding layer</b> is a table E with one learnable row per word. Here each row has 2 numbers, starting small and random.', run: function (a) {
        a.show(M('tab')); emTable(a, EM_E0); emGrad(a, false);
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'The input “dog bus” is IDs [1, 3]. The layer just <b>picks rows 1 and 3</b> — the same result as one_hot @ E, without multiplying by zeros.', run: function (a) {
        emSel(a, [1, 3], 'dnn-m-pick'); a.show(M('lk'));
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16, 17, 18, 20], say: 'One training pair: dog and bus do not appear together (y = 0), and p = σ(dog · bus) = ' + num(EM_P13) +
        '. Only <b>rows 1 and 3</b> get a gradient; the other rows stay as they are.', run: function (a) {
        emSel(a, [1, 3], 'dnn-m-pick'); emGrad(a, true);
      }, wait: 3400 },
      { line: 5, say: 'Draw each row as a direction. At the start they point anywhere: cos(cat, dog) = ' + num(ecos(EM_E0[0], EM_E0[1])) + '.', run: function (a) {
        emSel(a, [], 'dnn-m-pick'); emGrad(a, false);
        a.hide(M('oh lk')); a.show(M('rl cs cs1w'));
        a.rm(M('circ axes'), 'dnn-m-off');
        emPlace(a, EM_E0);
        a.rm(M(range(6).map(function (i) { return 'ray' + i; })), 'dnn-m-off');
        a.show(M(range(6).map(function (i) { return 'p' + i; }).concat(range(6).map(function (i) { return 'w' + i; }))));
      }, wait: 3000 },
      { line: [21, 22], say: 'Train 20 steps on all 15 pairs. Words that appear together line up: cos(cat, dog) = <b>' + num(ecos(EM_E[0], EM_E[1])) +
        '</b>, and the loss falls ' + num(EM_L0, 3) + ' → ' + num(EM_L1, 3) + '.', run: function (a) {
        emPlace(a, EM_E); emTable(a, EM_E);
        a.set(M('cs0'), num(ecos(EM_E[0], EM_E[1]))); a.set(M('cs1'), num(ecos(EM_E[0], EM_E[2])));
      }, wait: 3400 },
      { line: 23, say: 'Real embeddings are much bigger. 50,000 words × 300 numbers = <b>15 million</b> weights, often the largest layer of the model.', run: function (a) {
        a.show(M('par'));
      }, wait: 3000 },
      { say: 'The same idea gives vectors for products, users or tokens in an LLM.', run: function (a) {
        a.hide(M('par')); a.show(M('moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dropout-regularization': {
      facts: [
        ['Drop rate p', 'Usually 0.1–0.5. Around 0.5 for large fully-connected layers, 0.1 for transformers'],
        ['Inverted dropout', 'Kept units are scaled by <code>1 / (1 − p)</code> during training, so nothing changes at test time'],
        ['Sub-networks', 'A layer of n units has 2ⁿ possible masks; dropout trains a huge shared ensemble'],
        ['Origin', 'Introduced by Hinton, Srivastava et al. (2012–2014)']
      ],
      pitfalls: [
        'Forgetting <code>model.eval()</code> before validation or inference: predictions stay random and accuracy looks worse.',
        'Using dropout on a small model that already underfits: it only makes training harder.',
        'Scaling twice (both at training and at test time) when writing dropout by hand.'
      ],
      uses: [
        'Fully-connected layers of image classifiers and tabular models.',
        'Transformers: dropout on attention weights and after each sub-layer, often with p = 0.1.',
        'Monte Carlo dropout: keep dropout on at test time and run many passes to estimate uncertainty.'
      ],
      interview: [
        { q: 'Why scale the kept units by 1/(1 − p)?', a: 'So the expected value of each unit is the same in training and testing. Then the test-time network needs no change: it simply uses all units.' },
        { q: 'Why does dropout reduce overfitting?', a: 'A unit cannot rely on specific partners because they may be missing, so it must learn features that work on their own. The result behaves like an average of many thinned networks.' },
        { q: 'How do dropout and batch normalization interact?', a: 'Dropout changes the variance of activations between training and testing, which can disturb BatchNorm statistics. A common fix is to place dropout after the last BatchNorm layer, or to use less dropout.' }
      ]
    },

    'overfitting-curves': {
      facts: [
        ['Underfitting', 'Train and validation loss both high and close: the model is too simple or not trained enough'],
        ['Overfitting', 'Train loss keeps falling while validation loss rises: the gap grows'],
        ['Patience', 'How many epochs without improvement early stopping waits for; 3–10 is typical'],
        ['min_delta', 'The smallest drop that counts as an improvement, so tiny noise does not reset the counter']
      ],
      pitfalls: [
        'Tuning many settings on the validation set until it is overfit too — keep a separate test set for the final score.',
        'Forgetting to restore the best checkpoint: the model then ends at the stopping epoch, which is already worse.',
        'A patience that is too small stops training on a noisy blip; one that is too large wastes compute.'
      ],
      uses: [
        'Every training run: log both curves (TensorBoard, a CSV, or a simple plot) and read them before changing anything.',
        'Keras <code>EarlyStopping(patience=…, restore_best_weights=True)</code> and similar callbacks in other libraries.',
        'Choosing model size: if the gap is large, add data or regularization; if both losses are high, grow the model.'
      ],
      interview: [
        { q: 'How do you tell underfitting from overfitting with learning curves?', a: 'Underfitting: both losses high and close together. Overfitting: training loss low and still falling, validation loss higher and rising, so the gap grows.' },
        { q: 'What does early stopping do, and why restore the best weights?', a: 'It stops training when validation loss has not improved for a set number of epochs. The last epochs were already worse, so you reload the checkpoint from the best epoch.' },
        { q: 'Name four ways to reduce overfitting.', a: 'More or augmented data, a smaller model, regularization such as dropout or weight decay, and early stopping.' }
      ]
    },

    'lr-schedules': {
      facts: [
        ['Step decay', 'Multiply the rate by a factor (e.g. 0.1 or 0.5) at fixed epochs'],
        ['Cosine decay', '<code>lr = base · ½(1 + cos(π·t / T))</code>: smooth from base to 0'],
        ['Warmup', 'Linear ramp over the first ~1–5% of steps; standard for transformers and large batches'],
        ['One-cycle', 'Ramp up then down in one cycle; often trains fast with a high peak rate']
      ],
      pitfalls: [
        'Calling <code>scheduler.step()</code> once per epoch when the schedule was written in steps (or the other way round).',
        'Forgetting that the schedule length must match the real number of training steps.',
        'Changing the batch size without adjusting the base learning rate and warmup.'
      ],
      uses: [
        'Transformer and LLM training: linear warmup followed by cosine decay.',
        'Image classifiers: step decay at fixed epochs, or cosine decay.',
        'Fine-tuning: a small base rate with short warmup and linear decay.'
      ],
      interview: [
        { q: 'Why decay the learning rate?', a: 'Gradients from mini-batches are noisy. A big rate makes fast progress but keeps jumping around the minimum. A smaller rate later reduces that noise so the weights can settle.' },
        { q: 'Why use warmup?', a: 'At the start the weights are random and optimizer statistics (such as Adam’s second moment) are not yet reliable. Large steps then can blow up training. A short ramp avoids that.' },
        { q: 'Step decay or cosine?', a: 'Both work. Cosine has fewer settings (only the total length) and no sudden jumps; step decay is simple and common in older vision papers.' }
      ]
    },

    'embedding-layers': {
      facts: [
        ['What it is', 'A matrix of shape (vocabulary size, dimension); input IDs select rows'],
        ['Same as', '<code>one_hot(ids) @ E</code>, but without multiplying by zeros'],
        ['Sparse gradient', 'Only rows of the IDs in the batch get a gradient'],
        ['Typical size', '64–1,024 numbers per item; LLMs use 2,048–12,288']
      ],
      pitfalls: [
        'Out-of-vocabulary IDs: reserve an “unknown” row, or use subword tokens.',
        'Very rare words get few updates, so their rows stay close to random.',
        'Comparing embeddings from two different models: their spaces are not aligned.'
      ],
      uses: [
        'Word and token embeddings as the first layer of NLP models and LLMs.',
        'Recommender systems: one row per user and per product, scored by dot product.',
        'Categorical features in tabular models, such as store ID or country.'
      ],
      interview: [
        { q: 'How is an embedding layer different from a linear layer?', a: 'Mathematically it is a linear layer applied to a one-hot vector. In practice it is a table lookup, which is much faster and uses a sparse gradient.' },
        { q: 'Why do similar words end up with similar vectors?', a: 'Training makes vectors that should score high together (such as words seen in the same context) point in similar directions, because that lowers the loss.' },
        { q: 'How do you choose the embedding size?', a: 'Large enough to separate the items, small enough to train well with the data you have. A common rule is to start with 50–300 and tune on validation data.' }
      ]
    }
  });
})();
