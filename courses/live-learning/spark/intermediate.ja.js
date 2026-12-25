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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 店舗別売上 · <b>例のサイズ</b>', { cls: 'label' }) +
      parts.map(function (id, p) {
        return K.i(id, 20, by(p), '<div class="tspark-bh">パーティション ' + (p + 1) + '</div>', { w: 210, h: 66, cls: 'tspark-box gray' });
      }).join('') +
      outs.map(function (id, s) {
        return K.i(id, 540, ry(s), '<div class="tspark-bh">店舗 ' + NAME[s] + '</div><div class="tspark-bs" id="' + id + 'n"></div>', { w: 240, h: 88, cls: 'tspark-box ' + TONE[s] });
      }).join('') +
      blocks.map(function (b) { return K.i(b.id, 28 + b.r * 33, by(b.p) + 32, NAME[b.s], { w: 30, h: 24, cls: 'tspark-blk ' + TONE[b.s] }); }).join('') +
      K.i(P + 'al', 300, 48, 'シャッフル = ネットワーク越しのデータ', { cls: 'label' }) +
      K.note(P + 'n', 246, 120, 280) +
      K.i(P + 's1', 20, 368, 'ステージ 1 · 読込 → フィルター → 選択', { cls: 'chip blue' }) +
      K.i(P + 's2', 540, 368, 'ステージ 2 · 店舗ごとの合計', { cls: 'chip purple' }) +
      K.moral(P + 'moral', 404, '狭い変換はローカルにとどまり、広い変換はシャッフルし、シャッフルごとに新しいステージが始まる');
    var NOTES = [null,
      ['gray', '狭い変換: <b>入力パーティション 1 つ → 出力パーティション 1 つ</b>。薄い行は未払いの注文で、その場で捨てられます。'],
      ['blue', 'ステージ 1 = パーティションごとに読込 + フィルター + 選択を <b>1 回の処理</b> で行い、途中で何も書き出しません。'],
      ['amber', '店舗 A の行は <b>4 つすべてのパーティション</b> に散らばっています。何かがそれを集めなければなりません。'],
      ['blue', '各タスクは <b>出力パーティションごとに 1 つのバケット</b> をローカルディスクに書きます。合計なら先に店舗ごとに足すので、動く量が減ります。'],
      ['red', 'ステージ 2 の各タスクは、ステージ 1 の <b>すべての</b> タスクから自分のバケットを読みます: ここでは 4 × 3 = <b>12</b> 回、実際のジョブでは数千回です。'],
      ['purple', 'ステージ 2 はステージ 1 の <b>すべて</b> を待ちます。Spark UI では、ステージの境目はすべてシャッフルです。'],
      ['green', 'デフォルトの <code>spark.sql.shuffle.partitions</code> = <b>200</b>。30 GB → 1 つ約 150 MB: 問題なし。1 GB → 5 MB のタスクが 200 個: <b>AQE</b> がまとめます。'],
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
      outs.forEach(function (id, s) { a.text(id + 'n', k >= 5 ? byStore[s] + ' 行' : ''); });
      parts.forEach(function (id) { tone(a, id, k >= 1 && k <= 4 ? 'blue' : 'gray'); });
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 3) a.flash(outs);
      if (k === 6) a.flash(P + 's2');
    };
    S.push({
      level: 'mid', id: 'shuffle-stages', title: 'シャッフル、ステージ、広い変換', pillar: '実行', file: 'by_store.py',
      tag: '<b>狭い</b> 変換は各パーティションの中で動き、groupBy や join のような <b>広い</b> 変換はネットワーク越しに行を <b>シャッフル</b> する必要があります。シャッフルごとに新しい <b>ステージ</b> が始まります。',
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
        [[0, 1], 'ここでは Kumo Retail の売上が <b>4 パーティション</b> にあります(実際のジョブでは数百)。文字は店舗 A、B、C です。'],
        [[2, 4], '<code>filter</code> は <b>狭い</b> 変換です: 各パーティションが自分の行を残すか捨てるかします。データはマシンの外に出ません。'],
        [[3, 4], '<code>select</code> も狭い変換です。Spark は狭い変換を <b>パイプライン化</b> するので、1 つのタスクが読込、フィルター、選択を 1 回で行います。'],
        [[5, 6], '<code>groupBy</code> は <b>広い</b> 変換です: 店舗 A を合計するには、全パーティションの店舗 A の行が 1 か所に集まる必要があります。'],
        [[7], '<b>シャッフル書き込み</b>: 各タスクは <code>hash(store)</code> で行をバケットに振り分け、ローカルディスクに書きます。'],
        [[8], '<b>シャッフル読み込み</b>: 次のステージの各タスクは、すべてのエグゼキューターからネットワーク越しに自分のバケットを取ってきます。ここが高くつく部分です。'],
        [[9, 10, 11], 'シャッフルはジョブを <b>2 つのステージ</b> に分けます。ステージ 1 の全タスクが出力を書き終えるまで、ステージ 2 は始められません。'],
        [[12, 13], 'シャッフル後のパーティション数は?デフォルトで <b>200</b> です。少なすぎると巨大なタスクに、多すぎると小さなタスクになります。'],
        [[5, 9], 'ジョブが遅いときは、まずシャッフルを探しましょう: ディスク、ネットワーク、ステージ間の待ちのコストがかかります。']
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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 注文に情報を付加 · <b>例のサイズ</b>', { cls: 'label' }) +
      K.i(P + 'ord', 20, 36, '<div class="hd">orders</div><div class="tspark-big">400 GB</div><div class="tspark-sub">大きなファクトテーブル</div>', { w: 210, cls: 'card blue' }) +
      K.i(P + 'sto', 20, 134, '<div class="hd">stores</div><div class="tspark-big">2 MB</div><div class="tspark-sub">300 行 · 店舗ごとの地域</div>', { w: 210, cls: 'card green' }) +
      K.i(P + 'cus', 20, 232, '<div class="hd">customers</div><div class="tspark-big">60 GB</div><div class="tspark-sub">大きなディメンションテーブル</div>', { w: 210, cls: 'card purple' }) +
      exIds.map(function (id, e) {
        return K.i(id, ex(e), 36, '<div class="tspark-bh">エグゼキューター ' + (e + 1) + '</div>', { w: 124, h: 140, cls: 'tspark-box gray' });
      }).join('') +
      oIds.map(function (id, e) { return K.i(id, ex(e) + 8, 64, 'orders 100 GB', { w: 108, h: 26, cls: 'tspark-blk blue' }); }).join('') +
      sIds.map(function (id, e) { return K.i(id, ex(e) + 8, 98, 'stores 2 MB', { w: 108, h: 26, cls: 'tspark-blk green' }); }).join('') +
      cIds.map(function (id, e) { return K.i(id, ex(e) + 8, 132, 'cust 15 GB', { w: 108, h: 26, cls: 'tspark-blk purple' }); }).join('') +
      K.note(P + 'n', 262, 188, 518) +
      K.bar(P + 'b1', 262, 270, 518, 'ブロードキャスト · stores', 170, 'green') +
      K.bar(P + 'b2', 262, 302, 518, 'ソートマージ · customers', 170, 'red') +
      K.i(P + 'plan', 262, 340, '<span id="' + P + 'plant"></span>', { cls: 'tspark-pl purple' }) +
      K.moral(P + 'moral', 404, '小さい側をブロードキャストし、両側が大きいときだけシャッフルする');
    var NOTES = [null,
      ['amber', '<b>ソートマージ結合</b>: 両側をキーでシャッフルし、各パーティションをソートしてから 2 つのリストを並べて突き合わせます。どんなサイズでも動きますが、両方のテーブルが移動します。'],
      ['green', '各エグゼキューターは 2 MB のテーブル全体を受け取り、自分の注文とローカルで結合します: <b>注文のシャッフルなし</b>。送るのは 4 × 2 MB = 8 MB だけです。'],
      ['blue', '<code>spark.sql.autoBroadcastJoinThreshold</code>(デフォルト 10 MB)未満なら、Spark は自動でブロードキャストします。<code>broadcast()</code> ヒントを付けることもできます。'],
      ['red', '両側とも大きいので、両方を <code>customer_id</code> でシャッフルします: 400 GB + 60 GB = <b>460 GB</b> がネットワークを流れます。'],
      ['red', 'ブロードキャストはドライバーに集められ、<b>各</b> エグゼキューターに丸ごとコピーされます。60 GB は収まりません: <b>メモリ不足</b>。'],
      ['green', 'フィルター後は <b>9 MB</b> しか残りません。適応クエリ実行(AQE)があれば、Spark は実行時に実際のサイズを見て切り替えます。'],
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
      if (k === 1 && !a.instant) range(EX).forEach(function (e) { a.send(oIds[e], oIds[(e + 1) % EX], '行'); });
      if (k === 2 && !a.instant) sIds.forEach(function (id) { a.spawn(id, P + 'sto'); });
      if (k === 4 && !a.instant) range(EX).forEach(function (e) { a.send(cIds[e], cIds[(e + 2) % EX], '行'); });
      if (k === 7) a.flash([P + 'b1', P + 'b2']);
    };
    S.push({
      level: 'mid', id: 'join-strategies', title: '結合: ブロードキャストかシャッフルか', pillar: '結合（join）', file: 'enrich.py',
      tag: '結合では、一致するキーが同じマシンに必要です。<b>小さい</b> テーブルを全エグゼキューターにコピーする(<b>ブロードキャスト</b>)か、両側が大きければ両方を <b>シャッフル</b> します。',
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
        [[0, 1, 2], 'Kumo Retail は <b>orders</b>(400 GB)と <b>stores</b>(2 MB)を結合し、各店舗の地域を付けます。注文は 4 つのエグゼキューターに散らばっています。'],
        [[3, 4], '<b>同じキー</b> の行は 1 台のマシンで出会う必要があります。一般的な方法は、両方のテーブルをキーで <b>シャッフル</b> することです。'],
        [[5, 6], 'でも stores はとても小さいです。Spark はその <b>完全なコピー</b> を全エグゼキューターに送ります: <b>ブロードキャスト結合</b>。400 GB は一切動きません。'],
        [[7, 8, 9], '<code>explain()</code> には <b>BroadcastHashJoin</b> と出ます。片側が十分小さければ、Spark は自分でこれを選びます。'],
        [[10, 11], 'customers は <b>60 GB</b>: コピーするには大きすぎます。Spark は <b>ソートマージ結合</b> を使い、両側をシャッフルします。'],
        [[12], '大きなテーブルに <code>broadcast()</code> を強制するのはよくある失敗です: ドライバーと全エグゼキューターを埋め尽くします。'],
        [[14, 15], '先にフィルター: 必要なのは大阪の VIP だけです。小さくなった結果は、またブロードキャストできます。'],
        [[13], 'ネットワークのコストを比べましょう: ブロードキャストは <b>8 MB</b>、ソートマージは <b>460 GB</b>。結合の戦略は、多くの場合いちばん大きな効きどころです。'],
        [[4, 15], '小さい側はブロードキャスト。両側が大きければ両方をシャッフルし、できれば先に小さくする。']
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
    var LBL = ['CSV · 行全体', 'Parquet · 全列', 'Parquet · 20 列中 3 列', '+ パーティションプルーニング'];
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 1 年分のイベント · <b>例のサイズ</b>', { cls: 'label' }) +
      K.i(P + 'grid', 20, 36, '<div class="tspark-bh">events · 20 列</div><div class="tspark-bs" id="' + P + 'gridt"></div>', { w: 380, h: 136, cls: 'tspark-box gray' }) +
      cols.map(function (id, i) { return K.i(id, 30 + i * 18, 66, '', { w: 14, h: 96, cls: 'tspark-ffcol' }); }).join('') +
      K.i(P + 'dir', 420, 36, '<div class="tspark-bh">partitionBy("date")</div><div class="tspark-bs">365 フォルダー</div>', { w: 360, h: 136, cls: 'tspark-box gray' }) +
      dirs.map(function (id, j) { return K.i(id, 432 + (j % 2) * 172, 68 + Math.floor(j / 2) * 34, DIRS[j], { w: 160, h: 26, cls: 'tspark-blk gray' }); }).join('') +
      bars.map(function (id, i) { return K.bar(id, 20, 186 + i * 30, 760, LBL[i], 230, ['red', 'amber', 'blue', 'green'][i]); }).join('') +
      K.note(P + 'n', 20, 312, 760) +
      K.moral(P + 'moral', 404, '読む量を減らす: 列指向ファイル、プルーニング、正しいパーティション列');
    var NOTES = [null, null, null, null, null,
      ['blue', '各 Parquet ファイルの中では、<b>行グループ</b> が列ごとの最小値・最大値を持ちます。<code>amount &gt; 50000</code> のようなフィルターは、最大値がそれ未満の行グループを飛ばします: <b>述語プッシュダウン</b>。'],
      ['amber', 'クエリがよく絞り込む、<b>値の種類が少ない</b> 列でパーティション分割します。日付や地域などです。<code>customer_id</code> で分けると、小さなフォルダーが数百万できてしまいます。'],
      ['red', '雑な書き込み: 200 タスクがそれぞれ全日付フォルダーにファイルを書くと、最大 <b>73,000 個の小さなファイル</b> になります。先に日付で repartition すれば約 365 個です。'],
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
      a.text(P + 'gridt', k === 1 ? 'CSV テキスト' : k >= 2 ? 'Parquet' : '20 列中 3 列が必要');
      dirs.forEach(function (id, j) {
        tone(a, id, j === PICK ? 'green' : 'gray');
        if (k >= 4 && j !== PICK) a.add(id, 'gone'); else a.rm(id, 'gone');
      });
      bars.forEach(function (id, i) { setBar(a, id, Math.max(0.006, READ[i] / CSV_GB), VAL[i]); });
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k >= 1 && k <= 4) a.flash(bars[k - 1]);
    };
    S.push({
      level: 'mid', id: 'file-formats', title: 'Parquet、パーティション分割、プルーニング', pillar: 'ストレージ', file: 'events.py',
      tag: 'いちばん速いデータは、読まずに済むデータです。<b>Parquet</b> なら Spark は必要な <b>列</b> だけを読め、<b>パーティション分割したフォルダー</b> なら日単位で丸ごと飛ばせます。',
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
        [[0, 1, 2, 3, 4], '問い: <b>ある 1 日</b> の店舗別売上。必要なのは <b>20 列のうち 3 列</b>、365 日のうち 1 日だけです。'],
        [[1, 5], '<b>CSV</b> は行全体をテキストで保存します。3 列を得るにも、Spark は <b>全バイト</b> を読んで解析する必要があります: 3,650 GB。'],
        [[6], '<b>Parquet</b> は列ごとにまとめ、型付きで圧縮して保存します。同じ 1 年分が <b>730 GB</b> です(例として 5 倍の圧縮率)。'],
        [[7], '<b>列プルーニング</b>: Spark は date、store、amount の列だけを読みます。730 × 3 ÷ 20 = <b>109.5 GB</b>。'],
        [[8, 9, 10], '<code>partitionBy("date")</code> は 1 日ごとに 1 フォルダーを書きます。日付のフィルターで 364 フォルダーを飛ばせます: <b>パーティションプルーニング</b>、0.3 GB。'],
        [[11], 'Parquet は、データと一緒に保存された小さな統計を使って、ファイルの中でもさらに読み飛ばせます。'],
        [[12], 'パーティション列は慎重に選びましょう。間違えると、行数に見合わないほどフォルダーができます。'],
        [[13, 14], '書き込みも害になります: 多くのタスク × 多くのフォルダーで <b>小さなファイル</b> ができ、その後の読み込みがすべて遅くなります。'],
        [[6, 10], '同じ答えで 3,650 GB から 0.3 GB へ: Spark が読む量は、形式と配置で決まります。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'shuffle-stages': {
      facts: [
        ['狭い変換', '各出力パーティションが 1 つの入力パーティションだけに依存する: filter、select、withColumn、map'],
        ['広い変換', '出力パーティションが多くの入力パーティションの行を必要とする: groupBy、join、distinct、orderBy、repartition'],
        ['シャッフル', 'map タスクが行をバケットに分けてローカルディスクに書き、reduce タスクが全 map タスクから自分のバケットを取ってくる'],
        ['ステージ', 'パイプライン化された狭い変換の連なり。シャッフルのたびに新しいステージが始まる'],
        ['spark.sql.shuffle.partitions', 'DataFrame のシャッフル後のパーティション数。デフォルトは 200。AQE は実行時に小さいものをまとめられる']
      ],
      pitfalls: [
        '「念のため」に <code>repartition()</code> を呼ぶこと: 完全なシャッフルになる。',
        '2 TB の結合でシャッフルパーティションを 200 のままにすること: 各タスクが 10 GB を持ち、スピルする。',
        '上位 10 行だけ必要なのに、テーブル全体に <code>orderBy</code> を使うこと。'
      ],
      uses: [
        'Spark UI のステージ一覧を読み、どのシャッフルに時間がかかっているかを見つける。',
        '各タスクがおよそ 100–200 MB を扱うように、シャッフルパーティション数を調整する。',
        'distinct + join を 1 回の groupBy に置き換えて、シャッフルを 1 つ減らす。'
      ],
      interview: [
        { q: '狭い変換と広い変換の違いは何ですか?', a: '狭い変換は各パーティションだけで処理できるので、1 つのステージでパイプライン化されます。広い変換は多くのパーティションの行が必要で、シャッフルと新しいステージが要ります。' },
        { q: 'シャッフルが高くつくのはなぜですか?', a: 'データはシリアライズされ、ローカルディスクに書かれ、ネットワークで送られて読み戻されます。さらに次のステージは、すべての map タスクが終わるまで待たなければなりません。' }
      ]
    },
    'join-strategies': {
      facts: [
        ['ブロードキャストハッシュ結合', '小さい側を全エグゼキューターにコピーし、大きい側はその場で結合する。大きい側のシャッフルはない'],
        ['ソートマージ結合', '両側をキーでシャッフルしてソートし、マージする。大きなテーブル同士のデフォルト'],
        ['autoBroadcastJoinThreshold', 'Spark が片側を自動でブロードキャストするサイズの上限。デフォルトは 10 MB、-1 で無効'],
        ['broadcast() ヒント', 'pyspark.sql.functions.broadcast(df) で、その側をブロードキャストするよう Spark に頼む'],
        ['AQE による結合の切り替え', '適応クエリ実行は、実行時のサイズが小さければ、予定していたソートマージ結合をブロードキャスト結合に変えられる']
      ],
      pitfalls: [
        'ディスク上では小さいが、展開するとメモリ上で大きくなるテーブルをブロードキャストすること。',
        'フィルターより先に結合し、両側が必要以上に大きくなること。',
        '型の違うキー(文字列と整数)で結合し、キャストが必要になったり一致しなかったりすること。'
      ],
      uses: [
        '小さなディメンションテーブルから、大きなファクトテーブルに名前、地域、カテゴリを付ける。',
        '長いジョブの前に <code>explain()</code> で結合の種類を確認する。',
        '大きなディメンションを先に絞り込み、ブロードキャストの上限に収める。'
      ],
      interview: [
        { q: 'Spark はいつブロードキャスト結合を使いますか?', a: '片側の推定サイズが autoBroadcastJoinThreshold(デフォルト 10 MB)未満のとき、broadcast ヒントを付けたとき、または AQE が実行時に小さい側を見つけたときです。' },
        { q: 'なぜ何でもブロードキャストしないのですか?', a: 'ブロードキャストはドライバーを通り、各エグゼキューターに丸ごとコピーされます。大きなテーブルはドライバーとエグゼキューターのメモリを使い果たし、コピー自体も遅くなります。' }
      ]
    },
    'file-formats': {
      facts: [
        ['Parquet', 'オープンな列指向ファイル形式: 1 つの列の値をまとめ、型付きで圧縮して保存する'],
        ['列プルーニング', 'クエリが使う列だけを読むこと'],
        ['パーティションプルーニング', 'フィルターで除外されるフォルダー(date=…)を丸ごと飛ばすこと'],
        ['述語プッシュダウン', 'フィルターを読み込み処理に押し込み、最小値・最大値の統計で行グループを飛ばすこと'],
        ['小さなファイル問題', '数千もの小さなファイル: 一覧も計画も遅く、小さなタスクが大量にできる']
      ],
      pitfalls: [
        '大きな分析クエリのためのデータレイクを CSV や JSON のままにすること。',
        'ユーザー ID のような値の種類が多い列でパーティション分割すること。',
        'フィルターでパーティション列を関数で包み、プルーニングが効かなくなること。'
      ],
      uses: [
        'パイプラインの最初のジョブで、到着した生の CSV ファイルを Parquet に変換する。',
        'イベントテーブルを日付で分割し、日次レポートが 1 フォルダーだけ読むようにする。',
        'ストリーミングジョブが書いた小さなファイルを、少数の大きなファイルにまとめる。'
      ],
      interview: [
        { q: '分析で Parquet が CSV より速いのはなぜですか?', a: '列指向で圧縮されているので、Spark は必要な列だけを読み、読むバイト数が少なく、保存された統計で行グループを飛ばせるからです。' },
        { q: 'パーティション列はどう選びますか?', a: '多くのクエリが絞り込みに使い、値の種類がほどほどの列です。例えば日付なら、各フォルダーに意味のある量のデータが入ります。' }
      ]
    }
  });
})();
