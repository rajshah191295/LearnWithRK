/* Anomaly Detection track — advanced lessons: Mahalanobis distance, CUSUM change-point
 * detection and STL seasonal decomposition. Stage is 800 x 450 px; step `line` values are
 * 0-indexed. Every number is computed below from fixed data (no runtime randomness):
 *  - Mahalanobis: the cloud is a seeded sample whitened so its sample mean / covariance are
 *    exactly mu = [5, 5], S = [[4, 3.6], [3.6, 4]]; D² and the chi-square cut are exact.
 *  - CUSUM: S_t is computed from the 20 readings shown.
 *  - STL: the series is built as trend + weekly pattern + noise; the panels show those
 *    generating components (an illustrative decomposition, not a live STL run).
 * All classes are prefixed `xan-` (see advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (text) { return I('moral', 0, 394, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var fix = function (v, d) { var s = v.toFixed(d); return (s.charAt(0) === '-' ? '−' + s.slice(1) : s); };
  var sgn = function (v, d) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(d); };
  var poly = function (pts, close) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' ') + (close ? ' Z' : '');
  };
  /* SVG path whose geometry lives in CSS `d`, so it can transition */
  var pth = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>'; };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var on = function (a, list) { a.rm(list, 'xan-off'); };
  var off = function (a, list) { a.add(list, 'xan-off'); };
  var dot = function (id, x, y, s, cls, html) { return I(id, x - s / 2, y - s / 2, html || '', { w: s, h: s, cls: 'xan-dot ' + cls }); };
  var lab = function (id, x, y, txt, w, cls) { return I(id, x - w / 2, y, txt, { w: w, cls: 'xan-lab ' + (cls || '') }); };
  var fld = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + val + '</b></div>'; };
  var trow = function (id, cells, cls) {
    return '<div class="xan-trow ' + (cls || '') + '"' + (id ? ' id="' + id + '"' : '') + '>' + cells.map(function (c, k) {
      return k ? '<b>' + c + '</b>' : '<i>' + c + '</i>';
    }).join('') + '</div>';
  };

  var S = [];

  /* ======================= A1. Mahalanobis distance ======================= */
  var MU = [5, 5], SG = [[4, 3.6], [3.6, 4]];
  var DET = SG[0][0] * SG[1][1] - SG[0][1] * SG[1][0];               /* 3.04 */
  var SI = [[SG[1][1] / DET, -SG[0][1] / DET], [-SG[1][0] / DET, SG[0][0] / DET]];
  var mD2 = function (p) {
    var u = p[0] - MU[0], v = p[1] - MU[1];
    return u * u * SI[0][0] + 2 * u * v * SI[0][1] + v * v * SI[1][1];
  };
  var mAdj = function (p) { /* d' adj(S) d, so D² = mAdj / det */
    var u = p[0] - MU[0], v = p[1] - MU[1];
    return u * u * SG[1][1] - 2 * u * v * SG[0][1] + v * v * SG[0][0];
  };
  var mEu = function (p) { return Math.hypot(p[0] - MU[0], p[1] - MU[1]); };
  var MA = [7, 3], MB = [9, 9];
  var CHI = -2 * Math.log(1 - 0.99);                                   /* chi2.ppf(0.99, df=2) = 9.2103 */
  /* seeded sample, whitened so the sample mean and np.cov (ddof=1) are exactly MU and SG */
  var MX = (function () {
    var st = 20240611;
    var rnd = function () {
      st = (st + 0x6D2B79F5) | 0;
      var t = Math.imul(st ^ (st >>> 15), 1 | st);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    var Z = [];
    while (Z.length < 120) {
      var r = Math.sqrt(-2 * Math.log(1 - rnd())), th = 2 * Math.PI * rnd();
      var z = [r * Math.cos(th), r * Math.sin(th)];
      if (z[0] * z[0] + z[1] * z[1] < 5.2) Z.push(z);
    }
    var n = Z.length, m = [0, 0];
    Z.forEach(function (z) { m[0] += z[0] / n; m[1] += z[1] / n; });
    var c = [0, 0, 0];
    Z.forEach(function (z) {
      var a = z[0] - m[0], b = z[1] - m[1];
      c[0] += a * a / (n - 1); c[1] += a * b / (n - 1); c[2] += b * b / (n - 1);
    });
    var l11 = Math.sqrt(c[0]), l21 = c[1] / l11, l22 = Math.sqrt(c[2] - l21 * l21);
    var L11 = Math.sqrt(SG[0][0]), L21 = SG[1][0] / L11, L22 = Math.sqrt(SG[1][1] - L21 * L21);
    return Z.map(function (z) {
      var w1 = (z[0] - m[0]) / l11, w2 = ((z[1] - m[1]) - l21 * w1) / l22;
      return [MU[0] + L11 * w1, MU[1] + L21 * w1 + L22 * w2];
    });
  })();
  var MS = 24;                                                        /* px per unit, both axes */
  var mx = function (x) { return 240 + (x - 5) * MS; };
  var my = function (y) { return 200 - (y - 5) * MS; };
  var MCX = mx(MU[0]), MCY = my(MU[1]);
  var EV = [(SG[0][0] + SG[1][1]) / 2 + SG[0][1], (SG[0][0] + SG[1][1]) / 2 - SG[0][1]]; /* 7.6 along (1,1), 0.4 along (1,-1) */
  var ell = function (id, k, cls) {
    return '<ellipse id="' + id + '" class="' + cls + '" cx="' + MCX + '" cy="' + MCY + '" rx="' + f1(k * Math.sqrt(EV[0]) * MS) +
      '" ry="' + f1(k * Math.sqrt(EV[1]) * MS) + '" transform="rotate(-45 ' + MCX + ' ' + MCY + ')" pathLength="1"/>';
  };
  var ellEnd = function (k) { var r = k * Math.sqrt(EV[0]) * MS / Math.SQRT2; return [MCX - r, MCY + r]; }; /* lower-left tip */
  var mVals = [MA, MB].map(function (p) { return { eu: mEu(p), adj: mAdj(p), d2: mD2(p), flag: mD2(p) > CHI }; });
  var mThrK = Math.sqrt(CHI);
  var mThrTip = [MCX + mThrK * Math.sqrt(EV[0]) * MS / Math.SQRT2, MCY - mThrK * Math.sqrt(EV[0]) * MS / Math.SQRT2];

  S.push({
    id: 'mahalanobis', title: 'Mahalanobis Distance', pillar: 'Statistical', file: 'mahalanobis.py',
    tag: 'Measure distance in the data’s own shape: <b>correlation</b> decides what counts as far.',
    code: [
      'import numpy as np',
      'from scipy.stats import chi2',
      '',
      '# X: (120, 2) readings of 2 sensors',
      'X = np.load("sensors.npy")',
      'mu = X.mean(axis=0)          # [5, 5]',
      'S = np.cov(X, rowvar=False)',
      '# S = [[4, 3.6], [3.6, 4]]  rho = 0.9',
      'S_inv = np.linalg.inv(S)',
      'A = np.array([7.0, 3.0])',
      'B = np.array([9.0, 9.0])',
      'np.linalg.norm(A - mu)  # 2.83 (B: 5.66)',
      'def d2(x):',
      '    d = x - mu',
      '    return d @ S_inv @ d',
      'd2(A), d2(B)                 # 20.0, 4.21',
      'cut = chi2.ppf(0.99, df=2)   # 9.21',
      'd2(A) > cut, d2(B) > cut     # True, False'
    ].join('\n'),
    html: svg(
      '<path class="xan-axis" d="M 80 356 L 404 356 M 80 356 L 80 44"/>' +
      '<circle id="mcirc" class="xan-circ xan-off" cx="' + MCX + '" cy="' + MCY + '" r="' + f1(mVals[0].eu * MS) + '"/>' +
      ell('me1', 1, 'xan-ell') + ell('me2', 2, 'xan-ell') + ell('me3', 3, 'xan-ell') +
      ell('mthr', mThrK, 'xan-thr xan-off') +
      '<g id="mcloud" class="xan-fade xan-off">' + MX.map(function (p) {
        return '<circle class="xan-pt" cx="' + f1(mx(p[0])) + '" cy="' + f1(my(p[1])) + '" r="3.2"/>';
      }).join('') + '</g>' +
      wire('mrA', poly([[MCX, MCY], [mx(MA[0]), my(MA[1])]]), { cls: 'xan-ray', marker: 'none' }) +
      wire('mrB', poly([[MCX, MCY], [mx(MB[0]), my(MB[1])]]), { cls: 'xan-ray', marker: 'none' })
    ) +
      [0, 5, 10].map(function (v) {
        return I('mtx' + v, mx(v) - 15, 361, String(v), { w: 30, cls: 'xan-tick' }) +
          I('mty' + v, 48, my(v) - 7, String(v), { w: 26, cls: 'xan-tick xan-right' });
      }).join('') +
      I('mxl', 344, 376, 'sensor 1', { w: 60, cls: 'xan-tick' }) +
      I('myl', 88, 40, 'sensor 2', { cls: 'label' }) +
      [1, 2, 3].map(function (k) {
        var e = ellEnd(k);
        return I('mel' + k, e[0] - 18, e[1] - 9, 'D=' + k, { w: 36, cls: 'xan-lab xan-pill hidden' });
      }).join('') +
      dot('mmu', MCX, MCY, 14, 'purple hidden', '') +
      lab('mmul', MCX - 26, MCY - 26, 'μ', 20, 'xan-pill hidden') +
      dot('mA', mx(MA[0]), my(MA[1]), 14, 'amber hidden') +
      dot('mB', mx(MB[0]), my(MB[1]), 14, 'amber hidden') +
      lab('mAl', mx(MA[0]) - 2, my(MA[1]) + 10, 'A', 16, 'hidden') +
      lab('mBl', mx(MB[0]) - 18, my(MB[1]) - 8, 'B', 16, 'hidden') +
      I('mAc', mx(MA[0]) + 14, my(MA[1]) - 10, 'D² = ' + mVals[0].d2.toFixed(1), { w: 96, cls: 'xan-chip red hidden' }) +
      I('mBc', mx(MB[0]) + 14, my(MB[1]) - 10, 'D² = ' + mVals[1].d2.toFixed(2), { w: 96, cls: 'xan-chip green hidden' }) +
      I('mthl', mThrTip[0] - 196, mThrTip[1] - 12, 'χ² cut: D² = ' + CHI.toFixed(2), { w: 150, cls: 'xan-lab xan-rt xan-redt hidden' }) +
      I('mcard', 470, 56, '<div class="hd">estimated from X</div>' +
        fld('mean μ', 'm-mu', '[5, 5]') + fld('cov Σ', 'm-sg', '[[4, 3.6], [3.6, 4]]') +
        fld('corr ρ', 'm-rho', fix(SG[0][1] / Math.sqrt(SG[0][0] * SG[1][1]), 1)), { w: 310, cls: 'card purple hidden' }) +
      I('mtab', 470, 202, '<div class="hd">two new readings</div>' +
        trow('', ['', 'A (7, 3)', 'B (9, 9)'], 'xan-thead') +
        trow('mt-eu', ['Euclid ‖x−μ‖', mVals[0].eu.toFixed(2), mVals[1].eu.toFixed(2)], 'hidden') +
        trow('mt-d2', ['Mahal. D²', '<span id="mt-d2a">?</span>', '<span id="mt-d2b">?</span>'], 'hidden') +
        trow('mt-v', ['D² > ' + CHI.toFixed(2) + '?', '<span id="mt-va">?</span>', '<span id="mt-vb">?</span>'], 'hidden'),
        { w: 310, cls: 'card amber hidden' }) +
      moral('Distance must respect correlation — Mahalanobis measures in the data’s own shape'),
    steps: [
      { line: [3, 4], say: 'Two correlated sensors: normal readings form a <b>tilted, elongated</b> cloud.', run: function (a) {
        on(a, 'mcloud');
      }, wait: 2200 },
      { line: [5, 6, 7], say: 'Estimate centre <b>μ = [5, 5]</b> and covariance <b>Σ</b>: variance 4 per sensor, covariance 3.6 (ρ = 0.9).', run: function (a) {
        a.show('mmu mmul mcard');
      }, wait: 2700 },
      { line: [9, 10, 11], say: 'New readings A and B. Euclidean distance: A is <b>2.83</b> from μ, B is <b>5.66</b> — B looks worse.', run: function (a) {
        a.show('mA mB mAl mBl mtab'); a.draw('mrA mrB');
        a.later(500, function () { on(a, 'mcirc'); a.show('mt-eu'); });
      }, wait: 3000 },
      { line: 8, say: '<b>Σ⁻¹</b> reshapes distance: points of equal Mahalanobis D lie on ellipses along the correlation.', run: function (a) {
        a.draw('me1');
        a.later(350, function () { a.draw('me2'); });
        a.later(700, function () { a.draw('me3'); a.show('mel1 mel2 mel3'); });
      }, wait: 2900 },
      { line: [12, 13, 14], say: 'A: d = [2, −2] cuts <b>across</b> the correlation → D² = dᵀΣ⁻¹d = ' + fix(mVals[0].adj, 1) + ' / ' + fix(DET, 2) + ' = <b>' + mVals[0].d2.toFixed(1) + '</b>.', run: function (a) {
        a.show('mt-d2'); a.set('mt-d2a', mVals[0].d2.toFixed(1)); a.show('mAc');
      }, wait: 3000 },
      { line: 15, say: 'B: d = [4, 4] runs <b>along</b> it → D² = ' + fix(mVals[1].adj, 1) + ' / ' + fix(DET, 2) + ' = <b>' + mVals[1].d2.toFixed(2) + '</b> (D = ' + Math.sqrt(mVals[1].d2).toFixed(2) + ').', run: function (a) {
        a.set('mt-d2b', mVals[1].d2.toFixed(2)); a.show('mBc');
      }, wait: 3000 },
      { line: [16, 17], say: 'For Gaussian data D² ~ χ² with 2 dof; the 99% cut is <b>' + CHI.toFixed(2) + '</b>: A is flagged, B is normal.', run: function (a) {
        on(a, 'mthr'); a.show('mthl mt-v'); off(a, 'mcirc');
        a.set('mt-va', mVals[0].flag ? 'anomaly' : 'no'); a.set('mt-vb', mVals[1].flag ? 'yes' : 'normal');
        tone(a, 'mA', 'red'); a.add('mA', 'glow'); tone(a, 'mB', 'green');
      }, wait: 3200 },
      { say: 'The off-axis point is the anomaly, even though it sits closer to the centre.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. CUSUM change-point detection ======================= */
  var CX = [10.2, 9.6, 10.8, 10.3, 9.7, 10.1, 9.5, 10.6, 9.9, 10.2,
    11.3, 10.9, 11.6, 11.1, 10.8, 11.4, 11.2, 10.7, 11.5, 11.0];
  var C0 = 10, CSD = 1, CK = 0.5, CH = 4, CSH = 10;                   /* mean shifts to 11 at t = 10 */
  var cus = (function () {
    var s = 0, path = [], inc = [], prev = [], alarms = [];
    CX.forEach(function (x, t) {
      prev[t] = s;
      inc[t] = x - C0 - CK;
      s = Math.max(0, s + inc[t]);
      path[t] = s;
      if (s > CH) { alarms.push(t); s = 0; }
    });
    return { path: path, inc: inc, prev: prev, alarms: alarms };
  })();
  var CAL = cus.alarms[0];                                             /* 15 */
  var c3 = CX.filter(function (x) { return Math.abs(x - C0) > 3 * CSD; }).length;   /* 0 */
  var cMax = Math.max.apply(null, CX);
  var ctx = function (t) { return 72 + t * 20; };
  var cy1 = function (v) { return 190 - (v - 8) * 22; };
  var cy2 = function (s) { return 360 - s * 28; };
  var cFill = function (a, t) { a.css('cbf' + t, 'height', f1(cus.path[t] * 28) + 'px'); };
  var cReveal = function (a, t) {
    a.css('cclipr', 'width', (ctx(t) - 60 + 1) + 'px');
    a.show('cd' + t);
  };
  var cStream = function (a, from, to, ms, bars) {
    for (var t = from; t <= to; t++) {
      (function (t) {
        a.later((t - from) * ms, function () {
          if (bars) { cFill(a, t); a.show('cb' + t); cPanel(a, t); } else cReveal(a, t);
        });
      })(t);
    }
  };
  var cPanel = function (a, t) {
    a.set('c-t', String(t)); a.set('c-x', CX[t].toFixed(1));
    a.set('c-inc', sgn(cus.inc[t], 1)); a.set('c-s', cus.path[t].toFixed(1));
    a.move('cval', ctx(t) - 20, cy2(cus.path[t]) - 22); a.text('cval', cus.path[t].toFixed(1)); a.show('cval');
  };
  var cUp = [], cTrueMean = poly([[ctx(0), cy1(C0)], [ctx(CSH) - 10, cy1(C0)], [ctx(CSH) - 10, cy1(11)], [ctx(19), cy1(11)]]);
  cUp = poly(CX.map(function (x, t) { return [ctx(t), cy1(x)]; }));

  S.push({
    id: 'cusum', title: 'Change-Point Detection (CUSUM)', pillar: 'Time series', file: 'cusum.py',
    tag: 'Add up small deviations over time: a <b>tiny persistent shift</b> builds into an alarm.',
    code: [
      'import numpy as np',
      '',
      'mu0, sigma = 10.0, 1.0  # in-control',
      'k = 0.5 * sigma  # slack = shift / 2',
      'h = 4.0 * sigma  # alarm threshold',
      '',
      'def cusum(xs):',
      '    s, path, alarms = 0.0, [], []',
      '    for t, x in enumerate(xs):',
      '        s = max(0.0, s + x - mu0 - k)',
      '        path.append(s)',
      '        if s > h:',
      '            alarms.append(t)',
      '            s = 0.0  # reset after alarm',
      '    return path, alarms',
      '',
      'xs = np.array(readings)  # 20 values',
      'rule3 = np.abs(xs - mu0) > 3 * sigma',
      'path, alarms = cusum(xs)',
      'print(rule3.any(), alarms)  # False [15]'
    ].join('\n'),
    html: svg(
      '<defs><clipPath id="xan-cclip"><rect id="cclipr" class="xan-clip" x="60" y="40" height="170" width="0" style="width:0px"/></clipPath></defs>' +
      '<path class="xan-axis" d="M 58 194 L 474 194 M 58 194 L 58 52 M 58 362 L 474 362 M 58 362 L 58 214"/>' +
      '<path id="cmu0" class="xan-mu0" d="M 60 ' + cy1(C0) + ' L 470 ' + cy1(C0) + '"/>' +
      '<path id="clim" class="xan-lim xan-off" d="M 60 ' + cy1(C0 + 3 * CSD) + ' L 470 ' + cy1(C0 + 3 * CSD) + '"/>' +
      '<path id="ctrue" class="xan-true xan-off" d="' + cTrueMean + '"/>' +
      '<path id="cshift" class="xan-vline xan-off" d="M ' + (ctx(CSH) - 10) + ' 56 L ' + (ctx(CSH) - 10) + ' 362"/>' +
      '<path id="chl" class="xan-lim xan-off" d="M 60 ' + cy2(CH) + ' L 470 ' + cy2(CH) + '"/>' +
      '<g clip-path="url(#xan-cclip)"><path id="cline" class="xan-series" d="' + cUp + '"/></g>'
    ) +
      I('cl1', 66, 40, 'readings x<sub>t</sub>', { cls: 'label' }) +
      I('cl2', 66, 196, 'CUSUM S<sub>t</sub>', { cls: 'label hidden' }) +
      I('cmul', 476, cy1(C0) - 8, 'μ₀ 10', { w: 50, cls: 'xan-lab xan-left' }) +
      I('climl', 476, cy1(13) - 8, '3σ: 13', { w: 50, cls: 'xan-lab xan-left xan-redt hidden' }) +
      I('ctruel', 380, cy1(11) - 36, 'true mean 11', { w: 92, cls: 'xan-lab xan-amb hidden' }) +
      I('cshl', ctx(CSH) - 46, 56, 'shift', { w: 72, cls: 'xan-chip amber hidden' }) +
      I('chll', 476, cy2(CH) - 8, 'h = 4', { w: 50, cls: 'xan-lab xan-left xan-redt hidden' }) +
      [0, 5, 10, 15].map(function (t) { return I('ctk' + t, ctx(t) - 15, 366, String(t), { w: 30, cls: 'xan-tick' }); }).join('') +
      I('ctl', 404, 380, 't', { w: 30, cls: 'xan-tick' }) +
      CX.map(function (x, t) { return dot('cd' + t, ctx(t), cy1(x), 10, 'blue hidden'); }).join('') +
      CX.map(function (x, t) {
        return I('cb' + t, ctx(t) - 7, cy2(5), '<i class="xan-fill" id="cbf' + t + '"></i>', { w: 14, h: 140, cls: 'xan-sbar ' + (t === CAL ? 'red' : 'purple') + ' hidden' });
      }).join('') +
      I('cval', ctx(0) - 20, cy2(0) - 22, '', { w: 40, cls: 'xan-lab hidden' }) +
      I('calm', ctx(CAL) - 40, cy2(cus.path[CAL]) - 50, 'ALARM', { w: 80, cls: 'xan-chip red hidden' }) +
      I('ccard', 536, 56, '<div class="hd">S = max(0, S + x − μ₀ − k)</div>' +
        fld('μ₀ · k · h', 'c-par', C0 + ' · ' + CK + ' · ' + CH) +
        fld('t', 'c-t', '—') + fld('x<sub>t</sub>', 'c-x', '—') + fld('x − μ₀ − k', 'c-inc', '—') +
        fld('S<sub>t</sub>', 'c-s', '—') + fld('status', 'c-st', 'in control'), { w: 244, cls: 'card purple hidden' }) +
      I('ccmp', 536, 316, '<span class="chip gray">3σ rule: ' + c3 + ' alarms</span><span class="chip red">CUSUM: t = ' + CAL + '</span>',
        { w: 244, cls: 'row hidden' }) +
      moral('Small persistent shifts hide from point rules — accumulate the evidence'),
    steps: [
      { line: 2, say: 'In control: readings scatter around <b>μ₀ = 10</b> with σ = 1.', run: function (a) {
        cStream(a, 0, 9, 110);
      }, wait: 2300 },
      { line: 17, say: 'At t = 10 the mean shifts to <b>11</b> (+1σ): no reading gets near the 3σ limit of 13.', run: function (a) {
        on(a, 'clim cshift'); a.show('climl cshl');
        cStream(a, 10, 14, 160);
        a.later(900, function () { on(a, 'ctrue'); a.show('ctruel'); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'CUSUM adds each excess over μ₀ + k (k = 0.5) and never drops below 0: ~0 while in control.', run: function (a) {
        a.show('cl2 chll ccard'); on(a, 'chl');
        cStream(a, 0, 9, 80, true);
      }, wait: 2800 },
      { line: [9, 10], say: 'After the shift each reading adds ≈ +0.5: S climbs ' + range(5).map(function (k) { return cus.path[CSH + k].toFixed(1); }).join(' → ') + '.', run: function (a) {
        cStream(a, 10, 14, 300, true);
        a.later(1300, function () { a.set('c-st', 'drifting'); tone(a, 'ccard', 'amber'); });
      }, wait: 3200 },
      { line: [11, 12], say: 't = ' + CAL + ': S = max(0, ' + cus.prev[CAL].toFixed(1) + ' + ' + CX[CAL].toFixed(1) + ' − 10.5) = <b>' + cus.path[CAL].toFixed(1) + ' > h = 4</b> → alarm, ' + (CAL - CSH + 1) + 'th reading since the shift.', run: function (a) {
        cReveal(a, CAL); cStream(a, CAL, CAL, 0, true);
        a.later(400, function () { a.show('calm'); a.add('cb' + CAL + ' cd' + CAL, 'glow'); tone(a, 'cd' + CAL, 'red'); a.set('c-st', 'ALARM'); tone(a, 'ccard', 'red'); });
      }, wait: 3300 },
      { line: 13, say: 'After the alarm S <b>resets to 0</b> and keeps watching: ' + range(4).map(function (k) { return cus.path[CAL + 1 + k].toFixed(1); }).join(' → ') + '.', run: function (a) {
        a.rm('cb' + CAL + ' cd' + CAL, 'glow');
        for (var t = CAL + 1; t < CX.length; t++) cReveal(a, t);
        cStream(a, CAL + 1, CX.length - 1, 260, true);
        a.set('c-st', 'reset'); tone(a, 'ccard', 'purple');
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'The 3σ rule never fired (max ' + cMax.toFixed(1) + '); CUSUM caught the 1σ shift. Tune <b>k ≈ shift/2</b>, <b>h ≈ 4–5σ</b>.', run: function (a) {
        a.show('ccmp'); a.hide('cval');
      }, wait: 3200 },
      { say: 'Lower h → faster alarms but more false ones; that trade-off is the run length.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Seasonal decomposition (STL) ======================= */
  var DN = 35;
  var SEAS = [12, 6, 4, 2, 0, -10, -14];                               /* Mon..Sun, sums to 0 */
  var NOISE = [0.8, -1.1, 0.4, 1.3, -0.6, 0.2, -0.9, 1.0, -0.3, -1.4, 0.6, 0.1, -0.7, 1.2,
    -0.5, 0.9, -1.2, 0.3, 0.7, 0, -0.2, 1.1, -0.8, 0.5, -1.0, 0.4, 0.6, -0.4,
    0, 0.2, -0.6, 1.3, -0.9, 0.3, -0.1];
  var DSAT = 19, DMON = 28, VSAT = 121, VMON = 112;                    /* Sat Jan 20, Mon Jan 29 (2024) */
  var dec = (function () {
    var T = [], Sx = [], Y = [], R = [];
    for (var t = 0; t < DN; t++) {
      T[t] = 100 + 0.5 * t; Sx[t] = SEAS[t % 7];
      Y[t] = Math.round((T[t] + Sx[t] + NOISE[t]) * 10) / 10;
      if (t === DSAT) Y[t] = VSAT;
      if (t === DMON) Y[t] = VMON;
      R[t] = Math.round((Y[t] - T[t] - Sx[t]) * 10) / 10;
    }
    var med = function (v) { var s = v.slice().sort(function (p, q) { return p - q; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
    var rm = med(R), mad = med(R.map(function (r) { return Math.abs(r - rm); })), rsd = 1.4826 * mad;
    var mean = Y.reduce(function (s, v) { return s + v; }, 0) / DN;
    var sd = Math.sqrt(Y.reduce(function (s, v) { return s + (v - mean) * (v - mean); }, 0) / (DN - 1)); /* pandas ddof=1 */
    var flags = range(DN).filter(function (t) { return Math.abs(R[t] - rm) > 3 * rsd; });
    var naive = range(DN).filter(function (t) { return Math.abs(Y[t] - mean) > 3 * sd; });
    return { T: T, S: Sx, Y: Y, R: R, rm: rm, mad: mad, rsd: rsd, mean: mean, sd: sd, flags: flags, naive: naive,
      ymin: Math.min.apply(null, Y), ymax: Math.max.apply(null, Y) };
  })();
  var dtx = function (t) { return 72 + t * 13; };
  /* panel: [top, bottom, vmin, vmax] */
  var PB = [62, 340, 84, 132], PO = [48, 118, 84, 132], PT = [134, 186, 98, 120], PS = [202, 262, -16, 14], PR = [280, 360, -16, 24];
  var dpy = function (P, v) { return P[1] - (v - P[2]) / (P[3] - P[2]) * (P[1] - P[0]); };
  var dLine = function (vals, P) { return poly(vals.map(function (v, t) { return [dtx(t), dpy(P, v)]; })); };
  var D_BIG = dLine(dec.Y, PB);
  var dBand = function (P, lo, hi) { return poly([[dtx(0) - 6, dpy(P, hi)], [dtx(DN - 1) + 6, dpy(P, hi)], [dtx(DN - 1) + 6, dpy(P, lo)], [dtx(0) - 6, dpy(P, lo)]], true); };
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var dRing = function (id, t, P, v, cls) { return dot(id, dtx(t), dpy(P, v), 16, 'xan-ring ' + cls + ' hidden'); };
  var dPanelLab = function (id, P, txt) { return I(id, 2, (P[0] + P[1]) / 2 - 8, txt, { w: 62, cls: 'xan-lab xan-rt hidden' }); };

  S.push({
    id: 'seasonal-decomposition', title: 'Seasonal Decomposition (STL)', pillar: 'Time series', file: 'stl_anomaly.py',
    tag: 'Split a series into <b>trend + seasonal + residual</b>, then hunt anomalies in what’s left.',
    code: [
      'import pandas as pd',
      'from statsmodels.tsa.seasonal import STL',
      '',
      '# visits: 35 daily counts, Monday first',
      'idx = pd.date_range("2024-01-01",',
      '                    periods=35, freq="D")',
      'y = pd.Series(visits, index=idx)',
      'z = (y - y.mean()) / y.std()',
      'naive = z.abs() > 3             # none!',
      'stl = STL(y, period=7, robust=True)',
      'res = stl.fit()',
      'trend, seas = res.trend, res.seasonal',
      'resid = res.resid  # y - trend - seas',
      'med = resid.median()',
      'mad = (resid - med).abs().median()',
      'rsd = 1.4826 * mad  # robust sigma',
      'anom = (resid - med).abs() > 3 * rsd',
      'print(y[anom])  # Jan 20 (Sat), Jan 29'
    ].join('\n'),
    html: svg(
      '<path id="dnb" class="xan-band xan-off" d="' + dBand(PB, Math.max(PB[2], dec.mean - 3 * dec.sd), Math.min(PB[3], dec.mean + 3 * dec.sd)) + '"/>' +
      '<path id="drb" class="xan-band xan-off" d="' + dBand(PR, dec.rm - 3 * dec.rsd, dec.rm + 3 * dec.rsd) + '"/>' +
      '<path id="dr0" class="xan-zero xan-off" d="M ' + (dtx(0) - 6) + ' ' + f1(dpy(PR, 0)) + ' L ' + (dtx(DN - 1) + 6) + ' ' + f1(dpy(PR, 0)) + '"/>' +
      '<path id="ds0" class="xan-zero xan-off" d="M ' + (dtx(0) - 6) + ' ' + f1(dpy(PS, 0)) + ' L ' + (dtx(DN - 1) + 6) + ' ' + f1(dpy(PS, 0)) + '"/>' +
      '<path class="xan-axis" d="M 66 ' + (PB[1] + 4) + ' L 66 44"/>' +
      [0, 7, 14, 21, 28].map(function (t) { return '<path class="xan-grid" d="M ' + dtx(t) + ' 44 L ' + dtx(t) + ' 374"/>'; }).join('') +
      pth('dres', D_BIG, 'xan-series xan-morph red xan-off') +
      pth('dsea', D_BIG, 'xan-series xan-morph green xan-off') +
      pth('dtre', D_BIG, 'xan-series xan-morph purple xan-off') +
      pth('dobs', D_BIG, 'xan-series xan-morph blue')
    ) +
      I('dyl', 76, 40, 'daily visits', { cls: 'label' }) +
      I('dnbl', dtx(DN - 1) - 160, PB[1] - 26, 'mean ± 3σ: ' + fix(dec.mean - 3 * dec.sd, 1) + ' … ' + fix(dec.mean + 3 * dec.sd, 1), { w: 166, cls: 'xan-lab xan-rt hidden' }) +
      [0, 7, 14, 21, 28].map(function (t, k) { return I('dwk' + k, dtx(t) - 4, 376, 'wk ' + (k + 1), { w: 44, cls: 'xan-tick xan-left' }); }).join('') +
      dPanelLab('dlo', PO, 'observed') + dPanelLab('dlt', PT, 'trend') + dPanelLab('dls', PS, 'seasonal') + dPanelLab('dlr', PR, 'resid') +
      dRing('dkr' + DSAT, DSAT, PR, dec.R[DSAT], 'red') + dRing('dkr' + DMON, DMON, PR, dec.R[DMON], 'red') +
      dRing('dko' + DSAT, DSAT, PO, dec.Y[DSAT], 'red') + dRing('dko' + DMON, DMON, PO, dec.Y[DMON], 'red') +
      I('dcs', dtx(DSAT) - 116, dpy(PR, dec.R[DSAT]) - 8, 'Sat ' + sgn(dec.R[DSAT], 1), { w: 104, cls: 'xan-chip red hidden' }) +
      I('dcm', dtx(DMON) + 14, dpy(PR, dec.R[DMON]) - 10, 'Mon ' + sgn(dec.R[DMON], 1), { w: 104, cls: 'xan-chip red hidden' }) +
      I('dcard', 540, 56, '<div class="hd">STL, period = 7</div>' +
        fld('trend', 'd-t', '—') + fld('weekly', 'd-s', '—') + fld('robust σ', 'd-r', '—') +
        fld('flagged', 'd-f', '—') + '<div class="xan-note">illustrative components</div>', { w: 240, cls: 'card blue hidden' }) +
      moral('Remove trend and season first — anomalies hide in the residual'),
    steps: [
      { line: [3, 4, 5, 6], say: '5 weeks of daily visits: a rising <b>trend</b> plus a <b>weekly rhythm</b> (busy Mondays, quiet weekends).', run: function (a) {
        a.show('dcard');
      }, wait: 2600 },
      { line: [7, 8], say: 'A global 3σ rule flags <b>nothing</b>: every day lies within ' + fix(dec.mean - 3 * dec.sd, 1) + ' … ' + fix(dec.mean + 3 * dec.sd, 1) + '.', run: function (a) {
        on(a, 'dnb'); a.show('dnbl'); a.set('d-f', String(dec.naive.length) + ' (naive)');
      }, wait: 2800 },
      { line: [9, 10], say: '<b>STL</b> (Seasonal-Trend decomposition using LOESS) splits the series into three parts.', run: function (a) {
        off(a, 'dnb'); a.hide('dnbl dyl'); a.set('d-f', '—');
        setD(a, 'dobs', dLine(dec.Y, PO));
        on(a, 'dtre dsea dres');
        setD(a, 'dtre', dLine(dec.T, PT)); setD(a, 'dsea', dLine(dec.S, PS)); setD(a, 'dres', dLine(dec.R, PR));
        a.later(600, function () { a.show('dlo dlt dls dlr'); on(a, 'ds0 dr0'); });
      }, wait: 3000 },
      { line: 11, say: '<b>Trend</b>: the slow level, rising from ' + dec.T[0] + ' to ' + dec.T[DN - 1] + ' visits/day.', run: function (a) {
        a.set('d-t', dec.T[0] + ' → ' + dec.T[DN - 1]); a.flash('dlt');
      }, wait: 2500 },
      { line: 11, say: '<b>Seasonal</b>: the same weekly shape every week — Mon <b>+12</b> … Sun <b>−14</b>.', run: function (a) {
        a.set('d-s', 'Mon +12 … Sun −14'); a.flash('dls');
      }, wait: 2600 },
      { line: [12, 13, 14, 15], say: '<b>Residual</b> = observed − trend − seasonal; robust σ = 1.4826·MAD = <b>' + dec.rsd.toFixed(2) + '</b>, band ±3σ.', run: function (a) {
        on(a, 'drb'); a.set('d-r', dec.rsd.toFixed(2) + ' (3σ = ' + (3 * dec.rsd).toFixed(1) + ')');
      }, wait: 2900 },
      { line: [16, 17], say: 'Two days break out: <b>Sat ' + VSAT + '</b> looks like a Monday (resid ' + sgn(dec.R[DSAT], 1) + '), and <b>Mon ' + VMON + '</b> is a hidden dip (' + sgn(dec.R[DMON], 1) + ').', run: function (a) {
        a.show('dkr' + DSAT + ' dkr' + DMON + ' dcs dcm');
        a.later(500, function () { a.show('dko' + DSAT + ' dko' + DMON); a.add('dko' + DSAT + ' dko' + DMON, 'glow'); });
        a.set('d-f', dec.flags.map(function (t) { return DAYS[t % 7] + ' d' + t; }).join(', ')); tone(a, 'dcard', 'red');
      }, wait: 3300 },
      { say: 'Both looked ordinary in the raw series — only the residual exposes them.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
