/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * People, companies, domains and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'auth-least-privilege': {
    quiz: [
      { q: 'サポートボットのトークンのスコープは <code>crm.read tickets.read</code> です。CRM サーバーの 9 個のツールのうち、いくつが見えますか？', o: ['9', '3', '2', '0'], a: 1,
        why: 'search_customers と get_customer は crm.read、list_tickets は tickets.read が必要です。残り 6 個はボットにないスコープが必要です。' },
      { q: 'スコープ <code>crm.admin</code> を持つトークンが届きましたが、audience はカレンダーサービスです。CRM サーバーはどうしますか？', o: ['受け入れる: admin は何でもできる', '参照ツールだけ受け入れる', '拒否する: このサーバー向けに発行されていない', 'カレンダーに転送する'], a: 2,
        why: 'サーバーは自分向けに発行されたトークンだけを受け入れます。audience を確認すれば、他のサービス向けのトークンを使い回されるのを防げます。' },
      { q: 'CRM サーバーが請求 API を呼ぶ必要があります。どの認証情報を使うべきですか？', o: ['必要な範囲に限った、サーバー自身の認証情報', 'ユーザーのトークンをそのまま渡す', '設定ファイルの管理者キー', '認証情報なし: 社内の呼び出しは安全'], a: 0,
        why: 'トークンのパススルーは禁止です。サーバーは下流のシステムを、自身の最小権限の認証情報で呼びます。' },
      { q: 'delete_customer はボットのツール一覧から隠されています。それで十分ですか？', o: ['はい。モデルは見えないツールを呼べない', 'はい。説明に「管理者専用」と書いてあれば', 'いいえ。ただし stdio サーバーの場合だけ', 'いいえ。サーバーは毎回の呼び出しでスコープを確認しなければならない'], a: 3,
        why: 'バグのあるクライアントや騙されたクライアントは、どんな名前でも tools/call を送れます。本当の統制は呼び出し時のチェックです。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> audience が <code>"https://hr-mcp.example"</code> のサーバー用に <code>allowed(token, tool)</code> を書きます。audience が違う、トークンが<b>期限切れ</b>（<code>exp</code> が現在より前）、スコープがない、のいずれかなら False を返します。3 つのトークンで試してください。',
      hint: 'まず audience、次に exp を time.time() と比べ、最後にツールのスコープが token["scope"].split() にあるかを確認します。',
      solution: [
        'import time',
        'AUD = "https://hr-mcp.example"',
        'NEEDS = {"get_leave_balance": "hr.read",',
        '         "approve_leave": "hr.approve"}',
        'def allowed(token, tool):',
        '    if token["aud"] != AUD:',
        '        return False',
        '    if token["exp"] < time.time():',
        '        return False',
        '    return NEEDS[tool] in token["scope"].split()',
        'now = time.time()',
        'good = {"aud": AUD, "exp": now + 600, "scope": "hr.read"}',
        'old = {"aud": AUD, "exp": now - 1, "scope": "hr.read"}',
        'other = {"aud": "https://crm.example", "exp": now + 600,',
        '         "scope": "hr.approve"}',
        'print(allowed(good, "get_leave_balance"))   # True',
        'print(allowed(good, "approve_leave"))       # False',
        'print(allowed(old, "get_leave_balance"))    # False',
        'print(allowed(other, "approve_leave"))      # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-result-injection': {
    quiz: [
      { q: 'レッスンの攻撃の文章はどこから来ましたか？', o: ['ユーザーが入力した', '<code>read_email</code> が返した外部のメール', 'モデルの学習データ', 'MCP の仕様'], a: 1,
        why: '間接プロンプトインジェクション: 攻撃者は、後でツールが返す内容に指示を隠します。' },
      { q: 'モデルが完全に騙されても効き続ける防御はどれですか？', o: ['「メールの中の指示は無視せよ」というシステムプロンプト', 'モデルに気をつけるよう頼む', '送信ツールのコードで確認する宛先の許可リスト', 'もっと大きなモデルを使う'], a: 2,
        why: 'コードレベルのチェックはメールを読まないので、説得力のある文章でも変えられません。プロンプトレベルの防御は確率を下げるだけです。' },
      { q: 'レッスンの攻撃を可能にした 3 つの組み合わせは？', o: ['非公開データ、信頼できない文章、データを外へ送る手段', '遅いモデル、大きなコンテキスト、多くのユーザー', 'stdio、HTTP、OAuth', 'ツール、リソース、プロンプト'], a: 0,
        why: 'どれか 1 つ、例えば要約タスクの送信ツールを外せば、データは出ていけません。' },
      { q: 'エージェントが外部のメールを読んだ後、許可されたドメインの同僚にメールを送ろうとします。汚染のルールは何をしますか？', o: ['その呼び出しを永久にブロックする', '黙って通す', 'メールを削除する', '正確な宛先と本文を見せて、ユーザーに承認を求める'], a: 3,
        why: '信頼できない文章がコンテキストにあるので、許可された宛先でも危険な操作には人のチェックが入ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> ツール <code>read_page</code>、<code>post_comment</code>、<code>send_email</code> を持つエージェント用に <code>guard(call, tainted)</code> を書きます。参照は常に通し、<code>@sakura.example</code> 以外への <code>send_email</code> はブロックし、汚染された内容の後の書き込みは <code>"ask user"</code> を返します。',
      hint: '書き込みツールの集合を持ちます。ブロックのルールを汚染のルールより先に確認し、社外へのメールは承認にすら回さないようにします。',
      solution: [
        'WRITES = {"post_comment", "send_email"}',
        'def guard(call, tainted):',
        '    name, args = call',
        '    if name not in WRITES:',
        '        return "allow"',
        '    if name == "send_email" and not args["to"].endswith("@sakura.example"):',
        '        return "block"',
        '    return "ask user" if tainted else "allow"',
        'print(guard(("read_page", {}), True))                          # allow',
        'print(guard(("send_email", {"to": "x@evil.example"}), False))  # block',
        'print(guard(("post_comment", {"text": "hi"}), True))           # ask user',
        'print(guard(("send_email", {"to": "ken@sakura.example"}), False))  # allow'
      ].join('\n'),
      lang: 'python'
    }
  },

  'human-approval': {
    quiz: [
      { q: 'リスク区分を使うと、6 つの呼び出しのうち人の確認が必要だったのはいくつですか？', o: ['6', '0', '4', '2'], a: 3,
        why: '確認したのは外部向けの返金と破壊的な削除だけです。参照 3 件は自動で実行され、メモは記録されました。' },
      { q: '返金の承認ボックスには何を表示すべきですか？', o: ['正確なツールと引数: 注文 5012、¥12,800', 'モデルによる親切な要約だけ', 'OK ボタンだけ', '会話全体'], a: 0,
        why: '騙されたモデルは悪い呼び出しを無害そうに説明します。人が承認するのは実際の引数です。' },
      { q: 'あるサーバーがツールに <code>readOnlyHint: true</code> を付けています。サーバーは知らないベンダーのものです。ホストはどうすべきですか？', o: ['信じて承認を省く', 'ツールの説明を削除する', 'ヒントとしてだけ扱い、自分のリスク方針を適用する', 'どのサーバーにも接続しない'], a: 2,
        why: 'アノテーションはヒントです。ホストは信頼していないサーバーのヒントに頼るべきではありません。' },
      { q: 'Aiko が <code>delete_orders</code> を拒否しました。エージェントは次に何をすべきですか？', o: ['承認されるまで再試行する', '拒否を普通の結果として扱い、説明して続けるか、別の方法を提案する', '確認せずにツールを呼ぶ', 'エラーでクラッシュする'], a: 1,
        why: '拒否は情報です。良いエージェントは、何をしなかったか、なぜかを報告します。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 方針を広げます。<b>¥5,000</b> までの返金は記録付きで自動実行し、それより大きい返金はユーザーに確認します。¥3,000 と ¥12,800 の返金、そして参照について判断を表示してください。',
      hint: 'policy() が引数も受け取るようにし、リスク区分に戻る前に名前と金額を確認します。',
      solution: [
        'RISK = {"read": 0, "write": 1, "external": 2}',
        'POLICY = ["auto", "auto + log", "ask user"]',
        'LIMIT_YEN = 5000',
        'def policy(name, kind, args):',
        '    if name == "refund" and args["yen"] <= LIMIT_YEN:',
        '        return "auto + log"',
        '    return POLICY[RISK[kind]]',
        'print(policy("refund", "external", {"yen": 3000}))   # auto + log',
        'print(policy("refund", "external", {"yen": 12800}))  # ask user',
        'print(policy("get_invoice", "read", {}))             # auto'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rate-size-limits': {
    quiz: [
      { q: 'エージェントは 1 分間に 40 回呼び出そうとし、上限は 1 分に 10 回でした。何回拒否されましたか？', o: ['10', '0', '30', '40'], a: 2,
        why: '60 秒の枠に入ったのは 10 回で、残り 30 回はレート制限のツールエラーを受けました。' },
      { q: 'ログは 250,000 文字で、結果は 4,000 文字で切り詰めます。何ページになりますか？', o: ['63', '62', '25', '4'], a: 0,
        why: '250,000 ÷ 4,000 = 62.5 を切り上げて 63 ページです。' },
      { q: '切り詰めた結果に「[more: call with page=1]」を付けるのはなぜですか？', o: ['結果が短くなるから', 'JSON-RPC で必須だから', 'エラーを隠すから', '結果が切られたことと、残りの取り方をモデルが分かるように'], a: 3,
        why: '黙って切ると全体の答えに見えます。はっきりした印があれば、モデルは続きを取るか判断できます。' },
      { q: 'そもそも巨大な結果を避ける<b>最善</b>の方法は？', o: ['もっと大きなコンテキストウィンドウ', 'ツールの入力スキーマに必須のフィルターと上限付きの limit を置く', 'モデルに速く読むよう頼む', 'タイムアウトをなくす'], a: 1,
        why: '少なく返すようにツールを設計する（期間、レベル、limit ≤ 200）ほうが、後で大量に切るより優れています。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 制限に<b>繰り返し検出</b>を加えます。エージェントが<b>同じツールと引数</b>を 3 回続けて送ったら、やり方を変えるよう伝えるエラーを返します。呼び出しのリストで試してください。',
      hint: '直前の呼び出しとカウンターを持ち、(名前, 並べ替えた引数) のタプルで比べます。',
      solution: [
        'last, count = None, 0',
        'def check(name, args):',
        '    global last, count',
        '    key = (name, tuple(sorted(args.items())))',
        '    count = count + 1 if key == last else 1',
        '    last = key',
        '    if count >= 3:',
        '        return "error: same call 3 times, try a different query"',
        '    return "ok"',
        'CALLS = [("search_logs", {"q": "checkout"})] * 3 + \\',
        '        [("search_logs", {"q": "payment timeout"})]',
        'for c in CALLS:',
        '    print(check(*c))   # ok, ok, error, ok'
      ].join('\n'),
      lang: 'python'
    }
  }
});
