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
    level: 'adv', id: 'rlhf-dpo', title: 'RLHF & DPO', pillar: '整合', file: 'align.py',
    tag: '2 つの回答のうち人がどちらを<b>好む</b>かをモデルに教えます。RLHF はまず報酬モデルを学習し、DPO はペアから直接学習します。',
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
      I('rd-s1', 20, 180, '<b>SFT モデル</b><small>出発点</small>', { w: 112, h: 46, cls: 'ab-stg gray hidden' }) +
      I('rd-s2', 149, 180, '<b>報酬モデル</b><small>r(x, y) を学習</small>', { w: 112, h: 46, cls: 'ab-stg amber hidden' }) +
      I('rd-s3', 278, 180, '<b>PPO ポリシー</b><small>r を最大化</small>', { w: 112, h: 46, cls: 'ab-stg blue hidden' }) +
      I('rd-dpo', 20, 236, '<b>DPO</b><span>ペア → ポリシー、シンプルな損失 1 つ</span>', { w: 370, h: 38, cls: 'ab-ans purple hidden' }) +
      I('rd-eq', 20, 282, '<div class="hd">DPO 損失 · β = ' + RD.beta + '</div>' +
        '<div class="field"><i>P(chosen が勝つ)</i><b id="rd-e1">–</b></div>' +
        '<div class="field"><i>損失</i><b id="rd-e2">–</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I('rd-rm', 410, 44, '<div class="hd">報酬モデル r(x, y)</div>' +
        '<div class="field"><i>r(x, chosen)</i><b id="rd-m1">–</b></div>' +
        '<div class="field"><i>r(x, rejected)</i><b id="rd-m2">–</b></div>' +
        '<div class="field"><i>P(chosen が勝つ) = σ(r<sub>w</sub> − r<sub>l</sub>)</i><b id="rd-m3">–</b></div>' +
        '<div class="field"><i>損失 = −log P</i><b id="rd-m4">–</b></div>', { w: 370, cls: 'card amber hidden' }) +
      I('rd-pol', 410, 232, '<div class="hd">ポリシー π（PPO）vs 参照 π<sub>ref</sub></div>' +
        '<div class="field"><i>log π(chosen)</i><b id="rd-p1">–</b></div>' +
        '<div class="field"><i>log π(rejected)</i><b id="rd-p2">–</b></div>' +
        '<div class="field"><i>r − β·KL (chosen)</i><b id="rd-p3">–</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I('rd-tb', 410, 44, '<div class="hd">ペアでの DPO 学習</div>' +
        '<div class="ab-dr ab-dh"><span>ステップ</span><span>Δ chosen</span><span>Δ rejected</span><span>マージン m</span><span>損失</span></div>' +
        RD.rows.map(function (r, k) {
          return '<div class="ab-dr hidden" id="rd-r' + k + '"><span>' + r.step + '</span><b class="ab-gn">' + sp(r.dw, 1) + '</b>' +
            '<b class="ab-rd">' + sp(r.dl, 1) + '</b><span class="ab-mb"><span class="ab-bar"><i id="rd-r' + k + 'b"></i></span>' +
            '<b>' + r.m.toFixed(1) + '</b></span><b>' + r.loss.toFixed(2) + '</b></div>';
        }).join('') +
        '<div class="ab-note">Δ = log π − log π<sub>ref</sub> · m = Δ chosen − Δ rejected</div>', { w: 370, cls: 'card purple hidden' }) +
      I('rd-ir', 410, 282, '<div class="hd">暗黙の報酬 = β · log(π / π<sub>ref</sub>)</div>' +
        '<div class="field"><i>chosen</i><b id="rd-i1">–</b></div>' +
        '<div class="field"><i>rejected</i><b id="rd-i2">–</b></div>', { w: 370, cls: 'card green hidden' }) +
      moral('rd-moral', 400, 'RLHF は報酬を学習してから最適化し、DPO はペアから直接学習する'),
    steps: [
      { line: [2, 3, 4, 5], say: '<b>選好ペア</b>：1 つのプロンプト、2 つの回答、そしてどちらの回答が良いかを示す人間のラベルです。', run: function (a) {
        a.show('rd-p');
        a.later(300, function () { a.show('rd-w'); });
        a.later(700, function () { a.show('rd-l'); });
      }, wait: 2600 },
      { line: [7, 8, 9], say: 'RLHF ステップ 1：<b>報酬モデル</b>が各回答を採点します。 ' + sg(RD.rw, 1) + ' が選ばれた回答、 ' + sg(RD.rl, 1) + ' が却下された回答のスコアです。', run: function (a) {
        a.show('rd-s1 rd-s2 rd-rm'); a.draw('rd-w1');
        a.add('rd-s2', 'glow');
        a.send('rd-w', 'rd-rm', 'chosen'); a.send('rd-l', 'rd-rm', 'rejected');
        a.later(700, function () { a.set('rd-m1', sg(RD.rw, 1)); a.set('rd-m2', sg(RD.rl, 1)); });
      }, wait: 2800 },
      { line: 10, say: 'その損失が見るのはスコアの<b>差</b>だけです：σ(' + RD.gap.toFixed(1) + ') = ' + RD.pWin.toFixed(2) + '、つまり損失 = ' + RD.rmLoss.toFixed(2) + '.', run: function (a) {
        a.set('rd-m3', 'σ(' + RD.gap.toFixed(1) + ') = ' + RD.pWin.toFixed(2));
        a.later(400, function () { a.set('rd-m4', RD.rmLoss.toFixed(2)); });
      }, wait: 2600 },
      { line: [12, 13], say: 'RLHF ステップ 2：<b>ポリシー</b>は SFT モデルのコピーから始まり、誤った回答をわずかに好んでいます（' + sg(RD.ref[1], 1) + ' > ' + sg(RD.ref[0], 1) + ').', run: function (a) {
        a.show('rd-s3 rd-pol'); a.draw('rd-w2');
        a.rm('rd-s2', 'glow'); a.add('rd-s3', 'glow');
        a.set('rd-p1', sg(RD.ref[0], 1)); a.set('rd-p2', sg(RD.ref[1], 1));
      }, wait: 3000 },
      { line: [14, 15], say: 'PPO は報酬の高い回答の対数確率を上げます。ただし <b>KL ペナルティ</b>を差し引き、ポリシーを π<sub>ref</sub> の近くに保ちます。', run: function (a) {
        a.send('rd-rm', 'rd-pol', 'reward');
        a.later(700, function () {
          a.set('rd-p1', sg(RD.ref[0], 1) + ' → ' + sg(RD.ppo[0], 1));
          a.set('rd-p2', sg(RD.ref[1], 1) + ' → ' + sg(RD.ppo[1], 1));
          a.set('rd-p3', RD.rw.toFixed(1) + ' − ' + RD.beta + '×' + RD.kl.toFixed(1) + ' = ' + RD.shaped.toFixed(2));
        });
      }, wait: 3200 },
      { line: [17, 18], say: '<b>DPO</b>（Direct Preference Optimization）は報酬モデルと PPO を省略し、ペアから直接ポリシーを学習します。', run: function (a) {
        a.rm('rd-s3', 'glow');
        a.hide('rd-rm rd-pol');
        a.add('rd-s2 rd-s3', 'ab-skip');
        a.show('rd-dpo rd-tb');
        a.add('rd-dpo', 'glow');
      }, wait: 2800 },
      { line: [19, 20, 21, 22], say: 'ステップ 0 ではポリシーは参照モデルと同じです。両方の対数比は 0、マージンも 0 で、損失は log 2 = ' + RD.rows[0].loss.toFixed(2) + '.', run: function (a) {
        a.rm('rd-dpo', 'glow');
        a.show('rd-eq');
        rdRow(a, 0); rdEq(a, 0);
      }, wait: 2800 },
      { line: [24, 25, 26, 27], say: '更新のたびに log π(chosen) が上がり、log π(rejected) が下がるため、<b>マージンが広がって</b> ' + RD.last.m.toFixed(1) + ' に達し、損失は下がります。損失 = ' + RD.last.loss.toFixed(2) + '.', run: function (a) {
        [1, 2, 3, 4].forEach(function (k, n) {
          a.later(n * 650, function () { rdRow(a, k); rdEq(a, k); });
        });
      }, wait: 3600 },
      { line: [19, 20, 21], say: 'β · log(π / π<sub>ref</sub>) は<b>暗黙の報酬</b>として働きます： ' + sp(RD.beta * RD.last.dw, 2) + ' が選ばれた回答、 ' + sp(RD.beta * RD.last.dl, 2) + ' が却下された回答のスコアです。', run: function (a) {
        a.show('rd-ir');
        a.set('rd-i1', RD.beta + ' × ' + sp(RD.last.dw, 1) + ' = ' + sp(RD.beta * RD.last.dw, 2));
        a.set('rd-i2', RD.beta + ' × ' + sp(RD.last.dl, 1) + ' = ' + sp(RD.beta * RD.last.dl, 2));
      }, wait: 3000 },
      { line: 22, say: '目的は RLHF と同じですが、教師あり学習のような損失 1 つで済み、別の報酬モデルを学習する必要がありません。', run: function (a) {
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
    level: 'adv', id: 'quantization', title: '量子化', pillar: '効率化', file: 'quant.py',
    tag: '各重みを小さな<b>整数</b>と共有の<b>スケール</b> 1 つで保存します。わずかな丸め誤差と引き換えに、メモリを 2–4 分の 1 に減らせます。',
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
        '<div class="field"><i>最大の |w| → qmax</i><b id="qz-c1">–</b></div>' +
        '<div class="field"><i>スケール s = absmax / qmax</i><b id="qz-c2">–</b></div>' +
        '<div class="field"><i>誤差：最大 · 平均</i><b id="qz-c3">–</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I('qz-mem', 410, 238, '<div class="hd">7B パラメータに必要なメモリ</div>' +
        QZ_MEM.map(function (m, k) {
          return '<div class="ab-mrow hidden" id="qz-m' + k + '"><span>' + m.name + ' · ' + m.b + ' B</span>' +
            '<span class="ab-bar"><i id="qz-m' + k + 'b"></i></span><b>' + m.gb.toFixed(1) + ' GB</b></div>';
        }).join(''), { w: 370, h: 130, cls: 'card blue hidden' }) +
      moral('qz-moral', 402, '量子化はわずかな精度と引き換えにメモリを 2–4 分の 1 にする'),
    steps: [
      { line: [2, 3, 4, 23, 26], say: '1 つの層から取った FP16 の重み 8 個で、それぞれ 2 バイトです。この形式で保存すると、7B モデルに必要なメモリは <b>' + QZ_MEM[0].gb.toFixed(1) + ' GB</b> です。', run: function (a) {
        a.show('qz-lf qz-mem');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-f' + k); }); });
        qzMem(a, 0);
      }, wait: 2600 },
      { line: [7, 8], say: 'INT8 は −127 … 127 の範囲を表せます。スケールは最大の重み |' + Q8.amax.toFixed(2) + '| を 127 に対応させます：s = ' + Q8.s.toFixed(4) + '.', run: function (a) {
        a.add('qz-f' + QZ_AMAX, 'glow');
        a.show('qz-sc');
        qzScale(a, Q8);
      }, wait: 2800 },
      { line: [9, 10, 11], say: '各重みは round(w / s) になります： ' + QZ_W[0].toFixed(2) + ' / ' + Q8.s.toFixed(4) + ' = ' + (QZ_W[0] / Q8.s).toFixed(1) + ' → <b>' + Q8.q[0] + '</b>。これで各重みは 1 バイトです。', run: function (a) {
        a.rm('qz-f' + QZ_AMAX, 'glow');
        a.show('qz-lq');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-q' + k); }); });
        qzCodes(a, Q8);
      }, wait: 2800 },
      { line: [13, 14, 18], say: '重みを使うときは、スケールを掛けて戻します： ' + Q8.q[0] + ' × ' + Q8.s.toFixed(4) + ' = ' + Q8.d[0].toFixed(3) + ' となり、元の値 ' + QZ_W[0].toFixed(2) + 'に近い値ですが、完全には一致しません。', run: function (a) {
        a.show('qz-ld');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-d' + k); }); });
        qzBack(a, Q8);
      }, wait: 2800 },
      { line: [19, 20, 24, 26], say: '丸め誤差は最大でも <b>' + Q8.max.toFixed(3) + '</b>（半ステップ未満）で、メモリは半分になり <b>' + QZ_MEM[1].gb.toFixed(1) + ' GB</b> です。', run: function (a) {
        a.show('qz-le');
        range(QZ_N).forEach(function (k) { a.later(k * 90, function () { a.show('qz-e' + k); }); });
        qzErr(a, Q8);
        qzMem(a, 1);
      }, wait: 3000 },
      { line: [16, 17, 7, 8], say: 'INT4 には −7 … 7 の 15 段階しかありません。ステップは s = ' + Q4.amax.toFixed(2) + ' / 7 = ' + Q4.s.toFixed(3) + ' に広がり、約 ' + Math.round(Q4.s / Q8.s) + '倍粗くなります。', run: function (a) {
        qzScale(a, Q4);
        tone(a, 'qz-lq', 'amber'); tone(a, ids('qz-q', QZ_N), 'amber');
        qzCodes(a, Q4);
        range(QZ_N).forEach(function (k) { a.text('qz-d' + k, '–'); a.text('qz-e' + k, '–'); });
        tone(a, ids('qz-e', QZ_N), 'gray');
        a.text('qz-c3', '–');
      }, wait: 3000 },
      { line: [18, 19, 20], say: '復元が粗くなり、誤差が増えます：最大 <b>' + Q4.max.toFixed(3) + '</b>、平均 ' + Q4.mean.toFixed(3) + '.', run: function (a) {
        qzBack(a, Q4);
        a.later(400, function () { qzErr(a, Q4); });
      }, wait: 3000 },
      { line: [24, 25, 26], say: 'メモリ：7B × 0.5 バイト = <b>' + QZ_MEM[2].gb.toFixed(1) + ' GB</b> で、FP16 より ' + (QZ_MEM[0].gb / QZ_MEM[2].gb) + '倍小さく、コンシューマー向け GPU 1 枚に収まるサイズです。', run: function (a) {
        qzMem(a, 2);
        a.add('qz-m2', 'ab-hi');
      }, wait: 2800 },
      { line: [28, 29], say: '1 つの大きな重み（' + Q4.amax.toFixed(2) + '）がすべての重みのステップを決めるため、 ' + QZ_W[QZ_ZERO].toFixed(2) + ' は <b>0</b> に丸められます。実際のライブラリでは、重みの小さなグループごとにスケールを 1 つ使います。', run: function (a) {
        a.rm('qz-m2', 'ab-hi');
        a.add(['qz-f' + QZ_AMAX, 'qz-q' + QZ_ZERO, 'qz-f' + QZ_ZERO], 'glow');
      }, wait: 3200 },
      { line: 28, say: 'INT8 はほぼ劣化がありません。INT4 は注意（グループ化、外れ値の処理）が必要ですが、メモリを 4 分の 1 にできます。', run: function (a) {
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
    a.text('sd-vlt', '大モデルの 1 回のパスで 4 つの推測をすべて確認');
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
    level: 'adv', id: 'speculative-decoding', title: '投機的デコーディング', pillar: '推論', file: 'speculative.py',
    tag: '小さな<b>ドラフトモデル</b>が複数のトークンを推測し、大きなモデルが<b>1 回のパスでそれらをまとめて確認</b>して、一致したものを残します。',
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
      I('sd-pr', 24, 18, 'プロンプト：<b>The cat sat on the</b> … 続いて新しいトークン 12 個', { cls: 'label hidden' }) +
      range(SD_TOTAL).map(function (k) {
        return I('sd-o' + k, 24 + k * 61, 46, '', { w: 56, h: 34, cls: 'ab-tok ab-empty gray hidden' });
      }).join('') +
      I('sd-dm', 24, 112, '<b>ドラフトモデル</b><small>小さい · 速い</small>', { w: 150, h: 66, cls: 'ab-stg purple hidden' }) +
      I('sd-tm', 24, 206, '<b>ターゲットモデル</b><small>大きい · 遅い</small>', { w: 150, h: 66, cls: 'ab-stg blue hidden' }) +
      I('sd-dl', 192, 98, 'k = ' + SD_K + ' 個の推測、それぞれ小モデルのパス 1 回', { cls: 'label hidden' }) +
      range(SD_K).map(function (j) { return I('sd-d' + j, sdx(j), 124, '', { w: 70, h: 40, cls: 'ab-tok purple hidden' }); }).join('') +
      I('sd-vl', 192, 192, '<span id="sd-vlt">–</span>', { cls: 'label hidden' }) +
      range(SD_K + 1).map(function (j) { return I('sd-v' + j, sdx(j), 218, '', { w: 70, h: 40, cls: 'ab-tok blue hidden' }); }).join('') +
      I('sd-ct', 590, 98, '<div class="hd">counters</div>' +
        '<div class="field"><i>ラウンド</i><b id="sd-c0">–</b></div>' +
        '<div class="field"><i>トークン</i><b id="sd-c1">0</b></div>' +
        '<div class="field"><i>大モデルのパス</i><b id="sd-c2">0</b></div>' +
        '<div class="field"><i>小モデルのパス</i><b id="sd-c3">0</b></div>' +
        '<div class="field"><i>採用</i><b id="sd-c4">–</b></div>', { w: 190, cls: 'card gray ab-ct hidden' }) +
      I('sd-cmp', 24, 286, '<div class="hd">大モデルのパス数 · ' + SD_TOTAL + ' トークン</div>' +
        '<div class="ab-mrow red" id="sd-b0"><span>plain decoding</span><span class="ab-bar"><i id="sd-b0b"></i></span><b>' + SD_TOTAL + '</b></div>' +
        '<div class="ab-mrow green" id="sd-b1"><span>speculative</span><span class="ab-bar"><i id="sd-b1b"></i></span><b>' + SD_PASSES + '</b></div>',
        { w: 542, cls: 'card green hidden' }) +
      moral('sd-moral', 402, '小さなモデルが推測し、大きなモデルが 1 回のパスで多くのトークンを確認する'),
    steps: [
      { line: [0, 1, 2, 3], say: '通常のデコードでは<b>トークンごとに大モデルを 1 回</b>実行します： ' + SD_TOTAL + ' 個の新しいトークンには ' + SD_TOTAL + ' 回の低速なパスがかかります。', run: function (a) {
        a.show('sd-pr sd-dm sd-tm sd-ct'); a.draw('sd-w1 sd-w2');
        range(SD_TOTAL).forEach(function (k) { a.later(k * 50, function () { a.show('sd-o' + k); }); });
      }, wait: 2600 },
      { line: [4, 5, 6, 7], say: 'ラウンド 1：小さな<b>ドラフトモデル</b>が k = 4 個のトークンを 1 つずつ素早く推測します：mat, and, purred, loudly。', run: function (a) {
        a.add('sd-dm', 'glow');
        sdDraft(a, 0);
      }, wait: 2600 },
      { line: [8, 9, 10], say: '大きな<b>ターゲットモデル</b>は、プロンプトと 4 つの推測すべてを<b>1 回</b>のフォワードパスで読み、各位置で自分の選択を出します。', run: function (a) {
        a.rm('sd-dm', 'glow'); a.add('sd-tm', 'glow');
        sdVerify(a, 0);
      }, wait: 2800 },
      { line: [11, 12, 13, 14, 15, 17], say: '推測 1–3 は一致したので採用されます。“loudly” ≠ “softly” なので却下され、大モデル自身のトークンが使われます。大モデルのパス 1 回で 4 トークンです。', run: function (a) {
        a.rm('sd-tm', 'glow');
        sdAccept(a, 0);
      }, wait: 3400 },
      { line: [7, 9, 13, 17], say: 'ラウンド 2：ドラフトは “. It was so” と推測します。2 つが一致し、“was” は大モデルの “felt” に置き換えられます。さらに 3 トークンです。', run: function (a) {
        sdRound(a, 1);
      }, wait: 4200 },
      { line: [13, 14, 16, 17], say: 'ラウンド 3：4 つの推測がすべて一致し、大モデルの追加の予測で 5 つ目の<b>ボーナス</b>トークンが加わります。', run: function (a) {
        sdRound(a, 2);
      }, wait: 4400 },
      { line: [10, 18, 20, 21], say: SD_TOTAL + ' トークンの生成に <b>' + SD_PASSES + '</b> 回の大モデルのパスで済みました。通常なら ' + SD_TOTAL + ' 回かかるので、' + (SD_TOTAL - SD_PASSES) + ' 回分の大モデルのパスを節約できました。', run: function (a) {
        a.show('sd-cmp');
        a.css('sd-b0b', 'width', '100%');
        a.css('sd-b1b', 'width', (100 * SD_PASSES / SD_TOTAL).toFixed(1) + '%');
      }, wait: 3000 },
      { line: [12, 13, 14], say: SD_ACC + ' / ' + SD_GUESS + ' 個の推測が採用されました（' + Math.round(100 * SD_ACC / SD_GUESS) + '%）。採用率が高いほど、高速化の効果も大きくなります。', run: function (a) {
        a.set('sd-c4', SD_ACC + ' / ' + SD_GUESS);
        a.add('sd-ct', 'glow');
      }, wait: 3000 },
      { line: [9, 13, 17], say: '貪欲法で確認する場合、出力は大モデルが単独で書くテキストと<b>完全に</b>同じです。変わるのは速度だけで、品質は変わりません。', run: function (a) {
        a.rm('sd-ct', 'glow');
        tone(a, ids('sd-o', SD_TOTAL), 'green');
        a.flash(ids('sd-o', SD_TOTAL));
      }, wait: 3000 },
      { line: 21, say: 'ドラフトモデルは大モデルよりずっと軽く、しかも大モデルとよく一致する必要があります。そうすれば大モデルの 1 回のパスで複数のトークンが得られます。', run: function (a) {
        a.show('sd-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rlhf-dpo': {
      facts: [
        ['RLHF のパイプライン', '教師ありファインチューニング（SFT）→ 人間による比較データで報酬モデルを学習 → その報酬に対する強化学習（通常は PPO）。SFT モデルへの KL ペナルティ付き'],
        ['報酬モデルの損失', 'Bradley–Terry：<code>−log σ(r(x, y<sub>w</sub>) − r(x, y<sub>l</sub>))</code>。重要なのはスコアの差だけ'],
        ['DPO', '<b>Direct Preference Optimization</b>（Rafailov et al., 2023）：<code>−log σ(β[(log π − log π<sub>ref</sub>)(y<sub>w</sub>) − (log π − log π<sub>ref</sub>)(y<sub>l</sub>)])</code>'],
        ['β', 'ポリシーが参照モデルからどこまで離れてよいかを制御。一般的な値は 0.1 – 0.5']
      ],
      pitfalls: [
        '<b>報酬ハッキング</b>：KL ペナルティと良質なデータで抑えないと、PPO は報酬モデルの欠陥（例：長い回答ほど高スコアになる）を突いてしまいます。',
        'DPO では、マージンが広がっていても<i>両方</i>の回答の対数確率が下がることがあります。損失だけでなく、選ばれた回答の対数確率も確認してください。',
        'ノイズの多い、または一貫性のない選好ラベルは品質の上限を決めてしまいます。ラベル付けのガイドラインはアルゴリズムと同じくらい重要です。'
      ],
      uses: [
        '事前学習済みのベースモデルを、役に立つチャットアシスタントに仕上げる（指示への追従、口調、拒否）。',
        'オープンモデルのファインチューニング：DPO とその派生手法は、選好ペアと凍結した参照コピーだけで済むため広く使われています。',
        '報酬モデルは単体でも、サンプルの順位付けやフィルタリング（best-of-n サンプリング）に使われます。'
      ],
      interview: [
        { q: 'RLHF ではなぜ参照モデルへの KL ペナルティを残すのですか？', a: '報酬モデルが正確なのは、学習したデータの近くだけです。KL 項は、報酬モデルが誤って高く評価してしまう奇妙なテキストへポリシーが流れていくのを防ぎ、一般的な言語能力を保ちます。' },
        { q: 'DPO はどのようにして別の報酬モデルの学習を回避しているのですか？', a: 'KL 正則化された最適ポリシーは閉形式で表せるため、報酬は <code>β·log(π/π<sub>ref</sub>)</code> と、ペア比較で打ち消し合う項の和として書けます。これを Bradley–Terry 損失に代入すると、ポリシー自体に対する分類型の損失になります。' },
        { q: 'それでも DPO より PPO 型の RLHF を選ぶのはどんなときですか？', a: 'オンライン学習をしたいとき、つまり現在のポリシーから新しい回答をサンプリングして採点し、固定データセットの外まで探索したいときです。また、1 つの報酬モデルを多くの学習で使い回す必要があるときにも適しています。' }
      ]
    },
    'quantization': {
      facts: [
        ['重み 1 個あたりのバイト数', 'FP32 4 · FP16/BF16 2 · INT8 1 · INT4 0.5'],
        ['7B モデルの重み', '≈ 28 GB FP32 · 14 GB FP16 · 7 GB INT8 · 3.5 GB INT4（スケール分がわずかに加わる）'],
        ['対称 absmax', '<code>s = max|w| / qmax</code>、<code>q = round(w / s)</code>、<code>ŵ = q · s</code>。重み 1 個あたりの誤差 ≤ s / 2'],
        ['主な手法', '学習後量子化：GPTQ、AWQ、LLM.int8()。GGUF などのフォーマット。QLoRA は 4 ビット NF4 の重みの上でファインチューニング']
      ],
      pitfalls: [
        '外れ値の重みが 1 つあるだけでグループ全体のスケールが大きくなり、小さな重みが消えてしまいます。小さなグループを使うか、外れ値を別に扱ってください。',
        '<i>活性化</i>の量子化は重みより難しいため、多くの構成では活性化を FP16 のままにして重みだけを量子化します。',
        '必ず自分のタスクで品質を再確認してください。パープレキシティは問題なく見えても、数学やコードの正確さが落ちていることがあります。'
      ],
      uses: [
        '大規模モデルをコンシューマー向け GPU 1 枚、ノート PC、スマートフォンで動かす。',
        'より速く安価なサービング：デコードは主にメモリ帯域幅で制限されるため、重みが小さいほど 1 秒あたりのトークン数が増えます。',
        'QLoRA：凍結した 4 ビットのベースモデルの上でアダプターをファインチューニングする。'
      ],
      interview: [
        { q: '整数演算カーネルがなくても、量子化で LLM のデコードが速くなるのはなぜですか？', a: 'トークンを 1 つ生成するたびに、すべての重みをメモリから 1 回読み込みます。デコードはメモリ帯域幅がボトルネックなので、転送するバイト数が半分や 4 分の 1 になれば、逆量子化後に FP16 で計算しても大きく高速化します。' },
        { q: 'グループ単位の量子化とは何で、なぜ使うのですか？', a: 'テンソル全体で 1 つのスケールを使う代わりに、たとえば 64–128 個の重みのグループごとに独自のスケールを持たせます。外れ値の影響はそのグループ内に限られるため、わずかな記憶コストで誤差を大きく減らせます。' },
        { q: '学習後量子化と量子化を考慮した学習（QAT）の違いは何ですか？', a: 'PTQ は学習済みのモデルを変換する手法で、小さなキャリブレーションセットを使うことが多いです（GPTQ、AWQ）。QAT は学習中に丸めをシミュレートし、モデルが丸めに耐えられるよう学習させます。より正確ですが、コストはずっと高くなります。' }
      ]
    },
    'speculative-decoding': {
      facts: [
        ['考え方', 'k 個のトークンを安価に下書きし、大モデルの 1 回のフォワードパスで検証して、一致する最長の接頭部分と大モデルのトークン 1 つを残す'],
        ['大モデルのパス 1 回あたりのトークン数', '1（最初の推測が外れた場合）から k + 1（すべて正解し、ボーナストークンが加わった場合）まで'],
        ['厳密性', '貪欲デコードでは出力は同一。サンプリングでは、棄却サンプリングのルールでターゲットの分布を厳密に保つ（Leviathan et al., 2023; Chen et al., 2023）'],
        ['一般的な高速化', 'ドラフトモデルの一致率が高ければ約 2–3 倍']
      ],
      pitfalls: [
        '一致しないことが多いドラフトモデルは無駄な処理を生みます。採用率が低いと、通常より生成が遅くなることもあります。',
        'ドラフトとターゲットは同じトークナイザーを共有する（または慎重に対応付ける）必要があります。そうでないと推測を比較できません。',
        'バッチサイズが大きいと効果は小さくなります。その場合、大モデルはすでにメモリ律速ではなく計算律速になっているからです。'
      ],
      uses: [
        '本番の推論サーバーで、チャットやコード補完のレイテンシを下げる。',
        '自己投機型の派生手法：別のドラフトモデルの代わりに、追加の予測ヘッド（Medusa）やプロンプトからの n-gram 検索を使う。',
        '同じファミリーの小モデルと大モデルを組み合わせる（例：70B のターゲットに 1B のドラフト）。'
      ],
      interview: [
        { q: '大モデルが 1 トークン生成するのとほぼ同じコストで k 個のトークンを検証できるのはなぜですか？', a: 'Transformer のフォワードパスはすべての位置を並列に処理します。1 トークンのデコードはメモリ律速なので、同じパスで k 個の位置を追加で採点しても時間はほとんど増えません。重みをメモリから読み込むのは 1 回だけだからです。' },
        { q: '投機的デコーディングはモデルの出力を変えますか？', a: '変えません。貪欲デコードでは、採用されたトークンは大モデルの argmax の選択とまったく同じです。サンプリングでは、各推測を確率 min(1, p/q) で採用し、却下時は補正した分布から再サンプリングすることで、ターゲットの分布を厳密に保ちます。' },
        { q: '良いドラフトモデルの条件は何ですか？', a: 'ターゲットよりずっと安価で、同じトークナイザーを使い、ターゲットとよく一致することです。通常は同じファミリーの小さなモデルを、ターゲットの出力で蒸留したものを使います。' }
      ]
    }
  });

  /* ======================= Practice ======================= */
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'rlhf-dpo': {
      quiz: [
        { q: '選好データの 1 件には何が含まれますか？', o: ['プロンプトと正解 1 つ', 'プロンプト、選ばれた回答、却下された回答', '1 から 10 の報酬スコア', '禁止語のリスト'], a: 1,
          why: '選好データはペア形式です。1 つのプロンプトに対して、人が 2 つの回答のどちらが良いかを示します。' },
        { q: '報酬モデルが選ばれた回答を 1.8、却下された回答を −0.6 と採点しました。Bradley–Terry モデルでの P(chosen が勝つ) はいくつですか？', o: ['σ(1.8)', '1.8 / (1.8 + 0.6)', 'σ(1.8 − (−0.6)) = σ(2.4) ≈ 0.92', '0.5'], a: 2,
          why: 'Bradley–Terry はスコア差のシグモイド σ(r<sub>w</sub> − r<sub>l</sub>) を使います。' },
        { q: 'DPO は RLHF のパイプラインから何を取り除きますか？', o: ['別の報酬モデルと強化学習（PPO）のループ', '参照モデル', '選好ペア', '教師ありファインチューニングのデータ全体'], a: 0,
          why: 'DPO でもペアと凍結した参照モデルは必要ですが、1 つの損失でポリシーを直接最適化します。' },
        { q: 'DPO では、マージン β·m が大きくなると損失はどうなりますか？', o: ['大きくなる', 'log 2 のまま変わらない', '負になる', '0 に向かって小さくなる'], a: 3,
          why: '損失は −log σ(β·m) です。β·m が大きくなると σ は 1 に近づき、損失は 0 に近づきます（レッスンでは 0.69 → 0.23）。' }
      ],
      tryit: {
        task: '4 つの対数確率を float で受け取り、DPO 損失を返す <code>dpo_loss(lw, ll, lw_ref, ll_ref, beta)</code> を書いてください。レッスンのステップ 200 の値 lw = −8.5、ll = −21.0、lw_ref = −12.0、ll_ref = −11.0、β = 0.1 で確認します（期待値 ≈ 0.23）。',
        hint: '2 つの対数比を計算し、その差をマージンとして、<code>-log(sigmoid(beta * margin))</code> を返します。<code>log(1 + exp(-x))</code> は <code>-log(sigmoid(x))</code> と同じです。',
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
        { q: '7B パラメータのモデルの重みは、INT4 でどれだけのメモリが必要ですか？', o: ['14 GB', '3.5 GB', '7 GB', '28 GB'], a: 1,
          why: '重み 7 × 10⁹ 個 × 0.5 バイト = 3.5 × 10⁹ バイト = 3.5 GB です。' },
        { q: '対称 INT8 量子化で max |w| = 1.60 のとき、スケールはいくつですか？', o: ['1.60 / 255', '1.60 × 127', '1.60 / 127 ≈ 0.0126', '127 / 1.60'], a: 2,
          why: '最大の重みが qmax = 127 に対応付けられるので、s = absmax / 127 です。' },
        { q: 'レッスンで、0.08 のような小さな重みが INT4 で 0 になるのはなぜですか？', o: ['INT4 は正の数を保存できないから', '丸めは常に切り捨てだから', '重みが意図的に枝刈りされたから', 'ステップ幅が 0.229 で、0.08 / 0.229 ≈ 0.35 が 0 に丸められるから'], a: 3,
          why: '1 つの大きな重みがグループ内のすべての重みに粗いステップを課すため、半ステップより小さい値は 0 につぶれます。' },
        { q: 'スケール s のとき、重み 1 個あたりの丸め誤差の最大値はいくつですか（クリッピングは無視）？', o: ['s / 2', 's', '2s', '常に 0'], a: 0,
          why: '最も近い整数への丸めで w / s が動くのは最大 0.5 なので、w の誤差は最大 s / 2 です。' }
      ],
      tryit: {
        task: '<b>グループ単位</b>の INT4 量子化を実装してください。レッスンの 8 個の重みを 4 個ずつ 2 グループに分け、各グループに独自の absmax スケールを持たせて、8 個すべてに 1 つのスケールを使う場合と平均絶対誤差を比較します。',
        hint: '<code>(2, 4)</code> に reshape し、<code>np.abs(w).max(axis=1, keepdims=True) / 7</code> をスケールとします。あとはレッスンと同じ方法で量子化、逆量子化し、誤差を計算します。',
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
        { q: '1 ラウンドで、大きなターゲットモデルは何回フォワードパスを実行しますか？', o: ['k', '1 回（k 個の推測すべてをまとめて）', 'k + 1', '0 回（ドラフトモデルだけが動く）'], a: 1,
          why: '大モデルは、推測されたすべての位置を 1 回のフォワードパスで並列に採点します。' },
        { q: 'ドラフトが 4 トークンを推測し、最初の 2 つが大モデルと一致しました。このラウンドで追加されるトークンはいくつですか？', o: ['2', '4', '3（一致した 2 つと大モデル自身のトークン）', '5'], a: 2,
          why: '採用された接頭部分（2）＋最初の不一致位置でのターゲットのトークン（1）= 3 です。' },
        { q: 'k 個の推測がすべて一致するとどうなりますか？', o: ['ラウンドがやり直される', '何も追加されない', 'k − 1 個のトークンだけが残る', 'k 個すべてが残り、さらに大モデルの最後の位置からボーナストークンが加わる'], a: 3,
          why: '検証のパスで最後の推測の次のトークンもすでに予測されているため、k + 1 個のトークンが追加されます。' },
        { q: '貪欲デコードの場合、最終的なテキストは大モデルを単独で動かした場合と比べてどうなりますか？', o: ['まったく同じ', 'わずかに劣る', '代わりにドラフトモデルの出力と一致する', 'ランダムになる'], a: 0,
          why: '残るトークンはすべて大モデル自身の貪欲な選択と同じなので、変わるのは速度だけです。' }
      ],
      tryit: {
        task: '1 ラウンドで追加されるトークン（一致した接頭部分と大モデルのトークン）を返す <code>accept(guess, preds)</code> を書いてください。その後、レッスンの 3 ラウンドを再現し、トークン数と大モデルのパス数を数えます。',
        hint: '<code>preds</code> には k + 1 個の要素があります。<code>guess[n] == preds[n]</code> の間は先へ進み、その後 <code>guess[:n] + [preds[n]]</code> を返します。',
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
