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
    level: 'mid', id: 'linear-regression-stats', title: '回帰：その傾きは本物か？', pillar: 'モデリング', file: 'regression.py',
    tag: '直線を当てはめ、その傾きにどれだけ<b>確信</b>が持てるかを問います：R²、標準誤差、t 検定、信頼区間。',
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
      I('r-xl', 300, 364, '広告費（$k / 週）', { cls: 'st-tick' }) +
      I('r-yl', 74, 52, '売上（$k）', { cls: 'st-tick' }) +
      RX.map(function (x, i) { return dot('r-p' + i, rx(x), ry(RY[i]), 14, 'purple hidden'); }).join('') +
      dot('r-mp', rx(rMx), ry(rMy), 16, 'amber hidden') +
      I('r-mpl', rx(rMx) + 14, ry(rMy) + 8, '(x̄, ȳ) = (5.5, ' + num(rMy, 2) + ')', { cls: 'st-pill amber hidden' }) +
      I('r-fitl', rx(9.2) - 150, ry(rMy + rB * (9.2 - rMx)) - 44, 'ŷ = ' + num(rA, 2) + ' + ' + num(rB, 2) + 'x', { w: 140, cls: 'st-pill blue hidden' }) +
      I('r-h0l', rx(7.4), ry(rMy) + 10, 'H0: 傾き = 0', { cls: 'st-pill gray hidden' }) +
      I('r-cil', 352, 262, '傾き 0.68 … 1.35', { w: 124, cls: 'st-pill amber hidden' }) +
      I('r-note', 84, 72, '<b>読み方：</b>広告費 $1k 増えるごとに、売上は $0.68k – $1.35k 多くなる傾向があります（広告費 $1k – $10k の範囲で）。これは関連であり、因果の証明ではありません。',
        { w: 250, cls: 'st-note amber hidden' }) +
      I('r-card', 520, 50, '<div class="hd">linregress(spend, sales)</div>' +
        field('直線', 'r-ln') + field('残差の SS', 'r-ssr') + field('全体の SS', 'r-sst') + field('R²', 'r-r2') +
        field('SE（傾き）', 'r-se') + field('t = 傾き / SE', 'r-t') + field('p 値', 'r-pv') + field('傾きの 95% CI', 'r-ci'),
      { w: 250, cls: 'card blue dst-m-tight hidden' }) +
      moral('r-moral', 398, '標準誤差のない傾きは、答えの半分にすぎない'),
    steps: [
      { line: [3, 4, 5], say: '10 週間分のデータ：<b>広告費</b>と<b>売上</b>を 1 週 1 点で描きます。広告費が多いほど売上も多い、おおむねそう見えます。', run: function (a) {
        a = W(a);
        RX.forEach(function (_, i) { a.later(i * 90, function () { a.show('r-p' + i); }); });
      }, wait: 2300 },
      { line: [7, 8], say: '最小二乗法は、ずれの 2 乗が最小になる直線を選びます：傾き <b>' + num(rB, 2) + '</b>、切片 ' + num(rA, 2) + '。この直線は必ず (x̄, ȳ) を通ります。', run: function (a) {
        a = W(a);
        a.show('r-card r-mp r-mpl'); on(a, 'r-fit');
        a.later(500, function () { a.show('r-fitl'); a.set('r-ln', 'ŷ = ' + num(rA, 2) + ' + ' + num(rB, 2) + 'x'); });
      }, wait: 2900 },
      { line: [9, 10], say: '<b>残差</b>は、点から直線までの縦のずれです：上は青、下は赤。残差の合計は 0 になります。', run: function (a) {
        a = W(a);
        a.hide('r-mpl');
        RX.forEach(function (_, i) { a.later(i * 70, function () { on(a, 'r-res' + i); }); });
      }, wait: 2600 },
      { line: [11, 12, 13], say: '残差の 2 乗和は ' + num(rSSres, 2) + ' で、全体の 2 乗和は ' + num(rSStot, 2) + '。よって <b>R² = ' + num(rR2, 2) + '</b>：この直線で、売上の上下変動の 86% を説明できます。', run: function (a) {
        a = W(a);
        a.set('r-ssr', num(rSSres, 2));
        a.later(400, function () { a.set('r-sst', num(rSStot, 2)); });
        a.later(900, function () { a.set('r-r2', num(rR2, 2)); });
      }, wait: 3200 },
      { line: [15, 16], say: '別の 10 週間なら、傾きは少し違う値になります。その<b>標準誤差</b>は √(13.92 / 8 / 82.5) = <b>' + num(rSE, 3) + '</b>、自由度は n − 2 = 8 です。', run: function (a) {
        a = W(a);
        a.set('r-se', num(rSE, 3));
      }, wait: 3000 },
      { line: [17, 18], say: '<b>H0: 傾き = 0</b>（水平な直線、つまり関連なし）を検定します。t = 1.02 / 0.145 = <b>' + num(rT, 2) + '</b>、p = ' + rPs + '：水平な直線である可能性はきわめて低いです。', run: function (a) {
        a = W(a);
        off(a, ids(range(rN), 'r-res'));
        on(a, 'r-h0'); a.show('r-h0l');
        a.set('r-t', num(rT, 2));
        a.later(600, function () { a.set('r-pv', rPs); });
      }, wait: 3000 },
      { line: [19, 20, 21], say: '95% 信頼区間 = 傾き ± 2.306 × SE = <b>[' + num(rLo, 2) + ', ' + num(rHi, 2) + ']</b>。琥珀色の扇形の中の直線は、どれもデータにそれなりによく当てはまります。', run: function (a) {
        a = W(a);
        off(a, 'r-h0'); a.hide('r-h0l r-fitl');
        on(a, 'r-lo r-hi');
        setD(a, 'r-lo', rLine(rLo, RX0, RX1)); setD(a, 'r-hi', rLine(rHi, RX0, RX1));
        a.later(600, function () { on(a, 'r-wedge'); a.show('r-cil'); a.set('r-ci', '[' + num(rLo, 2) + ', ' + num(rHi, 2) + ']'); });
      }, wait: 3000 },
      { line: [20, 21], say: '平易な言葉で、しかもデータの範囲内に限って述べましょう。この直線は広告費 $30k のときについては何も語りません。', run: function (a) {
        a = W(a);
        a.show('r-note');
      }, wait: 3200 },
      { say: '傾きは区間と<b>一緒に</b>報告します：「1.02（95% CI 0.68 ～ 1.35）」。', run: function (a) {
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
  var cColName = ['コーヒー', '紅茶', 'ジュース'], cRowName = ['午前', '午後'];
  var cCell = function (i, j) {
    return '<div class="dst-m-cell" id="' + P + 'c-k' + i + j + '"><b class="dst-m-o">' + CO[i][j] + '</b>' +
      '<span class="dst-m-e dst-m-off" id="' + P + 'c-e' + i + j + '">E = ' + cE[i][j] + '</span>' +
      '<span class="dst-m-x dst-m-off" id="' + P + 'c-x' + i + j + '">' + num(cPart[i][j], 2) + '</span></div>';
  };
  var cTot = function (id, v) { return '<div class="dst-m-tot dst-m-off" id="' + P + id + '">' + v + '</div>'; };
  var cTable = '<div class="dst-m-tbl">' +
    '<div class="dst-m-th"></div>' + cColName.map(function (n) { return '<div class="dst-m-th">' + n + '</div>'; }).join('') +
    '<div class="dst-m-th">合計</div>' +
    cRowName.map(function (n, i) {
      return '<div class="dst-m-rh">' + n + '</div>' + [0, 1, 2].map(function (j) { return cCell(i, j); }).join('') + cTot('c-rt' + i, cRow[i]);
    }).join('') +
    '<div class="dst-m-rh">合計</div>' + cCol.map(function (v, j) { return cTot('c-ct' + j, v); }).join('') + cTot('c-n', cN) +
    '</div>';
  var cCells = [];
  [0, 1].forEach(function (i) { [0, 1, 2].forEach(function (j) { cCells.push(String(i) + j); }); });
  S.push({
    level: 'mid', id: 'chi-square', title: 'カイ二乗検定', pillar: '推論', file: 'chi2.py',
    tag: '2 つの<b>カテゴリ</b>に関連はあるか？ 観測された度数を、独立だった場合に<b>期待される</b>度数と比べます。',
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
      I('c-xl', 380, CB + 24, '独立なら χ²（df = 2）', { cls: 'st-tick hidden' }) +
      I('c-cll', cx(cCrit) - 150, 288, 'α = 0.05 → ' + num(cCrit, 2), { w: 140, cls: 'st-pill amber hidden' }) +
      I('c-oll', cx(cChi) + 8, CB - 98, 'χ² = ' + num(cChi, 2), { cls: 'st-pill red hidden' }) +
      I('c-pl', cx(8.4), CB - 50, 'p = ' + num(cP, 3), { cls: 'st-pill red hidden' }) +
      I('c-card', 520, 50, '<div class="hd">カイ二乗検定</div>' +
        field('n  注文数', 'c-nv') + field('χ² = Σ (O − E)² / E', 'c-chi') + field('df = (2 − 1)(3 − 1)', 'c-df') +
        field('臨界値（α = 0.05）', 'c-crit') + field('p 値', 'c-p') + field('判定', 'c-d'),
      { w: 250, cls: 'card purple hidden' }) +
      I('c-note', 520, 298, '<b>差はどこに？</b> 午後の紅茶（32 対 25）と午前のコーヒー（42 対 35）です。ジュースは完全に一致しています。',
        { w: 250, cls: 'st-note amber hidden' }) +
      moral('c-moral', 398, 'χ² はカテゴリ間の関連を見つける。原因も、どのセルかも教えない'),
    steps: [
      { line: [3, 4, 5, 6], say: 'あるカフェが <b>160 件の注文</b>を記録します：何を買ったか（コーヒー、紅茶、ジュース）と、いつか（午前、午後）。', run: function (a) {
        a = W(a);
        a.show('c-tbl'); a.flash('c-tbl');
      }, wait: 2500 },
      { line: [7, 8, 9], say: '行と列を合計します：午前・午後それぞれ 80 件、コーヒー 70、紅茶 50、ジュース 40。', run: function (a) {
        a = W(a);
        a.show('c-card'); a.set('c-nv', String(cN));
        a.rm('c-rt0 c-rt1', 'dst-m-off');
        a.later(500, function () { a.rm('c-ct0 c-ct1 c-ct2 c-n', 'dst-m-off'); });
      }, wait: 2600 },
      { line: [10, 11], say: '時間帯と飲み物が<b>独立</b>なら、各セルの度数は 行合計 × 列合計 / n になるはずです。午前のコーヒー：80 × 70 / 160 = <b>35</b>。', run: function (a) {
        a = W(a);
        a.rm(ids(cCells, 'c-e'), 'dst-m-off');
      }, wait: 3000 },
      { line: [12, 13], say: '各セルを採点します：(O − E)² / E。午前のコーヒー：(42 − 35)² / 35 = <b>1.40</b>。ジュースは 0 で、完全に一致しています。', run: function (a) {
        a = W(a);
        a.rm(ids(cCells, 'c-x'), 'dst-m-off');
        cCells.forEach(function (k) {
          var p = cPart[+k.charAt(0)][+k.charAt(1)];
          tone(a, 'c-k' + k, p > 1.5 ? 'red' : p > 0 ? 'amber' : 'green');
        });
      }, wait: 3000 },
      { line: 14, say: '6 つのスコアを足します：1.40 + 1.96 + 0 + 1.40 + 1.96 + 0 = <b>χ² = ' + num(cChi, 2) + '</b>。', run: function (a) {
        a = W(a);
        a.set('c-chi', num(cChi, 2));
      }, wait: 2600 },
      { line: 15, say: '関連がなければ、χ² はこの<b>カイ二乗分布の曲線</b>に従います。自由度は df = (2 − 1)(3 − 1) = <b>2</b> です。', run: function (a) {
        a = W(a);
        on(a, 'c-ax c-cv'); a.show(ids(range(7), 'c-tk') + ' c-xl'); a.set('c-df', String(cDf));
      }, wait: 2700 },
      { line: 16, say: 'この曲線のうち <b>' + num(cCrit, 2) + '</b> より右にあるのは 5% だけです。これが α = 0.05 の臨界値です。', run: function (a) {
        a = W(a);
        on(a, 'c-cl c-sa'); a.show('c-cll'); a.set('c-crit', num(cCrit, 2));
      }, wait: 2600 },
      { line: [17, 19, 20, 21], say: '今回の χ² = 6.72 はそれを超えています：<b>p = ' + num(cP, 3) + '</b>。独立性を棄却します。選ばれる飲み物は時間帯によって変わります。', run: function (a) {
        a = W(a);
        on(a, 'c-ol c-sp'); a.show('c-oll c-pl'); a.set('c-p', num(cP, 3));
        a.later(700, function () { a.set('c-d', 'H0 を棄却'); a.add('c-d', 'st-ok'); tone(a, 'c-card', 'green'); });
      }, wait: 3200 },
      { line: [12, 13], say: '検定でわかるのは関連が<b>ある</b>ことです。<b>どこに</b>あるかはセルのスコアが示します：午後は紅茶、午前はコーヒー。', run: function (a) {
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
    a.text('p-crl', '臨界 ±' + num(pCrit(n), 2));
  };
  S.push({
    level: 'mid', id: 'power-sample-size', title: '検出力と標本サイズ', pillar: '実験計画', file: 'power.py',
    tag: '<b>検出力</b>とは、検定が本当の効果を見つけられる確率です。ユーザーが少なすぎると、本当の効果があっても「何もない」ように見えがちです。',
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
      I('p-xl', 250, PB + 26, '平均利用時間（分）の差（新 − 旧）', { cls: 'st-tick' }) +
      I('p-h0l', px(0) - 56, pPeak(20) - 40, 'H0: 効果なし', { w: 112, cls: 'st-pill gray hidden' }) +
      I('p-h1l', px(PDEL) + 12, pPeak(20) - 14, 'H1: 真の効果 +5', { w: 104, cls: 'st-pill blue hidden' }) +
      I('p-crl', px(pCrit(20)) - 46, 36, '臨界 ±6.20', { w: 92, cls: 'st-pill red hidden' }) +
      I('p-card', 520, 50, '<div class="hd">2 群 · σ = 10 · Δ = 5</div>' +
        field('1 群の n', 'p-n') + field('SE = σ·√(2/n)', 'p-se') + field('|差| &gt; なら棄却', 'p-cv') +
        field('<span class="st-key red"></span>α  誤警報', 'p-a') + field('<span class="st-key amber"></span>β  見逃し', 'p-b') +
        field('<span class="st-key green"></span>検出力  1 − β', 'p-pv'),
      { w: 250, cls: 'card blue dst-m-tight hidden' }) +
      I('p-plan', 520, 50, '<div class="hd">1 群あたりの n · 検出力 80%</div>' +
        field('z(α) + z(検出力)', 'p-z', '1.96 + 0.84') + field('2·(2.80)² / 0.5²', 'p-nf', num(pNeed(0.5), 1) + ' → 63') +
        '<div class="dst-m-sub">効果量 d = Δ / σ</div>' +
        '<div class="dst-m-rows">' +
        '<div class="field hidden" id="' + P + 'p-d8"><i>d = 0.8  大</i><b>' + Math.ceil(pNeed(0.8)) + '</b></div>' +
        '<div class="field hidden" id="' + P + 'p-d5"><i>d = 0.5  中</i><b>' + Math.ceil(pNeed(0.5)) + '</b></div>' +
        '<div class="field hidden" id="' + P + 'p-d2"><i>d = 0.2  小</i><b>' + Math.ceil(pNeed(0.2)) + '</b></div></div>',
      { w: 250, cls: 'card green dst-m-tight hidden' }) +
      moral('p-moral', 398, '見つける価値のある最小の効果を決め、次に標本サイズを決める。検定の前に'),
    steps: [
      { line: [3, 4, 5, 8, 9], say: '<b>1 群 20 人</b>で検定を計画します。変更に効果がなければ（H0）、平均の差は 0 のまわりで揺れ、その SE は <b>' + num(pSE(20), 2) + '</b>。', run: function (a) {
        a = W(a);
        on(a, 'p-h0'); a.show('p-h0l p-card');
        a.set('p-n', '20'); a.set('p-se', num(pSE(20), 2));
      }, wait: 3000 },
      { line: [6, 10], say: 'α = 0.05 では、<b>±' + num(pCrit(20), 2) + '</b> を超えたら有意とします。赤い裾が 5% の誤警報です。', run: function (a) {
        a = W(a);
        on(a, 'p-cr p-cl p-ar p-al'); a.show('p-crl');
        a.set('p-cv', num(pCrit(20), 2)); a.set('p-a', '5%');
      }, wait: 2900 },
      { line: 4, say: 'では、変更で本当に <b>5 分</b>増えるとします。観測される差は、5 を中心とする青い <b>H1</b> の曲線に従います。', run: function (a) {
        a = W(a);
        on(a, 'p-h1'); a.show('p-h1l');
      }, wait: 2800 },
      { line: [11, 13], say: '線を越えるのは緑の部分だけです：<b>検出力 = ' + pPct(pPow(20)) + '</b>。これが、この研究で本当の効果を検出できる確率です。', run: function (a) {
        a = W(a);
        on(a, 'p-pw'); a.set('p-pv', pPct(pPow(20)));
      }, wait: 2900 },
      { line: 13, say: '琥珀色の部分は <b>β = ' + pPct(1 - pPow(20)) + '</b> です：本当に +5 の効果があっても、たいていは「有意でない」という結果になります。', run: function (a) {
        a = W(a);
        on(a, 'p-bt'); a.set('p-b', pPct(1 - pPow(20)));
      }, wait: 2900 },
      { line: 14, say: '<b>1 群 64 人</b>にすると、両方の曲線が細くなり（SE ' + num(pSE(64), 2) + '）、臨界線は ' + num(pCrit(64), 2) + 'まで内側に移って、検出力は <b>' + pPct(pPow(64)) + '</b>。', run: function (a) {
        a = W(a);
        pShapes(a, 1); pFill(a, 1);
      }, wait: 3200 },
      { line: [16, 17, 18, 19], say: '逆向きに計画します：検出力 80% なら n = 2(1.96 + 0.84)² / 0.5² = 62.8 → <b>1 群 63 人</b>。', run: function (a) {
        a = W(a);
        a.hide('p-card'); a.show('p-plan');
      }, wait: 3000 },
      { line: [17, 20], say: '効果が半分になると、必要なユーザーは 4 倍になります：d = 0.2 なら 1 群 <b>' + Math.ceil(pNeed(0.2)) + '</b> 人必要です。', run: function (a) {
        a = W(a);
        a.show('p-d8');
        a.later(400, function () { a.show('p-d5'); });
        a.later(800, function () { a.show('p-d2'); a.add('p-d2', 'glow'); });
      }, wait: 3200 },
      { say: '検出力不足の検定で出た「差なし」という結果には、ほとんど意味がありません。そもそも公平なチャンスがなかったのです。', run: function (a) {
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
    level: 'mid', id: 'anova', title: '一元配置分散分析', pillar: '推論', file: 'anova.py',
    tag: '<b>3 つ以上</b>の群の平均を一度に比べます：群<b>間</b>のばらつきは、群<b>内</b>のノイズより大きいか？',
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
      I('f-yl', 72, 30, 'チェックアウト時間（秒）', { cls: 'st-tick' }) +
      gName.map(function (n, k) { return I('f-gn' + k, GX[k] - 40, fy(48) + 8, 'デザイン ' + n, { w: 80, cls: 'st-tick' }); }).join('') +
      fDots.map(function (key) {
        var k = +key.charAt(0), i = +key.slice(2);
        return dot('f-d' + key.replace('-', ''), GX[k] + fdx(i), fy(FG[k][i]), 13, ['blue', 'purple', 'green'][k] + ' hidden');
      }).join('') +
      FG.map(function (_, k) {
        var g = fGap(k);
        return I('f-bl' + k, GX[k] + 64, (fy(fG) + fy(fM[k])) / 2 - 10, (g > 0 ? '+' : '') + num(g, 0), { cls: 'st-pill amber hidden' });
      }).join('') +
      I('f-card', 520, 46, '<div class="hd">一元配置分散分析</div>' +
        field('群の平均', 'f-ms') + field('群間 SS', 'f-ssb') + field('群内 SS', 'f-ssw') +
        field('MS = SS / df', 'f-mss') + field('F = MSb / MSw', 'f-F') + field('p 値', 'f-p'),
      { w: 250, cls: 'card purple dst-m-tight hidden' }) +
      I('f-tk', 520, 46, '<div class="hd">Tukey HSD · ペア比較</div>' +
        field('A − B = 7 s', 'f-t1', 'p = 0.0008') + field('C − B = 5 s', 'f-t2', 'p = 0.011') + field('A − C = 2 s', 'f-t3', 'p = 0.40'),
      { w: 250, cls: 'card green dst-m-tight hidden' }) +
      I('f-fl', 530, 282, '全平均が等しい場合の F(2, 15)', { cls: 'st-tick hidden' }) +
      [0, 5, 10].map(function (v) { return I('f-fx' + v, fx(v) - 10, FB + 5, String(v), { w: 20, cls: 'st-tick hidden' }); }).join('') +
      I('f-fcp', fx(fCrit) + 4, FB - 40, 'α → ' + num(fCrit, 2), { cls: 'st-pill amber hidden' }) +
      I('f-fop', fx(fF) - 60, FB - 64, 'F = ' + num(fF, 1), { w: 70, cls: 'st-pill red hidden' }) +
      moral('f-moral', 398, '分散分析：「すべての平均は等しいか？」を 1 回で検定し、どれが違うかは事後検定で'),
    steps: [
      { line: [3, 4, 5, 6], say: '3 種類のチェックアウトデザイン、<b>各 6 人</b>。チェックアウトを終えるまでの時間（秒）です。', run: function (a) {
        a = W(a);
        fDots.forEach(function (key, j) { a.later(j * 50, function () { a.show('f-d' + key.replace('-', '')); }); });
      }, wait: 2400 },
      { line: [7, 8, 10], say: '群の平均は <b>61、54、59</b> 秒、18 人全体の総平均は <b>58</b> です。', run: function (a) {
        a = W(a);
        on(a, 'f-m0 f-m1 f-m2'); a.show('f-card'); a.set('f-ms', '61 · 54 · 59');
        a.later(500, function () { on(a, 'f-gm'); a.show('f-gml'); });
      }, wait: 2700 },
      { line: 11, say: '<b>群間</b>：各群の平均が 58 からどれだけ離れているか（+3、−4、+1）。2 乗して 6 人分を掛けます：6 × (9 + 16 + 1) = <b>156</b>。', run: function (a) {
        a = W(a);
        on(a, 'f-b0 f-b1 f-b2'); a.show('f-bl0 f-bl1 f-bl2');
        a.later(600, function () { a.set('f-ssb', String(fSSB)); });
      }, wait: 3000 },
      { line: 12, say: '<b>群内</b>：各ユーザーを自分の群の平均と比べます。これがノイズです。2 乗して足すと <b>100</b>。', run: function (a) {
        a = W(a);
        fDots.forEach(function (key) { on(a, 'f-w' + key.replace('-', '')); });
        a.later(600, function () { a.set('f-ssw', String(fSSW)); });
      }, wait: 3000 },
      { line: [13, 14], say: 'それぞれを自由度あたりの平均にします：156 / 2 = <b>78</b>、100 / 15 = <b>6.67</b>。', run: function (a) {
        a = W(a);
        a.set('f-mss', '78 · ' + num(fMSW, 2));
      }, wait: 2700 },
      { line: 15, say: '<b>F = 78 / 6.67 = ' + num(fF, 1) + '</b>。平均の差は、ノイズだけで生じる大きさの約 12 倍です。', run: function (a) {
        a = W(a);
        a.set('f-F', num(fF, 1));
      }, wait: 2700 },
      { line: 16, say: 'どのデザインも同じなら、F は F(2, 15) に従い、その 95% が収まる上限は ' + num(fCrit, 2) + 'です。今回の値ははるか外側です：<b>p = ' + num(fP, 4) + '</b>。', run: function (a) {
        a = W(a);
        on(a, 'f-fax f-fc f-fcl f-fa'); a.show('f-fl f-fx0 f-fx5 f-fx10 f-fcp');
        a.later(600, function () { on(a, 'f-fo'); a.show('f-fop'); a.set('f-p', num(fP, 4)); });
      }, wait: 3200 },
      { line: [18, 19, 20], say: '分散分析がわかるのは「すべてが等しいわけではない」ことだけです。<b>Tukey</b> 検定でペアを比べると、B は A とも C とも異なり、A 対 C（2 秒）はノイズかもしれません。', run: function (a) {
        a = W(a);
        a.hide('f-card'); a.show('f-tk');
        a.add('f-t1 f-t2', 'st-ok');
        tone(a, 'f-m1', 'red'); tone(a, 'f-m0 f-m2', 'green');
      }, wait: 3400 },
      { say: 'なぜ t 検定を 3 回しないのか？ 検定ごとに 5% の誤警報リスクが加わるからです。分散分析は、まず 1 つの問いだけを立てます。', run: function (a) {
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
        ['最小二乗法', '傾き <code>b = Sxy / Sxx</code>、切片 <code>a = ȳ − b·x̄</code>。直線は必ず (x̄, ȳ) を通る'],
        ['R²', '<code>1 − SS_res / SS_tot</code>：y の変動のうち直線で説明できる割合。説明変数が 1 つなら r² に等しい'],
        ['傾きの SE', '<code>√(SS_res / (n − 2) / Sxx)</code>：ノイズが少ないほど、データが多いほど、x の広がりが大きいほど小さくなる'],
        ['検定と区間', '<code>t = b / SE</code>（自由度 n − 2）。95% CI は <code>b ± t*·SE</code>'],
        ['前提', '直線的な関係、誤差の独立性、ほぼ一定のばらつき、（n が小さいときは）残差がほぼ正規分布であること']
      ],
      pitfalls: [
        'R² が高いことを因果の証明と読むこと。広告費は、もともと売れる週（休暇シーズンなど）に増えているのかもしれません。',
        '観測した x の範囲から大きく外れて外挿すること。この直線が確かめられたのは 1 から 10 の間だけです。',
        '残差プロットを見ないこと。残差に曲線や漏斗の形があれば、p 値の前提が崩れます。',
        'ごく小さいのに「有意」な傾きを重要とみなすこと。傾きの大きさとその区間を見ましょう。'
      ],
      uses: [
        '価格やマーケティング費に売上がどう反応するかを、正直な幅とともに推定する。',
        'センサーの読み取り値を実験室での測定値に合わせて校正する。',
        '行動する前に、時間に沿った傾向（例：リリースごとの応答時間）を確かめる。'
      ],
      interview: [
        { q: '傾きの t 検定が自由度 n − 2 を使うのはなぜですか？', a: 'データから 2 つのパラメータ（切片と傾き）を推定するため、残差の自由な値は n − 2 個しかありません。残差の分散は SS_res / (n − 2) です。' },
        { q: '傾きの 95% CI が [0.68, 1.35] であることから何がわかりますか？', a: 'その範囲の値はデータと矛盾しません。0 が範囲外なので、傾きは 5% 水準で有意です。さらに区間は効果の妥当な大きさも示しますが、これは p 値だけではわかりません。' },
        { q: '傾きの推定をより精密にするにはどうすればよいですか？', a: '点を増やす、y のノイズを減らす、x の値をより広く散らす。この 3 つはどれも標準誤差 √(σ² / Sxx) を小さくします。' }
      ]
    },

    'chi-square': {
      facts: [
        ['期待度数', '<code>E = row total × column total / n</code>：独立性から予測される各セルの度数'],
        ['統計量', '<code>χ² = Σ (O − E)² / E</code>（全セルについて）'],
        ['自由度', '<code>(rows − 1) × (columns − 1)</code>。2 × 3 の表なら 2'],
        ['臨界値', 'α = 0.05 での臨界値：df 1 で 3.84、df 2 で 5.99、df 3 で 7.81'],
        ['経験則', 'どの期待度数もおよそ 5 以上が必要。そうでなければカテゴリをまとめるか、フィッシャーの正確検定を使う']
      ],
      pitfalls: [
        '割合や平均に対して実行すること。この検定には生の<b>度数</b>が必要です。',
        '同じ人を 2 回以上数えること。各観測はちょうど 1 つのセルに入る必要があります。',
        '「有意」で止まること。差がどこにあるかは、セルごとの寄与や残差を見て確かめます。',
        'n が非常に大きいと、小さく重要でない差でも有意になります。クラメールの V などの効果量を報告しましょう。'
      ],
      uses: [
        'デバイスの種類（モバイル / デスクトップ）は、顧客が買うプランと関係があるか？',
        'アンケート分析：満足度は地域や年齢層と関連しているか？',
        '適合度：観測度数は、公正なサイコロのような想定される比率と一致するか？'
      ],
      interview: [
        { q: 'カイ二乗独立性検定の帰無仮説は何ですか？', a: '2 つのカテゴリ変数が独立であることです。一方の分布は他方のどの水準でも同じなので、各セルの度数は 行合計 × 列合計 / n に近くなるはずです。' },
        { q: '<code>chi2_contingency</code> の p 値が手計算と異なることがあるのはなぜですか？', a: '2 × 2 の表では、デフォルトで Yates の連続性補正がかかり、χ² が小さくなります。素の式と合わせるには <code>correction=False</code> を渡します。' }
      ]
    },

    'power-sample-size': {
      facts: [
        ['検出力', '<code>1 − β</code>：計画した大きさの本当の効果があるときに H0 を棄却できる確率。目標は通常 80%'],
        ['互いに結びついた 4 つの数', '効果量、標本サイズ、α、検出力：どれか 3 つを決めれば残り 1 つが決まる'],
        ['2 群の公式', '<code>n per group ≈ 2 (z₁₋α/₂ + z₁₋β)² / d²</code>、<code>d = Δ / σ</code>'],
        ['効果量', 'Cohen の d：およそ 0.2 で小、0.5 で中、0.8 で大'],
        ['スケーリング', 'n は 1 / d² に比例して増える。効果が半分なら 4 倍のユーザーが必要']
      ],
      pitfalls: [
        'ビジネス上意味のある最小の効果ではなく、見たい効果から Δ を選ぶこと。',
        '検定後に、観測された効果から「観測検出力」を計算すること。p 値以上の情報は何も加わりません。',
        '有意に見えた時点で検定を早期に止めること（のぞき見）。実際の誤警報率は α を大きく上回ります。',
        'σ が推測値であることを忘れること。過去の期間のデータを使い、n は切り上げましょう。'
      ],
      uses: [
        'ローンチ前に、A/B テストをどれだけの期間実施すべきかを決める。',
        '臨床試験やユーザー調査の規模を、問いに答えられるように決める。',
        '15 人のユーザーによる試験運用が「何も見つけられなかった」理由を説明する。'
      ],
      interview: [
        { q: 'α と β の違いは何ですか？', a: 'α は誤警報（H0 が真なのに棄却する）の確率です。β は見逃し（本当の効果があるのに H0 を棄却しない）の確率です。検出力は 1 − β です。' },
        { q: '検定で有意な差が見つかりませんでした。変更には効果がないと言えますか？', a: 'いいえ。検出力を確認しましょう。低ければ、本当の効果を簡単に見逃していた可能性があります。差の信頼区間を報告し、それが狭くて 0 に近ければ、効果があったとしても小さいと言えます。' },
        { q: '効果が半分の大きさなら、何人のユーザーが必要ですか？', a: '約 4 倍です。n は 1 / d² に比例するからです。' }
      ]
    },

    'anova': {
      facts: [
        ['平方和', '<code>SS_total = SS_between + SS_within</code>'],
        ['平均平方', '<code>MS_b = SS_b / (k − 1)</code>, <code>MS_w = SS_w / (N − k)</code>'],
        ['F 統計量', '<code>F = MS_b / MS_w</code>。H0（全平均が等しい）が真なら 1 に近い'],
        ['事後検定', 'F が有意になった後、Tukey HSD で全体の誤り率を α に保ちながらすべてのペアを比べる'],
        ['前提', '観測の独立性、各群がほぼ正規分布、分散が同程度（そうでなければ Welch の分散分析か Kruskal–Wallis 検定を使う）']
      ],
      pitfalls: [
        '代わりに t 検定を何度も行うこと。3 群でそれぞれ α = 0.05 なら、少なくとも 1 回誤警報が出る確率は約 14% です。',
        '有意な F を「どの群も互いに異なる」と読むこと。わかるのは、少なくとも 1 つの平均が異なることだけです。',
        '群のサイズが不均等なのに、分散の大きな違いを無視すること。その場合は Welch の分散分析のほうが安全です。',
        '同じユーザーがすべてのデザインを試すのに一元配置分散分析を使うこと。それには反復測定のモデルが必要です。'
      ],
      uses: [
        '3 つ以上のページデザイン、料金プラン、広告クリエイティブを比べる。',
        '平均配送時間が倉庫ごとに違うかを確かめる。',
        '製造：複数の機械が同じ平均サイズの部品を作っているか？'
      ],
      interview: [
        { q: '平均を比べるのに、なぜ<i>分散</i>分析と呼ぶのですか？', a: '全体の変動を群間の部分と群内の部分に分けるからです。群の平均が異なれば、群間の分散が群内の分散に比べて大きくなります。その比を測るのが F です。' },
        { q: '2 群のとき、分散分析と t 検定はどんな関係ですか？', a: '同じ検定です。F はプールした 2 標本 t 検定の t² に等しく、p 値も一致します。' }
      ]
    }
  });
})();
