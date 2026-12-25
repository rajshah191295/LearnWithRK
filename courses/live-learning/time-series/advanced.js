/* Time Series track: Advanced lessons (level 'adv'): ML features, rolling-origin backtests, metric pitfalls,
 * prediction intervals.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies and figures are fictional examples (Kumo Coffee is a made-up café chain in Tokyo).
 * Every number on stage comes from the fixed data below; a check throws if it drifts.
 * Every step paints its full end state (paint() shows exactly the listed items and lines).
 * Every class and id starts with tms- (shared chart CSS: core.css, extra: advanced.css). */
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
  var cell = function (w, html, cls) { return '<span class="' + (cls || '') + '" style="width:' + w + 'px">' + html + '</span>'; };
  /* least squares y = a + b x; returns the in-sample MAE */
  var fitMae = function (xs, ys) {
    var mx = mean(xs), my = mean(ys);
    var b = sum(xs.map(function (x, i) { return (x - mx) * (ys[i] - my); })) / sum(xs.map(function (x) { return (x - mx) * (x - mx); }));
    return mean(xs.map(function (x, i) { return Math.abs(my + b * (x - mx) - ys[i]); }));
  };

  /* ======================= 1. Forecasting with ML features ======================= */
  var ML_Y = [203, 202, 214, 217, 239, 252, 234, 202, 217, 220, 223, 244, 256, 248,
    216, 217, 262, 228, 249, 267, 253, 220, 229, 230, 243, 253, 277, 255];
  var ML_VIS = [374, 352, 391, 388, 445, 445, 415, 349, 403, 399, 395, 448, 443, 461,
    395, 382, 484, 398, 451, 475, 464, 393, 418, 405, 449, 449, 502, 453];
  var ML_HOL = 16;
  var ML_ROWS = range(21).map(function (k) {
    var t = k + 7;
    return { t: t, dow: t % 7, hol: t === ML_HOL ? 1 : 0, lag1: ML_Y[t - 1], lag7: ML_Y[t - 7], roll: mean(ML_Y.slice(t - 7, t)), vis: ML_VIS[t], y: ML_Y[t] };
  });
  var mlPred = function (r) { return 0.7 * r.lag7 + 0.3 * r.roll + 25 * r.hol; };
  var ML_H = ML_ROWS[ML_HOL - 7];
  var ML_YS = ML_ROWS.map(function (r) { return r.y; });
  var ML_MAE_LAG = fitMae(ML_ROWS.map(function (r) { return r.lag7; }), ML_YS);
  var ML_MAE_LEAK = fitMae(ML_ROWS.map(function (r) { return r.vis; }), ML_YS);
  var ML_MAE_SI = mean(ML_ROWS.slice(7).map(function (r) { return Math.abs(mlPred(r) - r.y); }));
  if (ML_H.lag1 !== 217 || ML_H.lag7 !== 220 || r1(ML_H.roll) !== '232.0' || r1(mlPred(ML_H)) !== '248.6' || ML_H.y !== 262 ||
    r1(mlPred(ML_H) - 25) !== '223.6' || r1(ML_MAE_LAG) !== '7.2' || r1(ML_MAE_LEAK) !== '4.2' || r1(ML_MAE_SI) !== '9.2') throw new Error('ts-ml-features: data drifted');
  var ML_B = { x: 62, y: 40, w: 320, h: 104, lo: 190, hi: 280, n: 28 };
  var ML_CW = [64, 50, 66, 58, 58, 66, 64, 58, 62];
  var mlHead = '<div class="tms-tr h">' + cell(ML_CW[0], 'day') + cell(ML_CW[1], 'dow', 'k-cal') + cell(ML_CW[2], 'holiday', 'k-cal') +
    cell(ML_CW[3], 'lag_1', 'k-lag') + cell(ML_CW[4], 'lag_7', 'k-lag') + cell(ML_CW[5], 'roll_7', 'k-roll') + cell(ML_CW[6], 'visits', 'k-leak') +
    cell(ML_CW[7], 'cups', 'k-y') + cell(ML_CW[8], 'pred', 'k-pred') + '</div>';
  var mlBody = ML_ROWS.slice(7, 14).map(function (r) {
    return '<div class="tms-tr' + (r.hol ? ' amber' : '') + '" id="tms-ml-r' + r.t + '">' + cell(ML_CW[0], DAYS[r.dow]) + cell(ML_CW[1], r.dow, 'k-cal') +
      cell(ML_CW[2], r.hol, 'k-cal') + cell(ML_CW[3], r.lag1, 'k-lag') + cell(ML_CW[4], r.lag7, 'k-lag') + cell(ML_CW[5], r1(r.roll), 'k-roll') +
      cell(ML_CW[6], r.vis, 'k-leak') + cell(ML_CW[7], '<b>' + r.y + '</b>', 'k-y') + cell(ML_CW[8], r1(mlPred(r)), 'k-pred') + '</div>';
  }).join('');
  var mlHolMark = '<path class="tms-mark amber" d="M' + X(ML_B, ML_HOL).toFixed(1) + ' ' + (ML_B.y - 2) + ' V' + (ML_B.y + ML_B.h) + '"/>';
  var mlWeek3 = '<rect id="tms-ml-w3" class="tms-zone blue hidden" x="' + (X(ML_B, 14) - 4).toFixed(1) + '" y="' + ML_B.y + '" width="' + (X(ML_B, 20) - X(ML_B, 14) + 8).toFixed(1) + '" height="' + ML_B.h + '"/>';
  var ML_ALL = ['tms-ml-dots', 'tms-ml-w3', 'tms-ml-tb', 'tms-ml-n', 'tms-ml-moral'];
  var ML_W = ['tms-ml-raw'];
  var mlPaint = painter(ML_ALL, ML_W);
  var ML_COLS = 's-lag s-roll s-cal s-leak s-pred';
  var mlCols = function (a, on) { a.rm('tms-ml-tb', ML_COLS); if (on) a.add('tms-ml-tb', on); };
  var mlRow = function (a, t) { a.rm(ML_ROWS.slice(7, 14).map(function (r) { return 'tms-ml-r' + r.t; }), 'on'); if (t) a.add('tms-ml-r' + t, 'on'); };

  S.push({
    level: 'adv', id: 'ts-ml-features', title: 'Forecasting with ML Features', pillar: 'Features', file: 'features.py',
    tag: 'Machine-learning models do not read a series; they read a <b>table</b>. Lags, rolling means and calendar flags turn the past into columns, but only what you would <b>know at forecast time</b> may go in.',
    code: [
      'cups = [203, 202, 214, 217, 239, 252, 234, 202, 217, 220, 223, 244, 256, 248,',
      '        216, 217, 262, 228, 249, 267, 253, 220, 229, 230, 243, 253, 277, 255]',
      'HOLIDAY = {16}  # a public holiday on Wednesday of week 3',
      'visits = [374, 352, 391, 388, 445, 445, 415, 349, 403, 399, 395, 448, 443, 461,',
      '          395, 382, 484, 398, 451, 475, 464, 393, 418, 405, 449, 449, 502, 453]',
      'rows = []',
      'for t in range(7, len(cups)):',
      '    rows.append({"dow": t % 7, "holiday": int(t in HOLIDAY),',
      '                 "lag_1": cups[t - 1], "lag_7": cups[t - 7],',
      '                 "roll_7": sum(cups[t - 7:t]) / 7,  # the 7 days BEFORE t',
      '                 "y": cups[t]})',
      'r = rows[16 - 7]',
      'print(r["lag_1"], r["lag_7"], round(r["roll_7"], 1))  # 217 220 232.0',
      'def stand_in(r):  # fixed weights; a real model learns them',
      '    return 0.7 * r["lag_7"] + 0.3 * r["roll_7"] + 25 * r["holiday"]',
      'print(round(stand_in(r), 1), r["y"])  # 248.6 262',
      'def fit_mae(xs, ys):  # least squares y = a + b*x, in-sample MAE',
      '    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)',
      '    b = sum((x - mx) * (v - my) for x, v in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)',
      '    return sum(abs(my + b * (x - mx) - v) for x, v in zip(xs, ys)) / len(ys)',
      'ys = [r["y"] for r in rows]',
      'print(round(fit_mae([r["lag_7"] for r in rows], ys), 1))  # 7.2',
      'print(round(fit_mae(visits[7:], ys), 1))  # 4.2: too good. A leak!'
    ].join('\n'),
    html: svg(axes(ML_B, [200, 250], weekTicks) + mlWeek3 + mlHolMark + ln('tms-ml-raw', ML_B, ML_Y, 'blue') +
        '<g id="tms-ml-dots" class="hidden">' + dots('tms-ml-p', ML_B, ML_Y, 'blue') + '</g>') +
      I('tms-ml-hl', 62, 10, 'Kumo Coffee Shinjuku · <b>cups per day</b> · holiday in week 3', { cls: 'tms-lbl' }) +
      I('tms-ml-tb', 62, 182, mlHead + mlBody, { w: 586, cls: 'tms-tbl tms-ml-tb hidden' }) +
      noteBox('tms-ml-n', 410, 34, 370) +
      moral('tms-ml-moral', 'A feature may only use what you would know when you make the forecast'),
    steps: [
      { line: [0, 1, 2], say: 'Four weeks at the Shinjuku store, with a public holiday on the Wednesday of week 3 (262 cups). We want a model that can learn effects like that.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots'); mlCols(a, ''); mlRow(a, 0);
      }, wait: 3400 },
      { line: [5, 6, 10], say: 'ML models need a <b>table</b>: one row per day, the target in one column (cups) and everything we know beforehand in the others. Here is week 3.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, ''); mlRow(a, 0);
      }, wait: 3600 },
      { line: [8], say: '<b>Lag features</b> copy past values into the row: lag_1 is yesterday, lag_7 is the same weekday last week. The model can now learn the weekly pattern.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, 's-lag'); mlRow(a, 0);
      }, wait: 3600 },
      { line: [9], say: 'A <b>rolling mean</b> gives the recent level. It must use the 7 days <b>before</b> today: shift first, then average, or today’s answer leaks into its own feature.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, 's-lag s-roll'); mlRow(a, 0);
      }, wait: 3600 },
      { line: [2, 7], say: '<b>Calendar features</b> are known years ahead: day of week, holidays, paydays, school breaks. The holiday flag is what lets a model learn the Wednesday spike.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, 's-lag s-roll s-cal'); mlRow(a, ML_HOL);
      }, wait: 3600 },
      { line: [11, 12, 13, 14, 15], say: 'A stand-in model with fixed weights predicts 248.6 for the holiday (actual 262). Without the holiday flag it would say 223.6 and miss by 38.4 cups.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-n'); mlCols(a, 's-lag s-roll s-cal s-pred'); mlRow(a, ML_HOL);
        note(a, 'tms-ml-n', 'blue', 'pred = 0.7 × lag_7 + 0.3 × roll_7 + 25 × holiday. A real model (linear regression, gradient boosting) <b>learns</b> such weights from the table; here they are fixed so you can follow the arithmetic.');
      }, wait: 4000 },
      { line: [3, 4, 16, 17, 18, 19, 20, 21, 22], say: 'Now a tempting column: door-counter <b>visits</b> on the same day. A model on visits scores MAE 4.2, against 7.2 for lag_7. Too good to be true.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-n'); mlCols(a, 's-lag s-roll s-cal s-leak'); mlRow(a, 0);
        note(a, 'tms-ml-n', 'red', '<b>Leakage</b>: today’s visits are only known after the store closes, but the forecast is made the evening before. In production this column is empty, and the 4.2 never happens.');
      }, wait: 4200 },
      { line: [8], say: 'Forecasting several days ahead adds a twist: three days out, lag_1 is a day that has not happened yet. Lags must be at least as long as the horizon, or be filled step by step.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-n'); mlCols(a, 's-lag s-roll s-cal'); mlRow(a, 0);
        note(a, 'tms-ml-n', 'amber', '<b>Recursive</b>: predict tomorrow, feed it back as lag_1, repeat (errors pile up). <b>Direct</b>: one model per horizon using only lags ≥ h. lag_7 is safe for every horizon up to 7 days.');
      }, wait: 4200 },
      { line: [9, 22], say: 'Features turn forecasting into ordinary supervised learning, as long as every column is honest about time.', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-moral'); mlCols(a, 's-lag s-roll s-cal s-pred'); mlRow(a, 0);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Backtesting with a rolling origin ======================= */
  var BT_Y = [203, 202, 214, 217, 239, 252, 234, 202, 217, 220, 223, 244, 256, 248, 216, 217, 230, 228, 249, 267, 253,
    220, 229, 230, 243, 253, 277, 255, 226, 235, 243, 243, 264, 282, 264, 257, 255, 266, 252, 271, 287, 272];
  var BT_O = [14, 21, 28, 35];
  var btSn = function (tr) { return tr.slice(-7); };
  var btDr = function (tr) { var g = (sum(tr.slice(-7)) - sum(tr.slice(-14, -7))) / 7; return tr.slice(-7).map(function (v) { return v + g; }); };
  var btMae = function (fc, te) { return mean(fc.map(function (f, i) { return Math.abs(f - te[i]); })); };
  var BT_M = BT_O.map(function (o) { return btMae(btDr(BT_Y.slice(0, o)), BT_Y.slice(o, o + 7)); });
  var BT_S = BT_O.map(function (o) { return btMae(btSn(BT_Y.slice(0, o)), BT_Y.slice(o, o + 7)); });
  if (BT_M.map(r1).join() !== '3.9,4.9,3.2,8.2' || BT_S.map(r1).join() !== '7.1,6.7,7.1,14.7' || r1(mean(BT_M)) !== '5.1' ||
    r1(mean(BT_S)) !== '8.9' || BT_Y.length !== 42) throw new Error('ts-backtest: data drifted');
  var BT_B = { x: 62, y: 40, w: 440, h: 118, lo: 190, hi: 300, n: 42 };
  var WEEK6 = ['wk 1', 'wk 2', 'wk 3', 'wk 4', 'wk 5', 'wk 6'];
  var BT_DX = BT_B.w / 41, BT_RY = 200, BT_RH = 30;
  var btCell = function (t, y, cls) { return '<rect class="tms-bar ' + cls + '" x="' + (X(BT_B, t) - BT_DX / 2 + 1).toFixed(1) + '" y="' + y + '" width="' + (BT_DX - 2).toFixed(1) + '" height="18" rx="2"/>'; };
  var btFold = function (k) {
    var o = BT_O[k], y = BT_RY + k * BT_RH, s = '<g id="tms-bt-f' + k + '" class="hidden"><text class="tms-tx r" x="' + (BT_B.x - 8) + '" y="' + (y + 13) + '">' + (k + 1) + '</text>';
    for (var t = 0; t < o + 7; t++) s += btCell(t, y, t < o ? 'blue' : 'amber');
    return s + '</g>';
  };
  var BT_KF = [3, 9, 16, 24, 29, 33, 38];   /* random k-fold: test days scattered through time */
  var btKfold = function () {
    var s = '<g id="tms-bt-kf" class="hidden">';
    for (var t = 0; t < 42; t++) s += btCell(t, BT_RY, BT_KF.indexOf(t) >= 0 ? 'amber' : 'blue');
    return s + '</g>';
  };
  var btPromo = '<rect id="tms-bt-pz" class="tms-zone red hidden" x="' + (X(BT_B, 35) - 4).toFixed(1) + '" y="' + BT_B.y + '" width="' + (X(BT_B, 37) - X(BT_B, 35) + 8).toFixed(1) + '" height="' + BT_B.h + '"/>';
  var btGap = '<rect id="tms-bt-gap" class="tms-zone gray hidden" x="' + (X(BT_B, 28) - BT_DX / 2).toFixed(1) + '" y="' + (BT_RY + 2 * BT_RH - 3) + '" width="' + BT_DX.toFixed(1) + '" height="24"/>';
  var btTable = '<div class="tms-tr h">' + cell(54, 'fold') + cell(80, 'model') + cell(82, 'seasonal naive') + '</div>' +
    BT_O.map(function (o, k) {
      return '<div class="tms-tr" id="tms-bt-r' + k + '">' + cell(54, String(k + 1)) + cell(80, r1(BT_M[k]), 'good') + cell(82, r1(BT_S[k])) + '</div>';
    }).join('') +
    '<div class="tms-tr blue" id="tms-bt-r4">' + cell(54, 'mean') + cell(80, '<b>' + r1(mean(BT_M)) + '</b>', 'good') + cell(82, r1(mean(BT_S))) + '</div>';
  var BT_ALL = ['tms-bt-dots', 'tms-bt-pz', 'tms-bt-kf', 'tms-bt-f0', 'tms-bt-f1', 'tms-bt-f2', 'tms-bt-f3', 'tms-bt-gap', 'tms-bt-key', 'tms-bt-tb',
    'tms-bt-r0', 'tms-bt-r1', 'tms-bt-r2', 'tms-bt-r3', 'tms-bt-r4', 'tms-bt-n', 'tms-bt-moral'];
  var btPaint = painter(BT_ALL, ['tms-bt-raw']);
  var FOLDS = 'tms-bt-f0 tms-bt-f1 tms-bt-f2 tms-bt-f3';
  var ROWS = 'tms-bt-tb tms-bt-r0 tms-bt-r1 tms-bt-r2 tms-bt-r3 tms-bt-r4';

  S.push({
    level: 'adv', id: 'ts-backtest', title: 'Backtesting with a Rolling Origin', pillar: 'Validation', file: 'backtest.py',
    tag: 'Test a forecast the way it will be used: train on the past, forecast the next week, move the <b>origin</b> forward and repeat. Random splits leak the future.',
    code: [
      'cups = [203, 202, 214, 217, 239, 252, 234, 202, 217, 220, 223, 244, 256, 248,',
      '        216, 217, 230, 228, 249, 267, 253, 220, 229, 230, 243, 253, 277, 255,',
      '        226, 235, 243, 243, 264, 282, 264, 257, 255, 266, 252, 271, 287, 272]',
      'H = 7',
      'def snaive(train):',
      '    return train[-7:]',
      'def model(train):  # seasonal naive + last week\'s growth',
      '    g = (sum(train[-7:]) - sum(train[-14:-7])) / 7',
      '    return [v + g for v in train[-7:]]',
      'def mae(fc, test):',
      '    return sum(abs(f - a) for f, a in zip(fc, test)) / len(test)',
      'scores = []',
      'for origin in (14, 21, 28, 35):  # expanding window',
      '    train, test = cups[:origin], cups[origin:origin + H]',
      '    scores.append((mae(model(train), test), mae(snaive(train), test)))',
      'for k, (m, s) in enumerate(scores, 1):',
      '    print(k, round(m, 1), round(s, 1))  # fold 4: 8.2 vs 14.7',
      'print(round(sum(m for m, _ in scores) / 4, 1),',
      '      round(sum(s for _, s in scores) / 4, 1))  # 5.1 8.9'
    ].join('\n'),
    html: svg(axes(BT_B, [200, 250, 300], WEEK6.map(function (w, k) { return [k * 7 + 3, w]; })) + btPromo + ln('tms-bt-raw', BT_B, BT_Y, 'blue') +
        '<g id="tms-bt-dots" class="hidden">' + dots('tms-bt-p', BT_B, BT_Y, 'blue') + '</g>' +
        btKfold() + btFold(0) + btFold(1) + btFold(2) + btFold(3) + btGap) +
      I('tms-bt-hl', 62, 10, 'Kumo Coffee Shinjuku · <b>6 weeks</b> of cups per day', { cls: 'tms-lbl' }) +
      I('tms-bt-key', 62, 176, '<span class="blue"><i></i>train</span><span class="amber"><i></i>test</span>', { cls: 'tms-key hidden' }) +
      I('tms-bt-tb', 548, 40, btTable, { w: 232, cls: 'tms-tbl hidden' }) +
      noteBox('tms-bt-n', 548, 206, 232) +
      moral('tms-bt-moral', 'Backtest like production: past to train, the next horizon to test, many origins'),
    steps: [
      { line: [0, 1, 2], say: 'Six weeks at the Shinjuku store. How good is our forecast <b>really</b>? We need a test that matches how it will be used: every week, forecast the next 7 days.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots');
      }, wait: 3400 },
      { line: [3], say: 'Ordinary random k-fold picks test days all over the timeline. The model then trains on days <b>after</b> the days it is tested on: it peeks at the future, and the score looks better than it will be.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-kf tms-bt-key tms-bt-n');
        note(a, 'tms-bt-n', 'red', 'Random split: 7 test days scattered, 35 train days around them. Weekly patterns and levels from the future leak into training.');
      }, wait: 4000 },
      { line: [12, 13], say: '<b>Rolling origin</b>: fold 1 trains on the first 14 days and tests on the next 7. Only the past is used, exactly as in production.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-f0 tms-bt-key');
      }, wait: 3600 },
      { line: [12, 13, 14], say: 'Then move the origin one week forward and repeat. The training window <b>expands</b>; each fold tests a new, unseen week.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-key');
      }, wait: 3600 },
      { line: [4, 5, 6, 7, 8, 14, 15, 16], say: 'Score the model and seasonal naive on every fold. The model wins all four: 3.9, 4.9, 3.2 and 8.2 against 7.1, 6.7, 7.1 and 14.7.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-key tms-bt-tb tms-bt-r0 tms-bt-r1 tms-bt-r2 tms-bt-r3');
      }, wait: 3800 },
      { line: [17, 18], say: 'Average MAE 5.1 against 8.9. But look at the <b>spread</b>: fold 4 is more than twice as bad as fold 3, because a 3-day promotion hit that week.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-pz ' + FOLDS + ' tms-bt-key ' + ROWS);
        a.add('tms-bt-r3', 'on');
      }, wait: 3800 },
      { line: [13], say: 'Copy production details: if data arrives a day late, leave a <b>gap</b> between training and test. Test the same horizon you will forecast.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-gap tms-bt-key ' + ROWS + ' tms-bt-n');
        a.rm('tms-bt-r3', 'on');
        note(a, 'tms-bt-n', 'amber', '<b>Gap</b>: train ends Sunday, but Sunday’s data lands on Tuesday? Then the real forecast starts with a missing day; the backtest must too.');
      }, wait: 3800 },
      { line: [12, 14], say: 'Refit inside every fold with the same code path as production, and keep the seasonal-naive column: it shows whether the model earns its keep in each period.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-key ' + ROWS + ' tms-bt-n');
        a.rm('tms-bt-r3', 'on');
        note(a, 'tms-bt-n', 'blue', 'Report: mean MAE, worst fold, and skill vs seasonal naive per fold. More folds give a fairer picture than one lucky test week.');
      }, wait: 3800 },
      { line: [12], say: 'A backtest is only as honest as its time order. Keep the future out, and look at every fold, not just the average.', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-pz ' + FOLDS + ' tms-bt-key ' + ROWS + ' tms-bt-moral');
        a.rm('tms-bt-r3', 'on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. MAE, MAPE and sMAPE pitfalls ======================= */
  var MT_A = [12, 9, 1, 14, 10, 18, 15];
  var MT_F = [10, 11, 4, 12, 13, 15, 14];
  var MT_H = [14, 8, 2, 16, 9, 20, 12, 10, 13, 5, 11, 14, 15, 18];
  var MT_E = MT_F.map(function (f, i) { return f - MT_A[i]; });
  var MT_MAE = mean(MT_E.map(Math.abs));
  var MT_APE = MT_E.map(function (e, i) { return Math.abs(e) / MT_A[i] * 100; });
  var MT_MAPE = mean(MT_APE);
  var MT_MAPE6 = (sum(MT_APE) - MT_APE[2]) / 6;
  var MT_SAPE = MT_F.map(function (f, i) { return Math.abs(f - MT_A[i]) / ((MT_A[i] + f) / 2) * 100; });
  var MT_SMAPE = mean(MT_SAPE);
  var MT_WAPE = sum(MT_E.map(Math.abs)) / sum(MT_A) * 100;
  var MT_SCALE = mean(range(7).map(function (k) { return Math.abs(MT_H[k + 7] - MT_H[k]); }));
  var MT_MASE = MT_MAE / MT_SCALE;
  if (MT_MAE.toFixed(2) !== '2.29' || Math.round(MT_APE[2]) !== 300 || r1(MT_MAPE) !== '58.1' || r1(MT_MAPE6) !== '17.8' ||
    Math.round(MT_SAPE[2]) !== 120 || r1(MT_SMAPE) !== '32.1' || r1(MT_WAPE) !== '20.3' || MT_SCALE.toFixed(2) !== '4.71' ||
    MT_MASE.toFixed(2) !== '0.48') throw new Error('ts-metrics: data drifted');
  var MT_B = { x: 92, y: 48, w: 360, h: 140, lo: 0, hi: 20, n: 7 };
  var MT_Z = 352, MT_K = 0.8, MT_CAP = 130;   /* error panel: zero y, px per %, cap (%) */
  var mtBars = MT_A.map(function (v, i) {
    var h = (v - MT_B.lo) / (MT_B.hi - MT_B.lo) * MT_B.h;
    return '<rect class="tms-bar blue" x="' + (X(MT_B, i) - 16).toFixed(1) + '" y="' + (MT_B.y + MT_B.h - h).toFixed(1) + '" width="32" height="' + h.toFixed(1) + '" rx="3"/>' +
      '<text class="tms-tx c" x="' + X(MT_B, i).toFixed(1) + '" y="' + (MT_B.y + MT_B.h - h - 5).toFixed(1) + '">' + v + '</text>';
  }).join('');
  var mtPct = function (gid, vals, tn) {
    return '<g id="' + gid + '" class="hidden">' + vals.map(function (p, i) {
      var h = Math.min(p, MT_CAP) * MT_K, big = p > MT_CAP;
      return '<rect class="tms-bar ' + (big ? 'red' : tn) + '" x="' + (X(MT_B, i) - 12).toFixed(1) + '" y="' + (MT_Z - h).toFixed(1) + '" width="24" height="' + h.toFixed(1) + '" rx="2"/>' +
        '<text class="tms-tx c" x="' + X(MT_B, i).toFixed(1) + '" y="' + (MT_Z - h - 4).toFixed(1) + '">' + Math.round(p) + '%</text>' +
        (big ? '<path class="tms-mark red" d="M' + (X(MT_B, i) - 15).toFixed(1) + ' ' + (MT_Z - h + 10).toFixed(1) + ' l30 -6"/>' : '');
    }).join('') + '</g>';
  };
  var MT_ROWS = [['MAE', MT_MAE.toFixed(2) + ' scones'], ['MAPE', r1(MT_MAPE) + '%'], ['MAPE without Wed', r1(MT_MAPE6) + '%'],
    ['sMAPE', r1(MT_SMAPE) + '%'], ['WAPE', r1(MT_WAPE) + '%'], ['MASE', MT_MASE.toFixed(2)]];
  var mtTable = '<div class="tms-tr h">' + cell(132, 'metric') + cell(96, 'value') + '</div>' + MT_ROWS.map(function (r, k) {
    return '<div class="tms-tr" id="tms-mt-r' + k + '">' + cell(132, r[0]) + cell(96, '<b>' + r[1] + '</b>') + '</div>';
  }).join('');
  var MT_RIDS = range(6).map(function (k) { return 'tms-mt-r' + k; });
  var MT_ALL = ['tms-mt-fdots', 'tms-mt-ape', 'tms-mt-sape', 'tms-mt-zl', 'tms-mt-lh', 'tms-mt-tb', 'tms-mt-n', 'tms-mt-moral'].concat(MT_RIDS);
  var mtPaint = painter(MT_ALL, ['tms-mt-fc']);
  var mtLow = function (a, html) { a.text('tms-mt-lh', html); };
  var mtRows = function (n, hot) { return MT_RIDS.slice(0, n).join(' ') + (hot === undefined ? '' : ''); };
  var mtHot = function (a, k) { a.rm(MT_RIDS, 'on'); if (k >= 0) a.add('tms-mt-r' + k, 'on'); };

  S.push({
    level: 'adv', id: 'ts-metrics', title: 'MAE, MAPE & sMAPE Pitfalls', pillar: 'Metrics', file: 'metrics.py',
    tag: 'Percentage errors feel easy to explain, but they <b>explode near zero</b> and reward under-forecasting. Know what each metric punishes before you pick one.',
    code: [
      '# Kichijoji kiosk · matcha scones per day · one test week',
      'actual   = [12, 9, 1, 14, 10, 18, 15]',
      'forecast = [10, 11, 4, 12, 13, 15, 14]',
      'hist = [14, 8, 2, 16, 9, 20, 12, 10, 13, 5, 11, 14, 15, 18]',
      'err = [f - a for f, a in zip(forecast, actual)]',
      'mae = sum(abs(e) for e in err) / len(err)',
      'ape = [abs(e) / a * 100 for e, a in zip(err, actual)]',
      'print(round(mae, 2), [round(p) for p in ape])  # Wednesday: 300%',
      'mape = sum(ape) / len(ape)',
      'print(round(mape, 1), round((sum(ape) - ape[2]) / 6, 1))  # 58.1 17.8',
      'smape = [abs(f - a) / ((a + f) / 2) * 100 for f, a in zip(forecast, actual)]',
      'print(round(smape[2]), round(sum(smape) / len(smape), 1))  # 120 32.1',
      'wape = sum(abs(e) for e in err) / sum(actual) * 100',
      'scale = sum(abs(hist[t] - hist[t - 7]) for t in range(7, len(hist))) / 7',
      'mase = mae / scale',
      'print(round(wape, 1), round(scale, 2), round(mase, 2))  # 20.3 4.71 0.48'
    ].join('\n'),
    html: svg(axes(MT_B, [0, 10, 20], DAYS.map(function (d, i) { return [i, d]; })) + mtBars + ln('tms-mt-fc', MT_B, MT_F, 'amber fat') +
        '<g id="tms-mt-fdots" class="hidden">' + dots('tms-mt-f', MT_B, MT_F, 'amber big') + '</g>' +
        '<path id="tms-mt-zl" class="tms-ax hidden" d="M' + (MT_B.x - 20) + ' ' + MT_Z + ' H' + (MT_B.x + MT_B.w + 20) + '"/>' +
        mtPct('tms-mt-ape', MT_APE, 'amber') + mtPct('tms-mt-sape', MT_SAPE, 'purple')) +
      I('tms-mt-hl', 62, 10, 'Kichijoji kiosk · <b>matcha scones</b> · actual bars, forecast line', { cls: 'tms-lbl' }) +
      I('tms-mt-lh', 62, 222, '', { cls: 'tms-lbl hidden' }) +
      I('tms-mt-tb', 530, 40, mtTable, { w: 250, cls: 'tms-tbl hidden' }) +
      noteBox('tms-mt-n', 530, 228, 250) +
      moral('tms-mt-moral', 'Choose the metric for the decision, and never MAPE near zero'),
    steps: [
      { line: [0, 1, 2], say: 'A small kiosk sells matcha scones. On Wednesday a delivery problem left only 1 scone to sell. Here is the forecast against what happened.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots'); mtHot(a, -1);
      }, wait: 3400 },
      { line: [4, 5, 7], say: '<b>MAE</b> averages the size of the misses: 2.29 scones a day. It is in the units of the business, and every scone of error counts the same.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(1)); mtHot(a, 0);
      }, wait: 3600 },
      { line: [6, 7], say: '<b>APE</b> divides each miss by the actual. Most days are 7% to 30%, but on Wednesday a miss of 3 scones on an actual of 1 is <b>300%</b>.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(1) + ' tms-mt-zl tms-mt-ape tms-mt-lh'); mtHot(a, -1);
        mtLow(a, '<b>APE</b> = |forecast − actual| ÷ actual');
      }, wait: 3800 },
      { line: [8, 9], say: 'One tiny day drives the average: <b>MAPE</b> is 58.1%, and 17.8% without Wednesday. With an actual of 0, MAPE cannot be computed at all.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(3) + ' tms-mt-zl tms-mt-ape tms-mt-lh'); mtHot(a, 1);
        mtLow(a, '<b>APE</b> = |forecast − actual| ÷ actual');
      }, wait: 3800 },
      { line: [6], say: 'MAPE is also lopsided. Under-forecasting can cost at most 100%, but over-forecasting has no limit, so a model tuned on MAPE learns to forecast <b>low</b>.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(3) + ' tms-mt-zl tms-mt-ape tms-mt-lh tms-mt-n'); mtHot(a, -1);
        mtLow(a, '<b>APE</b> = |forecast − actual| ÷ actual');
        note(a, 'tms-mt-n', 'amber', 'Actual 100: forecast 50 → APE 50%; forecast 150 → 50%; forecast 300 → 200%. But forecast 0 → only 100%. Low forecasts are “safe” for MAPE, and empty shelves are not.');
      }, wait: 4200 },
      { line: [10, 11], say: '<b>sMAPE</b> divides by the average of actual and forecast, so it stays between 0% and 200%. Wednesday drops to 120%, but the metric is still unstable near zero.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(4) + ' tms-mt-zl tms-mt-sape tms-mt-lh tms-mt-n'); mtHot(a, 3);
        mtLow(a, '<b>sMAPE</b> = |forecast − actual| ÷ ((actual + forecast) ÷ 2)');
        note(a, 'tms-mt-n', 'purple', 'sMAPE is not symmetric either. Actual 100: forecast 150 → 40%, forecast 50 → 66.7%. This time the <b>under</b>-forecast costs more.');
      }, wait: 4200 },
      { line: [12], say: '<b>WAPE</b> divides the total miss by the total sold: 20.3%. Big days weigh more and small days cannot explode it. A good default for volumes.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(5) + ' tms-mt-zl tms-mt-sape tms-mt-lh'); mtHot(a, 4);
        mtLow(a, '<b>sMAPE</b> = |forecast − actual| ÷ ((actual + forecast) ÷ 2)');
      }, wait: 3800 },
      { line: [13, 14, 15], say: '<b>MASE</b> divides MAE by the in-sample error of seasonal naive (4.71). 0.48 means about half the error of copying last week; below 1 beats the baseline.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(6) + ' tms-mt-n'); mtHot(a, 5);
        note(a, 'tms-mt-n', 'green', 'MASE is scale-free and works with zeros, so it can compare scones with coffee. WAPE or MAE for money talk, MASE for comparing many series.');
      }, wait: 4200 },
      { line: [5, 12, 14], say: 'The same forecast scores 2.29, 58.1%, 32.1%, 20.3% or 0.48. Pick the metric for the decision before you compare any models.', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(6) + ' tms-mt-moral'); mtHot(a, -1);
      }, wait: 3800 }
    ]
  });

  /* ======================= 4. Prediction intervals ======================= */
  var PI_E = [-9, 4, -3, 7, 1, -12, 5, 2, -6, 10, -1, 3, -4, 8, 0, -7, 14, -2, 6, -5];
  var PI_SORT = PI_E.slice().sort(function (p, q) { return p - q; });
  var PI_LO = PI_SORT[2], PI_HI = PI_SORT[17];
  var PI_HIST = [216, 217, 230, 228, 249, 267, 253, 220, 229, 230, 243, 253, 277, 255];
  var PI_FC = [226, 235, 243, 243, 264, 282, 264];
  var PI_BAND = PI_FC.map(function (f, h) { return [f + PI_LO * Math.sqrt(h + 1), f + PI_HI * Math.sqrt(h + 1)]; });
  var PI_RIN = [2, -3, 4, -1, -5, 3, 1, -4, 5, -2];
  var PI_SD = Math.sqrt(mean(PI_RIN.map(function (r) { return r * r; })));
  var PI_NW = 1.28 * PI_SD;
  var PI_NEW = [3, -6, 9, 1, -4, 5, -8, 2, 7, -2];
  var PI_IN1 = PI_NEW.filter(function (e) { return e >= PI_LO && e <= PI_HI; }).length;
  var PI_IN2 = PI_NEW.filter(function (e) { return Math.abs(e) <= PI_NW; }).length;
  if (PI_LO !== -7 || PI_HI !== 8 || r1(PI_BAND[0][0]) !== '219.0' || r1(PI_BAND[0][1]) !== '234.0' || r1(PI_BAND[6][0]) !== '245.5' ||
    r1(PI_BAND[6][1]) !== '285.2' || PI_SD.toFixed(2) !== '3.32' || r1(PI_NW) !== '4.2' || PI_IN1 !== 8 || PI_IN2 !== 5) throw new Error('ts-intervals: data drifted');
  var PI_EX = function (e) { return 82 + (e + 14) * 13; };   /* error strip: x of an error value */
  var piStrip = function () {
    var s = '<path class="tms-ax" d="M70 92 H490"/>';
    [-10, -5, 0, 5, 10, 15].forEach(function (v) { s += '<text class="tms-tx c" x="' + PI_EX(v) + '" y="108">' + (v > 0 ? '+' : '') + v + '</text>'; });
    var seen = {};
    PI_SORT.forEach(function (e, k) {
      seen[e] = (seen[e] || 0) + 1;
      s += '<circle id="tms-pi-e' + k + '" class="tms-pt ' + (k < 2 || k > 17 ? 'red' : 'blue') + '" cx="' + PI_EX(e) + '" cy="' + (84 - (seen[e] - 1) * 9) + '" r="4"/>';
    });
    return s;
  };
  var piBracket = '<g id="tms-pi-br" class="hidden"><rect class="tms-band green" x="' + PI_EX(PI_LO) + '" y="58" width="' + (PI_EX(PI_HI) - PI_EX(PI_LO)) + '" height="34"/>' +
    '<text class="tms-tx c" x="' + PI_EX(PI_LO) + '" y="52">' + PI_LO + '</text><text class="tms-tx c" x="' + PI_EX(PI_HI) + '" y="52">+' + PI_HI + '</text></g>';
  var PI_B = { x: 62, y: 196, w: 440, h: 150, lo: 200, hi: 310, n: 21 };
  var piBandPath = function (scale) {
    var up = PI_BAND.map(function (b, h) { return X(PI_B, 14 + h).toFixed(1) + ' ' + Y(PI_B, PI_FC[h] + (b[1] - PI_FC[h]) * scale).toFixed(1); });
    var dn = PI_BAND.map(function (b, h) { return X(PI_B, 14 + h).toFixed(1) + ' ' + Y(PI_B, PI_FC[h] + (b[0] - PI_FC[h]) * scale).toFixed(1); }).reverse();
    return 'M' + X(PI_B, 13).toFixed(1) + ' ' + Y(PI_B, PI_HIST[13]).toFixed(1) + ' L' + up.join(' L') + ' L' + dn.join(' L') + ' Z';
  };
  var piFan = '<path id="tms-pi-fan" class="tms-band green hidden" d="' + piBandPath(1) + '"/>';
  /* the same band without widening (every horizon gets the 1-day width) */
  var piFlat = '<path id="tms-pi-flat" class="tms-band amber hidden" d="M' + X(PI_B, 13).toFixed(1) + ' ' + Y(PI_B, PI_HIST[13]).toFixed(1) + ' L' +
    PI_FC.map(function (f, h) { return X(PI_B, 14 + h).toFixed(1) + ' ' + Y(PI_B, f + PI_HI).toFixed(1); }).join(' L') + ' L' +
    PI_FC.map(function (f, h) { return X(PI_B, 14 + h).toFixed(1) + ' ' + Y(PI_B, f + PI_LO).toFixed(1); }).reverse().join(' L') + ' Z"/>';
  var PI_CX = function (e) { return 590 + (e + 10) * 9; };   /* coverage strips */
  var piCov = function (gid, y, lo, hi, tn) {
    var s = '<g id="' + gid + '" class="hidden"><rect class="tms-band ' + tn + '" x="' + PI_CX(lo).toFixed(1) + '" y="' + (y - 12) + '" width="' + (PI_CX(hi) - PI_CX(lo)).toFixed(1) + '" height="24"/>' +
      '<path class="tms-ax" d="M570 ' + y + ' H780"/>';
    PI_NEW.forEach(function (e) {
      var inside = e >= lo && e <= hi;
      s += '<circle class="tms-pt ' + (inside ? 'green' : 'red') + '" cx="' + PI_CX(e).toFixed(1) + '" cy="' + y + '" r="4.2"/>';
    });
    return s + '</g>';
  };
  var PI_ALL = ['tms-pi-br', 'tms-pi-sl', 'tms-pi-low', 'tms-pi-hdots', 'tms-pi-fan', 'tms-pi-flat', 'tms-pi-c1', 'tms-pi-c2', 'tms-pi-l1', 'tms-pi-l2', 'tms-pi-k1', 'tms-pi-k2', 'tms-pi-n', 'tms-pi-moral'];
  var piPaint = painter(PI_ALL, ['tms-pi-h', 'tms-pi-fc']);

  S.push({
    level: 'adv', id: 'ts-intervals', title: 'Prediction Intervals', pillar: 'Uncertainty', file: 'intervals.py',
    tag: 'A single number hides how sure you are. A <b>prediction interval</b> built from past backtest errors says “between 219 and 234, 8 times out of 10”, and you can check that claim.',
    code: [
      'errs = [-9, 4, -3, 7, 1, -12, 5, 2, -6, 10, -1, 3, -4, 8, 0, -7, 14, -2, 6, -5]',
      's = sorted(errs)  # 20 one-day-ahead backtest errors (actual - forecast)',
      'lo, hi = s[2], s[-3]  # keep the middle 16 of 20 = 80%',
      'print(lo, hi)  # -7 8',
      'fc = [226, 235, 243, 243, 264, 282, 264]  # next 7 days',
      'band = [(f + lo * (h + 1) ** 0.5, f + hi * (h + 1) ** 0.5)',
      '        for h, f in enumerate(fc)]  # wider further out',
      'print([round(v, 1) for v in band[0] + band[-1]])  # [219.0, 234.0, 245.5, 285.2]',
      'resid_in = [2, -3, 4, -1, -5, 3, 1, -4, 5, -2]  # in-sample fit errors',
      'sd = (sum(r * r for r in resid_in) / len(resid_in)) ** 0.5',
      'print(round(1.28 * sd, 1))  # normal 80% half-width: 4.2',
      'new = [3, -6, 9, 1, -4, 5, -8, 2, 7, -2]  # the next 10 real errors',
      'print(sum(lo <= e <= hi for e in new))  # 8 of 10 inside',
      'print(sum(abs(e) <= 1.28 * sd for e in new))  # only 5 of 10'
    ].join('\n'),
    html: svg(piBracket + piStrip() +
        '<g id="tms-pi-low" class="hidden">' + axes(PI_B, [225, 275], [[6, 'last 2 weeks'], [17, 'next 7 days']]) + '</g>' + piFlat + piFan +
        ln('tms-pi-h', PI_B, PI_HIST, 'blue') + ln('tms-pi-fc', PI_B, [PI_HIST[13]].concat(PI_FC), 'green fat', 13) +
        '<g id="tms-pi-hdots" class="hidden">' + dots('tms-pi-q', PI_B, PI_HIST, 'blue') + '</g>' +
        piCov('tms-pi-c1', 250, PI_LO, PI_HI, 'green') + piCov('tms-pi-c2', 318, -PI_NW, PI_NW, 'amber')) +
      I('tms-pi-hl', 62, 10, '20 backtest errors, 1 day ahead · <b>actual − forecast</b>', { cls: 'tms-lbl' }) +
      I('tms-pi-sl', 62, 160, '<b>forecast</b> with an 80% interval', { cls: 'tms-lbl green hidden' }) +
      stat('tms-pi-k1', 560, 34, 220, '80% interval, 1 day ahead', '−7 … +8 cups') +
      stat('tms-pi-k2', 560, 98, 220, 'next 7 days: day 1 → day 7', '219–234 → 246–285') +
      I('tms-pi-l1', 560, 218, '<b>backtest interval</b>: 8 of 10 inside', { cls: 'tms-lbl green hidden' }) +
      I('tms-pi-l2', 560, 286, '<b>in-sample ±4.2</b>: 5 of 10 inside', { cls: 'tms-lbl red hidden' }) +
      noteBox('tms-pi-n', 560, 196, 220) +
      moral('tms-pi-moral', 'Build intervals from honest backtest errors, then check their coverage'),
    steps: [
      { line: [0, 1], say: 'A backtest leaves a gift: 20 real one-day-ahead errors. Sorted on a line, they show how far off the forecast usually is, from −12 to +14 cups.', run: function (a) {
        piPaint(a, '');
      }, wait: 3600 },
      { line: [2, 3], say: 'For an <b>80% interval</b>, keep the middle 16 of the 20 errors: drop the 2 lowest and the 2 highest. The range is −7 to +8 cups.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1');
      }, wait: 3600 },
      { line: [4], say: 'Add that range to tomorrow’s forecast of 226: tomorrow will most likely land between 219 and 234 cups.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc');
      }, wait: 3400 },
      { line: [5, 6, 7], say: 'Errors grow with the horizon, so the band must <b>widen</b>. A simple rule scales it by √h; by day 7 the range is 246 to 285.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan');
      }, wait: 3800 },
      { line: [5, 6], say: 'The √h rule assumes errors add up like a random walk. Better still: keep separate backtest errors for each horizon and take their quantiles.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-flat tms-pi-n');
        note(a, 'tms-pi-n', 'amber', 'The amber band keeps the 1-day width for all 7 days: far too confident for day 7. Uncertainty should fan out.');
      }, wait: 3800 },
      { line: [11, 12], say: 'Now check the claim. Of the next 10 real errors, 8 land inside −7 … +8. An 80% interval should cover about 8 in 10, and it does.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1');
      }, wait: 3800 },
      { line: [8, 9, 10, 13], say: 'A common shortcut uses the model’s <b>in-sample</b> errors and a normal curve: ±4.2 cups. Only 5 of the 10 new errors fit. In-sample errors are too kind.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1 tms-pi-c2 tms-pi-l2');
      }, wait: 4000 },
      { line: [2], say: 'Intervals turn forecasts into decisions: order for the upper bound of a perishable item, staff for the middle. Models can also learn quantiles directly with the <b>pinball loss</b>.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1 tms-pi-c2 tms-pi-l2');
      }, wait: 4000 },
      { line: [12, 13], say: 'An interval is a promise you can test. Build it from out-of-sample errors, widen it with the horizon, and track its coverage.', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1 tms-pi-c2 tms-pi-l2 tms-pi-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-ml-features': {
      facts: [
        ['Lag feature', 'A past value of the target copied into the row (lag_1 = yesterday, lag_7 = same weekday last week).'],
        ['Rolling feature', 'A statistic over a past window (mean, max, std). Must be computed on values before the forecast time.'],
        ['Calendar feature', 'Day of week, month, holidays, paydays, school breaks: known in advance for any date.'],
        ['Leakage', 'Any feature that uses information not available when the forecast is made. It inflates backtest scores.'],
        ['Recursive vs direct', 'Recursive feeds predictions back in as lags; direct trains one model per horizon with lags ≥ h.']
      ],
      pitfalls: [
        'Computing a rolling mean before shifting, so today’s value is part of its own feature.',
        'Using same-day signals (visits, weather actuals) that only exist after the fact.',
        'Training one global model across stores without a store id or scale normalisation.'
      ],
      uses: [
        'Gradient-boosted trees on lag and calendar features, a common winner in retail forecasting.',
        'One global model for thousands of products, sharing patterns across them.',
        'Adding external drivers that are known ahead: price plans, promotions, opening hours.'
      ],
      interview: [
        { q: 'How do you check a feature for leakage?', a: 'Ask for each column: at the moment the forecast is made, would this value exist? Then rebuild the feature with an explicit cut-off time and re-run the backtest; a big score drop means it leaked.' },
        { q: 'Your forecast horizon is 14 days. Can you use lag_7?', a: 'Not directly for days 8 to 14, because those lags are in the future. Use lags of 14 or more, a direct model per horizon, or recursive filling with predicted values.' }
      ]
    },
    'ts-backtest': {
      facts: [
        ['Rolling origin', 'Evaluate at several forecast origins, each time training only on data before the origin.'],
        ['Expanding window', 'Training data grows with each fold. Sliding window: fixed length, oldest data dropped.'],
        ['Horizon', 'How far ahead each test forecast goes; it should match the production horizon.'],
        ['Gap', 'Days left out between training end and test start, to copy data delays in production.']
      ],
      pitfalls: [
        'Random k-fold on time series: future information leaks into training.',
        'Tuning hyperparameters on the same folds you report as the final score.',
        'Reporting only the mean and hiding one terrible fold.'
      ],
      uses: [
        'Choosing between models and baselines before a launch.',
        'Producing the error samples used for prediction intervals.',
        'Checking that a model still works after a data or business change.'
      ],
      interview: [
        { q: 'Why is random cross-validation wrong for forecasting?', a: 'Rows close in time are correlated, and random folds let the model train on days after the test days. It learns the future level and pattern, so the score is too optimistic.' },
        { q: 'Expanding or sliding window: when do you use which?', a: 'Expanding uses all history and is good when the process is stable. Sliding keeps only recent data and adapts when old behaviour is no longer relevant, such as after a big change in the business.' }
      ]
    },
    'ts-metrics': {
      facts: [
        ['MAE', 'Mean absolute error, in units. Optimal forecast for it is the median.'],
        ['RMSE', 'Root mean squared error: punishes big misses more. Optimal forecast is the mean.'],
        ['MAPE', 'Mean absolute percentage error. Undefined at 0, explodes near 0, rewards under-forecasting.'],
        ['sMAPE', '|F − A| ÷ ((|A| + |F|) ÷ 2), between 0% and 200%. Still unstable near zero and not symmetric.'],
        ['WAPE / MASE', 'WAPE = Σ|error| ÷ Σ actual. MASE = MAE ÷ in-sample seasonal-naive MAE; below 1 beats the baseline.']
      ],
      pitfalls: [
        'Averaging MAPE across products where some sell 1 unit a day.',
        'Comparing MAE across series with different scales.',
        'Quoting sMAPE as if it were symmetric.'
      ],
      uses: [
        'WAPE for total-volume planning in retail and supply chain.',
        'MASE for comparing many series of different sizes.',
        'MAE in units (cups, staff hours) when talking to operations teams.'
      ],
      interview: [
        { q: 'Why can a model tuned on MAPE be biased low?', a: 'An under-forecast can at most cost 100% error, while an over-forecast has no upper limit. Lowering forecasts reduces the risk of very large percentage errors, so the model drifts below the true level.' },
        { q: 'Which metric would you use for 10,000 products with many slow sellers?', a: 'A scale-free metric that handles zeros, such as MASE, or a volume-weighted one such as WAPE. MAPE would be dominated by tiny products and undefined on days with zero sales.' }
      ]
    },
    'ts-intervals': {
      facts: [
        ['Prediction interval', 'A range that should contain the future value with a stated probability (e.g. 80%).'],
        ['Empirical interval', 'Built from quantiles of out-of-sample (backtest) errors; no distribution assumed.'],
        ['Coverage', 'Share of real outcomes that land inside the interval; should match the nominal level.'],
        ['Pinball (quantile) loss', 'Loss function that trains a model to predict a chosen quantile directly.'],
        ['Confidence vs prediction interval', 'A confidence interval is about a parameter (the mean); a prediction interval is about a single future value and is wider.']
      ],
      pitfalls: [
        'Using in-sample residuals: they are smaller than real future errors.',
        'Keeping the same width at every horizon.',
        'Never checking coverage after launch.'
      ],
      uses: [
        'Safety stock and ordering for perishables.',
        'Staffing ranges for shops and call centres.',
        'Alerting: values far outside the interval are worth a look.'
      ],
      interview: [
        { q: 'Your 90% intervals cover only 70% of outcomes. What do you do?', a: 'They are too narrow. Rebuild them from out-of-sample errors per horizon, check for a shift in the data since training, and recalibrate (widen) until backtest coverage is close to 90%.' },
        { q: 'How is a prediction interval different from a confidence interval?', a: 'A confidence interval describes uncertainty about an estimated parameter such as the mean. A prediction interval must also include the noise of a single new observation, so it is wider.' }
      ]
    }
  });
})();
