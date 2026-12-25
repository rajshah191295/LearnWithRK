/* Time Series track: Foundations lessons (level 'core'): trend/season/noise, resampling & moving averages, baselines.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies and figures are fictional examples (Kumo Coffee is a made-up café chain in Tokyo).
 * Every number on stage comes from the fixed data below; a check throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and lines), so jumping lands
 * on the same picture as playback. Every class and id starts with tms- (shared chart CSS: core.css). */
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

  /* ======================= 1. Trend, seasonality, noise ======================= */
  var AN_T0 = 200, AN_SLOPE = 2;
  var AN_SEASON = [-20, -15, -10, -5, 10, 30, 10];
  var AN_NOISE = [3, -4, 2, -1, 5, -3, -2, -5, 4, 1, -2, 3, -6, 5, 2, -3, 4, -4, 1, -2, 3, -1, 2, -3, 4, -2, 1, -2];
  var AN_TREND = range(28).map(function (t) { return AN_T0 + AN_SLOPE * t; });
  var AN_SEAS = range(28).map(function (t) { return AN_SEASON[t % 7]; });
  var AN_FIT = range(28).map(function (t) { return AN_TREND[t] + AN_SEAS[t]; });
  var AN_Y = range(28).map(function (t) { return AN_FIT[t] + AN_NOISE[t]; });
  var AN_RMS = Math.sqrt(sum(AN_NOISE.map(function (n) { return n * n; })) / 28);
  if (sum(AN_SEASON) !== 0 || AN_Y.slice(0, 7).join() !== '183,183,196,200,223,237,220' || AN_TREND[27] !== 254 ||
    Math.min.apply(null, AN_NOISE) !== -6 || Math.max.apply(null, AN_NOISE) !== 5 || AN_RMS.toFixed(1) !== '3.2' ||
    AN_SEASON.indexOf(30) !== 5) throw new Error('ts-anatomy: data drifted');
  var AN_B = { x: 62, y: 50, w: 440, h: 190, lo: 170, hi: 300, n: 28 };
  var AN_SB = { x0: 580, base: 130, k: 1.5, bw: 18, gap: 28 };   /* season bars: x of Monday, zero line y, px per cup */
  var anSeason = '<g id="tms-an-sg" class="hidden"><path class="tms-ax" d="M570 ' + AN_SB.base + ' H770"/>' +
    AN_SEASON.map(function (s, d) {
      var x = AN_SB.x0 + d * AN_SB.gap, h = Math.abs(s) * AN_SB.k;
      return '<rect class="tms-bar ' + (s > 0 ? 'green' : 'red') + '" x="' + x + '" y="' + (s > 0 ? AN_SB.base - h : AN_SB.base) +
        '" width="' + AN_SB.bw + '" height="' + h + '" rx="3"/>' +
        '<text class="tms-tx c" x="' + (x + AN_SB.bw / 2) + '" y="' + (s > 0 ? AN_SB.base - h - 4 : AN_SB.base + h + 12) + '">' + (s > 0 ? '+' : '') + s + '</text>' +
        '<text class="tms-tx c" x="' + (x + AN_SB.bw / 2) + '" y="' + (AN_SB.base + 58) + '">' + DAYS[d] + '</text>';
    }).join('') + '</g>';
  var AN_RB = 330, AN_RK = 3.5;   /* residual panel: zero line y, px per cup */
  var anNoise = '<g id="tms-an-rg" class="hidden"><path class="tms-ax" d="M' + AN_B.x + ' ' + AN_RB + ' H' + (AN_B.x + AN_B.w) + '"/>' +
    AN_NOISE.map(function (n, t) {
      var h = Math.abs(n) * AN_RK;
      return '<rect class="tms-bar gray" x="' + (X(AN_B, t) - 5).toFixed(1) + '" y="' + (n > 0 ? AN_RB - h : AN_RB) + '" width="10" height="' + h + '" rx="2"/>';
    }).join('') + '</g>';
  var AN_ALL = ['tms-an-dots', 'tms-an-sg', 'tms-an-sh', 'tms-an-rg', 'tms-an-rh', 'tms-an-k1', 'tms-an-k2', 'tms-an-k3', 'tms-an-n', 'tms-an-moral'];
  var AN_W = ['tms-an-raw', 'tms-an-trend', 'tms-an-fit'];
  var anPaint = painter(AN_ALL, AN_W);

  S.push({
    level: 'core', id: 'ts-anatomy', title: 'Trend, Seasonality & Noise', pillar: 'Anatomy', file: 'anatomy.py',
    tag: 'Almost every series is three things added together: a slow <b>trend</b>, a <b>seasonal</b> pattern that repeats on the calendar, and <b>noise</b> that nothing explains.',
    code: [
      '# Kumo Coffee Shibuya · cups per day · 4 weeks from a Monday',
      'TREND0, SLOPE = 200, 2                     # cups, cups per day',
      'SEASON = [-20, -15, -10, -5, 10, 30, 10]  # Mon..Sun',
      'NOISE = [3, -4, 2, -1, 5, -3, -2, -5, 4, 1, -2, 3, -6, 5,',
      '         2, -3, 4, -4, 1, -2, 3, -1, 2, -3, 4, -2, 1, -2]',
      'cups = [TREND0 + SLOPE * t + SEASON[t % 7] + NOISE[t]',
      '        for t in range(28)]',
      'print(cups[:7])  # [183, 183, 196, 200, 223, 237, 220]',
      'trend = [TREND0 + SLOPE * t for t in range(28)]',
      'print(trend[0], trend[-1])  # 200 254',
      'season = [SEASON[t % 7] for t in range(28)]',
      'print(max(SEASON), SEASON.index(max(SEASON)))  # 30 5 (Sat)',
      'fit = [a + b for a, b in zip(trend, season)]',
      'noise = [y - f for y, f in zip(cups, fit)]',
      'print(min(noise), max(noise))  # -6 5',
      'assert all(y == t + s + n for y, t, s, n',
      '           in zip(cups, trend, season, noise))',
      'rms = (sum(n * n for n in noise) / len(noise)) ** 0.5',
      'print(round(rms, 1))  # 3.2'
    ].join('\n'),
    html: svg(axes(AN_B, [200, 250, 300], weekTicks) +
        ln('tms-an-raw', AN_B, AN_Y, 'blue thin') + ln('tms-an-trend', AN_B, AN_TREND, 'amber fat') + ln('tms-an-fit', AN_B, AN_FIT, 'purple fat') +
        '<g id="tms-an-dots" class="hidden">' + dots('tms-an-d', AN_B, AN_Y, 'blue') + '</g>' + anSeason + anNoise) +
      I('tms-an-hl', 62, 14, 'Kumo Coffee Shibuya · <b>cups per day</b> · 4 weeks', { cls: 'tms-lbl' }) +
      I('tms-an-sh', 560, 14, '<b>weekly pattern</b> · cups vs trend', { cls: 'tms-lbl purple hidden' }) +
      I('tms-an-rh', 62, 274, '<b>noise</b> = cups − trend − season', { cls: 'tms-lbl hidden' }) +
      stat('tms-an-k1', 560, 214, 106, 'trend', '+2 / day') +
      stat('tms-an-k2', 674, 214, 106, 'Saturday', '+30') +
      stat('tms-an-k3', 560, 274, 220, 'noise size (RMS)', AN_RMS.toFixed(1) + ' cups') +
      noteBox('tms-an-n', 560, 274, 220) +
      moral('tms-an-moral', 'Series = trend + season + noise: forecast the first two, size the third'),
    steps: [
      { line: [0, 5, 6, 7], say: 'Four weeks of cups sold at one Kumo Coffee store. The line wobbles, but three different things are mixed into it.', run: function (a) {
        anPaint(a, 'tms-an-raw tms-an-dots');
      }, wait: 3200 },
      { line: [1, 8, 9], say: 'The <b>trend</b> is the slow drift underneath: +2 cups a day, from 200 to 254 over four weeks.', run: function (a) {
        anPaint(a, 'tms-an-raw tms-an-dots tms-an-trend tms-an-k1');
      }, wait: 3200 },
      { line: [2, 10, 11], say: 'The <b>seasonality</b> repeats on a fixed calendar: every Saturday sits 30 cups above the trend, every Monday 20 below.', run: function (a) {
        anPaint(a, 'tms-an-raw tms-an-dots tms-an-trend tms-an-k1 tms-an-sg tms-an-sh tms-an-k2');
      }, wait: 3400 },
      { line: [12], say: 'Trend plus season gives the <b>regular</b> part of the series (purple). That is the part we can carry forward into the future.', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2');
      }, wait: 3200 },
      { line: [3, 4, 13, 14], say: 'What is left over is <b>noise</b>: between −6 and +5 cups a day, with no pattern that a calendar can explain.', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh');
      }, wait: 3200 },
      { line: [15, 16], say: 'The three parts add back up exactly, every single day.', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-n');
        note(a, 'tms-an-n', 'green', 'Monday, week 1: trend 200 + season −20 + noise +3 = <b>183 cups</b>.');
        a.flash('tms-an-d0');
      }, wait: 3200 },
      { line: [17, 18], say: 'The size of the noise, about 3.2 cups (RMS), is an <b>error floor</b>: no forecast can reliably beat it, because nothing predicts it.', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-k3');
      }, wait: 3400 },
      { line: [2], say: 'This series is <b>additive</b>: Saturday always adds a fixed 30 cups. When the swing grows with the level, the series is <b>multiplicative</b>.', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-n');
        note(a, 'tms-an-n', 'amber', 'If Saturday added <b>+15%</b> instead of +30 cups, the weekend bump would grow as the store grows. Use trend × season × noise, or take logs first.');
      }, wait: 3600 },
      { line: [5], say: 'Read any series this way before you forecast it: find the trend, find the season, and measure what is left.', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-k3 tms-an-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Resampling and moving averages ======================= */
  var RS_Y = [183, 181, 192, 194, 215, 227, 208, 175, 189, 191, 193, 213, 224, 215,
    232, 232, 244, 241, 261, 278, 263, 229, 237, 237, 249, 258, 281, 258];
  var RS_WK = range(4).map(function (w) { return sum(RS_Y.slice(w * 7, w * 7 + 7)); });
  var trailing = function (v, k) { return v.map(function (_, i) { return i < k - 1 ? null : mean(v.slice(i - k + 1, i + 1)); }); };
  var RS_MA7 = trailing(RS_Y, 7), RS_MA3 = trailing(RS_Y, 3);
  var RS_CMA = RS_Y.map(function (_, i) { return i < 3 || i > 24 ? null : mean(RS_Y.slice(i - 3, i + 4)); });
  var RS_MA3V = RS_MA3.slice(2);
  var RS_GAP = RS_WK[1] - RS_Y[12];
  if (RS_WK.join() !== '1400,1400,1751,1749' || (RS_WK[2] / 7).toFixed(1) !== '250.1' || RS_MA7[14].toFixed(1) !== '208.1' ||
    Math.min.apply(null, RS_MA3V).toFixed(1) !== '185.0' || Math.max.apply(null, RS_MA3V).toFixed(1) !== '267.3' ||
    RS_GAP !== 1176 || Math.round(100 * (1 - RS_GAP / RS_WK[1])) !== 16 || RS_CMA[14].toFixed(1) !== '228.7') throw new Error('ts-resample-ma: data drifted');
  var RS_B = { x: 62, y: 50, w: 440, h: 200, lo: 160, hi: 290, n: 28 };
  var RS_BB = { x0: 590, base: 200, k: 0.075, bw: 30, gap: 46 };
  var rsBars = '<g id="tms-rs-wg" class="hidden"><path class="tms-ax" d="M575 ' + RS_BB.base + ' H770"/>' +
    RS_WK.map(function (s, w) {
      var x = RS_BB.x0 + w * RS_BB.gap, h = s * RS_BB.k;
      return '<rect class="tms-bar ' + (w < 2 ? 'blue' : 'green') + '" x="' + x + '" y="' + (RS_BB.base - h) + '" width="' + RS_BB.bw + '" height="' + h + '" rx="3"/>' +
        '<text class="tms-tx c" x="' + (x + RS_BB.bw / 2) + '" y="' + (RS_BB.base - h - 5) + '">' + s + '</text>' +
        '<text class="tms-tx c" x="' + (x + RS_BB.bw / 2) + '" y="' + (RS_BB.base + 14) + '">' + WEEK[w] + '</text>';
    }).join('') + '</g>';
  var rsShift = '<path id="tms-rs-mk" class="tms-mark red hidden" d="M' + ((X(RS_B, 13) + X(RS_B, 14)) / 2).toFixed(1) + ' ' + (RS_B.y - 6) + ' V' + (RS_B.y + RS_B.h) + '"/>' +
    '<rect id="tms-rs-zn" class="tms-zone amber hidden" x="' + X(RS_B, 14).toFixed(1) + '" y="' + RS_B.y + '" width="' + (X(RS_B, 20) - X(RS_B, 14)).toFixed(1) + '" height="' + RS_B.h + '"/>';
  var RS_ALL = ['tms-rs-dots', 'tms-rs-wg', 'tms-rs-wh', 'tms-rs-mk', 'tms-rs-zn', 'tms-rs-k1', 'tms-rs-n', 'tms-rs-key', 'tms-rs-moral'];
  var RS_W = ['tms-rs-raw', 'tms-rs-ma7', 'tms-rs-ma3', 'tms-rs-cma'];
  var rsPaint = painter(RS_ALL, RS_W);
  var rsKey = function (a, which) {
    var names = { raw: '<span class="blue"><i></i>daily</span>', ma7: '<span class="amber"><i></i>7-day trailing</span>',
      ma3: '<span class="purple"><i></i>3-day trailing</span>', cma: '<span class="green"><i></i>7-day centred</span>' };
    a.text('tms-rs-key', which.split(' ').map(function (k) { return names[k]; }).join(''));
  };

  S.push({
    level: 'core', id: 'ts-resample-ma', title: 'Resampling & Moving Averages', pillar: 'Smoothing', file: 'resample.py',
    tag: '<b>Resampling</b> changes the time step (days to weeks) with the right aggregate. A <b>moving average</b> smooths the noise, but it always lags behind real changes.',
    code: [
      '# Kumo Coffee Otemachi · cups per day · 4 weeks from a Monday',
      'cups = [183, 181, 192, 194, 215, 227, 208,',
      '        175, 189, 191, 193, 213, 224, 215,',
      '        232, 232, 244, 241, 261, 278, 263,',
      '        229, 237, 237, 249, 258, 281, 258]',
      'weeks = [cups[w * 7:(w + 1) * 7] for w in range(4)]',
      'print([sum(w) for w in weeks])',
      '# [1400, 1400, 1751, 1749]',
      'print(round(sum(weeks[2]) / 7, 1))  # mean per day: 250.1',
      'def trailing(xs, k):',
      '    return [None if i < k - 1 else sum(xs[i - k + 1:i + 1]) / k',
      '            for i in range(len(xs))]',
      'ma7, ma3 = trailing(cups, 7), trailing(cups, 3)',
      'print(round(min(ma3[2:]), 1), round(max(ma3[2:]), 1))  # 185.0 267.3',
      'print(round(ma7[14], 1))  # day 15, after the jump: 208.1',
      'centred = [None] * 3 + [sum(cups[i - 3:i + 4]) / 7',
      '                        for i in range(3, 25)] + [None] * 3',
      'week2 = weeks[1][:5] + weeks[1][6:]  # Saturday never loaded',
      'print(sum(week2), len(week2))  # 1176 6',
      'print(round(1 - sum(week2) / 1400, 2))  # a fake 0.16 drop'
    ].join('\n'),
    html: svg(axes(RS_B, [200, 250], weekTicks) + rsShift +
        ln('tms-rs-raw', RS_B, RS_Y, 'blue thin') + ln('tms-rs-ma7', RS_B, RS_MA7, 'amber fat') +
        ln('tms-rs-ma3', RS_B, RS_MA3, 'purple') + ln('tms-rs-cma', RS_B, RS_CMA, 'green fat') +
        '<g id="tms-rs-dots" class="hidden">' + dots('tms-rs-d', RS_B, RS_Y, 'blue') + '</g>' + rsBars) +
      I('tms-rs-hl', 62, 14, 'Kumo Coffee Otemachi · <b>cups per day</b> · 4 weeks', { cls: 'tms-lbl' }) +
      I('tms-rs-key', 62, 290, '', { cls: 'tms-key hidden' }) +
      I('tms-rs-wh', 570, 14, '<b>weekly totals</b> (sum)', { cls: 'tms-lbl green hidden' }) +
      stat('tms-rs-k1', 575, 236, 205, 'mean per day, week 1 → week 3', '200.0 → 250.1') +
      noteBox('tms-rs-n', 62, 318, 718) +
      moral('tms-rs-moral', 'Resample with the right aggregate; smooth over one full season'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Daily cups at the Otemachi store. Weekdays and weekends jump up and down, so the real level is hard to read by eye.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key'); rsKey(a, 'raw');
      }, wait: 3200 },
      { line: [5, 6, 7], say: '<b>Resampling</b> changes the time step. Summing each Monday-to-Sunday week turns 28 days into 4 totals: 1,400, 1,400, 1,751 and 1,749.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-wg tms-rs-wh'); rsKey(a, 'raw');
      }, wait: 3400 },
      { line: [8], say: 'Pick the aggregate that fits the measure: <b>sum</b> for counts such as cups or sales, <b>mean</b> for levels such as temperature or price.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-wg tms-rs-wh tms-rs-k1'); rsKey(a, 'raw');
      }, wait: 3400 },
      { line: [9, 10, 11, 12], say: 'A <b>7-day moving average</b> averages each day with the 6 days before it. Every window holds one full week, so the weekday pattern cancels out.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-ma7 tms-rs-wg tms-rs-wh tms-rs-k1'); rsKey(a, 'raw ma7');
      }, wait: 3400 },
      { line: [12, 13], say: 'A <b>3-day</b> window does not cover a whole week, so it still swings between 185.0 and 267.3. Match the window to the season length.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-ma3 tms-rs-wg tms-rs-wh tms-rs-k1'); rsKey(a, 'raw ma7 ma3');
      }, wait: 3400 },
      { line: [14], say: 'On day 15 a new office tower opened and demand jumped by about 50 cups. The trailing average needs a full week to catch up.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-mk tms-rs-zn tms-rs-wg tms-rs-wh tms-rs-n'); rsKey(a, 'raw ma7');
        note(a, 'tms-rs-n', 'amber', 'Day 15: the store already sells about 250 cups, but the 7-day trailing average still says <b>208.1</b>. A trailing average always <b>lags</b> a real change.');
      }, wait: 3600 },
      { line: [15, 16], say: 'A <b>centred</b> average lines up with the jump, but it needs 3 future days, so the last 3 days have no value yet. Good for analysis, not for live forecasts.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-cma tms-rs-mk tms-rs-wg tms-rs-wh tms-rs-n'); rsKey(a, 'raw ma7 cma');
        note(a, 'tms-rs-n', 'green', 'Centred at day 15: <b>228.7</b>, halfway up the step. It uses days 12 to 18, so it only exists once day 18 is over.');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'Watch for gaps. If Saturday of week 2 never loaded, a plain sum reports 1,176 cups: a fake 16% drop that nobody actually saw.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-wg tms-rs-wh tms-rs-n'); rsKey(a, 'raw');
        note(a, 'tms-rs-n', 'red', 'Week 2 with 6 rows instead of 7: <b>1,176</b> instead of 1,400. Always count the rows in each bucket before you trust a total.');
        a.flash('tms-rs-d12');
      }, wait: 3600 },
      { line: [5, 12], say: 'Two everyday tools, two traps: the wrong aggregate or a missing day, and a window that is too short or reacts too late.', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-wg tms-rs-wh tms-rs-k1 tms-rs-moral'); rsKey(a, 'raw ma7');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Naive and seasonal-naive baselines ======================= */
  var BL_H = [203, 202, 214, 217, 239, 252, 234, 202, 217, 220, 223, 244, 256, 248, 216, 217, 230, 228, 249, 267, 253];
  var BL_A = [220, 229, 230, 243, 253, 277, 255];
  var BL_AVG = mean(BL_H);
  var BL_FC = {
    naive: BL_A.map(function () { return BL_H[20]; }),
    mean: BL_A.map(function () { return BL_AVG; }),
    snaive: BL_H.slice(14)
  };
  var BL_GROW = (sum(BL_H.slice(14)) - sum(BL_H.slice(7, 14))) / 7;
  BL_FC.drift = BL_FC.snaive.map(function (s) { return s + BL_GROW; });
  var blMae = function (fc) { return mean(fc.map(function (f, i) { return Math.abs(f - BL_A[i]); })); };
  var BL_M = { naive: blMae(BL_FC.naive), mean: blMae(BL_FC.mean), snaive: blMae(BL_FC.snaive), drift: blMae(BL_FC.drift) };
  var BL_SKILL = 1 - BL_M.drift / BL_M.snaive;
  if (BL_AVG.toFixed(1) !== '230.0' || BL_M.naive.toFixed(1) !== '16.6' || BL_M.mean.toFixed(1) !== '17.0' || BL_M.snaive.toFixed(1) !== '6.7' ||
    BL_M.drift.toFixed(1) !== '4.9' || BL_GROW.toFixed(1) !== '7.1' || Math.round(100 * BL_SKILL) !== 27) throw new Error('ts-baselines: data drifted');
  var BL_B = { x: 62, y: 50, w: 450, h: 210, lo: 190, hi: 290, n: 28 };
  var blJoin = function (fc) { return [BL_H[20]].concat(fc); };   /* lines start at the last known day */
  var blDiv = '<path class="tms-mark gray" d="M' + ((X(BL_B, 20) + X(BL_B, 21)) / 2).toFixed(1) + ' ' + (BL_B.y - 4) + ' V' + (BL_B.y + BL_B.h) + '"/>' +
    '<rect id="tms-bl-fz" class="tms-zone blue" x="' + ((X(BL_B, 20) + X(BL_B, 21)) / 2).toFixed(1) + '" y="' + BL_B.y + '" width="' + (BL_B.x + BL_B.w - (X(BL_B, 20) + X(BL_B, 21)) / 2 + 6).toFixed(1) + '" height="' + BL_B.h + '"/>';
  var BL_ROWS = [['naive', 'naive (last value)', 'gray'], ['mean', 'mean of history', 'purple'], ['snaive', 'seasonal naive', 'amber'], ['drift', 'seasonal naive + growth', 'green']];
  var blTable = '<div class="tms-tr h"><span style="width:168px">forecast</span><span style="width:58px">MAE</span></div>' +
    BL_ROWS.map(function (r, k) {
      return '<div class="tms-tr ' + r[2] + ' hidden" id="tms-bl-r' + k + '"><span style="width:168px"><b class="tms-sw"></b>' + r[1] + '</span><span style="width:58px">' + BL_M[r[0]].toFixed(1) + '</span></div>';
    }).join('');
  var BL_ALL = ['tms-bl-hdots', 'tms-bl-adots', 'tms-bl-tb', 'tms-bl-r0', 'tms-bl-r1', 'tms-bl-r2', 'tms-bl-r3', 'tms-bl-n', 'tms-bl-fl', 'tms-bl-moral'];
  var BL_W = ['tms-bl-hist', 'tms-bl-act', 'tms-bl-naive', 'tms-bl-mean', 'tms-bl-snaive', 'tms-bl-drift'];
  var blPaint = painter(BL_ALL, BL_W);
  var blWin = function (a, k) { a.rm(['tms-bl-r0', 'tms-bl-r1', 'tms-bl-r2', 'tms-bl-r3'], 'on'); if (k >= 0) a.add('tms-bl-r' + k, 'on'); };

  S.push({
    level: 'core', id: 'ts-baselines', title: 'Naive & Seasonal-Naive Baselines', pillar: 'Baselines', file: 'baselines.py',
    tag: 'Before any model, build the dumbest forecasts that could work. <b>Seasonal naive</b> (copy last week) is the bar every real model has to clear.',
    code: [
      '# Kumo Coffee Shinjuku · cups per day · 3 weeks of history',
      'hist = [203, 202, 214, 217, 239, 252, 234,',
      '        202, 217, 220, 223, 244, 256, 248,',
      '        216, 217, 230, 228, 249, 267, 253]',
      'H = 7  # forecast the next week',
      'naive = [hist[-1]] * H',
      'print(naive[0])  # 253',
      'avg = sum(hist) / len(hist)',
      'mean_fc = [avg] * H  # 230.0 every day',
      'snaive = hist[-7:]  # same weekday, last week',
      'print(snaive)',
      'actual = [220, 229, 230, 243, 253, 277, 255]',
      'def mae(fc):',
      '    return sum(abs(f - a) for f, a in zip(fc, actual)) / H',
      'for name, fc in [("naive", naive), ("mean", mean_fc),',
      '                 ("snaive", snaive)]:',
      '    print(name, round(mae(fc), 1))  # 16.6 17.0 6.7',
      'growth = (sum(hist[-7:]) - sum(hist[-14:-7])) / 7  # 7.1',
      'drift = [s + growth for s in snaive]',
      'print(round(mae(drift), 1), round(1 - mae(drift) / mae(snaive), 2))  # 4.9 0.27'
    ].join('\n'),
    html: svg(axes(BL_B, [200, 250], weekTicks) + blDiv +
        ln('tms-bl-hist', BL_B, BL_H, 'blue') + ln('tms-bl-act', BL_B, blJoin(BL_A), 'blue thin', 20) +
        ln('tms-bl-naive', BL_B, blJoin(BL_FC.naive), 'gray fat', 20) + ln('tms-bl-mean', BL_B, blJoin(BL_FC.mean), 'purple fat', 20) +
        ln('tms-bl-snaive', BL_B, blJoin(BL_FC.snaive), 'amber fat', 20) + ln('tms-bl-drift', BL_B, blJoin(BL_FC.drift), 'green fat', 20) +
        '<g id="tms-bl-hdots" class="hidden">' + dots('tms-bl-h', BL_B, BL_H, 'blue') + '</g>' +
        '<g id="tms-bl-adots" class="hidden">' + dots('tms-bl-a', BL_B, BL_A, 'blue big', 21) + '</g>') +
      I('tms-bl-hl', 62, 14, 'Kumo Coffee Shinjuku · <b>cups per day</b>', { cls: 'tms-lbl' }) +
      I('tms-bl-fl', 400, 34, '<b>next week?</b>', { cls: 'tms-lbl blue hidden' }) +
      I('tms-bl-tb', 548, 50, blTable, { w: 232, cls: 'tms-tbl hidden' }) +
      noteBox('tms-bl-n', 548, 200, 232) +
      moral('tms-bl-moral', 'Every forecast must beat seasonal naive before it ships'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Three weeks of history at the Shinjuku store, and the job is to forecast the next 7 days. Before any model, build <b>baselines</b>.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl'); blWin(a, -1);
      }, wait: 3200 },
      { line: [5, 6], say: '<b>Naive</b>: tomorrow equals today. Every day of next week gets last Sunday’s 253 cups.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl tms-bl-naive'); blWin(a, -1);
      }, wait: 3000 },
      { line: [7, 8], say: '<b>Mean</b>: every day gets the three-week average, 230.0 cups. Steady, but blind to the weekend.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl tms-bl-naive tms-bl-mean'); blWin(a, -1);
      }, wait: 3000 },
      { line: [9, 10], say: '<b>Seasonal naive</b>: each day copies the same weekday of last week, so it keeps the Saturday peak for free.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl tms-bl-naive tms-bl-mean tms-bl-snaive'); blWin(a, -1);
      }, wait: 3200 },
      { line: [11], say: 'Now the real week arrives (blue dots). Hold every forecast up against what actually happened.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-naive tms-bl-mean tms-bl-snaive tms-bl-act tms-bl-adots'); blWin(a, -1);
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: '<b>MAE</b> is the average size of the miss. Naive is off by 16.6 cups a day, mean by 17.0, and seasonal naive by only 6.7.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-naive tms-bl-mean tms-bl-snaive tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2'); blWin(a, 2);
      }, wait: 3600 },
      { line: [17, 18], say: 'One small upgrade: seasonal naive plus last week’s growth (+7.1 cups a day). The MAE falls to 4.9.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-snaive tms-bl-drift tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2 tms-bl-r3'); blWin(a, 3);
      }, wait: 3400 },
      { line: [19], say: '<b>Skill</b> compares any model with the baseline. A skill of zero or less means the model is not worth shipping, however clever it is.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-snaive tms-bl-drift tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2 tms-bl-r3 tms-bl-n'); blWin(a, 3);
        note(a, 'tms-bl-n', 'green', 'Skill = 1 − MAE(model) ÷ MAE(seasonal naive) = 1 − 4.9 ÷ 6.7 = <b>27%</b> better than the baseline.');
      }, wait: 3800 },
      { line: [9], say: 'Always report your model next to seasonal naive. If it cannot beat a copy of last week, keep the copy.', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-snaive tms-bl-drift tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2 tms-bl-r3 tms-bl-moral'); blWin(a, 2);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-anatomy': {
      facts: [
        ['Trend', 'The slow, long-run direction of the series (growth, decline, a new level).'],
        ['Seasonality', 'A pattern that repeats with a fixed, known period: day of week, month of year, hour of day.'],
        ['Cycle', 'Rises and falls with no fixed period (business cycles). Not the same as seasonality.'],
        ['Noise (residual)', 'What is left after trend and season. Its size sets the best accuracy you can hope for.'],
        ['Additive vs multiplicative', 'Additive: the season adds a fixed amount. Multiplicative: it adds a percentage, so the swing grows with the level.']
      ],
      pitfalls: [
        'Calling any wiggle “seasonality”: a season needs a fixed period you can name.',
        'Using an additive view on a series whose weekend swing doubles as the business doubles.',
        'Trying to model the noise: chasing it gives a model that fits the past and fails tomorrow.'
      ],
      uses: [
        'Retail and café sales: weekly pattern plus holidays on top of a growth trend.',
        'Web traffic and cloud load: daily and weekly cycles for capacity planning.',
        'Energy demand: daily, weekly and yearly seasons at once.'
      ],
      interview: [
        { q: 'What is the difference between seasonality and a cycle?', a: 'Seasonality repeats with a fixed, known period (every 7 days, every 12 months). A cycle rises and falls without a fixed period, like a business cycle, so you cannot simply repeat it.' },
        { q: 'How do you tell additive from multiplicative seasonality?', a: 'Plot the series: if the seasonal swing stays the same size as the level grows, it is additive. If it grows in proportion to the level, it is multiplicative; a log transform turns it into additive.' }
      ]
    },
    'ts-resample-ma': {
      facts: [
        ['Resampling', 'Changing the time step: downsampling (hours to days) aggregates, upsampling (days to hours) must fill or interpolate.'],
        ['Aggregate', 'Sum for flows and counts (sales, cups); mean for levels (temperature, price); last value for balances (stock on hand).'],
        ['Trailing moving average', 'Mean of the last k values. Uses only the past, so it is safe for live forecasts, but it lags.'],
        ['Centred moving average', 'Mean of k values around a point. No lag, but it needs future values.'],
        ['Window = season', 'A window of one full season (7 for daily data with a weekly pattern) cancels the seasonal pattern.']
      ],
      pitfalls: [
        'Summing a bucket with missing rows and reading the gap as a real drop.',
        'Averaging a count (or summing a temperature) because the default aggregate was used.',
        'Feeding a centred average into a forecast model: it leaks future values into the past.'
      ],
      uses: [
        'Daily dashboards with a 7-day average line that hides the weekday zig-zag.',
        'Turning event logs (one row per sale) into a regular daily series before modelling.',
        'Week-on-week reporting for store managers.'
      ],
      interview: [
        { q: 'Why does a 7-day moving average remove the weekly pattern?', a: 'Every window contains exactly one of each weekday, so the weekday effects add up to the same total in every window and the pattern cancels out. What is left is the level plus averaged noise.' },
        { q: 'You resample events to daily totals and see a sudden drop. What do you check first?', a: 'The row or event count per bucket and the data load logs. A missing file or late partition gives a smaller sum that looks like a real drop.' }
      ]
    },
    'ts-baselines': {
      facts: [
        ['Naive forecast', 'Every future value equals the last observed value. Hard to beat for random-walk series like prices.'],
        ['Seasonal naive', 'Each future value equals the value one season ago (same weekday last week).'],
        ['Mean forecast', 'Every future value equals the historical average. Ignores trend and season.'],
        ['MAE', 'Mean absolute error: the average size of the miss, in the units of the data.'],
        ['Skill score', '1 − error(model) ÷ error(baseline). Above 0 means better than the baseline.']
      ],
      pitfalls: [
        'Reporting a model’s accuracy without any baseline next to it.',
        'Comparing against the plain naive baseline only, when seasonal naive is much stronger for seasonal data.',
        'Testing a baseline on a different period than the model.'
      ],
      uses: [
        'The first forecast in any new project, shipped in a day while a better model is built.',
        'A fallback when the main model fails or its data is late.',
        'The yardstick in monitoring: alert when the model stops beating seasonal naive.'
      ],
      interview: [
        { q: 'Your new model has an MAE of 12 cups. Is that good?', a: 'It depends on the baseline. Compute seasonal naive on the same test period: if it gets 10, the model is worse than copying last week. Report the skill score, not just the raw error.' },
        { q: 'When is the plain naive forecast a strong baseline?', a: 'When the series behaves like a random walk with no clear season, such as many prices or exchange rates: the last value is often the best simple guess.' }
      ]
    }
  });
})();
