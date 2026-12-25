/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'first-mcp-server': {
    quiz: [
      { q: '存在しないコード <code>"KT-999"</code> で <code>check_stock</code> が呼ばれました。サーバーは何を返すべきですか？', o: ['JSON-RPC エラー -32601「Method not found」', '<code>isError: true</code> と「unknown SKU KT-999」のようなメッセージ付きの結果', '何も返さない', '空の成功結果'], a: 1,
        why: 'リクエストは正しく、ツールが実行中に失敗しました。isError 付きの結果で伝えれば、モデルはメッセージを読んで立ち直れます。' },
      { q: 'クライアントが、サーバーの対応していない <code>tools/delete</code> を送りました。正しい応答は？', o: ['isError: true の結果', '接続を閉じる', 'コード -32601 の JSON-RPC エラー', '通知'], a: 2,
        why: '未知のメソッドはプロトコルの問題なので、JSON-RPC のエラーオブジェクトを返します。-32601 は「メソッドが見つからない」の標準コードです。' },
      { q: '<code>id</code> のないメッセージが届きました。サーバーはどうしますか？', o: ['通知として扱う: 必要なら動くが、返信はしない', 'id 0 で返信する', 'id がないのでエラーで返信する', '以降のメッセージをすべて無視する'], a: 0,
        why: 'id のないメッセージは通知です。レスポンスは id で照合されるので、返信する相手がいません。' },
      { q: 'レッスンで、モデルが読むツールの<b>説明</b>になるのは何ですか？', o: ['ファイル名', 'SKU の一覧', 'JSON-RPC の id', '関数の docstring'], a: 3,
        why: 'デコレーターが関数を登録し、tools/list がその docstring を説明として送ります。モデルに向けて、ツールが何をし、いつ使うかを書きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> レッスンのサーバーに、在庫が <code>limit</code> 未満の SKU をすべて返す 2 つ目のツール <code>list_low_stock(limit)</code> を加えます。そして <code>limit = 5</code> で <code>handle()</code> 経由で呼び、テキストを表示してください。',
      hint: '新しい関数を @tool で装飾します。handle() の変更は要りません。メッセージはレッスンの最後の print と同じように作り、name を "list_low_stock" にします。',
      solution: [
        'STOCK = {"KT-100": 42, "KT-200": 0, "KT-300": 3}',
        'TOOLS = {}',
        'def tool(fn):',
        '    TOOLS[fn.__name__] = fn',
        '    return fn',
        '@tool',
        'def list_low_stock(limit):',
        '    """SKUs with fewer than `limit` units."""',
        '    low = [s for s, n in STOCK.items() if n < limit]',
        '    return ", ".join(low) or "none"',
        'def handle(msg):',
        '    p = msg["params"]',
        '    text = TOOLS[p["name"]](**p["arguments"])',
        '    return {"jsonrpc": "2.0", "id": msg["id"],',
        '            "result": {"content": [',
        '                {"type": "text", "text": text}]}}',
        'r = handle({"jsonrpc": "2.0", "id": 9, "method": "tools/call",',
        '            "params": {"name": "list_low_stock",',
        '                       "arguments": {"limit": 5}}})',
        'print(r["result"]["content"][0]["text"])   # KT-200, KT-300'
      ].join('\n'),
      lang: 'python'
    }
  },

  'input-schemas': {
    quiz: [
      { q: 'レッスンの 5 つの呼び出しのうち、受理されたのはいくつですか？', o: ['5', '4', '1', '0'], a: 2,
        why: '通ったのは {"sku": "KT-100", "qty": 3} だけです。他は、項目の欠落、型の間違い、上限超え、パターン不一致でした。' },
      { q: 'ツールは qty に <code>"maximum": 100</code> を公開しています。それでもサーバーで確認するのはなぜですか？', o: ['スキーマは案内であって、どのクライアントも何でも送れるから', 'JSON Schema には maximum がないから', 'インスペクターが必要とするから', '必要ない'], a: 0,
        why: 'モデルはスキーマを読んでも 500 を送ることがあり、他のクライアントはまったく読まないかもしれません。サーバーが最後の防衛線です。' },
      { q: 'モデルが呼び出しを直すのに最も役立つエラー文は？', o: ['「入力が不正です」', '「エラー 400」', '「問題が発生しました」', '「qty は 1 から 100 まで」'], a: 3,
        why: '項目名と正しい範囲を伝えるので、モデルは再試行で何を変えればよいか正確に分かります。' },
      { q: '<code>"additionalProperties": false</code> は何をしますか？', o: ['すべての項目を任意にする', 'スキーマにない項目を拒否する', 'どんな型でも許す', 'モデルからツールを隠す'], a: 1,
        why: '未知の項目がすり抜けるのを防ぎます。例えばモデルが "force": true をでっち上げる場合です。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>book_room(room, hours)</code> のスキーマとチェッカーを書きます。room は <code>"Fuji"</code>、<code>"Kyoto"</code>、<code>"Nara"</code> のいずれか（<b>enum</b>）、hours は 1 から 4 の整数です。3 つの呼び出しで試し、メッセージを表示してください。',
      hint: 'スキーマで "enum": [...] を使い、in で含まれるか確認します。最初に見つかった問題か "accepted" を返します。',
      solution: [
        'SCHEMA = {"type": "object", "properties": {',
        '    "room": {"type": "string", "enum": ["Fuji", "Kyoto", "Nara"]},',
        '    "hours": {"type": "integer", "minimum": 1, "maximum": 4}},',
        '  "required": ["room", "hours"]}',
        'def check(a):',
        '    for k in SCHEMA["required"]:',
        '        if k not in a: return f"missing {k}"',
        '    rooms = SCHEMA["properties"]["room"]["enum"]',
        '    if a["room"] not in rooms:',
        '        return "room must be one of " + ", ".join(rooms)',
        '    if type(a["hours"]) is not int or not 1 <= a["hours"] <= 4:',
        '        return "hours must be an integer from 1 to 4"',
        '    return "accepted"',
        'for c in [{"room": "Fuji", "hours": 2},',
        '          {"room": "Osaka", "hours": 2},',
        '          {"room": "Nara", "hours": 6}]:',
        '    print(check(c))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'transports': {
    quiz: [
      { q: 'Aiko の IDE が <code>python server.py</code> を起動し、stdin と stdout でやり取りしています。これはどのトランスポートですか？', o: ['stdio', 'Streamable HTTP', 'WebSocket', 'gRPC'], a: 0,
        why: 'stdio では、ホストがサーバーを子プロセスとして起動し、その標準ストリームで改行区切りの JSON-RPC メッセージをやり取りします。' },
      { q: 'stdio サーバーが普通の <code>print()</code> でデバッグ文を出しました。どうなりますか？', o: ['何も起きない。ホストは無視する', 'stdout のプロトコルの流れに混ざり、クライアントを壊し得る', '自動的に stderr に書かれる', 'サーバーが HTTP に切り替わる'], a: 1,
        why: 'stdout はプロトコルのメッセージだけを運びます。ログは stderr に出します。' },
      { q: 'Streamable HTTP では、クライアントはどうメッセージを送りますか？', o: ['ツールごとに新しいエンドポイントを開く', 'サーバーの stdin に書く', '1 つのエンドポイントに JSON-RPC メッセージを POST する', 'メールで送る'], a: 2,
        why: 'Streamable HTTP はエンドポイントを 1 つだけ使います。サーバーは JSON で答えるか、長い処理では SSE ストリームを開きます。' },
      { q: 'Streamable HTTP に最も合うサーバーはどれですか？', o: ['1 人の開発者の IDE の中のファイルシステムサーバー', 'ノート PC 上の使い捨てスクリプト', 'ローカルのユーザーだけが動かすツール', '複数の AI アプリから多くの社員が使う全社の CRM サーバー'], a: 3,
        why: '多くのユーザー向けの共有リモートサービスは、きちんとした認可とともに HTTP が合います。ローカルの 1 人用ツールは stdio が合います。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> sys.stdin の代わりにリストから JSON の行を読み、通知は飛ばし、リクエストには <code>{"result": {}}</code> で答え、ログはすべて <b>stderr</b> に書く stdio ループを書きます。stdout に書いたレスポンスの数を表示してください。',
      hint: '各行を json.loads します。msg に "id" がなければ通知です。ログは print(..., file=sys.stderr)、返信は sys.stdout.write で。',
      solution: [
        'import json, sys',
        'LINES = [',
        '  \'{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}\',',
        '  \'{"jsonrpc": "2.0", "method": "notifications/initialized"}\',',
        '  \'{"jsonrpc": "2.0", "id": 2, "method": "tools/list"}\']',
        'sent = 0',
        'for line in LINES:',
        '    msg = json.loads(line)',
        '    print("got", msg["method"], file=sys.stderr)',
        '    if "id" not in msg:',
        '        continue',
        '    reply = {"jsonrpc": "2.0", "id": msg["id"], "result": {}}',
        '    sys.stdout.write(json.dumps(reply) + "\\n")',
        '    sent += 1',
        'print("responses:", sent, file=sys.stderr)   # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'inspector-testing': {
    quiz: [
      { q: '<code>python server.py</code> を渡すと、MCP Inspector は何をしますか？', o: ['サーバーを別の言語で書き直す', 'サーバーを起動し、クライアントとして接続する', 'クラウドにデプロイする', 'それでモデルを学習させる'], a: 1,
        why: 'サーバーを起動する（stdio）か URL に接続し（HTTP）、ハンドシェイクを行い、ツールを手で一覧・実行できるようにします。' },
      { q: 'インスペクターのツール入力フォームはどこから来ますか？', o: ['ツールの inputSchema', 'サーバーのログファイル', 'モデル', '手で書く設定ファイル'], a: 0,
        why: 'tools/list の JSON Schema を読み、プロパティごとに入力欄を作ります。' },
      { q: 'インスペクターでの確認を自動テストにするのはなぜですか？', o: ['テストがあれば説明が要らないから', 'インスペクターはエラーを表示できないから', '変更のたびに実行できるように。例えば CI で', 'モデルが接続にテストを必要とするから'], a: 2,
        why: 'クリックで分かるのは一度動いたことだけです。テストがあれば、コードが変わっても 4 つのケースが合格し続けます。' },
      { q: 'インスペクターではホストは接続できるのに、ツール一覧が空です。まずどこを見ますか？', o: ['モデルの temperature', 'ユーザーのブラウザ', '他社のネットワークのファイアウォール', 'サーバーの tools/list ハンドラーとツールの登録'], a: 3,
        why: 'ハンドシェイクは動いているのでトランスポートは問題ありません。一覧は、登録済みのツールから tools/list が作ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> レッスンのテストに 2 ケース足します。<b>負の</b> <code>qty</code> はツールエラーに、未知のメソッドは拒否にします。すべてに合格する小さな <code>handle()</code> を書き、合格数を表示してください。',
      hint: '未知のメソッドには {"error": {...}}、不正な qty には {"isError": True, ...} を返します。各ケースは (名前, メッセージ, チェック) です。',
      solution: [
        'def handle(m):',
        '    if m["method"] != "tools/call":',
        '        return {"error": {"code": -32601, "message": "Method not found"}}',
        '    q = m["params"]["arguments"].get("qty", 0)',
        '    if not isinstance(q, int) or q < 1:',
        '        return {"isError": True, "content": [{"type": "text",',
        '                "text": "qty must be a positive integer"}]}',
        '    return {"content": [{"type": "text", "text": f"reserved {q}"}]}',
        'call = lambda a: {"method": "tools/call", "params": {"arguments": a}}',
        'CASES = [',
        '  ("good qty", call({"qty": 2}), lambda r: "isError" not in r),',
        '  ("negative qty", call({"qty": -1}), lambda r: r.get("isError")),',
        '  ("unknown method", {"method": "tools/delete"},',
        '   lambda r: r["error"]["code"] == -32601)]',
        'passed = sum(bool(ok(handle(m))) for _, m, ok in CASES)',
        'print(f"{passed}/{len(CASES)} passed")   # 3/3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
