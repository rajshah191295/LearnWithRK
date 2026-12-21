/* Statistics track — ADVANCED lessons: confidence intervals, the bootstrap and maximum
 * likelihood estimation. Appended by the engine after the core lessons.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is the real output of the Python shown (fixed seeds, checked with
 * numpy 2.x / scipy 1.17), so stage, captions and code comments agree. No runtime randomness:
 * a fast-forward (a.instant) lands on exactly the same picture as live playback.
 * CSS lives in advanced.css (every class prefixed `xst-`). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var num = function (v, dp) { return v.toFixed(dp).replace('-', '−'); };

  var pth = function (id, d, cls, extra) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' + (extra || '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var on = function (a, list) { a.rm(list, 'xst-off'); };
  var off = function (a, list) { a.add(list, 'xst-off'); };
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'xst-dot ' + cls }); };
  var place = function (a, id, x, y, s) { a.move(id, x - s / 2, y - s / 2); };
  var rect = function (x0, x1, base, top) {
    return 'M ' + f1(x0) + ' ' + base + ' L ' + f1(x0) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + base + ' Z';
  };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + (val || '—') + '</b></div>'; };

  var S = [];

  /* ======================= A1. Confidence Intervals ======================= */
  /* rng = default_rng(184); X = rng.normal(50, 10, (20, 10)).round(1); x = X[0] */
  var CX = [45.4, 60.7, 50.7, 47.0, 54.3, 68.5, 51.6, 46.3, 65.4, 35.8];
  var cMean = 52.57, cS = 9.97, cSE = 3.15, cT = 2.262, cLo = 45.44, cHi = 59.70;
  /* stats.t.interval(0.95, 9, loc=X.mean(1), scale=stats.sem(X, 1)) for all 20 rows: [lo, hi] */
  var CIV = [[45.44, 59.70], [45.96, 57.30], [49.01, 60.07], [47.96, 60.30], [42.97, 63.49],
    [43.93, 54.91], [42.87, 61.15], [40.74, 56.98], [43.18, 53.26], [42.44, 56.24],
    [49.52, 60.60], [42.24, 54.14], [44.82, 60.28], [42.66, 54.50], [41.13, 51.03],
    [54.26, 63.28], [48.60, 64.08], [39.45, 55.75], [36.63, 53.55], [40.33, 53.01]];
  var CMU = 50, CMISS = 15;
  var cx = function (v) { return 60 + (v - 30) * 10.5; };
  var cy = function (r) { return 112 + r * 12; };
  var CB = 356;
  var cBar = function (r) {
    var lo = CIV[r][0], hi = CIV[r][1];
    return I('c-iv' + r, cx(lo), cy(r) - 3, '', { w: cx(hi) - cx(lo), h: 6, cls: 'xst-iv blue' });
  };
  S.push({
    id: 'confidence-intervals', title: 'Confidence Intervals', pillar: 'Inference', file: 'ci.py',
    tag: 'A range built from one sample; the <b>method</b> captures the true mean in 95% of repeated samples.',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      'rng = np.random.default_rng(184)',
      'mu, n = 50, 10    # true μ: unknown!',
      'X = rng.normal(mu, 10, (20, n)).round(1)',
      'x = X[0]                     # one sample',
      'xbar = x.mean()              # 52.57',
      's = x.std(ddof=1)            # 9.97',
      'se = s / np.sqrt(n)          # 3.15',
      't = stats.t.ppf(0.975, n-1)  # 2.262',
      'lo, hi = xbar - t*se, xbar + t*se',
      '# 95% CI: [45.44, 59.70]',
      '',
      '# repeat for all 20 samples',
      'm = X.mean(axis=1)',
      'e = stats.sem(X, axis=1)',
      'lo, hi = stats.t.interval(',
      '    0.95, n-1, loc=m, scale=e)',
      '((lo <= mu) & (mu <= hi)).sum()  # 19'
    ].join('\n'),
    html: svg(
      '<path class="xst-axis" d="M 50 ' + CB + ' L 490 ' + CB + '"/>' +
      '<path class="xst-tickm" d="' + range(5).map(function (k) { var x = cx(30 + 10 * k); return 'M ' + x + ' ' + CB + ' L ' + x + ' ' + (CB + 5); }).join(' ') + '"/>' +
      pth('c-mu', seg(cx(CMU), 98, cx(CMU), CB), 'xst-vline green xst-off')
    ) +
      range(5).map(function (k) { var v = 30 + 10 * k; return I('c-tk' + k, cx(v) - 15, CB + 8, String(v), { w: 30, cls: 'xst-tick' }); }).join('') +
      I('c-xl', 26, 56, 'x', { cls: 'xst-var' }) +
      CX.map(function (v, i) { return I('c-c' + i, 44 + i * 44, 52, num(v, 1), { w: 40, cls: 'xst-chip gray hidden' }); }).join('') +
      CX.map(function (v, i) { return dot('c-d' + i, cx(v), cy(0), 11, 'gray hidden'); }).join('') +
      I('c-xb', cx(cMean) - 1.5, cy(0) - 13, '', { w: 3, h: 26, cls: 'xst-tickbar blue hidden' }) +
      I('c-xbl', cx(cMean) + 8, 84, 'x̄ = ' + num(cMean, 2), { cls: 'xst-pill blue hidden' }) +
      I('c-mg', cx(cMean) - 56, 126, '± t*·SE = ± 7.13', { w: 112, cls: 'xst-pill amber hidden' }) +
      I('c-cil', cx(cHi) + 8, cy(0) - 11, '[45.44, 59.70]', { cls: 'xst-pill blue hidden' }) +
      range(20).map(cBar).join('') +
      I('c-you', 64, cy(0) - 6, 'sample 1', { cls: 'xst-tick xst-left hidden' }) +
      I('c-mul', cx(CMU) - 96, 84, 'true μ = 50', { w: 90, cls: 'xst-pill green hidden' }) +
      I('c-miss', cx(CIV[CMISS][1]) + 10, cy(CMISS) - 11, 'misses μ', { cls: 'xst-pill red hidden' }) +
      I('c-card', 520, 56, '<div class="hd">one sample, n = 10</div>' +
        field('x̄  mean', 'c-m') + field('s  (ddof=1)', 'c-s') + field('SE = s / √n', 'c-se') +
        field('t*  (df = 9)', 'c-t') + field('95% CI', 'c-ci') + field('capture μ', 'c-hit'), { w: 260, cls: 'card blue hidden' }) +
      I('c-ok', 520, 70, '<b>✓ Right</b><br>95% of intervals built this way contain μ. Here: 19 of 20.', { w: 260, cls: 'xst-note green hidden' }) +
      I('c-bad', 520, 188, '<b>✗ Wrong</b><br>“There is a 95% chance μ is in [45.44, 59.70].” μ is fixed: this interval either holds it or not.', { w: 260, cls: 'xst-note red hidden' }) +
      moral(398, 'The 95% belongs to the method, not to any one interval'),
    steps: [
      { line: [3, 4, 5, 6], say: 'We draw <b>one sample</b> of n = 10 from a population whose mean μ we do not know.', run: function (a) {
        range(10).forEach(function (i) {
          a.show('c-c' + i);
          a.later(200 + i * 90, function () { a.spawn('c-d' + i, 'c-c' + i); });
        });
      }, wait: 2400 },
      { line: 7, say: 'Its mean is <b>x̄ = 52.57</b> — our best single guess for μ.', run: function (a) {
        a.show('c-card c-xb c-xbl'); a.set('c-m', num(cMean, 2));
      }, wait: 2300 },
      { line: [8, 9], say: 'Spread s = 9.97, so the <b>standard error</b> of x̄ is s / √10 = <b>3.15</b>.', run: function (a) {
        a.set('c-s', num(cS, 2));
        a.later(500, function () { a.set('c-se', num(cSE, 2)); });
      }, wait: 2600 },
      { line: 10, say: 'σ is unknown, so use the <b>t</b> distribution: t* = 2.262 for 95% with 9 df.', run: function (a) {
        a.set('c-t', num(cT, 3)); a.show('c-mg');
      }, wait: 2600 },
      { line: [11, 12], say: 'x̄ ± t*·SE = 52.57 ± 7.13 → the 95% CI is <b>[45.44, 59.70]</b>.', run: function (a) {
        a.hide(ids(range(10), 'c-d') + ' c-xb c-xbl c-mg');
        a.add('c-iv0', 'xst-in'); a.show('c-cil c-you'); a.set('c-ci', '[45.44, 59.70]');
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18], say: 'Repeat with <b>19 more samples</b>: each gives its own interval. Here is the true μ = 50.', run: function (a) {
        a.hide('c-cil');
        on(a, 'c-mu'); a.show('c-mul');
        range(19).forEach(function (k) { a.later(300 + k * 110, function () { a.add('c-iv' + (k + 1), 'xst-in'); }); });
      }, wait: 3600 },
      { line: 19, say: '<b>19 of 20</b> intervals capture μ; one sample was unlucky and its interval misses.', run: function (a) {
        var hits = range(20).filter(function (r) { return r !== CMISS; });
        tone(a, ids(hits, 'c-iv'), 'green');
        tone(a, 'c-iv' + CMISS, 'red'); a.flash('c-iv' + CMISS, 'shake');
        a.show('c-miss'); a.set('c-hit', '19 / 20');
      }, wait: 3000 },
      { line: 12, say: 'Right reading: the <b>procedure</b> works 95% of the time. Wrong: “95% chance μ is in this one”.', run: function (a) {
        a.hide('c-card'); a.show('c-ok');
        a.later(600, function () { a.show('c-bad'); });
      }, wait: 3600 },
      { say: 'Want a narrower interval? Quadruple n to halve the width (it shrinks like 1/√n).', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Bootstrap ======================= */
  /* x = [3,5,6,7,9,12,15,22]; rng = default_rng(1); res = rng.choice(x, size=(2000, 8)) */
  var BX = [3, 5, 6, 7, 9, 12, 15, 22];
  var RES = [[7, 9, 15, 22, 3, 5, 15, 22], [5, 6, 15, 7, 6, 15, 6, 7],
    [12, 9, 3, 3, 15, 15, 15, 9], [15, 6, 7, 15, 3, 6, 3, 7]];
  var BM = [12.25, 8.375, 10.125, 7.75];                     /* res[:4].mean(axis=1) */
  /* np.histogram(boot, bins=np.arange(4, 19)) */
  var HC = [3, 37, 98, 210, 320, 385, 330, 265, 186, 105, 33, 19, 6, 3];
  var bMean = 9.875, bSE = 2.09, bLo = 6.25, bHi = 14.375;
  var hx = function (v) { return 60 + (v - 4) * 30; };
  var HB = 350, HK = 0.3, BLK = 16;
  var rowY = function (r) { return 98 + r * 32; };
  var bBar = function (i, h) { return rect(hx(4 + i) + 1.5, hx(5 + i) - 1.5, HB, HB - h); };
  var binOf = function (m) { return Math.floor(m) - 4; };
  var dupCls = function (row, j) {
    var v = row[j], c = row.filter(function (u) { return u === v; }).length;
    return c > 1 ? 'amber' : 'blue';
  };
  var bShowRow = function (a, r, t0) {
    a.show('b-rl' + r);
    RES[r].forEach(function (v, j) {
      a.later(t0 + j * 70, function () { a.spawn('b-r' + r + 'c' + j, 'b-x' + BX.indexOf(v)); });
    });
  };
  var bDrop = function (a, r) {
    a.show('b-m' + r);
    a.send('b-m' + r, [hx(Math.floor(BM[r]) + 0.5), HB - 8], num(BM[r], 3).replace(/0+$/, ''));
    a.later(650, function () { setD(a, 'b-h' + binOf(BM[r]), bBar(binOf(BM[r]), BLK)); });
  };
  S.push({
    id: 'bootstrap', title: 'Bootstrap', pillar: 'Resampling', file: 'bootstrap.py',
    tag: 'Resample your own data <b>with replacement</b> to see how much a statistic would vary.',
    code: [
      'import numpy as np',
      '',
      'x = np.array([3, 5, 6, 7, 9, 12, 15, 22])',
      'x.mean()                   # 9.875',
      '',
      'rng = np.random.default_rng(1)',
      'B = 2000',
      'res = rng.choice(x, size=(B, 8))',
      '# replace=True (default): repeats',
      'res[0]  # [7 9 15 22 3 5 15 22]',
      'boot = res.mean(axis=1)',
      'boot[:4]  # [12.25 8.375 10.125 7.75]',
      '',
      'boot.std(ddof=1)           # SE ≈ 2.09',
      'np.percentile(boot, [2.5, 97.5])',
      '# 95% CI ≈ [6.25, 14.375]'
    ].join('\n'),
    html: svg(
      pth('b-band', rect(hx(bLo), hx(bHi), HB, 228), 'xst-shade amber xst-off') +
      range(14).map(function (i) { return pth('b-h' + i, bBar(i, 0), 'xst-bar blue'); }).join('') +
      '<path class="xst-axis" d="M 50 ' + HB + ' L 490 ' + HB + '"/>' +
      '<path class="xst-tickm" d="' + range(8).map(function (k) { var x = hx(4 + 2 * k); return 'M ' + x + ' ' + HB + ' L ' + x + ' ' + (HB + 5); }).join(' ') + '"/>' +
      pth('b-xm', seg(hx(bMean), HB, hx(bMean), 226), 'xst-vline gray xst-off') +
      pth('b-lo', seg(hx(bLo), HB, hx(bLo), 228), 'xst-vline amber xst-off') +
      pth('b-hi', seg(hx(bHi), HB, hx(bHi), 228), 'xst-vline amber xst-off')
    ) +
      range(8).map(function (k) { var v = 4 + 2 * k; return I('b-tk' + k, hx(v) - 15, HB + 8, String(v), { w: 30, cls: 'xst-tick' }); }).join('') +
      I('b-axl', 488, HB - 20, 'x̄*', { cls: 'xst-var' }) +
      I('b-xl', 30, 57, 'x', { cls: 'xst-var' }) +
      BX.map(function (v, i) { return I('b-x' + i, 70 + i * 46, 52, String(v), { w: 40, cls: 'xst-chip blue hidden' }); }).join('') +
      range(4).map(function (r) {
        return I('b-rl' + r, 26, rowY(r) + 5, '#' + (r + 1), { cls: 'xst-tick xst-left hidden' }) +
          RES[r].map(function (v, j) { return I('b-r' + r + 'c' + j, 70 + j * 38, rowY(r), String(v), { w: 34, cls: 'xst-chip sm ' + dupCls(RES[r], j) + ' hidden' }); }).join('') +
          I('b-m' + r, 384, rowY(r), 'x̄* = ' + num(BM[r], 3).replace(/0+$/, ''), { w: 100, cls: 'xst-pill purple hidden' });
      }).join('') +
      I('b-B', 70, 112, 'resample 2000 times → 2000 means x̄*', { cls: 'xst-pill purple hidden' }) +
      I('b-xml', hx(bMean) - 46, 202, 'x̄ = 9.875', { w: 92, cls: 'xst-pill gray hidden' }) +
      I('b-lol', hx(bLo) - 44, 202, '2.5%: 6.25', { w: 88, cls: 'xst-pill amber hidden' }) +
      I('b-hil', hx(bHi) - 58, 202, '97.5%: 14.375', { w: 116, cls: 'xst-pill amber hidden' }) +
      I('b-se', hx(bMean) - 80, 164, 'spread: SE ≈ 2.09', { w: 160, cls: 'xst-pill purple hidden' }) +
      I('b-card', 520, 56, '<div class="hd">bootstrap the mean</div>' +
        field('n', 'b-n', '8') + field('x̄', 'b-mn') + field('resamples B', 'b-b', '0') +
        field('SE = std(x̄*)', 'b-sev') + field('95% CI', 'b-ci'), { w: 260, cls: 'card purple hidden' }) +
      I('b-note', 520, 284, '<b>No formula needed.</b><br>The sample stands in for the population; the same recipe works for a median or a ratio.', { w: 260, cls: 'xst-note purple hidden' }) +
      moral(398, 'Bootstrap: resample with replacement, recompute, read the spread'),
    steps: [
      { line: [2, 3], say: 'A small sample: <b>8 wait times</b> (minutes). Its mean is 9.875 — but how sure is that?', run: function (a) {
        a.show('b-card'); a.set('b-mn', '9.875');
        range(8).forEach(function (i) { a.later(i * 80, function () { a.show('b-x' + i); }); });
      }, wait: 2500 },
      { line: [5, 7, 8, 9], say: 'Resample: draw 8 values <b>with replacement</b>. 15 and 22 repeat; 6 and 12 are left out.', run: function (a) {
        bShowRow(a, 0, 200);
        a.later(900, function () {
          a.add('b-x2 b-x5', 'dim');
          a.add(ids([2, 3, 6, 7], 'b-r0c'), 'glow');
        });
        a.set('b-b', '1');
      }, wait: 3000 },
      { line: [10, 11], say: 'Compute the statistic on the resample, x̄* = <b>12.25</b>, and drop it into a histogram.', run: function (a) {
        a.rm('b-x2 b-x5', 'dim'); a.rm(ids([2, 3, 6, 7], 'b-r0c'), 'glow');
        bDrop(a, 0);
      }, wait: 2600 },
      { line: 11, say: 'Three more resamples give x̄* = 8.375, 10.125 and 7.75: each a different <b>what-if</b> sample.', run: function (a) {
        [1, 2, 3].forEach(function (r, k) {
          var t0 = k * 900;
          bShowRow(a, r, t0);
          a.later(t0 + 650, function () { bDrop(a, r); a.set('b-b', String(r + 1)); });
        });
      }, wait: 4200 },
      { line: [6, 10], say: 'Do it <b>B = 2000</b> times: the 2000 means form the bootstrap distribution of x̄.', run: function (a) {
        a.hide(ids(range(4), 'b-rl') + ' ' + ids(range(4), 'b-m'));
        range(4).forEach(function (r) { a.hide(ids(range(8), 'b-r' + r + 'c')); });
        a.show('b-B'); a.set('b-b', '2000');
        a.later(300, function () { range(14).forEach(function (i) { setD(a, 'b-h' + i, bBar(i, HC[i] * HK)); }); });
        a.later(900, function () { on(a, 'b-xm'); a.show('b-xml'); });
      }, wait: 3200 },
      { line: 13, say: 'Its spread is the <b>standard error</b>: std of the 2000 means ≈ <b>2.09</b> minutes.', run: function (a) {
        a.show('b-se'); a.set('b-sev', '2.09');
      }, wait: 2600 },
      { line: [14, 15], say: 'Cut off 2.5% in each tail: the <b>percentile 95% CI</b> is [6.25, 14.375].', run: function (a) {
        on(a, 'b-lo b-hi b-band'); a.show('b-lol b-hil');
        a.set('b-ci', '[6.25, 14.375]');
        a.later(600, function () { a.show('b-note'); });
      }, wait: 3200 },
      { say: 'One small sample, no distribution assumed: resampling shows how much x̄ would wobble.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Maximum Likelihood Estimation ======================= */
  var FL = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1];
  var MK = 7, MN = 10;
  var lik = function (p) { return Math.pow(p, MK) * Math.pow(1 - p, MN - MK); };
  var nll = function (p) { return -(MK * Math.log(p) + (MN - MK) * Math.log(1 - p)); };
  var LMAX = lik(0.7);
  var px = function (p) { return 60 + p * 400; };
  var LB = 210, NB = 350;
  var ly = function (p) { return LB - lik(p) / LMAX * 96; };
  var ny = function (p) { return NB - (nll(p) - 5.5) * 12.5; };
  var poly = function (p0, p1, fy) {
    var d = '', n = Math.round((p1 - p0) / 0.01);
    for (var k = 0; k <= n; k++) { var p = p0 + (p1 - p0) * k / n; d += (d ? ' L ' : 'M ') + f1(px(p)) + ' ' + f1(fy(p)); }
    return d;
  };
  var sci = function (v) {
    var e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
    return m.toFixed(2) + '×10<sup>' + num(e, 0) + '</sup>';
  };
  var mMark = function (a, p) {
    setD(a, 'm-mk', seg(px(p), 98, px(p), NB));
    place(a, 'm-dL', px(p), ly(p), 12);
    place(a, 'm-dN', px(p), ny(p), 12);
    a.move('m-pl', px(p) - 35, 82);
    a.text('m-pl', 'p = ' + p);
    a.set('m-p', String(p)); a.set('m-L', sci(lik(p))); a.set('m-lL', num(-nll(p), 2));
  };
  S.push({
    id: 'mle', title: 'Maximum Likelihood', pillar: 'Estimation', file: 'mle.py',
    tag: 'Pick the parameter that makes the observed data <b>most probable</b>; loss functions are its negative log.',
    code: [
      'import numpy as np',
      'from scipy import optimize',
      '',
      'flips = np.array([1,1,0,1,1,1,0,1,0,1])',
      'k, n = flips.sum(), len(flips)  # 7, 10',
      '',
      'def L(p):  # likelihood of the flips',
      '    return p**k * (1 - p)**(n - k)',
      '',
      'def nll(p):  # negative log-likelihood',
      '    return -(k*np.log(p)',
      '             + (n-k)*np.log(1-p))',
      '',
      'L(0.3)  # 7.50e-05  log L = -9.50',
      'L(0.5)  # 9.77e-04  log L = -6.93',
      'L(0.9)  # 4.78e-04  log L = -7.65',
      'L(0.7)  # 2.22e-03  log L = -6.11 max',
      '',
      '# d/dp log L = k/p - (n-k)/(1-p) = 0',
      'p_hat = k / n                  # 0.7',
      'optimize.minimize_scalar(',
      '    nll, bounds=(0.01, 0.99)).x  # 0.7',
      '',
      'nll(p_hat) / n  # 0.611 = mean BCE'
    ].join('\n'),
    html: svg(
      '<path class="xst-axis thin" d="M 50 ' + LB + ' L 470 ' + LB + '"/>' +
      '<path class="xst-axis" d="M 50 ' + NB + ' L 470 ' + NB + '"/>' +
      '<path class="xst-tickm" d="' + range(6).map(function (k) { var x = px(k / 5); return 'M ' + x + ' ' + NB + ' L ' + x + ' ' + (NB + 5) + ' M ' + x + ' ' + LB + ' L ' + x + ' ' + (LB + 4); }).join(' ') + '"/>' +
      pth('m-Lc', poly(0, 1, ly), 'xst-curve blue', ' pathLength="1"') +
      pth('m-Nc', poly(0.15, 0.98, ny), 'xst-curve purple', ' pathLength="1"') +
      pth('m-tan', seg(px(0.7) - 52, ly(0.7), px(0.7) + 52, ly(0.7)), 'xst-vline green xst-off') +
      pth('m-mk', seg(px(0.3), 98, px(0.3), NB), 'xst-mark amber xst-off')
    ) +
      range(6).map(function (k) { return I('m-tk' + k, px(k / 5) - 15, NB + 8, k === 5 ? '1' : k === 0 ? '0' : '0.' + 2 * k, { w: 30, cls: 'xst-tick' }); }).join('') +
      I('m-px', 476, NB - 9, 'p', { cls: 'xst-var' }) +
      FL.map(function (h, i) { return I('m-c' + i, 60 + i * 38, 48, h ? 'H' : 'T', { w: 30, h: 30, cls: 'xst-coin ' + (h ? 'green' : 'gray') + ' hidden' }); }).join('') +
      I('m-Ll', 64, 116, 'L(p) = p<sup>7</sup>(1 − p)<sup>3</sup>', { cls: 'xst-flab blue hidden' }) +
      I('m-Nl', 64, 320, '−log L(p)', { cls: 'xst-flab purple hidden' }) +
      dot('m-dL', px(0.3), ly(0.3), 12, 'amber hidden') +
      dot('m-dN', px(0.3), ny(0.3), 12, 'amber hidden') +
      I('m-pl', px(0.3) - 35, 82, 'p = 0.3', { w: 70, cls: 'xst-pill amber hidden' }) +
      I('m-hat', px(0.7) + 58, ly(0.7) - 8, 'p̂ = 7/10', { cls: 'xst-pill green hidden' }) +
      I('m-min', px(0.7) - 58, ny(0.7) - 36, 'minimum at 0.7', { w: 116, cls: 'xst-pill purple hidden' }) +
      I('m-card', 520, 56, '<div class="hd">coin flips ~ Bernoulli(p)</div>' +
        field('heads k / n', 'm-k', '7 / 10') + field('candidate p', 'm-p') + field('L(p)', 'm-L') +
        field('log L(p)', 'm-lL') + field('−log L / n', 'm-bce'), { w: 260, cls: 'card blue hidden' }) +
      I('m-note', 520, 284, '<b>−log L / n = cross-entropy.</b><br>Training a classifier on BCE <i>is</i> maximum likelihood.', { w: 260, cls: 'xst-note purple hidden' }) +
      moral(398, 'MLE: choose p to maximise L(p) ⇔ minimise −log L (your loss)'),
    steps: [
      { line: [3, 4], say: 'Ten coin flips: <b>7 heads, 3 tails</b>. Which bias p best explains them?', run: function (a) {
        a.show('m-card');
        range(10).forEach(function (i) { a.later(i * 90, function () { a.show('m-c' + i); }); });
      }, wait: 2500 },
      { line: [6, 7], say: 'The <b>likelihood</b> L(p) = p⁷(1 − p)³ is the probability of exactly these flips, as a function of p.', run: function (a) {
        a.draw('m-Lc'); a.show('m-Ll');
      }, wait: 2800 },
      { line: 13, say: 'Try p = 0.3: the data would be rare, L = 7.50×10⁻⁵ (log L = −9.50).', run: function (a) {
        on(a, 'm-mk'); a.show('m-dL m-pl'); mMark(a, 0.3);
      }, wait: 2600 },
      { line: 14, say: 'p = 0.5, a fair coin: L = 9.77×10⁻⁴ — about 13× more likely than p = 0.3.', run: function (a) {
        mMark(a, 0.5);
      }, wait: 2600 },
      { line: 15, say: 'p = 0.9 overshoots: three tails become unlikely, L drops to 4.78×10⁻⁴.', run: function (a) {
        mMark(a, 0.9);
      }, wait: 2600 },
      { line: [16, 18, 19], say: 'The peak: slope 0 where 7/p = 3/(1 − p), so <b>p̂ = 7/10 = 0.7</b> (L = 2.22×10⁻³).', run: function (a) {
        mMark(a, 0.7);
        a.later(700, function () { on(a, 'm-tan'); a.show('m-hat'); });
      }, wait: 3000 },
      { line: [9, 10, 11, 20, 21], say: 'Flip the sign of the log: <b>−log L</b> is a bowl with its minimum at the same p = 0.7.', run: function (a) {
        a.draw('m-Nc'); a.show('m-Nl');
        a.later(700, function () { a.show('m-dN m-min'); });
      }, wait: 3000 },
      { line: 23, say: '−log L / n = 6.11 / 10 = <b>0.611</b>: exactly the binary <b>cross-entropy</b> loss at p = 0.7.', run: function (a) {
        a.set('m-bce', '0.611');
        a.later(500, function () { a.show('m-note'); });
      }, wait: 3200 },
      { say: 'Minimising cross-entropy (or MSE, for Gaussian noise) is maximum likelihood in disguise.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
