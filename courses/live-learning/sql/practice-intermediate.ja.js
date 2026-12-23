/* Databases & SQL track — "Check yourself" quizzes and "Try it" tasks for the Intermediate (mid) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'subqueries-ctes': {
    quiz: [
      { q: '<code>WHERE amount &gt; (SELECT AVG(amount) FROM orders)</code> で、最初に実行されるのはどれですか？',
        o: ['外側の SELECT', '括弧内の内側のクエリ', '両方同時に、1 行ずつ', '各行に対する WHERE'], a: 1,
        why: 'このサブクエリは外側の行に依存しないので、その 1 つの値（レッスンでは 50）が先に計算され、定数として使われます。' },
      { q: '注文は 40、90、70、20、30 です。返される金額はどれですか？',
        o: ['40 と 90', '90、70、40', '90 と 70', '90 だけ'], a: 2,
        why: '平均は 250 / 5 = 50 です。50 より大きいのは 90 と 70 だけです。' },
      { q: '<code>&gt;</code> と一緒に使うサブクエリが 2 行を返すとどうなりますか？',
        o: ['クエリが失敗する：比較にはちょうど 1 つの値が必要', '最初の行が使われる', '最大の値が使われる', '両方と比較され、どちらかが一致すればよい'], a: 0,
        why: 'スカラーサブクエリは 1 行 1 列を返す必要があります。複数の値には <code>IN</code>、<code>ANY</code>、<code>EXISTS</code> を使います。' },
      { q: 'CTE <code>totals</code> はいつまで存在しますか？',
        o: ['データベースが再起動するまで', 'セッションが終わるまで', '誰かが削除するまで', 'それを定義した 1 つの文が実行されている間だけ'], a: 3,
        why: 'CTE は 1 つの文の中の名前付きステップです。複数のクエリで再利用したいなら、ビューを作成しましょう。' }
    ],
    tryit: {
      task: '<code>orders(id, cust, amount)</code> を使い、各顧客の合計と、全売上に占める<b>割合</b>（パーセント）を返すクエリを CTE で書いてください。レッスンのデータでは Ana が 44、Ben が 48 になるはずです。',
      hint: '顧客ごとの合計を求める CTE と、総合計を求める 2 つ目の CTE（またはスカラーサブクエリ）を作ります。割り算をして 100 を掛けます。',
      solution: [
        'WITH totals AS (',
        '  SELECT cust, SUM(amount) AS total',
        '  FROM orders',
        '  GROUP BY cust',
        '),',
        'grand AS (',
        '  SELECT SUM(total) AS g FROM totals',
        ')',
        'SELECT t.cust, t.total,',
        '  100 * t.total / g.g AS pct',
        'FROM totals t',
        'CROSS JOIN grand g;',
        '-- Ana 110 44, Ben 120 48, Cai 20 8'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'null-handling': {
    quiz: [
      { q: '<code>SELECT name FROM staff WHERE bonus = NULL</code> は何を返しますか？',
        o: ['Ben と Dev', '4 行すべて', 'エラーになる', '0 行'], a: 3,
        why: '<code>bonus = NULL</code> は、bonus が NULL の行も含め、すべての行で UNKNOWN になります。<code>IS NULL</code> を使いましょう。' },
      { q: 'ボーナスは 100、NULL、50、NULL です。<code>AVG(bonus)</code> はいくつですか？',
        o: ['37.5', '75', '50', 'NULL'], a: 1,
        why: '集計関数は NULL をスキップします：150 / 2 = 75。NULL を 0 として扱うなら <code>AVG(COALESCE(bonus, 0))</code> = 37.5 と書きます。' },
      { q: '<code>NULL + 10</code> はいくつですか？',
        o: ['NULL', '10', '0', 'エラーになる'], a: 0,
        why: '不明な値を含む計算は不明な値になります。<code>COALESCE(bonus, 0) + 10</code> なら 10 になります。' },
      { q: '同じデータで、<code>COUNT(*)</code> と <code>COUNT(bonus)</code> はそれぞれいくつですか？',
        o: ['2 と 4', '4 と 4', '4 と 2', '2 と 2'], a: 2,
        why: '<code>COUNT(*)</code> は行を数え（4）、<code>COUNT(bonus)</code> は NULL でない値を数えます（2）。' }
    ],
    tryit: {
      task: '<code>contacts(name, phone, email)</code> テーブルには欠けた値があります。各名前と <code>reach</code> 列を返してください。reach は、電話番号が分かればそれ、なければメール、それもなければ文字列 <code>\'no contact\'</code> です。次に、電話番号のない連絡先の数を数えてください。',
      hint: '<code>COALESCE</code> は引数をいくつでも取り、NULL でない最初の値を返します。欠けた値は <code>WHERE phone IS NULL</code>（または <code>COUNT(*) - COUNT(phone)</code>）で数えます。',
      solution: [
        'SELECT name,',
        "  COALESCE(phone, email, 'no contact')",
        '    AS reach',
        'FROM contacts;',
        '',
        'SELECT COUNT(*) AS no_phone',
        'FROM contacts',
        'WHERE phone IS NULL;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'views': {
    quiz: [
      { q: '<code>CREATE VIEW eng_staff AS …</code> は何行を保存しますか？',
        o: ['クエリが返すだけの行数', '0 行：クエリだけを保存する', 'サマリー行 1 行', 'employees の完全なコピー'], a: 1,
        why: 'ビューは保存されたクエリです。読むたびに元のテーブルに対して実行されます。' },
      { q: 'ビューの作成後に Dev が挿入されます。<code>SELECT * FROM eng_staff</code> に Dev は表示されますか？',
        o: ['はい。ビューはクエリを再実行するから', 'いいえ。ビューがリフレッシュされるまでは', 'ビューを COMMIT した後だけ', 'いいえ。ビューは作成時にあった行だけを表示する'], a: 0,
        why: '普通のビューは常に最新です。毎回、現在のテーブルを読みます。' },
      { q: '挿入の直後、<code>eng_mv</code>（マテリアライズドビュー）は何を返しますか？',
        o: ['3 行', 'エラーになる', '再構築するまで何も返さない', '2 行：保存されたコピーが古い'], a: 3,
        why: 'マテリアライズドビューは結果を保存します。変わるのは <code>REFRESH MATERIALIZED VIEW</code> を実行したときだけです。' },
      { q: 'なぜ <code>employees</code> ではなく <code>eng_staff</code> へのアクセス権をアナリストに与えるのですか？',
        o: ['ビューは常に速いから', 'ビューはディスクを節約するから', 'ビューには salary 列が含まれないから', 'テーブルは共有できないから'], a: 2,
        why: 'ビューは選んだ列と行だけを公開できるので、非公開のデータを見せずに権限を与えられます。' }
    ],
    tryit: {
      task: '<code>customers(id, name, email, status, card_number)</code> の上にビュー <code>active_customers</code> を作成し、status が <code>\'active\'</code> の顧客の <code>id</code>、<code>name</code>、<code>email</code> だけを表示してください。次に、そのビューから A で始まる名前を検索してください。',
      hint: 'ビューの SELECT には安全な列だけを並べ、status の条件はビューの WHERE に書きます。ビューはテーブルと同じようにクエリできます。',
      solution: [
        'CREATE VIEW active_customers AS',
        'SELECT id, name, email',
        'FROM customers',
        "WHERE status = 'active';",
        '',
        'SELECT name, email',
        'FROM active_customers',
        "WHERE name LIKE 'A%';"
      ].join('\n'),
      lang: 'sql'
    }
  },

  'case-union': {
    quiz: [
      { q: '<code>WHEN score &gt;= 90 THEN \'A\' WHEN score &gt;= 75 THEN \'B\' ELSE \'C\'</code> では、78 の評価は何になりますか？',
        o: ['A', 'C', 'NULL', 'B'], a: 3,
        why: '78 &gt;= 90 は FALSE、78 &gt;= 75 は TRUE なので B です。判定は最初に TRUE になった分岐で止まります。' },
      { q: '2 つの WHEN 行を入れ替えると（75 が先）、92 の評価は何になりますか？',
        o: ['B。最初に TRUE になった分岐が勝つから', 'A。CASE は最も適した一致を選ぶから', 'A と B の両方', '分岐が重なっているのでエラー'], a: 0,
        why: '92 &gt;= 75 は TRUE で、その分岐が先にあります。最も厳しい条件を最初に置きましょう。' },
      { q: 'shop_a には Ana と Ben、shop_b には Ben と Cai がいます。<code>UNION</code> は何行を返しますか？',
        o: ['4', '2', '3', '1'], a: 2,
        why: 'UNION は重複行を取り除くので、Ben は 1 回だけ現れます：Ana、Ben、Cai。UNION ALL なら 4 行です。' },
      { q: 'ELSE のない CASE で、どの WHEN にも一致しない行はどうなりますか？',
        o: ['その行は取り除かれる', 'NULL になる', '最後の THEN の値になる', 'クエリが失敗する'], a: 1,
        why: 'ELSE がないと CASE は NULL を返します。ELSE を追加して、デフォルトを明確にしましょう。' }
    ],
    tryit: {
      task: '<code>orders(id, amount, status)</code> から、3 つのカウントを持つ 1 行を返してください：<code>small</code>（amount が 50 未満）、<code>large</code>（50 以上）、<code>late</code>（status = \'late\'）。',
      hint: 'SUM の中に CASE を入れます：<code>SUM(CASE WHEN … THEN 1 ELSE 0 END)</code>。各条件がそれぞれ 1 つの列になります。',
      solution: [
        'SELECT',
        '  SUM(CASE WHEN amount < 50',
        '      THEN 1 ELSE 0 END) AS small,',
        '  SUM(CASE WHEN amount >= 50',
        '      THEN 1 ELSE 0 END) AS large,',
        "  SUM(CASE WHEN status = 'late'",
        '      THEN 1 ELSE 0 END) AS late',
        'FROM orders;'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
