/* Spark & Big Data track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shuffle-stages': {
    quiz: [
      { q: 'シャッフルを起こすのはどれですか?', o: ['filter(status = paid)', 'select(store, amount)', 'groupBy(store).sum(amount)', 'withColumn(tax, amount * 0.1)'], a: 2,
        why: 'groupBy は広い変換です: 同じ店舗の行が 1 つのパーティションで出会う必要があります。filter、select、withColumn は各パーティションだけで処理します。' },
      { q: '読込、フィルター、店舗ごとの集計、書き出しをするジョブがあります。ステージはいくつですか?', o: ['1', '2', '3', '4'], a: 1,
        why: '読込、フィルター、選択はステージ 1 にパイプライン化されます。groupBy のシャッフルがステージ 2 を始め、そこで集計して書き出します。' },
      { q: '4 つの map タスクが 3 つの reduce パーティションにシャッフルします。バケットの取得は何回起きますか?', o: ['12', '7', '3', '4'], a: 0,
        why: '3 つの reduce タスクがそれぞれ 4 つの map タスクから自分のバケットを取ります: 4 × 3 = 12。' },
      { q: 'デフォルトの spark.sql.shuffle.partitions で 30 GB をシャッフルします。各パーティションはおよそどれくらいですか?', o: ['約 15 MB', '約 30 GB', '約 1.5 GB', '約 150 MB'], a: 3,
        why: 'デフォルトは 200 パーティション: 30 × 1,024 MB ÷ 200 ≈ 154 MB で、ちょうどよいタスクのサイズです。' }
    ],
    tryit: {
      task: '<b>シャッフルパーティション数を選ぶ。</b> タスクがおよそ目標サイズになるシャッフルパーティション数(最低 1)を返す <code>parts(shuffle_gb, target_mb=150)</code> を書きましょう。30 GB、1 GB、2,000 GB で試します。',
      hint: 'GB を MB に直し(× 1,024)、目標で割り、<code>math.ceil</code> で切り上げます。1 未満は返さないようにします。',
      solution: [
        'import math',
        'def parts(shuffle_gb, target_mb=150):',
        '    return max(1, math.ceil(shuffle_gb * 1024 / target_mb))',
        '',
        'print(parts(30))     # 205: close to the default 200',
        'print(parts(1))      # 7: far fewer than 200',
        'print(parts(2000))   # 13654: far more than 200'
      ].join('\n'),
      lang: 'python'
    }
  },

  'join-strategies': {
    quiz: [
      { q: 'orders は 400 GB、stores は 2 MB です。Spark はデフォルトでどの結合を選びますか?', o: ['ソートマージ結合で両側をシャッフルする', 'ブロードキャストハッシュ結合: stores を全エグゼキューターにコピーする', '直積(デカルト積)', '拒否する: サイズが違いすぎる'], a: 1,
        why: '2 MB は autoBroadcastJoinThreshold(デフォルト 10 MB)未満なので、Spark は stores をブロードキャストし、400 GB は動きません。' },
      { q: 'エグゼキューターが 4 つのとき、2 MB のテーブルをブロードキャストすると何 MB 送られますか?', o: ['2 MB', '400 GB', '8 MB', '402 MB'], a: 2,
        why: 'エグゼキューターごとに完全なコピー 1 つ: 4 × 2 MB = 8 MB。orders と customers をシャッフルする 460 GB と比べてみましょう。' },
      { q: '60 GB のテーブルに broadcast(customers) を使うのはなぜ悪いのですか?', o: ['ブロードキャストは文字列にしか使えない', 'Spark は大きなテーブルへのヒントを無視する', '結合の結果の行が減る', 'ドライバーと全エグゼキューターが 60 GB 全体をメモリに持つ必要がある'], a: 3,
        why: 'ブロードキャストはドライバーに集められ、各エグゼキューターに丸ごとコピーされます。60 GB は収まらないので、ジョブはメモリ不足になります。' },
      { q: '予定していたソートマージ結合が、フィルター後に片側 9 MB だと分かりました。実行時にブロードキャスト結合へ切り替えられるのは何ですか?', o: ['適応クエリ実行(AQE)', 'cache()', 'spark.sql.shuffle.partitions を増やす', 'テーブルを CSV で書く'], a: 0,
        why: 'AQE は前のステージの後に測った実際のサイズで計画を立て直し、結合をブロードキャストハッシュ結合に変えられます。' }
    ],
    tryit: {
      task: '<b>戦略を選ぶ。</b> 結合の種類とネットワークで送る MB を返す <code>plan(left_mb, right_mb, executors, threshold_mb=10)</code> を書きましょう: 小さい側が上限未満ならブロードキャスト、そうでなければ両側をシャッフルします。',
      hint: 'ブロードキャストのコスト = 小さい側 × エグゼキューター数。シャッフルのコスト = 左 + 右。',
      solution: [
        'def plan(left_mb, right_mb, executors, threshold_mb=10):',
        '    small = min(left_mb, right_mb)',
        '    if small < threshold_mb:',
        '        return "broadcast", small * executors',
        '    return "sort-merge", left_mb + right_mb',
        '',
        'print(plan(400 * 1024, 2, 4))          # (\'broadcast\', 8)',
        'print(plan(400 * 1024, 60 * 1024, 4))  # (\'sort-merge\', 471040)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'file-formats': {
    quiz: [
      { q: '730 GB の Parquet から 20 列中 3 列が必要なクエリです。Spark はおよそどれくらい読みますか?', o: ['730 GB', '109.5 GB', '36.5 GB', '3,650 GB'], a: 1,
        why: '列プルーニングで必要な列だけを読みます: 730 × 3 ÷ 20 = 109.5 GB(列のサイズが同程度と仮定)。' },
      { q: 'テーブルは日付でパーティション分割され、クエリは 365 日のうち 1 日に絞ります。これを何と呼びますか?', o: ['述語プッシュダウン', 'ブロードキャスト', 'パーティションプルーニング', 'キャッシュ'], a: 2,
        why: 'Spark はほかの 364 日のフォルダーを丸ごと飛ばします。述語プッシュダウンは、行グループの統計を使ってファイルの中で行う関連した仕組みです。' },
      { q: 'イベントテーブルの partitionBy に最もよい列はどれですか?', o: ['date', 'customer_id', 'event_id', 'amount'], a: 0,
        why: 'date は値の種類がほどほどで、多くのクエリがそれで絞り込みます。ID の列だと小さなフォルダーが数百万できます。' },
      { q: '200 タスクがそれぞれ 365 の日付フォルダーすべてに書きます。ファイルは最大いくつできますか?', o: ['365', '200', '565', '73,000'], a: 3,
        why: '200 × 365 = 73,000 個の小さなファイル。書き込み前に日付で repartition すれば、日付ごとに約 1 ファイルになります。' }
    ],
    tryit: {
      task: '<b>読む量を見積もる。</b> 日ごとに分割した Parquet テーブル用に <code>scan_gb(total_gb, cols, used, days=1, filtered_days=1)</code> を書きましょう。730 GB、20 列、3 列使用、365 日分のテーブルで 1 日の場合と、7 日の場合を表示します。',
      hint: 'まず total × used ÷ cols を求め、それに filtered_days ÷ days を掛けます。',
      solution: [
        'def scan_gb(total_gb, cols, used, days=1, filtered_days=1):',
        '    return total_gb * used / cols * filtered_days / days',
        '',
        'print(round(scan_gb(730, 20, 3, 365, 1), 2))   # 0.3',
        'print(round(scan_gb(730, 20, 3, 365, 7), 2))   # 2.1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
