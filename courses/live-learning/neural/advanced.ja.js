/* Neural Networks track — ADVANCED lessons: why hidden layers (XOR), optimizers
 * (SGD / Momentum / Adam), initialization & batch normalization.
 * Appended by the engine after the core lessons. Stage is 800 x 450 px.
 * Step `line` numbers are 0-indexed lines of `code`. Every number on stage comes from
 * fixed data or from the update equations in the code (computed once at load, no
 * runtime randomness), so a fast-forward (a.instant) lands on exactly the same picture
 * as live playback. SVG shapes are shown/hidden with `xnn-off` and reshaped by setting
 * their CSS `d`, which transitions smoothly. Classes live in advanced.css (xnn-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var neg = function (s) { return String(s).replace('-', '−'); };
  var fx = function (v, d) { return neg((Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d)); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };

  var pth = function (id, d, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var on = function (a, list) { a.rm(list, 'xnn-off'); };
  var off = function (a, list) { a.add(list, 'xnn-off'); };
  var seg = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2) + '"/>';
  };
  var poly = function (pts, close) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' ') + (close ? ' Z' : '');
  };

  var S = [];

  /* ======================= 1. Why hidden layers? (XOR) ======================= */
  var XP = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];          /* x1, x2, XOR target */
  var step = function (z) { return z > 0 ? 1 : 0; };
  var xpx = function (v) { return 60 + 180 * v; };
  var xpy = function (v) { return 285 - 180 * v; };
  var BOX = [[-0.25, -0.25], [1.25, -0.25], [1.25, 1.25], [-0.25, 1.25]];
  /* keep the part of a polygon where w·p + b >= 0 (Sutherland–Hodgman, one edge) */
  var clip = function (pg, w, b) {
    var out = [];
    pg.forEach(function (P, i) {
      var Q = pg[(i + 1) % pg.length];
      var fp = w[0] * P[0] + w[1] * P[1] + b, fq = w[0] * Q[0] + w[1] * Q[1] + b;
      if (fp >= 0) out.push(P);
      if ((fp >= 0) !== (fq >= 0)) {
        var t = fp / (fp - fq);
        out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]);
      }
    });
    return out;
  };
  var toPx = function (pts) { return pts.map(function (p) { return [xpx(p[0]), xpy(p[1])]; }); };
  var pad = function (pts, n) { pts = pts.slice(); while (pts.length < n) pts.push(pts[pts.length - 1]); return pts; };
  var shade = function (pg) { return poly(pad(toPx(pg), 6), true); };
  /* the boundary w·p + b = 0 inside the box: the two vertices clip() created on it */
  var bline = function (w, b) {
    var on0 = clip(BOX, w, b).filter(function (p) { return Math.abs(w[0] * p[0] + w[1] * p[1] + b) < 1e-9; });
    return poly(toPx(on0.slice(0, 2)));
  };
  var ATT = [{ w: [1, 1], b: -0.5 }, { w: [-1, -1], b: 1.5 }, { w: [1, -1], b: -0.5 }];
  ATT.forEach(function (t) {
    t.pred = XP.map(function (p) { return step(t.w[0] * p[0] + t.w[1] * p[1] + t.b); });
    t.ok = t.pred.filter(function (v, i) { return v === XP[i][2]; }).length;
    t.line = bline(t.w, t.b);
    t.shade = shade(clip(BOX, t.w, t.b));
  });
  /* the hidden layer: h1 = OR line, h2 = AND line; output = h1 AND NOT h2 */
  var HW = [{ w: [1, 1], b: -0.5 }, { w: [1, 1], b: -1.5 }], OW = [1, -1], OB = -0.5;
  var HV = XP.map(function (p) { return HW.map(function (h) { return step(h.w[0] * p[0] + h.w[1] * p[1] + h.b); }); });
  var YV = HV.map(function (h) { return step(OW[0] * h[0] + OW[1] * h[1] + OB); });
  var BAND = shade(clip(clip(BOX, HW[0].w, HW[0].b), [-1, -1], 1.5));
  var XN = { x1: [340, 150], x2: [340, 270], h1: [455, 150], h2: [455, 270], y: [565, 210] };
  var xnode = function (id, k, txt, cls) { return I(id, XN[k][0] - 23, XN[k][1] - 23, txt, { w: 46, h: 46, cls: 'xnn-neu ' + cls }); };
  var xedge = function (id, a, b) { return seg(id, XN[a][0], XN[a][1], XN[b][0], XN[b][1], 'xnn-edge xnn-off'); };
  var along = function (a, b, t) { return [XN[a][0] + t * (XN[b][0] - XN[a][0]), XN[a][1] + t * (XN[b][1] - XN[a][1])]; };
  var wchip = function (id, p, txt) { return I(id, Math.round(p[0] - 15), Math.round(p[1] - 10), txt, { w: 30, cls: 'xnn-w hidden' }); };
  var sgn = function (v) { return v > 0 ? '+' + v : neg(v); };
  var XOR_ROWS = range(4).map(function (i) {
    var p = XP[i];
    return '<div class="xnn-tr" id="xo-r' + i + '"><b>' + p[0] + '</b><b>' + p[1] + '</b><b class="xnn-tg">' + p[2] + '</b>' +
      '<b id="xo-h1-' + i + '">·</b><b id="xo-h2-' + i + '">·</b><b id="xo-y-' + i + '">·</b></div>';
  }).join('');
  var yCells = range(4).map(function (i) { return 'xo-y-' + i; }).join(' ');
  var dotsAll = range(4).map(function (i) { return 'xo-p' + i; }).join(' ');
  var attempt = function (a, k) {
    var t = ATT[k];
    setD(a, 'xo-line', t.line); setD(a, 'xo-sh', t.shade); on(a, 'xo-line xo-sh');
    a.set('xo-w1', sgn(t.w[0])); a.set('xo-w2', sgn(t.w[1])); a.set('xo-b', 'b = ' + sgn(t.b));
    a.rm(dotsAll, 'xnn-miss'); a.rm(yCells, 'xnn-ok xnn-bad');
    t.pred.forEach(function (v, i) {
      var good = v === XP[i][2];
      a.text('xo-y-' + i, String(v));
      a.add('xo-y-' + i, good ? 'xnn-ok' : 'xnn-bad');
      if (!good) { a.add('xo-p' + i, 'xnn-miss'); a.flash('xo-p' + i, 'shake'); }
    });
    a.set('xo-acc', 'ニューロン 1 つ: ' + t.ok + ' / 4 正解');
  };
  var hidCol = function (a, h) {
    range(4).forEach(function (i) { a.set('xo-h' + (h + 1) + '-' + i, String(HV[i][h])); });
  };

  S.push({
    id: 'xor-hidden-layers', title: 'なぜ隠れ層が必要か（XOR）', pillar: 'ネットワークの深さ', file: 'xor.py',
    tag: '1 つのニューロンは<b>直線を 1 本</b>しか引けません。XOR には 2 本必要です。<b>隠れ層</b>がそれを引き、出力層が組み合わせます。',
    code: [
      'import numpy as np',
      'X = np.array([[0, 0], [0, 1],',
      '              [1, 0], [1, 1]])',
      't = np.array([0, 1, 1, 0])        # XOR',
      'step = lambda z: (z > 0).astype(int)',
      '',
      '# one neuron = one straight line',
      'for w, b in [([1, 1], -0.5),',
      '             ([-1, -1], 1.5),',
      '             ([1, -1], -0.5)]:',
      '    p = step(X @ np.array(w) + b)',
      '    print((p == t).sum())     # 3 of 4',
      '',
      '# hidden layer: 2 neurons = 2 lines',
      'W1 = np.array([[1, 1],      # x1 -> h1, h2',
      '               [1, 1]])     # x2 -> h1, h2',
      'b1 = np.array([-0.5, -1.5])  # OR, AND',
      'H = step(X @ W1 + b1)',
      '',
      'w2, b2 = np.array([1, -1]), -0.5',
      'y = step(H @ w2 + b2)       # [0 1 1 0]',
      'print((y == t).all())       # True'
    ].join('\n'),
    html: svg(
      '<rect class="xnn-frame" x="15" y="60" width="270" height="270" rx="10"/>' +
      pth('xo-sh', ATT[0].shade, 'xnn-shade blue xnn-off') +
      seg('xo-gx', xpx(0), 60, xpx(0), 330, 'xnn-grid') + seg('xo-gy', 15, xpy(0), 285, xpy(0), 'xnn-grid') +
      pth('xo-line', ATT[0].line, 'xnn-line red xnn-off') +
      pth('xo-l1', bline(HW[0].w, HW[0].b), 'xnn-line green xnn-off') +
      pth('xo-l2', bline(HW[1].w, HW[1].b), 'xnn-line purple xnn-off') +
      xedge('xo-e1y', 'x1', 'y') + xedge('xo-e2y', 'x2', 'y') +
      xedge('xo-e11', 'x1', 'h1') + xedge('xo-e21', 'x2', 'h1') + xedge('xo-e12', 'x1', 'h2') + xedge('xo-e22', 'x2', 'h2') +
      xedge('xo-eh1', 'h1', 'y') + xedge('xo-eh2', 'h2', 'y')
    ) +
      I('xo-ax1', 268, 336, 'x₁', { cls: 'xnn-axl' }) + I('xo-ax2', 22, 64, 'x₂', { cls: 'xnn-axl' }) +
      [0, 1].map(function (v) { return I('xo-tx' + v, xpx(v) - 10, 336, String(v), { w: 20, cls: 'xnn-tick' }); }).join('') +
      [0, 1].map(function (v) { return I('xo-ty' + v, 0, xpy(v) - 7, String(v), { w: 12, cls: 'xnn-tick' }); }).join('') +
      I('xo-ll1', 196, 308, 'h₁', { cls: 'xnn-flab green hidden' }) +
      I('xo-ll2', 128, 66, 'h₂', { cls: 'xnn-flab purple hidden' }) +
      XP.map(function (p, i) {
        return I('xo-p' + i, xpx(p[0]) - 14, xpy(p[1]) - 14, String(p[2]), { w: 28, h: 28, cls: 'xnn-pt ' + (p[2] ? 'blue' : 'amber') + ' hidden' });
      }).join('') +
      I('xo-rule', 318, 62, 'ニューロン = step(w·x + b)', { cls: 'xnn-rule hidden' }) +
      xnode('xo-x1', 'x1', 'x₁', 'gray hidden') + xnode('xo-x2', 'x2', 'x₂', 'gray hidden') +
      xnode('xo-h1', 'h1', 'h₁', 'green hidden') + xnode('xo-h2', 'h2', 'h₂', 'purple hidden') +
      xnode('xo-y', 'y', 'y', 'blue hidden') +
      wchip('xo-w1', along('x1', 'y', 0.5), '+1') + wchip('xo-w2', along('x2', 'y', 0.5), '+1') +
      wchip('xo-v11', along('x1', 'h1', 0.55), '+1') + wchip('xo-v21', along('x2', 'h1', 0.6), '+1') +
      wchip('xo-v12', along('x1', 'h2', 0.6), '+1') + wchip('xo-v22', along('x2', 'h2', 0.55), '+1') +
      wchip('xo-u1', along('h1', 'y', 0.5), '+1') + wchip('xo-u2', along('h2', 'y', 0.5), '−1') +
      I('xo-b', 527, 238, 'b = −0.5', { w: 76, cls: 'xnn-bias hidden' }) +
      I('xo-hb1', 417, 104, 'b = −0.5', { w: 76, cls: 'xnn-bias green hidden' }) +
      I('xo-hb2', 417, 298, 'b = −1.5', { w: 76, cls: 'xnn-bias purple hidden' }) +
      I('xo-tt', 600, 60, '<div class="hd">真理値表</div><div class="xnn-tr xnn-th"><span>x₁</span><span>x₂</span><span>t</span>' +
        '<span class="green">h₁</span><span class="purple">h₂</span><span class="blue">y</span></div>' + XOR_ROWS, { w: 186, cls: 'card hidden' }) +
      I('xo-acc', 600, 252, 'ニューロン 1 つ: 3 / 4 正解', { w: 186, cls: 'xnn-acc amber hidden' }) +
      moral(392, '隠れ層は新しい直線（特徴量）を加え、積み重ねると非線形な領域を切り出せる'),
    steps: [
      { line: [1, 2, 3], say: 'XOR は、ちょうど 1 つの入力が 1 のときだけ 1 になります。青の点が 1、オレンジの点が 0 です。', run: function (a) {
        a.show(dotsAll + ' xo-tt');
      }, wait: 2400 },
      { line: [7, 10, 11], say: '1 つのニューロンは直線を 1 本引きます：<code>x₁ + x₂ − 0.5 &gt; 0</code> は (1, 1) を誤って 1 とします。', run: function (a) {
        a.show('xo-rule xo-x1 xo-x2 xo-y xo-w1 xo-w2 xo-b xo-acc'); on(a, 'xo-e1y xo-e2y');
        attempt(a, 0);
      }, wait: 3000 },
      { line: [8, 10, 11], say: '反転させて <code>−x₁ − x₂ + 1.5 &gt; 0</code> にすると、今度は (0, 0) を誤ります。やはり 4 つ中 3 つです。', run: function (a) {
        attempt(a, 1);
      }, wait: 2900 },
      { line: [9, 10, 11], say: '傾けて <code>x₁ − x₂ − 0.5 &gt; 0</code> にすると、(0, 1) を取りこぼします。4 つすべてを正しく分ける直線はありません。', run: function (a) {
        attempt(a, 2); a.flash('xo-acc', 'shake');
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '隠れニューロン <b>h₁</b> = step(x₁ + x₂ − 0.5) が直線 1 を引きます。これは OR です。', run: function (a) {
        off(a, 'xo-line xo-sh xo-e1y xo-e2y'); a.hide('xo-w1 xo-w2 xo-b xo-acc');
        a.rm(dotsAll, 'xnn-miss'); a.rm(yCells, 'xnn-ok xnn-bad'); a.text(yCells, '·');
        a.show('xo-h1 xo-v11 xo-v21 xo-hb1 xo-ll1'); on(a, 'xo-e11 xo-e21 xo-l1');
        hidCol(a, 0);
      }, wait: 2900 },
      { line: [14, 15, 16, 17], say: '隠れニューロン <b>h₂</b> = step(x₁ + x₂ − 1.5) が直線 2 を引きます。これは AND です。', run: function (a) {
        a.show('xo-h2 xo-v12 xo-v22 xo-hb2 xo-ll2'); on(a, 'xo-e12 xo-e22 xo-l2');
        hidCol(a, 1);
      }, wait: 2900 },
      { line: [19, 20], say: '出力 y = step(h₁ − h₂ − 0.5)：2 本の直線の<b>間</b>の帯でのみ 1 になります。', run: function (a) {
        a.show('xo-u1 xo-u2 xo-b'); a.text('xo-b', 'b = −0.5'); on(a, 'xo-eh1 xo-eh2');
        setD(a, 'xo-sh', BAND); on(a, 'xo-sh');
        YV.forEach(function (v, i) { a.set('xo-y-' + i, String(v)); });
      }, wait: 3000 },
      { line: 21, say: 'すべての行を確認します：y = 0, 1, 1, 0 は XOR と完全に一致します。4 つ中 4 つです。', run: function (a) {
        range(4).forEach(function (i) {
          a.later(i * 380, function () {
            a.add('xo-y-' + i, YV[i] === XP[i][2] ? 'xnn-ok' : 'xnn-bad');
            a.flash('xo-p' + i, 'pulse'); a.flash('xo-r' + i, 'changed');
          });
        });
        a.later(1600, function () {
          a.show('xo-acc'); a.set('xo-acc', '隠れ層: ' + YV.filter(function (v, i) { return v === XP[i][2]; }).length + ' / 4 ✓');
          tone(a, 'xo-acc', 'green');
        });
      }, wait: 3200 },
      { say: '各隠れニューロンは新しい特徴量です。次の層が特徴量を組み合わせ、曲がった非線形の境界を作ります。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Optimizers: SGD vs Momentum vs Adam ======================= */
  /* loss = ½(1·w1² + 40·w2²): a ravine 40x steeper across (w2) than along (w1).
   * Paths are produced by exactly the update equations in the code on the right. */
  var OA = [1, 40], OW0 = [-4.5, 0.8], ON = 25;
  var oGrad = function (w) { return [OA[0] * w[0], OA[1] * w[1]]; };
  var oLoss = function (w) { return 0.5 * (OA[0] * w[0] * w[0] + OA[1] * w[1] * w[1]); };
  var runSGD = function (lr) {
    var w = OW0.slice(), p = [w];
    range(ON).forEach(function () { var g = oGrad(w); w = [w[0] - lr * g[0], w[1] - lr * g[1]]; p.push(w); });
    return p;
  };
  var runMom = function (lr, b) {
    var w = OW0.slice(), v = [0, 0], p = [w];
    range(ON).forEach(function () {
      var g = oGrad(w);
      v = [b * v[0] + g[0], b * v[1] + g[1]];
      w = [w[0] - lr * v[0], w[1] - lr * v[1]]; p.push(w);
    });
    return p;
  };
  var runAdam = function (lr) {
    var b1 = 0.9, b2 = 0.999, eps = 1e-8, w = OW0.slice(), m = [0, 0], s = [0, 0], p = [w];
    for (var t = 1; t <= ON; t++) {
      var g = oGrad(w);
      m = m.map(function (x, k) { return b1 * x + (1 - b1) * g[k]; });
      s = s.map(function (x, k) { return b2 * x + (1 - b2) * g[k] * g[k]; });
      var tt = t;
      w = w.map(function (x, k) {
        var mh = m[k] / (1 - Math.pow(b1, tt)), sh = s[k] / (1 - Math.pow(b2, tt));
        return x - lr * mh / (Math.sqrt(sh) + eps);
      });
      p.push(w);
    }
    return p;
  };
  var OPT = [
    { id: 'sgd', name: 'SGD', hp: 'η 0.045', eq: 'w ← w − η·g', tone: 'red', pts: runSGD(0.045) },
    { id: 'mom', name: 'Momentum', hp: 'η 0.02 · β 0.8', eq: 'v ← β·v + g ; w ← w − η·v', tone: 'blue', pts: runMom(0.02, 0.8) },
    { id: 'adam', name: 'Adam', hp: 'η 0.2', eq: 'w ← w − η·m̂ / (√ŝ + ε)', tone: 'purple', pts: runAdam(0.2) }
  ];
  OPT.forEach(function (o) { o.loss = o.pts.map(oLoss); });
  var opx = function (v) { return 400 + 75 * v; };
  var opy = function (v) { return 200 - 140 * v; };
  var oPath = function (pts, k) {
    return poly(range(ON + 1).map(function (i) { var p = pts[Math.min(i, k)]; return [opx(p[0]), opy(p[1])]; }));
  };
  var lossTxt = function (v) { return v >= 10 ? v.toFixed(2) : v.toFixed(3); };
  var FRAMES = [1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 20, 25];
  var oAt = function (a, j, k) {
    var o = OPT[j], p = o.pts[k];
    setD(a, 'op-p' + j, oPath(o.pts, k));
    a.move('op-b' + j, f1(opx(p[0]) - 7), f1(opy(p[1]) - 7));
    a.text('op-k' + j, String(k));
    a.text('op-l' + j, lossTxt(o.loss[k]));
  };
  var oRun = function (a, j, frames, dt) {
    on(a, 'op-p' + j); a.show('op-b' + j); a.add('op-c' + j, 'glow');
    frames.forEach(function (k, n) { a.later(n * dt, function () { oAt(a, j, k); }); });
    a.later(frames.length * dt, function () { a.rm('op-c' + j, 'glow'); a.flash('op-l' + j, 'changed'); });
  };
  var LEVELS = [0.05, 0.3, 1, 2.5, 5, 10, 22.93];
  var gS = oGrad(OW0), gLen = Math.sqrt(Math.pow(75 * gS[0], 2) + Math.pow(140 * gS[1], 2));
  var GA = [opx(OW0[0]), opy(OW0[1])];
  var GB = [GA[0] - 90 * 75 * gS[0] / gLen, GA[1] + 90 * 140 * gS[1] / gLen];
  var best = OPT.reduce(function (b, o, j) { return o.loss[ON] < OPT[b].loss[ON] ? j : b; }, 0);

  S.push({
    id: 'optimizers', title: 'オプティマイザ：SGD と Momentum と Adam', pillar: '学習', file: 'optimizers.py',
    tag: '同じ損失、同じ開始点：素の <b>SGD</b> はジグザグに進み、<b>Momentum</b> は谷に沿って加速し、<b>Adam</b> はパラメータごとにステップ幅を調整します。',
    code: [
      'import numpy as np',
      'A = np.array([1.0, 40.0])   # curvature',
      'def grad(w):        # loss = ½·Σ A·w²',
      '    return A * w',
      'w0 = np.array([-4.5, 0.8])',
      '',
      'def sgd(w, lr=0.045, n=25):',
      '    for _ in range(n):',
      '        w = w - lr * grad(w)',
      '    return w',
      '',
      'def momentum(w, lr=0.02, b=0.8, n=25):',
      '    v = np.zeros(2)',
      '    for _ in range(n):',
      '        v = b * v + grad(w)',
      '        w = w - lr * v',
      '    return w',
      '',
      'def adam(w, lr=0.2, n=25, b1=0.9,',
      '         b2=0.999, eps=1e-8):',
      '    m, s = np.zeros(2), np.zeros(2)',
      '    for t in range(1, n + 1):',
      '        g = grad(w)',
      '        m = b1 * m + (1 - b1) * g',
      '        s = b2 * s + (1 - b2) * g * g',
      '        mh = m / (1 - b1 ** t)',
      '        sh = s / (1 - b2 ** t)',
      '        w = w - lr*mh/(np.sqrt(sh)+eps)',
      '    return w'
    ].join('\n'),
    html: svg(
      '<clipPath id="op-clip"><rect x="20" y="60" width="500" height="280" rx="10"/></clipPath>' +
      '<rect class="xnn-frame" x="20" y="60" width="500" height="280" rx="10"/>' +
      '<g clip-path="url(#op-clip)">' + LEVELS.map(function (c, k) {
        var r = Math.sqrt(2 * c);
        return '<ellipse class="xnn-ell" style="opacity:' + (0.95 - k * 0.1).toFixed(2) + '" cx="400" cy="200" rx="' + f1(75 * r) + '" ry="' + f1(140 * r / Math.sqrt(40)) + '"/>';
      }).join('') + '</g>' +
      wire('op-to', 'M ' + f1(GA[0] + 10) + ' ' + f1(GA[1] + 3) + ' L 388 197', { cls: 'dashed xnn-aim', marker: 'none' }) +
      wire('op-g', 'M ' + f1(GA[0]) + ' ' + f1(GA[1] + 8) + ' L ' + f1(GB[0]) + ' ' + f1(GB[1]), { cls: 'xnn-garr amber' }) +
      OPT.map(function (o, j) { return pth('op-p' + j, oPath(o.pts, 0), 'xnn-path ' + o.tone + ' xnn-off'); }).join('')
    ) +
      I('op-ax1', 492, 344, 'w₁', { cls: 'xnn-axl' }) + I('op-ax2', 28, 66, 'w₂', { cls: 'xnn-axl' }) +
      I('op-min', 389, 189, '', { w: 22, h: 22, cls: 'xnn-min green hidden' }) +
      I('op-minl', 372, 226, 'minimum', { w: 56, cls: 'xnn-tick hidden' }) +
      I('op-st', f1(GA[0] - 8), f1(GA[1] - 8), '', { w: 16, h: 16, cls: 'xnn-start hidden' }) +
      I('op-stl', 84, 64, '開始点 (−4.5, 0.8) · 損失 ' + lossTxt(oLoss(OW0)), { cls: 'label hidden' }) +
      I('op-gl', f1(GB[0] + 10), f1(GB[1] - 30), '−∇L', { cls: 'xnn-flab amber hidden' }) +
      OPT.map(function (o, j) { return I('op-b' + j, f1(GA[0] - 7), f1(GA[1] - 7), '', { w: 14, h: 14, cls: 'xnn-ball ' + o.tone + ' hidden' }); }).join('') +
      OPT.map(function (o, j) {
        return I('op-c' + j, 546, 52 + j * 98, '<div class="hd">' + o.name + ' <small>' + o.hp + '</small></div>' +
          '<div class="xnn-eq">' + o.eq + '</div>' +
          '<div class="field"><i>ステップ <span id="op-k' + j + '">0</span> · 損失</i><b id="op-l' + j + '">' + lossTxt(o.loss[0]) + '</b></div>',
          { w: 238, cls: 'card ' + o.tone + ' hidden' });
      }).join('') +
      moral(392, 'Momentum と Adam はジグザグを抑え、谷底に沿って速く進む'),
    steps: [
      { line: [1, 2, 3], say: '谷：損失 ½(w₁² + 40·w₂²) は、谷を横切る方向（w₂）が谷に沿う方向（w₁）より 40 倍急です。', run: function (a) {
        a.show('op-min op-minl op-st op-stl');
      }, wait: 2600 },
      { line: [2, 3, 4], say: '開始点では、−勾配は最小値の方向ではなく、ほぼ谷をまっすぐ横切る方向を向いています。', run: function (a) {
        a.draw('op-g op-to'); a.show('op-gl');
      }, wait: 2800 },
      { line: [6, 7, 8], say: 'SGD は −η·g の方向に進みます：急な壁の間で跳ね返り、谷底に沿ってはゆっくりとしか進みません。', run: function (a) {
        a.show('op-c0'); oRun(a, 0, FRAMES, 260);
      }, wait: 4300 },
      { line: [11, 12, 13, 14, 15], say: 'Momentum は速度を保持します：横方向の揺れは打ち消し合い、谷に沿った速度が増していきます。', run: function (a) {
        a.add('op-g op-to', 'xnn-faint'); a.hide('op-gl');
        a.show('op-c1'); oRun(a, 1, FRAMES, 260);
      }, wait: 4300 },
      { line: [22, 23, 24, 25, 26, 27], say: 'Adam の最初のステップでは、w₁ と w₂ をそれぞれちょうど η = 0.2 ずつ動かします：パラメータごとに m̂/√ŝ = ±1 です。', run: function (a) {
        a.show('op-c2'); on(a, 'op-p2'); a.show('op-b2'); oAt(a, 2, 1); a.flash('op-b2', 'pulse');
      }, wait: 3000 },
      { line: [24, 26, 27], say: '√ŝ（g の移動 RMS）で割ることで、急な方向のステップを小さくし、平らな方向のステップを大きく保ちます。', run: function (a) {
        oRun(a, 2, FRAMES.slice(1), 260);
      }, wait: 4200 },
      { line: [8, 15, 27], say: '損失 ' + lossTxt(oLoss(OW0)) + 'から 25 ステップ後：SGD ' + lossTxt(OPT[0].loss[ON]) + '、Momentum ' +
        lossTxt(OPT[1].loss[ON]) + '、Adam ' + lossTxt(OPT[2].loss[ON]) + '.', run: function (a) {
        a.add('op-c' + best, 'glow'); OPT.forEach(function (o, j) { a.flash('op-l' + j, 'changed'); });
      }, wait: 3200 },
      { say: '勾配は同じでも更新が賢い：Momentum と適応的なステップは、はるかに早く底に到達します。', run: function (a) {
        a.rm('op-c' + best, 'glow'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Initialization & Normalization ======================= */
  /* activation std after each of 10 ReLU layers (n = 100 units, batch of 100, W ~ N(0, σ²)),
   * simulated once offline with a fixed seed — the same loop as run() in the code */
  var INIT = [
    { key: 'small', lab: 'σ = 0.05', tone: 'blue', gain: '×0.35 / 層',
      std: [0.294, 0.105, 0.0345, 0.0119, 0.00387, 0.00126, 0.000472, 0.000184, 0.0000726, 0.0000249] },
    { key: 'large', lab: 'σ = 0.40', tone: 'red', gain: '×2.8 / 層',
      std: [2.29, 6.38, 17.5, 46.7, 128, 381, 1090, 2890, 7940, 18900] },
    { key: 'he', lab: 'He: σ = √(2/n) = 0.14', tone: 'green', gain: '×1.0 / 層',
      std: [0.828, 0.801, 0.809, 0.812, 0.787, 0.729, 0.744, 0.775, 0.799, 0.773] },
    { key: 'bn', lab: 'σ = 0.40 + BatchNorm', tone: 'purple', gain: 'std ≈ 0.58',
      std: [0.586, 0.582, 0.586, 0.585, 0.584, 0.584, 0.585, 0.591, 0.584, 0.593] }
  ];
  var CY = 195, DK = 22;                       /* y of std = 1, px per decade */
  var icx = function (l) { return 66 + 40 * l; };
  var iTop = function (v) { return CY - DK * Math.log10(v); };
  var iBar = function (l, v) {
    var x0 = icx(l) - 12, x1 = icx(l) + 12, t = f1(iTop(v));
    return 'M ' + x0 + ' ' + CY + ' L ' + x1 + ' ' + CY + ' L ' + x1 + ' ' + t + ' L ' + x0 + ' ' + t + ' Z';
  };
  var iFmt = function (v) {
    if (v >= 1000) { var e = Math.floor(Math.log10(v)); return (v / Math.pow(10, e)).toFixed(1) + 'e' + e; }
    if (v >= 10) return String(Math.round(v));
    if (v >= 1) return v.toFixed(1);
    if (v >= 0.01) return v.toFixed(2);
    var e2 = Math.floor(Math.log10(v)), m = Math.round(v / Math.pow(10, e2));
    if (m === 10) { m = 1; e2 += 1; }
    return m + 'e' + neg(e2);
  };
  var barIds = range(10).map(function (l) { return 'in-b' + l; }).join(' ');
  var valIds = range(10).map(function (l) { return 'in-v' + l; }).join(' ');
  var iShow = function (a, c, dt) {
    var cfg = INIT[c];
    tone(a, barIds + ' in-title', cfg.tone);
    a.set('in-title', cfg.lab);
    range(4).forEach(function (k) { a.rm('in-f' + k, 'xnn-hot'); });
    a.show('in-f' + c); a.add('in-f' + c, 'xnn-hot');
    range(10).forEach(function (l) {
      a.later(l * dt, function () {
        var v = cfg.std[l];
        setD(a, 'in-b' + l, iBar(l, v)); on(a, 'in-b' + l);
        a.text('in-v' + l, iFmt(v)); a.show('in-v' + l);
        a.move('in-v' + l, icx(l) - 22, f1(v >= 1 ? iTop(v) - 17 : iTop(v) + 3));
      });
    });
  };
  /* batch norm on one unit over a mini-batch of 4 */
  var BX = [2, 6, 10, 14];
  var BMU = BX.reduce(function (s, v) { return s + v; }, 0) / BX.length;
  var BVAR = BX.reduce(function (s, v) { return s + (v - BMU) * (v - BMU); }, 0) / BX.length;
  var BSD = Math.sqrt(BVAR + 1e-5);
  var BH = BX.map(function (v) { return (v - BMU) / BSD; });
  var GAM = 2, BET = 1;
  var BY = BH.map(function (v) { return GAM * v + BET; });
  var ROWS = [
    { y: 222, px: function (v) { return 495 + 17.5 * v; }, vals: BX, d: 0, band: [BMU - Math.sqrt(BVAR), BMU + Math.sqrt(BVAR)],
      head: 'BatchNorm の入力 x · μ = ' + fx(BMU, 0) + ', σ = ' + fx(BSD, 2), ticks: [0, 8, 16] },
    { y: 276, px: function (v) { return 635 + 70 * v; }, vals: BH, d: 2, band: [-1, 1],
      head: 'x̂ = (x − μ) / σ · 平均 0、標準偏差 1', ticks: [-2, 0, 2] },
    { y: 330, px: function (v) { return 595 + 40 * v; }, vals: BY, d: 2, band: [BET - GAM, BET + GAM],
      head: 'y = γ·x̂ + β · γ = ' + GAM + ', β = ' + BET, ticks: [-2, 1, 4] }
  ];
  var bnRow = function (r, k) {
    var ly = r.y + 26;
    return I('bn-h' + k, 492, r.y, r.head, { cls: 'xnn-bnh hidden' }) +
      I('bn-band' + k, f1(r.px(r.band[0])), ly - 7, '', { w: +f1(r.px(r.band[1]) - r.px(r.band[0])), h: 14, cls: 'xnn-band ' + ['amber', 'green', 'purple'][k] + ' hidden' }) +
      I('bn-ax' + k, 495, ly - 1, '', { w: 280, h: 2, cls: 'xnn-rule-l hidden' }) +
      I('bn-mu' + k, 634, ly - 9, '', { w: 2, h: 18, cls: 'xnn-mu hidden' }) +
      r.vals.map(function (v, i) {
        return I('bn-d' + k + '-' + i, f1(r.px(v) - 7), ly - 7, '', { w: 14, h: 14, cls: 'xnn-ball ' + ['amber', 'green', 'purple'][k] + ' hidden' }) +
          I('bn-t' + k + '-' + i, f1(r.px(v) - 22), ly + 9, fx(v, r.d), { w: 44, cls: 'xnn-tick hidden' });
      }).join('');
  };
  var rowIds = function (k) {
    return ['bn-h' + k, 'bn-band' + k, 'bn-ax' + k, 'bn-mu' + k].concat(range(4).map(function (i) { return 'bn-t' + k + '-' + i; })).join(' ');
  };
  var rowIn = function (a, k) {
    a.show(rowIds(k));
    range(4).forEach(function (i) {
      if (k === 0) a.show('bn-d0-' + i);
      else a.spawn('bn-d' + k + '-' + i, 'bn-d' + (k - 1) + '-' + i);
    });
  };

  S.push({
    id: 'init-normalization', title: '初期化と正規化', pillar: '学習の安定性', file: 'init_norm.py',
    tag: '重みのスケールが悪いと、信号は層を経るごとに<b>消失</b>または<b>爆発</b>します。He/Xavier 初期化と <b>Batch Normalization</b> が信号を適切な範囲に保ちます。',
    code: [
      'import numpy as np',
      'rng = np.random.default_rng(0)',
      'n = 100                          # width',
      'x = rng.standard_normal((n, n))  # batch',
      '',
      'def run(sigma, bn=False):',
      '    h, stds = x, []',
      '    for _ in range(10):          # layers',
      '        W = rng.normal(0, sigma, (n, n))',
      '        z = h @ W',
      '        if bn: z = batch_norm(z, 1, 0)',
      '        h = np.maximum(0, z)     # ReLU',
      '        stds.append(h.std())',
      '    return stds',
      '',
      'run(0.05)            # vanishes',
      'run(0.40)            # explodes',
      'run(np.sqrt(2 / n))  # He init: stable',
      '# tanh nets: Xavier, sigma = sqrt(1/n)',
      '',
      'def batch_norm(x, gamma, beta, eps=1e-5):',
      '    mu = x.mean(axis=0)     # per unit',
      '    var = x.var(axis=0)',
      '    x_hat = (x - mu) / np.sqrt(var + eps)',
      '    return gamma * x_hat + beta',
      '',
      'a = np.array([2., 6., 10., 14.])',
      'batch_norm(a, gamma=2.0, beta=1.0)',
      'run(0.40, bn=True)   # stable again'
    ].join('\n'),
    html: svg(
      seg('in-yax', 40, 84, 40, 300, 'xnn-axis') +
      seg('in-one', 40, CY, 460, CY, 'xnn-axis xnn-dash') +
      range(10).map(function (l) { return pth('in-b' + l, iBar(l, 1), 'xnn-bar xnn-off'); }).join('')
    ) +
      I('in-title', 50, 48, 'activation std per layer', { cls: 'chip hidden' }) +
      [[4, '10⁴'], [2, '10²'], [0, '1'], [-2, '10⁻²'], [-4, '10⁻⁴']].map(function (t) {
        return I('in-ty' + (t[0] + 4), 2, CY - DK * t[0] - 7, t[1], { w: 34, cls: 'xnn-tick xnn-r' });
      }).join('') +
      range(10).map(function (l) { return I('in-lx' + l, icx(l) - 10, 322, String(l + 1), { w: 20, cls: 'xnn-tick' }); }).join('') +
      I('in-lxl', 2, 322, 'layer', { w: 34, cls: 'xnn-tick xnn-r' }) +
      range(10).map(function (l) { return I('in-v' + l, icx(l) - 22, CY + 3, '', { w: 44, cls: 'xnn-tick xnn-val hidden' }); }).join('') +
      I('in-cfg', 480, 52, '<div class="hd">W ~ N(0, σ²) · n = 100</div>' +
        INIT.map(function (c, k) {
          return '<div class="xnn-cf ' + c.tone + ' hidden" id="in-f' + k + '"><i>' + c.lab + '</i><b>' + c.gain + '</b></div>';
        }).join(''), { w: 304, cls: 'card hidden' }) +
      ROWS.map(bnRow).join('') +
      moral(392, '適切な初期化 + 正規化で信号を範囲内に保つ → より速く安定した学習'),
    steps: [
      { line: [2, 3, 5, 6, 7, 8, 9, 10, 11, 12], say: 'バッチを 10 層の ReLU に通し、各層の後の活性化の標準偏差を記録します。', run: function (a) {
        a.show('in-title in-cfg');
      }, wait: 2400 },
      { line: [8, 15], say: 'σ = 0.05：各層で信号が約 0.35 倍に縮み、10 層目では標準偏差が ' + iFmt(INIT[0].std[9]) + '.', run: function (a) {
        iShow(a, 0, 180);
      }, wait: 3600 },
      { line: [8, 16], say: 'σ = 0.4：各層で約 2.8 倍に増え、10 層目では標準偏差が約' + Math.round(INIT[1].std[9]).toLocaleString('en-US') + '.', run: function (a) {
        iShow(a, 1, 180);
      }, wait: 3600 },
      { line: [17, 18], say: 'He 初期化 σ = √(2/n) ≈ 0.14 なら、どの層でも標準偏差は約 0.8 に保たれます（tanh では Xavier が同じ役割を果たします）。', run: function (a) {
        iShow(a, 2, 180);
      }, wait: 3600 },
      { line: [20, 26], say: 'BatchNorm はミニバッチ全体で 1 つのユニットを見ます：x = 2, 6, 10, 14（μ = ' + fx(BMU, 0) + ', σ = ' + fx(BSD, 2) + ').', run: function (a) {
        rowIn(a, 0);
      }, wait: 3000 },
      { line: [21, 22, 23], say: '正規化：x̂ = (x − μ)/σ = ' + BH.map(function (v) { return fx(v, 2); }).join(', ') + ' — 平均 0、標準偏差 1。', run: function (a) {
        rowIn(a, 1);
      }, wait: 3200 },
      { line: [24, 27], say: '次に学習済みのスケールとシフトを適用します：y = γ·x̂ + β = ' + BY.map(function (v) { return fx(v, 2); }).join(', ') + '.', run: function (a) {
        rowIn(a, 2);
      }, wait: 3200 },
      { line: [10, 28], say: 'すべての層に BatchNorm を入れると、σ = 0.4 でも標準偏差は約 0.58 に保たれ、何も爆発しません。', run: function (a) {
        iShow(a, 3, 180);
      }, wait: 3600 },
      { say: 'スケールの整った層は勾配を使える状態に保つため、大きな学習率でより速く安定して学習できます。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
