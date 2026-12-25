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
  var WEEK = ['第1週', '第2週', '第3週', '第4週'];
  var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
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
    level: 'core', id: 'ts-anatomy', title: 'トレンド・季節性・ノイズ', pillar: '構造', file: 'anatomy.py',
    tag: 'ほとんどの系列は3つの足し算です。ゆっくりした<b>トレンド</b>、カレンダーで繰り返す<b>季節</b>パターン、そして何によっても説明できない<b>ノイズ</b>です。',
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
      I('tms-an-hl', 62, 14, 'Kumo Coffee 渋谷店 · <b>1日の杯数</b> · 4週間', { cls: 'tms-lbl' }) +
      I('tms-an-sh', 560, 14, '<b>週のパターン</b> · トレンドとの差（杯）', { cls: 'tms-lbl purple hidden' }) +
      I('tms-an-rh', 62, 274, '<b>ノイズ</b> = 杯数 − トレンド − 季節', { cls: 'tms-lbl hidden' }) +
      stat('tms-an-k1', 560, 214, 106, 'トレンド', '+2 / 日') +
      stat('tms-an-k2', 674, 214, 106, '土曜日', '+30') +
      stat('tms-an-k3', 560, 274, 220, 'ノイズの大きさ（RMS）', AN_RMS.toFixed(1) + ' 杯') +
      noteBox('tms-an-n', 560, 274, 220) +
      moral('tms-an-moral', '系列 = トレンド + 季節 + ノイズ：前の2つを予測し、3つ目の大きさを測る'),
    steps: [
      { line: [0, 5, 6, 7], say: 'Kumo Coffee のある店舗で4週間に売れた杯数です。線は揺れていますが、3つの異なるものが混ざっています。', run: function (a) {
        anPaint(a, 'tms-an-raw tms-an-dots');
      }, wait: 3200 },
      { line: [1, 8, 9], say: '<b>トレンド</b>は底にあるゆっくりした動きです。1日 +2 杯、4週間で 200 から 254 になります。', run: function (a) {
        anPaint(a, 'tms-an-raw tms-an-dots tms-an-trend tms-an-k1');
      }, wait: 3200 },
      { line: [2, 10, 11], say: '<b>季節性</b>は決まったカレンダーで繰り返します。毎週土曜日はトレンドより30杯多く、毎週月曜日は20杯少なくなります。', run: function (a) {
        anPaint(a, 'tms-an-raw tms-an-dots tms-an-trend tms-an-k1 tms-an-sg tms-an-sh tms-an-k2');
      }, wait: 3400 },
      { line: [12], say: 'トレンドに季節を足すと、系列の<b>規則的な</b>部分になります（紫）。これが未来へ延ばせる部分です。', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2');
      }, wait: 3200 },
      { line: [3, 4, 13, 14], say: '残ったものが<b>ノイズ</b>です。1日 −6 から +5 杯の間で、カレンダーでは説明できるパターンがありません。', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh');
      }, wait: 3200 },
      { line: [15, 16], say: '3つの部分を足すと、毎日ぴったり元に戻ります。', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-n');
        note(a, 'tms-an-n', 'green', '第1週の月曜日：トレンド 200 + 季節 −20 + ノイズ +3 = <b>183杯</b>。');
        a.flash('tms-an-d0');
      }, wait: 3200 },
      { line: [17, 18], say: 'ノイズの大きさは約 3.2 杯（RMS）で、これが<b>誤差の下限</b>です。何もそれを予測できないので、どんな予測も確実には下回れません。', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-k3');
      }, wait: 3400 },
      { line: [2], say: 'この系列は<b>加法的</b>です。土曜日はいつも決まった30杯を足します。振れ幅が水準とともに大きくなるなら、その系列は<b>乗法的</b>です。', run: function (a) {
        anPaint(a, 'tms-an-dots tms-an-fit tms-an-sg tms-an-sh tms-an-k1 tms-an-k2 tms-an-rg tms-an-rh tms-an-n');
        note(a, 'tms-an-n', 'amber', '土曜日が +30 杯ではなく <b>+15%</b> を足すなら、店が成長するにつれて週末の山も大きくなります。トレンド × 季節 × ノイズを使うか、先に対数を取ります。');
      }, wait: 3600 },
      { line: [5], say: '予測する前に、どんな系列もこう読みましょう。トレンドを見つけ、季節を見つけ、残りを測ります。', run: function (a) {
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
    var names = { raw: '<span class="blue"><i></i>日次</span>', ma7: '<span class="amber"><i></i>7日間の後方平均</span>',
      ma3: '<span class="purple"><i></i>3日間の後方平均</span>', cma: '<span class="green"><i></i>7日間の中心平均</span>' };
    a.text('tms-rs-key', which.split(' ').map(function (k) { return names[k]; }).join(''));
  };

  S.push({
    level: 'core', id: 'ts-resample-ma', title: 'リサンプリングと移動平均', pillar: '平滑化', file: 'resample.py',
    tag: '<b>リサンプリング</b>は適切な集計で時間の単位（日から週へ）を変えます。<b>移動平均</b>はノイズをならしますが、実際の変化には必ず遅れます。',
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
      I('tms-rs-hl', 62, 14, 'Kumo Coffee 大手町店 · <b>1日の杯数</b> · 4週間', { cls: 'tms-lbl' }) +
      I('tms-rs-key', 62, 290, '', { cls: 'tms-key hidden' }) +
      I('tms-rs-wh', 570, 14, '<b>週の合計</b>（合計）', { cls: 'tms-lbl green hidden' }) +
      stat('tms-rs-k1', 575, 236, 205, '1日あたりの平均、第1週 → 第3週', '200.0 → 250.1') +
      noteBox('tms-rs-n', 62, 318, 718) +
      moral('tms-rs-moral', '適切な集計でリサンプルし、季節1周期分でならす'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '大手町店の1日の杯数です。平日と週末で上下するので、本当の水準は目では読みにくいです。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key'); rsKey(a, 'raw');
      }, wait: 3200 },
      { line: [5, 6, 7], say: '<b>リサンプリング</b>は時間の単位を変えます。月曜から日曜までの各週を合計すると、28日が4つの合計になります：1,400、1,400、1,751、1,749。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-wg tms-rs-wh'); rsKey(a, 'raw');
      }, wait: 3400 },
      { line: [8], say: '測る対象に合う集計を選びます。杯数や売上のような件数には<b>合計</b>、気温や価格のような水準には<b>平均</b>です。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-wg tms-rs-wh tms-rs-k1'); rsKey(a, 'raw');
      }, wait: 3400 },
      { line: [9, 10, 11, 12], say: '<b>7日移動平均</b>は、各日をその前の6日と一緒に平均します。どの窓にもちょうど1週間が入るので、曜日のパターンが打ち消されます。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-ma7 tms-rs-wg tms-rs-wh tms-rs-k1'); rsKey(a, 'raw ma7');
      }, wait: 3400 },
      { line: [12, 13], say: '<b>3日</b>の窓は1週間全体を覆わないので、まだ 185.0 から 267.3 の間で揺れます。窓は季節の長さに合わせましょう。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-ma3 tms-rs-wg tms-rs-wh tms-rs-k1'); rsKey(a, 'raw ma7 ma3');
      }, wait: 3400 },
      { line: [14], say: '15日目に新しいオフィスビルが開業し、需要が約50杯跳ね上がりました。後方平均が追いつくには丸1週間かかります。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-mk tms-rs-zn tms-rs-wg tms-rs-wh tms-rs-n'); rsKey(a, 'raw ma7');
        note(a, 'tms-rs-n', 'amber', '15日目：店はすでに約250杯売れていますが、7日間の後方平均はまだ <b>208.1</b> です。後方平均は実際の変化に必ず<b>遅れ</b>ます。');
      }, wait: 3600 },
      { line: [15, 16], say: '<b>中心</b>平均は段差と位置が合いますが、未来の3日が必要なので、最後の3日はまだ値がありません。分析には良くても、リアルタイムの予測には使えません。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-key tms-rs-ma7 tms-rs-cma tms-rs-mk tms-rs-wg tms-rs-wh tms-rs-n'); rsKey(a, 'raw ma7 cma');
        note(a, 'tms-rs-n', 'green', '15日目の中心平均：<b>228.7</b>、段差のちょうど中間です。12日目から18日目を使うので、18日目が終わってはじめて値が出ます。');
      }, wait: 3600 },
      { line: [17, 18, 19], say: '欠損に注意しましょう。第2週の土曜日が取り込まれなかったら、単純な合計は 1,176 杯になります。誰も見ていない、見かけだけの 16% の減少です。', run: function (a) {
        rsPaint(a, 'tms-rs-raw tms-rs-dots tms-rs-key tms-rs-wg tms-rs-wh tms-rs-n'); rsKey(a, 'raw');
        note(a, 'tms-rs-n', 'red', '第2週が7行ではなく6行：1,400 ではなく <b>1,176</b>。合計を信じる前に、必ず各区間の行数を数えましょう。');
        a.flash('tms-rs-d12');
      }, wait: 3600 },
      { line: [5, 12], say: '日常の2つの道具に、2つの落とし穴：誤った集計や欠けた日、そして短すぎるか反応が遅すぎる窓です。', run: function (a) {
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
  var BL_ROWS = [['naive', 'ナイーブ（最後の値）', 'gray'], ['mean', '履歴の平均', 'purple'], ['snaive', 'seasonal naive', 'amber'], ['drift', '季節ナイーブ + 伸び', 'green']];
  var blTable = '<div class="tms-tr h"><span style="width:168px">予測</span><span style="width:58px">MAE</span></div>' +
    BL_ROWS.map(function (r, k) {
      return '<div class="tms-tr ' + r[2] + ' hidden" id="tms-bl-r' + k + '"><span style="width:168px"><b class="tms-sw"></b>' + r[1] + '</span><span style="width:58px">' + BL_M[r[0]].toFixed(1) + '</span></div>';
    }).join('');
  var BL_ALL = ['tms-bl-hdots', 'tms-bl-adots', 'tms-bl-tb', 'tms-bl-r0', 'tms-bl-r1', 'tms-bl-r2', 'tms-bl-r3', 'tms-bl-n', 'tms-bl-fl', 'tms-bl-moral'];
  var BL_W = ['tms-bl-hist', 'tms-bl-act', 'tms-bl-naive', 'tms-bl-mean', 'tms-bl-snaive', 'tms-bl-drift'];
  var blPaint = painter(BL_ALL, BL_W);
  var blWin = function (a, k) { a.rm(['tms-bl-r0', 'tms-bl-r1', 'tms-bl-r2', 'tms-bl-r3'], 'on'); if (k >= 0) a.add('tms-bl-r' + k, 'on'); };

  S.push({
    level: 'core', id: 'ts-baselines', title: 'ナイーブと季節ナイーブのベースライン', pillar: 'ベースライン', file: 'baselines.py',
    tag: 'どんなモデルよりも先に、うまくいきそうな一番単純な予測を作りましょう。<b>季節ナイーブ</b>（先週のコピー）が、本物のモデルが越えるべきハードルです。',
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
      I('tms-bl-hl', 62, 14, 'Kumo Coffee 新宿店 · <b>1日の杯数</b>', { cls: 'tms-lbl' }) +
      I('tms-bl-fl', 400, 34, '<b>来週は？</b>', { cls: 'tms-lbl blue hidden' }) +
      I('tms-bl-tb', 548, 50, blTable, { w: 232, cls: 'tms-tbl hidden' }) +
      noteBox('tms-bl-n', 548, 200, 232) +
      moral('tms-bl-moral', 'どんな予測も、リリース前に季節ナイーブに勝たなければならない'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '新宿店の3週間の履歴があり、次の7日間を予測するのが仕事です。どんなモデルよりも先に<b>ベースライン</b>を作ります。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl'); blWin(a, -1);
      }, wait: 3200 },
      { line: [5, 6], say: '<b>ナイーブ</b>：明日は今日と同じ。来週の毎日に、先週日曜日の253杯を当てます。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl tms-bl-naive'); blWin(a, -1);
      }, wait: 3000 },
      { line: [7, 8], say: '<b>平均</b>：毎日に3週間の平均 230.0 杯を当てます。安定していますが、週末が見えていません。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl tms-bl-naive tms-bl-mean'); blWin(a, -1);
      }, wait: 3000 },
      { line: [9, 10], say: '<b>季節ナイーブ</b>：各日に先週の同じ曜日をコピーするので、土曜日の山がそのまま残ります。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-fl tms-bl-naive tms-bl-mean tms-bl-snaive'); blWin(a, -1);
      }, wait: 3200 },
      { line: [11], say: '実際の週がやってきました（青い点）。どの予測も、実際に起きたことと比べます。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-naive tms-bl-mean tms-bl-snaive tms-bl-act tms-bl-adots'); blWin(a, -1);
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: '<b>MAE</b> は外れの大きさの平均です。ナイーブは1日 16.6 杯、平均は 17.0 杯、季節ナイーブはわずか 6.7 杯外れます。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-naive tms-bl-mean tms-bl-snaive tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2'); blWin(a, 2);
      }, wait: 3600 },
      { line: [17, 18], say: '小さな改良を1つ：季節ナイーブに先週の伸び（1日 +7.1 杯）を足します。MAE は 4.9 に下がります。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-snaive tms-bl-drift tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2 tms-bl-r3'); blWin(a, 3);
      }, wait: 3400 },
      { line: [19], say: '<b>スキル</b>はどのモデルもベースラインと比べます。スキルが0以下なら、どんなに凝っていてもそのモデルはリリースする価値がありません。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-snaive tms-bl-drift tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2 tms-bl-r3 tms-bl-n'); blWin(a, 3);
        note(a, 'tms-bl-n', 'green', 'スキル = 1 − MAE(モデル) ÷ MAE(季節ナイーブ) = 1 − 4.9 ÷ 6.7 = ベースラインより <b>27%</b> 良い。');
      }, wait: 3800 },
      { line: [9], say: 'モデルは必ず季節ナイーブと並べて報告しましょう。先週のコピーに勝てないなら、コピーのほうを使います。', run: function (a) {
        blPaint(a, 'tms-bl-hist tms-bl-hdots tms-bl-snaive tms-bl-drift tms-bl-act tms-bl-adots tms-bl-tb tms-bl-r0 tms-bl-r1 tms-bl-r2 tms-bl-r3 tms-bl-moral'); blWin(a, 2);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-anatomy': {
      facts: [
        ['トレンド', '系列のゆっくりした長期的な方向（成長、減少、新しい水準）。'],
        ['季節性', '決まった既知の周期で繰り返すパターン：曜日、月、時間帯。'],
        ['循環', '決まった周期のない上昇と下降（景気循環）。季節性とは違います。'],
        ['ノイズ（残差）', 'トレンドと季節を除いた残り。その大きさで、望める最高の精度が決まります。'],
        ['加法的と乗法的', '加法的：季節が一定の量を足す。乗法的：割合を足すので、振れ幅は水準とともに大きくなる。']
      ],
      pitfalls: [
        'どんな揺れも「季節性」と呼ぶ：季節には名前を付けられる決まった周期が必要です。',
        'ビジネスが2倍になると週末の振れ幅も2倍になる系列を、加法的に見る。',
        'ノイズをモデル化しようとする：それを追うと、過去には合っても明日には外れるモデルになります。'
      ],
      uses: [
        '小売やカフェの売上：成長トレンドの上に週のパターンと祝日。',
        'Web のトラフィックやクラウドの負荷：容量計画のための日次・週次の周期。',
        '電力需要：日・週・年の季節が同時にある。'
      ],
      interview: [
        { q: '季節性と循環の違いは何ですか？', a: '季節性は決まった既知の周期（7日ごと、12か月ごと）で繰り返します。循環は景気循環のように決まった周期なしに上下するので、単純に繰り返すことはできません。' },
        { q: '加法的な季節性と乗法的な季節性はどう見分けますか？', a: '系列をグラフにします。水準が上がっても季節の振れ幅が同じなら加法的です。水準に比例して大きくなるなら乗法的で、対数変換すると加法的になります。' }
      ]
    },
    'ts-resample-ma': {
      facts: [
        ['リサンプリング', '時間の単位を変えること。ダウンサンプリング（時間から日へ）は集計し、アップサンプリング（日から時間へ）は埋めるか補間します。'],
        ['集計', 'フローや件数（売上、杯数）には合計、水準（気温、価格）には平均、残高（在庫）には最後の値。'],
        ['後方移動平均', '直近 k 個の値の平均。過去だけを使うのでリアルタイムの予測に安全ですが、遅れます。'],
        ['中心移動平均', 'ある点の周りの k 個の値の平均。遅れはありませんが、未来の値が必要です。'],
        ['窓 = 季節', '季節1周期分の窓（週のパターンがある日次データなら7）は季節パターンを打ち消します。']
      ],
      pitfalls: [
        '行が欠けた区間を合計し、その欠けを本当の減少と読んでしまう。',
        'デフォルトの集計のせいで、件数を平均する（または気温を合計する）。',
        '中心平均を予測モデルに入れる：未来の値が過去に漏れます。'
      ],
      uses: [
        '曜日のジグザグを隠す7日平均線つきの日次ダッシュボード。',
        'モデル化の前に、イベントログ（販売1件1行）を規則的な日次系列に変える。',
        '店長向けの前週比レポート。'
      ],
      interview: [
        { q: '7日移動平均はなぜ週のパターンを取り除くのですか？', a: 'どの窓にも各曜日がちょうど1日ずつ入るので、曜日の効果はどの窓でも同じ合計になり、パターンが打ち消されます。残るのは水準と平均されたノイズです。' },
        { q: 'イベントを日次合計にリサンプルしたら、急な減少が見えました。まず何を確認しますか？', a: '区間ごとの行数やイベント数と、データ取り込みのログです。ファイルの欠けやパーティションの遅れがあると合計が小さくなり、本当の減少のように見えます。' }
      ]
    },
    'ts-baselines': {
      facts: [
        ['ナイーブ予測', '将来の値はすべて最後に観測した値と同じ。価格のようなランダムウォーク系列では勝つのが難しい。'],
        ['季節ナイーブ', '将来の各値は1季節前の値（先週の同じ曜日）と同じ。'],
        ['平均予測', '将来の値はすべて過去の平均と同じ。トレンドと季節を無視します。'],
        ['MAE', '平均絶対誤差：データの単位で表した外れの大きさの平均。'],
        ['スキルスコア', '1 − 誤差(モデル) ÷ 誤差(ベースライン)。0 を超えればベースラインより良い。']
      ],
      pitfalls: [
        'ベースラインを並べずにモデルの精度を報告する。',
        '季節性のあるデータでは季節ナイーブのほうがずっと強いのに、単純なナイーブだけと比べる。',
        'ベースラインをモデルとは別の期間でテストする。'
      ],
      uses: [
        '新しいプロジェクトの最初の予測。より良いモデルを作る間に1日で出せます。',
        '主モデルが失敗したり、データが遅れたりしたときの代替。',
        '監視の物差し：モデルが季節ナイーブに勝てなくなったらアラート。'
      ],
      interview: [
        { q: '新しいモデルの MAE は12杯です。良いのでしょうか？', a: 'ベースライン次第です。同じテスト期間で季節ナイーブを計算し、それが10なら、モデルは先週のコピーより悪いということです。生の誤差だけでなくスキルスコアを報告します。' },
        { q: '単純なナイーブ予測が強いベースラインになるのはどんなときですか？', a: '多くの価格や為替レートのように、系列がはっきりした季節のないランダムウォークのように振る舞うときです。最後の値が最良の単純な推測であることがよくあります。' }
      ]
    }
  });
})();
