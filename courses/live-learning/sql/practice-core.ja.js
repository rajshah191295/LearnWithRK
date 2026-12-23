/* Databases & SQL track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core) lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'select-where': {
    quiz: [
      { q: 'レッスンでは、<code>WHERE age &gt;= 30</code> を 5 人のユーザーに適用します。何行が返りますか？',
        o: ['2', '3', '4', '5'], a: 1,
        why: 'Ana（34）、Cai（41）、Eva（30）が条件を満たします。<code>&gt;=</code> は 30 そのものも含むので、Eva も数えられます。' },
      { q: '<code>SELECT name, city</code> は何を決めますか？',
        o: ['結果に表示される列', '残す行', '行の並び順', '読み込むテーブル'], a: 0,
        why: '<code>SELECT</code> は列を選びます。<code>WHERE</code> は行を選び、<code>FROM</code> はテーブルを選び、<code>ORDER BY</code> は並び順を決めます。' },
      { q: 'あるユーザーの <code>age</code> が NULL です。この行は <code>WHERE age &gt;= 30</code> で残りますか？',
        o: ['はい、NULL は 0 として扱われる', 'はい、NULL の行は常に残る', '列の順序によって変わる', 'いいえ、NULL &gt;= 30 は UNKNOWN で、残るのは TRUE の行だけ'], a: 3,
        why: 'NULL との比較はすべて UNKNOWN になります。<code>WHERE</code> は条件が TRUE の行だけを残します。' },
      { q: 'データベースはこのクエリを論理的にどの順序で処理しますか？',
        o: ['SELECT → FROM → WHERE', 'WHERE → SELECT → FROM', 'FROM → WHERE → SELECT', 'SELECT → WHERE → FROM'], a: 2,
        why: 'まずテーブルのすべての行から始め（FROM）、行を絞り込み（WHERE）、最後に列を選びます（SELECT）。アニメーションと同じ流れです。' }
    ],
    tryit: {
      task: '<code>products</code> テーブルには <code>name</code>、<code>price</code>、<code>stock</code> の列があります。価格が 20 未満で、<b>かつ</b>在庫がある（stock が 0 より大きい）商品の <code>name</code> と <code>price</code> を返すクエリを書いてください。',
      hint: '<code>SELECT</code> の後に 2 つの列を並べます。<code>WHERE</code> 句で 2 つの条件を <code>AND</code> でつなぎます。',
      solution: [
        'SELECT name, price',
        'FROM products',
        'WHERE price < 20',
        '  AND stock > 0;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'inner-join': {
    quiz: [
      { q: 'Ana には注文が 2 件あります。INNER JOIN の結果で Ana の行は何行になりますか？',
        o: ['0', '1', '2', '3'], a: 2,
        why: '内部結合は一致したペアごとに 1 行を返します：Ana–Book と Ana–Lamp です。' },
      { q: 'INNER JOIN の結果に Ben がいないのはなぜですか？',
        o: ['<code>user_id = 2</code> の注文がないので、一致するペアがない', '名前が SELECT で除外される', '結合は最初のユーザーだけを残す', 'Ben の id が NULL である'], a: 0,
        why: '内部結合は、両側で一致が見つかった行だけを残します。Ben には注文がないので、ペアができません。' },
      { q: 'Mug の注文は <code>user_id = 4</code> ですが、ユーザー 4 は存在しません。この注文はどうなりますか？',
        o: ['ユーザー 1 と結合される', '名前が NULL の状態で表示される', 'クエリがエラーで失敗する', '結果から除外される'], a: 3,
        why: '内部結合では、どちら側でも一致しない行は捨てられます。（外部キーがあれば、この注文はそもそも保存できませんでした。）' },
      { q: '<code>ON o.user_id = u.id</code> の行は何をしますか？',
        o: ['注文をユーザー順に並べ替える', '2 つのテーブルのどの行同士が対応するかを指定する', 'user_id という新しい列を作る', 'ユーザーのいない注文を削除する'], a: 1,
        why: '<code>ON</code> の条件は行のペアごとに評価され、TRUE になったペアが結果の行になります。' }
    ],
    tryit: {
      task: 'テーブル <code>books(id, title, author_id)</code> と <code>authors(id, name)</code> があります。各書籍のタイトルと著者名を一覧にし、著者が存在する書籍だけを残すクエリを書いてください。',
      hint: '<code>INNER JOIN</code>（または単に <code>JOIN</code>）を使い、<code>books.author_id</code> と <code>authors.id</code> を対応させます。',
      solution: [
        'SELECT b.title, a.name',
        'FROM books b',
        'INNER JOIN authors a',
        '  ON b.author_id = a.id;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'left-join': {
    quiz: [
      { q: 'レッスンの LEFT JOIN は何行を返しますか？',
        o: ['3', '5', '2', '4'], a: 3,
        why: 'Ana–Book、Ana–Lamp、Ben–NULL、Cai–Pen です。INNER JOIN では Ben が除外されたので 3 行でした。' },
      { q: '結果の中で Ben の行はどうなっていますか？',
        o: ['結果に含まれない', '名前があり、item は <code>NULL</code>', '名前があり、item は空文字列', '名前があり、Mug の注文と組になる'], a: 1,
        why: '左側の行はすべて残ります。一致がない場合、右側の列は NULL で埋められます。' },
      { q: '<code>users</code> からの LEFT JOIN で、Mug の注文（ユーザー 4）はどうなりますか？',
        o: ['一致しない右側の行は残らないので、捨てられる', '名前が NULL の状態で表示される', '最後のユーザーと組み合わされる', 'Ben が Mug と組になる'], a: 0,
        why: 'LEFT JOIN が守るのは左側のテーブルだけです。右側のテーブルで一致しない行は、内部結合と同じように消えます。' },
      { q: '注文が<b>1 件もない</b>ユーザーを見つけるクエリはどれですか？',
        o: ['<code>… INNER JOIN orders o ON … WHERE o.item IS NULL</code>', '<code>… LEFT JOIN orders o ON … WHERE o.item = NULL</code>', '<code>… LEFT JOIN orders o ON … WHERE o.user_id IS NULL</code>', '<code>… LEFT JOIN orders o ON … WHERE u.id IS NULL</code>'], a: 2,
        why: '一致しない行は右側のすべての列が NULL になるので、右側の列を <code>IS NULL</code> で調べます。<code>= NULL</code> は決して TRUE にならず、内部結合ではそもそもそうした行が生まれません。' }
    ],
    tryit: {
      task: 'テーブル <code>customers(id, name)</code> と <code>tickets(id, customer_id)</code> があります。<b>すべての</b>顧客を、それぞれが起票したチケット数とともに一覧にしてください。チケットがない顧客は 0 と表示する必要があります。',
      hint: 'customers から LEFT JOIN し、顧客ごとに <code>GROUP BY</code> します。<code>COUNT(t.id)</code> は一致したチケットだけを数えるので、NULL の場合は 0 になります。',
      solution: [
        'SELECT c.name,',
        '       COUNT(t.id) AS tickets',
        'FROM customers c',
        'LEFT JOIN tickets t',
        '  ON t.customer_id = c.id',
        'GROUP BY c.id, c.name;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'group-by': {
    quiz: [
      { q: 'レッスンの結果で、Pune の <code>total</code> はいくつですか？',
        o: ['40', '50', '10', '2'], a: 1,
        why: 'Pune の売上は 40 と 10 の 2 件なので、<code>SUM(amount)</code> = 50 です。<code>COUNT(*)</code> は 2 です。' },
      { q: '5 行が <code>GROUP BY city</code> に入り、都市は 3 種類です。出てくるのは何行ですか？',
        o: ['5', '1', '15', '3'], a: 3,
        why: 'GROUP BY は異なる値ごとに 1 つのバケットを作り、バケットごとに 1 行の集計行を返します。' },
      { q: '<code>SELECT city, amount FROM sales GROUP BY city</code> が標準 SQL でエラーになるのはなぜですか？',
        o: ['<code>amount</code> はグループ化も集計もされていないので、1 つのバケットに候補の値が複数ある', 'GROUP BY には ORDER BY が必要', 'グループ化した列は選択できない', 'グループ化できるのは数値だけ'], a: 0,
        why: '各バケットは 1 行になります。列は GROUP BY に含めるか、<code>SUM</code> や <code>MAX</code> などの集計関数で囲む必要があります。' },
      { q: '合計が 35 を超える都市だけを残すにはどうしますか？',
        o: ['<code>WHERE SUM(amount) &gt; 35</code>', '<code>WHERE total &gt; 35</code>', '<code>HAVING SUM(amount) &gt; 35</code>', '<code>GROUP BY city &gt; 35</code>'], a: 2,
        why: '<code>WHERE</code> はグループ化の前に実行されるので、合計を参照できません。<code>HAVING</code> は集計の後にバケットを絞り込みます。' }
    ],
    tryit: {
      task: 'テーブル <code>sales(city, amount)</code> があります。各都市の売上件数と合計を返すクエリを書いてください。ただし合計が 40 以上の都市だけを対象とし、合計の大きい順に並べます。',
      hint: 'city で GROUP BY し、<code>COUNT(*)</code> と <code>SUM(amount)</code> を使い、<code>HAVING</code> で絞り込んでから、合計の降順で <code>ORDER BY</code> します。',
      solution: [
        'SELECT city,',
        '       COUNT(*)    AS n,',
        '       SUM(amount) AS total',
        'FROM sales',
        'GROUP BY city',
        'HAVING SUM(amount) >= 40',
        'ORDER BY total DESC;',
        '-- Pune 2 50, Goa 2 40'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'index': {
    quiz: [
      { q: 'インデックスがない場合、データベースが Eva の<b>後</b>の行まで読み続けるのはなぜですか？',
        o: ['行をランダムな順序で読むから', 'Eva という名前の行が他にもあるかもしれないから', 'テーブルが name でソートされているから', 'まず行数を数える必要があるから'], a: 1,
        why: '名前が一意である保証はないので、フルテーブルスキャンではすべての行を調べる必要があります。' },
      { q: 'レッスンでは、インデックスはどのように Eva を見つけますか？',
        o: ['テーブルを後ろから順にスキャンする', 'テーブル全体をハッシュ化する', 'すべてのリーフを順番に読む', 'ルートで Eva と Dev を比較して右へ進み、リーフが行 3 を指す'], a: 3,
        why: 'インデックスはソートされています。階層を下るごとに探索範囲が絞られ、リーフのエントリにはテーブルの行へのポインタが格納されています。' },
      { q: 'インデックスを追加する主なコストは何ですか？',
        o: ['追加のストレージと、インデックスも更新する必要があるため INSERT/UPDATE/DELETE が遅くなること', 'SELECT クエリが遅くなること', 'テーブルに NULL を入れられなくなること', 'テーブルに行が二重に保存されること'], a: 0,
        why: '書き込みのたびに、そのテーブルの各インデックスも更新する必要があります。だからこそ、すべての列ではなく、検索に使う列にインデックスを張ります。' },
      { q: '<code>idx_name ON users(name)</code> を最もうまく使えるクエリはどれですか？',
        o: ['<code>WHERE UPPER(name) = \'EVA\'</code>', '<code>WHERE name LIKE \'%va\'</code>', '<code>WHERE name = \'Eva\'</code>', '<code>WHERE id = 3</code>'], a: 2,
        why: 'インデックス付きの列に対する等価条件なら、該当エントリに直接たどり着けます。列に関数をかけたり先頭にワイルドカードを置いたりすると、ソート順を活かせなくなります。' }
    ],
    tryit: {
      task: '<code>orders</code> テーブルは <code>WHERE customer_id = ?</code> でよく検索されます。そのためのインデックスを追加する文と、それによって高速になる顧客 42 のクエリを書いてください。',
      hint: '<code>CREATE INDEX name ON table(column)</code> を使います。<code>idx_orders_customer</code> のような分かりやすい名前を付けましょう。',
      solution: [
        'CREATE INDEX idx_orders_customer',
        '  ON orders(customer_id);',
        '',
        'SELECT *',
        'FROM orders',
        'WHERE customer_id = 42;'
      ].join('\n'),
      lang: 'sql'
    }
  },

  'transaction': {
    quiz: [
      { q: 'Run B では 2 つ目の UPDATE が失敗します。<code>ROLLBACK</code> の後、Ana の残高はいくらですか？',
        o: ['70', '130', '100', '0'], a: 2,
        why: 'ROLLBACK はトランザクション内のすべての変更を取り消すので、Ana は最初の 100 に戻ります。' },
      { q: '<code>COMMIT</code> の前、Ana の残高への変更は…',
        o: ['仮の状態：まだ確定保存されていない', 'すでに確定している', '再起動後にだけ見える', 'Ben の更新が成功すると失われる'], a: 0,
        why: '開いているトランザクション内の変更は、COMMIT で確定されるか ROLLBACK で破棄されるまで保留状態です。' },
      { q: 'このレッスンが示しているのは、どの ACID 特性ですか？トランザクションのすべてか、まったく実行しないか、です。',
        o: ['分離性', '永続性', '一貫性', '原子性'], a: 3,
        why: '原子性とは、一連の変更が 1 つの単位であるということです。すべて実行されるか、まったく実行されないかのどちらかです。' },
      { q: 'レッスンで合計金額（150）を見ているのはなぜですか？',
        o: ['コミットするのにデータベースが合計を必要とするから', '途中までの送金は、常に成り立つべきルールを壊すから', 'どの更新を先に実行するかを合計が決めるから', 'COMMIT が合計を再計算するから'], a: 1,
        why: 'お金が勝手に増えたり消えたりしてはいけません。トランザクションがなければ、2 つの更新の間で障害が起きたとき、合計は 120 のままになってしまいます。' }
    ],
    tryit: {
      task: 'テーブル <code>stock(warehouse, qty)</code> で、在庫 25 個を倉庫 <code>\'A\'</code> から倉庫 <code>\'B\'</code> へ移してください。両方の変更が行われるか、どちらも行われないかのどちらかになるようにします。',
      hint: '2 つの UPDATE 文を <code>BEGIN</code> と <code>COMMIT</code> で囲みます。どこかで失敗したら、アプリケーションが <code>ROLLBACK</code> を実行します。',
      solution: [
        'BEGIN;',
        'UPDATE stock',
        '  SET qty = qty - 25',
        "  WHERE warehouse = 'A';",
        'UPDATE stock',
        '  SET qty = qty + 25',
        "  WHERE warehouse = 'B';",
        'COMMIT;',
        '-- エラー時は ROLLBACK;'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
