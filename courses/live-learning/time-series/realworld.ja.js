/* Time Series track: Real-world lessons (level 'pro'): a Golden Week demand incident, anomaly vs forecast error,
 * monitoring forecast drift.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * People, companies and figures are fictional examples (Kumo Coffee is a made-up café chain in Tokyo).
 * Calendar facts (2026): 29 Apr Shōwa Day (Wed); 3 May Constitution Memorial Day (Sun); 4 May Greenery Day;
 * 5 May Children's Day; 6 May substitute holiday because 3 May falls on a Sunday.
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
  var cell = function (w, html, cls) { return '<span class="' + (cls || '') + '" style="width:' + w + 'px">' + html + '</span>'; };

  /* ======================= 1. Incident: the Golden Week miss ======================= */
  var GW_O = [302, 298, 305, 300, 290, 125, 118, 305, 299, 112, 215, 220, 118, 108, 104, 110, 115, 296, 301, 128, 121];
  var GW_A = [198, 205, 202, 199, 215, 318, 322, 204, 201, 385, 276, 290, 402, 410, 395, 388, 371, 210, 214, 325, 316];
  var GW_HOL = [9, 13, 14, 15, 16], GW_BR = [10, 11], GW_DAYS = range(8).map(function (k) { return k + 9; });
  var gwSn = function (xs, t) { return xs[t - 7]; };
  var gwCal = function (xs, t, fh, fb) {
    if (GW_HOL.indexOf(t) >= 0) return xs[6] * fh;
    if (GW_BR.indexOf(t) >= 0) return xs[t - 7] * fb;
    return xs[t - 7];
  };
  var gwMae = function (fc) { return mean(GW_DAYS.map(fc)); };
  var GW_EO = sum(GW_DAYS.map(function (t) { return gwSn(GW_O, t) - GW_O[t]; }));
  var GW_EA = sum(GW_DAYS.map(function (t) { return gwSn(GW_A, t) - GW_A[t]; }));
  var GW_M = {
    oOld: gwMae(function (t) { return Math.abs(gwSn(GW_O, t) - GW_O[t]); }),
    oNew: gwMae(function (t) { return Math.abs(gwCal(GW_O, t, 0.9, 0.7) - GW_O[t]); }),
    aOld: gwMae(function (t) { return Math.abs(gwSn(GW_A, t) - GW_A[t]); }),
    aNew: gwMae(function (t) { return Math.abs(gwCal(GW_A, t, 1.2, 1.35) - GW_A[t]); })
  };
  var GW_SAT = Math.round(gwCal(GW_A, 12, 1.2, 1.35) - GW_A[12]);
  if (GW_EO !== 752 || GW_EA !== -871 || GW_EO + GW_EA !== -119 || r1(GW_M.oOld) !== '94.8' || r1(GW_M.oNew) !== '6.4' ||
    r1(GW_M.aOld) !== '112.4' || r1(GW_M.aNew) !== '17.8' || GW_SAT !== -84 || GW_O.length !== 21 || GW_A.length !== 21) throw new Error('ts-golden-week: data drifted');
  var GW_B1 = { x: 62, y: 40, w: 440, h: 118, lo: 80, hi: 330, n: 21 };
  var GW_B2 = { x: 62, y: 214, w: 440, h: 118, lo: 150, hi: 440, n: 21 };
  var GW_XL = [[0, '4月20日'], [9, '4月29日'], [13, '5月3日'], [20, '5月10日']];
  var gwZone = function (b) {
    return '<rect class="tms-zone amber" x="' + (X(b, 9) - 7).toFixed(1) + '" y="' + b.y + '" width="' + (X(b, 16) - X(b, 9) + 14).toFixed(1) + '" height="' + b.h + '"/>';
  };
  var gwSnLine = function (xs) { return range(21).map(function (t) { return t < 7 ? null : gwSn(xs, t); }); };
  var gwCalLine = function (xs, fh, fb) { return range(21).map(function (t) { return t < 7 ? null : gwCal(xs, t, fh, fb); }); };
  var gwTimeline = '<div class="tms-tr h">' + cell(70, '日時') + cell(150, '出来事') + '</div>' +
    [['5/4 14:00', '浅草店で豆が売り切れ'], ['5/4 18:00', '大手町店で牛乳 38 L 廃棄'], ['5月7日', 'レビュー：祝日の入力なし'],
      ['5月8日', 'カレンダーは計画担当'], ['5月11日', '店ごとの誤差アラート稼働']].map(function (r) {
      return '<div class="tms-tr">' + cell(70, r[0]) + cell(150, r[1]) + '</div>';
    }).join('');
  var GW_ALL = ['tms-gw-od', 'tms-gw-ad', 'tms-gw-inc', 'tms-gw-k1', 'tms-gw-k2', 'tms-gw-k3', 'tms-gw-k4', 'tms-gw-tl', 'tms-gw-n', 'tms-gw-key', 'tms-gw-moral'];
  var GW_W = ['tms-gw-oa', 'tms-gw-aa', 'tms-gw-of', 'tms-gw-af', 'tms-gw-oc', 'tms-gw-ac'];
  var gwPaint = painter(GW_ALL, GW_W);
  var gwKey = function (a, fix) {
    a.text('tms-gw-key', '<span class="blue"><i></i>実績</span><span class="amber"><i></i>先週の同じ曜日</span>' + (fix ? '<span class="green"><i></i>祝日カレンダーあり</span>' : ''));
  };

  S.push({
    level: 'pro', id: 'ts-golden-week', title: 'インシデント：ゴールデンウィークの見逃し', pillar: 'インシデント', file: 'golden_week.py',
    tag: '祝日カレンダーのない予測が日本の<b>ゴールデンウィーク</b>に出会いました。オフィス街の店は発注しすぎ、観光地の店は売り切れ、チェーン全体の合計は問題なく見えました。ブレームレスなレビューと対策です。',
    code: [
      '# Kumo Coffee · cups per day · Mon 20 Apr to Sun 10 May 2026',
      'OTEMACHI = [302, 298, 305, 300, 290, 125, 118, 305, 299, 112, 215, 220, 118, 108,',
      '            104, 110, 115, 296, 301, 128, 121]  # office district',
      'ASAKUSA = [198, 205, 202, 199, 215, 318, 322, 204, 201, 385, 276, 290, 402, 410,',
      '           395, 388, 371, 210, 214, 325, 316]  # tourist area',
      'HOLIDAY = {9, 13, 14, 15, 16}  # 29 Apr, 3-6 May (6 May: substitute holiday)',
      'BRIDGE = {10, 11}              # 30 Apr, 1 May: many people take leave',
      'GW = range(9, 17)              # 29 Apr to 6 May',
      'def snaive(xs, t):',
      '    return xs[t - 7]',
      'err_o = [snaive(OTEMACHI, t) - OTEMACHI[t] for t in GW]',
      'err_a = [snaive(ASAKUSA, t) - ASAKUSA[t] for t in GW]',
      'print(sum(err_o), sum(err_a), sum(err_o) + sum(err_a))  # 752 -871 -119',
      'def calendar_fc(xs, t, f_hol, f_bridge):',
      '    if t in HOLIDAY:  # a normal Sunday (26 Apr) x last year\'s holiday factor',
      '        return xs[6] * f_hol',
      '    if t in BRIDGE:',
      '        return xs[t - 7] * f_bridge',
      '    return xs[t - 7]',
      'def mae(fc, xs):',
      '    return sum(abs(fc(t) - xs[t]) for t in GW) / len(GW)',
      'for name, xs, fh, fb in [("Otemachi", OTEMACHI, 0.9, 0.7), ("Asakusa", ASAKUSA, 1.2, 1.35)]:',
      '    print(name, round(mae(lambda t: snaive(xs, t), xs), 1),',
      '          round(mae(lambda t: calendar_fc(xs, t, fh, fb), xs), 1))  # 94.8 6.4 / 112.4 17.8'
    ].join('\n'),
    html: svg(gwZone(GW_B1) + gwZone(GW_B2) + axes(GW_B1, [100, 200, 300], GW_XL) + axes(GW_B2, [200, 300, 400], GW_XL) +
        ln('tms-gw-oa', GW_B1, GW_O, 'blue') + ln('tms-gw-aa', GW_B2, GW_A, 'blue') +
        ln('tms-gw-of', GW_B1, gwSnLine(GW_O), 'amber') + ln('tms-gw-af', GW_B2, gwSnLine(GW_A), 'amber') +
        ln('tms-gw-oc', GW_B1, gwCalLine(GW_O, 0.9, 0.7), 'green fat') + ln('tms-gw-ac', GW_B2, gwCalLine(GW_A, 1.2, 1.35), 'green fat') +
        '<g id="tms-gw-od" class="hidden">' + dots('tms-gw-o', GW_B1, GW_O, 'blue') + '</g>' +
        '<g id="tms-gw-ad" class="hidden">' + dots('tms-gw-a', GW_B2, GW_A, 'blue') + '</g>') +
      I('tms-gw-h1', 62, 10, '<b>大手町店</b> · オフィス街 · 1日の杯数', { cls: 'tms-lbl' }) +
      I('tms-gw-h2', 62, 184, '<b>浅草店</b> · 観光地 · 1日の杯数', { cls: 'tms-lbl' }) +
      I('tms-gw-key', 62, 362, '', { cls: 'tms-key hidden' }) +
      I('tms-gw-inc', 548, 34, '<i>インシデント · 5月4日</i><b>品切れと廃棄</b>', { w: 232, cls: 'tms-stat red hidden' }) +
      stat('tms-gw-k1', 548, 100, 232, '大手町店、4月29日〜5月6日：予測 − 実績', '+752 杯') +
      stat('tms-gw-k2', 548, 166, 232, '浅草店、同じ期間', '−871 杯') +
      stat('tms-gw-k3', 548, 232, 232, 'チェーン全体（両店舗）', '−119 杯') +
      stat('tms-gw-k4', 548, 100, 232, '1日あたりの MAE：旧 → カレンダーあり', '大手町店 94.8 → 6.4<br>浅草店 112.4 → 17.8') +
      I('tms-gw-tl', 548, 100, gwTimeline, { w: 232, cls: 'tms-tbl hidden' }) +
      noteBox('tms-gw-n', 548, 232, 232) +
      moral('tms-gw-moral', '祝日は1年前から分かっている：モデルに入れ、誤差は店ごとに確かめる'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: '2026年春の3週間の Kumo Coffee 2店舗です。網かけの日は<b>ゴールデンウィーク</b>、4月末から5月初めに続く祝日の並びです。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-aa tms-gw-ad tms-gw-inc tms-gw-n');
        note(a, 'tms-gw-n', 'amber', '4月29日 昭和の日 · 5月3日 憲法記念日 · 5月4日 みどりの日 · 5月5日 こどもの日 · 5月6日 振替休日（5月3日が日曜日だったため）。');
      }, wait: 4200 },
      { line: [8, 9, 10], say: '発注は、先週の同じ曜日をコピーする予測から来ていました。オフィス街では4月29日が普通の水曜日に見え、305 杯と予測して実際は 112 杯でした。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-inc tms-gw-k1 tms-gw-key'); gwKey(a, false);
      }, wait: 4000 },
      { line: [11], say: '観光地の店では逆でした。祝日のたびに混雑し、予測は低すぎました。5月4日の14:00に豆が売り切れました。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-af tms-gw-inc tms-gw-k1 tms-gw-k2 tms-gw-key'); gwKey(a, false);
      }, wait: 3800 },
      { line: [12], say: 'なぜ誰も気づかなかったのでしょう。チェーン全体では2つの外れが打ち消し合い、8日間で −119 杯は素晴らしい週に見えます。誤差は必ず<b>店ごとに</b>確かめましょう。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-af tms-gw-inc tms-gw-k1 tms-gw-k2 tms-gw-k3 tms-gw-key'); gwKey(a, false);
        a.flash('tms-gw-k3');
      }, wait: 4000 },
      { line: [5, 6, 8, 9], say: '根本原因：モデルは祝日の存在を知りませんでした。祝日は1年前から分かっているのに、カレンダーが入力に入っていなかっただけです。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-of tms-gw-aa tms-gw-ad tms-gw-af tms-gw-inc tms-gw-k1 tms-gw-k2 tms-gw-k3 tms-gw-key'); gwKey(a, false);
      }, wait: 3600 },
      { line: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], say: '対策：<b>祝日カレンダー</b>です。祝日は普通の日曜日に昨年の祝日係数を掛けて出発し、橋渡しの日には専用の係数を使います。大手町店の1日あたり MAE は 94.8 から 6.4 に下がります。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-k4 tms-gw-key'); gwKey(a, true);
      }, wait: 4200 },
      { line: [7], say: '浅草店はまだ5月2日（土）を 84 杯外します。ゴールデンウィークの週末は普通の週末より大きいのです。「連休期間」フラグを加え、分かっているイベントは計画担当者が上書きできるようにしましょう。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-k4 tms-gw-key tms-gw-n'); gwKey(a, true);
        note(a, 'tms-gw-n', 'green', '次は、ゴールデンウィーク期間フラグ、昨年の同じ祝日を特徴量に、そしてゴールデンウィーク、お盆、年末年始の2週間前に計画担当者のレビューを行います。');
        a.flash('tms-gw-a12');
      }, wait: 4200 },
      { line: [0], say: 'レビューは<b>ブレームレス</b>でした。誰が牛乳を発注したかではなく、仕組みの何が見逃しを許したかを問いました。どの対策にも担当者と期日があります。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-tl tms-gw-key'); gwKey(a, true);
      }, wait: 4000 },
      { line: [5, 13], say: 'カレンダーは予測で最も安上がりな特徴量です。日本では毎年ゴールデンウィーク、お盆、年末年始に備え、誤差は店ごとに確かめましょう。', run: function (a) {
        gwPaint(a, 'tms-gw-oa tms-gw-od tms-gw-oc tms-gw-aa tms-gw-ad tms-gw-ac tms-gw-tl tms-gw-key tms-gw-moral'); gwKey(a, true);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Anomaly or forecast error? ======================= */
  var AE_F = [], AE_SEASON = [200, 205, 210, 215, 230, 250, 230];
  range(4).forEach(function () { AE_F = AE_F.concat(AE_SEASON); });
  var AE_A = [206, 197, 214, 213, 240, 244, 226, 190, 213, 212, 422, 236, 238, 240,
    204, 199, 218, 269, 232, 246, 236, 208, 219, 214, 233, 236, 262, 236];
  var AE_BAND = 12, AE_DUP = 10, AE_TV = 17;
  var AE_E = AE_A.map(function (v, t) { return v - AE_F[t]; });
  var AE_OUT = range(28).filter(function (t) { return Math.abs(AE_E[t]) > AE_BAND; });
  var AE_FIX = Math.floor(AE_A[AE_DUP] / 2);
  var AE_RUN = AE_E.slice(21);
  if (AE_OUT.join() !== '10,17,22,24' || AE_FIX !== 211 || AE_FIX - AE_F[AE_DUP] !== -4 || AE_E[AE_TV] !== 54 ||
    AE_RUN.join() !== '8,14,4,18,6,12,6' || r1(mean(AE_RUN)) !== '9.7' || (2 * Math.pow(0.5, 7)).toFixed(3) !== '0.016') throw new Error('ts-anomaly-vs-error: data drifted');
  var AE_B = { x: 62, y: 40, w: 440, h: 180, lo: 170, hi: 440, n: 28 };
  var aeBand = '<path id="tms-ae-band" class="tms-band blue hidden" d="M' + AE_F.map(function (f, t) { return X(AE_B, t).toFixed(1) + ' ' + Y(AE_B, f + AE_BAND).toFixed(1); }).join(' L') +
    ' L' + AE_F.map(function (f, t) { return X(AE_B, t).toFixed(1) + ' ' + Y(AE_B, f - AE_BAND).toFixed(1); }).reverse().join(' L') + ' Z"/>';
  var aeRing = function (id, t, v, tn) { return '<circle id="' + id + '" class="tms-mark ' + tn + ' hidden" cx="' + X(AE_B, t).toFixed(1) + '" cy="' + Y(AE_B, v).toFixed(1) + '" r="10"/>'; };
  var aeRunZone = '<rect id="tms-ae-rz" class="tms-zone purple hidden" x="' + (X(AE_B, 21) - 6).toFixed(1) + '" y="' + AE_B.y + '" width="' + (X(AE_B, 27) - X(AE_B, 21) + 12).toFixed(1) + '" height="' + AE_B.h + '"/>';
  var AE_Z = 318, AE_K = 2.2, AE_CAP = 25;   /* residual panel */
  var aeRes = '<g id="tms-ae-res" class="hidden"><path class="tms-ax" d="M' + AE_B.x + ' ' + AE_Z + ' H' + (AE_B.x + AE_B.w) + '"/>' +
    '<path class="tms-grid" d="M' + AE_B.x + ' ' + (AE_Z - AE_BAND * AE_K) + ' H' + (AE_B.x + AE_B.w) + '"/><path class="tms-grid" d="M' + AE_B.x + ' ' + (AE_Z + AE_BAND * AE_K) + ' H' + (AE_B.x + AE_B.w) + '"/>' +
    '<text class="tms-tx r" x="' + (AE_B.x - 6) + '" y="' + (AE_Z - AE_BAND * AE_K + 4) + '">+12</text><text class="tms-tx r" x="' + (AE_B.x - 6) + '" y="' + (AE_Z + AE_BAND * AE_K + 4) + '">−12</text>' +
    AE_E.map(function (e, t) {
      var v = t === AE_DUP ? AE_FIX - AE_F[t] : e, h = Math.max(1, Math.min(Math.abs(v), AE_CAP) * AE_K);
      var tn = t >= 21 ? 'purple' : t === AE_TV ? 'amber' : 'gray';
      return '<rect class="tms-bar ' + tn + '" x="' + (X(AE_B, t) - 5).toFixed(1) + '" y="' + (v > 0 ? AE_Z - h : AE_Z).toFixed(1) + '" width="10" height="' + h.toFixed(1) + '" rx="2"/>';
    }).join('') + '</g>';
  var AE_ALL = ['tms-ae-dots', 'tms-ae-band', 'tms-ae-g1', 'tms-ae-g2', 'tms-ae-g3', 'tms-ae-g4', 'tms-ae-fixd', 'tms-ae-rz', 'tms-ae-res', 'tms-ae-rl',
    'tms-ae-c1', 'tms-ae-c2', 'tms-ae-c3', 'tms-ae-n', 'tms-ae-moral'];
  var aePaint = painter(AE_ALL, ['tms-ae-f', 'tms-ae-a']);
  var AE_BASE = 'tms-ae-f tms-ae-a tms-ae-dots tms-ae-band';

  S.push({
    level: 'pro', id: 'ts-anomaly-vs-error', title: '異常か、予測誤差か？', pillar: 'トリアージ', file: 'triage.py',
    tag: '帯の外の赤い点は、<b>データの不具合</b>、本物の<b>一度きりのイベント</b>、あるいは<b>予測</b>そのものが間違っている兆候かもしれません。それぞれ違う対策が必要です。',
    code: [
      '# Kumo Coffee Kanda · daily cups: forecast, 90% band and actuals',
      'forecast = [200, 205, 210, 215, 230, 250, 230] * 4',
      'actual = [206, 197, 214, 213, 240, 244, 226, 190, 213, 212, 422, 236, 238, 240,',
      '          204, 199, 218, 269, 232, 246, 236, 208, 219, 214, 233, 236, 262, 236]',
      'rows = [1] * 28',
      'rows[10] = 2                      # the POS export for day 11 arrived twice',
      'BAND = 12                         # 90% of backtest errors were within +-12',
      'err = [a - f for a, f in zip(actual, forecast)]',
      'out = [t for t, e in enumerate(err) if abs(e) > BAND]',
      'print(out)                        # [10, 17, 22, 24] = days 11, 18, 23, 25',
      'fixed = actual[10] // rows[10]    # de-duplicate: 211',
      'print(fixed, fixed - forecast[10])  # 211 -4: inside the band',
      'print(err[17])                    # +54: a TV show mentioned the store',
      'run = err[21:]',
      'print(run, all(e > 0 for e in run))  # 7 of 7 above the forecast',
      'print(round(sum(run) / 7, 1))     # average bias +9.7',
      'print(round(2 * 0.5 ** 7, 3))     # chance of 7 same-sign errors: 0.016'
    ].join('\n'),
    html: svg(axes(AE_B, [200, 300, 400], weekTicks) + aeBand + aeRunZone + ln('tms-ae-f', AE_B, AE_F, 'gray thin') + ln('tms-ae-a', AE_B, AE_A, 'blue') +
        '<g id="tms-ae-dots" class="hidden">' + AE_A.map(function (v, t) {
          var bad = AE_OUT.indexOf(t) >= 0;
          return '<circle id="tms-ae-p' + t + '" class="tms-pt ' + (bad ? 'red big' : 'blue') + '" cx="' + X(AE_B, t).toFixed(1) + '" cy="' + Y(AE_B, v).toFixed(1) + '" r="' + (bad ? 4.5 : 3.2) + '"/>';
        }).join('') + '</g>' +
        '<circle id="tms-ae-fixd" class="tms-pt green big hidden" cx="' + X(AE_B, AE_DUP).toFixed(1) + '" cy="' + Y(AE_B, AE_FIX).toFixed(1) + '" r="5"/>' +
        aeRing('tms-ae-g1', AE_DUP, AE_A[AE_DUP], 'red') + aeRing('tms-ae-g2', AE_TV, AE_A[AE_TV], 'amber') +
        aeRing('tms-ae-g3', 22, AE_A[22], 'purple') + aeRing('tms-ae-g4', 24, AE_A[24], 'purple') + aeRes) +
      I('tms-ae-hl', 62, 10, 'Kumo Coffee 神田店 · <b>1日の杯数</b> · 90% の帯付きの予測', { cls: 'tms-lbl' }) +
      I('tms-ae-rl', 62, 262, '<b>誤差</b> = 実績 − 予測', { cls: 'tms-lbl hidden' }) +
      stat('tms-ae-c1', 548, 40, 232, '11日目 · 行数が2倍', 'データの不具合 → データを直す') +
      stat('tms-ae-c2', 548, 106, 232, '18日目 · 1点だけ、原因は判明', '一度きりのイベント → ラベルを付ける') +
      stat('tms-ae-c3', 548, 172, 232, '22〜28日目 · 7つの誤差、同じ符号', 'バイアス → 予測を直す') +
      noteBox('tms-ae-n', 548, 244, 232) +
      moral('tms-ae-moral', 'データを確かめ、一度きりにはラベルを付け、連続は直す'),
    steps: [
      { line: [0, 1, 2, 3, 6], say: '神田店の4週間：予測（灰色）、バックテストによるその 90% の帯（青）、そして実際に売れた量です。', run: function (a) {
        aePaint(a, AE_BASE);
      }, wait: 3400 },
      { line: [7, 8, 9], say: '帯の外に4日が出ています。異常検知器なら4つのアラートを出すでしょう。でも、それらは同じ種類の問題ではありません。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-g1 tms-ae-g2 tms-ae-g3 tms-ae-g4');
      }, wait: 3600 },
      { line: [4, 5, 10, 11], say: '11日目はちょうど通常の 211 杯の2倍売れました。行数は 2 で、POS のエクスポートが2回届いていました。<b>データの不具合</b>です。データを直し、モデルに幻の需要を決して教えないこと。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-g1 tms-ae-fixd tms-ae-c1');
      }, wait: 4200 },
      { line: [12], say: '18日目は予測より 54 杯多く、データは正常です。マーケティングによると、テレビ番組が店を紹介しました。本物の<b>異常</b>です。ラベルを付けて学習から外します。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-g2 tms-ae-c1 tms-ae-c2');
      }, wait: 4200 },
      { line: [13, 14, 15], say: 'さて最後の週です。帯の外に出るのは2点だけですが、誤差を見てください。7つすべてがゼロより上で、平均 +9.7 杯です。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2');
      }, wait: 4000 },
      { line: [16], say: '予測に問題がなければ、同じ符号の誤差が7つ続くのは偶然では 1.6% しか起きません。これは<b>バイアス</b>です。近くにオフィスタワーが開業し、予測が追いついていません。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-g3 tms-ae-g4 tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3');
      }, wait: 4200 },
      { line: [8, 13], say: 'トリアージの順番：まずデータ（行数、重複、遅れたファイル）、次に原因の分かっている単発の点、それから同じ符号の誤差の連続です。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3');
      }, wait: 3800 },
      { line: [8], say: '異常検知は予測に対する驚きを測ります。予測にバイアスがあると普通の日がおかしく見え始めるので、単発の点だけでなく誤差の連続も見張りましょう。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3 tms-ae-n');
        note(a, 'tms-ae-n', 'blue', '2つのモニター：イベント用の<b>点</b>チェック（帯の外か？）と、ずれてしまった予測用の<b>連続</b>チェック（同じ符号、平均誤差の上昇）です。');
      }, wait: 4200 },
      { line: [10, 12, 14], say: '赤い点がすべて異常とは限りません。何を直すか決める前に、その数を生んだものを問いましょう。', run: function (a) {
        aePaint(a, AE_BASE + ' tms-ae-fixd tms-ae-rz tms-ae-res tms-ae-rl tms-ae-c1 tms-ae-c2 tms-ae-c3 tms-ae-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Monitoring forecast drift ======================= */
  var DR_BASE = 6.0;
  var DR_MAE = [5.8, 6.3, 5.5, 6.1, 6.6, 5.9, 6.2, 5.7, 8.4, 10.9, 12.2, 12.8, 7.1, 6.5, 6.0, 6.1];
  var DR_BIAS = [0.4, -0.8, 0.6, -0.3, 1.1, -0.5, 0.2, -0.6, -6.9, -10.1, -11.8, -12.4, -2.0, -0.9, 0.3, -0.4];
  var DR_SN = [8.9, 9.4, 8.6, 9.1, 9.8, 8.8, 9.3, 8.7, 14.0, 9.6, 9.1, 9.0, 9.2, 9.0, 8.8, 9.1];
  var DR_AL = range(16).filter(function (w) { return w > 0 && (DR_MAE[w - 1] + DR_MAE[w]) / 2 > 1.5 * DR_BASE; }).map(function (w) { return w + 1; });
  var DR_SK = [9, 10, 11].map(function (w) { return 1 - DR_MAE[w] / DR_SN[w]; });
  if (DR_AL.join() !== '10,11,12,13' || Math.min.apply(null, DR_BIAS) !== -12.4 || DR_SK.map(function (v) { return v.toFixed(2); }).join() !== '-0.14,-0.34,-0.42' ||
    r1(mean(DR_MAE.slice(12))) !== '6.4') throw new Error('ts-drift: data drifted');
  var DR_B = { x: 62, y: 40, w: 440, h: 170, lo: 0, hi: 16, n: 16 };
  var DR_XL = [[0, '第1週'], [8, '第9週'], [12, '第13週'], [15, '第16週']];
  var drLine = function (id, v, tn) { return '<g id="' + id + '" class="hidden"><path class="tms-mark ' + tn + '" d="M' + DR_B.x + ' ' + Y(DR_B, v).toFixed(1) + ' H' + (DR_B.x + DR_B.w) + '"/>' +
    '<text class="tms-tx" x="' + (DR_B.x + DR_B.w + 4) + '" y="' + (Y(DR_B, v) + 4).toFixed(1) + '">' + r1(v) + '</text></g>'; };
  var drZone = function (id, w0, w1, tn) {
    return '<rect id="' + id + '" class="tms-zone ' + tn + ' hidden" x="' + (X(DR_B, w0) - 8).toFixed(1) + '" y="' + DR_B.y + '" width="' + (X(DR_B, w1) - X(DR_B, w0) + 16).toFixed(1) + '" height="' + DR_B.h + '"/>';
  };
  var DR_Z = 316, DR_K = 3;
  var drBias = '<g id="tms-dr-bias" class="hidden"><path class="tms-ax" d="M' + DR_B.x + ' ' + DR_Z + ' H' + (DR_B.x + DR_B.w) + '"/>' +
    DR_BIAS.map(function (b, w) {
      var h = Math.max(1, Math.abs(b) * DR_K);
      return '<rect class="tms-bar ' + (Math.abs(b) > 3 ? 'red' : 'gray') + '" x="' + (X(DR_B, w) - 8).toFixed(1) + '" y="' + (b > 0 ? DR_Z - h : DR_Z).toFixed(1) + '" width="16" height="' + h.toFixed(1) + '" rx="2"/>';
    }).join('') + '<text class="tms-tx" x="' + (X(DR_B, 11) + 12).toFixed(1) + '" y="' + (DR_Z + 12.4 * DR_K).toFixed(1) + '">−12.4</text></g>';
  var DR_ALL = ['tms-dr-dots', 'tms-dr-base', 'tms-dr-thr', 'tms-dr-zc', 'tms-dr-zr', 'tms-dr-bias', 'tms-dr-bl', 'tms-dr-k1', 'tms-dr-k2', 'tms-dr-k3', 'tms-dr-n', 'tms-dr-key', 'tms-dr-moral'];
  var drPaint = painter(DR_ALL, ['tms-dr-mae', 'tms-dr-sn']);
  var drKey = function (a, sn) {
    a.text('tms-dr-key', '<span class="blue"><i></i>モデルの MAE</span>' + (sn ? '<span class="gray"><i></i>季節ナイーブの MAE</span>' : '') +
      '<span class="green"><i></i>バックテスト 6.0</span><span class="red"><i></i>アラート 9.0</span>');
  };
  var DR_ON = 'tms-dr-mae tms-dr-dots tms-dr-base tms-dr-key';

  S.push({
    level: 'pro', id: 'ts-drift', title: '予測ドリフトの監視', pillar: '監視', file: 'monitoring.py',
    tag: 'バックテストに合格した予測も、本番では劣化することがあります。誤差を<b>リリース時のベースライン</b>と比べて追跡し、<b>バイアス</b>を見張り、世の中が変わったら再学習しましょう。',
    code: [
      '# Kumo Coffee Jimbocho · weekly forecast monitoring (MAE in cups per day)',
      'BASELINE = 6.0  # backtest MAE at launch',
      'mae = [5.8, 6.3, 5.5, 6.1, 6.6, 5.9, 6.2, 5.7, 8.4, 10.9, 12.2, 12.8, 7.1, 6.5, 6.0, 6.1]',
      'bias = [0.4, -0.8, 0.6, -0.3, 1.1, -0.5, 0.2, -0.6, -6.9, -10.1, -11.8, -12.4, -2.0, -0.9, 0.3, -0.4]',
      'snaive = [8.9, 9.4, 8.6, 9.1, 9.8, 8.8, 9.3, 8.7, 14.0, 9.6, 9.1, 9.0, 9.2, 9.0, 8.8, 9.1]',
      'alerts = [w + 1 for w in range(1, len(mae))',
      '          if (mae[w - 1] + mae[w]) / 2 > 1.5 * BASELINE]',
      'print(alerts)  # [10, 11, 12, 13]: first alert in week 10',
      'print(min(bias))  # -12.4: the forecast is too high',
      'print([round(1 - m / s, 2) for m, s in zip(mae[9:12], snaive[9:12])])',
      '# [-0.14, -0.34, -0.42]: worse than copying last week',
      'print(round(sum(mae[12:]) / 4, 1))  # 6.4 after retraining in week 13'
    ].join('\n'),
    html: svg(axes(DR_B, [0, 5, 10, 15], DR_XL) + drZone('tms-dr-zc', 8, 11, 'red') + drZone('tms-dr-zr', 12, 15, 'green') +
        drLine('tms-dr-base', DR_BASE, 'green') + drLine('tms-dr-thr', 1.5 * DR_BASE, 'red') +
        ln('tms-dr-sn', DR_B, DR_SN, 'gray') + ln('tms-dr-mae', DR_B, DR_MAE, 'blue fat') +
        '<g id="tms-dr-dots" class="hidden">' + dots('tms-dr-p', DR_B, DR_MAE, 'blue') + '</g>' + drBias) +
      I('tms-dr-hl', 62, 10, 'Kumo Coffee 神保町店 · <b>週ごとの MAE</b>（1日あたりの杯数）', { cls: 'tms-lbl' }) +
      I('tms-dr-key', 62, 232, '', { cls: 'tms-key hidden' }) +
      I('tms-dr-bl', 62, 262, '<b>バイアス</b> = 平均誤差（負 = 予測が高すぎる）', { cls: 'tms-lbl hidden' }) +
      stat('tms-dr-k1', 548, 40, 232, '最初のアラート（2週間の MAE が 9.0 超）', '第10週') +
      stat('tms-dr-k2', 548, 106, 232, '季節ナイーブに対するスキル、第10〜12週', '−0.14 · −0.34 · −0.42') +
      stat('tms-dr-k3', 548, 172, 232, '再学習後の平均 MAE（第13〜16週）', '6.4') +
      noteBox('tms-dr-n', 548, 244, 232) +
      moral('tms-dr-moral', '誤差、バイアス、スキルをリリース時と比べて監視し、世の中が動いたら再学習する'),
    steps: [
      { line: [0, 1, 2], say: '毎週、神保町店の予測を実際に売れた量で採点します。8週間、MAE はバックテストで達成した 6.0 の近くにとどまります。', run: function (a) {
        drPaint(a, DR_ON); drKey(a, false);
      }, wait: 3600 },
      { line: [2], say: '第9週に、通りの向かいにライバルのカフェが開店しました。誤差は週ごとに上がります：1日 8.4、10.9、12.2、12.8 杯。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-zc'); drKey(a, false);
      }, wait: 3600 },
      { line: [5, 6, 7], say: 'アラートの規則：直近2週間の平均がベースラインの 1.5 倍（9.0）を超えること。最初に鳴るのは第10週で、早いけれどノイズの多い1週間だけでは鳴りません。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-zc tms-dr-thr tms-dr-k1'); drKey(a, false);
      }, wait: 4000 },
      { line: [3, 8], say: '<b>バイアス</b>が方向を示します。予測は毎週高すぎ、最大で1日 12.4 杯です。牛乳が増え、廃棄も増えます。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-zc tms-dr-thr tms-dr-k1 tms-dr-bias tms-dr-bl'); drKey(a, false);
      }, wait: 3800 },
      { line: [4, 9, 10], say: 'さらに悪いことに、モデルは1週間で適応する季節ナイーブに負けるようになりました。スキルは −0.14、−0.34、−0.42 と下がります。先週をコピーしたほうが良かったのです。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-bias tms-dr-bl'); drKey(a, true);
      }, wait: 4000 },
      { line: [2, 3], say: '再学習の前に、どの種類のドリフトか確かめます。ここでは入力は普通に見えますが、同じ入力が今はより少ない杯数を意味します。<b>コンセプトドリフト</b>です。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-bias tms-dr-bl tms-dr-n'); drKey(a, true);
        note(a, 'tms-dr-n', 'amber', '<b>データドリフト</b>：入力が変わる（新しいメニューコード、POS の変更、欠けた行）。<b>コンセプトドリフト</b>：入力から需要へのつながりが変わる（ライバルのカフェ）。データドリフトはパイプラインで直し、コンセプトドリフトには新しい学習データが必要です。');
      }, wait: 4400 },
      { line: [11], say: 'チームは最近の週で再学習し、バックテストをやり直して、第13週にリリースしました。MAE は 6.4 に戻り、再びベースラインに近づきます。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-zr tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-k3 tms-dr-bias tms-dr-bl'); drKey(a, true);
      }, wait: 3800 },
      { line: [1, 5], say: '予測のダッシュボードには、それぞれ担当者のいる数本の線が必要です：ベースラインに対する誤差、バイアス、季節ナイーブに対するスキル、区間のカバー率、データの鮮度。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-zr tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-k3 tms-dr-bias tms-dr-bl tms-dr-n'); drKey(a, true);
        note(a, 'tms-dr-n', 'green', '毎週：MAE と 6.0 の比較 · バイアス · 季節ナイーブに対するスキル · 80% 区間に入った実績の割合 · 店ごとの行数と最終読み込み時刻。');
      }, wait: 4200 },
      { line: [5, 6, 11], say: 'リリースはゴールではありません。毎週リリース時の数値と比べ、必要になる前に再学習を計画しましょう。', run: function (a) {
        drPaint(a, DR_ON + ' tms-dr-sn tms-dr-zc tms-dr-zr tms-dr-thr tms-dr-k1 tms-dr-k2 tms-dr-k3 tms-dr-bias tms-dr-bl tms-dr-moral'); drKey(a, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ts-golden-week': {
      facts: [
        ['ゴールデンウィーク', '日本の祝日が集まった期間：4月29日 昭和の日、5月3日 憲法記念日、5月4日 みどりの日、5月5日 こどもの日。'],
        ['振替休日', '祝日が日曜日に当たると、その後の祝日でない最初の平日が休みになります。'],
        ['橋渡しの日', '祝日に挟まれた平日。有給休暇を取る人が多く、需要は半分祝日のように振る舞います。'],
        ['日本のほかの大型連休', '8月中旬のお盆と年末年始の休みも、毎年同じように需要を動かします。'],
        ['ブレームレスなポストモーテム', 'インシデントの仕組み上の原因を探し、責任追及ではなく対策を割り当てるレビュー。']
      ],
      pitfalls: [
        '「先週の同じ曜日」を祝日の週にそのままコピーする。',
        '店ごとの逆向きの誤差が打ち消し合う合計の水準だけで精度を判断する。',
        '昨年と祝日ではなく日付で合わせる：曜日は毎年ずれます。'
      ],
      uses: [
        '国民の祝日をめぐる小売、飲食、物流の計画。',
        '連休期間の人員配置と配送スケジュール。',
        '観光と交通の需要予測。'
      ],
      interview: [
        { q: '予測モデルに祝日をどう加えますか？', a: '1年先までのカレンダー表（祝日、振替休日、橋渡しの日、連休期間）を持ち、特徴量として、または過去の年から学んだ調整係数として加えます。そして、日付ではなく祝日でそろえて、昨年の同じ祝日と比べます。' },
        { q: '全体の精度は問題なく見えましたが、2店舗に大きな問題がありました。監視の何がいけなかったのですか？', a: '誤差を合計でしか確かめておらず、そこでは過大予測と過小予測が打ち消し合います。誤差は判断が行われる単位、ここでは店ごと・商品ごとに監視し、それに対してアラートを出しましょう。' }
      ]
    },
    'ts-anomaly-vs-error': {
      facts: [
        ['データの不具合', 'パイプラインからの誤った数（重複した読み込み、欠けた行、単位の誤り）。データを直します。'],
        ['異常', '一度きりの原因がある、本物だが珍しい値。ラベルを付け、学習時には除くか上限を設けます。'],
        ['予測誤差 / バイアス', '同じ符号が続く誤差：モデルがずれています。水準の変化の後によく起きます。'],
        ['連の検定', '同じ符号の誤差が k 個続く確率は偶然なら 2 × 0.5^k です（k = 7 で 1.6%）。'],
        ['トラッキングシグナル', '累積誤差を平均絶対誤差で割ったもの。大きな値はバイアスを示します。']
      ],
      pitfalls: [
        '重複したデータや壊れたデータで再学習し、幻の需要を学ぶ。',
        '90% の帯でも、帯の外の点をすべて異常として扱う（普通の日でも10日に1日は外に出ます）。',
        '単発の点だけでアラートを出し、ゆっくりしたバイアスが何も引き起こさない。'
      ],
      uses: [
        '小売チェーンでの販売と需要の監視。',
        '再学習のたびに学習データをきれいにする。',
        'インフラやコールセンターの運用ダッシュボード。'
      ],
      interview: [
        { q: 'ある値が予測をはるかに上回っています。まず何を確かめますか？', a: 'データです：行数、重複、遅れたり一部だけだったりする読み込み、単位の変更。数が本物だと分かって初めて、一度きりのイベント（ラベルを付ける）か、パターンの一部（モデルを直す）かを決めます。' },
        { q: 'ゆっくりバイアスがかかっていく予測はどう検出しますか？', a: '誤差の移動平均や累積和、トラッキングシグナルを見張り、同じ符号の連続を数えます。バイアスのかかった予測は、どの誤差も同じ向きを指しながら帯の内側にとどまることが多いのです。' }
      ]
    },
    'ts-drift': {
      facts: [
        ['リリース時のベースライン', 'モデルが承認されたときのバックテスト誤差。本番の誤差はこれと比べます。'],
        ['データドリフト', '入力の分布が変わる（新しいコード、新しい店舗形態、壊れたデータ供給）。'],
        ['コンセプトドリフト', '入力と需要の関係が変わる（競合、価格の変更、新しい習慣）。'],
        ['チャンピオンとチャレンジャー', '再学習したモデルや新しいモデルを今のモデルと並べて動かし、最近のデータで勝ったら切り替えます。'],
        ['季節ナイーブに対するスキル', '負になれば、モデルは先週のコピーより悪いということです。']
      ],
      pitfalls: [
        '悪い週1つでアラートを出し、ノイズのせいで警報疲れを招く。',
        'データドリフトのインシデント中に、壊れたデータで自動的に再学習する。',
        'MAE だけを見て、大きくなるバイアスを見逃す。'
      ],
      uses: [
        '計画チームのための週ごとの予測健全性レビュー。',
        'バックテストの関門付きの自動再学習パイプライン。',
        'モデルを直す間の季節ナイーブへの切り戻し。'
      ],
      interview: [
        { q: 'データドリフトとコンセプトドリフトはどう見分けますか？', a: 'まず入力を確かめます：行数、鮮度、カテゴリコード、特徴量の分布。それらが普通なのに誤差が上がるなら、関係が変わったのです。コンセプトドリフトで、最近のデータでの再学習か新しい特徴量が必要です。' },
        { q: '予測監視のダッシュボードには何を載せますか？', a: 'リリース時のベースラインに対する誤差、バイアス、季節ナイーブに対するスキル、区間のカバー率、データの鮮度と量。すべて店舗やセグメントごとに、それぞれアラートの規則と担当者を付けます。' }
      ]
    }
  });
})();
