/* Database Internals track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'slow-query-incident': {
    quiz: [
      { q: '正午に決済の p95 が 2,400 ms に跳ね上がりました。最初の一手として良いのはどれですか？', o: ['データベースサーバーを再起動する', 'サーバーにメモリを追加する', 'トレースとクエリ統計を確認し、どこで時間がかかっているかを見る', '今週のデプロイをすべてロールバックする'], a: 2,
        why: 'まず測りましょう。再起動すると証拠が消え、問題はたいてい再発します。' },
      { q: 'EXPLAIN ANALYZE で、Seq Scan が 8,000,000 行を読んで 2 行を返しています。これは何を示していますか？', o: ['テーブルにもっと行が必要', '役に立つインデックスがない、または使われていない', 'ネットワークが遅い', 'クエリキャッシュが満杯'], a: 1,
        why: '大きなテーブルを全件スキャンしてごくわずかな結果しか返さないのは、インデックス不足の典型的なサインです。' },
      { q: '営業時間中に CREATE INDEX CONCURRENTLY でインデックスを作り直すのはなぜですか？', o: ['インデックスを作る唯一の方法だから', '通常の CREATE INDEX より速く作れるから', 'ANALYZE も実行するから', '書き込みをブロックしないので、決済が動き続けるから'], a: 3,
        why: '通常の CREATE INDEX は、作成の間ずっとそのテーブルへの書き込みをブロックします。CONCURRENTLY は作成が遅くなる代わりにそれを避けます。' },
      { q: 'p95 が 2,400 ms から 35 ms になりました。およそ何倍速くなりましたか？', o: ['約 69 倍', '約 7 倍', '約 240 倍', '約 2 倍'], a: 0,
        why: '2,400 ÷ 35 ≈ 68.6.' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 障害報告書のための<b>再発防止策</b>を 3 つ、短く書いてください。それぞれに担当の役割と、完了を確かめる方法を付けます。',
      hint: '原因となった変更、もっと早く気づけたはずのアラート、セールの前に見つけられたはずのテストを考えましょう。',
      solution: [
        '# 再発防止策',
        '1. CI チェック: 代わりのインデックスを作らずに',
        '   インデックスを削除するマイグレーションを失敗させる。',
        '   担当: プラットフォームチーム。完了条件: すべての PR でチェックが動く。',
        '2. アラート: 上位 10 クエリのうち、100 万行を超える',
        '   テーブルへの Seq Scan。担当: SRE。完了条件: アラートをテスト済み。',
        '3. セール日の前には毎回、決済の負荷テストを行う。',
        '   担当: QA リーダー。完了条件: レポートをセール計画に添付。'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'vacuum-bloat': {
    quiz: [
      { q: 'autovacuum は数分ごとに動いていますが、不要な行を 0 件しか取り除いていません。最も可能性の高い原因はどれですか？', o: ['テーブルに主キーがないこと', '古い開いたままのトランザクションが xmin の境界を止めている', 'ディスクが速すぎる', 'autovacuum は夜にしか動かない'], a: 1,
        why: '開いているスナップショットがまだ必要とするかもしれないバージョンは、VACUUM で取り除けません。' },
      { q: 'トランザクションを開いたまま何もしていないセッションを見つけるクエリはどれですか？', o: ['SELECT * FROM pg_stat_statements', 'VACUUM VERBOSE job_queue', 'EXPLAIN ANALYZE', 'SELECT pid, xact_start FROM pg_stat_activity WHERE state = \'idle in transaction\''], a: 3,
        why: 'pg_stat_activity は、すべてのセッションとその状態、トランザクションの開始時刻を表示します。' },
      { q: '修正後、通常の VACUUM を実行しました。それでもファイルが 921 MB のままなのはなぜですか？', o: ['VACUUM が失敗したから', '生きている行が増えたから', 'VACUUM はテーブル内の領域を再利用可能にするが、ファイルは縮めないから', 'ディスクがサイズを誤って報告しているから'], a: 2,
        why: 'ファイルを縮めるには、VACUUM FULL（排他ロック）か pg_repack（オンライン）でテーブルを書き直します。' },
      { q: 'これが再び起きるのを防ぐ設定はどれですか？', o: ['idle_in_transaction_session_timeout', 'random_page_cost', 'shared_buffers', 'deadlock_timeout'], a: 0,
        why: 'トランザクションの中でアイドルのまま上限（例: 10 分）を超えたセッションを終了させます。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 開いたままのトランザクションのうち古い順に 5 件を、経過時間、状態、アプリケーション名とともに一覧にする監視クエリを書いてください。1 時間を超えたものがあればアラートを出せるようにします。',
      hint: 'pg_stat_activity を使います。now() − xact_start で経過時間が出ます。xact_start が null の行は除きます。',
      solution: [
        'SELECT pid, application_name, state,',
        '       now() - xact_start AS xact_age',
        'FROM pg_stat_activity',
        'WHERE xact_start IS NOT NULL',
        'ORDER BY xact_start',
        'LIMIT 5;',
        '-- alert when the top xact_age > interval \'1 hour\''
      ].join('\n'),
      lang: 'sql'
    }
  },
  'dr-drill': {
    quiz: [
      { q: '訓練では、東京 → 大阪の遅延は最大 4.0 秒で、RPO の目標は 60 秒でした。ここから何がわかりますか？', o: ['RTO の目標を満たしている', 'フェイルオーバーは不可能', '計画外のリージョン切り替えでも失うデータは最大約 4 秒分で、目標の範囲内', 'レプリカは同期にすべき'], a: 2,
        why: '非同期レプリカでは、障害の瞬間の遅延がそのまま失われるデータ、つまり実際の RPO です。' },
      { q: '書き込みは 10:02 に止まり、スモークテストは 10:38 に合格しました。測定された RTO はいくつですか？', o: ['38 分', '36 分', '2 分', '60 分'], a: 1,
        why: '10:38 − 10:02 = 36 分。サービスが止まってから、復旧を確認するまでを測ります。' },
      { q: '大阪のレプリカが同期ではなく非同期なのはなぜですか？', o: ['遠くの同期レプリカは、コミットのたびに長い往復時間を加えてしまうから', '非同期レプリカは決して遅れないから', 'リージョン間の同期レプリケーションは許されていないから', '非同期レプリカは書き込みを受け付けられるから'], a: 0,
        why: '同期レプリカは近く（別のゾーン）に置きます。遠いレプリカは非同期にし、小さく測定済みの遅延を受け入れます。' },
      { q: '東京のホスト名がハードコードされていたため、バッチジョブが失敗しました。訓練ではこれをどう扱うべきですか？', o: ['無視する。データベースは動いた', '訓練を中止する', 'バッチチームを責める', '担当者と修正内容付きの指摘事項として記録し、次の訓練で確認する'], a: 3,
        why: 'このような穴を見つけることこそ訓練の主な価値です。指摘事項はそれぞれ担当者付きのアクションになります。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> ピーク日の遅延サンプル（秒）<code>[0.5, 0.7, 12.0, 0.9, 61.5, 1.1]</code> と RPO 60 秒が与えられたとき、最大遅延、RPO を守れているか、目標を破ったサンプルが何件かを報告するコードを書いてください。',
      hint: '最大値には max() を使い、目標を超えたサンプルを数えます。',
      solution: [
        'RPO_S = 60',
        'lag_s = [0.5, 0.7, 12.0, 0.9, 61.5, 1.1]',
        'worst = max(lag_s)',
        'breaks = sum(1 for x in lag_s if x > RPO_S)',
        'print(worst, worst <= RPO_S, breaks)   # 61.5 False 1',
        '# one peak sample broke the RPO: investigate before promising it'
      ].join('\n'),
      lang: 'python'
    }
  }
});
