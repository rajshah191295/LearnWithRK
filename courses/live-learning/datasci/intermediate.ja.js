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
    level: 'mid', id: 'ab-test-analysis', title: 'A/B テストの分析', pillar: '実験', file: 'ab_test.py',
    tag: '2 つのバージョン、1 つの指標。z 検定、p 値、信頼区間で、その差が<b>本物か偶然か</b>を判断します。',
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
      I('ab-a', 30, 36, '<div class="hd">A · 現在のページ</div>' +
        field('ab-a0', '訪問者', comma(AB.nA)) + field('ab-a1', '購入', comma(AB.cA), 'hidden') +
        field('ab-a2', 'コンバージョン率', pts(AB.pA) + '%', 'hidden'), { w: 172, cls: 'card gray hidden' }) +
      I('ab-b', 218, 36, '<div class="hd">B · 新しいボタン</div>' +
        field('ab-b0', '訪問者', comma(AB.nB)) + field('ab-b1', '購入', comma(AB.cB), 'hidden') +
        field('ab-b2', 'コンバージョン率', pts(AB.pB) + '%', 'hidden'), { w: 172, cls: 'card green hidden' }) +
      I('ab-chart', 30, 202, lsvg(360, 176, '<path class="ds2-axis" d="M 30 146 L 330 146"/>') +
        ch('', 12, 8, 'コンバージョン率', 'ds2-axl') + abBar(0, AB.pA, 'gray') + abBar(1, AB.pB, 'green'),
        { w: 360, h: 176, cls: 'ddsc-m-panel hidden' }) +
      I('ab-ci', 30, 202, lsvg(360, 176,
        '<path class="ds2-axis" d="M 22 120 L 338 120"/>' +
        '<path class="ddsc-m-zero" d="M ' + ciX(0) + ' 40 L ' + ciX(0) + ' 126"/>') +
        ch('', 12, 8, 'リフト（B − A）の 95% CI（ポイント）', 'ds2-axl') +
        [-1, 0, 1, 2, 3, 4, 5].map(function (v) { return tick(ciX(v / 100), 128, neg(String(v)), 26); }).join('') +
        ch('ab-cib', ciX(AB.lo), 74, '', 'ddsc-m-cib', 'width:' + f1(ciX(AB.hi) - ciX(AB.lo)) + 'px;') +
        ch('ab-cip', ciX(AB.lift) - 8, 70, '', 'ds2-dot green', 'width:16px;height:16px;') +
        ch('ab-cil', ciX(AB.lo), 44, '+' + pts(AB.lo, 2) + ' … +' + pts(AB.hi, 2), 'ddsc-m-cil', 'width:' + f1(ciX(AB.hi) - ciX(AB.lo)) + 'px;') +
        ch('', ciX(0) - 60, 148, '0 = 効果なし', 'ds2-axl', 'width:120px;text-align:center;'),
        { w: 360, h: 176, cls: 'ddsc-m-panel hidden' }) +
      I('ab-st', 410, 36, '<div class="hd">2 標本比率の z 検定</div>' +
        field('ab-s0', 'リフト（B − A）', '+' + pts(AB.lift) + ' pt', 'hidden') +
        field('ab-s1', 'H0 のもとでのプール率', pts(AB.pool) + '%', 'hidden') +
        field('ab-s2', '標準誤差', pts(AB.se, 2) + ' pt', 'hidden') +
        field('ab-s3', 'z = リフト / se', AB.z.toFixed(2), 'hidden') +
        field('ab-s4', 'p 値（両側）', AB.p.toFixed(3), 'hidden'), { w: 360, cls: 'card blue hidden' }) +
      I('ab-n', 410, 254, lsvg(360, 128,
        '<path class="ddsc-m-tail ds2-off"' + ida('ab-t0') + ' d="' + tail(1) + '"/>' +
        '<path class="ddsc-m-tail ds2-off"' + ida('ab-t1') + ' d="' + tail(-1) + '"/>' +
        '<path class="ds2-axis" d="M 8 104 L 352 104"/>' +
        '<path class="ddsc-m-curve" d="' + nCurve + '"/>' +
        '<path class="ddsc-m-zmk ds2-off"' + ida('ab-zm') + ' d="M ' + f1(nX(AB.z)) + ' 14 L ' + f1(nX(AB.z)) + ' 104"/>') +
        tick(nX(0), 110, 0, 20) + tick(nX(-2), 110, '−2', 24) + tick(nX(2), 110, 2, 20) +
        ch('ab-zl', nX(AB.z) + 6, 14, 'z = ' + AB.z.toFixed(2), 'ddsc-m-tag blue hidden') +
        ch('', 8, 4, 'H0 が正しいとしたら', 'ds2-axl'),
        { w: 360, h: 128, cls: 'ddsc-m-panel hidden' }) +
      I('ab-pw', 410, 254, '<div class="hd">先にサンプルサイズを計画</div>' +
        field('ab-p0', '検出したい最小の改善幅', '+' + pts(AB.lift) + ' pt') +
        field('ab-p1', '1 グループに必要な数（検出力 80%）', comma(AB.need)) +
        field('ab-p2', 'このテストの人数', comma(AB.nA)), { w: 360, cls: 'card amber hidden ddsc-m-tight' }) +
      moral('ab-moral', 394, '先にサンプルサイズを決め、偶然の 1 つの数値ではなく区間を信頼する'),
    steps: [
      step([3, 4], '訪問者を<b>ランダムに</b>分けます： ' + comma(AB.nA) + ' 人がページ A、 ' + comma(AB.nB) + ' 人がページ B を見ます。', function (a) {
        a.show('ab-a ab-b');
      }, 2400),
      step([5], 'A: ' + AB.cA + ' 件の購入 = <b>' + pts(AB.pA) + '%</b>. B: ' + AB.cB + ' 件の購入 = <b>' + pts(AB.pB) + '%</b>.', function (a) {
        a.show('ab-a1 ab-a2 ab-b1 ab-b2 ab-chart');
        a.later(300, function () { a.add('ab-bar0 ab-bar1', 'on'); });
      }, 2600),
      step([6], 'B が <b>' + pts(AB.lift) + ' ポイント</b>リードしています（相対で +' + Math.round(AB.lift / AB.pA * 100) + '%）。しかし、この程度の差は偶然でも生じるのではないでしょうか？', function (a) {
        a.show('ab-st ab-s0'); a.add('ab-s0', 'ddsc-m-cur');
      }, 2800),
      step([8, 9], '本当の差はないと仮定します（H0）。すると両ページは 1 つの共通の率を持ちます： ' + (AB.cA + AB.cB) + ' / ' + comma(AB.nA + AB.nB) + ' = <b>' + pts(AB.pool) + '%</b>.', function (a) {
        a.rm('ab-s0', 'ddsc-m-cur'); a.show('ab-s1'); a.add('ab-s1', 'ddsc-m-cur');
      }, 2800),
      step([10], '偶然だけで差はどれくらい揺れるでしょうか？差の<b>標準誤差</b>は ' + pts(AB.se, 2) + ' ポイントです。', function (a) {
        a.rm('ab-s1', 'ddsc-m-cur'); a.show('ab-s2'); a.add('ab-s2', 'ddsc-m-cur');
      }, 2800),
      step([11], 'z = ' + pts(AB.lift) + ' / ' + pts(AB.se, 2) + ' = <b>' + AB.z.toFixed(2) + '</b>：差はゼロから標準誤差の約 2 倍離れています。', function (a) {
        a.rm('ab-s2', 'ddsc-m-cur'); a.show('ab-s3 ab-n ab-zl'); a.add('ab-s3', 'ddsc-m-cur'); a.rm('ab-zm', 'ds2-off');
      }, 2900),
      step([12], 'p 値は ±z の外側の面積です：<b>' + AB.p.toFixed(3) + '</b>。0.05 を下回るので、この結果は有意とされます。', function (a) {
        a.rm('ab-s3', 'ddsc-m-cur'); a.show('ab-s4'); a.add('ab-s4', 'ddsc-m-cur'); tone(a, 'ab-s4', 'green');
        a.rm('ab-t0 ab-t1', 'ds2-off');
      }, 3000),
      step([14, 15, 16, 17, 18], 'リフトの 95% 区間は <b>+' + pts(AB.lo, 2) + ' 〜 +' + pts(AB.hi, 2) + ' ポイント</b>です。ゼロより上ですが、本当の改善はごくわずかかもしれません。', function (a) {
        a.rm('ab-s4', 'ddsc-m-cur'); a.hide('ab-chart'); a.show('ab-ci');
      }, 3200),
      step([20, 21, 22, 23, 24], 'リフト ' + pts(AB.lift) + 'ポイントを確実に（検出力 80%）見つけるには、1 グループあたり <b>' + comma(AB.need) + '</b> 人の訪問者が必要です。テストの前に計画し、p が 0.05 を下回ったからといって途中で止めないでください。', function (a) {
        a.hide('ab-n'); a.show('ab-pw'); a.add('ab-p2', 'ddsc-m-cur'); tone(a, 'ab-p2', 'red');
      }, 3600),
      step(null, '有意であることは、差が大きいことを意味しません。区間を報告し、テストの規模は事前に決めましょう。', function (a) {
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
  var DAYN = ['月', '火', '水', '木', '金', '土', '日'];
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
    level: 'mid', id: 'time-series-basics', title: '時系列の基礎', pillar: '時系列', file: 'series.py',
    tag: '行が時間順に並んでいるときは<b>トレンド</b>と<b>季節性</b>を探します。そして予測は、シャッフルしたデータではなく必ず未来のデータでテストします。',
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
        ch('ts-tr', 34, 8, '<span>学習 · 21 日</span>', 'ddsc-m-band blue hidden', 'width:' + f1(TS_CUT - 34) + 'px;height:184px;') +
        ch('ts-te', TS_CUT, 8, '<span>テスト · 7 日</span>', 'ddsc-m-band amber hidden', 'width:' + f1(724 - TS_CUT) + 'px;height:184px;') +
        lsvg(740, 206, '<path class="ds2-axis" d="M 34 186 L 724 186"/>' +
          line('ts-ln', tsLine, 'ddsc-m-ln') + line('ts-rl', tsRoll, 'ddsc-m-roll') +
          line('ts-f0', tsFlat(TS_TRM), 'ddsc-m-fc gray') + line('ts-f1', tsFlat(TS[TS_TR - 1]), 'ddsc-m-fc red') +
          line('ts-f2', tsSeas, 'ddsc-m-fc green')) +
        ch('', 40, 0, '1 日あたりの売上', 'ds2-axl') +
        [80, 100, 120, 140].map(function (v) { return tick(18, tY(v) - 6, v, 30); }).join('') +
        range(4).map(function (w) { return tick(tX(w * 7 + 3), 191, '週 ' + (w + 1), 60); }).join('') +
        TS.map(function (v, t) { return dot('ts-d' + t, tX(t), tY(v), 9, 'purple hidden'); }).join(''),
        { w: 740, h: 206, cls: 'ddsc-m-panel hidden' }) +
      I('ts-wk', 30, 254, '<div class="ddsc-m-ph">resample("W").sum()</div>' + lsvg(360, 124, '<path class="ds2-axis" d="M 24 112 L 336 112"/>') +
        range(4).map(wkBar).join(''), { w: 360, h: 124, cls: 'ddsc-m-panel hidden' }) +
      I('ts-dw', 30, 254, '<div class="ddsc-m-ph">平均に対する曜日効果</div>' + lsvg(360, 124, '<path class="ds2-axis" d="M 18 70 L 332 70"/>') +
        range(7).map(dowBar).join(''), { w: 360, h: 124, cls: 'ddsc-m-panel hidden' }) +
      tbl('ts-lag', 410, 254, 'X · ラグ特徴量', [['day', 52], ['y', 52], ['lag_1', 64], ['lag_7', 64]],
        [[1, TS[0], 'NaN', 'NaN'], [8, TS[7], TS[6], TS[0]]], {
          cls: 'blue hidden', cc: function (k, j) { return k === 0 && j > 1 ? 'ds2-nan' : ''; }
        }) +
      I('ts-ln0', 410, 360, '最初の数日は履歴がない → NaN', { cls: 'label hidden' }) +
      I('ts-mae', 410, 254, '<div class="hd">テスト週を予測 · MAE</div>' +
        maeRow(0, '学習期間の平均') + maeRow(1, '直近の値') + maeRow(2, '先週の同じ曜日'), { w: 360, cls: 'card amber hidden ddsc-m-tight' }) +
      moral('ts-moral', 396, '時間の順序を守り、モデルを作る前に季節ベースラインに勝つ'),
    steps: [
      step([1, 2, 3], 'カフェの売上 28 日分、1 日 1 行です。売上は毎週上下しながら、ゆっくりと伸びています。', function (a) {
        a.show('ts-c'); a.draw('ts-ln');
        a.later(300, function () { a.show(keys('ts-d', range(28))); });
      }, 2600),
      step([5, 6], '<code>resample("W").sum()</code> で日を週にまとめます： ' + TS_WK[0] + ' → ' + TS_WK[3] + '。伸びがよくわかります。', function (a) {
        a.show('ts-wk');
        a.later(200, function () { a.add(keys('ts-wb', range(4)), 'on'); });
      }, 2700),
      step([7], '7 日間の<b>移動平均</b>は週の周期を打ち消し、トレンドを残します： ' + f1(TS_R[6]) + ' → ' + f1(TS_R[27]) + '.', function (a) {
        a.draw('ts-rl'); a.add(keys('ts-d', range(28)), 'ddsc-m-faint');
      }, 2800),
      step([9, 10, 11], '曜日ごとの平均から全体の平均を引くと、土曜日は <b>+' + fx(TS_DOW[5], 1) + '</b>、火曜日は <b>' + fx(TS_DOW[1], 1) + '</b> です。これが<b>季節性</b>です。', function (a) {
        a.hide('ts-wk'); a.show('ts-dw'); a.add(keys('ts-db', range(7)), 'on');
        a.rm(keys('ts-d', range(28)), 'ddsc-m-faint');
        range(4).forEach(function (w) { tone(a, 'ts-d' + (w * 7 + 5), 'green'); a.add('ts-d' + (w * 7 + 5), 'ddsc-m-big'); });
      }, 3000),
      step([13, 14, 15], '<code>shift()</code> で<b>ラグ特徴量</b>を作ります：前日（lag_1）と前週の同じ曜日（lag_7）。', function (a) {
        a.show('ts-lag ts-ln0'); a.add('ts-lag-r1-c3', 'ds2-hl'); a.add('ts-d0 ts-d7', 'glow');
      }, 2800),
      step([17], '<b>時間で</b>分割します：学習に 21 日、テストに最後の 7 日。ランダムにシャッフルすると、モデルが未来をのぞき見できてしまいます。', function (a) {
        a.rm('ts-d0 ts-d7', 'glow'); a.show('ts-tr ts-te');
      }, 3000),
      step([18, 19], 'ベースライン 1：毎日、学習データの平均（' + f1(TS_TRM) + '）を予測します。平均絶対誤差 = <b>' + TS_MAE[0].toFixed(1) + '</b>.', function (a) {
        a.hide('ts-lag ts-ln0'); a.show('ts-mae'); a.draw('ts-f0'); maeShow(a, 0);
      }, 2800),
      step([20], 'ベースライン 2：最後の値（' + TS[TS_TR - 1] + '）を繰り返します。MAE は <b>' + TS_MAE[1].toFixed(1) + '</b> で、さらに悪くなります。週の周期を無視しているからです。', function (a) {
        a.draw('ts-f1'); maeShow(a, 1);
      }, 2800),
      step([21], 'ベースライン 3：前週の同じ曜日の値をコピーします。MAE は <b>' + TS_MAE[2].toFixed(1) + '</b> です。本物のモデルなら、この数値に勝たなければなりません。', function (a) {
        a.draw('ts-f2'); maeShow(a, 2); a.add('ts-m2', 'ddsc-m-cur'); tone(a, 'ts-mae', 'green');
      }, 3000),
      step(null, 'トレンド + 季節性 + 正直な時間分割：あらゆる予測の土台です。', function (a) {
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
  var KNAME = ['優良顧客', '離反リスク', 'ときどき購入'], KTONE = ['green', 'red', 'blue'];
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
    return I('km-pf' + k, 480, y, '<div class="hd">' + KNAME[k] + ' · ' + KPROF[k][2] + ' 人の顧客</div>' +
      field('km-pf' + k + 'a', '最終注文からの日数', f1(KPROF[k][0])) +
      field('km-pf' + k + 'b', '年間注文数', f1(KPROF[k][1])), { w: 290, cls: 'card ' + KTONE[k] + ' hidden' });
  };

  S.push({
    level: 'mid', id: 'customer-segmentation', title: '顧客セグメンテーション', pillar: 'クラスタリング', file: 'segments.py',
    tag: 'ラベルはなく、あるのは行動だけ。<b>k-means</b> は、割り当てと中心の再計算を何も動かなくなるまで繰り返して、顧客をグループに分けます。',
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
        ch('', KOX + 6, 6, '年間注文数', 'ds2-axl') + ch('', 180, 322, '最終注文からの日数 →', 'ds2-axl') +
        [0, 30, 60, 90, 120].map(function (v) { return tick(kx(v), KOY + 6, v, 30); }).join('') +
        [0, 10, 20, 30].map(function (v) { return tick(KOX - 22, ky(v) - 6, v, 26); }).join('') +
        KC.map(function (c, i) { return dot('km-p' + i, kx(c[0]), ky(c[1]), 15, 'gray hidden'); }).join('') +
        range(3).map(function (k) {
          var z = KZ[KINIT[k]];
          return ch('km-c' + k, kzx(z[0]) - 13, kzy(z[1]) - 13, '✕', 'ddsc-m-cen ' + KTONE[k] + ' hidden');
        }).join(''),
        { w: 430, h: 344, cls: 'ddsc-m-panel hidden' }) +
      I('km-s', 480, 36, '<div class="hd">StandardScaler</div>' +
        field('km-s0', '最終購入からの日数', 'mean ' + f1(KMU[0]) + ' · std ' + f1(KSD[0])) +
        field('km-s1', '注文数', 'mean ' + f1(KMU[1]) + ' · std ' + KSD[1].toFixed(1)) +
        '<div class="ddsc-m-note">プロット：1 std が両軸で同じ長さ</div>', { w: 290, cls: 'card purple hidden' }) +
      I('km-k', 480, 196, '<div class="hd">KMeans(n_clusters=3)</div>' +
        field('km-r', 'ラウンド', '–') + field('km-m', '切り替えた顧客', '–') + field('km-i', 'イナーシャ（d² の合計）', '–'),
        { w: 290, cls: 'card blue hidden' }) +
      I('km-el', 480, 36, lsvg(290, 236, '<path class="ds2-axis" d="M 36 196 L 274 196 M 40 200 L 40 26"/>' +
        line('km-eln', eLine, 'ddsc-m-eln')) +
        ch('', 8, 6, 'イナーシャ', 'ds2-axl') + ch('', 150, 218, 'k（クラスタ数）', 'ds2-axl') +
        ELBOW.map(function (v, i) {
          return dot('km-e' + i, ex(i + 1), ey(v), 11, (i === 2 ? 'amber' : 'blue')) + tick(ex(i + 1), 202, i + 1, 20) +
            ch('', ex(i + 1) + 4, ey(v) - 20, v.toFixed(i ? 2 : 1), 'ds2-tick ddsc-m-ev');
        }).join('') +
        ch('km-elb', ex(3) + 14, ey(ELBOW[2]) - 84, 'エルボー：k = 3', 'ddsc-m-tag amber'),
        { w: 290, h: 236, cls: 'ddsc-m-panel hidden' }) +
      prof(0, 36) + prof(1, 148) + prof(2, 260) +
      moral('km-moral', 396, 'スケーリングし、クラスタに分け、エルボーを確認する。そして各グループを平易な言葉で説明する'),
    steps: [
      step([5, 6], '15 人の顧客：最終注文からの日数と、年間の注文回数。ラベルはありません。データ自身にグループを示してもらいます。', function (a) {
        a.show('km-sc');
        a.later(200, function () { a.show(keys('km-p', range(15))); });
      }, 2600),
      step([7, 8], 'まずスケーリングします。日数は 0〜120、注文回数は 0〜30 の範囲なので、スケーリングしないと日数がすべての距離を決めてしまいます。', function (a) {
        a.show('km-s');
      }, 2800),
      step([10, 11], 'k = 3。3 つの中心から始めます。ここではあえて悪い初期値です：顧客 8、9、10 で、すべて同じ隅にいます。', function (a) {
        a.show('km-c0 km-c1 km-c2'); a.add(keys('km-p', KINIT), 'glow');
      }, 2800),
      step([12, 13], '<b>割り当て</b>：各顧客が最も近い中心に加わります。', function (a) {
        a.rm(keys('km-p', KINIT), 'glow'); a.show('km-k'); kRound(a, 0);
      }, 2600),
      step([14], '<b>更新</b>：各中心がメンバーの平均の位置に移動します。', function (a) {
        kUpdate(a, 0);
      }, 2600),
      step([15, 16], '割り当て → 更新を繰り返します。ラウンド ' + KM.hist.length + ' の後はどの顧客もクラスタを移りません。<b>収束</b>しました。イナーシャは ' + KM.inertia.toFixed(2) + '.', function (a) {
        a.later(100, function () { kRound(a, 1); });
        a.later(900, function () { kUpdate(a, 1); });
        a.later(1700, function () { kRound(a, 2); });
        a.later(2500, function () { kUpdate(a, 2); a.set('km-m-v', '0'); tone(a, 'km-k', 'green'); });
      }, 4200),
      step([18, 19, 20, 21], 'なぜ 3 なのでしょうか？イナーシャは k が増えると必ず下がりますが、k = 3 以降はほとんど下がりません（' + ELBOW[2].toFixed(2) + ' → ' + ELBOW[3].toFixed(2) + '）。この曲がり角が<b>エルボー</b>です。', function (a) {
        a.hide('km-s km-k'); a.show('km-el'); a.draw('km-eln'); a.add('km-e2', 'glow');
      }, 3200),
      step([23, 24], '各クラスタを元の単位で説明し、マーケターが行動に移せる名前を付けます。', function (a) {
        a.hide('km-el');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.show('km-pf' + k); }); });
      }, 3200),
      step(null, '優良顧客には特典を、離反リスクの顧客には呼び戻しのオファーを、ときどき購入する顧客にはリマインダーを送ります。', function (a) {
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
    level: 'mid', id: 'sklearn-pipelines', title: 'scikit-learn のパイプライン', pillar: 'モデル', file: 'pipeline.py',
    tag: 'クリーニング、スケーリング、エンコーディング、モデルを<b>1 つのオブジェクト</b>につなぎ、学習データだけから学習させます。',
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
      stage('pl-imp', 244, 86, 150, 'SimpleImputer', '数値 · 中央値', '年齢の中央値 = ' + PL_MED, 'blue') +
      stage('pl-sc', 402, 86, 150, 'StandardScaler', 'age, income', 'mean ' + f1(PL_SC[0][0]) + ' / ' + PL_SC[1][0] + '<br>std ' + PL_SC[0][1].toFixed(2) + ' / ' + PL_SC[1][1].toFixed(2), 'blue') +
      stage('pl-oh', 244, 178, 308, 'OneHotEncoder', 'plan · handle_unknown="ignore"', 'カテゴリ = ' + PL_CATS.join(', '), 'purple') +
      stage('pl-m', 234, 268, 326, 'LogisticRegression', 'モデル', '学習に使ったのは ' + PL_X.length + ' × ' + PL_X[0].length + ' の行列', 'green') +
      tbl('pl-x', 584, 36, '前処理の出力 · 学習', [['age', 38], ['inc', 38], ['bas', 38], ['pro', 38], ['tea', 38]],
        PL_X.map(function (r) { return r.map(function (v, j) { return j < 2 ? fx(v, 1) : String(v); }); }), { cls: 'blue hidden ds2-small ddsc-m-mx' }) +
      I('pl-v', 584, 250, '<div class="hd">テスト行 1 → 前処理</div>' +
        field('pl-v0', 'age 29', fx(PL_T0[0], 2)) + field('pl-v1', 'income 40', fx(PL_T0[1], 2)) +
        field('pl-v2', 'enterprise', PL_T0.slice(2).join(', ')), { w: 196, cls: 'card amber hidden ddsc-m-tight' }) +
      I('pl-lk', 584, 250, '<div class="hd">リーク：分割前にスケーリング</div>' +
        field('pl-lk0', '収入の平均（学習）', f1(PL_SC[1][0])) + field('pl-lk1', 'テスト行込み', PL_LEAK.toFixed(1)) +
        '<div class="ddsc-m-note">テスト行が学習に影響した</div>', { w: 196, cls: 'card red hidden ddsc-m-tight' }) +
      I('pl-cv', 584, 250, '<div class="hd">cross_val_score(cv=5)</div>' +
        '<div class="ddsc-m-folds">' + range(5).map(function (f) { return '<i' + ida('pl-f' + f) + '>F' + (f + 1) + '</i>'; }).join('') + '</div>' +
        '<div class="ddsc-m-note">パイプライン全体を 5 回再学習。各分割は残り 4 つの数値だけでスケーリング</div>', { w: 196, cls: 'card green hidden ddsc-m-tight' }) +
      moral('pl-moral', 394, '1 つのパイプラインオブジェクト：学習データで fit し、どこでも再利用し、リークなし'),
    steps: [
      step([19], '生の学習データ：欠損した年齢、スケールの異なる数値、テキストの列。', function (a) {
        a.show('pl-tr pl-te'); a.add('pl-tr-r2-c0', 'ds2-bad');
      }, 2600),
      step([9, 10, 11, 12, 13, 14, 15], '<b>ColumnTransformer</b> は列のグループをそれぞれ専用の枝に送ります：数値は補完とスケーリング、plan は one-hot エンコーディングされます。', function (a) {
        a.show('pl-ct pl-imp pl-sc pl-oh');
        a.add('pl-tr-h0 pl-tr-h1', 'ds2-hl'); a.add('pl-tr-h2', 'ds2-warn');
      }, 3000),
      step([16, 17], '<b>Pipeline</b> は前処理とモデルを 1 つのオブジェクトにつなぎ、<code>fit</code> も <code>predict</code> も 1 回で済みます。', function (a) {
        a.show('pl-pp pl-m');
      }, 2800),
      step([19], '学習データで <code>fit</code>：補完器が年齢の中央値 <b>' + PL_MED + '</b> を学習し、欠損を埋めます。', function (a) {
        a.show('pl-imp-l'); a.add('pl-imp', 'glow');
        a.rm('pl-tr-r2-c0', 'ds2-bad ds2-nan'); a.set('pl-tr-r2-c0', String(PL_MED)); a.add('pl-tr-r2-c0', 'ds2-ok');
      }, 2800),
      step([19], 'スケーラーは学習行から平均と標準偏差を学習し、エンコーダーは 3 つのプランを学習します。出てくるのは数値の行列です。', function (a) {
        a.rm('pl-imp', 'glow'); a.show('pl-sc-l pl-oh-l pl-x'); a.add('pl-sc pl-oh', 'glow');
      }, 3000),
      step([17, 19], '次に、モデルはその ' + PL_X.length + ' × ' + PL_X[0].length + ' の行列で学習します。', function (a) {
        a.rm('pl-sc pl-oh', 'glow'); a.show('pl-m-l'); a.add('pl-m', 'glow');
      }, 2600),
      step([20], '<code>predict</code> は<b>学習時</b>の数値を再利用します：年齢 29 → ' + fx(PL_T0[0], 2) + '、収入 40 → ' + fx(PL_T0[1], 2) + '。未知のプラン「enterprise」はすべて 0 になります。', function (a) {
        a.rm('pl-m', 'glow'); a.add('pl-te-r0', 'ds2-tint'); tone(a, 'pl-te', 'amber'); a.show('pl-v');
      }, 3200),
      step([21], '典型的なリーク：分割の<b>前に</b>スケーリングすると、収入の平均は ' + PL_LEAK.toFixed(1) + ' （全体なら ' + f1(PL_SC[1][0]) + 'から引き上げられた値）になります。テスト行がモデルの学習に手を貸してしまいました。', function (a) {
        a.hide('pl-v'); a.show('pl-lk'); a.add('pl-lk1', 'ddsc-m-cur');
      }, 3200),
      step([22, 23], 'パイプラインなら、<code>cross_val_score</code> が各分割の中で全ステップを再学習するので、どの分割も自分の検証行をのぞき見しません。', function (a) {
        a.hide('pl-lk'); a.show('pl-cv');
        range(5).forEach(function (f) { a.later(200 + f * 250, function () { a.add('pl-f' + f, 'on'); }); });
      }, 3200),
      step([24], '<code>joblib</code> で 1 つのファイルに保存します：本番環境でもまったく同じ手順が実行されます。', function (a) {
        a.show('pl-moral'); a.add('pl-pp', 'ddsc-m-hot');
      }, 3400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ab-test-analysis': {
      facts: [
        ['帰無仮説', 'H0：両バージョンのコンバージョン率は同じ'],
        ['p-value', '<b>H0 が正しいとしたら</b>、少なくともこれだけの差が出る確率。B のほうが良い確率ではない'],
        ['信頼区間', 'データと矛盾しないリフトの範囲。有無だけでなく大きさを示す'],
        ['サンプルサイズ', '1 グループあたりの n ≈ (z<sub>α/2</sub> + z<sub>β</sub>)² · (p₁q₁ + p₂q₂) / リフト²']
      ],
      pitfalls: [
        '<b>のぞき見（peeking）</b>：毎日確認して、p &lt; 0.05 になった最初の時点で止めると、偽の勝ちが 5% よりはるかに起こりやすくなります。',
        '多くの指標や多くのバリアントをテストし、「勝った」ものだけを報告すること。多重比較の補正をしましょう。',
        '有意でない結果を「効果なし」と呼ぶこと。検出力不足のテストでは、単に判別できなかっただけです。',
        'ユーザー単位ではなくセッション単位で分割し、1 人が両方のバージョンを見てしまうこと。'
      ],
      uses: [
        'オンラインショップの購入手続きや登録ページの変更',
        'メールの件名やプッシュ通知のタイミング',
        'アプリでの価格設定やレコメンドの実験'
      ],
      interview: [
        { q: 'p 値 0.04 は何を意味しますか？', a: '本当に差がなかったとしても、これと同じかそれ以上の差がおよそ 4% の確率で現れる、という意味です。B のほうが良い確率が 96% という意味では<b>ありません</b>。' },
        { q: 'なぜテストの前にサンプルサイズを決めるのですか？', a: 'n を固定すれば、偽陽性率を選んだ α に保ち、関心のある最小のリフトを検出できるだけの検出力が得られます。結果が良さそうに見えたときに止めると、結果に偏りが生じます。' }
      ]
    },
    'time-series-basics': {
      facts: [
        ['再標本', '<code>s.resample("W").sum()</code> で頻度を変える（日 → 週）'],
        ['移動ウィンドウ', '<code>s.rolling(7).mean()</code> は直近 7 行を平均する。7 日のウィンドウは週の周期を打ち消す'],
        ['ラグ特徴量', '<code>s.shift(k)</code> = k ステップ前の値。最初の k 行は NaN になる'],
        ['季節ナイーブ', '予測 = 1 季節前の値。強力で安価なベースライン']
      ],
      pitfalls: [
        '時系列データでのランダムな学習/テスト分割：モデルが未来から学習し、スコアが良すぎる値になります。',
        '未来を使う特徴量。たとえば中心化した移動平均や、月全体の合計など。',
        '単純なベースラインを省くこと。そうすると「前週をコピー」より劣る複雑なモデルでも問題なく見えてしまいます。',
        '欠けている日付を無視すること：インデックスが完全でない限り、<code>shift(7)</code> は 7 日ではなく 7 行を意味します。'
      ],
      uses: [
        '店舗やカフェの需要予測と人員配置の予測',
        'サーバー負荷とキャパシティプランニング',
        'エネルギー使用量とセンサーの監視'
      ],
      interview: [
        { q: '予測モデルはどう検証しますか？', a: '時間順の分割で検証します。過去で学習し、その後の期間でテストし、拡張ウィンドウまたはスライディングウィンドウで繰り返します（ウォークフォワード検証）。決してシャッフルしません。' },
        { q: '季節性とは何で、どうすれば見えますか？', a: '一定の周期（曜日、月）で繰り返すパターンです。周期ごとにグループ化して平均を比べるか、系列をトレンド + 季節性 + 残りに分解します。' }
      ]
    },
    'customer-segmentation': {
      facts: [
        ['k-means のループ', '各行を最も近い中心に割り当て、各中心をメンバーの平均に動かし、繰り返す'],
        ['イナーシャ', '割り当てられた中心までの距離の 2 乗の合計。k が増えると必ず下がる'],
        ['エルボー', 'それ以降イナーシャがあまり下がらなくなる k を選ぶ。シルエットスコアで再確認する'],
        ['RFM', '最終購入日（Recency）、購入頻度（Frequency）、購入金額（Monetary）。顧客セグメントの定番の特徴量']
      ],
      pitfalls: [
        'スケーリングしていない特徴量でクラスタリングすること：数値が最も大きい列がすべてを決めてしまいます。',
        '1 回の実行を信じること：悪い初期値だと、より悪い局所最適に終わることがあります。<code>n_init</code> &gt; 1 を使いましょう。',
        '丸いクラスタを無理に当てはめること：k-means はまとまった同じくらいの大きさのグループを前提とします。そうでなければ DBSCAN や混合ガウスモデルを試しましょう。',
        'クラスタ番号で止まること：セグメントは、明確なプロファイルと打ち手があって初めて役に立ちます。'
      ],
      uses: [
        'オファーや呼び戻しキャンペーンのためのマーケティングセグメント',
        '売上パターンが似ている店舗や地域のグループ化',
        '画像の色の圧縮（各中心が 1 つの色）'
      ],
      interview: [
        { q: 'k-means の結果が実行ごとに変わることがあるのはなぜですか？', a: 'k-means は初期の中心に依存する局所最適しか見つけないからです。scikit-learn は k-means++ による初期化で何回か開始し（<code>n_init</code>）、イナーシャが最も小さいものを残します。' },
        { q: 'k はどう選びますか？', a: 'イナーシャのエルボーを探し、シルエットスコアを確認し、何よりもセグメントが安定していてビジネスに役立つかを問います。' }
      ]
    },
    'sklearn-pipelines': {
      facts: [
        ['パイプライン', '(name, step) のリスト。最後以外はすべて <code>fit</code>/<code>transform</code> を持つ必要がある'],
        ['ColumnTransformer', '列のリストごとに別の変換器を適用し、その結果を結合する'],
        ['fit と transform', '<code>fit</code> は学習データから数値を学習し、<code>transform</code> はそれを任意のデータに適用する'],
        ['チューニング', 'グリッドサーチで内部まで指定できる：<code>{"model__C": [0.1, 1, 10]}</code>']
      ],
      pitfalls: [
        '分割前にデータセット全体でスケーラーや補完器を fit すること：テストの情報が学習に漏れます。',
        'テストセットに <code>transform</code> ではなく <code>fit_transform</code> を呼ぶこと。',
        '<code>handle_unknown="ignore"</code> を忘れ、本番環境で新しいカテゴリが現れたときにエラーになること。',
        '前処理を保存せずモデルだけを保存し、本番環境で別の方法でデータを準備してしまうこと。'
      ],
      uses: [
        '生の行を予測に変える 1 つの <code>.joblib</code> ファイルを出荷する',
        'リークのない交差検証とハイパーパラメータ探索',
        '学習用とサービング用のコードを同一に保つ'
      ],
      interview: [
        { q: '前処理をパイプラインに入れるのはなぜですか？', a: 'そうすれば、すべての分割で学習部分だけを使って fit され、予測時にも同じ方法で適用され、モデルと一緒に保存されるからです。' },
        { q: '<code>handle_unknown="ignore"</code> は何をしますか？', a: 'fit の間に見なかったカテゴリを、エラーにせず、すべて 0 としてエンコードします。' }
      ]
    }
  });
})();
