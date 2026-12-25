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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · orders ⋈ customers · <b>例のサイズ</b>', { cls: 'label' }) +
      bars.map(function (id, i) { return K.bar(id, 20, 44 + i * 32, 510, 'タスク ' + (i + 1), 56, 'blue'); }).join('') +
      K.i(P + 'card', 552, 36, '<div class="hd">ステージ 2 · 結合</div>' + field('最も遅いタスク', '–', P + 'mx') + field('タスクの中央値', '–', P + 'md') +
        field('ステージ時間', '–', P + 'st'), { w: 228, cls: 'card gray' }) +
      K.note(P + 'n', 552, 186, 228) +
      K.i(P + 'hot', 20, 310, 'customer_id = <b>GUEST</b> · 1 タスクに 2,400 MB', { cls: 'chip red' }) +
      K.i(P + 'fix', 20, 346, '<span id="' + P + 'fixt"></span>', { cls: 'chip green' }) +
      K.moral(P + 'moral', 404, 'ステージの速さは最大のタスクで決まる: ホットキーを分散させる');
    /* view per step: which sizes, and show sizes (MB) or times (s) */
    var VIEW = [null, [BEFORE, 'mb'], [BEFORE, 's'], [BEFORE, 's'], [BEFORE, 's'], [OWN, 's'], [SALTED, 's'], [AQE, 's'], [SALTED, 's']];
    var FIX = [null, null, null, null, null, '対策 1 · GUEST 行は結合しない', '対策 2 · ソルト: GUEST → 8 個のサブキー', '対策 3 · AQE がタスク 8 を 10 分割', '対策 2 · ソルト: GUEST → 8 個のサブキー'];
    var NOTES = [null, null,
      ['red', '7 つのタスクは約 <b>18 s</b> で終わります。タスク 8 は <b>256 s</b> かかり、その間ほかのコアは待ちます。'],
      ['amber', 'エグゼキューターを増やしても効きません: <b>1 つのキーは必ず 1 つのタスクに行きます</b>。クラスターはほとんど遊んでいます。'],
      ['blue', 'キーごとに行数を数えます。<code>GUEST</code>(アカウントなしの注文)が、どの実在の顧客よりも圧倒的に多いです。'],
      ['green', 'ゲスト注文にはそもそも顧客の行がありません。別に処理し、残りだけを結合すると、最も遅いタスクは <b>19 s</b> です。'],
      ['green', 'キーにランダムな <b>ソルト</b> 0–7 を付け、顧客の各行を 8 回コピーします。GUEST は 8 タスクに分散: <b>49 s</b>。'],
      ['purple', 'AQE が有効なら、Spark は実行時に大きすぎるパーティションを見つけて <b>分割</b> してくれます: 1 つあたり約 26 s。'],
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
      level: 'adv', id: 'data-skew', title: 'データスキューとストラグラー', pillar: '性能', file: 'skew.py',
      tag: '1 つのキーに行が大きく偏ると、その行はすべて 1 つのタスクに集まります。その <b>ストラグラー</b> がステージ時間を決めるので、<b>ホットキーを分散</b> させます。',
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
        [[0, 1, 2], 'Kumo Retail は注文と顧客を結合します。シャッフルは <b>hash(customer_id)</b> で各行の行き先タスクを決めます。ここでは 8 タスク。'],
        [[3], '多くのタスクは 160–190 MB です。タスク 8 は <b>2,560 MB</b>: ゲスト注文はすべて同じキー <code>GUEST</code> を持つからです。'],
        [[4], 'タスクは並列に動くので、ステージは <b>最も遅いタスク</b> と同じだけかかります。ここでは 18 s ではなく 256 s です。'],
        [[5], 'これが <b>データスキュー</b> です。Spark UI では、タスク時間の最大値が中央値よりはるかに大きく表示されます。'],
        [[6, 7], 'まずホットキーを見つけます: キーごとに行数を数え、上位のいくつかを見ます。'],
        [[8, 9], '<b>対策 1</b>(多くの場合最善): 業務ロジックが許すなら、ホットキーを特別扱いします。'],
        [[10, 11, 12, 13], '<b>対策 2</b>: <b>ソルティング</b>。ランダムな接尾辞で 1 つのキーを多数に分けます。代わりに相手側をコピーするコストがかかります。'],
        [[14], '<b>対策 3</b>: 適応クエリ実行(AQE)は、偏った結合パーティションを自動で分割できます。有効になっているか確認しましょう。'],
        [[4, 13], 'タスク時間の最大値と中央値を比べ、大きく違えばホットキーを見つけて分散させます。']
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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 1 つのエグゼキューター · <b>例のジョブ</b>', { cls: 'label' }) +
      K.i(P + 'box', 14, 32, '<div class="tspark-bh">エグゼキューター · 8 GB ヒープ · 4 コア</div>', { w: 772, h: 104, cls: 'tspark-box ghost gray' }) +
      seg(P + 'hp', 0, HEAP, 'JVM ヒープ 8,192 MB', 'blue') +
      seg(P + 'rs', 0, RES, '', 'gray') +
      seg(P + 'us', RES, USER, 'ユーザー 3,157 MB', 'gray') +
      seg(P + 'un', RES + USER, UNI, '統合 4,735 MB', 'purple') +
      seg(P + 'ex', RES + USER, UNI / 2, '実行 2,368', 'blue') +
      seg(P + 'st', RES + USER + UNI / 2, UNI / 2, 'ストレージ 2,368', 'green') +
      seg(P + 'ov', HEAP, OVER, '', 'amber') +
      K.i(P + 'rsl', 20, 106, '← 予約 300 MB', { cls: 'label' }) +
      K.i(P + 'ovl', 632, 106, 'オーバーヘッド 819 MB ↑', { cls: 'label' }) +
      tasks.map(function (id, i) { return K.bar(id, 20, 158 + i * 30, 520, 'タスク ' + (i + 1), 56, 'gray'); }).join('') +
      K.i(P + 'card', 560, 150, '<div class="hd">30 GB のシャッフル</div>' + field('パーティション', '–', P + 'cp') + field('タスクあたり', '–', P + 'cd') +
        field('結果', '–', P + 'cr'), { w: 220, cls: 'card gray' }) +
      K.note(P + 'n', 20, 290, 760) +
      K.moral(P + 'moral', 404, '各タスクのデータを、実行メモリの取り分の内側に十分収める');
    var NOTES = [null,
      ['amber', 'オーバーヘッド = max(384 MB, 8,192 MB の 10%) = <b>819 MB</b>。クラスターは実際にはエグゼキューター 1 つあたり約 9 GB を確保します。'],
      ['gray', '残りの 40%(3,157 MB)は <b>ユーザーメモリ</b> です: 自分のオブジェクトや Python 側のデータ構造がここに入ります。'],
      ['purple', 'キャッシュはストレージを埋め、大きなソートは実行メモリを埋めます。実行側に空きが必要なら、キャッシュのブロックを追い出せます。'],
      ['blue', 'Spark は実行中の各タスクに、ほかのタスクの使用量に応じて実行メモリの 1/(2×4) から 1/4 を与えます。'],
      ['green', '各タスクは取り分 1,184 MB に対して約 150 MB: <b>スピルなし</b>。'],
      ['amber', '各タスクは 1,536 MB で、取り分を超えます。Spark UI のステージに <b>Spill (disk)</b> が表示されます: 遅くなりますが結果は正しいです。'],
      ['red', '12 GB のリストを持つ 1 行は、分割もスピルもできません。エグゼキューターが落ち、<code>spark.task.maxFailures</code>(4)回試してジョブは失敗します。'],
      ['blue', 'まずデータの形を直します: <b>パーティションを増やす</b>(または AQE)、<b>エグゼキューターあたりのコアを減らす</b>、巨大な行をなくす。メモリを買うのは最後です。'],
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
      a.text(P + 'cp', c === null ? '–' : c === 2 ? 'ホットキー 1 つ' : String(CASES[c][0]));
      a.text(P + 'cd', c === null ? '–' : c === 2 ? '12 GB' : c === 0 ? '≈ 150 MB' : '1.5 GB');
      a.text(P + 'cr', c === null ? '–' : ['収まる', 'スピル', 'OOM'][c]);
      tone(a, P + 'card', c === null ? 'gray' : ['green', 'amber', 'red'][c]);
      tone(a, P + 'box', k === 7 ? 'red' : 'gray');
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 1) a.flash(P + 'ov');
      if (k === 2) a.flash(P + 'un');
      if (k === 7) a.flash(P + 'box');
    };
    S.push({
      level: 'adv', id: 'memory-spill', title: 'エグゼキューターのメモリ、スピルと OOM', pillar: 'チューニング', file: 'memory.py',
      tag: '各タスクはエグゼキューターのメモリの <b>取り分</b> を使います。収まらないデータはディスクに <b>スピル</b> し(遅い)、どうしても収まらないオブジェクトはエグゼキューターを落とします(<b>OOM</b>)。',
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
        [[0, 1], '<code>--executor-memory 8g</code> で起動したエグゼキューターは <b>8 GB のヒープ</b> を持ち、4 コアで同時に 4 タスクを実行します。'],
        [[2], 'コンテナには、ヒープの外にも <b>オーバーヘッド</b> メモリが必要です。JVM 自体、ネットワークバッファ、Python ワーカーのためです。'],
        [[3, 4, 5], 'Spark は <b>300 MB</b> を予約します。残りのうち <code>spark.memory.fraction</code> = 0.6 が Spark の <b>統合メモリ</b> です: 4,735 MB。'],
        [[6], '統合メモリは <b>実行</b>(シャッフル、結合、ソート)と <b>ストレージ</b>(キャッシュ)で共有します。空きがあれば互いに借りられます。'],
        [[7], '4 タスクが動き、何もキャッシュしていなければ、各タスクは約 4 分の 1 を使えます: およそ <b>1,184 MB</b>。'],
        [[8, 9], '30 GB を <b>200</b> パーティションにシャッフル: どのタスクも取り分に収まり、メモリ内で終わります。'],
        [[10, 11], '同じ 30 GB を <b>20</b> パーティションだけにすると、各タスクは <b>スピル</b> が必要です。ソートした塊をローカルディスクに書き、読み戻します。'],
        [[12], 'さらに悪い例: 1 つのキーが <code>collect_list()</code> で <b>12 GB</b> のリストを集めます。これは <b>OutOfMemoryError</b> です。'],
        [[13, 14], 'メモリの問題の多くはデータの形の問題です。ハードウェアより先に形を変えましょう。'],
        [[7, 9], 'タスクごとの取り分を知り、それに収まるようにパーティションを決め、Spark UI のスピルの数字を見張りましょう。']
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
      K.i(P + 'hl', 20, 8, 'Kumo Retail · 5 分ごとのアプリのクリック · <b>例の時刻</b>', { cls: 'label' }) +
      winIds.map(function (id, w) {
        return K.i(id, cx(w), 34, '<div class="tspark-bh">' + mm(w * WIN) + '–' + mm(w * WIN + WIN) + '</div>' +
          '<div class="tspark-swc"><b id="' + id + 'c">0</b><span id="' + id + 's"></span></div>', { w: 120, h: 196, cls: 'tspark-box gray' });
      }).join('') +
      evIds.map(function (id, i) {
        var s = slot[i];
        return K.i(id, cx(s[0]) + 8 + (s[1] % 3) * 36, 196 - Math.floor(s[1] / 3) * 28, ':' + (EV[i][0] < 10 ? '0' : '') + EV[i][0], { w: 32, h: 22, cls: 'tspark-blk blue' });
      }).join('') +
      K.i(P + 'card', 20, 246, '<div class="hd">ストリームの状態</div>' + field('時計(到着)', '–', P + 'ck') + field('最大イベント時刻', '–', P + 'mx') +
        field('ウォーターマーク', '–', P + 'wm'), { w: 360, cls: 'card gray' }) +
      K.note(P + 'n', 400, 246, 380) +
      K.i(P + 'chk', 20, 364, 'チェックポイント · オフセット + 状態 · s3://kumo/chk/clicks', { cls: 'chip purple' }) +
      K.moral(P + 'moral', 404, 'イベント時刻で集計し、ウォーターマークで遅れを区切り、必ずチェックポイントを設定する');
    var CLOCK = [0, 4, 10, 13, 13, 22, 23, 23, 23];
    var NOTES = [null,
      ['blue', '各マイクロバッチはソースから <b>新しい</b> 行だけを読み、カウントを更新し、コミットします。'],
      ['gray', 'カウントは行が届いた時刻ではなく、<b>イベント時刻</b>(クリックが起きた時刻)でまとめます。'],
      ['amber', '遅れたが遅すぎない: 10:05–10:10 のカウントが 3 から <b>4</b> になります。'],
      ['blue', '<code>withWatermark("ts", "10 minutes")</code>: ウォーターマークは最新のイベントより 10 分遅れて進みます。今は 10:12 − 10 = <b>10:02</b>。'],
      ['green', '最新のイベント 10:22 → ウォーターマーク <b>10:12</b>。10:12 以前に終わるウィンドウは確定し、append モードでは今出力されます。'],
      ['red', '10:04 のクリックは <b>19 分</b> 遅れで、許容の 10 分を超えています。Spark はこれを数えません。'],
      ['purple', 'チェックポイントのフォルダーは <b>このクエリ専用</b> です。消さずに残し、2 つのクエリで共有してはいけません。'],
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
        a.text(id + 's', fin ? '確定 · 出力済み' : t >= w * WIN ? '受付中' : '');
        tone(a, id, fin ? 'green' : t >= w * WIN && t ? 'blue' : 'gray');
      });
      evIds.forEach(function (id, i) {
        tone(a, id, dropped[i] ? 'red' : i === LATE ? 'amber' : 'blue');
        if (dropped[i] && t >= EV[i][1]) a.add(id, 'gone'); else a.rm(id, 'gone');
      });
      a.text(P + 'ck', t ? mm(t) : '–');
      a.text(P + 'mx', t ? mm(maxEv(t)) : '–');
      a.text(P + 'wm', wm === null ? '未設定' : mm(wm));
      tone(a, P + 'card', k >= 4 ? 'blue' : 'gray');
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 3) a.flash(evIds[LATE]);
      if (k === 6) a.flash(evIds[DROP]);
      if (k === 7) a.flash(P + 'chk');
    };
    S.push({
      level: 'adv', id: 'streaming-watermarks', title: 'ストリーミング: マイクロバッチとウォーターマーク', pillar: 'ストリーミング', file: 'clicks_stream.py',
      tag: 'Structured Streaming は同じ DataFrame のコードを小さなバッチとして実行します。<b>イベント時刻</b> でまとめ、<b>ウォーターマーク</b> で許す遅れを決め、<b>チェックポイント</b> を残します。',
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
        [[0, 1, 2, 3], 'アプリのクリックがメッセージキューから流れてきます。チームはクリックが起きた時刻で <b>5 分ウィンドウごとのクリック数</b> を知りたいです。'],
        [[9], 'Structured Streaming は毎分小さなバッチジョブ(<b>マイクロバッチ</b>)を、前回以降に届いた行に対して実行します。'],
        [[4, 6], '10:10 までに、バッチは 10:00–10:05 に 4 件、10:05–10:10 に 3 件を数えました。途中のカウントは <b>状態</b> として保持されます。'],
        [[6], 'スマホがオフラインでした: <b>10:08</b> のクリックが 10:13 に届きます。まだ開いている 10:05–10:10 のウィンドウに入ります。'],
        [[5, 12], 'ずっと保持する状態はずっと増え続けます。<b>ウォーターマーク</b> は許す遅れを決めます: 最新のイベント時刻から 10 分を引いた値です。'],
        [[8, 13], 'ウォーターマークより前に終わるウィンドウは <b>確定</b> します: 結果を出力し、状態を捨てます。'],
        [[14], '<b>10:04</b> のクリックが 10:23 に、ウォーターマークより後ろで届きます。そのウィンドウは閉じているので数えません。'],
        [[10], '各バッチはソースのオフセットと状態を <b>チェックポイント</b> に保存します。クラッシュ後は最後のバッチから再開します。'],
        [[5, 10], 'イベント時刻、ウォーターマーク、チェックポイントで、ストリームは正しく再開できる結果になります。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'data-skew': {
      facts: [
        ['データスキュー', '少数のキーに行が大きく偏り、それを受け持つタスクだけがずっと長くかかること'],
        ['ストラグラー', 'ほかよりずっと遅いタスク。それが終わるまでステージは終わらない'],
        ['ソルティング', 'ホットキーにランダムな接尾辞を付けて多くのタスクに分散させること。相手側は接尾辞ごとに複製する'],
        ['AQE のスキュー結合', 'spark.sql.adaptive.skewJoin.enabled: Spark がソートマージ結合の大きすぎるパーティションを実行時に分割する'],
        ['部分集約', 'sum や count では Spark がシャッフル前に事前集約するので、スキューが特に効くのは結合と collect 系の集約']
      ],
      pitfalls: [
        '偏ったステージにエグゼキューターを足すこと: ホットなタスク 1 つは速くならない。',
        'ホットなキーが 1 つなのに全キーをソルティングすること: 小さい側を無駄に何倍にもしてしまう。',
        'null や 0、-1、"unknown" のような仮の値だらけの列で結合すること。'
      ],
      uses: [
        'Spark UI のステージ概要で、タスク時間の最大値と中央値を比べる。',
        'ゲスト、テスト、デフォルトの ID をパイプラインで別経路として扱う。',
        'AQE を有効にし、プランにスキュー分割が出ているか確認する。'
      ],
      interview: [
        { q: 'データスキューはどう見分けますか?', a: 'ステージ概要で、少数のタスクだけが中央値よりはるかに長くかかり、はるかに多くのシャッフルデータを読み、その間ほとんどのコアが遊んでいます。' },
        { q: '偏った結合を直す方法を 3 つ挙げてください。', a: 'ホットキーを別に処理する、キーをソルティングする(相手側を複製)、小さい側が収まるならブロードキャストする、または AQE に偏ったパーティションを分割させる。' }
      ]
    },
    'memory-spill': {
      facts: [
        ['spark.executor.memory', 'エグゼキューターごとの JVM ヒープ'],
        ['メモリオーバーヘッド', 'エグゼキューターごとのヒープ外の領域: デフォルトはヒープの 10%、最低 384 MB'],
        ['spark.memory.fraction', '(ヒープ − 300 MB)のうち実行とストレージに使う割合。デフォルトは 0.6'],
        ['スピル', '実行メモリが足りないとき、処理中のデータをローカルディスクに書くこと。正しいが遅い'],
        ['spark.task.maxFailures', 'ジョブが失敗するまでのタスクごとの試行回数。デフォルトは 4']
      ],
      pitfalls: [
        'パーティションを増やさずに、エグゼキューターのメモリを何度も増やすこと。',
        '1 つのエグゼキューターに多くのコアを詰め込み、各タスクのメモリが薄くなること。',
        'Python の UDF や pandas のコードが、オーバーヘッドで足りないヒープ外メモリを使うこと。'
      ],
      uses: [
        'ステージ概要の「Spill (memory)」と「Spill (disk)」を読む。',
        'エグゼキューターのサイズを決める。例えば 4–5 コアと、それに見合うメモリ。',
        'キーごとの collect_list を、もっと小さな集約に書き換える。'
      ],
      interview: [
        { q: 'スピルと OOM の違いは何ですか?', a: 'スピルは処理中のデータをディスクに移し、タスクは遅くなりますが終わります。OOM は、解放もスピルもできないメモリが必要になったときに起き、エグゼキューターが落ちます。' },
        { q: 'あるステージが大量にスピルします。まず何を試しますか?', a: 'パーティション数を増やし(または AQE にサイズを決めさせ)各タスクのデータを減らします。次にスキューを確認し、その後でエグゼキューターあたりのコアを減らすかメモリを増やすことを考えます。' }
      ]
    },
    'streaming-watermarks': {
      facts: [
        ['マイクロバッチ', 'デフォルトのストリーミングエンジン: トリガーごとに、新しく届いた行に小さなバッチジョブを実行する'],
        ['イベント時刻と処理時刻', '何かが起きた時刻と、Spark がそれを受け取った時刻'],
        ['ウォーターマーク', 'これまでに見た最大のイベント時刻から遅延を引いた値。古い状態は捨てられ、それより遅い行は無視されることがある'],
        ['出力モード', 'append(確定した行だけ)、update(変わった行)、complete(毎回結果全体)'],
        ['チェックポイント', 'ソースのオフセットと状態を入れたフォルダー。止まったところからクエリを再開するのに使う']
      ],
      pitfalls: [
        '到着時刻でまとめてしまい、オフラインの端末のクリックが間違ったウィンドウに入ること。',
        'ストリーミング集約にウォーターマークがないこと: 状態がメモリ不足になるまで増え続ける。',
        'チェックポイントのフォルダーを消したり共有したりして、進捗を失ったり混ぜたりすること。'
      ],
      uses: [
        'アプリ、センサー、決済のイベントからのほぼリアルタイムの集計とアラート。',
        'キューからレイクハウスのテーブルへ、イベントを継続的に取り込む。',
        'dropDuplicates とウォーターマークで、時間の範囲内でイベントの重複を取り除く。'
      ],
      interview: [
        { q: 'ウォーターマークは何をしますか?', a: 'データがどれだけ遅れて届いてよいかを Spark に伝えます。ウォーターマークより古いウィンドウは確定し、状態は捨てられ、それ以降に届く行は無視されることがあります。' },
        { q: 'ストリーミングのクエリにチェックポイントが必要なのはなぜですか?', a: '各バッチのソースのオフセットと状態を保存するので、障害や再起動の後も、最初からではなく最後にコミットしたバッチから続けられるからです。' }
      ]
    }
  });
})();
