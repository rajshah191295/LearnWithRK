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
    level: 'pro', id: 'sq-sales-report', title: '売上レポート：結合のファンアウト', pillar: '報告', file: 'report.sql',
    tag: '注文を出荷と結合したレポートが<b>一部の注文を 2 回数えて</b>しまいます。粒度を見極め、先に集計し、信頼できる合計と照合します。',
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
      I(P + 'sr-ask', 16, 16, '経理：3 月の地域別売上', { cls: 'chip big blue hidden' }) +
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
      tbl(P + 'sr-rep', 556, 64, 'レポート', [['region', 72], ['revenue', 80], ['ships', 72]],
        REG.map(function (r) { return [r, '–', '–']; }), { cls: 'gray hidden' }) +
      I(P + 'sr-lg', 556, 196, '<div class="hd">経理の数字と照合</div>' +
        field('台帳', 'sr-lg-l') + field('レポート', 'sr-lg-r') + field('差額', 'sr-lg-d'), { w: 224, cls: 'card gray dsq-p-card hidden' }) +
      I(P + 'sr-grain', 326, 314, '', { cls: 'chip red hidden' }) +
      moral('sr-moral', 392, '粒度を把握する：結合の前に、キーごとに 1 行へ集計する'),
    steps: [
      { line: 0, say: 'Lumen Market の経理部門が 3 月の地域別売上を求めています。台帳によると、その月の売上は <b>' + SR_LEDGER + '</b>。', run: function (a) {
        a.show(q('sr-ask sr-o sr-lg'));
        a.set(P + 'sr-lg-l', '' + SR_LEDGER);
      }, wait: 2600 },
      { line: [4, 5], say: '一部の注文は複数の箱で出荷されます。注文 1 と 4 はそれぞれ <b>2 件の出荷</b>があります。', run: function (a) {
        a.show(q('sr-s'));
        SR_SPLIT.forEach(function (k) { a.add(q('sr-o-r' + k), 'scan'); });
        SR_SHIP.forEach(function (s, k) { if (SR_CNT[SR_ORD.indexOf(srOrd(s[1]))] > 1) a.add(q('sr-s-r' + k), 'scan'); });
      }, wait: 2600 },
      { line: [4, 5], say: 'JOIN は<b>一致したペアごとに 1 行</b>を返します。注文 1 と 4 は 2 回現れ、そのたびに注文の合計額がまるごと載ります。', run: function (a) {
        a.rm(q('sr-o-r0 sr-o-r1 sr-o-r2 sr-o-r3 sr-s-r0 sr-s-r1 sr-s-r2 sr-s-r3 sr-s-r4 sr-s-r5'), 'scan');
        a.show(q('sr-j'));
        SR_J1.forEach(function (o, k) {
          a.later(150 + k * 220, function () {
            a.show(q('sr-j-r' + k));
            if (SR_DUP.indexOf(k) >= 0) a.add(q('sr-j-r' + k), 'dsq-p-dup');
          });
        });
      }, wait: 3000 },
      { line: [1, 2, 3, 6], say: '<code>GROUP BY</code> が結合後の行を合計します：East <b>' + SR_V1[0].rev + '</b>、West <b>' + SR_V1[1].rev + '</b>。出荷件数（' + SR_V1[0].n + ' と ' + SR_V1[1].n + '）は正しく見えます。', run: function (a) {
        a.show(q('sr-rep'));
        a.send(P + 'sr-j', P + 'sr-rep', 'SUM');
        a.later(700, function () { srReport(a, SR_V1, null); });
      }, wait: 2800 },
      { line: 7, say: '送る前に照合します：レポートの合計は <b>' + SR_T1 + '</b>、経理の数字は <b>' + SR_LEDGER + '</b>。売上が <b>' + SR_OVER + ' 多すぎます (+' + SR_PCT + '%)</b>。', run: function (a) {
        a.set(P + 'sr-lg-r', '' + SR_T1);
        a.set(P + 'sr-lg-d', '+' + SR_OVER + ' (+' + SR_PCT + '%)');
        tone(a, P + 'sr-lg', 'red');
        srReport(a, SR_V1, 'bad');
        a.flash(P + 'sr-lg', 'shake');
      }, wait: 3000 },
      { line: [4, 5], say: 'なぜでしょうか？ 結合によって<b>粒度</b>が「注文ごとに 1 行」から「出荷ごとに 1 行」に変わったのです。余分な箱の数だけ、注文の合計額がコピーされました。', run: function (a) {
        a.text(P + 'sr-grain', '粒度：出荷ごとに 1 行 ✕'); tone(a, P + 'sr-grain', 'red'); a.show(P + 'sr-grain');
        a.flash(q(SR_DUP.map(function (k) { return 'sr-j-r' + k; }).join(' ')), 'shake');
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: '修正：まず出荷を<b>注文ごとに 1 行</b>にまとめます。CTE <code>ship</code> が注文ごとの箱の数を数えます。', run: function (a) {
        a.hide(q('sr-s')); a.show(q('sr-c'));
        SR_SPLIT.forEach(function (k) { a.add(q('sr-c-r' + k + '-c1'), 'hl'); });
      }, wait: 2800 },
      { line: [14, 15, 16, 17, 18, 19], say: 'これで結合は 1 対 1 です。4 件の注文に 4 行。East <b>' + SR_V2[0].rev + '</b>、West <b>' + SR_V2[1].rev + '</b>、そして出荷件数は変わりません。', run: function (a) {
        a.hide(q('sr-j')); a.show(q('sr-k'));
        a.text(P + 'sr-grain', '粒度：注文ごとに 1 行 ✓'); tone(a, P + 'sr-grain', 'green');
        a.send(P + 'sr-k', P + 'sr-rep', 'SUM', 'ok');
        a.later(700, function () { srReport(a, SR_V2, 'ok'); });
      }, wait: 3000 },
      { line: [20, 21], say: 'もう一度照合します：レポートの合計は <b>' + SR_T2 + '</b> で、台帳とぴったり一致します。差額：0。', run: function (a) {
        a.set(P + 'sr-lg-r', '' + SR_T2);
        a.set(P + 'sr-lg-d', '0 ✓');
        tone(a, P + 'sr-lg', 'green');
        a.add(P + 'sr-lg', 'glow');
      }, wait: 2800 },
      { say: 'レポートを信頼する前に「1 行は何を表すのか？」を問い、すでに信頼できる合計と比べましょう。', run: function (a) {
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

  var SL_LBL = ['インデックスなし', 'idx_cust', 'idx_cust_time + DATE()', 'idx_cust_time + 範囲'];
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
    level: 'pro', id: 'sq-slow-query', title: '遅いクエリ：実行計画を読む', pillar: 'パフォーマンス', file: 'tune.sql',
    tag: 'ページが遅いとき、<b>EXPLAIN</b> が原因を示し、<b>複合インデックス</b>が解決します。ただし列に関数をかけると、知らないうちに効かなくなります。',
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
        field('実行計画', 'sl-pp') + field('読んだ行数', 'sl-pr') + field('時間', 'sl-pt'), { w: 400, cls: 'card gray dsq-p-card hidden' }) +
      I(P + 'sl-bl', 20, 222, '1 回の実行で読んだ行数（対数目盛）', { cls: 'label hidden' }) +
      range(4).map(slBar).join('') +
      tbl(P + 'sl-l', 440, 24, 'idx_cust_time · 一部分', [['customer_id', 104], ['created_at', 124]],
        SL_LEAF.map(function (e) { return ['' + e[0], '03-' + pad2(e[1]) + ' ' + e[2]]; }), { cls: 'amber hidden' }) +
      I(P + 'sl-scan', 424, rowY(24, 1) - 11, '▶', { cls: 'scanner hidden' }) +
      I(P + 'sl-seek', 676, rowY(24, SL_HIT[0]) - 13, 'シーク', { cls: 'chip green hidden' }) +
      I(P + 'sl-stop', 676, rowY(24, SL_STOP) - 13, '停止', { cls: 'chip gray hidden' }) +
      I(P + 'sl-drop', 440, 350, 'DROP idx_cust：INSERT のたびに更新するインデックスが 1 つ減る', { w: 340, cls: 'chip blue dsq-p-wrap hidden' }) +
      I(P + 'sl-rule', 440, 350, '等価条件の列を先に、範囲条件の列を最後に', { w: 340, cls: 'chip green dsq-p-wrap hidden' }) +
      moral('sl-moral', 392, '実行計画を読む：インデックス列はそのまま、等価条件が先、範囲が最後'),
    steps: [
      { line: 0, say: 'Lumen Market の「注文履歴」ページの表示に <b>' + SL_T[0] + '</b> かかります。実行しているのは <b>' + fmt(SL_N) + '</b> 件の注文を持つテーブルへの 1 つのクエリです。', run: function (a) {
        a.show(q('sl-p0 sl-p1 sl-plan'));
      }, wait: 2600 },
      { line: [1, 2, 3, 4, 5], say: '<code>EXPLAIN ANALYZE</code> はクエリを実行し、その実行計画を表示します：<b>Seq Scan</b> で全 ' + fmt(SL_N) + ' 行を読み、返す行数は ' + SL_HIT.length + '.', run: function (a) {
        slPlan(a, 0);
        a.show(P + 'sl-bl');
        slSet(a, 0);
      }, wait: 3000 },
      { line: [7, 8, 9], say: '<code>customer_id</code> のインデックスなら顧客 42 に直接たどり着けます：読む行は <b>' + SL_CUST + '</b> 行で、その 1 行ずつについて日付を確認します。', run: function (a) {
        slPlan(a, 1);
        slSet(a, 1);
      }, wait: 2800 },
      { line: [11, 12], say: '<b>複合インデックス</b>は <code>customer_id</code> で並べ、次に <code>created_at</code> で並べます。これはその一部分です。', run: function (a) {
        a.show(P + 'sl-l');
        a.add(q('sl-l-h0 sl-l-h1'), 'hl');
      }, wait: 2600 },
      { line: [3, 4, 13], say: 'それでも実行計画は <b>' + SL_CUST + '</b> 行を読みます。インデックスは生のタイムスタンプを保持していますが、<code>DATE()</code> がそれを隠すので、検索を絞り込めるのは <code>customer_id</code> だけです。', run: function (a) {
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
      { line: [15, 16, 17, 18, 19], say: '日付の条件を<b>列そのままの範囲条件</b>に書き換えます：14 日の 0 時から、15 日を含まない直前までです。', run: function (a) {
        a.rm(q(SL_LROWS), 'scan hit');
        a.hide(P + 'sl-scan');
        a.set(P + 'sl-p1', '03-14 ≤ created_at &lt; 03-15');
        tone(a, P + 'sl-p1', 'green');
        a.add(q('sl-l-h1'), 'hl');
      }, wait: 2800 },
      { line: [16, 17, 18, 19, 20], say: 'これでデータベースは (42, 03-14) へ<b>シーク</b>し、範囲の終わりまで読みます：<b>' + SL_HIT.length + ' 行</b>、約 ' + SL_T[3] + '.', run: function (a) {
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
      { line: 21, say: 'インデックスは 2 つではなく 1 つで十分です：<code>idx_cust_time</code> は顧客だけでの検索にも使えます。そしてインデックスが増えるたびに、各 INSERT が遅くなります。', run: function (a) {
        a.show(P + 'sl-drop');
        a.add(P + 'sl-b1', 'dim');
      }, wait: 3000 },
      { line: [11, 12], say: '複合インデックスのルール：<b>等価条件の列が先、範囲条件の列が最後</b>。そしてインデックス列を関数で包まないこと。', run: function (a) {
        a.hide(P + 'sl-drop');
        a.show(P + 'sl-rule');
      }, wait: 3000 },
      { say: '推測ではなく実行計画で測りましょう：読む行数は ' + fmt(SL_N) + ' → ' + SL_HIT.length + '.', run: function (a) {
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
  var MG_PH = [['1 · 拡張', '列を追加'], ['2 · 二重書き込み', 'アプリが両方に書き込み'], ['3 · バックフィル', 'バッチ'],
    ['4 · 検証', 'NULL を数える'], ['5 · 縮小', '古い列を削除']];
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
    level: 'pro', id: 'sq-data-migration', title: '稼働中のデータ移行', pillar: 'スキーマ変更', file: 'migrate.sql',
    tag: '忙しいテーブルを停止なしで変更します：<b>拡張（expand）</b>し、<b>小さなバッチ</b>でバックフィルし、検証してから<b>縮小（contract）</b>します。',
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
      tbl(P + 'mg-t', 16, 92, 'customers · サンプル行', [['id', 50], ['name', 104], ['full_name', 116]],
        MG_ROWS.map(function (r) { return [r[0], r[1], 'NULL']; }), { cls: 'blue hidden', rc: ['', '', '', '', 'hidden'], cc: ['', '', 'null'] }) +
      I(P + 'mg-prog', 16, 308, '<div class="hd">バックフィル · バッチ</div><div class="dsq-p-pbar"><span class="dsq-p-bar"><i id="' + P + 'mg-pf"></i></span>' +
        '<b id="' + P + 'mg-pv">0 / ' + MG_BATCHES + '</b></div>', { w: 270, cls: 'card gray dsq-p-card hidden' }) +
      I(P + 'mg-big', 306, 92, '<div class="hd">1 回の大きな UPDATE</div>' +
        '<div class="field"><i>ロックされる行</i><b>' + fmt(MG_N) + '</b></div>' +
        '<div class="field"><i>ロック保持時間</i><b>≈ ' + MG_BIG + ' s</b></div>' +
        '<div class="field"><i>チェックアウトの最大待ち時間</i><b>' + MG_TIMEOUT + ' s</b></div>' +
        '<div class="dsq-p-verdict">チェックアウトの失敗が続く時間 ' + MG_BIG + ' s</div>', { w: 474, cls: 'card red dsq-p-card hidden' }) +
      tbl(P + 'mg-b', 306, 92, 'バッチサイズを選ぶ', [['バッチサイズ', 96], ['バッチ', 88], ['1 回のロック', 104], ['total', 96], ['&lt; 1 s', 64]],
        MG_PLAN.map(function (p) { return [fmt(p.b), fmt(p.n), mgLock(p.lock), p.min.toFixed(1) + ' 分', p.ok ? '✓' : '✕']; }), { cls: 'purple hidden' }) +
      I(P + 'mg-info', 306, 312, '–', { w: 474, cls: 'chip blue dsq-p-wrap hidden' }) +
      moral('mg-moral', 392, '拡張し、小さなバッチでバックフィルし、検証してから縮小する'),
    steps: [
      { line: [0, 1, 2], say: 'Lumen Market は、稼働中のテーブルで <code>name</code> を <code>full_name</code> に名前変更します。顧客は <b>' + fmt(MG_N) + '</b> 件です。手順 1 は<b>拡張</b>：新しい列を NULL 許可・デフォルトなしで追加します。これならテーブルの書き直しは不要です。', run: function (a) {
        a.show(q('mg-ph0 mg-ph1 mg-ph2 mg-ph3 mg-ph4 mg-t'));
        mgPhase(a, 0, 'green', '数ミリ秒で完了');
        a.add(P + 'mg-t-h2', 'hl');
      }, wait: 3400 },
      { line: 3, say: '<b>二重書き込み</b>：<b>両方</b>の列に書き込むアプリのコードをデプロイします。Eva のような新しい顧客は最初から両方そろって登録されます。', run: function (a) {
        a.rm(P + 'mg-t-h2', 'hl');
        mgPhase(a, 1, 'green', 'アプリが両方に書き込み');
        a.show(P + 'mg-t-r4');
        mgFill(a, 4);
        a.add(P + 'mg-t-r4', 'hit');
      }, wait: 2800 },
      { line: [6, 7], say: '次は古い行です。1 回の大きな UPDATE では全 ' + fmt(MG_N) + ' 行を約 <b>' + MG_BIG + ' 秒</b>ロックしますが、チェックアウトが待つのは最大 <b>' + MG_TIMEOUT + ' 秒</b>です。', run: function (a) {
        a.rm(P + 'mg-t-r4', 'hit');
        mgPhase(a, 2, 'amber', 'バッチ');
        a.show(P + 'mg-big');
        a.flash(P + 'mg-big', 'shake');
      }, wait: 3200 },
      { line: [5, 8, 10], say: 'そこで<b>バッチ</b>に分けて更新します。バッチが大きいほど早く終わりますが、ロックを長く保持します。ロックが 1 秒未満に収まる最大のバッチを選びます：<b>' + fmt(MG_SIZES[MG_PICK]) + '</b>。', run: function (a) {
        a.hide(P + 'mg-big');
        a.show(P + 'mg-b');
        MG_PLAN.forEach(function (p, k) { a.add(P + 'mg-b-r' + k + '-c4', p.ok ? 'ok' : 'bad'); });
        a.add(P + 'mg-b-r' + MG_PICK, 'hit');
        a.add(P + 'mg-b-r' + (MG_SIZES.length - 1) + '-c2', 'bad');
        mgInfo(a, '10,000 件のバッチ：120 バッチ、1 回のロックは 0.75 秒', 'purple');
      }, wait: 3600 },
      { line: [6, 7, 8, 9], say: 'ジョブはバッチを次々に実行し、間に短い休止を入れて他のクエリを通します。バッチ <b>' + MG_CRASH + '</b> の後でジョブがクラッシュします。', run: function (a) {
        a.show(P + 'mg-prog');
        mgProg(a, MG_CRASH, 'red');
        a.later(300, function () { mgFill(a, 0); });
        a.later(600, function () { mgFill(a, 1); });
        a.later(800, function () { mgInfo(a, 'バッチ 57 の後でジョブがクラッシュ。半分の行は処理済み。', 'red'); });
      }, wait: 3000 },
      { line: [9, 10], say: 'もう一度実行するだけです。<code>full_name IS NULL</code> が処理済みの行をスキップするので、再実行しても安全です。完了時の進捗は <b>' + MG_BATCHES + ' / ' + MG_BATCHES + '</b>。', run: function (a) {
        mgProg(a, MG_BATCHES, 'green');
        a.later(300, function () { mgFill(a, 2); });
        a.later(600, function () { mgFill(a, 3); });
        mgInfo(a, '再実行：処理済みの行はスキップされ、二重の作業なし', 'green');
        mgPhase(a, 2, 'green', MG_BATCHES + ' / ' + MG_BATCHES);
      }, wait: 3000 },
      { line: [12, 13, 14], say: '頼る前に<b>検証</b>します：<code>full_name</code> が NULL のままの行は 0 件です。', run: function (a) {
        mgPhase(a, 3, 'green', 'NULL 0 件 ✓');
        mgInfo(a, 'full_name が NULL の行：0 ✓', 'green');
        a.add(P + 'mg-t-h2', 'hl');
      }, wait: 2800 },
      { line: [15, 16], say: 'ここで <code>NOT NULL</code> を追加し、読み取りを <code>full_name</code> に切り替えます。すべての行に値があり、すべての書き込み側がこの列を埋めています。', run: function (a) {
        mgInfo(a, 'full_name は NOT NULL になり、アプリはこちらを読む', 'blue');
      }, wait: 2800 },
      { line: [18, 19], say: '<b>縮小</b>：デプロイ済みのコードが <code>name</code> を読まなくなったら、その列を削除します。この手順までは、どの変更もロールバックできました。', run: function (a) {
        a.add(q('mg-t-h1 mg-t-r0-c1 mg-t-r1-c1 mg-t-r2-c1 mg-t-r3-c1 mg-t-r4-c1'), 'dsq-p-gone');
        mgPhase(a, 4, 'green', 'name を削除');
        mgInfo(a, '古い列を削除：名前変更が完了', 'green');
      }, wait: 3000 },
      { say: '各手順は小さく、繰り返しても安全で、元に戻しやすいので、ショップが停止することはありません。', run: function (a) {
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
    level: 'pro', id: 'sq-deadlock', title: 'チェックアウトでのデッドロック', pillar: '並行性', file: 'checkout.sql',
    tag: '2 つのチェックアウトが同じ行を<b>逆の順序</b>でロックし、互いを永遠に待ち続けます。ロックは決まった 1 つの順序で取り、犠牲になった側はリトライします。',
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
      dlCard('dl-a', 20, 'T1 · 注文 501', ['UPDATE mug', 'UPDATE tea', 'COMMIT'], 'blue') +
      dlCard('dl-b', 544, 'T2 · 注文 502', ['UPDATE tea', 'UPDATE mug', 'COMMIT'], 'purple') +
      tbl(P + 'dl-s', 287, 118, 'stock', [['sku', 70], ['qty', 60], ['ロック保持者', 96]],
        DL_SKU.map(function (x, k) { return [x, '' + DL_Q0[k], '–']; }), { cls: 'amber hidden' }) +
      I(P + 'dl-l1', 330, 22, 'T1 は T2 を待つ', { w: 140, cls: 'chip red dsq-p-center hidden' }) +
      I(P + 'dl-l2', 330, 278, 'T2 は T1 を待つ', { w: 140, cls: 'chip red dsq-p-center hidden' }) +
      I(P + 'dl-info', 150, 338, '–', { w: 500, cls: 'chip blue dsq-p-wrap dsq-p-center hidden' }) +
      moral('dl-moral', 392, '行は決まった 1 つの順序でロックし、リトライに備える'),
    steps: [
      { line: [0, 8], say: '2 つのチェックアウトが同時に届きます。T1 はマグとお茶を、T2 はお茶とマグを、<b>逆の順序で</b>購入します。', run: function (a) {
        a.show(q('dl-a dl-b dl-s'));
      }, wait: 2800 },
      { line: [1, 2, 3], say: 'T1 が mug の行を更新します。これで T1 はコミットするまで mug の<b>行ロック</b>を保持します。', run: function (a) {
        a.send(P + 'dl-ao0', P + 'dl-s-r0', '−1');
        a.later(600, function () { dlQty(a, DL_S1, null); a.add(P + 'dl-s-r0-c1', 'pend'); dlLock(a, 0, 'T1'); });
        dlOp(a, 'dl-ao0', '✓ ロック取得', 'green');
      }, wait: 2600 },
      { line: [9, 10, 11], say: '同時に T2 が tea の行を更新し、ロックします。', run: function (a) {
        a.send(P + 'dl-bo0', P + 'dl-s-r1', '−1');
        a.later(600, function () { dlQty(a, DL_S2, null); a.add(q('dl-s-r0-c1 dl-s-r1-c1'), 'pend'); dlLock(a, 1, 'T2'); });
        dlOp(a, 'dl-bo0', '✓ ロック取得', 'green');
      }, wait: 2600 },
      { line: [4, 5], say: 'T1 は次に tea が必要ですが、T2 が保持しています。T1 は<b>待ちます</b>。', run: function (a) {
        dlOp(a, 'dl-ao1', '待機中…', 'amber');
        a.draw(P + 'dl-w1'); a.show(P + 'dl-l1');
      }, wait: 2600 },
      { line: [12, 13], say: 'T2 は mug が必要ですが、T1 が保持しています。互いに相手を待つ<b>循環</b>になり、どちらも永遠に終われません。', run: function (a) {
        dlOp(a, 'dl-bo1', '待機中…', 'amber');
        a.draw(P + 'dl-w2'); a.show(P + 'dl-l2');
        a.add(q('dl-w1 dl-w2'), 'dsq-p-hotw');
        a.later(500, function () { a.show(P + 'dl-info'); a.set(P + 'dl-info', 'デッドロック：待ちの循環'); tone(a, P + 'dl-info', 'red'); });
      }, wait: 3000 },
      { line: 14, say: '' + DL_WAIT + ' 秒待つと、データベースは循環を検出し、<b>犠牲者（victim）</b>を選んでアボートします。T2 の変更はロールバックされ、ロックが解放されます。', run: function (a) {
        dlOp(a, 'dl-bo1', '✕ デッドロック', 'red');
        dlOp(a, 'dl-bo0', 'ロールバック済み', 'red');
        dlQty(a, DL_S3, null); a.add(P + 'dl-s-r0-c1', 'pend');
        dlLock(a, 1, null);
        a.rm(P + 'dl-w2', 'drawn dsq-p-hotw'); a.hide(P + 'dl-l2');
        a.set(P + 'dl-info', 'T2 が犠牲者：ERROR deadlock detected');
        a.flash(P + 'dl-b', 'shake');
      }, wait: 3200 },
      { line: [4, 5, 6], say: 'T1 は tea のロックを取得し、処理を終えて<b>コミット</b>します。ロックは解放されます。', run: function (a) {
        a.rm(P + 'dl-w1', 'drawn dsq-p-hotw'); a.hide(P + 'dl-l1');
        dlOp(a, 'dl-ao1', '✓ 完了', 'green');
        dlOp(a, 'dl-ao2', '✓ コミット済み', 'green');
        dlQty(a, DL_S4, 'ok');
        dlLock(a, 0, null); dlLock(a, 1, null);
        a.set(P + 'dl-info', 'T1 がコミット：mug と tea がそれぞれ −1');
        tone(a, P + 'dl-info', 'blue');
      }, wait: 2800 },
      { line: 14, say: 'アプリはエラーを捕捉し、<b>T2 を最初からリトライ</b>します。在庫の最終値は mug ' + DL_S5[0] + '、tea ' + DL_S5[1] + '：どちらの注文も 1 回ずつ数えられました。', run: function (a) {
        ['dl-bo0', 'dl-bo1', 'dl-bo2'].forEach(function (id) { dlOp(a, id, '✓ リトライ', 'green'); });
        dlQty(a, DL_S5, 'ok');
        a.set(P + 'dl-info', 'T2 のリトライ成功：注文の取りこぼしなし');
        tone(a, P + 'dl-info', 'green');
      }, wait: 3000 },
      { line: [16, 17, 18, 19, 20, 21, 22, 23], say: '修正：どのチェックアウトも、まず<b>sku 順に並べて</b>行をロックします。どちらも mug から始めるので、2 つ目は順番を待つだけです。循環は起こりえません。', run: function (a) {
        a.text(P + 'dl-ao0l', 'LOCK mug, tea'); a.text(P + 'dl-bo0l', 'LOCK mug, tea');
        a.text(P + 'dl-ao1l', 'UPDATE 両方'); a.text(P + 'dl-bo1l', 'UPDATE 両方');
        dlOp(a, 'dl-ao0', '✓ 先頭', 'green');
        dlOp(a, 'dl-bo0', '待機列 ✓', 'amber');
        dlOp(a, 'dl-bo1', '✓ 完了', 'green');
        dlOp(a, 'dl-bo2', '✓ コミット済み', 'green');
        a.set(P + 'dl-info', '同じロック順序：mug、次に tea。循環ではなく待ち行列');
        tone(a, P + 'dl-info', 'green');
      }, wait: 3400 },
      { say: 'デッドロックは常に避けられるとは限りません。トランザクションを短く保ち、1 つの順序でロックし、犠牲者をリトライしましょう。', run: function (a) {
        a.show(P + 'dl-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sq-sales-report': {
      facts: [
        ['粒度', 'テーブルや結果の 1 行が何を表すか：1 件の注文、1 件の出荷、店舗ごとの 1 日など'],
        ['ファンアウト', '1 対多の関係を結合すると、「1」側が一致のたびに繰り返されるため、その上での SUM が水増しされる'],
        ['対策', '結合の前に、「多」側をキーごとに 1 行へ集計する（CTE またはサブクエリ）'],
        ['照合', '公開する前に、レポートの合計を信頼できる情報源（台帳、行数）と比べる']
      ],
      pitfalls: [
        '手っ取り早い修正としての <code>SUM(DISTINCT total)</code>：合計額が同じ別々の注文が 1 つにまとめられてしまいます。',
        '2 つの子テーブル（出荷<i>と</i>支払い）を一度に結合すること：行は注文ごとに「出荷数 × 支払い数」に増えます。',
        '件数が正しく見えるからといって数字を信頼すること：この例では出荷件数は正しかったのに、売上は 50% 多すぎました。'
      ],
      uses: [
        '注文、明細、支払い、出荷から作る月次の売上・利益率・KPI レポート。',
        'BI ツールのダッシュボード。モデル内の結合が知らないうちに粒度を変えることがあります。',
        'データ品質テスト：レポートの合計がソースの合計と等しいことを検証する。'
      ],
      interview: [
        { q: '売上レポートが経理の数字より多くなっています。最初に何を確認しますか？', a: '各結合の粒度です。1 対多の結合は親の行を繰り返すので、親の列に対する SUM は二重に数えます。結合後にキーごとの行数を数え、それから子テーブルを事前集計します。' },
        { q: 'COUNT(DISTINCT order_id) は問題ないのに、SUM(DISTINCT total) が誤りなのはなぜですか？', a: 'DISTINCT は行ではなく値に適用されます。別々の注文が同じ合計額を持つことがあるので、SUM(DISTINCT) は実際のお金を落としてしまいます。代わりに粒度を直しましょう。' },
        { q: 'レポートをこのバグからどう守りますか？', a: '照合テストを追加します：レポートの合計は、同じ期間の orders テーブルの SUM(total) と等しくなければならず、異なるときはアラートを出します。' }
      ]
    },
    'sq-slow-query': {
      facts: [
        ['EXPLAIN', 'データベースが選んだ実行計画を表示する。<code>EXPLAIN ANALYZE</code> は実際に実行し、実際の行数と時間も報告する'],
        ['Seq Scan と Index Scan', 'テーブル全体を読むか、インデックスを通って一致する行へ直接たどり着くか'],
        ['SARGable', 'インデックスが使える条件：列そのものを値や範囲と比較する'],
        ['複合インデックスの列順', '等価条件の列が先、次に範囲条件の列を 1 つ。インデックスはその順で並んでいる']
      ],
      pitfalls: [
        'インデックス列に関数や型変換をかける（<code>DATE(col)</code>、<code>LOWER(col)</code>）と、インデックスから見えなくなります。範囲条件か式インデックスを使いましょう。',
        '遅いクエリのたびにインデックスを追加すること：インデックスはそれぞれディスク容量を使い、すべての INSERT と UPDATE を遅くします。',
        '小さなテスト用テーブルでチューニングすること：そこではプランナーがフルスキャンを選び、本番ではインデックスを選ぶことがあります。'
      ],
      uses: [
        'スロークエリログや監視で見つかった遅いページの改善。',
        'コードレビューで、新しいクエリを実行計画と一緒に確認する。',
        '重複したインデックスや未使用のインデックスを削除して書き込みを速くする。'
      ],
      interview: [
        { q: 'インデックスが使われないのはどんなときですか？', a: '列が関数や型変換で包まれている、条件がインデックスの先頭列を飛ばしている、テーブルが小さい、あるいは絞り込みで一致する行が多すぎてスキャンのほうが安い場合です。' },
        { q: 'インデックス (a, b) があります。どのクエリがそれを使えますか？', a: 'a での絞り込み、または a と b での絞り込みです。インデックスはまず a で並んでいるので、b だけの絞り込みでは通常シークできません。' },
        { q: 'インデックスを使える日付の絞り込みはどう書きますか？', a: '列に DATE() をかける代わりに、生の列に対する半開区間の範囲条件として書きます：<code>col &gt;= day AND col &lt; next day</code>。' }
      ]
    },
    'sq-data-migration': {
      facts: [
        ['拡張 / 縮小（expand / contract）', '新しい形を追加し、新旧を並行して動かし、データを移してから、古い形を削除する'],
        ['バッチでのバックフィル', '小さな UPDATE を何度も行い、各ロックを短く保つことで、通常のトラフィックが流れ続ける'],
        ['べき等な手順', '2 回実行しても安全：<code>WHERE new_col IS NULL</code> が処理済みの行をスキップする'],
        ['バッチサイズの決め方', 'ロック時間がアプリのロックタイムアウトを十分下回る、最大のバッチ']
      ],
      pitfalls: [
        '計算されたデフォルト値を持つ NOT NULL 列を 1 つの文で追加すること：データベースによっては、ロックをかけたままテーブル全体を書き直します。',
        '古い列への書き込みをやめるのと同じリリースでその列を削除すること：古いコードで動いているサーバーが失敗し始めます。',
        'バックフィルのページングに <code>OFFSET</code> を使うこと：バッチごとに遅くなります。代わりに主キーをたどりましょう。'
      ],
      uses: [
        '忙しいテーブルでの列の名前変更や分割。',
        '顧客情報から住所を切り出すなど、新しいテーブルへのデータ移動。',
        'INT の id を BIGINT にするなど、列の型の変更。'
      ],
      interview: [
        { q: '停止時間なしで列の名前を変えるにはどうしますか？', a: '新しい列を追加し、両方に書き込むコードをデプロイし、古い行をバッチでバックフィルし、検証し、読み取りを切り替え、最後にようやく古い列を削除します。' },
        { q: 'バックフィルを 1 回の UPDATE ではなくバッチにするのはなぜですか？', a: '1 回の UPDATE は、触れたすべての行をコミットするまでロックし、巨大なトランザクションを作ります。バッチならロックが短く済み、一時停止や再開ができ、レプリケーションの遅延も抑えられます。' },
        { q: 'バッチサイズはどう選びますか？', a: '1 行あたりの時間を測り、ロック時間がアプリのタイムアウトを十分下回る最大のバッチを選びます。実行中は負荷とレプリケーションの遅延を監視します。' }
      ]
    },
    'sq-deadlock': {
      facts: [
        ['デッドロック', '2 つ以上のトランザクションが、それぞれ相手の必要とするロックを保持し、どれも先へ進めない状態'],
        ['検出', 'データベースが循環を見つけ（PostgreSQL では約 1 秒後）、トランザクションを 1 つ（犠牲者）アボートする'],
        ['予防', '行は全体で 1 つの順序でロックする。例：<code>ORDER BY id FOR UPDATE</code>'],
        ['リトライ', '犠牲者の処理は完全にロールバックされるので、アプリは安全にもう一度実行できる']
      ],
      pitfalls: [
        'デッドロックのエラーをバグ報告として扱い、数回リトライせずにユーザーへ表示すること。',
        '行ロックを保持したまま遅いサービスを呼び出す長いトランザクション。',
        'ユーザーがカートに追加した順に行を更新すること。その順序はチェックアウトごとに異なります。'
      ],
      uses: [
        '在庫の引き当て、座席の予約、口座間の送金。',
        'ユーザーが同じ行を編集している間に多くの行を更新するバッチジョブ。',
        'データベースのログにあるデッドロックの報告を読み、どの文が循環しているかを突き止める。'
      ],
      interview: [
        { q: 'デッドロックとロック待ちの違いは何ですか？', a: 'ロック待ちは、相手のトランザクションがコミットすれば終わります。デッドロックは決して自然には終わらない待ちの循環なので、データベースがトランザクションを 1 つアボートしなければなりません。' },
        { q: '送金どうしのデッドロックはどう防ぎますか？', a: '2 つの口座を常に同じ順序（例えば id の小さいほうから）でロックし、トランザクションを短く保ちます。' },
        { q: 'デッドロックの犠牲者をリトライしても安全ですか？', a: 'はい、トランザクション全体をリトライするなら安全です。データベースがそのすべてをロールバックしているからです。リトライは少ない回数にとどめ、短くランダムなバックオフを入れます。' }
      ]
    }
  });
})();
