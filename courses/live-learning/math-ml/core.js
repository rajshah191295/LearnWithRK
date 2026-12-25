/* Math for ML track: Foundations lessons (level 'core').
 * Vectors and dot products, matrices as transformations, matrix multiplication shapes, derivatives.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tmathml- (CSS: core.css, shared by all levels).
 * Numbers on stage come from the fixed data in each lesson; a check throws if they drift.
 * People, companies and figures are fictional examples.
 * This file also defines window.TMML, small prose-free helpers reused by the other level files
 * (they load after this one, in order). */
(function () {
  'use strict';
  var I = LL.item;

  /* ---------------- shared helpers (no visible text in here) ---------------- */
  var T = window.TMML = window.TMML || {};
  T.TONES = 'gray blue green red amber purple';
  T.paint = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ').filter(Boolean) : [];
      var off = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  /* number with a real minus sign and d decimals */
  T.f = function (v, d) {
    var s = Math.abs(v).toFixed(d == null ? 2 : d);
    return (v < 0 && Number(s) !== 0 ? '−' : '') + s;
  };
  T.near = function (x, y, eps) { return Math.abs(x - y) < (eps || 1e-9); };
  T.tone = function (a, ids, t) { a.rm(ids, T.TONES); if (t) a.add(ids, t); };
  T.attr = function (a, id, k, v) { var e = a.el(id); if (e) e.setAttribute(k, v); };
  T.r = function (v) { return Math.round(v * 10) / 10; };
  T.svg = function (inner) {
    var mk = ['blue', 'green', 'red', 'amber', 'purple', 'gray'].map(function (c) {
      return '<marker id="tmathml-mk-' + c + '" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">' +
        '<path d="M0,0 L10,5 L0,10 z" class="tmathml-mkp ' + c + '"/></marker>';
    }).join('');
    return '<svg class="tmathml-svg" viewBox="0 0 800 450" width="800" height="450" aria-hidden="true"><defs>' + mk + '</defs>' + inner + '</svg>';
  };
  T.seg = function (x1, y1, x2, y2) { return 'M ' + T.r(x1) + ' ' + T.r(y1) + ' L ' + T.r(x2) + ' ' + T.r(y2); };
  /* an arrow (path with an arrow head); tone = blue | green | red | amber | purple | gray */
  T.vec = function (id, x1, y1, x2, y2, tone, cls) {
    return '<path id="' + id + '" class="tmathml-vec mv ' + tone + ' ' + (cls || 'hidden') + '" d="' + T.seg(x1, y1, x2, y2) +
      '" marker-end="url(#tmathml-mk-' + tone + ')"/>';
  };
  T.line = function (id, x1, y1, x2, y2, cls) {
    return '<path id="' + id + '" class="mv ' + (cls || '') + '" d="' + T.seg(x1, y1, x2, y2) + '"/>';
  };
  T.path = function (id, d, cls) { return '<path id="' + id + '" class="mv ' + (cls || '') + '" d="' + d + '"/>'; };
  T.dot = function (id, x, y, r, cls) {
    return '<circle id="' + id + '" class="mv ' + (cls || '') + '" cx="' + T.r(x) + '" cy="' + T.r(y) + '" r="' + r + '"/>';
  };
  /* animate (CSS transition) an existing path / circle */
  T.d = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  T.mv = function (a, id, x1, y1, x2, y2) { T.d(a, id, T.seg(x1, y1, x2, y2)); };
  T.at = function (a, id, x, y) { a.css(id, 'cx', T.r(x) + 'px'); a.css(id, 'cy', T.r(y) + 'px'); };
  /* a polyline through points [[x, y], ...] */
  T.poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + T.r(p[0]) + ' ' + T.r(p[1]); }).join(' '); };
  /* grid + axes of a plot: X(x) = ox + x*s, Y(y) = oy - y*s, for x0..x1 and y0..y1 (whole units) */
  T.grid = function (ox, oy, s, x0, x1, y0, y1, sy) {
    sy = sy || s;
    var g = '';
    for (var x = x0; x <= x1; x++) g += '<path class="tmathml-grid" d="' + T.seg(ox + x * s, oy - y0 * sy, ox + x * s, oy - y1 * sy) + '"/>';
    for (var y = y0; y <= y1; y++) g += '<path class="tmathml-grid" d="' + T.seg(ox + x0 * s, oy - y * sy, ox + x1 * s, oy - y * sy) + '"/>';
    g += '<path class="tmathml-axis" d="' + T.seg(ox + x0 * s, oy, ox + x1 * s, oy) + '"/>';
    g += '<path class="tmathml-axis" d="' + T.seg(ox, oy - y0 * sy, ox, oy - y1 * sy) + '"/>';
    return g;
  };
  T.moral = function (id, y, html) { return I(id, 0, y, '<span>' + html + '</span>', { w: 800, cls: 'moral hidden' }); };
  T.note = function (id, x, y, w, html, tone) { return I(id, x, y, html, { w: w, cls: 'tmathml-note ' + (tone || 'gray') + ' hidden' }); };
  /* a table row: cells = [[width, html, cellId?, extraClass?], ...] */
  T.row = function (id, x, y, w, cells, cls) {
    return I(id, x, y, cells.map(function (c) {
      return '<span class="tmathml-td' + (c[3] ? ' ' + c[3] : '') + '"' + (c[2] ? ' id="' + c[2] + '"' : '') + ' style="width:' + c[0] + 'px">' + c[1] + '</span>';
    }).join(''), { w: w, cls: 'tmathml-tr ' + (cls || 'gray') + ' hidden' });
  };
  /* a matrix drawn as a grid of cells: rows = [[...], ...]; ids prefix + r + '-' + c */
  T.mat = function (id, x, y, rows, cw, cls, prefix) {
    var h = '<div class="tmathml-mgrid" style="grid-template-columns:repeat(' + rows[0].length + ',' + cw + 'px)">';
    rows.forEach(function (r, i) {
      r.forEach(function (v, j) { h += '<span class="tmathml-mc" id="' + (prefix || id) + i + '-' + j + '">' + v + '</span>'; });
    });
    return I(id, x, y, h + '</div>', { cls: 'tmathml-mat ' + (cls || 'gray') + ' hidden' });
  };

  var S = [];
  var f = T.f;

  /* ======================= 1. Vectors and dot products ======================= */
  var VQ = [4, 1];
  var VX = [[3, 1], [1, 3], [8, 2], [-1, 4]];
  var VN = ['A', 'B', 'C', 'D'];
  var VT = ['blue', 'green', 'purple', 'red'];
  var dot = function (u, v) { return u[0] * v[0] + u[1] * v[1]; };
  var len = function (u) { return Math.sqrt(dot(u, u)); };
  var V_DOT = VX.map(function (v) { return dot(VQ, v); });
  var V_LEN = VX.map(len);
  var V_COS = VX.map(function (v, k) { return V_DOT[k] / (V_LEN[k] * len(VQ)); });
  if (V_DOT.join() !== '13,7,34,0' || V_LEN.map(function (v) { return v.toFixed(2); }).join() !== '3.16,3.16,8.25,4.12' ||
    len(VQ).toFixed(2) !== '4.12' || V_COS.map(function (v) { return v.toFixed(3); }).join() !== '0.997,0.537,1.000,0.000') throw new Error('vectors-similarity: data');
  var VO = [110, 360], VS = 36;
  var vx = function (x) { return VO[0] + x * VS; }, vy = function (y) { return VO[1] - y * VS; };
  var V_LAB = [[8, -28], [-30, -14], [10, -24], [-16, -30]];
  var vRows = VN.map(function (n, k) { return 'tmathml-v-r' + k; });
  var vArrows = VN.map(function (n, k) { return 'tmathml-v-a' + k + ' tmathml-v-l' + k; }).join(' ');
  /* right-angle mark between q and D */
  var vqU = [VQ[0] / len(VQ), VQ[1] / len(VQ)], vdU = [VX[3][0] / V_LEN[3], VX[3][1] / V_LEN[3]];
  var vRA = T.poly([[vx(0.45 * vqU[0]), vy(0.45 * vqU[1])], [vx(0.45 * (vqU[0] + vdU[0])), vy(0.45 * (vqU[1] + vdU[1]))], [vx(0.45 * vdU[0]), vy(0.45 * vdU[1])]]);
  var vAll = 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') +
    ' tmathml-v-calc tmathml-v-ra tmathml-v-bat tmathml-v-moral';
  var vPaint = T.paint(vAll);
  var vFill = function (a, col, vals) { vals.forEach(function (v, k) { a.text('tmathml-v-r' + k + col, v); }); };
  var vClear = function (a) { ['d', 'n', 'c'].forEach(function (c) { vFill(a, c, ['', '', '', '']); }); a.rm(vRows, 'glow dim'); };

  S.push({
    level: 'core', id: 'vectors-similarity', title: 'Vectors & the Dot Product', pillar: 'Linear algebra', file: 'similarity.py',
    tag: 'A vector is a list of numbers and an arrow. The <b>dot product</b> measures how much two arrows agree; <b>cosine similarity</b> keeps only the direction.',
    code: [
      'import numpy as np',
      'q = np.array([4, 1])             # you: [action, romance]',
      'X = np.array([[3, 1],            # A  Night Chase',
      '              [1, 3],            # B  Paper Hearts',
      '              [8, 2],            # C  Night Chase II',
      '              [-1, 4]])          # D  Quiet Garden',
      '',
      '# dot product: multiply matching entries, add',
      'print(q @ X[0])                  # 4*3 + 1*1 = 13',
      'print(X @ q)                     # [13  7 34  0]',
      '# length (norm) of each arrow',
      'n = np.linalg.norm(X, axis=1)    # [3.16 3.16 8.25 4.12]',
      'cos = (X @ q) / (n * np.linalg.norm(q))',
      'print(cos.round(3))              # [0.997 0.537 1.    0.   ]',
      '# 0 means a right angle, -1 opposite',
      '',
      'U = X / n[:, None]               # unit-length rows',
      'scores = U @ (q / np.linalg.norm(q))',
      'print(np.argsort(-scores))       # [2 0 1 3]'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-v-plot" class="hidden">' + T.grid(VO[0], VO[1], VS, -2, 9, 0, 5) + '</g>' +
      VX.map(function (v, k) { return T.vec('tmathml-v-a' + k, vx(0), vy(0), vx(v[0]), vy(v[1]), VT[k]); }).join('') +
      T.vec('tmathml-v-q', vx(0), vy(0), vx(VQ[0]), vy(VQ[1]), 'amber', 'hidden tmathml-thick') +
      T.path('tmathml-v-ra', vRA, 'tmathml-ra hidden')) +
      I('tmathml-v-ql', vx(VQ[0]) + 10, vy(VQ[1]) + 2, 'q', { cls: 'tmathml-tag amber hidden' }) +
      VX.map(function (v, k) { return I('tmathml-v-l' + k, vx(v[0]) + V_LAB[k][0], vy(v[1]) + V_LAB[k][1], VN[k], { cls: 'tmathml-tag ' + VT[k] + ' hidden' }); }).join('') +
      I('tmathml-v-axl', vx(9) - 60, vy(0) + 8, 'action →', { cls: 'label' }) +
      I('tmathml-v-ayl', vx(0) + 8, vy(5) - 4, '↑ romance', { cls: 'label' }) +
      T.note('tmathml-v-calc', 470, 24, 310, '<span id="tmathml-v-calct">–</span>', 'amber') +
      T.row('tmathml-v-hd', 470, 128, 310, [[58, 'film'], [70, 'vector'], [50, 'q · v', '', 'r'], [56, '‖v‖', '', 'r'], [56, 'cos', '', 'r']], 'tmathml-th') +
      VX.map(function (v, k) {
        return T.row('tmathml-v-r' + k, 470, 158 + k * 40, 310, [[58, '<b>' + VN[k] + '</b>'], [70, '[' + f(v[0], 0) + ', ' + f(v[1], 0) + ']', '', 'm'],
          [50, '', 'tmathml-v-r' + k + 'd', 'r m'], [56, '', 'tmathml-v-r' + k + 'n', 'r m'], [56, '', 'tmathml-v-r' + k + 'c', 'r m b']], VT[k]);
      }).join('') +
      T.note('tmathml-v-bat', 470, 330, 310, '<b>X @ q</b> → [13, 7, 34, 0]: one call scores every film. Search engines do this over millions of rows.', 'blue') +
      T.moral('tmathml-v-moral', 398, 'Dot product = length × agreement; cosine keeps only the agreement'),
    steps: [
      { line: [1], say: 'A vector is a list of numbers, and also an arrow. Your film taste <b>q = [4, 1]</b> means a lot of action and a little romance.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql');
      }, wait: 3200 },
      { line: [2, 3, 4, 5], say: 'Each film is a vector in the <b>same two features</b>. A film that suits you should point the same way as q.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' '));
        vClear(a);
      }, wait: 3200 },
      { line: [7, 8], say: 'The <b>dot product</b> multiplies matching entries and adds them: q · A = 4×3 + 1×1 = <b>13</b>.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        a.text('tmathml-v-r0d', '13');
        a.text('tmathml-v-calct', 'q · A = 4×3 + 1×1 = <b>13</b>');
        a.add('tmathml-v-r0', 'glow');
      }, wait: 3400 },
      { line: [9], say: 'Do it for every film. <b>C scores 34</b>, far ahead of A, but only because its arrow is <b>longer</b>. It points the same way as you.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        a.text('tmathml-v-calct', 'q · C = 4×8 + 1×2 = <b>34</b>. C = 2 × q: same direction, twice as long.');
        a.add('tmathml-v-r2', 'glow');
      }, wait: 3600 },
      { line: [10, 11], say: 'The <b>norm</b> ‖v‖ is the arrow’s length: √(3² + 1²) ≈ 3.16 for A. A long vector inflates every dot product it is in.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        a.text('tmathml-v-calct', '‖A‖ = √(3² + 1²) ≈ <b>3.16</b> · ‖q‖ = √17 ≈ <b>4.12</b>');
      }, wait: 3400 },
      { line: [12, 13], say: 'Divide by both lengths and only the angle is left: <b>cosine similarity</b>. A is 0.997, almost the same taste as you; B is only 0.537.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'cos(q, A) = 13 ÷ (4.12 × 3.16) ≈ <b>0.997</b>');
        a.add('tmathml-v-r0 tmathml-v-r2', 'glow');
      }, wait: 3600 },
      { line: [14], say: 'A dot product of <b>0</b> means a right angle: D shares nothing with your taste. Arrows pointing opposite ways would give −1.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc tmathml-v-ra');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'q · D = 4×(−1) + 1×4 = <b>0</b> → 90°. cos: 1 same way · 0 unrelated · −1 opposite.');
        a.add('tmathml-v-r3', 'glow');
        a.add('tmathml-v-r1', 'dim');
      }, wait: 3600 },
      { line: [16, 17, 18], say: 'Stack the films as rows of a matrix and <b>X @ q</b> gives every dot product at once. Normalise the rows first and you rank by cosine: C, A, B, D.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc tmathml-v-bat');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'Ranking by cosine: <b>C</b> 1.000 · <b>A</b> 0.997 · <b>B</b> 0.537 · <b>D</b> 0.000');
      }, wait: 3600 },
      { line: [12, 18], say: 'Embeddings, recommendations and search all start here: turn things into vectors, then compare directions.', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc tmathml-v-bat tmathml-v-moral');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'Ranking by cosine: <b>C</b> 1.000 · <b>A</b> 0.997 · <b>B</b> 0.537 · <b>D</b> 0.000');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Matrices as transformations ======================= */
  /* [[a, b], [c, d]]: column 1 = where i lands, column 2 = where j lands */
  var MM = {
    id: [[1, 0], [0, 1]], st: [[2, 0], [0, 1]], ro: [[0, -1], [1, 0]], sh: [[1, 1], [0, 1]], sr: null, z: [[1, 2], [0.5, 1]]
  };
  var mmul = function (A, B) {
    return [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]],
      [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]];
  };
  var det = function (M) { return M[0][0] * M[1][1] - M[0][1] * M[1][0]; };
  MM.sr = mmul(MM.sh, MM.ro);
  var MV = [2, 1];
  var mvOut = [MM.sh[0][0] * MV[0] + MM.sh[0][1] * MV[1], MM.sh[1][0] * MV[0] + MM.sh[1][1] * MV[1]];
  if (JSON.stringify(MM.sr) !== '[[1,-1],[1,0]]' || JSON.stringify(mmul(MM.ro, MM.sh)) === JSON.stringify(MM.sr) ||
    mvOut.join() !== '3,1' || det(MM.sh) !== 1 || det(MM.st) !== 2 || det(MM.z) !== 0 || det(MM.sr) !== 1) throw new Error('matrix-transform: data');
  var MO = [220, 245], MS = 40;
  /* inner drawing in math units × MS (y up; the outer group flips y) */
  var mGrid = function () {
    var g = '';
    for (var k = -4; k <= 4; k++) {
      g += '<path class="tmathml-tgrid" d="' + T.seg(k * MS, -4 * MS, k * MS, 4 * MS) + '"/>';
      g += '<path class="tmathml-tgrid" d="' + T.seg(-4 * MS, k * MS, 4 * MS, k * MS) + '"/>';
    }
    return g;
  };
  var mSet = function (a, key) {
    var M = MM[key];
    a.css('tmathml-m-in', 'transform', 'matrix(' + M[0][0] + ',' + M[1][0] + ',' + M[0][1] + ',' + M[1][1] + ',0,0)');
    a.text('tmathml-m-a', f(M[0][0], M[0][0] % 1 ? 1 : 0)); a.text('tmathml-m-b', f(M[0][1], 0));
    a.text('tmathml-m-c', f(M[1][0], M[1][0] % 1 ? 1 : 0)); a.text('tmathml-m-d', f(M[1][1], 0));
    a.text('tmathml-m-det', f(det(M), 0));
  };
  var mKeys = ['id', 'st', 'ro', 'sh', 'sr', 'z'];
  var mAll = 'tmathml-m-plot tmathml-m-card tmathml-m-n0 tmathml-m-n1 tmathml-m-n2 tmathml-m-n3 tmathml-m-n4 tmathml-m-n5 tmathml-m-v tmathml-m-sq tmathml-m-vn tmathml-m-dc tmathml-m-moral';
  var mPaint = T.paint(mAll);
  var mBase = 'tmathml-m-plot tmathml-m-card ';

  S.push({
    level: 'core', id: 'matrix-transform', title: 'Matrices Move Space', pillar: 'Linear algebra', file: 'transform.py',
    tag: 'A 2×2 matrix is a <b>function on the plane</b>. Its first column is where the x-arrow lands, its second where the y-arrow lands; everything else follows.',
    code: [
      'import numpy as np',
      'i, j = np.array([1, 0]), np.array([0, 1])',
      'S2 = np.array([[2, 0],',
      '               [0, 1]])          # stretch x by 2',
      'print(S2 @ i, S2 @ j)            # [2 0] [0 1]',
      'R = np.array([[0, -1],',
      '              [1,  0]])          # rotate 90°',
      'print(R @ i, R @ j)              # [0 1] [-1  0]',
      'SH = np.array([[1, 1],',
      '               [0, 1]])          # shear',
      'print(SH @ j)                    # [1 1]',
      'v = np.array([2, 1])',
      'print(SH @ v)                    # [3 1] = 2*col0 + 1*col1',
      '',
      'M = SH @ R                       # rotate, then shear',
      'print(M.tolist())                # [[1, -1], [1, 0]]',
      'print(np.array_equal(M, R @ SH)) # False: order matters',
      'print(np.linalg.det(SH))         # 1.0  area kept',
      'print(np.linalg.det(S2))         # 2.0  area doubled',
      'Z = np.array([[1, 2],',
      '              [0.5, 1]])',
      'print(np.linalg.det(Z))          # 0.0  plane -> line',
      '# np.linalg.inv(Z) -> LinAlgError'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-m-plot" class="hidden"><g transform="translate(' + MO[0] + ' ' + MO[1] + ') scale(1 -1)">' +
        '<path class="tmathml-axis" d="' + T.seg(-4.5 * MS, 0, 4.5 * MS, 0) + '"/><path class="tmathml-axis" d="' + T.seg(0, -4.5 * MS, 0, 4.5 * MS) + '"/>' +
        '<g id="tmathml-m-in" class="tmathml-tf">' + mGrid() +
          '<g id="tmathml-m-sq" class="hidden"><path class="tmathml-sq" d="M 0 0 L ' + MS + ' 0 L ' + MS + ' ' + MS + ' L 0 ' + MS + ' Z"/></g>' +
          '<path class="tmathml-fshape" d="M 0 0 L 0 ' + 2 * MS + ' L ' + 1.2 * MS + ' ' + 2 * MS + ' M 0 ' + MS + ' L ' + 0.8 * MS + ' ' + MS + '"/>' +
          '<path class="tmathml-vec tmathml-ns green" d="' + T.seg(0, 0, MS, 0) + '" marker-end="url(#tmathml-mk-green)"/>' +
          '<path class="tmathml-vec tmathml-ns red" d="' + T.seg(0, 0, 0, MS) + '" marker-end="url(#tmathml-mk-red)"/>' +
          '<g id="tmathml-m-v" class="hidden"><circle class="tmathml-pt" cx="' + MV[0] * MS + '" cy="' + MV[1] * MS + '" r="6"/></g>' +
        '</g></g></g>') +
      I('tmathml-m-card', 490, 24, '<div class="tmathml-mtx"><span class="tmathml-br">[</span><span class="tmathml-mcols">' +
        '<b id="tmathml-m-a" class="green">1</b><b id="tmathml-m-b" class="red">0</b><b id="tmathml-m-c" class="green">0</b><b id="tmathml-m-d" class="red">1</b>' +
        '</span><span class="tmathml-br">]</span><span class="tmathml-det">det = <b id="tmathml-m-det">1</b></span></div>', { w: 290, cls: 'card gray hidden' }) +
      T.note('tmathml-m-n0', 490, 150, 290, '<b>Identity</b>: i stays [1, 0] (green), j stays [0, 1] (red). Nothing moves.', 'gray') +
      T.note('tmathml-m-n1', 490, 150, 290, '<b>Stretch</b>: column 1 = [2, 0], so i doubles. j is unchanged. Widths double.', 'blue') +
      T.note('tmathml-m-n2', 490, 150, 290, '<b>Rotate 90°</b>: i lands on [0, 1], j on [−1, 0]. The F turns on its side.', 'purple') +
      T.note('tmathml-m-n3', 490, 150, 290, '<b>Shear</b>: i stays, j moves to [1, 1]. Squares lean over.', 'amber') +
      T.note('tmathml-m-n4', 490, 150, 290, '<b>SH @ R</b> = [[1, −1], [1, 0]]: rotate first, then shear. Read right to left.', 'green') +
      T.note('tmathml-m-n5', 490, 150, 290, '<b>det 0</b>: both columns point along one line. The plane collapses onto it.', 'red') +
      T.note('tmathml-m-vn', 490, 250, 290, 'v = [2, 1] → 2 · [1, 0] + 1 · [1, 1] = <b>[3, 1]</b>', 'amber') +
      T.note('tmathml-m-dc', 490, 250, 290, 'Shaded unit square: area 1 → <b>det</b>. Stretch: 2. Shear: 1. Collapse: 0.', 'blue') +
      T.moral('tmathml-m-moral', 398, 'A matrix is a function on space: its columns say where the axes go'),
    steps: [
      { line: [1], say: 'Draw the plane with two unit arrows: <b>i = [1, 0]</b> in green and <b>j = [0, 1]</b> in red. The F shape shows which way is up.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n0'); mSet(a, 'id');
      }, wait: 3200 },
      { line: [2, 3, 4], say: 'A matrix moves every point. Its <b>first column</b> is where i lands, its <b>second column</b> is where j lands. [[2, 0], [0, 1]] doubles every width.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n1'); mSet(a, 'st');
      }, wait: 3600 },
      { line: [5, 6, 7], say: 'Columns [0, 1] and [−1, 0]: i now points up and j points left, so the whole plane <b>rotates 90°</b>.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n2'); mSet(a, 'ro');
      }, wait: 3400 },
      { line: [8, 9, 10], say: '[[1, 1], [0, 1]] keeps i but sends j to [1, 1]. Grid squares become leaning parallelograms: a <b>shear</b>.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n3'); mSet(a, 'sh');
      }, wait: 3400 },
      { line: [11, 12], say: 'Any point is x·i + y·j, so it lands on x·(column 1) + y·(column 2). Under the shear, v = [2, 1] goes to <b>[3, 1]</b>.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n3 tmathml-m-v tmathml-m-vn'); mSet(a, 'id');
        a.later(900, function () { mSet(a, 'sh'); });
      }, wait: 3800 },
      { line: [14, 15, 16], say: 'Two moves in a row are one matrix. <b>SH @ R</b> rotates first, then shears: read right to left. R @ SH gives a different picture, so <b>order matters</b>.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n4 tmathml-m-v'); mSet(a, 'sr');
      }, wait: 3800 },
      { line: [17, 18], say: 'The <b>determinant</b> says how much areas grow. The stretch doubles the shaded square (det 2); the shear only tilts it (det 1).', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n1 tmathml-m-sq tmathml-m-dc'); mSet(a, 'st');
      }, wait: 3600 },
      { line: [19, 20, 21, 22], say: '[[1, 2], [0.5, 1]] has det <b>0</b>: the whole plane is squashed onto one line. Different points now land on the same spot, so the move <b>cannot be undone</b>.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n5 tmathml-m-sq tmathml-m-dc'); mSet(a, 'z');
      }, wait: 4000 },
      { line: [14], say: 'A network layer does exactly this: <b>W @ x</b> reshapes space, layer after layer, until the classes are easy to separate.', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n4 tmathml-m-moral'); mSet(a, 'sr');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Matrix multiplication shapes ======================= */
  var MX = [[1, 0, 2], [0, 1, 1], [2, 1, 0], [1, 1, 1]];
  var MW = [[1, -1], [0, 2], [1, 0]];
  var MB = [0, 1];
  var MY = MX.map(function (r) { return [0, 1].map(function (c) { return r[0] * MW[0][c] + r[1] * MW[1][c] + r[2] * MW[2][c]; }); });
  var MYB = MY.map(function (r) { return [r[0] + MB[0], r[1] + MB[1]]; });
  if (JSON.stringify(MY) !== '[[3,-1],[1,2],[2,0],[2,1]]' || JSON.stringify(MYB) !== '[[3,0],[1,3],[2,1],[2,2]]' || MY[1][1] !== 2 ||
    MX.length * MW.length * MW[0].length !== 24) throw new Error('matmul-shapes: data');
  var fm = function (M) { return M.map(function (r) { return r.map(function (v) { return f(v, 0); }); }); };
  var blank = function (n, m) { var r = []; for (var i = 0; i < n; i++) { r.push([]); for (var j = 0; j < m; j++) r[i].push(''); } return r; };
  var yCells = function (a, M) { M.forEach(function (r, i) { r.forEach(function (v, j) { a.text('tmathml-s-y' + i + '-' + j, v === '' ? '' : f(v, 0)); }); }); };
  var sHi = 'tmathml-s-x1-0 tmathml-s-x1-1 tmathml-s-x1-2 tmathml-s-w0-1 tmathml-s-w1-1 tmathml-s-w2-1 tmathml-s-y1-1';
  var sAll = 'tmathml-s-x tmathml-s-xs tmathml-s-at tmathml-s-w tmathml-s-ws tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-b tmathml-s-bs ' +
    'tmathml-s-n tmathml-s-err tmathml-s-wt tmathml-s-chain tmathml-s-moral';
  var sPaint = T.paint(sAll);
  var sBase = 'tmathml-s-x tmathml-s-xs tmathml-s-at tmathml-s-w tmathml-s-ws ';
  var sNote = function (a, tone, html) { T.tone(a, 'tmathml-s-n', tone); a.text('tmathml-s-n', html); };

  S.push({
    level: 'core', id: 'matmul-shapes', title: 'Matrix Multiplication Shapes', pillar: 'Linear algebra', file: 'shapes.py',
    tag: '(n, <b>k</b>) @ (<b>k</b>, m) → (n, m). The inner sizes must match, the outer sizes are what you get, and every output cell is one <b>row · column</b> dot product.',
    code: [
      'import numpy as np',
      'X = np.array([[1, 0, 2],         # 4 samples',
      '              [0, 1, 1],         # x 3 features',
      '              [2, 1, 0],',
      '              [1, 1, 1]])        # shape (4, 3)',
      'W = np.array([[1, -1],           # 3 in -> 2 out',
      '              [0,  2],',
      '              [1,  0]])          # shape (3, 2)',
      'b = np.array([0, 1])             # shape (2,)',
      '# (4, 3) @ (3, 2) -> (4, 2)',
      'Y = X @ W                        # [[3 -1] [1 2] [2 0] [2 1]]',
      'Y = Y + b                        # b is copied to each row',
      'print(Y.shape, Y[1, 1])          # (4, 2) 3',
      '',
      '# X @ W.T -> ValueError: (4, 3) @ (2, 3)',
      'print(X.shape, W.T.shape)        # inner sizes 3 != 2',
      '',
      'W2 = np.array([[1], [-1]])       # 2 in -> 1 out',
      'out = (X @ W + b) @ W2           # (4, 2) @ (2, 1)',
      'print(out.shape)                 # (4, 1)'
    ].join('\n'),
    html:
      T.mat('tmathml-s-x', 30, 70, fm(MX), 40, 'blue', 'tmathml-s-x') +
      I('tmathml-s-xs', 30, 250, 'X <b>(4, 3)</b><br><small>4 samples × 3 features</small>', { w: 150, cls: 'tmathml-shape blue hidden' }) +
      I('tmathml-s-at', 182, 140, '@', { cls: 'tmathml-op hidden' }) +
      T.mat('tmathml-s-w', 220, 90, fm(MW), 40, 'purple', 'tmathml-s-w') +
      I('tmathml-s-ws', 216, 250, 'W <b>(3, 2)</b><br><small>3 in → 2 out</small>', { w: 120, cls: 'tmathml-shape purple hidden' }) +
      I('tmathml-s-wt', 216, 250, 'W.T <b>(2, 3)</b><br><small>3 ≠ 2</small>', { w: 120, cls: 'tmathml-shape red hidden' }) +
      I('tmathml-s-eq', 322, 140, '=', { cls: 'tmathml-op hidden' }) +
      T.mat('tmathml-s-y', 356, 70, blank(4, 2), 44, 'green', 'tmathml-s-y') +
      I('tmathml-s-ys', 350, 250, 'Y <b>(4, 2)</b><br><small>1 row per sample</small>', { w: 130, cls: 'tmathml-shape green hidden' }) +
      I('tmathml-s-b', 220, 300, '<span class="tmathml-brow"><b>0</b><b>1</b></span>', { cls: 'tmathml-mat amber hidden' }) +
      I('tmathml-s-bs', 300, 306, '+ b <b>(2,)</b> → copied to all 4 rows', { cls: 'tmathml-shape amber hidden' }) +
      T.note('tmathml-s-n', 510, 70, 270, '–', 'gray') +
      I('tmathml-s-err', 510, 220, '<b>ValueError</b>: matmul: mismatch in core dimension 0 … (size 2 is different from 3)', { w: 270, cls: 'tmathml-err hidden' }) +
      I('tmathml-s-chain', 30, 330, '<span class="tmathml-chip blue">(4, 3)</span> @ <span class="tmathml-chip purple">(3, 2)</span> → <span class="tmathml-chip green">(4, 2)</span>' +
        ' @ <span class="tmathml-chip amber">(2, 1)</span> → <span class="tmathml-chip red">(4, 1)</span>', { cls: 'tmathml-chainrow hidden' }) +
      T.moral('tmathml-s-moral', 398, 'Inner sizes must match; the outer sizes are what you get'),
    steps: [
      { line: [1, 2, 3, 4], say: 'A batch of data is a matrix: <b>4 rows</b> (samples) × <b>3 columns</b> (features). Its <b>shape</b> is (4, 3).', run: function (a) {
        sPaint(a, 'tmathml-s-x tmathml-s-xs');
        a.rm(sHi, 'tmathml-hi');
      }, wait: 3200 },
      { line: [5, 6, 7], say: 'A layer’s weights W have shape (3, 2): 3 inputs in, 2 outputs out. The <b>inner sizes</b> must match: (4, <b>3</b>) @ (<b>3</b>, 2).', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-n');
        a.rm(sHi, 'tmathml-hi');
        sNote(a, 'purple', 'X has <b>3</b> columns, W has <b>3</b> rows: they match, so X @ W works.');
      }, wait: 3400 },
      { line: [9], say: 'The result keeps the <b>outer</b> sizes: (4, 3) @ (3, 2) → <b>(4, 2)</b>. One row out per sample, one column per output.', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n');
        a.rm(sHi, 'tmathml-hi'); yCells(a, blank(4, 2));
        sNote(a, 'green', '(4, <s>3</s>) @ (<s>3</s>, 2) → <b>(4, 2)</b>. The matching 3 is used up by the sums.');
      }, wait: 3400 },
      { line: [10], say: 'Each output cell is a <b>dot product</b>: row 1 of X with column 1 of W = 0×(−1) + 1×2 + 1×0 = <b>2</b>.', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n');
        yCells(a, blank(4, 2)); a.text('tmathml-s-y1-1', '2');
        a.add(sHi, 'tmathml-hi');
        sNote(a, 'amber', 'Y[1, 1] = [0, 1, 1] · [−1, 2, 0] = 0 + 2 + 0 = <b>2</b>');
      }, wait: 3600 },
      { line: [10], say: 'Every cell is one row · one column: 4 × 2 = 8 dot products of length 3, so <b>24</b> multiply-adds. That count is why big models need fast hardware.', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MY);
        sNote(a, 'green', 'Cost of (n, k) @ (k, m) = n × k × m = 4 × 3 × 2 = <b>24</b> multiply-adds.');
      }, wait: 3600 },
      { line: [8, 11, 12], say: 'Adding the bias b, shape (2,), <b>broadcasts</b>: NumPy copies it down to all 4 rows. Y[1, 1] becomes 2 + 1 = <b>3</b>.', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-b tmathml-s-bs tmathml-s-n');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MYB); a.add('tmathml-s-y1-1', 'tmathml-hi');
        sNote(a, 'amber', 'Broadcasting lines shapes up from the <b>right</b>: (4, 2) + (2,) works; (4, 2) + (4,) does not.');
      }, wait: 3600 },
      { line: [14, 15], say: 'Use W.T, shape (2, 3), by mistake and the inner sizes are 3 and 2. NumPy stops with a <b>ValueError</b>: the most common bug in model code.', run: function (a) {
        sPaint(a, 'tmathml-s-x tmathml-s-xs tmathml-s-at tmathml-s-w tmathml-s-wt tmathml-s-n tmathml-s-err');
        a.rm(sHi, 'tmathml-hi');
        sNote(a, 'red', '(4, <b>3</b>) @ (<b>2</b>, 3): inner sizes differ. Print <code>.shape</code> before you guess.');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'Stack layers and the shapes chain like dominoes: (4, 3) → (4, 2) → <b>(4, 1)</b>, one prediction per sample.', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n tmathml-s-chain');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MYB);
        sNote(a, 'blue', 'Write the shape as a comment next to every line. Most model bugs show up there first.');
      }, wait: 3600 },
      { line: [9, 10], say: 'Read any matrix product by its shapes first, then by its numbers.', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-chain tmathml-s-moral');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MYB);
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Derivatives ======================= */
  var DL = function (w) { return (w - 3) * (w - 3) + 1; };
  var DD = function (w) { return 2 * (w - 3); };
  var DW = 1, DH = [2, 1, 0.1, 0.001];
  var D_SL = DH.map(function (h) { return (DL(DW + h) - DL(DW)) / h; });
  if (DL(DW) !== 5 || D_SL.map(function (v) { return v.toFixed(3); }).join() !== '-2.000,-3.000,-3.900,-3.999' || DD(DW) !== -4 ||
    (DL(1.01) - DL(1)).toFixed(4) !== '-0.0399' || DD(3) !== 0) throw new Error('derivatives-slope: data');
  var DO = [70, 400], DSX = 60, DSY = 22;
  var dx = function (w) { return DO[0] + w * DSX; }, dy = function (l) { return DO[1] - l * DSY; };
  var dCurve = []; for (var w0 = -0.4; w0 <= 6.01; w0 += 0.1) dCurve.push([dx(w0), dy(DL(w0))]);
  /* secant / tangent through (w, L(w)) with slope m, drawn from w - l to w + r */
  var dLine = function (w, m, l, r) { return T.seg(dx(w - l), dy(DL(w) - m * l), dx(w + r), dy(DL(w) + m * r)); };
  var dSec = function (h) { return T.seg(dx(DW - 0.4), dy(DL(DW) - 0.4 * (DL(DW + h) - DL(DW)) / h), dx(DW + h + 0.4), dy(DL(DW + h) + 0.4 * (DL(DW + h) - DL(DW)) / h)); };
  var dRows = DH.map(function (h, k) { return 'tmathml-d-r' + k; });
  var dAll = 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-tan tmathml-d-hd ' + dRows.join(' ') +
    ' tmathml-d-lim tmathml-d-n tmathml-d-dir tmathml-d-rules tmathml-d-moral';
  var dPaint = T.paint(dAll);
  var dNote = function (a, tone, html) { T.tone(a, 'tmathml-d-n', tone); a.text('tmathml-d-n', html); };
  var dAt = function (a, w) { T.at(a, 'tmathml-d-p', dx(w), dy(DL(w))); };

  S.push({
    level: 'core', id: 'derivatives-slope', title: 'Derivatives: Which Way Is Down?', pillar: 'Calculus', file: 'slope.py',
    tag: 'A <b>derivative</b> is the slope of a curve at one point: how fast the loss changes when you nudge a weight. Its sign says which way is downhill.',
    code: [
      'import numpy as np',
      'def L(w):                        # loss of one weight',
      '    return (w - 3)**2 + 1',
      'print(L(1.0))                    # 5.0',
      'def slope(w, h):                 # rise over run',
      '    return (L(w + h) - L(w)) / h',
      'for h in [2, 1, 0.1, 0.001]:',
      '    print(h, round(slope(1.0, h), 3))  # -2.0 -3.0 -3.9 -3.999',
      'def dL(w):                       # the derivative rule',
      '    return 2 * (w - 3)',
      'print(dL(1.0))                   # -4.0',
      '# nudge: L(1.01) - L(1) ≈ dL(1) * 0.01',
      'print(round(L(1.01) - L(1.0), 4))  # -0.0399',
      '',
      '# dL < 0: step right (w up); dL > 0: step left',
      'print(dL(3.0))                   # 0.0 -> the minimum',
      '',
      'w = np.linspace(0, 6, 7)',
      'h = 1e-5                         # central difference check',
      'num = (L(w + h) - L(w - h)) / (2 * h)',
      'print(np.allclose(num, dL(w)))   # True'
    ].join('\n'),
    html: T.svg(
      '<g id="tmathml-d-plot" class="hidden">' + T.grid(DO[0], DO[1], DSX, 0, 6, 0, 0) +
        [2, 4, 6, 8, 10, 12].map(function (l) { return '<path class="tmathml-grid" d="' + T.seg(dx(0), dy(l), dx(6), dy(l)) + '"/>'; }).join('') +
        '<path class="tmathml-axis" d="' + T.seg(dx(0), dy(0), dx(0), dy(13)) + '"/>' +
        '<path class="tmathml-curve blue" d="' + T.poly(dCurve) + '"/></g>' +
      T.path('tmathml-d-sec', dSec(2), 'tmathml-sec hidden') +
      T.path('tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2), 'tmathml-tan hidden') +
      T.dot('tmathml-d-q', dx(DW + 2), dy(DL(DW + 2)), 6, 'tmathml-ptq hidden') +
      T.dot('tmathml-d-p', dx(DW), dy(DL(DW)), 7, 'tmathml-pt hidden') +
      T.vec('tmathml-d-dir', dx(DW), dy(0) - 14, dx(DW + 1.2), dy(0) - 14, 'green')) +
      [0, 1, 2, 3, 4, 5, 6].map(function (w) { return I('tmathml-d-x' + w, dx(w) - 5, dy(0) + 6, String(w), { cls: 'tmathml-tick' }); }).join('') +
      I('tmathml-d-xl', dx(6) + 10, dy(0) - 10, 'w', { cls: 'tmathml-tick' }) +
      I('tmathml-d-yl', dx(0) + 8, dy(13) - 6, 'L(w) = (w − 3)² + 1', { cls: 'label' }) +
      I('tmathml-d-pl', dx(DW) + 12, dy(DL(DW)) - 12, 'w = 1, L = 5', { cls: 'tmathml-tag amber hidden' }) +
      T.row('tmathml-d-hd', 490, 24, 290, [[90, 'h (run)', '', 'r'], [150, 'slope = rise ÷ run', '', 'r']], 'tmathml-th') +
      DH.map(function (h, k) {
        return T.row('tmathml-d-r' + k, 490, 54 + k * 36, 290, [[90, String(h), '', 'r m'], [150, f(D_SL[k], 3), '', 'r m b']], k === 3 ? 'blue' : 'gray');
      }).join('') +
      I('tmathml-d-lim', 490, 202, 'h → 0: slope → <b>−4</b> = L′(1)', { w: 290, cls: 'tmathml-tr green hidden' }) +
      T.note('tmathml-d-n', 490, 250, 290, '–', 'gray') +
      I('tmathml-d-rules', 490, 250, '<div class="hd">Rules you will use</div><div class="field"><i>(xⁿ)′</i><b>n · xⁿ⁻¹</b></div>' +
        '<div class="field"><i>(f + g)′</i><b>f′ + g′</b></div><div class="field"><i>(c)′</i><b>0</b></div>', { w: 290, cls: 'card blue hidden' }) +
      T.moral('tmathml-d-moral', 398, 'The derivative says which way is downhill, and how steep'),
    steps: [
      { line: [1, 2, 3], say: 'One weight w, one loss <b>L(w) = (w − 3)² + 1</b>. Training wants the w at the bottom. At w = 1 the loss is 5.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl'); dAt(a, DW);
      }, wait: 3200 },
      { line: [4, 5], say: 'Slope is <b>rise over run</b>. From w = 1 to w = 3 the loss falls by 4 over a run of 2: a slope of <b>−2</b>.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-hd tmathml-d-r0'); dAt(a, DW);
        T.d(a, 'tmathml-d-sec', dSec(2)); T.at(a, 'tmathml-d-q', dx(DW + 2), dy(DL(DW + 2)));
      }, wait: 3400 },
      { line: [6, 7], say: 'Move the second point closer, h = 1: the slope is now <b>−3</b>. The line tilts towards the curve’s own direction.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-hd tmathml-d-r0 tmathml-d-r1'); dAt(a, DW);
        T.d(a, 'tmathml-d-sec', dSec(1)); T.at(a, 'tmathml-d-q', dx(DW + 1), dy(DL(DW + 1)));
      }, wait: 3200 },
      { line: [6, 7], say: 'Closer still: −3.9, then −3.999. The slopes settle on one number, the <b>derivative</b>: the slope of the curve exactly at w = 1.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-hd ' + dRows.join(' ') + ' tmathml-d-lim'); dAt(a, DW);
        T.d(a, 'tmathml-d-sec', dSec(0.1)); T.at(a, 'tmathml-d-q', dx(DW + 0.1), dy(DL(DW + 0.1)));
      }, wait: 3600 },
      { line: [8, 9, 10], say: 'A rule gives it directly: L′(w) = 2(w − 3), so L′(1) = <b>−4</b>. The <b>tangent</b> line touches the curve with exactly that slope.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-tan tmathml-d-hd ' + dRows.join(' ') + ' tmathml-d-lim'); dAt(a, DW);
        T.d(a, 'tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2));
      }, wait: 3400 },
      { line: [11, 12], say: 'A derivative is a <b>sensitivity</b>: nudge w by +0.01 and the loss changes by about −4 × 0.01 = <b>−0.04</b>. The real change is −0.0399.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-tan tmathml-d-hd ' + dRows.join(' ') + ' tmathml-d-lim tmathml-d-n'); dAt(a, DW);
        T.d(a, 'tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2));
        dNote(a, 'amber', 'ΔL ≈ L′(w) × Δw = −4 × 0.01 = −0.04. Bigger |L′| = more effect per nudge.');
      }, wait: 3600 },
      { line: [14], say: 'A <b>negative</b> slope means the loss falls to the right, so increase w. A positive slope means decrease it. Always step <b>against</b> the slope.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-tan tmathml-d-dir tmathml-d-n'); dAt(a, DW);
        T.d(a, 'tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2));
        dNote(a, 'green', 'L′(1) = −4 &lt; 0 → move w <b>up</b>. The green arrow points downhill.');
      }, wait: 3400 },
      { line: [15], say: 'At w = 3 the slope is <b>0</b>: the tangent is flat and we are at the bottom. Gradient descent stops where the derivative vanishes.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-tan tmathml-d-n'); dAt(a, 3);
        T.d(a, 'tmathml-d-tan', dLine(3, 0, 1.4, 1.4));
        dNote(a, 'blue', 'L′(3) = 2 × (3 − 3) = <b>0</b>, L(3) = 1: the minimum.');
      }, wait: 3400 },
      { line: [17, 18, 19, 20], say: 'You need only a few rules: powers, sums, constants. And you can <b>check</b> any derivative in code with a central difference.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-tan tmathml-d-rules'); dAt(a, 3);
        T.d(a, 'tmathml-d-tan', dLine(3, 0, 1.4, 1.4));
      }, wait: 3400 },
      { line: [8, 9], say: 'Next: many weights at once, and steps downhill.', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-tan tmathml-d-rules tmathml-d-moral'); dAt(a, 3);
        T.d(a, 'tmathml-d-tan', dLine(3, 0, 1.4, 1.4));
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'vectors-similarity': {
      facts: [
        ['Vector', 'An ordered list of numbers; also an arrow from the origin. NumPy: a 1-D array'],
        ['Dot product', 'u · v = Σ uᵢvᵢ = ‖u‖ ‖v‖ cos θ. Big when the arrows are long and agree'],
        ['Norm', '‖v‖ = √(v · v), the length. np.linalg.norm(v)'],
        ['Cosine similarity', 'u · v ÷ (‖u‖ ‖v‖), from −1 (opposite) through 0 (unrelated) to 1 (same direction)'],
        ['Orthogonal', 'Dot product 0: the arrows meet at a right angle']
      ],
      pitfalls: [
        'Ranking by raw dot product when the vectors have very different lengths: popular or long items win for the wrong reason.',
        'Comparing vectors from different models or spaces: their numbers do not mean the same thing.',
        'Dividing by a zero norm: an all-zero vector has no direction, so guard against it.'
      ],
      uses: [
        'Embedding search: normalise every vector once, then one matrix-vector product ranks the whole catalogue.',
        'Recommendations: user and item vectors whose dot product predicts a rating.',
        'Attention in transformers compares a query vector with key vectors by dot product.'
      ],
      interview: [
        { q: 'When would you prefer cosine similarity to a dot product?', a: 'When length is noise, not signal: for example document embeddings where a longer text gives a longer vector. Cosine compares direction only. If length carries meaning (confidence, popularity), the dot product may be the better score.' },
        { q: 'How do you compute cosine similarity for many vectors quickly?', a: 'Normalise each row to length 1 once; then cosine is just a dot product, and a matrix product X @ q scores every row in one call.' }
      ]
    },
    'matrix-transform': {
      facts: [
        ['Linear map', 'A function that keeps the origin fixed and grid lines straight, parallel and evenly spaced'],
        ['Columns', 'Column k of M is where the k-th unit vector lands: M @ e_k'],
        ['Composition', 'A @ B means “do B, then A”: products read right to left'],
        ['Determinant', 'How much areas (volumes) scale; negative means the plane is flipped'],
        ['Singular', 'det 0: space collapses into a lower dimension and the map has no inverse']
      ],
      pitfalls: [
        'Assuming A @ B equals B @ A: matrix products are generally not commutative.',
        'Treating a tiny determinant as safe: a near-singular matrix makes inverses huge and unstable.',
        'Mixing row-vector (x @ W) and column-vector (W @ x) conventions in one codebase.'
      ],
      uses: [
        'Every dense layer is a linear map W followed by a shift b and a non-linearity.',
        'Image augmentation (rotate, scale, shear) uses exactly these 2×2 (or 3×3) matrices.',
        'Graphics and robotics chain rotations and scalings by multiplying matrices.'
      ],
      interview: [
        { q: 'What does it mean that a matrix has determinant 0?', a: 'Its columns are linearly dependent, so it squashes space into a lower dimension. Different inputs map to the same output, information is lost, and the matrix has no inverse.' },
        { q: 'Why do neural networks need non-linear activations between layers?', a: 'Two linear maps in a row are one linear map (W2 @ W1). Without a non-linearity, any depth collapses into a single matrix and can only draw straight boundaries.' }
      ]
    },
    'matmul-shapes': {
      facts: [
        ['Rule', '(n, k) @ (k, m) → (n, m): inner sizes match, outer sizes remain'],
        ['One cell', 'Y[i, j] = row i of X · column j of W'],
        ['Cost', 'n × k × m multiply-adds; doubling every size costs 8× the work'],
        ['Broadcasting', 'Shapes are compared from the right; a size-1 or missing axis is stretched to fit'],
        ['@ vs *', '@ is matrix multiplication; * multiplies element by element']
      ],
      pitfalls: [
        'Using * where you meant @: with broadcasting it may even run and give a silently wrong shape.',
        'A (n,) vector vs a (n, 1) column: they broadcast differently, e.g. (n,) + (n, 1) gives (n, n).',
        'Transposing to “make it fit” without checking which axis means what.'
      ],
      uses: [
        'A whole batch through a layer in one call: X @ W + b.',
        'Estimating the compute of a model from its shapes before you train it.',
        'Debugging: printing .shape after each line finds most model bugs fast.'
      ],
      interview: [
        { q: 'X has shape (32, 128) and W has shape (128, 10). What is X @ W and how many multiply-adds does it cost?', a: '(32, 10), costing 32 × 128 × 10 = 40,960 multiply-adds.' },
        { q: 'What does (4, 2) + (2,) do in NumPy?', a: 'Broadcasting lines the shapes up from the right; the (2,) vector is treated as (1, 2) and added to each of the 4 rows.' }
      ]
    },
    'derivatives-slope': {
      facts: [
        ['Derivative', 'L′(w) = limit of (L(w + h) − L(w)) / h as h → 0: the slope at one point'],
        ['Tangent', 'The line through (w, L(w)) with slope L′(w)'],
        ['Sensitivity', 'ΔL ≈ L′(w) × Δw for small nudges'],
        ['Stationary point', 'L′(w) = 0: a minimum, a maximum or a flat saddle'],
        ['Central difference', '(L(w + h) − L(w − h)) / 2h: a more accurate numerical check']
      ],
      pitfalls: [
        'Choosing h too small in a numerical check: with floats, h = 1e-12 gives rounding noise, not a better slope.',
        'Reading L′ = 0 as “the best value”: it can also be a maximum or a saddle.',
        'Forgetting that the slope says how fast, not how far: a big slope does not mean the minimum is far away.'
      ],
      uses: [
        'Every training step uses derivatives of the loss to decide how to move each weight.',
        'Gradient checking: compare backprop’s answer with a central difference on a tiny model.',
        'Sensitivity analysis: which input changes the output most.'
      ],
      interview: [
        { q: 'How would you check that a hand-written derivative is right?', a: 'Compare it with a central difference (L(w + h) − L(w − h)) / 2h at several points, with h around 1e-5, using np.allclose. Large mismatches mean a bug.' },
        { q: 'What does the sign of the derivative tell gradient descent?', a: 'Which way the loss rises. Gradient descent moves the weight the opposite way: down when L′ > 0, up when L′ < 0.' }
      ]
    }
  });
})();
