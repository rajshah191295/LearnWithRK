/* Building with AI APIs track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Prices are fictional example prices per 1M tokens. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'chat-call': {
    quiz: [
      { q: '「3 文以内で答える」をチャット全体に効かせるには、どこに書きますか？', o: ['すべての user メッセージ', 'システムプロンプト', 'max_tokens', 'assistant メッセージ'], a: 1,
        why: 'システムプロンプトは会話全体のルールを持ち、毎回の呼び出しで送られます。user メッセージはユーザーの文のためのもの、max_tokens はトークン数の上限にすぎず、回答の形は決めません。' },
      { q: '呼び出し 1 は入力 42、出力 38 トークンでした。続いてユーザーが 12 トークンの追加質問をします。呼び出し 2 の入力はおよそ何トークンですか？', o: ['12', '50', '80', '92'], a: 3,
        why: 'API はステートレスなので、呼び出し 2 は最初の質問 (42) と最初の回答 (38) を送り直し、新しい質問 (12) を加えます。合計 92 トークンです。' },
      { q: 'stop_reason が "end" のレスポンスが返りました。何が分かりますか？', o: ['モデルが自分で回答を終えた', '回答が max_tokens で切れた', 'モデルがツールを呼びたい', '呼び出しが失敗した'], a: 0,
        why: '"end" はモデルが回答を完了したことを意味します。"max_tokens" なら途中で切れた、"tool_call" ならコードにツールを実行してほしい、という意味です。' },
      { q: '100 万トークンあたり入力 $3、出力 $15 の例示価格で、入力 42 / 出力 38 の呼び出しを 10,000 回するといくらですか？', o: ['$0.70', '$2.40', '$6.96', '$69.60'], a: 2,
        why: '(42 × 3 + 38 × 15) ÷ 1,000,000 = 1 回 $0.000696、× 10,000 = $6.96。ここでは出力トークンが 5 倍高いので、費用の大半を占めます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> PaperKite のボット用に <code>build_request(system, history, question)</code> を書いてください。<code>client.chat</code> に渡す dict（model、system、<b>新しい</b>メッセージのリスト〔履歴＋user ターンとしての質問〕、max_tokens 300）を返します。呼び出し元の履歴リストは変更してはいけません。',
      hint: '追加する前に <code>list(history)</code> で履歴をコピーすれば、呼び出し元のリストは変わりません。各メッセージは "role" と "content" を持つ dict です。',
      solution: [
        'def build_request(system, history, question):',
        '    messages = list(history)',
        '    messages.append({"role": "user", "content": question})',
        '    return {"model": "medium", "system": system,',
        '            "messages": messages, "max_tokens": 300}',
        '',
        'history = [{"role": "user", "content": "How do I reset my password?"},',
        '           {"role": "assistant", "content": "Open Settings -> Security."}]',
        'req = build_request("Reply in 3 sentences or fewer.", history, "And on mobile?")',
        'print(len(req["messages"]), len(history))  # 3 2',
        'print(req["messages"][-1]["role"])         # user'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tokens-context': {
    quiz: [
      { q: '1 トークン約 4 文字の目安だと、31 文字の文 “Reset your password in Settings” は何トークンですか？', o: ['約 5', '約 7', '約 31', '約 124'], a: 1,
        why: '31 ÷ 4 ≈ 7。レッスンでの実際の数は 6 でした。計画には十分近い目安ですが、正確な数はトークンカウンターで出します。' },
      { q: 'ウィンドウ 8,000。システム 300、履歴 6,400、質問 200、max_tokens 1,500。どうなりますか？', o: ['1,600 の余裕を残して収まる', 'ちょうど収まる', '400 超過するので削る必要がある', 'max_tokens は数に入らない'], a: 2,
        why: '300 + 6,400 + 200 + 1,500 = 8,400 で、ウィンドウを 400 超えます。回答の分も数に入るので、古いターンを削るか要約します。' },
      { q: '回答が文の途中で終わり、stop_reason が "max_tokens" です。最初に取るべき対策は？', o: ['温度を上げる', 'max_tokens を上げるか、短い回答を頼む', 'システムプロンプトを短くする', '同じ呼び出しを再試行する'], a: 1,
        why: '回答が出力の上限に達しました。余裕を増やすか、求める量を減らします。温度や再試行では上限は変わりません。' },
      { q: '日本語のサポートボットのコストを、英語の「1 トークンあたりの文字数」で見積もりました。どんなリスクがありますか？', o: ['ない：どの言語も同じようにトークン化される', '見積もりが低すぎる可能性がある。日本語は同じ意味でもトークンが多くなりがちだから', '見積もりは常に高すぎる', '日本語のテキストは課金されない'], a: 1,
        why: 'トークンの比率は言語によって違います。日本語は同じ内容でもトークンが多くなりがちなので、予算を決める前に実際の日本語サンプルで数えましょう。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> system + history + question + max_out が収まるまで古いターンを削り、残った履歴を返す <code>fit(history, system, question, max_out, window)</code> を書いてください。レッスンの数値でテストしましょう。',
      hint: 'コピーに対して作業します。while ループで、合計がウィンドウを超えていて履歴が空でない間、インデックス 0 を pop します。',
      solution: [
        'def fit(history, system, question, max_out, window):',
        '    kept = list(history)',
        '    while kept and system + sum(kept) + question + max_out > window:',
        '        kept.pop(0)',
        '    return kept',
        '',
        'h = [800, 900, 700, 1000, 1100, 900, 1000]',
        'kept = fit(h, 300, 200, 1500, 8000)',
        'print(len(h) - len(kept), 300 + sum(kept) + 200 + 1500)  # 1 7600'
      ].join('\n'),
      lang: 'python'
    }
  },
  'temperature': {
    quiz: [
      { q: '点数は 2.0, 1.5, 1.0, 0.5, 0.0。温度 1.0 で “Kite” は 43% です。温度 0.2 ではどうなりますか？', o: ['約 20% に下がる', '43% のまま', '約 92% に上がる', '5 つすべてが 20% になる'], a: 2,
        why: '小さい温度で割ると点数の差が広がり、上位のトークンが支配的になります。ここでは約 92% です。' },
      { q: '温度 0 付近が向いているタスクはどれですか？', o: ['製品名を 10 個ブレインストーミングする', 'メールの書き出しを 3 通り書く', '顧客メールから注文番号を抜き出す', '楽しいボットのキャラ設定を考える'], a: 2,
        why: '抽出には正解が 1 つしかないので、多様さは誤りを増やすだけです。他の 3 つは選択肢がほしいタスクなので、高めの温度が役立ちます。' },
      { q: '温度を 0.2 から 1.5 に上げると何が起きますか？', o: ['モデルが知っている事実が増える', '確率が平らになり、下位のトークンが選ばれやすくなる', '回答が短くなる', '呼び出しが安くなる'], a: 1,
        why: '温度が変えるのはサンプリングの確率の形だけです。知識を増やしたり、長さの上限やトークン単価を変えたりはしません。' },
      { q: '温度 0.2 でプロンプトを 10 回実行すると、“Kite” が 9 回、“Helper” が 1 回でした。なぜ 10 回すべてではないのですか？', o: ['API のバグ', 'サンプリングはまだランダムで、“Helper” には小さな確率（約 8%）が残っている', 'キャッシュが温まっていなかった', 'max_tokens was too low'], a: 1,
        why: '温度が 0 より大きい限り、モデルはサンプリングします。“Helper” が約 8% なら、10 回に 1 回出るのは普通です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> <code>probs(scores, t)</code>（温度付きソフトマックス）を書き、レッスンの点数を使って t = 0.2、1.0、1.5 での上位トークンの割合を表示してください。',
      hint: '各点数を t で割って math.exp を取り、それぞれを合計で割ります。小数 2 桁に丸めましょう。',
      solution: [
        'import math',
        'SCORES = [2.0, 1.5, 1.0, 0.5, 0.0]',
        'def probs(scores, t):',
        '    e = [math.exp(s / t) for s in scores]',
        '    return [x / sum(e) for x in e]',
        'for t in (0.2, 1.0, 1.5):',
        '    print(t, round(probs(SCORES, t)[0], 2))  # 0.92 0.43 0.35'
      ].join('\n'),
      lang: 'python'
    }
  },
  'api-keys': {
    quiz: [
      { q: 'PaperKite のモデル API キーはどこに置くべきですか？', o: ['React アプリの設定ファイル', '難読化してモバイルアプリの中', 'バックエンドの環境変数またはシークレットマネージャー', 'チームが見つけやすいよう README'], a: 2,
        why: 'ブラウザやスマートフォンに配布したものは抜き取られる可能性があり、リポジトリに入れたものは履歴に残ります。キーはサーバーに置き、起動時に読み込みましょう。' },
      { q: '公開リポジトリにキーがコミットされ、1 時間後にその行が削除されました。どうしますか？', o: ['何もしない。削除済みだから', 'ローテーション：新しいキーを作ってデプロイし、古いキーを無効化し、使用量を確認する', 'リポジトリを非公開にしてキーはそのまま使う', '環境変数の名前を変える'], a: 1,
        why: 'キーは git の履歴に残っており、すでにコピーされているかもしれません。悪用を止められるのは無効化だけです。その後、使用量を確認します。' },
      { q: '漏れたキーで一晩に 1 回 $0.02 の呼び出しが 40,000 回行われました。1 日 $50 の利用上限があると、その夜の支出は？', o: ['$800', '$400', '$50', '$0'], a: 2,
        why: '上限がなければ 40,000 × $0.02 = $800 です。上限が $50 で支出を止め、アラートがキーのローテーションを促します。' },
      { q: '開発・ステージング・本番でキーを分けるのはなぜですか？', o: ['キーごとに料金が安くなるから', '1 つの環境の漏えいやバグが他に及ばず、使用量も環境ごとに見えるから', '開発用キーのほうが速いから', 'ローテーションが不要になるから'], a: 1,
        why: 'キーを分けると漏えいの被害が限られ、使用量も分かれます。それでも各キーのローテーションは必要です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 環境から <code>MODEL_API_KEY</code> を読み、なければ分かりやすいメッセージで停止し、ログ用に<b>マスク</b>した形（先頭 4 文字 + "…" + 末尾 2 文字）を返す <code>load_key()</code> を書いてください。',
      hint: 'os.environ.get を使います。キー全体は決して表示せず、スライスでマスクした文字列を作ります。',
      solution: [
        'import os',
        '',
        'def load_key():',
        '    key = os.environ.get("MODEL_API_KEY")',
        '    if not key:',
        '        raise SystemExit("MODEL_API_KEY is missing")',
        '    return key, key[:4] + "…" + key[-2:]',
        '',
        'os.environ.setdefault("MODEL_API_KEY", "pk-test-1234abcd")  # demo only',
        'key, masked = load_key()',
        'print("using key", masked)  # using key pk-t…cd'
      ].join('\n'),
      lang: 'python'
    }
  }
});
