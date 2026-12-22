/* LLM track — advanced lessons B: RLHF & DPO, Quantization, Speculative Decoding (CSS: advanced-b.css, ab-*)
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, and every step sets its end state
 * explicitly, so fast-forward (a.instant) lands on the same picture as live playback. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  /* signed numbers with a real minus sign; sp() also shows a plus sign */
  var sg = function (v, d) { return (v < -1e-12 ? '−' : '') + Math.abs(v).toFixed(d); };
  var sp = function (v, d) { return (v > 1e-12 ? '+' : '') + sg(v, d); };
  var sigmoid = function (x) { return 1 / (1 + Math.exp(-x)); };

  var S = [];

  /* ======================= 1. RLHF & DPO ======================= */
  var RD = (function () {
    var beta = 0.1, rw = 1.8, rl = -0.6;
    var steps = [0, 50, 100, 150, 200];
    var lw = [-12.0, -11.0, -10.0, -9.0, -8.5];      /* log π(chosen) during DPO training */
    var ll = [-11.0, -12.0, -14.0, -17.0, -21.0];    /* log π(rejected) */
    var rows = steps.map(function (s, k) {
      var dw = lw[k] - lw[0], dl = ll[k] - ll[0], m = dw - dl, p = sigmoid(beta * m);
      return { step: s, dw: dw, dl: dl, m: m, p: p, loss: -Math.log(p) };
    });
    var pWin = sigmoid(rw - rl);
    var ppo = [-10.5, -12.5];                          /* policy log-probs after PPO updates */
    var kl = ppo[0] - lw[0];
    return {
      beta: beta, rw: rw, rl: rl, gap: rw - rl, pWin: pWin, rmLoss: -Math.log(pWin),
      ref: [lw[0], ll[0]], ppo: ppo, kl: kl, shaped: rw - beta * kl,
      rows: rows, last: rows[rows.length - 1], mMax: 15
    };
  })();
  if (Math.abs(RD.last.m - 13.5) > 1e-9 || RD.rows[0].m !== 0) throw new Error('rlhf-dpo: arithmetic');

  var rdRow = function (a, k) {
    var r = RD.rows[k];
    a.show('rd-r' + k);
    a.css('rd-r' + k + 'b', 'width', (100 * r.m / RD.mMax).toFixed(1) + '%');
  };
  var rdEq = function (a, k) {
    var r = RD.rows[k];
    a.set('rd-e1', 'σ(' + RD.beta + ' × ' + r.m.toFixed(1) + ') = ' + r.p.toFixed(2));
    a.set('rd-e2', '−log ' + r.p.toFixed(2) + ' = ' + r.loss.toFixed(2));
  };

  S.push({
    level: 'adv', id: 'rlhf-dpo', title: 'RLHF & DPO', pillar: 'Alignment', file: 'align.py',
    tag: 'Teach a model which of two answers people <b>prefer</b>: RLHF learns a reward model first, DPO learns straight from the pairs.',
    code: [
      'import torch.nn.functional as F',
      '',
      '# preference data: (prompt, chosen, rejected)',
      'pairs = [("Why is the sky blue?",',
      '          "Air scatters blue light more than red.",',
      '          "It reflects the color of the ocean.")]',
      '',
      '# RLHF step 1: train a reward model on the pairs',
      'def rm_loss(rm, x, y_w, y_l):',
      '    r_w, r_l = rm(x, y_w), rm(x, y_l)    # 1.8, -0.6',
      '    return -F.logsigmoid(r_w - r_l)      # 0.09',
      '',
      '# RLHF step 2: PPO maximizes reward, stays near ref',
      'def ppo_reward(x, y, beta=0.1):',
      '    kl = logp(policy, x, y) - logp(ref, x, y)',
      '    return rm(x, y) - beta * kl         # 1.8 - 0.15',
      '',
      '# DPO: no reward model, no PPO, just one loss',
      'def dpo_loss(x, y_w, y_l, beta=0.1):',
      '    dw = logp(policy, x, y_w) - logp(ref, x, y_w)',
      '    dl = logp(policy, x, y_l) - logp(ref, x, y_l)',
      '    margin = dw - dl                    # 13.5 at step 200',
      '    return -F.logsigmoid(beta * margin) # 0.23',
      '',
      'for step in range(201):',
      '    loss = dpo_loss(*pairs[0])',
      '    loss.backward()',
      '    opt.step(); opt.zero_grad()'
    ].join('\n'),
    html: svg(LL.wire('rd-w1', 'M 132 203 L 147 203') + LL.wire('rd-w2', 'M 261 203 L 276 203')) +
      I('rd-p', 20, 18, '<b>prompt</b><span>Why is the sky blue?</span>', { w: 370, h: 40, cls: 'ab-ans gray hidden' }) +
      I('rd-w', 20, 66, '<b>chosen ✓</b><span>Air scatters blue light more than red.</span>', { w: 370, h: 48, cls: 'ab-ans green hidden' }) +
      I('rd-l', 20, 122, '<b>rejected ✗</b><span>It reflects the color of the ocean.</span>', { w: 370, h: 48, cls: 'ab-ans red hidden' }) +
      I('rd-s1', 20, 180, '<b>SFT model</b><small>starting point</small>', { w: 112, h: 46, cls: 'ab-stg gray hidden' }) +
      I('rd-s2', 149, 180, '<b>reward model</b><small>learns r(x, y)</small>', { w: 112, h: 46, cls: 'ab-stg amber hidden' }) +
      I('rd-s3', 278, 180, '<b>PPO policy</b><small>maximizes r</small>', { w: 112, h: 46, cls: 'ab-stg blue hidden' }) +
      I('rd-dpo', 20, 236, '<b>DPO</b><span>pairs → policy, one simple loss</span>', { w: 370, h: 38, cls: 'ab-ans purple hidden' }) +
      I('rd-eq', 20, 282, '<div class="hd">DPO loss · β = ' + RD.beta + '</div>' +
        '<div class="field"><i>P(chosen wins)</i><b id="rd-e1">–</b></div>' +
        '<div class="field"><i>loss</i><b id="rd-e2">–</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I('rd-rm', 410, 44, '<div class="hd">reward model r(x, y)</div>' +
        '<div class="field"><i>r(x, chosen)</i><b id="rd-m1">–</b></div>' +
        '<div class="field"><i>r(x, rejected)</i><b id="rd-m2">–</b></div>' +
        '<div class="field"><i>P(chosen wins) = σ(r<sub>w</sub> − r<sub>l</sub>)</i><b id="rd-m3">–</b></div>' +
        '<div class="field"><i>loss = −log P</i><b id="rd-m4">–</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('rd-pol', 410, 232, '<div class="hd">policy π (PPO) vs reference π<sub>ref</sub></div>' +
        '<div class="field"><i>log π(chosen)</i><b id="rd-p1">–</b></div>' +
        '<div class="field"><i>log π(rejected)</i><b id="rd-p2">–</b></div>' +
        '<div class="field"><i>r − β·KL (chosen)</i><b id="rd-p3">–</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I('rd-tb', 410, 44, '<div class="hd">DPO training on the pair</div>' +
        '<div class="ab-dr ab-dh"><span>step</span><span>Δ chosen</span><span>Δ rejected</span><span>margin m</span><span>loss</span></div>' +
        RD.rows.map(function (r, k) {
          return '<div class="ab-dr hidden" id="rd-r' + k + '"><span>' + r.step + '</span><b class="ab-gn">' + sp(r.dw, 1) + '</b>' +
            '<b class="ab-rd">' + sp(r.dl, 1) + '</b><span class="ab-mb"><span class="ab-bar"><i id="rd-r' + k + 'b"></i></span>' +
            '<b>' + r.m.toFixed(1) + '</b></span><b>' + r.loss.toFixed(2) + '</b></div>';
        }).join('') +
        '<div class="ab-note">Δ = log π − log π<sub>ref</sub> · m = Δ chosen − Δ rejected</div>', { w: 370, cls: 'card purple hidden' }) +
      I('rd-ir', 410, 282, '<div class="hd">implicit reward = β · log(π / π<sub>ref</sub>)</div>' +
        '<div class="field"><i>chosen</i><b id="rd-i1">–</b></div>' +
        '<div class="field"><i>rejected</i><b id="rd-i2">–</b></div>', { w: 370, cls: 'card green hidden' }) +
      moral('rd-moral', 400, 'RLHF learns a reward, then optimizes it; DPO learns straight from the pairs'),
    steps: [
      { line: [2, 3, 4, 5], say: 'A <b>preference pair</b>: one prompt, two answers, and a human label saying which answer is better.', run: function (a) {
        a.show('rd-p');
        a.later(300, function () { a.show('rd-w'); });
        a.later(700, function () { a.show('rd-l'); });
      }, wait: 2600 },
      { line: [7, 8, 9], say: 'RLHF step 1: a <b>reward model</b> scores each answer — ' + sg(RD.rw, 1) + ' for the chosen one, ' + sg(RD.rl, 1) + ' for the rejected one.', run: function (a) {
        a.show('rd-s1 rd-s2 rd-rm'); a.draw('rd-w1');
        a.add('rd-s2', 'glow');
        a.send('rd-w', 'rd-rm', 'chosen'); a.send('rd-l', 'rd-rm', 'rejected');
        a.later(700, function () { a.set('rd-m1', sg(RD.rw, 1)); a.set('rd-m2', sg(RD.rl, 1)); });
      }, wait: 2800 },
      { line: 10, say: 'Its loss only cares about the <b>gap</b>: σ(' + RD.gap.toFixed(1) + ') = ' + RD.pWin.toFixed(2) + ', so the loss is just ' + RD.rmLoss.toFixed(2) + '.', run: function (a) {
        a.set('rd-m3', 'σ(' + RD.gap.toFixed(1) + ') = ' + RD.pWin.toFixed(2));
        a.later(400, function () { a.set('rd-m4', RD.rmLoss.toFixed(2)); });
      }, wait: 2600 },
      { line: [12, 13], say: 'RLHF step 2: the <b>policy</b> starts as a copy of the SFT model — and it slightly prefers the wrong answer (' + sg(RD.ref[1], 1) + ' > ' + sg(RD.ref[0], 1) + ').', run: function (a) {
        a.show('rd-s3 rd-pol'); a.draw('rd-w2');
        a.rm('rd-s2', 'glow'); a.add('rd-s3', 'glow');
        a.set('rd-p1', sg(RD.ref[0], 1)); a.set('rd-p2', sg(RD.ref[1], 1));
      }, wait: 3000 },
      { line: [14, 15], say: 'PPO raises the log-prob of high-reward answers, minus a <b>KL penalty</b> that keeps the policy close to π<sub>ref</sub>.', run: function (a) {
        a.send('rd-rm', 'rd-pol', 'reward');
        a.later(700, function () {
          a.set('rd-p1', sg(RD.ref[0], 1) + ' → ' + sg(RD.ppo[0], 1));
          a.set('rd-p2', sg(RD.ref[1], 1) + ' → ' + sg(RD.ppo[1], 1));
          a.set('rd-p3', RD.rw.toFixed(1) + ' − ' + RD.beta + '×' + RD.kl.toFixed(1) + ' = ' + RD.shaped.toFixed(2));
        });
      }, wait: 3200 },
      { line: [17, 18], say: '<b>DPO</b> (Direct Preference Optimization) skips the reward model and PPO: it trains the policy straight from the pairs.', run: function (a) {
        a.rm('rd-s3', 'glow');
        a.hide('rd-rm rd-pol');
        a.add('rd-s2 rd-s3', 'ab-skip');
        a.show('rd-dpo rd-tb');
        a.add('rd-dpo', 'glow');
      }, wait: 2800 },
      { line: [19, 20, 21, 22], say: 'At step 0 the policy equals the reference: both log-ratios are 0, the margin is 0, and the loss is log 2 = ' + RD.rows[0].loss.toFixed(2) + '.', run: function (a) {
        a.rm('rd-dpo', 'glow');
        a.show('rd-eq');
        rdRow(a, 0); rdEq(a, 0);
      }, wait: 2800 },
      { line: [24, 25, 26, 27], say: 'Each update raises log π(chosen) and pushes log π(rejected) down, so the <b>margin grows</b> to ' + RD.last.m.toFixed(1) + ' and the loss falls to ' + RD.last.loss.toFixed(2) + '.', run: function (a) {
        [1, 2, 3, 4].forEach(function (k, n) {
          a.later(n * 650, function () { rdRow(a, k); rdEq(a, k); });
        });
      }, wait: 3600 },
      { line: [19, 20, 21], say: 'β · log(π / π<sub>ref</sub>) acts as an <b>implicit reward</b>: ' + sp(RD.beta * RD.last.dw, 2) + ' for the chosen answer, ' + sp(RD.beta * RD.last.dl, 2) + ' for the rejected one.', run: function (a) {
        a.show('rd-ir');
        a.set('rd-i1', RD.beta + ' × ' + sp(RD.last.dw, 1) + ' = ' + sp(RD.beta * RD.last.dw, 2));
        a.set('rd-i2', RD.beta + ' × ' + sp(RD.last.dl, 1) + ' = ' + sp(RD.beta * RD.last.dl, 2));
      }, wait: 3000 },
      { line: 22, say: 'Same goal as RLHF, but one supervised-style loss and no separate reward model to train.', run: function (a) {
        a.show('rd-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Quantization ======================= */
  var QZ_W = [0.42, -1.27, 0.08, 0.91, -0.35, 1.60, -0.73, 0.19];
  var QZ_N = QZ_W.length;
  var quant = function (bits) {
    var qmax = Math.pow(2, bits - 1) - 1;
    var amax = Math.max.apply(null, QZ_W.map(Math.abs));
    var s = amax / qmax;
    var q = QZ_W.map(function (w) {
      var x = w / s;
      if (Math.abs(Math.abs(x % 1) - 0.5) < 1e-6) throw new Error('quantization: tie in rounding');
      return Math.max(-qmax, Math.min(qmax, Math.round(x)));
    });
    var d = q.map(function (v) { return v * s; });
    var e = QZ_W.map(function (w, k) { return Math.abs(w - d[k]); });
    return { bits: bits, qmax: qmax, amax: amax, s: s, q: q, d: d, e: e, max: Math.max.apply(null, e), mean: sum(e) / QZ_N };
  };
  var Q8 = quant(8), Q4 = quant(4);
  var QZ_AMAX = QZ_W.indexOf(Q8.amax);
  var QZ_ZERO = 2;                                     /* 0.08 collapses to 0 in INT4 */
  if (Q8.q[0] !== 33 || Q4.q[QZ_ZERO] !== 0 || QZ_AMAX !== 5) throw new Error('quantization: arithmetic');
  var QZ_P = 7e9;
  var QZ_MEM = [['FP16', 2], ['INT8', 1], ['INT4', 0.5]].map(function (m) { return { name: m[0], b: m[1], gb: QZ_P * m[1] / 1e9 }; });
  var qzX = function (k) { return 116 + k * 80; };
  var qzRow = function (p, y, vals, tn) {
    return range(QZ_N).map(function (k) {
      return I(p + k, qzX(k), y, vals ? vals[k] : '–', { w: 72, h: 36, cls: 'ab-cell ' + tn + ' hidden' });
    }).join('');
  };
  var qzErrTone = function (e) { return e < 0.01 ? 'green' : e < 0.06 ? 'amber' : 'red'; };
  var qzCodes = function (a, Q) {
    a.set('qz-lqt', 'INT' + Q.bits + ' q');
    range(QZ_N).forEach(function (k) { a.set('qz-q' + k, String(Q.q[k]).replace('-', '−')); });
  };
  var qzBack = function (a, Q) {
    range(QZ_N).forEach(function (k) { a.set('qz-d' + k, sg(Q.d[k], 3)); });
  };
  var qzErr = function (a, Q) {
    range(QZ_N).forEach(function (k) { a.set('qz-e' + k, Q.e[k].toFixed(3)); tone(a, 'qz-e' + k, qzErrTone(Q.e[k])); });
    a.set('qz-c3', Q.max.toFixed(3) + ' · ' + Q.mean.toFixed(3));
  };
  var qzScale = function (a, Q) {
    a.set('qz-c1', Q.amax.toFixed(2) + ' → ±' + Q.qmax);
    a.set('qz-c2', Q.amax.toFixed(2) + ' / ' + Q.qmax + ' = ' + Q.s.toFixed(4));
  };
  var qzMem = function (a, k) {
    a.show('qz-m' + k);
    a.css('qz-m' + k + 'b', 'width', (100 * QZ_MEM[k].gb / QZ_MEM[0].gb).toFixed(1) + '%');
  };

  S.push({
    level: 'adv', id: 'quantization', title: 'Quantization', pillar: 'Efficiency', file: 'quant.py',
    tag: 'Store each weight as a small <b>integer</b> plus one shared <b>scale</b>: 2–4× less memory for a little rounding error.',
    code: [
      'import numpy as np',
      '',
      'w = np.array([0.42, -1.27, 0.08, 0.91,',
      '              -0.35, 1.60, -0.73, 0.19],',
      '             dtype=np.float16)          # 2 bytes each',
      '',
      'def quantize(w, bits):',
      '    qmax = 2 ** (bits - 1) - 1          # 127 or 7',
      '    scale = np.abs(w).max() / qmax      # absmax / qmax',
      '    q = np.round(w / scale)',
      '    q = np.clip(q, -qmax, qmax)',
      '    return q.astype(np.int8), scale',
      '',
      'def dequantize(q, scale):',
      '    return q.astype(np.float32) * scale',
      '',
      'for bits in (8, 4):',
      '    q, s = quantize(w, bits)',
      '    w_hat = dequantize(q, s)',
      '    err = np.abs(w - w_hat)',
      '    print(bits, err.max(), err.mean())',
      '',
      '# memory for a 7B-parameter model',
      'params = 7e9',
      'for name, nbytes in [("fp16", 2), ("int8", 1),',
      '                     ("int4", 0.5)]:  # 2 weights per byte',
      '    print(name, params * nbytes / 1e9, "GB")',
      '',
      '# real libraries: one scale per group of 64-128 weights',
      '# (and keep rare outliers in higher precision)'
    ].join('\n'),
    html: svg() +
      I('qz-lf', 20, 44, 'FP16 w', { w: 88, h: 36, cls: 'ab-rl blue hidden' }) +
      qzRow('qz-f', 44, QZ_W.map(function (w) { return sg(w, 2); }), 'blue') +
      I('qz-lq', 20, 92, '<span id="qz-lqt">INT8 q</span>', { w: 88, h: 36, cls: 'ab-rl purple hidden' }) +
      qzRow('qz-q', 92, null, 'purple') +
      I('qz-ld', 20, 140, 'q × s', { w: 88, h: 36, cls: 'ab-rl gray hidden' }) +
      qzRow('qz-d', 140, null, 'gray') +
      I('qz-le', 20, 188, '|w − q×s|', { w: 88, h: 36, cls: 'ab-rl gray hidden' }) +
      qzRow('qz-e', 188, null, 'gray') +
      I('qz-sc', 20, 238, '<div class="hd">symmetric absmax scale</div>' +
        '<div class="field"><i>largest |w| → qmax</i><b id="qz-c1">–</b></div>' +
        '<div class="field"><i>scale s = absmax / qmax</i><b id="qz-c2">–</b></div>' +
        '<div class="field"><i>error: max · mean</i><b id="qz-c3">–</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I('qz-mem', 410, 238, '<div class="hd">memory for 7B parameters</div>' +
        QZ_MEM.map(function (m, k) {
          return '<div class="ab-mrow hidden" id="qz-m' + k + '"><span>' + m.name + ' · ' + m.b + ' B</span>' +
            '<span class="ab-bar"><i id="qz-m' + k + 'b"></i></span><b>' + m.gb.toFixed(1) + ' GB</b></div>';
        }).join(''), { w: 370, h: 130, cls: 'card blue hidden' }) +
      moral('qz-moral', 402, 'Quantization trades a little precision for 2–4× less memory'),
    steps: [
      { line: [2, 3, 4, 23, 26], say: 'Eight FP16 weights from one layer, 2 bytes each. A 7B model stored this way needs <b>' + QZ_MEM[0].gb.toFixed(1) + ' GB</b>.', run: function (a) {
        a.show('qz-lf qz-mem');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-f' + k); }); });
        qzMem(a, 0);
      }, wait: 2600 },
      { line: [7, 8], say: 'INT8 covers −127 … 127. The scale maps the largest weight, |' + Q8.amax.toFixed(2) + '|, onto 127: s = ' + Q8.s.toFixed(4) + '.', run: function (a) {
        a.add('qz-f' + QZ_AMAX, 'glow');
        a.show('qz-sc');
        qzScale(a, Q8);
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Each weight becomes round(w / s): ' + QZ_W[0].toFixed(2) + ' / ' + Q8.s.toFixed(4) + ' = ' + (QZ_W[0] / Q8.s).toFixed(1) + ' → <b>' + Q8.q[0] + '</b>. Now each weight is 1 byte.', run: function (a) {
        a.rm('qz-f' + QZ_AMAX, 'glow');
        a.show('qz-lq');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-q' + k); }); });
        qzCodes(a, Q8);
      }, wait: 2800 },
      { line: [13, 14, 18], say: 'To use a weight, multiply back: ' + Q8.q[0] + ' × ' + Q8.s.toFixed(4) + ' = ' + Q8.d[0].toFixed(3) + ' — close to ' + QZ_W[0].toFixed(2) + ', but not exact.', run: function (a) {
        a.show('qz-ld');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-d' + k); }); });
        qzBack(a, Q8);
      }, wait: 2800 },
      { line: [19, 20, 24, 26], say: 'The rounding error is at most <b>' + Q8.max.toFixed(3) + '</b> (under half a step), and memory halves to <b>' + QZ_MEM[1].gb.toFixed(1) + ' GB</b>.', run: function (a) {
        a.show('qz-le');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-e' + k); }); });
        qzErr(a, Q8);
        qzMem(a, 1);
      }, wait: 3000 },
      { line: [16, 17, 7, 8], say: 'INT4 has only 15 levels, −7 … 7. The step grows to s = ' + Q4.amax.toFixed(2) + ' / 7 = ' + Q4.s.toFixed(3) + ' — about ' + Math.round(Q4.s / Q8.s) + '× coarser.', run: function (a) {
        qzScale(a, Q4);
        tone(a, 'qz-lq', 'amber'); tone(a, ids('qz-q', QZ_N), 'amber');
        qzCodes(a, Q4);
        range(QZ_N).forEach(function (k) { a.text('qz-d' + k, '–'); a.text('qz-e' + k, '–'); });
        tone(a, ids('qz-e', QZ_N), 'gray');
        a.text('qz-c3', '–');
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'Reconstruction is now rough: the largest error grows to <b>' + Q4.max.toFixed(3) + '</b>, the mean to ' + Q4.mean.toFixed(3) + '.', run: function (a) {
        qzBack(a, Q4);
        a.later(400, function () { qzErr(a, Q4); });
      }, wait: 3000 },
      { line: [24, 25, 26], say: 'Memory: 7B × 0.5 byte = <b>' + QZ_MEM[2].gb.toFixed(1) + ' GB</b> — ' + (QZ_MEM[0].gb / QZ_MEM[2].gb) + '× smaller than FP16, small enough for one consumer GPU.', run: function (a) {
        qzMem(a, 2);
        a.add('qz-m2', 'ab-hi');
      }, wait: 2800 },
      { line: [28, 29], say: 'One large weight (' + Q4.amax.toFixed(2) + ') sets the step for all of them, so ' + QZ_W[QZ_ZERO].toFixed(2) + ' rounds to <b>0</b>. Real libraries use one scale per small group of weights.', run: function (a) {
        a.rm('qz-m2', 'ab-hi');
        a.add(['qz-f' + QZ_AMAX, 'qz-q' + QZ_ZERO, 'qz-f' + QZ_ZERO], 'glow');
      }, wait: 3200 },
      { line: 28, say: 'INT8 is nearly lossless; INT4 needs care (groups, outlier handling), but cuts memory by 4×.', run: function (a) {
        a.rm(['qz-f' + QZ_AMAX, 'qz-q' + QZ_ZERO, 'qz-f' + QZ_ZERO], 'glow');
        a.show('qz-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Speculative Decoding ======================= */
  var SD_K = 4;
  /* d = draft guesses, t = target's greedy choice at each of the k + 1 positions, n = accepted guesses */
  var SD_R = [
    { d: ['mat', 'and', 'purred', 'loudly'], t: ['mat', 'and', 'purred', 'softly', '.'], n: 3 },
    { d: ['.', 'It', 'was', 'so'], t: ['.', 'It', 'felt', 'so', 'warm'], n: 2 },
    { d: ['so', 'warm', 'and', 'safe'], t: ['so', 'warm', 'and', 'safe', '.'], n: 4 }
  ];
  var SD_OUT = [], SD_CUM = [];
  SD_R.forEach(function (r) {
    r.out = r.d.slice(0, r.n).concat([r.t[r.n]]);
    SD_OUT = SD_OUT.concat(r.out);
    SD_CUM.push(SD_OUT.length);
  });
  var SD_TOTAL = SD_OUT.length, SD_PASSES = SD_R.length;
  var SD_ACC = sum(SD_R.map(function (r) { return r.n; })), SD_GUESS = SD_K * SD_R.length;
  if (SD_TOTAL !== 12 || SD_ACC !== 9) throw new Error('speculative-decoding: arithmetic');
  var sdx = function (j) { return 192 + j * 76; };
  var sdD = ids('sd-d', SD_K), sdV = ids('sd-v', SD_K + 1);

  /* draft row for round r (guesses appear one after another) */
  var sdDraft = function (a, r) {
    var R = SD_R[r];
    a.show('sd-dl');
    tone(a, sdD, 'purple'); a.rm(sdD, 'dim');
    a.hide(sdV); tone(a, sdV, 'blue'); a.rm(sdV, 'dim');
    a.text('sd-vlt', '–');
    range(SD_K).forEach(function (j) {
      a.text('sd-d' + j, R.d[j]); a.hide('sd-d' + j);
      a.later(j * 260, function () { a.send('sd-dm', 'sd-d' + j, R.d[j]); a.show('sd-d' + j); });
    });
    a.set('sd-c0', (r + 1) + ' / ' + SD_R.length);
    a.set('sd-c3', String((r + 1) * SD_K));
  };
  /* target pass: one forward pass gives its own choice at all k + 1 positions */
  var sdVerify = function (a, r) {
    var R = SD_R[r];
    a.show('sd-vl');
    a.text('sd-vlt', 'one big pass checks all 4 guesses');
    range(SD_K + 1).forEach(function (j) { a.text('sd-v' + j, R.t[j]); });
    a.send('sd-d' + (SD_K - 1), 'sd-tm', 'k = 4');
    a.later(300, function () { a.show(sdV); });
    a.set('sd-c2', String(r + 1));
  };
  /* compare, accept the matching prefix, append the accepted tokens + the target's own token */
  var sdAccept = function (a, r) {
    var R = SD_R[r], start = r ? SD_CUM[r - 1] : 0;
    range(SD_K + 1).forEach(function (j) {
      if (j < R.n) { tone(a, ['sd-d' + j, 'sd-v' + j], 'green'); a.text('sd-v' + j, R.t[j] + ' ✓'); }
      else if (j === R.n && j < SD_K) { tone(a, 'sd-d' + j, 'red'); tone(a, 'sd-v' + j, 'amber'); a.text('sd-v' + j, R.t[j] + ' ✗'); }
      else if (j === R.n) { tone(a, 'sd-v' + j, 'amber'); a.text('sd-v' + j, R.t[j] + ' +1'); }
      else { a.add(['sd-v' + j].concat(j < SD_K ? ['sd-d' + j] : []), 'dim'); }
    });
    R.out.forEach(function (w, j) {
      var o = 'sd-o' + (start + j);
      a.later(300 + j * 160, function () {
        a.text(o, w); a.rm(o, 'ab-empty'); tone(a, o, j < R.n ? 'green' : 'amber'); a.flash(o);
      });
    });
    a.set('sd-c1', String(SD_CUM[r]));
  };
  var sdRound = function (a, r) {
    sdDraft(a, r);
    a.later(1300, function () { sdVerify(a, r); });
    a.later(2300, function () { sdAccept(a, r); });
  };

  S.push({
    level: 'adv', id: 'speculative-decoding', title: 'Speculative Decoding', pillar: 'Inference', file: 'speculative.py',
    tag: 'A small <b>draft model</b> guesses several tokens; the big model <b>checks them all in one pass</b> and keeps the ones it agrees with.',
    code: [
      'def speculative_decode(target, draft, ids, k=4, max_new=12):',
      '    start = len(ids)',
      '    big_passes = 0',
      '    while len(ids) - start < max_new:',
      '        # 1) the small draft model guesses k tokens, one by one',
      '        guess = []',
      '        for _ in range(k):',
      '            guess.append(draft.greedy_next(ids + guess))',
      '        # 2) the big model checks all k positions in ONE pass',
      '        preds = target.greedy_all(ids + guess)[-(k + 1):]',
      '        big_passes += 1',
      '        # 3) keep the longest prefix where both agree',
      '        n = 0',
      '        while n < k and guess[n] == preds[n]:',
      '            n += 1',
      '        # 4) add the big model\'s own token at the first mismatch',
      '        #    (or a bonus token when all k guesses matched)',
      '        ids = ids + guess[:n] + [preds[n]]',
      '    return ids[:start + max_new], big_passes',
      '',
      'out, passes = speculative_decode(big, small, prompt_ids)',
      'print(len(out) - len(prompt_ids), passes)   # 12 tokens, 3 passes'
    ].join('\n'),
    html: svg(LL.wire('sd-w1', 'M 174 145 L 188 145') + LL.wire('sd-w2', 'M 174 239 L 188 239')) +
      I('sd-pr', 24, 18, 'prompt: <b>The cat sat on the</b> … then 12 new tokens', { cls: 'label hidden' }) +
      range(SD_TOTAL).map(function (k) {
        return I('sd-o' + k, 24 + k * 61, 46, '', { w: 56, h: 34, cls: 'ab-tok ab-empty gray hidden' });
      }).join('') +
      I('sd-dm', 24, 112, '<b>draft model</b><small>small · fast</small>', { w: 150, h: 66, cls: 'ab-stg purple hidden' }) +
      I('sd-tm', 24, 206, '<b>target model</b><small>big · slow</small>', { w: 150, h: 66, cls: 'ab-stg blue hidden' }) +
      I('sd-dl', 192, 98, 'k = ' + SD_K + ' guesses, one small pass each', { cls: 'label hidden' }) +
      range(SD_K).map(function (j) { return I('sd-d' + j, sdx(j), 124, '', { w: 70, h: 40, cls: 'ab-tok purple hidden' }); }).join('') +
      I('sd-vl', 192, 192, '<span id="sd-vlt">–</span>', { cls: 'label hidden' }) +
      range(SD_K + 1).map(function (j) { return I('sd-v' + j, sdx(j), 218, '', { w: 70, h: 40, cls: 'ab-tok blue hidden' }); }).join('') +
      I('sd-ct', 590, 98, '<div class="hd">counters</div>' +
        '<div class="field"><i>round</i><b id="sd-c0">–</b></div>' +
        '<div class="field"><i>tokens</i><b id="sd-c1">0</b></div>' +
        '<div class="field"><i>big passes</i><b id="sd-c2">0</b></div>' +
        '<div class="field"><i>small passes</i><b id="sd-c3">0</b></div>' +
        '<div class="field"><i>accepted</i><b id="sd-c4">–</b></div>', { w: 190, cls: 'card gray ab-ct hidden' }) +
      I('sd-cmp', 24, 286, '<div class="hd">big-model passes for ' + SD_TOTAL + ' tokens</div>' +
        '<div class="ab-mrow red" id="sd-b0"><span>plain decoding</span><span class="ab-bar"><i id="sd-b0b"></i></span><b>' + SD_TOTAL + '</b></div>' +
        '<div class="ab-mrow green" id="sd-b1"><span>speculative</span><span class="ab-bar"><i id="sd-b1b"></i></span><b>' + SD_PASSES + '</b></div>',
        { w: 542, cls: 'card green hidden' }) +
      moral('sd-moral', 402, 'A small model guesses, the big model checks many tokens in one pass'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Normal decoding runs the <b>big model once per token</b>: ' + SD_TOTAL + ' new tokens would cost ' + SD_TOTAL + ' slow passes.', run: function (a) {
        a.show('sd-pr sd-dm sd-tm sd-ct'); a.draw('sd-w1 sd-w2');
        range(SD_TOTAL).forEach(function (k) { a.later(k * 50, function () { a.show('sd-o' + k); }); });
      }, wait: 2600 },
      { line: [4, 5, 6, 7], say: 'Round 1: the small <b>draft model</b> quickly guesses k = 4 tokens, one after another: mat, and, purred, loudly.', run: function (a) {
        a.add('sd-dm', 'glow');
        sdDraft(a, 0);
      }, wait: 2600 },
      { line: [8, 9, 10], say: 'The big <b>target model</b> reads the prompt plus all 4 guesses in <b>one</b> forward pass and gives its own choice at every position.', run: function (a) {
        a.rm('sd-dm', 'glow'); a.add('sd-tm', 'glow');
        sdVerify(a, 0);
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15, 17], say: 'Guesses 1–3 match and are accepted. “loudly” ≠ “softly”, so it is rejected and the big model’s own token is used: 4 tokens for 1 big pass.', run: function (a) {
        a.rm('sd-tm', 'glow');
        sdAccept(a, 0);
      }, wait: 3400 },
      { line: [7, 9, 13, 17], say: 'Round 2: the draft guesses “. It was so”. Two guesses match, and “was” is replaced by the big model’s “felt”: 3 more tokens.', run: function (a) {
        sdRound(a, 1);
      }, wait: 4200 },
      { line: [13, 14, 16, 17], say: 'Round 3: all 4 guesses match, and the big model’s extra prediction adds a <b>bonus</b> fifth token.', run: function (a) {
        sdRound(a, 2);
      }, wait: 4400 },
      { line: [10, 18, 20, 21], say: SD_TOTAL + ' tokens took <b>' + SD_PASSES + '</b> big passes instead of ' + SD_TOTAL + ', so ' + (SD_TOTAL - SD_PASSES) + ' big passes were saved.', run: function (a) {
        a.show('sd-cmp');
        a.css('sd-b0b', 'width', '100%');
        a.css('sd-b1b', 'width', (100 * SD_PASSES / SD_TOTAL).toFixed(1) + '%');
      }, wait: 3000 },
      { line: [12, 13, 14], say: SD_ACC + ' of ' + SD_GUESS + ' guesses were accepted (' + Math.round(100 * SD_ACC / SD_GUESS) + '%). The higher the acceptance rate, the bigger the speed-up.', run: function (a) {
        a.set('sd-c4', SD_ACC + ' / ' + SD_GUESS);
        a.add('sd-ct', 'glow');
      }, wait: 3000 },
      { line: [9, 13, 17], say: 'With greedy checking the text is <b>exactly</b> what the big model would write alone: speed changes, quality does not.', run: function (a) {
        a.rm('sd-ct', 'glow');
        tone(a, ids('sd-o', SD_TOTAL), 'green');
        a.flash(ids('sd-o', SD_TOTAL));
      }, wait: 3000 },
      { line: 21, say: 'The draft model must be much cheaper than the big one and agree with it often — then each big pass yields several tokens.', run: function (a) {
        a.show('sd-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rlhf-dpo': {
      facts: [
        ['RLHF pipeline', 'Supervised fine-tuning (SFT) → reward model trained on human comparisons → RL (usually PPO) against that reward, with a KL penalty to the SFT model'],
        ['Reward model loss', 'Bradley–Terry: <code>−log σ(r(x, y<sub>w</sub>) − r(x, y<sub>l</sub>))</code> — only the score gap matters'],
        ['DPO', '<b>Direct Preference Optimization</b> (Rafailov et al., 2023): <code>−log σ(β[(log π − log π<sub>ref</sub>)(y<sub>w</sub>) − (log π − log π<sub>ref</sub>)(y<sub>l</sub>)])</code>'],
        ['β', 'Controls how far the policy may move from the reference; typical values 0.1 – 0.5']
      ],
      pitfalls: [
        '<b>Reward hacking</b>: PPO can exploit flaws in the reward model (e.g. longer answers score higher) unless the KL penalty and good data hold it back.',
        'DPO can push down the log-prob of <i>both</i> answers while the margin still grows, so watch the chosen log-probs too, not only the loss.',
        'Noisy or inconsistent preference labels put a ceiling on quality — labelling guidelines matter as much as the algorithm.'
      ],
      uses: [
        'Turning a pretrained base model into a helpful chat assistant (instruction following, tone, refusals).',
        'Open-model fine-tuning: DPO and its variants are popular because they need only preference pairs and a frozen reference copy.',
        'Reward models are also used on their own to rank or filter samples (best-of-n sampling).'
      ],
      interview: [
        { q: 'Why does RLHF keep a KL penalty to the reference model?', a: 'The reward model is only accurate near the data it was trained on. The KL term stops the policy from drifting into odd text that the reward model scores highly by mistake, and keeps general language ability intact.' },
        { q: 'How does DPO avoid training a separate reward model?', a: 'The optimal KL-regularised policy has a closed form, so the reward can be written as <code>β·log(π/π<sub>ref</sub>)</code> plus a term that cancels in a pairwise comparison. Plugging that into the Bradley–Terry loss gives a classification-style loss on the policy itself.' },
        { q: 'When might you still prefer PPO-style RLHF over DPO?', a: 'When you want online learning: sampling fresh answers from the current policy and scoring them, which can explore beyond a fixed dataset, or when one reward model must serve many training runs.' }
      ]
    },
    'quantization': {
      facts: [
        ['Bytes per weight', 'FP32 4 · FP16/BF16 2 · INT8 1 · INT4 0.5'],
        ['7B model weights', '≈ 28 GB FP32 · 14 GB FP16 · 7 GB INT8 · 3.5 GB INT4 (plus a little for scales)'],
        ['Symmetric absmax', '<code>s = max|w| / qmax</code>, <code>q = round(w / s)</code>, <code>ŵ = q · s</code>; error per weight ≤ s / 2'],
        ['Common methods', 'Post-training: GPTQ, AWQ, LLM.int8(); formats like GGUF; QLoRA fine-tunes on top of 4-bit NF4 weights']
      ],
      pitfalls: [
        'A single outlier weight inflates the scale for its whole group, wiping out small weights — use small groups or handle outliers separately.',
        'Quantizing <i>activations</i> is harder than weights; many setups keep activations in FP16 and quantize only weights.',
        'Always re-check quality on your own task: perplexity can look fine while math or code accuracy drops.'
      ],
      uses: [
        'Running large models on a single consumer GPU, a laptop, or a phone.',
        'Faster, cheaper serving: decoding is mostly limited by memory bandwidth, so smaller weights mean more tokens per second.',
        'QLoRA: fine-tuning adapters on top of a frozen 4-bit base model.'
      ],
      interview: [
        { q: 'Why does quantization speed up LLM decoding even without integer math kernels?', a: 'Generating one token reads every weight from memory once. Decoding is memory-bandwidth bound, so moving half or a quarter as many bytes gives a large speed-up even if the math is done in FP16 after dequantizing.' },
        { q: 'What is group-wise quantization and why use it?', a: 'Instead of one scale for a whole tensor, each group of e.g. 64–128 weights gets its own scale. An outlier then only hurts its own group, which greatly reduces error for a small storage cost.' },
        { q: 'What is the difference between post-training quantization and quantization-aware training?', a: 'PTQ converts an already trained model, often using a small calibration set (GPTQ, AWQ). QAT simulates rounding during training so the model learns to tolerate it — more accurate, but much more expensive.' }
      ]
    },
    'speculative-decoding': {
      facts: [
        ['Idea', 'Draft k tokens cheaply, verify them with one forward pass of the big model, keep the longest agreeing prefix plus one token from the big model'],
        ['Tokens per big pass', 'Between 1 (first guess wrong) and k + 1 (all guesses right, plus a bonus token)'],
        ['Exactness', 'With greedy decoding the output is identical; with sampling, a rejection-sampling rule keeps the exact target distribution (Leviathan et al., 2023; Chen et al., 2023)'],
        ['Typical speed-up', 'About 2–3× when the draft model agrees often']
      ],
      pitfalls: [
        'A draft model that disagrees often wastes work: low acceptance rates can make generation slower than normal.',
        'The draft and target must share the same tokenizer (or be carefully mapped), or the guesses cannot be compared.',
        'Gains shrink at large batch sizes, where the big model is already compute bound rather than memory bound.'
      ],
      uses: [
        'Lower latency for chat and code completion in production inference servers.',
        'Self-speculation variants: extra prediction heads (Medusa) or n-gram lookup from the prompt instead of a separate draft model.',
        'Pairing a small and a large model of the same family, e.g. a 1B draft for a 70B target.'
      ],
      interview: [
        { q: 'Why can the big model verify k tokens for about the cost of generating one?', a: 'A transformer forward pass processes all positions in parallel. Decoding one token is memory bound, so scoring k extra positions in the same pass adds little time — the weights are read from memory only once.' },
        { q: 'Does speculative decoding change the model’s output?', a: 'No. With greedy decoding the accepted tokens are exactly the big model’s argmax choices. With sampling, accepting each guess with probability min(1, p/q) and resampling from the corrected distribution on rejection keeps the target distribution exactly.' },
        { q: 'What makes a good draft model?', a: 'It is much cheaper than the target, uses the same tokenizer, and agrees with the target often — usually a small model from the same family, distilled on the target’s outputs.' }
      ]
    }
  });

  /* ======================= Practice ======================= */
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'rlhf-dpo': {
      quiz: [
        { q: 'What does one item of preference data contain?', o: ['A prompt and one correct answer', 'A prompt, a chosen answer and a rejected answer', 'A reward score from 1 to 10', 'A list of banned words'], a: 1,
          why: 'Preference data is pairwise: for one prompt, a person marks which of two answers is better.' },
        { q: 'The reward model scores the chosen answer 1.8 and the rejected one −0.6. What is P(chosen wins) under the Bradley–Terry model?', o: ['σ(1.8)', '1.8 / (1.8 + 0.6)', 'σ(1.8 − (−0.6)) = σ(2.4) ≈ 0.92', '0.5'], a: 2,
          why: 'Bradley–Terry uses the sigmoid of the score difference: σ(r<sub>w</sub> − r<sub>l</sub>).' },
        { q: 'What does DPO remove from the RLHF pipeline?', o: ['The separate reward model and the RL (PPO) loop', 'The reference model', 'The preference pairs', 'Supervised fine-tuning data entirely'], a: 0,
          why: 'DPO still needs pairs and a frozen reference model, but optimizes the policy directly with one loss.' },
        { q: 'In DPO, what happens to the loss when the margin β·m grows?', o: ['It grows', 'It stays at log 2', 'It becomes negative', 'It shrinks towards 0'], a: 3,
          why: 'The loss is −log σ(β·m). As β·m increases, σ approaches 1 and the loss approaches 0 (0.69 → 0.23 in the lesson).' }
      ],
      tryit: {
        task: 'Write <code>dpo_loss(lw, ll, lw_ref, ll_ref, beta)</code> that takes the four log-probabilities as floats and returns the DPO loss. Check it on the lesson’s step 200: lw = −8.5, ll = −21.0, lw_ref = −12.0, ll_ref = −11.0, β = 0.1 (expected ≈ 0.23).',
        hint: 'Compute the two log-ratios, subtract them to get the margin, then return <code>-log(sigmoid(beta * margin))</code>. <code>log(1 + exp(-x))</code> is the same as <code>-log(sigmoid(x))</code>.',
        solution: [
          'import math',
          '',
          'def dpo_loss(lw, ll, lw_ref, ll_ref, beta=0.1):',
          '    dw = lw - lw_ref          # log-ratio, chosen',
          '    dl = ll - ll_ref          # log-ratio, rejected',
          '    margin = dw - dl',
          '    return math.log(1 + math.exp(-beta * margin))',
          '',
          'print(round(dpo_loss(-12.0, -11.0, -12.0, -11.0), 3))  # 0.693 at the start',
          'print(round(dpo_loss(-8.5, -21.0, -12.0, -11.0), 3))   # 0.23 after training'
        ].join('\n'),
        lang: 'python'
      }
    },
    'quantization': {
      quiz: [
        { q: 'How much memory do the weights of a 7B-parameter model need in INT4?', o: ['14 GB', '3.5 GB', '7 GB', '28 GB'], a: 1,
          why: '7 × 10⁹ weights × 0.5 byte = 3.5 × 10⁹ bytes = 3.5 GB.' },
        { q: 'With symmetric INT8 quantization and max |w| = 1.60, what is the scale?', o: ['1.60 / 255', '1.60 × 127', '1.60 / 127 ≈ 0.0126', '127 / 1.60'], a: 2,
          why: 'The largest weight is mapped to qmax = 127, so s = absmax / 127.' },
        { q: 'Why does a small weight like 0.08 become 0 in INT4 in the lesson?', o: ['INT4 cannot store positive numbers', 'Rounding always goes down', 'The weight was pruned on purpose', 'The step size is 0.229, and 0.08 / 0.229 ≈ 0.35 rounds to 0'], a: 3,
          why: 'One large weight sets a coarse step for every weight in the group, so values smaller than half a step collapse to zero.' },
        { q: 'What is the maximum rounding error for one weight, given scale s (ignoring clipping)?', o: ['s / 2', 's', '2s', 'It is always 0'], a: 0,
          why: 'Rounding to the nearest integer moves w / s by at most 0.5, so the error in w is at most s / 2.' }
      ],
      tryit: {
        task: 'Implement <b>group-wise</b> INT4 quantization: split the 8 lesson weights into 2 groups of 4, give each group its own absmax scale, and compare the mean absolute error with one scale for all 8.',
        hint: 'Reshape to <code>(2, 4)</code> and take <code>np.abs(w).max(axis=1, keepdims=True) / 7</code> as the scales; quantize, dequantize, and compute the error the same way as in the lesson.',
        solution: [
          'import numpy as np',
          '',
          'w = np.array([0.42, -1.27, 0.08, 0.91, -0.35, 1.60, -0.73, 0.19])',
          '',
          'def quant_dequant(w, qmax=7):',
          '    s = np.abs(w).max(axis=-1, keepdims=True) / qmax',
          '    q = np.clip(np.round(w / s), -qmax, qmax)',
          '    return q * s',
          '',
          'one = quant_dequant(w)                            # one scale for all 8',
          'grp = quant_dequant(w.reshape(2, 4)).reshape(-1)  # one scale per 4',
          'print("one scale :", np.abs(w - one).mean().round(4))',
          'print("per group :", np.abs(w - grp).mean().round(4))'
        ].join('\n'),
        lang: 'python'
      }
    },
    'speculative-decoding': {
      quiz: [
        { q: 'In one round, how many forward passes does the big target model make?', o: ['k', 'One, for all k guesses at once', 'k + 1', 'None — only the draft model runs'], a: 1,
          why: 'The big model scores every guessed position in parallel in a single forward pass.' },
        { q: 'The draft guesses 4 tokens and the first two match the big model. How many tokens are added this round?', o: ['2', '4', '3 — the two matches plus the big model’s own token', '5'], a: 2,
          why: 'Accepted prefix (2) plus the target’s token at the first mismatch (1) = 3.' },
        { q: 'What happens when all k guesses match?', o: ['The round is repeated', 'Nothing is added', 'Only k − 1 tokens are kept', 'All k are kept, plus a bonus token from the big model’s last position'], a: 3,
          why: 'The verification pass already predicted the token after the last guess, so k + 1 tokens are added.' },
        { q: 'With greedy decoding, how does the final text compare to running the big model alone?', o: ['It is identical', 'It is slightly worse', 'It matches the draft model instead', 'It is random'], a: 0,
          why: 'Every kept token equals the big model’s own greedy choice, so only the speed changes.' }
      ],
      tryit: {
        task: 'Write <code>accept(guess, preds)</code> that returns the tokens added in one round (matching prefix plus the big model’s token). Then replay the lesson’s three rounds and count tokens and big passes.',
        hint: '<code>preds</code> has k + 1 entries. Walk forward while <code>guess[n] == preds[n]</code>, then return <code>guess[:n] + [preds[n]]</code>.',
        solution: [
          'def accept(guess, preds):',
          '    n = 0',
          '    while n < len(guess) and guess[n] == preds[n]:',
          '        n += 1',
          '    return guess[:n] + [preds[n]]',
          '',
          'rounds = [',
          '    (["mat", "and", "purred", "loudly"], ["mat", "and", "purred", "softly", "."]),',
          '    ([".", "It", "was", "so"],            [".", "It", "felt", "so", "warm"]),',
          '    (["so", "warm", "and", "safe"],       ["so", "warm", "and", "safe", "."]),',
          ']',
          'out = []',
          'for guess, preds in rounds:',
          '    out += accept(guess, preds)',
          'print(" ".join(out))',
          'print(len(out), "tokens in", len(rounds), "big passes")  # 12 tokens in 3'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
