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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · クリックログ · <b>例の数字</b>', { cls: 'label' }) +
      K.i(P + 'data', 30, 40, '<div class="hd">クリックログ</div><div class="tspark-big">2 TB</div><div class="tspark-sub">1 年分 · 2,000 GB</div>', { w: 180, cls: 'card blue' }) +
      K.i(P + 'm1', 230, 40, '<div class="hd">1 台のマシン</div>' + field('メモリ', '64 GB') + field('データ ÷ メモリ', '31×', P + 'm1r') +
        field('読み込み時間', '–', P + 'm1t'), { w: 250, cls: 'card gray' }) +
      K.i(P + 'gl', 30, 156, '16,000 パーティション × 128 MB · <b>1 マス = 800</b>', { cls: 'label' }) +
      workers.map(function (id, w) {
        return K.i(id, wx(w), wy(w), '<div class="tspark-bh">w' + (w + 1) + '</div><div class="tspark-bs" style="top:auto;bottom:8px" id="' + id + 't"></div>', { w: 84, h: 100, cls: 'tspark-box gray' });
      }).join('') +
      blocks.map(function (id, j) { var g = gpos(j); return K.i(id, g[0], g[1], '128', { w: 36, h: 22, cls: 'tspark-blk blue' }); }).join('') +
      K.bar(P + 'b1', 330, 276, 450, '1 台', 110, 'gray') +
      K.bar(P + 'b2', 330, 308, 450, '10 台', 110, 'green') +
      K.note(P + 'n', 20, 300, 290) +
      K.moral(P + 'moral', 404, 'データや処理が 1 台のマシンより大きいときに分散する');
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
      a.text(P + 'm1t', k >= 2 ? '4,000 s ≈ 67 分' : '–');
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
      if (k === 6) say(a, P + 'n', 'amber', 'マシン <b>w4</b> が落ちました。Spark は <b>そのマシンの</b> パーティションだけをほかのマシンで再実行し、残りの作業はそのまま使います。');
      if (k === 7) say(a, P + 'n', 'blue', 'たった <b>5 GB</b>?それならノートPC 1 台のメモリに収まります。1 台で pandas、Polars、DuckDB を使う方が簡単で、速いことも多いです。');
      if (k === 3 && !a.instant) blocks.forEach(function (id) { a.spawn(id, P + 'data'); });
      if (k === 1) a.flash(P + 'm1r');
      if (k === 2) a.flash(P + 'm1t');
    };
    S.push({
      level: 'core', id: 'why-distribute', title: 'なぜ分散するのか?', pillar: '基本', file: 'why_spark.py',
      tag: 'データが <b>1 台のマシンより大きい</b> ときは、<b>パーティション</b> に分けて、多くのマシンにそれぞれの分担を <b>同時に</b> 処理させます。',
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
        [[0, 1], 'Kumo Retail はウェブサイトの <b>クリックログ</b> を 1 年分、<b>2 TB</b> 持っています。チームはページごとの閲覧数を知りたいです。'],
        [[2, 4], '大きなマシン 1 台のメモリは <b>64 GB</b> です。データは <b>31 倍</b> 大きく、メモリに載せることすらできません。'],
        [[3, 5], '2 TB を毎秒 0.5 GB で <b>読む</b> だけで <b>4,000 s</b>、約 67 分かかります。数え始める前にです。'],
        [[7, 8], 'Spark はまず入力を <b>パーティション</b> に分けます。デフォルトで 1 つ約 <b>128 MB</b>、ここでは 16,000 個です。'],
        [[9, 10, 14], 'パーティションは <b>10 台のマシン</b> に配られます。各マシンは自分の分担 200 GB だけを処理します。'],
        [[11, 15], '10 台が <b>同時に</b> 読むので、読み込みは 4,000 s ではなく <b>400 s</b> です。マシンが 10 倍なら時間は 10 分の 1。'],
        [[16], 'マシンが多ければ、どれかは故障します。Spark はどのマシンがどのパーティションを持っていたか知っていて、<b>それだけを</b> 別の場所で再実行します。'],
        [[4], '分散はタダではありません: 起動、スケジューリング、ネットワークに時間がかかります。データが 1 台に収まるなら 1 台を使いましょう。'],
        [[13, 14, 15], 'データを分け、並列に処理し、失敗した分だけやり直す: それが Spark の考え方のすべてです。']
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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 日次売上ジョブ · <b>例の時間</b>', { cls: 'label' }) +
      K.i(P + 'drv', 20, 36, '<div class="hd">ドライバー</div><div class="tspark-sub">プログラムを実行し、ジョブ・ステージ・タスクに変える</div>', { w: 200, cls: 'card purple' }) +
      K.i(P + 'cm', 20, 150, '<div class="hd">クラスターマネージャー</div><div class="tspark-sub">YARN · Kubernetes · スタンドアロン</div>', { w: 200, cls: 'card gray' }) +
      exIds.map(function (id, e) {
        return K.i(id, ex(e), 36, '<div class="tspark-bh">executor ' + (e + 1) + '</div><div class="tspark-bs">8 GB</div>', { w: 124, h: 150, cls: 'tspark-box blue' });
      }).join('') +
      slotIds.map(function (id, n) {
        var e = Math.floor(n / CORES), s = n % CORES;
        return K.i(id, ex(e) + 8 + (s % 2) * 56, 36 + 36 + Math.floor(s / 2) * 50, '–', { w: 52, h: 40, cls: 'tspark-slot' });
      }).join('') +
      K.i(P + 'q', 262, 202, '<div class="tspark-bh">パーティション = タスク</div><div class="tspark-bs" id="' + P + 'qn"></div>' +
        '<div class="tspark-sq" id="' + P + 'qq" style="position:absolute;left:10px;top:30px;width:500px">' +
        range(PARTS2).map(function (j) { return '<i id="' + P + 'p' + j + '"></i>'; }).join('') + '</div>', { w: 520, h: 56, cls: 'tspark-box gray' }) +
      K.bar(P + 'b1', 262, 272, 520, '48 パーティション', 130, 'green') +
      K.bar(P + 'b2', 262, 304, 520, '50 パーティション', 130, 'red') +
      K.note(P + 'n', 20, 250, 220) +
      K.moral(P + 'moral', 404, 'ドライバーが計画し、エグゼキューターが 1 コアに 1 タスク、1 パーティションに 1 タスクを実行する');
    var squares = function (a, done, run, total) {
      range(PARTS2).forEach(function (j) {
        var id = P + 'p' + j;
        a.rm(id, 'run done off');
        if (j >= total) a.add(id, 'off'); else if (j < done) a.add(id, 'done'); else if (j < done + run) a.add(id, 'run');
      });
      a.text(P + 'qn', comma(total) + ' · ' + done + ' 件完了 · ' + run + ' 実行中');
    };
    var slots = function (a, first, n) {
      slotIds.forEach(function (id, i) {
        a.rm(id, 'busy idle');
        if (first < 0) { a.text(id, '–'); return; }
        if (i < n) { a.add(id, 'busy'); a.text(id, 't' + (first + i)); } else { a.add(id, 'idle'); a.text(id, '待機'); }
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
      if (k === 4) say(a, P + 'n', 'blue', '第 1 波: <b>16 タスク</b> がコアごとに 1 つずつ動きます。残りの 32 はキューで待ちます。');
      if (k === 5) say(a, P + 'n', 'green', '各タスクは約 20 s なので、16 コアで 48 タスク = <b>3 波 = 60 s</b>。');
      if (k === 6) say(a, P + 'n', 'red', '<code>collect()</code> は結果の全行をドライバーに集めます。大きなデータではドライバーのメモリが尽きます: 結果は書き出しましょう。');
      if (k === 7) say(a, P + 'n', 'amber', '50 パーティションでは、たった 2 タスクのために <b>第 4 波</b> が必要で、14 コアが遊びます: 60 s ではなく 80 s。');
      if (k === 4 && !a.instant) a.send(P + 'drv', P + 'e0', 'タスク');
      if (k === 6 && !a.instant) exIds.forEach(function (id) { a.send(id, P + 'drv', '結果', 'ok'); });
    };
    S.push({
      level: 'core', id: 'driver-executors', title: 'ドライバー、エグゼキューター、タスク', pillar: 'アーキテクチャ', file: 'daily_sales.py',
      tag: '<b>ドライバー</b> が作業を計画し、<b>エグゼキューター</b> が実行します: 1 パーティションに 1 <b>タスク</b>、1 コアで同時に 1 タスク。',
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
        [[1, 2, 3, 4], 'プログラムは 1 つのプロセス、<b>ドライバー</b> で動きます。データのほとんどには触れず、作業を <b>計画</b> します。'],
        [[5, 6, 7], 'ドライバーは <b>クラスターマネージャー</b>(YARN、Kubernetes、または Spark 自身のスタンドアロンマネージャー)に、作業用のマシンを求めます。'],
        [[5, 7], '<b>4 つのエグゼキューター</b> を起動します: それぞれ 4 コアと 8 GB のワーカープロセスです。4 × 4 = <b>16 のタスクスロット</b>。'],
        [[8, 9], '入力は <b>48 パーティション</b> です。Spark は <b>1 パーティションに 1 タスク</b> を作るので、このステージは 48 タスクです。'],
        [[10, 11], 'アクションがジョブを始めます。ドライバーはタスクをエグゼキューターに送り、各コアは <b>同時に 1 タスク</b> を実行します。'],
        [[12], 'タスクが終わると、コアはキューから次のタスクを取ります。16 コアで 48 タスクは <b>3 波</b> で終わります。'],
        [[13], 'エグゼキューターはドライバーに報告します。戻すのは <b>小さな</b> 結果だけにしましょう。ドライバーは 1 台のマシンです。'],
        [[14], 'パーティション数は重要です: <b>50</b> パーティションだと最後の波は 2 タスクだけで、ジョブは 60 s ではなく 80 s かかります。'],
        [[8, 12], 'ドライバーが計画し、エグゼキューターがタスクを実行し、パーティションがタスクの数を決めます。']
      ])
    });
  })();

  /* ======================= 3. Lazy evaluation ======================= */
  (function () {
    var JOB_S = 40, CACHED_S = 2, ROWS_B = 1.2, COLS = 20, USED = 3, CACHE_GB = 3;
    var JOBS = [JOB_S, JOB_S, JOB_S, CACHED_S];
    var NO_CACHE_4 = 4 * JOB_S, WITH_CACHE = JOBS.reduce(function (s, x) { return s + x; }, 0);
    var READ_TXT = ['12 億', '24 億', '36 億'];
    if (NO_CACHE_4 !== 160 || WITH_CACHE !== 122 || USED / COLS !== 0.15 || ROWS_B !== 1.2) throw new Error('lazy-eval: data');
    var K = kit(), P = 'tspark-le-';
    var BOX = [['read', 'orders/ · 20 列'], ['filter', 'status == "paid"'], ['select', 'store, amount'], ['groupBy', 'store · sum(amount)']];
    var bx = function (i) { return 20 + i * 195; };
    var boxIds = range(4).map(function (i) { return P + 'p' + i; });
    var arrIds = range(3).map(function (i) { return P + 'a' + i; });
    var jobIds = range(4).map(function (i) { return P + 'j' + i; });
    var html = svg(arrIds.map(function (id, i) { return K.w(id, 'M ' + (bx(i) + 172) + ' 78 L ' + (bx(i + 1) - 4) + ' 78'); }).join('')) +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 注文 · <b>例の時間</b>', { cls: 'label' }) +
      boxIds.map(function (id, i) {
        return K.i(id, bx(i), 46, '<b>' + BOX[i][0] + '</b><span>' + BOX[i][1] + '</span>', { w: 172, h: 62, cls: 'tspark-step gray' });
      }).join('') +
      K.i(P + 'cache', 605, 116, 'メモリ上 · 3 GB', { cls: 'chip green' }) +
      K.i(P + 'st', 20, 150, '<div class="hd">実行された処理</div>' + field('ジョブ', '0', P + 'stj') + field('読んだ行数', '0', P + 'str'), { w: 280, cls: 'card gray' }) +
      K.note(P + 'n', 330, 150, 450) +
      jobIds.map(function (id, i) { return K.bar(id, 20, 262 + i * 32, 760, ['ジョブ 1 · count()', 'ジョブ 2 · show()', 'ジョブ 3 · count() + cache', 'ジョブ 4 · show()'][i], 210, i === 3 ? 'green' : 'blue'); }).join('') +
      K.moral(P + 'moral', 404, '変換は計画を書き、アクションがそれを実行する。再利用するものはキャッシュする');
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
      if (k === 2) say(a, P + 'n', 'gray', '<b>変換</b>(filter、select、join、groupBy…)は新しい DataFrame、つまりレシピを返します。<b>アクション</b>(count、show、collect、write)がそれを実行します。');
      if (k === 3) say(a, P + 'n', 'purple', '先に計画全体を見ることで Spark は最適化できます: <b>20 列のうち 3 列</b> だけを読み、フィルターをファイルの読み込みに押し込みます。');
      if (k === 4) say(a, P + 'n', 'blue', '<code>count()</code> はアクションです: 全体の流れが <b>ジョブ 1</b> として動き、12 億行を読みます。');
      if (k === 5) say(a, P + 'n', 'amber', 'Spark はデフォルトでは結果を残しません。<code>show()</code> はファイルから <b>すべてをもう一度</b> 実行します。');
      if (k === 6) say(a, P + 'n', 'green', '<code>cache()</code> も遅延です。次のアクションが結果を計算し、エグゼキューターに <b>保持</b> します。');
      if (k === 7) say(a, P + 'n', 'green', 'ジョブ 4 はキャッシュした結果を読みます: 40 s ではなく <b>2 s</b>。使い終わったら <code>unpersist()</code> を呼びましょう。');
      if (k === 0 || k === 1) a.flash(k === 0 ? P + 'p0' : boxIds.slice(1));
      if (k >= 4 && k <= 6 && !a.instant) arrIds.forEach(function (id, i) { a.later(200 * i, function () { a.send(P + 'p' + i, P + 'p' + (i + 1), '行'); }); });
      if (k === 6) a.flash(P + 'cache');
    };
    S.push({
      level: 'core', id: 'lazy-eval', title: '遅延評価: 変換とアクション', pillar: '実行', file: 'lazy.py',
      tag: '<b>変換</b> は計画を作るだけで、<b>アクション</b> が結果を求めるまで何も動きません。<b>キャッシュ</b> しない限り、アクションのたびに計画は再実行されます。',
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
        [[0], '<code>spark.read</code> はデータが <b>どこに</b> あり、どんな列があるかを記録するだけです。まだ 1 行も読みません。'],
        [[1, 2, 3, 4], 'filter、select、groupBy: 各行が <b>計画</b> に 1 ステップ加えます。カウンターはまだ 0 行読み込みのままです。'],
        [[5, 6], '操作には 2 種類あります。<b>変換</b> は作業を記述し、<b>アクション</b> は結果を求めます。'],
        [[1, 2], 'Spark は実行前に計画全体を見るので、全体として <b>最適化</b> できます。'],
        [[7], '最初の <b>アクション</b> がジョブを始めます。読み込み、フィルター、選択、集計の流れ全体が動きます。'],
        [[8], '2 回目のアクションは、すべての作業をやり直す <b>2 つ目のジョブ</b> を始めます。アクション 2 回で 40 s ではなく 80 s。'],
        [[9, 10], '再利用する DataFrame には <code>cache()</code> で印を付けます。次のアクションがキャッシュを埋めます。'],
        [[11, 12], 'その後のアクションはキャッシュを読みます: 40 s ではなく 2 s。メモリは限られているので、本当に再利用するものだけをキャッシュしましょう。'],
        [[4, 7], '遅延した計画で Spark は最適化でき、アクションがいつ、何回作業するかを決めます。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-distribute': {
      facts: [
        ['パーティション', '1 つのタスクが処理するデータの一部。ファイル入力はデフォルトで約 128 MB ずつに分割される(spark.sql.files.maxPartitionBytes)'],
        ['スケールアップとスケールアウト', 'スケールアップ = より大きなマシン。スケールアウト = 並列に働くマシンを増やす'],
        ['耐障害性', 'Spark は各パーティションの作り方を記録しているので、失われたパーティションだけを作り直し、ジョブ全体はやり直さない'],
        ['Spark を使わないとき', '1 台のメモリに収まるデータ: 1 台用のツールの方がたいてい簡単で速い']
      ],
      pitfalls: [
        '5 GB のデータにクラスターを使うこと: 起動と調整のコストが、得られる分を上回る。',
        '完全な高速化を期待すること: スケジューリング、ネットワーク、最も遅いマシンのせいで、10 倍のマシンでも 10 倍にはならない。',
        'ドライバーが 1 台だと忘れること: 全データをドライバーに戻すと、分散が台無しになる。'
      ],
      uses: [
        'オブジェクトストレージにある数か月分のログ、注文、センサーデータを処理する夜間ジョブ。',
        '数十億行に対する機械学習の特徴量の準備。',
        'バグ修正後の大きなテーブルの作り直し(バックフィル)を、数日ではなく数時間で。'
      ],
      interview: [
        { q: 'Spark がデータをパーティションに分けるのはなぜですか?', a: '多くのタスクが別々のコアやマシンで、異なる部分を同時に処理できるようにするためです。また、障害が起きても失われたパーティション分のコストで済みます。' },
        { q: 'Spark を使わないのはどんなときですか?', a: 'データが 1 台のマシンに収まるときです。1 台用のエンジンならクラスターの起動、ネットワーク、スケジューリングのコストがなく、速く安いことが多いです。' }
      ]
    },
    'driver-executors': {
      facts: [
        ['推進者', 'プログラムを実行し、計画を作り、ステージとタスクに分けてスケジュールするプロセス'],
        ['エグゼキューター', 'クラスターのマシン上のワーカープロセス。コアでタスクを実行し、キャッシュとシャッフルファイルを保持する'],
        ['タスク', '作業の 1 単位: 1 つのステージを 1 つのパーティションに適用し、1 コアで実行する'],
        ['ジョブ → ステージ → タスク', 'アクションがジョブを始め、シャッフルがそれをステージに分け、各ステージはパーティションごとに 1 タスクを持つ']
      ],
      pitfalls: [
        '大きな DataFrame に <code>collect()</code> や <code>toPandas()</code> を呼ぶこと: ドライバーのメモリが尽きる。',
        'パーティションが少なすぎるとコアが遊び、小さいものが多すぎるとスケジューリングのオーバーヘッドが支配的になる。',
        '数百万のファイルにまたがるジョブを計画させるのに、ドライバーに小さなマシンを与えること。'
      ],
      uses: [
        'ジョブ投入時に、エグゼキューターの数とエグゼキューターあたりのコア数を決める。',
        'Spark UI を読む: ジョブ、ステージ、タスク、各波にかかった時間。',
        '結果をドライバーに引き寄せず、クラスター上に置いておく(ストレージに書き出す)。'
      ],
      interview: [
        { q: 'ドライバーは何をし、エグゼキューターは何をしますか?', a: 'ドライバーはプログラムを実行し、計画を作り、タスクをスケジュールします。エグゼキューターはコアでタスクを実行し、キャッシュとシャッフルのデータを持ちます。' },
        { q: '16 コアで 48 パーティション、各タスク 20 s です。ステージはどれくらいかかりますか?', a: '20 s の波が 3 回で約 60 s です。50 パーティションなら、たった 2 タスクのための第 4 波が加わり、約 80 s になります。' }
      ]
    },
    'lazy-eval': {
      facts: [
        ['変換', '新しい DataFrame を返し、計画に加える: filter、select、withColumn、join、groupBy'],
        ['アクション', '結果を返すかデータを書き出し、ジョブを始める: count、show、collect、take、write'],
        ['cache() / persist()', '次のアクションが計算した DataFrame を保持する。それ自体は遅延'],
        ['リネージ', '各パーティションを作る手順の記録。失われたデータの再計算に使う']
      ],
      pitfalls: [
        'DataFrame を「確認する」だけのために <code>count()</code> を呼ぶこと: 計画全体が実行される。',
        '何でもキャッシュすること: メモリが埋まり、データがディスクにスピルし、ほかの作業が遅くなる。',
        '変換の行の速さを測ること: 何も実行されていないので 0 s だった。'
      ],
      uses: [
        '同じジョブで複数のレポートが読む、整形済みの DataFrame をキャッシュする。',
        '長いパイプラインを読みやすい小さなステップで組み立てても、ステップごとのコストはかからない。',
        'Spark UI でどのアクションがどのジョブを起こしたかを調べて、「なぜ遅い?」をデバッグする。'
      ],
      interview: [
        { q: '遅延評価とは何で、Spark はなぜそれを使うのですか?', a: '変換は計画を作るだけで、作業はアクションで実行されます。計画全体が見えるので、オプティマイザーは列を絞り、フィルターを押し下げ、ステップをまとめられます。' },
        { q: 'cache() はいつ役立ち、いつ害になりますか?', a: '同じ DataFrame が複数のアクションに使われるときに役立ちます。データを 1 回しか使わないときや、メモリに対して大きすぎるときは、メモリを使いスピルするので害になります。' }
      ]
    }
  });
})();
