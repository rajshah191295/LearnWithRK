/* Databases & SQL track — quiz + Try-it for the real-world lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sq-sales-report': {
    quiz: [
      { q: '注文 1（合計 100）には出荷が 2 件あります。<code>JOIN shipments</code> の後、注文 1 は <code>SUM(o.total)</code> にいくら加えますか？', o: ['100', '50', '200', '0'], a: 2,
        why: '結合によって注文の行が出荷ごとに 1 回繰り返されるので、合計額は 2 回加算されます：2 × 100 = 200。' },
      { q: '結果の「粒度」とは何を意味しますか？', o: ['1 行が何を表すか（1 件の注文、1 件の出荷など）', '列がいくつあるか', 'どう並べられているか', 'どのインデックスを使うか'], a: 0,
        why: '合計する前に、1 行が何を意味するかを把握しましょう。結合後は、1 行が 1 件の注文ではなく 1 件の出荷を意味していました。' },
      { q: '水増しされた売上を直すのはどの変更ですか？', o: ['<code>SUM(DISTINCT o.total)</code>', 'JOIN の代わりに LEFT JOIN を使う', '<code>ORDER BY o.region</code> を追加する', 'CTE で注文ごとの出荷数を数え、注文ごとに 1 行で結合する'], a: 3,
        why: '「多」側を事前集計すると、結合は注文ごとに 1 行に戻ります。SUM(DISTINCT) では、合計額が同じ別々の注文がまとめられてしまいます。' },
      { q: '修正後のレポートは 280、台帳も 280 です。これは何のチェックでしたか？', o: ['データベースの単体テスト', '信頼できる合計との照合', 'インデックスのチェック', 'トランザクション'], a: 1,
        why: 'すでに信頼している数字とレポートを比べれば、誰かがレポートをもとに行動する前に、ファンアウトや絞り込みのバグを見つけられます。' }
    ],
    tryit: {
      task: 'テーブル：<code>orders(id, region, total)</code> と <code>payments(id, order_id, amount)</code>。1 件の注文は数回に分けて支払われることがあります。地域ごとに注文の売上と支払額を、二重に数えること<b>なく</b>返すクエリを 1 つ書いてください。',
      hint: 'まず CTE で注文ごとの支払いを合計し、結合が注文ごとに 1 行になるようにします。まだ支払いのない注文のために LEFT JOIN と COALESCE を使います。',
      solution: [
        'WITH paid AS (',
        '  SELECT order_id,',
        '         SUM(amount) AS amt',
        '  FROM payments',
        '  GROUP BY order_id',
        ')',
        'SELECT o.region,',
        '  SUM(o.total) AS revenue,',
        '  SUM(COALESCE(p.amt, 0)) AS paid',
        'FROM orders o',
        'LEFT JOIN paid p ON p.order_id = o.id',
        'GROUP BY o.region;',
        '',
        '-- チェック：ソースの合計と同じ',
        'SELECT SUM(total) FROM orders;'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'sq-slow-query': {
    quiz: [
      { q: '<code>EXPLAIN ANALYZE</code> は、ただの <code>EXPLAIN</code> に何を加えますか？', o: ['足りないインデックスを作成する', 'クエリを実行し、実際の行数と時間を報告する', 'クエリを書き換える', 'テーブルをロックする'], a: 1,
        why: 'EXPLAIN は計画された手順と見積もりを表示します。ANALYZE はさらにクエリを実行し、実際に何が起きたかを表示します。' },
      { q: 'インデックス <code>(customer_id, created_at)</code> があります。<code>DATE(created_at) = \'2026-03-14\'</code> がそれでも 120 行を読むのはなぜですか？', o: ['テーブルが小さすぎるから', 'インデックスがまず日付で並んでいるから', 'インデックスは日付には決して役立たないから', '関数が生の列を隠すので、検索を絞り込めるのは customer_id だけだから'], a: 3,
        why: 'インデックスは生のタイムスタンプを保持しています。列そのままの範囲条件ならシークできますが、DATE(col) は顧客 42 のすべてのエントリについて計算しなければなりません。' },
      { q: '一致する行へ直接シークするのに複合インデックスを使えるのは、どの絞り込みですか？', o: ['<code>customer_id = 42 AND created_at &gt;= \'2026-03-14\' AND created_at &lt; \'2026-03-15\'</code>', '<code>created_at &gt;= \'2026-03-14\'</code> のみ', '<code>LOWER(customer_id) = 42</code>', '<code>customer_id + 0 = 42</code>'], a: 0,
        why: '先頭の列に等価条件、2 番目の列に範囲条件を、どちらも列そのままで書けば、データベースはシークして早めに止まれます。' },
      { q: '<code>idx_cust_time</code> を追加した後、なぜ <code>idx_cust</code> を削除するのですか？', o: ['インデックスが 2 つあると読み取り結果が誤るから', 'データベースはテーブルごとに 1 つのインデックスしか許さないから', '複合インデックスが顧客での検索にすでに使え、インデックスはそれぞれ書き込みを遅くするから', 'idx_cust のほうが新しいから'], a: 2,
        why: '(a, b) のインデックスは、(a) のインデックスができることをすべてできます。余分な 1 つはディスク容量と INSERT の時間を使うだけです。' }
    ],
    tryit: {
      task: 'クエリ <code>SELECT * FROM users WHERE LOWER(email) = \'ana@mail.com\';</code> が 200 万人のユーザーをフルスキャンしています。インデックスを使えるようにする修正を 2 通り示してください。',
      hint: '式そのものにインデックスを張るか、メールアドレスをあらかじめ小文字で保存して列そのままで比較します。',
      solution: [
        '-- 修正 1：式インデックス',
        'CREATE INDEX idx_email_lower',
        '  ON users (LOWER(email));',
        'SELECT * FROM users',
        "WHERE LOWER(email) = 'ana@mail.com';",
        '',
        '-- 修正 2：小文字で保存し、列そのままで比較',
        "UPDATE users SET email = LOWER(email);",
        'CREATE INDEX idx_email ON users (email);',
        'SELECT * FROM users',
        "WHERE email = 'ana@mail.com';",
        '',
        '-- 最後に実行計画で確認する',
        'EXPLAIN ANALYZE SELECT * FROM users',
        "WHERE email = 'ana@mail.com';"
      ].join('\n'),
      lang: 'sql'
    }
  },
  'sq-data-migration': {
    quiz: [
      { q: '停止時間なしで列の名前を変える正しい順序はどれですか？', o: ['古い列を削除、新しい列を追加、バックフィル', '1 回の ALTER で名前変更し、その後デプロイ', 'バックフィル、新しい列を追加、古い列を削除', '新しい列を追加、両方に書き込み、バックフィル、検証、古い列を削除'], a: 3,
        why: 'まず拡張し、両方の列が機能している間にデータを移し、検証し、古い列を使うコードがなくなってから縮小します。' },
      { q: '1 行の更新に 75 µs かかり、アプリは 1 秒でタイムアウトします。合うバッチサイズはどれですか？', o: ['100,000 行（ロック 7.5 秒）', '10,000 行（ロック 0.75 秒）', '1,200,000 行すべてを一度に', 'バッチサイズは関係ない'], a: 1,
        why: '10,000 × 75 µs = 0.75 秒で、1 秒のタイムアウトを下回ります。100,000 行ではロックを 7.5 秒保持してしまいます。' },
      { q: 'バックフィルが <code>AND full_name IS NULL</code> を残しているのはなぜですか？', o: ['すべての行で UPDATE が速くなるから', 'SQL で必須だから', '再実行時に処理済みの行をスキップでき、ジョブを安全に繰り返せるから', 'NOT NULL 制約を追加するから'], a: 2,
        why: 'べき等なジョブなら、クラッシュしてもそのままもう一度実行できます。処理済みの行はそのまま残ります。' },
      { q: '古い <code>name</code> 列を削除しても安全なのはいつですか？', o: ['デプロイ済みのコードがもう読み書きしなくなったとき', '新しい列を追加した直後', 'バックフィルの途中', '二重書き込みのコードをデプロイする前'], a: 0,
        why: '古いアプリサーバーがまだ動いているかもしれません。動いているすべてのバージョンが full_name を使うようになってから列を削除します。' }
    ],
    tryit: {
      task: 'テーブル <code>orders(id, price_cents INT)</code> には 300 万行あります。<code>price_cents / 100.0</code> で埋めた新しい列 <code>price NUMERIC(10,2)</code> が必要です。拡張の手順、バックフィルの 1 バッチ（id で 5,000 行）、検証のクエリを書いてください。',
      hint: '列は NULL 許可で追加します。主キーを範囲でたどり、すでに埋まっている行はスキップします。',
      solution: [
        '-- 拡張',
        'ALTER TABLE orders',
        '  ADD COLUMN price NUMERIC(10,2);',
        '',
        '-- 1 バッチ分。:last += 5000 で繰り返す',
        'UPDATE orders',
        '  SET price = price_cents / 100.0',
        'WHERE id > :last',
        '  AND id <= :last + 5000',
        '  AND price IS NULL;',
        '',
        '-- 検証：0 を返すこと',
        'SELECT COUNT(*) FROM orders',
        'WHERE price IS NULL;'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'sq-deadlock': {
    quiz: [
      { q: 'デッドロックが通常のロック待ちと違うのはどこですか？', o: ['トランザクションが循環して互いを待ち、どれも終われない', '1 つのトランザクションが長く待つ', 'テーブルにインデックスがない', 'クエリが誤ったデータを返す'], a: 0,
        why: '通常のロック待ちは、相手のトランザクションがコミットすれば終わります。循環は決して自然には終わりません。' },
      { q: 'T1 は mug、次に tea をロックし、T2 は tea、次に mug をロックします。デッドロックを防ぐのはどの変更ですか？', o: ['READ UNCOMMITTED を使う', 'qty にインデックスを追加する', '両方を同じ順序（例：sku 順）でロックさせる', 'T2 を BEGIN なしで実行する'], a: 2,
        why: 'ロック順序が全体で 1 つなら、2 つ目のトランザクションはもう一方の行を先に取らずに、1 つ目を待ちます。' },
      { q: 'データベースはデッドロックを見つけると何をしますか？', o: ['永遠に待つ', 'トランザクションを 1 つ（犠牲者）アボートし、その変更をロールバックする', '両方をコミットする', 'サーバーを再起動する'], a: 1,
        why: '犠牲者はエラーを受け取り、その変更はすべて取り消されるので、もう一方のトランザクションは続行できます。' },
      { q: 'アプリが犠牲者をリトライしても安全ですか？', o: ['いいえ、在庫がもう狂っている', '再起動した後だけ', 'いいえ、デッドロックはアプリを落とすべきバグ', 'はい、トランザクション全体を再実行するなら安全。処理はすべてロールバックされている'], a: 3,
        why: '犠牲者の処理は何も保存されていません。BEGIN から、短いバックオフを入れて数回リトライするのが通常の対処です。' }
    ],
    tryit: {
      task: '送金は <code>accounts(id, balance)</code> の間でお金を移します。2 つの送金 1 → 2 と 2 → 1 が同時に実行されます。もう一方と<b>決してデッドロックしない</b>ように、口座 2 から口座 1 へ 30 を送金する処理を書いてください。',
      hint: 'まず 1 つの <code>SELECT … FOR UPDATE</code> で id 順に両方の行をロックし、その後で 2 つの更新を行います。',
      solution: [
        'BEGIN;',
        '-- 両方の行をロック。id の小さいほうから',
        'SELECT id FROM accounts',
        '  WHERE id IN (1, 2)',
        '  ORDER BY id FOR UPDATE;',
        'UPDATE accounts',
        '  SET balance = balance - 30',
        '  WHERE id = 2;',
        'UPDATE accounts',
        '  SET balance = balance + 30',
        '  WHERE id = 1;',
        'COMMIT;',
        '-- デッドロックのエラーなら BEGIN からリトライ'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
