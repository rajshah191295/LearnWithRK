/* Databases & SQL track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'select-where': {
    facts: [
      ['論理的な実行順序', '<code>FROM</code> → <code>WHERE</code> → <code>GROUP BY</code> → <code>HAVING</code> → <code>SELECT</code> → <code>ORDER BY</code> → <code>LIMIT</code>'],
      ['3 値論理', '<code>NULL</code> との比較は <b>UNKNOWN</b> になり、<code>WHERE</code> は TRUE の行だけを残す'],
      ['射影', '<code>SELECT</code> は列を選ぶだけで、<code>WHERE</code> を通過した行数は変えない（<code>DISTINCT</code> を除く）']
    ],
    pitfalls: [
      '<code>WHERE col = NULL</code> は決して真になりません。<code>IS NULL</code> / <code>IS NOT NULL</code> を使います。',
      '<code>NOT IN (subquery)</code> は、サブクエリが <code>NULL</code> を返すと 1 行も返しません。<code>NOT EXISTS</code> を優先しましょう。',
      'インデックス付きの列を関数で囲む（<code>WHERE YEAR(created) = 2024</code>）と、通常はインデックスが使えなくなります。代わりに範囲で比較します。',
      'アプリケーションコードでの <code>SELECT *</code> は不要な列まで取得し、スキーマが変わると壊れます。'
    ],
    uses: [
      'API エンドポイントでキーによって 1 件のレコードを取得（<code>WHERE id = ?</code>）。',
      '絞り込み付きの一覧画面や検索画面。',
      'エクスポートやレポート用に行の一部を抽出。'
    ],
    interview: [
      { q: 'WHERE で SELECT の別名を使えないのはなぜですか？', a: '論理的な実行順序では <code>WHERE</code> が <code>SELECT</code> より先に評価されるため、別名はまだ存在しません。式を繰り返すか、クエリをサブクエリ／CTE で囲みます。' },
      { q: '<code>WHERE age &gt;= 30</code> で、<code>age</code> が NULL の行はどうなりますか？', a: '除外されます。<code>NULL &gt;= 30</code> は TRUE ではなく UNKNOWN だからです。<code>age &lt; 30</code> でも同様に除外されます。' },
      { q: 'WHERE と HAVING の違いは？', a: '<code>WHERE</code> はグループ化の前に個々の行を絞り込みます。<code>HAVING</code> は集計の後にグループを絞り込み、<code>COUNT(*)</code> などの集計値を参照できます。' }
    ]
  },

  'inner-join': {
    facts: [
      ['結果のサイズ', '<b>一致するペア</b>ごとに 1 行：注文が 2 件あるユーザーは 2 回現れる'],
      ['構文', '<code>JOIN</code> は <code>INNER JOIN</code> を意味する。内部結合では、条件を <code>ON</code> に書いても <code>WHERE</code> に書いても結果は同じ'],
      ['アルゴリズム', 'プランナーはサイズとインデックスに基づき、ネステッドループ、ハッシュ結合、マージ結合を選ぶ'],
      ['NULL キー', '<code>NULL = NULL</code> は UNKNOWN なので、NULL の結合キーは決して一致しない']
    ],
    pitfalls: [
      'ファンアウト：1 対多のテーブルを結合すると親の行が重複し、親の列に対する <code>SUM</code>/<code>COUNT</code> が水増しされます。',
      '<code>ON</code> 条件がない、または誤っていると、直積（行数 × 行数）になります。',
      '<b>N+1 問題</b>：ORM が 1 回の JOIN ではなく、ユーザーごとに 1 回ずつクエリを発行して注文を読み込むこと。'
    ],
    uses: [
      '顧客名付きの注文、カテゴリ付きの商品の表示。',
      'ORM の Eager Loading（<code>include</code> / <code>JOIN FETCH</code>）。',
      '「両側に存在すること」を必須にする場合。例：注文したことのあるユーザーのみ。'
    ],
    interview: [
      { q: '結合キーの一致が左側に 2 件、右側に 3 件ある場合、何行になりますか？', a: '6 行です。左側の各一致が右側のすべての一致とペアになります（2 × 3）。' },
      { q: 'データベースは結合をどのように実行しますか？', a: 'ネステッドループ（内側にインデックスがあると効果的）、ハッシュ結合（小さい方の入力でハッシュテーブルを作る）、マージ結合（両方の入力がキーでソート済み）のいずれかです。' }
    ]
  },

  'left-join': {
    facts: [
      ['保証', '左側のすべての行が<b>少なくとも 1 回</b>現れる'],
      ['一致なし', 'その行の右側の列はすべて <code>NULL</code>'],
      ['関連する結合', '<code>RIGHT JOIN</code> はその左右逆。<code>FULL OUTER JOIN</code> は両側の一致しない行を残す']
    ],
    pitfalls: [
      '右側のテーブルを <code>WHERE</code> で絞り込む（<code>WHERE o.status = \'paid\'</code>）と NULL の行が落ち、知らないうちに内部結合になります。その条件は <code>ON</code> に書きます。',
      '<code>COUNT(*)</code> は NULL で埋められた行も 1 と数えます。注文のないユーザーで 0 を得るには <code>COUNT(o.user_id)</code> を使います。',
      '<code>LEFT JOIN</code> の後に <code>INNER JOIN</code> をつなぐと、左外部結合で残した行が消えることがあります。'
    ],
    uses: [
      '活動ゼロの顧客や商品も含める必要があるレポート。',
      'アンチ結合：<code>LEFT JOIN … WHERE o.user_id IS NULL</code> で注文のないユーザーを見つける。',
      'まだ存在しないかもしれないプロフィール行など、任意の関連。'
    ],
    interview: [
      { q: '一度も注文したことのないユーザーはどう見つけますか？', a: '<code>LEFT JOIN orders</code> して注文キーが <code>IS NULL</code> の行を残すか、<code>WHERE NOT EXISTS (…)</code> を使います。' },
      { q: 'WHERE 句によって LEFT JOIN が INNER JOIN になってしまうのはなぜですか？', a: '一致しない行の右側の列は NULL で、<code>o.status = \'paid\'</code> のような条件は NULL に対して UNKNOWN になるため、それらの行は除外されます。' }
    ]
  },

  'group-by': {
    facts: [
      ['出力', '<code>GROUP BY</code> の列の異なる組み合わせごとに 1 行'],
      ['選択できる列', 'グループ化した列と集計値（標準 SQL。グループ化したキーに関数従属する列も可）'],
      ['NULL', '集計関数は NULL を無視する（<code>COUNT(col)</code> も同様）。NULL のキーはすべて <b>1 つ</b>のグループになる'],
      ['HAVING', '集計後にグループを絞り込む。<code>WHERE</code> は集計前に行を絞り込む']
    ],
    pitfalls: [
      'グループ化していない列の選択：標準 SQL ではエラー。<code>ONLY_FULL_GROUP_BY</code> なしの MySQL では任意の値が返ります。',
      '<code>COUNT(*)</code> は行数を、<code>COUNT(col)</code> は NULL でない値の数を数えます。<code>col</code> に NULL があると両者は異なります。',
      '行の絞り込みを <code>WHERE</code> ではなく <code>HAVING</code> に書くと、後で捨てる行まで集計してしまいます。',
      '整数の平均：SQL Server では <code>INT</code> 列の <code>AVG</code> は <code>INT</code> を返します。先にキャストしましょう。'
    ],
    uses: [
      'ダッシュボード：日別の売上、国別の登録者数。',
      '重複の検出：<code>GROUP BY email HAVING COUNT(*) &gt; 1</code>。',
      'データウェアハウスの事前集計済みロールアップテーブル。'
    ],
    interview: [
      { q: 'COUNT(*)、COUNT(col)、COUNT(DISTINCT col) の違いは？', a: '順に、すべての行、<code>col</code> が NULL でない行、<code>col</code> の NULL でない異なる値の数です。' },
      { q: '注文が 5 件を超える顧客を見つけてください。', a: '<code>SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) &gt; 5</code>。' }
    ]
  },

  'index': {
    facts: [
      ['構造', '通常は <b>B-tree</b>：ソート済みで平衡、O(log n) 回のページ読み取りで検索'],
      ['複合インデックス', '<code>(a, b)</code> のインデックスは <code>a</code> または <code>a</code>+<code>b</code> の絞り込みに使える（左端のプレフィックス）'],
      ['カバリングインデックス', '必要な列がすべてインデックスにあれば、テーブル本体は一切読まれない'],
      ['コスト', '追加のストレージが必要で、<code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code> のたびにすべてのインデックスを更新しなければならない']
    ],
    pitfalls: [
      'SARGable でない絞り込み（列に対する関数、<code>LIKE \'%abc\'</code>、暗黙の型変換）では、通常 B-tree インデックスを使えません。',
      '選択性の低い列（例：ブール値）は、スキャンのほうが安いため、プランナーに無視されることがよくあります。',
      'インデックスを作りすぎると書き込みが遅くなります。<code>EXPLAIN</code> や使用統計で未使用と分かったインデックスは削除します。',
      '多くのエンジン（例：PostgreSQL）では外部キー列に自動でインデックスが作られないため、結合やカスケードが遅くなります。'
    ],
    uses: [
      '主キーと <code>UNIQUE</code> 制約（インデックスによって強制）。',
      '結合列や頻繁に使われる <code>WHERE</code> の絞り込み。',
      '<code>ORDER BY … LIMIT</code> による上位 N 件のクエリは、インデックスを順に読んで早期に終了します。'
    ],
    interview: [
      { q: 'すべての列にインデックスを付けないのはなぜですか？', a: 'インデックスごとに領域を消費し、すべての書き込みが遅くなります。しかもプランナーが 1 つのクエリで使えるのはわずかです。実際のクエリパターンに合わせてインデックスを作成します。' },
      { q: '(last_name, first_name) のインデックスは <code>WHERE first_name = \'Ana\'</code> に役立ちますか？', a: '一般的には役立ちません。インデックスはまず <code>last_name</code> でソートされているからです。スキップスキャンできるエンジンもありますが、確実なのは別のインデックスを作ることです。' },
      { q: 'クラスタ化インデックスと非クラスタ化インデックスの違いは？', a: 'クラスタ化インデックスはテーブルの行そのものをキー順に格納します（テーブルごとに 1 つ）。非クラスタ化インデックスは行を指す別の構造です。' }
    ]
  },

  'transaction': {
    facts: [
      ['ACID', '<b>A</b>tomicity（原子性）、<b>C</b>onsistency（一貫性）、<b>I</b>solation（分離性）、<b>D</b>urability（永続性）'],
      ['永続性', '<code>COMMIT</code> 時、成功を返す前に変更が先行書き込みログ（WAL / REDO ログ）に書き込まれる'],
      ['自動コミット', '<code>BEGIN</code> がなければ、多くのクライアントは各文をそれぞれ独立したトランザクションとして実行する'],
      ['セーブポイント', '<code>SAVEPOINT</code> / <code>ROLLBACK TO</code> でトランザクションの一部を取り消す']
    ],
    pitfalls: [
      '長時間実行されるトランザクションはロックや古い行バージョンを保持し続け、他の処理をブロックし、ストレージを肥大化させます。',
      'トランザクション内で外部サービス（HTTP、メール）を呼び出すこと。それらはロールバックできません。',
      'エラーを処理しないこと。ドライバーによっては、明示的に <code>ROLLBACK</code> するまでトランザクションが開いたまま、または中断状態のままになります。',
      'デッドロック：2 つのトランザクションが逆の順序で行をロックすると、データベースは一方を中断します。再試行し、ロックの順序をそろえましょう。'
    ],
    uses: [
      '送金：引き落としと入金を一緒にコミット。',
      '注文：注文の挿入、明細の挿入、在庫の減算。',
      'スキーマのマイグレーション（PostgreSQL はトランザクション内の DDL をサポート。MySQL はほとんどの DDL で暗黙的にコミット）。'
    ],
    interview: [
      { q: '原子性は何を保証しますか？', a: 'トランザクション内のすべての文が反映されるか、何も反映されないかのどちらかです。失敗や <code>ROLLBACK</code> の後に、中途半端な変更は残りません。' },
      { q: 'COMMIT 直後にクラッシュしても、データベースが持ちこたえられるのはなぜですか？', a: 'コミット記録はまず先行書き込みログにフラッシュされます。再起動時にログを再生し、コミット済みの変更をやり直し、未コミットの変更を取り消します。' }
    ]
  },

  'window-functions': {
    facts: [
      ['行は残る', '<code>GROUP BY</code> と違い、入力行はすべて残り、関数が列を 1 つ追加する'],
      ['順位付け', '<code>ROW_NUMBER</code> 1,2,3,4 · <code>RANK</code> 1,2,2,4（飛びあり） · <code>DENSE_RANK</code> 1,2,2,3'],
      ['デフォルトのフレーム', '<code>ORDER BY</code> あり：<code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>、なし：パーティション全体'],
      ['評価順序', '<code>WHERE</code>/<code>GROUP BY</code>/<code>HAVING</code> の後、<code>ORDER BY</code>/<code>LIMIT</code> の前']
    ],
    pitfalls: [
      'ウィンドウ関数の結果は <code>WHERE</code> で絞り込めません。サブクエリ／CTE で囲みます（対応していれば <code>QUALIFY</code> を使います）。',
      'デフォルトの <code>RANGE</code> フレームは <code>ORDER BY</code> で同値の行を同列として扱うため、累計がそれらをまとめて飛び越えます。厳密に 1 行ずつの累計には <code>ROWS BETWEEN …</code> を使います。',
      '一意でない <code>ORDER BY</code> に対する <code>ROW_NUMBER</code> は非決定的です。同順位を区別する列を追加しましょう。',
      'デフォルトのフレームでの <code>LAST_VALUE</code> は現在の行を返します。フレームを <code>UNBOUNDED FOLLOWING</code> まで広げます。'
    ],
    uses: [
      'グループごとの上位 N 件：顧客ごとの最新の注文、カテゴリごとの売上上位 3 商品。',
      '時系列データの累計や移動平均。',
      '<code>LAG</code> / <code>LEAD</code> による前期比の変化。',
      '重複排除：キーごとに <code>ROW_NUMBER() = 1</code> を残す。'
    ],
    interview: [
      { q: 'ROW_NUMBER、RANK、DENSE_RANK の違いは？', a: '値が 50、30、30、10 のとき、<code>ROW_NUMBER</code> は 1,2,3,4、<code>RANK</code> は 1,2,2,4、<code>DENSE_RANK</code> は 1,2,2,3 になります。' },
      { q: '部門ごとに給与の上位 2 件を取得してください。', a: 'CTE で <code>DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)</code> を計算し、外側のクエリで <code>WHERE rnk &lt;= 2</code> と絞り込みます。' },
      { q: 'ウィンドウ関数と GROUP BY の違いは？', a: '<code>GROUP BY</code> は各グループを 1 行にまとめます。ウィンドウ関数はグループ全体にわたって計算しますが、すべての行に値を返します。' }
    ]
  },

  'isolation-levels': {
    facts: [
      ['異常（SQL 標準）', '<b>ダーティリード</b>：未コミットのデータ · <b>ノンリピータブルリード</b>：読み取りの間に行が変わる · <b>ファントム</b>：クエリを再実行すると新しい行が返る'],
      ['階層', 'READ UNCOMMITTED → READ COMMITTED → REPEATABLE READ → SERIALIZABLE、それぞれ禁止する異常が 1 つずつ増える'],
      ['デフォルト', 'PostgreSQL、SQL Server、Oracle：READ COMMITTED · MySQL InnoDB：REPEATABLE READ'],
      ['仕組み', 'MVCC エンジンは読み取り側にスナップショットを渡す。ロック方式のエンジンは競合する書き込み側や読み取り側を待たせる'],
      ['エンジンごとの注意点', 'PostgreSQL は READ UNCOMMITTED を READ COMMITTED として扱い、その REPEATABLE READ（スナップショット分離）はファントムも防ぐ。レベルは <code>BEGIN</code> の後、または <code>BEGIN ISOLATION LEVEL …</code> で設定']
    ],
    pitfalls: [
      '読んでから書く処理（「更新の消失」）は READ COMMITTED ではすり抜けることがあります。アトミックな <code>UPDATE … SET x = x - 1</code> か <code>SELECT … FOR UPDATE</code> を使います。',
      'スナップショット方式の REPEATABLE READ でも<b>書き込みスキュー</b>（2 つのトランザクションがそれぞれ確認してから別々の行に書き込む）は起こりえます。防げるのは SERIALIZABLE だけです。',
      'SERIALIZABLE（と PostgreSQL の REPEATABLE READ）は直列化エラーで中断することがあり、アプリケーションは再試行しなければなりません。',
      '高い分離レベルでの長いトランザクションは、古いスナップショットを保持し続けたりロックを持ち続けたりして、スループットを低下させます。'
    ],
    uses: [
      '一般的な Web の OLTP：READ COMMITTED と、必要な箇所での行ロック。',
      '複数クエリにわたって一貫したレポートやエクスポート：REPEATABLE READ のスナップショット。',
      '複数行にまたがる不変条件（例：「待機中の医師が少なくとも 1 人」、二重予約の防止）：SERIALIZABLE と再試行。'
    ],
    interview: [
      { q: 'ノンリピータブルリードとファントムリードの違いは？', a: 'ノンリピータブルリードは、既存の行の値が 2 回の読み取りの間に変わることです。ファントムは、範囲クエリを再実行したときに新しい行が現れたり行が消えたりすることです。' },
      { q: 'なぜすべてを SERIALIZABLE で実行しないのですか？', a: '並行性が犠牲になるからです。ブロックが増えたり、再試行が必要な中断トランザクションが増えたりして、スループットが下がります。' },
      { q: 'MVCC は、読み取りが書き込みをブロックしないようにどう実現していますか？', a: '書き込み側は新しい行バージョンを作り、読み取り側は自分のスナップショット時点でコミットされていたバージョンを見ます。そのため、どちらも相手を待ちません。' }
    ]
  },

  'normalization': {
    facts: [
      ['1NF', '値はアトミックで、セル内に繰り返しグループやリストがない'],
      ['2NF', '1NF + 非キー列が複合キーの<b>一部</b>だけに依存しない'],
      ['3NF', '2NF + 非キー列が別の非キー列に依存しない（推移的従属がない）'],
      ['BCNF', 'より厳格な 3NF：すべての決定項が候補キーである'],
      ['異常', '重複は<b>更新</b>、<b>挿入</b>、<b>削除</b>時の異常を引き起こす']
    ],
    pitfalls: [
      '列にカンマ区切りのリストを入れること。正しくインデックス化、結合、制約付けができません。',
      '読み取り中心の分析で正規化しすぎると、多数の結合が必要になります。意図的に非正規化します（例：スタースキーマ）。',
      '名前のような変更されうる自然キーを主キーに使うこと（このデモでは簡潔さのためにそうしています）。実際のスキーマではサロゲート ID を使います。',
      '唯一の正となるデータソースのない非正規化コピーは、同期がずれていきます。'
    ],
    uses: [
      'トランザクション（OLTP）スキーマ：users、orders、order_items、products。',
      '外部キーにより、分割したテーブル間の参照が有効なまま保たれます。',
      'データウェアハウスは正規化されたソースから始め、ファクトテーブルとディメンションテーブルに非正規化します。'
    ],
    interview: [
      { q: '推移的従属とは何ですか？', a: '非キー列が別の非キー列によって決まることです。例：<code>order_id → cust → city</code>。3NF では <code>city</code> を <code>customers</code> テーブルに移します。' },
      { q: '削除時異常の例を挙げてください。', a: '顧客データが注文の行にしかない場合、顧客の最後の注文を削除すると、その顧客の唯一の記録まで削除されます。' },
      { q: 'どんなときに非正規化しますか？', a: '読み取りが大半を占め、結合が計測上のボトルネックになっている場合です（レポート用テーブル、キャッシュ、検索インデックス）。コピーを同期させ続けるコストは受け入れます。' }
    ]
  }
};
