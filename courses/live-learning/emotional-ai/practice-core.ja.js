/* Emotional AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'affective-computing': {
    quiz: [
      { q: '次元モデルにおいて、<b>感情価（valence）</b>は何を表しますか？', o: ['感情がどれだけ落ち着いているか、興奮しているか', '感情がどれだけ快いか、不快か', '感情がどれだけ長く続くか', 'モデルがどれだけ確信しているか'], a: 1,
        why: '感情価は不快から快までの軸です。覚醒度（arousal）は、落ち着きから興奮までを表す別の軸です。' },
      { q: '怒りと恐れは、感情価–覚醒度の平面上で近い位置にあります。なぜですか？', o: ['同じ感情だから', 'この平面はポジティブな感情にしか使えないから', 'どちらも不快で覚醒度が高いため、2 つの数値ではうまく区別できないから', '恐れには覚醒度がないから'], a: 2,
        why: 'どちらの感情も不快で、活性化した状態です。区別するには、文脈や、支配性（dominance）のような 3 つ目の次元など、さらに情報が必要です。' },
      { q: '「お茶を飲みながら過ごす静かな夜」は、6 つの基本カテゴリーのどれからも遠い位置になりました。これは何を示していますか？', o: ['評価が間違っていた', '固定されたカテゴリーのリストでは、穏やかさや満ち足りた気持ちのような状態を取りこぼすことがある', '穏やかな感情には感情価がない', 'ネガティブな感情しか測定できない'], a: 1,
        why: '6 カテゴリーのリストには「穏やか」や「満ち足りた」がないため、最も近いラベル（joy）では当てはまりが悪くなります。次元モデルなら、それでも位置づけられます。' },
      { q: 'モデルが笑顔の人の写真に「joy」とラベルを付けました。実際に測定したものは何ですか？', o: ['その人の本当の内面の感情', 'その人の性格', 'その人が嘘をついているかどうか', '表に出たシグナル。実際の感情と一致するとは限らない'], a: 3,
        why: '笑顔は礼儀、緊張、癖であることもあります。モデルが見ているのは表に出たシグナルであり、感じている感情そのものではありません。' }
    ],
    tryit: {
      task: '<code>"excited"</code>、<code>"tense"</code>、<code>"low"</code>、<code>"relaxed"</code> のいずれかを返す <code>quadrant(valence, arousal)</code> と、レッスンのアンカーから最も近いカテゴリーを返す <code>nearest(point)</code> を書きましょう。4 つの例文でテストします。お茶の夜は <code>"relaxed"</code> になるはずですが、最も近いカテゴリーは当てはまりが悪いはずです。',
      hint: '符号を使います。快 + 興奮 = excited、不快 + 興奮 = tense、不快 + 落ち着き = low、快 + 落ち着き = relaxed です。<code>nearest</code> では <code>min(ANCHOR, key=lambda c: math.dist(p, ANCHOR[c]))</code> を使い、距離も返します。',
      solution: [
        'import math',
        'ANCHOR = {"joy": (0.8, 0.5), "anger": (-0.6, 0.75),',
        '          "sadness": (-0.7, -0.4), "fear": (-0.75, 0.45),',
        '          "surprise": (0.1, 0.85), "disgust": (-0.6, 0.25)}',
        '',
        'def quadrant(v, a):',
        '    if a >= 0:',
        '        return "excited" if v >= 0 else "tense"',
        '    return "relaxed" if v >= 0 else "low"',
        '',
        'def nearest(p):',
        '    c = min(ANCHOR, key=lambda k: math.dist(p, ANCHOR[k]))',
        '    return c, round(math.dist(p, ANCHOR[c]), 2)',
        '',
        'for p in [(0.8, 0.7), (-0.35, 0.55), (-0.6, -0.6), (0.6, -0.5)]:',
        '    print(p, quadrant(*p), nearest(p))',
        '# (0.6, -0.5) relaxed (\'joy\', 1.02)  <- poor fit'
      ].join('\n'),
      lang: 'python'
    }
  },

  'text-emotion': {
    quiz: [
      { q: 'レッスンの辞書と否定のルールでは、<code>lexicon_score("not bad")</code> は何を返しますか？', o: ['−2', '0', '+2', '+4'], a: 2,
        why: '「bad」は −2 で、「not」は次のスコア付きの単語を反転させます：−1 × −2 = +2。' },
      { q: '感情分類器が joy 0.31、anger 0.23、neutral 0.17 … を返しました。最も適切な解釈はどれですか？', o: ['書き手は確実に幸せである', 'モデルは確信していない。「joy」は弱い推測として扱う', 'テキストには感情がない', '怒りはありえない'], a: 1,
        why: '最上位の確率が 0.31 というのは低い値です。レッスンではこれは皮肉のメッセージで、最上位のラベルは誤りでした。' },
      { q: '「Third delay this week.」を追加すると結果が変わったのはなぜですか？', o: ['テキストが長くなり、スコアが上がったから', '「great」という単語が取り除かれたから', '文脈から前の褒め言葉が皮肉だとわかり、モデルが anger に移ったから', '分類器は文脈を無視するから'], a: 2,
        why: '皮肉かどうかは、その前に何があったかによります。文脈を加えると、分類器は anger に 0.60 を出しました。' },
      { q: 'softmax は分類器の生のスコアに何をしますか？', o: ['合計が 1 になる確率に変換する', 'スコアを 1 つランダムに選ぶ', '否定的な単語を取り除く', '感情をアルファベット順に並べる'], a: 0,
        why: 'softmax(z)ₖ = exp(zₖ) / Σ exp(z)。各出力は 0 から 1 の間で、合計は 1 になります。' }
    ],
    tryit: {
      task: '否定語が<b>3 語以内</b>にある次のスコア付きの単語だけを反転させるように <code>lexicon_score</code> を拡張し、最上位の感情を返し、その確率がしきい値未満なら <code>"unsure"</code> を返す <code>label(probs, threshold=0.5)</code> を追加しましょう。<code>"not really very good"</code> と皮肉の確率でテストします。',
      hint: '否定語で 3 にセットし、単語ごとに 1 ずつ減るカウンター <code>left</code> を持ち、<code>left &gt; 0</code> の間だけ反転させます。<code>label</code> では <code>max(probs, key=probs.get)</code> を使います。',
      solution: [
        'import re',
        'LEX = {"good": 2, "great": 3, "love": 3,',
        '       "bad": -2, "late": -1, "awful": -3}',
        'NEGATORS = {"not", "never", "no"}',
        '',
        'def lexicon_score(text, window=3):',
        '    score, left = 0, 0',
        '    for w in re.findall(r"[a-z\']+", text.lower()):',
        '        if w in NEGATORS:',
        '            left = window',
        '            continue',
        '        if w in LEX:',
        '            score += -LEX[w] if left > 0 else LEX[w]',
        '            left = 0',
        '        left = max(0, left - 1)',
        '    return score',
        '',
        'def label(probs, threshold=0.5):',
        '    top = max(probs, key=probs.get)',
        '    return top if probs[top] >= threshold else "unsure"',
        '',
        'print(lexicon_score("not really very good"))   # -2',
        'print(label({"joy": 0.31, "anger": 0.23, "neutral": 0.17}))  # unsure'
      ].join('\n'),
      lang: 'python'
    }
  },

  'voice-emotion': {
    quiz: [
      { q: '音声を約 20〜25 ms の短いフレームで分析するのはなぜですか？', o: ['ファイルを小さくするため', 'それほど短い時間なら音はほぼ一定なので、ピッチやエネルギーを測定できるため', '人は 1 フレームに 1 語話すため', 'ポーズを取り除くため'], a: 1,
        why: '音声は絶えず変化しますが、短いフレームならほぼ一定です。フレームごとの値は時系列となり、要約できます。' },
      { q: '同じ言葉の 2 つのテイクで、B のほうが大きく、高く、速い声です。最も確実に言えることはどれですか？', o: ['B のほうが活性化している（覚醒度が高い）ように聞こえる', 'B では話者が怒っている', 'B では話者が喜んでいる', 'B は別の人が録音した'], a: 0,
        why: 'ピッチ、声の大きさ、速さは覚醒度に連動します。怒り、恐れ、興奮のいずれでもこれらは上がるため、具体的な感情はわかりません。' },
      { q: 'ピッチを話者自身のベースラインと比べるべきなのはなぜですか？', o: ['ベースラインで音声が大きくなるから', 'ピッチは感情によって決して変わらないから', '女性の声だけがピッチを変えるから', '生まれつきのピッチは人によって大きく異なるため、高い声が興奮した声とは限らないから'], a: 3,
        why: '話者ごとに正規化する（たとえば、その人の落ち着いた発話に対する z スコアを使う）ことで、感情と無関係な違いを取り除けます。' },
      { q: 'レッスンでは、テイク A は 3 音節で 1.2 秒でした。話す速さはいくつですか？', o: ['3.6 音節/秒', '1.2 音節/秒', '2.5 音節/秒', '0.4 音節/秒'], a: 2,
        why: '3 音節 ÷ 1.2 秒 = 毎秒 2.5 音節です。テイク B は同じ言葉を 0.8 秒で話したので、毎秒 3.75 音節です。' }
    ],
    tryit: {
      task: 'テイクの各特徴量を、同じ話者の落ち着いたベースラインのテイクに対する z スコアで表す <code>zscore_features(take, baseline)</code> と、ピッチ・エネルギー・速さの z スコアの平均を返す <code>arousal(z)</code> を書きましょう。テイク B にはレッスンの数値を使い、ベースラインには落ち着いた 3 つのテイクを使います。',
      hint: '各特徴量について <code>(x - mean(baseline)) / std(baseline)</code> を計算します。<code>statistics.mean</code> と <code>statistics.stdev</code> を使います。',
      solution: [
        'from statistics import mean, stdev',
        '',
        'baseline = [                  # same speaker, three calm takes',
        '    {"pitch": 174, "energy": 0.34, "rate": 2.5},',
        '    {"pitch": 181, "energy": 0.38, "rate": 2.8},',
        '    {"pitch": 168, "energy": 0.31, "rate": 2.6},',
        ']',
        'take_b = {"pitch": 301, "energy": 0.87, "rate": 3.75}',
        '',
        'def zscore_features(take, base):',
        '    return {k: (take[k] - mean(b[k] for b in base))',
        '               / stdev(b[k] for b in base) for k in take}',
        '',
        'def arousal(z):',
        '    return mean(z.values())',
        '',
        'z = zscore_features(take_b, baseline)',
        'print({k: round(v, 1) for k, v in z.items()})',
        'print("arousal z:", round(arousal(z), 1))   # far above this speaker\'s calm'
      ].join('\n'),
      lang: 'python'
    }
  }
});
