/* Spark & Big Data track: Advanced lessons (level 'adv'): data skew, executor memory and spill, streaming watermarks.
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
  var max = function (xs) { return Math.max.apply(null, xs); };

  /* ======================= 1. Data skew ======================= */
  (function () {
    var OWN = [180, 170, 190, 170, 180, 160, 180, 160], GUEST = 2400, SALTS = 8, MB_S = 10, AQE_SPLIT = 10;
    var N = OWN.length;
    var BEFORE = OWN.map(function (x, i) { return i === N - 1 ? x + GUEST : x; });
    var SALTED = OWN.map(function (x) { return x + GUEST / SALTS; });
    var AQE = BEFORE.map(function (x, i) { return i === N - 1 ? x / AQE_SPLIT : x; });
    var secs = function (xs) { return xs.map(function (x) { return x / MB_S; }); };
    var med = function (xs) { var o = secs(xs).sort(function (x, y) { return x - y; }); return (o[3] + o[4]) / 2; };
    var MEDIAN = med(BEFORE);
    if (max(secs(BEFORE)) !== 256 || MEDIAN !== 18 || max(secs(OWN)) !== 19 || max(secs(SALTED)) !== 49 ||
      max(secs(AQE)) !== 25.6 || GUEST / SALTS !== 300 ||
      med(OWN) !== 17.5 || med(SALTED) !== 47.5 || med(AQE) !== 18) throw new Error('data-skew: data');
    var K = kit(), P = 'tspark-sk-';
    var bars = range(N).map(function (i) { return P + 'b' + i; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · orders ⋈ customers · <b>example sizes</b>', { cls: 'label' }) +
      bars.map(function (id, i) { return K.bar(id, 20, 44 + i * 32, 510, 'task ' + (i + 1), 56, 'blue'); }).join('') +
      K.i(P + 'card', 552, 36, '<div class="hd">stage 2 · join</div>' + field('slowest task', '–', P + 'mx') + field('median task', '–', P + 'md') +
        field('stage time', '–', P + 'st'), { w: 228, cls: 'card gray' }) +
      K.note(P + 'n', 552, 186, 228) +
      K.i(P + 'hot', 20, 310, 'customer_id = <b>GUEST</b> · 2,400 MB in one task', { cls: 'chip red' }) +
      K.i(P + 'fix', 20, 346, '<span id="' + P + 'fixt"></span>', { cls: 'chip green' }) +
      K.moral(P + 'moral', 404, 'A stage is as slow as its biggest task: spread the hot key');
    /* view per step: which sizes, and show sizes (MB) or times (s) */
    var VIEW = [null, [BEFORE, 'mb'], [BEFORE, 's'], [BEFORE, 's'], [BEFORE, 's'], [OWN, 's'], [SALTED, 's'], [AQE, 's'], [SALTED, 's']];
    var FIX = [null, null, null, null, null, 'fix 1 · GUEST rows skip the join', 'fix 2 · salt: GUEST → 8 sub-keys', 'fix 3 · AQE splits task 8 into 10', 'fix 2 · salt: GUEST → 8 sub-keys'];
    var NOTES = [null, null,
      ['red', 'Seven tasks finish in about <b>18 s</b>. Task 8 runs for <b>256 s</b> while the other cores wait.'],
      ['amber', 'More executors do not help: <b>one key always goes to one task</b>. The cluster sits mostly idle.'],
      ['blue', 'Count rows per key. <code>GUEST</code> (orders without an account) is far ahead of every real customer.'],
      ['green', 'Guest orders have no customer row anyway. Handle them apart and join only the rest: slowest task <b>19 s</b>.'],
      ['green', 'Add a random <b>salt</b> 0–7 to the key, and copy each customer row 8 times. GUEST spreads over 8 tasks: <b>49 s</b>.'],
      ['purple', 'With AQE on, Spark detects the oversized partition at run time and <b>splits it</b> for you: pieces of about 26 s.'],
      null];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'card'].concat(bars);
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 1 && k <= 4) on.push(P + 'hot');
      if (FIX[k]) on.push(P + 'fix');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      var v = VIEW[k];
      bars.forEach(function (id, i) {
        if (!v) { setBar(a, id, 0, '–', 'blue'); return; }
        var x = v[0][i], s = x / MB_S, big = i === N - 1 && x > 1000;
        var label = v[1] === 'mb' ? comma(x) + ' MB' : (k === 7 && i === N - 1 ? '10 × ' + s + ' s' : s + ' s');
        setBar(a, id, v[1] === 'mb' ? x / BEFORE[N - 1] : s / 256, label, big ? 'red' : k >= 5 ? 'green' : 'blue');
      });
      var t = v && v[1] === 's' ? secs(v[0]) : null;
      a.text(P + 'mx', t ? max(t) + ' s' : '–');
      a.text(P + 'md', t ? med(v[0]) + ' s' : '–');
      a.text(P + 'st', t ? '≈ ' + max(t) + ' s' : '–');
      tone(a, P + 'card', !t ? 'gray' : max(t) > 100 ? 'red' : 'green');
      if (FIX[k]) a.text(P + 'fixt', FIX[k]);
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 1) a.flash(bars[N - 1]);
      if (k === 2) a.flash(P + 'st');
    };
    S.push({
      level: 'adv', id: 'data-skew', title: 'Data Skew and Stragglers', pillar: 'Performance', file: 'skew.py',
      tag: 'When one key holds a huge share of the rows, one task gets all of them. That <b>straggler</b> decides the stage time, so <b>spread the hot key</b>.',
      code: [
        '# Kumo Retail · orders x customers · example sizes',
        'j = orders.join(customers, "customer_id")',
        '# shuffle: partition = hash(customer_id) % 8',
        '# task MB: 180 170 190 170 180 160 180 2560',
        '# stage time = slowest task: 256 s (median 18 s)',
        '# more executors? the hot key still goes to one task',
        '(orders.groupBy("customer_id").count()',
        '       .orderBy("count", ascending=False).show(3))',
        'guest = orders.filter("customer_id = \'GUEST\'")',
        'rest = orders.filter("customer_id <> \'GUEST\'").join(customers, "customer_id")',
        '# salt: split every key into 8 sub-keys',
        'o = orders.withColumn("salt", (F.rand() * 8).cast("int"))',
        'c = customers.crossJoin(spark.range(8).withColumnRenamed("id", "salt"))',
        'j = o.join(c, ["customer_id", "salt"])',
        'spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2], 'Kumo Retail joins orders with customers. The shuffle sends each row to a task by <b>hash(customer_id)</b>: 8 tasks here.'],
        [[3], 'Most tasks get 160–190 MB. Task 8 gets <b>2,560 MB</b>, because every guest order has the same key, <code>GUEST</code>.'],
        [[4], 'Tasks run in parallel, so the stage takes as long as the <b>slowest task</b>. Here that is 256 s, not 18 s.'],
        [[5], 'This is <b>data skew</b>. In the Spark UI it shows as a max task time far above the median.'],
        [[6, 7], 'First find the hot key: count rows per key and look at the top few.'],
        [[8, 9], '<b>Fix 1</b>, often the best: treat the hot key as a special case when the business logic allows it.'],
        [[10, 11, 12, 13], '<b>Fix 2</b>: <b>salting</b>. A random suffix splits one key into many, at the cost of copying the other side.'],
        [[14], '<b>Fix 3</b>: adaptive query execution can split skewed join partitions automatically. Check that it is on.'],
        [[4, 13], 'Compare max and median task time; when they differ wildly, find the hot key and spread it.']
      ])
    });
  })();

  /* ======================= 2. Executor memory and spill ======================= */
  (function () {
    var HEAP = 8192, RES = 300, FRAC = 0.6, CORES = 4, OVF = 0.10, OVMIN = 384, DATA_MB = 30 * 1024;
    var OVER = Math.max(OVMIN, HEAP * OVF), UNI = (HEAP - RES) * FRAC, USER = (HEAP - RES) * (1 - FRAC), SHARE = UNI / CORES;
    var CASES = [[200, DATA_MB / 200], [20, DATA_MB / 20], [1, 12288]];
    if (Math.round(OVER) !== 819 || Math.round(UNI * 10) !== 47352 || Math.round(USER) !== 3157 || Math.round(SHARE) !== 1184 ||
      Math.round(UNI / 2) !== 2368 || CASES[0][1] !== 153.6 || CASES[1][1] !== 1536) throw new Error('memory-spill: data');
    var K = kit(), P = 'tspark-mm-';
    var TOT = HEAP + OVER, SC = 760 / TOT;
    var xs = function (mb) { return 20 + mb * SC; };
    var seg = function (id, from, mb, html, t) { return K.i(id, xs(from), 64, html, { w: mb * SC, h: 34, cls: 'tspark-seg ' + t }); };
    var tasks = range(CORES).map(function (i) { return P + 't' + i; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · one executor · <b>example job</b>', { cls: 'label' }) +
      K.i(P + 'box', 14, 32, '<div class="tspark-bh">executor · 8 GB heap · 4 cores</div>', { w: 772, h: 104, cls: 'tspark-box ghost gray' }) +
      seg(P + 'hp', 0, HEAP, 'JVM heap 8,192 MB', 'blue') +
      seg(P + 'rs', 0, RES, '', 'gray') +
      seg(P + 'us', RES, USER, 'user 3,157 MB', 'gray') +
      seg(P + 'un', RES + USER, UNI, 'unified 4,735 MB', 'purple') +
      seg(P + 'ex', RES + USER, UNI / 2, 'execution 2,368', 'blue') +
      seg(P + 'st', RES + USER + UNI / 2, UNI / 2, 'storage 2,368', 'green') +
      seg(P + 'ov', HEAP, OVER, '', 'amber') +
      K.i(P + 'rsl', 20, 106, '← 300 MB reserved', { cls: 'label' }) +
      K.i(P + 'ovl', 632, 106, 'overhead 819 MB ↑', { cls: 'label' }) +
      tasks.map(function (id, i) { return K.bar(id, 20, 158 + i * 30, 520, 'task ' + (i + 1), 56, 'gray'); }).join('') +
      K.i(P + 'card', 560, 150, '<div class="hd">shuffle of 30 GB</div>' + field('partitions', '–', P + 'cp') + field('per task', '–', P + 'cd') +
        field('result', '–', P + 'cr'), { w: 220, cls: 'card gray' }) +
      K.note(P + 'n', 20, 290, 760) +
      K.moral(P + 'moral', 404, 'Keep each task’s data well inside its share of execution memory');
    var NOTES = [null,
      ['amber', 'Overhead = max(384 MB, 10% of 8,192 MB) = <b>819 MB</b>, so the cluster really reserves about 9 GB per executor.'],
      ['gray', 'The other 40% (3,157 MB) is <b>user memory</b>: your own objects and Python-side data structures live here.'],
      ['purple', 'Caching fills storage; a big sort fills execution. If execution needs room, it can evict cached blocks.'],
      ['blue', 'Spark gives each running task between 1/(2×4) and 1/4 of execution memory, depending on what the others use.'],
      ['green', 'Each task holds about 150 MB of a 1,184 MB share: <b>no spill</b>.'],
      ['amber', 'Each task holds 1,536 MB, more than its share. The Spark UI shows <b>Spill (disk)</b> on the stage: the job is slower but correct.'],
      ['red', 'One row with a 12 GB list cannot be split or spilled. The executor dies; after <code>spark.task.maxFailures</code> (4) attempts the job fails.'],
      ['blue', 'Fix the data shape first: <b>more partitions</b> (or AQE), <b>fewer cores per executor</b>, no giant rows. Buying memory comes last.'],
      null];
    var CASE = [null, null, null, null, null, 0, 1, 2, 0, 0];
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'box'];
      if (k <= 1) on.push(P + 'hp');
      if (k >= 1) on.push(P + 'ov', P + 'ovl');
      if (k >= 2) on.push(P + 'rs', P + 'us', P + 'rsl');
      if (k === 2) on.push(P + 'un');
      if (k >= 3) on.push(P + 'ex', P + 'st');
      if (k >= 4) on = on.concat(tasks, [P + 'card']);
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 9) on.push(P + 'moral');
      K.view(a, on);
      var c = CASE[k];
      tasks.forEach(function (id) {
        if (c === null) { setBar(a, id, 0, '– / 1,184 MB', 'gray'); return; }
        var need = CASES[c][1], t = c === 0 ? 'green' : c === 1 ? 'amber' : 'red';
        setBar(a, id, Math.min(1, need / (SHARE * 1.5)), (c === 2 ? '12 GB' : comma(Math.round(need)) + ' MB') + ' / 1,184 MB', t);
      });
      if (c === 2) tasks.slice(1).forEach(function (id) { setBar(a, id, 0, '– / 1,184 MB', 'gray'); });
      a.text(P + 'cp', c === null ? '–' : c === 2 ? '1 hot key' : String(CASES[c][0]));
      a.text(P + 'cd', c === null ? '–' : c === 2 ? '12 GB' : c === 0 ? '≈ 150 MB' : '1.5 GB');
      a.text(P + 'cr', c === null ? '–' : ['fits', 'spills', 'OOM'][c]);
      tone(a, P + 'card', c === null ? 'gray' : ['green', 'amber', 'red'][c]);
      tone(a, P + 'box', k === 7 ? 'red' : 'gray');
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 1) a.flash(P + 'ov');
      if (k === 2) a.flash(P + 'un');
      if (k === 7) a.flash(P + 'box');
    };
    S.push({
      level: 'adv', id: 'memory-spill', title: 'Executor Memory, Spill and OOM', pillar: 'Tuning', file: 'memory.py',
      tag: 'Each task gets a <b>share</b> of an executor’s memory. Data that does not fit <b>spills</b> to disk (slow); one object that cannot fit kills the executor (<b>OOM</b>).',
      code: [
        '# Kumo Retail · executor memory · example job',
        '# spark-submit --executor-memory 8g --executor-cores 4',
        '# overhead: max(384 MB, 10% of 8,192) = 819 MB',
        'RESERVED = 300',
        'usable = (8192 - RESERVED) * 0.6   # spark.memory.fraction',
        'print(usable)              # 4735.2 MB unified',
        '# execution + storage share it (storageFraction 0.5)',
        'print(usable / 4)          # ~1184 MB per running task',
        'spark.conf.set("spark.sql.shuffle.partitions", 200)',
        '# 30 GB / 200 = ~150 MB per task: fits',
        'spark.conf.set("spark.sql.shuffle.partitions", 20)',
        '# 30 GB / 20 = 1.5 GB per task: spills to disk',
        '# collect_list() of one hot key: 12 GB -> OOM',
        '# fix: more partitions, fewer cores per executor,',
        '#      no giant rows, then more memory'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1], 'An executor started with <code>--executor-memory 8g</code> gets an <b>8 GB heap</b> and runs 4 tasks at once on its 4 cores.'],
        [[2], 'The container also needs <b>overhead</b> memory outside the heap, for the JVM itself, network buffers and Python workers.'],
        [[3, 4, 5], 'Spark keeps <b>300 MB</b> reserved. Of the rest, <code>spark.memory.fraction</code> = 0.6 is Spark’s <b>unified memory</b>: 4,735 MB.'],
        [[6], 'Unified memory is shared by <b>execution</b> (shuffles, joins, sorts) and <b>storage</b> (cache). Each side can borrow free space from the other.'],
        [[7], 'With 4 tasks running and nothing cached, each task can use about a quarter of it: roughly <b>1,184 MB</b>.'],
        [[8, 9], 'A 30 GB shuffle into <b>200</b> partitions: every task fits in its share and finishes in memory.'],
        [[10, 11], 'The same 30 GB in only <b>20</b> partitions: each task must <b>spill</b>, writing sorted chunks to local disk and reading them back.'],
        [[12], 'Worse: one key gathers a <b>12 GB</b> list with <code>collect_list()</code>. That is an <b>OutOfMemoryError</b>.'],
        [[13, 14], 'Most memory problems are data-shape problems, so change the shape before the hardware.'],
        [[7, 9], 'Know the share per task, size partitions to fit it, and watch the spill numbers in the Spark UI.']
      ])
    });
  })();

  /* ======================= 3. Streaming watermarks ======================= */
  (function () {
    /* [event minute, arrival minute] after 10:00 */
    var EV = [[1, 1], [2, 2], [3, 4], [4, 4], [6, 6], [7, 7], [9, 10], [11, 11], [12, 12], [8, 13], [14, 15], [16, 16], [18, 18], [19, 19], [21, 21], [22, 22], [4, 23]];
    var WM = 10, WIN = 5, NW = 6, LATE = 9, DROP = 16;
    var dropped = EV.map(function (e) {
      var seen = EV.filter(function (x) { return x[1] < e[1]; }).map(function (x) { return x[0]; });
      return seen.length ? e[0] < max(seen) - WM : false;
    });
    var counts = function (t) {
      var c = range(NW).map(function () { return 0; });
      EV.forEach(function (e, i) { if (e[1] <= t && !dropped[i]) c[Math.floor(e[0] / WIN)]++; });
      return c;
    };
    var maxEv = function (t) { return max(EV.filter(function (e) { return e[1] <= t; }).map(function (e) { return e[0]; })); };
    if (dropped.filter(Boolean).length !== 1 || !dropped[DROP] || dropped[LATE] || counts(10).join() !== '4,3,0,0,0,0' ||
      counts(13).join() !== '4,4,2,0,0,0' || counts(23).join() !== '4,4,3,3,2,0' || maxEv(22) - WM !== 12) throw new Error('streaming-watermarks: data');
    var K = kit(), P = 'tspark-sw-';
    var cx = function (w) { return 20 + w * 128; };
    var mm = function (m) { return '10:' + (m < 10 ? '0' : '') + m; };
    var slot = {};
    var nIn = range(NW).map(function () { return 0; });
    EV.forEach(function (e, i) { var w = Math.floor(e[0] / WIN); slot[i] = [w, nIn[w]++]; });
    var evIds = EV.map(function (e, i) { return P + 'e' + i; });
    var winIds = range(NW).map(function (w) { return P + 'w' + w; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · app clicks per 5 minutes · <b>example times</b>', { cls: 'label' }) +
      winIds.map(function (id, w) {
        return K.i(id, cx(w), 34, '<div class="tspark-bh">' + mm(w * WIN) + '–' + mm(w * WIN + WIN) + '</div>' +
          '<div class="tspark-swc"><b id="' + id + 'c">0</b><span id="' + id + 's"></span></div>', { w: 120, h: 196, cls: 'tspark-box gray' });
      }).join('') +
      evIds.map(function (id, i) {
        var s = slot[i];
        return K.i(id, cx(s[0]) + 8 + (s[1] % 3) * 36, 196 - Math.floor(s[1] / 3) * 28, ':' + (EV[i][0] < 10 ? '0' : '') + EV[i][0], { w: 32, h: 22, cls: 'tspark-blk blue' });
      }).join('') +
      K.i(P + 'card', 20, 246, '<div class="hd">stream state</div>' + field('clock (arrival)', '–', P + 'ck') + field('max event time', '–', P + 'mx') +
        field('watermark', '–', P + 'wm'), { w: 360, cls: 'card gray' }) +
      K.note(P + 'n', 400, 246, 380) +
      K.i(P + 'chk', 20, 364, 'checkpoint · offsets + state · s3://kumo/chk/clicks', { cls: 'chip purple' }) +
      K.moral(P + 'moral', 404, 'Count by event time, bound lateness with a watermark, and always set a checkpoint');
    var CLOCK = [0, 4, 10, 13, 13, 22, 23, 23, 23];
    var NOTES = [null,
      ['blue', 'Each micro-batch reads only <b>new</b> rows from the source, updates the counts, and commits.'],
      ['gray', 'Counts are grouped by <b>event time</b> (when the click happened), not by when the row arrived.'],
      ['amber', 'Late but not too late: the 10:05–10:10 count goes from 3 to <b>4</b>.'],
      ['blue', '<code>withWatermark("ts", "10 minutes")</code>: the watermark trails the newest event by 10 minutes. Now 10:12 − 10 = <b>10:02</b>.'],
      ['green', 'Newest event 10:22 → watermark <b>10:12</b>. Windows ending at or before 10:12 are final; in append mode they are written out now.'],
      ['red', 'The 10:04 click is <b>19 minutes</b> late, more than the 10-minute allowance. Spark does not count it.'],
      ['purple', 'The checkpoint folder belongs to <b>this query</b>. Keep it, and never share it between two queries.'],
      null];
    var draw = function (a, k) {
      var t = CLOCK[k];
      var on = [P + 'hl'].concat(winIds);
      if (k >= 1) on.push(P + 'card');
      EV.forEach(function (e, i) { if (t && e[1] <= t) on.push(evIds[i]); });
      if (NOTES[k]) on.push(P + 'n');
      if (k >= 7) on.push(P + 'chk');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      var c = counts(t), wm = k >= 4 ? maxEv(t) - WM : null;
      winIds.forEach(function (id, w) {
        var fin = wm !== null && (w + 1) * WIN <= wm;
        a.text(id + 'c', String(c[w]));
        a.text(id + 's', fin ? 'final · written' : t >= w * WIN ? 'open' : '');
        tone(a, id, fin ? 'green' : t >= w * WIN && t ? 'blue' : 'gray');
      });
      evIds.forEach(function (id, i) {
        tone(a, id, dropped[i] ? 'red' : i === LATE ? 'amber' : 'blue');
        if (dropped[i] && t >= EV[i][1]) a.add(id, 'gone'); else a.rm(id, 'gone');
      });
      a.text(P + 'ck', t ? mm(t) : '–');
      a.text(P + 'mx', t ? mm(maxEv(t)) : '–');
      a.text(P + 'wm', wm === null ? 'not set' : mm(wm));
      tone(a, P + 'card', k >= 4 ? 'blue' : 'gray');
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 3) a.flash(evIds[LATE]);
      if (k === 6) a.flash(evIds[DROP]);
      if (k === 7) a.flash(P + 'chk');
    };
    S.push({
      level: 'adv', id: 'streaming-watermarks', title: 'Streaming: Micro-batches and Watermarks', pillar: 'Streaming', file: 'clicks_stream.py',
      tag: 'Structured Streaming runs the same DataFrame code as small batches. Group by <b>event time</b>, let a <b>watermark</b> decide how late data may be, and keep a <b>checkpoint</b>.',
      code: [
        '# Kumo Retail · app clicks · example times',
        'from pyspark.sql import functions as F',
        'clicks = (spark.readStream.format("kafka")',
        '          .option("subscribe", "clicks").load())  # + parse ts',
        'counts = (clicks',
        '  .withWatermark("ts", "10 minutes")',
        '  .groupBy(F.window("ts", "5 minutes")).count())',
        'q = (counts.writeStream',
        '  .outputMode("append")',
        '  .trigger(processingTime="1 minute")',
        '  .option("checkpointLocation", "s3://kumo/chk/clicks")',
        '  .format("parquet").start("s3://kumo/clicks_5min/"))',
        '# watermark = max event time seen - 10 min',
        '# a window is final once the watermark passes its end',
        '# rows later than that are not counted'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1, 2, 3], 'App clicks stream in from a message queue. The team wants <b>clicks per 5-minute window</b>, by the time each click happened.'],
        [[9], 'Structured Streaming runs a small batch job every minute (a <b>micro-batch</b>) on the rows that arrived since the last one.'],
        [[4, 6], 'By 10:10 the batches have counted 4 clicks for 10:00–10:05 and 3 for 10:05–10:10. Running counts are kept as <b>state</b>.'],
        [[6], 'A phone was offline: a click from <b>10:08</b> arrives at 10:13. It still lands in the 10:05–10:10 window, which is still open.'],
        [[5, 12], 'State kept forever grows forever. A <b>watermark</b> says how late data may be: the newest event time minus 10 minutes.'],
        [[8, 13], 'Windows that end before the watermark are <b>final</b>: their result is emitted and their state is dropped.'],
        [[14], 'A click from <b>10:04</b> arrives at 10:23, behind the watermark. Its window is closed, so it is not counted.'],
        [[10], 'Each batch saves its source offsets and state to the <b>checkpoint</b>. After a crash, the query resumes from the last batch.'],
        [[5, 10], 'Event time, a watermark and a checkpoint turn a stream into correct, restartable results.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'data-skew': {
      facts: [
        ['Data skew', 'A few keys hold a large share of rows, so the tasks that get them run far longer'],
        ['Straggler', 'A task much slower than the rest; the stage cannot finish until it does'],
        ['Salting', 'Adding a random suffix to a hot key so its rows spread over many tasks; the other side is replicated per suffix'],
        ['AQE skew join', 'spark.sql.adaptive.skewJoin.enabled: Spark splits oversized partitions of a sort-merge join at run time'],
        ['Partial aggregation', 'For sum or count Spark pre-aggregates before the shuffle, so skew hurts joins and collect-style aggregations most']
      ],
      pitfalls: [
        'Adding executors to a skewed stage: the one hot task does not get faster.',
        'Salting every key when only one is hot: it multiplies the small side for nothing.',
        'Joining on columns full of nulls or placeholder values such as 0, -1 or "unknown".'
      ],
      uses: [
        'Comparing max and median task duration in the Spark UI stage summary.',
        'Handling guest, test or default ids as a separate path in a pipeline.',
        'Turning on AQE and checking that the plan shows a skew split.'
      ],
      interview: [
        { q: 'How do you recognise data skew?', a: 'In the stage summary a few tasks take far longer and read far more shuffle data than the median, while most cores are idle.' },
        { q: 'Name three ways to fix a skewed join.', a: 'Handle the hot key separately, salt the key (replicating the other side), broadcast the smaller side if it fits, or let AQE split skewed partitions.' }
      ]
    },
    'memory-spill': {
      facts: [
        ['spark.executor.memory', 'JVM heap per executor'],
        ['Memory overhead', 'Off-heap room per executor: by default 10% of the heap, at least 384 MB'],
        ['spark.memory.fraction', 'Share of (heap − 300 MB) used for execution and storage; 0.6 by default'],
        ['Spill', 'Writing in-progress data to local disk when execution memory runs out; correct but slow'],
        ['spark.task.maxFailures', 'Attempts per task before the job fails; 4 by default']
      ],
      pitfalls: [
        'Raising executor memory again and again instead of adding partitions.',
        'Packing many cores into one executor, so each task gets a thin slice of memory.',
        'Python UDFs or pandas code using memory outside the heap that the overhead does not cover.'
      ],
      uses: [
        'Reading “Spill (memory)” and “Spill (disk)” in the stage summary.',
        'Choosing executor size, for example 4–5 cores with matching memory.',
        'Rewriting a collect_list per key into a smaller aggregate.'
      ],
      interview: [
        { q: 'What is the difference between spill and OOM?', a: 'Spill moves in-progress data to disk and the task completes more slowly. OOM happens when memory is needed that cannot be freed or spilled, and the executor dies.' },
        { q: 'A stage spills heavily. What do you try first?', a: 'Increase the number of partitions (or let AQE size them) so each task holds less data, then check for skew, then consider fewer cores or more memory per executor.' }
      ]
    },
    'streaming-watermarks': {
      facts: [
        ['Micro-batch', 'The default streaming engine: a small batch job per trigger over newly arrived rows'],
        ['Event time vs processing time', 'When something happened vs when Spark received it'],
        ['Watermark', 'Max event time seen minus a delay; older state is dropped and later rows may be ignored'],
        ['Output modes', 'append (final rows only), update (changed rows), complete (whole result each time)'],
        ['Checkpoint', 'Folder with source offsets and state, used to restart a query where it stopped']
      ],
      pitfalls: [
        'Grouping by arrival time, so offline devices put clicks in the wrong window.',
        'No watermark on a streaming aggregation: state grows until memory runs out.',
        'Deleting or sharing the checkpoint folder, which loses or mixes progress.'
      ],
      uses: [
        'Near-real-time counts and alerts from app, sensor or payment events.',
        'Continuously loading events from a queue into lakehouse tables.',
        'Deduplicating events within a time bound with dropDuplicates and a watermark.'
      ],
      interview: [
        { q: 'What does a watermark do?', a: 'It tells Spark how late data can arrive. Windows older than the watermark are finalised, their state is dropped, and later rows for them may be ignored.' },
        { q: 'Why does a streaming query need a checkpoint?', a: 'It stores the source offsets and state of each batch, so after a failure or restart the query continues from the last committed batch instead of starting over.' }
      ]
    }
  });
})();
