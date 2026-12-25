/* MCP & Agent Tooling track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. Details of MCP evolve between versions; check the current specification. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '役割とメッセージ',
      rows: [
        ['ホスト', 'AI アプリ（チャット、IDE、アシスタント）。モデル、ユーザー、セキュリティの判断を持つ'],
        ['クライアント', 'ホストの中にあり、1 つのクライアントが 1 つのサーバーと 1 本の接続を保つ'],
        ['サーバー', '1 つのシステムのツール、リソース、プロンプトを提供する。ローカルでもリモートでも'],
        ['JSON-RPC 2.0', 'リクエストには <code>id</code> があり、レスポンスはそれを繰り返す。通知には id も返信もない'],
        ['ライフサイクル', '<code>initialize</code> → 結果（バージョン、機能、情報）→ <code>notifications/initialized</code>']
      ]
    },
    {
      h: 'プリミティブ',
      rows: [
        ['ツール', 'モデルが制御する操作や検索: <code>tools/list</code>、<code>tools/call</code>'],
        ['リソース', 'アプリが制御する URI 付きデータ: <code>resources/list</code>、<code>resources/read</code>'],
        ['プロンプト', 'ユーザーが制御するテンプレート: <code>prompts/list</code>、<code>prompts/get</code>'],
        ['ツールの結果', '<code>content</code> パーツ（テキスト、画像など）。ツールが失敗したら <code>isError: true</code>'],
        ['プロトコルエラー', 'JSON-RPC の <code>error</code> オブジェクト。例: -32601 method not found']
      ]
    },
    {
      h: 'サーバーを作る',
      rows: [
        ['ツール定義', 'name + description + <code>inputSchema</code>（JSON Schema）'],
        ['検証', '毎回の呼び出しで必須項目・型・範囲・パターンを確認する'],
        ['良いエラー', '項目名と正しい値を示し、モデルが再試行できるようにする'],
        ['stdio', '子プロセス。stdin/stdout に 1 行 1 メッセージの JSON。ログは stderr'],
        ['Streamable HTTP', 'エンドポイントは 1 つ。メッセージを POST し、返信は JSON か SSE。セッションと認証'],
        ['Inspector', 'ツールの一覧表示と呼び出し、生のメッセージの確認ができる対話型クライアント']
      ]
    },
    {
      h: 'セキュリティ',
      rows: [
        ['最小権限', 'エージェントごとに最小のスコープ。読み取り専用サーバーには読み取り専用アカウント'],
        ['トークン', 'audience、有効期限、スコープを確認する。クライアントのトークンをそのまま渡さない'],
        ['呼び出し時のチェック', '<code>tools/list</code> を絞り込み、呼び出しのたびに権限を再確認する'],
        ['インジェクション', 'ツールの結果は信頼できないデータ。許可リストと、読んだ後の承認'],
        ['承認', '破壊的・外部への操作は、正確な引数を見た人間の判断を待つ'],
        ['アノテーション', '<code>readOnlyHint</code>、<code>destructiveHint</code> などはヒントであり、保証ではない']
      ]
    },
    {
      h: '本番で運用する',
      rows: [
        ['制限', '1 分あたりの呼び出し数、1 タスクのステップ数、1 呼び出しのタイムアウト、1 結果の文字数'],
        ['大きな結果', 'スキーマにフィルターと上限付きの limit。はっきりした「続きあり」の印を付けて切る'],
        ['社内データ', '分類、読み取り専用ビュー、ユーザーとして動く、マスク、監査、試行'],
        ['説明', 'verb_noun の名前、いつ使うか（使わないか）、全パラメーターの説明'],
        ['評価', 'ラベル付きの実際の依頼。ツール・説明・モデルが変わったら再実行'],
        ['ポストモーテム', '非難しない。プロンプトだけでなくツールと権限を直す']
      ]
    }
  ],
  project: {
    title: '安全なノートサーバー',
    intro: 'チームのノートのフォルダーを扱う小さな MCP 風サーバーを、標準ライブラリだけで作ります。stdio で JSON-RPC メッセージに応答し、検索ツールと読み取りツールを提供し、毎回の呼び出しを検証し、フォルダーの外や制限を超えるものはすべて拒否します。',
    steps: [
      '<b>ディスパッチャー。</b><code>initialize</code>、<code>tools/list</code>、<code>tools/call</code> を処理し、通知は無視し、未知のメソッドにはエラー -32601 を返します。',
      '<b>ツール。</b><code>search_notes(query, limit)</code> は一致したファイル名を返し、<code>read_note(name)</code> は本文を返します。それぞれに分かりやすい説明と <code>inputSchema</code> を書きます。',
      '<b>検証。</b>必須項目と型を確認します。<code>limit</code> は 1 から 20。呼び出しの直し方を伝えるメッセージ付きの <code>isError</code> 結果を返します。',
      '<b>安全性。</b><code>read_note</code> は <code>/</code>、<code>\\</code>、<code>..</code> を含む名前を拒否し（フォルダーの外に出さない）、本文を 2,000 文字で切って「続きあり」の印を付けます。',
      '<b>制限とログ。</b>呼び出しは 1 分に最大 10 回。呼び出しごとに 1 行のログ（ツール、引数、結果のサイズ）を stderr に書きます。',
      '<b>テスト。</b><code>handle()</code> を直接呼ぶテストケースを、エラーの経路も含めて 6 つ以上書きます。'
    ],
    starter: [
      'import json, sys, time',
      'from pathlib import Path',
      'NOTES = Path("notes")            # a folder of .txt files',
      'MAX_CHARS, PER_MIN = 2000, 10',
      'calls = []                       # recent call times',
      '',
      'def search_notes(query, limit=5):',
      '    """Find note files whose text contains the query."""',
      '    raise NotImplementedError',
      '',
      'def read_note(name):',
      '    """Return one note by file name, clipped to MAX_CHARS."""',
      '    raise NotImplementedError',
      '',
      'TOOLS = {"search_notes": search_notes, "read_note": read_note}',
      '',
      'def handle(msg):',
      '    if "id" not in msg:',
      '        return None              # notification',
      '    # TODO: initialize, tools/list, tools/call, errors',
      '    raise NotImplementedError',
      '',
      'if __name__ == "__main__":',
      '    for line in sys.stdin:',
      '        out = handle(json.loads(line))',
      '        if out is not None:',
      '            print(json.dumps(out), flush=True)'
    ].join('\n'),
    done: [
      '<code>tools/list</code> が両方のツールを説明と入力スキーマ付きで返す',
      '<code>limit: 50</code> や項目の欠けた呼び出しが、役立つメッセージ付きの <code>isError</code> を返す',
      '<code>read_note("../secret.txt")</code> が拒否される',
      '長いノートが「続きあり」の印付きで切られて返る',
      '1 分以内の 11 回目の呼び出しが拒否される',
      'stdout にはプロトコルメッセージしか書かれず、6 つのテストがすべて通る'
    ],
    stretch: [
      '各ノートをリソース（<code>notes://&lt;name&gt;</code>）として公開し、<code>resources/list</code> と <code>resources/read</code> を実装する。',
      'ユーザーが選べる <code>summarize-note</code> プロンプトを追加する。',
      '確認ステップの後でだけ動く <code>append_note</code> ツールを追加し、誰が承認したかを記録する。',
      '公式 SDK を使ってサーバーを実際の MCP ホストか MCP Inspector につなぎ、比べてみる。'
    ]
  }
};
