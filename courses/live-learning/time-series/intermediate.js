/* Time Series track: Intermediate lessons (level 'mid'): decomposition, stationarity & differencing,
 * autocorrelation & the ARIMA idea, exponential smoothing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies and figures are fictional examples (Kumo Coffee is a made-up café chain in Tokyo).
 * Every number on stage comes from the fixed data below; a check throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and lines).
 * Every class and id starts with tms- (shared chart CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
  var mean = function (v) { return sum(v) / v.length; };
  /* chart box b = { x, y, w, h, lo, hi, n }: stage px, value range lo..hi, n points across the width */
  var X = function (b, i) { return b.x + (b.n < 2 ? 0 : i * b.w / (b.n - 1)); };
  var Y = function (b, v) { return b.y + b.h - (v - b.lo) / (b.hi - b.lo) * b.h; };
  var pathOf = function (b, vals, from) {
    var d = '';
    vals.forEach(function (v, i) {
      if (v === null || v === undefined) return;
      d += (d ? ' L' : 'M') + X(b, i + (from || 0)).toFixed(1) + ' ' + Y(b, v).toFixed(1);
    });
    return d;
  };
  var ln = function (id, b, vals, cls, from) { return wire(id, pathOf(b, vals, from), { cls: 'tms-ln ' + cls, marker: 'none' }); };
  var axes = function (b, ticks, xl) {
    var s = '<path class="tms-ax" d="M' + b.x + ' ' + (b.y + b.h) + ' H' + (b.x + b.w) + '"/>';
    ticks.forEach(function (t) {
      var y = Y(b, t).toFixed(1);
      s += '<path class="tms-grid" d="M' + b.x + ' ' + y + ' H' + (b.x + b.w) + '"/>' +
        '<text class="tms-tx r" x="' + (b.x - 6) + '" y="' + (+y + 3.5) + '">' + t + '</text>';
    });
    (xl || []).forEach(function (p) {
      s += '<text class="tms-tx c" x="' + X(b, p[0]).toFixed(1) + '" y="' + (b.y + b.h + 14) + '">' + p[1] + '</text>';
    });
    return s;
  };
  var dots = function (pre, b, vals, cls, from) {
    return vals.map(function (v, i) {
      return v === null ? '' : '<circle id="' + pre + i + '" class="tms-pt ' + cls + '" cx="' + X(b, i + (from || 0)).toFixed(1) +
        '" cy="' + Y(b, v).toFixed(1) + '" r="3.2"/>';
    }).join('');
  };
  var painter = function (ALL, WIRES) {
    return function (a, shown) {
      var on = shown.split(/\s+/);
      var offI = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      var offW = WIRES.filter(function (id) { return on.indexOf(id) < 0; });
      if (offI.length) a.hide(offI);
      if (offW.length) a.rm(offW, 'drawn');
      var onI = on.filter(function (id) { return ALL.indexOf(id) >= 0; });
      var onW = on.filter(function (id) { return WIRES.indexOf(id) >= 0; });
      if (onI.length) a.show(onI);
      if (onW.length) a.draw(onW);
    };
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var stat = function (id, x, y, w, label, val) {
    return I(id, x, y, '<i>' + label + '</i><b id="' + id + 'v">' + val + '</b>', { w: w, cls: 'tms-stat hidden' });
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tms-note hidden' }); };
  var note = function (a, id, tn, html) { tone(a, id, tn); a.text(id + 't', html); };
  var WEEK = ['wk 1', 'wk 2', 'wk 3', 'wk 4'];
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var weekTicks = WEEK.map(function (w, k) { return [k * 7 + 3, w]; });

  var S = [];
  var r1 = function (v) { return v.toFixed(1); };

  /* ======================= 1. Classical decomposition ======================= */
  var DC_Y = [183, 183, 196, 200, 223, 237, 220, 189, 205, 209, 213, 235, 248, 241,
    210, 212, 226, 225, 247, 266, 253, 221, 231, 233, 247, 258, 283, 262];
  var DC_TRUE = [-20, -15, -10, -5, 10, 30, 10];
  var DC_TR = DC_Y.map(function (_, i) { return i < 3 || i > 24 ? null : mean(DC_Y.slice(i - 3, i + 4)); });
  var DC_DE = DC_Y.map(function (y, i) { return DC_TR[i] === null ? null : y - DC_TR[i]; });
  var DC_RAW = range(7).map(function (d) {
    var v = DC_DE.filter(function (x, i) { return i % 7 === d && x !== null; });
    return mean(v);
  });
  var DC_SHIFT = mean(DC_RAW);
  var DC_SE = DC_RAW.map(function (s) { return s - DC_SHIFT; });
  var DC_RES = DC_Y.map(function (y, i) { return DC_TR[i] === null ? null : y - DC_TR[i] - DC_SE[i % 7]; });
  var DC_RV = DC_RES.filter(function (v) { return v !== null; });
  if (r1(DC_TR[3]) !== '206.0' || r1(DC_TR[24]) !== '247.9' || DC_SE.map(r1).join() !== '-21.6,-14.0,-9.5,-5.9,13.0,26.0,11.9' ||
    sum(DC_RAW).toFixed(2) !== '1.06' || DC_SHIFT.toFixed(2) !== '0.15' ||
    r1(Math.min.apply(null, DC_RV)) !== '-4.1' || r1(Math.max.apply(null, DC_RV)) !== '5.0') throw new Error('ts-decomposition: data drifted');
  var DC_B = { x: 62, y: 44, w: 440, h: 150, lo: 170, hi: 300, n: 28 };
  var DC_Z = 292, DC_K = 1.6;   /* lower panel: zero line y, px per cup */
  var dcBars = function (gid, vals, cls) {
    return '<g id="' + gid + '" class="hidden">' + vals.map(function (v, t) {
      if (v === null) return '';
      var h = Math.max(1, Math.abs(v) * DC_K);
      return '<rect class="tms-bar ' + cls + '" x="' + (X(DC_B, t) - 5).toFixed(1) + '" y="' + (v > 0 ? DC_Z - h : DC_Z).toFixed(1) + '" width="10" height="' + h.toFixed(1) + '" rx="2"/>';
    }).join('') + '</g>';
  };
  var DC_SZ = 122, DC_SK = 1.5;   /* season panel: zero line y, px per cup */
  var dcSeason = function (gid, vals, cls, dx, w) {
    return '<g id="' + gid + '" class="hidden">' + vals.map(function (v, d) {
      var x = 584 + d * 28 + dx, h = Math.abs(v) * DC_SK;
      return '<rect class="' + cls + '" x="' + x + '" y="' + (v > 0 ? DC_SZ - h : DC_SZ).toFixed(1) + '" width="' + w + '" height="' + h.toFixed(1) + '" rx="2"/>';
    }).join('') + '</g>';
  };
  var dcDays = '<path class="tms-ax" d="M574 ' + DC_SZ + ' H782"/>' + DAYS.map(function (d, k) {
    return '<text class="tms-tx c" x="' + (594 + k * 28) + '" y="' + (DC_SZ + 56) + '">' + d + '</text>';
  }).join('');
  var DC_ALL = ['tms-dc-dots', 'tms-dc-dg', 'tms-dc-rg', 'tms-dc-zl', 'tms-dc-lh', 'tms-dc-sg', 'tms-dc-tg', 'tms-dc-sp', 'tms-dc-sh', 'tms-dc-key', 'tms-dc-n', 'tms-dc-moral'];
  var DC_W = ['tms-dc-raw', 'tms-dc-tr'];
  var dcPaint = painter(DC_ALL, DC_W);
  var dcLow = function (a, html) { a.text('tms-dc-lh', html); };

  S.push({
    level: 'mid', id: 'ts-decomposition', title: 'Classical Decomposition', pillar: 'Decomposition', file: 'decompose.py',
    tag: 'Recover the trend, the seasonal effects and the residual from the data alone: <b>average</b> for the trend, <b>group by weekday</b> for the season, and check what is left.',
    code: [
      '# Shibuya cups again: recover the parts from the data alone',
      'cups = [183, 183, 196, 200, 223, 237, 220, 189, 205, 209,',
      '        213, 235, 248, 241, 210, 212, 226, 225, 247, 266,',
      '        253, 221, 231, 233, 247, 258, 283, 262]',
      'n = len(cups)',
      'trend = [None] * 3 + [sum(cups[i - 3:i + 4]) / 7',
      '                      for i in range(3, n - 3)] + [None] * 3',
      'print(round(trend[3], 1), round(trend[24], 1))  # 206.0 247.9',
      'detr = [c - t if t is not None else None for c, t in zip(cups, trend)]',
      'season = []',
      'for d in range(7):  # Mon..Sun',
      '    vals = [v for i, v in enumerate(detr) if i % 7 == d and v is not None]',
      '    season.append(sum(vals) / len(vals))',
      'shift = sum(season) / 7  # 0.15: make the 7 effects sum to 0',
      'season = [s - shift for s in season]',
      'print([round(s, 1) for s in season])',
      '# [-21.6, -14.0, -9.5, -5.9, 13.0, 26.0, 11.9]',
      'resid = [c - t - season[i % 7] for i, (c, t) in',
      '         enumerate(zip(cups, trend)) if t is not None]',
      'print(round(min(resid), 1), round(max(resid), 1))  # -4.1 5.0'
    ].join('\n'),
    html: svg(axes(DC_B, [200, 250, 300], weekTicks) +
        ln('tms-dc-raw', DC_B, DC_Y, 'blue thin') + ln('tms-dc-tr', DC_B, DC_TR, 'amber fat') +
        '<g id="tms-dc-dots" class="hidden">' + dots('tms-dc-d', DC_B, DC_Y, 'blue') + '</g>' +
        '<path id="tms-dc-zl" class="tms-ax hidden" d="M' + DC_B.x + ' ' + DC_Z + ' H' + (DC_B.x + DC_B.w) + '"/>' +
        dcBars('tms-dc-dg', DC_DE, 'purple') + dcBars('tms-dc-rg', DC_RES, 'gray') +
        '<g id="tms-dc-sp" class="hidden">' + dcDays + '</g>' +
        dcSeason('tms-dc-tg', DC_TRUE, 'tms-zone gray', 0, 20) + dcSeason('tms-dc-sg', DC_SE, 'tms-bar purple', 3, 14)) +
      I('tms-dc-hl', 62, 12, 'Kumo Coffee Shibuya · <b>cups per day</b>', { cls: 'tms-lbl' }) +
      I('tms-dc-lh', 62, 226, '', { cls: 'tms-lbl hidden' }) +
      I('tms-dc-sh', 560, 12, '<b>seasonal effect</b> by weekday', { cls: 'tms-lbl purple hidden' }) +
      I('tms-dc-key', 560, 34, '<span class="purple"><i></i>estimated</span><span class="gray"><i></i>true</span>', { cls: 'tms-key hidden' }) +
      noteBox('tms-dc-n', 560, 196, 220) +
      moral('tms-dc-moral', 'Trend by averaging, season by grouping; the residual says if it worked'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Back to the Shibuya store. This time nobody tells us the trend or the season: we have to recover them from the numbers alone.', run: function (a) {
        dcPaint(a, 'tms-dc-raw tms-dc-dots');
      }, wait: 3200 },
      { line: [4, 5, 6, 7], say: 'Step 1, the <b>trend</b>: a centred 7-day average. Each window holds one full week, so the weekly pattern cancels. The first and last 3 days get no value.', run: function (a) {
        dcPaint(a, 'tms-dc-raw tms-dc-dots tms-dc-tr');
      }, wait: 3600 },
      { line: [8], say: 'Step 2, <b>detrend</b>: subtract the trend from each day. What is left is season plus noise, swinging around zero.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-dg tms-dc-lh');
        dcLow(a, '<b>detrended</b> = cups − trend');
      }, wait: 3200 },
      { line: [9, 10, 11, 12], say: 'Step 3, the <b>seasonal effect</b>: average the detrended values of each weekday. Saturday comes out at +26.0, Monday at −21.6.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-dg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh');
        dcLow(a, '<b>detrended</b> = cups − trend');
      }, wait: 3600 },
      { line: [13, 14, 15, 16], say: 'The 7 effects should add up to zero, or the season would quietly move the level. Here they add up to 1.06, so subtract 0.15 from each.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-dg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh tms-dc-n');
        dcLow(a, '<b>detrended</b> = cups − trend');
        note(a, 'tms-dc-n', 'purple', 'Centred effects: Mon −21.6 · Tue −14.0 · Wed −9.5 · Thu −5.9 · Fri +13.0 · Sat +26.0 · Sun +11.9. Sum = 0.');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'Step 4, the <b>residual</b>: cups − trend − season. It stays between −4.1 and +5.0 with no weekly shape left, a sign that the decomposition worked.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh');
        dcLow(a, '<b>residual</b> = cups − trend − season');
      }, wait: 3600 },
      { line: [15, 16], say: 'We built this series ourselves, so we can check. The true Saturday effect was +30; we estimated +26.0. Three weeks of noisy data give estimates, not exact truths.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-tg tms-dc-sh tms-dc-key');
        dcLow(a, '<b>residual</b> = cups − trend − season');
      }, wait: 3800 },
      { line: [5, 6], say: 'Classical decomposition is a fine first look. In practice <b>STL</b> is the usual tool: it is robust to outliers and lets the season change slowly.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-tg tms-dc-sh tms-dc-key tms-dc-n');
        dcLow(a, '<b>residual</b> = cups − trend − season');
        note(a, 'tms-dc-n', 'amber', 'Limits of the classic method: no trend for the first and last 3 days, one fixed season, and outliers leak into the averages. <b>STL</b> (and MSTL for several seasons) fixes most of this.');
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'Decompose first, then decide: a strong trend, a stable season and a small residual tell you which model to try.', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh tms-dc-moral');
        dcLow(a, '<b>residual</b> = cups − trend − season');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Stationarity and differencing ======================= */
  var ST_Y = [133, 134, 148, 153, 177, 192, 176, 146, 163, 168, 173, 196, 210, 204,
    174, 177, 192, 192, 215, 235, 223, 192, 203, 206, 221, 233, 259, 239];
  var weekMeans = function (v) { return range(Math.floor(v.length / 7)).map(function (w) { return mean(v.slice(w * 7, w * 7 + 7)); }); };
  var ST_WM = weekMeans(ST_Y);
  var ST_D1 = ST_Y.slice(1).map(function (y, i) { return y - ST_Y[i]; });
  var ST_D7 = ST_Y.slice(7).map(function (y, i) { return y - ST_Y[i]; });
  var ST_D7M = weekMeans(ST_D7);
  var ST_NEXT = ST_Y[21] + 21;
  if (ST_WM.map(r1).join() !== '159.0,180.0,201.1,221.9' || Math.min.apply(null, ST_D1) !== -31 || Math.max.apply(null, ST_D1) !== 26 ||
    ST_D7M.map(r1).join() !== '21.0,21.1,20.7' || Math.min.apply(null, ST_D7) !== 13 || Math.max.apply(null, ST_D7) !== 29 ||
    ST_Y[21] !== 192 || ST_NEXT !== 213) throw new Error('ts-stationarity: data drifted');
  var ST_B = { x: 62, y: 44, w: 440, h: 140, lo: 120, hi: 270, n: 28 };
  var ST_D = { x: 62, y: 238, w: 440, h: 112, lo: -40, hi: 40, n: 28 };
  var stMeans = '<g id="tms-st-wm" class="hidden">' + ST_WM.map(function (m, w) {
    var x0 = X(ST_B, w * 7), x1 = X(ST_B, w * 7 + 6), y = Y(ST_B, m).toFixed(1);
    return '<path class="tms-mark amber" d="M' + x0.toFixed(1) + ' ' + y + ' H' + x1.toFixed(1) + '"/>' +
      '<text class="tms-tx c" x="' + ((x0 + x1) / 2).toFixed(1) + '" y="' + (+y - 7) + '">' + r1(m) + '</text>';
  }).join('') + '</g>';
  var stD7Means = '<g id="tms-st-dm" class="hidden">' + ST_D7M.map(function (m, w) {
    var x0 = X(ST_D, 7 + w * 7), x1 = X(ST_D, 7 + w * 7 + 6), y = Y(ST_D, m).toFixed(1);
    return '<path class="tms-mark amber" d="M' + x0.toFixed(1) + ' ' + y + ' H' + x1.toFixed(1) + '"/>' +
      '<text class="tms-tx c" x="' + ((x0 + x1) / 2).toFixed(1) + '" y="' + (Y(ST_D, 0) + 14).toFixed(1) + '">mean ' + r1(m) + '</text>';
  }).join('') + '</g>';
  var ST_ALL = ['tms-st-dots', 'tms-st-wm', 'tms-st-dm', 'tms-st-low', 'tms-st-lh', 'tms-st-k1', 'tms-st-k2', 'tms-st-n', 'tms-st-moral'];
  var ST_W = ['tms-st-raw', 'tms-st-d1', 'tms-st-d7'];
  var stPaint = painter(ST_ALL, ST_W);
  var stLow = function (a, html) { a.text('tms-st-lh', html); };

  S.push({
    level: 'mid', id: 'ts-stationarity', title: 'Stationarity & Differencing', pillar: 'Stationarity', file: 'differencing.py',
    tag: 'Many models assume the series is <b>stationary</b>: its mean and spread do not move over time. <b>Differencing</b> removes trend and season so that the past becomes a fair guide.',
    code: [
      '# Kumo Coffee Ikebukuro · a fast-growing new store',
      'cups = [133, 134, 148, 153, 177, 192, 176, 146, 163, 168,',
      '        173, 196, 210, 204, 174, 177, 192, 192, 215, 235,',
      '        223, 192, 203, 206, 221, 233, 259, 239]',
      'def week_means(xs):',
      '    return [round(sum(xs[i:i + 7]) / 7, 1) for i in range(0, len(xs) - 6, 7)]',
      'print(week_means(cups))  # [159.0, 180.0, 201.1, 221.9]',
      'diff1 = [b - a for a, b in zip(cups, cups[1:])]',
      'print(min(diff1), max(diff1))  # -31 26',
      'diff7 = [cups[i] - cups[i - 7] for i in range(7, len(cups))]',
      'print(week_means(diff7))  # [21.0, 21.1, 20.7]',
      'print(min(diff7), max(diff7))  # 13 29',
      '# forecast diff7, then undo it: cups[t] = cups[t - 7] + diff7',
      'next_monday = cups[-7] + 21',
      'print(next_monday)  # 213'
    ].join('\n'),
    html: svg(axes(ST_B, [150, 200, 250], weekTicks) +
        '<g id="tms-st-low" class="hidden">' + axes(ST_D, [-30, 0, 30]) + '</g>' + stMeans + stD7Means +
        ln('tms-st-raw', ST_B, ST_Y, 'blue') + ln('tms-st-d1', ST_D, ST_D1, 'purple', 1) + ln('tms-st-d7', ST_D, ST_D7, 'green fat', 7) +
        '<g id="tms-st-dots" class="hidden">' + dots('tms-st-p', ST_B, ST_Y, 'blue') + '</g>') +
      I('tms-st-hl', 62, 12, 'Kumo Coffee Ikebukuro · <b>cups per day</b>', { cls: 'tms-lbl' }) +
      I('tms-st-lh', 62, 214, '', { cls: 'tms-lbl hidden' }) +
      stat('tms-st-k1', 560, 44, 220, 'mean of each week (cups)', '159 → 180 → 201 → 222') +
      stat('tms-st-k2', 560, 112, 220, 'mean of each week (diff7)', '21.0 · 21.1 · 20.7') +
      noteBox('tms-st-n', 560, 180, 220) +
      moral('tms-st-moral', 'Difference away trend and season, model the rest, then add them back'),
    steps: [
      { line: [0, 1, 2, 3], say: 'A new store that is growing fast. Most classic forecasting models assume the series is <b>stationary</b>. Is this one?', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots');
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'Cut it into weeks and compare the means: 159.0, 180.0, 201.1, 221.9. The mean keeps climbing, so the series is <b>not stationary</b>.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-wm tms-st-k1');
      }, wait: 3600 },
      { line: [0], say: 'Stationary means that the statistics do not depend on <b>when</b> you look. Then the patterns of the past are a fair guide to the future.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-wm tms-st-k1 tms-st-n');
        note(a, 'tms-st-n', 'blue', '<b>Stationary</b>: the mean, the spread and the correlation between days stay the same over time. A trend breaks the mean; a growing swing breaks the spread.');
      }, wait: 3800 },
      { line: [7, 8], say: '<b>First difference</b>: today minus yesterday. The climb is gone, but the weekday zig-zag is still there, from −31 to +26.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-low tms-st-lh tms-st-d1');
        stLow(a, '<b>diff1</b> = today − yesterday');
      }, wait: 3600 },
      { line: [9, 11], say: '<b>Seasonal difference</b>: today minus the same day last week. Trend and weekly pattern both disappear, and the values stay between +13 and +29.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-low tms-st-lh tms-st-d7');
        stLow(a, '<b>diff7</b> = today − same day last week');
      }, wait: 3600 },
      { line: [10], say: 'The weekly means of the seasonal difference are flat: 21.0, 21.1, 20.7. This new series is stationary enough to model.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm');
        stLow(a, '<b>diff7</b> = today − same day last week');
      }, wait: 3600 },
      { line: [12, 13, 14], say: 'Forecast the differenced series, then <b>undo</b> the difference: next Monday = last Monday (192) + 21 = 213 cups. This “integrate back” step is the I in ARIMA.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm tms-st-n');
        stLow(a, '<b>diff7</b> = today − same day last week');
        note(a, 'tms-st-n', 'green', 'Next Monday = <b>192 + 21 = 213</b> cups. Model the change, then add it back to the last known value.');
        a.flash('tms-st-p21');
      }, wait: 3800 },
      { line: [9, 10], say: 'To check formally, run a unit-root test such as <b>ADF</b> together with <b>KPSS</b>. And do not difference more than needed: each extra difference adds noise.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm tms-st-n');
        stLow(a, '<b>diff7</b> = today − same day last week');
        note(a, 'tms-st-n', 'amber', '<b>ADF</b>: the null hypothesis is “not stationary”. <b>KPSS</b>: the null is “stationary”. When both agree, you can trust the answer more.');
      }, wait: 3800 },
      { line: [9, 13], say: 'Differencing is how classic models deal with trend and season: take them out, model what is left, put them back.', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm tms-st-moral');
        stLow(a, '<b>diff7</b> = today − same day last week');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Autocorrelation and the ARIMA idea ======================= */
  var AC_Y = [183, 181, 192, 194, 215, 227, 208, 175, 189, 191, 193, 213, 224, 215,
    182, 182, 194, 191, 211, 228, 213, 179, 187, 187, 199, 208, 231, 208];
  var AC_M = mean(AC_Y), AC_C0 = sum(AC_Y.map(function (c) { return (c - AC_M) * (c - AC_M); }));
  var acf = function (k) {
    var s = 0;
    for (var t = k; t < AC_Y.length; t++) s += (AC_Y[t] - AC_M) * (AC_Y[t - k] - AC_M);
    return s / AC_C0;
  };
  var AC_LAGS = range(14).map(function (k) { return k + 1; });
  var AC_R = AC_LAGS.map(acf);
  var AC_BAND = 1.96 / Math.sqrt(AC_Y.length);
  var AC_E = [2, 5, 6, 7, 4, 6, 3, 2, 3, 0, -2, 0, -4, -3, -6, -3, -4, -1, -3, 8];
  var AC_PHI = sum(AC_E.slice(1).map(function (v, i) { return v * AC_E[i]; })) / sum(AC_E.slice(0, -1).map(function (v) { return v * v; }));
  var AC_FC = [];
  (function () { var x = AC_E[19]; for (var h = 0; h < 7; h++) { x = AC_PHI * x; AC_FC.push(x); } })();
  if ([1, 4, 7, 14].map(function (k) { return AC_R[k - 1].toFixed(2); }).join() !== '0.45,-0.55,0.72,0.48' || AC_BAND.toFixed(2) !== '0.37' ||
    AC_PHI.toFixed(2) !== '0.72' || AC_FC.map(r1).join() !== '5.8,4.1,3.0,2.1,1.5,1.1,0.8') throw new Error('ts-acf-arima: data drifted');
  var AC_Z = 122, AC_K = 76, AC_X0 = 84, AC_DX = 29;   /* ACF bars: zero y, px per 1.0, first bar x, step */
  var acBars = AC_R.map(function (r, k) {
    var h = Math.max(1, Math.abs(r) * AC_K), tn = Math.abs(r) <= AC_BAND ? 'gray' : r > 0 ? 'green' : 'red';
    return '<rect id="tms-ac-b' + (k + 1) + '" class="tms-bar ' + tn + ' hidden" x="' + (AC_X0 + k * AC_DX) + '" y="' + (r > 0 ? AC_Z - h : AC_Z).toFixed(1) + '" width="18" height="' + h.toFixed(1) + '" rx="2"/>';
  }).join('');
  var acVals = '<g id="tms-ac-bv" class="hidden">' + [1, 4, 7, 14].map(function (k) {
    var r = AC_R[k - 1], y = r > 0 ? AC_Z - r * AC_K - 5 : AC_Z - r * AC_K + 13;
    return '<text class="tms-tx c" x="' + (AC_X0 + (k - 1) * AC_DX + 9) + '" y="' + y.toFixed(1) + '">' + r.toFixed(2) + '</text>';
  }).join('') + '</g>';
  var acAxis = '<path class="tms-ax" d="M70 ' + AC_Z + ' H500"/>' + AC_LAGS.map(function (k) {
    return '<text class="tms-tx c" x="' + (AC_X0 + (k - 1) * AC_DX + 9) + '" y="' + (AC_Z + AC_K + 18) + '">' + k + '</text>';
  }).join('') + '<text class="tms-tx r" x="64" y="' + (AC_Z - AC_K + 4) + '">1</text><text class="tms-tx r" x="64" y="' + (AC_Z + 4) + '">0</text>' +
    '<text class="tms-tx r" x="64" y="' + (AC_Z + AC_K + 4) + '">-1</text>';
  var acBand = '<rect id="tms-ac-band" class="tms-band blue hidden" x="70" y="' + (AC_Z - AC_BAND * AC_K).toFixed(1) + '" width="430" height="' + (2 * AC_BAND * AC_K).toFixed(1) + '"/>';
  var AC_RB = { x: 62, y: 268, w: 440, h: 96, lo: -8, hi: 10, n: 27 };
  var AC_ALL = ['tms-ac-b1', 'tms-ac-b2', 'tms-ac-b3', 'tms-ac-b4', 'tms-ac-b5', 'tms-ac-b6', 'tms-ac-b7', 'tms-ac-b8', 'tms-ac-b9', 'tms-ac-b10',
    'tms-ac-b11', 'tms-ac-b12', 'tms-ac-b13', 'tms-ac-b14', 'tms-ac-bv', 'tms-ac-band', 'tms-ac-low', 'tms-ac-edots', 'tms-ac-lh',
    'tms-ac-c1', 'tms-ac-c2', 'tms-ac-c3', 'tms-ac-k1', 'tms-ac-n', 'tms-ac-moral'];
  var AC_W = ['tms-ac-e', 'tms-ac-fc'];
  var acPaint = painter(AC_ALL, AC_W);
  var ALLBARS = AC_LAGS.map(function (k) { return 'tms-ac-b' + k; }).join(' ');

  S.push({
    level: 'mid', id: 'ts-acf-arima', title: 'Autocorrelation & the ARIMA Idea', pillar: 'ARIMA', file: 'acf_arima.py',
    tag: '<b>Autocorrelation</b> measures how much a series looks like itself k days earlier. Its shape tells you what to model, and <b>ARIMA</b> turns that memory into a forecast.',
    code: [
      '# Kumo Coffee Ebisu · cups per day (no trend)',
      'cups = [183, 181, 192, 194, 215, 227, 208, 175, 189, 191,',
      '        193, 213, 224, 215, 182, 182, 194, 191, 211, 228,',
      '        213, 179, 187, 187, 199, 208, 231, 208]',
      'n, m = len(cups), sum(cups) / len(cups)',
      'c0 = sum((c - m) ** 2 for c in cups)',
      'def acf(k):',
      '    return sum((cups[t] - m) * (cups[t - k] - m) for t in range(k, n)) / c0',
      'print([round(acf(k), 2) for k in (1, 4, 7, 14)])  # [0.45, -0.55, 0.72, 0.48]',
      'print(round(1.96 / n ** 0.5, 2))  # noise band: 0.37',
      '# AR(1) on what the weekly pattern leaves over',
      'r = [2, 5, 6, 7, 4, 6, 3, 2, 3, 0, -2, 0, -4, -3, -6, -3, -4, -1, -3, 8]',
      'phi = (sum(a * b for a, b in zip(r[1:], r))',
      '       / sum(b * b for b in r[:-1]))',
      'print(round(phi, 2))  # 0.72: today keeps 72% of yesterday',
      'fc, x = [], r[-1]',
      'for h in range(7):',
      '    x = phi * x',
      '    fc.append(round(x, 1))',
      'print(fc)  # [5.8, 4.1, 3.0, 2.1, 1.5, 1.1, 0.8] -> back to 0'
    ].join('\n'),
    html: svg(acAxis + acBand + acBars + acVals +
        '<g id="tms-ac-low" class="hidden">' + axes(AC_RB, [-5, 0, 5]) + '</g>' +
        ln('tms-ac-e', AC_RB, AC_E, 'blue') + ln('tms-ac-fc', AC_RB, [AC_E[19]].concat(AC_FC), 'green fat', 19) +
        '<g id="tms-ac-edots" class="hidden">' + dots('tms-ac-p', AC_RB, AC_E, 'blue') + '</g>') +
      I('tms-ac-hl', 62, 12, '<b>autocorrelation</b> of daily cups · lag in days', { cls: 'tms-lbl' }) +
      I('tms-ac-lh', 62, 240, '<b>leftover</b> after the weekly pattern · AR(1) forecast', { cls: 'tms-lbl hidden' }) +
      stat('tms-ac-c1', 560, 40, 220, 'uses past values (p of them)', 'AR · p') +
      stat('tms-ac-c2', 560, 104, 220, 'differences until stationary (d times)', 'I · d') +
      stat('tms-ac-c3', 560, 168, 220, 'uses past forecast errors (q of them)', 'MA · q') +
      stat('tms-ac-k1', 560, 240, 220, 'AR(1) coefficient φ', '0.72') +
      noteBox('tms-ac-n', 560, 240, 220) +
      moral('tms-ac-moral', 'The ACF shows the memory; ARIMA turns that memory into a forecast'),
    steps: [
      { line: [4, 5, 6, 7], say: 'Autocorrelation asks: how much does the series look like itself k days earlier? At lag 1, comparing each day with yesterday, the answer is 0.45.', run: function (a) {
        acPaint(a, 'tms-ac-b1');
      }, wait: 3400 },
      { line: [8], say: 'Repeat for every lag from 1 to 14. The bars form a wave: strongly positive at lag 7 (0.72) and lag 14 (0.48), negative around lag 4 (−0.55).', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-bv');
      }, wait: 3600 },
      { line: [9], say: 'The shaded band (±0.37 for 28 days) is where pure noise would usually land. Bars outside it are real structure: here, a <b>weekly season</b>.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-bv tms-ac-band');
      }, wait: 3600 },
      { line: [8, 9], say: 'Reading an ACF is a daily skill: spikes at 7 and 14 mean a weekly season, and a slow decay over many lags means a trend that still needs differencing.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-bv tms-ac-band tms-ac-n');
        note(a, 'tms-ac-n', 'blue', '<b>Spikes</b> at the season length → seasonal terms. <b>Slow decay</b> → difference first. <b>Nothing</b> outside the band → mostly noise.');
      }, wait: 3800 },
      { line: [10, 11, 12, 13, 14], say: 'Remove the weekly pattern and look at what is left. It has memory: a good day tends to follow a good day. Fitting AR(1) gives φ = 0.72.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-k1');
      }, wait: 3800 },
      { line: [15, 16, 17, 18, 19], say: 'An AR(1) forecast multiplies by 0.72 at each step: 8 → 5.8 → 4.1 → 3.0 … It fades back to the mean, as a stationary series always does.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-k1');
      }, wait: 3800 },
      { line: [10], say: 'ARIMA combines three ideas: <b>AR</b> uses past values, <b>I</b> differences the series until it is stationary, and <b>MA</b> uses past forecast errors.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-c1 tms-ac-c2 tms-ac-c3');
      }, wait: 3800 },
      { line: [12, 13], say: 'The model above is ARIMA(1,0,0). Add seasonal terms and you get <b>SARIMA</b>. Libraries pick the orders by an information criterion such as AIC, but read the ACF first.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-c1 tms-ac-c2 tms-ac-c3 tms-ac-n');
        note(a, 'tms-ac-n', 'purple', 'ARIMA(<b>p, d, q</b>) = (1, 0, 0) here. SARIMA adds (P, D, Q) with a season length, e.g. 7 for daily data.');
      }, wait: 3800 },
      { line: [7, 14], say: 'First measure the memory with the ACF, then choose the model that matches it.', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-c1 tms-ac-c2 tms-ac-c3 tms-ac-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Exponential smoothing ======================= */
  var ES_Y = [200, 210, 195, 205, 198, 202, 207, 240, 245, 238, 250, 242, 248, 246];
  var ses = function (v, al) { var L = [v[0]]; v.slice(1).forEach(function (x) { L.push(al * x + (1 - al) * L[L.length - 1]); }); return L; };
  var esMae = function (al) { var L = ses(ES_Y, al); return mean(ES_Y.slice(1).map(function (x, i) { return Math.abs(x - L[i]); })); };
  var ES_A2 = ses(ES_Y, 0.2), ES_A8 = ses(ES_Y, 0.8), ES_A6 = ses(ES_Y, 0.6);
  var ES_GRID = range(10).map(function (i) { return (i + 1) / 10; });
  var ES_BEST = ES_GRID.reduce(function (b, al) { return esMae(al) < esMae(b) ? al : b; }, ES_GRID[0]);
  var ES_W = function (al) { return range(5).map(function (k) { return al * Math.pow(1 - al, k); }); };
  if (esMae(0.2).toFixed(1) !== '15.5' || esMae(0.6).toFixed(1) !== '8.8' || esMae(0.8).toFixed(1) !== '9.1' || ES_BEST !== 0.6 ||
    r1(ES_A6[13]) !== '246.0' || r1(ES_A2[13]) !== '236.0' || ES_W(0.2).map(function (w) { return w.toFixed(3); }).join() !== '0.200,0.160,0.128,0.102,0.082') throw new Error('ts-exp-smoothing: data drifted');
  var ES_B = { x: 62, y: 44, w: 440, h: 190, lo: 180, hi: 260, n: 18 };
  var esZone = '<rect id="tms-es-fz" class="tms-zone green hidden" x="' + X(ES_B, 13.5).toFixed(1) + '" y="' + ES_B.y + '" width="' + (X(ES_B, 17) - X(ES_B, 13.5) + 6).toFixed(1) + '" height="' + ES_B.h + '"/>';
  var esWeights = function (gid, al, base, tn) {
    return '<g id="' + gid + '" class="hidden"><path class="tms-ax" d="M600 ' + base + ' H776"/>' +
      '<text class="tms-tx" x="560" y="' + (base - 4) + '">α=' + al + '</text>' +
      ES_W(al).map(function (w, k) {
        var h = Math.max(1, w * 80);
        return '<rect class="tms-bar ' + tn + '" x="' + (612 + k * 32) + '" y="' + (base - h).toFixed(1) + '" width="22" height="' + h.toFixed(1) + '" rx="2"/>' +
          '<text class="tms-tx c" x="' + (623 + k * 32) + '" y="' + (base - h - 4).toFixed(1) + '">' + w.toFixed(2) + '</text>';
      }).join('') + '</g>';
  };
  var esAges = '<g id="tms-es-ages" class="hidden">' + range(5).map(function (k) {
    return '<text class="tms-tx c" x="' + (623 + k * 32) + '" y="190">' + (k === 0 ? 'today' : '−' + k) + '</text>';
  }).join('') + '</g>';
  var ES_ROWS = [[0.2, 'amber'], [0.6, 'green'], [0.8, 'purple']];
  var esTable = '<div class="tms-tr h"><span style="width:120px">α</span><span style="width:96px">1-step MAE</span></div>' +
    ES_ROWS.map(function (r, k) {
      return '<div class="tms-tr ' + r[1] + '" id="tms-es-r' + k + '"><span style="width:120px"><b class="tms-sw"></b>' + r[0] + '</span><span style="width:96px">' + esMae(r[0]).toFixed(1) + '</span></div>';
    }).join('');
  var ES_ALL = ['tms-es-dots', 'tms-es-fz', 'tms-es-w2', 'tms-es-w8', 'tms-es-ages', 'tms-es-tb', 'tms-es-n', 'tms-es-c1', 'tms-es-c2', 'tms-es-c3', 'tms-es-key', 'tms-es-moral'];
  var ES_WR = ['tms-es-raw', 'tms-es-l2', 'tms-es-l8', 'tms-es-l6', 'tms-es-fc'];
  var esPaint = painter(ES_ALL, ES_WR);
  var esKey = function (a, which) {
    var names = { l2: '<span class="amber"><i></i>α = 0.2</span>', l8: '<span class="purple"><i></i>α = 0.8</span>', l6: '<span class="green"><i></i>α = 0.6 (best)</span>' };
    a.text('tms-es-key', which.split(' ').map(function (k) { return names[k]; }).join(''));
  };

  S.push({
    level: 'mid', id: 'ts-exp-smoothing', title: 'Exponential Smoothing', pillar: 'Smoothing models', file: 'smoothing.py',
    tag: 'Exponential smoothing keeps a running <b>level</b> that leans towards each new value by a factor <b>α</b>. Small α is calm but slow; large α is fast but jumpy.',
    code: [
      '# Kumo Coffee Nakameguro · a bakery opened next door on day 8',
      'cups = [200, 210, 195, 205, 198, 202, 207,',
      '        240, 245, 238, 250, 242, 248, 246]',
      'def ses(xs, alpha):',
      '    level = [xs[0]]',
      '    for x in xs[1:]:',
      '        level.append(alpha * x + (1 - alpha) * level[-1])',
      '    return level',
      'def mae_1step(alpha):  # forecast for day t = level after day t-1',
      '    lv = ses(cups, alpha)',
      '    return sum(abs(x - l) for x, l in zip(cups[1:], lv)) / (len(cups) - 1)',
      'for a in (0.2, 0.6, 0.8):',
      '    print(a, round(mae_1step(a), 1))  # 15.5 8.8 9.1',
      'weights = [round(0.2 * 0.8 ** k, 3) for k in range(5)]',
      'print(weights)  # [0.2, 0.16, 0.128, 0.102, 0.082]',
      'best = min([i / 10 for i in range(1, 11)], key=mae_1step)',
      'print(best, round(ses(cups, best)[-1], 1))  # 0.6 246.0'
    ].join('\n'),
    html: svg(axes(ES_B, [200, 220, 240], [[0, 'day 1'], [7, 'day 8'], [13, 'day 14'], [15.5, 'future']]) + esZone +
        ln('tms-es-raw', ES_B, ES_Y, 'blue thin') + ln('tms-es-l2', ES_B, ES_A2, 'amber fat') + ln('tms-es-l8', ES_B, ES_A8, 'purple') +
        ln('tms-es-l6', ES_B, ES_A6, 'green') + ln('tms-es-fc', ES_B, [ES_A6[13], ES_A6[13], ES_A6[13], ES_A6[13], ES_A6[13]], 'green fat', 13) +
        '<g id="tms-es-dots" class="hidden">' + dots('tms-es-p', ES_B, ES_Y, 'blue') + '</g>' +
        esWeights('tms-es-w2', 0.2, 92, 'amber') + esWeights('tms-es-w8', 0.8, 176, 'purple') + esAges) +
      I('tms-es-hl', 62, 12, 'Kumo Coffee Nakameguro · <b>cups per day</b>', { cls: 'tms-lbl' }) +
      I('tms-es-key', 62, 262, '', { cls: 'tms-key hidden' }) +
      I('tms-es-tb', 560, 214, esTable, { w: 220, cls: 'tms-tbl hidden' }) +
      noteBox('tms-es-n', 62, 292, 470) +
      stat('tms-es-c1', 62, 292, 150, 'level', 'SES') +
      stat('tms-es-c2', 222, 292, 150, 'level + trend', 'Holt') +
      stat('tms-es-c3', 382, 292, 150, 'level + trend + season', 'Holt-Winters') +
      moral('tms-es-moral', 'α trades calm for speed: tune it on past forecasts, not by eye'),
    steps: [
      { line: [0, 1, 2], say: 'A bakery opened next to the Nakameguro store on day 8, and demand stepped up by about 40 cups. A good forecast should notice, without chasing every wobble.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots');
      }, wait: 3400 },
      { line: [3, 4, 5, 6, 7], say: 'Simple exponential smoothing keeps one number, the <b>level</b>, and nudges it towards each new day.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-n');
        note(a, 'tms-es-n', 'blue', 'new level = <b>α</b> × today + (1 − <b>α</b>) × old level. The forecast for tomorrow is today’s level.');
      }, wait: 3400 },
      { line: [6], say: 'With α = 0.2 the level moves slowly. It ignores the wobbles, but a week after the jump it is still 236.0, about 10 cups below the new normal.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-key'); esKey(a, 'l2');
      }, wait: 3600 },
      { line: [6], say: 'With α = 0.8 the level reacts almost at once to the jump, but it also chases every bump in the data.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-l8 tms-es-key'); esKey(a, 'l2 l8');
      }, wait: 3400 },
      { line: [13, 14], say: 'Why “exponential”? The level is a weighted average of all past days, and each step back the weight shrinks by (1 − α): 0.2, 0.16, 0.128 … for α = 0.2.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-l8 tms-es-key tms-es-w2 tms-es-w8 tms-es-ages'); esKey(a, 'l2 l8');
      }, wait: 3800 },
      { line: [8, 9, 10, 11, 12, 15], say: 'Choose α by testing one-step forecasts on the history. α = 0.2 misses by 15.5 cups a day, 0.8 by 9.1, and the best on a grid, 0.6, by 8.8.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-l8 tms-es-l6 tms-es-key tms-es-w2 tms-es-w8 tms-es-ages tms-es-tb'); esKey(a, 'l2 l8 l6');
      }, wait: 3800 },
      { line: [16], say: 'The forecast is <b>flat</b>: every future day gets the last level, 246.0 cups. Simple smoothing knows nothing about trend or season.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l6 tms-es-fc tms-es-fz tms-es-key tms-es-tb'); esKey(a, 'l6');
      }, wait: 3600 },
      { line: [3], say: 'Holt’s method adds a second smoothed number for the <b>trend</b>, and Holt-Winters adds a third for the <b>season</b>. Together they form the ETS family.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l6 tms-es-fc tms-es-fz tms-es-key tms-es-tb tms-es-c1 tms-es-c2 tms-es-c3'); esKey(a, 'l6');
      }, wait: 3800 },
      { line: [15, 16], say: 'Exponential smoothing is fast, cheap and hard to beat on short series. Tune α (and its cousins for trend and season) on past forecasts.', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l6 tms-es-fc tms-es-fz tms-es-key tms-es-tb tms-es-c1 tms-es-c2 tms-es-c3 tms-es-moral'); esKey(a, 'l6');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-decomposition': {
      facts: [
        ['Classical decomposition', 'Trend from a centred moving average, season from the average detrended value of each period, residual from what is left.'],
        ['STL', 'Seasonal-Trend decomposition using Loess: robust to outliers and lets the seasonal shape change slowly over time.'],
        ['MSTL', 'An extension of STL for several seasons at once, such as daily and weekly patterns in hourly data.'],
        ['Seasonally adjusted', 'The series with the seasonal part removed (trend + residual). Used to compare months or weeks fairly.']
      ],
      pitfalls: [
        'Forgetting that the classic method has no trend at the ends: exactly where a forecast starts.',
        'Letting one outlier (a festival day) bend a weekday’s seasonal effect for the whole series.',
        'Using additive decomposition on a series whose seasonal swing grows with the level.'
      ],
      uses: [
        'Explaining to a store manager how much of a good week was “just Saturday”.',
        'Seasonally adjusted figures in business and economic reports.',
        'Building features (trend, seasonal index) for other models.'
      ],
      interview: [
        { q: 'Why centre the seasonal effects so they sum to zero?', a: 'So that the season only redistributes demand between days and does not shift the overall level. Otherwise part of the level hides in the seasonal component and the trend is biased.' },
        { q: 'When would you prefer STL to classical decomposition?', a: 'When the data has outliers, when the seasonal shape changes over time, or when you need estimates near the ends of the series. STL is robust and adapts; the classical method uses fixed averages.' }
      ]
    },
    'ts-stationarity': {
      facts: [
        ['Stationary series', 'Mean, variance and autocorrelation do not depend on time.'],
        ['First difference', 'y[t] − y[t−1]. Removes a linear trend.'],
        ['Seasonal difference', 'y[t] − y[t−m] with season length m (7 for daily data with a weekly pattern).'],
        ['Unit root', 'A random-walk-like behaviour where shocks never fade; differencing removes it.'],
        ['ADF and KPSS', 'Two tests with opposite null hypotheses (non-stationary vs stationary); use them together.']
      ],
      pitfalls: [
        'Over-differencing: it adds noise and creates artificial negative autocorrelation.',
        'Forgetting to undo the difference, and reporting forecasts of changes as if they were levels.',
        'Treating a growing variance as solved by differencing: a log transform is usually needed.'
      ],
      uses: [
        'Preparing a series for ARIMA models.',
        'Comparing week-on-week or year-on-year changes in reports.',
        'Checking that a model’s residuals no longer contain trend or season.'
      ],
      interview: [
        { q: 'Why do many models need a stationary series?', a: 'They learn fixed relationships, such as how today relates to yesterday. If the mean or spread keeps moving, those relationships change over time and what was learned from the past does not carry over.' },
        { q: 'A series grows and its weekly swing grows too. What do you do?', a: 'Take logs first so that the growing swing becomes a constant one, then difference (first and or seasonal) to remove trend and season. Check the result with a plot, the ACF and a test like ADF/KPSS.' }
      ]
    },
    'ts-acf-arima': {
      facts: [
        ['ACF', 'Correlation of the series with itself shifted by k steps, for k = 1, 2, 3 …'],
        ['PACF', 'Partial autocorrelation: the link at lag k after removing the effect of shorter lags. Helps to choose p.'],
        ['Noise band', 'About ±1.96 ÷ √n: bars inside are consistent with no autocorrelation.'],
        ['ARIMA(p, d, q)', 'p autoregressive terms, d differences, q moving-average (past error) terms.'],
        ['SARIMA', 'ARIMA plus seasonal terms (P, D, Q) with a season length m.']
      ],
      pitfalls: [
        'Reading many bars at the edge of the band as “real”: with 14 lags, one may cross it by chance.',
        'Fitting ARIMA to a series that still has a trend or season left in it.',
        'Trusting long-horizon ARIMA forecasts: they fade to the mean (or a straight line) quickly.'
      ],
      uses: [
        'Choosing season lengths and model orders before fitting.',
        'Checking residuals: a good model leaves no bars outside the band.',
        'Short-term forecasts of smooth operational series (call volumes, sensor readings).'
      ],
      interview: [
        { q: 'What does an ACF with a slow, steady decay tell you?', a: 'That the series has a trend or a unit root: values far apart are still correlated because they share the same drift. Difference it and look again.' },
        { q: 'Explain the AR and MA parts of ARIMA in plain words.', a: 'AR predicts from past values of the series (yesterday’s level). MA corrects using past forecast errors (if we were 5 cups too low yesterday, adjust today). I is how many times we difference to make the series stationary.' }
      ]
    },
    'ts-exp-smoothing': {
      facts: [
        ['SES', 'Simple exponential smoothing: one level, flat forecast.'],
        ['α (alpha)', 'Smoothing factor between 0 and 1. Weight on the newest value; older values get α(1 − α)^k.'],
        ['Holt', 'Adds a smoothed trend (β): the forecast becomes a sloped line.'],
        ['Holt-Winters', 'Adds a smoothed season (γ), additive or multiplicative.'],
        ['ETS', 'Error, Trend, Seasonal: the state-space family behind these methods, which also gives prediction intervals.']
      ],
      pitfalls: [
        'Choosing α by eye on a chart instead of by one-step forecast error.',
        'Using SES on a trending series: the flat forecast lags further behind every day.',
        'Letting a smoothed trend run unchecked over a long horizon; a damped trend is often safer.'
      ],
      uses: [
        'Fast forecasts for thousands of products at once (inventory, retail).',
        'Smoothing noisy operational metrics on dashboards.',
        'A strong benchmark next to ML models.'
      ],
      interview: [
        { q: 'What happens when α = 1 and when α is close to 0?', a: 'With α = 1 the level is just the last value: the naive forecast. With α close to 0 the level barely moves and acts like a long-run average. Real values sit in between and are chosen by forecast error.' },
        { q: 'Why is it called exponential smoothing?', a: 'Because the level equals a weighted average of all past values whose weights shrink by a constant factor (1 − α) per step back: an exponential decay.' }
      ]
    }
  });
})();
