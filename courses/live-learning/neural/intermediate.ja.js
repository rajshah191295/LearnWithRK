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
    level: 'mid', id: 'dropout-regularization', title: 'ドロップアウト', pillar: '正則化', file: 'dropout.py',
    tag: '学習中、バッチごとにユニットのランダムな半分をオフにします。こうすると、ネットワークは特定のユニットに頼れなくなります。',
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
      I(D('lin'), 20, 22, '入力', { w: 80, cls: 'label dnn-m-center' }) +
      I(D('lhid'), 140, 18, '隠れ層', { w: 100, cls: 'label dnn-m-center' }) +
      I(D('lout'), 290, 104, '出力', { w: 80, cls: 'label dnn-m-center' }) +
      DR_IN.map(function (y, j) { return I(D('x' + j), 60 - 17, y - 17, 'x' + (j + 1), { w: 34, h: 34, cls: 'dnn-m-node gray' }); }).join('') +
      DR_HY.map(function (y, i) {
        return I(D('h' + i), DR_HX - 19, y - 19, '<b id="' + D('hv' + i) + '">' + num(DR_H[i], 1) + '</b>', { w: 38, h: 38, cls: 'dnn-m-node blue' }) +
          I(D('n' + i), DR_HX + 22, y - 18, String(i + 1), { w: 14, cls: 'dnn-m-tick' });
      }).join('') +
      I(D('out'), DR_OX - 28, DR_OY - 28, '<small>z</small><b id="' + D('zv') + '">' + num(DR_ZF) + '</b>', { w: 56, h: 56, cls: 'dnn-m-node purple' }) +
      I(D('tab'), 420, 36, '<div class="hd">隠れ層 1 層 · ドロップ率 p = 0.5</div>' +
        '<div class="dnn-m-tr dnn-m-th"><span>#</span><span>h</span><span>w</span><span>u</span><span>保持</span><span>h′</span></div>' +
        range(6).map(function (i) {
          return '<div class="dnn-m-tr" id="' + D('r' + i) + '"><span>' + (i + 1) + '</span><b>' + num(DR_H[i], 1) + '</b><b>' + num(DR_W[i], 1) + '</b>' +
            '<b id="' + D('u' + i) + '">·</b><b id="' + D('k' + i) + '">·</b><b id="' + D('s' + i) + '">·</b></div>';
        }).join(''), { w: 365, cls: 'card gray hidden' }) +
      I(D('zc'), 420, 266, '<div class="hd">出力 z = w · h′</div>' +
        '<div class="field"><i>ドロップアウトなし</i><b>' + num(DR_ZF) + '</b></div>' +
        '<div class="field"><i>このバッチ</i><b id="' + D('zb') + '">–</b></div>', { w: 365, cls: 'card purple hidden' }) +
      I(D('hc'), 420, 262, '<div class="hd">全 64 マスクの z</div>', { w: 365, h: 122, cls: 'card amber hidden' }) +
      DR_BINS.map(function (c, b) {
        return c ? I(D('b' + b), 440 + b * 20 + 2, 358 - c * 6, '', { w: 16, h: c * 6, cls: 'dnn-m-bar amber hidden' }) : '';
      }).join('') +
      I(D('hax'), 440, 358, '', { w: 320, h: 2, cls: 'dnn-m-rule hidden' }) +
      I(D('hmean'), Math.round(drHx(DR_MEAN)) - 1, 296, '', { w: 3, h: 64, cls: 'dnn-m-vbar purple hidden' }) +
      I(D('hml'), Math.round(drHx(DR_MEAN)) + 6, 288, '平均 ' + num(DR_MEAN), { cls: 'dnn-m-val purple hidden' }) +
      I(D('hlo'), Math.round(drHx(DR_MIN)) - 22, 364, num(DR_MIN), { w: 44, cls: 'dnn-m-tick hidden' }) +
      I(D('hhi'), Math.round(drHx(DR_MAX)) - 22, 364, num(DR_MAX), { w: 44, cls: 'dnn-m-tick hidden' }) +
      I(D('eval'), 20, 318, 'model.eval()：全ユニットがオン、スケーリングなし', { w: 380, cls: 'chip green dnn-m-center hidden' }) +
      moral(D('moral'), 'ドロップアウトは間引いた多数のネットワークを同時に学習し、テスト時にはその平均を使う'),
    steps: [
      { line: [3, 4, 5], say: '6 ユニットの隠れ層が 1 つの出力につながっています。全ユニットがオンのとき、z = w · h = <b>' + num(DR_ZF) + '</b>.', run: function (a) {
        a.show(D('tab'));
        drState(a, -1, 0);
      }, wait: 2600 },
      { line: [7, 10], say: '学習中、各ユニットはバッチごとに 0〜1 の乱数 <b>u</b> を引きます。', run: function (a) {
        a.show(D('zc'));
        drState(a, 0, 0);
      }, wait: 2600 },
      { line: 11, say: 'ユニットがオンのまま残るのは u ≥ p = 0.5 のときだけです。バッチ 1 では、ユニット 1、3、6 が<b>ドロップ</b>されます。', run: function (a) {
        drState(a, 0, 1);
      }, wait: 2800 },
      { line: 12, say: '残ったユニットは 1 / (1 − p) = <b>×2</b> 倍にスケーリングされるので、合計の期待値は変わりません（「inverted dropout」）。', run: function (a) {
        drState(a, 0, 2);
      }, wait: 3000 },
      { line: [14, 15], say: 'この間引かれたネットワークの出力は z = <b>' + num(DR_Z[0]) + '</b> となり、全ユニット時の ' + num(DR_ZF) + 'から大きく外れています。このノイズは意図的なものです。', run: function (a) {
        drState(a, 0, 2);
        range(6).forEach(function (i) { if (!drDropped(0, i)) a.send([DR_HX, DR_HY[i]], [DR_OX, DR_OY], '', 'dnn-m-dotp'); });
        a.later(700, function () { drState(a, 0, 3); });
      }, wait: 2800 },
      { line: [16, 17], say: 'バッチ 2 では新しい乱数を引きます。<b>別の</b>サブネットワークが学習され、その出力は z = <b>' + num(DR_Z[1]) + '</b>.', run: function (a) {
        drState(a, 1, 2);
        a.later(700, function () { drState(a, 1, 3); });
      }, wait: 3000 },
      { line: 19, say: '6 ユニットなら 2⁶ = 64 通りのサブネットワークがあります。出力の範囲は ' + num(DR_MIN) + ' 〜 ' + num(DR_MAX) +
        'ですが、平均はちょうど <b>' + num(DR_MEAN) + '</b>.', run: function (a) {
        drState(a, 1, 3);
        a.hide(D('zc')); a.show(D('hc hax hlo hhi'));
        DR_BINS.forEach(function (c, b) { if (c) a.later(b * 50, function () { a.show(D('b' + b)); }); });
        a.later(900, function () { a.show(D('hmean hml')); });
      }, wait: 3400 },
      { line: [8, 9, 20, 21], say: 'テスト時は <b>model.eval()</b> でドロップアウトをオフにします。全ユニットがオンでスケーリングもないので、z = ' + num(DR_ZF) + ' — 64 通りすべての平均です。', run: function (a) {
        drState(a, -1, 0);
        a.show(D('eval'));
        a.later(300, function () { a.add(D('out'), 'glow'); });
      }, wait: 3200 },
      { say: 'どのユニットも、相方が常にいるとは限らないので、単独でも役に立つ特徴を学習します。', run: function (a) {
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
    { hd: '小さなモデル · 未学習', t: 'blue' },
    { hd: '適切なサイズ · 良好な適合', t: 'green' },
    { hd: '大きなモデル · 過学習', t: 'red' }
  ];
  var lcCells = function (from, to) { return C(range(to - from).map(function (k) { return 'c' + (from + k); })); };

  S.push({
    level: 'mid', id: 'overfitting-curves', title: '過学習と学習曲線', pillar: '汎化', file: 'curves.py',
    tag: '学習損失と検証損失を並べてプロットしましょう。曲線の形から、モデルを大きくすべきか、小さくすべきか、早めに止めるべきかがわかります。',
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
      I(C('yl'), 66, 34, '損失', { cls: 'label' }) +
      I(C('key'), 250, 34, '<span class="dnn-m-key blue"><i></i>学習</span><span class="dnn-m-key amber"><i></i>検証</span>', { cls: 'dnn-m-keys hidden' }) +
      [0, 0.2, 0.4, 0.6, 0.8].map(function (v, k) { return I(C('ty' + k), 20, cy(v) - 7, num(v, 1), { w: 32, cls: 'dnn-m-tick dnn-m-right' }); }).join('') +
      [0, 10, 20, 30].map(function (e) { return I(C('tx' + e), cx(e) - 14, 306, String(e), { w: 28, cls: 'dnn-m-tick' }); }).join('') +
      I(C('xl'), 2, 306, 'エポック', { w: 40, cls: 'dnn-m-tick dnn-m-right' }) +
      I(C('gapl'), cx(30) - 60, cy(0.25) - 8, '差 ' + num(LC_GAP, 3), { w: 70, cls: 'dnn-m-val red dnn-m-right hidden' }) +
      I(C('best'), cx(LC_ES.bestE) - 7, cy(LC_ES.best) - 7, '', { w: 14, h: 14, cls: 'dnn-m-dot green hidden' }) +
      I(C('bestl'), cx(LC_ES.bestE) - 50, cy(LC_ES.best) - 32, '検証の最小値 · エポック ' + LC_ES.bestE, { w: 140, cls: 'dnn-m-val green hidden' }) +
      range(LC_N).map(function (e) { return I(C('c' + e), cx(e) - 6, 326, '', { w: 12, h: 18, cls: 'dnn-m-cell gray hidden' }); }).join('') +
      I(C('cl'), 54, 350, '早期終了：緑 = 検証損失が改善、黄 = 改善なし', { cls: 'dnn-m-tick hidden' }) +
      LC_CARDS.map(function (m, k) {
        return I(C('m' + k), 500, 44 + k * 74, '<div class="hd">' + m.hd + '</div>' +
          '<div class="field"><i>学習 · 検証</i><b>' + num(LC[k].tr[30], 3) + ' · ' + num(LC[k].va[30], 3) + '</b></div>',
          { w: 285, cls: 'card ' + m.t + ' hidden' });
      }).join('') +
      I(C('es'), 500, 270, '<div class="hd">早期終了 · ペイシェンス 3</div>' +
        '<div class="field"><i>最良の検証損失</i><b id="' + C('bv') + '">–</b></div>' +
        '<div class="field"><i>改善なし</i><b id="' + C('wt') + '">0 / 3</b></div>', { w: 285, cls: 'card gray hidden' }) +
      moral(C('moral'), '学習損失と検証損失の差を見張り、最良のエポックの重みを残す'),
    steps: [
      { line: [0, 1, 2, 3], say: '各エポックの後に 2 つの数値を記録します：<b>学習</b>データでの損失と、取り分けておいた<b>検証</b>データでの損失です。', run: function (a) {
        a.show(C('key'));
      }, wait: 2600 },
      { line: [1, 2, 3], say: '<b>小さな</b>モデル：両方の曲線が高いまま、近くに並んでいます。データに合わせるには単純すぎます — <b>未学習</b>です。', run: function (a) {
        a.draw(C('t0 v0')); a.show(C('m0'));
      }, wait: 3000 },
      { line: [1, 2, 3], say: '<b>適切なサイズの</b>モデル：両方の曲線が下がって横ばいになり、約 0.05 の小さく安定した差が残ります。', run: function (a) {
        a.add(C('t0 v0'), 'dnn-m-faint');
        a.draw(C('t1 v1')); a.show(C('m1'));
      }, wait: 3000 },
      { line: [1, 2, 3, 5], say: '<b>大きな</b>モデル：学習損失は ' + num(LC[2].tr[30], 2) + 'に向かって下がり続けますが、検証損失は向きを変えて上昇します — <b>過学習</b>です。', run: function (a) {
        a.add(C('t0 v0 t1 v1'), 'dnn-m-faint');
        a.draw(C('t2 v2')); a.show(C('m2'));
      }, wait: 3200 },
      { line: 5, say: '<b>差</b>は ' + num(LC_GAP, 3) + 'まで広がります。検証損失が最小だったのはエポック ' + LC_ES.bestE + ' (' + num(LC_ES.best, 3) + ')。それ以降、モデルは学習データを丸暗記しています。', run: function (a) {
        a.rm(C('gap'), 'dnn-m-off'); a.show(C('gapl best bestl'));
      }, wait: 3400 },
      { line: [7, 8, 9, 10, 11, 12, 13, 14], say: '<b>早期終了</b>は各エポックの後に検証損失を確認し、改善するたびにチェックポイントを保存します。', run: function (a) {
        a.add(C('m0 m1'), 'dim'); a.show(C('es cl'));
        range(LC_ES.bestE + 1).forEach(function (e) {
          tone(a, C('c' + e), 'green');
          a.later(e * 70, function () { a.show(C('c' + e)); });
        });
        a.later((LC_ES.bestE + 1) * 70, function () { a.set(C('bv'), num(LC_ES.best, 3) + ' · エポック ' + LC_ES.bestE); a.text(C('wt'), '0 / 3'); });
      }, wait: 3000 },
      { line: [15, 16, 17, 18], say: 'エポック 10、11、12 では改善がありません。<b>3</b> 回連続（これがペイシェンス）で改善しなかったので、ループはエポック ' + LC_ES.stop + '.', run: function (a) {
        a.text(C('bv'), num(LC_ES.best, 3) + ' · エポック ' + LC_ES.bestE);
        range(LC_ES.bestE + 1).forEach(function (e) { a.show(C('c' + e)); tone(a, C('c' + e), 'green'); });
        range(LC_ES.stop - LC_ES.bestE).forEach(function (k) {
          var e = LC_ES.bestE + 1 + k;
          tone(a, C('c' + e), 'amber');
          a.later(k * 500, function () { a.show(C('c' + e)); a.set(C('wt'), LC_ES.log[e] + ' / 3'); });
        });
        a.later(1600, function () { a.rm(C('stop'), 'dnn-m-off'); tone(a, C('es'), 'amber'); });
      }, wait: 3400 },
      { line: [19, 20], say: '続いて、エポック' + LC_ES.bestE + ' のチェックポイントを読み込み直します。検証損失は ' + num(LC_ES.best, 3) + ' （全体なら ' + num(LC[2].va[30], 3) +
        ' ＝エポック 30 時点）です。さらに 18 エポック分の学習を節約できます。', run: function (a) {
        a.rm(C('stop'), 'dnn-m-off'); a.text(C('wt'), '3 / 3');
        tone(a, C('es'), 'green'); a.add(C('best'), 'glow');
        a.add(lcCells(LC_ES.stop + 1, LC_N), 'dnn-m-skip'); a.show(lcCells(LC_ES.stop + 1, LC_N));
      }, wait: 3400 },
      { say: '過学習へのその他の対策：データを増やす、ドロップアウト、重み減衰、モデルを小さくする。', run: function (a) {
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
  var LS_ROWS = ['一定 · lr 0.1', 'ステップ減衰 · 25 ごとに半減', 'ウォームアップ 10 + コサイン'];

  S.push({
    level: 'mid', id: 'lr-schedules', title: '学習率スケジュール', pillar: '学習', file: 'lr_schedule.py',
    tag: '学習中に学習率を変えます：序盤は大きなステップで前進し、終盤は小さなステップで最小値に落ち着かせます。',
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
      I(L('lt'), 56, 40, 'ステップごとの学習率', { cls: 'label' }) +
      I(L('gt'), 446, 48, '平均損失（対数スケール）', { cls: 'label' }) +
      [0, 0.05, 0.1].map(function (v, k) { return I(L('ly' + k), 6, ly(v) - 7, num(v, 2), { w: 38, cls: 'dnn-m-tick dnn-m-right' }); }).join('') +
      [0, 25, 50, 75, 100].map(function (t) { return I(L('lx' + t), lx(t) - 14, 206, String(t), { w: 28, cls: 'dnn-m-tick' }); }).join('') +
      [[1, '10'], [0, '1'], [-1, '0.1'], [-2, '0.01']].map(function (p, k) { return I(L('gy' + k), 396, gy(Math.pow(10, p[0])) - 7, p[1], { w: 38, cls: 'dnn-m-tick dnn-m-right' }); }).join('') +
      [0, 50, 100].map(function (t) { return I(L('gx' + t), gx(t) - 14, 326, String(t), { w: 28, cls: 'dnn-m-tick' }); }).join('') +
      I(L('gxl'), gx(100) - 80, 344, 'ステップ', { w: 80, cls: 'dnn-m-tick dnn-m-right' }) +
      I(L('fl'), 600, gy(LS_FLOOR) - 22, 'ノイズフロア ≈ ' + num(LS_FLOOR, 2), { w: 170, cls: 'dnn-m-val red dnn-m-right hidden' }) +
      I(L('wl'), 74, 150, 'ウォームアップ', { w: 60, cls: 'dnn-m-val green hidden' }) +
      I(L('tab'), 30, 238, '<div class="hd">100 ステップ後の平均損失 · 400 回の実行</div>' +
        range(3).map(function (k) {
          return '<div class="field ' + LS_TONE[k] + ' hidden" id="' + L('f' + k) + '"><i>' + LS_ROWS[k] + '</i><b id="' + L('fv' + k) + '">–</b></div>';
        }).join(''), { w: 360, cls: 'card gray hidden' }) +
      moral(L('moral'), '大きなステップで進み、小さなステップで落ち着く：学習率を減衰させよう'),
    steps: [
      { line: [2, 4, 5], say: 'これまで学習率は 1 つの固定値でした。ここでは 100 ステップすべてで <b>0.1</b> です。', run: function (a) {
        a.draw(L('r0')); a.show(L('tab f0'));
      }, wait: 2600 },
      { line: [17, 18, 19, 20, 21, 22], say: 'ノイズのある損失で学習します。損失は急速に下がった後、<b>ノイズフロア</b>（約 ' + num(LS_FLOOR, 2) +
        '）付近で揺れ続けます。どのステップもまだ大きく、w を最小値から弾き出してしまうからです。', run: function (a) {
        a.draw(L('g0')); a.rm(L('floor'), 'dnn-m-off'); a.show(L('fl'));
        a.later(900, function () { a.set(L('fv0'), num(LS_FIN[0], 3)); });
      }, wait: 3400 },
      { line: [7, 8], say: '<b>ステップ減衰</b>は 25 ステップごとに学習率を半分にします：0.1 → 0.05 → 0.025 → ' + num(LS_SCHED[1](75), 4) + '.', run: function (a) {
        a.text(L('fv0'), num(LS_FIN[0], 3));
        a.draw(L('r1')); a.show(L('f1'));
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21, 22], say: '下げるたびにノイズフロアが下がり、損失も階段状に下がります。最終値は <b>' + num(LS_FIN[1], 3) + '</b>.', run: function (a) {
        a.draw(L('g1'));
        a.later(900, function () { a.set(L('fv1'), num(LS_FIN[1], 3)); });
      }, wait: 3000 },
      { line: [10, 11, 12], say: '<b>ウォームアップ</b>は小さな値から始めて徐々に上げます：最初の 10 ステップで 0.01、0.02 … 0.1 と増やします。大きなモデルや Adam は、序盤の大きなステップで不安定になります。', run: function (a) {
        a.text(L('fv1'), num(LS_FIN[1], 3));
        a.draw(L('r2a')); a.show(L('wl f2'));
      }, wait: 3200 },
      { line: [13, 14, 15], say: '次に<b>コサイン減衰</b>で 0.1 から 0 まで滑らかに下げます。中間点では ' + num(LS_SCHED[2](55), 2) + '、最後のステップではほぼ 0 です。', run: function (a) {
        a.draw(L('r2a r2b'));
      }, wait: 3000 },
      { line: [18, 19, 20, 21, 22], say: 'ウォームアップのため序盤は遅くなりますが、ステップが小さくなるにつれて損失は下がり続けます。最終値は <b>' + num(LS_FIN[2], 3) + '</b>.', run: function (a) {
        a.draw(L('g2'));
        a.later(900, function () { a.set(L('fv2'), num(LS_FIN[2], 3)); });
      }, wait: 3000 },
      { line: 24, say: 'どちらの減衰も、一定の学習率より約 <b>5 倍</b>低い値で終わります。この単純な損失ではウォームアップの効果はありませんが、深いネットワークでは効いてきます。', run: function (a) {
        range(3).forEach(function (k) { a.text(L('fv' + k), num(LS_FIN[k], 3)); });
        a.add(L('f1 f2'), 'dnn-m-hit'); a.add(L('tab'), 'glow');
      }, wait: 3400 },
      { say: '実務では：ウォームアップ + コサイン（またはステップ）減衰を使い、スケジュールはバッチごとに更新します。', run: function (a) {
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
    level: 'mid', id: 'embedding-layers', title: '埋め込み層', pillar: '多層防御', file: 'embedding.py',
    tag: '埋め込み層は学習可能な表です：各単語 ID が 1 行を選び、学習によって関連する単語の行どうしが近づきます。',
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
      I(M('tab'), 30, 86, '<div class="hd">埋め込み表 E · 6 単語 × 2 個の数値</div>' +
        '<div class="dnn-m-er dnn-m-th"><span>id</span><span>単語</span><span>e₀</span><span>e₁</span><span>勾配</span></div>' +
        range(6).map(function (i) {
          return '<div class="dnn-m-er" id="' + M('r' + i) + '"><span>' + i + '</span><span>' + EM_V[i] + '</span><b id="' + M('a' + i) + '">' + num(EM_E0[i][0]) +
            '</b><b id="' + M('b' + i) + '">' + num(EM_E0[i][1]) + '</b><b class="dnn-m-gr" id="' + M('g' + i) + '">·</b></div>';
        }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I(M('oh'), 420, 40, '<div class="hd">「dog」の one-hot</div><div class="dnn-m-oh">' +
        range(6).map(function (i) { return '<i class="' + (i === 1 ? 'dnn-m-one' : '') + '">' + (i === 1 ? 1 : 0) + '<small>' + i + '</small></i>'; }).join('') +
        '</div>', { w: 365, cls: 'card blue hidden' }) +
      I(M('lk'), 420, 150, '<div class="hd">参照：one_hot @ E = E[ids]</div>' +
        '<div class="dnn-m-mono">dog → 行 1 → ' + emLook(1) + '</div>' +
        '<div class="dnn-m-mono">bus → 行 3 → ' + emLook(3) + '</div>', { w: 365, cls: 'card green hidden' }) +
      I(M('rl'), 420, 40, '<span class="region-l">各行の向き</span>', { w: 365, h: 345, cls: 'region hidden' }) +
      range(6).map(function (i) {
        var th = emAng(EM_E0[i]), p = emAt(th, EM_R), q = emAt(th + (i % 2 ? 1 : -1) * 0.16, EM_R + 30);
        return I(M('p' + i), f1(p[0] - 7), f1(p[1] - 7), '', { w: 14, h: 14, cls: 'dnn-m-dot ' + EM_TONE[EM_G[i]] + ' hidden' }) +
          I(M('w' + i), f1(q[0] - 24), f1(q[1] - 10), EM_V[i], { w: 48, cls: 'dnn-m-wl ' + EM_TONE[EM_G[i]] + ' hidden' });
      }).join('') +
      I(M('cs'), 428, 70, '<div class="field"><i>cos(cat, dog)</i><b id="' + M('cs0') + '">' + num(ecos(EM_E0[0], EM_E0[1])) + '</b></div>', { w: 174, cls: 'dnn-m-mini amber hidden' }) +
      I(M('cs1w'), 606, 70, '<div class="field"><i>cos(cat, car)</i><b id="' + M('cs1') + '">' + num(ecos(EM_E0[0], EM_E0[2])) + '</b></div>', { w: 174, cls: 'dnn-m-mini blue hidden' }) +
      I(M('par'), 30, 326, '<div class="hd">実際のサイズ</div><div class="dnn-m-mono">50,000 語 × 300 個の数値</div><div class="dnn-m-mono">= 重み <b>15,000,000</b> 個</div>',
        { w: 360, cls: 'card purple hidden' }) +
      moral(M('moral'), '埋め込みは学習される参照表：関連する単語は同じ方向を向くようになる'),
    steps: [
      { line: [2, 3, 4], say: 'ネットワークに必要なのは単語ではなく数値です。まず語彙の各単語に <b>ID</b> を振ります：cat = 0 … blue = 5。', run: function (a) {
        a.show(M(range(6).map(function (i) { return 'v' + i; })));
      }, wait: 2600 },
      { line: 8, say: '<b>one-hot</b> ベクトルは、ID の位置だけが 1 で残りはすべて 0 です。長くてほとんど空で、意味については何も表しません。', run: function (a) {
        a.show(M('oh'));
      }, wait: 2800 },
      { line: 5, say: '<b>埋め込み層</b>は、単語ごとに学習可能な行を 1 つ持つ表 E です。ここでは各行が 2 個の数値を持ち、小さなランダム値から始まります。', run: function (a) {
        a.show(M('tab')); emTable(a, EM_E0); emGrad(a, false);
      }, wait: 3000 },
      { line: [7, 8, 9], say: '入力「dog bus」は ID [1, 3] です。この層は<b>行 1 と行 3 を取り出す</b>だけです — one_hot @ E と同じ結果ですが、0 との掛け算をしません。', run: function (a) {
        emSel(a, [1, 3], 'dnn-m-pick'); a.show(M('lk'));
      }, wait: 3200 },
      { line: [12, 13, 14, 15, 16, 17, 18, 20], say: '学習ペアを 1 つ使います：dog と bus は一緒に現れない（y = 0）のに、p = σ(dog · bus) = ' + num(EM_P13) +
        '。勾配を受け取るのは<b>行 1 と行 3</b> だけで、他の行はそのままです。', run: function (a) {
        emSel(a, [1, 3], 'dnn-m-pick'); emGrad(a, true);
      }, wait: 3400 },
      { line: 5, say: '各行を向きとして描きます。最初はばらばらの方向を向いています：cos(cat, dog) = ' + num(ecos(EM_E0[0], EM_E0[1])) + '.', run: function (a) {
        emSel(a, [], 'dnn-m-pick'); emGrad(a, false);
        a.hide(M('oh lk')); a.show(M('rl cs cs1w'));
        a.rm(M('circ axes'), 'dnn-m-off');
        emPlace(a, EM_E0);
        a.rm(M(range(6).map(function (i) { return 'ray' + i; })), 'dnn-m-off');
        a.show(M(range(6).map(function (i) { return 'p' + i; }).concat(range(6).map(function (i) { return 'w' + i; }))));
      }, wait: 3000 },
      { line: [21, 22], say: '全 15 ペアで 20 ステップ学習します。一緒に現れる単語は同じ向きに揃います：cos(cat, dog) = <b>' + num(ecos(EM_E[0], EM_E[1])) +
        '</b> となり、損失は ' + num(EM_L0, 3) + ' → ' + num(EM_L1, 3) + '.', run: function (a) {
        emPlace(a, EM_E); emTable(a, EM_E);
        a.set(M('cs0'), num(ecos(EM_E[0], EM_E[1]))); a.set(M('cs1'), num(ecos(EM_E[0], EM_E[2])));
      }, wait: 3400 },
      { line: 23, say: '実際の埋め込みはずっと大きくなります。50,000 語 × 300 個の数値 = 重み <b>1,500 万</b>個で、多くの場合モデルで最大の層です。', run: function (a) {
        a.show(M('par'));
      }, wait: 3000 },
      { say: '同じ考え方で、商品、ユーザー、LLM のトークンのベクトルも作れます。', run: function (a) {
        a.hide(M('par')); a.show(M('moral'));
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dropout-regularization': {
      facts: [
        ['ドロップ率 p', '通常 0.1〜0.5。大きな全結合層では 0.5 前後、Transformer では 0.1'],
        ['inverted dropout', '学習中に残ったユニットを <code>1 / (1 − p)</code> 倍するので、テスト時には何も変えなくてよい'],
        ['サブネットワーク', 'n ユニットの層には 2ⁿ 通りのマスクがある。ドロップアウトは重みを共有する巨大なアンサンブルを学習する'],
        ['起源', 'Hinton、Srivastava らが提案（2012〜2014 年）']
      ],
      pitfalls: [
        '検証や推論の前に <code>model.eval()</code> を忘れること：予測がランダムなままになり、精度が実際より悪く見えます。',
        'すでに未学習の小さなモデルにドロップアウトを使うこと：学習を難しくするだけです。',
        'ドロップアウトを自作するときに、学習時とテスト時の両方でスケーリングしてしまうこと。'
      ],
      uses: [
        '画像分類器や表形式データのモデルの全結合層。',
        'Transformer：アテンションの重みや各サブレイヤーの後のドロップアウト（多くは p = 0.1）。',
        'モンテカルロ・ドロップアウト：テスト時もドロップアウトをオンのままにして何度も実行し、不確実性を推定します。'
      ],
      interview: [
        { q: '残ったユニットをなぜ 1/(1 − p) 倍するのですか？', a: '各ユニットの期待値を学習時とテスト時で同じにするためです。そうすればテスト時のネットワークは何も変える必要がなく、単にすべてのユニットを使えます。' },
        { q: 'ドロップアウトはなぜ過学習を減らすのですか？', a: '特定の相方ユニットがいないかもしれないので、ユニットはそれに頼れず、単独で機能する特徴を学習しなければなりません。結果として、間引いた多数のネットワークの平均のように振る舞います。' },
        { q: 'ドロップアウトとバッチ正規化はどう影響し合いますか？', a: 'ドロップアウトは学習時とテスト時で活性化の分散を変えるため、BatchNorm の統計量を乱すことがあります。よくある対策は、ドロップアウトを最後の BatchNorm 層の後に置くか、ドロップアウトを弱めることです。' }
      ]
    },

    'overfitting-curves': {
      facts: [
        ['未学習', '学習損失と検証損失がどちらも高く、近い：モデルが単純すぎるか、学習が足りない'],
        ['過学習', '学習損失は下がり続けるのに検証損失が上がる：差が広がる'],
        ['ペイシェンス', '早期終了が改善なしで何エポック待つか。3〜10 が一般的'],
        ['min_delta', '改善とみなす最小の減少幅。小さなノイズでカウンターがリセットされないようにする']
      ],
      pitfalls: [
        '検証セットを見ながら多くの設定を調整し、検証セットまで過学習させてしまうこと — 最終スコア用に別のテストセットを残しましょう。',
        '最良のチェックポイントの復元を忘れること：モデルは停止時点のエポックで終わり、それはすでに悪化した状態です。',
        'ペイシェンスが小さすぎるとノイズによる一時的な揺れで学習が止まり、大きすぎると計算が無駄になります。'
      ],
      uses: [
        'すべての学習実行：両方の曲線を記録し（TensorBoard、CSV、簡単なプロットなど）、何かを変える前に読み取ります。',
        'Keras の <code>EarlyStopping(patience=…, restore_best_weights=True)</code> や、他のライブラリの同様のコールバック。',
        'モデルサイズの選択：差が大きければデータか正則化を追加し、両方の損失が高ければモデルを大きくします。'
      ],
      interview: [
        { q: '学習曲線から未学習と過学習をどう見分けますか？', a: '未学習：両方の損失が高く、近い。過学習：学習損失は低く下がり続け、検証損失はそれより高く上昇しているので、差が広がる。' },
        { q: '早期終了は何をしますか？ また、なぜ最良の重みを復元するのですか？', a: '検証損失が決められたエポック数だけ改善しなかったら学習を止めます。最後のほうのエポックはすでに悪化しているので、最良のエポックのチェックポイントを読み込み直します。' },
        { q: '過学習を減らす方法を 4 つ挙げてください。', a: 'データを増やす（またはデータ拡張）、モデルを小さくする、ドロップアウトや重み減衰などの正則化、早期終了。' }
      ]
    },

    'lr-schedules': {
      facts: [
        ['ステップ減衰', '決まったエポックで学習率に係数（例：0.1 や 0.5）を掛ける'],
        ['コサイン減衰', '<code>lr = base · ½(1 + cos(π·t / T))</code>：base から 0 まで滑らかに下がる'],
        ['ウォームアップ', '最初の約 1〜5% のステップで線形に上げる。Transformer や大きなバッチでは標準'],
        ['One-cycle', '1 サイクルで上げてから下げる。高いピーク学習率で速く学習できることが多い']
      ],
      pitfalls: [
        'スケジュールをステップ単位で書いたのに <code>scheduler.step()</code> をエポックごとに 1 回呼ぶこと（またはその逆）。',
        'スケジュールの長さを実際の学習ステップ数に合わせる必要があるのを忘れること。',
        'バッチサイズを変えたのに、基本の学習率とウォームアップを調整しないこと。'
      ],
      uses: [
        'Transformer や LLM の学習：線形ウォームアップの後にコサイン減衰。',
        '画像分類器：決まったエポックでのステップ減衰、またはコサイン減衰。',
        'ファインチューニング：小さめの基本学習率に、短いウォームアップと線形減衰。'
      ],
      interview: [
        { q: '学習率をなぜ減衰させるのですか？', a: 'ミニバッチの勾配にはノイズがあります。大きな学習率は速く前進できますが、最小値の周りで跳ね回り続けます。後半に学習率を小さくするとそのノイズが減り、重みが落ち着きます。' },
        { q: 'ウォームアップはなぜ使うのですか？', a: '開始時は重みがランダムで、オプティマイザの統計量（Adam の 2 次モーメントなど）もまだ信頼できません。そこで大きなステップを踏むと学習が発散することがあります。短く徐々に上げることでそれを防ぎます。' },
        { q: 'ステップ減衰とコサイン、どちらを使いますか？', a: 'どちらも機能します。コサインは設定が少なく（全体の長さだけ）、急な変化もありません。ステップ減衰は単純で、古い画像系の論文でよく使われています。' }
      ]
    },

    'embedding-layers': {
      facts: [
        ['概要', '形状が（語彙サイズ, 次元）の行列。入力 ID が行を選ぶ'],
        ['等価な式', '<code>one_hot(ids) @ E</code> と同じだが、0 との掛け算をしない'],
        ['疎な勾配', 'バッチに含まれる ID の行だけが勾配を受け取る'],
        ['一般的なサイズ', '1 項目あたり 64〜1,024 個の数値。LLM では 2,048〜12,288']
      ],
      pitfalls: [
        '語彙外の ID：「unknown」用の行を確保するか、サブワードトークンを使います。',
        '非常にまれな単語は更新回数が少ないので、その行はランダムに近いままです。',
        '異なる 2 つのモデルの埋め込みを比べること：それぞれの空間は揃っていません。'
      ],
      uses: [
        'NLP モデルや LLM の最初の層としての単語・トークン埋め込み。',
        'レコメンダーシステム：ユーザーごと・商品ごとに 1 行を持ち、内積でスコア付けします。',
        '表形式モデルのカテゴリ特徴量（店舗 ID や国など）。'
      ],
      interview: [
        { q: '埋め込み層は線形層とどう違いますか？', a: '数学的には one-hot ベクトルに適用した線形層です。実際には表の参照なので、はるかに速く、勾配も疎になります。' },
        { q: '似た単語はなぜ似たベクトルになるのですか？', a: '一緒に高いスコアを持つべきベクトル（同じ文脈に現れる単語など）が同じ方向を向くように学習が進むからです。そのほうが損失が下がります。' },
        { q: '埋め込みのサイズはどう決めますか？', a: '項目を区別できる程度に大きく、手元のデータでうまく学習できる程度に小さくします。よくある目安は 50〜300 から始めて、検証データで調整することです。' }
      ]
    }
  });
})();
