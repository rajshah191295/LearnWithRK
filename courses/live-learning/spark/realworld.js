/* Spark & Big Data track: Real-world lessons (level 'pro'): lakehouse tables, a slow-job incident, a cluster cost review.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls draw(a, k), which paints the whole picture for step k, so jumping lands on the same
 * picture as playback. Uses the stage kit window.TSPARK from core.js. Every class and id starts with tspark-.
 * People, companies and figures are fictional examples; prices are example prices, not real price lists. */
(function () {
  'use strict';
  var TS = window.TSPARK, svg = LL.svg;
  var kit = TS.kit, tone = TS.tone, range = TS.range, comma = TS.comma, say = TS.say, setBar = TS.bar, field = TS.field;
  var S = [];
  var steps = function (draw, defs) {
    return defs.map(function (d, k) { return { line: d[0], say: d[1], wait: d[2] || 3600, run: function (a) { draw(a, k); } }; });
  };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

  /* ======================= 1. Lakehouse tables ======================= */
  (function () {
    var ROWS = 20000000, FILES = 8, UPD = 48000, INS = 2000, TOUCHED = [2, 5];
    var LIVE_V3 = FILES - TOUCHED.length + 3;
    if (ROWS / FILES !== 2500000 || UPD + INS !== 50000 || TOUCHED.length / FILES !== 0.25 || LIVE_V3 !== 9) throw new Error('lakehouse-tables: data');
    var K = kit(), P = 'tspark-lh-';
    var fx = function (i) { return 26 + (i % 4) * 96; }, fy = function (i) { return 64 + Math.floor(i / 4) * 40; };
    var base = range(FILES).map(function (i) { return P + 'f' + i; });
    var NEW = [['m0', 'new-2', 0, 144], ['m1', 'new-5', 1, 144], ['m2', 'ins-1', 2, 144], ['bad', 'bad-1', 3, 144]];
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Hoshi Mart · customers table · <b>example figures</b>', { cls: 'label' }) +
      K.i(P + 'fb', 14, 32, '<div class="tspark-bh">s3://hoshi/customers/ · files</div>', { w: 400, h: 252, cls: 'tspark-box gray' }) +
      base.map(function (id, i) { return K.i(id, fx(i), fy(i), 'part-' + i, { w: 88, h: 30, cls: 'tspark-blk blue' }); }).join('') +
      NEW.map(function (n) { return K.i(P + n[0], fx(n[2]), n[3], n[1], { w: 88, h: 30, cls: 'tspark-blk green' }); }).join('') +
      K.i(P + 'c0', 26, 186, 'big-0 · 10M rows', { w: 184, h: 30, cls: 'tspark-blk green' }) +
      K.i(P + 'c1', 218, 186, 'big-1 · 10M rows', { w: 184, h: 30, cls: 'tspark-blk green' }) +
      K.i(P + 'rej', 26, 238, 'append: amount = "abc" · rejected', { cls: 'chip red' }) +
      K.i(P + 'lb', 430, 32, '<div class="tspark-bh">transaction log · versions</div>', { w: 350, h: 252, cls: 'tspark-box gray' }) +
      ['v0 · WRITE · 8 files · 20M rows', 'v1 · MERGE · −2 files, +3 files', 'v2 · APPEND · bad batch', 'v3 · RESTORE to v1', 'v4 · OPTIMIZE · 9 files → 2']
        .map(function (t, v) { return K.i(P + 'v' + v, 442, 62 + v * 42, t, { w: 326, h: 34, cls: 'tspark-pl gray' }); }).join('') +
      K.note(P + 'n', 14, 298, 766) +
      K.moral(P + 'moral', 404, 'A transaction log gives files database habits: atomic commits, history and safe changes');
    var NOTES = [
      ['red', 'Readers saw <b>half old, half new</b> files, so customers went missing from the morning report. A plain folder has no transactions.'],
      ['blue', 'Readers only follow <b>committed</b> versions in the log, so they never see half a write. Writers commit all or nothing.'],
      ['green', 'Rewrite <b>2 of 8 files</b> (25%) instead of all 20 million rows. The two old files stay on storage for now.'],
      ['purple', '<code>VERSION AS OF 0</code> still finds part-2 and part-5, because version 0 lists them. Handy for audits and “what changed?”.'],
      ['amber', 'Restoring writes a <b>new</b> version that points back at v1’s files. History stays complete: v2 is still visible in the log.'],
      ['green', 'Many small files from frequent appends slow every read. Compaction rewrites <b>9 files into 2</b>; readers get the same rows.'],
      ['gray', 'VACUUM deletes files that no version inside the <b>retention period</b> needs. Time travel to those old versions is then gone.'],
      ['red', 'The table has a <b>schema</b>. A write with text in a number column fails instead of quietly mixing types.'],
      null];
    var CUR = [-1, 0, 1, 1, 3, 4, 4, 4, 4];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'fb'];
      var dim = {}, gone = {};
      base.forEach(function (id) { on.push(id); });
      if (k >= 2) on.push(P + 'm0', P + 'm1', P + 'm2');
      if (k >= 4) on.push(P + 'bad');
      if (k >= 5) on.push(P + 'c0', P + 'c1');
      if (k >= 2) TOUCHED.forEach(function (i) { dim[base[i]] = 1; });
      if (k >= 4) dim[P + 'bad'] = 1;
      if (k >= 5) { base.forEach(function (id) { dim[id] = 1; }); dim[P + 'm0'] = dim[P + 'm1'] = dim[P + 'm2'] = 1; }
      if (k >= 6) Object.keys(dim).forEach(function (id) { gone[id] = 1; });
      on = on.filter(function (id) { return !gone[id]; });
      if (k >= 1) on.push(P + 'lb');
      range(5).forEach(function (v) { if (v <= Math.max(CUR[k], 0) && k >= 1) on.push(P + 'v' + v); });
      if (k >= 7) on.push(P + 'rej');
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      base.concat([P + 'm0', P + 'm1', P + 'm2', P + 'bad']).forEach(function (id) { if (dim[id] && !gone[id]) a.add(id, 'gone'); else a.rm(id, 'gone'); });
      base.forEach(function (id, i) { tone(a, id, k === 0 && i % 3 === 1 ? 'amber' : k === 3 && TOUCHED.indexOf(i) >= 0 ? 'purple' : 'blue'); });
      tone(a, P + 'bad', 'red');
      range(5).forEach(function (v) {
        var t = v === CUR[k] ? 'green' : (k === 3 && v === 0) ? 'purple' : v === 2 ? 'red' : 'gray';
        tone(a, P + 'v' + v, t);
      });
      tone(a, P + 'fb', k === 0 ? 'red' : 'gray');
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 2) a.flash([P + 'm0', P + 'm1', P + 'm2']);
      if (k === 7) a.flash(P + 'rej');
    };
    S.push({
      level: 'pro', id: 'lakehouse-tables', title: 'Lakehouse Tables: MERGE, Time Travel and Compaction', pillar: 'Lakehouse', file: 'customers.sql', lang: 'sql',
      tag: 'Table formats such as <b>Delta Lake</b> and <b>Apache Iceberg</b> add a <b>transaction log</b> to Parquet files: safe updates, history you can query, and tidy files.',
      code: [
        '-- Hoshi Mart · customers · Delta Lake SQL · example figures',
        '-- before: df.write.mode("overwrite").parquet(path)',
        '-- readers could see a half-written folder',
        'CREATE TABLE customers USING DELTA AS SELECT * FROM raw; -- v0',
        '-- _delta_log/ holds one commit file per version',
        'MERGE INTO customers t USING changes c',
        '  ON t.customer_id = c.customer_id',
        '  WHEN MATCHED THEN UPDATE SET *',
        '  WHEN NOT MATCHED THEN INSERT *;                  -- v1',
        'SELECT count(*) FROM customers VERSION AS OF 0;    -- time travel',
        '-- v2: a bad batch appended by mistake',
        'RESTORE TABLE customers TO VERSION AS OF 1;        -- v3',
        'OPTIMIZE customers;                                -- v4',
        'VACUUM customers;  -- delete files past the retention period',
        '-- INSERT with amount = \'abc\' -> schema mismatch, rejected'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2], 'Hoshi Mart keeps 20 million customers as <b>plain Parquet files</b>. The nightly job overwrote them while a dashboard was reading.'],
        [[3, 4], 'A <b>table format</b> (Delta Lake, Apache Iceberg, Apache Hudi) adds a <b>transaction log</b> beside the files. Each commit makes a new version.'],
        [[5, 6, 7, 8], '<b>MERGE</b> applies 50,000 changes: 48,000 updates and 2,000 new customers. Only the files holding matched rows are rewritten.'],
        [[9], '<b>Time travel</b>: old files are kept for a while, so you can query the table exactly as it was at an earlier version.'],
        [[10, 11], 'A bad batch lands as v2. <b>RESTORE</b> to v1 fixes it in minutes, not a weekend of rebuilding.'],
        [[12], '<b>Compaction</b> (OPTIMIZE in Delta Lake) merges small files into large ones. The data is unchanged; reads get faster.'],
        [[13], 'Old files pile up and cost money. <b>VACUUM</b> removes the ones no recent version needs.'],
        [[14], '<b>Schema enforcement</b>: one bad producer cannot corrupt the table with the wrong column types.'],
        [[5, 11], 'Atomic commits, MERGE, history and maintenance: that is what turns a data lake into a lakehouse.']
      ])
    });
  })();

  /* ======================= 2. Slow-job incident ======================= */
  (function () {
    var BEFORE = [60, 130, 10, 20], AFTER = [12, 18, 8, 7], START = 150, SLA = 360, LIMIT = 90;
    var FILES = 180000, KB = 40, HOT = 0.35, OUT_BEFORE = 4000, OUT_AFTER = 40;
    var TB = sum(BEFORE), TA = sum(AFTER);
    var hm = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; };
    if (TB !== 220 || TA !== 45 || hm(START + TB) !== '06:10' || hm(START + TA) !== '03:15' || hm(SLA) !== '06:00' ||
      FILES * KB / 1e6 !== 7.2 || BEFORE[0] + BEFORE[1] !== 190 || !(TA < LIMIT && TB > LIMIT)) throw new Error('slow-job-incident: data');
    var K = kit(), P = 'tspark-in-';
    var LBL = ['stage 1 · read input', 'stage 2 · join coupons', 'stage 3 · aggregate', 'stage 4 · write'];
    var bars = range(4).map(function (i) { return P + 'b' + i; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Hoshi Mart · nightly sales job · <b>example incident</b>', { cls: 'label' }) +
      K.i(P + 'card', 20, 36, '<div class="hd">nightly sales job · JST</div>' + field('start', '02:30') + field('SLA', '06:00') +
        field('finished', '–', P + 'fin') + field('duration', '–', P + 'dur'), { w: 300, cls: 'card gray' }) +
      K.note(P + 'n', 340, 36, 440) +
      bars.map(function (id, i) { return K.bar(id, 20, 220 + i * 30, 760, LBL[i], 200, 'gray'); }).join('') +
      K.bar(P + 'tot', 20, 344, 760, 'total', 200, 'gray') +
      K.i(P + 'ev', 20, 376, '<span id="' + P + 'evt"></span>', { cls: 'chip amber' }) +
      K.moral(P + 'moral', 404, 'Communicate first, find the slow stage, fix the cause, then add an alarm');
    var NOTES = [
      ['red', 'Normally the job takes <b>45 min</b>. Last night it ran for 3 h 40 min. A New Year campaign started the day before.'],
      ['blue', 'Status message: “Sales dashboard delayed. Yesterday’s figures are still correct. Next update at 07:00.”'],
      ['amber', 'Stages 1 and 2 take <b>190 of 220</b> minutes. Look there first; ignore the rest for now.'],
      ['amber', 'A streaming job writes a file every few seconds into the same folder. Nobody compacted it.'],
      ['red', 'One task got every NEWYEAR26 order. The other 199 tasks finished in a minute and waited.'],
      ['green', 'The coupons table is only 3 MB, so a broadcast join keeps the orders in place: no shuffle, no hot task.'],
      ['green', 'Back to <b>45 min</b>. Finished at <b>03:15</b>, long before the 06:00 SLA.'],
      ['blue', 'Alert if the run passes <b>90 min</b> · check the top keys before big joins · compact streaming folders daily · write a blameless postmortem.'],
      null];
    var EV = [null, null, null, '180,000 files × 40 KB = 7.2 GB', 'max task 125 min · median 1 min · 35% one coupon', 'input compacted · coupons broadcast', 'write: 4,000 files → 40', null, null];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'card', P + 'n'];
      if (k >= 2) on = on.concat(bars, [P + 'tot']);
      if (EV[k]) on.push(P + 'ev');
      if (k >= 8) on.push(P + 'moral');
      if (!NOTES[k]) on.splice(on.indexOf(P + 'n'), 1);
      K.view(a, on);
      var cur = BEFORE.map(function (b, i) { return k >= 6 || (k === 5 && i < 2) ? AFTER[i] : b; });
      bars.forEach(function (id, i) {
        var fixed = cur[i] !== BEFORE[i], hot = !fixed && i < 2 && k >= 2;
        setBar(a, id, cur[i] / TB, cur[i] + ' min', fixed ? 'green' : hot ? 'red' : 'gray');
      });
      var tot = sum(cur), done = k >= 6;
      setBar(a, P + 'tot', tot / TB, tot + ' min', tot > LIMIT ? 'red' : 'green');
      a.text(P + 'fin', done ? hm(START + TA) : k >= 2 ? hm(START + TB) + ' (late)' : 'still running');
      a.text(P + 'dur', done ? TA + ' min' : k >= 2 ? TB + ' min' : '–');
      tone(a, P + 'card', done ? 'green' : 'red');
      if (EV[k]) { a.text(P + 'evt', EV[k]); tone(a, P + 'ev', k >= 5 ? 'green' : 'amber'); }
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 3) a.flash(bars[0]);
      if (k === 4) a.flash(bars[1]);
      if (k === 6) a.flash(P + 'tot');
    };
    S.push({
      level: 'pro', id: 'slow-job-incident', title: 'Incident: The Nightly Job That Got Slow', pillar: 'Operations', file: 'incident_notes.py',
      tag: 'A real-style incident: the nightly job misses its deadline. <b>Communicate</b>, read the <b>Spark UI</b>, fix the <b>root causes</b>, then make sure it cannot happen quietly again.',
      code: [
        '# Hoshi Mart · nightly sales job · incident notes (example)',
        '# 02:30 start · 06:00 SLA · 06:10 still running',
        '# normal: 45 min · last night: 220 min',
        '# 1. tell the business first, then investigate',
        '# 2. Spark UI -> Stages, sort by Duration',
        '# stage 1: 180,000 input files of ~40 KB',
        'spark.read.parquet("s3://hoshi/orders/date=2026-01-01/")',
        '# stage 2: max task 125 min vs median 1 min',
        'orders.groupBy("coupon").count().orderBy(F.desc("count"))',
        '# fix: compact input; broadcast the 3 MB coupon table',
        'orders.join(F.broadcast(coupons), "coupon")',
        'spark.conf.set("spark.sql.adaptive.enabled", "true")',
        '# after: 12 + 18 + 8 + 7 = 45 min, done 03:15',
        '# prevent: alert > 90 min, skew check, postmortem'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2], '06:10 JST: Hoshi Mart’s store managers open an <b>empty sales dashboard</b>. The nightly job, due at 06:00, is still running.'],
        [[3], 'First <b>communicate</b>: say what is late, what is still safe to use, and when the next update comes. Then investigate.'],
        [[4], 'Open the <b>Spark UI</b> and sort the stages by duration. Find where the time actually goes.'],
        [[5, 6], 'Stage 1 runs <b>180,000 tasks</b>: the input is full of tiny files. Most of the time goes to opening files, not reading data.'],
        [[7, 8], 'Stage 2 shows <b>skew</b>: 35% of orders use one coupon code, NEWYEAR26, so one task does a third of the join.'],
        [[9, 10], 'Fix the causes: compact the input, and <b>broadcast</b> the small coupons table. Stages 1 and 2 drop to 12 and 18 min.'],
        [[11, 12], 'Smaller fixes: AQE merges tiny shuffle partitions, and the write makes 40 files instead of 4,000.'],
        [[13], 'Prevent the next one, and share what you learned without blaming people.'],
        [[3, 13], 'Tell people, measure stages, fix root causes, add alarms: the same order works for most data incidents.']
      ])
    });
  })();

  /* ======================= 3. Cluster cost review ======================= */
  (function () {
    var PRICE = 120, SPOT = 48, NODES = 20, DAYS = 30, RUN_H = 3, RIGHT_N = 14, RIGHT_H = 3.5;
    var HOURS = 24 * DAYS, BUSY = RUN_H * DAYS;
    var A = NODES * HOURS * PRICE, B = NODES * RUN_H * DAYS * PRICE, C = RIGHT_N * RIGHT_H * DAYS * PRICE,
      D = ((RIGHT_N - 1) * SPOT + PRICE) * RIGHT_H * DAYS;
    if (A !== 1728000 || B !== 216000 || C !== 176400 || D !== 78120 || BUSY / HOURS !== 0.125 || SPOT / PRICE !== 0.4 || HOURS !== 720) throw new Error('cluster-cost: data');
    var COST = [A, B, C, D];
    var K = kit(), P = 'tspark-cc-';
    var LBL = ['A · always on, 20 nodes', 'B · job cluster, 3 h a day', 'C · right-sized, 14 nodes', 'D · spot executors'];
    var bars = range(4).map(function (i) { return P + 'b' + i; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Sakura Logistics · Spark cost review · <b>example prices</b>', { cls: 'label' }) +
      K.i(P + 'card', 20, 36, '<div class="hd">current cluster</div>' + field('nodes', '20 × ¥120 / h') + field('hours on / month', '720') +
        field('busy hours', '–', P + 'bz') + field('utilisation', '–', P + 'ut'), { w: 300, cls: 'card gray' }) +
      K.note(P + 'n', 340, 36, 440) +
      bars.map(function (id, i) { return K.bar(id, 20, 220 + i * 30, 760, LBL[i], 220, ['red', 'amber', 'blue', 'green'][i]); }).join('') +
      K.i(P + 'risk', 20, 344, 'spot nodes can be reclaimed → keep an SLA buffer', { cls: 'chip amber' }) +
      K.i(P + 'adhoc', 20, 374, 'analysts: small autoscaling cluster · stops after 30 idle min', { cls: 'chip blue' }) +
      K.moral(P + 'moral', 404, 'Measure, switch off idle time, right-size, then buy cheaper capacity');
    var NOTES = [
      ['gray', 'The cluster runs <b>day and night</b>. The nightly job uses it for about 3 hours; the rest is idle.'],
      ['red', '90 busy hours ÷ 720 hours = <b>12.5%</b>. Seven of every eight paid hours do nothing.'],
      ['amber', 'Same hardware, same runtime, <b>−87.5%</b>. Start-up takes a few minutes, so start the job a little earlier.'],
      ['blue', 'Check first: CPU, memory and spill in the Spark UI. Then <b>test</b> the smaller size on real data before switching.'],
      ['green', '13 spot executors at ¥48 + 1 on-demand driver at ¥120 = ¥744 an hour × 3.5 h × 30 days.'],
      ['amber', 'Losing an executor loses its <b>shuffle files</b> too, so Spark recomputes them. Mix in some on-demand nodes and keep a fallback.'],
      ['blue', 'Daytime analysts were the reason the big cluster stayed on. A small cluster of their own, with <b>auto-stop</b>, removes that reason.'],
      ['purple', 'Phase 1: job clusters. Phase 2: right-size after a 2-week test. Phase 3: spot. Each phase has a check and a <b>rollback</b>. A written proposal with options and risks helps the client’s internal approval (ringi).'],
      null];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'card', P + 'b0'];
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 2) on.push(P + 'b1');
      if (k >= 3) on.push(P + 'b2');
      if (k >= 4) on.push(P + 'b3');
      if (k >= 5) on.push(P + 'risk');
      if (k >= 6) on.push(P + 'adhoc');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      bars.forEach(function (id, i) { setBar(a, id, COST[i] / A, '¥' + comma(COST[i])); });
      a.text(P + 'bz', k >= 1 ? BUSY + ' (3 h × 30)' : '–');
      a.text(P + 'ut', k >= 1 ? (100 * BUSY / HOURS) + '%' : '–');
      tone(a, P + 'card', k >= 1 ? 'red' : 'gray');
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k >= 2 && k <= 4) a.flash(bars[k - 1]);
      if (k === 5) a.flash(P + 'risk');
    };
    S.push({
      level: 'pro', id: 'cluster-cost', title: 'Client Case: Cutting a Spark Bill', pillar: 'Cost', file: 'cost_review.py',
      tag: 'A client pays for a cluster that is <b>idle most of the day</b>. Measure use, switch off idle time, <b>right-size</b>, then use <b>cheaper capacity</b>, each step with a check.',
      code: [
        '# Sakura Logistics · Spark cost review · example prices (JPY)',
        'PRICE, SPOT = 120, 48     # per node-hour',
        'NODES, DAYS = 20, 30',
        'always_on = NODES * 24 * DAYS * PRICE     # 1,728,000',
        'busy = 3 * DAYS                           # 90 of 720 h',
        'print(busy / (24 * DAYS))                 # 0.125',
        'job_cluster = NODES * 3 * DAYS * PRICE    # 216,000',
        '# Spark UI: low CPU, no spill -> try 14 nodes',
        'right = 14 * 3.5 * DAYS * PRICE           # 176,400',
        '# executors on spot, driver on-demand',
        'spot = (13 * SPOT + 1 * PRICE) * 3.5 * DAYS  # 78,120',
        '# risk: reclaimed nodes -> retries; keep SLA buffer',
        '# analysts: small autoscaling cluster, auto-stop 30 min',
        '# plan: job clusters -> right-size (2-week test) -> spot',
        'print(always_on, job_cluster, right, spot)'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2, 3], 'Client brief: Sakura Logistics pays <b>¥1,728,000 a month</b> for a Spark cluster and wants it cut, without missing the 06:00 deadline.'],
        [[4, 5], '<b>Measure first.</b> The 20-node cluster is on 720 hours a month but busy only 90 of them.'],
        [[6], '<b>Job clusters</b>: start a cluster for the nightly job and shut it down afterwards. 20 nodes × 3 h a day = <b>¥216,000</b>.'],
        [[7, 8], '<b>Right-size</b>: CPU is low and nothing spills. A test with 14 nodes takes 3.5 h, still well before 06:00: <b>¥176,400</b>.'],
        [[9, 10], '<b>Spot capacity</b> for the executors (60% cheaper in this example), on-demand for the driver: <b>¥78,120</b> a month.'],
        [[11], 'Spot nodes can be taken back at short notice. Plan for it instead of hoping it will not happen.'],
        [[12], 'Ad hoc users need a different answer from the nightly batch job.'],
        [[13, 14], 'Recommend in <b>phases</b>, so the client can approve, test and roll back one change at a time.'],
        [[3, 10], 'From ¥1.73 million to about ¥78,000 a month in this example, in safe, measured steps.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lakehouse-tables': {
      facts: [
        ['Table format', 'A transaction log plus metadata over Parquet files: Delta Lake, Apache Iceberg, Apache Hudi'],
        ['ACID commit', 'A write becomes visible all at once or not at all; readers see one consistent version'],
        ['MERGE INTO', 'Upsert: update matched rows, insert new ones, optionally delete, in one commit'],
        ['Time travel', 'Query an earlier version or timestamp, as long as its files have not been removed'],
        ['Compaction / VACUUM', 'Rewrite small files into large ones; delete files no version within the retention period needs']
      ],
      pitfalls: [
        'Overwriting a table folder in place while others read it.',
        'Running VACUUM with a very short retention, which breaks time travel and slow readers.',
        'MERGE with duplicate keys in the source batch, which makes the match ambiguous and fails.'
      ],
      uses: [
        'Applying daily change data (CDC) from an operational database to an analytics table.',
        'Rolling back a bad load in minutes during an incident.',
        'Reproducing last month’s report exactly for an audit.'
      ],
      interview: [
        { q: 'What does a table format add to plain Parquet files?', a: 'A transaction log with versions: atomic commits, consistent reads, MERGE/UPDATE/DELETE, schema enforcement and time travel.' },
        { q: 'Why do lakehouse tables need compaction?', a: 'Frequent small writes create many small files, which slow listing and reading. Compaction rewrites them into fewer large files without changing the data.' }
      ]
    },
    'slow-job-incident': {
      facts: [
        ['SLA', 'The time by which the output must be ready, agreed with the business'],
        ['Spark UI stages tab', 'Duration per stage, plus task summary (min, median, max) and input, shuffle and spill sizes'],
        ['Small files', 'Many tiny input files mean many tiny tasks and slow file listing'],
        ['Skew signal', 'Max task time far above the median in one stage'],
        ['Blameless postmortem', 'A write-up of what happened, why and what changes, focused on systems, not people']
      ],
      pitfalls: [
        'Silently rerunning the job without telling the people waiting for it.',
        'Adding nodes before finding which stage is slow.',
        'Fixing the symptom tonight and never adding an alert or a check.'
      ],
      uses: [
        'Night-shift runbooks for batch pipelines with a morning deadline.',
        'Duration alerts and data-quality checks in the scheduler.',
        'Monthly review of the slowest and most expensive jobs.'
      ],
      interview: [
        { q: 'A nightly Spark job is suddenly four times slower. How do you start?', a: 'Tell stakeholders, then compare stage durations with a normal run in the Spark UI, find the stage that grew, and check its task summary for skew, spill, file counts and input size changes.' },
        { q: 'What goes into a good postmortem?', a: 'Timeline, impact, root causes, what went well, and owned, dated actions such as alerts or checks, written without blaming individuals.' }
      ]
    },
    'cluster-cost': {
      facts: [
        ['Utilisation', 'Busy hours ÷ paid hours; the first number to measure in a cost review'],
        ['Job cluster', 'A cluster created for one job run and terminated when it ends'],
        ['Right-sizing', 'Matching node count and size to the work, measured on real runs'],
        ['Spot / preemptible capacity', 'Spare cloud capacity sold at a discount that the provider can reclaim at short notice'],
        ['Auto-termination', 'Stopping an idle interactive cluster after a set number of minutes']
      ],
      pitfalls: [
        'Putting the driver on spot capacity: losing it fails the whole job.',
        'Right-sizing from one quiet night instead of a busy period such as month-end.',
        'Cutting cost without the SLA in mind, then missing the deadline.'
      ],
      uses: [
        'Quarterly FinOps reviews of data platform spend.',
        'Separating batch, streaming and ad hoc workloads onto different clusters.',
        'Proposals to clients with options, savings, risks and a rollback for each change.'
      ],
      interview: [
        { q: 'How would you lower a Spark cluster bill?', a: 'Measure utilisation, move batch work to job clusters, right-size on real runs, use spot capacity for executors with a fallback, and give ad hoc users auto-stopping clusters.' },
        { q: 'What are the risks of spot executors?', a: 'Nodes can be reclaimed mid-job, losing tasks and shuffle files, so stages are recomputed and runtime grows. Keep the driver on-demand, mix capacity and leave time before the SLA.' }
      ]
    }
  });
})();
