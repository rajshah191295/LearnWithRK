/* Statistics track — descriptive stats, the normal distribution, the central limit theorem,
 * Bayes' theorem, hypothesis testing and correlation as looping, code-synced live animations.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is either computed here from the same fixed data the code shows, or
 * is the real output of that Python code (seeded rng), so stage, captions and comments agree.
 * Each step's end state comes from static data, so fast-forward (a.instant) lands on exactly
 * the same picture as live playback. CSS lives in track.css (every class prefixed `st-`). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p) { return list.map(function (k) { return p + k; }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var num = function (v, dp) { return v.toFixed(dp).replace('-', '−'); };
  var sgn = function (v, dp) { return (v > 0 ? '+' : '') + num(v, dp); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var mean = function (arr) { return sum(arr) / arr.length; };

  /* SVG path whose geometry lives in CSS `d`, so changing it transitions smoothly */
  var pth = function (id, d, cls, extra) {
    return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'' + (extra || '') + '/>';
  };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var seg = function (x1, y1, x2, y2) { return 'M ' + f1(x1) + ' ' + f1(y1) + ' L ' + f1(x2) + ' ' + f1(y2); };
  var on = function (a, list) { a.rm(list, 'st-off'); };
  var off = function (a, list) { a.add(list, 'st-off'); };
  /* a round dot item positioned by its centre */
  var dot = function (id, x, y, s, cls) { return I(id, x - s / 2, y - s / 2, '', { w: s, h: s, cls: 'st-dot ' + cls }); };
  var place = function (a, id, x, y, s) { a.move(id, x - s / 2, y - s / 2); };
  /* polyline through f(x) for x in [x0, x1] */
  var curve = function (x0, x1, dx, fx, fy) {
    var d = '';
    for (var x = x0; x <= x1 + 1e-9; x += dx) d += (d ? ' L ' : 'M ') + f1(fx(x)) + ' ' + f1(fy(x));
    return d;
  };
  /* filled area under f between lo and hi, closed along the baseline */
  var area = function (lo, hi, dx, fx, fy, base) {
    var d = 'M ' + f1(fx(lo)) + ' ' + base, n = Math.max(2, Math.round((hi - lo) / dx));
    for (var k = 0; k <= n; k++) { var x = lo + (hi - lo) * k / n; d += ' L ' + f1(fx(x)) + ' ' + f1(fy(x)); }
    return d + ' L ' + f1(fx(hi)) + ' ' + base + ' Z';
  };
  /* a bar rectangle as a path (so its height can transition through CSS `d`) */
  var rect = function (x0, x1, base, top) {
    return 'M ' + f1(x0) + ' ' + base + ' L ' + f1(x0) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + f1(top) + ' L ' + f1(x1) + ' ' + base + ' Z';
  };
  var npdf = function (x, mu, s) { return Math.exp(-0.5 * Math.pow((x - mu) / s, 2)) / (s * Math.sqrt(2 * Math.PI)); };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + (val || '—') + '</b></div>'; };

  var S = [];

  /* ======================= 1. Descriptive Statistics ======================= */
  var AX = [3, 1, 4, 3, 7, 2, 5, 3], AOUT = 17;
  var ax = function (v) { return 60 + v * 24; };
  var AY = 350;
  var aLvl = AX.map(function (v, i) { return AX.slice(0, i).filter(function (u) { return u === v; }).length; });
  var aOrd = range(8).sort(function (p, q) { return AX[p] - AX[q] || p - q; });
  var aRank = []; aOrd.forEach(function (i, r) { aRank[i] = r; });
  var aMean = mean(AX);                                                   /* 3.5 */
  var aSS = sum(AX.map(function (v) { return (v - aMean) * (v - aMean); }));  /* 24 */
  var AY2 = AX.concat([AOUT]);
  var aMean2 = mean(AY2);                                                 /* 5 */
  var aSS2 = sum(AY2.map(function (v) { return (v - aMean2) * (v - aMean2); })); /* 186 */
  var aSorted = AX.slice().sort(function (p, q) { return p - q; });
  var aMed = (aSorted[3] + aSorted[4]) / 2;                               /* 3 */
  var aChipX = function (s) { return 76 + s * 38; };
  var aStackY = function (i) { return AY - 13 - (i < 8 ? aLvl[i] : 0) * 22; };
  var aRowY = function (i) { return 150 + aRank[i] * 22; };
  var aMeanLine = function (m) { return seg(ax(m), 124, ax(m), AY); };
  var aFulc = function (m) { var x = ax(m); return 'M ' + x + ' 372 L ' + (x - 11) + ' 390 L ' + (x + 11) + ' 390 Z'; };
  var aDev = function (i, full) { var y = aRowY(i); return seg(ax(aMean), y, full ? ax(AX[i]) : ax(aMean), y); };
  S.push({
    id: 'descriptive-stats', title: 'Descriptive Statistics', pillar: 'Describing data', file: 'describe.py',
    tag: 'Sum up a dataset with a <b>centre</b> (mean, median, mode) and a <b>spread</b> (variance, standard deviation).',
    code: [
      'import numpy as np',
      'import pandas as pd',
      '',
      'x = np.array([3, 1, 4, 3, 7, 2, 5, 3])',
      's = pd.Series(x)',
      'x.mean()          # 3.5  balance point',
      'np.median(x)      # 3.0  middle of sorted',
      's.mode()[0]       # 3    most common',
      'd = x - x.mean()  # deviations',
      '(d ** 2).sum()    # 24.0',
      'np.var(x)         # 3.0  = 24 / 8',
      'np.std(x)         # 1.73 ddof=0 population',
      's.std()           # 1.85 ddof=1 sample',
      '',
      'y = np.append(x, 17)  # an outlier',
      'y.mean()          # 5.0  dragged up',
      'np.median(y)      # 3.0  unmoved',
      'np.std(y)         # 4.55 inflated'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 46 ' + AY + ' L 490 ' + AY + '"/>' +
      '<path class="st-tickm" d="' + range(18).map(function (v) { return 'M ' + ax(v) + ' ' + AY + ' L ' + ax(v) + ' ' + (AY + 5); }).join(' ') + '"/>' +
      AX.map(function (v, i) { return pth('a-dev' + i, aDev(i, false), 'st-dev ' + (v < aMean ? 'red' : 'blue') + ' st-off'); }).join('') +
      pth('a-mline', aMeanLine(aMean), 'st-vline blue st-off') +
      pth('a-medline', seg(ax(aMed), 148, ax(aMed), AY), 'st-vline green st-off') +
      pth('a-fulc', aFulc(aMean), 'st-fulc blue st-off')
    ) +
      range(18).map(function (v) { return I('a-tk' + v, ax(v) - 10, AY + 8, String(v), { w: 20, cls: 'st-tick' }); }).join('') +
      I('a-xl', 36, 73, 'x =', { cls: 'st-var' }) +
      AY2.map(function (v, i) { return I('a-c' + i, aChipX(i), 66, String(v), { w: 32, cls: 'st-chip ' + (i < 8 ? 'gray' : 'red') + ' hidden' }); }).join('') +
      I('a-mednote', 76, 104, 'sorted · middle two: (3 + 3) / 2 = <b>3</b>', { cls: 'label hidden' }) +
      AY2.map(function (v, i) { return dot('a-p' + i, ax(v), aStackY(i), 20, (i < 8 ? 'blue' : 'red') + ' hidden'); }).join('') +
      AX.map(function (v, i) { return I('a-dl' + i, 256, aRowY(i) - 7, '', { w: 130, cls: 'st-dl hidden' }); }).join('') +
      I('a-mlab', ax(aMean) + 6, 120, 'mean <b id="a-mv">3.5</b>', { cls: 'st-pill blue hidden' }) +
      I('a-mdlab', ax(aMed) - 92, 144, 'median 3', { w: 86, cls: 'st-pill green hidden' }) +
      I('a-mode', ax(3) - 30, 258, 'mode', { w: 60, cls: 'st-pill amber hidden' }) +
      I('a-card', 520, 60, '<div class="hd">describe x</div>' +
        field('n', 'a-n', '8') + field('mean', 'a-mean') + field('median', 'a-med') + field('mode', 'a-mo') +
        field('Σ (x − x̄)²', 'a-ss') + field('var  ÷ n', 'a-var') +
        field('np.std  ddof=0', 'a-np') + field('s.std() ddof=1', 'a-pd'), { w: 250, cls: 'card blue hidden' }) +
      moral(398, 'Mean and SD feel every outlier; the median barely notices'),
    steps: [
      { line: [3, 4], say: 'Eight values, each a dot on a number line; equal values stack up.', run: function (a) {
        a.show('a-card');
        range(8).forEach(function (i) {
          a.show('a-c' + i);
          a.later(250 + i * 110, function () { a.spawn('a-p' + i, 'a-c' + i); });
        });
      }, wait: 2400 },
      { line: 5, say: 'The <b>mean</b> is the balance point: 28 ÷ 8 = <b>3.5</b>.', run: function (a) {
        on(a, 'a-mline a-fulc'); a.show('a-mlab'); a.set('a-mean', '3.5');
      }, wait: 2400 },
      { line: 6, say: 'The <b>median</b>: sort the values and take the middle — (3 + 3) / 2 = <b>3</b>.', run: function (a) {
        aOrd.forEach(function (i, r) { a.move('a-c' + i, aChipX(r), 66); });
        a.later(700, function () {
          a.add('a-c' + aOrd[3] + ' a-c' + aOrd[4], 'st-hl'); a.show('a-mednote');
          on(a, 'a-medline'); a.show('a-mdlab'); a.set('a-med', '3');
        });
      }, wait: 2700 },
      { line: 7, say: 'The <b>mode</b> is the tallest stack: 3 appears three times.', run: function (a) {
        a.add('a-p0 a-p3 a-p7', 'glow'); tone(a, 'a-p0 a-p3 a-p7', 'amber'); a.show('a-mode'); a.set('a-mo', '3');
      }, wait: 2300 },
      { line: 8, say: 'Spread: each value’s <b>deviation</b> from the mean — negative left, positive right.', run: function (a) {
        a.rm('a-p0 a-p3 a-p7', 'glow'); tone(a, 'a-p0 a-p3 a-p7', 'blue');
        a.hide('a-mode a-mdlab a-mednote'); off(a, 'a-medline');
        AX.forEach(function (v, i) {
          place(a, 'a-p' + i, ax(v), aRowY(i), 20);
          a.text('a-dl' + i, 'd = ' + sgn(v - aMean, 1));
        });
        a.later(600, function () {
          AX.forEach(function (v, i) { on(a, 'a-dev' + i); setD(a, 'a-dev' + i, aDev(i, true)); a.show('a-dl' + i); });
        });
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Square and average: variance = 24 / 8 = <b>3</b>; SD = √3 ≈ <b>1.73</b> (population, numpy).', run: function (a) {
        AX.forEach(function (v, i) { a.set('a-dl' + i, 'd² = ' + String((v - aMean) * (v - aMean))); });
        a.set('a-ss', String(aSS));
        a.later(700, function () { a.set('a-var', num(aSS / 8, 2)); a.set('a-np', num(Math.sqrt(aSS / 8), 2)); });
      }, wait: 3000 },
      { line: 12, say: 'pandas divides by <b>n − 1</b> (sample SD): √(24 / 7) ≈ <b>1.85</b>.', run: function (a) {
        a.set('a-pd', num(Math.sqrt(aSS / 7), 2));
      }, wait: 2500 },
      { line: [14, 15, 16, 17], say: 'An outlier, <b>17</b>, drags the mean 3.5 → <b>5</b> and the SD to 4.55; the median stays <b>3</b>.', run: function (a) {
        off(a, ids(range(8), 'a-dev')); a.hide(ids(range(8), 'a-dl'));
        AX.forEach(function (v, i) { place(a, 'a-p' + i, ax(v), aStackY(i), 20); });
        a.show('a-c8'); a.rm(ids(range(8), 'a-c'), 'st-hl');
        a.later(500, function () { a.spawn('a-p8', [790, aStackY(8)]); a.set('a-n', '9'); });
        a.later(1200, function () {
          setD(a, 'a-mline', aMeanLine(aMean2)); setD(a, 'a-fulc', aFulc(aMean2));
          a.move('a-mlab', ax(aMean2) + 6, 120); a.set('a-mv', '5'); a.set('a-mean', num(aMean2, 1));
          a.set('a-ss', String(aSS2)); a.set('a-var', num(aSS2 / 9, 2));
          a.set('a-np', num(Math.sqrt(aSS2 / 9), 2)); a.set('a-pd', num(Math.sqrt(aSS2 / 8), 2));
        });
        a.later(1900, function () {
          on(a, 'a-medline'); a.show('a-mdlab'); a.add('a-c' + aOrd[4], 'st-hl');
          a.text('a-mednote', 'sorted · middle (5th of 9) = <b>3</b>'); a.show('a-mednote'); a.set('a-med', '3');
        });
      }, wait: 3600 },
      { say: 'Skewed or outlier-prone data? Report the <b>median</b>; the mean tells a tall tale.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Distributions ======================= */
  /* real np.histogram counts of rng = default_rng(0); rng.normal(170, 10, 1000), first 20 / 100 / 1000 */
  var BH = [[0, 1, 0, 2, 5, 3, 5, 2, 2, 0, 0, 0],
    [0, 2, 0, 13, 16, 16, 20, 13, 11, 8, 1, 0],
    [7, 10, 36, 111, 155, 212, 177, 140, 97, 35, 14, 2]];
  var BN = [20, 100, 1000];
  var BFIRST = [171.3, 168.7, 176.4, 171.0, 164.6, 173.6];   /* h[:6].round(1) */
  var bx = function (cm) { return 60 + (cm - 140) * 7; };
  var BB = 320, BK = 4600;
  var by = function (dens) { return BB - dens * BK; };
  var bBar = function (i, c, n) { return rect(bx(140 + 5 * i) + 1.5, bx(145 + 5 * i) - 1.5, BB, n ? by(c / (n * 5)) : BB); };
  var bpdf = function (x) { return npdf(x, 170, 10); };
  var bCurve = curve(140, 200, 0.5, bx, function (x) { return by(bpdf(x)); });
  var bArea = function (lo, hi) { return area(lo, hi, 0.5, bx, function (x) { return by(bpdf(x)); }, BB); };
  var bSet = function (a, k) {
    range(12).forEach(function (i) { setD(a, 'b-bar' + i, bBar(i, BH[k][i], BN[k])); });
    a.set('b-n', String(BN[k]));
  };
  /* skew inset: lognormal(10, 0.6) pdf, sample mean 26,377 > median 22,036 (rng continues from above) */
  var LGW = 220, LGH = 64, LGMAX = 80000;
  var lpdf = function (x) { var s = 0.6, m = 10; return Math.exp(-Math.pow(Math.log(x) - m, 2) / (2 * s * s)) / (x * s * Math.sqrt(2 * Math.PI)); };
  var lPeak = lpdf(Math.exp(10 - 0.36));
  var lx = function (v) { return 4 + v / LGMAX * (LGW - 8); };
  var ly = function (v) { return LGH - 2 - lpdf(v) / lPeak * (LGH - 10); };
  var bBrk = function (id, k, y, txt) {
    return I(id, bx(170 - 10 * k), y, '<span>' + txt + '</span>', { w: bx(170 + 10 * k) - bx(170 - 10 * k), cls: 'st-brk hidden' });
  };
  S.push({
    id: 'distributions', title: 'Distributions', pillar: 'Probability', file: 'normal.py',
    tag: 'Many random draws pile up into a shape; the <b>normal</b> bell is set by its centre μ and width σ.',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      'rng = np.random.default_rng(0)',
      'h = rng.normal(170, 10, size=1000)  # cm',
      'counts, edges = np.histogram(',
      '    h, bins=range(140, 205, 5))',
      '',
      'mu, sigma = 170, 10       # N(μ, σ)',
      'for k in (1, 2, 3):',
      '    lo, hi = mu - k*sigma, mu + k*sigma',
      '    p = (stats.norm.cdf(hi, mu, sigma)',
      '         - stats.norm.cdf(lo, mu, sigma))',
      '    print(k, round(p, 3))  # .683 .954 .997',
      '',
      'z = (185 - mu) / sigma    # 1.5',
      'stats.norm.cdf(z)         # 0.933',
      '',
      'inc = rng.lognormal(10, 0.6, 1000)',
      'inc.mean() > np.median(inc)  # True'
    ].join('\n'),
    html: svg(
      range(12).map(function (i) { return pth('b-bar' + i, bBar(i, 0, 0), 'st-bar gray'); }).join('') +
      pth('b-s3', bArea(140, 200), 'st-shade s3 blue st-off') +
      pth('b-s2', bArea(150, 190), 'st-shade s2 blue st-off') +
      pth('b-s1', bArea(160, 180), 'st-shade s1 blue st-off') +
      pth('b-sz', bArea(140, 185), 'st-shade s2 amber st-off') +
      '<path class="st-axis" d="M 50 ' + BB + ' L 490 ' + BB + '"/>' +
      pth('b-curve', bCurve, 'st-curve blue st-off') +
      pth('b-mu', seg(bx(170), BB, bx(170), by(bpdf(170)) - 18), 'st-vline blue st-off') +
      pth('b-sig', seg(bx(170) + 2, by(bpdf(180)), bx(180) - 2, by(bpdf(180))), 'st-arrow blue st-off', ' marker-end="url(#m-arrow)"') +
      pth('b-z', seg(bx(185), BB, bx(185), by(bpdf(185)) - 26), 'st-vline red st-off')
    ) +
      range(7).map(function (k) { var v = 140 + 10 * k; return I('b-tk' + k, bx(v) - 15, BB + 6, String(v), { w: 30, cls: 'st-tick' }); }).join('') +
      I('b-xl', 456, BB + 22, 'height (cm)', { cls: 'st-tick' }) +
      I('b-mul', bx(170) - 36, by(bpdf(170)) - 42, 'μ = 170', { w: 72, cls: 'st-pill blue hidden' }) +
      I('b-sgl', bx(175) - 30, by(bpdf(180)) - 25, 'σ = 10', { w: 60, cls: 'st-pill blue hidden' }) +
      I('b-zl', bx(185) - 4, by(bpdf(185)) - 52, 'z = 1.5', { w: 66, cls: 'st-pill red hidden' }) +
      I('b-zp', bx(160) - 40, 236, '93.3%', { w: 80, cls: 'st-pct amber hidden' }) +
      bBrk('b-k1', 1, 346, '68.3%') + bBrk('b-k2', 2, 362, '95.4%') + bBrk('b-k3', 3, 378, '99.7%') +
      I('b-card', 520, 60, '<div class="hd">rng.normal(170, 10)</div>' +
        field('samples', 'b-n', '0') + field('μ  mean', 'b-mu-v') + field('σ  std dev', 'b-sg-v'), { w: 250, cls: 'card blue hidden' }) +
      I('b-zc', 520, 206, '<div class="hd">z-score of 185 cm</div>' +
        field('z = (185 − 170) / 10', 'b-zv', '1.5') + field('norm.cdf(1.5)', 'b-zc-v', '0.933'), { w: 250, cls: 'card red hidden' }) +
      I('b-sk', 520, 206, '<div class="hd">skewed: incomes</div>' +
        '<svg class="st-mini" width="' + LGW + '" height="' + LGH + '" viewBox="0 0 ' + LGW + ' ' + LGH + '">' +
        '<path class="st-mcurve" d="' + area(500, LGMAX, 500, lx, ly, LGH - 2) + '"/>' +
        '<path class="st-mline green" d="' + seg(lx(22036), 4, lx(22036), LGH - 2) + '"/>' +
        '<path class="st-mline blue" d="' + seg(lx(26377), 4, lx(26377), LGH - 2) + '"/></svg>' +
        field('<span class="st-key blue"></span>mean', 'b-skm', '26,377') + field('<span class="st-key green"></span>median', 'b-skd', '22,036'),
      { w: 250, cls: 'card amber hidden' }) +
      moral(398, 'Normal data: 68% within 1σ, 95% within 2σ, 99.7% within 3σ'),
    steps: [
      { line: [3, 4, 5, 6], say: 'Draw heights at random; each lands in its 5 cm bin. The first <b>20</b> look lumpy.', run: function (a) {
        a.show('b-card');
        BFIRST.forEach(function (v, k) { a.later(k * 260, function () { a.send('b-card', [bx(v), 300], f1(v)); }); });
        a.later(1500, function () { bSet(a, 0); });
      }, wait: 2900 },
      { line: [4, 5, 6], say: 'After <b>100</b> draws a hump appears around 170 cm.', run: function (a) {
        bSet(a, 1);
      }, wait: 2200 },
      { line: [4, 5, 6], say: 'After <b>1000</b> draws: a smooth, symmetric <b>bell</b>.', run: function (a) {
        bSet(a, 2); tone(a, ids(range(12), 'b-bar'), 'blue');
      }, wait: 2300 },
      { line: 8, say: 'The <b>normal</b> curve fits it: centre <b>μ = 170</b>, width <b>σ = 10</b> cm.', run: function (a) {
        on(a, 'b-curve'); a.add(ids(range(12), 'b-bar'), 'st-faint');
        a.later(500, function () { on(a, 'b-mu b-sig'); a.show('b-mul b-sgl'); a.set('b-mu-v', '170'); a.set('b-sg-v', '10'); });
      }, wait: 2700 },
      { line: [9, 10, 11, 12, 13], say: '<b>68%</b> of values lie within 1σ of the mean: 160–180 cm.', run: function (a) {
        off(a, 'b-sig'); a.hide('b-sgl'); on(a, 'b-s1'); a.show('b-k1'); a.add(ids(range(12), 'b-bar'), 'st-gone');
      }, wait: 2500 },
      { line: [9, 10, 11, 12, 13], say: '<b>95%</b> lie within 2σ (150–190), <b>99.7%</b> within 3σ (140–200).', run: function (a) {
        on(a, 'b-s2'); a.show('b-k2');
        a.later(800, function () { on(a, 'b-s3'); a.show('b-k3'); });
      }, wait: 2800 },
      { line: [15, 16], say: '185 cm is <b>z = 1.5</b> σ above μ; <code>norm.cdf(1.5)</code> = 93.3% are shorter.', run: function (a) {
        off(a, 'b-s1 b-s2 b-s3'); a.hide('b-k1 b-k2 b-k3');
        on(a, 'b-sz b-z'); a.show('b-zl b-zp b-zc');
      }, wait: 3000 },
      { line: [18, 19], say: 'Not everything is a bell: skewed data (incomes) has a long tail, so mean > median.', run: function (a) {
        off(a, 'b-sz b-z'); a.hide('b-zl b-zp b-zc'); a.show('b-sk');
      }, wait: 3000 },
      { say: 'The 68-95-99.7 rule is for normal shapes only — check the shape first.', run: function (a) {
        a.hide('b-k1 b-k2 b-k3'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Central Limit Theorem ======================= */
  /* real output of the code: first rows of rng.choice(die, (10000, 4)) with default_rng(1),
   * and np.histogram of m4 / m16 over 0.25-wide bins centred on 1, 1.25 … 6 */
  var CS = [[3, 4, 5, 6], [1, 1, 5, 6], [2, 2, 6, 3], [2, 5, 2, 3], [4, 4, 1, 1]];
  var CM = CS.map(mean);                       /* 4.5 3.25 3.25 3 2.5 */
  var C4 = [10, 38, 80, 165, 264, 448, 666, 753, 982, 1062, 1164, 1101, 950, 757, 614, 412, 260, 158, 77, 30, 9];
  var C16 = [0, 0, 0, 0, 5, 32, 137, 466, 1092, 1890, 2244, 1982, 1303, 592, 205, 47, 5, 0, 0, 0, 0];
  var CSIG = Math.sqrt(35 / 12);               /* die.std() = 1.708 */
  var cx = function (m) { return 70 + (m - 1) * 80; };
  var CB = 340, CK = 165;
  var cBar = function (k, c) { var m = 1 + k * 0.25; return rect(cx(m) - 9, cx(m) + 9, CB, CB - c / (10000 * 0.25) * CK); };
  var cCurve = function (n) { var s = CSIG / Math.sqrt(n); return curve(1, 6, 0.05, cx, function (m) { return CB - npdf(m, 3.5, s) * CK; }); };
  var cLvl = CM.map(function (m, j) { return CM.slice(0, j).filter(function (u) { return u === m; }).length; });
  var cSample = function (a, j) {
    a.set('c-sh', 'sample ' + (j + 1) + ' · n = 4');
    CS[j].forEach(function (v, k) { a.set('c-d' + k, String(v)); });
    a.set('c-sm', '(' + CS[j].join('+') + ') / 4 = <span>' + CM[j] + '</span>');
    a.later(700, function () { a.spawn('c-k' + j, 'c-sm'); });
  };
  S.push({
    id: 'central-limit', title: 'Central Limit Theorem', pillar: 'Sampling', file: 'clt.py',
    tag: 'Average enough random draws and the <b>averages</b> form a bell — whatever the original shape.',
    code: [
      'import numpy as np',
      '',
      'rng = np.random.default_rng(1)',
      'die = np.arange(1, 7)     # 1..6, flat',
      'mu = die.mean()           # 3.5',
      'sigma = die.std()         # 1.708',
      '',
      'def sample_means(n, reps=10_000):',
      '    rolls = rng.choice(die, (reps, n))',
      '    return rolls.mean(axis=1)',
      '',
      'm4 = sample_means(4)   # 4.5, 3.25, 3.25…',
      'm4.std()      # 0.857 ≈ σ/√4  = 0.854',
      '',
      'm16 = sample_means(16)',
      'm16.std()     # 0.431 ≈ σ/√16 = 0.427'
    ].join('\n'),
    html: svg(
      range(21).map(function (k) { return pth('c-bar' + k, cBar(k, 0), 'st-bar blue'); }).join('') +
      '<path class="st-axis" d="M 50 ' + CB + ' L 490 ' + CB + '"/>' +
      pth('c-cv4', cCurve(4), 'st-curve blue st-off') +
      pth('c-cv16', cCurve(16), 'st-curve purple st-off')
    ) +
      range(6).map(function (k) { return I('c-tk' + k, cx(k + 1) - 10, CB + 6, String(k + 1), { w: 20, cls: 'st-tick' }); }).join('') +
      I('c-xl', 404, CB + 24, 'sample mean x̄', { cls: 'st-tick' }) +
      I('c-pop', 36, 50, '<div class="hd">population: one die</div>' +
        '<div class="st-pop">' + range(6).map(function (k) { return '<i><s></s>' + (k + 1) + '</i>'; }).join('') + '</div>' +
        '<div class="field"><i>μ  σ</i><b>3.5  1.71</b></div>', { w: 206, cls: 'card gray hidden' }) +
      I('c-smp', 262, 50, '<div class="hd" id="c-sh">sample 1 · n = 4</div>' +
        '<div class="st-dice">' + range(4).map(function (k) { return '<b id="c-d' + k + '">?</b>'; }).join('') + '</div>' +
        '<div class="field st-calc"><i>x̄</i><b id="c-sm">—</b></div>', { w: 236, cls: 'card blue hidden' }) +
      CM.map(function (m, j) { return I('c-k' + j, cx(m) - 9, CB - 16 * (cLvl[j] + 1), '', { w: 18, h: 14, cls: 'st-blk hidden' }); }).join('') +
      I('c-se', 520, 56, '<div class="hd">standard error σ/√n</div>' +
        field('σ  (one die)', 'c-sig', num(CSIG, 3)) +
        field('n = 4:  1.708/2', 'c-se4') + field('m4.std()', 'c-s4') +
        field('n = 16: 1.708/4', 'c-se16') + field('m16.std()', 'c-s16'), { w: 250, cls: 'card purple hidden' }) +
      I('c-leg', 520, 280, '<span class="chip blue">n = 4</span> <span class="chip purple">n = 16</span>', { cls: 'hidden' }) +
      moral(398, 'CLT: sample means are ≈ normal around μ, with spread σ/√n'),
    steps: [
      { line: [2, 3, 4, 5], say: 'The population: one fair die. Every face equally likely — flat, <b>not</b> a bell.', run: function (a) {
        a.show('c-pop'); a.flash('c-pop');
      }, wait: 2400 },
      { line: [7, 8, 9, 11], say: 'Roll <b>n = 4</b> dice and average them: 18 / 4 = <b>4.5</b>. Drop that mean into the histogram.', run: function (a) {
        a.show('c-smp'); cSample(a, 0);
      }, wait: 2800 },
      { line: [8, 9, 11], say: 'Again: (1 + 1 + 5 + 6) / 4 = <b>3.25</b>, then 3.25 once more.', run: function (a) {
        cSample(a, 1);
        a.later(1300, function () { cSample(a, 2); });
      }, wait: 3200 },
      { line: [8, 9, 11], say: 'Then 3.0 and 2.5. Highs and lows cancel, so means crowd the middle.', run: function (a) {
        cSample(a, 3);
        a.later(1300, function () { cSample(a, 4); });
      }, wait: 3200 },
      { line: [7, 11], say: '10,000 sample means form a <b>bell</b> centred on μ = 3.5 — though the die is flat.', run: function (a) {
        a.add('c-smp', 'dim'); a.hide(ids(range(5), 'c-k'));
        range(21).forEach(function (k) { setD(a, 'c-bar' + k, cBar(k, C4[k])); });
        a.later(700, function () { on(a, 'c-cv4'); a.show('c-leg'); });
      }, wait: 2800 },
      { line: 12, say: 'Its spread is the <b>standard error</b> σ/√n = 1.708 / √4 = <b>0.854</b> (simulated: 0.857).', run: function (a) {
        a.show('c-se'); a.set('c-se4', '0.854');
        a.later(600, function () { a.set('c-s4', '0.857'); });
      }, wait: 2800 },
      { line: [14, 15], say: 'With <b>n = 16</b> the bell is half as wide: σ/√16 = <b>0.427</b> (simulated: 0.431).', run: function (a) {
        a.add('c-cv4', 'st-ghost');
        range(21).forEach(function (k) { setD(a, 'c-bar' + k, cBar(k, C16[k])); });
        tone(a, ids(range(21), 'c-bar'), 'purple');
        a.later(700, function () { on(a, 'c-cv16'); a.set('c-se16', '0.427'); a.set('c-s16', '0.431'); });
      }, wait: 3000 },
      { say: '4× the sample size → half the standard error. That is why averages are trustworthy.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Bayes' Theorem ======================= */
  var DPOP = 1000, DSICK = 10, DTP = 9, DFP = 99;          /* 1%, 90% sensitivity, 10% false positives */
  var DPOS = DTP + DFP;                                  /* 108 */
  /* deterministic shuffle (Park–Miller LCG) so the sick / positive people are scattered */
  var dOrder = (function () {
    var s = 20240601, o = range(DPOP);
    var rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (var k = DPOP - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)), t = o[k]; o[k] = o[j]; o[j] = t; }
    return o;
  })();
  var dGroup = function (rank) { return rank < DTP ? 'sp' : rank < DSICK ? 'sn' : rank < DSICK + DFP ? 'hp' : 'hn'; };
  var dGrid = '<g id="d-grid" class="st-grid">' + dOrder.map(function (rank, cell) {
    var c = cell % 40, r = Math.floor(cell / 40);
    return '<circle class="' + dGroup(rank) + '" cx="' + (48 + c * 9) + '" cy="' + (70 + r * 9) + '" r="3.2"/>';
  }).join('') + '</g>';
  var dTray = '<g id="d-tray" class="st-tray st-off">' + range(DPOS).map(function (k) {
    var c = k % 36, r = Math.floor(k / 36);
    return '<rect class="' + (k < DTP ? 'sp' : 'hp') + '" x="' + (44 + c * 9) + '" y="' + (330 + r * 9) + '" width="7" height="7" rx="1.5"/>';
  }).join('') + '</g>';
  var dNode = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, h: 30, cls: 'st-node ' + t + ' hidden' }); };
  var dEdge = function (id, x1, y1, x2, y2) { return wire(id, seg(x1, y1, x2, y2), { cls: 'st-edge', marker: 'none' }); };
  var dLab = function (id, x, y, t) { return I(id, x - 20, y - 8, t, { w: 40, cls: 'st-elab hidden' }); };
  S.push({
    id: 'bayes', title: 'Bayes’ Theorem', pillar: 'Probability', file: 'bayes.py',
    tag: 'Update a belief with evidence: P(sick | positive test) depends on how rare the disease is.',
    code: [
      'pop = 1000',
      'prev, sens, fpr = 0.01, 0.90, 0.10',
      '',
      '# count it out',
      'sick = pop * prev            # 10',
      'healthy = pop - sick         # 990',
      'true_pos = sick * sens       # 9',
      'false_pos = healthy * fpr    # 99',
      'positives = true_pos + false_pos  # 108',
      '',
      'true_pos / positives         # 0.0833',
      '',
      "# Bayes' theorem, no counting",
      'p_pos = sens*prev + fpr*(1 - prev)  # .108',
      'sens * prev / p_pos          # 0.0833'
    ].join('\n'),
    html: svg(
      dGrid + dTray +
      dEdge('d-e1', 585, 82, 495, 116) + dEdge('d-e2', 615, 82, 715, 116) +
      dEdge('d-e3', 480, 146, 470, 184) + dEdge('d-e4', 510, 146, 560, 184) +
      dEdge('d-e5', 700, 146, 650, 184) + dEdge('d-e6', 730, 146, 740, 184)
    ) +
      I('d-leg', 44, 22, '<span class="st-lg"><i class="st-sw gray"></i>healthy</span><span class="st-lg"><i class="st-sw red"></i>sick</span>' +
        '<span class="st-lg"><i class="st-sw st-ring"></i>tests +</span>', { cls: 'st-legend hidden' }) +
      I('d-trl', 44, 306, '<b id="d-trn">108</b> positives: <b class="st-red">9 sick</b> + <b>99 healthy</b>', { cls: 'label hidden' }) +
      dNode('d-root', 530, 52, 140, '1000 people', 'gray') +
      dNode('d-sick', 440, 116, 110, '10 sick', 'red') + dNode('d-hlth', 650, 116, 130, '990 healthy', 'gray') +
      dNode('d-sp', 432, 184, 80, '9 test +', 'amber') + dNode('d-sn', 520, 184, 80, '1 test −', 'gray') +
      dNode('d-hp', 610, 184, 80, '99 test +', 'amber') + dNode('d-hn', 698, 184, 80, '891 test −', 'gray') +
      dLab('d-l1', 522, 92, '1%') + dLab('d-l2', 682, 92, '99%') +
      dLab('d-l3', 456, 164, '90%') + dLab('d-l4', 552, 160, '10%') +
      dLab('d-l5', 656, 160, '10%') + dLab('d-l6', 756, 164, '90%') +
      I('d-card', 430, 238, '<div class="hd">P(sick | test +)</div>' +
        field('count', 'd-cnt') + field('P(+)', 'd-ppos') + field('Bayes', 'd-bay'), { w: 350, cls: 'card purple hidden' }) +
      moral(398, 'Rare disease + imperfect test: P(sick | +) is 8.3%, not 90%'),
    steps: [
      { line: 0, say: '<b>1000</b> people are tested for a disease.', run: function (a) {
        a.add('d-grid', 'st-in'); a.show('d-leg d-root');
      }, wait: 2100 },
      { line: [1, 4, 5], say: 'It is rare — prevalence <b>1%</b>: 10 people are sick, 990 are healthy.', run: function (a) {
        a.add('d-grid', 'st-split'); a.show('d-sick d-hlth d-l1 d-l2'); a.draw('d-e1 d-e2');
      }, wait: 2600 },
      { line: 6, say: 'The test catches <b>90%</b> of the sick: <b>9</b> test positive, 1 is missed.', run: function (a) {
        a.add('d-grid', 'st-ts'); a.show('d-sp d-sn d-l3 d-l4'); a.draw('d-e3 d-e4');
      }, wait: 2600 },
      { line: 7, say: 'But it also flags <b>10%</b> of the healthy: <b>99 false positives</b>.', run: function (a) {
        a.add('d-grid', 'st-th'); a.show('d-hp d-hn d-l5 d-l6'); a.draw('d-e5 d-e6');
      }, wait: 2700 },
      { line: 8, say: 'Keep only the positive tests: 9 + 99 = <b>108</b> people.', run: function (a) {
        a.add('d-grid', 'st-count'); on(a, 'd-tray'); a.show('d-trl');
        a.add('d-sn d-hn', 'dim'); a.add('d-sp d-hp', 'glow');
      }, wait: 2700 },
      { line: 10, say: 'Of those 108, only 9 are sick: P(sick | +) = 9 / 108 = <b>8.3%</b>.', run: function (a) {
        a.show('d-card'); a.set('d-cnt', '9 / 108 = 0.0833');
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'Bayes’ theorem gives the same: P(+|sick)·P(sick) / P(+) = 0.009 / 0.108 = <b>0.0833</b>.', run: function (a) {
        a.set('d-ppos', '0.9·0.01 + 0.1·0.99 = 0.108');
        a.later(800, function () { a.set('d-bay', '0.9·0.01 / 0.108 = 0.0833'); tone(a, 'd-card', 'green'); });
      }, wait: 3200 },
      { say: 'The 99 false alarms swamp the 9 true cases — the <b>base rate</b> matters.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Hypothesis Testing ======================= */
  var EO = [52, 48, 55, 50, 47, 53, 49, 51], EN = [56, 52, 59, 50, 55, 57, 51, 56];
  var eMo = mean(EO), eMn = mean(EN);                     /* 50.625, 54.5 */
  var eVar = function (v, m) { return sum(v.map(function (u) { return (u - m) * (u - m); })) / (v.length - 1); };
  var eSp2 = ((EO.length - 1) * eVar(EO, eMo) + (EN.length - 1) * eVar(EN, eMn)) / (EO.length + EN.length - 2);
  var eT = (eMn - eMo) / Math.sqrt(eSp2 * (1 / EO.length + 1 / EN.length));   /* 2.6485 (Student, pooled) */
  var eP = '0.019';                                       /* scipy: 0.01908 two-sided, df = 14 */
  var eCrit = 2.145;                                      /* stats.t.ppf(0.975, 14) */
  var tpdf = function (t) { return 0.3918875 * Math.pow(1 + t * t / 14, -7.5); };
  var ex = function (s) { return 110 + (s - 46) * 20; };
  var tx = function (t) { return 280 + t * 50; };
  var EB = 340, EK = 380;
  var ety = function (t) { return EB - tpdf(t) * EK; };
  var eRowO = 84, eRowN = 128;
  var eLvl = function (arr, i) { return arr.slice(0, i).filter(function (u) { return u === arr[i]; }).length; };
  S.push({
    id: 'hypothesis-testing', title: 'Hypothesis Testing', pillar: 'Inference', file: 'ab_test.py',
    tag: 'Assume “no effect” (H0), then ask how surprising the data would be if that were true.',
    code: [
      'import numpy as np',
      'from scipy import stats',
      '',
      '# time on page (s), 8 users each',
      'old = [52, 48, 55, 50, 47, 53, 49, 51]',
      'new = [56, 52, 59, 50, 55, 57, 51, 56]',
      '',
      '# H0: both layouts, same mean time',
      '# H1: the means differ (two-sided)',
      'np.mean(old), np.mean(new)  # 50.6, 54.5',
      '',
      't, p = stats.ttest_ind(new, old)',
      '# t = 2.65 on a t(df=14) null curve',
      '# p = 0.019, area of both tails',
      '',
      'alpha = 0.05',
      'if p < alpha:',
      '    print("reject H0")',
      'else:',
      '    print("fail to reject H0")'
    ].join('\n'),
    html: svg(
      '<path class="st-axis" d="M 100 152 L 400 152"/>' +
      '<path class="st-tickm" d="' + range(8).map(function (k) { var x = ex(46 + 2 * k); return 'M ' + x + ' 152 L ' + x + ' 157'; }).join(' ') + '"/>' +
      pth('e-mo', seg(ex(eMo), eRowO - 15, ex(eMo), eRowO + 15), 'st-mean gray st-off') +
      pth('e-mn', seg(ex(eMn), eRowN - 31, ex(eMn), eRowN + 15), 'st-mean blue st-off') +
      pth('e-tl', area(-4, -eT, 0.05, tx, ety, EB), 'st-shade s1 red st-off') +
      pth('e-tr', area(eT, 4, 0.05, tx, ety, EB), 'st-shade s1 red st-off') +
      '<path class="st-axis" d="M 70 ' + EB + ' L 490 ' + EB + '"/>' +
      pth('e-null', curve(-4, 4, 0.05, tx, ety), 'st-curve gray st-off') +
      pth('e-cl', seg(tx(-eCrit), EB, tx(-eCrit), 262), 'st-crit amber st-off') +
      pth('e-cr', seg(tx(eCrit), EB, tx(eCrit), 262), 'st-crit amber st-off') +
      pth('e-obs', seg(tx(eT), EB, tx(eT), 250), 'st-vline red st-off') +
      pth('e-obs2', seg(tx(-eT), EB, tx(-eT), 250), 'st-vline red st-dash st-off')
    ) +
      I('e-lo', 36, eRowO - 11, 'old', { w: 50, cls: 'st-chip gray hidden' }) +
      I('e-ln', 36, eRowN - 11, 'new', { w: 50, cls: 'st-chip blue hidden' }) +
      EO.map(function (v, i) { return dot('e-o' + i, ex(v), eRowO - 16 * eLvl(EO, i), 14, 'gray hidden'); }).join('') +
      EN.map(function (v, i) { return dot('e-n' + i, ex(v), eRowN - 16 * eLvl(EN, i), 14, 'blue hidden'); }).join('') +
      range(8).map(function (k) { var v = 46 + 2 * k; return I('e-sk' + k, ex(v) - 12, 159, String(v), { w: 24, cls: 'st-tick' }); }).join('') +
      I('e-sl', 404, 146, 'seconds', { cls: 'st-tick' }) +
      I('e-mol', 410, eRowO - 10, 'x̄ = ' + num(eMo, 1), { cls: 'st-pill gray hidden' }) +
      I('e-mnl', 410, eRowN - 10, 'x̄ = ' + num(eMn, 1), { cls: 'st-pill blue hidden' }) +
      range(9).map(function (k) { return I('e-tk' + k, tx(k - 4) - 12, EB + 6, num(k - 4, 0), { w: 24, cls: 'st-tick' }); }).join('') +
      I('e-tl-x', 420, EB + 24, 't if H0 true', { cls: 'st-tick hidden' }) +
      I('e-tlab', tx(eT) - 36, 224, 't = ' + num(eT, 2), { w: 72, cls: 'st-pill red hidden' }) +
      I('e-plab', tx(eT) + 8, 290, 'p = ' + eP, { cls: 'st-pill red hidden' }) +
      I('e-clab', 74, 234, 'α = 0.05 → ±2.14', { cls: 'st-pill amber hidden' }) +
      I('e-card', 520, 56, '<div class="hd">two-sample t-test</div>' +
        field('H0', 'e-h0', 'μ_new = μ_old') + field('H1', 'e-h1', 'μ_new ≠ μ_old') +
        field('t', 'e-t') + field('p-value', 'e-p') + field('α', 'e-a') + field('decision', 'e-d'), { w: 250, cls: 'card blue hidden' }) +
      I('e-not', 520, 318, '<b>p ≠ P(H0 is true)</b><br>p = P(data this extreme | H0)', { w: 250, cls: 'st-note red hidden' }) +
      moral(398, 'Small p = data unlikely under H0; compare it to an α chosen in advance'),
    steps: [
      { line: [3, 4, 5], say: 'Time on page for 8 users of the <b>old</b> layout and 8 of the <b>new</b> one.', run: function (a) {
        a.show('e-lo e-ln');
        range(8).forEach(function (i) { a.later(i * 90, function () { a.show('e-o' + i + ' e-n' + i); }); });
      }, wait: 2300 },
      { line: [7, 8], say: '<b>H0</b>: the layout changes nothing. <b>H1</b>: the mean time differs.', run: function (a) {
        a.show('e-card');
      }, wait: 2500 },
      { line: 9, say: 'New-layout users stayed 3.9 s longer on average. Real effect, or luck?', run: function (a) {
        on(a, 'e-mo e-mn'); a.show('e-mol e-mnl');
      }, wait: 2500 },
      { line: [11, 12], say: 'If H0 were true, the t statistic would follow this <b>t-distribution</b> (df = 14).', run: function (a) {
        on(a, 'e-null'); a.show('e-tl-x');
      }, wait: 2600 },
      { line: [11, 12], say: 'Our data give <b>t = 2.65</b> — far out in the tail of that curve.', run: function (a) {
        on(a, 'e-obs'); a.show('e-tlab'); a.set('e-t', num(eT, 2));
      }, wait: 2400 },
      { line: 13, say: '<b>p-value</b> = chance of a t at least this extreme, both tails: <b>0.019</b>.', run: function (a) {
        on(a, 'e-obs2 e-tl e-tr'); a.show('e-plab'); a.set('e-p', eP);
      }, wait: 2700 },
      { line: [15, 16, 17], say: 'p = 0.019 < α = 0.05, so <b>reject H0</b>: the new layout likely changes time on page.', run: function (a) {
        on(a, 'e-cl e-cr'); a.show('e-clab'); a.set('e-a', '0.05');
        a.later(700, function () { a.set('e-d', 'reject H0'); a.add('e-d', 'st-ok'); tone(a, 'e-card', 'green'); });
      }, wait: 3000 },
      { line: 13, say: 'A p-value is <b>not</b> the chance H0 is true — only how surprising the data are if it were.', run: function (a) {
        a.show('e-not');
      }, wait: 3000 },
      { say: 'Had p been ≥ 0.05 we would only “fail to reject” H0 — not prove it.', run: function (a) {
        a.hide('e-not'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Correlation vs Causation ======================= */
  var FX = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 2.5, 7.5];
  var FP = [
    { y: [0.4, 3.4, 2.2, 3.8, 3.9, 8.2, 7.1, 6.8, 9.6, 8.2, 3.1, 5.3], t: 'blue', name: 'strong +' },
    { y: [5, 8.5, 2, 6, 9, 3.5, 7.5, 1.5, 5.5, 8, 4, 2.5], t: 'gray', name: 'no pattern' },
    { y: [8.8, 9.2, 8.4, 5.6, 5.0, 2.6, 1.2, 3.7, 5.2, 3.4, 9.2, 4.5], t: 'red', name: 'strong −' }
  ];
  var pearson = function (x, y) {
    var mx = mean(x), my = mean(y), sxy = 0, sxx = 0, syy = 0;
    x.forEach(function (_, i) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); syy += (y[i] - my) * (y[i] - my); });
    return sxy / Math.sqrt(sxx * syy);
  };
  var resid = function (y, x) {     /* y minus its least-squares line on x (np.polyfit deg 1) */
    var mx = mean(x), my = mean(y), sxy = 0, sxx = 0;
    x.forEach(function (_, i) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); });
    var b = sxy / sxx;
    return y.map(function (v, i) { return v - (my + b * (x[i] - mx)); });
  };
  var FTEMP = [14, 16, 18, 19, 21, 22, 24, 25, 27, 28, 30, 32];
  var FICE = [90, 170, 180, 230, 230, 230, 260, 260, 290, 310, 360, 400];
  var FBURN = [3, 2, 4, 5, 8, 7, 6, 7, 8, 10, 9, 12];
  var rIB = pearson(FICE, FBURN), rTI = pearson(FTEMP, FICE), rTB = pearson(FTEMP, FBURN);
  var rPart = pearson(resid(FICE, FTEMP), resid(FBURN, FTEMP));
  var PL = [24, 286, 548], PT = 70;
  var px = function (k, v) { return PL[k] + 24 + v * 18; };
  var py = function (v) { return PT + 196 - v * 18; };
  var fx = function (v) { return 70 + (v - 80) * 0.95; };
  var fy = function (v) { return 330 - v * 20; };
  var fTone = function (t) { return t < 20 ? 'blue' : t < 26 ? 'amber' : 'red'; };
  S.push({
    id: 'correlation', title: 'Correlation vs Causation', pillar: 'Relationships', file: 'correlation.py',
    tag: '<b>r</b> measures how tightly two variables move together — not whether one causes the other.',
    code: [
      'import numpy as np',
      'import pandas as pd',
      '',
      '# Pearson r, from -1 to +1',
      'r = np.corrcoef(x, y)[0, 1]',
      '# panels: +0.90, -0.01, -0.80',
      '',
      'df = pd.read_csv("summer.csv")',
      '# columns: temp, ice_cream, sunburn',
      'df["ice_cream"].corr(df["sunburn"])  # 0.90',
      '',
      'df["temp"].corr(df["ice_cream"])  # 0.97',
      'df["temp"].corr(df["sunburn"])    # 0.93',
      '',
      "# take temperature's effect out of both",
      't = df["temp"]',
      'def resid(col):',
      '    b = np.polyfit(t, df[col], 1)',
      '    return df[col] - np.polyval(b, t)',
      '',
      'resid("ice_cream").corr(resid("sunburn"))',
      '# 0.02: no link once temp is fixed'
    ].join('\n'),
    html: svg(
      FP.map(function (p, k) {
        return '<path id="f-ax' + k + '" class="st-axis thin st-off" d="M ' + (PL[k] + 18) + ' ' + (PT + 202) + ' L ' + (PL[k] + 214) + ' ' + (PT + 202) +
          ' M ' + (PL[k] + 18) + ' ' + (PT + 202) + ' L ' + (PL[k] + 18) + ' ' + (PT + 6) + '"/>';
      }).join('') +
      '<path id="f-axis" class="st-axis st-off" d="M 56 330 L 400 330 M 56 330 L 56 78"/>' +
      wire('f-ti', 'M 612 100 L 522 184', { cls: 'st-cause amber' }) +
      wire('f-tb', 'M 668 100 L 718 184', { cls: 'st-cause amber' }) +
      wire('f-ib', 'M 582 205 L 636 205', { cls: 'st-cause st-q red' })
    ) +
      FP.map(function (p, k) {
        return I('f-pt' + k, PL[k], 48, p.name, { w: 228, cls: 'st-ptitle hidden' }) +
          FX.map(function (x, i) { return dot('f-' + k + '-' + i, px(k, x), py(p.y[i]), 11, p.t + ' hidden'); }).join('') +
          I('f-r' + k, PL[k] + 54, PT + 216, 'r = ' + sgn(pearson(FX, p.y), 2), { w: 120, cls: 'st-pill ' + p.t + ' hidden' });
      }).join('') +
      [100, 200, 300, 400].map(function (v) { return I('f-xt' + v, fx(v) - 15, 336, String(v), { w: 30, cls: 'st-tick hidden' }); }).join('') +
      [0, 4, 8, 12].map(function (v) { return I('f-yt' + v, 30, fy(v) - 7, String(v), { w: 20, cls: 'st-tick hidden' }); }).join('') +
      I('f-xl', 240, 352, 'ice-cream sales / day', { cls: 'st-tick hidden' }) +
      I('f-yl', 60, 56, 'sunburn cases / day', { cls: 'st-tick hidden' }) +
      FICE.map(function (v, i) { return dot('f-s' + i, fx(v), fy(FBURN[i]), 14, 'purple hidden'); }).join('') +
      I('f-temp', 560, 60, 'hot weather', { w: 160, h: 40, cls: 'st-cnode amber hidden' }) +
      I('f-ice', 440, 186, 'ice cream', { w: 140, h: 40, cls: 'st-cnode purple hidden' }) +
      I('f-burn', 640, 186, 'sunburn', { w: 140, h: 40, cls: 'st-cnode purple hidden' }) +
      I('f-q', 590, 160, '?', { w: 36, cls: 'st-qmark hidden' }) +
      I('f-x', 594, 192, '✕', { w: 28, cls: 'st-cross hidden' }) +
      I('f-lti', 494, 124, 'r = ' + num(rTI, 2), { cls: 'st-pill amber hidden' }) +
      I('f-ltb', 704, 124, 'r = ' + num(rTB, 2), { cls: 'st-pill amber hidden' }) +
      I('f-leg', 440, 246, '<span class="st-lg"><i class="st-sw blue"></i>&lt; 20 °C</span><span class="st-lg"><i class="st-sw amber"></i>20–25</span>' +
        '<span class="st-lg"><i class="st-sw red"></i>≥ 26 °C</span>', { cls: 'st-legend hidden' }) +
      I('f-card', 440, 276, '<div class="hd">correlation with sunburn</div>' +
        field('r(ice cream, sunburn)', 'f-rib') + field('…holding temp fixed', 'f-rp'), { w: 340, cls: 'card purple hidden' }) +
      moral(398, 'Correlation ≠ causation: look for the hidden common cause'),
    steps: [
      { line: [3, 4, 5], say: 'Pearson <b>r</b> scores a straight-line trend from −1 to +1. Here r = <b>+0.90</b>: strong, upward.', run: function (a) {
        on(a, 'f-ax0'); a.show('f-pt0');
        FX.forEach(function (_, i) { a.later(i * 70, function () { a.show('f-0-' + i); }); });
        a.later(1000, function () { a.show('f-r0'); });
      }, wait: 2700 },
      { line: [4, 5], say: 'No pattern at all: r = <b>−0.01</b>, essentially 0.', run: function (a) {
        on(a, 'f-ax1'); a.show('f-pt1');
        FX.forEach(function (_, i) { a.later(i * 70, function () { a.show('f-1-' + i); }); });
        a.later(1000, function () { a.show('f-r1'); });
      }, wait: 2500 },
      { line: [4, 5], say: 'One goes up as the other goes down: r = <b>−0.80</b>, strong and negative.', run: function (a) {
        on(a, 'f-ax2'); a.show('f-pt2');
        FX.forEach(function (_, i) { a.later(i * 70, function () { a.show('f-2-' + i); }); });
        a.later(1000, function () { a.show('f-r2'); });
      }, wait: 2600 },
      { line: [7, 8, 9], say: '12 summer days: ice-cream sales vs sunburn cases. r = <b>' + num(rIB, 2) + '</b> — strongly correlated!', run: function (a) {
        off(a, 'f-ax0 f-ax1 f-ax2');
        a.hide('f-pt0 f-pt1 f-pt2 f-r0 f-r1 f-r2 ' + FP.map(function (_, k) { return ids(range(12), 'f-' + k + '-'); }).join(' '));
        a.later(400, function () {
          on(a, 'f-axis'); a.show('f-xt100 f-xt200 f-xt300 f-xt400 f-yt0 f-yt4 f-yt8 f-yt12 f-xl f-yl');
          FICE.forEach(function (_, i) { a.later(i * 60, function () { a.show('f-s' + i); }); });
          a.show('f-card'); a.set('f-rib', num(rIB, 2));
        });
      }, wait: 3000 },
      { line: 9, say: 'So does ice cream <b>cause</b> sunburn? The correlation alone can’t tell us.', run: function (a) {
        a.show('f-ice f-burn f-q'); a.draw('f-ib');
      }, wait: 2600 },
      { line: [11, 12], say: 'A hidden <b>confounder</b>: hot days drive both (r = ' + num(rTI, 2) + ' and ' + num(rTB, 2) + '). Colour = temperature.', run: function (a) {
        a.show('f-temp'); a.draw('f-ti f-tb'); a.show('f-lti f-ltb f-leg');
        FTEMP.forEach(function (t, i) { a.later(i * 60, function () { tone(a, 'f-s' + i, fTone(t)); }); });
      }, wait: 3000 },
      { line: [14, 15, 16, 17, 18, 20, 21], say: 'Remove temperature’s effect from both and r falls to <b>' + num(rPart, 2) + '</b>: no direct link.', run: function (a) {
        a.set('f-rp', num(rPart, 2)); a.hide('f-q'); a.show('f-x'); a.add('f-ib', 'dim');
        tone(a, 'f-card', 'green');
      }, wait: 3000 },
      { say: 'Before claiming “X causes Y”, ask what else could drive both.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.STATS_SCENES = S;
})();
