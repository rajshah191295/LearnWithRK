/* Emotional AI track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'facial-expressions': {
    quiz: [
      { q: 'AU12 のような<b>アクションユニット</b>は何を表しますか？', o: ['その人が感じている感情', '目に見える顔の筋肉の動き（例：口角を引き上げる）', 'その人が誰であるか', 'モデルがどれだけ確信しているか'], a: 1,
        why: 'アクションユニット（FACS 由来）が表すのは動きだけです。感情ラベルはすべて、その上に重ねた推論です。' },
      { q: 'レッスンでは happy = mean(AU6, AU12) で、AU6 = 0.25、AU12 = 0.85 です。happy のスコアはいくつですか？', o: ['0.85', '1.10', '0.55', '0.25'], a: 2,
        why: '(0.25 + 0.85) / 2 = 0.55 です。信頼度 0.86 は、この 0.55 をすべてのスコアの合計（0.64）で割った値です。' },
      { q: 'AU12 は強いものの、AU6（頬の引き上げ）は弱い状態です。最も慎重な解釈はどれですか？', o: ['その人は間違いなく幸せである', 'その人は嘘をついている', 'モデルが壊れている', '笑顔のような動き。礼儀、社交、緊張によるものかもしれず、感情はわからない'], a: 3,
        why: '頬の引き上げを伴わない笑顔は、社交的な場面でよく見られます。AU6 があっても、笑顔は幸せの証明にはなりません。' },
      { q: '<b>作られた表情</b>の写真で学習したモデルが、実際の利用で失敗しうるのはなぜですか？', o: ['作られた表情ははっきりして強いが、自然な表情は微妙で入り混じり、文脈に左右される', '作られた表情の写真は常に白黒である', '実際の顔にはアクションユニットがない', '作られた表情の写真にはランドマークが多すぎる'], a: 0,
        why: '俳優は教科書どおりの表情を誇張して演じます。実際の顔がそう見えることはまれなので、精度が下がり、ラベルが誤解を招きます。' }
    ],
    tryit: {
      task: '最も高いラベルとその信頼度を返し、最上位のスコアが 0.6 未満のとき、<b>または</b>ラベルが「happy」なのに AU6 が 0.5 未満のときに <code>caution</code> の注意書きを付ける <code>label(aus, rules)</code> を書きましょう。レッスンの AU の値でテストします。',
      hint: '各ラベルのスコアを、その AU の平均として計算します。信頼度 = 最高スコア ÷ スコアの合計です。注意書きの文字列のリストを作り、結果と一緒に返します。',
      solution: [
        'RULES = {"happy": ["AU6", "AU12"],',
        '         "surprise": ["AU1", "AU2", "AU26"],',
        '         "sad": ["AU1", "AU4", "AU15"]}',
        'aus = {"AU1": .05, "AU2": .04, "AU4": .02, "AU6": .25,',
        '       "AU12": .85, "AU15": .00, "AU26": .10}',
        '',
        'def label(aus, rules):',
        '    score = {e: sum(aus[u] for u in us) / len(us) for e, us in rules.items()}',
        '    best = max(score, key=score.get)',
        '    conf = round(score[best] / sum(score.values()), 2)',
        '    caution = []',
        '    if score[best] < 0.6:',
        '        caution.append("weak expression")',
        '    if best == "happy" and aus["AU6"] < 0.5:',
        '        caution.append("smile without cheek raise: may be social")',
        '    return best, conf, caution',
        '',
        'print(label(aus, RULES))',
        '# (\'happy\', 0.86, [\'weak expression\', \'smile without cheek raise: may be social\'])'
      ].join('\n'),
      lang: 'python'
    }
  },

  'multimodal-emotion': {
    quiz: [
      { q: '<b>後期融合（late fusion）</b>とは何ですか？', o: ['すべての生の入力を結合して 1 つのモデルを学習すること', 'チャネルごとにモデルを動かし、出力確率を統合すること', '最後に届いたチャネルだけを使うこと', '会話が終わるまで待つこと'], a: 1,
        why: '後期融合は、チャネルごとの予測を加重平均などで統合します。早期融合は先に特徴量を結合します。' },
      { q: '重みはテキスト 0.3、音声 0.4、顔 0.3 です。P(stressed) はそれぞれ 0.08、0.60、0.25 です。統合スコアはいくつですか？', o: ['0.31', '0.60', '0.34', '0.93'], a: 2,
        why: '0.3 × 0.08 + 0.4 × 0.60 + 0.3 × 0.25 = 0.024 + 0.240 + 0.075 = 0.339 ≈ 0.34.' },
      { q: '顔のチャネルが欠けています。テキストの重み 0.3 と音声の重み 0.4 が残っています。どの重みを使いますか？', o: ['0.43 と 0.57', '0.3 と 0.4', '0.5 と 0.5', '0.3 と 0.7'], a: 0,
        why: '残りの合計（0.7）で再正規化します。0.3 / 0.7 ≈ 0.43、0.4 / 0.7 ≈ 0.57 となり、重みの合計が再び 1 になります。' },
      { q: '言葉は「大丈夫です」、音声モデルは stressed、顔モデルは sad を示しています。最適な対応はどれですか？', o: ['ユーザーに、実はストレスを感じていると伝える', '言葉は明示的なので、テキストを信じる', '3 つのチャネルすべてを無視する', '不確かなものとして扱い、穏やかなオープンクエスチョンをするか、手助けを申し出る'], a: 3,
        why: '食い違いは信頼度が低いことを意味します。システムは、本人が自分について語ることを覆すべきではありません。' }
    ],
    tryit: {
      task: '<code>None</code> に設定されたチャネルを飛ばし、重みを再正規化する <code>fuse(probs, weights)</code> を書きましょう。あわせて、存在するすべてのチャネルで最上位の感情が同じときだけ <code>True</code> になる <code>agree</code> も返します。3 つすべてのチャネルでテストし、次に <code>face = None</code> でテストします。',
      hint: 'まず dict を絞り込みます。各加重和を、存在するチャネルの重みの合計で割ります。一致の判定では、各チャネルの最上位の感情を set に入れます。',
      solution: [
        'EMOS = ["neutral", "happy", "sad", "stressed"]',
        'W = {"text": 0.3, "voice": 0.4, "face": 0.3}',
        '',
        'def fuse(probs, weights):',
        '    live = {c: p for c, p in probs.items() if p is not None}',
        '    total = sum(weights[c] for c in live)',
        '    out = [sum(weights[c] * p[i] for c, p in live.items()) / total',
        '           for i in range(len(EMOS))]',
        '    tops = {p.index(max(p)) for p in live.values()}',
        '    return [round(v, 2) for v in out], len(tops) == 1',
        '',
        'probs = {"text": [0.60, 0.20, 0.12, 0.08],',
        '         "voice": [0.15, 0.05, 0.20, 0.60],',
        '         "face": [0.20, 0.10, 0.45, 0.25]}',
        'print(fuse(probs, W))   # ([0.3, 0.11, 0.25, 0.34], False)',
        'probs["face"] = None',
        'print(fuse(probs, W))   # ([0.34, 0.11, 0.17, 0.38], False)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'empathetic-replies': {
    quiz: [
      { q: 'ボットの返答として、共感的<b>かつ</b>誠実なのはどれですか？', o: ['「お気持ちは本当によくわかります。私も動揺しています。」', '「それはご不満ですよね。余分な請求を取り消しました。」', '「返金リクエストを作成しました。」', '「落ち着いてください。少額の請求にすぎません。」'], a: 1,
        why: 'ボットが持っていない感情を主張することなく、気持ちを受け止めたうえで助けています。' },
      { q: 'レッスンの <code>strategy()</code> で、distress が 0.85、intensity が 0.80 のとき、どのプランが返されますか？', o: ['acknowledge, validate, help', 'help', 'acknowledge, escalate', 'validate, help'], a: 2,
        why: 'distress のチェックが先に実行されます。0.85 ≥ 0.5 なので ["acknowledge", "escalate"] が返ります。タスクの解決よりも安全が優先です。' },
      { q: '人間への引き継ぎに、メッセージと推定値を含めるべきなのはなぜですか？', o: ['本人がつらい話を繰り返さずに済むように', 'ボットが会話を続けられるように', '回答を長くするため', '分類器が動作するのに必要だから'], a: 0,
        why: '文脈があれば、人間の担当者はすぐに支援を始められ、苦しんでいるユーザーにすべてを説明し直させずに済みます。' },
      { q: '<b>素っ気ない</b>返答「Refund request #4471 created.」の主な問題は何ですか？', o: ['事実として誤っている', 'エスカレーションが多すぎる', '感情があると主張している', 'タスクは解決するが、相手の気持ちを無視している'], a: 3,
        why: '素っ気ない返答は、正しくても突き放したように感じられることがあります。共感は受け止めを加えるものであり、解決の代わりになるものではありません。' }
    ],
    tryit: {
      task: '<code>strategy(s)</code> を拡張し、distress ≥ 0.5 のとき、<b>または</b>ユーザーが人間との対応を求めたとき（<code>s["asked_human"]</code>）にエスカレーションするようにしましょう。次に、「I feel」「I’m sad」「I know how you feel」のような偽りの感情の表現を検出する <code>check_reply(text)</code> を書きます。両方をテストしましょう。',
      hint: '<code>s.get("asked_human", False)</code> を使います。チェックでは、テキストを小文字にし、禁止フレーズをそれぞれ <code>in</code> で探します。',
      solution: [
        'def strategy(s):',
        '    if s["distress"] >= 0.5 or s.get("asked_human", False):',
        '        return ["acknowledge", "escalate"]',
        '    if s["intensity"] >= 0.4:',
        '        return ["acknowledge", "validate", "help"]',
        '    return ["help"]',
        '',
        'FAKE = ["i feel", "i\'m sad", "i am sad", "i know how you feel", "i\'m upset too"]',
        '',
        'def check_reply(text):',
        '    t = text.lower()',
        '    return [p for p in FAKE if p in t]',
        '',
        'print(strategy({"distress": .1, "intensity": .3, "asked_human": True}))',
        '# [\'acknowledge\', \'escalate\']',
        'print(check_reply("I know how you feel, I\'m upset too."))',
        '# [\'i know how you feel\', "i\'m upset too"]',
        'print(check_reply("That sounds really hard."))   # []'
      ].join('\n'),
      lang: 'python'
    }
  }
});
