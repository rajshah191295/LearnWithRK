/* Statistics track — INTERMEDIATE lessons: regression inference, the chi-square test,
 * power & sample size, and one-way ANOVA. Appended by the engine after the core lessons.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed below from the same fixed data the code shows (and was
 * checked against numpy 2.x / scipy 1.17). A check throws if a number drifts.
 * Each step sets its end state from static data, so fast-forward (a.instant) lands on exactly
 * the same picture as live playback.
 * CSS lives in intermediate.css (classes prefixed `dst-m-`); every element id is prefixed
 * `dst-m-`. Shared shapes reuse the track's `st-` classes from track.css. */
(function () {
  'use strict';
  var P = 'dst-m-';

  /* ---------- id-prefixing helpers ---------- */
  var pre = function (list) {
    return (Array.isArray(list) ? list : String(list).trim().split(/\s+/)).map(function (k) { return P + k; });
  };
  var I = function (id, x, y, html, o) { return LL.item(P + id, x, y, html, o); };
  var svg = LL.svg;
  /* wrap the player API so steps can use short ids */
  var W = function (a) {
    var ref = function (t) { return typeof t === 'string' ? P + t : t; };
    return {
      show: function (l) { a.show(pre(l)); },
      hide: function (l) { a.hide(pre(l)); },
      add: function (l, c) { a.add(pre(l), c); },
      rm: function (l, c) { a.rm(pre(l), c); },
      css: function (l, p, v) { a.css(pre(l), p, v); },
      move: function (l, x, y) { a.move(pre(l), x, y); },
      text: function (l, h) { a.text(pre(l), h); },
      set: function (l, h) { a.set(pre(l), h); },
      flash: function (l, c) { a.flash(pre(l), c); },
      later: function (ms, fn) { a.later(ms, fn); },
      spawn: function (id, from) { a.spawn(P + id, ref(from)); },
      send: function (from, to, label, cls) { a.send(ref(from), ref(to), label, cls); }
    };
  };

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var num = function (v, dp) { return v.toFixed(dp).replace('-', '−'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var mean = function (arr) { return sum(arr) / arr.length; };
  var need = function (ok, what) { if (!ok) throw new Error('stats intermediate: ' + what); };

  var pth = function (id, d, cls, extra) {
    return '<path id="' + P + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' + (extra || '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var on = function (a, list) { a.rm(list, 'st-off'); };
  var off = function (a, list) { a.add(list, 'st-off'); };
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'st-dot ' + cls }); };
  /* polyline through (fx(v), fy(v)) with a FIXED number of points, so paths can morph */
  var curveN = function (lo, hi, n, fx, fy) {
    var d = '';
    for (var k = 0; k <= n; k++) { var v = lo + (hi - lo) * k / n; d += (d ? ' L ' : 'M ') + f1(fx(v)) + ' ' + f1(fy(v)); }
    return d;
  };
  var areaN = function (lo, hi, n, fx, fy, base) {
    return 'M ' + f1(fx(lo)) + ' ' + base + ' L' + curveN(lo, hi, n, fx, fy).slice(1) + ' L ' + f1(fx(hi)) + ' ' + base + ' Z';
  };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">' + (val || '—') + '</b></div>'; };
  var npdf = function (x, mu, s) { return Math.exp(-0.5 * Math.pow((x - mu) / s, 2)) / (s * Math.sqrt(2 * Math.PI)); };
  /* standard normal CDF (Abramowitz & Stegun 7.1.26, error < 1.5e-7) */
  var ncdf = function (z) {
    var x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    var e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? 0.5 * (1 + e) : 0.5 * (1 - e);
  };
  /* upper-tail area of a density by Simpson's rule (used only for the drift checks) */
  var tail = function (pdf, x0, len) {
    var n = 4000, h = len / n, s = pdf(x0) + pdf(x0 + len);
    for (var k = 1; k < n; k++) s += (k % 2 ? 4 : 2) * pdf(x0 + k * h);
    return s * h / 3;
  };

  var S = [];

  /* ======================= M1. Linear regression: inference ======================= */
  var RX = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  var RY = [3.5, 4.2, 6.8, 5.1, 8.9, 7.2, 9.8, 12.6, 10.1, 13.0];
  var rN = RX.length, rMx = mean(RX), rMy = mean(RY);
  var rSxx = sum(RX.map(function (x) { return (x - rMx) * (x - rMx); }));
  var rSxy = sum(RX.map(function (x, i) { return (x - rMx) * (RY[i] - rMy); }));
  var rB = rSxy / rSxx, rA = rMy - rB * rMx;
  var rPred = RX.map(function (x) { return rA + rB * x; });
  var rRes = RY.map(function (y, i) { return y - rPred[i]; });
  var rSSres = sum(rRes.map(function (e) { return e * e; }));
  var rSStot = sum(RY.map(function (y) { return (y - rMy) * (y - rMy); }));
  var rR2 = 1 - rSSres / rSStot;
  var rSE = Math.sqrt(rSSres / (rN - 2) / rSxx);
  var rT = rB / rSE;
  var RTC = 2.306;                                    /* stats.t.ppf(0.975, 8) */
  var rLo = rB - RTC * rSE, rHi = rB + RTC * rSE;
  var t8 = function (t) { return 3.5 * 2.5 * 1.5 * 0.5 * Math.sqrt(Math.PI) / (Math.sqrt(8 * Math.PI) * 6) * Math.pow(1 + t * t / 8, -4.5); };
  var rP = 2 * tail(t8, rT, 200);                     /* 0.000111 */
  need(num(rB, 2) === '1.02' && num(rA, 2) === '2.51' && num(rSSres, 2) === '13.92' && num(rSStot, 2) === '99.66' &&
    num(rR2, 2) === '0.86' && num(rSE, 3) === '0.145' && num(rT, 2) === '7.02' && num(rLo, 2) === '0.68' &&
    num(rHi, 2) === '1.35' && rSxx === 82.5 && Math.abs(rP - 0.000111) < 2e-6 &&
    Math.abs(tail(t8, RTC, 200) - 0.025) < 2e-4, 'regression');
  var rx = function (v) { return 66 + v * 40; };
  var ry = function (v) { return 340 - v * 17; };
  var rLine = function (b, x0, x1) { return seg(rx(x0), ry(rMy + b * (x0 - rMx)), rx(x1), ry(rMy + b * (x1 - rMx))); };
  var RX0 = 0.4, RX1 = 10.6;
  var rWedge = 'M ' + f1(rx(RX0)) + ' ' + f1(ry(rMy + rLo * (RX0 - rMx))) + ' L ' + f1(rx(RX0)) + ' ' + f1(ry(rMy + rHi * (RX0 - rMx))) +
    ' L ' + f1(rx(rMx)) + ' ' + f1(ry(rMy)) + ' L ' + f1(rx(RX1)) + ' ' + f1(ry(rMy + rHi * (RX1 - rMx))) +
    ' L ' + f1(rx(RX1)) + ' ' + f1(ry(rMy + rLo * (RX1 - rMx))) + ' L ' + f1(rx(rMx)) + ' ' + f1(ry(rMy)) + ' Z';
  var rPs = num(rP, 5);
  S.push({
    level: 'mid', id: 'linear-regression-stats', title: 'Regression: Is the Slope Real?', pillar: 'Modelling', file: 'regression.py',
    tag: 'Fit a straight line, then ask how <b>sure</b> we are about its slope: R², standard error, t-test and a confidence interval.',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      'spend = np.arange(1, 11)     # $k ads/week',
      'sales = np.array([3.5, 4.2, 6.8, 5.1,',
      '    8.9, 7.2, 9.8, 12.6, 10.1, 13.0])',
      '',
      'fit = stats.linregress(spend, sales)',
      'fit.slope, fit.intercept  # 1.02, 2.51',
      'pred = fit.intercept + fit.slope*spend',
      'resid = sales - pred',
      'ss_res = (resid**2).sum()     # 13.92',
      'ss_tot = sales.var() * 10     # 99.66',
      'r2 = 1 - ss_res / ss_tot      # 0.86',
      '',
      'sxx = ((spend - 5.5)**2).sum()  # 82.5',
      'se = np.sqrt(ss_res / 8 / sxx)  # 0.145',
      't = fit.slope / se            # 7.02',
      'fit.pvalue                    # 0.00011',
      'tc = stats.t.ppf(0.975, df=8)  # 2.306',
      'fit.slope - tc*se, fit.slope + tc*se',
      '# 95% CI: [0.68, 1.35]'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 56 340 L 500 340 M 66 350 L 66 74"/>' +
      '<path class="st-tickm" d="' + [0, 2, 4, 6, 8, 10].map(function (v) { return 'M ' + rx(v) + ' 340 L ' + rx(v) + ' 345'; }).join(' ') +
        ' ' + [5, 10, 15].map(function (v) { return 'M 61 ' + ry(v) + ' L 66 ' + ry(v); }).join(' ') + '"/>' +
      pth('r-wedge', rWedge, 'st-shade s3 amber st-off') +
      pth('r-h0', rLine(0, RX0, RX1), 'st-vline gray st-dash st-off') +
      RX.map(function (x, i) { return pth('r-res' + i, seg(rx(x), ry(rPred[i]), rx(x), ry(RY[i])), 'dst-m-res ' + (rRes[i] < 0 ? 'red' : 'blue') + ' st-off'); }).join('') +
      pth('r-fit', rLine(rB, RX0, RX1), 'st-curve blue st-off') +
      pth('r-lo', rLine(rB, RX0, RX1), 'st-vline amber st-off') +
      pth('r-hi', rLine(rB, RX0, RX1), 'st-vline amber st-off')
    ) +
      [0, 2, 4, 6, 8, 10].map(function (v) { return I('r-tx' + v, rx(v) - 12, 348, String(v), { w: 24, cls: 'st-tick' }); }).join('') +
      [5, 10, 15].map(function (v) { return I('r-ty' + v, 30, ry(v) - 6, String(v), { w: 26, cls: 'st-tick' }); }).join('') +
      I('r-xl', 300, 364, 'ad spend ($k / week)', { cls: 'st-tick' }) +
      I('r-yl', 74, 52, 'sales ($k)', { cls: 'st-tick' }) +
      RX.map(function (x, i) { return dot('r-p' + i, rx(x), ry(RY[i]), 14, 'purple hidden'); }).join('') +
      dot('r-mp', rx(rMx), ry(rMy), 16, 'amber hidden') +
      I('r-mpl', rx(rMx) + 14, ry(rMy) + 8, '(x̄, ȳ) = (5.5, ' + num(rMy, 2) + ')', { cls: 'st-pill amber hidden' }) +
      I('r-fitl', rx(9.2) - 150, ry(rMy + rB * (9.2 - rMx)) - 44, 'ŷ = ' + num(rA, 2) + ' + ' + num(rB, 2) + 'x', { w: 140, cls: 'st-pill blue hidden' }) +
      I('r-h0l', rx(7.4), ry(rMy) + 10, 'H0: slope = 0', { cls: 'st-pill gray hidden' }) +
      I('r-cil', 352, 262, 'slope 0.68 … 1.35', { w: 124, cls: 'st-pill amber hidden' }) +
      I('r-note', 84, 72, '<b>Read it:</b> each extra $1k of ads goes with $0.68k – $1.35k more sales, for spends of $1k – $10k. An association, not proof of cause.',
        { w: 250, cls: 'st-note amber hidden' }) +
      I('r-card', 520, 50, '<div class="hd">linregress(spend, sales)</div>' +
        field('line', 'r-ln') + field('SS residual', 'r-ssr') + field('SS total', 'r-sst') + field('R²', 'r-r2') +
        field('SE(slope)', 'r-se') + field('t = slope / SE', 'r-t') + field('p-value', 'r-pv') + field('95% CI slope', 'r-ci'),
      { w: 250, cls: 'card blue dst-m-tight hidden' }) +
      moral('r-moral', 398, 'A slope without its standard error is only half an answer'),
    steps: [
      { line: [3, 4, 5], say: 'Ten weeks of data: <b>ad spend</b> and <b>sales</b>, one dot per week. More spend, more sales — roughly.', run: function (a) {
        a = W(a);
        RX.forEach(function (_, i) { a.later(i * 90, function () { a.show('r-p' + i); }); });
      }, wait: 2300 },
      { line: [7, 8], say: 'Least squares picks the line with the smallest squared gaps: slope <b>' + num(rB, 2) + '</b>, intercept ' + num(rA, 2) + '. It always passes through (x̄, ȳ).', run: function (a) {
        a = W(a);
        a.show('r-card r-mp r-mpl'); on(a, 'r-fit');
        a.later(500, function () { a.show('r-fitl'); a.set('r-ln', 'ŷ = ' + num(rA, 2) + ' + ' + num(rB, 2) + 'x'); });
      }, wait: 2900 },
      { line: [9, 10], say: 'A <b>residual</b> is the vertical gap from a dot to the line: blue above, red below. They sum to zero.', run: function (a) {
        a = W(a);
        a.hide('r-mpl');
        RX.forEach(function (_, i) { a.later(i * 70, function () { on(a, 'r-res' + i); }); });
      }, wait: 2600 },
      { line: [11, 12, 13], say: 'Squared residuals add to ' + num(rSSres, 2) + ' out of a total ' + num(rSStot, 2) + ', so <b>R² = ' + num(rR2, 2) + '</b>: the line explains 86% of the ups and downs in sales.', run: function (a) {
        a = W(a);
        a.set('r-ssr', num(rSSres, 2));
        a.later(400, function () { a.set('r-sst', num(rSStot, 2)); });
        a.later(900, function () { a.set('r-r2', num(rR2, 2)); });
      }, wait: 3200 },
      { line: [15, 16], say: 'Another 10 weeks would give a slightly different slope. Its <b>standard error</b> √(13.92 / 8 / 82.5) = <b>' + num(rSE, 3) + '</b>, with n − 2 = 8 degrees of freedom.', run: function (a) {
        a = W(a);
        a.set('r-se', num(rSE, 3));
      }, wait: 3000 },
      { line: [17, 18], say: 'Test <b>H0: slope = 0</b> (a flat line, no link). t = 1.02 / 0.145 = <b>' + num(rT, 2) + '</b>, p = ' + rPs + ': a flat line is very unlikely.', run: function (a) {
        a = W(a);
        off(a, ids(range(rN), 'r-res'));
        on(a, 'r-h0'); a.show('r-h0l');
        a.set('r-t', num(rT, 2));
        a.later(600, function () { a.set('r-pv', rPs); });
      }, wait: 3000 },
      { line: [19, 20, 21], say: '95% CI = slope ± 2.306 × SE = <b>[' + num(rLo, 2) + ', ' + num(rHi, 2) + ']</b>. Every line in the amber fan fits the data reasonably well.', run: function (a) {
        a = W(a);
        off(a, 'r-h0'); a.hide('r-h0l r-fitl');
        on(a, 'r-lo r-hi');
        setD(a, 'r-lo', rLine(rLo, RX0, RX1)); setD(a, 'r-hi', rLine(rHi, RX0, RX1));
        a.later(600, function () { on(a, 'r-wedge'); a.show('r-cil'); a.set('r-ci', '[' + num(rLo, 2) + ', ' + num(rHi, 2) + ']'); });
      }, wait: 3000 },
      { line: [20, 21], say: 'Say it in plain words — and only inside the data range. The line says nothing about $30k of ads.', run: function (a) {
        a = W(a);
        a.show('r-note');
      }, wait: 3200 },
      { say: 'Report the slope <b>with</b> its interval: “1.02 (95% CI 0.68 to 1.35)”.', run: function (a) {
        a = W(a);
        a.show('r-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= M2. Chi-square test of independence ======================= */
  var CO = [[42, 18, 20], [28, 32, 20]];               /* rows: morning, afternoon; cols: coffee, tea, juice */
  var cRow = CO.map(sum);
  var cCol = [0, 1, 2].map(function (j) { return CO[0][j] + CO[1][j]; });
  var cN = sum(cRow);
  var cE = CO.map(function (r, i) { return r.map(function (_, j) { return cRow[i] * cCol[j] / cN; }); });
  var cPart = CO.map(function (r, i) { return r.map(function (o, j) { return (o - cE[i][j]) * (o - cE[i][j]) / cE[i][j]; }); });
  var cChi = sum(cPart.map(sum));
  var cDf = (CO.length - 1) * (CO[0].length - 1);
  var cCrit = -2 * Math.log(0.05);                     /* chi2 with df 2: P(X > x) = exp(-x / 2) */
  var cP = Math.exp(-cChi / 2);
  need(cN === 160 && cRow.join() === '80,80' && cCol.join() === '70,50,40' && cE[0].join() === '35,25,20' &&
    num(cPart[0][0], 2) === '1.40' && num(cPart[1][1], 2) === '1.96' && cPart[0][2] === 0 &&
    num(cChi, 2) === '6.72' && cDf === 2 && num(cCrit, 2) === '5.99' && num(cP, 3) === '0.035', 'chi-square');
  var cx = function (v) { return 60 + v * 36; };
  var CB = 350, CK = 170;
  var c2pdf = function (v) { return 0.5 * Math.exp(-v / 2); };
  var cy = function (v) { return CB - c2pdf(v) * CK; };
  var cColName = ['coffee', 'tea', 'juice'], cRowName = ['morning', 'afternoon'];
  var cCell = function (i, j) {
    return '<div class="dst-m-cell" id="' + P + 'c-k' + i + j + '"><b class="dst-m-o">' + CO[i][j] + '</b>' +
      '<span class="dst-m-e dst-m-off" id="' + P + 'c-e' + i + j + '">E = ' + cE[i][j] + '</span>' +
      '<span class="dst-m-x dst-m-off" id="' + P + 'c-x' + i + j + '">' + num(cPart[i][j], 2) + '</span></div>';
  };
  var cTot = function (id, v) { return '<div class="dst-m-tot dst-m-off" id="' + P + id + '">' + v + '</div>'; };
  var cTable = '<div class="dst-m-tbl">' +
    '<div class="dst-m-th"></div>' + cColName.map(function (n) { return '<div class="dst-m-th">' + n + '</div>'; }).join('') +
    '<div class="dst-m-th">total</div>' +
    cRowName.map(function (n, i) {
      return '<div class="dst-m-rh">' + n + '</div>' + [0, 1, 2].map(function (j) { return cCell(i, j); }).join('') + cTot('c-rt' + i, cRow[i]);
    }).join('') +
    '<div class="dst-m-rh">total</div>' + cCol.map(function (v, j) { return cTot('c-ct' + j, v); }).join('') + cTot('c-n', cN) +
    '</div>';
  var cCells = [];
  [0, 1].forEach(function (i) { [0, 1, 2].forEach(function (j) { cCells.push(String(i) + j); }); });
  S.push({
    level: 'mid', id: 'chi-square', title: 'Chi-square Test', pillar: 'Inference', file: 'chi2.py',
    tag: 'Are two <b>categories</b> linked? Compare observed counts with the counts we would <b>expect</b> if they were independent.',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      '# rows: morning, afternoon',
      '# cols: coffee, tea, juice',
      'obs = np.array([[42, 18, 20],',
      '                [28, 32, 20]])',
      'row = obs.sum(axis=1)     # 80, 80',
      'col = obs.sum(axis=0)     # 70, 50, 40',
      'n = obs.sum()             # 160',
      'exp = np.outer(row, col) / n',
      '# [[35, 25, 20], [35, 25, 20]]',
      'parts = (obs - exp)**2 / exp',
      '# [[1.40, 1.96, 0], [1.40, 1.96, 0]]',
      'chi2 = parts.sum()        # 6.72',
      'df = (2 - 1) * (3 - 1)    # 2',
      'stats.chi2.ppf(0.95, df)  # 5.99',
      'p = stats.chi2.sf(chi2, df)  # 0.035',
      '',
      '# the same in one call:',
      'stats.chi2_contingency(',
      '    obs, correction=False)  # p = 0.035'
    ].join('\n'),
    html: svg(
      pth('c-sa', areaN(cCrit, 12, 40, cx, cy, CB), 'st-shade s2 amber st-off') +
      pth('c-sp', areaN(cChi, 12, 40, cx, cy, CB), 'st-shade s1 red st-off') +
      '<path id="' + P + 'c-ax" class="st-axis st-off" d="M 50 ' + CB + ' L 496 ' + CB + '"/>' +
      pth('c-cv', curveN(0, 12, 96, cx, cy), 'st-curve gray st-off') +
      pth('c-cl', seg(cx(cCrit), CB, cx(cCrit), CB - 62), 'st-crit amber st-off') +
      pth('c-ol', seg(cx(cChi), CB, cx(cChi), CB - 84), 'st-vline red st-off')
    ) +
      I('c-tbl', 36, 40, cTable, { w: 450, cls: 'hidden' }) +
      range(7).map(function (k) { return I('c-tk' + k, cx(2 * k) - 12, CB + 6, String(2 * k), { w: 24, cls: 'st-tick hidden' }); }).join('') +
      I('c-xl', 380, CB + 24, 'χ² if independent (df = 2)', { cls: 'st-tick hidden' }) +
      I('c-cll', cx(cCrit) - 150, 288, 'α = 0.05 → ' + num(cCrit, 2), { w: 140, cls: 'st-pill amber hidden' }) +
      I('c-oll', cx(cChi) + 8, CB - 98, 'χ² = ' + num(cChi, 2), { cls: 'st-pill red hidden' }) +
      I('c-pl', cx(8.4), CB - 50, 'p = ' + num(cP, 3), { cls: 'st-pill red hidden' }) +
      I('c-card', 520, 50, '<div class="hd">chi-square test</div>' +
        field('n  orders', 'c-nv') + field('χ² = Σ (O − E)² / E', 'c-chi') + field('df = (2 − 1)(3 − 1)', 'c-df') +
        field('critical, α = 0.05', 'c-crit') + field('p-value', 'c-p') + field('decision', 'c-d'),
      { w: 250, cls: 'card purple hidden' }) +
      I('c-note', 520, 298, '<b>Where is the gap?</b> Tea in the afternoon (32 vs 25) and coffee in the morning (42 vs 35). Juice matches exactly.',
        { w: 250, cls: 'st-note amber hidden' }) +
      moral('c-moral', 398, 'χ² finds a link between categories — not its cause, and not which cell'),
    steps: [
      { line: [3, 4, 5, 6], say: 'A café logs <b>160 orders</b>: what was bought (coffee, tea, juice) and when (morning, afternoon).', run: function (a) {
        a = W(a);
        a.show('c-tbl'); a.flash('c-tbl');
      }, wait: 2500 },
      { line: [7, 8, 9], say: 'Add up rows and columns: 80 orders each half of the day; 70 coffee, 50 tea, 40 juice.', run: function (a) {
        a = W(a);
        a.show('c-card'); a.set('c-nv', String(cN));
        a.rm('c-rt0 c-rt1', 'dst-m-off');
        a.later(500, function () { a.rm('c-ct0 c-ct1 c-ct2 c-n', 'dst-m-off'); });
      }, wait: 2600 },
      { line: [10, 11], say: 'If time and drink were <b>independent</b>, each cell would get row × column / n. Morning coffee: 80 × 70 / 160 = <b>35</b>.', run: function (a) {
        a = W(a);
        a.rm(ids(cCells, 'c-e'), 'dst-m-off');
      }, wait: 3000 },
      { line: [12, 13], say: 'Score each cell: (O − E)² / E. Morning coffee: (42 − 35)² / 35 = <b>1.40</b>. Juice: 0, a perfect match.', run: function (a) {
        a = W(a);
        a.rm(ids(cCells, 'c-x'), 'dst-m-off');
        cCells.forEach(function (k) {
          var p = cPart[+k.charAt(0)][+k.charAt(1)];
          tone(a, 'c-k' + k, p > 1.5 ? 'red' : p > 0 ? 'amber' : 'green');
        });
      }, wait: 3000 },
      { line: 14, say: 'Add the six scores: 1.40 + 1.96 + 0 + 1.40 + 1.96 + 0 = <b>χ² = ' + num(cChi, 2) + '</b>.', run: function (a) {
        a = W(a);
        a.set('c-chi', num(cChi, 2));
      }, wait: 2600 },
      { line: 15, say: 'If there were no link, χ² would follow this <b>chi-square curve</b> with df = (2 − 1)(3 − 1) = <b>2</b>.', run: function (a) {
        a = W(a);
        on(a, 'c-ax c-cv'); a.show(ids(range(7), 'c-tk') + ' c-xl'); a.set('c-df', String(cDf));
      }, wait: 2700 },
      { line: 16, say: 'Only 5% of that curve lies beyond <b>' + num(cCrit, 2) + '</b> — the critical value for α = 0.05.', run: function (a) {
        a = W(a);
        on(a, 'c-cl c-sa'); a.show('c-cll'); a.set('c-crit', num(cCrit, 2));
      }, wait: 2600 },
      { line: [17, 19, 20, 21], say: 'Our χ² = 6.72 is past it: <b>p = ' + num(cP, 3) + '</b>. Reject independence — the drink people choose depends on the time of day.', run: function (a) {
        a = W(a);
        on(a, 'c-ol c-sp'); a.show('c-oll c-pl'); a.set('c-p', num(cP, 3));
        a.later(700, function () { a.set('c-d', 'reject H0'); a.add('c-d', 'st-ok'); tone(a, 'c-card', 'green'); });
      }, wait: 3200 },
      { line: [12, 13], say: 'The test says <b>that</b> there is a link. The cell scores show <b>where</b>: tea after noon, coffee before.', run: function (a) {
        a = W(a);
        a.show('c-note');
        a.later(1200, function () { a.show('c-moral'); });
      }, wait: 3600 }
    ]
  });

  /* ======================= M3. Power & sample size ======================= */
  var PSIG = 10, PDEL = 5, PZA = 1.959964, PZB = 0.841621;   /* norm.ppf(0.975), norm.ppf(0.80) */
  var pSE = function (n) { return PSIG * Math.sqrt(2 / n); };
  var pCrit = function (n) { return PZA * pSE(n); };
  var pPow = function (n) { return 1 - ncdf((pCrit(n) - PDEL) / pSE(n)); };
  var pNeed = function (d) { return 2 * Math.pow(PZA + PZB, 2) / (d * d); };
  var PN = [20, 64];
  need(Math.abs(ncdf(PZA) - 0.975) < 1e-6 && Math.abs(ncdf(PZB) - 0.8) < 1e-6 &&
    num(pSE(20), 2) === '3.16' && num(pCrit(20), 2) === '6.20' && num(pPow(20), 2) === '0.35' &&
    num(pSE(64), 2) === '1.77' && num(pCrit(64), 2) === '3.46' && num(pPow(64), 2) === '0.81' &&
    num(pNeed(0.5), 1) === '62.8' && Math.ceil(pNeed(0.5)) === 63 && Math.ceil(pNeed(0.2)) === 393 &&
    Math.ceil(pNeed(0.8)) === 25, 'power');
  var px = function (d) { return 60 + (d + 8) * 20; };
  var PB = 330, PK = 1000, PLO = -8, PHI = 14;
  var pCurve = function (mu, n) { return curveN(PLO, PHI, 88, px, function (d) { return PB - npdf(d, mu, pSE(n)) * PK; }); };
  var pArea = function (mu, n, lo, hi) { return areaN(lo, hi, 60, px, function (d) { return PB - npdf(d, mu, pSE(n)) * PK; }, PB); };
  var pPeak = function (n) { return PB - npdf(0, 0, pSE(n)) * PK; };
  var pPct = function (v) { return Math.round(v * 100) + '%'; };
  var pShapes = function (a, k) {
    var n = PN[k], c = pCrit(n);
    setD(a, 'p-h0', pCurve(0, n)); setD(a, 'p-h1', pCurve(PDEL, n));
    setD(a, 'p-ar', pArea(0, n, c, PHI)); setD(a, 'p-al', pArea(0, n, PLO, -c));
    setD(a, 'p-pw', pArea(PDEL, n, c, PHI)); setD(a, 'p-bt', pArea(PDEL, n, PLO, c));
    setD(a, 'p-cr', seg(px(c), PB, px(c), 62)); setD(a, 'p-cl', seg(px(-c), PB, px(-c), 62));
    a.move('p-crl', px(c) - 46, 36);
    a.move('p-h0l', px(0) - 56, pPeak(n) - 40);
    a.move('p-h1l', px(PDEL) + 12, pPeak(n) - 14);
  };
  var pFill = function (a, k) {
    var n = PN[k];
    a.set('p-n', String(n)); a.set('p-se', num(pSE(n), 2)); a.set('p-cv', num(pCrit(n), 2));
    a.set('p-b', pPct(1 - pPow(n))); a.set('p-pv', pPct(pPow(n)));
    a.text('p-crl', 'crit ±' + num(pCrit(n), 2));
  };
  S.push({
    level: 'mid', id: 'power-sample-size', title: 'Power & Sample Size', pillar: 'Study design', file: 'power.py',
    tag: '<b>Power</b> is the chance a test spots a real effect. Too few users and a true effect usually looks like “nothing”.',
    code: [
      'import numpy as np',
      'from scipy.stats import norm',
      '',
      'sigma = 10      # sd of minutes per user',
      'delta = 5       # effect worth detecting',
      'alpha = 0.05',
      'z_a = norm.ppf(1 - alpha / 2)  # 1.96',
      '',
      'def power(n):   # n users per group',
      '    se = sigma * np.sqrt(2 / n)',
      '    crit = z_a * se',
      '    return norm.sf((crit - delta) / se)',
      '',
      'power(20)   # 0.35  se 3.16  crit 6.20',
      'power(64)   # 0.81  se 1.77  crit 3.46',
      '',
      'z_b = norm.ppf(0.80)           # 0.84',
      'd = delta / sigma              # 0.5',
      'n = 2 * (z_a + z_b)**2 / d**2  # 62.8',
      'int(np.ceil(n))                # 63',
      '# d = 0.2 needs 393 per group'
    ].join('\n'),
    html: svg(
      pth('p-bt', pArea(PDEL, 20, PLO, pCrit(20)), 'st-shade s3 amber st-off') +
      pth('p-pw', pArea(PDEL, 20, pCrit(20), PHI), 'st-shade s2 green st-off') +
      pth('p-ar', pArea(0, 20, pCrit(20), PHI), 'st-shade s1 red st-off') +
      pth('p-al', pArea(0, 20, PLO, -pCrit(20)), 'st-shade s1 red st-off') +
      '<path class="st-axis" d="M 50 ' + PB + ' L 504 ' + PB + '"/>' +
      '<path class="st-tickm" d="' + [-5, 0, 5, 10].map(function (v) { return 'M ' + px(v) + ' ' + PB + ' L ' + px(v) + ' ' + (PB + 5); }).join(' ') + '"/>' +
      pth('p-h0', pCurve(0, 20), 'st-curve gray st-off') +
      pth('p-h1', pCurve(PDEL, 20), 'st-curve blue st-off') +
      pth('p-cr', seg(px(pCrit(20)), PB, px(pCrit(20)), 62), 'st-crit red st-off') +
      pth('p-cl', seg(px(-pCrit(20)), PB, px(-pCrit(20)), 62), 'st-crit red st-off')
    ) +
      [-5, 0, 5, 10].map(function (v) { return I('p-tk' + (v + 5), px(v) - 14, PB + 8, num(v, 0), { w: 28, cls: 'st-tick' }); }).join('') +
      I('p-xl', 250, PB + 26, 'difference in mean minutes (new − old)', { cls: 'st-tick' }) +
      I('p-h0l', px(0) - 56, pPeak(20) - 40, 'H0: no effect', { w: 112, cls: 'st-pill gray hidden' }) +
      I('p-h1l', px(PDEL) + 12, pPeak(20) - 14, 'H1: true +5', { w: 104, cls: 'st-pill blue hidden' }) +
      I('p-crl', px(pCrit(20)) - 46, 36, 'crit ±6.20', { w: 92, cls: 'st-pill red hidden' }) +
      I('p-card', 520, 50, '<div class="hd">two groups · σ = 10 · Δ = 5</div>' +
        field('n per group', 'p-n') + field('SE = σ·√(2/n)', 'p-se') + field('reject if |diff| &gt;', 'p-cv') +
        field('<span class="st-key red"></span>α  false alarm', 'p-a') + field('<span class="st-key amber"></span>β  miss', 'p-b') +
        field('<span class="st-key green"></span>power  1 − β', 'p-pv'),
      { w: 250, cls: 'card blue dst-m-tight hidden' }) +
      I('p-plan', 520, 50, '<div class="hd">n per group · 80% power</div>' +
        field('z(α) + z(power)', 'p-z', '1.96 + 0.84') + field('2·(2.80)² / 0.5²', 'p-nf', num(pNeed(0.5), 1) + ' → 63') +
        '<div class="dst-m-sub">effect size d = Δ / σ</div>' +
        '<div class="dst-m-rows">' +
        '<div class="field hidden" id="' + P + 'p-d8"><i>d = 0.8  large</i><b>' + Math.ceil(pNeed(0.8)) + '</b></div>' +
        '<div class="field hidden" id="' + P + 'p-d5"><i>d = 0.5  medium</i><b>' + Math.ceil(pNeed(0.5)) + '</b></div>' +
        '<div class="field hidden" id="' + P + 'p-d2"><i>d = 0.2  small</i><b>' + Math.ceil(pNeed(0.2)) + '</b></div></div>',
      { w: 250, cls: 'card green dst-m-tight hidden' }) +
      moral('p-moral', 398, 'Choose the smallest effect worth finding, then the sample size — before the test'),
    steps: [
      { line: [3, 4, 5, 8, 9], say: 'Plan a test with <b>20 users per group</b>. If the change does nothing (H0), the difference in means wobbles around 0 with SE <b>' + num(pSE(20), 2) + '</b>.', run: function (a) {
        a = W(a);
        on(a, 'p-h0'); a.show('p-h0l p-card');
        a.set('p-n', '20'); a.set('p-se', num(pSE(20), 2));
      }, wait: 3000 },
      { line: [6, 10], say: 'With α = 0.05 we call a result significant beyond <b>±' + num(pCrit(20), 2) + '</b>. The red tails are the 5% false alarms.', run: function (a) {
        a = W(a);
        on(a, 'p-cr p-cl p-ar p-al'); a.show('p-crl');
        a.set('p-cv', num(pCrit(20), 2)); a.set('p-a', '5%');
      }, wait: 2900 },
      { line: 4, say: 'Now suppose the change really adds <b>5 minutes</b>. The observed difference then follows the blue <b>H1</b> curve, centred on 5.', run: function (a) {
        a = W(a);
        on(a, 'p-h1'); a.show('p-h1l');
      }, wait: 2800 },
      { line: [11, 13], say: 'Only the green part passes the line: <b>power = ' + pPct(pPow(20)) + '</b>. That is the chance this study detects the real effect.', run: function (a) {
        a = W(a);
        on(a, 'p-pw'); a.set('p-pv', pPct(pPow(20)));
      }, wait: 2900 },
      { line: 13, say: 'The amber part is <b>β = ' + pPct(1 - pPow(20)) + '</b>: most of the time a real +5 would come out “not significant”.', run: function (a) {
        a = W(a);
        on(a, 'p-bt'); a.set('p-b', pPct(1 - pPow(20)));
      }, wait: 2900 },
      { line: 14, say: 'Use <b>64 users per group</b>: both curves get narrower (SE ' + num(pSE(64), 2) + '), the line moves in to ' + num(pCrit(64), 2) + ', and power rises to <b>' + pPct(pPow(64)) + '</b>.', run: function (a) {
        a = W(a);
        pShapes(a, 1); pFill(a, 1);
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: 'Plan it the other way round: for 80% power, n = 2(1.96 + 0.84)² / 0.5² = 62.8 → <b>63 per group</b>.', run: function (a) {
        a = W(a);
        a.hide('p-card'); a.show('p-plan');
      }, wait: 3000 },
      { line: [17, 20], say: 'Halve the effect and you need four times the users: d = 0.2 needs <b>' + Math.ceil(pNeed(0.2)) + '</b> per group.', run: function (a) {
        a = W(a);
        a.show('p-d8');
        a.later(400, function () { a.show('p-d5'); });
        a.later(800, function () { a.show('p-d2'); a.add('p-d2', 'glow'); });
      }, wait: 3200 },
      { say: 'A “no difference” result from an underpowered test means little: it never had a fair chance.', run: function (a) {
        a = W(a);
        a.show('p-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= M4. One-way ANOVA ======================= */
  var FG = [[62, 58, 65, 60, 63, 58], [55, 52, 58, 54, 51, 54], [60, 56, 59, 63, 57, 59]];
  var fK = FG.length, fn = FG[0].length, fNall = fK * fn;
  var fM = FG.map(mean);
  var fG = mean([].concat.apply([], FG));
  var fSSB = sum(fM.map(function (m) { return fn * (m - fG) * (m - fG); }));
  var fSSW = sum(FG.map(function (g, k) { return sum(g.map(function (v) { return (v - fM[k]) * (v - fM[k]); })); }));
  var fMSB = fSSB / (fK - 1), fMSW = fSSW / (fNall - fK);
  var fF = fMSB / fMSW;
  /* F(2, 15): pdf = (1 + 2x/15)^-8.5, so P(F > x) = (1 + 2x/15)^-7.5 */
  var fTail = function (x) { return Math.pow(1 + 2 * x / 15, -7.5); };
  var fCrit = 3.682;                                   /* stats.f.ppf(0.95, 2, 15) */
  var fP = fTail(fF);
  need(fM.join() === '61,54,59' && fG === 58 && fSSB === 156 && fSSW === 100 && fMSB === 78 &&
    num(fMSW, 2) === '6.67' && num(fF, 1) === '11.7' && num(fP, 4) === '0.0009' &&
    Math.abs(fTail(fCrit) - 0.05) < 1e-4, 'anova');
  var fy = function (s) { return 330 - (s - 48) * 14; };
  var GX = [160, 285, 410];
  var gName = ['A', 'B', 'C'];
  var fdx = function (i) { return (i - 2.5) * 14; };
  var fx = function (v) { return 536 + v * 16; };
  var FB = 362, FK = 56;
  var fpdf = function (v) { return Math.pow(1 + 2 * v / 15, -8.5); };
  var fcy = function (v) { return FB - fpdf(v) * FK; };
  var fDots = [];
  FG.forEach(function (g, k) { g.forEach(function (_, i) { fDots.push(k + '-' + i); }); });
  var fGap = function (k) { return fM[k] - fG; };
  S.push({
    level: 'mid', id: 'anova', title: 'One-way ANOVA', pillar: 'Inference', file: 'anova.py',
    tag: 'Compare <b>three or more</b> group means at once: is the spread <b>between</b> groups bigger than the noise <b>within</b> them?',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      '# checkout time (s), 6 users per design',
      'a = [62, 58, 65, 60, 63, 58]  # mean 61',
      'b = [55, 52, 58, 54, 51, 54]  # mean 54',
      'c = [60, 56, 59, 63, 57, 59]  # mean 59',
      'g = np.array([a, b, c])',
      'grand = g.mean()              # 58',
      '',
      'means = g.mean(axis=1)',
      'ssb = (6 * (means - grand)**2).sum()  # 156',
      'ssw = ((g - means[:, None])**2).sum() # 100',
      'msb = ssb / (3 - 1)           # 78',
      'msw = ssw / (18 - 3)          # 6.67',
      'F = msb / msw                 # 11.7',
      'p = stats.f.sf(F, 2, 15)      # 0.0009',
      '',
      'stats.f_oneway(a, b, c)  # same F and p',
      '# which pairs differ? a post-hoc test:',
      'stats.tukey_hsd(a, b, c)'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 64 ' + fy(48) + ' L 486 ' + fy(48) + ' M 64 ' + fy(48) + ' L 64 ' + fy(68) + '"/>' +
      '<path class="st-tickm" d="' + [50, 55, 60, 65].map(function (v) { return 'M 59 ' + fy(v) + ' L 64 ' + fy(v); }).join(' ') + '"/>' +
      fDots.map(function (key) {
        var k = +key.charAt(0), i = +key.slice(2), x = GX[k] + fdx(i);
        return pth('f-w' + key.replace('-', ''), seg(x, fy(FG[k][i]), x, fy(fM[k])), 'dst-m-res purple st-off');
      }).join('') +
      pth('f-gm', seg(126, fy(fG), 486, fy(fG)), 'st-vline gray st-off') +
      FG.map(function (_, k) { return pth('f-m' + k, seg(GX[k] - 50, fy(fM[k]), GX[k] + 50, fy(fM[k])), 'st-mean blue st-off'); }).join('') +
      FG.map(function (_, k) { return pth('f-b' + k, seg(GX[k] + 58, fy(fG), GX[k] + 58, fy(fM[k])), 'dst-m-gap amber st-off'); }).join('') +
      pth('f-fa', areaN(fCrit, 14, 40, fx, fcy, FB), 'st-shade s2 amber st-off') +
      '<path id="' + P + 'f-fax" class="st-axis thin st-off" d="M 530 ' + FB + ' L 772 ' + FB + '"/>' +
      pth('f-fc', curveN(0, 14, 70, fx, fcy), 'st-curve gray st-off') +
      pth('f-fcl', seg(fx(fCrit), FB, fx(fCrit), FB - 30), 'st-crit amber st-off') +
      pth('f-fo', seg(fx(fF), FB, fx(fF), FB - 40), 'st-vline red st-off')
    ) +
      [50, 55, 60, 65].map(function (v) { return I('f-ty' + v, 30, fy(v) - 6, String(v), { w: 26, cls: 'st-tick' }); }).join('') +
      I('f-gml', 58, fy(fG) + 6, 'ȳ = ' + fG, { w: 54, cls: 'st-pill gray hidden' }) +
      I('f-yl', 72, 30, 'checkout time (s)', { cls: 'st-tick' }) +
      gName.map(function (n, k) { return I('f-gn' + k, GX[k] - 40, fy(48) + 8, 'design ' + n, { w: 80, cls: 'st-tick' }); }).join('') +
      fDots.map(function (key) {
        var k = +key.charAt(0), i = +key.slice(2);
        return dot('f-d' + key.replace('-', ''), GX[k] + fdx(i), fy(FG[k][i]), 13, ['blue', 'purple', 'green'][k] + ' hidden');
      }).join('') +
      FG.map(function (_, k) {
        var g = fGap(k);
        return I('f-bl' + k, GX[k] + 64, (fy(fG) + fy(fM[k])) / 2 - 10, (g > 0 ? '+' : '') + num(g, 0), { cls: 'st-pill amber hidden' });
      }).join('') +
      I('f-card', 520, 46, '<div class="hd">one-way ANOVA</div>' +
        field('group means', 'f-ms') + field('SS between', 'f-ssb') + field('SS within', 'f-ssw') +
        field('MS = SS / df', 'f-mss') + field('F = MSb / MSw', 'f-F') + field('p-value', 'f-p'),
      { w: 250, cls: 'card purple dst-m-tight hidden' }) +
      I('f-tk', 520, 46, '<div class="hd">Tukey HSD · pairs</div>' +
        field('A − B = 7 s', 'f-t1', 'p = 0.0008') + field('C − B = 5 s', 'f-t2', 'p = 0.011') + field('A − C = 2 s', 'f-t3', 'p = 0.40'),
      { w: 250, cls: 'card green dst-m-tight hidden' }) +
      I('f-fl', 530, 282, 'F(2, 15) if all means are equal', { cls: 'st-tick hidden' }) +
      [0, 5, 10].map(function (v) { return I('f-fx' + v, fx(v) - 10, FB + 5, String(v), { w: 20, cls: 'st-tick hidden' }); }).join('') +
      I('f-fcp', fx(fCrit) + 4, FB - 40, 'α → ' + num(fCrit, 2), { cls: 'st-pill amber hidden' }) +
      I('f-fop', fx(fF) - 60, FB - 64, 'F = ' + num(fF, 1), { w: 70, cls: 'st-pill red hidden' }) +
      moral('f-moral', 398, 'ANOVA: one test for “are all means equal?” — then a post-hoc test for which'),
    steps: [
      { line: [3, 4, 5, 6], say: 'Three checkout designs, <b>6 users each</b>. Time to finish checkout, in seconds.', run: function (a) {
        a = W(a);
        fDots.forEach(function (key, j) { a.later(j * 50, function () { a.show('f-d' + key.replace('-', '')); }); });
      }, wait: 2400 },
      { line: [7, 8, 10], say: 'Group means are <b>61, 54 and 59</b> s; the grand mean of all 18 users is <b>58</b>.', run: function (a) {
        a = W(a);
        on(a, 'f-m0 f-m1 f-m2'); a.show('f-card'); a.set('f-ms', '61 · 54 · 59');
        a.later(500, function () { on(a, 'f-gm'); a.show('f-gml'); });
      }, wait: 2700 },
      { line: 11, say: '<b>Between</b> groups: how far each mean sits from 58 (+3, −4, +1). Squared, times 6 users: 6 × (9 + 16 + 1) = <b>156</b>.', run: function (a) {
        a = W(a);
        on(a, 'f-b0 f-b1 f-b2'); a.show('f-bl0 f-bl1 f-bl2');
        a.later(600, function () { a.set('f-ssb', String(fSSB)); });
      }, wait: 3000 },
      { line: 12, say: '<b>Within</b> groups: each user against their own group mean — the noise. Squared and added: <b>100</b>.', run: function (a) {
        a = W(a);
        fDots.forEach(function (key) { on(a, 'f-w' + key.replace('-', '')); });
        a.later(600, function () { a.set('f-ssw', String(fSSW)); });
      }, wait: 3000 },
      { line: [13, 14], say: 'Turn each into an average per degree of freedom: 156 / 2 = <b>78</b>, and 100 / 15 = <b>6.67</b>.', run: function (a) {
        a = W(a);
        a.set('f-mss', '78 · ' + num(fMSW, 2));
      }, wait: 2700 },
      { line: 15, say: '<b>F = 78 / 6.67 = ' + num(fF, 1) + '</b>. The means differ about 12 times more than noise alone would make them.', run: function (a) {
        a = W(a);
        a.set('f-F', num(fF, 1));
      }, wait: 2700 },
      { line: 16, say: 'If all designs were the same, F would follow F(2, 15); 95% of it stays below ' + num(fCrit, 2) + '. Ours is far out: <b>p = ' + num(fP, 4) + '</b>.', run: function (a) {
        a = W(a);
        on(a, 'f-fax f-fc f-fcl f-fa'); a.show('f-fl f-fx0 f-fx5 f-fx10 f-fcp');
        a.later(600, function () { on(a, 'f-fo'); a.show('f-fop'); a.set('f-p', num(fP, 4)); });
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'ANOVA only says “not all equal”. A <b>Tukey</b> test compares pairs: B differs from A and C; A vs C (2 s) could be noise.', run: function (a) {
        a = W(a);
        a.hide('f-card'); a.show('f-tk');
        a.add('f-t1 f-t2', 'st-ok');
        tone(a, 'f-m1', 'red'); tone(a, 'f-m0 f-m2', 'green');
      }, wait: 3400 },
      { say: 'Why not three t-tests? Each adds its own 5% false-alarm risk. ANOVA asks the one question first.', run: function (a) {
        a = W(a);
        a.show('f-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'linear-regression-stats': {
      facts: [
        ['Least squares', 'Slope <code>b = Sxy / Sxx</code>, intercept <code>a = ȳ − b·x̄</code>; the line always passes through (x̄, ȳ)'],
        ['R²', '<code>1 − SS_res / SS_tot</code>: the share of the variation in y that the line explains; for one predictor it equals r²'],
        ['SE of the slope', '<code>√(SS_res / (n − 2) / Sxx)</code>: smaller with less noise, more data or a wider spread of x'],
        ['Test and interval', '<code>t = b / SE</code> on n − 2 df; 95% CI <code>b ± t*·SE</code>'],
        ['Assumptions', 'Straight-line relation, independent errors, roughly constant spread, and (for small n) roughly normal residuals']
      ],
      pitfalls: [
        'Reading a high R² as proof of cause: ad spend may rise in weeks that would sell well anyway (holidays).',
        'Extrapolating far outside the observed x range — the line was only checked between 1 and 10.',
        'Skipping the residual plot: a curve or a funnel shape in the residuals breaks the assumptions behind the p-value.',
        'Treating a tiny but “significant” slope as important; look at the size of the slope and its interval.'
      ],
      uses: [
        'Estimating how sales respond to price or marketing spend, with an honest range.',
        'Calibrating a sensor reading against a lab measurement.',
        'Checking a trend over time (e.g. response time per release) before acting on it.'
      ],
      interview: [
        { q: 'Why does the slope’s t-test use n − 2 degrees of freedom?', a: 'Two parameters (intercept and slope) are estimated from the data, so the residuals have only n − 2 free values. The residual variance is SS_res / (n − 2).' },
        { q: 'What does a 95% CI for the slope of [0.68, 1.35] tell you?', a: 'Values in that range are consistent with the data. Because 0 is outside, the slope is significant at the 5% level. The interval also shows the plausible size of the effect, which the p-value alone does not.' },
        { q: 'How can you make the slope estimate more precise?', a: 'Collect more points, reduce noise in y, or spread the x values more widely — all three shrink the standard error √(σ² / Sxx).' }
      ]
    },

    'chi-square': {
      facts: [
        ['Expected count', '<code>E = row total × column total / n</code> — what independence predicts for each cell'],
        ['Statistic', '<code>χ² = Σ (O − E)² / E</code> over all cells'],
        ['Degrees of freedom', '<code>(rows − 1) × (columns − 1)</code>; a 2 × 3 table has 2'],
        ['Critical values', 'α = 0.05: 3.84 for df 1, 5.99 for df 2, 7.81 for df 3'],
        ['Rule of thumb', 'Every expected count should be at least about 5; otherwise merge categories or use Fisher’s exact test']
      ],
      pitfalls: [
        'Running it on percentages or averages — the test needs raw <b>counts</b>.',
        'Counting the same person more than once; each observation must fall in exactly one cell.',
        'Stopping at “significant”: look at the cell contributions or residuals to see where the difference lies.',
        'With huge n, tiny and unimportant differences become significant; report an effect size such as Cramér’s V.'
      ],
      uses: [
        'Does device type (mobile / desktop) relate to which plan customers buy?',
        'Survey analysis: is satisfaction level linked to region or age group?',
        'Goodness of fit: do observed counts match an expected split, such as a fair die?'
      ],
      interview: [
        { q: 'What is the null hypothesis of a chi-square test of independence?', a: 'That the two categorical variables are independent: the distribution of one is the same at every level of the other, so each cell count should be close to row total × column total / n.' },
        { q: 'Why does <code>chi2_contingency</code> sometimes give a different p-value than a hand calculation?', a: 'For 2 × 2 tables it applies Yates’ continuity correction by default, which lowers χ². Pass <code>correction=False</code> to match the plain formula.' }
      ]
    },

    'power-sample-size': {
      facts: [
        ['Power', '<code>1 − β</code>: the chance of rejecting H0 when a real effect of the planned size exists; 80% is the usual target'],
        ['Four linked numbers', 'Effect size, sample size, α and power: fix any three and the fourth follows'],
        ['Two-group formula', '<code>n per group ≈ 2 (z₁₋α/₂ + z₁₋β)² / d²</code> with <code>d = Δ / σ</code>'],
        ['Effect size', 'Cohen’s d: about 0.2 small, 0.5 medium, 0.8 large'],
        ['Scaling', 'n grows with 1 / d²: half the effect needs four times the users']
      ],
      pitfalls: [
        'Choosing Δ from what you hope to see instead of the smallest effect that would matter to the business.',
        'Computing “observed power” after the test from the observed effect — it adds nothing beyond the p-value.',
        'Stopping a test early when it looks significant (peeking) — the real false-alarm rate rises well above α.',
        'Forgetting that σ is a guess: use data from past periods, and round n up.'
      ],
      uses: [
        'Deciding how long an A/B test must run before launch.',
        'Sizing a clinical trial or a user study so it can answer its question.',
        'Explaining why a pilot with 15 users “found nothing”.'
      ],
      interview: [
        { q: 'What is the difference between α and β?', a: 'α is the chance of a false alarm (rejecting H0 when it is true). β is the chance of a miss (not rejecting H0 when a real effect exists). Power is 1 − β.' },
        { q: 'Your test found no significant difference. Can you say the change has no effect?', a: 'No. Check the power: if it was low, a real effect could easily have been missed. Report the confidence interval of the difference; if it is narrow and near 0, then you can say any effect is small.' },
        { q: 'How many users do you need if the effect is half as large?', a: 'About four times as many, because n scales with 1 / d².' }
      ]
    },

    'anova': {
      facts: [
        ['Sum of squares', '<code>SS_total = SS_between + SS_within</code>'],
        ['Mean squares', '<code>MS_b = SS_b / (k − 1)</code>, <code>MS_w = SS_w / (N − k)</code>'],
        ['F statistic', '<code>F = MS_b / MS_w</code>; near 1 when H0 (all means equal) is true'],
        ['Post-hoc', 'After a significant F, Tukey HSD compares every pair while keeping the overall error rate at α'],
        ['Assumptions', 'Independent observations, roughly normal groups, similar variances (else use Welch’s ANOVA or Kruskal–Wallis)']
      ],
      pitfalls: [
        'Running many t-tests instead: with 3 groups and α = 0.05 each, the chance of at least one false alarm is about 14%.',
        'Reading a significant F as “every group differs” — it only says at least one mean differs.',
        'Ignoring very unequal variances with unequal group sizes; Welch’s ANOVA is safer then.',
        'Using one-way ANOVA when the same users try every design — that needs a repeated-measures model.'
      ],
      uses: [
        'Comparing three or more page designs, pricing tiers or ad creatives.',
        'Checking whether average delivery time differs between warehouses.',
        'Manufacturing: do several machines produce parts of the same average size?'
      ],
      interview: [
        { q: 'Why is it called analysis of <i>variance</i> when it compares means?', a: 'It splits the total variation into a between-group part and a within-group part. If the group means differ, the between-group variance is large compared with the within-group variance, which F measures.' },
        { q: 'With two groups, how does ANOVA relate to the t-test?', a: 'They are the same test: F equals t² from the pooled two-sample t-test, and the p-values match.' }
      ]
    }
  });
})();
