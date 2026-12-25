/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-tools': {
    quiz: [
      { q: 'エージェントループで、実際に <code>get_order(4471)</code> を実行するのは誰ですか？', o: ['モデルが自分の重みの中で', 'モデルに頼まれた後のアプリ（ホスト）', '顧客のブラウザ', '注文データベースが自分で決める'], a: 1,
        why: 'モデルはツール呼び出し（名前 + 引数）を返すだけです。コードを実行するのはアプリなので、チェックや承認の置き場所はアプリです。' },
      { q: 'レッスンで「注文 4471 はどこ？」に答えるのに、モデル呼び出しとツール呼び出しは何回でしたか？', o: ['モデル 1 回、ツール 1 回', 'モデル 2 回、ツール 2 回', 'モデル 1 回、ツール 0 回', 'モデル 2 回、ツール 1 回'], a: 3,
        why: '1 回目: モデルが get_order を頼む。アプリが 1 回実行する。2 回目: モデルが結果を読んで答える。' },
      { q: '4 つの AI アプリが社内の 5 つのシステムを必要としています。標準がない場合の連携数と、MCP の場合の部品数は？', o: ['20 と 9', '9 と 20', '20 と 20', '5 と 4'], a: 0,
        why: '標準がなければ組み合わせごとにつなぎコードが要ります: 4 × 5 = 20。プロトコルが 1 つなら、各アプリはクライアント側を 1 つ、各システムはサーバーを 1 つ: 4 + 5 = 9。' },
      { q: 'ライブの注文についての質問で、ツールのないモデルが危険なのはなぜですか？', o: ['何にも答えようとしない', '遅すぎる', '事実のように聞こえる自信満々の推測を出すかもしれない', 'いつも「分かりません」と言う'], a: 2,
        why: 'モデルは空白をそれらしい文章で埋めます。ライブデータでは、答えの顔をした推測です。ツール呼び出しなら根拠のある結果が得られます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> レッスンのループを広げます。2 つ目のツール <code>get_eta(order_id)</code> と、まず <code>get_order</code>、次に <code>get_eta</code> を呼んでから答える代役の <code>llm()</code> を加えます。モデル呼び出しは最大 <b>5</b> 回で止め、ツール呼び出しの回数を表示してください。',
      hint: 'llm() に、履歴にツール結果がいくつあるかを見て次の手を決めさせます。while True の代わりに range(5) の for ループを使います。',
      solution: [
        'ORDERS = {4471: {"status": "shipped"}}',
        'ETA = {4471: 2}',
        'TOOLS = {"get_order": lambda order_id: ORDERS[order_id],',
        '         "get_eta": lambda order_id: ETA[order_id]}',
        'def llm(history):',
        '    done = sum(1 for m in history if m["role"] == "tool")',
        '    if done == 0:',
        '        return {"tool": "get_order", "args": {"order_id": 4471}}',
        '    if done == 1:',
        '        return {"tool": "get_eta", "args": {"order_id": 4471}}',
        '    return {"text": f"Shipped, {history[-1][\'content\']} days."}',
        'history = [{"role": "user", "content": "Where is 4471?"}]',
        'tool_calls = 0',
        'for _ in range(5):                 # hard cap on model calls',
        '    out = llm(history)',
        '    if "text" in out:',
        '        print(out["text"]); break',
        '    result = TOOLS[out["tool"]](**out["args"])',
        '    history.append({"role": "tool", "content": result})',
        '    tool_calls += 1',
        'print(tool_calls)                  # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mcp-architecture': {
    quiz: [
      { q: 'デスクアシスタントが注文サーバーと Wiki サーバーにつながります。ホストが作る MCP クライアントはいくつですか？', o: ['両方で共有するクライアント 1 つ', '2 つ: サーバー接続ごとに 1 つ', 'なし: モデルが直接つながる', '3 つ: ツールごとに 1 つ'], a: 1,
        why: '各クライアントはちょうど 1 つのサーバーと 1 本の接続を持つ（1:1）ので、ホストはサーバーごとにクライアントを 1 つ作ります。' },
      { q: '<code>id</code> がなく、応答も返らないメッセージはどれですか？', o: ['initialize', 'tools/list', 'notifications/initialized', 'tools/call'], a: 2,
        why: '通知は一方通行です。リクエストには id があり、レスポンスはその id を繰り返します。' },
      { q: '<code>initialize</code> へのサーバーの応答には何が含まれますか？', o: ['これまでの会話全体', 'ユーザーのパスワード', '他のサーバーの一覧', '使うプロトコルのバージョン、機能、サーバー情報'], a: 3,
        why: 'ハンドシェイクでバージョンを合意し、相手がどの機能に対応しているかを互いに伝えます。サーバーが他のサーバーを見ることはありません。' },
      { q: '注文サーバーはツールを 2 個、Wiki サーバーは 3 個提供します。モデルが選べるツールはいくつで、正しいサーバーへ呼び出しを振り分けるのは誰ですか？', o: ['5 個。ホストが対応するクライアント経由で振り分ける', '3 個。モデルが自分でサーバーにつながる', '2 個。各サーバーが他のサーバーの分も振り分ける', '5 個。Wiki サーバーが注文サーバーへ転送する'], a: 0,
        why: 'ホストは 2 つのツール一覧をまとめ（2 + 3 = 5）、各ツールがどのサーバーから来たかを覚えています。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>{"orders": [...], "wiki": [...], "calendar": [...]}</code> からカタログを作り、サーバー名を返す関数 <code>route(tool_name)</code> を書きます。2 つのサーバーが<b>同じ名前</b>のツールを提供していたらエラーにしてください。',
      hint: 'ループで「ツール → サーバー」の辞書を作り、追加する前にキーがすでにあるか確認します。',
      solution: [
        'SERVERS = {"orders": ["get_order", "list_returns"],',
        '           "wiki": ["search_wiki", "read_page"],',
        '           "calendar": ["list_events", "search"]}',
        'catalog = {}',
        'for server, tools in SERVERS.items():',
        '    for t in tools:',
        '        if t in catalog:',
        '            raise ValueError(f"{t} offered by {catalog[t]} and {server}")',
        '        catalog[t] = server',
        'def route(tool_name):',
        '    return catalog[tool_name]',
        'print(len(catalog), route("read_page"))   # 6 wiki'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tools-resources-prompts': {
    quiz: [
      { q: 'MCP の<b>リソース</b>をいつ使うかを決めるのは誰ですか？', o: ['モデル。呼び出すことで', 'サーバー。押し付けることで', 'アプリケーション（多くはユーザーの選択で）', '誰でもない: リソースは常に添付される'], a: 2,
        why: 'リソースはアプリ主導です。どのデータを添付するかはホストが（多くはユーザーに選ばせて）決めます。ツールはモデル主導、プロンプトはユーザー主導です。' },
      { q: 'チームはアシスタントに<b>請求書を送って</b>ほしいと考えています。合うプリミティブは？', o: ['ツール', 'リソース', 'プロンプト', '通知'], a: 0,
        why: '請求書の送付は副作用のある操作なのでツールであり、ユーザー承認の良い候補でもあります。' },
      { q: '埋め込み済みのテンプレートをメッセージとして返すメソッドは？', o: ['tools/call', 'resources/read', 'tools/list', 'prompts/get'], a: 3,
        why: 'prompts/get はプロンプト名と引数を受け取り、モデルに送れる状態のメッセージを返します。' },
      { q: 'ファイルとして保存された先月の売上レポートは、何として提供すべきですか？', o: ['ツール。モデルが削除を決められるように', 'アプリが読んで添付できる URI 付きのリソース', 'プロンプト。ユーザーが入力するように', '何もしない: モデルはもう知っている'], a: 1,
        why: 'URI で識別される読むためのデータなので、リソースです。レッスンの仕分けでは、ツール 2、リソース 2、プロンプト 2 でした。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> 次のものをツール、リソース、プロンプトに分け、それぞれの数を表示してください: “refund an order”、“product catalogue CSV”、“monthly report outline”、“translate a text”、“HR policy page”、“bug report template”。',
      hint: '操作や計算か（ツール）？読むデータか（リソース）？人が始めるワークフローか（プロンプト）？と問います。',
      solution: [
        'ITEMS = {',
        '    "refund an order": "tool",',
        '    "product catalogue CSV": "resource",',
        '    "monthly report outline": "prompt",',
        '    "translate a text": "tool",',
        '    "HR policy page": "resource",',
        '    "bug report template": "prompt",',
        '}',
        'from collections import Counter',
        'print(Counter(ITEMS.values()))',
        '# Counter({\'tool\': 2, \'resource\': 2, \'prompt\': 2})'
      ].join('\n'),
      lang: 'python'
    }
  }
});
