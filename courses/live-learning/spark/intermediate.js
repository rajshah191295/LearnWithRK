/* Spark & Big Data track: Intermediate lessons (level 'mid'): shuffles and stages, join strategies, file formats.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls draw(a, k), which paints the whole picture for step k, so jumping lands on the same
 * picture as playback. Uses the stage kit window.TSPARK from core.js. Every class and id starts with tspark-.
 * People, companies and figures are fictional examples; sizes and timings are example values. */
(function () {
  'use strict';
  var TS = window.TSPARK, svg = LL.svg;
  var kit = TS.kit, tone = TS.tone, range = TS.range, comma = TS.comma, say = TS.say, setBar = TS.bar, field = TS.field;
  var S = [];
  var steps = function (draw, defs) {
    return defs.map(function (d, k) { return { line: d[0], say: d[1], wait: d[2] || 3400, run: function (a) { draw(a, k); } }; });
  };

  /* ======================= 1. Shuffles and stages ======================= */
  (function () {
    /* [store, paid] per row; store 0/1/2 = A/B/C */
    var ROWS = [
      [[0, 1], [1, 1], [2, 0], [0, 1], [1, 0], [2, 1]],
      [[1, 1], [1, 1], [0, 0], [2, 1], [0, 1], [2, 0]],
      [[2, 1], [0, 1], [1, 1], [2, 1], [0, 0], [1, 1]],
      [[0, 1], [2, 0], [1, 1], [0, 1], [2, 1], [1, 0]]
    ];
    var SHUF_GB = 30, SPARTS = 200, SMALL_GB = 1, STORES = 3;
    var K = kit(), P = 'tspark-sh-';
    var TONE = ['blue', 'green', 'amber'], NAME = ['A', 'B', 'C'];
    var blocks = [];
    ROWS.forEach(function (rows, p) { rows.forEach(function (x, r) { blocks.push({ id: P + 'r' + p + '-' + r, p: p, r: r, s: x[0], paid: x[1] }); }); });
    var paid = blocks.filter(function (b) { return b.paid; });
    var byStore = [0, 0, 0];
    paid.forEach(function (b) { b.j = byStore[b.s]++; });
    ROWS.forEach(function (rows, p) {
      blocks.filter(function (b) { return b.p === p && b.paid; })
        .sort(function (x, y) { return x.s - y.s || x.r - y.r; })
        .forEach(function (b, i) { b.i = i; });
    });
    var FETCH = ROWS.length * STORES;
    if (paid.length !== 17 || byStore.join() !== '6,6,5' || FETCH !== 12 ||
      Math.round(SHUF_GB * 1024 / SPARTS) !== 154 || Math.round(SMALL_GB * 1024 / SPARTS) !== 5) throw new Error('shuffle-stages: data');
    var by = function (p) { return 44 + p * 80; }, ry = function (s) { return 44 + s * 104; };
    var parts = range(4).map(function (p) { return P + 'p' + p; }), outs = range(3).map(function (s) { return P + 'o' + s; });
    var html = svg(K.w(P + 'arr', 'M 240 74 L 530 74')) +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · sales by store · <b>example sizes</b>', { cls: 'label' }) +
      parts.map(function (id, p) {
        return K.i(id, 20, by(p), '<div class="tspark-bh">partition ' + (p + 1) + '</div>', { w: 210, h: 66, cls: 'tspark-box gray' });
      }).join('') +
      outs.map(function (id, s) {
        return K.i(id, 540, ry(s), '<div class="tspark-bh">store ' + NAME[s] + '</div><div class="tspark-bs" id="' + id + 'n"></div>', { w: 240, h: 88, cls: 'tspark-box ' + TONE[s] });
      }).join('') +
      blocks.map(function (b) { return K.i(b.id, 28 + b.r * 33, by(b.p) + 32, NAME[b.s], { w: 30, h: 24, cls: 'tspark-blk ' + TONE[b.s] }); }).join('') +
      K.i(P + 'al', 300, 48, 'shuffle = data over the network', { cls: 'label' }) +
      K.note(P + 'n', 246, 120, 280) +
      K.i(P + 's1', 20, 368, 'stage 1 · read → filter → select', { cls: 'chip blue' }) +
      K.i(P + 's2', 540, 368, 'stage 2 · sum per store', { cls: 'chip purple' }) +
      K.moral(P + 'moral', 404, 'Narrow steps stay local; wide steps shuffle, and each shuffle starts a new stage');
    var NOTES = [null,
      ['gray', 'Narrow: <b>one input partition → one output partition</b>. Faded rows are unpaid orders, dropped where they are.'],
      ['blue', 'Stage 1 = read + filter + select in <b>one pass</b> per partition, with nothing written in between.'],
      ['amber', 'Store A’s rows are spread over <b>all 4 partitions</b>. Something must bring them together.'],
      ['blue', 'Each task writes <b>one bucket per output partition</b> to local disk. For sums it adds up per store first, so less moves.'],
      ['red', 'Every stage-2 task reads its bucket from <b>every</b> stage-1 task: 4 × 3 = <b>12</b> fetches here, thousands in real jobs.'],
      ['purple', 'Stage 2 waits for <b>all</b> of stage 1. In the Spark UI, every stage boundary is a shuffle.'],
      ['green', 'Default <code>spark.sql.shuffle.partitions</code> = <b>200</b>. 30 GB → about 150 MB each: fine. 1 GB → 200 tasks of 5 MB: <b>AQE</b> merges them.'],
      null];
    var draw = function (a, k) {
      var on = [P + 'hl'].concat(parts);
      blocks.forEach(function (b) { if (b.paid || k < 2) on.push(b.id); });
      if (k >= 2) on.push(P + 's1');
      if (k >= 3) on = on.concat(outs);
      if (k >= 5) on.push(P + 'arr', P + 'al');
      if (k >= 6) on.push(P + 's2');
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      blocks.forEach(function (b) {
        var x = 28 + b.r * 33, y = by(b.p) + 32;
        if (b.paid && k >= 5) { x = 548 + b.j * 37; y = ry(b.s) + 44; } else if (b.paid && k >= 4) { x = 28 + b.i * 33; }
        a.move(b.id, x, y);
        if (k === 1 && !b.paid) a.add(b.id, 'gone'); else a.rm(b.id, 'gone');
      });
      outs.forEach(function (id, s) { a.text(id + 'n', k >= 5 ? byStore[s] + ' rows' : ''); });
      parts.forEach(function (id) { tone(a, id, k >= 1 && k <= 4 ? 'blue' : 'gray'); });
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 3) a.flash(outs);
      if (k === 6) a.flash(P + 's2');
    };
    S.push({
      level: 'mid', id: 'shuffle-stages', title: 'Shuffles, Stages and Wide Transformations', pillar: 'Execution', file: 'by_store.py',
      tag: '<b>Narrow</b> steps work inside each partition; <b>wide</b> steps such as groupBy and join must <b>shuffle</b> rows across the network, and every shuffle starts a new <b>stage</b>.',
      code: [
        '# Kumo Retail · sales by store · example sizes',
        'sales = spark.read.parquet("s3://kumo/sales/")',
        'paid = sales.filter("status = \'paid\'")  # narrow',
        'slim = paid.select("store", "amount")     # narrow',
        '# narrow: each partition alone, no data moves',
        'by_store = slim.groupBy("store").sum("amount")',
        '# wide: rows with the same key must meet',
        '# shuffle write: bucket rows by hash(store)',
        '# shuffle read: fetch your bucket from all',
        'by_store.write.parquet("s3://kumo/by_store/")',
        '# job = stage 1 (read, filter, select)',
        '#     + stage 2 (sum per store)',
        'spark.conf.get("spark.sql.shuffle.partitions")',
        '# \'200\': 30 GB / 200 = about 150 MB each'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1], 'Kumo Retail’s sales sit in <b>4 partitions</b> here (real jobs have hundreds). The letters are stores A, B and C.'],
        [[2, 4], '<code>filter</code> is a <b>narrow</b> transformation: each partition keeps or drops its own rows. No data leaves its machine.'],
        [[3, 4], '<code>select</code> is narrow too. Spark <b>pipelines</b> narrow steps, so one task reads, filters and selects in a single pass.'],
        [[5, 6], '<code>groupBy</code> is <b>wide</b>: to sum store A, every store-A row from every partition must meet in one place.'],
        [[7], '<b>Shuffle write</b>: each task sorts its rows into buckets by <code>hash(store)</code> and writes them to its local disk.'],
        [[8], '<b>Shuffle read</b>: each next-stage task fetches its bucket from every executor over the network. This is the costly part.'],
        [[9, 10, 11], 'The shuffle splits the job into <b>two stages</b>. Stage 2 cannot start until every stage-1 task has written its output.'],
        [[12, 13], 'How many partitions after a shuffle? <b>200</b> by default. Too few gives huge tasks; too many gives tiny ones.'],
        [[5, 9], 'Look for shuffles first when a job is slow: they cost disk, network and a wait between stages.']
      ])
    });
  })();

  /* ======================= 2. Join strategies ======================= */
  (function () {
    var ORD_GB = 400, STORE_MB = 2, CUST_GB = 60, EX = 4, THRESH_MB = 10, VIP_MB = 9;
    var BCAST_MB = STORE_MB * EX, SMJ_GB = ORD_GB + CUST_GB;
    if (BCAST_MB !== 8 || SMJ_GB !== 460 || !(STORE_MB < THRESH_MB) || !(VIP_MB < THRESH_MB) || ORD_GB / EX !== 100) throw new Error('join-strategies: data');
    var K = kit(), P = 'tspark-jn-';
    var ex = function (e) { return 262 + e * 132; };
    var exIds = range(EX).map(function (e) { return P + 'e' + e; });
    var oIds = range(EX).map(function (e) { return P + 'o' + e; });
    var sIds = range(EX).map(function (e) { return P + 's' + e; });
    var cIds = range(EX).map(function (e) { return P + 'c' + e; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · enrich orders · <b>example sizes</b>', { cls: 'label' }) +
      K.i(P + 'ord', 20, 36, '<div class="hd">orders</div><div class="tspark-big">400 GB</div><div class="tspark-sub">big fact table</div>', { w: 210, cls: 'card blue' }) +
      K.i(P + 'sto', 20, 134, '<div class="hd">stores</div><div class="tspark-big">2 MB</div><div class="tspark-sub">300 rows · region per store</div>', { w: 210, cls: 'card green' }) +
      K.i(P + 'cus', 20, 232, '<div class="hd">customers</div><div class="tspark-big">60 GB</div><div class="tspark-sub">big dimension table</div>', { w: 210, cls: 'card purple' }) +
      exIds.map(function (id, e) {
        return K.i(id, ex(e), 36, '<div class="tspark-bh">executor ' + (e + 1) + '</div>', { w: 124, h: 140, cls: 'tspark-box gray' });
      }).join('') +
      oIds.map(function (id, e) { return K.i(id, ex(e) + 8, 64, 'orders 100 GB', { w: 108, h: 26, cls: 'tspark-blk blue' }); }).join('') +
      sIds.map(function (id, e) { return K.i(id, ex(e) + 8, 98, 'stores 2 MB', { w: 108, h: 26, cls: 'tspark-blk green' }); }).join('') +
      cIds.map(function (id, e) { return K.i(id, ex(e) + 8, 132, 'cust 15 GB', { w: 108, h: 26, cls: 'tspark-blk purple' }); }).join('') +
      K.note(P + 'n', 262, 188, 518) +
      K.bar(P + 'b1', 262, 270, 518, 'broadcast · stores', 170, 'green') +
      K.bar(P + 'b2', 262, 302, 518, 'sort-merge · customers', 170, 'red') +
      K.i(P + 'plan', 262, 340, '<span id="' + P + 'plant"></span>', { cls: 'tspark-pl purple' }) +
      K.moral(P + 'moral', 404, 'Broadcast the small side; shuffle only when both sides are big');
    var NOTES = [null,
      ['amber', '<b>Sort-merge join</b>: shuffle both sides by the key, sort each partition, then walk the two lists together. Works at any size, but both tables move.'],
      ['green', 'Each executor gets the whole 2 MB table and joins its own orders locally: <b>no shuffle of orders</b>, only 4 × 2 MB = 8 MB sent.'],
      ['blue', 'Below <code>spark.sql.autoBroadcastJoinThreshold</code> (10 MB by default) Spark broadcasts on its own. You can also add the <code>broadcast()</code> hint.'],
      ['red', 'Both sides are big, so both are shuffled by <code>customer_id</code>: 400 GB + 60 GB = <b>460 GB</b> over the network.'],
      ['red', 'A broadcast is collected by the driver and copied whole into <b>each</b> executor. 60 GB does not fit: <b>out of memory</b>.'],
      ['green', 'After the filter only <b>9 MB</b> are left. With adaptive query execution (AQE) Spark checks real sizes at run time and switches.'],
      null, null];
    var PLAN = [null, null, null, 'BroadcastHashJoin', 'SortMergeJoin', 'broadcast(cust) → OOM', 'BroadcastHashJoin (AQE)', null, null];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'ord', P + 'sto'].concat(exIds, oIds);
      if (k >= 2 && k !== 4 && k !== 5) on = on.concat(sIds);
      if (k >= 4) on.push(P + 'cus');
      if (k >= 4 && k <= 6) on = on.concat(cIds);
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 2) on.push(P + 'b1');
      if (k >= 4) on.push(P + 'b2');
      if (PLAN[k]) on.push(P + 'plan');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      exIds.forEach(function (id) { tone(a, id, k === 5 ? 'red' : k === 1 || k === 4 ? 'amber' : 'gray'); });
      setBar(a, P + 'b1', 0.02, BCAST_MB + ' MB');
      setBar(a, P + 'b2', 1, SMJ_GB + ' GB');
      if (PLAN[k]) { a.text(P + 'plant', PLAN[k]); tone(a, P + 'plan', k === 5 ? 'red' : k === 4 ? 'amber' : 'green'); }
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 1 && !a.instant) range(EX).forEach(function (e) { a.send(oIds[e], oIds[(e + 1) % EX], 'rows'); });
      if (k === 2 && !a.instant) sIds.forEach(function (id) { a.spawn(id, P + 'sto'); });
      if (k === 4 && !a.instant) range(EX).forEach(function (e) { a.send(cIds[e], cIds[(e + 2) % EX], 'rows'); });
      if (k === 7) a.flash([P + 'b1', P + 'b2']);
    };
    S.push({
      level: 'mid', id: 'join-strategies', title: 'Joins: Broadcast or Shuffle', pillar: 'Joins', file: 'enrich.py',
      tag: 'A join needs matching keys on the same machine. Copy a <b>small</b> table to every executor (<b>broadcast</b>), or <b>shuffle</b> both sides when both are big.',
      code: [
        '# Kumo Retail · enrich orders · example sizes',
        'orders = spark.read.parquet("s3://kumo/orders/")  # 400 GB',
        'stores = spark.read.parquet("s3://kumo/stores/")  # 2 MB',
        '# same key, same machine: shuffle both (sort-merge)',
        'j = orders.join(stores, "store_id")',
        '# small side: copy it to every executor instead',
        'from pyspark.sql.functions import broadcast',
        'j.explain()   # ... BroadcastHashJoin ...',
        '# auto when a side < autoBroadcastJoinThreshold',
        '# (10 MB by default)',
        'cust = spark.read.parquet("s3://kumo/customers/")',
        'k = orders.join(cust, "customer_id")  # SortMergeJoin',
        '# orders.join(broadcast(cust), ...)  60 GB: OOM!',
        '# network: 4 x 2 MB = 8 MB  vs  400 + 60 = 460 GB',
        'vip = cust.filter("tier = \'vip\' AND city = \'Osaka\'")',
        'orders.join(vip, "customer_id")  # AQE: broadcast'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2], 'Kumo Retail joins <b>orders</b> (400 GB) with <b>stores</b> (2 MB) to add each store’s region. The orders are spread over 4 executors.'],
        [[3, 4], 'Rows with the <b>same key</b> must meet on one machine. The general way is to <b>shuffle</b> both tables by the key.'],
        [[5, 6], 'But stores is tiny. Spark sends a <b>full copy</b> of it to every executor: a <b>broadcast join</b>. The 400 GB never moves.'],
        [[7, 8, 9], '<code>explain()</code> shows <b>BroadcastHashJoin</b>. Spark picks it by itself when one side is small enough.'],
        [[10, 11], 'Customers is <b>60 GB</b>: far too big to copy. Spark uses a <b>sort-merge join</b> and shuffles both sides.'],
        [[12], 'Forcing <code>broadcast()</code> on a big table is a classic mistake: it fills the driver and every executor.'],
        [[14, 15], 'Filter first: only the Osaka VIPs are needed. The small result can be broadcast again.'],
        [[13], 'Compare the network cost: <b>8 MB</b> for the broadcast, <b>460 GB</b> for the sort-merge. The join strategy is often the biggest lever.'],
        [[4, 15], 'Small side: broadcast it. Two big sides: shuffle both, and make them smaller first if you can.']
      ])
    });
  })();

  /* ======================= 3. File formats and pruning ======================= */
  (function () {
    var CSV_GB = 3650, PQ_GB = 730, COLS = 20, USED = 3, DAYS = 365, TASKS = 200;
    var COL_GB = PQ_GB * USED / COLS, DAY_GB = COL_GB / DAYS, FILES = TASKS * DAYS;
    if (CSV_GB / PQ_GB !== 5 || COL_GB !== 109.5 || Math.abs(DAY_GB - 0.3) > 1e-9 || FILES !== 73000) throw new Error('file-formats: data');
    var READ = [CSV_GB, PQ_GB, COL_GB, DAY_GB], VAL = ['3,650 GB', '730 GB', '109.5 GB', '0.3 GB'];
    if (VAL[0] !== comma(CSV_GB) + ' GB' || VAL[2] !== COL_GB + ' GB') throw new Error('file-formats: labels');
    var K = kit(), P = 'tspark-ff-';
    var HOT = { 0: 1, 3: 1, 7: 1 };
    var cols = range(COLS).map(function (i) { return P + 'c' + i; });
    var DIRS = ['date=2026-01-01', 'date=2026-01-02', '⋯', 'date=2026-06-15', '⋯', 'date=2026-12-31'], PICK = 3;
    var dirs = DIRS.map(function (d, j) { return P + 'd' + j; });
    var bars = range(4).map(function (i) { return P + 'b' + i; });
    var LBL = ['CSV · whole rows', 'Parquet · all columns', 'Parquet · 3 of 20 columns', '+ partition pruning'];
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · one year of events · <b>example sizes</b>', { cls: 'label' }) +
      K.i(P + 'grid', 20, 36, '<div class="tspark-bh">events · 20 columns</div><div class="tspark-bs" id="' + P + 'gridt"></div>', { w: 380, h: 136, cls: 'tspark-box gray' }) +
      cols.map(function (id, i) { return K.i(id, 30 + i * 18, 66, '', { w: 14, h: 96, cls: 'tspark-ffcol' }); }).join('') +
      K.i(P + 'dir', 420, 36, '<div class="tspark-bh">partitionBy("date")</div><div class="tspark-bs">365 folders</div>', { w: 360, h: 136, cls: 'tspark-box gray' }) +
      dirs.map(function (id, j) { return K.i(id, 432 + (j % 2) * 172, 68 + Math.floor(j / 2) * 34, DIRS[j], { w: 160, h: 26, cls: 'tspark-blk gray' }); }).join('') +
      bars.map(function (id, i) { return K.bar(id, 20, 186 + i * 30, 760, LBL[i], 230, ['red', 'amber', 'blue', 'green'][i]); }).join('') +
      K.note(P + 'n', 20, 312, 760) +
      K.moral(P + 'moral', 404, 'Read less: columnar files, pruning and the right partition column');
    var NOTES = [null, null, null, null, null,
      ['blue', 'Inside each Parquet file, <b>row groups</b> keep min/max per column. A filter like <code>amount &gt; 50000</code> skips row groups whose max is lower: <b>predicate pushdown</b>.'],
      ['amber', 'Partition by a column with <b>few values</b> that queries filter on, such as date or region. By <code>customer_id</code> you would get millions of tiny folders.'],
      ['red', 'Careless writes: 200 tasks each write a file into every date folder, up to <b>73,000 small files</b>. Repartition by date first: about 365 files.'],
      null];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'grid'].concat(cols);
      if (k >= 4) on = on.concat([P + 'dir'], dirs);
      if (k >= 1) on.push(bars[0]);
      if (k >= 2) on.push(bars[1]);
      if (k >= 3) on.push(bars[2]);
      if (k >= 4) on.push(bars[3]);
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      cols.forEach(function (id, i) {
        var t = k === 0 ? (HOT[i] ? 'blue' : 'gray') : k === 1 ? 'red' : k === 2 ? 'amber' : (HOT[i] ? 'blue' : 'gray');
        tone(a, id, t);
        if (k >= 3 && !HOT[i]) a.add(id, 'gone'); else a.rm(id, 'gone');
      });
      a.text(P + 'gridt', k === 1 ? 'CSV text' : k >= 2 ? 'Parquet' : 'need 3 of 20');
      dirs.forEach(function (id, j) {
        tone(a, id, j === PICK ? 'green' : 'gray');
        if (k >= 4 && j !== PICK) a.add(id, 'gone'); else a.rm(id, 'gone');
      });
      bars.forEach(function (id, i) { setBar(a, id, Math.max(0.006, READ[i] / CSV_GB), VAL[i]); });
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k >= 1 && k <= 4) a.flash(bars[k - 1]);
    };
    S.push({
      level: 'mid', id: 'file-formats', title: 'Parquet, Partitioning and Pruning', pillar: 'Storage', file: 'events.py',
      tag: 'The fastest data is data you never read. <b>Parquet</b> lets Spark read only the <b>columns</b> it needs, and <b>partitioned folders</b> let it skip whole days.',
      code: [
        '# Kumo Retail · events · 1 year · example sizes',
        'q = (spark.read.csv("s3://kumo/events_csv/", header=True)',
        '       .filter("date = \'2026-06-15\'")',
        '       .groupBy("store").sum("amount"))',
        '# needs 3 of 20 columns: date, store, amount',
        '# CSV: every byte is parsed        -> 3,650 GB',
        'ev = spark.read.parquet("s3://kumo/events/")  # 730 GB',
        '# Parquet reads 3 columns only     -> 109.5 GB',
        '(ev.write.partitionBy("date")      # date=2026-06-15/',
        '   .parquet("s3://kumo/events_by_date/"))',
        '# filter on date skips 364 folders -> 0.3 GB',
        '# row groups keep min/max: skip blocks too',
        '# partitionBy("customer_id")? millions of folders',
        '# 200 tasks x 365 dates = up to 73,000 files',
        'ev.repartition("date").write.partitionBy("date")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2, 3, 4], 'The question: revenue by store on <b>one day</b>. It needs only <b>3 of 20 columns</b> and 1 of 365 days.'],
        [[1, 5], '<b>CSV</b> stores whole rows as text. To get 3 columns Spark must read and parse <b>every byte</b>: 3,650 GB.'],
        [[6], '<b>Parquet</b> stores each column together, typed and compressed. The same year is <b>730 GB</b> (an example ratio of 5×).'],
        [[7], '<b>Column pruning</b>: Spark reads only the date, store and amount columns. 730 × 3 ÷ 20 = <b>109.5 GB</b>.'],
        [[8, 9, 10], '<code>partitionBy("date")</code> writes one folder per day. A filter on date skips 364 folders: <b>partition pruning</b>, 0.3 GB.'],
        [[11], 'Parquet can skip more inside a file, using small statistics stored with the data.'],
        [[12], 'Choose the partition column with care. The wrong one creates more folders than rows are worth.'],
        [[13, 14], 'Writes can hurt too: many tasks times many folders gives <b>small files</b>, which slow every later read.'],
        [[6, 10], 'From 3,650 GB to 0.3 GB for the same answer: the format and the layout decide how much Spark reads.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shuffle-stages': {
      facts: [
        ['Narrow transformation', 'Each output partition depends on one input partition: filter, select, withColumn, map'],
        ['Wide transformation', 'An output partition needs rows from many input partitions: groupBy, join, distinct, orderBy, repartition'],
        ['Shuffle', 'Map tasks write rows into buckets on local disk; reduce tasks fetch their bucket from every map task'],
        ['Stage', 'A run of pipelined narrow steps; a new stage starts at every shuffle'],
        ['spark.sql.shuffle.partitions', 'Number of partitions after a DataFrame shuffle; 200 by default. AQE can merge small ones at run time']
      ],
      pitfalls: [
        'Calling <code>repartition()</code> “just in case”: it is a full shuffle.',
        'Leaving 200 shuffle partitions for a 2 TB join: each task gets 10 GB and spills.',
        'Using <code>orderBy</code> on the whole table when only the top 10 rows are needed.'
      ],
      uses: [
        'Reading the stage list in the Spark UI to find which shuffle takes the time.',
        'Tuning shuffle partitions so tasks handle roughly 100–200 MB each.',
        'Replacing a distinct + join with a single groupBy to save a shuffle.'
      ],
      interview: [
        { q: 'What is the difference between a narrow and a wide transformation?', a: 'Narrow steps work on each partition alone, so they pipeline in one stage. Wide steps need rows from many partitions, which requires a shuffle and a new stage.' },
        { q: 'Why is a shuffle expensive?', a: 'Data is serialised, written to local disk, sent over the network and read back, and the next stage must wait for all map tasks to finish.' }
      ]
    },
    'join-strategies': {
      facts: [
        ['Broadcast hash join', 'The small side is copied to every executor and the big side is joined in place, with no shuffle of the big side'],
        ['Sort-merge join', 'Both sides are shuffled by the key and sorted, then merged; the default for two large tables'],
        ['autoBroadcastJoinThreshold', 'Size under which Spark broadcasts a side automatically; 10 MB by default, -1 turns it off'],
        ['broadcast() hint', 'pyspark.sql.functions.broadcast(df) asks Spark to broadcast that side'],
        ['AQE join switch', 'Adaptive query execution can turn a planned sort-merge join into a broadcast join when run-time sizes are small']
      ],
      pitfalls: [
        'Broadcasting a table that is small on disk but large in memory after decompression.',
        'Joining before filtering, so both sides are bigger than needed.',
        'Joining on keys of different types (string vs int), which forces casts or gives no matches.'
      ],
      uses: [
        'Adding names, regions or categories from small dimension tables to big fact tables.',
        'Checking <code>explain()</code> before a long job to confirm the join type.',
        'Pre-filtering a big dimension so it fits under the broadcast threshold.'
      ],
      interview: [
        { q: 'When does Spark use a broadcast join?', a: 'When one side is estimated under autoBroadcastJoinThreshold (10 MB by default), when you add a broadcast hint, or when AQE sees a small side at run time.' },
        { q: 'Why not broadcast everything?', a: 'A broadcast goes through the driver and is copied whole into each executor. Big tables exhaust driver and executor memory and the copy itself becomes slow.' }
      ]
    },
    'file-formats': {
      facts: [
        ['Parquet', 'Open columnar file format: values of one column stored together, typed and compressed'],
        ['Column pruning', 'Reading only the columns a query uses'],
        ['Partition pruning', 'Skipping whole folders (date=…) that a filter rules out'],
        ['Predicate pushdown', 'Pushing filters into the scan so row groups are skipped using min/max statistics'],
        ['Small files problem', 'Thousands of tiny files: slow listing, slow planning and many tiny tasks']
      ],
      pitfalls: [
        'Keeping a data lake in CSV or JSON for big analytic queries.',
        'Partitioning by a high-cardinality column such as user id.',
        'Wrapping the partition column in a function in the filter, which can stop pruning.'
      ],
      uses: [
        'Converting raw CSV landing files to Parquet in the first job of a pipeline.',
        'Partitioning event tables by date so daily reports read one folder.',
        'Compacting small files written by streaming jobs into fewer large ones.'
      ],
      interview: [
        { q: 'Why is Parquet faster than CSV for analytics?', a: 'It is columnar and compressed, so Spark reads only the needed columns, reads fewer bytes, and can skip row groups using stored statistics.' },
        { q: 'How do you choose a partition column?', a: 'A column most queries filter on with a modest number of values, such as date, so each folder holds a useful amount of data.' }
      ]
    }
  });
})();
