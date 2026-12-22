/* AI Agents track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'agent-loop': {
    quiz: [
      { q: 'エージェントループの 1 ターンのステップは何ですか？', o: ['学習、テスト、デプロイ、監視', 'モデルが考えて行動を選び、コードがツールを実行し、結果がメッセージに追加される', 'ユーザーがプロンプトを書き、モデルが 1 回返答する', 'ツールがモデルを選び、そのモデルがツールを実行する'], a: 1,
        why: '考える → 行動する → 観察する。観察結果が <code>messages</code> に追加され、ループがもう一周します。' },
      { q: 'レッスンでは、エージェントが最終回答を出したとき、リストにはいくつのメッセージがありますか？', o: ['3', '4', '5', '6'], a: 3,
        why: 'ユーザーの目標 1 + 2 × (assistant の呼び出し + ツールの結果) + 最終的な assistant の回答 1 = 6。' },
      { q: 'なぜ <code>run_agent</code> に <code>max_steps</code> の上限があるのですか？', o: ['モデルを賢くするため', 'Python ではツールを 5 回しか実行できないから', '混乱したモデルが永遠にループして時間とお金を浪費しないように', 'プロンプトを短く保つため'], a: 2,
        why: 'モデルが回答を出さなくても、上限があればループは終わります。実際のエージェントは時間とコストにも上限を設けます。' },
      { q: 'なぜ毎ターン <code>messages</code> リスト全体をモデルに送るのですか？', o: ['モデルは呼び出し間の記憶を持たないので、このリストが作業記憶になる', '返答が速くなる', 'API は最低 5 件のメッセージを必要とする', 'ツールがそれを読めるように'], a: 0,
        why: 'モデルの各呼び出しはまっさらな状態で始まります。以前の行動やツールの結果は、メッセージに含まれているときだけモデルにとって「存在」します。' }
    ],
    tryit: {
      task: '代わりのモデルを、<b>決して</b>回答しないように変更しましょう：常に <code>weather</code> を要求します。<code>max_steps=3</code> で <code>run_agent</code> を実行します。何が返り、最後にリストにはいくつのメッセージがありますか？',
      hint: '<code>llm()</code> が常に weather の呼び出しを返すようにします。各ステップで、1 件のユーザーメッセージに 2 件のメッセージ（assistant + tool）が加わります。数えられるようにリストも返しましょう。',
      solution: [
        'def weather(city): return {"Lisbon": 21}[city]',
        'TOOLS = {"weather": weather}',
        '',
        'def llm(messages):                     # never answers',
        '    return {"tool": "weather", "args": {"city": "Lisbon"}}',
        '',
        'def run_agent(goal, max_steps=3):',
        '    messages = [{"role": "user", "content": goal}]',
        '    for step in range(max_steps):',
        '        reply = llm(messages)',
        '        messages.append({"role": "assistant", "content": reply})',
        '        if "answer" in reply:',
        '            return reply["answer"], messages',
        '        result = TOOLS[reply["tool"]](**reply["args"])',
        '        messages.append({"role": "tool", "content": result})',
        '    return "Stopped: hit max_steps", messages',
        '',
        'text, msgs = run_agent("How warm is Lisbon?")',
        'print(text, len(msgs))   # Stopped: hit max_steps 7'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-calling': {
    quiz: [
      { q: 'ツール定義を構成する 3 つの要素はどれですか？', o: ['名前、説明、引数の JSON スキーマ', 'URL、パスワード、タイムアウト', 'モデル、プロンプト、温度（temperature）', '入力、出力、価格'], a: 0,
        why: 'モデルは名前と説明を読んでツールを選び、スキーマを読んでどの引数を送るかを知ります。' },
      { q: 'モデルがツールを使いたいとき、何を返しますか？', o: ['ツールの結果', '構造化された呼び出し：ツール名とその引数', 'モデル自身が実行する Python コード', '何も返さない（ツールが勝手に起動する）'], a: 1,
        why: 'モデルは依頼するだけです。コードが <code>{name, arguments}</code> を受け取り、実行するかどうかを決めます。' },
      { q: 'モデルが <code>unit: "K"</code> を要求しましたが、スキーマは C か F しか許可しません。コードはどうすべきですか？', o: ['とにかくツールを実行する', 'プログラムをクラッシュさせる', '黙って "C" に変える', 'ツールを実行せず、エラーをツールメッセージとして返す'], a: 3,
        why: '明確なエラーを返せば、モデルは次のターンで呼び出しを修正できます（レッスンでは <code>unit: "F"</code> に直しました）。' },
      { q: 'レッスンのツールで計算すると、21 °C は何 °F ですか？', o: ['53.8', '69.8', '70.0', '42'], a: 1,
        why: '21 × 9 / 5 + 32 = 37.8 + 32 = 69.8.' }
    ],
    tryit: {
      task: '電卓ツールを追加しましょう。どちらも必須の数値である <code>add(a, b)</code> のスキーマと、フィールドが欠けているか値が数値でない場合にエラー文字列を返す <code>validate(args)</code> を書きます。<code>{"a": 2, "b": 3}</code>、<code>{"a": 2}</code>、<code>{"a": 2, "b": "x"}</code> でテストします。',
      hint: '<code>schema["required"]</code> をループして欠けているキーを見つけます。数値の判定には <code>isinstance(v, (int, float))</code> を使います。',
      solution: [
        'add_tool = {"name": "add",',
        '  "description": "Add two numbers",',
        '  "input_schema": {"type": "object",',
        '    "properties": {"a": {"type": "number"},',
        '                   "b": {"type": "number"}},',
        '    "required": ["a", "b"]}}',
        '',
        'def validate(args, schema=add_tool["input_schema"]):',
        '    for key in schema["required"]:',
        '        if key not in args:',
        '            return "missing " + key',
        '        if not isinstance(args[key], (int, float)):',
        '            return key + " must be a number"',
        '',
        'def add(a, b): return a + b',
        '',
        'for args in [{"a": 2, "b": 3}, {"a": 2}, {"a": 2, "b": "x"}]:',
        '    err = validate(args)',
        '    print(f"error: {err}" if err else add(**args))',
        '# 5 / error: missing b / error: b must be a number'
      ].join('\n'),
      lang: 'python'
    }
  },

  'agent-memory': {
    quiz: [
      { q: 'エージェントの短期記憶とは何ですか？', o: ['保存された事実のデータベース', 'モデルの重み', '現在コンテキストウィンドウにあるメッセージ', 'ツールの一覧'], a: 2,
        why: '短期記憶とは、この呼び出しでモデルが見られるものです。セッションが終わると失われます。' },
      { q: 'ウィンドウには 6 件のメッセージが入り、7 件目が届きました。古い 4 件が 1 件に要約されます。今、コンテキストにはいくつのメッセージがありますか？', o: ['4', '3', '6', '7'], a: 0,
        why: '要約 1 件 + 直近の 3 件 = 4 件。会話を続ける余地が残ります。' },
      { q: 'まったく新しいセッションで、エージェントはユーザーがベジタリアンだとどうやって知るのですか？', o: ['モデルが学習から覚えている', 'その事実が長期記憶に保存され、新しいコンテキストに呼び出された', 'コンテキストウィンドウは決してクリアされない', 'ユーザーにもう一度尋ねる'], a: 1,
        why: '長期記憶はモデルの外にあります。新しいセッションの開始時に、エージェントが保存した事実をプロンプトに読み込みます。' },
      { q: '古いターンを要約することのリスクは何ですか？', o: ['モデルの学習が遅くなる', 'ツールが動かなくなる', 'ウィンドウが大きくなる', 'ユーザーが大事にしている詳細が要約で失われることがある'], a: 3,
        why: '要約はもともと短くするものです。重要な事実は別に保存するか、何を残すべきかを要約役に伝えましょう。' }
    ],
    tryit: {
      task: '<code>add(context, msg, window=6, keep=3)</code> を書きましょう：コンテキストが <code>window</code> より長くなったら、最後の <code>keep</code> 件以外をすべて 1 件の要約メッセージに置き換えます。<code>"summary of N messages"</code> を返す代わりの <code>summarize(msgs)</code> を使います。7 件のメッセージを追加して結果を出力します。',
      hint: '<code>context[:-keep]</code> と <code>context[-keep:]</code> で分割します。呼び出し側のリストが変わるよう、<code>context[:] = ...</code> で代入し直します。',
      solution: [
        'def summarize(msgs):                   # stand-in llm() call',
        '    return f"summary of {len(msgs)} messages"',
        '',
        'def add(context, msg, window=6, keep=3):',
        '    context.append(msg)',
        '    if len(context) > window:',
        '        old, recent = context[:-keep], context[-keep:]',
        '        note = {"role": "system", "content": summarize(old)}',
        '        context[:] = [note] + recent',
        '',
        'context = []',
        'for i in range(7):',
        '    add(context, {"role": "user", "content": f"msg {i}"})',
        'print([m["content"] for m in context])',
        '# [\'summary of 4 messages\', \'msg 4\', \'msg 5\', \'msg 6\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'planning': {
    quiz: [
      { q: 'タスク分解とは何ですか？', o: ['難しすぎるタスクを削除すること', 'すべてのタスクを同時に実行すること', '大きな目標を、順序付きの小さなサブタスクに分けること', 'より小さなモデルを学習させること'], a: 2,
        why: '小さなステップなら、モデルは 1〜2 回のツール呼び出しでこなしやすく、追跡もしやすくなります。' },
      { q: 'レッスンで「Fetch DB sales」が失敗した直後に何が起こりますか？', o: ['失敗としてマークされ、エラーがプランナーに戻され、プランナーが新しいステップを追加する', 'エージェントが止まり、成功を報告する', '何もなかったかのように次のステップが実行される', '計画全体が削除される'], a: 0,
        why: '失敗とマークすることでボードが正確に保たれ、エラーがプランナーに何を変えるべきかを伝えます。' },
      { q: '新しいステップ「Load backup CSV」はどこに挿入されましたか？', o: ['一番最初', '計画の最後', 'すべてのステップを置き換えた', '失敗したステップの直後、残りのステップの前'], a: 3,
        why: '<code>plan[i + 1:i + 1] = ...</code> は位置 <code>i</code> の後に挿入するので、後のステップは下にずれます。' },
      { q: '最後にボードは完了 4、失敗 1 を示しました。それでも目標を達成できたのはなぜですか？', o: ['失敗したステップも完了として数えられる', '回復用のステップが失敗したステップの代わりになった', 'プランナーが失敗を無視した', 'レポートが不要だった'], a: 1,
        why: 'バックアップの CSV から同じデータが得られたので、残りのステップで目標を達成できました。' }
    ],
    tryit: {
      task: 'リトライの上限を追加しましょう。プランナーに新しいルートを求めるのは最大 <b>2</b> 回までとなるようにループを変更します。3 回目の失敗が起きたら停止し、<code>"needs a human"</code> を返します。<code>"DB"</code> または <code>"CSV"</code> を含むタスクでは常に失敗する <code>run()</code> と、常に <code>"Load backup CSV"</code> を提案するプランナーでテストします。',
      hint: 'カウンター <code>replans = 0</code> を用意します。<code>except</code> ブロックで、プランナーを呼ぶ前にそれを確認し、呼んだ後に増やします。',
      solution: [
        'def llm_plan(goal, error=None):',
        '    if error: return ["Load backup CSV"]',
        '    return ["Pick dates", "Fetch DB sales", "Email team"]',
        '',
        'def run(task):',
        '    if "DB" in task or "CSV" in task:',
        '        raise TimeoutError("still down")',
        '',
        'def todo(ts): return [{"task": t, "status": "todo"} for t in ts]',
        '',
        'def execute(goal, max_replans=2):',
        '    plan, i, replans = todo(llm_plan(goal)), 0, 0',
        '    while i < len(plan):',
        '        try:',
        '            run(plan[i]["task"])',
        '            plan[i]["status"] = "done"',
        '        except TimeoutError as err:',
        '            plan[i]["status"] = "failed"',
        '            if replans == max_replans:',
        '                return "needs a human", plan',
        '            replans += 1',
        '            plan[i + 1:i + 1] = todo(llm_plan(goal, err))',
        '        i += 1',
        '    return "done", plan',
        '',
        'print(execute("Send the weekly sales report")[0])  # needs a human'
      ].join('\n'),
      lang: 'python'
    }
  }
});
