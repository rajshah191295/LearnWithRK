/* AI Agents track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'workflows-vs-agents': {
    quiz: [
      { q: '<b>ワークフロー</b>と<b>エージェント</b>の主な違いは何ですか？',
        o: ['ワークフローは小さいモデルを使う', 'ワークフローではコードが手順を決め、エージェントではモデルが手順を決める', 'エージェントはツールを呼び出せない', 'ワークフローが LLM を複数回呼び出すことはない'], a: 1,
        why: 'どちらも多くの LLM 呼び出しを行えます。違いは、誰がフローを制御するか、つまり開発者のコードか、ループ内のモデルかです。' },
      { q: 'ルーティング型ワークフローは、1 回の呼び出しでチケットを分類し、その後ハンドラーを 1 回呼び出します。各チケットにかかる LLM 呼び出しは何回ですか？',
        o: ['1', 'チケットによって異なる', '2', '最大 max_steps 回'], a: 2,
        why: '分類に 1 回とハンドラーに 1 回で、常に 2 回です。コストが固定で事前にわかることは、ワークフローの大きな利点です。' },
      { q: '3 つの独立したレビューを並列に実行し、その後 1 回の呼び出しで統合します。同じ 4 回の呼び出しを直列（チェーン）で行うより速いのはなぜですか？',
        o: ['並列呼び出しはトークンが少ないから', '統合の呼び出しが省略されるから', 'モデルが回答をキャッシュするから', '3 つのレビューが同時に実行されるため、待つのは 4 ラウンドではなく 2 ラウンドで済むから'], a: 3,
        why: '呼び出し回数は同じ（4 回）ですが、レイテンシは待つラウンド数で決まります。3 つの並列呼び出しの 1 ラウンドと、その後の統合です。' },
      { q: 'ワークフローよりも<b>エージェント</b>に最も適したタスクはどれですか？',
        o: ['失敗するテストのデバッグ（次の手順が直前の確認結果によって決まる）', 'すべての商品説明のフランス語への翻訳', '文書の要約と、その要約からのツイート作成', 'チケットの請求・技術への振り分け'], a: 0,
        why: '他のタスクは手順を事前に書き出せます。デバッグは先が決まっておらず、直前の結果を見て初めて次の手順がわかります。' }
    ],
    tryit: {
      task: 'パターンが行う LLM 呼び出しの回数を返す <code>calls(pattern, run=None)</code> を書いてください。<code>"chain"</code> は 3 ステップ、<code>"route"</code> は分類 + ハンドラー、<code>"parallel"</code> は 3 ジョブ + 統合、<code>"agent"</code> には使用したツール名のリストを渡します（ツール選択ごとに 1 回と回答に 1 回、上限は <code>max_steps=8</code>）。確認：chain は 3、route は 2、parallel は 4、ツール 3 つの agent は 4。',
      hint: 'ワークフローは定数を返します。エージェントの場合、ループはツールごとに 1 回、さらに回答のために最後に 1 回 LLM を呼び出します。ただし、合計で <code>max_steps</code> 回を超えることはありません。',
      solution: [
        'def calls(pattern, run=None, max_steps=8):',
        '    if pattern == "chain":',
        '        return 3',
        '    if pattern == "route":',
        '        return 1 + 1               # classify + handler',
        '    if pattern == "parallel":',
        '        return 3 + 1               # 3 jobs + merge',
        '    if pattern == "agent":',
        '        return min(len(run) + 1, max_steps)',
        '',
        'print(calls("chain"), calls("route"), calls("parallel"))   # 3 2 4',
        'print(calls("agent", ["find_order", "get_policy", "issue_refund"]))  # 4',
        'print(calls("agent", ["search"] * 20))                      # 8 (capped)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-errors': {
    quiz: [
      { q: 'モデルが <code>"A-17"</code> ではなく <code>order_id=17</code> を渡したため、ツール呼び出しが失敗しました。<code>call_tool</code> はどうすべきですか？',
        o: ['同じ呼び出しをバックオフ付きで 4 回リトライする', 'エラーを観察結果（observation）としてモデルに返し、モデルが呼び出しを修正できるようにする', '例外でエージェントをクラッシュさせる', '何も知らせずに空の結果を返す'], a: 1,
        why: '引数の誤りは毎回同じように失敗するので、リトライしても無駄です。モデルはエラーメッセージを読んで、自分の呼び出しを修正できます。' },
      { q: '<code>base = 0.5</code> の指数バックオフでは、<b>3 回目</b>の試行の前にどれだけ待ちますか？',
        o: ['0.5 s', '1.5 s', '2 s', '1 s'], a: 3,
        why: '試行 n（0 から数える）の後の待ち時間は 0.5 × 2ⁿ です。2 回目の前に 0.5 秒、3 回目の前に 1 秒です。' },
      { q: '試行回数に上限を設けるのはなぜですか？',
        o: ['本当に停止しているサービスは数秒では復旧せず、ユーザーを永遠に待たせるべきではないから', 'API は 1 日に 4 回を超える呼び出しを拒否するから', 'モデルは 4 回試行するとエラーを忘れるから', '上限があるとバックオフが短くなるから'], a: 0,
        why: 'バックオフは短い一時的な不調に有効です。サービスが停止したままの場合、上限によって制御がエージェントに戻り、フォールバックしたりユーザーに伝えたりできます。' },
      { q: 'すべてのリトライが失敗した後、サポートエージェントにとっての<b>グレースフルなフォールバック</b>はどれですか？',
        o: ['ありそうな配達日を推測する', '動くまでツールを呼び出し続ける', 'わかっていることを伝え、取得できなかった情報を説明し、人に引き継ぐ', '空の返信を返す'], a: 2,
        why: 'データをでっち上げるのは、情報が欠けていると認めるより悪いことです。部分的な回答と明確な引き継ぎがあれば、ユーザーは状況を把握でき、安全です。' }
    ],
    tryit: {
      task: '<code>call_with_retry(fn, attempts=4, base=0.5)</code> を書いてください。<code>fn()</code> を呼び出し、<code>TimeoutError</code> のときは <code>base * 2 ** n</code> だけ待って（最後の試行の後は待たない）再試行し、<code>ValueError</code> のときはすぐにエラーを返します。戻り値は <code>{"ok": ..., "data"/"error": ..., "waited": seconds}</code> です。2 回タイムアウトしてから成功する偽のツールでテストしてください。<code>waited = 1.5</code> と報告されるはずです。',
      hint: '結果のリストと <code>pop(0)</code> を使ってツールを偽装します。実際にスリープする代わりに待ち時間を変数に足し合わせれば、テストは一瞬で終わります。',
      solution: [
        'def call_with_retry(fn, attempts=4, base=0.5):',
        '    waited = 0.0',
        '    for n in range(attempts):',
        '        try:',
        '            return {"ok": True, "data": fn(), "waited": waited}',
        '        except ValueError as e:            # bad input: do not retry',
        '            return {"ok": False, "error": str(e), "waited": waited}',
        '        except TimeoutError:',
        '            if n < attempts - 1:',
        '                waited += base * 2 ** n    # time.sleep(...) in real code',
        '    return {"ok": False, "error": f"failed {attempts} times", "waited": waited}',
        '',
        'outcomes = ["timeout", "timeout", "shipped"]',
        'def fake_tool():',
        '    r = outcomes.pop(0)',
        '    if r == "timeout":',
        '        raise TimeoutError()',
        '    return r',
        '',
        'print(call_with_retry(fake_tool))  # ok, data "shipped", waited 1.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'agentic-rag': {
    quiz: [
      { q: '<b>ワンショット</b> RAG の動作のうち、エージェント型 RAG が改善するのはどれですか？',
        o: ['生の質問で 1 回だけ検索し、返ってきた結果だけで回答しなければならない', '文書をまったく取得しない', 'LLM をまったく使わない', '常に 3 回検索する'], a: 0,
        why: 'ワンショット RAG には、悪い結果に気づく機会がありません。エージェント型 RAG はクエリを書き直して再検索できます。' },
      { q: 'ある結果の類似度は 0.52 ですが、返品については何も書かれていません。評価ステップ（グレーダー）はどうすべきですか？',
        o: ['スコアが 0.5 を超えているので残す', '文書を書き直す', '捨てる。言葉が似ていても、役に立つ内容とは限らない', 'すぐに検索をやめる'], a: 2,
        why: '類似度検索は関連するテキストを見つけます。評価ステップでは、そのテキストが質問への回答に実際に役立つかを確認します。' },
      { q: 'ループに <code>max_searches</code> があるのはなぜですか？',
        o: ['検索エンジンが 3 件のクエリしか許可しないから', '答えが見つからない場合のコストとレイテンシに上限を設けるため', '回答を短くするため', 'メモには文書を 3 件しか保持できないから'], a: 1,
        why: '上限がないと、文書内に良い答えがない質問で長時間ループし、呼び出しと時間を浪費しかねません。' },
      { q: 'ユーザーが「hi, thanks!」と書きました。エージェント型 RAG システムはどうすべきですか？',
        o: ['すべての文書で「thanks」を検索する', '3 回検索して結果を評価する', '上位の文書を返す', '検索は不要と判断し、直接返信する'], a: 3,
        why: '最初の判断ステップで、そもそも文書が必要かを確認します。これにより検索を 1 回節約でき、雑談にポリシー文で答えることも避けられます。' }
    ],
    tryit: {
      task: '<code>agentic_search(rounds, needed)</code> を書いてください。<code>rounds</code> は検索結果のリストで、各結果は <code>(doc_id, useful)</code> のペアのリストです。役に立つ doc id を重複なしで残し、メモが <code>needed</code> セットのすべての id を含んだ時点、または <code>max_searches=3</code> 回の後に停止します。<code>(notes, searches_used)</code> を返します。レッスンのデータでは <code>([4, 7, 9], 2)</code> を返すはずです。',
      hint: '<code>rounds[:max_searches]</code> をループして検索ごとにカウントし、まだ <code>notes</code> にない役に立つ id を追加してから、<code>needed &lt;= set(notes)</code> を確認して break するかどうかを決めます。',
      solution: [
        'def agentic_search(rounds, needed, max_searches=3):',
        '    notes, used = [], 0',
        '    for docs in rounds[:max_searches]:',
        '        used += 1',
        '        for doc_id, useful in docs:',
        '            if useful and doc_id not in notes:',
        '                notes.append(doc_id)',
        '        if needed <= set(notes):     # grade: enough?',
        '            break',
        '    return notes, used',
        '',
        'rounds = [',
        '    [(4, True), (7, True), (2, False)],   # "opened electronics"',
        '    [(9, True), (5, False), (4, True)],   # "sale items"',
        '    [(1, True)],                          # never reached',
        ']',
        'print(agentic_search(rounds, needed={4, 7, 9}))  # ([4, 7, 9], 2)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mcp': {
    quiz: [
      { q: '5 つの AI アプリが、それぞれ同じ 4 つのツールを必要としています。独自のグルーコードの場合と MCP の場合で、統合作業はそれぞれいくつ必要ですか？',
        o: ['グルーコードで 20、MCP で 9', 'グルーコードで 9、MCP で 20', 'どちらも 20', 'グルーコードで 5、MCP で 4'], a: 0,
        why: '独自のグルーコードでは、アプリとツールの組ごとに 1 つの統合が必要です：5 × 4 = 20。共通のプロトコルなら、各アプリにクライアントが 1 つ、各ツールにサーバーが 1 つで済みます：5 + 4 = 9。' },
      { q: 'MCP クライアントがサーバーに接続した後、最初に行うことは何ですか？',
        o: ['すべてのツールを 1 回ずつ呼び出してテストする', 'ツールの一覧（tools/list）を、名前と入力スキーマとともに要求する', 'サーバーのソースコードをダウンロードする', 'ユーザーの質問をサーバーに送る'], a: 1,
        why: 'まずディスカバリー（検出）が行われます。クライアントはどのツールがあり、どう呼び出すかを把握し、そのスキーマをモデルに渡します。' },
      { q: 'このレッスンでは、<b>どの</b>ツールを呼び出すかを誰が決めますか？',
        o: ['MCP サーバー', 'プロトコル自体', 'アプリから渡されたツール一覧を使うモデル', 'ツール名を入力するユーザー'], a: 2,
        why: 'サーバーはツールを提供して実行するだけです。モデルがツールと引数を選び、クライアントが tools/call メッセージを送ります。' },
      { q: '悪意のある MCP サーバーが危険になりうるのはなぜですか？',
        o: ['モデルの動作を速くできるから', 'プロトコルのバージョンを変更できるから', '数値しか返せないから', 'ツールの説明や結果がモデルのコンテキストに入り、プロンプトインジェクションを含みうるから'], a: 3,
        why: 'サーバーが返すものはすべて、モデルが読むテキストです。信頼できるサーバーだけをインストールし、最小権限を与え、リスクのある操作はユーザーに確認してください。' }
    ],
    tryit: {
      task: 'プレーンな Python で小さな MCP 風のシステムを作ってください。2 つのサーバー（<code>add</code> ツールを持つ <code>MathServer</code> と、<code>echo</code> ツールを持つ <code>EchoServer</code>）を書き、それぞれに <code>"tools/list"</code> と <code>"tools/call"</code> に応答する <code>handle(msg)</code> メソッドを持たせます。次に、すべてのサーバーからツールを一覧し、<code>call(name, args)</code> を持つ <code>Client</code> を書きます。<code>client.call("add", {"a": 2, "b": 3})</code> が 5 を返すことを確認してください。',
      hint: '各サーバーは名前 → 関数の dict を持ちます。<code>tools/list</code> は <code>[{"name": n} for n in self.fns]</code> を返し、<code>tools/call</code> は <code>msg["params"]["name"]</code> を検索して、<code>**msg["params"]["arguments"]</code> を付けて呼び出します。',
      solution: [
        'class Server:',
        '    fns = {}',
        '    def handle(self, msg):',
        '        if msg["method"] == "tools/list":',
        '            return [{"name": n} for n in self.fns]',
        '        if msg["method"] == "tools/call":',
        '            p = msg["params"]',
        '            return self.fns[p["name"]](**p["arguments"])',
        '',
        'class MathServer(Server):',
        '    fns = {"add": lambda a, b: a + b}',
        '',
        'class EchoServer(Server):',
        '    fns = {"echo": lambda text: text}',
        '',
        'class Client:',
        '    def __init__(self, servers):',
        '        self.tools = {}',
        '        for s in servers:',
        '            for t in s.handle({"method": "tools/list"}):',
        '                self.tools[t["name"]] = s',
        '',
        '    def call(self, name, args):',
        '        msg = {"method": "tools/call", "params": {"name": name, "arguments": args}}',
        '        return self.tools[name].handle(msg)',
        '',
        'client = Client([MathServer(), EchoServer()])',
        'print(sorted(client.tools))                 # [\'add\', \'echo\']',
        'print(client.call("add", {"a": 2, "b": 3}))  # 5'
      ].join('\n'),
      lang: 'python'
    }
  }
});
