/* Spark & Big Data track: Foundations lessons (level 'core'): why distribute, driver and executors, lazy evaluation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls draw(a, k), which paints the whole picture for step k (visibility, text, positions),
 * so jumping lands on the same picture as playback. Every class and id starts with tspark- (CSS: core.css).
 * This file also defines window.TSPARK, the small stage kit the other level files reuse (loaded first).
 * People, companies and figures are fictional examples; timings are example timings. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var list = function (x) { return [].concat(x).join(' ').split(/\s+/).filter(Boolean); };
  /* kit(): registers every item it makes, so view(a, shown) can show exactly `shown` and hide the rest */
  var kit = function () {
    var items = [], wires = [];
    var k = {
      i: function (id, x, y, html, o) {
        o = o || {};
        items.push(id);
        return I(id, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      w: function (id, d, o) {
        o = o || {};
        wires.push(id);
        return LL.wire(id, d, { cls: (o.cls || '') + ' hidden', marker: o.marker });
      },
      note: function (id, x, y, w) { return k.i(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: 'tspark-note' }); },
      moral: function (id, y, text) { return k.i(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); },
      bar: function (id, x, y, w, label, lw, cls) {
        return k.i(id, x, y, '<span class="tspark-bl" style="width:' + lw + 'px">' + label + '</span><span class="tspark-bar"><i id="' + id + 'f"></i></span><b class="tspark-bv" id="' + id + 'v"></b>',
          { w: w, h: 24, cls: 'tspark-brow ' + (cls || '') });
      },
      view: function (a, shown) {
        var on = {};
        list(shown).forEach(function (s) { on[s] = 1; });
        var offI = items.filter(function (s) { return !on[s]; }), onI = items.filter(function (s) { return on[s]; });
        var offW = wires.filter(function (s) { return !on[s]; }), onW = wires.filter(function (s) { return on[s]; });
        if (offI.length) a.hide(offI);
        if (onI.length) a.show(onI);
        if (offW.length) { a.hide(offW); a.rm(offW, 'drawn'); }
        if (onW.length) { a.show(onW); a.draw(onW); }
      }
    };
    return k;
  };
  var say = function (a, id, t, html) { tone(a, id, t); a.text(id + 't', html); };
  var setBar = function (a, id, frac, val, t) {
    a.css(id + 'f', 'width', (100 * Math.max(0, Math.min(1, frac))).toFixed(1) + '%');
    a.text(id + 'v', val);
    if (t !== undefined) tone(a, id, t);
  };
  var field = function (label, value, id) {
    return '<div class="field"><i>' + label + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + value + '</b></div>';
  };
  var TS = window.TSPARK = { kit: kit, tone: tone, range: range, comma: comma, say: say, bar: setBar, field: field, TONES: TONES };

  var svg = LL.svg;
  var S = [];
  var steps = function (draw, defs) {
    return defs.map(function (d, k) { return { line: d[0], say: d[1], wait: d[2] || 3400, run: function (a) { draw(a, k); } }; });
  };

  /* ======================= 1. Why distribute ======================= */
  (function () {
    var DATA_GB = 2000, RAM_GB = 64, READ = 0.5, PART_MB = 128, MACH = 10, SQ = 20;
    var ONE_S = DATA_GB / READ, PARTS = DATA_GB * 1024 / PART_MB, PER_SQ = PARTS / SQ;
    var EACH_GB = DATA_GB / MACH, MANY_S = DATA_GB / (READ * MACH);
    if (ONE_S !== 4000 || PARTS !== 16000 || PER_SQ !== 800 || EACH_GB !== 200 || MANY_S !== 400 ||
      Math.round(ONE_S / 60) !== 67 || DATA_GB / RAM_GB !== 31.25 || SQ / MACH !== 2) throw new Error('why-distribute: data');
    var K = kit(), P = 'tspark-wd-';
    var wx = function (w) { return 330 + (w % 5) * 92; }, wy = function (w) { return 40 + Math.floor(w / 5) * 112; };
    var gpos = function (j) { return [30 + (j % 5) * 50, 182 + Math.floor(j / 5) * 30]; };
    var spos = function (w, s) { return [wx(w) + 5 + (s % 2) * 38, wy(w) + 30 + Math.floor(s / 2) * 26]; };
    var FAIL = 3, MOVED = { 6: [4, 2], 7: [9, 2] };       /* block -> [new worker, slot] after worker 4 (index 3) fails */
    var blocks = range(SQ).map(function (j) { return P + 'q' + j; }), workers = range(MACH).map(function (w) { return P + 'w' + w; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · click logs · <b>example figures</b>', { cls: 'label' }) +
      K.i(P + 'data', 30, 40, '<div class="hd">click logs</div><div class="tspark-big">2 TB</div><div class="tspark-sub">one year · 2,000 GB</div>', { w: 180, cls: 'card blue' }) +
      K.i(P + 'm1', 230, 40, '<div class="hd">one machine</div>' + field('memory', '64 GB') + field('data ÷ memory', '31×', P + 'm1r') +
        field('read time', '–', P + 'm1t'), { w: 250, cls: 'card gray' }) +
      K.i(P + 'gl', 30, 156, '16,000 partitions × 128 MB · <b>1 square = 800</b>', { cls: 'label' }) +
      workers.map(function (id, w) {
        return K.i(id, wx(w), wy(w), '<div class="tspark-bh">w' + (w + 1) + '</div><div class="tspark-bs" style="top:auto;bottom:8px" id="' + id + 't"></div>', { w: 84, h: 100, cls: 'tspark-box gray' });
      }).join('') +
      blocks.map(function (id, j) { var g = gpos(j); return K.i(id, g[0], g[1], '128', { w: 36, h: 22, cls: 'tspark-blk blue' }); }).join('') +
      K.bar(P + 'b1', 330, 276, 450, '1 machine', 110, 'gray') +
      K.bar(P + 'b2', 330, 308, 450, '10 machines', 110, 'green') +
      K.note(P + 'n', 20, 300, 290) +
      K.moral(P + 'moral', 404, 'Distribute when the data or the work is bigger than one machine');
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'data'];
      if (k >= 1 && k <= 3) on.push(P + 'm1');
      if (k === 3) on.push(P + 'gl');
      if (k >= 3) on = on.concat(blocks);
      if (k >= 4) on = on.concat(workers);
      if (k >= 5) on.push(P + 'b1', P + 'b2');
      if (k >= 6 && k <= 7) on.push(P + 'n');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      a.text(P + 'm1t', k >= 2 ? '4,000 s ≈ 67 min' : '–');
      tone(a, P + 'm1r', k >= 1 ? 'red' : '');
      blocks.forEach(function (id, j) {
        var p = gpos(j);
        if (k >= 4) p = (k >= 6 && MOVED[j]) ? spos(MOVED[j][0], MOVED[j][1]) : spos(Math.floor(j / 2), j % 2);
        a.move(id, p[0], p[1]);
        tone(a, id, k >= 6 && MOVED[j] ? 'amber' : 'blue');
      });
      workers.forEach(function (id, w) {
        a.text(id + 't', k >= 5 ? (w === FAIL && k >= 6 ? '✕' : EACH_GB + ' GB') : '');
        tone(a, id, k >= 6 && w === FAIL ? 'red' : k >= 5 ? 'green' : 'gray');
      });
      if (k >= 6) a.add(P + 'w' + FAIL, 'dim'); else a.rm(P + 'w' + FAIL, 'dim');
      setBar(a, P + 'b1', 1, comma(ONE_S) + ' s');
      setBar(a, P + 'b2', MANY_S / ONE_S, MANY_S + ' s');
      if (k === 6) say(a, P + 'n', 'amber', 'Machine <b>w4</b> died. Spark re-runs only <b>its</b> partitions on other machines; the rest of the work is kept.');
      if (k === 7) say(a, P + 'n', 'blue', 'Only <b>5 GB</b>? That fits in one laptop’s memory. pandas, Polars or DuckDB on one machine is simpler and often faster.');
      if (k === 3 && !a.instant) blocks.forEach(function (id) { a.spawn(id, P + 'data'); });
      if (k === 1) a.flash(P + 'm1r');
      if (k === 2) a.flash(P + 'm1t');
    };
    S.push({
      level: 'core', id: 'why-distribute', title: 'Why Distribute?', pillar: 'Basics', file: 'why_spark.py',
      tag: 'When data is <b>bigger than one machine</b>, split it into <b>partitions</b> and let many machines work on their share <b>at the same time</b>.',
      code: [
        '# Kumo Retail · click logs · example figures',
        'DATA_GB = 2_000     # one year of logs',
        'RAM_GB = 64         # one big machine',
        'READ_GB_S = 0.5     # disk read, GB per second',
        'print(DATA_GB / RAM_GB)     # 31.25: no fit',
        'print(DATA_GB / READ_GB_S)  # 4000.0 s',
        '',
        'PART_MB = 128       # default split size',
        'print(DATA_GB * 1024 // PART_MB)  # 16000',
        'MACHINES = 10',
        'print(DATA_GB / MACHINES)   # 200.0 GB each',
        'print(DATA_GB / READ_GB_S / MACHINES)  # 400.0',
        '',
        '# the same idea in PySpark',
        'logs = spark.read.parquet("s3://kumo/logs/")',
        'logs.groupBy("page").count().show()',
        '# a machine dies? only its partitions re-run'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0, 1], 'Kumo Retail keeps one year of website <b>click logs</b>: <b>2 TB</b>. The team wants page views per page.'],
        [[2, 4], 'One big machine has <b>64 GB</b> of memory. The data is <b>31×</b> bigger, so it cannot even sit in memory.'],
        [[3, 5], 'Just <b>reading</b> 2 TB at 0.5 GB per second takes <b>4,000 s</b>, about 67 minutes, before any counting starts.'],
        [[7, 8], 'Spark first splits the input into <b>partitions</b>, by default about <b>128 MB</b> each: here 16,000 of them.'],
        [[9, 10, 14], 'The partitions are shared out to <b>10 machines</b>. Each machine works only on its own share: 200 GB.'],
        [[11, 15], 'All 10 read <b>at the same time</b>, so reading takes <b>400 s</b> instead of 4,000 s. Ten times the machines, a tenth of the time.'],
        [[16], 'With many machines, some will fail. Spark knows which partitions each one had and <b>re-runs only those</b> elsewhere.'],
        [[4], 'Distribution is not free: start-up, scheduling and network cost time. If the data fits on one machine, use one machine.'],
        [[13, 14, 15], 'Split the data, work in parallel, re-run what fails: that is the whole idea behind Spark.']
      ])
    });
  })();

  /* ======================= 2. Driver, executors and partitions ======================= */
  (function () {
    var EX = 4, CORES = 4, PARTS = 48, TASK_S = 20, PARTS2 = 50;
    var SLOTS = EX * CORES, WAVES = Math.ceil(PARTS / SLOTS), WAVES2 = Math.ceil(PARTS2 / SLOTS), LAST2 = PARTS2 - (WAVES2 - 1) * SLOTS;
    if (SLOTS !== 16 || WAVES !== 3 || WAVES * TASK_S !== 60 || WAVES2 !== 4 || WAVES2 * TASK_S !== 80 || LAST2 !== 2 || SLOTS - LAST2 !== 14) throw new Error('driver-executors: data');
    var K = kit(), P = 'tspark-de-';
    var ex = function (e) { return 262 + e * 132; };
    var slotId = function (e, s) { return P + 's' + e + '-' + s; };
    var exIds = range(EX).map(function (e) { return P + 'e' + e; });
    var slotIds = [];
    range(EX).forEach(function (e) { range(CORES).forEach(function (s) { slotIds.push(slotId(e, s)); }); });
    var html = svg(
      K.w(P + 'w1', 'M 120 120 L 120 146') +
      K.w(P + 'w2', 'M 222 190 L 258 150') +
      K.w(P + 'w3', 'M 222 76 L 258 76', { cls: 'tspark-blue' })) +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · daily sales job · <b>example timings</b>', { cls: 'label' }) +
      K.i(P + 'drv', 20, 36, '<div class="hd">driver</div><div class="tspark-sub">runs your program, turns it into jobs, stages and tasks</div>', { w: 200, cls: 'card purple' }) +
      K.i(P + 'cm', 20, 150, '<div class="hd">cluster manager</div><div class="tspark-sub">YARN · Kubernetes · standalone</div>', { w: 200, cls: 'card gray' }) +
      exIds.map(function (id, e) {
        return K.i(id, ex(e), 36, '<div class="tspark-bh">executor ' + (e + 1) + '</div><div class="tspark-bs">8 GB</div>', { w: 124, h: 150, cls: 'tspark-box blue' });
      }).join('') +
      slotIds.map(function (id, n) {
        var e = Math.floor(n / CORES), s = n % CORES;
        return K.i(id, ex(e) + 8 + (s % 2) * 56, 36 + 36 + Math.floor(s / 2) * 50, '–', { w: 52, h: 40, cls: 'tspark-slot' });
      }).join('') +
      K.i(P + 'q', 262, 202, '<div class="tspark-bh">partitions = tasks</div><div class="tspark-bs" id="' + P + 'qn"></div>' +
        '<div class="tspark-sq" id="' + P + 'qq" style="position:absolute;left:10px;top:30px;width:500px">' +
        range(PARTS2).map(function (j) { return '<i id="' + P + 'p' + j + '"></i>'; }).join('') + '</div>', { w: 520, h: 56, cls: 'tspark-box gray' }) +
      K.bar(P + 'b1', 262, 272, 520, '48 partitions', 130, 'green') +
      K.bar(P + 'b2', 262, 304, 520, '50 partitions', 130, 'red') +
      K.note(P + 'n', 20, 250, 220) +
      K.moral(P + 'moral', 404, 'One driver plans; executors run one task per core, one task per partition');
    var squares = function (a, done, run, total) {
      range(PARTS2).forEach(function (j) {
        var id = P + 'p' + j;
        a.rm(id, 'run done off');
        if (j >= total) a.add(id, 'off'); else if (j < done) a.add(id, 'done'); else if (j < done + run) a.add(id, 'run');
      });
      a.text(P + 'qn', comma(total) + ' · ' + done + ' done · ' + run + ' running');
    };
    var slots = function (a, first, n) {
      slotIds.forEach(function (id, i) {
        a.rm(id, 'busy idle');
        if (first < 0) { a.text(id, '–'); return; }
        if (i < n) { a.add(id, 'busy'); a.text(id, 't' + (first + i)); } else { a.add(id, 'idle'); a.text(id, 'idle'); }
      });
    };
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'drv'];
      if (k >= 1) on.push(P + 'cm', P + 'w1');
      if (k >= 2) on = on.concat(exIds, slotIds, [P + 'w2']);
      if (k >= 3) on.push(P + 'q');
      if (k >= 4) on.push(P + 'w3');
      if (k >= 5) on.push(P + 'b1');
      if (k >= 7) on.push(P + 'b2');
      if (k >= 4 && k <= 7) on.push(P + 'n');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      if (k <= 3) { slots(a, -1, 0); squares(a, 0, 0, PARTS); }
      if (k === 4) { slots(a, 1, SLOTS); squares(a, 0, SLOTS, PARTS); }
      if (k === 5) {
        slots(a, 2 * SLOTS + 1, SLOTS); squares(a, 2 * SLOTS, SLOTS, PARTS);
        if (!a.instant) { slots(a, SLOTS + 1, SLOTS); squares(a, SLOTS, SLOTS, PARTS); a.later(1400, function () { slots(a, 2 * SLOTS + 1, SLOTS); squares(a, 2 * SLOTS, SLOTS, PARTS); }); }
      }
      if (k === 6) { slots(a, -1, 0); squares(a, PARTS, 0, PARTS); }
      if (k >= 7) { slots(a, (WAVES2 - 1) * SLOTS + 1, LAST2); squares(a, (WAVES2 - 1) * SLOTS, LAST2, PARTS2); }
      if (k >= 8) { slots(a, -1, 0); squares(a, PARTS2, 0, PARTS2); }
      setBar(a, P + 'b1', WAVES * TASK_S / 100, WAVES + ' × ' + TASK_S + ' s = ' + WAVES * TASK_S + ' s');
      setBar(a, P + 'b2', WAVES2 * TASK_S / 100, WAVES2 + ' × ' + TASK_S + ' s = ' + WAVES2 * TASK_S + ' s');
      if (k === 4) say(a, P + 'n', 'blue', 'Wave 1: <b>16 tasks</b> run, one per core. The other 32 wait in the queue.');
      if (k === 5) say(a, P + 'n', 'green', 'Each task takes about 20 s, so 48 tasks on 16 cores = <b>3 waves = 60 s</b>.');
      if (k === 6) say(a, P + 'n', 'red', '<code>collect()</code> pulls every result row into the driver. On big data the driver runs out of memory: write results out instead.');
      if (k === 7) say(a, P + 'n', 'amber', '50 partitions need a <b>4th wave</b> for just 2 tasks while 14 cores sit idle: 80 s instead of 60 s.');
      if (k === 4 && !a.instant) a.send(P + 'drv', P + 'e0', 'tasks');
      if (k === 6 && !a.instant) exIds.forEach(function (id) { a.send(id, P + 'drv', 'result', 'ok'); });
    };
    S.push({
      level: 'core', id: 'driver-executors', title: 'Driver, Executors and Tasks', pillar: 'Architecture', file: 'daily_sales.py',
      tag: 'The <b>driver</b> plans the work and the <b>executors</b> do it: one <b>task</b> per partition, one task per core at a time.',
      code: [
        '# Kumo Retail · daily sales job',
        'from pyspark.sql import SparkSession',
        'spark = (SparkSession.builder',
        '         .appName("daily-sales")',
        '         .getOrCreate())  # = the driver',
        '# 4 executors x 4 cores, 8 GB each:',
        '# spark-submit --num-executors 4 \\',
        '#   --executor-cores 4 --executor-memory 8g',
        'sales = spark.read.parquet("s3://kumo/sales/")',
        'print(sales.rdd.getNumPartitions())  # 48',
        'agg = sales.groupBy("store").sum("amount")',
        'agg.write.parquet("s3://kumo/out/")  # action',
        '# read stage: 48 tasks / 16 slots = 3 waves',
        'rows = agg.collect()   # only if it is small!',
        '# 50 partitions -> 4 waves, 14 cores idle'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[1, 2, 3, 4], 'Your program runs in one process, the <b>driver</b>. It never touches most of the data; it <b>plans</b> the work.'],
        [[5, 6, 7], 'The driver asks a <b>cluster manager</b> (YARN, Kubernetes or Spark’s own standalone manager) for machines to work on.'],
        [[5, 7], 'It starts <b>4 executors</b>: worker processes with 4 cores and 8 GB each. 4 × 4 = <b>16 task slots</b>.'],
        [[8, 9], 'The input has <b>48 partitions</b>. Spark makes <b>one task per partition</b>, so this stage has 48 tasks.'],
        [[10, 11], 'An action starts the job. The driver sends tasks to the executors, and every core runs <b>one task at a time</b>.'],
        [[12], 'When a task ends, the core takes the next one from the queue. 48 tasks on 16 cores run in <b>3 waves</b>.'],
        [[13], 'Executors report back to the driver. Only <b>small</b> results should travel back; the driver is one machine.'],
        [[14], 'Partition count matters: with <b>50</b> partitions the last wave has 2 tasks, and the job takes 80 s instead of 60 s.'],
        [[8, 12], 'The driver plans, executors run tasks, and partitions decide how many tasks there are.']
      ])
    });
  })();

  /* ======================= 3. Lazy evaluation ======================= */
  (function () {
    var JOB_S = 40, CACHED_S = 2, ROWS_B = 1.2, COLS = 20, USED = 3, CACHE_GB = 3;
    var JOBS = [JOB_S, JOB_S, JOB_S, CACHED_S];
    var NO_CACHE_4 = 4 * JOB_S, WITH_CACHE = JOBS.reduce(function (s, x) { return s + x; }, 0);
    var READ_TXT = ['1.2 billion', '2.4 billion', '3.6 billion'];
    if (NO_CACHE_4 !== 160 || WITH_CACHE !== 122 || USED / COLS !== 0.15 || ROWS_B !== 1.2) throw new Error('lazy-eval: data');
    var K = kit(), P = 'tspark-le-';
    var BOX = [['read', 'orders/ · 20 columns'], ['filter', 'status == "paid"'], ['select', 'store, amount'], ['groupBy', 'store · sum(amount)']];
    var bx = function (i) { return 20 + i * 195; };
    var boxIds = range(4).map(function (i) { return P + 'p' + i; });
    var arrIds = range(3).map(function (i) { return P + 'a' + i; });
    var jobIds = range(4).map(function (i) { return P + 'j' + i; });
    var html = svg(arrIds.map(function (id, i) { return K.w(id, 'M ' + (bx(i) + 172) + ' 78 L ' + (bx(i + 1) - 4) + ' 78'); }).join('')) +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · orders · <b>example timings</b>', { cls: 'label' }) +
      boxIds.map(function (id, i) {
        return K.i(id, bx(i), 46, '<b>' + BOX[i][0] + '</b><span>' + BOX[i][1] + '</span>', { w: 172, h: 62, cls: 'tspark-step gray' });
      }).join('') +
      K.i(P + 'cache', 605, 116, 'in memory · 3 GB', { cls: 'chip green' }) +
      K.i(P + 'st', 20, 150, '<div class="hd">what has run</div>' + field('jobs', '0', P + 'stj') + field('rows read', '0', P + 'str'), { w: 280, cls: 'card gray' }) +
      K.note(P + 'n', 330, 150, 450) +
      jobIds.map(function (id, i) { return K.bar(id, 20, 262 + i * 32, 760, ['job 1 · count()', 'job 2 · show()', 'job 3 · count() + cache', 'job 4 · show()'][i], 210, i === 3 ? 'green' : 'blue'); }).join('') +
      K.moral(P + 'moral', 404, 'Transformations write the plan; actions run it. Cache what you reuse');
    var draw = function (a, k) {
      var on = [P + 'hl', P + 'p0', P + 'st'];
      if (k >= 1) on = on.concat(boxIds, arrIds);
      if (k >= 2 && k <= 7) on.push(P + 'n');
      if (k >= 4) on.push(P + 'j0');
      if (k >= 5) on.push(P + 'j1');
      if (k >= 6) on.push(P + 'j2', P + 'cache');
      if (k >= 7) on.push(P + 'j3');
      if (k >= 8) on.push(P + 'moral');
      K.view(a, on);
      var jobs = k >= 7 ? 4 : k >= 6 ? 3 : k >= 5 ? 2 : k >= 4 ? 1 : 0;
      var full = Math.min(jobs, 3);
      a.text(P + 'stj', String(jobs));
      a.text(P + 'str', full ? READ_TXT[full - 1] : '0');
      boxIds.forEach(function (id) { if (k >= 4) a.add(id, 'run'); else a.rm(id, 'run'); tone(a, id, k >= 4 ? 'green' : 'gray'); });
      jobIds.forEach(function (id, i) { setBar(a, id, JOBS[i] / JOB_S, JOBS[i] + ' s'); });
      if (k === 2) say(a, P + 'n', 'gray', '<b>Transformations</b> (filter, select, join, groupBy…) return a new DataFrame: a recipe. <b>Actions</b> (count, show, collect, write) run it.');
      if (k === 3) say(a, P + 'n', 'purple', 'Seeing the whole plan first lets Spark optimise it: read only <b>3 of 20 columns</b>, and push the filter into the file scan.');
      if (k === 4) say(a, P + 'n', 'blue', '<code>count()</code> is an action: the whole chain runs as <b>job 1</b> and reads 1.2 billion rows.');
      if (k === 5) say(a, P + 'n', 'amber', 'Spark keeps no result by default. <code>show()</code> runs <b>everything again</b>, from the files.');
      if (k === 6) say(a, P + 'n', 'green', '<code>cache()</code> is lazy too. The next action computes the result and <b>keeps it</b> on the executors.');
      if (k === 7) say(a, P + 'n', 'green', 'Job 4 reads the cached result: <b>2 s</b> instead of 40 s. Call <code>unpersist()</code> when you are done.');
      if (k === 0 || k === 1) a.flash(k === 0 ? P + 'p0' : boxIds.slice(1));
      if (k >= 4 && k <= 6 && !a.instant) arrIds.forEach(function (id, i) { a.later(200 * i, function () { a.send(P + 'p' + i, P + 'p' + (i + 1), 'rows'); }); });
      if (k === 6) a.flash(P + 'cache');
    };
    S.push({
      level: 'core', id: 'lazy-eval', title: 'Lazy Evaluation: Transformations and Actions', pillar: 'Execution', file: 'lazy.py',
      tag: '<b>Transformations</b> only build a plan; nothing runs until an <b>action</b> asks for a result. Every action runs the plan again, unless you <b>cache</b>.',
      code: [
        'orders = spark.read.parquet(ORDERS)  # lazy',
        'paid = orders.filter(orders.status == "paid")',
        'small = paid.select("store", "amount")',
        'by_store = small.groupBy("store").sum()',
        '# nothing has run yet: only a plan',
        '# transformations: filter select join groupBy',
        '# actions: count show collect write',
        'by_store.count()      # job 1 (40 s)',
        'by_store.show(5)      # job 2: all over again',
        'by_store.cache()      # lazy: only marks it',
        'by_store.count()      # job 3 computes + keeps',
        'by_store.show(5)      # job 4 reads memory',
        'by_store.unpersist()  # free the memory'
      ].join('\n'),
      html: html,
      steps: steps(draw, [
        [[0], '<code>spark.read</code> only records <b>where</b> the data is and what columns it has. No rows are read yet.'],
        [[1, 2, 3, 4], 'filter, select, groupBy: each line adds a step to the <b>plan</b>. The counters still say 0 rows read.'],
        [[5, 6], 'There are two kinds of operations. <b>Transformations</b> describe work; <b>actions</b> ask for a result.'],
        [[1, 2], 'Because Spark sees the whole plan before running it, it can <b>optimise</b> it as a whole.'],
        [[7], 'The first <b>action</b> starts a job. The whole chain runs: read, filter, select, group.'],
        [[8], 'A second action starts a <b>second job</b> that does all the work again. Two actions cost 80 s, not 40 s.'],
        [[9, 10], 'Mark a DataFrame you will reuse with <code>cache()</code>. The next action fills the cache.'],
        [[11, 12], 'Later actions read the cached result: 2 s instead of 40 s. Cache only what you really reuse; memory is limited.'],
        [[4, 7], 'Lazy plans let Spark optimise; actions decide when work happens and how often.']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-distribute': {
      facts: [
        ['Partition', 'A slice of the data that one task processes; file input is split into pieces of about 128 MB by default (spark.sql.files.maxPartitionBytes)'],
        ['Scale up vs scale out', 'Scale up = a bigger machine; scale out = more machines working in parallel'],
        ['Fault tolerance', 'Spark records how each partition was built, so a lost partition is rebuilt, not the whole job'],
        ['When not to use Spark', 'Data that fits in one machine’s memory: a single-machine tool is usually simpler and faster']
      ],
      pitfalls: [
        'Reaching for a cluster for 5 GB of data: start-up and coordination cost more than they save.',
        'Expecting perfect speed-up: 10× the machines gives less than 10× because of scheduling, network and the slowest machine.',
        'Forgetting the driver is one machine: bringing all the data back to it undoes the distribution.'
      ],
      uses: [
        'Nightly jobs over months of logs, orders or sensor data in object storage.',
        'Feature preparation for machine learning on billions of rows.',
        'Rebuilding large tables after a bug fix (a backfill) in hours instead of days.'
      ],
      interview: [
        { q: 'Why does Spark split data into partitions?', a: 'So many tasks can work on different slices at the same time on different cores and machines, and so a failure only costs the partitions that were lost.' },
        { q: 'When would you not use Spark?', a: 'When the data fits on one machine. A single-machine engine avoids cluster start-up, network and scheduling costs and is often faster and cheaper.' }
      ]
    },
    'driver-executors': {
      facts: [
        ['Driver', 'The process that runs your program, builds the plan, splits it into stages and tasks and schedules them'],
        ['Executor', 'A worker process on a cluster machine; runs tasks in its cores and keeps cached data and shuffle files'],
        ['Task', 'One unit of work: one stage applied to one partition, run on one core'],
        ['Job → stage → task', 'An action starts a job; shuffles split it into stages; each stage has one task per partition']
      ],
      pitfalls: [
        'Calling <code>collect()</code> or <code>toPandas()</code> on a big DataFrame: the driver runs out of memory.',
        'Too few partitions: cores sit idle. Too many tiny ones: scheduling overhead dominates.',
        'Giving the driver a tiny machine while it must plan jobs over millions of files.'
      ],
      uses: [
        'Choosing executor count and cores per executor when submitting a job.',
        'Reading the Spark UI: jobs, stages, tasks and how long each wave took.',
        'Keeping results on the cluster (write to storage) instead of pulling them to the driver.'
      ],
      interview: [
        { q: 'What does the driver do, and what do executors do?', a: 'The driver runs the program, builds the plan and schedules tasks. Executors run the tasks on their cores and hold cached and shuffle data.' },
        { q: 'You have 16 cores and 48 partitions, each task taking 20 s. How long does the stage take?', a: 'About 3 waves of 20 s, so 60 s. With 50 partitions there would be a fourth wave for just 2 tasks, about 80 s.' }
      ]
    },
    'lazy-eval': {
      facts: [
        ['Transformation', 'Returns a new DataFrame and adds to the plan: filter, select, withColumn, join, groupBy'],
        ['Action', 'Returns a result or writes data and starts a job: count, show, collect, take, write'],
        ['cache() / persist()', 'Keep a DataFrame after the next action computes it; lazy itself'],
        ['Lineage', 'The recorded chain of steps that builds each partition, used to recompute lost data']
      ],
      pitfalls: [
        'Calling <code>count()</code> just to “check” a DataFrame: it runs the whole plan.',
        'Caching everything: memory fills, data spills to disk, and other work slows down.',
        'Measuring the speed of a transformation line: it took 0 s because nothing ran.'
      ],
      uses: [
        'Caching a cleaned DataFrame that several reports read in the same job.',
        'Building long pipelines in small readable steps without paying for each step separately.',
        'Debugging “why is this slow?” by finding which action triggered which job in the Spark UI.'
      ],
      interview: [
        { q: 'What is lazy evaluation and why does Spark use it?', a: 'Transformations only build a plan; work runs at an action. Seeing the whole plan lets the optimiser prune columns, push filters down and combine steps.' },
        { q: 'When does cache() help, and when does it hurt?', a: 'It helps when the same DataFrame feeds several actions. It hurts when the data is used once or is too big for memory, because it costs memory and spills.' }
      ]
    }
  });
})();
