/* Databases & SQL track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'クエリ',
      rows: [
        ['論理的な実行順序', '<code>FROM</code> → <code>WHERE</code> → <code>GROUP BY</code> → <code>HAVING</code> → <code>SELECT</code> → <code>ORDER BY</code> → <code>LIMIT</code>'],
        ['WHERE', '条件が TRUE の行を残す。FALSE と UNKNOWN（NULL）の行は除かれる'],
        ['SELECT', '列を選び、計算する。別名は WHERE からは見えない'],
        ['ORDER BY / LIMIT', 'ORDER BY がなければ行の順序は保証されない。ORDER BY なしの LIMIT は任意の行を返す']
      ]
    },
    {
      h: '結合（join）',
      rows: [
        ['INNER JOIN', '一致したペアごとに 1 行。どちらかの側に一致がない行は消える'],
        ['LEFT JOIN', '左側の行はすべて残る。足りない右側の列は NULL'],
        ['アンチ結合', '<code>LEFT JOIN … WHERE r.id IS NULL</code> または <code>NOT EXISTS</code>：一致のない左側の行'],
        ['ファンアウト', '1 対多の結合は「1」側を一致ごとに繰り返すので、その上での SUM が水増しされる']
      ]
    },
    {
      h: '集計',
      rows: [
        ['GROUP BY', 'グループごとに出力は 1 行。選択する列はすべて GROUP BY するか集計する'],
        ['集計関数', '<code>COUNT(*)</code> は行を数え、<code>COUNT(col)</code> は NULL を飛ばす。SUM / AVG / MIN / MAX は NULL を無視する'],
        ['HAVING', '集計の後でグループを絞り込む。例：<code>HAVING COUNT(*) &gt; 1</code>'],
        ['粒度', '合計する前に 1 行の意味を把握する。結合の前に「多」側を集計する']
      ]
    },
    {
      h: 'サブクエリ・CTE・ビュー',
      rows: [
        ['サブクエリ', '別のクエリの中のクエリ：WHERE（<code>IN</code>、<code>EXISTS</code>）、FROM、SELECT の中で使う'],
        ['CTE', '<code>WITH name AS (…)</code>：長いクエリを読みやすくする、名前付きの手順'],
        ['ビュー', 'テーブルのように使う保存済みクエリ。保存するのはクエリで、行ではない'],
        ['マテリアライズドビュー', '結果を保存する。読み取りは速いが、リフレッシュが必要']
      ]
    },
    {
      h: 'NULL・CASE・UNION',
      rows: [
        ['NULL の判定', '<code>IS NULL</code> / <code>IS NOT NULL</code>。<code>= NULL</code> は決して真にならない'],
        ['COALESCE', '最初の NULL でない引数：<code>COALESCE(phone, \'none\')</code>'],
        ['NOT IN の落とし穴', 'サブクエリに NULL があると <code>NOT IN (subquery)</code> は何も返さない。NOT EXISTS を使う'],
        ['CASE', '<code>CASE WHEN … THEN … ELSE … END</code>：ラベル付け、区分け、条件付きの合計'],
        ['UNION と UNION ALL', 'UNION は重複を除く（余分なソートが入る）。UNION ALL はすべての行を残し、速い']
      ]
    },
    {
      h: 'ウィンドウ関数',
      rows: [
        ['形', '<code>f() OVER (PARTITION BY … ORDER BY …)</code>：行をまたいで計算し、すべての行を残す'],
        ['連番', 'ROW_NUMBER 1,2,3,4 · RANK 1,2,2,4 · DENSE_RANK 1,2,2,3'],
        ['累計', '<code>SUM(x) OVER (PARTITION BY g ORDER BY t)</code>'],
        ['前後の行', '<code>LAG(x)</code> / <code>LEAD(x)</code>：前 / 次の行の値'],
        ['フィルタリング', 'ウィンドウ関数の結果は WHERE で使えない。まずクエリを CTE で包む']
      ]
    },
    {
      h: 'インデックスとパフォーマンス',
      rows: [
        ['インデックス', 'すべての行をスキャンする代わりに、行へ直接たどり着くための並べ替え済みの構造（B-tree）'],
        ['コスト', '読み取りは速く、書き込みは遅くなり、ディスクも増える。未使用や重複のインデックスは削除する'],
        ['複合 (a, b)', 'a、または a と b での絞り込みに使える。等価条件の列が先、範囲条件の列が最後'],
        ['SARGable', '列はそのままにする：<code>DATE(col) = d</code> ではなく <code>col &gt;= d AND col &lt; d + 1</code>'],
        ['EXPLAIN ANALYZE', '選ばれた実行計画を実際の行数・時間とともに表示する：Seq Scan か Index Scan か']
      ]
    },
    {
      h: 'トランザクションと並行性',
      rows: [
        ['ACID', '原子性、一貫性、分離性、永続性'],
        ['BEGIN / COMMIT / ROLLBACK', 'その間の変更は、すべて一緒に反映されるか、まったく反映されないかのどちらか'],
        ['分離レベル', 'READ UNCOMMITTED &lt; READ COMMITTED &lt; REPEATABLE READ &lt; SERIALIZABLE'],
        ['異常', 'ダーティリード、ノンリピータブルリード、ファントム。強いレベルほど多くを防ぐ'],
        ['デッドロック', 'ロック待ちの循環。データベースが犠牲者をアボートする。1 つの順序でロックし、リトライする']
      ]
    },
    {
      h: 'スキーマ設計と変更',
      rows: [
        ['1NF', '1 つのセルに 1 つの値。繰り返しグループなし'],
        ['2NF', '複合キーの一部だけに依存する列がない'],
        ['3NF', 'キーでない別の列に依存する列がない（推移的従属がない）'],
        ['Keys', 'PRIMARY KEY が行を識別し、FOREIGN KEY（REFERENCES）がテーブルどうしをつなぐ'],
        ['稼働中の移行', '拡張 → 二重書き込み → バッチでのバックフィル → 検証 → 縮小']
      ]
    }
  ],
  project: {
    title: '小さなショップのデータベースを作ってチューニングする',
    intro: 'コース全体の内容を 1 つの小さなデータベースで使います：テーブルを設計し、サンプルデータを投入し、ショップに必要なレポートを書き、それを正しく速くします。スターターコードは SQLite で動き（例：<code>sqlite3 shop.db</code>）、少し変更すれば PostgreSQL でも動きます。',
    steps: [
      '<b>スキーマを作る。</b>スターターコードを実行します：customers、products、orders、order_items、shipments がキーでつながっています。各事実が 1 か所にだけ保存されている（3NF）ことを確認します。',
      '<b>データを追加する。</b>少なくとも顧客 5 人、商品 6 個、注文 15 件を挿入します。一部の注文には出荷を 2 件付け、注文のない顧客を 1 人残します。',
      '<b>基本のレポート。</b>注文を顧客名とともに一覧にします（INNER JOIN）。すべての顧客を注文数とともに、0 件の顧客も含めて一覧にします（LEFT JOIN + COUNT）。',
      '<b>月別の売上。</b>月ごとに <code>qty * price</code> を合計します。出荷も結合して売上が変わらないことを確認し、変わるなら CTE で粒度を直します。',
      '<b>NULL とラベルを整える。</b><code>COALESCE(city, \'unknown\')</code> と、注文を small・medium・large に分類する CASE 列を表示します。',
      '<b>ウィンドウ関数。</b>カテゴリごとに商品を売上で順位付けし、日ごとの売上の累計を追加します。',
      '<b>ビューにする。</b>月次レポートをビュー <code>monthly_revenue</code> として保存し、テーブルのようにクエリします。',
      '<b>チューニング。</b>「1 人の顧客の 1 か月分の注文」に対して <code>EXPLAIN QUERY PLAN</code>（SQLite）または <code>EXPLAIN ANALYZE</code>（PostgreSQL）を実行します。複合インデックスを追加し、実行計画を比べます。',
      '<b>安全な変更。</b>1 件の注文の在庫引き当てを、商品の行を id 順にロックするトランザクションとして書きます。次に、拡張 / バックフィル / 検証の方法で <code>phone</code> 列を追加します。'
    ],
    starter: [
      'CREATE TABLE customers (',
      '  id   INTEGER PRIMARY KEY,',
      '  name TEXT NOT NULL,',
      '  city TEXT',
      ');',
      'CREATE TABLE products (',
      '  id       INTEGER PRIMARY KEY,',
      '  name     TEXT NOT NULL,',
      '  category TEXT,',
      '  price    NUMERIC NOT NULL,',
      '  stock    INTEGER NOT NULL',
      ');',
      'CREATE TABLE orders (',
      '  id          INTEGER PRIMARY KEY,',
      '  customer_id INTEGER NOT NULL',
      '    REFERENCES customers(id),',
      '  created_at  TEXT NOT NULL',
      ');',
      'CREATE TABLE order_items (',
      '  order_id   INTEGER REFERENCES orders(id),',
      '  product_id INTEGER',
      '    REFERENCES products(id),',
      '  qty        INTEGER NOT NULL,',
      '  PRIMARY KEY (order_id, product_id)',
      ');',
      'CREATE TABLE shipments (',
      '  id       INTEGER PRIMARY KEY,',
      '  order_id INTEGER REFERENCES orders(id),',
      '  sent_at  TEXT',
      ');',
      '',
      'INSERT INTO customers VALUES',
      "  (1, 'Ana', 'Pune'), (2, 'Ben', 'Goa'),",
      "  (3, 'Cai', NULL);",
      'INSERT INTO products VALUES',
      "  (1, 'Mug', 'kitchen', 8, 40),",
      "  (2, 'Tea', 'food', 5, 90);",
      'INSERT INTO orders VALUES',
      "  (1, 1, '2026-03-02 10:05'),",
      "  (2, 2, '2026-03-14 12:30');",
      'INSERT INTO order_items VALUES',
      '  (1, 1, 2), (1, 2, 1), (2, 2, 4);',
      'INSERT INTO shipments VALUES',
      "  (1, 1, '2026-03-03'),",
      "  (2, 1, '2026-03-05'),",
      "  (3, 2, '2026-03-15');",
      '',
      '-- TODO：データを追加し、その後でレポートを書く',
      'SELECT o.id, c.name, o.created_at',
      'FROM orders o',
      'JOIN customers c ON c.id = o.customer_id;'
    ].join('\n'),
    lang: 'sql',
    stretch: [
      '<b>データ品質チェック：</b>0 行を返すべきクエリ（qty ≤ 0 の注文明細、明細のない注文など）を書き、データを投入するたびに実行します。',
      '<b>デッドロック演習：</b>2 つのターミナルで、開いたトランザクションの中で 2 つの商品を逆の順序で更新し（PostgreSQL）、デッドロックのエラーを確認してから、ロック順序を固定して直します。',
      '<b>分離レベル演習：</b>2 つのセッションで、もう一方のセッションが変更をコミットする間に残高を 2 回読みます。READ COMMITTED と REPEATABLE READ で 1 回ずつ行います。',
      '<b>スケールテスト：</b>再帰 CTE で 200,000 件の注文を生成し、インデックスの追加前後で顧客・月のクエリの時間を測り、両方の実行計画を記録します。'
    ]
  }
};
