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
      K.i(P + 'hl', 20, 8, 'Hoshi Mart · 顧客テーブル · <b>例の数字</b>', { cls: 'label' }) +
      K.i(P + 'fb', 14, 32, '<div class="tspark-bh">s3://hoshi/customers/ · ファイル</div>', { w: 400, h: 252, cls: 'tspark-box gray' }) +
      base.map(function (id, i) { return K.i(id, fx(i), fy(i), 'part-' + i, { w: 88, h: 30, cls: 'tspark-blk blue' }); }).join('') +
      NEW.map(function (n) { return K.i(P + n[0], fx(n[2]), n[3], n[1], { w: 88, h: 30, cls: 'tspark-blk green' }); }).join('') +
      K.i(P + 'c0', 26, 186, 'big-0 · 1,000 万行', { w: 184, h: 30, cls: 'tspark-blk green' }) +
      K.i(P + 'c1', 218, 186, 'big-1 · 1,000 万行', { w: 184, h: 30, cls: 'tspark-blk green' }) +
      K.i(P + 'rej', 26, 238, 'append: amount = "abc" · 拒否', { cls: 'chip red' }) +
      K.i(P + 'lb', 430, 32, '<div class="tspark-bh">トランザクションログ · バージョン</div>', { w: 350, h: 252, cls: 'tspark-box gray' }) +
      ['v0 · WRITE · 8 ファイル · 2,000 万行', 'v1 · MERGE · −2 ファイル、+3 ファイル', 'v2 · APPEND · 悪いバッチ', 'v3 · v1 に RESTORE', 'v4 · OPTIMIZE · 9 ファイル → 2']
        .map(function (t, v) { return K.i(P + 'v' + v, 442, 62 + v * 42, t, { w: 326, h: 34, cls: 'tspark-pl gray' }); }).join('') +
      K.note(P + 'n', 14, 298, 766) +
      K.moral(P + 'moral', 404, 'トランザクションログでファイルがデータベースのように振る舞う: 原子的なコミット、履歴、安全な変更');
    var NOTES = [
      ['red', '読み手は <b>古いものと新しいものが半々</b> のファイルを見たので、朝のレポートから顧客が消えました。普通のフォルダーにはトランザクションがありません。'],
      ['blue', '読み手はログの <b>コミット済み</b> バージョンだけをたどるので、書きかけを見ることはありません。書き手は全部か無かでコミットします。'],
      ['green', '2,000 万行すべてではなく <b>8 ファイル中 2 ファイル</b>(25%)を書き直します。古い 2 ファイルは当面ストレージに残ります。'],
      ['purple', '<code>VERSION AS OF 0</code> は今でも part-2 と part-5 を見つけられます。バージョン 0 がそれらを記録しているからです。監査や「何が変わった?」の調査に便利です。'],
      ['amber', '復元は v1 のファイルを指す <b>新しい</b> バージョンを書きます。履歴は完全に残り、v2 もログで見えたままです。'],
      ['green', '頻繁な追記でできた小さなファイルは、すべての読み込みを遅くします。コンパクションは <b>9 ファイルを 2 ファイルに</b> 書き直し、読み手には同じ行が返ります。'],
      ['gray', 'VACUUM は、<b>保持期間</b> 内のどのバージョンにも不要なファイルを消します。その後は、それらの古いバージョンへのタイムトラベルはできません。'],
      ['red', 'テーブルには <b>スキーマ</b> があります。数値の列に文字列を入れる書き込みは、型を黙って混ぜずに失敗します。'],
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
      level: 'pro', id: 'lakehouse-tables', title: 'レイクハウスのテーブル: MERGE、タイムトラベル、コンパクション', pillar: 'レイクハウス', file: 'customers.sql', lang: 'sql',
      tag: '<b>Delta Lake</b> や <b>Apache Iceberg</b> のようなテーブル形式は、Parquet ファイルに <b>トランザクションログ</b> を加えます: 安全な更新、クエリできる履歴、整理されたファイル。',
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
        [[0, 1, 2], 'Hoshi Mart は 2,000 万人の顧客を <b>普通の Parquet ファイル</b> で持っています。ダッシュボードが読んでいる最中に、夜間ジョブがそれを上書きしました。'],
        [[3, 4], '<b>テーブル形式</b>(Delta Lake、Apache Iceberg、Apache Hudi)は、ファイルの横に <b>トランザクションログ</b> を置きます。コミットのたびに新しいバージョンができます。'],
        [[5, 6, 7, 8], '<b>MERGE</b> は 50,000 件の変更を適用します: 更新 48,000 件と新規顧客 2,000 件。一致した行を持つファイルだけが書き直されます。'],
        [[9], '<b>タイムトラベル</b>: 古いファイルはしばらく残るので、以前のバージョンのテーブルをそのままクエリできます。'],
        [[10, 11], '悪いバッチが v2 として入りました。v1 への <b>RESTORE</b> なら、週末を使った作り直しではなく数分で直せます。'],
        [[12], '<b>コンパクション</b>(Delta Lake では OPTIMIZE)は小さなファイルを大きなファイルにまとめます。データは変わらず、読み込みが速くなります。'],
        [[13], '古いファイルはたまり、お金がかかります。<b>VACUUM</b> は最近のどのバージョンにも不要なファイルを消します。'],
        [[14], '<b>スキーマの強制</b>: 1 つの悪い書き手が、間違った列の型でテーブルを壊すことはできません。'],
        [[5, 11], '原子的なコミット、MERGE、履歴、メンテナンス: これがデータレイクをレイクハウスに変えます。']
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
    var LBL = ['ステージ 1 · 入力の読込', 'ステージ 2 · クーポンの結合', 'ステージ 3 · 集計', 'ステージ 4 · 書き出し'];
    var bars = range(4).map(function (i) { return P + 'b' + i; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Hoshi Mart · 夜間売上ジョブ · <b>例のインシデント</b>', { cls: 'label' }) +
      K.i(P + 'card', 20, 36, '<div class="hd">夜間売上ジョブ · JST</div>' + field('開始', '02:30') + field('SLA', '06:00') +
        field('終了', '–', P + 'fin') + field('所要時間', '–', P + 'dur'), { w: 300, cls: 'card gray' }) +
      K.note(P + 'n', 340, 36, 440) +
      bars.map(function (id, i) { return K.bar(id, 20, 220 + i * 30, 760, LBL[i], 200, 'gray'); }).join('') +
      K.bar(P + 'tot', 20, 344, 760, '合計', 200, 'gray') +
      K.i(P + 'ev', 20, 376, '<span id="' + P + 'evt"></span>', { cls: 'chip amber' }) +
      K.moral(P + 'moral', 404, 'まず伝え、遅いステージを見つけ、原因を直し、それからアラームを付ける');
    var NOTES = [
      ['red', '通常このジョブは <b>45 分</b> です。昨夜は 3 時間 40 分かかりました。前日に新年のキャンペーンが始まっています。'],
      ['blue', '状況報告:「売上ダッシュボードが遅れています。昨日の数字は引き続き正しいです。次の報告は 07:00 です。」'],
      ['amber', 'ステージ 1 と 2 で <b>220 分のうち 190 分</b> です。まずそこを見て、残りは後回しにします。'],
      ['amber', 'ストリーミングジョブが数秒ごとに同じフォルダーへファイルを書いています。誰もコンパクションしていませんでした。'],
      ['red', '1 つのタスクが NEWYEAR26 の注文をすべて受け持ちました。ほかの 199 タスクは 1 分で終わって待っていました。'],
      ['green', 'クーポンテーブルはたった 3 MB なので、ブロードキャスト結合なら注文はその場にとどまります: シャッフルもホットなタスクもありません。'],
      ['green', '<b>45 分</b> に戻りました。終了は <b>03:15</b>、06:00 の SLA よりずっと前です。'],
      ['blue', '実行が <b>90 分</b> を超えたらアラート · 大きな結合の前に上位キーを確認 · ストリーミングのフォルダーを毎日コンパクション · 非難しないポストモーテムを書く。'],
      null];
    var EV = [null, null, null, '180,000 ファイル × 40 KB = 7.2 GB', '最大タスク 125 分 · 中央値 1 分 · 35% が 1 つのクーポン', '入力をコンパクション · coupons をブロードキャスト', '書き出し: 4,000 ファイル → 40', null, null];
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
        setBar(a, id, cur[i] / TB, cur[i] + ' 分', fixed ? 'green' : hot ? 'red' : 'gray');
      });
      var tot = sum(cur), done = k >= 6;
      setBar(a, P + 'tot', tot / TB, tot + ' 分', tot > LIMIT ? 'red' : 'green');
      a.text(P + 'fin', done ? hm(START + TA) : k >= 2 ? hm(START + TB) + ' (遅延)' : 'まだ実行中');
      a.text(P + 'dur', done ? TA + ' 分' : k >= 2 ? TB + ' 分' : '–');
      tone(a, P + 'card', done ? 'green' : 'red');
      if (EV[k]) { a.text(P + 'evt', EV[k]); tone(a, P + 'ev', k >= 5 ? 'green' : 'amber'); }
      if (NOTES[k]) say(a, P + 'n', NOTES[k][0], NOTES[k][1]);
      if (k === 3) a.flash(bars[0]);
      if (k === 4) a.flash(bars[1]);
      if (k === 6) a.flash(P + 'tot');
    };
    S.push({
      level: 'pro', id: 'slow-job-incident', title: 'インシデント: 遅くなった夜間ジョブ', pillar: 'オペレーション', file: 'incident_notes.py',
      tag: '実際に近いインシデント: 夜間ジョブが期限に間に合いません。<b>伝える</b>、<b>Spark UI</b> を読む、<b>根本原因</b> を直す、そして気づかれずに再発しないようにします。',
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
        [[0, 1, 2], '06:10 JST: Hoshi Mart の店長たちが開いた <b>売上ダッシュボードが空</b> です。06:00 までに終わるはずの夜間ジョブがまだ動いています。'],
        [[3], 'まず <b>伝える</b>: 何が遅れているか、何はまだ安全に使えるか、次の報告はいつかを伝えます。それから調査します。'],
        [[4], '<b>Spark UI</b> を開き、ステージを所要時間で並べ替えます。実際にどこで時間がかかっているかを見つけます。'],
        [[5, 6], 'ステージ 1 は <b>180,000 タスク</b> を実行します: 入力は小さなファイルだらけです。時間の大半はデータを読むことではなく、ファイルを開くことに使われています。'],
        [[7, 8], 'ステージ 2 には <b>スキュー</b> があります: 注文の 35% が 1 つのクーポンコード NEWYEAR26 を使い、1 つのタスクが結合の 3 分の 1 を担います。'],
        [[9, 10], '原因を直します: 入力をコンパクションし、小さなクーポンテーブルを <b>ブロードキャスト</b> します。ステージ 1 と 2 は 12 分と 18 分に下がります。'],
        [[11, 12], '小さな対策: AQE が小さなシャッフルパーティションをまとめ、書き出しは 4,000 ファイルではなく 40 ファイルになります。'],
        [[13], '次を防ぎ、学んだことを、人を責めずに共有します。'],
        [[3, 13], '人に伝え、ステージを測り、根本原因を直し、アラームを付ける: 多くのデータのインシデントでこの順番が使えます。']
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
    var LBL = ['A · 常時稼働、20 ノード', 'B · ジョブクラスター、1 日 3 時間', 'C · 適正サイズ、14 ノード', 'D · スポットのエグゼキューター'];
    var bars = range(4).map(function (i) { return P + 'b' + i; });
    var html = svg() +
      K.i(P + 'hl', 20, 8, 'Sakura Logistics · Spark のコストレビュー · <b>例の価格</b>', { cls: 'label' }) +
      K.i(P + 'card', 20, 36, '<div class="hd">現在のクラスター</div>' + field('ノード', '20 × ¥120 / h') + field('月の稼働時間', '720') +
        field('稼働時間', '–', P + 'bz') + field('利用率', '–', P + 'ut'), { w: 300, cls: 'card gray' }) +
      K.note(P + 'n', 340, 36, 440) +
      bars.map(function (id, i) { return K.bar(id, 20, 220 + i * 30, 760, LBL[i], 220, ['red', 'amber', 'blue', 'green'][i]); }).join('') +
      K.i(P + 'risk', 20, 344, 'スポットノードは回収されることがある → SLA に余裕を持つ', { cls: 'chip amber' }) +
      K.i(P + 'adhoc', 20, 374, '分析者: 小さな自動スケールのクラスター · 30 分アイドルで停止', { cls: 'chip blue' }) +
      K.moral(P + 'moral', 404, '測る、アイドル時間を止める、適正サイズにする、それから安い容量を買う');
    var NOTES = [
      ['gray', 'クラスターは <b>昼も夜も</b> 動いています。夜間ジョブが使うのは約 3 時間で、残りは遊んでいます。'],
      ['red', '稼働 90 時間 ÷ 720 時間 = <b>12.5%</b>。支払った時間の 8 時間のうち 7 時間は何もしていません。'],
      ['amber', '同じハードウェア、同じ実行時間で <b>−87.5%</b>。起動に数分かかるので、ジョブを少し早めに始めます。'],
      ['blue', 'まず確認: Spark UI の CPU、メモリ、スピル。それから切り替える前に、実データで小さいサイズを <b>テスト</b> します。'],
      ['green', 'スポットのエグゼキューター 13 台 × ¥48 + オンデマンドのドライバー 1 台 × ¥120 = 1 時間 ¥744 × 3.5 時間 × 30 日。'],
      ['amber', 'エグゼキューターを失うと <b>シャッフルファイル</b> も失うので、Spark はそれを再計算します。オンデマンドのノードを混ぜ、代替手段を用意しておきます。'],
      ['blue', '昼間の分析者が、大きなクラスターを動かし続ける理由でした。<b>自動停止</b> 付きの専用の小さなクラスターで、その理由がなくなります。'],
      ['purple', '段階 1: ジョブクラスター。段階 2: 2 週間のテスト後に適正サイズ化。段階 3: スポット。各段階に確認と <b>ロールバック</b> を用意します。選択肢とリスクを書いた提案書は、クライアントの社内承認(稟議)の助けになります。'],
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
      level: 'pro', id: 'cluster-cost', title: 'クライアント事例: Spark の請求額を下げる', pillar: 'コスト', file: 'cost_review.py',
      tag: 'クライアントは <b>1 日の大半が遊んでいる</b> クラスターにお金を払っています。使用量を測り、アイドル時間を止め、<b>適正サイズ</b> にし、<b>安い容量</b> を使います。各ステップで確認しながら進めます。',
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
        [[0, 1, 2, 3], 'クライアントの依頼: Sakura Logistics は Spark クラスターに <b>月 ¥1,728,000</b> を払っており、06:00 の期限を守りつつ削減したいと考えています。'],
        [[4, 5], '<b>まず測る。</b> 20 ノードのクラスターは月 720 時間稼働していますが、使われているのは 90 時間だけです。'],
        [[6], '<b>ジョブクラスター</b>: 夜間ジョブのためにクラスターを起動し、終わったら停止します。20 ノード × 1 日 3 時間 = <b>¥216,000</b>。'],
        [[7, 8], '<b>適正サイズ</b>: CPU は低く、スピルもありません。14 ノードでのテストは 3.5 時間で、06:00 よりずっと前に終わります: <b>¥176,400</b>。'],
        [[9, 10], 'エグゼキューターには <b>スポットの容量</b>(この例では 60% 安い)、ドライバーはオンデマンド: 月 <b>¥78,120</b>。'],
        [[11], 'スポットノードは短い予告で回収されることがあります。起きないことを願うのではなく、起きる前提で計画します。'],
        [[12], 'アドホックな利用者には、夜間のバッチジョブとは別の答えが必要です。'],
        [[13, 14], '<b>段階的に</b> 提案し、クライアントが変更を 1 つずつ承認、テスト、ロールバックできるようにします。'],
        [[3, 10], 'この例では、安全に測りながら進めて、月 ¥173 万から約 ¥78,000 へ。']
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lakehouse-tables': {
      facts: [
        ['テーブル形式', 'Parquet ファイルの上に載るトランザクションログとメタデータ: Delta Lake、Apache Iceberg、Apache Hudi'],
        ['ACID なコミット', '書き込みは全部一度に見えるか、まったく見えないかのどちらか。読み手は 1 つの一貫したバージョンを見る'],
        ['MERGE INTO', 'アップサート: 一致した行を更新し、新しい行を挿入し、必要なら削除も 1 回のコミットで行う'],
        ['タイムトラベル', 'ファイルが消されていない限り、以前のバージョンや時点をクエリする'],
        ['コンパクション / VACUUM', '小さなファイルを大きなファイルに書き直す。保持期間内のどのバージョンにも不要なファイルを消す']
      ],
      pitfalls: [
        'ほかの人が読んでいる間に、テーブルのフォルダーをその場で上書きすること。',
        'とても短い保持期間で VACUUM を実行し、タイムトラベルや遅い読み手を壊すこと。',
        'ソースのバッチにキーの重複があるまま MERGE し、一致があいまいになって失敗すること。'
      ],
      uses: [
        '業務データベースの日次の変更データ(CDC)を分析テーブルに適用する。',
        'インシデント中に、悪いロードを数分でロールバックする。',
        '監査のために、先月のレポートを正確に再現する。'
      ],
      interview: [
        { q: 'テーブル形式は普通の Parquet ファイルに何を加えますか?', a: 'バージョン付きのトランザクションログです: 原子的なコミット、一貫した読み込み、MERGE/UPDATE/DELETE、スキーマの強制、タイムトラベル。' },
        { q: 'レイクハウスのテーブルにコンパクションが必要なのはなぜですか?', a: '頻繁な小さな書き込みは小さなファイルを大量に作り、一覧と読み込みを遅くします。コンパクションはデータを変えずに、それらを少数の大きなファイルに書き直します。' }
      ]
    },
    'slow-job-incident': {
      facts: [
        ['SLA', '出力を用意しておくべき時刻。業務側と合意したもの'],
        ['Spark UI のステージタブ', 'ステージごとの所要時間と、タスクの概要(最小、中央値、最大)、入力・シャッフル・スピルのサイズ'],
        ['小さなファイル', '小さな入力ファイルが多いと、小さなタスクが大量にでき、ファイル一覧も遅くなる'],
        ['スキューの兆候', '1 つのステージで、タスク時間の最大値が中央値よりはるかに大きい'],
        ['非難しないポストモーテム', '何が起き、なぜ起き、何を変えるかのまとめ。人ではなく仕組みに焦点を当てる']
      ],
      pitfalls: [
        '待っている人に伝えずに、黙ってジョブを再実行すること。',
        'どのステージが遅いか見つける前にノードを足すこと。',
        '今夜は症状を直すだけで、アラートもチェックも追加しないこと。'
      ],
      uses: [
        '朝が期限のバッチパイプライン向けの夜間当番のランブック。',
        'スケジューラーでの所要時間アラートとデータ品質チェック。',
        '最も遅いジョブと最も高いジョブの月次レビュー。'
      ],
      interview: [
        { q: '夜間の Spark ジョブが急に 4 倍遅くなりました。何から始めますか?', a: '関係者に伝え、Spark UI で通常の実行とステージの所要時間を比べ、伸びたステージを見つけ、そのタスク概要でスキュー、スピル、ファイル数、入力サイズの変化を確認します。' },
        { q: 'よいポストモーテムには何が入りますか?', a: 'タイムライン、影響、根本原因、うまくいったこと、そしてアラートやチェックのような担当者と期限付きのアクション。個人を責めずに書きます。' }
      ]
    },
    'cluster-cost': {
      facts: [
        ['使用率', '稼働時間 ÷ 支払った時間。コストレビューで最初に測る数字'],
        ['ジョブクラスター', '1 回のジョブ実行のために作り、終わったら停止するクラスター'],
        ['適正化', '実際の実行で測って、ノードの数とサイズを作業に合わせること'],
        ['スポット / プリエンプティブル容量', 'クラウドの余剰容量を割引で売るもの。提供側が短い予告で回収できる'],
        ['自動停止', 'アイドル状態の対話用クラスターを、決めた分数の後に止めること']
      ],
      pitfalls: [
        'ドライバーをスポット容量に置くこと: 失うとジョブ全体が失敗する。',
        '月末のような忙しい時期ではなく、静かな 1 晩だけを見て適正サイズを決めること。',
        'SLA を考えずにコストを削り、期限に間に合わなくなること。'
      ],
      uses: [
        'データ基盤の支出の四半期ごとの FinOps レビュー。',
        'バッチ、ストリーミング、アドホックの処理を別々のクラスターに分ける。',
        '選択肢、節約額、リスク、変更ごとのロールバックを書いたクライアントへの提案。'
      ],
      interview: [
        { q: 'Spark クラスターの請求額をどう下げますか?', a: '利用率を測り、バッチ処理をジョブクラスターに移し、実際の実行で適正サイズにし、代替手段付きでエグゼキューターにスポット容量を使い、アドホックな利用者には自動停止するクラスターを渡します。' },
        { q: 'スポットのエグゼキューターのリスクは何ですか?', a: 'ジョブの途中でノードが回収され、タスクとシャッフルファイルが失われるので、ステージが再計算されて実行時間が延びます。ドライバーはオンデマンドに置き、容量を混ぜ、SLA までの時間に余裕を持たせます。' }
      ]
    }
  });
})();
