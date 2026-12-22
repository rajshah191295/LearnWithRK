/* Applied AI track — intermediate lessons: demand forecasting, document AI, customer support assistant.
 * Each lesson follows one fictional business from data to a decision to measurable value.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All numbers on stage are computed from the fixed data below (a check throws if they drift), and every
 * step sets its end state explicitly so fast-forward (a.instant) lands on the same picture as playback.
 * CSS: intermediate.css (every class and element id prefixed ap2-). Practice: practice-intermediate.js. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var f1 = function (v) { return v.toFixed(1); };
  var f2 = function (v) { return v.toFixed(2); };
  var money = function (v) { return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var path = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0] + ',' + p[1]; }).join(' '); };
  var wire = function (id, pts, cls) { return LL.wire(id, path(pts), { cls: cls, marker: 'none' }); };
  /* a labelled bar row (label · bar · value) */
  var prow = function (id, y, label, tn) {
    return I(id, 30, y, '<span class="ap2-bl">' + label + '</span><span class="ap2-bar"><i id="' + id + 'b"></i></span>' +
      '<b class="ap2-bv" id="' + id + 'v">–</b>', { w: 740, h: 28, cls: 'ap2-prow ' + tn + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Demand forecasting ======================= */
  /* FreshCo: oat-milk cartons sold per week. A 4-week cycle (payday spike) on top of slow growth. */
  var DF_Y = [234, 189, 188, 218, 245, 222, 202, 242, 276, 231, 223, 265, 287, 259, 239, 283];
  var DF_SEASON = 4, DF_TRAIN = 12, DF_H = 4, DF_Z = 1.65, DF_ON_HAND = 40;
  /* least-squares trend + mean leftover per week of the cycle (same as fit() in the code panel) */
  var dfFit = function (y) {
    var n = y.length, mx = (n - 1) / 2, my = sum(y) / n, sxy = 0, sxx = 0;
    y.forEach(function (v, t) { sxy += (t - mx) * (v - my); sxx += (t - mx) * (t - mx); });
    var b = sxy / sxx, a = my - b * mx;
    var s = range(DF_SEASON).map(function (k) {
      var r = y.map(function (v, t) { return v - (a + b * t); }).filter(function (_, t) { return t % DF_SEASON === k; });
      return sum(r) / r.length;
    });
    return { a: a, b: b, s: s, f: function (t) { return a + b * t + s[t % DF_SEASON]; } };
  };
  var dfMape = function (y, p) { return 100 * sum(y.map(function (v, k) { return Math.abs(v - p[k]) / v; })) / y.length; };
  var DF_TR = DF_Y.slice(0, DF_TRAIN), DF_TE = DF_Y.slice(DF_TRAIN);
  var DF_TEST_T = range(DF_H).map(function (k) { return DF_TRAIN + k; });
  var DF_FUT_T = range(DF_H).map(function (k) { return DF_Y.length + k; });
  var DF_MAV = sum(DF_TR.slice(-DF_SEASON)) / DF_SEASON;
  var DF_P = [DF_TE.map(function () { return DF_MAV; }), DF_TR.slice(-DF_SEASON)];
  var DF_M = dfFit(DF_TR);
  DF_P.push(DF_TEST_T.map(DF_M.f));
  var DF_MAPE = DF_P.map(function (p) { return dfMape(DF_TE, p); });
  var DF_ALL = dfFit(DF_Y);
  var DF_NEXT = DF_FUT_T.map(DF_ALL.f);
  var DF_SIG = Math.sqrt(sum(DF_TE.map(function (v, k) { return Math.pow(v - DF_P[2][k], 2); })) / DF_H);
  var DF_SS = DF_Z * DF_SIG;
  var DF_ORDER = Math.ceil(DF_NEXT[0] + DF_SS - DF_ON_HAND);
  /* replay the test weeks: stock = last week's sales (old rule) vs. forecast + safety stock */
  var DF_POL = [DF_Y.slice(DF_TRAIN - 1, DF_TRAIN - 1 + DF_H), DF_P[2].map(function (v) { return Math.ceil(v + DF_SS); })];
  var DF_OUT = DF_POL.map(function (st) {
    return {
      short: sum(DF_TE.map(function (v, k) { return Math.max(0, v - st[k]); })),
      left: sum(DF_TE.map(function (v, k) { return Math.max(0, st[k] - v); }))
    };
  });
  if (DF_MAPE.map(f1).join() !== '8.4,6.9,2.0' || f1(DF_MAV) !== '248.8' || f1(DF_M.b) !== '4.2' || Math.round(DF_M.s[0]) !== 30 ||
    DF_NEXT.map(Math.round).join() !== '305,270,258,297' || f1(DF_NEXT[0]) !== '305.4' || f1(DF_SIG) !== '6.8' ||
    f1(DF_SS) !== '11.2' || DF_ORDER !== 277 ||
    [DF_OUT[0].short, DF_OUT[0].left, DF_OUT[1].short, DF_OUT[1].left].join() !== '66,48,0,26') throw new Error('demand-forecasting: data');

  /* chart geometry: 20 week slots, values 170–320 */
  var DF_X = function (t) { return Math.round(72 + t * 24); };
  var DF_YP = function (v) { return Math.round(280 - (v - 170) * 1.6); };
  var dfPts = function (ts, vs) { return ts.map(function (t, k) { return [DF_X(t), DF_YP(vs[k])]; }); };
  var DF_NAMES = ['移動平均', '季節ナイーブ', 'トレンド + 季節性'];
  var DF_TN = ['gray', 'amber', 'green'];
  var dfDots = ids('ap2-df-d', DF_Y.length), dfFut = ids('ap2-df-n', DF_H), dfRows = ids('ap2-df-m', 3);
  var dfRow = function (a, k) {
    a.show('ap2-df-m' + k);
    a.css('ap2-df-m' + k + 'b', 'width', pct(DF_MAPE[k] / 10));
    a.set('ap2-df-m' + k + 'v', f1(DF_MAPE[k]) + '%');
  };
  var dfZone = function (id, t0, t1) {
    return '<rect id="' + id + '" class="ap2-zone hidden" x="' + (DF_X(t0) - 12) + '" y="40" width="' + (DF_X(t1) - DF_X(t0) + 24) + '" height="240" rx="6"/>';
  };

  S.push({
    level: 'mid', id: 'demand-forecasting', title: '需要予測', pillar: '予測', file: 'forecast.py',
    tag: '週ごとの売上を<b>予測</b>に変え、その<b>誤差</b>を確認し、安全在庫を加えて<b>発注</b>に変えます。',
    code: [
      'import numpy as np',
      'sales = np.array([234, 189, 188, 218,',
      '  245, 222, 202, 242, 276, 231, 223, 265,',
      '  287, 259, 239, 283])     # cartons/week',
      'train, test = sales[:12], sales[12:]',
      'mape = lambda y, p: np.mean(abs(y-p)/y)*100',
      '',
      'ma = np.full(4, train[-4:].mean())  # 8.4%',
      'naive = train[-4:]                  # 6.9%',
      '',
      'def fit(y, season=4):',
      '    t = np.arange(len(y))',
      '    b, a = np.polyfit(t, y, 1)  # trend',
      '    r = y - (a + b * t)         # leftover',
      '    s = np.array([r[k::season].mean()',
      '                  for k in range(season)])',
      '    return lambda w: a + b*w + s[w % season]',
      '',
      'pred = fit(train)(np.arange(12, 16)) # 2.0%',
      'nxt = fit(sales)(np.arange(16, 20))',
      '# nxt ≈ [305, 270, 258, 297]',
      'sigma = np.sqrt(np.mean((test-pred)**2))',
      'safety = 1.65 * sigma   # σ 6.8 → 11.2',
      'on_hand = 40',
      'order = np.ceil(nxt[0] + safety - on_hand)'
    ].join('\n'),
    html: svg(
      dfZone('ap2-df-zt', DF_TRAIN, DF_TRAIN + DF_H - 1) +
      dfZone('ap2-df-zf', DF_Y.length, DF_Y.length + DF_H - 1) +
      [200, 250, 300].map(function (v, k) { return wire('ap2-df-g' + k, [[56, DF_YP(v)], [540, DF_YP(v)]], 'ap2-grid'); }).join('') +
      wire('ap2-df-act', dfPts(range(DF_Y.length), DF_Y), 'ap2-ln blue') +
      wire('ap2-df-tr', [[DF_X(0), DF_YP(DF_M.a)], [DF_X(DF_TRAIN + DF_H - 1), DF_YP(DF_M.a + DF_M.b * (DF_TRAIN + DF_H - 1))]], 'ap2-ln ap2-thin purple') +
      DF_P.map(function (p, k) { return wire('ap2-df-p' + k, dfPts(DF_TEST_T, p), 'ap2-ln ap2-fc ' + DF_TN[k]); }).join('') +
      wire('ap2-df-fut', dfPts([DF_Y.length - 1].concat(DF_FUT_T), [DF_Y[DF_Y.length - 1]].concat(DF_NEXT)), 'ap2-ln ap2-fc green')
    ) +
      I('ap2-df-ch', 30, 24, '<span class="region-l">週ごとの売上 · オーツミルク（パック）</span>', { w: 520, h: 276, cls: 'region hidden' }) +
      [200, 250, 300].map(function (v, k) { return I('ap2-df-gl' + k, 30, DF_YP(v) - 8, String(v), { w: 22, cls: 'ap2-axl hidden' }); }).join('') +
      [[0, '第 1 週'], [DF_TRAIN, '第 13 週'], [DF_Y.length, '第 17 週']].map(function (w, k) {
        return I('ap2-df-wl' + k, DF_X(w[0]) - 20, 282, w[1], { w: 40, cls: 'ap2-axl ap2-c hidden' });
      }).join('') +
      I('ap2-df-ztl', DF_X(DF_TRAIN) - 12, 260, 'テスト（非表示）', { w: 96, cls: 'ap2-zl amber hidden' }) +
      I('ap2-df-zfl', DF_X(DF_Y.length) - 12, 260, '次の 4 週', { w: 96, cls: 'ap2-zl green hidden' }) +
      I('ap2-df-band', DF_X(DF_Y.length) - 7, DF_YP(DF_NEXT[0] + DF_SS), '', { w: 14, h: DF_YP(DF_NEXT[0]) - DF_YP(DF_NEXT[0] + DF_SS), cls: 'ap2-band amber hidden' }) +
      DF_Y.map(function (v, t) { return I('ap2-df-d' + t, DF_X(t) - 4, DF_YP(v) - 4, '', { w: 8, h: 8, cls: 'ap2-dot blue hidden' }); }).join('') +
      DF_NEXT.map(function (v, k) { return I('ap2-df-n' + k, DF_X(DF_FUT_T[k]) - 5, DF_YP(v) - 5, '', { w: 10, h: 10, cls: 'ap2-dot ap2-hollow green hidden' }); }).join('') +
      I('ap2-df-tl', 190, 258, 'トレンド +' + f1(DF_M.b) + ' / 週', { cls: 'ap2-zl purple hidden' }) +
      I('ap2-df-mc', 570, 36, '<div class="hd">テスト誤差 · MAPE</div>' +
        DF_NAMES.map(function (nm, k) {
          return '<div class="ap2-mr ' + DF_TN[k] + ' hidden" id="ap2-df-m' + k + '"><span class="ap2-ml">' + nm + '</span>' +
            '<span class="ap2-bar"><i id="ap2-df-m' + k + 'b"></i></span><b class="ap2-mv" id="ap2-df-m' + k + 'v">–</b></div>';
        }).join(''), { w: 210, cls: 'card blue hidden' }) +
      I('ap2-df-oc', 570, 162, '<div class="hd">第 17 週の発注</div>' +
        '<div class="ap2-of"><i>予測</i><b id="ap2-df-o0">–</b></div>' +
        '<div class="ap2-of"><i>+ 安全在庫</i><b id="ap2-df-o1">–</b></div>' +
        '<div class="ap2-of"><i>− 手持ち在庫</i><b id="ap2-df-o2">–</b></div>' +
        '<div class="ap2-of ap2-tot"><i>= 発注量</i><b id="ap2-df-o3">–</b></div>', { w: 210, cls: 'card purple hidden' }) +
      prow('ap2-df-v0', 322, '従来のルール：先週の売上分を再発注', 'red') +
      prow('ap2-df-v1', 356, '予測 + 安全在庫', 'green') +
      moral('ap2-df-moral', 398, '予測し、誤差を測り、それを見込んで計画する'),
    steps: [
      { line: [1, 2, 3], say: '<b>FreshCo</b> はオーツミルクを販売しています。これは <b>16 週間</b>分の売上です。ゆるやかな増加に加え、4 週ごとに（給料日の）スパイクがあります。', run: function (a) {
        a.show('ap2-df-ch ap2-df-gl0 ap2-df-gl1 ap2-df-gl2 ap2-df-wl0 ap2-df-wl1');
        a.draw('ap2-df-g0 ap2-df-g1 ap2-df-g2');
        a.later(300, function () { a.draw('ap2-df-act'); a.show(dfDots); });
      }, wait: 2600 },
      { line: 4, say: 'すべての手法から、直近 <b>' + DF_H + ' 週間</b>を隠します。これがテストです。この期間を予測し、実際の売上と比較します。', run: function (a) {
        a.show('ap2-df-zt ap2-df-ztl');
        tone(a, dfDots.slice(DF_TRAIN), 'amber');
      }, wait: 2600 },
      { line: [5, 7], say: 'ベースライン 1、<b>移動平均</b>：各テスト週 = 直近 4 週の平均 = ' + f1(DF_MAV) +
        '。横ばいなので、トレンドもスパイクも捉えられません。誤差（MAPE）<b>' + f1(DF_MAPE[0]) + '%</b>。', run: function (a) {
        a.show('ap2-df-mc');
        a.draw('ap2-df-p0');
        a.later(500, function () { dfRow(a, 0); });
      }, wait: 3200 },
      { line: 8, say: 'ベースライン 2、<b>季節ナイーブ</b>：前のサイクルの同じ週をそのまま使います。スパイクは捉えますが、増加は捉えられません：<b>' +
        f1(DF_MAPE[1]) + '%</b>。', run: function (a) {
        a.draw('ap2-df-p1');
        a.later(500, function () { dfRow(a, 1); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15, 16, 18], say: '当てはめたモデル：<b>トレンド線</b>（+' + f1(DF_M.b) + ' パック/週）に、サイクル内の各週の平均的な上乗せ分を加えたもの（+' +
        Math.round(DF_M.s[0]) + ' は給料日の週）。誤差 <b>' + f1(DF_MAPE[2]) + '%</b>。', run: function (a) {
        a.draw('ap2-df-tr'); a.show('ap2-df-tl');
        a.later(500, function () { a.draw('ap2-df-p2'); dfRow(a, 2); });
      }, wait: 3400 },
      { line: [18, 19, 20], say: '誤差が最も小さいものを採用します。<b>16 週すべて</b>で当てはめ直し、次の 4 週を予測します：<b>' + DF_NEXT.map(Math.round).join(', ') + '</b> パック。', run: function (a) {
        a.add('ap2-df-m2', 'glow');
        a.add('ap2-df-m0 ap2-df-m1 ap2-df-p0 ap2-df-p1 ap2-df-tr ap2-df-tl', 'dim');
        a.show('ap2-df-zf ap2-df-zfl ap2-df-wl2');
        a.later(400, function () { a.draw('ap2-df-fut'); a.show(dfFut); });
      }, wait: 3000 },
      { line: [21, 22], say: '予測は決して正確ではありません。テスト週での誤差のばらつきは <b>σ = ' + f1(DF_SIG) + '</b> でした。安全在庫 = ' + DF_Z +
        ' × σ = <b>' + f1(DF_SS) + '</b> パックで、約 95% の週をカバーできます。', run: function (a) {
        a.rm('ap2-df-m2', 'glow');
        a.show('ap2-df-oc ap2-df-band');
        a.add('ap2-df-n0', 'glow');
        a.set('ap2-df-o0', f1(DF_NEXT[0]));
        a.later(400, function () { a.set('ap2-df-o1', '+' + f1(DF_SS)); });
      }, wait: 3400 },
      { line: [23, 24], say: '<b>判断</b>：発注量 = 予測 + 安全在庫 − 手持ち在庫 = ' + f1(DF_NEXT[0]) + ' + ' + f1(DF_SS) + ' − ' + DF_ON_HAND +
        ' → <b>' + DF_ORDER + ' パック</b>。', run: function (a) {
        a.set('ap2-df-o2', '−' + DF_ON_HAND);
        a.later(400, function () { a.set('ap2-df-o3', String(DF_ORDER)); a.add('ap2-df-oc', 'glow'); });
      }, wait: 3000 },
      { line: [18, 21, 22], say: '効果はあるでしょうか？4 つのテスト週を再現します。従来のルール：<b>' + DF_OUT[0].short + '</b> パック不足、<b>' + DF_OUT[0].left +
        '</b> パック売れ残り。予測 + 安全在庫：<b>' + DF_OUT[1].short + '</b> パック不足、<b>' + DF_OUT[1].left + '</b> パック売れ残り。', run: function (a) {
        a.rm('ap2-df-oc ap2-df-n0', 'glow');
        a.show('ap2-df-v0 ap2-df-v1');
        var worst = DF_OUT[0].short + DF_OUT[0].left;
        DF_OUT.forEach(function (o, k) {
          a.css('ap2-df-v' + k + 'b', 'width', pct((o.short + o.left) / worst));
          a.set('ap2-df-v' + k + 'v', o.short + ' 不足 · ' + o.left + ' 余剰');
        });
      }, wait: 3600 },
      { line: 24, say: '空の棚が減り、<b>しかも</b>廃棄される牛乳も減ります。報告すべき価値は誤差だけでなく、これです。', run: function (a) {
        a.show('ap2-df-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Document AI ======================= */
  /* Maple Office Co. invoice: line items, subtotal, 10% tax, total. A coffee stain hides the 7 in the total. */
  var DA_LINES = [{ q: 12, d: 'A4 paper (box)', p: 45 }, { q: 4, d: 'Ink cartridge', p: 120 }, { q: 3, d: 'Desk organiser', p: 45 }];
  var DA_SUB = sum(DA_LINES.map(function (l) { return l.q * l.p; }));
  var DA_TAX = Math.round(DA_SUB * 10) / 100;
  var DA_TOTAL = DA_SUB + DA_TAX;
  var DA_MISREAD = 1210.5;                          /* "7" read as "1" */
  var DA_THR = 0.90;
  /* fields: key, word group on the invoice, value read, confidence */
  var DA_F = [
    { k: 'vendor', w: 0, v: 'Maple Office Co.', c: 0.98 },
    { k: 'invoice_no', w: 1, v: 'INV-2291', c: 0.96 },
    { k: 'date', w: 2, v: '2026-11-03', c: 0.93 },
    { k: 'lines', w: 4, v: DA_LINES.length + ' items', c: 0.97 },
    { k: 'subtotal', w: 6, v: money(DA_SUB), c: 0.95 },
    { k: 'tax', w: 7, v: money(DA_TAX), c: 0.94 },
    { k: 'total', w: 8, v: money(DA_MISREAD), c: 0.62 }
  ];
  var DA_TOT = 6;                                   /* index of the total field */
  var DA_RULES = [
    { ok: DA_SUB === sum(DA_LINES.map(function (l) { return l.q * l.p; })), n: '明細の合計 = 小計',
      d: DA_LINES.map(function (l) { return l.q * l.p; }).join(' + ') + ' = ' + money(DA_SUB) },
    { ok: DA_SUB + DA_TAX === DA_MISREAD, n: '小計 + 税 = 合計', d: money(DA_SUB + DA_TAX) + ' ≠ ' + money(DA_MISREAD) },
    { ok: DA_TAX === Math.round(DA_SUB * 10) / 100, n: '税 = 小計の 10%', d: money(DA_TAX) }
  ];
  var DA_REVIEW = DA_F.map(function (f, i) { return f.c < DA_THR || (i === DA_TOT && !DA_RULES[1].ok) ? i : -1; }).filter(function (i) { return i >= 0; });
  /* monthly value: 1,200 invoices, 6 min each by hand; 15% need a 2-minute check of the flagged field */
  var DA_N = 1200, DA_MAN = 6, DA_STP = 0.85, DA_CHK = 2;
  var DA_H0 = DA_N * DA_MAN / 60, DA_H1 = Math.round(DA_N * (1 - DA_STP)) * DA_CHK / 60;
  if (DA_SUB !== 1155 || money(DA_TAX) !== '115.50' || money(DA_TOTAL) !== '1,270.50' || DA_REVIEW.join() !== '6' ||
    DA_RULES.map(function (r) { return r.ok ? 1 : 0; }).join() !== '1,0,1' ||
    DA_F.filter(function (f) { return f.c >= DA_THR; }).length !== 6 || DA_H0 !== 120 || DA_H1 !== 6) throw new Error('document-ai: data');

  var daWords = ids('ap2-da-w', 9), daRows = ids('ap2-da-f', DA_F.length), daRules = ids('ap2-da-r', DA_RULES.length);
  var daLine = function (k, l, r, cls) {
    return '<div class="ap2-pl ' + (cls || '') + '" id="ap2-da-w' + k + '"><span>' + l + '</span><span>' + r + '</span></div>';
  };
  var daConf = function (a, i, c) {
    a.css('ap2-da-f' + i + 'b', 'width', pct(c));
    a.set('ap2-da-f' + i + 'c', f2(c));
  };
  var daRule = function (a, k, ok) {
    a.show('ap2-da-r' + k);
    tone(a, 'ap2-da-r' + k, ok ? 'green' : 'red');
    a.text('ap2-da-r' + k + 's', ok ? '✓' : '✗');
  };
  var DA_JSON = [
    ['vendor', '"' + DA_F[0].v + '"'], ['invoice_no', '"' + DA_F[1].v + '"'], ['date', '"' + DA_F[2].v + '"'],
    ['subtotal', DA_SUB.toFixed(2)], ['tax', DA_TAX.toFixed(2)], ['total', DA_TOTAL.toFixed(2)], ['checked_by_human', '["total"]']
  ];

  S.push({
    level: 'mid', id: 'document-ai', title: 'ドキュメント AI', pillar: '自動化', file: 'invoices.py',
    tag: '請求書の画像を<b>信頼度付きのフィールド</b>として読み取り、<b>ルール</b>で確認し、疑わしいものだけを人に回します。',
    code: [
      'THRESHOLD = 0.90          # min confidence',
      'ocr = lambda img: img.words   # stand-in',
      'llm = lambda prompt, w: FAKE  # stand-in',
      'def validate(v):           # business rules',
      '    sub, tax = v["subtotal"], v["tax"]',
      '    items = sum(q*p for q, p in v["lines"])',
      '    bad = []',
      '    if items != sub:',
      '        bad.append("subtotal")      # R1',
      '    if sub + tax != v["total"]:',
      '        bad.append("total")         # R2',
      '    if tax != round(0.10 * sub, 2):',
      '        bad.append("tax")           # R3',
      '    return bad',
      '',
      'def process(image):',
      '    words = ocr(image)   # text, box, conf',
      '    f = llm("fields + confidence", words)',
      '    v = {k: x for k, (x, c) in f.items()}',
      '    bad = validate(v)          # ["total"]',
      '    review = [k for k, (x, c) in f.items()',
      '              if c < THRESHOLD or k in bad]',
      '    for k in review:',
      '        v[k] = ask_human(image, k) # 1270.5',
      '    return db.save(v)'
    ].join('\n'),
    html: svg() +
      I('ap2-da-inv', 30, 20,
        '<div class="ap2-ph" id="ap2-da-w0">MAPLE OFFICE CO.</div>' +
        daLine(1, 'Invoice', DA_F[1].v) + daLine(2, 'Date', DA_F[2].v) +
        '<div class="ap2-prule"></div>' +
        DA_LINES.map(function (l, k) { return daLine(3 + k, l.q + ' × ' + l.d, money(l.q * l.p), 'ap2-it'); }).join('') +
        '<div class="ap2-prule"></div>' +
        daLine(6, 'Subtotal', money(DA_SUB)) + daLine(7, 'Tax 10%', money(DA_TAX)) +
        '<div class="ap2-pl ap2-ptot" id="ap2-da-w8"><span>TOTAL</span><span>1,2<i class="ap2-smudge">7</i>0.50</span></div>' +
        '<span class="ap2-stain"></span>', { w: 230, h: 276, cls: 'ap2-paper hidden' }) +
      I('ap2-da-scan', 30, 20, '', { w: 230, h: 4, cls: 'ap2-scan amber slow hidden' }) +
      I('ap2-da-img', 30, 302, 'scan.png · ただのピクセル', { w: 230, cls: 'label ap2-c hidden' }) +
      DA_F.map(function (f, i) {
        return I('ap2-da-f' + i, 280, 20 + i * 40, '<div class="ap2-ft"><b class="ap2-fk">' + f.k + '</b><span class="ap2-fv" id="ap2-da-f' + i + 'v">–</span></div>' +
          '<div class="ap2-fs"><span class="ap2-bar ap2-thr"><i id="ap2-da-f' + i + 'b"></i></span><b class="ap2-fc" id="ap2-da-f' + i + 'c">–</b></div>',
          { w: 250, h: 36, cls: 'ap2-frow blue hidden' });
      }).join('') +
      I('ap2-da-thl', 280, 302, 'バーの目盛り = ' + f2(DA_THR) + ' の信頼度', { w: 250, cls: 'label ap2-c hidden' }) +
      I('ap2-da-vc', 550, 36, '<div class="hd">検証ルール</div>' +
        DA_RULES.map(function (r, k) {
          return '<div class="ap2-rule hidden" id="ap2-da-r' + k + '"><b id="ap2-da-r' + k + 's">·</b><span><span class="ap2-rn">R' + (k + 1) + ' ' + r.n + '</span>' +
            '<span class="ap2-rd">' + r.d + '</span></span></div>';
        }).join(''), { w: 230, cls: 'card purple hidden' }) +
      I('ap2-da-rq', 550, 212, '<div class="hd">人によるレビューキュー</div>' +
        '<div class="ap2-rq">total · 信頼度 ' + f2(DA_F[DA_TOT].c) + ' · R2 不合格</div>' +
        '<div class="ap2-crop">TOTAL 1,2<i class="ap2-smudge">7</i>0.50</div>' +
        '<div class="field"><i>レビュー担当者の入力</i><b id="ap2-da-fix">…</b></div>', { w: 230, cls: 'card amber hidden' }) +
      I('ap2-da-db', 550, 36, '<div class="hd">保存されたレコード</div><div class="ap2-json">' +
        DA_JSON.map(function (j) { return '<div><i>"' + j[0] + '"</i>: ' + j[1] + '</div>'; }).join('') + '</div>', { w: 230, cls: 'card green hidden' }) +
      prow('ap2-da-v0', 316, '手作業： ' + DA_N.toLocaleString('en-US') + ' × ' + DA_MAN + ' 分', 'red') +
      prow('ap2-da-v1', 352, 'ドキュメント AI： ' + Math.round(DA_N * (1 - DA_STP)) + ' 件の確認 × ' + DA_CHK + ' 分', 'green') +
      moral('ap2-da-moral', 398, '機械がすべてのフィールドを読み取り、人は疑わしいものだけを確認する'),
    steps: [
      { line: 15, say: '<b>Maple Office Co.</b> からの請求書がスキャン画像として届きます。コンピューターにとっては、ただの<b>ピクセル</b>です。取引先も合計もまだわかりません。', run: function (a) {
        a.show('ap2-da-inv ap2-da-img');
      }, wait: 2600 },
      { line: [1, 16], say: '<b>OCR</b> がすべての単語と、その位置、確からしさを検出します。コーヒーの染みのせいで、合計の 1 桁が読みにくくなっています。', run: function (a) {
        a.show('ap2-da-scan');
        a.move('ap2-da-scan', 30, 292);
        a.later(900, function () { a.add(daWords, 'ap2-ocr'); a.hide('ap2-da-scan'); a.text('ap2-da-img', 'OCR · 単語 + ボックス + 信頼度'); });
      }, wait: 3000 },
      { line: [2, 17, 18], say: 'モデルが単語を<b>フィールド</b>に対応付けます：取引先、請求書番号、日付、明細、小計、税、合計。', run: function (a) {
        a.show(daRows);
        DA_F.forEach(function (f, i) {
          a.later(120 * i, function () { a.send('ap2-da-w' + f.w, 'ap2-da-f' + i, f.k); a.set('ap2-da-f' + i + 'v', f.v); });
        });
      }, wait: 3000 },
      { line: [0, 17], say: '各フィールドには<b>信頼度</b>が付きます。6 つは基準値 ' + f2(DA_THR) + ' を超えています。合計はわずか <b>' + f2(DA_F[DA_TOT].c) +
        '</b> です。染みのある 7 が 1 と読まれました。', run: function (a) {
        a.show('ap2-da-thl');
        DA_F.forEach(function (f, i) { daConf(a, i, f.c); });
        tone(a, 'ap2-da-f' + DA_TOT, 'red');
        a.add('ap2-da-w8', 'ap2-hot');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 19], say: '<b>ビジネスルール</b>で数値を再確認します。明細の合計は合っており ✓、税も正しいです ✓。しかし ' + money(DA_SUB) + ' + ' +
        money(DA_TAX) + ' = <b>' + money(DA_TOTAL) + '</b> となり、次の値とは一致しません： ' + money(DA_MISREAD) + ' ✗。', run: function (a) {
        a.show('ap2-da-vc');
        DA_RULES.forEach(function (r, k) { a.later(350 * k, function () { daRule(a, k, r.ok); }); });
      }, wait: 3600 },
      { line: [0, 20, 21], say: '信頼度とルールで振り分けます：<b>' + (DA_F.length - DA_REVIEW.length) + ' 個のフィールド</b>はそのまま受け入れられます。人に回るのは<b>合計</b>だけです。', run: function (a) {
        DA_F.forEach(function (f, i) { tone(a, 'ap2-da-f' + i, DA_REVIEW.indexOf(i) === -1 ? 'green' : 'amber'); });
        a.add('ap2-da-f' + DA_TOT, 'glow');
        a.show('ap2-da-rq');
        a.send('ap2-da-f' + DA_TOT, 'ap2-da-rq', 'total');
      }, wait: 3000 },
      { line: [22, 23], say: 'レビュー担当者はその切り抜き部分だけを見て、<b>' + money(DA_TOTAL) + '</b> と入力します。信頼度は 1.00 になり、すべてのルールに合格します。', run: function (a) {
        a.set('ap2-da-fix', money(DA_TOTAL));
        a.later(500, function () {
          a.rm('ap2-da-f' + DA_TOT, 'glow');
          tone(a, 'ap2-da-f' + DA_TOT, 'green');
          a.set('ap2-da-f' + DA_TOT + 'v', money(DA_TOTAL)); daConf(a, DA_TOT, 1);
          a.rm('ap2-da-w8', 'ap2-hot');
          daRule(a, 1, true);
          a.text('ap2-da-r1', '<b id="ap2-da-r1s">✓</b><span><span class="ap2-rn">R2 ' + DA_RULES[1].n + '</span><span class="ap2-rd">' +
            money(DA_SUB + DA_TAX) + ' = ' + money(DA_TOTAL) + '</span></span>');
        });
      }, wait: 3200 },
      { line: 24, say: '整った<b>構造化レコード</b>が、どのフィールドを人が確認したかのメモとともに会計システムに保存されます。', run: function (a) {
        a.hide('ap2-da-vc ap2-da-rq');
        a.show('ap2-da-db');
        a.send('ap2-da-f3', 'ap2-da-db', 'save', 'ok');
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: '価値：月 <b>' + DA_N.toLocaleString('en-US') + '</b> 件の請求書のうち、 ' + Math.round(DA_STP * 100) +
        '% は人手がまったく不要です。手作業の時間：<b>' + DA_H0 + ' h</b> → <b>' + DA_H1 + ' h</b>。', run: function (a) {
        a.hide('ap2-da-img ap2-da-thl');
        a.show('ap2-da-v0 ap2-da-v1');
        a.css('ap2-da-v0b', 'width', '100%'); a.set('ap2-da-v0v', DA_H0 + ' h / 月');
        a.css('ap2-da-v1b', 'width', pct(DA_H1 / DA_H0)); a.set('ap2-da-v1v', DA_H1 + ' h / 月');
      }, wait: 3400 },
      { line: [20, 21], say: '信頼度の高いフィールドは信頼し、疑わしいものは確認し、信頼度が見逃すものはルールで捕まえる', run: function (a) {
        a.show('ap2-da-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Customer support assistant ======================= */
  /* HomeNest (online homeware store). One ticket in detail, then the same rules on 8 tickets. */
  var SA_AUTO = 0.85;
  var SA_T = { intent: 'change_address', p: 0.96, urgency: 'medium' };
  var SA_KB = [
    { t: '配送先住所の変更', s: 0.92 },
    { t: '注文変更の締め切り時刻', s: 0.81 },
    { t: '荷物の追跡', s: 0.55 },
    { t: '返金と返品', s: 0.31 }
  ];
  var SA_K = 2;
  var SA_ORD = range(SA_KB.length).sort(function (i, j) { return SA_KB[j].s - SA_KB[i].s; });
  var SA_CONF = Math.min(SA_T.p, SA_KB[SA_ORD[0]].s);
  /* the day's tickets: intent, urgency (0 low, 1 medium, 2 high), confidence, reopened, minutes to resolve */
  var SA_URG = ['low', 'medium', 'high'];
  var SA_B = [
    { i: 'change_address', u: 1, c: SA_CONF, re: false, m: 1 },
    { i: 'reset_password', u: 0, c: 0.97, re: false, m: 1 },
    { i: 'refund_request', u: 1, c: 0.71, re: false, m: 210 },
    { i: 'missing_parcel', u: 2, c: 0.90, re: false, m: 36 },
    { i: 'track_parcel', u: 0, c: 0.94, re: false, m: 1 },
    { i: 'billing_dispute', u: 1, c: 0.58, re: false, m: 360 },
    { i: 'reset_password', u: 0, c: 0.95, re: false, m: 1 },
    { i: 'cancel_order', u: 0, c: 0.88, re: true, m: 240 }
  ];
  var saAuto = function (b) { return b.c >= SA_AUTO && b.u !== 2; };
  var SA_NAUTO = SA_B.filter(saAuto).length;
  var SA_SOLVED = SA_B.filter(function (b) { return saAuto(b) && !b.re; }).length;
  var SA_DEFL = SA_SOLVED / SA_B.length;
  var saMedian = function (v) { var s = v.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  var SA_MED = saMedian(SA_B.map(function (b) { return b.m; }));
  var SA_BEFORE_H = 9.5;                             /* median last month, every ticket handled by an agent */
  if (SA_ORD.slice(0, SA_K).join() !== '0,1' || f2(SA_CONF) !== '0.92' || SA_NAUTO !== 5 || SA_SOLVED !== 4 ||
    SA_DEFL !== 0.5 || SA_MED !== 18.5) throw new Error('support-assistant: data');

  var saKb = ids('ap2-sa-k', SA_KB.length), saRows = ids('ap2-sa-b', SA_B.length);
  var SA_TBL_Y = function (k) { return 46 + k * 25; };

  S.push({
    level: 'mid', id: 'support-assistant', title: 'カスタマーサポートアシスタント', pillar: '支援', file: 'support.py',
    tag: 'チケットを分類し、ヘルプ記事を<b>検索</b>して、<b>根拠に基づく</b>返信を下書きし、<b>信頼度</b>に応じて自動送信するか担当者に引き継ぎます。',
    code: [
      'import numpy as np',
      'AUTO_SEND = 0.85',
      'llm = lambda task, *ctx: FAKE[task]  # fake',
      '',
      'def handle(ticket, kb):',
      '    intent, p = llm("intent", ticket)  # .96',
      '    urgency = llm("urgency", ticket)',
      '    docs = kb.search(ticket, k=2)  # .92 .81',
      '    reply = llm("answer ONLY from docs,"',
      '                " cite [An]", ticket, docs)',
      '    grounded = all(cites(s, docs) for s in',
      '                   sentences(reply))',
      '    conf = min(p, docs[0].score) * grounded',
      '    safe = urgency != "high"',
      '    if conf >= AUTO_SEND and safe:',
      '        send(ticket, reply)        # auto',
      '        ticket.close(by="auto")',
      '    else:',
      '        agents.add(ticket, draft=reply)',
      '',
      'week = tickets(last_7_days)      # measure',
      'solved = [t for t in week',
      '          if t.auto and not t.reopened]',
      'deflection = len(solved) / len(week)  # .5',
      'med = np.median([t.minutes for t in week])'
    ].join('\n'),
    html: svg() +
      I('ap2-sa-tk', 30, 20, '<div class="hd">チケット #4417 · HomeNest</div><p class="ap2-msg">こんにちは。先週引っ越しました。注文 #58213 の配送先住所はどうすれば変更できますか？明日出荷されます。</p>',
        { w: 300, cls: 'card blue hidden' }) +
      I('ap2-sa-in', 30, 150, '意図 <b>' + SA_T.intent + '</b> · ' + f2(SA_T.p), { cls: 'chip purple hidden' }) +
      I('ap2-sa-ur', 30, 186, '緊急度 <b>' + SA_T.urgency + '</b>', { cls: 'chip amber hidden' }) +
      I('ap2-sa-kb', 350, 20, '<div class="hd">ヘルプセンター</div>' +
        SA_KB.map(function (d, k) {
          return '<div class="ap2-kr" id="ap2-sa-k' + k + '"><div class="ap2-kt"><b>A' + (k + 1) + '</b> ' + d.t + '</div>' +
            '<div class="ap2-ks"><span class="ap2-bar"><i id="ap2-sa-k' + k + 'b"></i></span><b class="ap2-kv" id="ap2-sa-k' + k + 'v">–</b></div></div>';
        }).join(''), { w: 200, cls: 'card gray hidden' }) +
      I('ap2-sa-dr', 570, 36, '<div class="hd">返信の下書き</div><p class="ap2-msg">' +
        '<span id="ap2-sa-s0">こんにちは！住所は、出荷前日の午後 6 時までなら「注文 › 編集」から変更できます <b class="ap2-cite">[A1]</b>。</span> ' +
        '<span id="ap2-sa-s1">ご注文は明日出荷されるため、本日午後 6 時までに更新してください <b class="ap2-cite">[A2]</b>。</span></p>' +
        '<div class="ap2-gr" id="ap2-sa-gr">根拠チェック：–</div>', { w: 210, cls: 'card green hidden' }) +
      I('ap2-sa-dc', 30, 252, '<div class="hd">判定</div>' +
        '<div class="ap2-eq" id="ap2-sa-eq">信頼度 = min(意図 ' + f2(SA_T.p) + '、最上位の記事 ' + f2(SA_KB[SA_ORD[0]].s) + ') = <b>' + f2(SA_CONF) + '</b></div>' +
        '<div class="ap2-gauge"><span class="ap2-bar ap2-gmark"><i id="ap2-sa-gb"></i></span><b class="ap2-route" id="ap2-sa-rt">–</b></div>' +
        '<div class="ap2-gl">自動送信の条件：信頼度 ≥ ' + f2(SA_AUTO) + ' かつ緊急度が「高」でないこと</div>', { w: 740, cls: 'card purple hidden' }) +
      I('ap2-sa-th', 30, 20, '<span>#</span><span>意図</span><span>緊急度</span><span>信頼度</span><span>振り分け</span><span>結果</span>', { w: 740, h: 22, cls: 'ap2-tr ap2-thd hidden' }) +
      SA_B.map(function (b, k) {
        return I('ap2-sa-b' + k, 30, SA_TBL_Y(k), '<span>T' + (k + 1) + '</span><span>' + b.i + '</span><span>' + SA_URG[b.u] + '</span><span>' + f2(b.c) + '</span>' +
          '<span id="ap2-sa-b' + k + 'r">…</span><span id="ap2-sa-b' + k + 'o">…</span>', { w: 740, h: 22, cls: 'ap2-tr gray hidden' });
      }).join('') +
      prow('ap2-sa-m0', 262, 'ディフレクション率（担当者なしで解決）', 'green') +
      prow('ap2-sa-m1', 298, '解決までの時間の中央値 · 導入前', 'red') +
      prow('ap2-sa-m2', 334, '解決までの時間の中央値 · 現在', 'green') +
      moral('ap2-sa-moral', 398, '確信の持てるものは自動化し、残りは振り分け、両方を測定する'),
    steps: [
      { line: 4, say: '顧客が <b>HomeNest</b> のサポートに問い合わせます。アシスタント導入前は、すべてのチケットが 1 つのキューで担当者を待っていました。', run: function (a) {
        a.show('ap2-sa-tk');
      }, wait: 2600 },
      { line: 5, say: 'ステップ 1、<b>分類</b>：モデルは意図を <b>' + SA_T.intent + '</b> とラベル付けします。信頼度は ' + f2(SA_T.p) + '。', run: function (a) {
        a.show('ap2-sa-in');
        a.send('ap2-sa-tk', 'ap2-sa-in', '意図は？');
      }, wait: 2600 },
      { line: 6, say: '「明日出荷されます」という一文で、緊急度は <b>' + SA_T.urgency + '</b> になります。緊急度の高いチケットは必ず人に回ります。', run: function (a) {
        a.show('ap2-sa-ur');
      }, wait: 2600 },
      { line: 7, say: 'ステップ 2、<b>検索</b>：ヘルプセンターを検索します。上位 2 件の記事のスコアは <b>' + f2(SA_KB[SA_ORD[0]].s) + '</b> と <b>' + f2(SA_KB[SA_ORD[1]].s) + '</b>。', run: function (a) {
        a.show('ap2-sa-kb');
        SA_KB.forEach(function (d, k) { a.css('ap2-sa-k' + k + 'b', 'width', pct(d.s)); a.set('ap2-sa-k' + k + 'v', f2(d.s)); });
        a.later(500, function () {
          SA_ORD.forEach(function (i, r) { if (r < SA_K) { a.add('ap2-sa-k' + i, 'ap2-pick'); } else a.add('ap2-sa-k' + i, 'dim'); });
        });
      }, wait: 3000 },
      { line: [8, 9], say: 'ステップ 3、<b>下書き</b>：モデルはその 2 件の記事<b>だけ</b>を使って返信を書き、出典を示します。', run: function (a) {
        a.show('ap2-sa-dr');
        if (!a.instant) SA_ORD.slice(0, SA_K).forEach(function (i) { a.send('ap2-sa-k' + i, 'ap2-sa-dr', 'A' + (i + 1)); });
      }, wait: 3000 },
      { line: [10, 11, 12], say: '<b>根拠チェック</b>：すべての文が記事を引用しているので、作り話はありません。引用のない文があれば、信頼度は 0 に下がります。', run: function (a) {
        a.add('ap2-sa-s0 ap2-sa-s1', 'ap2-ok');
        a.set('ap2-sa-gr', '根拠チェック：<b>2 / 2</b> 文が引用済み ✓');
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: 'ステップ 4、<b>判断</b>：信頼度 = min(' + f2(SA_T.p) + ', ' + f2(SA_KB[SA_ORD[0]].s) + ') = <b>' + f2(SA_CONF) + '</b>。基準 ' + f2(SA_AUTO) +
        ' を超え、緊急度も高くないため → <b>自動送信</b>。', run: function (a) {
        a.show('ap2-sa-dc');
        a.css('ap2-sa-gb', 'width', pct(SA_CONF));
        a.later(600, function () { a.set('ap2-sa-rt', '自動送信 ✓'); a.add('ap2-sa-dr', 'glow'); });
      }, wait: 3200 },
      { line: [13, 14, 17, 18], say: '同じルールをその日の <b>' + SA_B.length + ' 件のチケット</b>に適用します： ' + SA_NAUTO + ' 件は自動送信、 ' + (SA_B.length - SA_NAUTO) +
        ' 件は下書き付きで担当者に回ります（信頼度が低いか緊急）。', run: function (a) {
        a.rm('ap2-sa-dr', 'glow');
        a.hide('ap2-sa-tk ap2-sa-in ap2-sa-ur ap2-sa-kb ap2-sa-dr ap2-sa-dc');
        a.show('ap2-sa-th');
        SA_B.forEach(function (b, k) {
          a.later(120 * k, function () {
            a.show('ap2-sa-b' + k);
            var auto = saAuto(b);
            tone(a, 'ap2-sa-b' + k, auto ? 'green' : 'amber');
            a.text('ap2-sa-b' + k + 'r', auto ? 'auto-send' : (b.u === 2 ? '担当者 · 緊急' : '担当者 · 低信頼度'));
          });
        });
      }, wait: 3400 },
      { line: [20, 21, 22, 23, 24], say: '測定します。T8 は再オープンされたのでカウントしません：ディフレクション率 = <b>' + SA_SOLVED + ' / ' + SA_B.length + ' = ' + Math.round(SA_DEFL * 100) +
        '%</b>。解決までの時間の中央値：<b>' + SA_BEFORE_H + ' h → ' + SA_MED + ' 分</b>。', run: function (a) {
        SA_B.forEach(function (b, k) {
          a.text('ap2-sa-b' + k + 'o', (b.re ? '再オープン · ' : '') + (b.m < 60 ? b.m + ' 分' : f1(b.m / 60) + ' h'));
          if (b.re) tone(a, 'ap2-sa-b' + k, 'red');
        });
        a.show('ap2-sa-m0 ap2-sa-m1 ap2-sa-m2');
        a.css('ap2-sa-m0b', 'width', pct(SA_DEFL)); a.set('ap2-sa-m0v', SA_SOLVED + ' / ' + SA_B.length + ' · ' + Math.round(SA_DEFL * 100) + '%');
        a.css('ap2-sa-m1b', 'width', '100%'); a.set('ap2-sa-m1v', SA_BEFORE_H + ' h');
        a.css('ap2-sa-m2b', 'width', pct(SA_MED / (SA_BEFORE_H * 60))); a.set('ap2-sa-m2v', SA_MED + ' 分');
      }, wait: 3800 },
      { line: 14, say: '1 つのしきい値が、モデルをビジネス上の判断に変えます。ディフレクション率と再オープン率を一緒に追跡し、調整しましょう。', run: function (a) {
        a.show('ap2-sa-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'demand-forecasting': {
      facts: [
        ['MAPE', '<code>mean(|actual − forecast| ÷ actual) × 100</code>：実際の売上に対する平均誤差の割合（%）'],
        ['まずベースライン', '移動平均と季節ナイーブは作るコストがかかりません。モデルは、取り分けた週でそれらを上回る場合にのみ価値があります'],
        ['トレンド + 季節性', '加法分解：<code>forecast = level + slope × week + offset[week % season]</code>'],
        ['安全在庫', '予測誤差の <code>z × σ</code>。z = 1.65 で約 95% の週を、z = 2.33 で約 99% をカバーします']
      ],
      pitfalls: [
        'モデルの当てはめに使った週でテストすること：誤差は小さく見えますが意味がありません。常に直近の週を取り分けます。',
        '売上がゼロに近い週があるのに MAPE を使うこと：ごく小さな数で割ると誤差が爆発します。代わりに MAE や加重 MAPE を使います。',
        '需要ではなく売上を予測すること：在庫切れの週は売上が頭打ちになるため、履歴は実際の需要を過小評価します。'
      ],
      uses: [
        '小売・食料品の補充：毎週、各店舗に各商品をどれだけ発注するか。',
        '予測量に基づく、コールセンター、病院、倉庫のシフト作成。',
        'エネルギーやクラウドのキャパシティ計画。不足は高くつき、余剰は無駄な出費になります。'
      ],
      interview: [
        { q: '季節ナイーブのベースラインと比較するのはなぜですか？', a: 'コストがかからず、需要に季節性がある場合は強力なことが多いからです。複雑なモデルが取り分けたデータで「前のサイクルの同じ週」に勝てないなら、価値を生んでおらず、運用も難しくなるだけです。' },
        { q: '安全在庫の水準はどう決めますか？', a: '欠品のビジネスコストと在庫保有コストを比べて目標サービスレベルを選び、対応する z 値を取り、リードタイム中の予測誤差の標準偏差（σ × √リードタイム週数）を掛けます。' },
        { q: '予測モデルはどう検証しますか？', a: '時間ベースの分割か、ローリングオリジンのバックテストを使います。過去で当てはめ、次の数週を予測し、前に進めて繰り返します。時系列は決してシャッフルしません。未来の情報が学習に漏れるからです。' }
      ]
    },

    'document-ai': {
      facts: [
        ['パイプライン', '画像 → OCR（単語 + ボックス）→ フィールド抽出 → 検証ルール → 人によるレビュー → 構造化レコード'],
        ['信頼度のしきい値', 'これを下回るフィールドは人に回ります。上げればミスが減り、下げれば自動化が進みます'],
        ['ストレートスルー率', '人の手を介さずに保存されたドキュメントの割合。主要な価値指標'],
        ['フィールド間ルール', '合計、税率、日付、既知の取引先 ID により、確信度の高いモデルでも犯す誤りを捕捉できます']
      ],
      pitfalls: [
        '信頼度だけを信じること：モデルは確信を持って間違えることがあるので、フィールド同士を照合するルールを必ず追加します。',
        '金額を浮動小数点で比較すること：金額はセント単位（整数）で保持し、0.1 + 0.2 のような丸め誤差でルールが失敗しないようにします。',
        '修正結果をフィードバックしないこと：レビュー担当者の修正は、抽出器を改善するための無料のラベル付きデータです。'
      ],
      uses: [
        '買掛金処理：請求書、領収書、発注書。',
        '保険金請求、ローン申込、本人確認書類（KYC）。',
        '船荷証券や税関書類などの物流書類。'
      ],
      interview: [
        { q: '信頼度のしきい値はどう選びますか？', a: 'ラベル付きサンプルで、精度と自動化率の関係をプロットします。自動で受け入れたフィールドの誤り率がビジネス上の許容範囲に収まるしきい値を選び、本番環境で監視します。' },
        { q: 'モデルがすでに信頼度スコアを出しているのに、検証が必要なのはなぜですか？', a: '信頼度は 1 つのフィールドに対するモデルの確信度を表すもので、ドキュメントが整合しているかどうかではありません。小計 + 税 = 合計 のようなルールは、読み取りミスに加え、元のドキュメント上の誤った数字も捕捉します。' },
        { q: 'ビジネス価値を示すには何を測定しますか？', a: 'ストレートスルー率、ドキュメントあたりの人の作業時間（分）、レビュー後のフィールド単位の精度、ドキュメントあたりのコスト、到着から計上までの処理時間です。' }
      ]
    },

    'support-assistant': {
      facts: [
        ['フロー', '分類（意図 + 緊急度）→ ヘルプ記事の検索 → 根拠に基づく返信の下書き → 自動送信または担当者によるレビュー'],
        ['グラウンディング（根拠付け）', '検索した記事だけを根拠に回答し、出典を示すことで、すべての主張を検証できるようにします'],
        ['ディフレクション率', '担当者なしで解決し、再オープンされなかったチケット ÷ 全チケット'],
        ['振り分けルール', '信頼度のしきい値を超えた場合のみ自動送信し、緊急または機微なケースでは決して自動送信しません']
      ],
      pitfalls: [
        '顧客が再オープンしたり再度問い合わせたりした場合でも、自動送信した返信を解決済みとして数えること：顧客は怒っているのに、ディフレクション率は良く見えてしまいます。',
        '検索なしでモデルに回答させること：もっともらしい規約、価格、日付を作り出してしまいます。',
        'すべての意図に 1 つの共通しきい値を使うこと：返金や請求には、パスワードのリセットより厳しい基準が必要です。'
      ],
      uses: [
        'EC や配送のサポート：注文変更、追跡、返品。',
        'SaaS のヘルプデスク：アカウントへのアクセス、請求に関する質問、使い方の回答。',
        '規程文書をもとに回答する社内 IT・人事のサービスデスク。'
      ],
      interview: [
        { q: '返信を自動送信するかどうかは、どう決めますか？', a: '意図の信頼度、検索スコア、根拠チェックなどのシグナルを 1 つの信頼度に統合し、過去のチケットで調整したしきい値を適用して、緊急度や機微な意図については厳格なルールを追加します。' },
        { q: 'ディフレクション率とは何で、どう誤解を招きますか？', a: '担当者なしで解決したチケットの割合です。再オープンされたチケットや顧客があきらめたチケットまで数えると誤解を招きます。再オープン率や顧客満足度と組み合わせて見ます。' },
        { q: 'これを安全に展開するにはどうしますか？', a: 'まず、担当者がすべての返信を確認する下書き専用モードで始め、下書きが修正なしで送信される頻度を測定し、最も安全な意図から自動送信を有効にして、段階的に対象範囲を広げます。' }
      ]
    }
  });
})();
