/* Voice AI track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'voice-pipeline': {
    quiz: [
      { q: 'カスケード型の音声エージェントでは、段階の通常の順序はどれですか？', o: ['TTS → LLM → STT → VAD', 'VAD → STT → LLM → TTS', 'STT → TTS → VAD → LLM', 'LLM → VAD → TTS → STT'], a: 1,
        why: '発話の終わりを検出し、テキストに変換し、何をするか決め、返答を読み上げます。' },
      { q: 'STT が “14” ではなく “40” と聞き取りました。LLM が気付かないのはなぜですか？', o: ['temperature が低すぎるから', 'テキストだけを見て、音声は見ないから', 'VAD が数字を削除したから', 'LLM は数字を読めないから'], a: 1,
        why: '誤りは下流へ流れます。STT の後は、すべての段階が書き起こしを信頼します。' },
      { q: '人数の間違いのような代償の大きい誤りに対して、最も適切な対策はどれですか？', o: ['より大きな LLM を使う', '実行前に重要な詳細を確認する（“40 people, right?”）', 'VAD をオフにする', 'より速く話す'], a: 1,
        why: '信頼度が低いとき、またはアクションの影響が大きいときは、数字、名前、日付を確認します。数字は 1 桁ずつ読み上げます。' },
      { q: '単一の speech-to-speech モデルと比べたカスケードの主な利点は何ですか？', o: ['常にレイテンシが低い', '発信者の声の調子を保てる', '途中のテキストをログ、テスト、ガードでき、部品も交換できる', 'LLM が不要'], a: 2,
        why: 'speech-to-speech は通常より速く、声の調子も保ちます。カスケードは制御性と可視性をもたらします。' }
    ],
    tryit: {
      task: '予約エージェントを安全にしましょう。人数が 12 名を超える<b>か</b>、STT の信頼度が 0.6 未満なら、<code>turn()</code> は “N people, right?” と尋ねて予約を保留します。次のターンでは、発信者が “yes” と言った場合にだけ予約します。通常の通話、聞き間違えた “40”、そして “yes” でテストしてください。',
      hint: '<code>turn()</code> から返答と保留中のアクション（または <code>None</code>）の 2 つを返します。保留中のアクションは、次の呼び出しに <code>pending</code> として渡します。',
      solution: [
        'BOOKINGS = []',
        'MAX_PARTY = 12',
        '',
        'def llm(text):                # stand-in',
        '    n = [w for w in text.split()',
        '         if w.isdigit()]',
        '    return {"people": int(n[0]), "at": n[1]}',
        '',
        'def turn(audio, pending=None):',
        '    if pending:',
        '        if audio["heard"] == "yes":',
        '            BOOKINGS.append(pending)',
        '            return "Booked.", None',
        '        return "How many people?", None',
        '    act = llm(audio["heard"])',
        '    big = act["people"] > MAX_PARTY',
        '    if big or audio["conf"] < 0.6:',
        '        n = act["people"]',
        '        q = f"{n} people, right?"',
        '        return q, act         # hold it',
        '    BOOKINGS.append(act)',
        '    return "Booked.", None',
        '',
        'a = {"heard": "table for 4 at 7",',
        '     "conf": .93}',
        'print(turn(a)[0])  # Booked.',
        'b = {"heard": "table for 40 at 7",',
        '     "conf": .71}',
        'reply, held = turn(b)',
        'print(reply)       # 40 people, right?',
        'print(turn({"heard": "yes"}, held)[0])',
        'print(len(BOOKINGS))  # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'latency-budget': {
    quiz: [
      { q: '音声のレイテンシ予算では何を測定すべきですか？', o: ['返答全体が終わるまでの時間', '発信者の発話の終わりから、返答の最初の音までの時間', 'LLM の毎秒トークン数', '通話全体の長さ'], a: 1,
        why: '発信者が感じるのは話し終えた後の間です。返答の残りは、聞いている間にストリーミングできます。' },
      { q: 'バッチの各段階が 500 + 600 + 1,500 + 900 + 100 ms のとき、発信者が最初の音を聞くのはいつですか？', o: ['1,500 ms', '2,400 ms', '3,600 ms', '900 ms'], a: 2,
        why: '各段階は前の段階が完全に終わるのを待つので、時間はそのまま足し算になり、3,600 ms です。' },
      { q: 'TTS が最初のトークンではなく最初の<b>文</b>で始まるのはなぜですか？', o: ['トークンのコストが高すぎるから', '文なら自然な発話に十分な文脈があり、しかも早く始められるから', 'TTS は数字を読めないから', 'LLM は文単位でしか送らないから'], a: 1,
        why: 'トークンごとに話すとぶつ切りに聞こえ、返答全体を待つと遅くなります。文がちょうどよい落としどころです。' },
      { q: '10 ターンの中央値は 975 ms ですが、1 ターンは 2,300 ms かかりました。チームは何を監視すべきですか？', o: ['中央値だけ', '最速のターンだけ', '段階ごとのテールパーセンタイル（p90/p95）', '何もしない（中央値は予算内）'], a: 2,
        why: '遅いターンは壊れた通話のように感じられます。段階ごとのテールパーセンタイルを見れば、それがどのくらいの頻度で、どこで起きているかが分かります。' }
    ],
    tryit: {
      task: '最初の音までの合計時間、1,000 ms の予算をどれだけ超えているか、そして<b>最大の段階</b>を返す <code>check(stages)</code> を書いてください。次に最近順位法（nearest-rank）のパーセンタイル <code>p(runs, q)</code> を書き、レッスンの 10 回分の p50、p90、p95 を表示します。',
      hint: '最大の段階は <code>max(stages, key=stages.get)</code> です。最近順位法：並べ替えてからインデックス <code>ceil(q / 100 × n) − 1</code> を取ります。<code>-(-a // b)</code> は切り上げ除算です。',
      solution: [
        'BUDGET = 1000',
        'stages = {"vad": 500, "stt": 100,',
        '          "llm": 350, "tts": 150,',
        '          "net": 100}',
        '',
        'def check(stages, budget=BUDGET):',
        '    total = sum(stages.values())',
        '    worst = max(stages, key=stages.get)',
        '    return total, total - budget, worst',
        '',
        'print(check(stages))   # (1200, 200, \'vad\')',
        '',
        'def p(runs, q):          # nearest rank',
        '    s = sorted(runs)',
        '    k = -(-q * len(s) // 100) - 1',
        '    return s[max(k, 0)]',
        '',
        'runs = [940, 980, 1010, 960, 2300,',
        '        970, 950, 990, 1000, 930]',
        'for q in (50, 90, 95):',
        '    print(q, p(runs, q))  # 970 1010 2300'
      ].join('\n'),
      lang: 'python'
    }
  },

  'turn-taking': {
    quiz: [
      { q: '無音フレーム 3 つをルールにしたとき、ターンが早く終わりすぎたのはなぜですか？', o: ['しきい値が高すぎたから', '発信者の考える間が 3 フレーム以上あり、終わりのように見えたから', 'マイクがオフだったから', 'ボットが話していたから'], a: 1,
        why: '文の途中で 300 ms の間があるのは普通のことです。短い無音タイムアウトでは、本当の終わりと区別できません。' },
      { q: '意味的エンドポイント検出は何を加えますか？', o: ['より感度の高いマイク', 'ターンを終える前に、そこまでの言葉が言い終えたように聞こえるかを確認する', 'VAD を取り除く', 'より速く話す'], a: 1,
        why: '“I’d like to…” は途中に聞こえるので長めに待ち、“…book a table.” は言い終えたように聞こえるのですぐに終了します。' },
      { q: 'ボットが話している間に、発信者が 1 フレームだけ “mm-hm” と言いました。どうすべきですか？', o: ['すぐにボットを止める', '話し続ける（割り込みではなく相づちだから）', '通話を終了する', '返答を最初からやり直す'], a: 1,
        why: '発話フレームが最低限（ここでは 2 つ）連続することを条件にすれば、短い相づちやノイズを除外できます。' },
      { q: 'バージインの後、会話履歴には何を保存すべきですか？', o: ['予定していた返答全体', '実際に再生された言葉だけ', 'ボットの発話は何も保存しない', '発信者の言葉だけ'], a: 1,
        why: 'そうしないと、LLM はすでに “what time?” と尋ねたと思い込み、その質問を飛ばしてしまいます。' }
    ],
    tryit: {
      task: '<code>end_of_turn</code> を賢くしましょう。発話セグメントを数え、間が始まったら、それまでに聞いたセグメントの書き起こし（<code>SEG_TEXT</code>）に対して <code>pick_wait()</code> で待ち時間を選びます。レッスンのエネルギー値を使うと、ターンはフレーム 7 ではなく 16 で終わる必要があります。',
      hint: 'あるフレームの音が大きく、直前のフレームがそうでなかったときに新しいセグメントが始まります。無音フレームを数える間は、<code>SEG_TEXT[seg - 1]</code> を使って待ち時間を選びます。',
      solution: [
        'E = [.02, .30, .42, .38, .35, .05,',
        '     .04, .03, .04, .33, .40, .45,',
        '     .37, .31, .03, .02, .02, .03,',
        '     .02, .02, .02, .03, .02, .02]',
        'TH = 0.1',
        'SEG_TEXT = ["I\'d like to",',
        '            "I\'d like to book a table."]',
        '',
        'def pick_wait(text):',
        '    return 3 if text.endswith(".") else 8',
        '',
        'def end_of_turn(E, seg_text):',
        '    seg, quiet, prev = 0, 0, False',
        '    for i, e in enumerate(E):',
        '        talk = e > TH',
        '        if talk and not prev:',
        '            seg += 1          # new segment',
        '        if talk:',
        '            quiet = 0',
        '        elif seg:',
        '            quiet += 1',
        '            text = seg_text[seg - 1]',
        '            if quiet == pick_wait(text):',
        '                return i',
        '        prev = talk',
        '',
        'print(end_of_turn(E, SEG_TEXT))   # 16'
      ].join('\n'),
      lang: 'python'
    }
  }
});
