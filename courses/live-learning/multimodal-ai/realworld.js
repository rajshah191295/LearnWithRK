/* Multimodal AI track — real-world case lessons: receipt & invoice extraction, search by photo,
 * evaluating a multimodal feature.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below (with a check that throws if it
 * drifts), and every step sets its end state explicitly, so fast-forward (a.instant) lands on the
 * same picture as live playback. Logic never reads display text: rows carry indexes or short keys.
 * CSS: realworld.css (every class and id prefixed mma-b-); shared bars/rows come from advanced.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f2 = function (v) { return v.toFixed(2); };
  var d2 = function (v) { return v.toFixed(2).replace(/^0\./, '.'); };
  var pc0 = function (v) { return Math.round(v * 100) + '%'; };
  var pc1 = function (v) { var s = (v * 100).toFixed(1); return (/\.0$/.test(s) ? s.slice(0, -2) : s) + '%'; };
  var yen = function (v) { return '¥' + v.toLocaleString('en-US'); };
  var dot = function (a, b) { return sum(a.map(function (v, i) { return v * b[i]; })); };
  var cos = function (a, b) { return dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b)); };

  var S = [];

  /* ======================= 1. Case: receipt & invoice extraction ======================= */
  var RC = 'mma-b-rc-';
  /* OCR words: text, x, y (receipt pixels); k = 'n' name side, 'p' price side, 'h' header */
  var RC_W = [
    ['KISSA MORI', 62, 14], ['2026-11-14 10:42', 52, 34],
    ['Coffee beans', 12, 66], ['*', 112, 66], ['1,200', 186, 66],
    ['Sandwich', 12, 88], ['*', 112, 88], ['480', 186, 88],
    ['(egg)', 24, 106],
    ['Notebook', 12, 130], ['300', 186, 130],
    ['Pen', 12, 152], ['150', 186, 152],
    ['8% tax', 12, 186], ['134', 186, 186],
    ['10% tax', 12, 206], ['45', 186, 206],
    ['TOTAL', 12, 236], ['2,309', 186, 236]
  ];
  var RC_SPLIT = 150, RC_TOL = 8;
  var rcNum = function (t) { return parseInt(t.replace(/,/g, ''), 10); };
  /* rows by y, exactly as the Python code does */
  var RC_ROWS = (function () {
    var out = [], last = -99;
    range(RC_W.length).sort(function (i, j) { return RC_W[i][2] - RC_W[j][2]; }).forEach(function (i) {
      if (RC_W[i][2] - last > RC_TOL) out.push([]);
      out[out.length - 1].push(i); last = RC_W[i][2];
    });
    return out;
  })();
  /* items from rows 2 .. n-3: name words left of the split, a price right of it; a row with no price extends the name above */
  var RC_IT = [];
  RC_ROWS.slice(2, RC_ROWS.length - 3).forEach(function (r, k) {
    var L = r.filter(function (i) { return RC_W[i][1] < RC_SPLIT; });
    var R = r.filter(function (i) { return RC_W[i][1] >= RC_SPLIT; });
    if (R.length) RC_IT.push({ w: L, p: rcNum(RC_W[R[0]][0]), food: L.some(function (i) { return RC_W[i][0] === '*'; }), row: k + 2 });
    else if (RC_IT.length) RC_IT[RC_IT.length - 1].w = RC_IT[RC_IT.length - 1].w.concat(L);
  });
  var RC_FOOD = sum(RC_IT.filter(function (x) { return x.food; }).map(function (x) { return x.p; }));
  var RC_REST = sum(RC_IT.map(function (x) { return x.p; })) - RC_FOOD;
  var RC_T8 = Math.floor(RC_FOOD * 0.08), RC_T10 = Math.floor(RC_REST * 0.10);
  var RC_TOTAL = RC_FOOD + RC_REST + RC_T8 + RC_T10;
  /* v1 = flat text: all name lines in order, all prices in order, zipped */
  var RC_NAMES = [[2, 3], [5, 6], [8], [9], [11]];          /* word indexes per name line */
  var RC_PRICES = [4, 7, 10, 12];
  var RC_GOOD = [[1200], [480], [null], [300], [150]];      /* what each v1 name line should own (null = not an item) */
  /* field accuracy on 20 labelled receipts: [v1 correct, v2 correct] */
  var RC_EV = [['merchant', 19, 19], ['date', 18, 18], ['tax lines', 16, 18], ['total', 18, 19], ['line items', 9, 17]];
  var RC_N = 20;
  if (RC_ROWS.length !== 10 || RC_IT.length !== 4 || RC_FOOD !== 1680 || RC_REST !== 450 || RC_T8 !== 134 || RC_T10 !== 45 ||
    RC_TOTAL !== rcNum(RC_W[18][0]) || RC_T8 !== rcNum(RC_W[14][0]) || RC_T10 !== rcNum(RC_W[16][0]) ||
    RC_IT[1].w.join() !== '5,6,8' || RC_GOOD[2][0] !== null) throw new Error('mm-receipts: data');

  var RC_X = 24, RC_Y = 44;                       /* receipt origin on stage */
  var rcWord = function (i) {
    var w = RC_W[i], right = w[1] >= RC_SPLIT;
    return '<span class="mma-b-w' + (right ? ' mma-b-wr' : '') + '" id="' + RC + 'w' + i + '" style="top:' + w[2] + 'px;' +
      (right ? 'right:14px' : 'left:' + w[1] + 'px') + '">' + w[0] + '</span>';
  };
  var rcBands = ids(RC + 'band', RC_ROWS.length);
  var rcName = function (it) { return it.w.map(function (i) { return RC_W[i][0]; }).join(' '); };
  /* v1 rows: name line k gets price k (if any) */
  var RC_V1 = RC_NAMES.map(function (ws, k) {
    var p = k < RC_PRICES.length ? rcNum(RC_W[RC_PRICES[k]][0]) : null;
    return { n: ws.map(function (i) { return RC_W[i][0]; }).join(' '), p: p, ok: p === RC_GOOD[k][0] };
  });
  var RC_V1BAD = RC_V1.filter(function (r) { return !r.ok; }).length;
  if (RC_V1BAD !== 3) throw new Error('mm-receipts: v1');
  var rcTable = function (rows, pre) {
    return rows.map(function (r, k) {
      return '<div class="mma-b-li" id="' + RC + pre + k + '"><span>' + r.n + '</span><b>' + (r.p === null ? '—' : yen(r.p)) + '</b></div>';
    }).join('');
  };

  S.push({
    level: 'pro', id: 'mm-receipts', title: 'Case: Receipt & Invoice Extraction', pillar: 'Case study', file: 'receipts.py',
    tag: 'Kumo Expenses turns receipt photos into line items. The trick is <b>layout</b>: group words into rows by position, then check the sums and score <b>each field</b> on labelled receipts.',
    code: [
      'Y = lambda w: w[2]    # w = (text, x, y)',
      'def rows(words, tol=8):',
      '    out, last = [], -99',
      '    for w in sorted(words, key=Y):',
      '        if Y(w) - last > tol:',
      '            out.append([])    # new row',
      '        out[-1].append(w)',
      '        last = Y(w)',
      '    return out',
      'def items(rws):',
      '    got = []',
      '    for r in rws:',
      '        L = [t for t, x, _ in r if x < 150]',
      '        R = [t for t, x, _ in r if x >= 150]',
      '        if R:',
      '            p = int(R[0].replace(",", ""))',
      '            got.append([" ".join(L), p])',
      '        elif got:             # wrapped name',
      '            got[-1][0] += " " + " ".join(L)',
      '    return got',
      'its = items(rows(ocr(img))[2:-3])',
      'food = sum(p for n, p in its if "*" in n)',
      'rest = sum(p for n, p in its) - food',
      't8, t10 = int(food * .08), int(rest * .10)',
      'print(food + rest + t8 + t10)   # 2309'
    ].join('\n'),
    html: svg() +
      I(RC + 'case', RC_X, 14, 'receipt.jpg · one of ' + RC_N + ' labelled', { cls: 'label hidden' }) +
      rcBands.map(function (id, r) {
        var y = RC_W[RC_ROWS[r][0]][2];
        return I(id, RC_X + 4, RC_Y + y - 3, '<i>' + r + '</i>', { w: 242, h: 21, cls: 'mma-b-band ' + (r % 2 ? 'blue' : 'purple') + ' hidden' });
      }).join('') +
      I(RC + 'rcpt', RC_X, RC_Y, range(RC_W.length).map(rcWord).join('') +
        '<span class="mma-b-rule" style="top:58px"></span><span class="mma-b-rule" style="top:176px"></span><span class="mma-b-rule" style="top:228px"></span>' +
        '<span class="mma-b-foot">* reduced rate 8%</span>',
        { w: 250, h: 290, cls: 'mma-b-rcpt hidden' }) +
      I(RC + 'v1', 300, 40, '<div class="hd">v1 · flat text, zipped</div>' + rcTable(RC_V1, 'a'), { w: 228, h: 186, cls: 'card red hidden' }) +
      I(RC + 'v2', 552, 40, '<div class="hd">v2 · rows by position</div>' +
        rcTable(RC_IT.map(function (it) { return { n: rcName(it), p: it.p }; }), 'b'), { w: 228, h: 186, cls: 'card green hidden' }) +
      I(RC + 'tax', 300, 240,
        '<div class="hd">tax by rate</div>' +
        '<div class="mma-b-eq">8%  × ' + yen(RC_FOOD) + ' → <b>' + yen(RC_T8) + '</b></div>' +
        '<div class="mma-b-eq">10% × ' + yen(RC_REST) + '   → <b>' + yen(RC_T10) + '</b></div>' +
        '<div class="mma-b-sm">rounded down, as printed</div>', { w: 228, h: 110, cls: 'card amber hidden' }) +
      I(RC + 'sum', 552, 240,
        '<div class="hd">sum check</div>' +
        '<div class="mma-b-eq">' + yen(RC_FOOD) + ' + ' + yen(RC_REST) + '</div>' +
        '<div class="mma-b-eq">+ ' + yen(RC_T8) + ' + ' + yen(RC_T10) + ' = <b>' + yen(RC_TOTAL) + '</b></div>' +
        '<div class="mma-b-sm" id="' + RC + 'sumn">matches TOTAL ✓</div>', { w: 228, h: 110, cls: 'card green hidden' }) +
      I(RC + 'ev', 300, 40,
        '<div class="hd">field accuracy · ' + RC_N + ' labelled receipts</div>' +
        '<div class="mma-b-ev"><em></em><em>v1</em><em>v2</em>' +
        RC_EV.map(function (f, k) {
          return '<i>' + f[0] + '</i>' +
            '<span class="mma-b-evc"><span class="mma-b-bar"><i id="' + RC + 'e' + k + 'a" style="width:0"></i></span><b id="' + RC + 'e' + k + 'av">–</b></span>' +
            '<span class="mma-b-evc"><span class="mma-b-bar"><i id="' + RC + 'e' + k + 'b" style="width:0"></i></span><b id="' + RC + 'e' + k + 'bv">–</b></span>';
        }).join('') + '</div>',
        { w: 480, h: 178, cls: 'card blue hidden' }) +
      I(RC + 'evn', 300, 232, 'Both versions pass the sum check on this receipt — sums cannot tell <b>which name owns which price</b>. Only labelled fields can.',
        { w: 480, cls: 'mma-b-note amber hidden' }) +
      moral(RC + 'moral', 398, 'Layout is data: rows first, then sums, then per-field scores'),
    steps: [
      { line: 20, say: '<b>Kumo Expenses</b> (a fictional app) reads receipt photos. This café receipt has two tax rates — <b>*</b> marks food at the reduced 8%.', run: function (a) {
        a.show([RC + 'case', RC + 'rcpt']);
      }, wait: 3000 },
      { line: 0, say: 'OCR returns <b>words with positions</b>: text, x and y. Position is the part a plain text dump throws away.', run: function (a) {
        a.add(RC + 'rcpt', 'mma-b-ocr');
      }, wait: 2600 },
      { line: 20, say: '<b>v1</b> joins the text: all names in order, all prices in order, then zips them. The wrapped “(egg)” line shifts every price after it — <b>' + RC_V1BAD + ' rows wrong</b>.', run: function (a) {
        a.show(RC + 'v1');
        RC_V1.forEach(function (r, k) { tone(a, RC + 'a' + k, r.ok ? 'green' : 'red'); });
      }, wait: 3400 },
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: '<b>v2</b> sorts words by y and starts a new <b>row</b> when the gap is over 8 px. That gives ' + RC_ROWS.length + ' rows.', run: function (a) {
        a.show(rcBands);
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], say: 'In each item row, words left of x = 150 are the name and the right one is the price. A row with no price, “(egg)”, <b>joins the name above</b>.', run: function (a) {
        a.show(RC + 'v2');
        tone(a, ids(RC + 'b', RC_IT.length), 'green');
        a.add(RC + 'band4', 'mma-b-hot');
      }, wait: 3400 },
      { line: [21, 22, 23], say: 'Split by tax rate: food ' + yen(RC_FOOD) + ' × 8% = <b>' + yen(RC_T8) + '</b>, other ' + yen(RC_REST) + ' × 10% = <b>' + yen(RC_T10) + '</b> — the same as printed.', run: function (a) {
        a.rm(RC + 'band4', 'mma-b-hot');
        a.show(RC + 'tax');
      }, wait: 3200 },
      { line: 24, say: 'Sum check: ' + yen(RC_FOOD) + ' + ' + yen(RC_REST) + ' + ' + yen(RC_T8) + ' + ' + yen(RC_T10) + ' = <b>' + yen(RC_TOTAL) + '</b>, the printed total. A mismatch would send the receipt to a person.', run: function (a) {
        a.show(RC + 'sum');
      }, wait: 3200 },
      { line: [20, 24], say: 'Now score <b>every field</b> on ' + RC_N + ' hand-labelled receipts. Line items jump from <b>' + pc0(RC_EV[4][1] / RC_N) + '</b> to <b>' + pc0(RC_EV[4][2] / RC_N) + '</b>; totals barely move.', run: function (a) {
        a.hide([RC + 'v1', RC + 'v2', RC + 'tax', RC + 'sum']);
        a.show([RC + 'ev', RC + 'evn']);
        RC_EV.forEach(function (f, k) {
          a.css(RC + 'e' + k + 'a', 'width', pc0(f[1] / RC_N)); a.set(RC + 'e' + k + 'av', pc0(f[1] / RC_N));
          a.css(RC + 'e' + k + 'b', 'width', pc0(f[2] / RC_N)); a.set(RC + 'e' + k + 'bv', pc0(f[2] / RC_N));
        });
      }, wait: 3800 },
      { line: [1, 9], say: 'Read the layout, check the arithmetic, and measure each field — an overall score would hide the line-item problem.', run: function (a) {
        a.show(RC + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Case: search by photo ======================= */
  var PS = 'mma-b-ps-';
  var PS_C = [
    { pid: 'P1', n: 'oak chair', v: 'front', e: [0.9, 0.8, 0.3] },
    { pid: 'P1', n: 'oak chair', v: 'side', e: [0.8, 0.7, 0.5] },
    { pid: 'P2', n: 'black chair', v: 'front', e: [0.9, 0.1, 0.4] },
    { pid: 'P3', n: 'oak stool', v: 'front', e: [0.6, 0.8, 0.0] },
    { pid: 'P4', n: 'oak table', v: 'front', e: [0.2, 0.9, 0.6] },
    { pid: 'P4', n: 'oak table', v: 'top', e: [0.3, 0.8, 0.7] },
    { pid: 'P5', n: 'grey sofa', v: 'front', e: [0.3, 0.1, 0.95] },
    { pid: 'P6', n: 'desk lamp', v: 'front', e: [0.1, 0.2, 0.3] }
  ];
  var PS_Q = [0.95, 0.6, 0.25];
  var PS_S = PS_C.map(function (c) { return cos(c.e, PS_Q); });
  var PS_ORD = range(PS_C.length).sort(function (i, j) { return PS_S[j] - PS_S[i]; });
  var dedupe = function (order) {
    var seen = {}, out = [];
    order.forEach(function (i) { var p = PS_C[i].pid; if (!seen[p]) { seen[p] = 1; out.push(p); } });
    return out;
  };
  /* five labelled shopper photos: top-5 catalogue photos returned (Q0 is the one computed above) */
  var PS_T = [
    { n: 'oak chair in a café', gold: 'P1', got: PS_ORD.slice(0, 5) },
    { n: 'table, phone photo', gold: 'P4', got: [3, 0, 1, 4, 5] },
    { n: 'sofa, living room', gold: 'P5', got: [6, 5, 4, 2, 7] },
    { n: 'black chair, blurry', gold: 'P2', got: [0, 1, 3, 2, 7] },
    { n: 'lamp, at night', gold: 'P6', got: [6, 2, 5, 3, 4] }
  ];
  var hitAt = function (list, gold, k) { return list.slice(0, k).indexOf(gold) !== -1 ? 1 : 0; };
  var PS_R = PS_T.map(function (t) {
    var raw = t.got.map(function (i) { return PS_C[i].pid; }), dd = dedupe(t.got);
    return { b1: hitAt(raw, t.gold, 1), b3: hitAt(raw, t.gold, 3), a1: hitAt(dd, t.gold, 1), a3: hitAt(dd, t.gold, 3) };
  });
  var PS_M = ['b1', 'b3', 'a1', 'a3'].map(function (k) { return sum(PS_R.map(function (r) { return r[k]; })) / PS_T.length; });
  if (PS_ORD.join() !== '0,1,3,2,5,4,7,6' || PS_S.map(f2).join() !== '0.99,0.97,0.89,0.91,0.69,0.74,0.51,0.67' ||
    dedupe(PS_ORD).slice(0, 3).join() !== 'P1,P3,P2' || PS_M.map(f2).join() !== '0.40,0.40,0.40,0.80' ||
    PS_R[4].a3 !== 0 || PS_R[1].b3 !== 0 || PS_R[1].a3 !== 1 || PS_R[3].a3 !== 1) throw new Error('mm-photo-search: data');

  var PS_TX = function (i) { return 20 + (i % 4) * 92; };
  var PS_TY = function (i) { return 40 + Math.floor(i / 4) * 112; };
  var psTiles = ids(PS + 't', PS_C.length);
  var PS_RY = function (r) { return 40 + r * 40; };
  var psRow = function (id, y, html) { return I(id, 420, y, html, { w: 360, h: 34, cls: 'mma-b-vrow gray hidden' }); };

  S.push({
    level: 'pro', id: 'mm-photo-search', title: 'Case: Search by Photo', pillar: 'Case study', file: 'photo_search.py',
    tag: 'Hanaya Home lets shoppers snap a chair and find it in the shop. Embed every catalogue photo once, search by cosine, keep <b>one hit per product</b>, and measure <b>recall@k</b>.',
    code: [
      'import numpy as np',
      'def unit(v):',
      '    return v / np.linalg.norm(v)',
      '',
      '# offline: one vector per catalogue photo',
      'V = np.array([unit(img_enc(p))',
      '              for p in photos])   # 8 x d',
      'PID = ["P1", "P1", "P2", "P3",',
      '       "P4", "P4", "P5", "P6"]',
      '',
      'def search(photo, k=3):',
      '    s = V @ unit(img_enc(photo))  # cos',
      '    seen, out = set(), []',
      '    for i in np.argsort(-s):     # best 1st',
      '        if PID[i] not in seen:   # 1/product',
      '            seen.add(PID[i])',
      '            out.append(PID[i])',
      '    return out[:k]',
      '',
      'def recall_at(k, tests):',
      '    hit = [gold in search(p, k)',
      '           for p, gold in tests]',
      '    return sum(hit) / len(hit)',
      '',
      'print(recall_at(3, TESTS))  # 0.8, was 0.4'
    ].join('\n'),
    html: svg() +
      I(PS + 'cl', 20, 14, 'catalogue · ' + PS_C.length + ' photos of 6 products', { cls: 'label hidden' }) +
      PS_C.map(function (c, i) {
        return I(PS + 't' + i, PS_TX(i), PS_TY(i),
          '<span class="mma-b-pid">' + c.pid + '</span><span class="mma-b-ic mma-b-ic' + i + '"></span>' +
          '<b>' + c.n + '</b><small>' + c.v + '</small><code id="' + PS + 't' + i + 'v"></code><em id="' + PS + 't' + i + 's"></em>',
          { w: 84, h: 104, cls: 'mma-b-tile gray hidden' });
      }).join('') +
      I(PS + 'q', 20, 276, '<span class="mma-b-ic mma-b-ic0 mma-b-qi"></span><span><b>shopper photo</b><small>oak chair in a café, at an angle</small><code id="' + PS + 'qv"></code></span>',
        { w: 360, h: 66, cls: 'mma-b-qp amber hidden' }) +
      I(PS + 'rh', 420, 14, 'top 5 photos', { cls: 'label hidden' }) +
      range(5).map(function (r) {
        var i = PS_ORD[r];
        return psRow(PS + 'r' + r, PS_RY(r), '<b class="mma-b-ix">' + (r + 1) + '</b><span class="mma-b-rn">' + PS_C[i].pid + ' · ' + PS_C[i].n + ' (' + PS_C[i].v + ')</span>' +
          '<span class="mma-b-bar"><i id="' + PS + 'r' + r + 'b"></i></span><b class="mma-b-sv">' + f2(PS_S[i]) + '</b>');
      }).join('') +
      I(PS + 'dd', 420, 246, '<div class="hd">one per product → top 3</div><div class="mma-b-res">' +
        dedupe(PS_ORD).slice(0, 3).map(function (p, r) {
          var i = PS_ORD.filter(function (j) { return PS_C[j].pid === p; })[0];
          return '<span><b>' + (r + 1) + '</b> ' + p + ' ' + PS_C[i].n + '</span>';
        }).join('') + '</div>', { w: 360, h: 100, cls: 'card green hidden' }) +
      I(PS + 'ev', 20, 40,
        '<div class="hd">5 labelled shopper photos · product rank in top 3</div>' +
        '<div class="mma-b-pt"><em></em><em>raw</em><em>1 per product</em>' +
        PS_T.map(function (t, k) {
          var raw = t.got.map(function (i) { return PS_C[i].pid; }), dd = dedupe(t.got);
          var rk = function (l) { var x = l.slice(0, 3).indexOf(t.gold); return x < 0 ? '✗' : '#' + (x + 1); };
          return '<i>' + t.n + ' → ' + t.gold + '</i><b id="' + PS + 'e' + k + 'a">' + rk(raw) + '</b><b id="' + PS + 'e' + k + 'b">' + rk(dd) + '</b>';
        }).join('') +
        '<i class="mma-b-tot">recall@1 / recall@3</i><b class="mma-b-tot">' + f2(PS_M[0]) + ' / ' + f2(PS_M[1]) + '</b><b class="mma-b-tot">' + f2(PS_M[2]) + ' / ' + f2(PS_M[3]) + '</b></div>',
        { w: 520, h: 250, cls: 'card blue hidden' }) +
      I(PS + 'nt', 560, 40,
        '<div class="hd">still missed</div><div class="mma-b-sm">The <b>night photo</b> of a lamp fails both ways. Fixes: add darker and phone-style photos per product to the index, and ask the shopper for more light when the best score is low.</div>',
        { w: 220, h: 170, cls: 'card red hidden' }) +
      I(PS + 'sc', 560, 222,
        '<div class="hd">at real scale</div><div class="mma-b-sm">100k+ photos: an <b>ANN index</b>, vectors built once per photo, and filters (in stock, region) applied in the search.</div>',
        { w: 220, h: 120, cls: 'card purple hidden' }) +
      moral(PS + 'moral', 398, 'Search photos, return products, and measure recall@k'),
    steps: [
      { line: [4, 5, 6, 7, 8], say: '<b>Hanaya Home</b> (fictional) sells furniture. Its catalogue has ' + PS_C.length + ' photos of 6 products — some products have two photos.', run: function (a) {
        a.show([PS + 'cl'].concat(psTiles));
      }, wait: 2800 },
      { line: [1, 2, 5, 6], say: 'Offline, the <b>image encoder</b> turns every photo into a unit vector, once. This is the index.', run: function (a) {
        PS_C.forEach(function (c, i) { a.text(PS + 't' + i + 'v', '[' + c.e.map(d2).join(' ') + ']'); });
        tone(a, psTiles, 'blue');
      }, wait: 2600 },
      { line: [10, 11], say: 'A shopper photographs a chair in a café. The <b>same encoder</b> embeds it: [' + PS_Q.map(d2).join(' ') + '].', run: function (a) {
        a.show(PS + 'q'); a.text(PS + 'qv', '[' + PS_Q.map(d2).join(' ') + ']');
      }, wait: 2600 },
      { line: 11, say: 'Cosine against every photo. The best match is the oak chair, <b>' + f2(PS_S[0]) + '</b> — the dark sofa scores only ' + f2(PS_S[6]) + '.', run: function (a) {
        PS_C.forEach(function (c, i) { a.set(PS + 't' + i + 's', f2(PS_S[i])); });
        a.show(PS + 'rh');
        range(5).forEach(function (r) { a.show(PS + 'r' + r); a.css(PS + 'r' + r + 'b', 'width', pc0(PS_S[PS_ORD[r]])); });
      }, wait: 3000 },
      { line: [13, 14, 15, 16, 17], say: 'But rows 1 and 2 are the <b>same chair</b> from two sides. Keep the best photo per product: top 3 = <b>' + dedupe(PS_ORD).slice(0, 3).join(', ') + '</b>.', run: function (a) {
        tone(a, [PS + 'r0', PS + 'r1'], 'amber');
        a.add(PS + 'r1', 'dim');
        a.show(PS + 'dd');
      }, wait: 3200 },
      { line: [19, 20, 21, 22, 24], say: 'Measure on <b>5 labelled shopper photos</b>. One hit per product lifts recall@3 from <b>' + f2(PS_M[1]) + '</b> to <b>' + f2(PS_M[3]) + '</b>: duplicates were wasting slots.', run: function (a) {
        a.hide(psTiles.concat([PS + 'cl', PS + 'q', PS + 'rh', PS + 'dd'], ids(PS + 'r', 5)));
        a.show(PS + 'ev');
        PS_R.forEach(function (r, k) {
          tone(a, PS + 'e' + k + 'a', r.b3 ? 'green' : 'red');
          tone(a, PS + 'e' + k + 'b', r.a3 ? 'green' : 'red');
        });
      }, wait: 3600 },
      { line: 24, say: 'One photo still fails both ways: a <b>lamp at night</b>. That is a slice to fix with data, not with a threshold.', run: function (a) {
        a.show(PS + 'nt');
        a.add([PS + 'e4a', PS + 'e4b'], 'glow');
      }, wait: 3200 },
      { line: [4, 10], say: 'At real scale you embed each photo once, search an <b>ANN index</b>, and apply filters such as “in stock” inside the search.', run: function (a) {
        a.rm([PS + 'e4a', PS + 'e4b'], 'glow');
        a.show(PS + 'sc');
      }, wait: 3200 },
      { line: [13, 14], say: 'Users want products, not photos: dedupe, then judge the system by recall@k on real shopper photos.', run: function (a) {
        a.show(PS + 'moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Case: evaluating a multimodal feature ======================= */
  var EV = 'mma-b-ev-';
  var EV_SL = ['studio', 'phone', 'low light', 'text on image'];
  var EV_N = 10;                                   /* photos per slice */
  var EV_P = { v1: [9, 8, 6, 5], v2: [10, 10, 4, 9] };
  EV_P.rt = EV_P.v2.map(function (v, s) { return s === 2 ? EV_P.v1[s] : v; });   /* dark photos routed to v1 */
  var EV_FLOOR = 0.75, EV_DROP = 0.10;
  var evAvg = function (p) { return sum(p) / (p.length * EV_N); };
  var evWorse = function (nw, old) { return range(4).filter(function (s) { return (old[s] - nw[s]) / EV_N > EV_DROP + 1e-9; }); };
  var evGate = function (nw, old) { return evAvg(nw) >= EV_FLOOR && !evWorse(nw, old).length; };
  var EV_ALT = { len: 54, kind: 'mug' };           /* the example item: alt text length and product kind */
  if (pc1(evAvg(EV_P.v1)) !== '70%' || pc1(evAvg(EV_P.v2)) !== '82.5%' || pc1(evAvg(EV_P.rt)) !== '87.5%' ||
    evGate(EV_P.v2, EV_P.v1) || evWorse(EV_P.v2, EV_P.v1).join() !== '2' || !evGate(EV_P.rt, EV_P.v1) ||
    EV_ALT.len > 125) throw new Error('mm-eval: data');

  var EV_RY = function (s) { return 52 + s * 44; };
  var evDot = function (s, j) { return EV + 'd' + s + '-' + j; };
  var evDots = function (a, key) {
    range(4).forEach(function (s) {
      range(EV_N).forEach(function (j) { tone(a, evDot(s, j), j < EV_P[key][s] ? 'green' : 'red'); });
    });
  };
  var evCol = function (a, key, col) {
    range(4).forEach(function (s) { a.set(EV + 'c' + s + '-' + col, pc0(EV_P[key][s] / EV_N)); });
    a.set(EV + 'c4-' + col, pc1(evAvg(EV_P[key])));
  };
  var EV_KEYS = ['v1', 'v2', 'rt'];

  S.push({
    level: 'pro', id: 'mm-eval', title: 'Case: Evaluating a Multimodal Feature', pillar: 'Case study', file: 'eval_alt_text.py',
    tag: 'A new alt-text model scores higher overall — but is worse on <b>dark photos</b>. Slice the test set by image condition and gate the release on <b>every slice</b>.',
    code: [
      'SLICES = ["studio", "phone",',
      '          "low_light", "text_on_img"]',
      'def passes(item, alt):        # 3 checks',
      '    return (item.kind in alt.lower()',
      '            and not invented(item, alt)',
      '            and len(alt) <= 125)',
      'def score(model):     # pass rate / slice',
      '    res = {s: [] for s in SLICES}',
      '    for it in EVAL:           # 40 photos',
      '        ok = passes(it, model(it.image))',
      '        res[it.slice].append(ok)',
      '    return {s: sum(v) / len(v)',
      '            for s, v in res.items()}',
      'def gate(new, old, floor=.75, drop=.10):',
      '    avg = sum(new.values()) / len(new)',
      '    worse = [s for s in new',
      '             if old[s] - new[s] > drop]',
      '    return avg >= floor and not worse',
      '',
      'v1, v2 = score(alt_v1), score(alt_v2)',
      'print(gate(v2, v1))   # False: low_light',
      'def routed(img):      # dark -> v1',
      '    if brightness(img) < 0.25:',
      '        return alt_v1(img)',
      '    return alt_v2(img)'
    ].join('\n'),
    html: svg() +
      I(EV + 'hd', 20, 16, 'eval set · 4 slices × ' + EV_N + ' product photos', { cls: 'label hidden' }) +
      I(EV + 'ver', 272, 12, '', { cls: 'chip gray hidden' }) +
      EV_SL.map(function (n, s) {
        return I(EV + 's' + s, 20, EV_RY(s), '<b>' + n + '</b>', { w: 100, h: 30, cls: 'mma-b-sl hidden' }) +
          range(EV_N).map(function (j) {
            return I(evDot(s, j), 124 + j * 27, EV_RY(s) + 4, '', { w: 22, h: 22, cls: 'mma-b-dot gray hidden' });
          }).join('');
      }).join('') +
      I(EV + 'tb', 430, 14,
        '<div class="mma-b-st"><em>slice</em><em>v1</em><em>v2</em><em>routed</em>' +
        EV_SL.concat(['overall']).map(function (n, s) {
          return '<i id="' + EV + 'l' + s + '">' + n + '</i>' + EV_KEYS.map(function (k, c) {
            return '<b id="' + EV + 'c' + s + '-' + c + '">–</b>';
          }).join('');
        }).join('') + '</div>',
        { w: 350, h: 220, cls: 'card blue hidden' }) +
      I(EV + 'ex', 20, 240,
        '<div class="hd">one item · 3 checks</div>' +
        '<div class="mma-b-alt">“Red ceramic mug with a white handle on a wooden table.”</div>' +
        '<div class="mma-b-ck"><span>✓ names the product: ' + EV_ALT.kind + '</span><span>✓ nothing invented</span><span>✓ ' + EV_ALT.len + ' ≤ 125 chars</span></div>',
        { w: 390, h: 136, cls: 'card green hidden' }) +
      I(EV + 'gt', 430, 250, '<div class="hd" id="' + EV + 'gth"></div><div class="mma-b-sm" id="' + EV + 'gtt"></div>',
        { w: 350, h: 126, cls: 'card gray hidden' }) +
      I(EV + 'fl', 20, 240,
        '<div class="hd">low-light failures, v2</div>' +
        '<div class="mma-b-alt">“A <s>black</s> lamp…” — the lamp is dark blue</div>' +
        '<div class="mma-b-alt">“…next to a <s>plant</s>” — there is no plant</div>' +
        '<div class="mma-b-sm">invented colours and objects: the hallucination check catches them</div>',
        { w: 390, h: 136, cls: 'card red hidden' }) +
      moral(EV + 'moral', 398, 'An average hides slices: gate the release on every slice'),
    steps: [
      { line: [0, 1, 8], say: 'ShopCo writes <b>alt text</b> for product photos with a vision-language model. The eval set has 40 photos in 4 <b>slices</b> by image condition.', run: function (a) {
        a.show([EV + 'hd'].concat(ids(EV + 's', 4)));
        range(4).forEach(function (s) { a.show(ids(EV + 'd' + s + '-', EV_N)); });
      }, wait: 3000 },
      { line: [2, 3, 4, 5], say: 'Each photo passes only if the alt text <b>names the product</b>, <b>invents nothing</b>, and stays within <b>125 characters</b>.', run: function (a) {
        a.show(EV + 'ex');
      }, wait: 3000 },
      { line: [6, 7, 8, 9, 10, 11, 12, 19], say: 'Run the current model, <b>v1</b>: ' + sum(EV_P.v1) + ' of 40 pass = <b>' + pc1(evAvg(EV_P.v1)) + '</b>.', run: function (a) {
        a.hide(EV + 'ex');
        a.show([EV + 'ver', EV + 'tb']); a.text(EV + 'ver', 'showing: v1'); tone(a, EV + 'ver', 'blue');
        evDots(a, 'v1'); evCol(a, 'v1', 0);
      }, wait: 3000 },
      { line: 19, say: 'The new model, <b>v2</b>: ' + sum(EV_P.v2) + ' of 40 = <b>' + pc1(evAvg(EV_P.v2)) + '</b>. Up ' + Math.round((evAvg(EV_P.v2) - evAvg(EV_P.v1)) * 1000) / 10 + ' points — ship it?', run: function (a) {
        a.text(EV + 'ver', 'showing: v2'); tone(a, EV + 'ver', 'purple');
        evDots(a, 'v2'); evCol(a, 'v2', 1);
      }, wait: 3000 },
      { line: [11, 12], say: 'Look per slice. Text on image jumps to ' + pc0(EV_P.v2[3] / EV_N) + ', but <b>low light falls from ' + pc0(EV_P.v1[2] / EV_N) + ' to ' + pc0(EV_P.v2[2] / EV_N) + '</b>.', run: function (a) {
        tone(a, [EV + 's2', EV + 'c2-1', EV + 'l2'], 'red'); a.add(EV + 's2', 'glow');
        tone(a, [EV + 'c3-1'], 'green');
      }, wait: 3200 },
      { line: [13, 14, 15, 16, 17, 20], say: 'The <b>gate</b>: overall ≥ ' + pc0(EV_FLOOR) + ' <b>and</b> no slice drops more than ' + Math.round(EV_DROP * 100) + ' points. v2 fails on low light.', run: function (a) {
        a.rm(EV + 's2', 'glow');
        a.show(EV + 'gt'); tone(a, EV + 'gt', 'red');
        a.text(EV + 'gth', 'gate v2 vs v1: FAIL');
        a.text(EV + 'gtt', 'overall ' + pc1(evAvg(EV_P.v2)) + ' ≥ ' + pc0(EV_FLOOR) + ' ✓<br>low light −' + Math.round((EV_P.v1[2] - EV_P.v2[2]) * 100 / EV_N) + ' points ✗');
      }, wait: 3200 },
      { line: [2, 4], say: 'Read the failures. In dark photos v2 <b>invents colours and objects</b> — the multimodal hallucinations from earlier.', run: function (a) {
        a.show(EV + 'fl');
      }, wait: 3200 },
      { line: [21, 22, 23, 24], say: 'Fix for now: <b>route</b> dark photos (brightness &lt; 0.25) to v1. The routed system scores <b>' + pc1(evAvg(EV_P.rt)) + '</b> with no slice worse — the gate passes.', run: function (a) {
        a.text(EV + 'ver', 'showing: routed'); tone(a, EV + 'ver', 'green');
        evDots(a, 'rt'); evCol(a, 'rt', 2);
        tone(a, [EV + 's2', EV + 'l2'], 'green');
        tone(a, EV + 'gt', 'green');
        a.text(EV + 'gth', 'gate routed vs v1: PASS');
        a.text(EV + 'gtt', 'overall ' + pc1(evAvg(EV_P.rt)) + ' ✓<br>no slice down more than ' + Math.round(EV_DROP * 100) + ' points ✓<br>next: more low-light training data');
      }, wait: 3600 },
      { line: [13, 16, 17], say: 'Slice the test set by how the images look, and never let a better average hide a worse slice.', run: function (a) {
        a.show(EV + 'moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mm-receipts': {
      facts: [
        ['Layout', 'Word positions (boxes) carry meaning: rows pair names with prices, columns separate them'],
        ['Row grouping', 'Sort words by y and start a new row when the gap passes a tolerance'],
        ['Wrapped lines', 'A row with no amount usually continues the item name above'],
        ['Two tax rates', 'e.g. Japan (as of 2026): reduced 8% for most food and drink, standard 10% — check each rate'],
        ['Per-field accuracy', 'Score merchant, date, totals and line items separately on labelled receipts'],
        ['See also', 'The Applied AI track’s Document AI lesson covers confidence thresholds and human review; this case is about layout']
      ],
      pitfalls: [
        'Flattening OCR output to plain text and zipping names with prices.',
        'Trusting a passing sum check — swapped item prices can still add up to the right total.',
        'One overall accuracy number that hides weak line items.',
        'Floats for money: parse to integer yen (or cents) before doing arithmetic.'
      ],
      uses: [
        'Expense apps and accounts-payable inboxes.',
        'Invoice matching against purchase orders.',
        'Any form with a table: delivery notes, bank statements, lab reports.'
      ],
      interview: [
        { q: 'OCR then an LLM, or a vision-language model on the image?', a: 'Both work. OCR + layout rules is cheap and explainable; a VLM reads the image directly and handles odd layouts. Either way, keep positions, validate with arithmetic, and measure per field on labelled documents.' },
        { q: 'Why can the sum check pass when the items are wrong?', a: 'Swapping which name owns which price keeps the same set of numbers, so totals still add up. Item-level labels are the only way to catch it.' },
        { q: 'What would you put on the dashboard?', a: 'Per-field accuracy, the share of receipts sent to a person, and the error rate of auto-approved receipts, sliced by merchant type and photo quality.' }
      ]
    },

    'mm-photo-search': {
      facts: [
        ['Image-to-image search', 'Embed the query photo with the same encoder as the catalogue and rank by cosine'],
        ['Index', 'One vector per photo, computed once; an ANN index (e.g. HNSW) at large scale'],
        ['Collapse', 'Keep the best photo per product so duplicates do not waste result slots'],
        ['recall@k', 'Share of test queries whose correct product appears in the top k'],
        ['See also', 'The CLIP lessons match images with text; this case searches photo-to-photo and measures it']
      ],
      pitfalls: [
        'Testing with catalogue photos as queries — real shopper photos are darker, angled and cluttered.',
        'Counting photos instead of products in recall@k.',
        'Filtering “in stock” after taking the top k, leaving too few results.',
        'Re-embedding the whole catalogue with a new encoder but not the stored query logs used for tests.'
      ],
      uses: [
        'Shopping: “find this chair”.',
        'Spare parts and tools: match a photo to a part number.',
        'Duplicate and near-duplicate detection in a catalogue.'
      ],
      interview: [
        { q: 'How would you build a test set for photo search?', a: 'Collect real shopper-style photos (different light, angles, backgrounds), label the correct product for each, and keep slices such as night or blurry so you can see where it fails.' },
        { q: 'Why collapse results by product?', a: 'Users choose products. Two photos of the same chair in the top 3 leave one fewer chance to show the right product.' },
        { q: 'How can text help photo search?', a: 'Combine the photo vector with a text vector (“in oak”) in the same space, or use text as a filter — this is where image–text alignment pays off.' }
      ]
    },

    'mm-eval': {
      facts: [
        ['Slices', 'Split the test set by image condition: studio, phone, low light, text in image, rotated…'],
        ['Per-item checks', 'Clear pass rules: names the product, invents nothing, fits the length'],
        ['Release gate', 'Overall above a floor and no slice worse than the old version by more than a margin'],
        ['Routing', 'Send inputs the new model handles badly to the old one (or to a person) while you fix it'],
        ['Small sets', '10 photos per slice means each photo is 10 points — use more items before trusting small differences']
      ],
      pitfalls: [
        'Shipping on a higher average while one slice gets worse.',
        'A test set of clean studio photos only.',
        'Checks that read the alt text loosely (any mention of “mug” passes even in “not a mug”).',
        'Never looking at the failures themselves — the numbers say where, the examples say why.'
      ],
      uses: [
        'Alt text, image captions and product descriptions.',
        'Photo-based support (“what is wrong with my device?”).',
        'Any model upgrade: compare old and new on the same sliced set.'
      ],
      interview: [
        { q: 'v2 has a better average but a worse slice. What do you do?', a: 'Do not ship it blindly. Look at the failing slice, decide if it matters to users, and either fix it, route those inputs to the old model, or ship with a guard and a plan.' },
        { q: 'How do you choose slices?', a: 'From how inputs really vary in production: lighting, device, background, text in the image, language, and from past incidents.' },
        { q: 'How big should each slice be?', a: 'Big enough that the difference you care about is larger than the noise. With 10 items, one photo moves the score 10 points, so a 10-point drop could be chance — grow slices that drive decisions.' }
      ]
    }
  });
})();
