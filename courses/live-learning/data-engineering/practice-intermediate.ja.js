/* Data Engineering track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'orchestration': {
    quiz: [
      { q: 'DAG の「非巡回（acyclic）」は何を保証しますか？', o: ['タスクが決して失敗しない', 'ループがないので、正しい実行順序が必ず存在する', 'すべてのタスクが並列に実行される', 'タスクが固定時刻に実行される'], a: 1,
        why: '循環がなければ、トポロジカルソートで各タスクを必ず、それが必要とするタスクの後に並べられます。' },
      { q: 'ext_custs が 3 回の試行すべてで失敗しました。それを必要とする build_sales はどうなるべきですか？', o: ['前日のデータでとにかく実行する', '空の顧客テーブルで実行する', 'スキップし、作りかけの結果を公開しない', '代わりに ext_orders をリトライする'], a: 2,
        why: '下流のタスクはスキップされます（upstream failed）。入力が欠けたまま作ったレポートを公開するのは、遅れて公開するより悪いことです。' },
      { q: 'レッスンの再実行で、再び実行されたのはどのタスクですか？', o: ['5 つすべて', 'report だけ', 'ext_orders と clean_orders', '失敗したタスクとその後続のタスクだけ'], a: 3,
        why: 'その日すでに ok だったタスクはそのまま残り、ext_custs、build_sales、report が実行されました。' },
      { q: 'オーケストレーションされたパイプラインで、タスクがべき等でなければならないのはなぜですか？', o: ['リトライ、再実行、バックフィルでは、同じ日に対して同じタスクがもう一度実行されるから', 'DAG を非巡回にするから', 'オーケストレーターは SQL タスクしか受け付けないから', 'ログが不要になるから'], a: 0,
        why: 'オーケストレーターはタスクを頻繁に再実行します。2 回実行して結果が変わる（重複する）なら、リトライのたびにデータが壊れます。' }
    ],
    tryit: {
      task: '実行順序を返し、循環があればエラーを送出する <code>topo(dag)</code> を（<code>graphlib</code> を使わずに）書いてください。次に、各タスクを <code>ok</code>、<code>failed</code>（<code>broken</code> に含まれる場合）、<code>skipped</code>（必要なタスクのどれかが ok でない場合）とマークし、<code>state</code> ですでに ok のタスクは維持する <code>run(dag, broken, state)</code> を書きます。<code>ext_custs</code> を壊してから、何も壊さずに再実行してください。',
      hint: '必要なタスクがすべて完了したタスクを繰り返し選びます：<code>set(dag[t]) &lt;= done</code>。準備できたタスクがないのにタスクが残っていれば、循環があります。<code>run</code> では「すでに ok」、次に「必要なタスクが ok でない」、次に「broken」の順に確認します。',
      solution: [
        'DAG = {"ext_orders": [], "ext_custs": [],',
        '       "clean_orders": ["ext_orders"],',
        '       "build_sales": ["clean_orders",',
        '                       "ext_custs"],',
        '       "report": ["build_sales"]}',
        '',
        'def topo(dag):',
        '    done, order = set(), []',
        '    while len(order) < len(dag):',
        '        ready = [t for t in dag',
        '                 if t not in done',
        '                 and set(dag[t]) <= done]',
        '        if not ready:',
        '            raise ValueError("cycle")',
        '        done.update(ready)',
        '        order += ready',
        '    return order',
        '',
        'def run(dag, broken, state=None):',
        '    state = dict(state or {})',
        '    for t in topo(dag):',
        '        if state.get(t) == "ok":',
        '            continue',
        '        if any(state.get(d) != "ok"',
        '               for d in dag[t]):',
        '            state[t] = "skipped"',
        '        elif t in broken:',
        '            state[t] = "failed"',
        '        else:',
        '            state[t] = "ok"',
        '    return state',
        '',
        'day = run(DAG, {"ext_custs"})',
        'print(day)    # sales + report skipped',
        'print(run(DAG, set(), day))   # all ok'
      ].join('\n'),
      lang: 'python'
    }
  },

  'star-schema': {
    quiz: [
      { q: 'ファクトテーブルの<b>粒度</b>とは何ですか？', o: ['列の数', '実行されるデータベースエンジン', '1 行が何を意味するか（例：注文明細 1 行）', 'ロードされる頻度'], a: 2,
        why: '粒度は最初に決めます。どのディメンションとメジャーがそのテーブルに属するかが、それで決まります。' },
      { q: 'ファクトテーブルではなく<b>ディメンション</b>テーブルに属する列はどれですか？', o: ['商品カテゴリー', '販売数量', '販売金額', 'store_key'], a: 0,
        why: 'カテゴリーのような説明的な属性はディメンションに置きます。ファクトはキーと数値のメジャーを持ちます。' },
      { q: '行をまたいで SUM するのが安全<b>ではない</b>メジャーはどれですか？', o: ['販売金額', '数量', '単価', '出荷した品目数'], a: 2,
        why: '単価は加算できません。異なる明細の価格を足しても意味がありません。平均をとるか、合計金額を合計数量で割ります。' },
      { q: '店舗が新しい地域に移りました。SCD <b>タイプ 2</b> では、先月の売上はどうなりますか？', o: ['新しい地域に移る', '削除される', '両方の地域にコピーされる', '古い店舗の行を保ち、引き続き古い地域で集計される'], a: 3,
        why: 'タイプ 2 は古いディメンションの行を閉じ、新しいキーで新しい行を追加します。過去のファクトは古いキーを指すので、履歴は当時のまま残ります。' }
    ],
    tryit: {
      task: '6 行のフラットな注文明細を、素の Python で小さなスタースキーマに変換しましょう。新しい (product, category) と (city, region) のそれぞれに<b>サロゲートキー</b> 1、2、3… を付け、キーとメジャーからなるファクト行を作り、(category, region) ごとの売上を計算します。商品 3 つ、店舗 2 つ、Drinks/East = 2100 になるはずです。',
      hint: '<code>dim.setdefault(value, len(dim) + 1)</code> は既存のキーを返すか、次のキーを作ります。レポートでは各ディメンションを反転し（<code>key → value</code>）、金額を <code>defaultdict(int)</code> に加算します。',
      solution: [
        'from collections import defaultdict',
        'FLAT = [("12-01", "Tea", "Drinks",',
        '         "Osaka", "West", 2, 600),',
        '        ("12-01", "Mochi", "Snacks",',
        '         "Tokyo", "East", 3, 600),',
        '        ("12-02", "Coffee", "Drinks",',
        '         "Osaka", "West", 1, 450),',
        '        ("12-02", "Tea", "Drinks",',
        '         "Tokyo", "East", 4, 1200),',
        '        ("12-03", "Mochi", "Snacks",',
        '         "Osaka", "West", 5, 1000),',
        '        ("12-03", "Coffee", "Drinks",',
        '         "Tokyo", "East", 2, 900)]',
        '',
        'def key_for(dim, v):         # 1, 2, 3 ...',
        '    return dim.setdefault(v, len(dim) + 1)',
        '',
        'products, stores, facts = {}, {}, []',
        'for d, nm, cat, city, reg, q, amt in FLAT:',
        '    p = key_for(products, (nm, cat))',
        '    s = key_for(stores, (city, reg))',
        '    facts.append((d, p, s, q, amt))',
        '',
        'prod = {k: v for v, k in products.items()}',
        'store = {k: v for v, k in stores.items()}',
        'rev = defaultdict(int)',
        'for d, p, s, q, amt in facts:',
        '    rev[prod[p][1], store[s][1]] += amt',
        'print(len(products), len(stores))  # 3 2',
        'print(dict(rev))  # Drinks/East: 2100 ...'
      ].join('\n'),
      lang: 'python'
    }
  },

  'incremental-loads': {
    quiz: [
      { q: 'ウォーターマークは 09:50 です。次の増分実行で読むのは、ソースのどの行ですか？', o: ['すべての行', 'updated &gt; 09:50 の行', 'id &gt; 5 の行だけ', '09:50 以降に削除された行だけ'], a: 1,
        why: 'ウォーターマークは、ロード済みの最新の変更を示します。新しい行も編集された行も、より新しい updated 時刻を持ちます。' },
      { q: '単純な INSERT のロードを、同じ 3 つの変更行に対して 2 回実行しました。どうなりますか？', o: ['ターゲットに重複した行ができる', '何も起きない：データベースは重複を無視する', '2 回目の実行が安全に失敗する', 'ウォーターマークがリセットされる'], a: 0,
        why: 'キーによる upsert がないと、実行のたびに行が再び追加されます。レッスンでは、これで正しい 7 行が 11 行になりました。' },
      { q: 'ロードにとって「べき等」とはどういう意味ですか？', o: ['1 日 1 回しか実行されない', '決して失敗しない', '毎回すべての行をロードする', '2 回実行しても、1 回実行したときと同じ結果になる'], a: 3,
        why: 'べき等なロードなら、リトライ、再実行、バックフィルが安全になります。' },
      { q: 'なぜウォーターマークをデータと同じトランザクションで保存するのですか？', o: ['速いから', 'クラッシュしても両方とも変わらず、リトライで同じ行を再び読めるようにするため', 'ウォーターマークを省略できるようにするため', 'SQLite がそれを要求するため'], a: 1,
        why: 'ウォーターマークだけがデータなしで進むと、行は永久にスキップされます。ウォーターマークなしでデータだけが着地すると、べき等でないロードでは行が重複します。' }
    ],
    tryit: {
      task: 'dict で増分ロードをシミュレーションしましょう。<code>SRC</code> は id → (amount, updated) の対応です。ウォーターマークより新しい行を読み、<code>target</code> に upsert し、データとウォーターマークを<b>一緒に</b>保存する（<code>crash</code> なら何も保存しない）<code>run(crash=False)</code> を書いてください。1 回ロードし、ソースを変更し、1 回クラッシュさせ、その後 2 回実行します。最終的に 7 行・合計 3150 になり、最後の実行で読む行は 0 になるはずです。',
      hint: '新しい行を updated 時刻でソートします。新しいターゲットはコピー（<code>dict(target)</code>）の上に作り、最後に <code>target</code> とウォーターマークをまとめて置き換えます。それがあなたの「トランザクション」です。',
      solution: [
        'SRC = {1: (500, "09:00"), 2: (300, "09:15"),',
        '       3: (700, "09:30"), 4: (200, "09:40"),',
        '       5: (450, "09:50")}',
        'target, state = {}, {"wm": ""}',
        '',
        'def run(crash=False):',
        '    rows = sorted((r[1], k, r[0])',
        '                  for k, r in SRC.items()',
        '                  if r[1] > state["wm"])',
        '    new = dict(target)',
        '    for ts, k, amt in rows:',
        '        new[k] = (amt, ts)       # upsert',
        '    if crash:',
        '        return len(rows)     # nothing saved',
        '    target.clear(); target.update(new)',
        '    if rows:',
        '        state["wm"] = rows[-1][0]',
        '    return len(rows)',
        '',
        'run()                           # 5 rows',
        'SRC[3] = (750, "10:30")',
        'SRC[6] = (600, "10:20")',
        'SRC[7] = (350, "10:40")',
        'run(crash=True)',
        'print(run(), run())             # 3 0',
        'total = sum(a for a, _ in target.values())',
        'print(len(target), total)       # 7 3150'
      ].join('\n'),
      lang: 'python'
    }
  }
});
