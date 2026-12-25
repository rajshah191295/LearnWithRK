/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * People, companies, incidents and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'company-data': {
    quiz: [
      { q: 'Hoshi Logistics は 6 つのデータソースを分類しました。フェーズ 1 でつないだのはいくつですか？', o: ['6', '5', '4', '2'], a: 2,
        why: '人事ファイルと給与は対象外（機密度が最も高く、不要）、売上予測は後回しなので、6 つのうち 4 つをつなぎます。' },
      { q: '大阪支店のユーザーが顧客についてアシスタントに尋ねます。CRM には 1,200 件あります。アシスタントは何件見られるべきですか？', o: ['1,200 件すべて。答えが完全になるように', 'そのユーザーがもともと見られる 310 件', '0 件: 顧客データは決して許可しない', '最初の 100 件だけ'], a: 1,
        why: 'サーバーはユーザーとして振る舞い、その人の通常の権限を適用します。アシスタントがその人以上に見ることはありません。' },
      { q: '電話番号はどこでマスクすべきですか？', o: ['サーバーで、データが出ていく前に', 'モデルのシステムプロンプトで', '回答後のチャット UI で', 'どこでもしない: 監査ログに必要'], a: 0,
        why: 'データがモデルに届くと、どの答えにも現れ得ます。発生源でマスクします。' },
      { q: '各呼び出しの監査ログに入れるべきものは？', o: ['何も入れない: ログはプライバシーのリスク', 'エラーだけ', 'マスクしていない行全体', '誰がどのツールを、どの引数で呼び、何行返ったか'], a: 3,
        why: 'これで「アシスタントが誰のために何を読んだか」に、個人データそのものを写さずに答えられます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>{name: class}</code> を受け取り、3 つのリストを返す <code>plan(sources)</code> を書きます: <b>connect</b>（public、internal）、<b>review</b>（confidential: 所有者の承認、マスク、ユーザーごとのアクセスが必要）、<b>exclude</b>（restricted）。5 つのデータソースで実行してください。',
      hint: '分類から振り分け先への辞書を使うと短くなります。データソースを順に見て、名前をそれぞれの振り分け先に追加します。',
      solution: [
        'BUCKET = {"public": "connect", "internal": "connect",',
        '          "confidential": "review", "restricted": "exclude"}',
        'def plan(sources):',
        '    out = {"connect": [], "review": [], "exclude": []}',
        '    for name, cls in sources.items():',
        '        out[BUCKET[cls]].append(name)',
        '    return out',
        'print(plan({"faq": "public", "wiki": "internal",',
        '            "crm": "confidential", "payroll": "restricted",',
        '            "tracking": "internal"}))',
        '# connect: faq, wiki, tracking · review: crm · exclude: payroll'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-descriptions': {
    quiz: [
      { q: 'モデルはツールを選ぶのに何を使いますか？', o: ['ツールのソースコード', 'サーバーのログファイル', '渡された名前、説明、入力スキーマ', '各ツールが過去に使われた回数'], a: 2,
        why: 'モデルに見えるのはそれだけです。名前や説明があいまいだと、推測するしかありません。' },
      { q: 'レッスンの評価で、書き直し後にスコアはどう変わりましたか？', o: ['3 / 8 から 8 / 8 に', '0 / 8 から 4 / 8 に', '8 / 8 から 3 / 8 に', '3 / 8 のまま'], a: 0,
        why: 'あいまいなツールでは代役のモデルが照合できるものがなく、最初のツールに頼りました。明確な説明はすべての依頼に合いました。' },
      { q: '配達日変更のツールに最も良い説明はどれですか？', o: ['「操作を実行します。」', '「配達ツール。」', '「配達システムの内容を変更します。」', '「配達を別の日に移します。顧客が日付の変更を求めたときだけ使います。」'], a: 3,
        why: '何をするか、いつ使うかを言っているので、いつ使う<b>べきでない</b>かもモデルに伝わります。' },
      { q: 'チームがツールの説明を 3 つ変えました。次に何をすべきですか？', o: ['何もしない: 説明はただのコメント', 'ツール選択の評価セットを再実行する', 'モデルを再学習する', 'テストせずに古いツールを削除する'], a: 1,
        why: '説明はモデルの振る舞いを変えるので、コードと同じように扱います。前後で測定します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 弱いツール定義を指摘する <code>lint(tool)</code> を書きます: アンダースコアのない名前（verb_noun でない）、40 文字未満の説明、説明のないパラメーター。<code>query</code> と <code>get_invoice</code> で実行してください。',
      hint: '問題の文字列のリストを返します。空のリストならそのツールは合格です。',
      solution: [
        'def lint(tool):',
        '    probs = []',
        '    if "_" not in tool["name"]:',
        '        probs.append("name is not verb_noun")',
        '    if len(tool["description"]) < 40:',
        '        probs.append("description too short")',
        '    for p, spec in tool["inputSchema"]["properties"].items():',
        '        if not spec.get("description"):',
        '            probs.append(f"parameter {p} has no description")',
        '    return probs',
        'query = {"name": "query", "description": "Runs a query.",',
        '         "inputSchema": {"properties": {"q": {"type": "string"}}}}',
        'invoice = {"name": "get_invoice",',
        '  "description": "Get one invoice by number: amount, due date and paid or not.",',
        '  "inputSchema": {"properties": {"number": {"type": "string",',
        '     "description": "Invoice number, e.g. INV-88"}}}}',
        'print(lint(query))     # 3 problems',
        'print(lint(invoice))   # []'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-incident': {
    quiz: [
      { q: 'DELETE は 1,240 件のアカウントに一致しました。実際の顧客は何件でしたか？', o: ['62', '1,240', '1,178', '100'], a: 2,
        why: '1,240 − テスト用 62 件 = たまたまアドレスに “test” を含んでいた実際の顧客 1,178 件。' },
      { q: 'このポストモーテムの「ブレームレス（非難しない）」とはどういう意味ですか？', o: ['誰も何も間違えていない', '人の代わりにモデルを責める', 'インシデントを記録しない', '罰する人ではなく、被害を許したシステムの条件を探す'], a: 3,
        why: '人もモデルも間違えます。役に立つ問いは、なぜシステムが 1 つの間違いを障害にしてしまったのか、です。' },
      { q: '何が起こり得るか<b>そのもの</b>を変える対策はどれですか？', o: ['run_sql を、本番を拒否し件数に上限のある専用の削除ツールに置き換える', 'システムプロンプトに「気をつけて」と加える', 'もっと大きなモデルを使う', 'Ken にもっと正確な依頼を書くよう頼む'], a: 0,
        why: 'ツールと権限の厳しい制限は、依頼やモデルが間違っていても効きます。プロンプトは確率を下げるだけです。' },
      { q: '10:03 の削除から 13:15 の復旧まで、影響はどれくらい続きましたか？', o: ['38 分', '3 時間 12 分', '1 時間 2 分', '2 時間 10 分'], a: 1,
        why: '13:15 − 10:03 = 192 分 = 3 時間 12 分。検知だけで 38 分かかり、しかも顧客からの連絡でした。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 本番前チェックリスト用に <code>review_tool(tool)</code> を書きます。ツールが<b>自由形式のコード</b>（sql、query、command という名前のパラメーター）を受け取る、<b>既定の環境が prod</b>、破壊的なのに<b>最大件数がない</b>、のときに警告を返します。古い run_sql ツールで試してください。',
      hint: 'パラメーター名、"env" パラメーターの "default"、そして "destructive" フラグと "max" 項目の組み合わせを見ます。',
      solution: [
        'def review_tool(t):',
        '    warn = []',
        '    params = t["params"]',
        '    if {"sql", "query", "command"} & set(params):',
        '        warn.append("free-form code parameter")',
        '    if params.get("env", {}).get("default") == "prod":',
        '        warn.append("defaults to production")',
        '    if t.get("destructive") and "max" not in t:',
        '        warn.append("destructive without a max count")',
        '    return warn',
        'run_sql = {"name": "run_sql", "destructive": True,',
        '           "params": {"sql": {}, "env": {"default": "prod"}}}',
        'print(review_tool(run_sql))   # 3 warnings'
      ].join('\n'),
      lang: 'python'
    }
  }
});
