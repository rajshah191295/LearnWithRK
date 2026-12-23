/* Databases & SQL track — quiz + Try-it for the existing Advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'window-functions': {
    quiz: [
      { q: 'East の金額は大きい順に 50、30、30、10 です。<code>RANK()</code> では、10 の順位はいくつですか？', o: ['3', '4', '2', '5'], a: 1,
        why: '2 つの 30 は同じ順位 2 になり、RANK は次の番号を飛ばすので、10 は 4 位です。DENSE_RANK なら 3 になります。' },
      { q: '<code>sales</code> テーブルには 2 つの地域にまたがる 6 行があります。ウィンドウ関数のクエリは何行を返しますか？', o: ['6', '2', '4', '12'], a: 0,
        why: 'ウィンドウ関数はすべての行に値を追加し、行はすべて残します。GROUP BY region なら 2 行にまとめられます。' },
      { q: '<code>OVER (…)</code> の中の <code>PARTITION BY region</code> は何をしますか？', o: ['最終出力を地域順に並べ替える', '重複した地域を取り除く', '地域ごとに 1 行にまとめる', '地域ごとに関数をやり直す'], a: 3,
        why: '各パーティションがそれぞれ独立したウィンドウです。West では ROW_NUMBER は 1 から、累計は 0 からやり直します。' },
      { q: 'West の売上は 1 日目が 40、2 日目が 20 です。2 日目の <code>SUM(amt) OVER (PARTITION BY region ORDER BY day)</code> はいくつですか？', o: ['20', '40', '60', '120'], a: 2,
        why: 'ORDER BY を付けると、SUM はパーティション内の累計になります：40、次に 40 + 20 = 60 です。' }
    ],
    tryit: {
      task: '<code>sales(region, day, amt)</code> から、各地域で最も売上の多い日（<code>amt</code> が最大）を返してください。2 日が同点なら両方を表示します。',
      hint: 'CTE の中で <code>RANK() OVER (PARTITION BY region ORDER BY amt DESC)</code> を使って地域ごとに行を順位付けし、順位 1 を残します。WHERE でウィンドウ関数を直接使って絞り込むことはできません。',
      solution: [
        'WITH ranked AS (',
        '  SELECT region, day, amt,',
        '    RANK() OVER (',
        '      PARTITION BY region',
        '      ORDER BY amt DESC',
        '    ) AS rnk',
        '  FROM sales',
        ')',
        'SELECT region, day, amt',
        'FROM ranked',
        'WHERE rnk = 1',
        'ORDER BY region;'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'isolation-levels': {
    quiz: [
      { q: 'READ UNCOMMITTED で、T2 が T1 の更新による 50 を読み、その後 T1 がロールバックします。これは何ですか？', o: ['ファントムリード', 'ノンリピータブルリード', 'ダーティリード', 'デッドロック'], a: 2,
        why: 'T2 は、一度もコミットされずに消えた値を使ってしまいました。' },
      { q: 'READ COMMITTED で、T2 が 100 を読み、T1 が 50 をコミットし、T2 が同じトランザクション内でもう一度読みます。T2 には何が見えますか？', o: ['100（自分のスナップショット）', 'エラーになる', 'NULL', '50（ノンリピータブルリード）'], a: 3,
        why: 'READ COMMITTED は文ごとに新しいビューを取るので、2 回目の読み取りではコミット済みの新しい値が見えます。' },
      { q: 'REPEATABLE READ で同じことが起きます。読み取り #2 は何を返しますか？', o: ['100', '50', '150', '何も返らない'], a: 0,
        why: 'トランザクションは安定したスナップショットを保持する（ロック方式のエンジンでは T1 を待たせる）ので、どちらの読み取りも 100 を返します。' },
      { q: 'ファントムも防ぎ、結果が何らかの 1 つずつ順に実行した場合と一致するのはどのレベルですか？', o: ['READ COMMITTED', 'SERIALIZABLE', 'READ UNCOMMITTED', 'REPEATABLE READ（SQL 標準）'], a: 1,
        why: 'SERIALIZABLE は最も厳格なレベルです。その代償として、待ち時間や再試行が必要なトランザクションが増えます。' }
    ],
    tryit: {
      task: '日次締めのレポートが <code>accounts</code> から <code>SUM(balance)</code> を読み、次に <code>COUNT(*)</code> を読みます。送金がコミットされている最中でも、両方の数値は同じ時点のものでなければなりません。レポート用のトランザクションを書いてください。',
      hint: 'トランザクションの最初のクエリより前に分離レベルを設定し、2 回の読み取りが 1 つのスナップショットを共有するようにします。',
      solution: [
        'BEGIN;',
        'SET TRANSACTION ISOLATION LEVEL',
        '  REPEATABLE READ;',
        'SELECT SUM(balance) AS total',
        'FROM accounts;',
        'SELECT COUNT(*) AS n',
        'FROM accounts;',
        'COMMIT;',
        '-- 2 回の読み取りは同じスナップショットを使う'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'normalization': {
    quiz: [
      { q: 'あるセルに <code>Pen×2, Ink×1</code> が入っています。これはどのルールに違反していますか？', o: ['3NF', '2NF', 'BCNF だけ', '1NF：1 つのセルに 1 つの値'], a: 3,
        why: '1 つのセルの中のリストは繰り返しグループです。1NF では品目ごとに 1 行に分割します。' },
      { q: 'キーが <code>(order_id, item)</code> のとき、<code>cust</code> は <code>order_id</code> だけに依存しています。これはどの種類の従属ですか？', o: ['推移的従属', '繰り返しグループ', '部分従属（2NF で取り除く）', '外部キー'], a: 2,
        why: '複合キーの一部だけに依存しているので、orders テーブルに移します。' },
      { q: '<code>city</code> は <code>cust</code> に依存し、その cust は <code>order_id</code> に依存しています。city を customers テーブルに移すと、どの正規形になりますか？', o: ['1NF', '3NF', '2NF', '非正規形'], a: 1,
        why: 'order → cust → city は推移的従属です。3NF でこれを取り除きます。' },
      { q: '正規化した後、Ana が Goa に引っ越します。変更が必要な行は何行ですか？', o: ['1', '3', '2', 'Ana の注文ごとに 1 行'], a: 0,
        why: 'Ana の都市は customers に 1 回だけ保存されています。どの注文もキーを通じてそれを参照します。' }
    ],
    tryit: {
      task: '<code>enrollments(student_id, student_name, course_id, course_title, grade)</code> を正規化してください。キーは <code>(student_id, course_id)</code> です。3NF にするための <code>CREATE TABLE</code> 文を書いてください。',
      hint: 'student_name は student_id だけに、course_title は course_id だけに依存します。両方を必要とするのは grade だけです。',
      solution: [
        'CREATE TABLE students (',
        '  student_id INT PRIMARY KEY,',
        '  student_name TEXT',
        ');',
        'CREATE TABLE courses (',
        '  course_id INT PRIMARY KEY,',
        '  course_title TEXT',
        ');',
        'CREATE TABLE enrollments (',
        '  student_id INT',
        '    REFERENCES students(student_id),',
        '  course_id INT',
        '    REFERENCES courses(course_id),',
        '  grade TEXT,',
        '  PRIMARY KEY (student_id, course_id)',
        ');'
      ].join('\n'),
      lang: 'sql'
    }
  }
});
