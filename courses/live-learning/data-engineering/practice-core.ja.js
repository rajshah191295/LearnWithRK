/* Data Engineering track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'pipelines': {
    quiz: [
      { q: 'データパイプラインの古典的な 3 つのステップを、順番に並べたものはどれですか？', o: ['ロード、抽出、変換', '抽出、変換、ロード', '学習、テスト、デプロイ', 'クエリ、キャッシュ、レポート'], a: 1,
        why: '抽出はソースから読み込み、変換はルールを適用し、ロードは結果をターゲットに書き込みます。' },
      { q: 'レッスンでは、6 行のうち 1 行の金額が “n/a” でした。パイプラインはどうしましたか？', o: ['0 としてロードした', '実行全体を停止した', '除外して、実行ログで件数を数えた', '平均価格を推測した'], a: 2,
        why: 'その行は除外され、ログには読み込み 6 = ロード 5 + 除外 1 と表示されたので、何も黙って消えてはいません。' },
      { q: '変換で 12.50 を 1250 セントにしたのはなぜですか？', o: ['整数は正確に合計でき、浮動小数点数は 1 セント未満の誤差が出ることがあるから', 'セントのほうがドルよりディスク容量が小さいから', 'SQL は小数を保存できないから', 'ダッシュボードは整数しか表示しないから'], a: 0,
        why: '2 進の浮動小数点数は、ほとんどの小数を正確に表せません。整数のセント（または decimal 型）なら、金額の合計を正確に保てます。' },
      { q: '単発のスクリプトをパイプラインに変えるものは何ですか？', o: ['Python で書くこと', 'データベースを使うこと', '速くすること', 'スケジュールに従って、毎回同じ方法で、ログ付きで自動実行すること'], a: 3,
        why: '自動化、再現性、可観測性です。スケジューラーが実行し、毎回同じ手順に従い、ログで何が起きたかがわかります。' }
    ],
    tryit: {
      task: '各金額をセントに変換し、行を <b>good</b> と <b>bad</b> に分け、good の行と、<code>read</code>、<code>loaded</code>、<code>rejected</code> を含むログを返す <code>run(rows)</code> を書いてください。read = loaded + rejected を確かめる <code>assert</code> も追加します。レッスンの 6 件の注文では、ログは 6 / 5 / 1、売上は 6050 セントになるはずです。',
      hint: 'レッスンの <code>to_cents()</code> を再利用しましょう。“n/a” のようなテキストには <code>None</code> を返します。1 回ループして <code>good</code> か <code>bad</code> に追加し、リストの長さからログを作ります。',
      solution: [
        'ROWS = [("o1", "12.50"), ("o2", "8.00"),',
        '        ("o3", "n/a"), ("o4", "20.25"),',
        '        ("o5", "4.75"), ("o6", "15.00")]',
        '',
        'def to_cents(text):',
        '    try:',
        '        return round(float(text) * 100)',
        '    except ValueError:',
        '        return None',
        '',
        'def run(rows):',
        '    good, bad = [], []',
        '    for oid, amount in rows:',
        '        c = to_cents(amount)',
        '        if c:',
        '            good.append((oid, c))',
        '        else:',
        '            bad.append(oid)',
        '    log = {"read": len(rows),',
        '           "loaded": len(good),',
        '           "rejected": len(bad)}',
        '    n = len(good) + len(bad)',
        '    assert log["read"] == n   # none lost',
        '    return good, log',
        '',
        'good, log = run(ROWS)',
        'print(log)            # 6 read, 5, 1',
        'print(sum(c for _, c in good))   # 6050'
      ].join('\n'),
      lang: 'python'
    }
  },

  'etl-elt': {
    quiz: [
      { q: '<b>ELT</b> では、変換はどこで実行されますか？', o: ['ソースシステム上', '生データをロードした後、ウェアハウスの中', 'ダッシュボードの中', '抽出の前'], a: 1,
        why: 'ELT はまず生データをロードし、その後ウェアハウスの中で（通常は SQL で）変換します。' },
      { q: 'データのロード後に円のレートが訂正されました。ELT が合計を簡単に直せたのはなぜですか？', o: ['ELT はより高速なデータベースを使うから', 'ELT は為替レートを使わないから', '元の金額がまだ保存されていたので、SQL を再実行するだけでよかったから', 'ELT は自動的に再抽出するから'], a: 2,
        why: '生データを残しておけば、ルールが変わっても変換を再実行するだけで済みます。' },
      { q: '<b>ETL</b> を選ぶ妥当な理由はどれですか？', o: ['個人データを、ウェアハウスに届く前に削除しなければならない', 'ビジネスルールが毎週変わる', '生データの履歴をすべて残したい', 'ウェアハウスに安価な計算資源が豊富にある'], a: 0,
        why: 'ETL なら取り込みの途中で機密フィールドをフィルターやマスキングできるので、それらがウェアハウスに着地することはありません。' },
      { q: 'ELT に伴うリスクはどれですか？', o: ['合計を二度と再計算できない', '変換を Python で書かなければならない', '生テーブルが機密データを含み得るので、最終テーブルと同じ保護が必要になる', '複数の通貨を扱えない'], a: 2,
        why: '生データは個人情報のフィールドも含めて届いたままの形で残るので、アクセスルールは raw レイヤーもカバーする必要があります。' }
    ],
    tryit: {
      task: '小さな ELT ステップを作りましょう。4 件の生の注文を SQLite にロードし、<code>raw</code> から SQL で <code>fx</code> テーブルと <code>usd</code> テーブルを（再）作成して USD の合計を返す <code>rebuild(rates)</code> を書いてください。JPY 0.0065、続いて 0.0070 で呼び出すと、生データを再ロードせずに 49.75 と 52.0 が得られるはずです。',
      hint: '各 <code>CREATE TABLE</code> の前に <code>DROP TABLE IF EXISTS</code> を使えば、ステップを何度でも実行できます。<code>CREATE TABLE usd AS SELECT …</code> で <code>raw</code> と <code>fx</code> を通貨で結合します。',
      solution: [
        'import sqlite3',
        'RAW = [("o1", 12.00, "USD"),',
        '       ("o2", 1500, "JPY"),',
        '       ("o3", 8.50, "USD"),',
        '       ("o4", 3000, "JPY")]',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE raw(id, amt, cur)")',
        'db.executemany("INSERT INTO raw"',
        '               " VALUES (?, ?, ?)", RAW)',
        '',
        'def rebuild(rates):',
        '    db.execute("DROP TABLE IF EXISTS fx")',
        '    db.execute("CREATE TABLE fx(cur, rate)")',
        '    db.executemany("INSERT INTO fx"',
        '                   " VALUES (?, ?)",',
        '                   rates.items())',
        '    db.execute("DROP TABLE IF EXISTS usd")',
        '    db.execute("CREATE TABLE usd AS"',
        '               " SELECT id, amt * rate AS v"',
        '               " FROM raw"',
        '               " JOIN fx USING (cur)")',
        '    q = "SELECT ROUND(SUM(v), 2) FROM usd"',
        '    return db.execute(q).fetchone()[0]',
        '',
        'print(rebuild({"USD": 1, "JPY": 0.0065}))',
        'print(rebuild({"USD": 1, "JPY": 0.0070}))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'file-formats': {
    quiz: [
      { q: '同じ 8 行なのに、JSON Lines ファイル（346 バイト）が CSV ファイル（149 バイト）より大きかったのはなぜですか？', o: ['JSON は圧縮されているから', '各行でキー名を繰り返すから', 'CSV は一部の行を落とすから', 'JSON は数値をテキストとして保存するから'], a: 1,
        why: 'CSV は列名をヘッダーに 1 回だけ書きます。JSON Lines は "id"、"day"、"amt" を毎行書きます。' },
      { q: '3 列 8 行に対して SUM(amt) を計算するクエリがあります。<b>列指向</b>のリーダーが触れる必要がある値はいくつですか？', o: ['24', '3', '8', '1'], a: 2,
        why: '必要なのは amt 列だけなので 8 個です。行指向ファイルなら 8 × 3 = 24 個すべてをスキャンします。' },
      { q: 'ファイルは <code>day=2026-12-02/</code> のようなフォルダーに保存されています。パーティションプルーニングの恩恵を受けるクエリはどれですか？', o: ['WHERE day = \'2026-12-02\'', 'WHERE amt > 500', 'ORDER BY id', 'フィルターなしの SELECT COUNT(*)'], a: 0,
        why: 'プルーニングは、フィルターがパーティションキーにかかっているときだけ効きます。エンジンは day が一致し得ないフォルダーを読み飛ばします。' },
      { q: '注文 ID でパーティション分割するのが、たいてい悪い考えなのはなぜですか？', o: ['注文 ID は秘密だから', 'CSV ファイルが大きくなるから', '小さなファイルが膨大な数でき、一覧取得やオープンが遅くなるから', '列指向フォーマットは ID を保存できないから'], a: 2,
        why: '各パーティションは少なくとも 1 つのファイルになります。何百万もの小さなファイルは、中身のデータ以上にオーバーヘッドのコストがかかります。' }
    ],
    tryit: {
      task: '8 件の注文を、<code>day=&lt;day&gt;/part-0.jsonl</code> をキーとする JSON Lines の「ファイル」にグループ化する <code>partition(rows)</code> を書いてください（dict で構いません）。次に、フォルダーが一致しないファイルをすべて読み飛ばし、<code>(rows_read, total)</code> を返す <code>revenue(files, day)</code> を書きます。2026-12-02 なら <code>(2, 1290)</code> になるはずです。',
      hint: '<code>defaultdict(str)</code> を使い、正しいキーに <code>json.dumps(rec) + "\\n"</code> を追加します。<code>revenue</code> では、行を読む前に <code>path.startswith(f"day={day}/")</code> を確認します。',
      solution: [
        'import json',
        'from collections import defaultdict',
        'ROWS = [(1, "2026-12-01", 1200),',
        '        (2, "2026-12-01", 800),',
        '        (3, "2026-12-01", 450),',
        '        (4, "2026-12-02", 990),',
        '        (5, "2026-12-02", 300),',
        '        (6, "2026-12-03", 700),',
        '        (7, "2026-12-03", 1500),',
        '        (8, "2026-12-03", 260)]',
        '',
        'def partition(rows):',
        '    files = defaultdict(str)',
        '    for i, day, amt in rows:',
        '        rec = dict(id=i, day=day, amt=amt)',
        '        key = f"day={day}/part-0.jsonl"',
        '        files[key] += json.dumps(rec) + "\\n"',
        '    return files',
        '',
        'def revenue(files, day):',
        '    read, total = 0, 0',
        '    want = f"day={day}/"',
        '    for path, text in files.items():',
        '        if not path.startswith(want):',
        '            continue             # pruned',
        '        for line in text.splitlines():',
        '            read += 1',
        '            total += json.loads(line)["amt"]',
        '    return read, total',
        '',
        'files = partition(ROWS)',
        'print(sorted(files))           # 3 folders',
        '# -> (2, 1290)',
        'print(revenue(files, "2026-12-02"))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
