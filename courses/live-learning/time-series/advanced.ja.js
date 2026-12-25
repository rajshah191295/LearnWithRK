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
  var WEEK = ['第1週', '第2週', '第3週', '第4週'];
  var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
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
  var mlHead = '<div class="tms-tr h">' + cell(ML_CW[0], '日') + cell(ML_CW[1], '曜日', 'k-cal') + cell(ML_CW[2], '祝日', 'k-cal') +
    cell(ML_CW[3], 'lag_1', 'k-lag') + cell(ML_CW[4], 'lag_7', 'k-lag') + cell(ML_CW[5], 'roll_7', 'k-roll') + cell(ML_CW[6], '来店数', 'k-leak') +
    cell(ML_CW[7], '杯数', 'k-y') + cell(ML_CW[8], '予測', 'k-pred') + '</div>';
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
    level: 'adv', id: 'ts-ml-features', title: '特徴量を使った機械学習による予測', pillar: '特徴量', file: 'features.py',
    tag: '機械学習モデルは系列をそのまま読むのではなく、<b>表</b>を読みます。ラグ、移動平均、カレンダーのフラグで過去を列に変えますが、入れてよいのは<b>予測する時点で分かっている</b>情報だけです。',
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
      I('tms-ml-hl', 62, 10, 'Kumo Coffee 新宿店 · <b>1日の杯数</b> · 第3週に祝日', { cls: 'tms-lbl' }) +
      I('tms-ml-tb', 62, 182, mlHead + mlBody, { w: 586, cls: 'tms-tbl tms-ml-tb hidden' }) +
      noteBox('tms-ml-n', 410, 34, 370) +
      moral('tms-ml-moral', '特徴量に使えるのは、予測する時点で分かっている情報だけ'),
    steps: [
      { line: [0, 1, 2], say: '新宿店の4週間です。第3週の水曜日は祝日でした（262杯）。こうした効果を学べるモデルを作りたいところです。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots'); mlCols(a, ''); mlRow(a, 0);
      }, wait: 3400 },
      { line: [5, 6, 10], say: '機械学習モデルには<b>表</b>が必要です。1日を1行にし、ある列に目的変数（杯数）、ほかの列に事前に分かっていることを入れます。これが第3週です。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, ''); mlRow(a, 0);
      }, wait: 3600 },
      { line: [8], say: '<b>ラグ特徴量</b>は過去の値を行にコピーします。lag_1 は前日、lag_7 は先週の同じ曜日です。これでモデルは週のパターンを学べます。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, 's-lag'); mlRow(a, 0);
      }, wait: 3600 },
      { line: [9], say: '<b>移動平均</b>は最近の水準を表します。使うのは今日<b>より前</b>の7日間です。先にずらしてから平均しないと、今日の答えが自分の特徴量に漏れてしまいます。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, 's-lag s-roll'); mlRow(a, 0);
      }, wait: 3600 },
      { line: [2, 7], say: '<b>カレンダー特徴量</b>は何年も先まで分かっています。曜日、祝日、給料日、学校の休み。祝日フラグがあるからこそ、モデルは水曜日の急増を学べます。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb'); mlCols(a, 's-lag s-roll s-cal'); mlRow(a, ML_HOL);
      }, wait: 3600 },
      { line: [11, 12, 13, 14, 15], say: '重みを固定した代用モデルは祝日を 248.6 と予測します（実績 262）。祝日フラグがなければ 223.6 と予測し、38.4 杯外れていたはずです。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-n'); mlCols(a, 's-lag s-roll s-cal s-pred'); mlRow(a, ML_HOL);
        note(a, 'tms-ml-n', 'blue', 'pred = 0.7 × lag_7 + 0.3 × roll_7 + 25 × holiday。実際のモデル（線形回帰、勾配ブースティング）はこうした重みを表から<b>学習</b>します。ここでは計算を追えるように固定しています。');
      }, wait: 4000 },
      { line: [3, 4, 16, 17, 18, 19, 20, 21, 22], say: '魅力的な列が出てきました。同じ日のドアカウンターの<b>来店数</b>です。来店数を使ったモデルの MAE は 4.2、lag_7 は 7.2。うますぎる話です。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-n'); mlCols(a, 's-lag s-roll s-cal s-leak'); mlRow(a, 0);
        note(a, 'tms-ml-n', 'red', '<b>リーク</b>：今日の来店数は閉店後にしか分かりませんが、予測は前日の夜に行います。本番ではこの列は空で、4.2 は決して実現しません。');
      }, wait: 4200 },
      { line: [8], say: '数日先を予測するときは注意が必要です。3日先の予測では、lag_1 はまだ起きていない日です。ラグは予測期間以上の長さにするか、1ステップずつ埋める必要があります。', run: function (a) {
        mlPaint(a, 'tms-ml-raw tms-ml-dots tms-ml-w3 tms-ml-tb tms-ml-n'); mlCols(a, 's-lag s-roll s-cal'); mlRow(a, 0);
        note(a, 'tms-ml-n', 'amber', '<b>再帰型</b>：明日を予測し、それを lag_1 として戻して繰り返します（誤差が積み重なります）。<b>直接型</b>：予測期間ごとに1つのモデルを作り、h 以上のラグだけを使います。lag_7 は7日先まで安全です。');
      }, wait: 4200 },
      { line: [9, 22], say: 'すべての列が時間に正直である限り、特徴量を使えば予測はふつうの教師あり学習になります。', run: function (a) {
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
  var WEEK6 = ['第1週', '第2週', '第3週', '第4週', '第5週', '第6週'];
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
  var btTable = '<div class="tms-tr h">' + cell(54, 'フォールド') + cell(80, 'モデル') + cell(82, '季節ナイーブ') + '</div>' +
    BT_O.map(function (o, k) {
      return '<div class="tms-tr" id="tms-bt-r' + k + '">' + cell(54, String(k + 1)) + cell(80, r1(BT_M[k]), 'good') + cell(82, r1(BT_S[k])) + '</div>';
    }).join('') +
    '<div class="tms-tr blue" id="tms-bt-r4">' + cell(54, '平均') + cell(80, '<b>' + r1(mean(BT_M)) + '</b>', 'good') + cell(82, r1(mean(BT_S))) + '</div>';
  var BT_ALL = ['tms-bt-dots', 'tms-bt-pz', 'tms-bt-kf', 'tms-bt-f0', 'tms-bt-f1', 'tms-bt-f2', 'tms-bt-f3', 'tms-bt-gap', 'tms-bt-key', 'tms-bt-tb',
    'tms-bt-r0', 'tms-bt-r1', 'tms-bt-r2', 'tms-bt-r3', 'tms-bt-r4', 'tms-bt-n', 'tms-bt-moral'];
  var btPaint = painter(BT_ALL, ['tms-bt-raw']);
  var FOLDS = 'tms-bt-f0 tms-bt-f1 tms-bt-f2 tms-bt-f3';
  var ROWS = 'tms-bt-tb tms-bt-r0 tms-bt-r1 tms-bt-r2 tms-bt-r3 tms-bt-r4';

  S.push({
    level: 'adv', id: 'ts-backtest', title: 'ローリングオリジンによるバックテスト', pillar: '検証', file: 'backtest.py',
    tag: '実際の使い方どおりに予測を試します。過去で学習し、翌週を予測し、<b>起点</b>を前に進めて繰り返します。ランダムな分割は未来を漏らします。',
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
      I('tms-bt-hl', 62, 10, 'Kumo Coffee 新宿店 · 1日の杯数 · <b>6週間</b>', { cls: 'tms-lbl' }) +
      I('tms-bt-key', 62, 176, '<span class="blue"><i></i>学習</span><span class="amber"><i></i>テスト</span>', { cls: 'tms-key hidden' }) +
      I('tms-bt-tb', 548, 40, btTable, { w: 232, cls: 'tms-tbl hidden' }) +
      noteBox('tms-bt-n', 548, 206, 232) +
      moral('tms-bt-moral', '本番と同じようにバックテスト：過去で学習、次の期間でテスト、起点は複数'),
    steps: [
      { line: [0, 1, 2], say: '新宿店の6週間です。この予測は<b>本当は</b>どれくらい良いのでしょう。使い方に合ったテストが必要です。毎週、次の7日間を予測します。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots');
      }, wait: 3400 },
      { line: [3], say: 'ふつうのランダムな k 分割では、テスト日が時間軸のあちこちから選ばれます。するとモデルはテスト日<b>より後</b>の日で学習し、未来をのぞき見るので、スコアが実際より良く見えます。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-kf tms-bt-key tms-bt-n');
        note(a, 'tms-bt-n', 'red', 'ランダム分割：テスト日7日がばらばらに散り、その周りの35日で学習します。未来の週パターンや水準が学習に漏れます。');
      }, wait: 4000 },
      { line: [12, 13], say: '<b>ローリングオリジン</b>：フォールド1は最初の14日で学習し、次の7日でテストします。本番とまったく同じく、過去だけを使います。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-f0 tms-bt-key');
      }, wait: 3600 },
      { line: [12, 13, 14], say: '次に起点を1週間進めて繰り返します。学習期間は<b>広がり</b>、各フォールドは新しい未知の週をテストします。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-key');
      }, wait: 3600 },
      { line: [4, 5, 6, 7, 8, 14, 15, 16], say: 'すべてのフォールドでモデルと季節ナイーブを採点します。モデルは4つとも勝ちます。3.9、4.9、3.2、8.2 対 7.1、6.7、7.1、14.7 です。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-key tms-bt-tb tms-bt-r0 tms-bt-r1 tms-bt-r2 tms-bt-r3');
      }, wait: 3800 },
      { line: [17, 18], say: '平均 MAE は 5.1 対 8.9。でも<b>ばらつき</b>を見てください。フォールド4はフォールド3の2倍以上悪く、その週に3日間のキャンペーンがあったためです。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots tms-bt-pz ' + FOLDS + ' tms-bt-key ' + ROWS);
        a.add('tms-bt-r3', 'on');
      }, wait: 3800 },
      { line: [13], say: '本番の細部をまねます。データが1日遅れて届くなら、学習とテストの間に<b>ギャップ</b>を空けます。予測するのと同じ期間でテストします。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-gap tms-bt-key ' + ROWS + ' tms-bt-n');
        a.rm('tms-bt-r3', 'on');
        note(a, 'tms-bt-n', 'amber', '<b>ギャップ</b>：学習は日曜で終わるのに、日曜のデータが届くのは火曜？ それなら本番の予測は1日欠けた状態で始まります。バックテストも同じにします。');
      }, wait: 3800 },
      { line: [12, 14], say: '各フォールドの中で、本番と同じコードで学習し直します。季節ナイーブの列も残しましょう。各期間でモデルが役に立っているかが分かります。', run: function (a) {
        btPaint(a, 'tms-bt-raw tms-bt-dots ' + FOLDS + ' tms-bt-key ' + ROWS + ' tms-bt-n');
        a.rm('tms-bt-r3', 'on');
        note(a, 'tms-bt-n', 'blue', '報告：平均 MAE、最悪のフォールド、フォールドごとの季節ナイーブに対するスキル。運のよい1週だけより、フォールドが多いほど公平な姿が見えます。');
      }, wait: 3800 },
      { line: [12], say: 'バックテストの正直さは時間の順序で決まります。未来を入れず、平均だけでなくすべてのフォールドを見ましょう。', run: function (a) {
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
  var MT_ROWS = [['MAE', MT_MAE.toFixed(2) + ' 個'], ['MAPE', r1(MT_MAPE) + '%'], ['水曜を除いた MAPE', r1(MT_MAPE6) + '%'],
    ['sMAPE', r1(MT_SMAPE) + '%'], ['WAPE', r1(MT_WAPE) + '%'], ['MASE', MT_MASE.toFixed(2)]];
  var mtTable = '<div class="tms-tr h">' + cell(132, '指標') + cell(96, '値') + '</div>' + MT_ROWS.map(function (r, k) {
    return '<div class="tms-tr" id="tms-mt-r' + k + '">' + cell(132, r[0]) + cell(96, '<b>' + r[1] + '</b>') + '</div>';
  }).join('');
  var MT_RIDS = range(6).map(function (k) { return 'tms-mt-r' + k; });
  var MT_ALL = ['tms-mt-fdots', 'tms-mt-ape', 'tms-mt-sape', 'tms-mt-zl', 'tms-mt-lh', 'tms-mt-tb', 'tms-mt-n', 'tms-mt-moral'].concat(MT_RIDS);
  var mtPaint = painter(MT_ALL, ['tms-mt-fc']);
  var mtLow = function (a, html) { a.text('tms-mt-lh', html); };
  var mtRows = function (n, hot) { return MT_RIDS.slice(0, n).join(' ') + (hot === undefined ? '' : ''); };
  var mtHot = function (a, k) { a.rm(MT_RIDS, 'on'); if (k >= 0) a.add('tms-mt-r' + k, 'on'); };

  S.push({
    level: 'adv', id: 'ts-metrics', title: 'MAE・MAPE・sMAPE の落とし穴', pillar: '評価指標', file: 'metrics.py',
    tag: 'パーセント誤差は説明しやすそうですが、<b>ゼロ付近で爆発</b>し、過小予測を有利にします。選ぶ前に、各指標が何を罰するかを知りましょう。',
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
      I('tms-mt-hl', 62, 10, '吉祥寺キオスク · <b>抹茶スコーン</b> · 棒が実績、線が予測', { cls: 'tms-lbl' }) +
      I('tms-mt-lh', 62, 222, '', { cls: 'tms-lbl hidden' }) +
      I('tms-mt-tb', 530, 40, mtTable, { w: 250, cls: 'tms-tbl hidden' }) +
      noteBox('tms-mt-n', 530, 228, 250) +
      moral('tms-mt-moral', '指標は意思決定に合わせて選ぶ。ゼロ付近で MAPE は使わない'),
    steps: [
      { line: [0, 1, 2], say: '小さなキオスクで抹茶スコーンを売っています。水曜日は配送トラブルで売れたのは1個だけでした。予測と実績を比べます。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots'); mtHot(a, -1);
      }, wait: 3400 },
      { line: [4, 5, 7], say: '<b>MAE</b> は外れの大きさの平均で、1日 2.29 個です。ビジネスの単位で表され、どのスコーン1個分の誤差も同じ重みです。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(1)); mtHot(a, 0);
      }, wait: 3600 },
      { line: [6, 7], say: '<b>APE</b> は各外れを実績で割ります。ほとんどの日は 7% から 30% ですが、水曜日は実績1個に対して3個外れたので <b>300%</b> です。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(1) + ' tms-mt-zl tms-mt-ape tms-mt-lh'); mtHot(a, -1);
        mtLow(a, '<b>APE</b> = |予測 − 実績| ÷ 実績');
      }, wait: 3800 },
      { line: [8, 9], say: '小さな1日が平均を動かします。<b>MAPE</b> は 58.1%、水曜を除くと 17.8% です。実績が 0 なら MAPE は計算すらできません。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(3) + ' tms-mt-zl tms-mt-ape tms-mt-lh'); mtHot(a, 1);
        mtLow(a, '<b>APE</b> = |予測 − 実績| ÷ 実績');
      }, wait: 3800 },
      { line: [6], say: 'MAPE は偏ってもいます。過小予測の損失は最大でも 100% ですが、過大予測には上限がありません。そのため MAPE で調整したモデルは<b>低め</b>に予測するようになります。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(3) + ' tms-mt-zl tms-mt-ape tms-mt-lh tms-mt-n'); mtHot(a, -1);
        mtLow(a, '<b>APE</b> = |予測 − 実績| ÷ 実績');
        note(a, 'tms-mt-n', 'amber', '実績 100：予測 50 → APE 50%、予測 150 → 50%、予測 300 → 200%。でも予測 0 → わずか 100%。低い予測は MAPE にとって「安全」ですが、空の棚は安全ではありません。');
      }, wait: 4200 },
      { line: [10, 11], say: '<b>sMAPE</b> は実績と予測の平均で割るので、0% から 200% の範囲に収まります。水曜日は 120% に下がりますが、ゼロ付近ではやはり不安定です。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(4) + ' tms-mt-zl tms-mt-sape tms-mt-lh tms-mt-n'); mtHot(a, 3);
        mtLow(a, '<b>sMAPE</b> = |予測 − 実績| ÷ ((実績 + 予測) ÷ 2)');
        note(a, 'tms-mt-n', 'purple', 'sMAPE も対称ではありません。実績 100：予測 150 → 40%、予測 50 → 66.7%。今度は<b>過小</b>予測のほうが損失が大きくなります。');
      }, wait: 4200 },
      { line: [12], say: '<b>WAPE</b> は外れの合計を販売数の合計で割ります：20.3%。大きな日ほど重く、小さな日で爆発しません。数量のよい標準指標です。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(5) + ' tms-mt-zl tms-mt-sape tms-mt-lh'); mtHot(a, 4);
        mtLow(a, '<b>sMAPE</b> = |予測 − 実績| ÷ ((実績 + 予測) ÷ 2)');
      }, wait: 3800 },
      { line: [13, 14, 15], say: '<b>MASE</b> は MAE を季節ナイーブの学習期間内の誤差（4.71）で割ります。0.48 は先週のコピーの約半分の誤差という意味で、1 未満ならベースラインに勝っています。', run: function (a) {
        mtPaint(a, 'tms-mt-fc tms-mt-fdots tms-mt-tb ' + mtRows(6) + ' tms-mt-n'); mtHot(a, 5);
        note(a, 'tms-mt-n', 'green', 'MASE は尺度に依存せずゼロも扱えるので、スコーンとコーヒーを比べられます。お金の話には WAPE や MAE、多くの系列の比較には MASE。');
      }, wait: 4200 },
      { line: [5, 12, 14], say: '同じ予測が 2.29、58.1%、32.1%、20.3%、0.48 と採点されます。モデルを比べる前に、意思決定に合う指標を選びましょう。', run: function (a) {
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
    level: 'adv', id: 'ts-intervals', title: '予測区間', pillar: '不確実性', file: 'intervals.py',
    tag: '1つの数字では、どれだけ確かかが分かりません。過去のバックテスト誤差から作る<b>予測区間</b>は「10回中8回は 219 から 234 の間」と言い、その主張は検証できます。',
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
        '<g id="tms-pi-low" class="hidden">' + axes(PI_B, [225, 275], [[6, '直近2週間'], [17, '次の7日間']]) + '</g>' + piFlat + piFan +
        ln('tms-pi-h', PI_B, PI_HIST, 'blue') + ln('tms-pi-fc', PI_B, [PI_HIST[13]].concat(PI_FC), 'green fat', 13) +
        '<g id="tms-pi-hdots" class="hidden">' + dots('tms-pi-q', PI_B, PI_HIST, 'blue') + '</g>' +
        piCov('tms-pi-c1', 250, PI_LO, PI_HI, 'green') + piCov('tms-pi-c2', 318, -PI_NW, PI_NW, 'amber')) +
      I('tms-pi-hl', 62, 10, '1日先のバックテスト誤差20個 · <b>実績 − 予測</b>', { cls: 'tms-lbl' }) +
      I('tms-pi-sl', 62, 160, '80% 区間つきの<b>予測</b>', { cls: 'tms-lbl green hidden' }) +
      stat('tms-pi-k1', 560, 34, 220, '80% 区間、1日先', '−7 … +8 杯') +
      stat('tms-pi-k2', 560, 98, 220, '次の7日間：1日目 → 7日目', '219–234 → 246–285') +
      I('tms-pi-l1', 560, 218, '<b>バックテスト区間</b>：10回中8回が内側', { cls: 'tms-lbl green hidden' }) +
      I('tms-pi-l2', 560, 286, '<b>学習内の ±4.2</b>：10回中5回が内側', { cls: 'tms-lbl red hidden' }) +
      noteBox('tms-pi-n', 560, 196, 220) +
      moral('tms-pi-moral', '区間は正直なバックテスト誤差から作り、カバー率を確かめる'),
    steps: [
      { line: [0, 1], say: 'バックテストはおまけをくれます。1日先の実際の誤差20個です。線上に並べると、予測が普段どれくらい外れるかが分かります。−12 から +14 杯です。', run: function (a) {
        piPaint(a, '');
      }, wait: 3600 },
      { line: [2, 3], say: '<b>80% 区間</b>には、20個の誤差の真ん中16個を残します。最も低い2個と最も高い2個を捨てると、範囲は −7 から +8 杯です。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1');
      }, wait: 3600 },
      { line: [4], say: 'この範囲を明日の予測 226 に足します。明日はおそらく 219 から 234 杯の間に収まります。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc');
      }, wait: 3400 },
      { line: [5, 6, 7], say: '誤差は予測期間とともに大きくなるので、帯は<b>広げる</b>必要があります。簡単なルールでは √h 倍にします。7日目の範囲は 246 から 285 です。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan');
      }, wait: 3800 },
      { line: [5, 6], say: '√h ルールは、誤差がランダムウォークのように積み重なると仮定しています。さらに良いのは、予測期間ごとにバックテスト誤差を分けて持ち、その分位点を使うことです。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-flat tms-pi-n');
        note(a, 'tms-pi-n', 'amber', '琥珀色の帯は7日間ずっと1日目の幅のままです。7日目にしては自信過剰すぎます。不確実性は扇形に広がるべきです。');
      }, wait: 3800 },
      { line: [11, 12], say: 'では主張を確かめます。次の実際の誤差10個のうち8個が −7 … +8 に入りました。80% 区間なら10回中約8回を含むはずで、そのとおりです。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1');
      }, wait: 3800 },
      { line: [8, 9, 10, 13], say: 'よくある近道は、モデルの<b>学習データ内</b>の誤差と正規分布を使います：±4.2 杯。新しい誤差10個のうち収まるのは5個だけです。学習内の誤差は甘すぎます。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1 tms-pi-c2 tms-pi-l2');
      }, wait: 4000 },
      { line: [2], say: '区間は予測を意思決定に変えます。生鮮品は上限に合わせて発注し、人員は中央に合わせます。<b>ピンボール損失</b>を使えば、モデルが分位点を直接学習することもできます。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1 tms-pi-c2 tms-pi-l2');
      }, wait: 4000 },
      { line: [12, 13], say: '区間は検証できる約束です。学習外の誤差から作り、予測期間とともに広げ、カバー率を追いましょう。', run: function (a) {
        piPaint(a, 'tms-pi-br tms-pi-k1 tms-pi-k2 tms-pi-low tms-pi-sl tms-pi-h tms-pi-hdots tms-pi-fc tms-pi-fan tms-pi-c1 tms-pi-l1 tms-pi-c2 tms-pi-l2 tms-pi-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-ml-features': {
      facts: [
        ['ラグ特徴量', '目的変数の過去の値を行にコピーしたもの（lag_1 = 前日、lag_7 = 先週の同じ曜日）。'],
        ['ローリング特徴量', '過去の窓での統計量（平均、最大、標準偏差）。予測時点より前の値で計算しなければなりません。'],
        ['カレンダー特徴量', '曜日、月、祝日、給料日、学校の休み。どの日付についても事前に分かります。'],
        ['リーク', '予測する時点で手に入らない情報を使う特徴量。バックテストのスコアを水増しします。'],
        ['再帰型と直接型', '再帰型は予測値をラグとして戻します。直接型は予測期間ごとに h 以上のラグで1つのモデルを学習します。']
      ],
      pitfalls: [
        'ずらす前に移動平均を計算し、今日の値が自分の特徴量に入ってしまう。',
        '事後にしか存在しない当日のシグナル（来店数、天気の実績）を使う。',
        '店舗 ID や尺度の正規化なしに、全店舗で1つのグローバルモデルを学習する。'
      ],
      uses: [
        'ラグとカレンダー特徴量を使った勾配ブースティング木。小売の予測でよく勝つ手法です。',
        '数千の商品に1つのグローバルモデルを使い、商品間でパターンを共有する。',
        '事前に分かっている外部要因を加える：価格計画、キャンペーン、営業時間。'
      ],
      interview: [
        { q: '特徴量のリークはどう確認しますか？', a: '各列について「予測する時点でこの値は存在するか」と問います。そのうえで明示的な締め時刻で特徴量を作り直し、バックテストをやり直します。スコアが大きく下がれば、リークしていたということです。' },
        { q: '予測期間が14日です。lag_7 を使えますか？', a: '8日目から14日目には直接は使えません。そのラグは未来にあるからです。14以上のラグ、予測期間ごとの直接型モデル、または予測値による再帰的な補完を使います。' }
      ]
    },
    'ts-backtest': {
      facts: [
        ['ローリングオリジン', '複数の予測起点で評価し、毎回起点より前のデータだけで学習すること。'],
        ['拡張ウィンドウ', '学習データがフォールドごとに増えます。スライディングウィンドウ：長さは固定で、最も古いデータを捨てます。'],
        ['予測期間（ホライズン）', '各テスト予測がどこまで先を見るか。本番の予測期間と合わせるべきです。'],
        ['ギャップ', '本番のデータ遅延をまねるため、学習の終わりとテストの始まりの間に空ける日数。']
      ],
      pitfalls: [
        '時系列でのランダムな k 分割：未来の情報が学習に漏れる。',
        '最終スコアとして報告するのと同じフォールドでハイパーパラメータを調整する。',
        '平均だけを報告し、ひどいフォールドを1つ隠す。'
      ],
      uses: [
        'リリース前にモデルとベースラインを比べて選ぶ。',
        '予測区間に使う誤差のサンプルを作る。',
        'データやビジネスが変わった後も、モデルがまだ機能するか確かめる。'
      ],
      interview: [
        { q: 'ランダムな交差検証はなぜ予測に向かないのですか？', a: '時間が近い行は相関しており、ランダムなフォールドではテスト日より後の日でモデルが学習できてしまいます。未来の水準やパターンを覚えるので、スコアが楽観的になりすぎます。' },
        { q: '拡張ウィンドウとスライディングウィンドウ、どちらをいつ使いますか？', a: '拡張は全履歴を使い、プロセスが安定しているときに向いています。スライディングは最近のデータだけを残し、ビジネスの大きな変化の後など、古い振る舞いがもう当てはまらないときに適応します。' }
      ]
    },
    'ts-metrics': {
      facts: [
        ['MAE', '平均絶対誤差。単位で表します。これを最小にする予測は中央値です。'],
        ['RMSE', '二乗平均平方根誤差。大きな外れをより重く罰します。最適な予測は平均です。'],
        ['MAPE', '平均絶対パーセント誤差。0 では定義できず、0 付近で爆発し、過小予測を有利にします。'],
        ['sMAPE', '|F − A| ÷ ((|A| + |F|) ÷ 2)、0% から 200% の間。それでもゼロ付近では不安定で、対称でもありません。'],
        ['WAPE / MASE', 'WAPE = Σ|誤差| ÷ Σ実績。MASE = MAE ÷ 学習期間内の季節ナイーブの MAE。1 未満ならベースラインに勝っています。']
      ],
      pitfalls: [
        '1日1個しか売れない商品も含めて MAPE を平均する。',
        '尺度の違う系列どうしで MAE を比べる。',
        'sMAPE を対称であるかのように扱う。'
      ],
      uses: [
        '小売やサプライチェーンの総量計画には WAPE。',
        '規模の違う多数の系列の比較には MASE。',
        '現場チームと話すときは単位（杯、人時）で表す MAE。'
      ],
      interview: [
        { q: 'MAPE で調整したモデルはなぜ低めに偏るのですか？', a: '過小予測の誤差は最大でも 100% ですが、過大予測には上限がありません。予測を下げると非常に大きなパーセント誤差のリスクが減るので、モデルは本当の水準より下に流れていきます。' },
        { q: '売れ行きの遅い商品が多い 10,000 商品なら、どの指標を使いますか？', a: 'ゼロを扱える尺度に依存しない指標（MASE など）か、数量で重み付けした指標（WAPE など）です。MAPE は小さな商品に支配され、販売ゼロの日には定義できません。' }
      ]
    },
    'ts-intervals': {
      facts: [
        ['予測区間', '将来の値を、示した確率（例：80%）で含むはずの範囲。'],
        ['経験的区間', '学習外（バックテスト）の誤差の分位点から作る区間。分布は仮定しません。'],
        ['カバー率', '実際の結果のうち区間の内側に入った割合。名目の水準と一致するべきです。'],
        ['ピンボール（分位点）損失', '選んだ分位点を直接予測するようにモデルを学習させる損失関数。'],
        ['信頼区間と予測区間', '信頼区間はパラメータ（平均）についての区間です。予測区間は将来の1つの値についての区間で、より広くなります。']
      ],
      pitfalls: [
        '学習データ内の残差を使う：実際の将来の誤差より小さい。',
        'どの予測期間でも同じ幅のままにする。',
        'リリース後にカバー率をまったく確認しない。'
      ],
      uses: [
        '生鮮品の安全在庫と発注。',
        '店舗やコールセンターの人員配置の幅。',
        'アラート：区間から大きく外れた値は確認する価値があります。'
      ],
      interview: [
        { q: '90% 区間が結果の 70% しか含みません。どうしますか？', a: '区間が狭すぎます。予測期間ごとの学習外の誤差から作り直し、学習後にデータが変化していないか確認し、バックテストのカバー率が 90% に近づくまで再調整（拡大）します。' },
        { q: '予測区間は信頼区間とどう違いますか？', a: '信頼区間は平均のような推定パラメータの不確実性を表します。予測区間は新しい1回の観測のノイズも含まなければならないので、より広くなります。' }
      ]
    }
  });
})();
