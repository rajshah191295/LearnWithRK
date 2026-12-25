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
    level: 'core', id: 'vectors-similarity', title: 'ベクトルと内積', pillar: '線形代数', file: 'similarity.py',
    tag: 'ベクトルは数のリストであり、矢印でもあります。<b>内積</b>は 2 本の矢印がどれだけ一致するかを測り、<b>コサイン類似度</b>は向きだけを残します。',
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
      I('tmathml-v-axl', vx(9) - 60, vy(0) + 8, 'アクション →', { cls: 'label' }) +
      I('tmathml-v-ayl', vx(0) + 8, vy(5) - 4, '↑ 恋愛', { cls: 'label' }) +
      T.note('tmathml-v-calc', 470, 24, 310, '<span id="tmathml-v-calct">–</span>', 'amber') +
      T.row('tmathml-v-hd', 470, 128, 310, [[58, '作品'], [70, 'ベクトル'], [50, 'q · v', '', 'r'], [56, '‖v‖', '', 'r'], [56, 'cos', '', 'r']], 'tmathml-th') +
      VX.map(function (v, k) {
        return T.row('tmathml-v-r' + k, 470, 158 + k * 40, 310, [[58, '<b>' + VN[k] + '</b>'], [70, '[' + f(v[0], 0) + ', ' + f(v[1], 0) + ']', '', 'm'],
          [50, '', 'tmathml-v-r' + k + 'd', 'r m'], [56, '', 'tmathml-v-r' + k + 'n', 'r m'], [56, '', 'tmathml-v-r' + k + 'c', 'r m b']], VT[k]);
      }).join('') +
      T.note('tmathml-v-bat', 470, 330, 310, '<b>X @ q</b> → [13, 7, 34, 0]：1 回の呼び出しで全作品を採点します。検索エンジンはこれを何百万行に対して行います。', 'blue') +
      T.moral('tmathml-v-moral', 398, '内積 = 長さ × 一致度。コサインは一致度だけを残す'),
    steps: [
      { line: [1], say: 'ベクトルは数のリストであり、矢印でもあります。あなたの映画の好み <b>q = [4, 1]</b> は、アクション多め、恋愛少しという意味です。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql');
      }, wait: 3200 },
      { line: [2, 3, 4, 5], say: '各作品も<b>同じ 2 つの特徴量</b>のベクトルです。あなたに合う作品は q と同じ方向を向いているはずです。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' '));
        vClear(a);
      }, wait: 3200 },
      { line: [7, 8], say: '<b>内積</b>は対応する成分どうしを掛けて足します。q · A = 4×3 + 1×1 = <b>13</b>。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        a.text('tmathml-v-r0d', '13');
        a.text('tmathml-v-calct', 'q · A = 4×3 + 1×1 = <b>13</b>');
        a.add('tmathml-v-r0', 'glow');
      }, wait: 3400 },
      { line: [9], say: '全作品で計算します。<b>C は 34 点</b>で A を大きく引き離しますが、それは矢印が<b>長い</b>からにすぎません。向きはあなたと同じです。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        a.text('tmathml-v-calct', 'q · C = 4×8 + 1×2 = <b>34</b>。C = 2 × q：同じ向きで長さは 2 倍。');
        a.add('tmathml-v-r2', 'glow');
      }, wait: 3600 },
      { line: [10, 11], say: '<b>ノルム</b> ‖v‖ は矢印の長さです。A なら √(3² + 1²) ≈ 3.16。長いベクトルは、関わるすべての内積を水増しします。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        a.text('tmathml-v-calct', '‖A‖ = √(3² + 1²) ≈ <b>3.16</b> · ‖q‖ = √17 ≈ <b>4.12</b>');
      }, wait: 3400 },
      { line: [12, 13], say: '両方の長さで割ると角度だけが残ります。これが<b>コサイン類似度</b>です。A は 0.997 でほぼ同じ好み、B は 0.537 にとどまります。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'cos(q, A) = 13 ÷ (4.12 × 3.16) ≈ <b>0.997</b>');
        a.add('tmathml-v-r0 tmathml-v-r2', 'glow');
      }, wait: 3600 },
      { line: [14], say: '内積が <b>0</b> なら直角です。D はあなたの好みと何も共有していません。逆向きの矢印なら −1 になります。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc tmathml-v-ra');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'q · D = 4×(−1) + 1×4 = <b>0</b> → 90°。cos：1 は同じ向き · 0 は無関係 · −1 は逆向き。');
        a.add('tmathml-v-r3', 'glow');
        a.add('tmathml-v-r1', 'dim');
      }, wait: 3600 },
      { line: [16, 17, 18], say: '作品を行列の行として積み重ねれば、<b>X @ q</b> ですべての内積が一度に出ます。先に行を正規化すればコサインで順位付けでき、C、A、B、D の順です。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc tmathml-v-bat');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'コサインによる順位：<b>C</b> 1.000 · <b>A</b> 0.997 · <b>B</b> 0.537 · <b>D</b> 0.000');
      }, wait: 3600 },
      { line: [12, 18], say: '埋め込み、レコメンド、検索はすべてここから始まります。物をベクトルに変え、向きを比べるのです。', run: function (a) {
        vPaint(a, 'tmathml-v-plot tmathml-v-q tmathml-v-ql ' + vArrows + ' tmathml-v-hd ' + vRows.join(' ') + ' tmathml-v-calc tmathml-v-bat tmathml-v-moral');
        vClear(a);
        vFill(a, 'd', V_DOT.map(function (v) { return f(v, 0); }));
        vFill(a, 'n', V_LEN.map(function (v) { return f(v, 2); }));
        vFill(a, 'c', V_COS.map(function (v) { return f(v, 3); }));
        a.text('tmathml-v-calct', 'コサインによる順位：<b>C</b> 1.000 · <b>A</b> 0.997 · <b>B</b> 0.537 · <b>D</b> 0.000');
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
    level: 'core', id: 'matrix-transform', title: '行列は空間を動かす', pillar: '線形代数', file: 'transform.py',
    tag: '2×2 行列は<b>平面上の関数</b>です。1 列目は x 方向の矢印の行き先、2 列目は y 方向の矢印の行き先で、ほかのすべてはそこから決まります。',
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
        '</span><span class="tmathml-br">]</span><span class="tmathml-det">行列式 = <b id="tmathml-m-det">1</b></span></div>', { w: 290, cls: 'card gray hidden' }) +
      T.note('tmathml-m-n0', 490, 150, 290, '<b>単位行列</b>：i は [1, 0]（緑）、j は [0, 1]（赤）のまま。何も動きません。', 'gray') +
      T.note('tmathml-m-n1', 490, 150, 290, '<b>伸縮</b>：1 列目 = [2, 0] なので i が 2 倍に。j は変わらず、幅が 2 倍になります。', 'blue') +
      T.note('tmathml-m-n2', 490, 150, 290, '<b>90° 回転</b>：i は [0, 1]、j は [−1, 0] へ。F が横倒しになります。', 'purple') +
      T.note('tmathml-m-n3', 490, 150, 290, '<b>せん断</b>：i はそのまま、j は [1, 1] へ。正方形が傾きます。', 'amber') +
      T.note('tmathml-m-n4', 490, 150, 290, '<b>SH @ R</b> = [[1, −1], [1, 0]]：先に回転、次にせん断。右から左へ読みます。', 'green') +
      T.note('tmathml-m-n5', 490, 150, 290, '<b>行列式 0</b>：2 つの列が同じ直線上を向き、平面がその直線につぶれます。', 'red') +
      T.note('tmathml-m-vn', 490, 250, 290, 'v = [2, 1] → 2 · [1, 0] + 1 · [1, 1] = <b>[3, 1]</b>', 'amber') +
      T.note('tmathml-m-dc', 490, 250, 290, '影付きの単位正方形：面積 1 → <b>行列式</b>。伸縮：2、せん断：1、つぶれ：0。', 'blue') +
      T.moral('tmathml-m-moral', 398, '行列は空間上の関数：列が軸の行き先を示す'),
    steps: [
      { line: [1], say: '平面に 2 本の単位矢印を描きます。緑が <b>i = [1, 0]</b>、赤が <b>j = [0, 1]</b>。F の形で上下の向きがわかります。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n0'); mSet(a, 'id');
      }, wait: 3200 },
      { line: [2, 3, 4], say: '行列はすべての点を動かします。<b>1 列目</b>は i の行き先、<b>2 列目</b>は j の行き先です。[[2, 0], [0, 1]] はすべての幅を 2 倍にします。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n1'); mSet(a, 'st');
      }, wait: 3600 },
      { line: [5, 6, 7], say: '列が [0, 1] と [−1, 0]：i は上を、j は左を向くので、平面全体が<b>90° 回転</b>します。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n2'); mSet(a, 'ro');
      }, wait: 3400 },
      { line: [8, 9, 10], say: '[[1, 1], [0, 1]] は i をそのままにし、j を [1, 1] へ送ります。格子の正方形が傾いた平行四辺形になります。これが<b>せん断</b>です。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n3'); mSet(a, 'sh');
      }, wait: 3400 },
      { line: [11, 12], say: 'どの点も x·i + y·j なので、行き先は x·(1 列目) + y·(2 列目) です。せん断では v = [2, 1] が <b>[3, 1]</b> へ移ります。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n3 tmathml-m-v tmathml-m-vn'); mSet(a, 'id');
        a.later(900, function () { mSet(a, 'sh'); });
      }, wait: 3800 },
      { line: [14, 15, 16], say: '2 回続けた動きは 1 つの行列です。<b>SH @ R</b> は先に回転し、次にせん断します（右から左へ読む）。R @ SH は別の絵になるので、<b>順序が大事</b>です。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n4 tmathml-m-v'); mSet(a, 'sr');
      }, wait: 3800 },
      { line: [17, 18], say: '<b>行列式</b>は面積が何倍になるかを表します。伸縮は影付きの正方形を 2 倍にし（行列式 2）、せん断は傾けるだけです（行列式 1）。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n1 tmathml-m-sq tmathml-m-dc'); mSet(a, 'st');
      }, wait: 3600 },
      { line: [19, 20, 21, 22], say: '[[1, 2], [0.5, 1]] の行列式は <b>0</b>：平面全体が 1 本の直線につぶされます。違う点が同じ場所に重なるので、この動きは<b>元に戻せません</b>。', run: function (a) {
        mPaint(a, mBase + 'tmathml-m-n5 tmathml-m-sq tmathml-m-dc'); mSet(a, 'z');
      }, wait: 4000 },
      { line: [14], say: 'ネットワークの層もまさにこれをしています。<b>W @ x</b> が層ごとに空間を作り変え、クラスを分けやすくしていきます。', run: function (a) {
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
    level: 'core', id: 'matmul-shapes', title: '行列積の形（shape）', pillar: '線形代数', file: 'shapes.py',
    tag: '(n, <b>k</b>) @ (<b>k</b>, m) → (n, m)。内側のサイズは一致が必要で、外側のサイズが結果の形になり、出力の各セルは<b>行 · 列</b>の内積 1 つです。',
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
      I('tmathml-s-xs', 30, 250, 'X <b>(4, 3)</b><br><small>4 サンプル × 3 特徴量</small>', { w: 150, cls: 'tmathml-shape blue hidden' }) +
      I('tmathml-s-at', 182, 140, '@', { cls: 'tmathml-op hidden' }) +
      T.mat('tmathml-s-w', 220, 90, fm(MW), 40, 'purple', 'tmathml-s-w') +
      I('tmathml-s-ws', 216, 250, 'W <b>(3, 2)</b><br><small>3 入力 → 2 出力</small>', { w: 120, cls: 'tmathml-shape purple hidden' }) +
      I('tmathml-s-wt', 216, 250, 'W.T <b>(2, 3)</b><br><small>3 ≠ 2</small>', { w: 120, cls: 'tmathml-shape red hidden' }) +
      I('tmathml-s-eq', 322, 140, '=', { cls: 'tmathml-op hidden' }) +
      T.mat('tmathml-s-y', 356, 70, blank(4, 2), 44, 'green', 'tmathml-s-y') +
      I('tmathml-s-ys', 350, 250, 'Y <b>(4, 2)</b><br><small>サンプルごとに 1 行</small>', { w: 130, cls: 'tmathml-shape green hidden' }) +
      I('tmathml-s-b', 220, 300, '<span class="tmathml-brow"><b>0</b><b>1</b></span>', { cls: 'tmathml-mat amber hidden' }) +
      I('tmathml-s-bs', 300, 306, '+ b <b>(2,)</b> → 4 行すべてにコピー', { cls: 'tmathml-shape amber hidden' }) +
      T.note('tmathml-s-n', 510, 70, 270, '–', 'gray') +
      I('tmathml-s-err', 510, 220, '<b>ValueError</b>: matmul: mismatch in core dimension 0 … (size 2 is different from 3)', { w: 270, cls: 'tmathml-err hidden' }) +
      I('tmathml-s-chain', 30, 330, '<span class="tmathml-chip blue">(4, 3)</span> @ <span class="tmathml-chip purple">(3, 2)</span> → <span class="tmathml-chip green">(4, 2)</span>' +
        ' @ <span class="tmathml-chip amber">(2, 1)</span> → <span class="tmathml-chip red">(4, 1)</span>', { cls: 'tmathml-chainrow hidden' }) +
      T.moral('tmathml-s-moral', 398, '内側のサイズは一致させる。外側のサイズが結果になる'),
    steps: [
      { line: [1, 2, 3, 4], say: 'データのバッチは行列です。<b>4 行</b>（サンプル）× <b>3 列</b>（特徴量）で、<b>形（shape）</b>は (4, 3) です。', run: function (a) {
        sPaint(a, 'tmathml-s-x tmathml-s-xs');
        a.rm(sHi, 'tmathml-hi');
      }, wait: 3200 },
      { line: [5, 6, 7], say: '層の重み W の形は (3, 2)：3 入力、2 出力です。<b>内側のサイズ</b>が一致する必要があります：(4, <b>3</b>) @ (<b>3</b>, 2)。', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-n');
        a.rm(sHi, 'tmathml-hi');
        sNote(a, 'purple', 'X は <b>3</b> 列、W は <b>3</b> 行：一致するので X @ W は計算できます。');
      }, wait: 3400 },
      { line: [9], say: '結果は<b>外側</b>のサイズを残します：(4, 3) @ (3, 2) → <b>(4, 2)</b>。サンプルごとに 1 行、出力ごとに 1 列です。', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n');
        a.rm(sHi, 'tmathml-hi'); yCells(a, blank(4, 2));
        sNote(a, 'green', '(4, <s>3</s>) @ (<s>3</s>, 2) → <b>(4, 2)</b>。一致した 3 は和を取るときに使い切られます。');
      }, wait: 3400 },
      { line: [10], say: '出力の各セルは<b>内積</b>です。X の 1 行目と W の 1 列目 = 0×(−1) + 1×2 + 1×0 = <b>2</b>。', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n');
        yCells(a, blank(4, 2)); a.text('tmathml-s-y1-1', '2');
        a.add(sHi, 'tmathml-hi');
        sNote(a, 'amber', 'Y[1, 1] = [0, 1, 1] · [−1, 2, 0] = 0 + 2 + 0 = <b>2</b>');
      }, wait: 3600 },
      { line: [10], say: 'どのセルも 1 行 · 1 列：長さ 3 の内積が 4 × 2 = 8 個なので、積和は <b>24</b> 回。この回数こそ、大きなモデルに高速なハードウェアが要る理由です。', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MY);
        sNote(a, 'green', '(n, k) @ (k, m) のコスト = n × k × m = 4 × 3 × 2 = <b>24</b> 回の積和。');
      }, wait: 3600 },
      { line: [8, 11, 12], say: '形 (2,) のバイアス b を足すと<b>ブロードキャスト</b>されます。NumPy が 4 行すべてにコピーし、Y[1, 1] は 2 + 1 = <b>3</b> になります。', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-b tmathml-s-bs tmathml-s-n');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MYB); a.add('tmathml-s-y1-1', 'tmathml-hi');
        sNote(a, 'amber', 'ブロードキャストは形を<b>右</b>から揃えます。(4, 2) + (2,) は OK、(4, 2) + (4,) はエラーです。');
      }, wait: 3600 },
      { line: [14, 15], say: 'うっかり形 (2, 3) の W.T を使うと、内側のサイズは 3 と 2。NumPy は <b>ValueError</b> で止まります。モデルのコードで最も多いバグです。', run: function (a) {
        sPaint(a, 'tmathml-s-x tmathml-s-xs tmathml-s-at tmathml-s-w tmathml-s-wt tmathml-s-n tmathml-s-err');
        a.rm(sHi, 'tmathml-hi');
        sNote(a, 'red', '(4, <b>3</b>) @ (<b>2</b>, 3)：内側のサイズが違います。推測する前に <code>.shape</code> を表示しましょう。');
      }, wait: 3600 },
      { line: [17, 18, 19], say: '層を重ねると、形はドミノのようにつながります：(4, 3) → (4, 2) → <b>(4, 1)</b>、サンプルごとに予測 1 つです。', run: function (a) {
        sPaint(a, sBase + 'tmathml-s-eq tmathml-s-y tmathml-s-ys tmathml-s-n tmathml-s-chain');
        a.rm(sHi, 'tmathml-hi'); yCells(a, MYB);
        sNote(a, 'blue', '各行の横に形をコメントで書きましょう。モデルのバグのほとんどは、まずそこに現れます。');
      }, wait: 3600 },
      { line: [9, 10], say: '行列積はまず形で読み、それから数で読む。', run: function (a) {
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
    level: 'core', id: 'derivatives-slope', title: '微分：下りはどっち？', pillar: '微積分', file: 'slope.py',
    tag: '<b>微分</b>はある 1 点での曲線の傾きです。重みを少し動かしたとき損失がどれだけ速く変わるかを表し、その符号が下り坂の向きを教えてくれます。',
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
      T.row('tmathml-d-hd', 490, 24, 290, [[90, 'h（横の幅）', '', 'r'], [150, '傾き = 縦の変化 ÷ 横の幅', '', 'r']], 'tmathml-th') +
      DH.map(function (h, k) {
        return T.row('tmathml-d-r' + k, 490, 54 + k * 36, 290, [[90, String(h), '', 'r m'], [150, f(D_SL[k], 3), '', 'r m b']], k === 3 ? 'blue' : 'gray');
      }).join('') +
      I('tmathml-d-lim', 490, 202, 'h → 0：傾き → <b>−4</b> = L′(1)', { w: 290, cls: 'tmathml-tr green hidden' }) +
      T.note('tmathml-d-n', 490, 250, 290, '–', 'gray') +
      I('tmathml-d-rules', 490, 250, '<div class="hd">よく使う公式</div><div class="field"><i>(xⁿ)′</i><b>n · xⁿ⁻¹</b></div>' +
        '<div class="field"><i>(f + g)′</i><b>f′ + g′</b></div><div class="field"><i>(c)′</i><b>0</b></div>', { w: 290, cls: 'card blue hidden' }) +
      T.moral('tmathml-d-moral', 398, '微分は下り坂の向きと、その急さを教えてくれる'),
    steps: [
      { line: [1, 2, 3], say: '重み w が 1 つ、損失 <b>L(w) = (w − 3)² + 1</b>。学習は谷底の w を求めています。w = 1 での損失は 5 です。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl'); dAt(a, DW);
      }, wait: 3200 },
      { line: [4, 5], say: '傾きは<b>縦の変化 ÷ 横の幅</b>です。w = 1 から w = 3 まで、幅 2 で損失は 4 下がるので、傾きは <b>−2</b>。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-hd tmathml-d-r0'); dAt(a, DW);
        T.d(a, 'tmathml-d-sec', dSec(2)); T.at(a, 'tmathml-d-q', dx(DW + 2), dy(DL(DW + 2)));
      }, wait: 3400 },
      { line: [6, 7], say: '2 つ目の点を近づけて h = 1 にすると、傾きは <b>−3</b> になります。直線が曲線そのものの向きに近づきます。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-hd tmathml-d-r0 tmathml-d-r1'); dAt(a, DW);
        T.d(a, 'tmathml-d-sec', dSec(1)); T.at(a, 'tmathml-d-q', dx(DW + 1), dy(DL(DW + 1)));
      }, wait: 3200 },
      { line: [6, 7], say: 'さらに近づけると −3.9、そして −3.999。傾きは 1 つの数に落ち着きます。それが<b>微分</b>、つまり w = 1 ちょうどでの曲線の傾きです。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-q tmathml-d-sec tmathml-d-hd ' + dRows.join(' ') + ' tmathml-d-lim'); dAt(a, DW);
        T.d(a, 'tmathml-d-sec', dSec(0.1)); T.at(a, 'tmathml-d-q', dx(DW + 0.1), dy(DL(DW + 0.1)));
      }, wait: 3600 },
      { line: [8, 9, 10], say: '公式を使えば直接求まります。L′(w) = 2(w − 3) なので L′(1) = <b>−4</b>。<b>接線</b>はちょうどその傾きで曲線に触れます。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-tan tmathml-d-hd ' + dRows.join(' ') + ' tmathml-d-lim'); dAt(a, DW);
        T.d(a, 'tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2));
      }, wait: 3400 },
      { line: [11, 12], say: '微分は<b>感度</b>です。w を +0.01 動かすと、損失はおよそ −4 × 0.01 = <b>−0.04</b> 変わります。実際の変化は −0.0399 です。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-tan tmathml-d-hd ' + dRows.join(' ') + ' tmathml-d-lim tmathml-d-n'); dAt(a, DW);
        T.d(a, 'tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2));
        dNote(a, 'amber', 'ΔL ≈ L′(w) × Δw = −4 × 0.01 = −0.04。|L′| が大きいほど、少し動かしたときの影響が大きくなります。');
      }, wait: 3600 },
      { line: [14], say: '傾きが<b>負</b>なら右に行くほど損失が下がるので、w を増やします。正なら w を減らします。常に傾きと<b>逆</b>に進みます。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-pl tmathml-d-tan tmathml-d-dir tmathml-d-n'); dAt(a, DW);
        T.d(a, 'tmathml-d-tan', dLine(DW, DD(DW), 1, 1.2));
        dNote(a, 'green', 'L′(1) = −4 &lt; 0 → w を<b>上げる</b>。緑の矢印が下り坂を指しています。');
      }, wait: 3400 },
      { line: [15], say: 'w = 3 では傾きは <b>0</b>：接線は水平で、ここが谷底です。勾配降下法は微分が 0 になる所で止まります。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-tan tmathml-d-n'); dAt(a, 3);
        T.d(a, 'tmathml-d-tan', dLine(3, 0, 1.4, 1.4));
        dNote(a, 'blue', 'L′(3) = 2 × (3 − 3) = <b>0</b>、L(3) = 1：最小値です。');
      }, wait: 3400 },
      { line: [17, 18, 19, 20], say: '必要な公式はわずかです：累乗、和、定数。そしてどんな微分も、中心差分を使ってコードで<b>確認</b>できます。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-tan tmathml-d-rules'); dAt(a, 3);
        T.d(a, 'tmathml-d-tan', dLine(3, 0, 1.4, 1.4));
      }, wait: 3400 },
      { line: [8, 9], say: '次は、多くの重みを一度に扱い、下り坂を進みます。', run: function (a) {
        dPaint(a, 'tmathml-d-plot tmathml-d-p tmathml-d-tan tmathml-d-rules tmathml-d-moral'); dAt(a, 3);
        T.d(a, 'tmathml-d-tan', dLine(3, 0, 1.4, 1.4));
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'vectors-similarity': {
      facts: [
        ['ベクトル', '順序付きの数のリスト。原点からの矢印でもある。NumPy では 1 次元配列'],
        ['内積', 'u · v = Σ uᵢvᵢ = ‖u‖ ‖v‖ cos θ。矢印が長く、向きがそろうほど大きい'],
        ['ノルム', '‖v‖ = √(v · v)、長さ。np.linalg.norm(v)'],
        ['コサイン類似度', 'u · v ÷ (‖u‖ ‖v‖)。−1（逆向き）から 0（無関係）を経て 1（同じ向き）まで'],
        ['直交', '内積が 0：矢印が直角に交わる']
      ],
      pitfalls: [
        '長さが大きく違うベクトルを生の内積で順位付けする：人気の品や長い文書が間違った理由で勝ってしまう。',
        '別のモデルや別の空間のベクトルを比べる：数の意味が同じではない。',
        'ノルム 0 で割る：すべて 0 のベクトルには向きがないので、ガードを入れる。'
      ],
      uses: [
        '埋め込み検索：すべてのベクトルを一度だけ正規化すれば、行列とベクトルの積 1 回で全カタログを順位付けできる。',
        'レコメンド：ユーザーとアイテムのベクトルの内積で評価を予測する。',
        'Transformer のアテンションは、クエリベクトルとキーベクトルを内積で比べる。'
      ],
      interview: [
        { q: '内積よりコサイン類似度を選ぶのはどんなときですか？', a: '長さが信号ではなくノイズのときです。例えば文書の埋め込みでは、長い文章ほどベクトルが長くなります。コサインは向きだけを比べます。長さに意味（確信度や人気）があるなら、内積のほうが良いスコアかもしれません。' },
        { q: '多数のベクトルのコサイン類似度を素早く計算するには？', a: '各行を一度だけ長さ 1 に正規化します。そうすればコサインはただの内積になり、行列積 X @ q の 1 回の呼び出しですべての行を採点できます。' }
      ]
    },
    'matrix-transform': {
      facts: [
        ['線形写像', '原点を固定し、格子線をまっすぐ・平行・等間隔に保つ関数'],
        ['列', 'M の k 列目は k 番目の単位ベクトルの行き先：M @ e_k'],
        ['合成', 'A @ B は「B をしてから A」：積は右から左へ読む'],
        ['行列式', '面積（体積）が何倍になるか。負なら平面が裏返る'],
        ['特異', '行列式 0：空間が低い次元につぶれ、逆写像がない']
      ],
      pitfalls: [
        'A @ B と B @ A が等しいと思い込む：行列積は一般に可換ではない。',
        'とても小さい行列式を安全とみなす：特異に近い行列では逆行列が巨大で不安定になる。',
        '1 つのコードベースで行ベクトル（x @ W）と列ベクトル（W @ x）の流儀を混ぜる。'
      ],
      uses: [
        '全結合層はどれも、線形写像 W の後にずらし b と非線形関数が続くもの。',
        '画像の拡張（回転、拡大縮小、せん断）は、まさにこうした 2×2（または 3×3）の行列を使う。',
        'グラフィックスやロボティクスでは、行列を掛けて回転や拡大縮小をつなげる。'
      ],
      interview: [
        { q: '行列の行列式が 0 とはどういう意味ですか？', a: '列が線形従属なので、空間を低い次元につぶします。異なる入力が同じ出力に写り、情報が失われ、逆行列は存在しません。' },
        { q: 'ニューラルネットワークの層の間に非線形の活性化関数が必要なのはなぜですか？', a: '線形写像を 2 つ続けても 1 つの線形写像（W2 @ W1）です。非線形性がなければ、どれだけ深くしても 1 つの行列に縮み、直線の境界しか引けません。' }
      ]
    },
    'matmul-shapes': {
      facts: [
        ['ルール', '(n, k) @ (k, m) → (n, m)：内側のサイズが一致し、外側のサイズが残る'],
        ['1 つのセル', 'Y[i, j] = X の i 行目 · W の j 列目'],
        ['コスト', '積和 n × k × m 回。すべてのサイズを 2 倍にすると仕事は 8 倍'],
        ['ブロードキャスト', '形は右から比べる。サイズ 1 の軸や欠けた軸は合うように引き伸ばされる'],
        ['@ と *', '@ は行列積、* は要素ごとの積']
      ],
      pitfalls: [
        '@ のつもりで * を使う：ブロードキャストのせいで動いてしまい、気づかないうちに形が間違うこともある。',
        '(n,) のベクトルと (n, 1) の列はブロードキャストの仕方が違う。例えば (n,) + (n, 1) は (n, n) になる。',
        'どの軸が何を意味するか確かめずに、「合わせるため」に転置する。'
      ],
      uses: [
        '1 回の呼び出しでバッチ全体を層に通す：X @ W + b。',
        '学習する前に、形からモデルの計算量を見積もる。',
        'デバッグ：各行の後で .shape を表示すると、モデルのバグのほとんどがすぐ見つかる。'
      ],
      interview: [
        { q: 'X の形が (32, 128)、W の形が (128, 10) です。X @ W は何で、積和は何回かかりますか？', a: '(32, 10) で、積和は 32 × 128 × 10 = 40,960 回です。' },
        { q: 'NumPy で (4, 2) + (2,) は何をしますか？', a: 'ブロードキャストは形を右から揃えます。(2,) のベクトルは (1, 2) として扱われ、4 行それぞれに足されます。' }
      ]
    },
    'derivatives-slope': {
      facts: [
        ['微分', 'L′(w) = h → 0 のときの (L(w + h) − L(w)) / h の極限：1 点での傾き'],
        ['接線', '(w, L(w)) を通り、傾きが L′(w) の直線'],
        ['感度', '小さく動かしたとき ΔL ≈ L′(w) × Δw'],
        ['停留点', 'L′(w) = 0：最小値、最大値、または平らな鞍点'],
        ['中心差分', '(L(w + h) − L(w − h)) / 2h：より正確な数値チェック']
      ],
      pitfalls: [
        '数値チェックで h を小さくしすぎる：浮動小数点では h = 1e-12 は良い傾きではなく丸め誤差を生む。',
        'L′ = 0 を「最良の値」と読む：最大値や鞍点のこともある。',
        '傾きが示すのは速さであって距離ではないことを忘れる：傾きが大きくても最小値が遠いとは限らない。'
      ],
      uses: [
        '学習のどのステップも、各重みをどう動かすか決めるために損失の微分を使う。',
        '勾配チェック：小さなモデルで、誤差逆伝播の答えを中心差分と比べる。',
        '感度分析：どの入力が出力を最も変えるか。'
      ],
      interview: [
        { q: '手で書いた微分が正しいか、どう確かめますか？', a: 'いくつかの点で、h を 1e-5 前後にした中心差分 (L(w + h) − L(w − h)) / 2h と np.allclose で比べます。大きくずれていればバグです。' },
        { q: '微分の符号は勾配降下法に何を教えますか？', a: '損失が増える向きです。勾配降下法は重みを逆向きに動かします。L′ > 0 なら下げ、L′ < 0 なら上げます。' }
      ]
    }
  });
})();
