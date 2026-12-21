/* Anomaly Detection track — z-score & IQR, isolation forest, LOF, DBSCAN noise,
 * one-class SVM, autoencoder reconstruction error and time-series bands, as looping,
 * code-synced live animations. Stage is 800 x 450 px; step `line` values are 0-indexed.
 * All numbers are computed from the fixed data below (z-scores, quantiles, LOF, DBSCAN,
 * rolling stats) or were produced offline by the exact library calls shown in the code
 * (IsolationForest scores, OneClassSVM boundary, autoencoder outputs). Every position comes
 * from fixed per-step data, so fast-forward (a.instant) lands on the same picture. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (text) { return I('moral', 0, 394, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  /* number -> short string with a real minus sign */
  var num = function (v, d) { var s = String(+v.toFixed(d)); return s.replace('-', '−'); };
  var fix = function (v, d) { return v.toFixed(d).replace('-', '−'); };

  /* SVG path whose geometry lives in CSS `d`, so it can transition */
  var pth = function (id, d, cls) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var rect = function (x0, y0, x1, y1) {
    return 'M ' + f1(x0) + ' ' + f1(y0) + ' L ' + f1(x1) + ' ' + f1(y0) + ' L ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x0) + ' ' + f1(y1) + ' Z';
  };
  var poly = function (pts, close) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' ') + (close ? ' Z' : '');
  };
  var on = function (a, list) { a.rm(list, 'an-off'); };
  var off = function (a, list) { a.add(list, 'an-off'); };
  var circ = function (id, cx, cy, r, cls) {
    return '<circle id="' + id + '" class="' + cls + '" cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(r) + '"/>';
  };
  /* a round dot item positioned by its centre */
  var dot = function (id, x, y, s, cls, html) { return I(id, x - s / 2, y - s / 2, html || '', { w: s, h: s, cls: 'an-dot ' + cls }); };
  var place = function (a, id, x, y, s) { a.move(id, x - s / 2, y - s / 2); };
  /* a small text label centred on x */
  var lab = function (id, x, y, txt, w, cls) { return I(id, x - w / 2, y, txt, { w: w, cls: 'an-lab ' + (cls || '') }); };
  var fld = function (label, id, val, lid) {
    return '<div class="field"><i' + (lid ? ' id="' + lid + '"' : '') + '>' + label + '</i><b id="' + id + '">' + val + '</b></div>';
  };
  var dist = function (p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); };

  var S = [];

  /* ======================= 1. Z-Score & IQR ======================= */
  var ZX = [21, 23, 24, 25, 25, 26, 27, 28, 29, 30, 32, 45];
  var ZX2 = ZX.concat([110]);
  var zStats = function (x) {
    var n = x.length, mu = x.reduce(function (s, v) { return s + v; }, 0) / n;
    var sd = Math.sqrt(x.reduce(function (s, v) { return s + (v - mu) * (v - mu); }, 0) / n); /* np.std, ddof=0 */
    var s = x.slice().sort(function (p, q) { return p - q; });
    var q = function (p) { /* np.percentile default: linear interpolation */
      var h = (n - 1) * p, l = Math.floor(h);
      return l + 1 < n ? s[l] + (h - l) * (s[l + 1] - s[l]) : s[l];
    };
    var q1 = q(0.25), q3 = q(0.75), iqr = q3 - q1;
    return { n: n, mu: mu, sd: sd, q1: q1, med: q(0.5), q3: q3, iqr: iqr, lo: q1 - 1.5 * iqr, hi: q3 + 1.5 * iqr,
      z: function (v) { return (v - mu) / sd; } };
  };
  var Z = [zStats(ZX), zStats(ZX2)];
  var ZS = [{ lo: 10, k: 11 }, { lo: 10, k: 4 }]; /* axis 10..50 then 10..120, both 50..490 px */
  var zx = function (v, k) { return 50 + (v - ZS[k].lo) * ZS[k].k; };
  var zSwarm = function (k) { /* stack dots that would overlap */
    var x = k ? ZX2 : ZX, out = [], placed = [];
    x.map(function (_, i) { return i; }).sort(function (i, j) { return x[i] - x[j]; }).forEach(function (i) {
      var px = zx(x[i], k), L = 0;
      while (placed.some(function (p) { return p.L === L && Math.abs(p.x - px) < 13; })) L++;
      placed.push({ x: px, L: L });
      out[i] = { x: px, y: 166 - L * 13 };
    });
    return out;
  };
  var ZP = [zSwarm(0), zSwarm(1)];
  var zBand = function (k) {
    var st = Z[k];
    return [Math.max(50, zx(st.mu - 2.5 * st.sd, k)), Math.min(490, zx(st.mu + 2.5 * st.sd, k))];
  };
  var zBoxD = function (k) { var st = Z[k]; return rect(zx(st.q1, k), 272, zx(st.q3, k), 308); };
  var zMedD = function (k) { var st = Z[k], m = zx(st.med, k); return seg(m, 272, m, 308); };
  var zWhD = function (k) {
    var st = Z[k], lo = zx(st.lo, k), hi = zx(st.hi, k);
    return 'M ' + f1(lo) + ' 290 L ' + f1(zx(st.q1, k)) + ' 290 M ' + f1(zx(st.q3, k)) + ' 290 L ' + f1(hi) + ' 290' +
      ' M ' + f1(lo) + ' 280 L ' + f1(lo) + ' 300 M ' + f1(hi) + ' 280 L ' + f1(hi) + ' 300';
  };
  var zGeo = function (a, k) {
    var st = Z[k], b = zBand(k), m = zx(st.mu, k);
    ZP[k].forEach(function (p, i) { place(a, 'zp' + i, p.x, p.y, 12); });
    setD(a, 'zmu', seg(m, 92, m, 182));
    a.move('zmul', m - 30, 72);
    setD(a, 'zband', rect(b[0], 96, b[1], 182));
    a.move('zbandl', b[1] - 85, 99);
    setD(a, 'zbox', zBoxD(k)); setD(a, 'zmed', zMedD(k)); setD(a, 'zwh', zWhD(k));
    a.move('zq1', zx(st.q1, k) - 12, 254); a.move('zq3', zx(st.q3, k) - 12, 254);
    a.move('zflo', zx(st.lo, k) - 22, 308); a.move('zfhi', zx(st.hi, k) - 22, 308);
    a.text('zflo', num(st.lo, 2)); a.text('zfhi', num(st.hi, 2));
    place(a, 'zfl45', zx(45, k), 290, 12);
    a.move('zc11', ZP[k][11].x - 42, ZP[k][11].y - 34);
  };
  var zPanel = function (a, k) {
    var st = Z[k];
    a.set('z-n', String(st.n)); a.set('z-mu', num(st.mu, 2)); a.set('z-sd', num(st.sd, 2));
  };
  var zTicks = function (k) {
    var t = k ? [20, 40, 60, 80, 100, 120] : [10, 20, 30, 40, 50];
    return t.map(function (v) { return I('zt' + k + '-' + v, zx(v, k) - 16, 188, String(v), { w: 32, cls: 'an-tick' + (k ? ' hidden' : '') }); }).join('');
  };
  var zb0 = zBand(0);
  S.push({
    id: 'zscore-iqr', title: 'Z スコアと IQR', pillar: '統計的手法', file: 'stats_outliers.py',
    tag: '中心から遠い値を検出します。<b>z スコア</b>は標準偏差単位、<b>IQR フェンス</b>は四分位数で測ります。',
    code: [
      'import numpy as np',
      'x = np.array([21, 23, 24, 25, 25, 26,',
      '              27, 28, 29, 30, 32, 45])',
      '# z-score (np.std: population, ddof=0)',
      'mu, sd = x.mean(), x.std()',
      'z = (x - mu) / sd',
      'z_out = np.abs(z) > 2.5   # small n',
      '# IQR (np.percentile: linear interp.)',
      'q1, q3 = np.percentile(x, [25, 75])',
      'iqr = q3 - q1',
      'lo, hi = q1 - 1.5*iqr, q3 + 1.5*iqr',
      'iqr_out = (x < lo) | (x > hi)',
      '',
      'x = np.append(x, 110)   # then rerun'
    ].join('\n'),
    html: svg(
      pth('zband', rect(zb0[0], 96, zb0[1], 182), 'an-band an-off') +
      '<path class="an-axis" d="M 46 182 L 494 182"/>' +
      pth('zmu', seg(zx(Z[0].mu, 0), 92, zx(Z[0].mu, 0), 182), 'an-mu an-off') +
      pth('zwh', zWhD(0), 'an-whisk an-off') +
      pth('zbox', zBoxD(0), 'an-box an-off') +
      pth('zmed', zMedD(0), 'an-med an-off')
    ) +
      I('zl1', 50, 52, 'z-score', { cls: 'label' }) +
      I('zl2', 50, 226, 'box plot', { cls: 'label' }) +
      I('zunit', 444, 206, 'ms', { w: 46, cls: 'an-tick' }) +
      zTicks(0) + zTicks(1) +
      I('zmul', zx(Z[0].mu, 0) - 30, 72, 'μ', { w: 60, cls: 'an-lab hidden' }) +
      I('zbandl', zb0[1] - 85, 99, 'μ ± 2.5σ', { w: 80, cls: 'an-lab an-rt hidden' }) +
      ZX2.map(function (v, i) {
        var p = ZP[i < 12 ? 0 : 1][i];
        return dot('zp' + i, p.x, p.y, 12, 'blue hidden');
      }).join('') +
      I('zc11', ZP[0][11].x - 42, ZP[0][11].y - 34, 'z = 2.88', { w: 84, cls: 'an-zchip red hidden' }) +
      I('zc12', ZP[1][12].x - 42, ZP[1][12].y - 34, 'z = ' + num(Z[1].z(110), 2), { w: 84, cls: 'an-zchip red hidden' }) +
      I('zq1', zx(Z[0].q1, 0) - 12, 254, 'Q1', { w: 24, cls: 'an-lab hidden' }) +
      I('zq3', zx(Z[0].q3, 0) - 12, 254, 'Q3', { w: 24, cls: 'an-lab hidden' }) +
      I('zflo', zx(Z[0].lo, 0) - 22, 308, num(Z[0].lo, 2), { w: 44, cls: 'an-lab hidden' }) +
      I('zfhi', zx(Z[0].hi, 0) - 22, 308, num(Z[0].hi, 2), { w: 44, cls: 'an-lab hidden' }) +
      dot('zfl45', zx(45, 0), 290, 12, 'red hidden') +
      dot('zfl110', zx(110, 1), 290, 12, 'red hidden') +
      I('zpanel', 528, 56, '<div class="hd">latency readings</div>' +
        fld('n', 'z-n', '12') + fld('平均 μ', 'z-mu', '?') + fld('標準偏差 σ', 'z-sd', '?') +
        fld('45 の z', 'z-z', '?') + fld('Q1 · Q3', 'z-q', '?') + fld('IQR', 'z-iqr', '?') +
        fld('fences', 'z-f', '?'), { w: 250, cls: 'card blue hidden' }) +
      moral('z スコアは探している外れ値自身に引きずられる。IQR フェンスはロバスト'),
    steps: [
      { line: [1, 2], say: '数直線上の 12 個の応答時間（ms）。1 つが遅く見えます。', run: function (a) {
        a.show(ids(range(12), 'zp') + ' zpanel');
      }, wait: 2100 },
      { line: 4, say: '平均 <b>μ = 27.92</b>、標準偏差 <b>σ = 5.94</b>（numpy の母集団 σ）。', run: function (a) {
        on(a, 'zmu'); a.show('zmul'); zPanel(a, 0);
      }, wait: 2300 },
      { line: [5, 6], say: 'z = (x − μ)/σ。n = 12 では |z| は 3.18 を超えられないため、<b>|z| > 2.5</b> で区切ります。45 は z = 2.88 → 検出。', run: function (a) {
        on(a, 'zband'); a.show('zbandl');
        a.later(500, function () { tone(a, 'zp11', 'red'); a.add('zp11', 'glow'); a.show('zc11'); a.set('z-z', num(Z[0].z(45), 2)); });
      }, wait: 3000 },
      { line: [8, 9], say: '箱ひげ図（線形補間）: <b>Q1 = 24.75</b>、中央値 26.5、<b>Q3 = 29.25</b>、IQR = 4.5。', run: function (a) {
        on(a, 'zbox zmed'); a.show('zq1 zq3');
        a.set('z-q', num(Z[0].q1, 2) + ' · ' + num(Z[0].q3, 2)); a.set('z-iqr', num(Z[0].iqr, 2));
      }, wait: 2600 },
      { line: [10, 11], say: 'ひげはフェンス Q1 − 1.5·IQR = <b>18</b> と Q3 + 1.5·IQR = <b>36</b> まで伸びます。45 はその外側です。', run: function (a) {
        on(a, 'zwh'); a.show('zflo zfhi'); a.set('z-f', num(Z[0].lo, 2) + ' … ' + num(Z[0].hi, 2));
        a.later(600, function () { a.show('zfl45'); a.add('zfl45', 'glow'); });
      }, wait: 2600 },
      { line: 13, say: '巨大な測定値 <b>110 ms</b> を 1 つ追加すると、平均は 34.23 に跳ね上がり、σ は <b>22.60</b> まで膨らみます。', run: function (a) {
        a.hide(ids([10, 20, 30, 40, 50], 'zt0-') + ' zc11');
        a.rm('zp11 zfl45', 'glow');
        a.show(ids([20, 40, 60, 80, 100, 120], 'zt1-'));
        zGeo(a, 1); zPanel(a, 1);
        a.set('z-q', num(Z[1].q1, 2) + ' · ' + num(Z[1].q3, 2)); a.set('z-iqr', num(Z[1].iqr, 2));
        a.set('z-f', num(Z[1].lo, 2) + ' … ' + num(Z[1].hi, 2));
        a.later(400, function () { a.show('zp12'); a.flash('zp12'); });
      }, wait: 2900 },
      { line: [4, 5, 6], say: '<b>マスキング</b>: 45 の z は 0.48 になり、帯域内に入って見逃されます。検出されるのは 110（z = 3.35）だけです。', run: function (a) {
        tone(a, 'zp11', 'amber'); a.text('zc11', 'z = ' + num(Z[1].z(45), 2)); tone(a, 'zc11', 'amber'); a.show('zc11');
        tone(a, 'zp12', 'red'); a.add('zp12', 'glow'); a.show('zc12');
        a.set('z-z', num(Z[1].z(45), 2) + ' (見逃し)');
      }, wait: 3000 },
      { line: [8, 9, 10, 11], say: '四分位数はほとんど動かない（フェンス 17.5 … 37.5）ため、IQR は 45 と 110 の<b>両方</b>を引き続き検出します。', run: function (a) {
        a.flash('z-q z-iqr z-f', 'changed');
        a.later(500, function () { a.show('zfl110'); a.add('zfl45 zfl110', 'glow'); tone(a, 'zpanel', 'green'); });
      }, wait: 3000 },
      { say: '外れ値が平均を歪めるほど大きい可能性があるときは、IQR（または中央値ベースの z）を使います。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Isolation Forest ======================= */
  var IX = [[3.2, 4.1], [4.0, 4.8], [4.6, 3.9], [3.6, 5.4], [5.1, 4.6], [4.3, 5.9], [2.8, 5.0], [3.9, 3.2],
    [5.4, 5.5], [4.8, 6.6], [2.6, 3.7], [3.4, 6.3], [5.8, 3.6], [4.4, 2.6], [8.8, 8.6], [1.0, 9.0]];
  var iA = 14, iB = 15, iP = 1;
  var ipx = function (x) { return 50 + x * 36; };
  var ipy = function (y) { return 380 - y * 32; };
  /* pre-chosen random cuts (each value lies inside the node's data range, as in iForest) */
  var iWalk = function (p, cuts) {
    var b = { x0: 0, x1: 10, y0: 0, y1: 10 };
    return cuts.map(function (c) {
      var d = c[0] === 0 ? seg(ipx(c[1]), ipy(b.y0), ipx(c[1]), ipy(b.y1)) : seg(ipx(b.x0), ipy(c[1]), ipx(b.x1), ipy(c[1]));
      var v = IX[p][c[0]];
      if (c[0] === 0) { if (v < c[1]) b.x1 = c[1]; else b.x0 = c[1]; } else { if (v < c[1]) b.y1 = c[1]; else b.y0 = c[1]; }
      var n = IX.filter(function (q) { return q[0] >= b.x0 && q[0] < b.x1 && q[1] >= b.y0 && q[1] < b.y1; }).length;
      return { d: d, cell: rect(ipx(b.x0), ipy(b.y1), ipx(b.x1), ipy(b.y0)), n: n, txt: (c[0] ? 'y' : 'x') + (v < c[1] ? ' < ' : ' ≥ ') + c[1] };
    });
  };
  var IWA = iWalk(iA, [[1, 7.6], [0, 6.2]]);
  var IWP = iWalk(iP, [[1, 7.6], [0, 5.0], [1, 3.4], [0, 3.0], [1, 5.7], [0, 4.5], [1, 4.4], [0, 3.8]]);
  var iCut = function (a, w, k, who) {
    setD(a, 'icell', w[k].cell);
    a.set('i-who', who); a.set('i-cut', w[k].txt); a.set('i-n', String(w[k].n)); a.set('i-h', String(k + 1));
  };
  var iRow = function (id, name, va, vp, cls) {
    return '<div class="an-trow ' + (cls || '') + '" id="' + id + '"><i>' + name + '</i><b>' + va + '</b><b>' + vp + '</b></div>';
  };
  S.push({
    id: 'isolation-forest', title: 'Isolation Forest', pillar: '木ベース', file: 'iforest.py',
    tag: '空間をランダムに分割します。<b>外れた点は少ない分割で孤立し</b>、正常な点は多くの分割が必要です。',
    code: [
      'import numpy as np',
      'from sklearn.ensemble import IsolationForest',
      '',
      '# X: 16 points (14 normal + 2 odd ones)',
      'iso = IsolationForest(n_estimators=100,',
      '                      contamination=0.125,',
      '                      random_state=0)',
      'iso.fit(X)',
      '# each tree: random feature + random cut,',
      '# repeated inside each cell; depth h =',
      '# cuts needed to isolate a point',
      '# (depth capped at log2(n); rest estimated)',
      's = -iso.score_samples(X)  # 2**(-E[h]/c)',
      'labels = iso.predict(X)    # -1 = anomaly',
      'print(labels[-2:])         # [-1 -1]'
    ].join('\n'),
    html: svg(
      pth('icell', IWA[0].cell, 'an-cell an-off') +
      '<path class="an-frame" d="' + rect(50, 60, 410, 380) + '"/>' +
      IWA.map(function (w, k) { return wire('ica' + k, w.d, { cls: 'an-cut', marker: 'none' }); }).join('') +
      IWP.slice(1).map(function (w, k) { return wire('icp' + (k + 1), w.d, { cls: 'an-cut', marker: 'none' }); }).join('')
    ) +
      I('ixl', 380, 388, 'x', { cls: 'label' }) + I('iyl', 34, 60, 'y', { cls: 'label' }) +
      IX.map(function (p, i) { return dot('ip' + i, ipx(p[0]), ipy(p[1]), 14, 'blue hidden'); }).join('') +
      lab('ilA', ipx(IX[iA][0]) - 22, ipy(IX[iA][1]) - 9, 'A', 16, 'hidden') +
      lab('ilB', ipx(IX[iB][0]) + 22, ipy(IX[iB][1]) - 9, 'B', 16, 'hidden') +
      lab('ilP', ipx(IX[iP][0]) + 19, ipy(IX[iP][1]) - 8, 'P', 16, 'an-tag hidden') +
      I('ihA', ipx(IX[iA][0]) - 34, ipy(IX[iA][1]) + 12, 'h = 2', { w: 68, cls: 'an-zchip red hidden' }) +
      I('ihP', 54, 212, 'P: h = 8', { w: 84, cls: 'an-zchip purple hidden' }) +
      I('ipanel', 440, 56, '<div class="hd">木 1 · 1 回ずつ分割</div>' +
        fld('following', 'i-who', '—') + fld('cell', 'i-cut', '—') +
        fld('セル内の点', 'i-n', '16') + fld('depth h', 'i-h', '0'), { w: 330, cls: 'card amber hidden' }) +
      I('itab', 440, 56, '<div class="an-trow an-thead"><i>パス長 h</i><b>A</b><b>P</b></div>' +
        iRow('it1', '木 1', '2', '8') + iRow('it2', '木 2', '1', '6') + iRow('it3', '木 3', '3', '7') +
        iRow('it4', '100 本の平均', '2.34', '6.14', 'an-tsum') +
        iRow('it5', 'score s', '0.71', '0.40', 'an-tsum hidden'), { w: 330, cls: 'card purple hidden' }) +
      moral('異常は少数で性質が異なるため、ランダムな分割ですぐに孤立する'),
    steps: [
      { line: 3, say: '16 個の点: 密なクラスタと、孤立した 2 点 <b>A</b> と <b>B</b>。', run: function (a) {
        a.show(ids(range(16), 'ip') + ' ilA ilB');
      }, wait: 2100 },
      { line: [7, 8], say: '木 1 はランダムな特徴量とランダムな分割値 <b>y = 7.6</b> を選びます。', run: function (a) {
        a.show('ipanel'); a.draw('ica0'); on(a, 'icell'); iCut(a, IWA, 0, 'A');
        a.add('ip' + iA, 'glow');
      }, wait: 2400 },
      { line: [8, 9, 10], say: 'もう 1 回 <b>x = 6.2</b> で分割すると A は単独になります。深さ <b>h = 2</b> で孤立します（B も同様）。', run: function (a) {
        a.draw('ica1'); iCut(a, IWA, 1, 'A');
        a.later(600, function () { tone(a, 'ip' + iA, 'red'); a.show('ihA'); });
      }, wait: 2600 },
      { line: [8, 9, 10], say: '次にクラスタの奥にある <b>P</b> を追います。4 回分割しても、まだ 6 点とセルを共有しています。', run: function (a) {
        a.rm('ip' + iA, 'glow'); a.add('ip' + iP, 'glow'); tone(a, 'ip' + iP, 'purple'); a.show('ilP');
        iCut(a, IWP, 0, 'P');
        [1, 2, 3].forEach(function (k, j) { a.later(500 + j * 650, function () { a.draw('icp' + k); iCut(a, IWP, k, 'P'); }); });
      }, wait: 3300 },
      { line: [9, 10], say: 'P が単独になるまでさらに 4 回の分割（7 → 4 → 3 → 2 → 1 点）が必要です: <b>h = 8</b>。', run: function (a) {
        [4, 5, 6, 7].forEach(function (k, j) { a.later(j * 600, function () { a.draw('icp' + k); iCut(a, IWP, k, 'P'); }); });
        a.later(2400, function () { a.show('ihP'); });
      }, wait: 3300 },
      { line: [4, 11], say: '多数のランダムな木で平均すると、A ≈ <b>2.3</b> 回、P ≈ <b>6.1</b> 回です（木 2〜3 は説明用）。', run: function (a) {
        a.hide('ipanel'); a.show('itab'); off(a, 'icell');
      }, wait: 2800 },
      { line: 12, say: 'スコア s = 2<sup>−E[h]/c(16)</sup>、c ≈ 4.70: A → <b>0.71</b>、P → <b>0.40</b>。1 に近いほど異常です。', run: function (a) {
        a.show('it5'); a.flash('it5');
      }, wait: 2900 },
      { line: [5, 13, 14], say: '<code>contamination=0.125</code> は 16 個中上位 2 つのスコアを検出します: A と B → <b>−1</b>。', run: function (a) {
        a.rm('ip' + iP, 'glow');
        tone(a, ids(range(14), 'ip'), 'green');
        tone(a, 'ip' + iA + ' ip' + iB, 'red'); a.add('ip' + iA + ' ip' + iB, 'glow');
      }, wait: 2800 },
      { say: '距離も密度も使いません。ランダムな分割でどれだけ早く点を追い詰められるかだけです。', run: function (a) {
        a.show('moral'); a.hide('ihP');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Local Outlier Factor ======================= */
  var LD = [[2.0, 5.0], [2.4, 5.3], [2.7, 4.9], [2.3, 4.6], [2.8, 5.5], [1.9, 5.6], [2.6, 4.3], [3.1, 5.1], [2.2, 5.9]];
  var LSp = [[6.0, 3.0], [7.6, 2.6], [8.6, 4.0], [6.6, 4.6], [8.0, 5.6], [6.2, 6.2], [7.4, 7.0], [9.0, 7.0]];
  var LX = LD.concat(LSp, [[4.0, 6.4]]);
  var LK = 3, lO = 17, lS = 12;
  var lof = (function () { /* exact LOF (k = 3), same as sklearn's LocalOutlierFactor */
    var n = LX.length, nb = [], kd = [];
    for (var i = 0; i < n; i++) {
      var o = range(n).filter(function (j) { return j !== i; })
        .map(function (j) { return { j: j, d: dist(LX[i], LX[j]) }; })
        .sort(function (p, q) { return p.d - q.d; });
      nb.push(o.slice(0, LK).map(function (e) { return e.j; })); kd.push(o[LK - 1].d);
    }
    var lrd = range(n).map(function (i) {
      return 1 / (nb[i].reduce(function (s, j) { return s + Math.max(kd[j], dist(LX[i], LX[j])); }, 0) / LK);
    });
    var nl = range(n).map(function (i) { return nb[i].reduce(function (s, j) { return s + lrd[j]; }, 0) / LK; });
    return { nb: nb, kd: kd, lrd: lrd, nl: nl, lof: range(n).map(function (i) { return nl[i] / lrd[i]; }) };
  })();
  var LS = 46; /* px per unit, same on both axes so circles are true distances */
  var lx = function (x) { return 40 + x * LS; };
  var ly = function (y) { return 440 - y * LS; };
  var lGlobal = range(LX.length).filter(function (i) { return lof.kd[i] >= lof.kd[lO] - 1e-9; });
  S.push({
    id: 'lof', title: 'Local Outlier Factor（LOF）', pillar: '密度ベース', file: 'lof.py',
    tag: '点の密度を<b>近傍</b>の密度と比較します。全体ではなく局所的な物差しです。',
    code: [
      'from sklearn.neighbors import (',
      '    LocalOutlierFactor)',
      '',
      'lof = LocalOutlierFactor(n_neighbors=3)',
      'labels = lof.fit_predict(X)  # -1 = outlier',
      'scores = -lof.negative_outlier_factor_',
      '',
      '# reach(p, o) = max(k_dist(o), d(p, o))',
      '# lrd(p) = 1 / mean reach to its k nbrs',
      '# LOF(p) = mean lrd(nbrs) / lrd(p)',
      '#   ~1 like its neighbours, >>1 outlier',
      "# contamination='auto': LOF > 1.5 -> -1"
    ].join('\n'),
    html: svg(
      circ('lcO', lx(LX[lO][0]), ly(LX[lO][1]), lof.kd[lO] * LS, 'an-ring an-off') +
      circ('lc9', lx(LX[9][0]), ly(LX[9][1]), lof.kd[9] * LS, 'an-ring an-off') +
      lof.nb[lO].map(function (j) { return wire('lnO' + j, seg(lx(LX[lO][0]), ly(LX[lO][1]), lx(LX[j][0]), ly(LX[j][1])), { cls: 'an-nb', marker: 'none' }); }).join('') +
      lof.nb[lS].map(function (j) { return wire('lnS' + j, seg(lx(LX[lS][0]), ly(LX[lS][1]), lx(LX[j][0]), ly(LX[j][1])), { cls: 'an-nb', marker: 'none' }); }).join('')
    ) +
      LX.map(function (p, i) { return dot('lp' + i, lx(p[0]), ly(p[1]), 12, (i < 9 ? 'blue' : i < 17 ? 'purple' : 'gray') + ' hidden'); }).join('') +
      lab('llO', lx(LX[lO][0]) + 18, ly(LX[lO][1]) - 9, 'O', 16, 'hidden') +
      lab('llS', lx(LX[lS][0]) - 14, ly(LX[lS][1]) - 24, 'S', 16, 'an-tag hidden') +
      I('lkO', lx(LX[lO][0]) - 30, ly(LX[lO][1]) - lof.kd[lO] * LS - 26, num(lof.kd[lO], 2), { w: 60, cls: 'an-zchip amber hidden' }) +
      I('lk9', lx(LX[9][0]) - lof.kd[9] * LS - 66, ly(LX[9][1]) - 12, num(lof.kd[9], 2), { w: 60, cls: 'an-zchip amber hidden' }) +
      I('lleg', 40, 52, '<span class="chip blue">dense</span> <span class="chip purple">sparse</span>', {}) +
      I('lLO', lx(LX[lO][0]) - 6, ly(LX[lO][1]) - 40, 'LOF ' + num(lof.lof[lO], 2), { w: 92, cls: 'an-zchip red hidden' }) +
      I('lLS', lx(LX[lS][0]) - 104, ly(LX[lS][1]) - 12, 'LOF ' + num(lof.lof[lS], 2), { w: 92, cls: 'an-zchip green hidden' }) +
      I('lpanel', 492, 56, '<div class="hd">k = 3 近傍</div>' +
        fld('k-dist(O)', 'l-kd', '?') + fld('lrd(O)', 'l-lrd', '?') + fld('近傍の lrd の平均', 'l-nl', '?') +
        fld('LOF(O)', 'l-lof', '?') + fld('LOF(S)、疎', 'l-los', '?'), { w: 286, cls: 'card blue hidden' }) +
      I('lglob', 492, 290, '<div class="hd">全体ルール: k-dist ≥ ' + num(lof.kd[lO], 2) + '</div>' +
        '<div class="an-note">O <b>と ' + (lGlobal.length - 1) + ' sparse points</b></div>', { w: 286, cls: 'card red hidden' }) +
      moral('LOF ≈ 1: 近傍と同程度に密 · LOF ≫ 1: 局所的な外れ値'),
    steps: [
      { line: [0, 1], say: '<b>密な</b>クラスタ、<b>疎な</b>クラスタ、そして密なクラスタのすぐ外にある点 <b>O</b>。', run: function (a) {
        a.show(ids(range(LX.length), 'lp') + ' llO');
      }, wait: 2300 },
      { line: 3, say: '全体的な考え方: 3 番目の近傍までの距離。O は <b>1.87</b> ですが、疎な点では <b>2.79</b> です。', run: function (a) {
        on(a, 'lcO lc9'); a.show('lkO lk9');
      }, wait: 2800 },
      { line: 3, say: 'O を捕まえる全体共通のしきい値は、<b>正常な疎な点 5 つ</b>も検出してしまいます。', run: function (a) {
        lGlobal.forEach(function (i) { tone(a, 'lp' + i, 'red'); });
        a.show('lglob');
      }, wait: 2600 },
      { line: [7, 8], say: 'LOF は局所的に見ます。O の <b>k = 3</b> 個の最近傍はすべて密なクラスタにあります。', run: function (a) {
        off(a, 'lcO lc9'); a.hide('lkO lk9 lglob');
        range(LX.length).forEach(function (i) { tone(a, 'lp' + i, i < 9 ? 'blue' : i < 17 ? 'purple' : 'gray'); });
        lof.nb[lO].forEach(function (j) { a.draw('lnO' + j); a.add('lp' + j, 'glow'); });
        a.show('lpanel'); a.set('l-kd', num(lof.kd[lO], 3));
      }, wait: 2600 },
      { line: 8, say: 'O からの平均到達可能距離は 1.65 なので、密度は <b>lrd(O) = 0.606</b> です。', run: function (a) {
        a.set('l-lrd', fix(lof.lrd[lO], 3)); tone(a, 'lp' + lO, 'amber');
      }, wait: 2500 },
      { line: [9, 10], say: '近傍は密集しています（lrd の平均 1.599）: LOF(O) = 1.599 / 0.606 = <b>2.64</b>。', run: function (a) {
        a.set('l-nl', fix(lof.nl[lO], 3)); a.later(600, function () { a.set('l-lof', num(lof.lof[lO], 2)); a.show('lLO'); });
      }, wait: 2800 },
      { line: [9, 10], say: '疎な点 <b>S</b>: lrd 0.468、近傍 0.525 → LOF = <b>1.12 ≈ 1</b>。その領域では正常です。', run: function (a) {
        lof.nb[lO].forEach(function (j) { a.rm('lp' + j, 'glow'); a.add('lnO' + j, 'an-faint'); });
        a.show('llS'); a.add('lp' + lS, 'glow');
        lof.nb[lS].forEach(function (j) { a.draw('lnS' + j); });
        a.later(600, function () { a.set('l-los', num(lof.lof[lS], 2)); a.show('lLS'); });
      }, wait: 2900 },
      { line: [4, 11], say: '<code>fit_predict</code>: LOF > 1.5 を満たすのは O だけなので、O だけが <b>−1</b> とラベル付けされます。', run: function (a) {
        a.rm('lp' + lS, 'glow');
        tone(a, 'lp' + lO, 'red'); a.add('lp' + lO, 'glow'); tone(a, 'lpanel', 'green');
      }, wait: 2800 },
      { say: '密度は近傍との相対で判定されるため、密な領域と疎な領域が共存できます。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. DBSCAN noise points ======================= */
  var DX = [[1.6, 5.6], [2.2, 6.1], [2.4, 5.3], [1.8, 4.8], [2.9, 5.8], [3.0, 4.9], [2.4, 4.4], [3.6, 5.4], [4.4, 5.9],
    [6.4, 2.6], [7.0, 3.1], [7.2, 2.3], [6.6, 1.8], [7.8, 2.8], [7.6, 1.6], [8.5, 3.2],
    [5.2, 6.4], [8.8, 6.8], [4.8, 2.4], [1.0, 2.0], [9.2, 1.0]];
  var EPS = 1.0, MINS = 4;
  var db = (function () { /* exact DBSCAN, eps = 1.0, min_samples = 4 (self included) */
    var n = DX.length, nb = range(n).map(function (i) {
      return range(n).filter(function (j) { return dist(DX[i], DX[j]) <= EPS + 1e-9; });
    });
    var core = nb.map(function (l) { return l.length >= MINS; });
    var label = range(n).map(function () { return -1; });
    var waves = [];
    var grow = function (seed, c) {
      var w = [[seed]]; label[seed] = c;
      while (true) {
        var nxt = [];
        w[w.length - 1].forEach(function (p) {
          if (!core[p]) return;
          nb[p].forEach(function (q) { if (label[q] === -1) { label[q] = c; nxt.push(q); } });
        });
        if (!nxt.length) break;
        w.push(nxt);
      }
      return w;
    };
    waves.push(grow(2, 0)); waves.push(grow(11, 1));
    return { nb: nb, core: core, label: label, waves: waves };
  })();
  var DS = 46; /* px per unit on both axes */
  var dpx = function (x) { return 50 + x * DS; };
  var dpy = function (y) { return 420 - y * DS; };
  var dCore = range(DX.length).filter(function (i) { return db.core[i]; });
  var dBorder = range(DX.length).filter(function (i) { return !db.core[i] && db.label[i] >= 0; });
  var dNoise = range(DX.length).filter(function (i) { return db.label[i] < 0; });
  var dWave = function (a, c, t) {
    db.waves[c].forEach(function (w, k) {
      a.later(k * 550, function () { w.forEach(function (i) { tone(a, 'dp' + i, t); a.flash('dp' + i); }); });
    });
  };
  S.push({
    id: 'dbscan', title: 'DBSCAN のノイズ点', pillar: '密度ベース', file: 'dbscan.py',
    tag: 'クラスタは<b>コア点</b>から成長します。どのクラスタからも到達できない点は<b>ノイズ</b>（ラベル −1）です。',
    code: [
      'from sklearn.cluster import DBSCAN',
      '',
      'db = DBSCAN(eps=1.0, min_samples=4)',
      'labels = db.fit_predict(X)',
      '# core: >= 4 points within eps (incl. self)',
      'core = db.core_sample_indices_',
      '# clusters grow outward from core points;',
      "# border points join but don't expand",
      'noise = X[labels == -1]    # anomalies',
      'print(set(labels))         # {0, 1, -1}'
    ].join('\n'),
    html: svg(
      dCore.map(function (i) { return circ('dfc' + i, dpx(DX[i][0]), dpy(DX[i][1]), EPS * DS, 'an-cover an-off'); }).join('') +
      circ('dc2', dpx(DX[2][0]), dpy(DX[2][1]), EPS * DS, 'an-ring an-off') +
      circ('dc8', dpx(DX[8][0]), dpy(DX[8][1]), EPS * DS, 'an-ring an-off')
    ) +
      DX.map(function (p, i) { return dot('dp' + i, dpx(p[0]), dpy(p[1]), 14, 'gray an-hollow hidden'); }).join('') +
      I('dn2', dpx(DX[2][0]) - 26, dpy(DX[2][1]) - 74, '7 ≥ 4', { w: 52, cls: 'an-zchip green hidden' }) +
      I('dn8', dpx(DX[8][0]) - 26, dpy(DX[8][1]) - 74, db.nb[8].length + ' < 4', { w: 52, cls: 'an-zchip red hidden' }) +
      I('dleg', 40, 52, '<span class="an-key"><i class="an-dot gray"></i>コア</span><span class="an-key"><i class="an-dot an-hollow gray"></i>非コア</span>', { cls: 'hidden' }) +
      I('dpanel', 500, 56, '<div class="hd">DBSCAN</div>' +
        fld('eps', 'd-eps', '1.0') + fld('min_samples', 'd-ms', '4') +
        fld('core points', 'd-core', '?') + fld('border points', 'd-bord', '?') + fld('ノイズ（−1）', 'd-noise', '?'), { w: 270, cls: 'card blue hidden' }) +
      I('dlabels', 500, 296, 'ラベル: <b class="an-c0">0</b> ×' + db.label.filter(function (l) { return l === 0; }).length +
        ' · <b class="an-c1">1</b> ×' + db.label.filter(function (l) { return l === 1; }).length +
        ' · <b class="an-cn">−1</b> ×' + dNoise.length, { w: 270, cls: 'an-note an-box-note hidden' }) +
      moral('DBSCAN: 密な領域がクラスタになり、残りが異常'),
    steps: [
      { line: 2, say: 'ラベルのない点。DBSCAN には 2 つの設定値が必要です: <b>eps = 1.0</b> と <b>min_samples = 4</b>。', run: function (a) {
        a.show(ids(range(DX.length), 'dp') + ' dpanel');
      }, wait: 2300 },
      { line: 4, say: 'eps の円を描きます。内側に <b>7 点</b>（自身を含む）≥ 4 → <b>コア</b>点です。', run: function (a) {
        on(a, 'dc2'); a.show('dn2'); a.rm('dp2', 'an-hollow'); a.flash('dp2');
      }, wait: 2600 },
      { line: 4, say: 'ここでは <b>' + db.nb[8].length + ' 点</b>しか内側にありません → コア点ではありません。', run: function (a) {
        on(a, 'dc8'); a.show('dn8'); a.flash('dp8');
      }, wait: 2400 },
      { line: [4, 5], say: 'eps 内に 4 点以上ある点はすべてコア点（塗りつぶし）になります: 21 点中 <b>12</b> 点。', run: function (a) {
        off(a, 'dc2 dc8'); a.hide('dn2 dn8');
        dCore.forEach(function (i, k) { a.later(k * 70, function () { a.rm('dp' + i, 'an-hollow'); }); });
        a.later(900, function () { on(a, ids(dCore, 'dfc')); });
        a.show('dleg'); a.set('d-core', String(dCore.length));
      }, wait: 2800 },
      { line: 6, say: 'クラスタ <b>0</b> はコア点から成長します。近傍が加わり、コアの近傍はさらに拡張を続けます。', run: function (a) {
        dWave(a, 0, 'blue');
      }, wait: 3200 },
      { line: 7, say: 'クラスタ <b>1</b> も同様に成長します。中抜きのメンバーは<b>境界</b>点で、到達はされますが拡張はしません。', run: function (a) {
        dWave(a, 1, 'green');
        a.later(1400, function () { a.set('d-bord', String(dBorder.length)); dBorder.forEach(function (i) { a.add('dp' + i, 'glow'); }); });
      }, wait: 3200 },
      { line: [8, 9], say: 'どのコア点からも到達できない点は単独のまま残ります: ラベル <b>−1</b> = ノイズ、つまり異常です。', run: function (a) {
        dBorder.forEach(function (i) { a.rm('dp' + i, 'glow'); });
        dNoise.forEach(function (i) { tone(a, 'dp' + i, 'red'); a.add('dp' + i, 'glow'); });
        a.set('d-noise', String(dNoise.length)); a.show('dlabels');
      }, wait: 2900 },
      { line: 7, say: '境界点 8 の円内にある孤立点はノイズのままです。境界点は拡張しないためです。', run: function (a) {
        on(a, 'dc8'); a.add('dp16', 'pulse');
      }, wait: 2700 },
      { say: 'クラスタ数の指定は不要で、ノイズも自然に得られます。', run: function (a) {
        a.show('moral'); off(a, 'dc8');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. One-Class SVM ======================= */
  var OX = [[3.0, 5.0], [3.6, 5.8], [4.2, 5.2], [3.4, 4.2], [4.6, 6.2], [5.0, 5.4], [4.0, 4.6], [5.4, 6.4],
    [5.8, 5.6], [4.8, 4.4], [6.2, 6.8], [3.0, 6.0], [5.6, 4.8], [6.6, 6.0], [4.4, 7.0], [3.8, 6.6],
    [2.4, 5.6], [6.0, 4.2], [7.2, 6.6], [5.2, 7.4]];
  var ONEW = [[4.6, 5.6], [7.6, 4.0]];
  /* decision_function = 0 contour of OneClassSVM(kernel="rbf", gamma=0.3, nu) fitted on OX,
   * resampled as radii at 48 equal angles around the data mean (4.71, 5.69) */
  var OC = [4.71, 5.69];
  var OR1 = [2.274, 2.381, 2.417, 2.393, 2.324, 2.214, 2.067, 1.896, 1.724, 1.58, 1.481, 1.429, 1.424, 1.466, 1.555, 1.684,
    1.824, 1.936, 1.995, 2.008, 1.999, 2.0, 2.034, 2.118, 2.26, 2.441, 2.597, 2.656, 2.6, 2.465, 2.303, 2.149,
    2.011, 1.884, 1.762, 1.639, 1.521, 1.415, 1.331, 1.274, 1.247, 1.249, 1.285, 1.359, 1.48, 1.652, 1.869, 2.094];
  var OR3 = [2.162, 2.273, 2.318, 2.31, 2.258, 2.171, 2.052, 1.909, 1.755, 1.609, 1.486, 1.389, 1.32, 1.274, 1.248, 1.238,
    1.24, 1.248, 1.259, 1.275, 1.301, 1.345, 1.417, 1.527, 1.681, 1.87, 2.047, 2.152, 2.165, 2.114, 2.036, 1.952,
    1.869, 1.784, 1.693, 1.594, 1.495, 1.404, 1.33, 1.28, 1.255, 1.256, 1.287, 1.351, 1.454, 1.602, 1.79, 1.991];
  var OSV1 = [3, 14, 15, 16, 17, 18, 19], OSV3 = [3, 9, 12, 13, 14, 15, 16, 17, 18, 19], OOUT3 = [16, 17, 18, 19];
  var opx = function (x) { return 40 + (x - 1.5) * 70; };
  var opy = function (y) { return 420 - (y - 2.5) * 70; };
  var oShape = function (R) {
    return poly(R.map(function (r, k) {
      var t = -Math.PI + k * 2 * Math.PI / 48;
      return [opx(OC[0] + r * Math.cos(t)), opy(OC[1] + r * Math.sin(t))];
    }), true);
  };
  var oLoose = range(48).map(function (k) { /* loose ellipse around all the data */
    var t = -Math.PI + k * 2 * Math.PI / 48, c = Math.cos(t) / 3.1, s2 = Math.sin(t) / 2.15;
    return 1 / Math.sqrt(c * c + s2 * s2);
  });
  var oMix = OR1.map(function (r, k) { return (r + oLoose[k]) / 2; });
  var oSV = function (a, list) {
    a.hide(ids(range(OX.length), 'osv'));
    a.show(ids(list, 'osv'));
  };
  S.push({
    id: 'one-class-svm', title: 'One-Class SVM', pillar: '境界ベース', file: 'ocsvm.py',
    tag: '<b>正常データを囲む</b>滑らかな境界だけを学習します。その外側にあるものは異常です。',
    code: [
      'from sklearn.svm import OneClassSVM',
      '',
      '# X_train: normal behaviour only',
      'oc = OneClassSVM(kernel="rbf", gamma=0.3,',
      '                 nu=0.1)',
      'oc.fit(X_train)',
      'sv = oc.support_vectors_   # on boundary',
      '',
      'X_new = [[4.6, 5.6], [7.6, 4.0]]',
      'oc.predict(X_new)          # [ 1, -1]',
      'oc.decision_function(X_new)',
      '# -> [0.038, -0.294]  (< 0 = outside)',
      '',
      '# nu: max share of training points',
      '# allowed outside the boundary',
      'oc = OneClassSVM(gamma=0.3, nu=0.3)'
    ].join('\n'),
    html: svg(
      pth('obound', oShape(oLoose), 'an-bound an-off')
    ) +
      OX.map(function (p, i) { return I('osv' + i, opx(p[0]) - 12, opy(p[1]) - 12, '', { w: 24, h: 24, cls: 'an-svring hidden' }); }).join('') +
      OX.map(function (p, i) { return dot('op' + i, opx(p[0]), opy(p[1]), 12, 'blue hidden'); }).join('') +
      dot('on0', opx(ONEW[0][0]), opy(ONEW[0][1]), 18, 'an-new gray hidden', '?') +
      dot('on1', opx(ONEW[1][0]), opy(ONEW[1][1]), 18, 'an-new gray hidden', '?') +
      I('onl0', opx(ONEW[0][0]) - 22, opy(ONEW[0][1]) - 35, '+1', { w: 44, cls: 'an-zchip green hidden' }) +
      I('onl1', opx(ONEW[1][0]) - 30, opy(ONEW[1][1]) + 14, '−1', { w: 60, cls: 'an-zchip red hidden' }) +
      I('oleg', 500, 284, '<span class="chip blue">学習データ: 正常のみ</span>', { cls: 'hidden' }) +
      I('opanel', 500, 56, '<div class="hd">OneClassSVM, rbf</div>' +
        fld('gamma', 'o-g', '0.3') + fld('nu', 'o-nu', '0.1') + fld('support vectors', 'o-sv', '?') +
        fld('train points outside', 'o-out', '?') + fld('new points', 'o-new', '—'), { w: 270, cls: 'card blue hidden' }) +
      moral('One-Class SVM: 正常データを包み込み、外側に来たものを検出'),
    steps: [
      { line: 2, say: '学習データには<b>正常</b>な挙動だけが含まれます。異常の例は不要です。', run: function (a) {
        a.show(ids(range(OX.length), 'op') + ' oleg opanel');
      }, wait: 2200 },
      { line: [3, 4, 5], say: '<code>fit()</code> は RBF の境界を探索します。最初は全体をゆるく囲み…', run: function (a) {
        on(a, 'obound');
      }, wait: 2200 },
      { line: 5, say: '…正常領域にぴったり沿うまで締まっていきます。', run: function (a) {
        setD(a, 'obound', oShape(oMix));
        a.later(900, function () { setD(a, 'obound', oShape(OR1)); a.add('obound', 'an-fit'); });
      }, wait: 2600 },
      { line: 6, say: '<b>サポートベクター</b>（丸囲み）は境界上にあり、それらだけが境界を決めます。', run: function (a) {
        oSV(a, OSV1); a.set('o-sv', String(OSV1.length) + ' / 20'); a.set('o-out', '0');
      }, wait: 2600 },
      { line: [8, 9, 10, 11], say: '境界内の新しい点: decision 0.038 > 0 → <code>predict = 1</code>、正常。', run: function (a) {
        a.show('on0');
        a.later(600, function () { tone(a, 'on0', 'green'); a.text('on0', ''); a.show('onl0'); a.set('o-new', '1'); });
      }, wait: 2700 },
      { line: [9, 10, 11], say: '境界外の新しい点: decision −0.294 < 0 → <b>−1</b>、異常。', run: function (a) {
        a.show('on1');
        a.later(600, function () { tone(a, 'on1', 'red'); a.text('on1', ''); a.add('on1', 'glow'); a.show('onl1'); a.set('o-new', '1, −1'); });
      }, wait: 2700 },
      { line: [13, 14, 15], say: '<b>ν = 0.3</b> では最大 30% が外側に出ることを許容します。境界がより狭くなり、学習点 20 個中 4 個が外に出ます。', run: function (a) {
        setD(a, 'obound', oShape(OR3)); a.set('o-nu', '0.3');
        oSV(a, OSV3); a.set('o-sv', String(OSV3.length) + ' / 20');
        a.later(700, function () { tone(a, ids(OOUT3, 'op'), 'amber'); a.set('o-out', '4 (20%)'); });
      }, wait: 3000 },
      { say: 'ν が小さい: 誤報が少ない。ν が大きい: より厳しい境界。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Autoencoder reconstruction ======================= */
  /* outputs/codes from the trained model on the right (torch seed 0, 500 normal waves), rounded */
  var AXN = [7.0, 8.4, 7.9, 5.6, 3.0, 1.6, 2.1, 4.4], AON = [7.0, 8.5, 7.9, 5.6, 3.0, 1.5, 2.1, 4.4], ACN = [-1.0, 0.62, -0.52];
  var AXA = [7.0, 8.4, 7.9, 5.6, 3.0, 9.5, 9.0, 4.4], AOA = [5.1, 4.9, 4.7, 4.7, 4.9, 5.1, 5.3, 5.3], ACA = [-1.0, 0.01, 0.06];
  var ATHR = 0.18;
  var aMse = function (x, o) { return x.reduce(function (s, v, i) { return s + (v - o[i]) * (v - o[i]); }, 0) / x.length; };
  var MSEN = aMse(AXN, AON), MSEA = aMse(AXA, AOA);
  var AB = 250, AK = 17; /* bar baseline and px per unit */
  var aBar = function (p, i, x0) {
    return I(p + i, x0 + i * 27, AB - 170, '<i class="an-ghost" id="' + p + 'g' + i + '"></i><i class="an-fill" id="' + p + 'f' + i + '"></i>', { w: 17, h: 170, cls: 'an-bar blue' }) +
      I(p + 'v' + i, x0 + i * 27 - 5, AB + 5, '', { w: 27, cls: 'an-bval' });
  };
  var aSet = function (a, p, vals, ghost) {
    vals.forEach(function (v, i) {
      a.css(p + 'f' + i, 'height', (v * AK) + 'px');
      a.text(p + 'v' + i, v.toFixed(1));
      if (ghost) a.css(p + 'g' + i, 'height', (ghost[i] * AK) + 'px');
    });
  };
  var aCode = function (a, c) { c.forEach(function (v, k) { a.set('ac' + k, fix(v, 2)); }); };
  S.push({
    id: 'autoencoder', title: 'オートエンコーダの再構成', pillar: '深層学習', file: 'autoencoder.py',
    tag: '圧縮してから再構築します。正常データで学習したオートエンコーダは<b>普段と違うものを再構築できません</b>。',
    code: [
      'import torch',
      'import torch.nn as nn',
      '',
      'ae = nn.Sequential(',
      '    nn.Linear(8, 3), nn.Tanh(),  # encode',
      '    nn.Linear(3, 8))             # decode',
      'opt = torch.optim.Adam(ae.parameters(),',
      '                       lr=1e-2)',
      'mse = nn.MSELoss()',
      'for epoch in range(3000):   # normal only',
      '    loss = mse(ae(X_train), X_train)',
      '    opt.zero_grad()',
      '    loss.backward()',
      '    opt.step()',
      '',
      'with torch.no_grad():',
      '    err = (ae(X_train) - X_train) ** 2',
      '    thr = err.mean(dim=1).quantile(0.99)',
      '    e = ((ae(x) - x) ** 2).mean(dim=1)',
      'print(e > thr)   # True -> anomaly'
    ].join('\n'),
    html: svg(
      '<path class="an-axis" d="M 16 ' + AB + ' L 234 ' + AB + ' M 434 ' + AB + ' L 652 ' + AB + '"/>' +
      '<path id="aenc" class="an-trap an-off" d="M 240 84 L 302 150 L 302 222 L 240 ' + AB + ' Z"/>' +
      '<path id="adec" class="an-trap an-off" d="M 366 150 L 428 84 L 428 ' + AB + ' L 366 222 Z"/>'
    ) +
      I('alx', 22, 52, '入力 x（8 個の値）', { cls: 'label' }) +
      I('alo', 440, 52, '再構成 x̂', { cls: 'label' }) +
      I('ale', 241, 142, 'encoder', { w: 60, cls: 'an-lab hidden' }) +
      I('ald', 367, 142, 'decoder', { w: 60, cls: 'an-lab hidden' }) +
      range(8).map(function (i) { return aBar('ax', i, 22); }).join('') +
      range(8).map(function (i) { return aBar('ao', i, 440); }).join('') +
      range(3).map(function (k) { return I('ac' + k, 307, 151 + k * 24, '·', { w: 56, h: 22, cls: 'an-node purple hidden' }); }).join('') +
      I('acl', 294, 124, 'コード（3）', { w: 80, cls: 'an-lab hidden' }) +
      I('atrain', 22, 290, '<div class="hd">学習 · 正常な波形のみ</div>' +
        fld('epoch', 'a-ep', '0') + fld('学習損失（MSE）', 'a-loss', '—'), { w: 270, cls: 'card purple hidden' }) +
      I('aerr', 318, 290, '<div class="hd">reconstruction error</div>' +
        fld('MSE(x, x̂)', 'a-mse', '?') + fld('しきい値（p99）', 'a-thr', '?'), { w: 220, cls: 'card blue hidden' }) +
      I('averd', 556, 330, 'normal', { w: 124, cls: 'an-verd green hidden' }) +
      moral('正常データの再構築を学習する。再構成誤差が大きい = 異常'),
    steps: [
      { line: [3, 4, 5], say: 'オートエンコーダ: エンコーダが 8 個の値を <b>3 つの数値のコード</b>に圧縮し、デコーダが 8 個に再構築します。', run: function (a) {
        on(a, 'aenc adec'); a.show('ale ald acl ac0 ac1 ac2');
      }, wait: 2600 },
      { line: [9, 10, 11, 12, 13], say: '<b>正常</b>データ（滑らかな波形）だけで学習します。損失は 31.2 から 0.057 に下がります。', run: function (a) {
        a.show('atrain');
        [[1, '31.23'], [100, '8.96'], [1000, '2.66'], [3000, '0.057']].forEach(function (e, k) {
          a.later(k * 550, function () { a.set('a-ep', String(e[0])); a.set('a-loss', e[1]); });
        });
      }, wait: 2900 },
      { line: 18, say: '正常な測定値が届きます: 滑らかな波形です。', run: function (a) {
        a.add('atrain', 'dim');
        aSet(a, 'ax', AXN);
      }, wait: 2000 },
      { line: 18, say: 'エンコーダはそれを 3 つの数値 <b>−1.00, 0.62, −0.52</b> に圧縮します。', run: function (a) {
        a.send([116, 160], [334, 186], '8 → 3');
        a.later(500, function () { aCode(a, ACN); });
      }, wait: 2300 },
      { line: 18, say: 'デコーダはほぼ正確に再構築します（破線 = 入力）: MSE = <b>0.0025</b>。', run: function (a) {
        a.send([334, 186], [542, 160], '3 → 8');
        a.later(500, function () { aSet(a, 'ao', AON, AXN); a.show('aerr'); a.set('a-mse', num(MSEN, 4)); });
      }, wait: 2600 },
      { line: [16, 17, 19], say: 'しきい値 = 学習誤差の 99 パーセンタイル = <b>0.18</b>。0.0025 はそれ未満 → <b>正常</b>。', run: function (a) {
        a.set('a-thr', String(ATHR)); a.show('averd');
      }, wait: 2600 },
      { line: 18, say: '普段と違う測定値: 波形が下がるはずの位置に<b>ピーク</b>があります。', run: function (a) {
        a.hide('averd'); a.set('a-mse', '?');
        aSet(a, 'ax', AXA); tone(a, 'ax5 ax6', 'red');
        aSet(a, 'ao', [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]);
        a.text(ids(range(8), 'aov'), '');
        aCode(a, [0, 0, 0]); a.text('ac0 ac1 ac2', '·');
      }, wait: 2300 },
      { line: [18, 19], say: 'その形を学習したことがないため、平坦な推測を再構築します: MSE = <b>8.05</b> ≫ 0.18 → <b>異常</b>。', run: function (a) {
        a.send([116, 160], [334, 186], '8 → 3');
        a.later(450, function () { aCode(a, ACA); a.send([334, 186], [542, 160], '3 → 8'); });
        a.later(1000, function () {
          aSet(a, 'ao', AOA, AXA); tone(a, ids(range(8), 'ao'), 'red');
          a.set('a-mse', num(MSEA, 2)); tone(a, 'aerr', 'red');
          a.text('averd', '異常'); tone(a, 'averd', 'red'); a.show('averd'); a.add('averd', 'glow');
        });
      }, wait: 3300 },
      { say: '異常のラベルは不要です。十分な数の正常例があれば足ります。', run: function (a) {
        a.show('moral'); a.hide('atrain aerr averd');
      }, wait: 3600 }
    ]
  });

  /* ======================= 7. Time-series anomalies ======================= */
  var TV = [41, 38, 42, 40, 43, 39, 41, 44, 40, 38, 42, 41,
    88, 39, 43, 40, 42, 41, 39, 42, 40, 43, 41, 38, 42, 40, 39, 41, 42, 40,
    60, 63, 61, 64, 62, 60, 63, 61, 62, 64];
  var TL = [40, 41, 39, 42, 40, 41, 43, 39, 40, 42, 41, 40,
    42, 41, 39, 40, 43, 41, 40, 42, 39, 41, 40, 42, 41, 39, 40, 42, 41, 40,
    61, 62, 60, 63, 62, 61, 62, 63, 61, 62]; /* same minutes, one week earlier */
  var TW = 10;
  var ts = (function () { /* pandas rolling(w).mean()/.std() (ddof=1) shifted by 1, and rolling(5).median() */
    var mu = [], sd = [], med = [];
    TV.forEach(function (_, t) {
      if (t >= TW) {
        var w = TV.slice(t - TW, t), m = w.reduce(function (s, v) { return s + v; }, 0) / TW;
        mu[t] = m; sd[t] = Math.sqrt(w.reduce(function (s, v) { return s + (v - m) * (v - m); }, 0) / (TW - 1));
      }
      if (t >= 4) { var q = TV.slice(t - 4, t + 1).sort(function (p, r) { return p - r; }); med[t] = q[2]; }
    });
    var up = mu.map(function (m, t) { return m + 3 * sd[t]; }), lo = mu.map(function (m, t) { return m - 3 * sd[t]; });
    var spike = TV.map(function (v, t) { return t >= TW && (v > up[t] || v < lo[t]); });
    var shift = TV.map(function (v, t) { return t >= TW + 4 && med[t] > up[t - 4]; });
    return { mu: mu, sd: sd, up: up, lo: lo, med: med, spike: spike, shift: shift };
  })();
  var tSpikes = range(TV.length).filter(function (t) { return ts.spike[t]; });       /* 12, 30, 31 */
  var tShift = range(TV.length).filter(function (t) { return ts.shift[t]; })[0];     /* 32 */
  var tx = function (t) { return 50 + t * 11; };
  var ty = function (v) { return 350 - v * 2.6; };
  var tLine = function (vals, from) { return poly(range(vals.length - from).map(function (k) { return [tx(k + from), ty(vals[k + from])]; })); };
  var tBand = function () {
    var u = [], l = [];
    for (var t = TW; t < TV.length; t++) { u.push([tx(t), ty(ts.up[t])]); l.unshift([tx(t), ty(Math.max(0, ts.lo[t]))]); }
    return poly(u.concat(l), true);
  };
  var tReveal = function (a, n) {
    a.css('tclipr', 'width', (tx(n) - 40 + 1) + 'px');
    place(a, 'thead', tx(n), ty(TV[n]), 10);
  };
  var tStream = function (a, from, to, ms) {
    for (var n = from; n <= to; n++) (function (n) { a.later((n - from) * ms, function () { tReveal(a, n); }); })(n);
  };
  var tPanel = function (a, t, status) {
    a.set('t-t', String(t)); a.set('t-v', TV[t] + '%');
    a.set('t-mu', num(ts.mu[t], 1)); a.set('t-band', num(ts.lo[t], 1) + ' … ' + num(ts.up[t], 1));
    a.set('t-st', status);
  };
  var tMark = function (id, t, cls) { return dot(id, tx(t), ty(TV[t]), 14, 'an-alert ' + cls + ' hidden'); };
  S.push({
    id: 'time-series', title: '時系列の異常', pillar: '時系列', file: 'cpu_monitor.py',
    tag: '新しい測定値を、直近の履歴による<b>移動帯域</b>と、先週の同じ時刻とで判定します。',
    code: [
      'import pandas as pd',
      '',
      'cpu = pd.Series(readings)  # 1 per minute',
      'w = 10',
      '# stats of the PREVIOUS 10 readings',
      'mu = cpu.rolling(w).mean().shift(1)',
      'sd = cpu.rolling(w).std().shift(1)  # ddof=1',
      'upper = mu + 3 * sd',
      'lower = mu - 3 * sd',
      'spike = (cpu > upper) | (cpu < lower)',
      '',
      '# level shift: 5-min median vs old band',
      'med5 = cpu.rolling(5).median()',
      'shift = med5 > upper.shift(4)',
      '',
      '# seasonality: same minute last week',
      'lag = cpu.shift(7 * 24 * 60)',
      'resid = cpu - lag     # expected ~0'
    ].join('\n'),
    html: svg(
      '<defs><clipPath id="an-tclip"><rect id="tclipr" class="an-clip" x="40" y="40" height="330" width="0" style="width:0px"/></clipPath></defs>' +
      '<path class="an-grid" d="M 50 ' + ty(50) + ' L 484 ' + ty(50) + ' M 50 ' + ty(100) + ' L 484 ' + ty(100) + '"/>' +
      '<path class="an-axis" d="M 46 ' + ty(0) + ' L 488 ' + ty(0) + ' M 46 ' + ty(0) + ' L 46 ' + ty(100) + '"/>' +
      '<g clip-path="url(#an-tclip)">' +
      '<path id="tband" class="an-tband an-off" d="' + tBand() + '"/>' +
      '<path id="tlast" class="an-tlast an-off" d="' + tLine(TL, 0) + '"/>' +
      '<path id="tmean" class="an-tmean an-off" d="' + tLine(ts.mu, TW) + '"/>' +
      '<path id="tcpu" class="an-tcpu" d="' + tLine(TV, 0) + '"/>' +
      '</g>'
    ) +
      [0, 50, 100].map(function (v) { return I('tyt' + v, 8, ty(v) - 8, v + '%', { w: 34, cls: 'an-tick an-right' }); }).join('') +
      [0, 10, 20, 30].map(function (t) { return I('txt' + t, tx(t) - 16, ty(0) + 6, String(t), { w: 32, cls: 'an-tick' }); }).join('') +
      I('txl', 420, ty(0) + 6, 'minute', { w: 64, cls: 'an-tick' }) +
      I('tyl', 50, 52, 'サーバー CPU %', { cls: 'label' }) +
      dot('thead', tx(0), ty(TV[0]), 10, 'an-head blue') +
      tSpikes.map(function (t) { return tMark('tm' + t, t, 'red'); }).join('') +
      tMark('tm' + tShift, tShift, 'amber') +
      I('tsp', tx(12) + 12, ty(88) - 12, 'spike', { w: 60, cls: 'an-zchip red hidden' }) +
      I('tsh', tx(tShift) - 54, ty(TV[tShift]) - 44, 'level shift', { w: 108, cls: 'an-zchip amber hidden' }) +
      I('tlw', tx(30) - 40, ty(TL[39]) + 26, 'last week', { w: 92, cls: 'an-zchip gray hidden' }) +
      I('tpanel', 510, 56, '<div class="hd">移動ウィンドウ、w = 10</div>' +
        fld('minute', 't-t', '—') + fld('cpu', 't-v', '—') + fld('平均（直前 10）', 't-mu', '—', 't-mul') +
        fld('帯域 ± 3σ', 't-band', '—', 't-bandl') + fld('status', 't-st', '—'), { w: 262, cls: 'card blue hidden' }) +
      moral('各測定値を直近の履歴と、先週の同じ時刻と比較する'),
    steps: [
      { line: 2, say: 'サーバー CPU %、1 分ごとに 1 件の測定値がストリームで届きます。', run: function (a) {
        tStream(a, 0, 11, 110);
      }, wait: 2300 },
      { line: [3, 4, 5], say: '<b>直前 10</b> 分間の移動平均です（ずらしてあるので、測定値が自身を判定することはありません）。', run: function (a) {
        on(a, 'tmean');
      }, wait: 2500 },
      { line: [6, 7, 8], say: '帯域 = 平均 ± 3σ（pandas の std、ddof=1）: 11 分目では 34.5 … 46.9 の範囲です。', run: function (a) {
        on(a, 'tband'); a.show('tpanel'); tPanel(a, 11, 'normal');
      }, wait: 2700 },
      { line: 9, say: '12 分目は <b>88%</b> に跳ね上がり、帯域の上限 46.5 を大きく超えます → <b>スパイクのアラート</b>。', run: function (a) {
        tStream(a, 12, 12, 0);
        a.later(400, function () { a.show('tm12 tsp'); a.add('tm12', 'glow'); tPanel(a, 12, 'アラート'); tone(a, 'tpanel', 'red'); });
      }, wait: 2700 },
      { line: [5, 6], say: 'この 1 回のスパイクで、その後 10 分間 σ が約 15 に膨らみ、帯域が大きく広がります。', run: function (a) {
        a.rm('tm12', 'glow'); tone(a, 'tpanel', 'blue');
        tStream(a, 13, 29, 90);
        tPanel(a, 20, 'normal');
      }, wait: 3000 },
      { line: 9, say: '30 分目に CPU が約 62 に上昇します。アラートが 2 回出た後、帯域は新しい水準を吸収します。', run: function (a) {
        tStream(a, 30, 31, 400);
        a.later(450, function () { a.show('tm30 tm31'); tPanel(a, 31, 'アラート'); tone(a, 'tpanel', 'red'); });
      }, wait: 2900 },
      { line: [11, 12, 13], say: '<b>レベルシフト</b>: 32 分目に、直近 5 分の中央値（60）が以前の帯域の上限（45.2）を上回ります。', run: function (a) {
        tone(a, 'tpanel', 'amber');
        tStream(a, 32, 39, 120);
        a.show('tm' + tShift + ' tsh');
        a.set('t-t', String(tShift)); a.set('t-v', TV[tShift] + '%');
        a.text('t-mul', '直近 5 件の中央値'); a.set('t-mu', String(ts.med[tShift]));
        a.text('t-bandl', '4 分前の帯域上限'); a.set('t-band', num(ts.up[tShift - 4], 1)); a.set('t-st', 'レベルシフト');
      }, wait: 3000 },
      { line: [15, 16, 17], say: '<b>季節性</b>: 先週の同じ時間帯も約 62 に上昇していました。定期ジョブなので resid ≈ 0 です。', run: function (a) {
        on(a, 'tlast'); a.show('tlw');
        tone(a, 'tpanel', 'green');
        a.text('t-mul', 'same minute last week'); a.set('t-mu', TL[tShift] + '%');
        a.text('t-bandl', 'resid = cpu − lag'); a.set('t-band', String(TV[tShift] - TL[tShift]));
        a.set('t-st', 'expected');
      }, wait: 3200 },
      { say: '真の異常として残るのは 88% のスパイク（resid +46）だけです。', run: function (a) {
        a.show('moral');
        a.add('tm12', 'glow');
      }, wait: 3600 }
    ]
  });

  window.ANOMALY_SCENES = S;
})();
