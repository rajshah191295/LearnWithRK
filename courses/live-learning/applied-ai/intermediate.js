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
  var DF_NAMES = ['moving average', 'seasonal naive', 'trend + season'];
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
    level: 'mid', id: 'demand-forecasting', title: 'Demand Forecasting', pillar: 'Forecasting', file: 'forecast.py',
    tag: 'Turn weekly sales into a <b>forecast</b>, check its <b>error</b>, then turn it into an <b>order</b> with safety stock.',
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
      I('ap2-df-ch', 30, 24, '<span class="region-l">weekly sales · oat milk cartons</span>', { w: 520, h: 276, cls: 'region hidden' }) +
      [200, 250, 300].map(function (v, k) { return I('ap2-df-gl' + k, 30, DF_YP(v) - 8, String(v), { w: 22, cls: 'ap2-axl hidden' }); }).join('') +
      [[0, 'wk 1'], [DF_TRAIN, 'wk 13'], [DF_Y.length, 'wk 17']].map(function (w, k) {
        return I('ap2-df-wl' + k, DF_X(w[0]) - 20, 282, w[1], { w: 40, cls: 'ap2-axl ap2-c hidden' });
      }).join('') +
      I('ap2-df-ztl', DF_X(DF_TRAIN) - 12, 260, 'test (hidden)', { w: 96, cls: 'ap2-zl amber hidden' }) +
      I('ap2-df-zfl', DF_X(DF_Y.length) - 12, 260, 'next 4 weeks', { w: 96, cls: 'ap2-zl green hidden' }) +
      I('ap2-df-band', DF_X(DF_Y.length) - 7, DF_YP(DF_NEXT[0] + DF_SS), '', { w: 14, h: DF_YP(DF_NEXT[0]) - DF_YP(DF_NEXT[0] + DF_SS), cls: 'ap2-band amber hidden' }) +
      DF_Y.map(function (v, t) { return I('ap2-df-d' + t, DF_X(t) - 4, DF_YP(v) - 4, '', { w: 8, h: 8, cls: 'ap2-dot blue hidden' }); }).join('') +
      DF_NEXT.map(function (v, k) { return I('ap2-df-n' + k, DF_X(DF_FUT_T[k]) - 5, DF_YP(v) - 5, '', { w: 10, h: 10, cls: 'ap2-dot ap2-hollow green hidden' }); }).join('') +
      I('ap2-df-tl', 190, 258, 'trend +' + f1(DF_M.b) + ' / week', { cls: 'ap2-zl purple hidden' }) +
      I('ap2-df-mc', 570, 36, '<div class="hd">test error · MAPE</div>' +
        DF_NAMES.map(function (nm, k) {
          return '<div class="ap2-mr ' + DF_TN[k] + ' hidden" id="ap2-df-m' + k + '"><span class="ap2-ml">' + nm + '</span>' +
            '<span class="ap2-bar"><i id="ap2-df-m' + k + 'b"></i></span><b class="ap2-mv" id="ap2-df-m' + k + 'v">–</b></div>';
        }).join(''), { w: 210, cls: 'card blue hidden' }) +
      I('ap2-df-oc', 570, 162, '<div class="hd">order for week 17</div>' +
        '<div class="ap2-of"><i>forecast</i><b id="ap2-df-o0">–</b></div>' +
        '<div class="ap2-of"><i>+ safety stock</i><b id="ap2-df-o1">–</b></div>' +
        '<div class="ap2-of"><i>− on hand</i><b id="ap2-df-o2">–</b></div>' +
        '<div class="ap2-of ap2-tot"><i>= order</i><b id="ap2-df-o3">–</b></div>', { w: 210, cls: 'card purple hidden' }) +
      prow('ap2-df-v0', 322, 'old rule: reorder last week’s sales', 'red') +
      prow('ap2-df-v1', 356, 'forecast + safety stock', 'green') +
      moral('ap2-df-moral', 398, 'Forecast, measure the error, then plan for it'),
    steps: [
      { line: [1, 2, 3], say: '<b>FreshCo</b> sells oat milk. Here are <b>16 weeks</b> of sales: a slow climb, plus a spike every 4th week (payday).', run: function (a) {
        a.show('ap2-df-ch ap2-df-gl0 ap2-df-gl1 ap2-df-gl2 ap2-df-wl0 ap2-df-wl1');
        a.draw('ap2-df-g0 ap2-df-g1 ap2-df-g2');
        a.later(300, function () { a.draw('ap2-df-act'); a.show(dfDots); });
      }, wait: 2600 },
      { line: 4, say: 'Hide the last <b>' + DF_H + ' weeks</b> from every method. They are the test: forecast them, then compare with what really sold.', run: function (a) {
        a.show('ap2-df-zt ap2-df-ztl');
        tone(a, dfDots.slice(DF_TRAIN), 'amber');
      }, wait: 2600 },
      { line: [5, 7], say: 'Baseline 1, <b>moving average</b>: every test week = mean of the last 4 = ' + f1(DF_MAV) +
        '. It is flat, so it misses the trend and the spike. Error (MAPE) <b>' + f1(DF_MAPE[0]) + '%</b>.', run: function (a) {
        a.show('ap2-df-mc');
        a.draw('ap2-df-p0');
        a.later(500, function () { dfRow(a, 0); });
      }, wait: 3200 },
      { line: 8, say: 'Baseline 2, <b>seasonal naive</b>: copy the same week of the last cycle. It catches the spike but not the growth: <b>' +
        f1(DF_MAPE[1]) + '%</b>.', run: function (a) {
        a.draw('ap2-df-p1');
        a.later(500, function () { dfRow(a, 1); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15, 16, 18], say: 'Fitted model: a <b>trend line</b> (+' + f1(DF_M.b) + ' cartons a week) plus the average extra for each week of the cycle (+' +
        Math.round(DF_M.s[0]) + ' on payday week). Error <b>' + f1(DF_MAPE[2]) + '%</b>.', run: function (a) {
        a.draw('ap2-df-tr'); a.show('ap2-df-tl');
        a.later(500, function () { a.draw('ap2-df-p2'); dfRow(a, 2); });
      }, wait: 3400 },
      { line: [18, 19, 20], say: 'Lowest error wins. Refit it on <b>all 16 weeks</b> and forecast the next 4: <b>' + DF_NEXT.map(Math.round).join(', ') + '</b> cartons.', run: function (a) {
        a.add('ap2-df-m2', 'glow');
        a.add('ap2-df-m0 ap2-df-m1 ap2-df-p0 ap2-df-p1 ap2-df-tr ap2-df-tl', 'dim');
        a.show('ap2-df-zf ap2-df-zfl ap2-df-wl2');
        a.later(400, function () { a.draw('ap2-df-fut'); a.show(dfFut); });
      }, wait: 3000 },
      { line: [21, 22], say: 'Forecasts are never exact. On the test weeks the error spread was <b>σ = ' + f1(DF_SIG) + '</b>. Safety stock = ' + DF_Z +
        ' × σ = <b>' + f1(DF_SS) + '</b> cartons covers about 95% of weeks.', run: function (a) {
        a.rm('ap2-df-m2', 'glow');
        a.show('ap2-df-oc ap2-df-band');
        a.add('ap2-df-n0', 'glow');
        a.set('ap2-df-o0', f1(DF_NEXT[0]));
        a.later(400, function () { a.set('ap2-df-o1', '+' + f1(DF_SS)); });
      }, wait: 3400 },
      { line: [23, 24], say: '<b>Decision</b>: order = forecast + safety − on hand = ' + f1(DF_NEXT[0]) + ' + ' + f1(DF_SS) + ' − ' + DF_ON_HAND +
        ' → <b>' + DF_ORDER + ' cartons</b>.', run: function (a) {
        a.set('ap2-df-o2', '−' + DF_ON_HAND);
        a.later(400, function () { a.set('ap2-df-o3', String(DF_ORDER)); a.add('ap2-df-oc', 'glow'); });
      }, wait: 3000 },
      { line: [18, 21, 22], say: 'Does it pay? Replay the 4 test weeks. Old rule: <b>' + DF_OUT[0].short + '</b> cartons short, <b>' + DF_OUT[0].left +
        '</b> left over. Forecast + safety: <b>' + DF_OUT[1].short + '</b> short, <b>' + DF_OUT[1].left + '</b> left over.', run: function (a) {
        a.rm('ap2-df-oc ap2-df-n0', 'glow');
        a.show('ap2-df-v0 ap2-df-v1');
        var worst = DF_OUT[0].short + DF_OUT[0].left;
        DF_OUT.forEach(function (o, k) {
          a.css('ap2-df-v' + k + 'b', 'width', pct((o.short + o.left) / worst));
          a.set('ap2-df-v' + k + 'v', o.short + ' short · ' + o.left + ' left over');
        });
      }, wait: 3600 },
      { line: 24, say: 'Fewer empty shelves <b>and</b> less spoiled milk: that is the value to report, not just the error.', run: function (a) {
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
    { ok: DA_SUB === sum(DA_LINES.map(function (l) { return l.q * l.p; })), n: 'lines add up to subtotal',
      d: DA_LINES.map(function (l) { return l.q * l.p; }).join(' + ') + ' = ' + money(DA_SUB) },
    { ok: DA_SUB + DA_TAX === DA_MISREAD, n: 'subtotal + tax = total', d: money(DA_SUB + DA_TAX) + ' ≠ ' + money(DA_MISREAD) },
    { ok: DA_TAX === Math.round(DA_SUB * 10) / 100, n: 'tax = 10% of subtotal', d: money(DA_TAX) }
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
    level: 'mid', id: 'document-ai', title: 'Document AI', pillar: 'Automation', file: 'invoices.py',
    tag: 'Read an invoice image into <b>fields with confidence</b>, check them with <b>rules</b>, and send only the doubtful ones to a person.',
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
      I('ap2-da-img', 30, 302, 'scan.png · just pixels', { w: 230, cls: 'label ap2-c hidden' }) +
      DA_F.map(function (f, i) {
        return I('ap2-da-f' + i, 280, 20 + i * 40, '<div class="ap2-ft"><b class="ap2-fk">' + f.k + '</b><span class="ap2-fv" id="ap2-da-f' + i + 'v">–</span></div>' +
          '<div class="ap2-fs"><span class="ap2-bar ap2-thr"><i id="ap2-da-f' + i + 'b"></i></span><b class="ap2-fc" id="ap2-da-f' + i + 'c">–</b></div>',
          { w: 250, h: 36, cls: 'ap2-frow blue hidden' });
      }).join('') +
      I('ap2-da-thl', 280, 302, 'bar mark = ' + f2(DA_THR) + ' confidence', { w: 250, cls: 'label ap2-c hidden' }) +
      I('ap2-da-vc', 550, 36, '<div class="hd">validation rules</div>' +
        DA_RULES.map(function (r, k) {
          return '<div class="ap2-rule hidden" id="ap2-da-r' + k + '"><b id="ap2-da-r' + k + 's">·</b><span><span class="ap2-rn">R' + (k + 1) + ' ' + r.n + '</span>' +
            '<span class="ap2-rd">' + r.d + '</span></span></div>';
        }).join(''), { w: 230, cls: 'card purple hidden' }) +
      I('ap2-da-rq', 550, 212, '<div class="hd">human review queue</div>' +
        '<div class="ap2-rq">total · conf ' + f2(DA_F[DA_TOT].c) + ' · fails R2</div>' +
        '<div class="ap2-crop">TOTAL 1,2<i class="ap2-smudge">7</i>0.50</div>' +
        '<div class="field"><i>reviewer types</i><b id="ap2-da-fix">…</b></div>', { w: 230, cls: 'card amber hidden' }) +
      I('ap2-da-db', 550, 36, '<div class="hd">saved record</div><div class="ap2-json">' +
        DA_JSON.map(function (j) { return '<div><i>"' + j[0] + '"</i>: ' + j[1] + '</div>'; }).join('') + '</div>', { w: 230, cls: 'card green hidden' }) +
      prow('ap2-da-v0', 316, 'by hand: ' + DA_N.toLocaleString('en-US') + ' × ' + DA_MAN + ' min', 'red') +
      prow('ap2-da-v1', 352, 'Document AI: ' + Math.round(DA_N * (1 - DA_STP)) + ' checks × ' + DA_CHK + ' min', 'green') +
      moral('ap2-da-moral', 398, 'Machines read every field; people check only the doubtful ones'),
    steps: [
      { line: 15, say: 'An invoice from <b>Maple Office Co.</b> arrives as a scanned image. To the computer it is only <b>pixels</b>: no vendor, no total yet.', run: function (a) {
        a.show('ap2-da-inv ap2-da-img');
      }, wait: 2600 },
      { line: [1, 16], say: '<b>OCR</b> finds every word, where it sits, and how sure it is. A coffee stain makes one digit of the total hard to read.', run: function (a) {
        a.show('ap2-da-scan');
        a.move('ap2-da-scan', 30, 292);
        a.later(900, function () { a.add(daWords, 'ap2-ocr'); a.hide('ap2-da-scan'); a.text('ap2-da-img', 'OCR · words + boxes + confidence'); });
      }, wait: 3000 },
      { line: [2, 17, 18], say: 'A model maps the words to <b>fields</b>: vendor, invoice number, date, line items, subtotal, tax and total.', run: function (a) {
        a.show(daRows);
        DA_F.forEach(function (f, i) {
          a.later(120 * i, function () { a.send('ap2-da-w' + f.w, 'ap2-da-f' + i, f.k); a.set('ap2-da-f' + i + 'v', f.v); });
        });
      }, wait: 3000 },
      { line: [0, 17], say: 'Each field comes with a <b>confidence</b>. Six clear the ' + f2(DA_THR) + ' mark. The total is only <b>' + f2(DA_F[DA_TOT].c) +
        '</b>: the stained 7 was read as a 1.', run: function (a) {
        a.show('ap2-da-thl');
        DA_F.forEach(function (f, i) { daConf(a, i, f.c); });
        tone(a, 'ap2-da-f' + DA_TOT, 'red');
        a.add('ap2-da-w8', 'ap2-hot');
      }, wait: 3200 },
      { line: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 19], say: '<b>Business rules</b> double-check the numbers. The lines add up ✓ and the tax is right ✓. But ' + money(DA_SUB) + ' + ' +
        money(DA_TAX) + ' = <b>' + money(DA_TOTAL) + '</b>, not ' + money(DA_MISREAD) + ' ✗.', run: function (a) {
        a.show('ap2-da-vc');
        DA_RULES.forEach(function (r, k) { a.later(350 * k, function () { daRule(a, k, r.ok); }); });
      }, wait: 3600 },
      { line: [0, 20, 21], say: 'Route by confidence and rules: <b>' + (DA_F.length - DA_REVIEW.length) + ' fields</b> are accepted on their own. Only the <b>total</b> goes to a person.', run: function (a) {
        DA_F.forEach(function (f, i) { tone(a, 'ap2-da-f' + i, DA_REVIEW.indexOf(i) === -1 ? 'green' : 'amber'); });
        a.add('ap2-da-f' + DA_TOT, 'glow');
        a.show('ap2-da-rq');
        a.send('ap2-da-f' + DA_TOT, 'ap2-da-rq', 'total');
      }, wait: 3000 },
      { line: [22, 23], say: 'The reviewer sees just that crop and types <b>' + money(DA_TOTAL) + '</b>. Confidence becomes 1.00 and every rule now passes.', run: function (a) {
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
      { line: 24, say: 'The clean <b>structured record</b> is saved to the accounting system, with a note of which field a person checked.', run: function (a) {
        a.hide('ap2-da-vc ap2-da-rq');
        a.show('ap2-da-db');
        a.send('ap2-da-f3', 'ap2-da-db', 'save', 'ok');
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: 'The value: of <b>' + DA_N.toLocaleString('en-US') + '</b> invoices a month, ' + Math.round(DA_STP * 100) +
        '% need no person at all. Hand work drops from <b>' + DA_H0 + ' h</b> to <b>' + DA_H1 + ' h</b>.', run: function (a) {
        a.hide('ap2-da-img ap2-da-thl');
        a.show('ap2-da-v0 ap2-da-v1');
        a.css('ap2-da-v0b', 'width', '100%'); a.set('ap2-da-v0v', DA_H0 + ' h / month');
        a.css('ap2-da-v1b', 'width', pct(DA_H1 / DA_H0)); a.set('ap2-da-v1v', DA_H1 + ' h / month');
      }, wait: 3400 },
      { line: [20, 21], say: 'Trust the confident fields, check the doubtful ones, and let rules catch what confidence misses.', run: function (a) {
        a.show('ap2-da-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Customer support assistant ======================= */
  /* HomeNest (online homeware store). One ticket in detail, then the same rules on 8 tickets. */
  var SA_AUTO = 0.85;
  var SA_T = { intent: 'change_address', p: 0.96, urgency: 'medium' };
  var SA_KB = [
    { t: 'Change a delivery address', s: 0.92 },
    { t: 'Order change cut-off times', s: 0.81 },
    { t: 'Track your parcel', s: 0.55 },
    { t: 'Refunds and returns', s: 0.31 }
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
    level: 'mid', id: 'support-assistant', title: 'Customer Support Assistant', pillar: 'Support', file: 'support.py',
    tag: 'Classify a ticket, <b>retrieve</b> help articles, draft a <b>grounded</b> reply, then auto-send or hand to an agent by <b>confidence</b>.',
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
      I('ap2-sa-tk', 30, 20, '<div class="hd">ticket #4417 · HomeNest</div><p class="ap2-msg">Hi, I moved last week. How can I change the delivery address for order #58213? It ships tomorrow.</p>',
        { w: 300, cls: 'card blue hidden' }) +
      I('ap2-sa-in', 30, 150, 'intent <b>' + SA_T.intent + '</b> · ' + f2(SA_T.p), { cls: 'chip purple hidden' }) +
      I('ap2-sa-ur', 30, 186, 'urgency <b>' + SA_T.urgency + '</b>', { cls: 'chip amber hidden' }) +
      I('ap2-sa-kb', 350, 20, '<div class="hd">help center</div>' +
        SA_KB.map(function (d, k) {
          return '<div class="ap2-kr" id="ap2-sa-k' + k + '"><div class="ap2-kt"><b>A' + (k + 1) + '</b> ' + d.t + '</div>' +
            '<div class="ap2-ks"><span class="ap2-bar"><i id="ap2-sa-k' + k + 'b"></i></span><b class="ap2-kv" id="ap2-sa-k' + k + 'v">–</b></div></div>';
        }).join(''), { w: 200, cls: 'card gray hidden' }) +
      I('ap2-sa-dr', 570, 36, '<div class="hd">draft reply</div><p class="ap2-msg">' +
        '<span id="ap2-sa-s0">Hi! You can change the address in Orders › Edit until 6 pm the day before shipping <b class="ap2-cite">[A1]</b>.</span> ' +
        '<span id="ap2-sa-s1">Your order ships tomorrow, so please update it before 6 pm today <b class="ap2-cite">[A2]</b>.</span></p>' +
        '<div class="ap2-gr" id="ap2-sa-gr">grounding: –</div>', { w: 210, cls: 'card green hidden' }) +
      I('ap2-sa-dc', 30, 252, '<div class="hd">decision</div>' +
        '<div class="ap2-eq" id="ap2-sa-eq">conf = min(intent ' + f2(SA_T.p) + ', top article ' + f2(SA_KB[SA_ORD[0]].s) + ') = <b>' + f2(SA_CONF) + '</b></div>' +
        '<div class="ap2-gauge"><span class="ap2-bar ap2-gmark"><i id="ap2-sa-gb"></i></span><b class="ap2-route" id="ap2-sa-rt">–</b></div>' +
        '<div class="ap2-gl">auto-send needs conf ≥ ' + f2(SA_AUTO) + ' and urgency not high</div>', { w: 740, cls: 'card purple hidden' }) +
      I('ap2-sa-th', 30, 20, '<span>#</span><span>intent</span><span>urgency</span><span>conf</span><span>route</span><span>result</span>', { w: 740, h: 22, cls: 'ap2-tr ap2-thd hidden' }) +
      SA_B.map(function (b, k) {
        return I('ap2-sa-b' + k, 30, SA_TBL_Y(k), '<span>T' + (k + 1) + '</span><span>' + b.i + '</span><span>' + SA_URG[b.u] + '</span><span>' + f2(b.c) + '</span>' +
          '<span id="ap2-sa-b' + k + 'r">…</span><span id="ap2-sa-b' + k + 'o">…</span>', { w: 740, h: 22, cls: 'ap2-tr gray hidden' });
      }).join('') +
      prow('ap2-sa-m0', 262, 'deflection (solved, no agent)', 'green') +
      prow('ap2-sa-m1', 298, 'median time to resolve · before', 'red') +
      prow('ap2-sa-m2', 334, 'median time to resolve · now', 'green') +
      moral('ap2-sa-moral', 398, 'Automate the confident, route the rest, and measure both'),
    steps: [
      { line: 4, say: 'A customer writes to <b>HomeNest</b> support. Before the assistant, every ticket waited in one queue for an agent.', run: function (a) {
        a.show('ap2-sa-tk');
      }, wait: 2600 },
      { line: 5, say: 'Step 1, <b>classify</b>: the model labels the intent <b>' + SA_T.intent + '</b> with confidence ' + f2(SA_T.p) + '.', run: function (a) {
        a.show('ap2-sa-in');
        a.send('ap2-sa-tk', 'ap2-sa-in', 'intent?');
      }, wait: 2600 },
      { line: 6, say: '“It ships tomorrow” makes the urgency <b>' + SA_T.urgency + '</b>. High-urgency tickets always go to a person.', run: function (a) {
        a.show('ap2-sa-ur');
      }, wait: 2600 },
      { line: 7, say: 'Step 2, <b>retrieve</b>: search the help center. The two best articles score <b>' + f2(SA_KB[SA_ORD[0]].s) + '</b> and <b>' + f2(SA_KB[SA_ORD[1]].s) + '</b>.', run: function (a) {
        a.show('ap2-sa-kb');
        SA_KB.forEach(function (d, k) { a.css('ap2-sa-k' + k + 'b', 'width', pct(d.s)); a.set('ap2-sa-k' + k + 'v', f2(d.s)); });
        a.later(500, function () {
          SA_ORD.forEach(function (i, r) { if (r < SA_K) { a.add('ap2-sa-k' + i, 'ap2-pick'); } else a.add('ap2-sa-k' + i, 'dim'); });
        });
      }, wait: 3000 },
      { line: [8, 9], say: 'Step 3, <b>draft</b>: the model writes a reply using <b>only</b> those two articles, and cites them.', run: function (a) {
        a.show('ap2-sa-dr');
        if (!a.instant) SA_ORD.slice(0, SA_K).forEach(function (i) { a.send('ap2-sa-k' + i, 'ap2-sa-dr', 'A' + (i + 1)); });
      }, wait: 3000 },
      { line: [10, 11, 12], say: '<b>Grounding check</b>: every sentence cites an article, so nothing is made up. An uncited sentence would drop confidence to 0.', run: function (a) {
        a.add('ap2-sa-s0 ap2-sa-s1', 'ap2-ok');
        a.set('ap2-sa-gr', 'grounding: <b>2 / 2</b> sentences cited ✓');
      }, wait: 3000 },
      { line: [12, 13, 14, 15, 16], say: 'Step 4, <b>decide</b>: confidence = min(' + f2(SA_T.p) + ', ' + f2(SA_KB[SA_ORD[0]].s) + ') = <b>' + f2(SA_CONF) + '</b>. It clears ' + f2(SA_AUTO) +
        ' and urgency is not high → <b>auto-send</b>.', run: function (a) {
        a.show('ap2-sa-dc');
        a.css('ap2-sa-gb', 'width', pct(SA_CONF));
        a.later(600, function () { a.set('ap2-sa-rt', 'auto-send ✓'); a.add('ap2-sa-dr', 'glow'); });
      }, wait: 3200 },
      { line: [13, 14, 17, 18], say: 'The same rules on the day’s <b>' + SA_B.length + ' tickets</b>: ' + SA_NAUTO + ' are auto-sent; ' + (SA_B.length - SA_NAUTO) +
        ' go to an agent with the draft ready (low confidence or urgent).', run: function (a) {
        a.rm('ap2-sa-dr', 'glow');
        a.hide('ap2-sa-tk ap2-sa-in ap2-sa-ur ap2-sa-kb ap2-sa-dr ap2-sa-dc');
        a.show('ap2-sa-th');
        SA_B.forEach(function (b, k) {
          a.later(120 * k, function () {
            a.show('ap2-sa-b' + k);
            var auto = saAuto(b);
            tone(a, 'ap2-sa-b' + k, auto ? 'green' : 'amber');
            a.text('ap2-sa-b' + k + 'r', auto ? 'auto-send' : (b.u === 2 ? 'agent · urgent' : 'agent · low conf'));
          });
        });
      }, wait: 3400 },
      { line: [20, 21, 22, 23, 24], say: 'Measure it. T8 was reopened, so it does not count: deflection = <b>' + SA_SOLVED + ' / ' + SA_B.length + ' = ' + Math.round(SA_DEFL * 100) +
        '%</b>. Median time to resolve: <b>' + SA_BEFORE_H + ' h → ' + SA_MED + ' min</b>.', run: function (a) {
        SA_B.forEach(function (b, k) {
          a.text('ap2-sa-b' + k + 'o', (b.re ? 'reopened · ' : '') + (b.m < 60 ? b.m + ' min' : f1(b.m / 60) + ' h'));
          if (b.re) tone(a, 'ap2-sa-b' + k, 'red');
        });
        a.show('ap2-sa-m0 ap2-sa-m1 ap2-sa-m2');
        a.css('ap2-sa-m0b', 'width', pct(SA_DEFL)); a.set('ap2-sa-m0v', SA_SOLVED + ' of ' + SA_B.length + ' · ' + Math.round(SA_DEFL * 100) + '%');
        a.css('ap2-sa-m1b', 'width', '100%'); a.set('ap2-sa-m1v', SA_BEFORE_H + ' h');
        a.css('ap2-sa-m2b', 'width', pct(SA_MED / (SA_BEFORE_H * 60))); a.set('ap2-sa-m2v', SA_MED + ' min');
      }, wait: 3800 },
      { line: 14, say: 'One threshold turns the model into a business decision. Track deflection and reopen rate together, and tune it.', run: function (a) {
        a.show('ap2-sa-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'demand-forecasting': {
      facts: [
        ['MAPE', '<code>mean(|actual − forecast| ÷ actual) × 100</code>: the average error as a percentage of real sales'],
        ['Baselines first', 'Moving average and seasonal naive cost nothing to build. A model is only worth it if it beats them on held-out weeks'],
        ['Trend + season', 'Additive decomposition: <code>forecast = level + slope × week + offset[week % season]</code>'],
        ['Safety stock', '<code>z × σ</code> of the forecast error; z = 1.65 covers about 95% of weeks, z = 2.33 about 99%']
      ],
      pitfalls: [
        'Testing on weeks the model was fitted on: the error looks small but means nothing. Always hold out the latest weeks.',
        'Using MAPE when some weeks sell close to zero: dividing by tiny numbers explodes the error. Use MAE or weighted MAPE instead.',
        'Forecasting sales instead of demand: in a week you ran out of stock, sales were capped, so the history understates real demand.'
      ],
      uses: [
        'Retail and grocery replenishment: how much of each product to order for each store every week.',
        'Staff rostering in call centres, hospitals and warehouses from forecast volume.',
        'Energy and cloud capacity planning, where short falls are costly and spare capacity is wasted money.'
      ],
      interview: [
        { q: 'Why compare against a seasonal naive baseline?', a: 'It is free and often strong when demand is seasonal. If a complex model cannot beat “same week last cycle” on held-out data, it is not adding value and is harder to run.' },
        { q: 'How do you choose the safety-stock level?', a: 'Pick a target service level from the business cost of running out versus holding stock, take the matching z-value, and multiply by the standard deviation of forecast error over the lead time (σ × √lead-time weeks).' },
        { q: 'How would you validate a forecasting model?', a: 'Use a time-based split or rolling-origin backtest: fit on the past, forecast the next weeks, move forward and repeat. Never shuffle time series, because that leaks the future into training.' }
      ]
    },

    'document-ai': {
      facts: [
        ['Pipeline', 'Image → OCR (words + boxes) → field extraction → validation rules → human review → structured record'],
        ['Confidence threshold', 'Fields below it go to a person. Raise it for fewer mistakes, lower it for more automation'],
        ['Straight-through rate', 'Share of documents saved with no human touch; the main value metric'],
        ['Cross-field rules', 'Totals, tax rates, dates and known vendor IDs catch errors that a confident model still makes']
      ],
      pitfalls: [
        'Trusting confidence alone: a model can be confidently wrong, so always add rules that check fields against each other.',
        'Comparing money as floats: store amounts in cents (integers) so 0.1 + 0.2 style rounding errors never fail a rule.',
        'Never feeding corrections back: reviewer fixes are free labelled data for improving the extractor.'
      ],
      uses: [
        'Accounts payable: invoices, receipts and purchase orders.',
        'Insurance claims, loan applications and identity documents (KYC).',
        'Logistics paperwork such as bills of lading and customs forms.'
      ],
      interview: [
        { q: 'How do you choose the confidence threshold?', a: 'Plot accuracy against automation rate on a labelled sample. Pick the threshold where the error rate of auto-accepted fields meets the business limit, then monitor it in production.' },
        { q: 'Why validate when the model already gives confidence scores?', a: 'Confidence reflects how sure the model is about one field, not whether the document is consistent. Rules such as subtotal + tax = total catch misreads, and also catch wrong numbers on the original document.' },
        { q: 'What would you measure to show business value?', a: 'Straight-through rate, human minutes per document, field-level accuracy after review, cost per document and processing time from arrival to posting.' }
      ]
    },

    'support-assistant': {
      facts: [
        ['Flow', 'Classify (intent + urgency) → retrieve help articles → draft a grounded reply → auto-send or agent review'],
        ['Grounding', 'Answer only from retrieved articles and cite them, so every claim can be checked'],
        ['Deflection rate', 'Tickets solved with no agent and not reopened ÷ all tickets'],
        ['Routing rule', 'Auto-send only above a confidence threshold, and never for urgent or sensitive cases']
      ],
      pitfalls: [
        'Counting auto-sent replies as solved even when the customer reopens or writes again: deflection looks great while customers are angry.',
        'Letting the model answer without retrieval: it invents policies, prices or dates that sound right.',
        'One global threshold for every intent: refunds and billing deserve a stricter bar than password resets.'
      ],
      uses: [
        'E-commerce and delivery support: order changes, tracking, returns.',
        'SaaS help desks: account access, billing questions, how-to answers.',
        'Internal IT and HR service desks answering from policy documents.'
      ],
      interview: [
        { q: 'How do you decide whether to auto-send a reply?', a: 'Combine signals such as intent confidence, retrieval score and a grounding check into one confidence value, apply a threshold tuned on past tickets, and add hard rules for urgency and sensitive intents.' },
        { q: 'What is deflection rate and how can it mislead?', a: 'The share of tickets solved without an agent. It misleads if you count tickets that were reopened or where the customer gave up; pair it with reopen rate and customer satisfaction.' },
        { q: 'How would you roll this out safely?', a: 'Start in draft-only mode where agents review every reply, measure how often drafts are sent unchanged, then enable auto-send for the safest intents and raise coverage step by step.' }
      ]
    }
  });
})();
