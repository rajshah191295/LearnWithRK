/* Databases & SQL track — real-world lessons (level 'pro'): applied cases at a fictional online shop,
 * Lumen Market. Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data below and checked (throws if it drifts);
 * every step sets its end state, so fast-forward lands on the same picture as playback.
 * Tables reuse the .dbt grid from track.css; lesson-only styles live in realworld.css (dsq-p-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dsq-p-';
  /* 'a b c' -> 'dsq-p-a dsq-p-b dsq-p-c' (element ids are always built from fixed keys) */
  var q = function (s) { return String(s).trim().split(/\s+/).map(function (x) { return P + x; }).join(' '); };
  var must = function (ok, what) { if (!ok) throw new Error('sql realworld: ' + what); };
  var sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, y, text) { return I(P + id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* table grid, same geometry as sql/scenes.js: title 28px, header 24px, rows 30px.
   * ids: <id>-h<j>, <id>-r<k>, <id>-r<k>-c<j>; o.rc[k] adds classes to row k; o.name = title html */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = sum(cols.map(function (c) { return c[1]; }));
    var h = '<div class="tn">' + name + '</div>';
    h += '<div class="tr th">' + cols.map(function (c, j) {
      return '<span class="td" id="' + id + '-h' + j + '" style="width:' + c[1] + 'px">' + c[0] + '</span>';
    }).join('') + '</div>';
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="tr ' + ((o.rc && o.rc[k]) || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="td ' + ((o.cc && o.cc[j]) || '') + '" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'dbt ' + (o.cls || '') });
  };
  var rowY = function (y, k) { return y + 69 + 30 * k; };
  var field = function (label, id) { return '<div class="field"><i>' + label + '</i><b id="' + P + id + '">–</b></div>'; };

  var S = [];

  /* ======================= 1. Sales report: the join fan-out ======================= */
  var REG = ['East', 'West'];                                         /* display names, indexed by key */
  var SR_ORD = [[1, 0, 100], [2, 0, 60], [3, 1, 80], [4, 1, 40]];     /* order id, region key, total */
  var SR_SHIP = [['S1', 1], ['S2', 1], ['S3', 2], ['S4', 3], ['S5', 4], ['S6', 4]]; /* shipment, order id */
  var SR_LEDGER = 280;                                                /* finance's number for March */
  var srOrd = function (id) { return SR_ORD.filter(function (o) { return o[0] === id; })[0]; };
  var SR_CNT = SR_ORD.map(function (o) { return SR_SHIP.filter(function (s) { return s[1] === o[0]; }).length; });
  var SR_J1 = SR_SHIP.map(function (s) { return srOrd(s[1]); });     /* JOIN: one row per shipment */
  var srAgg = function (rows, nOf) {
    return REG.map(function (r, g) {
      var mine = rows.filter(function (x) { return x[1] === g; });
      return { rev: sum(mine.map(function (x) { return x[2]; })), n: sum(mine.map(nOf)) };
    });
  };
  var SR_V1 = srAgg(SR_J1, function () { return 1; });
  var SR_V2 = srAgg(SR_ORD, function (o) { return SR_CNT[SR_ORD.indexOf(o)]; });
  var SR_T1 = sum(SR_V1.map(function (v) { return v.rev; }));
  var SR_T2 = sum(SR_V2.map(function (v) { return v.rev; }));
  var SR_OVER = SR_T1 - SR_LEDGER, SR_PCT = Math.round(SR_OVER / SR_LEDGER * 100);
  var SR_DUP = range(SR_J1.length).filter(function (k) { return SR_CNT[SR_ORD.indexOf(SR_J1[k])] > 1; });
  var SR_SPLIT = range(SR_ORD.length).filter(function (k) { return SR_CNT[k] > 1; });
  must(SR_V1[0].rev === 260 && SR_V1[1].rev === 160 && SR_V1[0].n === 3 && SR_V1[1].n === 3 &&
    SR_V2[0].rev === 160 && SR_V2[1].rev === 120 && SR_V2[0].n === 3 && SR_V2[1].n === 3 &&
    SR_T1 === 420 && SR_T2 === SR_LEDGER && SR_OVER === 140 && SR_PCT === 50 &&
    SR_DUP.join() === '0,1,4,5' && SR_SPLIT.join() === '0,3', 'sales report data');

  var SR_RT = range(SR_J1.length).map(function (k) { return 'sr-j-r' + k; }).join(' ');
  var srReport = function (a, v, cls) {
    REG.forEach(function (r, g) {
      a.set(P + 'sr-rep-r' + g + '-c1', '' + v[g].rev);
      a.set(P + 'sr-rep-r' + g + '-c2', '' + v[g].n);
      a.rm(P + 'sr-rep-r' + g + '-c1', 'ok bad'); if (cls) a.add(P + 'sr-rep-r' + g + '-c1', cls);
    });
  };

  S.push({
    level: 'pro', id: 'sq-sales-report', title: 'Sales Report: Join Fan-out', pillar: 'Reporting', file: 'report.sql',
    tag: 'A report that joins orders to shipments <b>counts some orders twice</b>. Find the grain, aggregate first, and check against a trusted total.',
    code: [
      '-- v1: March revenue per region',
      'SELECT o.region,',
      '  SUM(o.total) AS revenue,',
      '  COUNT(*)     AS shipments',
      'FROM orders o',
      'JOIN shipments s ON s.order_id = o.id',
      'GROUP BY o.region;',
      '-- East 260, West 160: ledger says 280!',
      '',
      '-- v2: one row per order, then join',
      'WITH ship AS (',
      '  SELECT order_id, COUNT(*) AS n',
      '  FROM shipments GROUP BY order_id',
      ')',
      'SELECT o.region,',
      '  SUM(o.total) AS revenue,',
      '  SUM(ship.n)  AS shipments',
      'FROM orders o',
      'JOIN ship ON ship.order_id = o.id',
      'GROUP BY o.region;',
      '-- check: the total matches the ledger',
      'SELECT SUM(total) FROM orders;  -- 280'
    ].join('\n'),
    html: svg() +
      I(P + 'sr-ask', 16, 16, 'Finance: March revenue by region', { cls: 'chip big blue hidden' }) +
      tbl(P + 'sr-o', 16, 64, 'orders', [['id', 40], ['region', 64], ['total', 56]],
        SR_ORD.map(function (o) { return ['' + o[0], REG[o[1]], '' + o[2]]; }), { cls: 'blue hidden' }) +
      tbl(P + 'sr-s', 190, 64, 'shipments', [['id', 44], ['order_id', 76]],
        SR_SHIP.map(function (s) { return [s[0], '' + s[1]]; }), { cls: 'purple hidden' }) +
      tbl(P + 'sr-c', 190, 64, 'ship (CTE)', [['order_id', 76], ['n', 44]],
        SR_ORD.map(function (o, k) { return ['' + o[0], '' + SR_CNT[k]]; }), { cls: 'green hidden' }) +
      tbl(P + 'sr-j', 326, 64, 'orders ⋈ shipments', [['order', 52], ['region', 64], ['total', 56]],
        SR_J1.map(function (o) { return ['' + o[0], REG[o[1]], '' + o[2]]; }), { cls: 'gray hidden', rc: SR_J1.map(function () { return 'hidden'; }) }) +
      tbl(P + 'sr-k', 326, 64, 'orders ⋈ ship', [['order', 52], ['region', 64], ['total', 56], ['n', 40]],
        SR_ORD.map(function (o, k) { return ['' + o[0], REG[o[1]], '' + o[2], '' + SR_CNT[k]]; }), { cls: 'green hidden' }) +
      tbl(P + 'sr-rep', 556, 64, 'report', [['region', 72], ['revenue', 80], ['ships', 72]],
        REG.map(function (r) { return [r, '–', '–']; }), { cls: 'gray hidden' }) +
      I(P + 'sr-lg', 556, 196, '<div class="hd">reconcile with finance</div>' +
        field('ledger', 'sr-lg-l') + field('report', 'sr-lg-r') + field('difference', 'sr-lg-d'), { w: 224, cls: 'card gray dsq-p-card hidden' }) +
      I(P + 'sr-grain', 326, 314, '', { cls: 'chip red hidden' }) +
      moral('sr-moral', 392, 'Know the grain: aggregate to one row per key before you join'),
    steps: [
      { line: 0, say: 'Finance at Lumen Market wants March revenue by region. Their ledger says the month brought in <b>' + SR_LEDGER + '</b>.', run: function (a) {
        a.show(q('sr-ask sr-o sr-lg'));
        a.set(P + 'sr-lg-l', '' + SR_LEDGER);
      }, wait: 2600 },
      { line: [4, 5], say: 'Some orders ship in more than one box. Orders 1 and 4 each have <b>2 shipments</b>.', run: function (a) {
        a.show(q('sr-s'));
        SR_SPLIT.forEach(function (k) { a.add(q('sr-o-r' + k), 'scan'); });
        SR_SHIP.forEach(function (s, k) { if (SR_CNT[SR_ORD.indexOf(srOrd(s[1]))] > 1) a.add(q('sr-s-r' + k), 'scan'); });
      }, wait: 2600 },
      { line: [4, 5], say: 'The JOIN returns one row <b>per matching pair</b>. Orders 1 and 4 now appear twice, each time with their full total.', run: function (a) {
        a.rm(q('sr-o-r0 sr-o-r1 sr-o-r2 sr-o-r3 sr-s-r0 sr-s-r1 sr-s-r2 sr-s-r3 sr-s-r4 sr-s-r5'), 'scan');
        a.show(q('sr-j'));
        SR_J1.forEach(function (o, k) {
          a.later(150 + k * 220, function () {
            a.show(q('sr-j-r' + k));
            if (SR_DUP.indexOf(k) >= 0) a.add(q('sr-j-r' + k), 'dsq-p-dup');
          });
        });
      }, wait: 3000 },
      { line: [1, 2, 3, 6], say: '<code>GROUP BY</code> adds up the joined rows: East <b>' + SR_V1[0].rev + '</b>, West <b>' + SR_V1[1].rev + '</b>. The shipment counts (' + SR_V1[0].n + ' and ' + SR_V1[1].n + ') look right.', run: function (a) {
        a.show(q('sr-rep'));
        a.send(P + 'sr-j', P + 'sr-rep', 'SUM');
        a.later(700, function () { srReport(a, SR_V1, null); });
      }, wait: 2800 },
      { line: 7, say: 'Reconcile before you send it: the report adds up to <b>' + SR_T1 + '</b>, finance says <b>' + SR_LEDGER + '</b>. Revenue is <b>' + SR_OVER + ' too high (+' + SR_PCT + '%)</b>.', run: function (a) {
        a.set(P + 'sr-lg-r', '' + SR_T1);
        a.set(P + 'sr-lg-d', '+' + SR_OVER + ' (+' + SR_PCT + '%)');
        tone(a, P + 'sr-lg', 'red');
        srReport(a, SR_V1, 'bad');
        a.flash(P + 'sr-lg', 'shake');
      }, wait: 3000 },
      { line: [4, 5], say: 'Why? The join changed the <b>grain</b> to one row per shipment, not per order. Every extra box copied an order’s total.', run: function (a) {
        a.text(P + 'sr-grain', 'grain: 1 row per shipment ✕'); tone(a, P + 'sr-grain', 'red'); a.show(P + 'sr-grain');
        a.flash(q(SR_DUP.map(function (k) { return 'sr-j-r' + k; }).join(' ')), 'shake');
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: 'The fix: collapse shipments to <b>one row per order</b> first. The CTE <code>ship</code> counts the boxes of each order.', run: function (a) {
        a.hide(q('sr-s')); a.show(q('sr-c'));
        SR_SPLIT.forEach(function (k) { a.add(q('sr-c-r' + k + '-c1'), 'hl'); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18, 19], say: 'Now the join is one to one: four orders, four rows. East <b>' + SR_V2[0].rev + '</b>, West <b>' + SR_V2[1].rev + '</b>, and the shipment counts are unchanged.', run: function (a) {
        a.hide(q('sr-j')); a.show(q('sr-k'));
        a.text(P + 'sr-grain', 'grain: 1 row per order ✓'); tone(a, P + 'sr-grain', 'green');
        a.send(P + 'sr-k', P + 'sr-rep', 'SUM', 'ok');
        a.later(700, function () { srReport(a, SR_V2, 'ok'); });
      }, wait: 3000 },
      { line: [20, 21], say: 'Check again: the report adds up to <b>' + SR_T2 + '</b>, exactly the ledger. Difference: 0.', run: function (a) {
        a.set(P + 'sr-lg-r', '' + SR_T2);
        a.set(P + 'sr-lg-d', '0 ✓');
        tone(a, P + 'sr-lg', 'green');
        a.add(P + 'sr-lg', 'glow');
      }, wait: 2800 },
      { say: 'Before trusting a report, ask “one row per what?” and compare it with a total you already trust.', run: function (a) {
        a.rm(P + 'sr-lg', 'glow');
        a.show(P + 'sr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Slow query: reading the plan ======================= */
  var SL_N = 200000;        /* rows in orders */
  var SL_CUST = 120;        /* orders of customer 42 in the whole table */
  var SL_US = 12;           /* cost model: microseconds per row read */
  /* a slice of idx_cust_time: customer, March day, time (sorted by customer, then time) */
  var SL_LEAF = [[41, 14, '09:20'], [42, 2, '10:05'], [42, 9, '17:40'], [42, 14, '08:10'],
    [42, 14, '12:30'], [42, 14, '19:45'], [42, 20, '11:00'], [43, 1, '14:15']];
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var SL_C42 = range(SL_LEAF.length).filter(function (k) { return SL_LEAF[k][0] === 42; });
  var SL_HIT = SL_C42.filter(function (k) { return SL_LEAF[k][1] === 14; });
  var SL_STOP = SL_C42.filter(function (k) { return SL_LEAF[k][1] > 14; })[0];
  /* rows read by each attempt: no index, idx_cust, idx_cust_time + DATE(), idx_cust_time + range */
  var SL_ROWS = [SL_N, SL_CUST, SL_CUST, SL_HIT.length];
  var slTime = function (r) {
    var us = r * SL_US;
    return us >= 1e6 ? (us / 1e6).toFixed(1) + ' s' : us >= 1000 ? (us / 1000).toFixed(1) + ' ms' : (us / 1000).toFixed(2) + ' ms';
  };
  var SL_T = SL_ROWS.map(slTime);
  var SL_W = SL_ROWS.map(function (r) { return Math.log(r) / Math.log(SL_N); });
  must(SL_C42.join() === '1,2,3,4,5,6' && SL_HIT.join() === '3,4,5' && SL_STOP === 6 &&
    SL_T.join('|') === '2.4 s|1.4 ms|1.4 ms|0.04 ms', 'slow query data');

  var SL_LBL = ['no index', 'idx_cust', 'idx_cust_time + DATE()', 'idx_cust_time + range'];
  var SL_TN = ['red', 'amber', 'amber', 'green'];
  var slBar = function (k) {
    return I(P + 'sl-b' + k, 20, 246 + k * 34, '<span class="dsq-p-bl">' + SL_LBL[k] + '</span><span class="dsq-p-bar"><i id="' + P + 'sl-b' + k + 'f"></i></span>' +
      '<b class="dsq-p-bv" id="' + P + 'sl-b' + k + 'v">–</b>', { w: 400, h: 28, cls: 'dsq-p-prow ' + SL_TN[k] + ' hidden' });
  };
  var slSet = function (a, k) {
    a.show(P + 'sl-b' + k);
    a.css(P + 'sl-b' + k + 'f', 'width', (SL_W[k] * 100).toFixed(1) + '%');
    a.set(P + 'sl-b' + k + 'v', fmt(SL_ROWS[k]));
  };
  var SL_PLAN = ['Seq Scan on orders', 'Index Scan · idx_cust', 'Index Scan · idx_cust_time', 'Index Scan · idx_cust_time'];
  var slPlan = function (a, k) {
    a.set(P + 'sl-pp', SL_PLAN[k]);
    a.set(P + 'sl-pr', fmt(SL_ROWS[k]));
    a.set(P + 'sl-pt', '≈ ' + SL_T[k]);
    tone(a, P + 'sl-plan', SL_TN[k]);
  };
  var SL_LROWS = SL_LEAF.map(function (e, k) { return 'sl-l-r' + k; }).join(' ');

  S.push({
    level: 'pro', id: 'sq-slow-query', title: 'Slow Query: Reading the Plan', pillar: 'Performance', file: 'tune.sql',
    tag: 'A page is slow. <b>EXPLAIN</b> shows why, a <b>composite index</b> fixes it, and a function on the column quietly breaks it.',
    code: [
      '-- My orders page: 2.4 s, 200,000 rows',
      'EXPLAIN ANALYZE',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 42',
      "  AND DATE(created_at) = '2026-03-14';",
      '-- Seq Scan on orders  rows=200000',
      '',
      'CREATE INDEX idx_cust',
      '  ON orders(customer_id);',
      '-- Index Scan  rows=120',
      '',
      'CREATE INDEX idx_cust_time',
      '  ON orders(customer_id, created_at);',
      '-- still rows=120: DATE() hides the column',
      '',
      '-- rewrite: a range on the bare column',
      'SELECT id, total FROM orders',
      'WHERE customer_id = 42',
      "  AND created_at >= '2026-03-14'",
      "  AND created_at <  '2026-03-15';",
      '-- Index Scan on idx_cust_time  rows=3',
      'DROP INDEX idx_cust;  -- now redundant'
    ].join('\n'),
    html: svg() +
      I(P + 'sl-p0', 20, 20, 'customer_id = 42', { cls: 'chip purple hidden' }) +
      I(P + 'sl-p1', 176, 20, 'DATE(created_at) = 03-14', { cls: 'chip purple hidden' }) +
      I(P + 'sl-plan', 20, 66, '<div class="hd">EXPLAIN ANALYZE</div>' +
        field('plan', 'sl-pp') + field('rows read', 'sl-pr') + field('time', 'sl-pt'), { w: 400, cls: 'card gray dsq-p-card hidden' }) +
      I(P + 'sl-bl', 20, 222, 'rows read per run (log scale)', { cls: 'label hidden' }) +
      range(4).map(slBar).join('') +
      tbl(P + 'sl-l', 440, 24, 'idx_cust_time · a slice', [['customer_id', 104], ['created_at', 124]],
        SL_LEAF.map(function (e) { return ['' + e[0], '03-' + pad2(e[1]) + ' ' + e[2]]; }), { cls: 'amber hidden' }) +
      I(P + 'sl-scan', 424, rowY(24, 1) - 11, '▶', { cls: 'scanner hidden' }) +
      I(P + 'sl-seek', 676, rowY(24, SL_HIT[0]) - 13, 'seek', { cls: 'chip green hidden' }) +
      I(P + 'sl-stop', 676, rowY(24, SL_STOP) - 13, 'stop', { cls: 'chip gray hidden' }) +
      I(P + 'sl-drop', 440, 350, 'DROP idx_cust: one index less to update on every INSERT', { w: 340, cls: 'chip blue dsq-p-wrap hidden' }) +
      I(P + 'sl-rule', 440, 350, 'Equality columns first, range column last', { w: 340, cls: 'chip green dsq-p-wrap hidden' }) +
      moral('sl-moral', 392, 'Read the plan: keep indexed columns bare, equality first, range last'),
    steps: [
      { line: 0, say: 'Lumen Market’s “My orders” page takes <b>' + SL_T[0] + '</b>. It runs one query on a table of <b>' + fmt(SL_N) + '</b> orders.', run: function (a) {
        a.show(q('sl-p0 sl-p1 sl-plan'));
      }, wait: 2600 },
      { line: [1, 2, 3, 4, 5], say: '<code>EXPLAIN ANALYZE</code> runs the query and shows its plan: a <b>Seq Scan</b> that reads all ' + fmt(SL_N) + ' rows to return ' + SL_HIT.length + '.', run: function (a) {
        slPlan(a, 0);
        a.show(P + 'sl-bl');
        slSet(a, 0);
      }, wait: 3000 },
      { line: [7, 8, 9], say: 'An index on <code>customer_id</code> jumps straight to customer 42: <b>' + SL_CUST + '</b> rows read, and each one is then checked for the date.', run: function (a) {
        slPlan(a, 1);
        slSet(a, 1);
      }, wait: 2800 },
      { line: [11, 12], say: 'A <b>composite index</b> sorts by <code>customer_id</code>, then by <code>created_at</code>. Here is a slice of it.', run: function (a) {
        a.show(P + 'sl-l');
        a.add(q('sl-l-h0 sl-l-h1'), 'hl');
      }, wait: 2600 },
      { line: [3, 4, 13], say: 'Yet the plan still reads <b>' + SL_CUST + '</b> rows. The index holds raw timestamps, and <code>DATE()</code> hides them, so only <code>customer_id</code> narrows the search.', run: function (a) {
        a.rm(q('sl-l-h0 sl-l-h1'), 'hl'); a.add(q('sl-l-h0'), 'hl');
        tone(a, P + 'sl-p1', 'red'); a.flash(P + 'sl-p1', 'shake');
        a.show(P + 'sl-scan');
        SL_C42.forEach(function (k, n) {
          a.later(150 + n * 260, function () {
            a.move(P + 'sl-scan', 424, rowY(24, k) - 11);
            a.add(q('sl-l-r' + k), 'scan');
          });
        });
        slPlan(a, 2);
        slSet(a, 2);
      }, wait: 3400 },
      { line: [15, 16, 17, 18, 19], say: 'Rewrite the date test as a <b>range on the bare column</b>: from midnight on the 14th up to, but not including, the 15th.', run: function (a) {
        a.rm(q(SL_LROWS), 'scan hit');
        a.hide(P + 'sl-scan');
        a.set(P + 'sl-p1', '03-14 ≤ created_at &lt; 03-15');
        tone(a, P + 'sl-p1', 'green');
        a.add(q('sl-l-h1'), 'hl');
      }, wait: 2800 },
      { line: [16, 17, 18, 19, 20], say: 'Now the database <b>seeks</b> to (42, 03-14) and reads until the range ends: <b>' + SL_HIT.length + ' rows</b>, about ' + SL_T[3] + '.', run: function (a) {
        a.show(q('sl-scan sl-seek'));
        SL_HIT.forEach(function (k, n) {
          a.later(150 + n * 300, function () {
            a.move(P + 'sl-scan', 424, rowY(24, k) - 11);
            a.add(q('sl-l-r' + k), 'hit');
          });
        });
        a.later(150 + SL_HIT.length * 300, function () {
          a.move(P + 'sl-scan', 424, rowY(24, SL_STOP) - 11);
          a.show(P + 'sl-stop');
        });
        slPlan(a, 3);
        slSet(a, 3);
      }, wait: 3400 },
      { line: 21, say: 'Keep one index, not two: <code>idx_cust_time</code> also serves lookups by customer alone, and every extra index slows each INSERT.', run: function (a) {
        a.show(P + 'sl-drop');
        a.add(P + 'sl-b1', 'dim');
      }, wait: 3000 },
      { line: [11, 12], say: 'The rule for composite indexes: <b>equality columns first, the range column last</b>, and never wrap an indexed column in a function.', run: function (a) {
        a.hide(P + 'sl-drop');
        a.show(P + 'sl-rule');
      }, wait: 3000 },
      { say: 'Measure with the plan, not with guesses: ' + fmt(SL_N) + ' rows read became ' + SL_HIT.length + '.', run: function (a) {
        a.show(P + 'sl-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Data migration without downtime ======================= */
  var MG_N = 1200000;       /* customers */
  var MG_US = 75;           /* microseconds to update one row (holds its lock) */
  var MG_TIMEOUT = 1;       /* app gives up waiting for a lock after 1 s */
  var MG_PAUSE = 0.25;      /* seconds between batches */
  var MG_CRASH = 57;        /* the job dies after this batch */
  var MG_SIZES = [1000, 10000, 100000];
  var MG_PLAN = MG_SIZES.map(function (b) {
    var n = MG_N / b, lock = b * MG_US / 1e6;
    return { b: b, n: n, lock: lock, min: n * (lock + MG_PAUSE) / 60, ok: lock < MG_TIMEOUT };
  });
  var MG_BIG = MG_N * MG_US / 1e6;
  var MG_PICK = MG_PLAN.reduce(function (best, p, k) { return p.ok ? k : best; }, -1);
  var MG_BATCHES = MG_PLAN[MG_PICK].n;
  var mgLock = function (s) { return (+s.toFixed(3)) + ' s'; };
  must(MG_BIG === 90 && MG_PICK === 1 && MG_BATCHES === 120 && MG_SIZES[MG_PICK] === 10000 &&
    MG_PLAN.map(function (p) { return p.n; }).join() === '1200,120,12' &&
    MG_PLAN.map(function (p) { return mgLock(p.lock); }).join('|') === '0.075 s|0.75 s|7.5 s' &&
    MG_PLAN.map(function (p) { return p.min.toFixed(1); }).join() === '6.5,2.0,1.6' &&
    MG_CRASH === 57 && MG_CRASH < MG_BATCHES, 'migration data');

  var MG_ROWS = [['1', 'Ana Sousa'], ['2', 'Ben Okoro'], ['3', 'Cai Lin'], ['4', 'Dev Rao'], ['5', 'Eva Holm']];
  var MG_PH = [['1 · expand', 'add column'], ['2 · dual-write', 'app writes both'], ['3 · backfill', 'batches'],
    ['4 · verify', 'count NULLs'], ['5 · contract', 'drop old column']];
  var mgPhase = function (a, k, t, small) {
    tone(a, P + 'mg-ph' + k, t);
    if (small) a.set(P + 'mg-ph' + k + 's', small);
  };
  var mgFill = function (a, k) {
    a.set(P + 'mg-t-r' + k + '-c2', MG_ROWS[k][1]);
    a.rm(P + 'mg-t-r' + k + '-c2', 'null');
  };
  var mgProg = function (a, n, t) {
    a.css(P + 'mg-pf', 'width', (n / MG_BATCHES * 100).toFixed(1) + '%');
    a.set(P + 'mg-pv', n + ' / ' + MG_BATCHES);
    tone(a, P + 'mg-prog', t);
  };
  var mgInfo = function (a, text, t) { a.show(P + 'mg-info'); a.set(P + 'mg-info', text); tone(a, P + 'mg-info', t); };

  S.push({
    level: 'pro', id: 'sq-data-migration', title: 'Live Data Migration', pillar: 'Schema change', file: 'migrate.sql',
    tag: 'Change a busy table without downtime: <b>expand</b>, backfill in <b>small batches</b>, verify, then <b>contract</b>.',
    code: [
      '-- 1) expand: nullable, no default',
      'ALTER TABLE customers',
      '  ADD COLUMN full_name TEXT;',
      '-- 2) deploy: app writes both columns',
      '',
      '-- 3) backfill in batches of 10,000',
      'UPDATE customers',
      '  SET full_name = name',
      'WHERE id > :last AND id <= :last + 10000',
      '  AND full_name IS NULL;',
      '-- repeat x120, short pause between',
      '',
      '-- 4) verify, then tighten',
      'SELECT COUNT(*) FROM customers',
      'WHERE full_name IS NULL;  -- must be 0',
      'ALTER TABLE customers',
      '  ALTER COLUMN full_name SET NOT NULL;',
      '',
      '-- 5) contract: when no code reads name',
      'ALTER TABLE customers DROP COLUMN name;'
    ].join('\n'),
    html: svg() +
      MG_PH.map(function (ph, k) {
        return I(P + 'mg-ph' + k, 16 + k * 154, 16, '<b>' + ph[0] + '</b><small id="' + P + 'mg-ph' + k + 's">' + ph[1] + '</small>',
          { w: 144, h: 56, cls: 'dsq-p-stg gray hidden' });
      }).join('') +
      tbl(P + 'mg-t', 16, 92, 'customers · sample rows', [['id', 50], ['name', 104], ['full_name', 116]],
        MG_ROWS.map(function (r) { return [r[0], r[1], 'NULL']; }), { cls: 'blue hidden', rc: ['', '', '', '', 'hidden'], cc: ['', '', 'null'] }) +
      I(P + 'mg-prog', 16, 308, '<div class="hd">backfill · batches</div><div class="dsq-p-pbar"><span class="dsq-p-bar"><i id="' + P + 'mg-pf"></i></span>' +
        '<b id="' + P + 'mg-pv">0 / ' + MG_BATCHES + '</b></div>', { w: 270, cls: 'card gray dsq-p-card hidden' }) +
      I(P + 'mg-big', 306, 92, '<div class="hd">one big UPDATE</div>' +
        '<div class="field"><i>rows locked</i><b>' + fmt(MG_N) + '</b></div>' +
        '<div class="field"><i>lock held</i><b>≈ ' + MG_BIG + ' s</b></div>' +
        '<div class="field"><i>checkout waits at most</i><b>' + MG_TIMEOUT + ' s</b></div>' +
        '<div class="dsq-p-verdict">checkouts fail for ' + MG_BIG + ' s</div>', { w: 474, cls: 'card red dsq-p-card hidden' }) +
      tbl(P + 'mg-b', 306, 92, 'choose a batch size', [['batch', 96], ['batches', 88], ['lock each', 104], ['total', 96], ['&lt; 1 s', 64]],
        MG_PLAN.map(function (p) { return [fmt(p.b), fmt(p.n), mgLock(p.lock), p.min.toFixed(1) + ' min', p.ok ? '✓' : '✕']; }), { cls: 'purple hidden' }) +
      I(P + 'mg-info', 306, 312, '–', { w: 474, cls: 'chip blue dsq-p-wrap hidden' }) +
      moral('mg-moral', 392, 'Expand, backfill in small batches, verify, then contract'),
    steps: [
      { line: [0, 1, 2], say: 'Lumen Market renames <code>name</code> to <code>full_name</code> on a live table of <b>' + fmt(MG_N) + '</b> customers. Step 1, <b>expand</b>: add the new column, nullable, with no default, which needs no table rewrite.', run: function (a) {
        a.show(q('mg-ph0 mg-ph1 mg-ph2 mg-ph3 mg-ph4 mg-t'));
        mgPhase(a, 0, 'green', 'done in ms');
        a.add(P + 'mg-t-h2', 'hl');
      }, wait: 3400 },
      { line: 3, say: '<b>Dual-write</b>: deploy app code that fills <b>both</b> columns. New customers such as Eva arrive complete.', run: function (a) {
        a.rm(P + 'mg-t-h2', 'hl');
        mgPhase(a, 1, 'green', 'app writes both');
        a.show(P + 'mg-t-r4');
        mgFill(a, 4);
        a.add(P + 'mg-t-r4', 'hit');
      }, wait: 2800 },
      { line: [6, 7], say: 'Now the old rows. One big UPDATE would lock all ' + fmt(MG_N) + ' rows for about <b>' + MG_BIG + ' s</b>, but checkout gives up after <b>' + MG_TIMEOUT + ' s</b>.', run: function (a) {
        a.rm(P + 'mg-t-r4', 'hit');
        mgPhase(a, 2, 'amber', 'batches');
        a.show(P + 'mg-big');
        a.flash(P + 'mg-big', 'shake');
      }, wait: 3200 },
      { line: [5, 8, 10], say: 'So update in <b>batches</b>. Bigger batches finish sooner but hold locks longer. Pick the largest batch whose lock stays under 1 s: <b>' + fmt(MG_SIZES[MG_PICK]) + '</b>.', run: function (a) {
        a.hide(P + 'mg-big');
        a.show(P + 'mg-b');
        MG_PLAN.forEach(function (p, k) { a.add(P + 'mg-b-r' + k + '-c4', p.ok ? 'ok' : 'bad'); });
        a.add(P + 'mg-b-r' + MG_PICK, 'hit');
        a.add(P + 'mg-b-r' + (MG_SIZES.length - 1) + '-c2', 'bad');
        mgInfo(a, 'Batch of 10,000: 120 batches, 0.75 s lock each', 'purple');
      }, wait: 3600 },
      { line: [6, 7, 8, 9], say: 'The job runs batch after batch, with a short pause so other queries get through. After batch <b>' + MG_CRASH + '</b> the job crashes.', run: function (a) {
        a.show(P + 'mg-prog');
        mgProg(a, MG_CRASH, 'red');
        a.later(300, function () { mgFill(a, 0); });
        a.later(600, function () { mgFill(a, 1); });
        a.later(800, function () { mgInfo(a, 'Job crashed after batch 57. Half the rows are done.', 'red'); });
      }, wait: 3000 },
      { line: [9, 10], say: 'Just run it again. <code>full_name IS NULL</code> skips rows that are done, so a rerun is safe. It finishes at <b>' + MG_BATCHES + ' / ' + MG_BATCHES + '</b>.', run: function (a) {
        mgProg(a, MG_BATCHES, 'green');
        a.later(300, function () { mgFill(a, 2); });
        a.later(600, function () { mgFill(a, 3); });
        mgInfo(a, 'Rerun: finished rows are skipped, no double work', 'green');
        mgPhase(a, 2, 'green', MG_BATCHES + ' / ' + MG_BATCHES);
      }, wait: 3000 },
      { line: [12, 13, 14], say: '<b>Verify</b> before you rely on it: zero rows still have a NULL <code>full_name</code>.', run: function (a) {
        mgPhase(a, 3, 'green', '0 NULLs ✓');
        mgInfo(a, 'Rows with NULL full_name: 0 ✓', 'green');
        a.add(P + 'mg-t-h2', 'hl');
      }, wait: 2800 },
      { line: [15, 16], say: 'Now add <code>NOT NULL</code> and switch reads to <code>full_name</code>. Every row has a value and every writer fills it.', run: function (a) {
        mgInfo(a, 'full_name is NOT NULL, and the app reads it', 'blue');
      }, wait: 2800 },
      { line: [18, 19], say: '<b>Contract</b>: once no deployed code reads <code>name</code>, drop it. Until this step, every change could be rolled back.', run: function (a) {
        a.add(q('mg-t-h1 mg-t-r0-c1 mg-t-r1-c1 mg-t-r2-c1 mg-t-r3-c1 mg-t-r4-c1'), 'dsq-p-gone');
        mgPhase(a, 4, 'green', 'name dropped');
        mgInfo(a, 'Old column dropped: the rename is complete', 'green');
      }, wait: 3000 },
      { say: 'Each step is small, safe to repeat and easy to undo, so the shop never goes offline.', run: function (a) {
        a.show(P + 'mg-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Deadlock at checkout ======================= */
  var DL_SKU = ['mug', 'tea'];
  var DL_Q0 = [10, 5];
  var DL_T1 = [0, 1];       /* T1 locks mug, then tea */
  var DL_T2 = [1, 0];       /* T2 locks tea, then mug */
  var DL_WAIT = 1;          /* seconds before the deadlock check runs */
  /* replay the story on the stock numbers */
  var dlQ = DL_Q0.slice();
  dlQ[DL_T1[0]]--; var DL_S1 = dlQ.slice();          /* T1 takes mug */
  dlQ[DL_T2[0]]--; var DL_S2 = dlQ.slice();          /* T2 takes tea */
  dlQ[DL_T2[0]]++; var DL_S3 = dlQ.slice();          /* T2 is the victim: rolled back */
  dlQ[DL_T1[1]]--; var DL_S4 = dlQ.slice();          /* T1 takes tea, commits */
  DL_T2.forEach(function (k) { dlQ[k]--; }); var DL_S5 = dlQ.slice(); /* retry of T2 */
  must(DL_S1.join() === '9,5' && DL_S2.join() === '9,4' && DL_S3.join() === '9,5' && DL_S4.join() === '9,4' &&
    DL_S5.join() === '8,3' && DL_S5[0] === DL_Q0[0] - 2 && DL_S5[1] === DL_Q0[1] - 2, 'deadlock data');

  var dlQty = function (a, s, cls) {
    DL_SKU.forEach(function (x, k) {
      a.set(P + 'dl-s-r' + k + '-c1', '' + s[k]);
      a.rm(P + 'dl-s-r' + k + '-c1', 'pend ok bad'); if (cls) a.add(P + 'dl-s-r' + k + '-c1', cls);
    });
  };
  var dlLock = function (a, k, who) {
    a.set(P + 'dl-s-r' + k + '-c2', who || '–');
    tone(a, P + 'dl-s-r' + k + '-c2', who === 'T1' ? 'blue' : who === 'T2' ? 'purple' : null);
  };
  var dlOp = function (a, id, text, t) { a.set(P + id + 's', text); tone(a, P + id, t); };
  var dlCard = function (id, x, title, ops, t) {
    return I(P + id, x, 48, '<div class="hd">' + title + '</div>' + ops.map(function (o, k) {
      return '<div class="dsq-p-op gray" id="' + P + id + 'o' + k + '"><b id="' + P + id + 'o' + k + 'l">' + o + '</b><small id="' + P + id + 'o' + k + 's">–</small></div>';
    }).join(''), { w: 236, cls: 'card ' + t + ' dsq-p-card hidden' });
  };

  S.push({
    level: 'pro', id: 'sq-deadlock', title: 'Deadlock at Checkout', pillar: 'Concurrency', file: 'checkout.sql',
    tag: 'Two checkouts lock the same rows in <b>opposite order</b> and wait for each other forever. Lock in one fixed order, and retry the victim.',
    code: [
      '-- T1: order 501 · mug, then tea',
      'BEGIN;',
      'UPDATE stock SET qty = qty - 1',
      "  WHERE sku = 'mug';   -- locks mug",
      'UPDATE stock SET qty = qty - 1',
      "  WHERE sku = 'tea';   -- waits for T2",
      'COMMIT;',
      '',
      '-- T2: order 502 · tea, then mug',
      'BEGIN;',
      'UPDATE stock SET qty = qty - 1',
      "  WHERE sku = 'tea';   -- locks tea",
      'UPDATE stock SET qty = qty - 1',
      "  WHERE sku = 'mug';   -- waits for T1",
      '-- ERROR: deadlock detected, retry T2',
      '',
      '-- fix: lock rows first, in one order',
      'BEGIN;',
      'SELECT sku FROM stock',
      "  WHERE sku IN ('mug', 'tea')",
      '  ORDER BY sku FOR UPDATE;',
      'UPDATE stock SET qty = qty - 1',
      "  WHERE sku IN ('mug', 'tea');",
      'COMMIT;'
    ].join('\n'),
    html: svg(
      wire(P + 'dl-w1', 'M 258 96 C 360 50, 440 50, 542 96') +
      wire(P + 'dl-w2', 'M 668 196 C 668 330, 138 330, 138 196')) +
      dlCard('dl-a', 20, 'T1 · order 501', ['UPDATE mug', 'UPDATE tea', 'COMMIT'], 'blue') +
      dlCard('dl-b', 544, 'T2 · order 502', ['UPDATE tea', 'UPDATE mug', 'COMMIT'], 'purple') +
      tbl(P + 'dl-s', 287, 118, 'stock', [['sku', 70], ['qty', 60], ['locked by', 96]],
        DL_SKU.map(function (x, k) { return [x, '' + DL_Q0[k], '–']; }), { cls: 'amber hidden' }) +
      I(P + 'dl-l1', 330, 22, 'T1 waits for T2', { w: 140, cls: 'chip red dsq-p-center hidden' }) +
      I(P + 'dl-l2', 330, 278, 'T2 waits for T1', { w: 140, cls: 'chip red dsq-p-center hidden' }) +
      I(P + 'dl-info', 150, 338, '–', { w: 500, cls: 'chip blue dsq-p-wrap dsq-p-center hidden' }) +
      moral('dl-moral', 392, 'Lock rows in one fixed order, and be ready to retry'),
    steps: [
      { line: [0, 8], say: 'Two checkouts arrive at the same moment. T1 buys a mug and tea; T2 buys tea and a mug, <b>in the opposite order</b>.', run: function (a) {
        a.show(q('dl-a dl-b dl-s'));
      }, wait: 2800 },
      { line: [1, 2, 3], say: 'T1 updates the mug row. It now holds a <b>row lock</b> on mug until it commits.', run: function (a) {
        a.send(P + 'dl-ao0', P + 'dl-s-r0', '−1');
        a.later(600, function () { dlQty(a, DL_S1, null); a.add(P + 'dl-s-r0-c1', 'pend'); dlLock(a, 0, 'T1'); });
        dlOp(a, 'dl-ao0', '✓ locked', 'green');
      }, wait: 2600 },
      { line: [9, 10, 11], say: 'At the same time T2 updates the tea row and locks it.', run: function (a) {
        a.send(P + 'dl-bo0', P + 'dl-s-r1', '−1');
        a.later(600, function () { dlQty(a, DL_S2, null); a.add(q('dl-s-r0-c1 dl-s-r1-c1'), 'pend'); dlLock(a, 1, 'T2'); });
        dlOp(a, 'dl-bo0', '✓ locked', 'green');
      }, wait: 2600 },
      { line: [4, 5], say: 'T1 now needs tea, but T2 holds it. T1 <b>waits</b>.', run: function (a) {
        dlOp(a, 'dl-ao1', 'waiting…', 'amber');
        a.draw(P + 'dl-w1'); a.show(P + 'dl-l1');
      }, wait: 2600 },
      { line: [12, 13], say: 'T2 needs mug, but T1 holds it. Each waits for the other: a <b>cycle</b>, so neither can ever finish.', run: function (a) {
        dlOp(a, 'dl-bo1', 'waiting…', 'amber');
        a.draw(P + 'dl-w2'); a.show(P + 'dl-l2');
        a.add(q('dl-w1 dl-w2'), 'dsq-p-hotw');
        a.later(500, function () { a.show(P + 'dl-info'); a.set(P + 'dl-info', 'Deadlock: a cycle of waits'); tone(a, P + 'dl-info', 'red'); });
      }, wait: 3000 },
      { line: 14, say: 'After ' + DL_WAIT + ' s of waiting, the database checks for cycles, picks a <b>victim</b> and aborts it. T2’s change is rolled back and its lock released.', run: function (a) {
        dlOp(a, 'dl-bo1', '✕ deadlock', 'red');
        dlOp(a, 'dl-bo0', 'rolled back', 'red');
        dlQty(a, DL_S3, null); a.add(P + 'dl-s-r0-c1', 'pend');
        dlLock(a, 1, null);
        a.rm(P + 'dl-w2', 'drawn dsq-p-hotw'); a.hide(P + 'dl-l2');
        a.set(P + 'dl-info', 'T2 is the victim: ERROR deadlock detected');
        a.flash(P + 'dl-b', 'shake');
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'T1 gets the tea lock, finishes and <b>commits</b>. Its locks are released.', run: function (a) {
        a.rm(P + 'dl-w1', 'drawn dsq-p-hotw'); a.hide(P + 'dl-l1');
        dlOp(a, 'dl-ao1', '✓ done', 'green');
        dlOp(a, 'dl-ao2', '✓ committed', 'green');
        dlQty(a, DL_S4, 'ok');
        dlLock(a, 0, null); dlLock(a, 1, null);
        a.set(P + 'dl-info', 'T1 committed: mug and tea each −1');
        tone(a, P + 'dl-info', 'blue');
      }, wait: 2800 },
      { line: 14, say: 'The app catches the error and <b>retries T2</b> from the start. Stock ends at mug ' + DL_S5[0] + ', tea ' + DL_S5[1] + ': both orders counted once.', run: function (a) {
        ['dl-bo0', 'dl-bo1', 'dl-bo2'].forEach(function (id) { dlOp(a, id, '✓ retry', 'green'); });
        dlQty(a, DL_S5, 'ok');
        a.set(P + 'dl-info', 'Retry of T2 succeeded: no order lost');
        tone(a, P + 'dl-info', 'green');
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23], say: 'The fix: every checkout locks its rows <b>first, sorted by sku</b>. Both start with mug, so the second one simply waits its turn. No cycle can form.', run: function (a) {
        a.text(P + 'dl-ao0l', 'LOCK mug, tea'); a.text(P + 'dl-bo0l', 'LOCK mug, tea');
        a.text(P + 'dl-ao1l', 'UPDATE both'); a.text(P + 'dl-bo1l', 'UPDATE both');
        dlOp(a, 'dl-ao0', '✓ first', 'green');
        dlOp(a, 'dl-bo0', 'queued ✓', 'amber');
        dlOp(a, 'dl-bo1', '✓ done', 'green');
        dlOp(a, 'dl-bo2', '✓ committed', 'green');
        a.set(P + 'dl-info', 'Same lock order: mug, then tea. A queue, not a cycle');
        tone(a, P + 'dl-info', 'green');
      }, wait: 3400 },
      { say: 'Deadlocks cannot always be avoided, so keep transactions short, lock in one order, and retry the victim.', run: function (a) {
        a.show(P + 'dl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sq-sales-report': {
      facts: [
        ['Grain', 'What one row of a table or result means: one order, one shipment, one day per store'],
        ['Fan-out', 'Joining a one-to-many relation repeats the “one” side once per match, so SUMs over it inflate'],
        ['Fix', 'Aggregate the “many” side to one row per key (CTE or subquery) before joining'],
        ['Reconcile', 'Compare report totals with a trusted source (ledger, row count) before you publish']
      ],
      pitfalls: [
        '<code>SUM(DISTINCT total)</code> as a quick fix: two different orders with the same total collapse into one.',
        'Joining two child tables at once (shipments <i>and</i> payments): rows multiply as shipments × payments per order.',
        'Trusting a number because the counts look right: here the shipment counts were correct while revenue was 50% too high.'
      ],
      uses: [
        'Monthly revenue, margin or KPI reports built from orders, lines, payments and shipments.',
        'Dashboards in BI tools, where a model join quietly changes the grain.',
        'Data quality tests: assert that the report total equals the source total.'
      ],
      interview: [
        { q: 'A revenue report is higher than the finance number. What do you check first?', a: 'The grain of each join. A one-to-many join repeats parent rows, so SUM over a parent column double counts. Count rows per key after the join, then pre-aggregate the child table.' },
        { q: 'Why is COUNT(DISTINCT order_id) fine but SUM(DISTINCT total) wrong?', a: 'DISTINCT applies to the values, not to the rows. Different orders can share a total, so SUM(DISTINCT) drops real money. Fix the grain instead.' },
        { q: 'How would you guard a report against this bug?', a: 'Add a reconciliation test: the report total must equal SUM(total) from the orders table for the same period, and alert when they differ.' }
      ]
    },
    'sq-slow-query': {
      facts: [
        ['EXPLAIN', 'Shows the plan the database chose; <code>EXPLAIN ANALYZE</code> also runs it and reports real rows and time'],
        ['Seq Scan vs Index Scan', 'A full read of the table versus a jump through an index to the matching rows'],
        ['Sargable', 'A condition the index can use: the bare column compared to a value or range'],
        ['Composite order', 'Equality columns first, then one range column; the index is sorted in that order']
      ],
      pitfalls: [
        'Functions or casts on an indexed column (<code>DATE(col)</code>, <code>LOWER(col)</code>) hide it from the index; use a range or an expression index.',
        'Adding an index for every slow query: each one costs disk space and slows every INSERT and UPDATE.',
        'Tuning with a tiny test table: the planner may prefer a full scan there and an index in production.'
      ],
      uses: [
        'Fixing slow pages found in the slow-query log or in monitoring.',
        'Reviewing new queries in code review with their plans.',
        'Dropping duplicate or unused indexes to speed up writes.'
      ],
      interview: [
        { q: 'Why might an index not be used?', a: 'The column is wrapped in a function or cast, the condition skips the first index column, the table is small, or the filter matches so many rows that a scan is cheaper.' },
        { q: 'Index (a, b) exists. Which queries can use it?', a: 'Filters on a, or on a and b. A filter on b alone usually cannot seek, because the index is sorted by a first.' },
        { q: 'How do you write a date filter that can use an index?', a: 'As a half-open range on the raw column: <code>col &gt;= day AND col &lt; next day</code>, instead of applying DATE() to the column.' }
      ]
    },
    'sq-data-migration': {
      facts: [
        ['Expand / contract', 'Add the new shape, run old and new side by side, move data, then remove the old shape'],
        ['Backfill in batches', 'Many small UPDATEs keep each lock short so normal traffic keeps flowing'],
        ['Idempotent step', 'Safe to run twice: <code>WHERE new_col IS NULL</code> skips finished rows'],
        ['Batch size rule', 'Largest batch whose lock time stays well under the app’s lock timeout']
      ],
      pitfalls: [
        'Adding a NOT NULL column with a computed default in one statement: some databases rewrite the whole table under a lock.',
        'Dropping the old column in the same release that stops writing it: servers still running the old code start failing.',
        'Paging the backfill with <code>OFFSET</code>: it gets slower each batch. Walk the primary key instead.'
      ],
      uses: [
        'Renaming or splitting columns on busy tables.',
        'Moving data into a new table, such as addresses out of customers.',
        'Changing a column type, for example INT ids to BIGINT.'
      ],
      interview: [
        { q: 'How do you rename a column with no downtime?', a: 'Add the new column, deploy code that writes both, backfill old rows in batches, verify, switch reads, and only then drop the old column.' },
        { q: 'Why batch a backfill instead of one UPDATE?', a: 'One UPDATE locks every row it touches until it commits and creates a huge transaction. Batches keep locks short, can pause and resume, and limit replication lag.' },
        { q: 'How do you choose the batch size?', a: 'Measure the time per row, then pick the largest batch whose lock time stays well under the app’s timeout. Watch load and replication lag while it runs.' }
      ]
    },
    'sq-deadlock': {
      facts: [
        ['Deadlock', 'Two or more transactions each hold a lock the other needs, so none can continue'],
        ['Detection', 'The database finds the cycle (after about 1 s in PostgreSQL) and aborts one transaction, the victim'],
        ['Prevention', 'Lock rows in one global order, for example <code>ORDER BY id FOR UPDATE</code>'],
        ['Retry', 'The victim’s work is fully rolled back, so the app can safely run it again']
      ],
      pitfalls: [
        'Treating the deadlock error as a bug report and showing it to the user, instead of retrying a few times.',
        'Long transactions that call slow services while holding row locks.',
        'Updating rows in the order the user added them to the cart, which differs between checkouts.'
      ],
      uses: [
        'Stock reservations, seat booking and money transfers between accounts.',
        'Batch jobs that update many rows while users edit the same rows.',
        'Reading deadlock reports in the database log to find which statements cycle.'
      ],
      interview: [
        { q: 'What is the difference between a deadlock and lock waiting?', a: 'Waiting ends when the other transaction commits. A deadlock is a cycle of waits that can never end on its own, so the database must abort one transaction.' },
        { q: 'How do you prevent deadlocks between transfers?', a: 'Always lock the two accounts in the same order, for example lower id first, and keep the transaction short.' },
        { q: 'Is it safe to retry a deadlock victim?', a: 'Yes, if you retry the whole transaction: the database rolled all of it back. Use a small number of retries with a short random backoff.' }
      ]
    }
  });
})();
