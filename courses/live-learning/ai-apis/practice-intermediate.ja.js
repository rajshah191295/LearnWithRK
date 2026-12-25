/* Building with AI APIs track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers match the lessons in intermediate.js. `client` is a generic stand-in, not a real SDK.
 * All people, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'streaming': {
    quiz: [
      { q: 'ストリーミングなしでは回答は 1,600 ms 後に表示されます。ストリーミングでは最初の delta が 400 ms 後に届きます。ストリーミングの場合の合計時間は？', o: ['400 ms', '約 1,600 ms', '800 ms', '1,200 ms'], a: 1,
        why: 'どちらでもモデルがトークンを生成する速さは同じです。ストリーミングで最初の文字は 400 ms に早まりますが、回答全体は約 1,600 ms のままです。' },
      { q: 'ストリームで停止理由とトークン使用量が届くのはどこですか？', o: ['最初のイベント', 'すべての delta', '最後の end イベント', 'リクエストの中だけ'], a: 2,
        why: 'これらは生成が終わって初めて分かるので、最後のイベントで届きます。そのイベントがなければ、停止理由も使用量もありません。' },
      { q: '8 個中 5 個の delta でストリームが切れました。アプリはどうすべきですか？', o: ['回答を未完了とし、再試行するか「もう一度」を出す', '5 個の delta を回答として保存する', '無視する。途中の回答でも問題ない', 'temperature を上げて続ける'], a: 0,
        why: 'end イベントがない＝停止理由がない、つまりテキストは途中で切れています。最終版として保存せず、リクエスト全体を再試行するかユーザーに再試行してもらいます。' },
      { q: 'ストリーミングでリクエストの料金は変わりますか？', o: ['はい、ストリーミングは常に安い', 'はい、ストリーミングは 2 倍かかる', '出力トークンだけ無料になる', 'いいえ、どちらでも同じトークン分を支払う'], a: 3,
        why: '料金は入力と出力のトークンで決まり、届け方では決まりません。ストリーミングで変わるのは待ち時間の感じ方で、請求額ではありません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>ストリームのイベントが <code>("delta", text)</code> または <code>("end", stop_reason)</code> のタプルのリストで届きます。end イベントが届いていれば全文を返し、途中で切れていればエラーを出す <code>collect(events)</code> を書いてください。完全なストリームと切れたストリームで試します。',
      hint: '断片のリストと <code>reason = None</code> を用意します。"delta" では追加し、"end" で reason を設定します。ループの後で <code>reason is None</code> なら、ストリームは途中で切れています。',
      solution: [
        'def collect(events):',
        '    parts, reason = [], None',
        '    for kind, value in events:',
        '        if kind == "delta":',
        '            parts.append(value)',
        '        elif kind == "end":',
        '            reason = value',
        '    if reason is None:',
        '        raise RuntimeError("stream cut after %d deltas" % len(parts))',
        '    return "".join(parts)',
        '',
        'full = [("delta", "Your refund "), ("delta", "was sent."), ("end", "end")]',
        'cut = [("delta", "Your refund "), ("delta", "was")]',
        'print(collect(full))          # Your refund was sent.',
        'try:',
        '    collect(cut)',
        'except RuntimeError as e:',
        '    print("retry:", e)         # retry: stream cut after 2 deltas'
      ].join('\n'),
      lang: 'python'
    }
  },
  'structured-output': {
    quiz: [
      { q: 'モデルが <code>{"priority": "urgent", "amount_yen": "4,400", …}</code> を返しました。スキーマで許されるのは low、normal、high と整数の金額です。検証エラーはいくつですか？', o: ['0', '1', '2', '3'], a: 2,
        why: '「urgent」は許可された priority ではなく、"4,400" は整数ではなく文字列です。エラーは 2 件です。JSON としてはパースできますが、値がルール違反です。' },
      { q: 'パースと検証の違いは何ですか？', o: ['パースは構文を確かめ、検証は値が自分のルールに合うかを確かめる', '同じ手順である', '検証は構文を確かめ、パースは値を確かめる', 'パースが必要なのはストリーミングのときだけ'], a: 0,
        why: '<code>json.loads</code> が示すのは、テキストが JSON だということだけです。許される値、型、必須項目は別に確かめる必要があります。' },
      { q: 'テストチケット 1,000 件のうち、962 件は 1 回目で合格、31 件は 1 回の再試行で修正されました。残りの 7 件はどうすべきですか？', o: ['合格するまで再試行する', 'そのまま保存する', '人に回す', 'チケットを削除する'], a: 2,
        why: '終わりのない再試行はお金の無駄で、成功しないかもしれません。修正の試みを 1 回した後は人が対応し、その割合を記録してプロンプトの改善に使います。' },
      { q: '回答はスキーマに合格しました：注文 PK-2291、¥4,400。返金の前に何をすべきですか？', o: ['何もしない。形式が正しければ内容も正しい', '念のためモデルにもう一度聞く', 'temperature を上げる', '請求システムで、注文と二重請求が実在するかを確かめる'], a: 3,
        why: '形式が正しいことと、事実であることは別です。モデルは値をでっち上げたり読み違えたりします。業務上の事実は自社のシステムで確かめます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>次のスキーマ用の <code>validate(d)</code> を書いてください：<code>category</code> は billing / bug / account / other、<code>priority</code> は low / normal / high、<code>amount_yen</code> は int。レッスンの 1 回目の回答に対して実行し、エラーを表示します。',
      hint: 'ルールの dict をループします。リストなら「値がリストに含まれること」、型なら <code>isinstance</code> で確かめます。メッセージはリストに集めます。',
      solution: [
        'import json',
        'SCHEMA = {"category": ["billing", "bug", "account", "other"],',
        '          "priority": ["low", "normal", "high"],',
        '          "amount_yen": int}',
        '',
        'def validate(d):',
        '    errs = []',
        '    for k, rule in SCHEMA.items():',
        '        v = d.get(k)',
        '        if isinstance(rule, list) and v not in rule:',
        '            errs.append(f"{k}: {v!r} not allowed")',
        '        elif isinstance(rule, type) and not isinstance(v, rule):',
        '            errs.append(f"{k}: expected {rule.__name__}")',
        '    return errs',
        '',
        'text = \'{"category": "billing", "priority": "urgent", "amount_yen": "4,400"}\'',
        'print(validate(json.loads(text)))',
        '# ["priority: \'urgent\' not allowed", \'amount_yen: expected int\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'tool-calling': {
    quiz: [
      { q: 'モデルが get_order について stop_reason "tool_call" を返しました。get_order を実行するのは誰ですか？', o: ['モデルの提供会社', 'あなたのアプリケーションのコード', 'ユーザーのブラウザ', '誰も実行しない。モデルはもう答えを知っている'], a: 1,
        why: 'モデルは呼び出しと引数を提案するだけです。コードがそれを確認し、適切な権限で実行して結果を返します。' },
      { q: 'レッスンでは、1 回目が 620 入力トークン、2 回目が 700 でした。なぜ 2 回目のほうが多いのですか？', o: ['モデルが遅くなった', 'ツールは文字数で課金される', '履歴に加えて、ツール呼び出しとその結果も送り直すから', 'temperature が上がった'], a: 2,
        why: 'ループの各回は message リスト全体を送る完全な呼び出しで、今はツール呼び出しとツールの結果も含みます。620 + 700 = 1,320 入力トークンです。' },
      { q: 'ループはいつ止めるべきですか？', o: ['停止理由が「end」になったとき、または回数の上限に達したとき', 'ちょうど 1 回ツールを呼んだ後', 'ユーザーがページを閉じたとき', '止めない。エージェントは終わるまで動かすべき'], a: 0,
        why: '「end」で抜け、ループに上限（ここでは 5 回）を設けます。混乱したモデルがいつまでもツールを呼ばないようにするためです。' },
      { q: 'モデルが amount_yen 4400 で refund を呼ぶよう求めました。最も安全な設計は？', o: ['実行する。モデルは丁寧に頼んだ', 'temperature が 0 なら実行する', 'refund をツール一覧から外し、モデルに推測させる', '自動実行しない。検証し、上限を確認し、人に承認してもらう'], a: 3,
        why: 'お金を動かしたりデータを変えたりするツールには、確認と人の承認が必要です。get_order のような読み取り専用のツールは自動で実行できます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>本物の API なしでループを再現します。<code>fake_model(msgs)</code> は 1 回目にツール呼び出しを返し、messages にツールの結果が入ると最終回答を返します。許可リストと <code>MAX_STEPS = 5</code> を使ってループを書き、最終回答を表示してください。',
      hint: 'ループの中で：偽モデルを呼び、そのメッセージを追加し、"end" なら抜けます。そうでなければ dict からツールを探して実行し、tool メッセージを追加します。',
      solution: [
        'import json',
        '',
        'def get_order(order_id):',
        '    return {"status": "shipped", "eta": "2026-12-26"}',
        '',
        'def fake_model(msgs):',
        '    if any(m["role"] == "tool" for m in msgs):',
        '        return {"stop": "end", "text": "Order PK-2291 shipped; arrives 26 Dec."}',
        '    return {"stop": "tool_call", "call": ("get_order", {"order_id": "PK-2291"})}',
        '',
        'RUN = {"get_order": get_order}',
        'MAX_STEPS = 5',
        'msgs = [{"role": "user", "content": "Where is order PK-2291?"}]',
        'for step in range(MAX_STEPS):',
        '    resp = fake_model(msgs)',
        '    msgs.append({"role": "assistant", "content": resp.get("text", "")})',
        '    if resp["stop"] == "end":',
        '        break',
        '    name, args = resp["call"]',
        '    fn = RUN.get(name)',
        '    out = fn(**args) if fn else {"error": "needs approval"}',
        '    msgs.append({"role": "tool", "content": json.dumps(out)})',
        'print(step + 1, "steps:", resp["text"])   # 2 steps: Order PK-2291 shipped; ...'
      ].join('\n'),
      lang: 'python'
    }
  },
  'conversation-state': {
    quiz: [
      { q: '2 回目に新しいメッセージだけを送ると、なぜモデルはターン 1 を覚えていないのですか？', o: ['モデルの記憶は 1 ターン分しかない', 'API はステートレスで、各呼び出しは自分に含まれるものしか見ない', 'temperature が高すぎた', 'セッションが期限切れになった'], a: 1,
        why: 'モデルは呼び出しの間に何も保持しません。必要な履歴は毎回コードが送り直す必要があります。' },
      { q: 'システムプロンプトが 300 トークン、ターン 1 が 120 トークン、新しいメッセージが 60 です。2 回目に送る入力トークンは？', o: ['60', '360', '420', '480'], a: 3,
        why: 'システム 300 + これまで 120 + 新規 60 = 480。それまでのターンは、以降すべての呼び出しに含まれます。' },
      { q: '直近 2 ターンと 100 トークンの要約だけを残すと、6 回目は 1,105 から 755 入力トークンに減ります。およそ何 % の節約ですか？', o: ['32%', '10%', '50%', '68%'], a: 0,
        why: '(1,105 − 755) ÷ 1,105 ≈ 0.32。古いターンも残っていますが、450 トークンではなく 100 トークンで表されています。' },
      { q: 'チャット履歴はどこに保存すべきですか？', o: ['ブラウザに置き、毎ターン全体を送る', 'モデル提供会社の記憶の中', '自社サーバーにセッションごとに。ブラウザはセッション ID と新しいメッセージだけを送る', 'どこにも置かない。1 ターンで十分'], a: 2,
        why: 'ブラウザが履歴を送ると、ユーザーがアシスタントの「発言」を書き換えられます。アクセス制御と保存期間のルールを付けて、サーバー側に置きます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b>システムプロンプトが 300 トークン、各ターンの（ユーザー、応答）トークンが <code>[(40, 80), (60, 90), (50, 130), (70, 70), (45, 115), (55, 145)]</code> のとき、各呼び出しの入力トークン、その合計、そして直近 2 ターンと 100 トークンの要約だけを残した場合の 6 回目を表示してください。',
      hint: 'k 回目の入力 = システム + それまでの全（ユーザー + 応答）+ ターン k のユーザー。削った呼び出しでは、古いターンを 100 に置き換えます。',
      solution: [
        'SYS, SUMMARY, KEEP = 300, 100, 2',
        'TURNS = [(40, 80), (60, 90), (50, 130), (70, 70), (45, 115), (55, 145)]',
        'inputs = []',
        'for k, (u, _) in enumerate(TURNS):',
        '    earlier = sum(a + b for a, b in TURNS[:k])',
        '    inputs.append(SYS + earlier + u)',
        'print(inputs, sum(inputs))   # [340, 480, 620, 820, 935, 1105] 4300',
        'last = len(TURNS) - 1',
        'kept = sum(a + b for a, b in TURNS[last - KEEP:last])',
        'trimmed = SYS + SUMMARY + kept + TURNS[last][0]',
        'print(trimmed, round(100 * (inputs[last] - trimmed) / inputs[last]))   # 755 32'
      ].join('\n'),
      lang: 'python'
    }
  }
});
