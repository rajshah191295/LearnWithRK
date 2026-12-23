/* Data Science track — INTERMEDIATE lessons: A/B test analysis, time series basics,
 * customer segmentation (k-means) and scikit-learn pipelines.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below, with a check that throws
 * if it drifts. Every step sets its end state explicitly, so a fast-forward (a.instant)
 * lands on the same picture as live playback.
 * Every class and element id is prefixed `ddsc-m-` (see intermediate.css); the shared
 * table/chart classes `ds2-` come from track.css so the level looks like the same course. */
(function () {
  'use strict';
  var PX = 'ddsc-m-';
  var I = function (id, x, y, html, o) { return LL.item(PX + id, x, y, html, o); };
  var P = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (k) { return PX + k; }).join(' '); };
  /* the step API with every id prefixed */
  var wrap = function (a) {
    var w = {};
    ['show', 'hide', 'draw'].forEach(function (f) { w[f] = function (s) { a[f](P(s)); }; });
    ['add', 'rm', 'flash'].forEach(function (f) { w[f] = function (s, c) { a[f](P(s), c); }; });
    w.css = function (s, p, v) { a.css(P(s), p, v); };
    w.move = function (s, x, y) { a.move(P(s), x, y); };
    w.text = function (s, h) { a.text(P(s), h); };
    w.set = function (s, h) { a.set(P(s), h); };
    w.later = function (ms, fn) { a.later(ms, fn); };
    return w;
  };
  var step = function (line, say, fn, wait) {
    var s = { say: say, run: function (a) { fn(wrap(a)); }, wait: wait };
    if (line !== null) s.line = line;
    return s;
  };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, s, t) { a.rm(s, TONES); if (t) a.add(s, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var keys = function (p, list) { return list.map(function (k) { return p + k; }).join(' '); };
  var sum = function (l) { return l.reduce(function (t, v) { return t + v; }, 0); };
  var mean = function (l) { return sum(l) / l.length; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var neg = function (s) { return String(s).replace('-', '−'); };
  var fx = function (v, d) { var s = v.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return neg(s); };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var ida = function (k) { return ' id="' + PX + k + '"'; };
  /* a child element positioned inside a container item (own coordinate system) */
  var ch = function (id, x, y, html, cls, st) {
    return '<div' + (id ? ida(id) : '') + ' class="item ' + (cls || '') + '" style="left:' + x + 'px;top:' + y + 'px;' + (st || '') + '">' + (html || '') + '</div>';
  };
  var lsvg = function (w, h, inner) { return '<svg class="ds2-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>'; };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };
  var line = function (id, d, cls) { return LL.wire(PX + id, d, { cls: cls, marker: 'none' }); };
  var tick = function (x, y, txt, w) { w = w || 40; return ch('', x - w / 2, y, String(txt), 'ds2-tick', 'width:' + w + 'px;'); };
  var dot = function (id, x, y, s, cls) { return ch(id, x - s / 2, y - s / 2, '', 'ds2-dot ' + cls, 'width:' + s + 'px;height:' + s + 'px;'); };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a table drawn with the track's ds2-t look. ids: <id>-h<j>, <id>-r<k>, <id>-r<k>-c<j> */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = 4, h = '<div class="tn">' + name + '</div>';
    cols.forEach(function (c) { w += c[1]; });
    h += '<div class="tr th">' + cols.map(function (c, j) {
      return '<span class="td"' + ida(id + '-h' + j) + ' style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      h += '<div class="tr"' + ida(id + '-r' + k) + '>' + r.map(function (v, j) {
        return '<span class="td ' + (o.cc ? o.cc(k, j) : '') + '"' + ida(id + '-r' + k + '-c' + j) + ' style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'ds2-t ' + (o.cls || '') });
  };
  var field = function (id, label, val, cls) {
    return '<div class="field ddsc-m-fl ' + (cls || '') + '"' + ida(id) + '><i>' + label + '</i><b' + ida(id + '-v') + '>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. A/B Test Analysis ======================= */
  var AB = { nA: 2000, cA: 200, nB: 2000, cB: 240 };
  /* standard normal: erfc by Abramowitz–Stegun 7.1.26 (error < 1.5e-7) */
  var erfc = function (x) {
    var t = 1 / (1 + 0.3275911 * x);
    return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
  };
  AB.pA = AB.cA / AB.nA; AB.pB = AB.cB / AB.nB; AB.lift = AB.pB - AB.pA;
  AB.pool = (AB.cA + AB.cB) / (AB.nA + AB.nB);
  AB.se = Math.sqrt(AB.pool * (1 - AB.pool) * (1 / AB.nA + 1 / AB.nB));
  AB.z = AB.lift / AB.se;
  AB.p = erfc(Math.abs(AB.z) / Math.SQRT2);           /* two-sided = 2 · (1 − Φ(|z|)) */
  AB.seU = Math.sqrt(AB.pA * (1 - AB.pA) / AB.nA + AB.pB * (1 - AB.pB) / AB.nB);
  AB.lo = AB.lift - 1.959964 * AB.seU; AB.hi = AB.lift + 1.959964 * AB.seU;
  AB.need = Math.ceil(Math.pow(1.959964 + 0.841621, 2) * (AB.pA * (1 - AB.pA) + AB.pB * (1 - AB.pB)) / (AB.lift * AB.lift));
  var pts = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d); };
  if (pts(AB.pool) !== '11.0' || pts(AB.se, 2) !== '0.99' || AB.z.toFixed(2) !== '2.02' || AB.p.toFixed(3) !== '0.043' ||
    pts(AB.lo, 2) !== '0.06' || pts(AB.hi, 2) !== '3.94' || AB.need !== 3839) throw new Error('ab-test: data');

  /* bar chart (container 360 x 176): rate 0..14% -> 120 px, base y 146 */
  var abH = function (p) { return p / 0.14 * 120; };
  var abBar = function (k, p, t) {
    var h = abH(p), x = [90, 230][k];
    return ch('ab-bar' + k, x - 36, 146 - h, '<span>' + pts(p) + '%</span>', 'ds2-bar ' + t, 'width:72px;height:' + h + 'px;') + tick(x, 152, ['A', 'B'][k], 30);
  };
  /* CI number line (container 360 x 176): −1 .. 5 points -> x 30 .. 330 */
  var ciX = function (v) { return 30 + (100 * v + 1) * 50; };
  /* normal curve (container 360 x 128): z −4..4 -> x 12..348, base 104 */
  var nX = function (z) { return 180 + z * 42; };
  var nY = function (z) { return 104 - 84 * Math.exp(-z * z / 2); };
  var nCurve = poly(range(81).map(function (i) { var z = -4 + i / 10; return [nX(z), nY(z)]; }));
  var tail = function (sgn) {
    var zs = range(41).map(function (i) { return AB.z + i * (4 - AB.z) / 40; });
    var pp = zs.map(function (z) { return [nX(sgn * z), nY(z)]; });
    return 'M ' + f1(nX(sgn * AB.z)) + ' 104 ' + poly(pp).replace('M', 'L') + ' L ' + f1(nX(sgn * 4)) + ' 104 Z';
  };

  S.push({
    level: 'mid', id: 'ab-test-analysis', title: 'A/B Test Analysis', pillar: 'Experiment', file: 'ab_test.py',
    tag: 'Two versions, one metric: decide if the gap is <b>real or luck</b> with a z-test, a p-value and a confidence interval.',
    code: [
      'import numpy as np',
      'from scipy.stats import norm',
      '',
      'n_a, conv_a = 2000, 200   # A: current',
      'n_b, conv_b = 2000, 240   # B: new button',
      'p_a, p_b = conv_a / n_a, conv_b / n_b',
      'lift = p_b - p_a          # 0.02',
      '',
      '# H0: no difference -> one pooled rate',
      'p = (conv_a + conv_b) / (n_a + n_b)  # 0.11',
      'se = np.sqrt(p * (1 - p) * (1/n_a + 1/n_b))',
      'z = lift / se             # 2.02',
      'p_value = 2 * norm.sf(abs(z))  # 0.043',
      '',
      '# 95% confidence interval for the lift',
      'se_u = np.sqrt(p_a*(1-p_a)/n_a',
      '               + p_b*(1-p_b)/n_b)',
      'lo, hi = lift - 1.96*se_u, lift + 1.96*se_u',
      '# -> 0.0006 .. 0.0394',
      '',
      '# plan n BEFORE the test (80% power)',
      'z_a, z_b = norm.ppf(0.975), norm.ppf(0.8)',
      'var = p_a*(1-p_a) + p_b*(1-p_b)',
      'n = (z_a + z_b)**2 * var / lift**2',
      '# -> 3,839 visitors per group (round up)'
    ].join('\n'),
    html: LL.svg() +
      I('ab-a', 30, 36, '<div class="hd">A · current page</div>' +
        field('ab-a0', 'visitors', comma(AB.nA)) + field('ab-a1', 'purchases', comma(AB.cA), 'hidden') +
        field('ab-a2', 'conversion', pts(AB.pA) + '%', 'hidden'), { w: 172, cls: 'card gray hidden' }) +
      I('ab-b', 218, 36, '<div class="hd">B · new button</div>' +
        field('ab-b0', 'visitors', comma(AB.nB)) + field('ab-b1', 'purchases', comma(AB.cB), 'hidden') +
        field('ab-b2', 'conversion', pts(AB.pB) + '%', 'hidden'), { w: 172, cls: 'card green hidden' }) +
      I('ab-chart', 30, 202, lsvg(360, 176, '<path class="ds2-axis" d="M 30 146 L 330 146"/>') +
        ch('', 12, 8, 'conversion rate', 'ds2-axl') + abBar(0, AB.pA, 'gray') + abBar(1, AB.pB, 'green'),
        { w: 360, h: 176, cls: 'ddsc-m-panel hidden' }) +
      I('ab-ci', 30, 202, lsvg(360, 176,
        '<path class="ds2-axis" d="M 22 120 L 338 120"/>' +
        '<path class="ddsc-m-zero" d="M ' + ciX(0) + ' 40 L ' + ciX(0) + ' 126"/>') +
        ch('', 12, 8, '95% CI for the lift (B − A), in points', 'ds2-axl') +
        [-1, 0, 1, 2, 3, 4, 5].map(function (v) { return tick(ciX(v / 100), 128, neg(String(v)), 26); }).join('') +
        ch('ab-cib', ciX(AB.lo), 74, '', 'ddsc-m-cib', 'width:' + f1(ciX(AB.hi) - ciX(AB.lo)) + 'px;') +
        ch('ab-cip', ciX(AB.lift) - 8, 70, '', 'ds2-dot green', 'width:16px;height:16px;') +
        ch('ab-cil', ciX(AB.lo), 44, '+' + pts(AB.lo, 2) + ' … +' + pts(AB.hi, 2), 'ddsc-m-cil', 'width:' + f1(ciX(AB.hi) - ciX(AB.lo)) + 'px;') +
        ch('', ciX(0) - 60, 148, '0 = no effect', 'ds2-axl', 'width:120px;text-align:center;'),
        { w: 360, h: 176, cls: 'ddsc-m-panel hidden' }) +
      I('ab-st', 410, 36, '<div class="hd">two-proportion z-test</div>' +
        field('ab-s0', 'lift (B − A)', '+' + pts(AB.lift) + ' pts', 'hidden') +
        field('ab-s1', 'pooled rate under H0', pts(AB.pool) + '%', 'hidden') +
        field('ab-s2', 'standard error', pts(AB.se, 2) + ' pts', 'hidden') +
        field('ab-s3', 'z = lift / se', AB.z.toFixed(2), 'hidden') +
        field('ab-s4', 'p-value (two-sided)', AB.p.toFixed(3), 'hidden'), { w: 360, cls: 'card blue hidden' }) +
      I('ab-n', 410, 254, lsvg(360, 128,
        '<path class="ddsc-m-tail ds2-off"' + ida('ab-t0') + ' d="' + tail(1) + '"/>' +
        '<path class="ddsc-m-tail ds2-off"' + ida('ab-t1') + ' d="' + tail(-1) + '"/>' +
        '<path class="ds2-axis" d="M 8 104 L 352 104"/>' +
        '<path class="ddsc-m-curve" d="' + nCurve + '"/>' +
        '<path class="ddsc-m-zmk ds2-off"' + ida('ab-zm') + ' d="M ' + f1(nX(AB.z)) + ' 14 L ' + f1(nX(AB.z)) + ' 104"/>') +
        tick(nX(0), 110, 0, 20) + tick(nX(-2), 110, '−2', 24) + tick(nX(2), 110, 2, 20) +
        ch('ab-zl', nX(AB.z) + 6, 14, 'z = ' + AB.z.toFixed(2), 'ddsc-m-tag blue hidden') +
        ch('', 8, 4, 'if H0 were true', 'ds2-axl'),
        { w: 360, h: 128, cls: 'ddsc-m-panel hidden' }) +
      I('ab-pw', 410, 254, '<div class="hd">plan the sample size first</div>' +
        field('ab-p0', 'smallest lift worth finding', '+' + pts(AB.lift) + ' pts') +
        field('ab-p1', 'needed per group (80% power)', comma(AB.need)) +
        field('ab-p2', 'this test had', comma(AB.nA)), { w: 360, cls: 'card amber hidden ddsc-m-tight' }) +
      moral('ab-moral', 394, 'Decide the sample size first, then trust the interval, not one lucky number'),
    steps: [
      step([3, 4], 'Visitors are split <b>at random</b>: ' + comma(AB.nA) + ' see page A, ' + comma(AB.nB) + ' see page B.', function (a) {
        a.show('ab-a ab-b');
      }, 2400),
      step([5], 'A: ' + AB.cA + ' purchases = <b>' + pts(AB.pA) + '%</b>. B: ' + AB.cB + ' purchases = <b>' + pts(AB.pB) + '%</b>.', function (a) {
        a.show('ab-a1 ab-a2 ab-b1 ab-b2 ab-chart');
        a.later(300, function () { a.add('ab-bar0 ab-bar1', 'on'); });
      }, 2600),
      step([6], 'B is ahead by <b>' + pts(AB.lift) + ' points</b> (+' + Math.round(AB.lift / AB.pA * 100) + '% relative). But could a gap like this appear by luck?', function (a) {
        a.show('ab-st ab-s0'); a.add('ab-s0', 'ddsc-m-cur');
      }, 2800),
      step([8, 9], 'Assume no real difference (H0). Then both pages share one rate: ' + (AB.cA + AB.cB) + ' / ' + comma(AB.nA + AB.nB) + ' = <b>' + pts(AB.pool) + '%</b>.', function (a) {
        a.rm('ab-s0', 'ddsc-m-cur'); a.show('ab-s1'); a.add('ab-s1', 'ddsc-m-cur');
      }, 2800),
      step([10], 'How much would the gap wobble by chance? Its <b>standard error</b> is ' + pts(AB.se, 2) + ' points.', function (a) {
        a.rm('ab-s1', 'ddsc-m-cur'); a.show('ab-s2'); a.add('ab-s2', 'ddsc-m-cur');
      }, 2800),
      step([11], 'z = ' + pts(AB.lift) + ' / ' + pts(AB.se, 2) + ' = <b>' + AB.z.toFixed(2) + '</b>: the gap is about two standard errors away from zero.', function (a) {
        a.rm('ab-s2', 'ddsc-m-cur'); a.show('ab-s3 ab-n ab-zl'); a.add('ab-s3', 'ddsc-m-cur'); a.rm('ab-zm', 'ds2-off');
      }, 2900),
      step([12], 'The p-value is the area beyond ±z: <b>' + AB.p.toFixed(3) + '</b>. It is below 0.05, so the result is called significant.', function (a) {
        a.rm('ab-s3', 'ddsc-m-cur'); a.show('ab-s4'); a.add('ab-s4', 'ddsc-m-cur'); tone(a, 'ab-s4', 'green');
        a.rm('ab-t0 ab-t1', 'ds2-off');
      }, 3000),
      step([14, 15, 16, 17, 18], 'The 95% interval for the lift is <b>+' + pts(AB.lo, 2) + ' to +' + pts(AB.hi, 2) + ' points</b>. It is above zero, but the real gain could be tiny.', function (a) {
        a.rm('ab-s4', 'ddsc-m-cur'); a.hide('ab-chart'); a.show('ab-ci');
      }, 3200),
      step([20, 21, 22, 23, 24], 'To find a ' + pts(AB.lift) + '-point lift reliably (80% power) you need <b>' + comma(AB.need) + '</b> visitors per group. Plan it before the test, and do not stop early when p dips under 0.05.', function (a) {
        a.hide('ab-n'); a.show('ab-pw'); a.add('ab-p2', 'ddsc-m-cur'); tone(a, 'ab-p2', 'red');
      }, 3600),
      step(null, 'Significant does not mean big: report the interval, and size the test in advance.', function (a) {
        a.show('ab-moral');
      }, 3400)
    ]
  });

  /* ======================= 2. Time Series Basics ======================= */
  /* 28 days of café sales from a Monday: base 80, +1 per day, a weekly cycle, small fixed noise */
  var TS_W = [0, -6, -3, 2, 12, 32, 20];
  var TS_N = [1, -2, 3, 0, -1, 2, -3, 2, 1, -2, -1, 3, 0, 1, -1, 2, 0, -3, 1, -2, 2, 0, -1, 2, 1, -2, 3, -1];
  var TS = range(28).map(function (t) { return Math.round(80 + t + TS_W[t % 7] + TS_N[t]); });
  var TS_WK = range(4).map(function (w) { return sum(TS.slice(w * 7, w * 7 + 7)); });
  var TS_R = TS.map(function (v, t) { return t < 6 ? null : mean(TS.slice(t - 6, t + 1)); });
  var TS_M = mean(TS);
  var TS_DOW = range(7).map(function (d) { return mean(TS.filter(function (_, t) { return t % 7 === d; })) - TS_M; });
  var DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var TS_TR = 21, TS_TE = range(7).map(function (k) { return TS_TR + k; });
  var TS_TRM = mean(TS.slice(0, TS_TR));
  var tsMae = function (f) { return mean(TS_TE.map(function (t) { return Math.abs(TS[t] - f(t)); })); };
  var TS_MAE = [tsMae(function () { return TS_TRM; }), tsMae(function () { return TS[TS_TR - 1]; }), tsMae(function (t) { return TS[t - 7]; })];
  if (TS_WK.join() !== '638,691,735,787' || f1(TS_R[6]) !== '91.1' || f1(TS_R[27]) !== '112.4' || fx(TS_DOW[5], 1) !== '26.4' ||
    fx(TS_DOW[1], 1) !== '−16.3' || TS[20] !== 122 || TS_MAE.map(function (v) { return v.toFixed(1); }).join() !== '15.1,16.1,7.4') throw new Error('time-series: data');

  /* main chart (container 740 x 206): day t -> x, sales -> y (base 186) */
  var tX = function (t) { return 56 + t * 24; };
  var tY = function (v) { return 186 - (v - 60) * 1.8; };
  var TS_CUT = (tX(TS_TR - 1) + tX(TS_TR)) / 2;
  var tsLine = poly(TS.map(function (v, t) { return [tX(t), tY(v)]; }));
  var tsRoll = poly(range(22).map(function (k) { return [tX(k + 6), tY(TS_R[k + 6])]; }));
  var tsFlat = function (v) { return 'M ' + f1(tX(TS_TR)) + ' ' + f1(tY(v)) + ' L ' + f1(tX(27)) + ' ' + f1(tY(v)); };
  var tsSeas = poly(TS_TE.map(function (t) { return [tX(t), tY(TS[t - 7])]; }));
  /* weekly bars (panel 360 x 124): 0..800 -> 54 px, base 112 */
  var wkBar = function (w) {
    var h = TS_WK[w] / 800 * 54, x = 70 + w * 76;
    return ch('ts-wb' + w, x - 26, 112 - h, '<span>' + TS_WK[w] + '</span>', 'ds2-bar purple', 'width:52px;height:' + h + 'px;');
  };
  /* weekday effect bars (same panel): zero line y 70, 1.3 px per sale */
  var dowBar = function (d) {
    var v = TS_DOW[d], h = Math.abs(v) * 1.3, x = 44 + d * 44;
    return ch('ts-db' + d, x - 16, v >= 0 ? 70 - h : 70, '', 'ddsc-m-dbar ' + (v >= 0 ? 'up green' : 'down red'), 'width:32px;height:' + f1(h) + 'px;') +
      tick(x, 100, DAYN[d], 36);
  };
  var maeRow = function (k, name) {
    return '<div class="ddsc-m-mrow"' + ida('ts-m' + k) + '><i>' + name + '</i><span class="ddsc-m-meter"><u' + ida('ts-mb' + k) + '></u></span><b' + ida('ts-mv' + k) + '>–</b></div>';
  };
  var maeShow = function (a, k) {
    a.css('ts-mb' + k, 'width', f1(TS_MAE[k] / 20 * 100) + '%'); a.set('ts-mv' + k, TS_MAE[k].toFixed(1));
  };

  S.push({
    level: 'mid', id: 'time-series-basics', title: 'Time Series Basics', pillar: 'Time series', file: 'series.py',
    tag: 'When rows are ordered in time, look for <b>trend</b> and <b>season</b> — and test forecasts on the future, never on a shuffle.',
    code: [
      'import pandas as pd',
      'df = pd.read_csv("cafe_sales.csv",',
      '                 parse_dates=["date"])',
      's = df.set_index("date")["sales"]  # 28 days',
      '',
      'weekly = s.resample("W").sum()',
      '# -> 638, 691, 735, 787',
      'trend = s.rolling(7).mean()  # smooth',
      '',
      'by_day = s.groupby(s.index.dayofweek)',
      'dow = by_day.mean() - s.mean()',
      '# Sat +26.4 ... Tue -16.3: a weekly cycle',
      '',
      'X = pd.DataFrame({"y": s,',
      '                  "lag_1": s.shift(1),',
      '                  "lag_7": s.shift(7)})',
      '',
      'train, test = s[:21], s[21:]  # by time',
      'mae = lambda f: (test - f).abs().mean()',
      'mae(train.mean())       # 15.1  mean',
      'mae(train.iloc[-1])     # 16.1  last value',
      'mae(s.shift(7)[21:])    # 7.4   last week'
    ].join('\n'),
    html: LL.svg() +
      I('ts-c', 30, 36,
        ch('ts-tr', 34, 8, '<span>train · 21 days</span>', 'ddsc-m-band blue hidden', 'width:' + f1(TS_CUT - 34) + 'px;height:184px;') +
        ch('ts-te', TS_CUT, 8, '<span>test · 7 days</span>', 'ddsc-m-band amber hidden', 'width:' + f1(724 - TS_CUT) + 'px;height:184px;') +
        lsvg(740, 206, '<path class="ds2-axis" d="M 34 186 L 724 186"/>' +
          line('ts-ln', tsLine, 'ddsc-m-ln') + line('ts-rl', tsRoll, 'ddsc-m-roll') +
          line('ts-f0', tsFlat(TS_TRM), 'ddsc-m-fc gray') + line('ts-f1', tsFlat(TS[TS_TR - 1]), 'ddsc-m-fc red') +
          line('ts-f2', tsSeas, 'ddsc-m-fc green')) +
        ch('', 40, 0, 'sales per day', 'ds2-axl') +
        [80, 100, 120, 140].map(function (v) { return tick(18, tY(v) - 6, v, 30); }).join('') +
        range(4).map(function (w) { return tick(tX(w * 7 + 3), 191, 'week ' + (w + 1), 60); }).join('') +
        TS.map(function (v, t) { return dot('ts-d' + t, tX(t), tY(v), 9, 'purple hidden'); }).join(''),
        { w: 740, h: 206, cls: 'ddsc-m-panel hidden' }) +
      I('ts-wk', 30, 254, '<div class="ddsc-m-ph">resample("W").sum()</div>' + lsvg(360, 124, '<path class="ds2-axis" d="M 24 112 L 336 112"/>') +
        range(4).map(wkBar).join(''), { w: 360, h: 124, cls: 'ddsc-m-panel hidden' }) +
      I('ts-dw', 30, 254, '<div class="ddsc-m-ph">weekday effect vs mean</div>' + lsvg(360, 124, '<path class="ds2-axis" d="M 18 70 L 332 70"/>') +
        range(7).map(dowBar).join(''), { w: 360, h: 124, cls: 'ddsc-m-panel hidden' }) +
      tbl('ts-lag', 410, 254, 'X · lag features', [['day', 52], ['y', 52], ['lag_1', 64], ['lag_7', 64]],
        [[1, TS[0], 'NaN', 'NaN'], [8, TS[7], TS[6], TS[0]]], {
          cls: 'blue hidden', cc: function (k, j) { return k === 0 && j > 1 ? 'ds2-nan' : ''; }
        }) +
      I('ts-ln0', 410, 360, 'the first days have no history → NaN', { cls: 'label hidden' }) +
      I('ts-mae', 410, 254, '<div class="hd">forecast the test week · MAE</div>' +
        maeRow(0, 'training mean') + maeRow(1, 'last value') + maeRow(2, 'same day last week'), { w: 360, cls: 'card amber hidden ddsc-m-tight' }) +
      moral('ts-moral', 396, 'Respect time order, and beat a seasonal baseline before building a model'),
    steps: [
      step([1, 2, 3], '28 days of café sales, one row per day. Sales rise and fall every week, and slowly climb.', function (a) {
        a.show('ts-c'); a.draw('ts-ln');
        a.later(300, function () { a.show(keys('ts-d', range(28))); });
      }, 2600),
      step([5, 6], '<code>resample("W").sum()</code> rolls days into weeks: ' + TS_WK[0] + ' → ' + TS_WK[3] + '. The growth is easy to see.', function (a) {
        a.show('ts-wk');
        a.later(200, function () { a.add(keys('ts-wb', range(4)), 'on'); });
      }, 2700),
      step([7], 'A 7-day <b>rolling mean</b> cancels the weekly cycle and leaves the trend: ' + f1(TS_R[6]) + ' → ' + f1(TS_R[27]) + '.', function (a) {
        a.draw('ts-rl'); a.add(keys('ts-d', range(28)), 'ddsc-m-faint');
      }, 2800),
      step([9, 10, 11], 'Average by weekday, minus the overall mean: Saturday <b>+' + fx(TS_DOW[5], 1) + '</b>, Tuesday <b>' + fx(TS_DOW[1], 1) + '</b>. That is <b>seasonality</b>.', function (a) {
        a.hide('ts-wk'); a.show('ts-dw'); a.add(keys('ts-db', range(7)), 'on');
        a.rm(keys('ts-d', range(28)), 'ddsc-m-faint');
        range(4).forEach(function (w) { tone(a, 'ts-d' + (w * 7 + 5), 'green'); a.add('ts-d' + (w * 7 + 5), 'ddsc-m-big'); });
      }, 3000),
      step([13, 14, 15], '<code>shift()</code> makes <b>lag features</b>: yesterday (lag_1) and the same day last week (lag_7).', function (a) {
        a.show('ts-lag ts-ln0'); a.add('ts-lag-r1-c3', 'ds2-hl'); a.add('ts-d0 ts-d7', 'glow');
      }, 2800),
      step([17], 'Split <b>by time</b>: 21 days to learn from, the last 7 to test. A random shuffle would let the model peek at the future.', function (a) {
        a.rm('ts-d0 ts-d7', 'glow'); a.show('ts-tr ts-te');
      }, 3000),
      step([18, 19], 'Baseline 1: predict the training mean (' + f1(TS_TRM) + ') every day. Mean absolute error = <b>' + TS_MAE[0].toFixed(1) + '</b>.', function (a) {
        a.hide('ts-lag ts-ln0'); a.show('ts-mae'); a.draw('ts-f0'); maeShow(a, 0);
      }, 2800),
      step([20], 'Baseline 2: repeat the last value (' + TS[TS_TR - 1] + '). MAE <b>' + TS_MAE[1].toFixed(1) + '</b> — worse, because it ignores the weekly cycle.', function (a) {
        a.draw('ts-f1'); maeShow(a, 1);
      }, 2800),
      step([21], 'Baseline 3: copy the same day last week. MAE <b>' + TS_MAE[2].toFixed(1) + '</b>. Any real model must beat this number.', function (a) {
        a.draw('ts-f2'); maeShow(a, 2); a.add('ts-m2', 'ddsc-m-cur'); tone(a, 'ts-mae', 'green');
      }, 3000),
      step(null, 'Trend + season + honest time split: the base of every forecast.', function (a) {
        a.show('ts-moral');
      }, 3400)
    ]
  });

  /* ======================= 3. Customer Segmentation (k-means) ======================= */
  /* 15 customers: [days since last order, orders per year] */
  var KC = [[6, 24], [12, 27], [9, 21], [17, 25], [4, 19], [78, 16], [95, 13], [86, 18], [104, 15], [70, 12], [35, 4], [48, 6], [28, 3], [55, 7], [41, 2]];
  var KMU = [0, 1].map(function (j) { return mean(KC.map(function (c) { return c[j]; })); });
  var KSD = [0, 1].map(function (j) { return Math.sqrt(mean(KC.map(function (c) { return (c[j] - KMU[j]) * (c[j] - KMU[j]); }))); });
  var KZ = KC.map(function (c) { return [(c[0] - KMU[0]) / KSD[0], (c[1] - KMU[1]) / KSD[1]]; });
  var d2 = function (p, q) { return (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]); };
  /* plain Lloyd's k-means from given starting rows; records every round */
  var kmeans = function (init) {
    var cen = init.map(function (i) { return KZ[i].slice(); }), lab = [], hist = [];
    for (var it = 0; it < 50; it++) {
      var nl = KZ.map(function (z) {
        var b = 0; cen.forEach(function (c, k) { if (d2(z, c) < d2(z, cen[b])) b = k; }); return b;
      });
      if (nl.join() === lab.join()) break;
      var moved = lab.length ? nl.filter(function (l, i) { return l !== lab[i]; }).length : KZ.length;
      lab = nl;
      cen = cen.map(function (c, k) {
        var m = KZ.filter(function (_, i) { return lab[i] === k; });
        return m.length ? [mean(m.map(function (z) { return z[0]; })), mean(m.map(function (z) { return z[1]; }))] : c;
      });
      hist.push({ lab: lab.slice(), cen: cen.map(function (c) { return c.slice(); }), moved: moved });
    }
    return { lab: lab, cen: cen, hist: hist, inertia: sum(KZ.map(function (z, i) { return d2(z, cen[lab[i]]); })) };
  };
  var combos = function (n, k) {
    var r = [];
    (function f(s, acc) { if (acc.length === k) { r.push(acc.slice()); return; } for (var i = s; i < n; i++) { acc.push(i); f(i + 1, acc); acc.pop(); } })(0, []);
    return r;
  };
  /* elbow: the best inertia over every possible set of starting rows, k = 1..5 */
  var ELBOW = [1, 2, 3, 4, 5].map(function (k) {
    return Math.min.apply(null, combos(KC.length, k).map(function (c) { return kmeans(c).inertia; }));
  });
  var KINIT = [7, 8, 9];                 /* a poor start: all three are "at risk" customers */
  var KM = kmeans(KINIT);
  var KNAME = ['Champions', 'At risk', 'Occasional'], KTONE = ['green', 'red', 'blue'];
  var KPROF = range(3).map(function (k) {
    var m = KC.filter(function (_, i) { return KM.lab[i] === k; });
    return [mean(m.map(function (c) { return c[0]; })), mean(m.map(function (c) { return c[1]; })), m.length];
  });
  if (KM.hist.length !== 3 || KM.lab.join('') !== '000001111122222' || ELBOW.map(function (v) { return v.toFixed(2); }).join() !== '30.00,11.34,2.43,1.87,1.33' ||
    Math.abs(KM.inertia - ELBOW[2]) > 1e-9 || f1(KMU[0]) !== '45.9' || f1(KSD[0]) !== '32.9' || f1(KMU[1]) !== '14.1' || f1(KSD[1]) !== '8' ||
    KPROF.map(function (p) { return f1(p[0]) + '/' + f1(p[1]); }).join() !== '9.6/23.2,86.6/14.8,41.4/4.4') throw new Error('segmentation: data');

  /* scatter (container 430 x 344): 1 standard deviation = 72 px on both axes */
  var KU = 72, KOX = 64, KOY = 300;
  var kx = function (r) { return KOX + r * KU / KSD[0]; };
  var ky = function (f) { return KOY - f * KU / KSD[1]; };
  var kzx = function (z) { return kx(z * KSD[0] + KMU[0]); };
  var kzy = function (z) { return ky(z * KSD[1] + KMU[1]); };
  var cenAt = function (a, k, c) { a.move('km-c' + k, kzx(c[0]) - 13, kzy(c[1]) - 13); };
  var kRound = function (a, r) {
    var h = KM.hist[r];
    KC.forEach(function (_, i) { tone(a, 'km-p' + i, KTONE[h.lab[i]]); });
    a.set('km-r-v', String(r + 1)); a.set('km-m-v', String(h.moved));
  };
  var kUpdate = function (a, r) {
    var h = KM.hist[r];
    range(3).forEach(function (k) { cenAt(a, k, h.cen[k]); });
    a.set('km-i-v', sum(KZ.map(function (z, i) { return d2(z, h.cen[h.lab[i]]); })).toFixed(2));
  };
  /* elbow chart (container 290 x 236) */
  var ex = function (k) { return 54 + (k - 1) * 52; };
  var ey = function (v) { return 196 - v / 30 * 160; };
  var eLine = poly(ELBOW.map(function (v, i) { return [ex(i + 1), ey(v)]; }));
  var prof = function (k, y) {
    return I('km-pf' + k, 480, y, '<div class="hd">' + KNAME[k] + ' · ' + KPROF[k][2] + ' customers</div>' +
      field('km-pf' + k + 'a', 'last order, days ago', f1(KPROF[k][0])) +
      field('km-pf' + k + 'b', 'orders per year', f1(KPROF[k][1])), { w: 290, cls: 'card ' + KTONE[k] + ' hidden' });
  };

  S.push({
    level: 'mid', id: 'customer-segmentation', title: 'Customer Segmentation', pillar: 'Clustering', file: 'segments.py',
    tag: 'No labels, just behaviour: <b>k-means</b> groups customers by assigning and re-centring until nothing moves.',
    code: [
      'import pandas as pd',
      'from sklearn.preprocessing import (',
      '    StandardScaler)',
      'from sklearn.cluster import KMeans',
      '',
      'rfm = pd.read_csv("customers.csv")  # 15',
      'cols = ["recency_days", "orders_per_year"]',
      'sc = StandardScaler()',
      'Z = sc.fit_transform(rfm[cols])',
      '',
      'km = KMeans(n_clusters=3, n_init=1,',
      '            init=Z[[7, 8, 9]])',
      'km.fit(Z)',
      '# loop: assign each row to nearest centre,',
      '#       move each centre to the mean,',
      '#       stop when no row changes cluster',
      'km.n_iter_, km.inertia_      # 3, 2.43',
      '',
      'for k in range(1, 6):        # elbow',
      '    m = KMeans(k, n_init=10).fit(Z)',
      '    print(k, round(m.inertia_, 2))',
      '# 30.0 11.34 2.43 1.87 1.33 -> bend at 3',
      '',
      'rfm["segment"] = km.labels_',
      'rfm.groupby("segment")[cols].mean()'
    ].join('\n'),
    html: LL.svg() +
      I('km-sc', 30, 36, lsvg(430, 344,
        '<path class="ds2-axis" d="M ' + (KOX - 4) + ' ' + KOY + ' L ' + f1(kx(120) + 8) + ' ' + KOY + ' M ' + KOX + ' ' + (KOY + 4) + ' L ' + KOX + ' ' + f1(ky(30) - 6) + '"/>') +
        ch('', KOX + 6, 6, 'orders per year', 'ds2-axl') + ch('', 180, 322, 'days since last order →', 'ds2-axl') +
        [0, 30, 60, 90, 120].map(function (v) { return tick(kx(v), KOY + 6, v, 30); }).join('') +
        [0, 10, 20, 30].map(function (v) { return tick(KOX - 22, ky(v) - 6, v, 26); }).join('') +
        KC.map(function (c, i) { return dot('km-p' + i, kx(c[0]), ky(c[1]), 15, 'gray hidden'); }).join('') +
        range(3).map(function (k) {
          var z = KZ[KINIT[k]];
          return ch('km-c' + k, kzx(z[0]) - 13, kzy(z[1]) - 13, '✕', 'ddsc-m-cen ' + KTONE[k] + ' hidden');
        }).join(''),
        { w: 430, h: 344, cls: 'ddsc-m-panel hidden' }) +
      I('km-s', 480, 36, '<div class="hd">StandardScaler</div>' +
        field('km-s0', 'recency', 'mean ' + f1(KMU[0]) + ' · std ' + f1(KSD[0])) +
        field('km-s1', 'orders', 'mean ' + f1(KMU[1]) + ' · std ' + KSD[1].toFixed(1)) +
        '<div class="ddsc-m-note">plot: 1 std = the same length on both axes</div>', { w: 290, cls: 'card purple hidden' }) +
      I('km-k', 480, 196, '<div class="hd">KMeans(n_clusters=3)</div>' +
        field('km-r', 'round', '–') + field('km-m', 'customers that switched', '–') + field('km-i', 'inertia (sum of d²)', '–'),
        { w: 290, cls: 'card blue hidden' }) +
      I('km-el', 480, 36, lsvg(290, 236, '<path class="ds2-axis" d="M 36 196 L 274 196 M 40 200 L 40 26"/>' +
        line('km-eln', eLine, 'ddsc-m-eln')) +
        ch('', 8, 6, 'inertia', 'ds2-axl') + ch('', 150, 218, 'k (clusters)', 'ds2-axl') +
        ELBOW.map(function (v, i) {
          return dot('km-e' + i, ex(i + 1), ey(v), 11, (i === 2 ? 'amber' : 'blue')) + tick(ex(i + 1), 202, i + 1, 20) +
            ch('', ex(i + 1) + 4, ey(v) - 20, v.toFixed(i ? 2 : 1), 'ds2-tick ddsc-m-ev');
        }).join('') +
        ch('km-elb', ex(3) + 14, ey(ELBOW[2]) - 84, 'the elbow: k = 3', 'ddsc-m-tag amber'),
        { w: 290, h: 236, cls: 'ddsc-m-panel hidden' }) +
      prof(0, 36) + prof(1, 148) + prof(2, 260) +
      moral('km-moral', 396, 'Scale, cluster, check the elbow — then describe each group in plain words'),
    steps: [
      step([5, 6], '15 customers: days since their last order, and orders per year. No labels — we want the data to show the groups.', function (a) {
        a.show('km-sc');
        a.later(200, function () { a.show(keys('km-p', range(15))); });
      }, 2600),
      step([7, 8], 'Scale first. Days span 0–120 and orders 0–30, so without scaling the days would decide every distance.', function (a) {
        a.show('km-s');
      }, 2800),
      step([10, 11], 'k = 3. Start from 3 centres — here a poor start: customers 8, 9 and 10, all in one corner.', function (a) {
        a.show('km-c0 km-c1 km-c2'); a.add(keys('km-p', KINIT), 'glow');
      }, 2800),
      step([12, 13], '<b>Assign</b>: every customer joins its nearest centre.', function (a) {
        a.rm(keys('km-p', KINIT), 'glow'); a.show('km-k'); kRound(a, 0);
      }, 2600),
      step([14], '<b>Update</b>: each centre moves to the mean of its members.', function (a) {
        kUpdate(a, 0);
      }, 2600),
      step([15, 16], 'Repeat assign → update. After round ' + KM.hist.length + ' no customer switches: <b>converged</b>, inertia ' + KM.inertia.toFixed(2) + '.', function (a) {
        a.later(100, function () { kRound(a, 1); });
        a.later(900, function () { kUpdate(a, 1); });
        a.later(1700, function () { kRound(a, 2); });
        a.later(2500, function () { kUpdate(a, 2); a.set('km-m-v', '0'); tone(a, 'km-k', 'green'); });
      }, 4200),
      step([18, 19, 20, 21], 'Why 3? Inertia always falls as k grows, but after k = 3 it hardly drops (' + ELBOW[2].toFixed(2) + ' → ' + ELBOW[3].toFixed(2) + '). That bend is the <b>elbow</b>.', function (a) {
        a.hide('km-s km-k'); a.show('km-el'); a.draw('km-eln'); a.add('km-e2', 'glow');
      }, 3200),
      step([23, 24], 'Describe each cluster in the original units, then give it a name a marketer can act on.', function (a) {
        a.hide('km-el');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.show('km-pf' + k); }); });
      }, 3200),
      step(null, 'Champions get rewards, at-risk customers get a win-back offer, occasional ones get reminders.', function (a) {
        a.show('km-moral');
      }, 3400)
    ]
  });

  /* ======================= 4. scikit-learn Pipelines ======================= */
  var PL_TR = [[25, 30, 'basic'], [32, 45, 'pro'], [null, 52, 'basic'], [47, 61, 'team'], [51, 70, 'pro'], [38, 48, 'basic']];
  var PL_TE = [[29, 40, 'enterprise'], [60, 95, 'pro']];
  var PL_CATS = ['basic', 'pro', 'team'];             /* OneHotEncoder sorts the categories it saw */
  var median = function (l) { var s = l.slice().sort(function (p, q) { return p - q; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  var PL_MED = median(PL_TR.filter(function (r) { return r[0] !== null; }).map(function (r) { return r[0]; }));
  var plAge = PL_TR.map(function (r) { return r[0] === null ? PL_MED : r[0]; });
  var plInc = PL_TR.map(function (r) { return r[1]; });
  var sd0 = function (l) { var m = mean(l); return Math.sqrt(mean(l.map(function (v) { return (v - m) * (v - m); }))); };
  var PL_SC = [[mean(plAge), sd0(plAge)], [mean(plInc), sd0(plInc)]];
  var plRow = function (r) {
    var age = r[0] === null ? PL_MED : r[0];
    return [(age - PL_SC[0][0]) / PL_SC[0][1], (r[1] - PL_SC[1][0]) / PL_SC[1][1]].concat(PL_CATS.map(function (c) { return c === r[2] ? 1 : 0; }));
  };
  var PL_X = PL_TR.map(plRow), PL_T0 = plRow(PL_TE[0]);
  var PL_LEAK = mean(plInc.concat(PL_TE.map(function (r) { return r[1]; })));
  if (PL_MED !== 38 || PL_SC[0][0] !== 38.5 || PL_SC[0][1].toFixed(2) !== '8.69' || PL_SC[1][0] !== 51 || PL_SC[1][1].toFixed(2) !== '12.57' ||
    fx(PL_T0[0], 2) !== '−1.09' || fx(PL_T0[1], 2) !== '−0.88' || PL_T0.slice(2).join() !== '0,0,0' || PL_LEAK.toFixed(1) !== '55.1') throw new Error('pipelines: data');
  var plCell = function (v) { return v === null ? 'NaN' : String(v); };
  var stage = function (id, x, y, w, hd, sub, learnt, t) {
    return I(id, x, y, '<div class="hd">' + hd + '</div><div class="ddsc-m-sub">' + sub + '</div>' +
      '<div class="ddsc-m-learn hidden"' + ida(id + '-l') + '>' + learnt + '</div>', { w: w, cls: 'card ddsc-m-stage ' + t + ' hidden' });
  };

  S.push({
    level: 'mid', id: 'sklearn-pipelines', title: 'scikit-learn Pipelines', pillar: 'Model', file: 'pipeline.py',
    tag: 'Chain cleaning, scaling, encoding and the model into <b>one object</b> that learns only from training data.',
    code: [
      'from sklearn.pipeline import (',
      '    Pipeline, make_pipeline)',
      'from sklearn.compose import (',
      '    ColumnTransformer)',
      'from sklearn.impute import SimpleImputer',
      'from sklearn.preprocessing import (',
      '    StandardScaler, OneHotEncoder)',
      'from sklearn.linear_model import (',
      '    LogisticRegression)',
      'num = make_pipeline(',
      '    SimpleImputer(strategy="median"),',
      '    StandardScaler())',
      'cat = OneHotEncoder(handle_unknown="ignore")',
      'prep = ColumnTransformer([',
      '    ("num", num, ["age", "income"]),',
      '    ("cat", cat, ["plan"])])',
      'pipe = Pipeline([("prep", prep),',
      '    ("model", LogisticRegression())])',
      '',
      'pipe.fit(X_train, y_train)  # train only',
      'pipe.predict(X_test)  # reuses train numbers',
      '# leak: scaler.fit(X_all) sees test rows',
      'cross_val_score(pipe, X_train, y_train,',
      '                cv=5)  # refits per fold',
      'joblib.dump(pipe, "churn_pipe.joblib")'
    ].join('\n'),
    html: LL.svg() +
      tbl('pl-tr', 20, 36, 'X_train', [['age', 46], ['income', 62], ['plan', 88]], PL_TR.map(function (r) { return r.map(plCell); }), {
        cls: 'gray hidden', cc: function (k, j) { return PL_TR[k][j] === null ? 'ds2-nan' : ''; }
      }) +
      tbl('pl-te', 20, 266, 'X_test', [['age', 46], ['income', 62], ['plan', 88]], PL_TE.map(function (r) { return r.map(plCell); }), { cls: 'gray hidden' }) +
      I('pl-pp', 222, 30, '<span class="region-l">Pipeline</span>', { w: 350, h: 320, cls: 'region hidden' }) +
      I('pl-ct', 234, 58, '<span class="region-l">ColumnTransformer</span>', { w: 326, h: 200, cls: 'region ddsc-m-ct hidden' }) +
      stage('pl-imp', 244, 86, 150, 'SimpleImputer', 'numeric · median', 'median age = ' + PL_MED, 'blue') +
      stage('pl-sc', 402, 86, 150, 'StandardScaler', 'age, income', 'mean ' + f1(PL_SC[0][0]) + ' / ' + PL_SC[1][0] + '<br>std ' + PL_SC[0][1].toFixed(2) + ' / ' + PL_SC[1][1].toFixed(2), 'blue') +
      stage('pl-oh', 244, 178, 308, 'OneHotEncoder', 'plan · handle_unknown="ignore"', 'categories = ' + PL_CATS.join(', '), 'purple') +
      stage('pl-m', 234, 268, 326, 'LogisticRegression', 'the model', 'fitted on a ' + PL_X.length + ' × ' + PL_X[0].length + ' matrix', 'green') +
      tbl('pl-x', 584, 36, 'prep output · train', [['age', 38], ['inc', 38], ['bas', 38], ['pro', 38], ['tea', 38]],
        PL_X.map(function (r) { return r.map(function (v, j) { return j < 2 ? fx(v, 1) : String(v); }); }), { cls: 'blue hidden ds2-small ddsc-m-mx' }) +
      I('pl-v', 584, 250, '<div class="hd">test row 1 → prep</div>' +
        field('pl-v0', 'age 29', fx(PL_T0[0], 2)) + field('pl-v1', 'income 40', fx(PL_T0[1], 2)) +
        field('pl-v2', 'enterprise', PL_T0.slice(2).join(', ')), { w: 196, cls: 'card amber hidden ddsc-m-tight' }) +
      I('pl-lk', 584, 250, '<div class="hd">leak: scale before split</div>' +
        field('pl-lk0', 'income mean, train', f1(PL_SC[1][0])) + field('pl-lk1', 'with test rows', PL_LEAK.toFixed(1)) +
        '<div class="ddsc-m-note">the test rows shaped the training</div>', { w: 196, cls: 'card red hidden ddsc-m-tight' }) +
      I('pl-cv', 584, 250, '<div class="hd">cross_val_score(cv=5)</div>' +
        '<div class="ddsc-m-folds">' + range(5).map(function (f) { return '<i' + ida('pl-f' + f) + '>F' + (f + 1) + '</i>'; }).join('') + '</div>' +
        '<div class="ddsc-m-note">whole pipeline refit 5 times; each fold is scaled with numbers from the other 4 only</div>', { w: 196, cls: 'card green hidden ddsc-m-tight' }) +
      moral('pl-moral', 394, 'One pipeline object: fit on train, reuse everywhere, no leaks'),
    steps: [
      step([19], 'Raw training data: a missing age, numbers on different scales, and a text column.', function (a) {
        a.show('pl-tr pl-te'); a.add('pl-tr-r2-c0', 'ds2-bad');
      }, 2600),
      step([9, 10, 11, 12, 13, 14, 15], 'A <b>ColumnTransformer</b> sends each group of columns down its own branch: numbers get imputed and scaled, plan gets one-hot encoded.', function (a) {
        a.show('pl-ct pl-imp pl-sc pl-oh');
        a.add('pl-tr-h0 pl-tr-h1', 'ds2-hl'); a.add('pl-tr-h2', 'ds2-warn');
      }, 3000),
      step([16, 17], 'A <b>Pipeline</b> chains the preprocessing and the model into one object with one <code>fit</code> and one <code>predict</code>.', function (a) {
        a.show('pl-pp pl-m');
      }, 2800),
      step([19], '<code>fit</code> on train: the imputer learns the median age, <b>' + PL_MED + '</b>, and fills the gap.', function (a) {
        a.show('pl-imp-l'); a.add('pl-imp', 'glow');
        a.rm('pl-tr-r2-c0', 'ds2-bad ds2-nan'); a.set('pl-tr-r2-c0', String(PL_MED)); a.add('pl-tr-r2-c0', 'ds2-ok');
      }, 2800),
      step([19], 'The scaler learns mean and std from the train rows; the encoder learns 3 plans. Out comes a matrix of numbers.', function (a) {
        a.rm('pl-imp', 'glow'); a.show('pl-sc-l pl-oh-l pl-x'); a.add('pl-sc pl-oh', 'glow');
      }, 3000),
      step([17, 19], 'Then the model trains on that ' + PL_X.length + ' × ' + PL_X[0].length + ' matrix.', function (a) {
        a.rm('pl-sc pl-oh', 'glow'); a.show('pl-m-l'); a.add('pl-m', 'glow');
      }, 2600),
      step([20], '<code>predict</code> reuses the <b>train</b> numbers: age 29 → ' + fx(PL_T0[0], 2) + ', income 40 → ' + fx(PL_T0[1], 2) + '. The unseen plan “enterprise” becomes all zeros.', function (a) {
        a.rm('pl-m', 'glow'); a.add('pl-te-r0', 'ds2-tint'); tone(a, 'pl-te', 'amber'); a.show('pl-v');
      }, 3200),
      step([21], 'The classic leak: scale <b>before</b> splitting, and the income mean becomes ' + PL_LEAK.toFixed(1) + ' instead of ' + f1(PL_SC[1][0]) + '. The test rows helped train the model.', function (a) {
        a.hide('pl-v'); a.show('pl-lk'); a.add('pl-lk1', 'ddsc-m-cur');
      }, 3200),
      step([22, 23], 'With a pipeline, <code>cross_val_score</code> refits every step inside each fold, so no fold peeks at its own validation rows.', function (a) {
        a.hide('pl-lk'); a.show('pl-cv');
        range(5).forEach(function (f) { a.later(200 + f * 250, function () { a.add('pl-f' + f, 'on'); }); });
      }, 3200),
      step([24], 'Save one file with <code>joblib</code>: the exact same steps run in production.', function (a) {
        a.show('pl-moral'); a.add('pl-pp', 'ddsc-m-hot');
      }, 3400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ab-test-analysis': {
      facts: [
        ['Null hypothesis', 'H0: both versions convert at the same rate'],
        ['p-value', 'Chance of a gap at least this big <b>if H0 were true</b> — not the chance that B is better'],
        ['Confidence interval', 'The range of lifts that fit the data; it shows size, not just yes/no'],
        ['Sample size', 'n per group ≈ (z<sub>α/2</sub> + z<sub>β</sub>)² · (p₁q₁ + p₂q₂) / lift²']
      ],
      pitfalls: [
        '<b>Peeking</b>: checking every day and stopping the first time p &lt; 0.05 makes false wins far more likely than 5%.',
        'Testing many metrics or many variants and reporting the one that “won” — correct for multiple comparisons.',
        'Calling a non-significant result “no effect”: an underpowered test simply could not tell.',
        'Splitting by session instead of by user, so one person sees both versions.'
      ],
      uses: [
        'Checkout and sign-up page changes in online shops',
        'Email subject lines and push-notification timing',
        'Pricing and recommendation experiments in apps'
      ],
      interview: [
        { q: 'What does a p-value of 0.04 mean?', a: 'If there were truly no difference, a gap this large or larger would appear about 4% of the time. It does <b>not</b> mean a 96% chance that B is better.' },
        { q: 'Why decide the sample size before the test?', a: 'A fixed n keeps the false-positive rate at the chosen α and gives enough power to detect the smallest lift you care about. Stopping when the result looks good biases the result.' }
      ]
    },
    'time-series-basics': {
      facts: [
        ['Resample', '<code>s.resample("W").sum()</code> changes the frequency (days → weeks)'],
        ['Rolling window', '<code>s.rolling(7).mean()</code> averages the last 7 rows; a 7-day window cancels a weekly cycle'],
        ['Lag feature', '<code>s.shift(k)</code> = the value k steps earlier; the first k rows become NaN'],
        ['Seasonal naive', 'Forecast = the value one season ago; a strong, cheap baseline']
      ],
      pitfalls: [
        'Random train/test splits on time data: the model learns from the future and the score is too good.',
        'Features that use the future, such as a centred rolling mean or a total for the whole month.',
        'Skipping the naive baselines, so a complex model that is worse than “copy last week” looks fine.',
        'Ignoring missing dates: <code>shift(7)</code> means 7 rows, not 7 days, unless the index is complete.'
      ],
      uses: [
        'Demand and staffing forecasts for shops and cafés',
        'Server load and capacity planning',
        'Energy use and sensor monitoring'
      ],
      interview: [
        { q: 'How do you validate a forecasting model?', a: 'With time-ordered splits: train on the past, test on the following period, and repeat with an expanding or sliding window (walk-forward validation). Never shuffle.' },
        { q: 'What is seasonality and how can you see it?', a: 'A pattern that repeats with a fixed period (day of week, month). Group by the period and compare means, or decompose the series into trend + season + rest.' }
      ]
    },
    'customer-segmentation': {
      facts: [
        ['k-means loop', 'Assign each row to the nearest centre, move each centre to its members’ mean, repeat'],
        ['Inertia', 'Sum of squared distances to the assigned centre; it always falls as k grows'],
        ['Elbow', 'Pick the k after which inertia stops dropping much; silhouette score is a second check'],
        ['RFM', 'Recency, frequency, monetary value — classic features for customer segments']
      ],
      pitfalls: [
        'Clustering unscaled features: the column with the biggest numbers decides everything.',
        'Trusting a single run: a poor start can end in a worse local optimum — use <code>n_init</code> &gt; 1.',
        'Forcing round clusters: k-means assumes compact, similar-sized groups; try DBSCAN or a Gaussian mixture otherwise.',
        'Stopping at cluster numbers: a segment is only useful once it has a clear profile and an action.'
      ],
      uses: [
        'Marketing segments for offers and win-back campaigns',
        'Grouping stores or regions with similar sales patterns',
        'Compressing colours in images (each centre is a colour)'
      ],
      interview: [
        { q: 'Why can k-means give different results on different runs?', a: 'It only finds a local optimum that depends on the starting centres. scikit-learn runs several starts (<code>n_init</code>) with k-means++ seeding and keeps the lowest inertia.' },
        { q: 'How would you choose k?', a: 'Look for the elbow in inertia, check silhouette scores, and above all ask whether the segments are stable and useful for the business.' }
      ]
    },
    'sklearn-pipelines': {
      facts: [
        ['Pipeline', 'A list of (name, step); all but the last must have <code>fit</code>/<code>transform</code>'],
        ['ColumnTransformer', 'Applies different transformers to different column lists, then joins the results'],
        ['fit vs transform', '<code>fit</code> learns numbers from train; <code>transform</code> applies them to any data'],
        ['Tuning', 'Grid search can reach inside: <code>{"model__C": [0.1, 1, 10]}</code>']
      ],
      pitfalls: [
        'Fitting a scaler or imputer on the full dataset before splitting — test information leaks into training.',
        'Calling <code>fit_transform</code> on the test set instead of <code>transform</code>.',
        'Forgetting <code>handle_unknown="ignore"</code>, so a new category in production raises an error.',
        'Saving only the model, not the preprocessing, so production prepares data differently.'
      ],
      uses: [
        'Shipping one <code>.joblib</code> file that turns raw rows into predictions',
        'Leak-free cross-validation and hyperparameter search',
        'Keeping training and serving code identical'
      ],
      interview: [
        { q: 'Why put preprocessing inside a pipeline?', a: 'So it is fitted only on the training part of every split, applied the same way at predict time, and saved together with the model.' },
        { q: 'What does <code>handle_unknown="ignore"</code> do?', a: 'A category not seen during fit is encoded as all zeros instead of raising an error.' }
      ]
    }
  });
})();
