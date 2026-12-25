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
  var WEEK = ['第1週', '第2週', '第3週', '第4週'];
  var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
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
    level: 'mid', id: 'ts-decomposition', title: '古典的分解', pillar: '分解', file: 'decompose.py',
    tag: 'データだけからトレンド、季節効果、残差を取り出します。トレンドは<b>平均</b>で、季節は<b>曜日ごとのグループ化</b>で求め、残りを確かめます。',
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
      I('tms-dc-hl', 62, 12, 'Kumo Coffee 渋谷店 · <b>1日の杯数</b>', { cls: 'tms-lbl' }) +
      I('tms-dc-lh', 62, 226, '', { cls: 'tms-lbl hidden' }) +
      I('tms-dc-sh', 560, 12, '曜日ごとの<b>季節効果</b>', { cls: 'tms-lbl purple hidden' }) +
      I('tms-dc-key', 560, 34, '<span class="purple"><i></i>推定</span><span class="gray"><i></i>真の値</span>', { cls: 'tms-key hidden' }) +
      noteBox('tms-dc-n', 560, 196, 220) +
      moral('tms-dc-moral', 'トレンドは平均で、季節はグループ化で。うまくいったかは残差が教えてくれる'),
    steps: [
      { line: [0, 1, 2, 3], say: '渋谷店に戻ります。今回はトレンドも季節も誰も教えてくれません。数字だけから取り出す必要があります。', run: function (a) {
        dcPaint(a, 'tms-dc-raw tms-dc-dots');
      }, wait: 3200 },
      { line: [4, 5, 6, 7], say: 'ステップ1、<b>トレンド</b>：7日間の中心平均です。どの窓にも丸1週間が入るので、週のパターンが打ち消されます。最初と最後の3日には値がありません。', run: function (a) {
        dcPaint(a, 'tms-dc-raw tms-dc-dots tms-dc-tr');
      }, wait: 3600 },
      { line: [8], say: 'ステップ2、<b>トレンド除去</b>：各日からトレンドを引きます。残るのは季節とノイズで、ゼロの周りで揺れます。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-dg tms-dc-lh');
        dcLow(a, '<b>トレンド除去後</b> = 杯数 − トレンド');
      }, wait: 3200 },
      { line: [9, 10, 11, 12], say: 'ステップ3、<b>季節効果</b>：トレンドを除いた値を曜日ごとに平均します。土曜日は +26.0、月曜日は −21.6 になります。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-dg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh');
        dcLow(a, '<b>トレンド除去後</b> = 杯数 − トレンド');
      }, wait: 3600 },
      { line: [13, 14, 15, 16], say: '7つの効果の合計はゼロになるべきです。そうでないと季節がこっそり水準を動かしてしまいます。ここでは合計が 1.06 なので、それぞれから 0.15 を引きます。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-dg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh tms-dc-n');
        dcLow(a, '<b>トレンド除去後</b> = 杯数 − トレンド');
        note(a, 'tms-dc-n', 'purple', '中心化した効果：月 −21.6 · 火 −14.0 · 水 −9.5 · 木 −5.9 · 金 +13.0 · 土 +26.0 · 日 +11.9。合計 = 0。');
      }, wait: 3600 },
      { line: [17, 18, 19], say: 'ステップ4、<b>残差</b>：杯数 − トレンド − 季節。−4.1 から +5.0 の間に収まり、週の形は残っていません。分解がうまくいった印です。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh');
        dcLow(a, '<b>残差</b> = 杯数 − トレンド − 季節');
      }, wait: 3600 },
      { line: [15, 16], say: 'この系列は自分たちで作ったので、確かめられます。本当の土曜日の効果は +30 で、推定は +26.0 でした。ノイズのある3週間のデータから得られるのは推定値で、正確な真実ではありません。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-tg tms-dc-sh tms-dc-key');
        dcLow(a, '<b>残差</b> = 杯数 − トレンド − 季節');
      }, wait: 3800 },
      { line: [5, 6], say: '古典的分解は最初に見るには十分です。実務では <b>STL</b> がよく使われます。外れ値に強く、季節がゆっくり変わることも許します。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-tg tms-dc-sh tms-dc-key tms-dc-n');
        dcLow(a, '<b>残差</b> = 杯数 − トレンド − 季節');
        note(a, 'tms-dc-n', 'amber', '古典的な方法の限界：最初と最後の3日にトレンドがない、季節は1つで固定、外れ値が平均に漏れる。<b>STL</b>（複数の季節には MSTL）でほとんど解決できます。');
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'まず分解し、それから決めます。強いトレンド、安定した季節、小さな残差が、試すべきモデルを教えてくれます。', run: function (a) {
        dcPaint(a, 'tms-dc-dots tms-dc-tr tms-dc-zl tms-dc-rg tms-dc-lh tms-dc-sp tms-dc-sg tms-dc-sh tms-dc-moral');
        dcLow(a, '<b>残差</b> = 杯数 − トレンド − 季節');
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
    level: 'mid', id: 'ts-stationarity', title: '定常性と差分', pillar: '定常性', file: 'differencing.py',
    tag: '多くのモデルは系列が<b>定常</b>であること、つまり平均と散らばりが時間とともに動かないことを前提にします。<b>差分</b>はトレンドと季節を取り除き、過去を公平な手がかりにします。',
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
      I('tms-st-hl', 62, 12, 'Kumo Coffee 池袋店 · <b>1日の杯数</b>', { cls: 'tms-lbl' }) +
      I('tms-st-lh', 62, 214, '', { cls: 'tms-lbl hidden' }) +
      stat('tms-st-k1', 560, 44, 220, '各週の平均（杯数）', '159 → 180 → 201 → 222') +
      stat('tms-st-k2', 560, 112, 220, '各週の平均（diff7）', '21.0 · 21.1 · 20.7') +
      noteBox('tms-st-n', 560, 180, 220) +
      moral('tms-st-moral', '差分でトレンドと季節を取り除き、残りをモデル化してから足し戻す'),
    steps: [
      { line: [0, 1, 2, 3], say: '急成長している新しい店舗です。古典的な予測モデルの多くは、系列が<b>定常</b>であることを前提にしています。この系列はどうでしょう？', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots');
      }, wait: 3200 },
      { line: [4, 5, 6], say: '週ごとに切って平均を比べます：159.0、180.0、201.1、221.9。平均が上がり続けているので、この系列は<b>定常ではありません</b>。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-wm tms-st-k1');
      }, wait: 3600 },
      { line: [0], say: '定常とは、統計量が<b>いつ</b>見るかによらないことです。そうであれば、過去のパターンは未来の公平な手がかりになります。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-wm tms-st-k1 tms-st-n');
        note(a, 'tms-st-n', 'blue', '<b>定常</b>：平均、散らばり、日どうしの相関が時間がたっても変わらない。トレンドは平均を崩し、大きくなる振れ幅は散らばりを崩します。');
      }, wait: 3800 },
      { line: [7, 8], say: '<b>1階差分</b>：今日 − 昨日。上昇は消えましたが、曜日のジグザグは −31 から +26 のまま残っています。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-low tms-st-lh tms-st-d1');
        stLow(a, '<b>diff1</b> = 今日 − 昨日');
      }, wait: 3600 },
      { line: [9, 11], say: '<b>季節差分</b>：今日 − 先週の同じ日。トレンドも週のパターンも消え、値は +13 から +29 の間に収まります。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-low tms-st-lh tms-st-d7');
        stLow(a, '<b>diff7</b> = 今日 − 先週の同じ日');
      }, wait: 3600 },
      { line: [10], say: '季節差分の週平均は平らです：21.0、21.1、20.7。この新しい系列はモデル化できる程度に定常です。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm');
        stLow(a, '<b>diff7</b> = 今日 − 先週の同じ日');
      }, wait: 3600 },
      { line: [12, 13, 14], say: '差分をとった系列を予測し、差分を<b>元に戻し</b>ます：来週の月曜日 = 先週の月曜日（192）+ 21 = 213杯。この「積分して戻す」ステップが ARIMA の I です。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm tms-st-n');
        stLow(a, '<b>diff7</b> = 今日 − 先週の同じ日');
        note(a, 'tms-st-n', 'green', '来週の月曜日 = <b>192 + 21 = 213</b> 杯。変化をモデル化し、最後に分かっている値に足し戻します。');
        a.flash('tms-st-p21');
      }, wait: 3800 },
      { line: [9, 10], say: '正式に確かめるには、<b>ADF</b> のような単位根検定を <b>KPSS</b> と一緒に使います。必要以上に差分をとらないこと。差分を1回増やすごとにノイズが増えます。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm tms-st-n');
        stLow(a, '<b>diff7</b> = 今日 − 先週の同じ日');
        note(a, 'tms-st-n', 'amber', '<b>ADF</b>：帰無仮説は「定常ではない」。<b>KPSS</b>：帰無仮説は「定常である」。両方が一致すれば、答えをより信頼できます。');
      }, wait: 3800 },
      { line: [9, 13], say: '差分は古典的モデルがトレンドと季節を扱う方法です。取り除き、残りをモデル化し、戻します。', run: function (a) {
        stPaint(a, 'tms-st-raw tms-st-dots tms-st-k1 tms-st-k2 tms-st-low tms-st-lh tms-st-d7 tms-st-dm tms-st-moral');
        stLow(a, '<b>diff7</b> = 今日 − 先週の同じ日');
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
    level: 'mid', id: 'ts-acf-arima', title: '自己相関と ARIMA の考え方', pillar: 'ARIMA', file: 'acf_arima.py',
    tag: '<b>自己相関</b>は、系列が k 日前の自分とどれだけ似ているかを測ります。その形が何をモデル化すべきかを教え、<b>ARIMA</b> はその記憶を予測に変えます。',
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
      I('tms-ac-hl', 62, 12, '1日の杯数の<b>自己相関</b> · ラグ（日）', { cls: 'tms-lbl' }) +
      I('tms-ac-lh', 62, 240, '週のパターンを除いた<b>残り</b> · AR(1) 予測', { cls: 'tms-lbl hidden' }) +
      stat('tms-ac-c1', 560, 40, 220, '過去の値を使う（p 個）', 'AR · p') +
      stat('tms-ac-c2', 560, 104, 220, '定常になるまで差分をとる（d 回）', 'I · d') +
      stat('tms-ac-c3', 560, 168, 220, '過去の予測誤差を使う（q 個）', 'MA · q') +
      stat('tms-ac-k1', 560, 240, 220, 'AR(1) 係数 φ', '0.72') +
      noteBox('tms-ac-n', 560, 240, 220) +
      moral('tms-ac-moral', 'ACF は記憶を示し、ARIMA はその記憶を予測に変える'),
    steps: [
      { line: [4, 5, 6, 7], say: '自己相関は「系列は k 日前の自分とどれだけ似ているか」を問います。ラグ1、つまり各日を前日と比べると、答えは 0.45 です。', run: function (a) {
        acPaint(a, 'tms-ac-b1');
      }, wait: 3400 },
      { line: [8], say: 'ラグ1から14まですべて繰り返します。棒は波を描きます。ラグ7（0.72）とラグ14（0.48）で強い正、ラグ4付近（−0.55）で負です。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-bv');
      }, wait: 3600 },
      { line: [9], say: '網かけの帯（28日なら ±0.37）は、純粋なノイズならふつう収まる範囲です。帯の外の棒は本物の構造で、ここでは<b>週の季節性</b>です。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-bv tms-ac-band');
      }, wait: 3600 },
      { line: [8, 9], say: 'ACF を読むのは日常のスキルです。7と14の突出は週の季節性、多くのラグにわたるゆっくりした減衰は、まだ差分が必要なトレンドを意味します。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-bv tms-ac-band tms-ac-n');
        note(a, 'tms-ac-n', 'blue', '季節の長さでの<b>突出</b> → 季節項。<b>ゆっくりした減衰</b> → まず差分。帯の外に<b>何もない</b> → ほとんどノイズ。');
      }, wait: 3800 },
      { line: [10, 11, 12, 13, 14], say: '週のパターンを取り除いて残りを見ます。そこには記憶があり、良い日の次は良い日になりがちです。AR(1) を当てはめると φ = 0.72 です。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-k1');
      }, wait: 3800 },
      { line: [15, 16, 17, 18, 19], say: 'AR(1) の予測は1ステップごとに 0.72 を掛けます：8 → 5.8 → 4.1 → 3.0 … 定常な系列がいつもそうであるように、平均へと戻っていきます。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-k1');
      }, wait: 3800 },
      { line: [10], say: 'ARIMA は3つの考えを組み合わせます。<b>AR</b> は過去の値を使い、<b>I</b> は系列が定常になるまで差分をとり、<b>MA</b> は過去の予測誤差を使います。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-c1 tms-ac-c2 tms-ac-c3');
      }, wait: 3800 },
      { line: [12, 13], say: '上のモデルは ARIMA(1,0,0) です。季節項を加えると <b>SARIMA</b> になります。ライブラリは AIC のような情報量規準で次数を選びますが、まず ACF を読みましょう。', run: function (a) {
        acPaint(a, ALLBARS + ' tms-ac-band tms-ac-low tms-ac-lh tms-ac-e tms-ac-edots tms-ac-fc tms-ac-c1 tms-ac-c2 tms-ac-c3 tms-ac-n');
        note(a, 'tms-ac-n', 'purple', 'ここでは ARIMA(<b>p, d, q</b>) = (1, 0, 0)。SARIMA は季節の長さとともに (P, D, Q) を加えます。日次データなら例えば 7 です。');
      }, wait: 3800 },
      { line: [7, 14], say: 'まず ACF で記憶を測り、それに合うモデルを選びます。', run: function (a) {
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
    return '<text class="tms-tx c" x="' + (623 + k * 32) + '" y="190">' + (k === 0 ? '今日' : '−' + k) + '</text>';
  }).join('') + '</g>';
  var ES_ROWS = [[0.2, 'amber'], [0.6, 'green'], [0.8, 'purple']];
  var esTable = '<div class="tms-tr h"><span style="width:120px">α</span><span style="width:96px">1ステップ MAE</span></div>' +
    ES_ROWS.map(function (r, k) {
      return '<div class="tms-tr ' + r[1] + '" id="tms-es-r' + k + '"><span style="width:120px"><b class="tms-sw"></b>' + r[0] + '</span><span style="width:96px">' + esMae(r[0]).toFixed(1) + '</span></div>';
    }).join('');
  var ES_ALL = ['tms-es-dots', 'tms-es-fz', 'tms-es-w2', 'tms-es-w8', 'tms-es-ages', 'tms-es-tb', 'tms-es-n', 'tms-es-c1', 'tms-es-c2', 'tms-es-c3', 'tms-es-key', 'tms-es-moral'];
  var ES_WR = ['tms-es-raw', 'tms-es-l2', 'tms-es-l8', 'tms-es-l6', 'tms-es-fc'];
  var esPaint = painter(ES_ALL, ES_WR);
  var esKey = function (a, which) {
    var names = { l2: '<span class="amber"><i></i>α = 0.2</span>', l8: '<span class="purple"><i></i>α = 0.8</span>', l6: '<span class="green"><i></i>α = 0.6（最良）</span>' };
    a.text('tms-es-key', which.split(' ').map(function (k) { return names[k]; }).join(''));
  };

  S.push({
    level: 'mid', id: 'ts-exp-smoothing', title: '指数平滑法', pillar: '平滑化モデル', file: 'smoothing.py',
    tag: '指数平滑法は、新しい値ごとに係数 <b>α</b> だけそちらへ寄る<b>水準</b>を持ち続けます。小さな α は落ち着いているが遅く、大きな α は速いが揺れやすくなります。',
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
    html: svg(axes(ES_B, [200, 220, 240], [[0, '1日目'], [7, '8日目'], [13, '14日目'], [15.5, '未来']]) + esZone +
        ln('tms-es-raw', ES_B, ES_Y, 'blue thin') + ln('tms-es-l2', ES_B, ES_A2, 'amber fat') + ln('tms-es-l8', ES_B, ES_A8, 'purple') +
        ln('tms-es-l6', ES_B, ES_A6, 'green') + ln('tms-es-fc', ES_B, [ES_A6[13], ES_A6[13], ES_A6[13], ES_A6[13], ES_A6[13]], 'green fat', 13) +
        '<g id="tms-es-dots" class="hidden">' + dots('tms-es-p', ES_B, ES_Y, 'blue') + '</g>' +
        esWeights('tms-es-w2', 0.2, 92, 'amber') + esWeights('tms-es-w8', 0.8, 176, 'purple') + esAges) +
      I('tms-es-hl', 62, 12, 'Kumo Coffee 中目黒店 · <b>1日の杯数</b>', { cls: 'tms-lbl' }) +
      I('tms-es-key', 62, 262, '', { cls: 'tms-key hidden' }) +
      I('tms-es-tb', 560, 214, esTable, { w: 220, cls: 'tms-tbl hidden' }) +
      noteBox('tms-es-n', 62, 292, 470) +
      stat('tms-es-c1', 62, 292, 150, '水準', 'SES') +
      stat('tms-es-c2', 222, 292, 150, '水準 + トレンド', 'Holt') +
      stat('tms-es-c3', 382, 292, 150, '水準 + トレンド + 季節', 'Holt-Winters') +
      moral('tms-es-moral', 'α は落ち着きと速さの交換：目で決めず、過去の予測で調整する'),
    steps: [
      { line: [0, 1, 2], say: '8日目に中目黒店の隣にベーカリーが開店し、需要が約40杯増えました。良い予測はそれに気づき、しかも揺れをいちいち追いかけません。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots');
      }, wait: 3400 },
      { line: [3, 4, 5, 6, 7], say: '単純指数平滑法は<b>水準</b>という1つの数を持ち、新しい日ごとにそちらへ少し動かします。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-n');
        note(a, 'tms-es-n', 'blue', '新しい水準 = <b>α</b> × 今日 + (1 − <b>α</b>) × 古い水準。明日の予測は今日の水準です。');
      }, wait: 3400 },
      { line: [6], say: 'α = 0.2 では水準はゆっくり動きます。揺れは無視しますが、段差から1週間たってもまだ 236.0 で、新しい通常値より約10杯低いままです。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-key'); esKey(a, 'l2');
      }, wait: 3600 },
      { line: [6], say: 'α = 0.8 では水準は段差にほぼすぐ反応しますが、データの凸凹もいちいち追いかけます。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-l8 tms-es-key'); esKey(a, 'l2 l8');
      }, wait: 3400 },
      { line: [13, 14], say: 'なぜ「指数」なのでしょう。水準は過去すべての日の加重平均で、1日さかのぼるごとに重みが (1 − α) 倍に縮みます。α = 0.2 なら 0.2、0.16、0.128 … です。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-l8 tms-es-key tms-es-w2 tms-es-w8 tms-es-ages'); esKey(a, 'l2 l8');
      }, wait: 3800 },
      { line: [8, 9, 10, 11, 12, 15], say: '履歴で1ステップ先の予測を試して α を選びます。α = 0.2 は1日 15.5 杯、0.8 は 9.1 杯外れ、グリッドで最良の 0.6 は 8.8 杯です。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l2 tms-es-l8 tms-es-l6 tms-es-key tms-es-w2 tms-es-w8 tms-es-ages tms-es-tb'); esKey(a, 'l2 l8 l6');
      }, wait: 3800 },
      { line: [16], say: '予測は<b>平ら</b>です。将来の毎日に最後の水準 246.0 杯を当てます。単純平滑法はトレンドも季節も知りません。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l6 tms-es-fc tms-es-fz tms-es-key tms-es-tb'); esKey(a, 'l6');
      }, wait: 3600 },
      { line: [3], say: 'Holt 法は<b>トレンド</b>のための2つ目の平滑値を加え、Holt-Winters 法は<b>季節</b>のための3つ目を加えます。これらをまとめて ETS ファミリーと呼びます。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l6 tms-es-fc tms-es-fz tms-es-key tms-es-tb tms-es-c1 tms-es-c2 tms-es-c3'); esKey(a, 'l6');
      }, wait: 3800 },
      { line: [15, 16], say: '指数平滑法は速く、安く、短い系列では勝つのが難しい手法です。α（とトレンド・季節用の仲間）は過去の予測で調整しましょう。', run: function (a) {
        esPaint(a, 'tms-es-raw tms-es-dots tms-es-l6 tms-es-fc tms-es-fz tms-es-key tms-es-tb tms-es-c1 tms-es-c2 tms-es-c3 tms-es-moral'); esKey(a, 'l6');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-decomposition': {
      facts: [
        ['古典的分解', 'トレンドは中心移動平均から、季節は各期のトレンド除去後の平均値から、残差は残りから求めます。'],
        ['STL', 'Loess を使った季節・トレンド分解。外れ値に強く、季節の形が時間とともにゆっくり変わることを許します。'],
        ['MSTL', 'STL を拡張し、時間単位データの日次と週次のパターンのように、複数の季節を同時に扱えるようにしたもの。'],
        ['季節調整済み', '季節部分を取り除いた系列（トレンド + 残差）。月や週を公平に比べるのに使います。']
      ],
      pitfalls: [
        '古典的な方法は両端にトレンドがないことを忘れる。まさに予測が始まる場所です。',
        '外れ値1つ（お祭りの日）で、系列全体の曜日の季節効果がゆがむのを放置する。',
        '季節の振れ幅が水準とともに大きくなる系列に加法的分解を使う。'
      ],
      uses: [
        '良かった週のうちどれだけが「ただの土曜日効果」だったかを店長に説明する。',
        'ビジネスや経済のレポートでの季節調整済みの数値。',
        'ほかのモデルのための特徴量（トレンド、季節指数）を作る。'
      ],
      interview: [
        { q: '季節効果の合計がゼロになるように中心化するのはなぜですか？', a: '季節が日どうしで需要を配り直すだけで、全体の水準を動かさないようにするためです。そうしないと水準の一部が季節成分に隠れ、トレンドが偏ります。' },
        { q: '古典的分解より STL を選ぶのはどんなときですか？', a: 'データに外れ値があるとき、季節の形が時間とともに変わるとき、系列の両端付近の推定値が必要なときです。STL は頑健で適応的ですが、古典的な方法は固定の平均を使います。' }
      ]
    },
    'ts-stationarity': {
      facts: [
        ['定常系列', '平均、分散、自己相関が時間によらない。'],
        ['1階差分', 'y[t] − y[t−1]。線形のトレンドを取り除きます。'],
        ['季節差分', '季節の長さ m での y[t] − y[t−m]（週のパターンがある日次データなら 7）。'],
        ['単位根', 'ショックが決して消えないランダムウォークのような振る舞い。差分で取り除けます。'],
        ['ADF と KPSS', '帰無仮説が逆（非定常と定常）の2つの検定。一緒に使います。']
      ],
      pitfalls: [
        '差分のとりすぎ：ノイズが増え、人工的な負の自己相関が生まれます。',
        '差分を元に戻し忘れ、変化量の予測を水準のように報告する。',
        '大きくなる分散を差分で解決したと考える：ふつうは対数変換が必要です。'
      ],
      uses: [
        'ARIMA モデルのために系列を準備する。',
        'レポートで前週比や前年比の変化を比べる。',
        'モデルの残差にトレンドや季節がもう残っていないことを確かめる。'
      ],
      interview: [
        { q: 'なぜ多くのモデルは定常な系列を必要とするのですか？', a: '今日と昨日の関係のような固定した関係を学習するからです。平均や散らばりが動き続けると、その関係が時間とともに変わり、過去から学んだことが通用しなくなります。' },
        { q: '系列が成長し、週の振れ幅も大きくなっています。どうしますか？', a: 'まず対数を取って大きくなる振れ幅を一定にし、次に差分（1階、季節、またはその両方）でトレンドと季節を取り除きます。結果はグラフ、ACF、ADF/KPSS のような検定で確かめます。' }
      ]
    },
    'ts-acf-arima': {
      facts: [
        ['ACF', '系列と、それを k ステップずらした自分との相関（k = 1, 2, 3 …）。'],
        ['PACF', '偏自己相関：短いラグの影響を除いた後の、ラグ k でのつながり。p を選ぶのに役立ちます。'],
        ['ノイズの帯', '約 ±1.96 ÷ √n。内側の棒は自己相関がないことと矛盾しません。'],
        ['ARIMA(p, d, q)', 'p 個の自己回帰項、d 回の差分、q 個の移動平均（過去の誤差）項。'],
        ['SARIMA', '季節の長さ m とともに季節項 (P, D, Q) を加えた ARIMA。']
      ],
      pitfalls: [
        '帯の境目にある多くの棒を「本物」と読む：14のラグがあれば、1つは偶然越えることがあります。',
        'トレンドや季節がまだ残っている系列に ARIMA を当てはめる。',
        '長期の ARIMA 予測を信じる：すぐに平均（または直線）へと薄れていきます。'
      ],
      uses: [
        '当てはめる前に季節の長さとモデルの次数を選ぶ。',
        '残差を確かめる：良いモデルは帯の外に棒を残しません。',
        '滑らかな業務系列（コール数、センサー値）の短期予測。'
      ],
      interview: [
        { q: 'ゆっくり着実に減衰する ACF は何を教えてくれますか？', a: '系列にトレンドか単位根があるということです。同じ動きを共有しているので、離れた値どうしもまだ相関しています。差分をとって、もう一度見ましょう。' },
        { q: 'ARIMA の AR と MA の部分を、やさしい言葉で説明してください。', a: 'AR は系列の過去の値（昨日の水準）から予測します。MA は過去の予測誤差で補正します（昨日5杯低すぎたなら、今日を調整する）。I は系列を定常にするために何回差分をとるかです。' }
      ]
    },
    'ts-exp-smoothing': {
      facts: [
        ['SES', '単純指数平滑法：水準1つ、平らな予測。'],
        ['α（アルファ）', '0 から 1 の平滑化係数。最新の値への重みで、古い値には α(1 − α)^k が付きます。'],
        ['Holt', '平滑化したトレンド（β）を加えます。予測は傾いた直線になります。'],
        ['Holt-Winters', '平滑化した季節（γ）を加えます。加法的または乗法的です。'],
        ['ETS', '誤差・トレンド・季節：これらの手法の背後にある状態空間モデルのファミリーで、予測区間も得られます。']
      ],
      pitfalls: [
        '1ステップ先の予測誤差ではなく、グラフを目で見て α を選ぶ。',
        'トレンドのある系列に SES を使う：平らな予測は日ごとにどんどん遅れていきます。',
        '平滑化したトレンドを長い予測期間で野放しにする：減衰トレンドのほうが安全なことが多いです。'
      ],
      uses: [
        '数千の商品の一括での高速な予測（在庫、小売）。',
        'ダッシュボード上のノイズの多い業務指標の平滑化。',
        '機械学習モデルと並べる強力なベンチマーク。'
      ],
      interview: [
        { q: 'α = 1 のときと、α が 0 に近いときはどうなりますか？', a: 'α = 1 なら水準は最後の値そのもの、つまりナイーブ予測です。α が 0 に近いと水準はほとんど動かず、長期平均のように振る舞います。実際の値はその間にあり、予測誤差で選びます。' },
        { q: 'なぜ指数平滑法と呼ばれるのですか？', a: '水準が過去すべての値の加重平均に等しく、その重みが1ステップさかのぼるごとに一定の係数 (1 − α) で縮む、つまり指数的に減衰するからです。' }
      ]
    }
  });
})();
