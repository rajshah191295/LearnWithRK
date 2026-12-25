/* Database Internals track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'btree-split': {
    quiz: [
      { q: 'キーを最大 4 個持てるリーフに 10、20、30、40 が入っています。25 を挿入するとどうなりますか？', o: ['25 は拒否される', 'リーフが 10、20 と 25、30、40 に分割され、25 が親へ上がる', 'いちばん古いキー 10 が削除される', '25 はルートにだけ保存される'], a: 1,
        why: 'あふれたページは半分に分割され、新しい右ページの最初のキーが親の区切りキーになります。' },
      { q: 'B-tree が 1 段高くなるのはどんなときですか？', o: ['どれかのリーフが分割されたとき', '1,000 回挿入するごと', 'ルートが分割され、その上に新しいルートが作られたとき', 'DBA が REINDEX を実行したとき'], a: 2,
        why: '成長はいちばん上でだけ起きるので、すべてのリーフは常に同じ深さにあります。' },
      { q: 'レッスンの挿入の後、リーフは 4 個中 2 個、2 個、3 個のキーを持っています。平均充填率はいくつですか？', o: ['約 58%', '75%', '100%', '33%'], a: 0,
        why: '(2 + 2 + 3) ÷ 12 = 0.583。分割で余裕ができるので、ページが満杯になることはあまりありません。' },
      { q: '大きなテーブルで、ランダムな UUID v4 の主キーが挿入を遅くすることがあるのはなぜですか？', o: ['UUID にはインデックスを張れないから', 'UUID は常に 1 KB より長いから', '挿入時にテーブル全体のスキャンが必要になるから', '挿入のたびにランダムなリーフに入るので、多くのインデックスのページをメモリに置く必要があり、あちこちで分割が起きるから'], a: 3,
        why: '増え続けるキーなら挿入はいちばん右のリーフに集まります。UUID v7 のような時刻順の id でも、その利点のほとんどが得られます。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> レッスンの <code>insert</code> 関数（CAP = 4、リーフ <code>[10, 20, 30, 40]</code> 1 枚から開始）で 5、15、35 を挿入してください。実行する前に <code>root</code> と <code>leaves</code> を予想しましょう。',
      hint: '5 で唯一のリーフがあふれて分割されます。その後はルートをたどって 15 と 35 の行き先を見つけます。',
      solution: [
        'import bisect',
        'CAP = 4',
        'leaves, root = [[10, 20, 30, 40]], []',
        'def insert(k):',
        '    i = bisect.bisect_right(root, k)',
        '    leaf = leaves[i]',
        '    bisect.insort(leaf, k)',
        '    if len(leaf) > CAP:',
        '        mid = len(leaf) // 2',
        '        right = leaf[mid:]',
        '        del leaf[mid:]',
        '        leaves.insert(i + 1, right)',
        '        bisect.insort(root, right[0])',
        'for k in (5, 15, 35):',
        '    insert(k)',
        'print(root)    # [20]',
        'print(leaves)  # [[5, 10, 15], [20, 30, 35, 40]]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'query-planner': {
    quiz: [
      { q: '統計情報によると 1,000,000 行で、顧客 id の種類は 25,000 です。プランナーは 1 人の顧客について何行を見込みますか？', o: ['25', '40', '400', '25,000'], a: 1,
        why: '1,000,000 ÷ 25,000 = 40。顧客ごとの注文数が同じくらいだと仮定しています。' },
      { q: 'レッスンのモデルでは、Seq Scan のコストが 22,821、インデックスで 600,000 行を取ってくるコストが 2,400,012 です。どちらのプランが実行されますか？', o: ['Index Scan。インデックスは常に速いから', '両方実行し、速い方の結果を使う', 'Seq Scan。見積もりコストが低いから', 'どちらでもなく、クエリが失敗する'], a: 2,
        why: 'プランナーは見積もりが最も安いものを選びます。多くの行をランダムなページ 1 枚ずつ読むのは、順番に 1 回スキャンするよりはるかに高くつきます。' },
      { q: 'EXPLAIN ANALYZE で、見積もり行数 = 40、実際の行数 = 300,000 と出ました。最も可能性の高い原因はどれですか？', o: ['インデックスが壊れている', 'サーバーのメモリが足りない', 'クエリに構文エラーがある', '統計情報が古い（例: 一括ロードの後）'], a: 3,
        why: '見積もりと実際の差が大きいなら統計情報を疑います。ANALYZE を実行して、もう一度プランを確認しましょう。' },
      { q: 'レッスンでは、インデックスとフルスキャンの損益分岐点は一致する行がおよそ何行のときですか？', o: ['約 5,700 行（0.57%）', 'ちょうどテーブルの 50%', '40 行', '12,821 行'], a: 0,
        why: '22,821 ÷ 4 − 3 ≈ 5,702。実際のプランナーはもっと多くの要素を使いますが、選択性の低い条件ではたいていスキャンが有利です。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> 50,000 ページ、4,000,000 行のテーブルがあります。レッスンのコストモデル（順次ページ 1.0、ランダムページ 4.0、行 0.01、インデックス 3 段）で、一致する行が何行までなら Index Scan の方が安いですか？',
      hint: 'まず Seq Scan のコストを計算します。次に (3 + rows) × 4.0 < seq cost を解きます。',
      solution: [
        'PAGES, ROWS = 50_000, 4_000_000',
        'seq = PAGES * 1.0 + ROWS * 0.01      # 90000.0',
        'even = int(seq / 4.0 - 3)',
        'print(seq, even)                     # 90000.0 22497',
        'print(round(100 * even / ROWS, 2))   # 0.56 % of the table'
      ].join('\n'),
      lang: 'python'
    }
  },
  'composite-index': {
    quiz: [
      { q: 'インデックスが <code>(customer_id, created_at)</code> にあります。これを使って<b>シーク</b>できる条件はどれですか？', o: ['WHERE created_at >= \'2026-11-01\'', 'WHERE customer_id = 7 AND created_at >= \'2026-11-01\'', 'WHERE total > 1000', 'WHERE created_at = \'2026-11-03\' OR total = 990'], a: 1,
        why: '左端のプレフィックス: customer_id の等価条件、続いて created_at の範囲条件なら、ひと続きの区間になります。' },
      { q: '<code>WHERE status = ? AND created_at > ?</code> には、どちらの列順のインデックスが良いですか？', o: ['(created_at, status)', 'どちらでもよい。順序は関係ない', '(status, created_at)', '別々のインデックス 2 つの方が常に良い'], a: 2,
        why: '等価条件の列を先に、範囲条件の列を最後にします。最初の列が範囲条件だと、それより後ろの列ではシークできません。' },
      { q: '<b>インデックスオンリースキャン</b>を可能にするものは何ですか？', o: ['クエリが読むすべての列がインデックスに含まれていること', 'テーブルに主キーがないこと', 'クエリが SELECT * を使っていること', 'インデックスが単一列であること'], a: 0,
        why: '必要な列がすべてインデックスに（キーまたは INCLUDE 列として）あれば、テーブルの行を読む必要はありません。' },
      { q: 'レッスンのクエリ 1 は顧客 7 の注文 3 件に一致しました。それでもテーブルのページを 3 枚読んだのはなぜですか？', o: ['インデックスが壊れていたから', 'created_at がインデックスにないから', 'インデックスは常にテーブルを 2 回読むから', '最初のインデックスにない total が必要だったから'], a: 3,
        why: '一致するたびに total をヒープから取ってくる必要がありました。INCLUDE (total) でその読み取りがなくなります。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> あるページが <code>SELECT ordered_at, amount FROM payments WHERE shop_id = ? AND status = \'paid\' AND ordered_at >= ? ORDER BY ordered_at</code> を実行します。シークでき、PostgreSQL ではテーブルを読まずに済むインデックスを 1 つ書いてください。',
      hint: '等価条件の列を先に、次に範囲条件の列（これで ORDER BY もそのまま満たせます）、最後に返す列を INCLUDE にします。',
      solution: [
        'CREATE INDEX payments_shop_status_time',
        '  ON payments (shop_id, status, ordered_at)',
        '  INCLUDE (amount);',
        '-- shop_id, status: equality; ordered_at: range + sort',
        '-- amount in INCLUDE: index-only scan possible'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'mvcc': {
    quiz: [
      { q: 'PostgreSQL 方式の MVCC では、UPDATE は行に何をしますか？', o: ['その場でバイトを上書きする', '古いバージョンを終わらせ（xmax）、新しいバージョンを書く（xmin）', 'テーブル全体をロックする', '行を削除し、クライアントにもう一度挿入するよう求める'], a: 1,
        why: '古いバージョンはそれを必要とするスナップショットのために残り、新しいバージョンは後のトランザクションから見えます。' },
      { q: 'T200 のスナップショットは {100} です。バージョン 1 は xmin 100、xmax 201 です。T200 から見えますか？', o: ['見えない。xmax があるから', 'VACUUM の後でだけ見える', '見えない。201 は 200 より新しいから', '見える。100（スナップショットに含まれる）が作り、201（含まれない）が終わらせたから'], a: 3,
        why: 'T200 から見るとトランザクション 201 はまだ起きていないので、このバージョンはまだ生きています。' },
      { q: 'PostgreSQL で不要になった行バージョンを取り除くのは何ですか？', o: ['VACUUM（通常は autovacuum）', 'COMMIT', 'バッファプール', 'ANALYZE'], a: 0,
        why: 'VACUUM は、どのスナップショットからも見えないバージョンの領域を再利用可能にします。ANALYZE は統計情報を集めるだけです。' },
      { q: '何時間も開いたままのトランザクションが問題を起こすことがあるのはなぜですか？', o: ['すべての INSERT をブロックするから', '古い行を削除するから', 'その古いスナップショットのせいで、より新しい不要バージョンの片付けが止まり、テーブルが肥大化するから', '先行書き込みログを無効にするから'], a: 2,
        why: '片付けでは、開いているスナップショットから見える可能性のあるバージョンは残さなければなりません。古いスナップショット 1 つがデータベース全体を足止めします。' }
    ],
    tryit: {
      task: '<b>どうしますか？</b> レッスンのコードを拡張してください。T203（201 のコミット後にスナップショットを取得）が A を 420 から 300 に更新してコミットします。T200、T202、新しい T204 はそれぞれ何を読みますか？',
      hint: 'バージョン 2 の xmax を 203 にし、xmin 203 のバージョン 3 を追加し、committed に 203 を加えます。T202 のスナップショットは 203 のコミット前に取られています。',
      solution: [
        'versions = [{"val": 500, "xmin": 100, "xmax": 201},',
        '            {"val": 420, "xmin": 201, "xmax": None}]',
        'committed = {100, 201}',
        'def visible(v, snap):',
        '    return v["xmin"] in snap and v["xmax"] not in snap',
        'def read(snap):',
        '    return [v["val"] for v in versions if visible(v, snap)]',
        's200, s202 = {100}, {100, 201}',
        'versions[1]["xmax"] = 203',
        'versions.append({"val": 300, "xmin": 203, "xmax": None})',
        'committed.add(203)',
        's204 = set(committed)',
        'print(read(s200), read(s202), read(s204))  # [500] [420] [300]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
