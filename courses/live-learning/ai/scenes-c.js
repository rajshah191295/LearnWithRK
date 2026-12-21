/* AI & Machine Learning track, part C — convolution, CNN pipeline, word embeddings.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed here from the same fixed data the code describes, and every
 * step's end state comes from static data, so fast-forward (a.instant) lands on exactly the same
 * picture as live playback. CSS classes for these scenes live in track-c.css (aic-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* number → display text with a real minus sign */
  var num = function (v, d) {
    var s = d === undefined ? String(v) : v.toFixed(d);
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  };
  var line = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '"/>';
  };

  var S = [];

  /* ======================= 1. Convolution ======================= */
  /* img: 6x6, 10 = bright, 0 = dark; k: vertical-edge kernel; out: 4x4 valid conv, stride 1 */
  var CV = { px: 42, ix: 30, iy: 72, kx: 355, ky: 72, ks: 40, ox: 572, oy: 72, os: 48 };
  var IMG = range(6).map(function () { return [10, 10, 10, 0, 0, 0]; });
  var KER = range(3).map(function () { return [1, 0, -1]; });
  var patchProd = function (i, j) {
    return range(3).map(function (r) { return range(3).map(function (c) { return IMG[i + r][j + c] * KER[r][c]; }); });
  };
  var OUT = range(4).map(function (i) {
    return range(4).map(function (j) {
      return patchProd(i, j).reduce(function (s, row) { return s + row.reduce(function (t, v) { return t + v; }, 0); }, 0);
    });
  }); /* every row = [0, 30, 30, 0] */
  var kTxt = function (v) { return v < 0 ? '(' + num(v) + ')' : String(v); };
  var cvPos = function (a, i, j) {
    a.move('cv-win', CV.ix + CV.px * j - 2, CV.iy + CV.px * i - 2);
    range(3).forEach(function (r) {
      range(3).forEach(function (c) {
        var id = 'cv-q-' + r + '-' + c, p = IMG[i + r][j + c] * KER[r][c];
        a.text(id, IMG[i + r][j + c] + '×' + kTxt(KER[r][c]));
        tone(a, id, p > 0 ? 'blue' : p < 0 ? 'red' : 'gray');
      });
    });
    a.text('cv-prod-h', 'patch at (' + i + ', ' + j + ') × k');
    a.text('cv-sum', '…');
  };
  var cvOut = function (a, i, j, fx) {
    var id = 'cv-o-' + i + '-' + j, v = OUT[i][j];
    a.text('cv-sum', num(v));
    a.text(id, num(v)); a.add(id, 'aic-fill'); tone(a, id, v > 0 ? 'amber' : 'gray');
    a.text('cv-eq-t', 'out[' + i + ', ' + j + '] = ' + num(v));
    if (fx) { a.flash(id, 'pulse'); a.flash('cv-sum', 'changed'); }
  };
  var cvStep = function (i, j) {
    return function (a) {
      cvPos(a, i, j);
      a.later(900, function () { cvOut(a, i, j, true); a.send('cv-sum', 'cv-o-' + i + '-' + j, num(OUT[i][j])); });
    };
  };
  var CV_REST = [];
  range(4).forEach(function (i) { range(4).forEach(function (j) { if (i > 0 || j > 2) CV_REST.push([i, j]); }); });

  S.push({
    id: 'convolution', title: 'Convolution', pillar: 'Computer vision', file: 'conv2d.py',
    tag: 'Slide a small <b>filter</b> over the image; at every stop, multiply and sum — the result maps where a pattern appears.',
    code: [
      'import numpy as np',
      '',
      '# 6x6 image: bright left, dark right',
      'img = np.array([[10, 10, 10, 0, 0, 0]] * 6)',
      '',
      'k = np.array([[1, 0, -1],   # vertical',
      '              [1, 0, -1],   # edge',
      '              [1, 0, -1]])  # detector',
      '',
      'out = np.zeros((4, 4))      # 6 - 3 + 1',
      'for i in range(4):',
      '    for j in range(4):      # stride 1',
      '        patch = img[i:i+3, j:j+3]',
      '        out[i, j] = np.sum(patch * k)',
      '',
      'print(out)  # 30s where the edge is'
    ].join('\n'),
    html: I('cv-l0', CV.ix, 44, 'image <b>img</b> · 6×6', { cls: 'label' }) +
      I('cv-l1', CV.kx, 44, 'kernel <b>k</b> · 3×3', { cls: 'label hidden' }) +
      I('cv-l2', CV.ox, 44, 'feature map <b>out</b> · 4×4', { cls: 'label hidden' }) +
      range(6).map(function (i) {
        return range(6).map(function (j) {
          var v = IMG[i][j];
          return I('cv-p-' + i + '-' + j, CV.ix + CV.px * j, CV.iy + CV.px * i, String(v), { w: CV.px, h: CV.px, cls: 'aic-px ' + (v ? 'aic-hi' : 'aic-lo') });
        }).join('');
      }).join('') +
      I('cv-edge', CV.ix + CV.px * 3 - 3, CV.iy - 8, '', { w: 6, h: CV.px * 6 + 16, cls: 'aic-edgebar hidden' }) +
      I('cv-win', CV.ix - 2, CV.iy - 2, range(9).map(function (n) {
        return '<i>×' + num(KER[Math.floor(n / 3)][n % 3]) + '</i>';
      }).join(''), { w: CV.px * 3 + 4, h: CV.px * 3 + 4, cls: 'aic-win hidden' }) +
      range(3).map(function (r) {
        return range(3).map(function (c) {
          var v = KER[r][c];
          return I('cv-k-' + r + '-' + c, CV.kx + CV.ks * c, CV.ky + CV.ks * r, num(v), { w: CV.ks, h: CV.ks, cls: 'aic-kc hidden ' + (v > 0 ? 'blue' : v < 0 ? 'red' : 'gray') });
        }).join('');
      }).join('') +
      I('cv-prod', 290, 208, '<div class="hd" id="cv-prod-h">patch × k</div><div class="aic-pgrid">' +
        range(9).map(function (n) { return '<span id="cv-q-' + Math.floor(n / 3) + '-' + (n % 3) + '" class="aic-q gray">·</span>'; }).join('') +
        '</div><div class="aic-sum">np.sum = <b id="cv-sum">…</b></div>', { w: 250, cls: 'card amber hidden' }) +
      range(4).map(function (i) {
        return range(4).map(function (j) {
          return I('cv-o-' + i + '-' + j, CV.ox + CV.os * j, CV.oy + CV.os * i, '', { w: CV.os, h: CV.os, cls: 'aic-fm hidden' });
        }).join('');
      }).join('') +
      I('cv-hl', CV.ox + CV.os - 4, CV.oy - 4, '', { w: CV.os * 2 + 8, h: CV.os * 4 + 8, cls: 'aic-hl hidden' }) +
      I('cv-eq', CV.ox - 10, 286, '<span class="chip big" id="cv-eq-t">out[0, 0] = 0</span>', { w: 212, cls: 'aic-center hidden' }) +
      I('cv-note', CV.ox - 10, 338, 'bright → dark edge = <b>30</b>', { w: 212, cls: 'label aic-center hidden' }) +
      moral(396, 'Convolution = one small filter, slid everywhere, multiply-and-sum at every stop'),
    steps: [
      { line: 3, say: 'A 6×6 grayscale image: bright pixels (<b>10</b>) on the left, dark (<b>0</b>) on the right.', run: function (a) {
        a.flash('cv-p-0-2 cv-p-0-3');
      }, wait: 2200 },
      { line: [5, 6, 7], say: 'The 3×3 <b>kernel</b>: +1 on the left column, −1 on the right — it reacts to vertical edges.', run: function (a) {
        a.show('cv-l1'); range(3).forEach(function (r) { range(3).forEach(function (c) { a.show('cv-k-' + r + '-' + c); }); });
        a.show('cv-l2');
        range(4).forEach(function (i) { range(4).forEach(function (j) { a.show('cv-o-' + i + '-' + j); }); });
      }, wait: 2600 },
      { line: [12, 13], say: 'At (0, 0) the patch is all bright: 10 − 10 in every row, so the sum is <b>0</b>.', run: function (a) {
        a.show('cv-win cv-prod cv-eq'); a.add('cv-win', 'glow');
        cvStep(0, 0)(a);
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'Slide one pixel right (stride 1): the −1 column now sees dark pixels, so the sum is <b>30</b>.', run: cvStep(0, 1), wait: 3000 },
      { line: [12, 13], say: 'At (0, 2) the edge is still under the kernel: 10·1 + 0·(−1) per row = <b>30</b>.', run: cvStep(0, 2), wait: 3000 },
      { line: [10, 11, 12, 13], say: 'The same multiply-and-sum runs at every remaining position — 16 values in all.', run: function (a) {
        a.add('cv-win', 'aic-fast');
        CV_REST.forEach(function (p, n) {
          a.later(n * 230, function () { cvPos(a, p[0], p[1]); cvOut(a, p[0], p[1], false); });
        });
      }, wait: 4200 },
      { line: 15, say: 'The feature map lights up exactly where the edge is: columns of <b>30</b>, zeros elsewhere.', run: function (a) {
        a.hide('cv-win'); a.show('cv-edge cv-hl cv-note');
        range(4).forEach(function (i) { [1, 2].forEach(function (j) { a.add('cv-o-' + i + '-' + j, 'glow'); tone(a, 'cv-o-' + i + '-' + j, 'green'); }); });
        a.text('cv-eq-t', 'out[:, 1:3] = 30');
        a.add('cv-prod', 'dim');
      }, wait: 3000 },
      { say: 'A different kernel finds other patterns: horizontal edges, corners, blobs.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. CNN Pipeline ======================= */
  /* An 8x8 sketch of the "7" stands in for 28x28; 3x3 valid conv → 6x6 (26x26), 2x2 pool → 3x3 (13x13). */
  var SEVEN = [
    '01111110',
    '00000110',
    '00001100',
    '00001000',
    '00011000',
    '00010000',
    '00110000',
    '00100000'
  ].map(function (r) { return r.split('').map(Number); });
  var KS = [
    [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]],   /* horizontal line */
    [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]],   /* vertical line */
    [[-1, -1, 2], [-1, 2, -1], [2, -1, -1]],   /* diagonal / */
    [[2, -1, -1], [-1, 2, -1], [-1, -1, 2]],   /* diagonal \ */
    [[1, 1, 1], [0, 0, 0], [-1, -1, -1]],      /* top edge */
    [[1, 0, -1], [1, 0, -1], [1, 0, -1]],      /* left edge */
    [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]], /* spot */
    [[1, 1, 1], [1, 1, 1], [1, 1, 1]]          /* blur */
  ];
  var FMAP = KS.map(function (k) {
    return range(6).map(function (i) {
      return range(6).map(function (j) {
        var s = 0;
        range(3).forEach(function (r) { range(3).forEach(function (c) { s += SEVEN[i + r][j + c] * k[r][c]; }); });
        return s;
      });
    });
  });
  var FMAX = FMAP.map(function (m) { var mx = 0; m.forEach(function (r) { r.forEach(function (v) { mx = Math.max(mx, Math.abs(v)); }); }); return mx || 1; });
  var POOL = FMAP.map(function (m) {
    return range(3).map(function (i) {
      return range(3).map(function (j) { return Math.max(0, m[2 * i][2 * j], m[2 * i][2 * j + 1], m[2 * i + 1][2 * j], m[2 * i + 1][2 * j + 1]); });
    });
  });
  var shade = function (v, mx) {
    var a = Math.round(15 + 70 * Math.abs(v) / mx);
    return '<i class="' + (v > 0 ? 'aic-pos' : v < 0 ? 'aic-neg' : '') + '" style="--a:' + (v ? a : 0) + '%"></i>';
  };
  var CN = { ix: 20, iy: 140, mx: 150, my: 76, msz: 48, mgap: 8, px: 296, fx: 410, rx: 556, ry: 60, rh: 24 };
  var mapXY = function (k) { return [CN.mx + (k % 2) * (CN.msz + CN.mgap), CN.my + Math.floor(k / 2) * (CN.msz + CN.mgap)]; };
  var poolXY = function (k) { var p = mapXY(k); return [CN.px + (k % 2) * 32, p[1] + 12]; };
  /* example 4x4 patch of one 26x26 feature map (pre-ReLU) and its 2x2 max pool */
  var ZP = [[0.2, -0.3, 0.9, 0.1], [0.7, 0.4, -0.5, 0.3], [-0.6, 0.1, 0.8, 0.6], [0.0, 0.5, -0.2, 0.4]];
  var ZR = ZP.map(function (r) { return r.map(function (v) { return Math.max(0, v); }); });
  var ZM = range(2).map(function (i) {
    return range(2).map(function (j) { return Math.max(ZR[2 * i][2 * j], ZR[2 * i][2 * j + 1], ZR[2 * i + 1][2 * j], ZR[2 * i + 1][2 * j + 1]); });
  });
  var zf = function (v) { return num(v, 1); };
  /* flattened vector (channels-last, like Keras): first 8 = pixel (0,0) of maps 0..7, last 4 = pixel (12,12) of maps 4..7 */
  var FLAT = range(8).map(function (k) { return [k, 0, 0]; }).concat([4, 5, 6, 7].map(function (k) { return [k, 2, 2]; }));
  var flatY = function (n) { return n < 8 ? 70 + n * 17 : 226 + (n - 8) * 17; };
  /* Dense(10) scores for the 10 digits, then softmax */
  var LOGIT = [0.3, -0.6, 1.0, 0.9, -0.4, 0.2, -1.0, 5.2, 1.1, 0.8];
  var PROB = (function () {
    var m = Math.max.apply(null, LOGIT), e = LOGIT.map(function (z) { return Math.exp(z - m); });
    var s = e.reduce(function (x, y) { return x + y; }, 0);
    return e.map(function (v) { return v / s; });
  })(); /* p(7) = 0.93 */
  var zIds = [], zpIds = [], mapIds = range(8).map(function (k) { return 'cn-m' + k; }), poolIds = range(8).map(function (k) { return 'cn-p' + k; });
  range(4).forEach(function (r) { range(4).forEach(function (c) { zIds.push('cn-z-' + r + '-' + c); }); });
  range(2).forEach(function (r) { range(2).forEach(function (c) { zpIds.push('cn-zp-' + r + '-' + c); }); });
  var denseIds = [];
  FLAT.forEach(function (_, n) { range(10).forEach(function (k) { denseIds.push('cn-d-' + n + '-' + k); }); });
  var rowIds = range(10).map(function (k) { return 'cn-r' + k; });
  var cnEq = function (a, html) { a.set('cn-eq-t', html); };
  var zWin = function (a, r, c) { a.move('cn-zw', 439 + 92 * c, 105 + 92 * r); };

  S.push({
    id: 'cnn-pipeline', title: 'CNN Pipeline', pillar: 'Computer vision', file: 'cnn.py',
    tag: 'Convolutions find features, pooling shrinks them, and a dense layer turns them into <b>class probabilities</b>.',
    code: [
      'from tensorflow import keras',
      'from tensorflow.keras import layers',
      '',
      'model = keras.Sequential([',
      '    keras.Input(shape=(28, 28, 1)),',
      '    layers.Conv2D(8, 3),     # 26x26x8',
      '    layers.ReLU(),',
      '    layers.MaxPooling2D(2),  # 13x13x8',
      '    layers.Flatten(),        # 1352',
      '    layers.Dense(10),        # 10 scores',
      '    layers.Softmax(),        # probs',
      '])',
      '',
      'probs = model.predict(img[None])[0]',
      'print(probs.argmax())        # 7'
    ].join('\n'),
    html: svg(
      wire('cn-a0', 'M 113 184 L 143 184') + wire('cn-a1', 'M 259 184 L 289 184') + wire('cn-a2', 'M 357 184 L 401 184') +
      FLAT.map(function (_, n) {
        return range(10).map(function (k) {
          return line('cn-d-' + n + '-' + k, CN.fx + 14, flatY(n) + 7, CN.rx - 4, CN.ry + k * CN.rh + 10, 'aic-dense');
        }).join('');
      }).join('')) +
      I('cn-l0', CN.ix, 44, 'input', { cls: 'label' }) +
      I('cn-l1', CN.mx, 44, 'Conv2D → ReLU', { cls: 'label hidden' }) +
      I('cn-l2', CN.px - 6, 44, 'max-pool', { cls: 'label hidden' }) +
      I('cn-l3', 392, 44, 'flatten', { cls: 'label hidden' }) +
      I('cn-l4', CN.rx, 44, 'Dense → softmax', { cls: 'label hidden' }) +
      I('cn-in', CN.ix, CN.iy, SEVEN.map(function (r) { return r.map(function (v) { return '<i class="' + (v ? 'aic-ink' : '') + '"></i>'; }).join(''); }).join(''),
        { w: 88, h: 88, cls: 'aic-map aic-img aic-g8' }) +
      range(8).map(function (k) {
        var p = mapXY(k);
        return I('cn-m' + k, p[0], p[1], FMAP[k].map(function (r) { return r.map(function (v) { return shade(v, FMAX[k]); }).join(''); }).join(''),
          { w: CN.msz, h: CN.msz, cls: 'aic-map aic-g6 hidden' });
      }).join('') +
      range(8).map(function (k) {
        var p = poolXY(k);
        return I('cn-p' + k, p[0], p[1], POOL[k].map(function (r) { return r.map(function (v) { return shade(v, FMAX[k]); }).join(''); }).join(''),
          { w: 24, h: 24, cls: 'aic-map aic-g3 hidden' });
      }).join('') +
      FLAT.map(function (f, n) {
        var v = POOL[f[0]][f[1]][f[2]];
        return I('cn-f' + n, CN.fx, flatY(n), shade(v, FMAX[f[0]]), { w: 14, h: 14, cls: 'aic-map aic-g1 hidden' });
      }).join('') +
      I('cn-fdots', CN.fx - 8, 205, '⋮', { w: 30, cls: 'aic-vdots hidden' }) +
      range(10).map(function (k) {
        return I('cn-r' + k, CN.rx, CN.ry + k * CN.rh, '<b>' + k + '</b><span class="aic-bar"><i id="cn-bar' + k + '"></i></span><em id="cn-v' + k + '">·</em>',
          { w: 220, h: 20, cls: 'aic-row gray hidden' });
      }).join('') +
      [['28×28×1', 64], ['26×26×8', 202], ['13×13×8', 324], ['1352', 417], ['10', 666]].map(function (s, n) {
        return I('cn-s' + n, s[1] - 50, 312, '<span class="chip">' + s[0] + '</span>', { w: 100, cls: 'aic-center' + (n ? ' hidden' : '') });
      }).join('') +
      I('cn-zoom', 420, 66, '', { w: 368, h: 236, cls: 'card gray hidden' }) +
      I('cn-zh', 436, 76, '<span id="cn-zh-t">4×4 patch of one feature map</span>', { cls: 'aic-zh hidden' }) +
      range(4).map(function (r) {
        return range(4).map(function (c) {
          var v = ZP[r][c];
          return I('cn-z-' + r + '-' + c, 440 + 46 * c, 106 + 46 * r, zf(v), { w: 44, h: 44, cls: 'aic-zc hidden ' + (v < 0 ? 'red' : v > 0 ? 'blue' : 'gray') });
        }).join('');
      }).join('') +
      I('cn-zw', 439, 105, '', { w: 92, h: 92, cls: 'aic-zwin hidden' }) +
      I('cn-zarr', 626, 186, 'max →', { w: 56, cls: 'aic-zarr hidden' }) +
      range(2).map(function (r) {
        return range(2).map(function (c) { return I('cn-zp-' + r + '-' + c, 690 + 46 * c, 152 + 46 * r, '', { w: 44, h: 44, cls: 'aic-zc gray hidden' }); }).join('');
      }).join('') +
      I('cn-eq', 100, 350, '<span class="chip big" id="cn-eq-t">img.shape = (28, 28, 1)</span>', { w: 600, cls: 'aic-center' }) +
      moral(396, 'CNN: convolutions detect features, pooling shrinks them, dense layers decide'),
    steps: [
      { line: 4, say: 'The input: one 28×28 grayscale image (1 channel) of a handwritten <b>7</b>.', run: function (a) {
        a.add('cn-in', 'pulse');
      }, wait: 2200 },
      { line: 5, say: '<b>Conv2D</b> slides 8 different 3×3 filters over it: 8 feature maps of 26×26 (blue +, red −).', run: function (a) {
        a.draw('cn-a0'); a.show('cn-l1 cn-s1');
        mapIds.forEach(function (id, k) { a.later(k * 110, function () { a.spawn(id, 'cn-in'); }); });
        cnEq(a, '8 filters × (3·3·1 + 1) = 80 weights');
      }, wait: 3000 },
      { line: 6, say: '<b>ReLU</b> keeps the positive responses and turns every negative into 0: max(0, x).', run: function (a) {
        a.show(['cn-zoom', 'cn-zh'].concat(zIds)); tone(a, 'cn-m1', 'amber'); a.add('cn-m1', 'glow');
        a.text('cn-zh-t', 'relu(x) = max(0, x) · 4×4 patch');
        a.later(900, function () {
          range(4).forEach(function (r) { range(4).forEach(function (c) {
            if (ZP[r][c] < 0) { var id = 'cn-z-' + r + '-' + c; a.set(id, '0.0'); tone(a, id, 'gray'); }
          }); });
          a.add(mapIds, 'aic-relu');
        });
        cnEq(a, 'e.g. relu(−0.3) = 0, relu(0.9) = 0.9');
      }, wait: 3000 },
      { line: 7, say: '<b>Max pooling</b> looks at each 2×2 window and keeps only the largest value: <b>0.7</b>.', run: function (a) {
        a.text('cn-zh-t', 'MaxPooling2D(2) · 2×2 windows');
        a.show('cn-zw cn-zarr'); a.show(zpIds); zWin(a, 0, 0);
        a.add('cn-z-1-0', 'glow');
        a.later(800, function () { a.set('cn-zp-0-0', zf(ZM[0][0])); tone(a, 'cn-zp-0-0', 'amber'); a.send('cn-z-1-0', 'cn-zp-0-0', zf(ZM[0][0])); });
        cnEq(a, 'max(0.2, 0.0, 0.7, 0.4) = 0.7');
      }, wait: 2900 },
      { line: 7, say: 'Every window does the same, halving width and height: 26×26×8 → <b>13×13×8</b>.', run: function (a) {
        a.rm('cn-z-1-0', 'glow');
        [[0, 1], [1, 0], [1, 1]].forEach(function (q, n) {
          a.later(n * 600, function () {
            zWin(a, q[0], q[1]);
            var id = 'cn-zp-' + q[0] + '-' + q[1];
            a.set(id, zf(ZM[q[0]][q[1]])); tone(a, id, 'amber');
          });
        });
        a.draw('cn-a1'); a.show('cn-l2 cn-s2');
        poolIds.forEach(function (id, k) { a.later(400 + k * 90, function () { a.spawn(id, mapIds[k]); }); });
        cnEq(a, '2×2 patch → 1 value · 4× fewer numbers');
      }, wait: 3000 },
      { line: 8, say: '<b>Flatten</b> unrolls the 13 × 13 × 8 block into one long vector of <b>1352</b> numbers.', run: function (a) {
        a.hide(['cn-zoom', 'cn-zh', 'cn-zw', 'cn-zarr'].concat(zIds, zpIds)); a.rm('cn-m1', 'glow');
        a.draw('cn-a2'); a.show('cn-l3 cn-s3');
        FLAT.forEach(function (f, n) { a.later(n * 70, function () { a.spawn('cn-f' + n, poolIds[f[0]]); }); });
        a.later(FLAT.length * 70, function () { a.show('cn-fdots'); });
        cnEq(a, '13 · 13 · 8 = 1352');
      }, wait: 2800 },
      { line: 9, say: '<b>Dense(10)</b>: each output is a weighted sum of all 1352 values — one score per digit.', run: function (a) {
        a.add(denseIds, 'aic-on'); a.show(['cn-l4', 'cn-s4'].concat(rowIds));
        a.later(700, function () { range(10).forEach(function (k) { a.set('cn-v' + k, num(LOGIT[k], 1)); }); });
        cnEq(a, '1352 × 10 + 10 = 13,530 weights');
      }, wait: 2900 },
      { line: [10, 13, 14], say: '<b>Softmax</b> turns the scores into probabilities; the winner is <b>7</b> at ' + PROB[7].toFixed(2) + '.', run: function (a) {
        a.add(denseIds, 'aic-faint');
        range(10).forEach(function (k) { a.css('cn-bar' + k, 'width', Math.max(2, Math.round(PROB[k] * 100)) + '%'); a.set('cn-v' + k, PROB[k].toFixed(2)); });
        a.later(700, function () { tone(a, 'cn-r7', 'green'); a.add('cn-r7', 'glow'); });
        cnEq(a, 'softmax: e^z / Σ e^z → "7": ' + PROB[7].toFixed(2));
      }, wait: 3000 },
      { say: 'The filters, the dense weights — every number here is learned by backprop.', run: function (a) {
        a.hide('cn-eq'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Word Embeddings ======================= */
  var WORDS = [
    /* word, vector, cluster, label dx, dy (relative to dot centre) */
    ['cat', [1.5, 7.5], 'amber', 10, -2],
    ['dog', [2.2, 8.0], 'amber', 10, -10],
    ['horse', [1.0, 6.4], 'amber', 10, 0],
    ['apple', [8.0, 1.6], 'green', -48, 2],
    ['pear', [7.4, 2.8], 'green', -40, -10],
    ['banana', [8.8, 2.4], 'green', -26, 10],
    ['king', [7.0, 6.0], 'purple', 10, 0],
    ['queen', [5.6, 8.0], 'purple', -54, -8],
    ['man', [5.0, 3.0], 'blue', 10, 0],
    ['woman', [4.2, 4.6], 'blue', -54, -4]
  ];
  var EM = {};
  WORDS.forEach(function (w) { EM[w[0]] = w[1]; });
  var ex = function (X) { return 70 + 40 * X; };
  var ey = function (Y) { return 362 - 38 * Y; };
  var cosv = function (p, q) { return (p[0] * q[0] + p[1] * q[1]) / (Math.hypot(p[0], p[1]) * Math.hypot(q[0], q[1])); };
  var VEC = [EM.king[0] - EM.man[0] + EM.woman[0], EM.king[1] - EM.man[1] + EM.woman[1]]; /* [6.2, 7.6] */
  var OFF = [EM.king[0] - EM.man[0], EM.king[1] - EM.man[1]];                               /* [2.0, 3.0] */
  var RANK = WORDS.filter(function (w) { return ['king', 'man', 'woman'].indexOf(w[0]) < 0; })
    .map(function (w) { return [w[0], cosv(VEC, w[1])]; })
    .sort(function (p, q) { return q[1] - p[1]; }); /* queen .997, dog .915, cat .884 */
  var vf = function (v) { return '[' + v[0].toFixed(1) + ', ' + v[1].toFixed(1) + ']'; };
  var c3 = function (p, q) { return cosv(EM[p], EM[q]).toFixed(3); };
  var wdId = function (w) { return 'we-' + w; };
  var wdIds = WORDS.map(function (w) { return wdId(w[0]); });
  var labIds = WORDS.map(function (w) { return 'we-t-' + w[0]; });
  var weCard = function (a, hd, rows) {
    a.text('we-card-h', hd);
    a.set('we-card-b', rows.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''));
  };
  var ell = function (id, cx, cy, rx, ry, cls) {
    return '<ellipse id="' + id + '" class="aic-blob aic-off ' + cls + '" cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/>';
  };
  var ray = function (id, w, cls) { return line(id, ex(0), ey(0), ex(EM[w][0]), ey(EM[w][1]), 'aic-ray aic-off ' + cls); };
  var arr = function (id, p, q) {
    /* stop the arrowhead 7px short of the target dot */
    var x1 = ex(p[0]), y1 = ey(p[1]), x2 = ex(q[0]), y2 = ey(q[1]), L = Math.hypot(x2 - x1, y2 - y1), t = (L - 8) / L;
    return wire(id, 'M ' + x1 + ' ' + y1 + ' L ' + (x1 + (x2 - x1) * t).toFixed(1) + ' ' + (y1 + (y2 - y1) * t).toFixed(1), { cls: 'aic-arrow' });
  };

  S.push({
    id: 'word-embeddings', title: 'Word Embeddings', pillar: 'NLP', file: 'embeddings.py',
    tag: 'Words become <b>vectors</b>: similar meanings land close together, and relationships become directions.',
    code: [
      'import numpy as np',
      '',
      'E = {  # toy 2-d vectors (real: 300-d)',
      '  "cat": [1.5, 7.5], "dog": [2.2, 8.0],',
      '  "horse": [1.0, 6.4],',
      '  "apple": [8.0, 1.6], "pear": [7.4, 2.8],',
      '  "banana": [8.8, 2.4],',
      '  "king": [7.0, 6.0], "queen": [5.6, 8.0],',
      '  "man": [5.0, 3.0], "woman": [4.2, 4.6],',
      '}',
      'E = {w: np.array(v) for w, v in E.items()}',
      'def cos(a, b):',
      '    return a @ b / (np.linalg.norm(a)',
      '                    * np.linalg.norm(b))',
      '',
      'v = E["king"] - E["man"] + E["woman"]',
      'skip = {"king", "man", "woman"}',
      'ws = [w for w in E if w not in skip]',
      'best = max(ws, key=lambda w: cos(v, E[w]))',
      'print(best, round(cos(v, E[best]), 3))'
    ].join('\n'),
    html: svg(
      ell('we-b-animal', 132, 92, 56, 50, 'amber') +
      ell('we-b-fruit', 394, 272, 56, 44, 'green') +
      ell('we-b-royal', 322, 96, 52, 58, 'purple') +
      ell('we-b-people', 254, 214, 40, 50, 'blue') +
      line('we-ax-x', ex(0), ey(0), 450, ey(0), 'aic-axis') + line('we-ax-y', ex(0), ey(0), ex(0), 40, 'aic-axis') +
      ray('we-r-cat', 'cat', 'aic-ray-a') + ray('we-r-dog', 'dog', 'aic-ray-a') + ray('we-r-apple', 'apple', 'aic-ray-b') +
      arr('we-off1', EM.man, EM.king) + arr('we-off2', EM.woman, VEC) +
      line('we-r-v', ex(0), ey(0), ex(VEC[0]), ey(VEC[1]), 'aic-ray aic-off aic-ray-v') +
      line('we-r-q', ex(0), ey(0), ex(EM.queen[0]), ey(EM.queen[1]), 'aic-ray aic-off aic-ray-a')) +
      I('we-axl-x', 400, ey(0) + 6, 'dim 1', { cls: 'aic-tick' }) +
      I('we-axl-y', ex(0) - 44, 40, 'dim 2', { cls: 'aic-tick' }) +
      I('we-lab-animal', 102, 148, 'animals', { cls: 'aic-blabel amber hidden' }) +
      I('we-lab-fruit', 372, 322, 'fruits', { cls: 'aic-blabel green hidden' }) +
      I('we-lab-royal', 380, 64, 'royalty', { cls: 'aic-blabel purple hidden' }) +
      I('we-lab-people', 174, 250, 'people', { cls: 'aic-blabel blue hidden' }) +
      I('we-oflab', 316, 196, 'king − man', { cls: 'aic-oflab hidden' }) +
      WORDS.map(function (w) {
        var x = ex(w[1][0]), y = ey(w[1][1]);
        return I(wdId(w[0]), x - 6, y - 6, '', { w: 12, h: 12, cls: 'aic-wdot gray hidden' }) +
          I('we-t-' + w[0], x + w[3], y + w[4] - 8, w[0], { cls: 'aic-wlab hidden' });
      }).join('') +
      I('we-v', ex(VEC[0]) - 12, ey(VEC[1]) - 12, '', { w: 24, h: 24, cls: 'aic-vring hidden' }) +
      I('we-vlab', ex(VEC[0]) + 14, ey(VEC[1]) - 6, 'v', { cls: 'aic-wlab aic-vlab hidden' }) +
      I('we-card', 482, 62, '<div class="hd" id="we-card-h">lookup</div><div id="we-card-b"></div>', { w: 296, cls: 'card purple hidden' }) +
      I('we-eq', 470, 300, '<span class="chip big" id="we-eq-t"></span>', { w: 320, cls: 'aic-center hidden' }) +
      moral(396, 'Embeddings turn meaning into geometry: close = similar, directions = relations'),
    steps: [
      { line: [2, 3], say: 'Every word is looked up as a vector of numbers: <code>E["cat"]</code> = [1.5, 7.5].', run: function (a) {
        a.show('we-card');
        weCard(a, 'E[word] → vector', [['"cat"', vf(EM.cat)], ['"apple"', vf(EM.apple)], ['"king"', vf(EM.king)]]);
      }, wait: 2600 },
      { line: [3, 4, 5, 6, 7, 8], say: 'Read each vector as coordinates and every word becomes a point in <b>embedding space</b>.', run: function (a) {
        wdIds.forEach(function (id, k) { a.later(k * 90, function () { a.spawn(id, 'we-card'); a.show(labIds[k]); }); });
      }, wait: 2600 },
      { line: [3, 5, 7, 8], say: 'Training places words used in similar contexts close together: animals, fruits, royalty, people.', run: function (a) {
        a.rm('we-b-animal we-b-fruit we-b-royal we-b-people', 'aic-off');
        a.show('we-lab-animal we-lab-fruit we-lab-royal we-lab-people');
        WORDS.forEach(function (w) { tone(a, wdId(w[0]), w[2]); });
      }, wait: 2800 },
      { line: [11, 12, 13], say: '<b>Cosine similarity</b> compares directions: cat vs dog = ' + c3('cat', 'dog') + ', cat vs apple = ' + c3('cat', 'apple') + '.', run: function (a) {
        a.add('we-b-animal we-b-fruit we-b-royal we-b-people', 'aic-faint');
        a.rm('we-r-cat we-r-dog we-r-apple', 'aic-off');
        weCard(a, 'cos(a, b) = a·b / (|a| |b|)', [['cat · dog', c3('cat', 'dog')], ['cat · apple', c3('cat', 'apple')], ['king · queen', c3('king', 'queen')]]);
      }, wait: 3000 },
      { line: 15, say: '<code>king − man</code> is an offset that means “royal”: ' + vf(OFF) + '.', run: function (a) {
        a.add('we-r-cat we-r-dog we-r-apple', 'aic-off');
        a.draw('we-off1'); a.show('we-oflab');
        a.add(wdId('man') + ' ' + wdId('king'), 'glow');
        weCard(a, 'v = king − man + woman', [['king', vf(EM.king)], ['− man', vf(EM.man)], ['= offset', vf(OFF)]]);
      }, wait: 2800 },
      { line: 15, say: 'Add the same offset to <code>woman</code> and we land at v = ' + vf(VEC) + '.', run: function (a) {
        a.rm(wdId('man') + ' ' + wdId('king'), 'glow');
        a.draw('we-off2'); a.add(wdId('woman'), 'glow');
        a.later(800, function () { a.show('we-v we-vlab'); a.flash('we-v'); });
        weCard(a, 'v = king − man + woman', [['offset', vf(OFF)], ['+ woman', vf(EM.woman)], ['= v', vf(VEC)]]);
      }, wait: 2800 },
      { line: [16, 17, 18, 19], say: 'The word nearest to v by cosine is <b>' + RANK[0][0] + '</b> (' + RANK[0][1].toFixed(3) + ').', run: function (a) {
        a.rm(wdId('woman'), 'glow');
        a.rm('we-r-v we-r-q', 'aic-off');
        a.add(wdId('queen'), 'glow'); tone(a, wdId('queen'), 'green'); a.add('we-t-queen', 'aic-win-lab');
        weCard(a, 'cos(v, word) · best first', RANK.slice(0, 3).map(function (r) { return [r[0], r[1].toFixed(3)]; }));
        a.show('we-eq'); a.set('we-eq-t', 'king − man + woman ≈ ' + RANK[0][0]);
      }, wait: 3200 },
      { say: 'Real embeddings (word2vec, GloVe, an LLM’s first layer) do this in hundreds of dimensions.', run: function (a) {
        a.hide('we-eq'); a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.AI_SCENES = (window.AI_SCENES || []).concat(S);
})();
