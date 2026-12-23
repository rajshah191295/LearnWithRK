/* Fine-Tuning track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'when-finetune': {
    quiz: [
      { q: 'ShopCo の価格は毎週変わります。「現在の価格で答える」に合う手段はどれですか？', o: ['先週の価格表でファインチューニングする', 'RAG：質問時に価格表を取得する', 'データなしで system プロンプトを長くする', 'temperature を上げる'], a: 1,
        why: '変化する事実は重みの外に置きます。RAG なら質問のたびに最新の価格表を取得できますが、ファインチューニングでは古い価格が残ります。' },
      { q: '良いプロンプトですでに 96% に達し、目標は 90% です。次はどうしますか？', o: ['それでもファインチューニングする', '例をさらに 10,000 件集める', 'プロンプトをリリースする。目標を満たす最も安い手段が勝ち', 'RAG に切り替える'], a: 2,
        why: 'プロンプトで目標を満たせるなら、学習はコストと保守を増やすだけで得るものがありません。' },
      { q: '“legal” タスクはプロンプトのテストに不合格ですが、例は 60 件しかありません。ルールではどうなりますか？', o: ['60 件の例でファインチューニングする', 'まずデータを集めて確認する', 'RAG を使う', 'あきらめる'], a: 1,
        why: '例が少なすぎると、弱く不安定なファインチューニングになります。学習の前に、きれいな例をもっと集めます（このレッスンのルールでは 500 件）。' },
      { q: 'コストの例で、トークン単価が 2 倍でもファインチューニング版のほうが安いのはなぜですか？', o: ['学習が無料だから', '1 回あたりのプロンプトトークンが約 10 分の 1 で済むから', '呼び出し回数が少ないから', 'ファインチューニング済みモデルはホスティングが不要だから'], a: 1,
        why: '100 万トークンあたり $0.50 で 2,000 トークン、対して $1.00 で 200 トークン：月 $300 対 $60、これに学習費 $40 が 1 回かかるだけです。' }
    ],
    tryit: {
      task: '<code>choose()</code> にコストのチェックを追加します。<code>calls</code>（月あたり）を引数に加え、ファインチューニングが最初の 1 か月で学習費 $40 を回収できない場合は <code>"prompt (cost)"</code> を返してください。プロンプト 2,000 トークンを $0.50/M、200 トークンを $1.00/M として計算します。呼び出し 300,000 回と 10,000 回で試してください。',
      hint: '月額のプロンプトコスト：<code>calls * 2000 / 1e6 * 0.5</code>。ファインチューニング：<code>calls * 200 / 1e6 * 1.0 + 40</code>。後者のほうが小さいときだけファインチューニングします。',
      solution: [
        'def cost(calls, tokens, price, fixed=0):',
        '    return calls * tokens / 1e6 * price \\',
        '        + fixed',
        '',
        'def choose(fresh, acc, ex, calls,',
        '           target=0.90):',
        '    if fresh:',
        '        return "RAG"',
        '    if acc >= target:',
        '        return "prompt"',
        '    if ex < 500:',
        '        return "collect data first"',
        '    few = cost(calls, 2000, 0.50)',
        '    ft = cost(calls, 200, 1.00, fixed=40)',
        '    if ft >= few:',
        '        return "prompt (cost)"',
        '    return "fine-tune"',
        '',
        'print(choose(False, .71, 2400, 300_000))',
        '# fine-tune   (300.0 vs 100.0)',
        'print(choose(False, .71, 2400, 10_000))',
        '# prompt (cost)   (10.0 vs 42.0)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'training-data': {
    quiz: [
      { q: '2 行目（“where is my parcel? ”）が削除されたのはなぜですか？', o: ['ラベルが間違っていたから', 'strip + lower の後で 0 行目と一致した、つまり重複だったから', '短すぎたから', 'メールアドレスを含んでいたから'], a: 1,
        why: '正規化したキーは大文字・小文字と前後の空白を取り除くため、どちらの行も “where is my parcel?” になります。' },
      { q: '重複排除を、学習用と検証用の分割より前に行う必要があるのはなぜですか？', o: ['速いから', '検証用の例のコピーが学習に入らないようにするため。入るとスコアが水増しされる', 'JSONL がそれを必要とするため', 'ラベルのバランスを取るため'], a: 1,
        why: '検証用の行の双子で学習すると、モデルは実質的に答えを見たことになります。これがリークです。' },
      { q: 'ここで正規表現 <code>\\S+@\\S+</code> は何をしますか？', o: ['ラベルを見つける', 'メールアドレスらしい文字列を見つけ、マスクできるようにする', '空白を削除する', 'テキストをトークンに分割する'], a: 1,
        why: '@ の前後にある空白以外の文字列にマッチし、<EMAIL> に置き換えます。そのため、モデルが本物のアドレスを目にすることはありません。' },
      { q: 'チャット形式で、モデルが出力するように学習するのはどのメッセージですか？', o: ['system メッセージ', 'user メッセージ', 'assistant メッセージ', 'すべて同じように'], a: 2,
        why: 'assistant のターンには理想的な回答が入ります。user のターンは、それに応答することを学ぶための入力です。' }
    ],
    tryit: {
      task: 'クリーニングに<b>ラベルのバランスチェック</b>を追加します。クリーニング後にラベルごとの行数を数え、2 行未満のラベルには警告を表示してください。その後、<code>train.jsonl</code> と <code>val.jsonl</code> の両方の文字列（1 行に JSON オブジェクト 1 つ）を書き出します。',
      hint: '<code>collections.Counter(label for _, label in rows)</code> を使います。各ファイルは <code>"\\n".join(json.dumps(to_chat(*r)) for r in part)</code> で組み立てます。',
      solution: [
        'import json, re',
        'from collections import Counter',
        'RAW = [("Where is my parcel?", "shipping"),',
        '       ("Refund for order 1182", "refund"),',
        '       ("where is my parcel? ", "shipping"),',
        '       ("Mail me: ana@x.test", "account"),',
        '       ("", "refund"),',
        '       ("Refund not received", "refund"),',
        '       ("Package is late", "shipping"),',
        '       ("Change my password", "account")]',
        'seen, rows = set(), []',
        'for t, label in RAW:',
        '    key = t.strip().lower()',
        '    if not key or key in seen:',
        '        continue',
        '    seen.add(key)',
        '    t = re.sub(r"\\S+@\\S+", "<EMAIL>", t)',
        '    rows.append((t.strip(), label))',
        '',
        'counts = Counter(lab for _, lab in rows)',
        'for lab, n in counts.items():',
        '    if n < 2:',
        '        print("WARNING: few rows for", lab)',
        'print(counts)  # shipping 2, refund 2, ...',
        '',
        'def to_chat(text, label):',
        '    return {"messages": [',
        '        {"role": "user", "content": text},',
        '        {"role": "assistant",',
        '         "content": label}]}',
        '',
        'val = rows[::3]',
        'train = [r for r in rows if r not in val]',
        'def jsonl(part):',
        '    return "\\n".join(json.dumps(to_chat(*r))',
        '                     for r in part)',
        'print(jsonl(train).count("\\n") + 1)  # 4',
        'print(jsonl(val).count("\\n") + 1)    # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sft-loop': {
    quiz: [
      { q: 'マスク <code>[0,0,0,0,1,1,1]</code> は何をしますか？', o: ['モデルから回答を隠す', '損失で回答のトークンだけを数える', '入力からプロンプトを取り除く', '学習率を選ぶ'], a: 1,
        why: 'モデルはプロンプトも読みますが、損失、つまり勾配は回答のトークンからだけ生じます。' },
      { q: '学習前、正しいトークン “ship” の p は 0.05 でした。その −log p はおよそいくつですか？', o: ['0.05', '0.95', '2.95', '20'], a: 2,
        why: '−ln(0.05) ≈ 3.0。確率が低いと、そのトークンの損失は大きくなります。' },
      { q: '3 エポック後も、プロンプトの確率が変わらないのはなぜですか？', o: ['それらの学習率が 0 だったから', '勾配にマスク 0 が掛けられたから', 'もともと完璧だったから', 'モデルが忘れたから'], a: 1,
        why: '<code>grad = -(1 - p) * mask</code>：マスクされたトークンの勾配は 0 なので、スコアは決して動きません。' },
      { q: '終了トークンが回答の一部なのはなぜですか？', o: ['損失を小さくするため', 'モデルがどこで書くのをやめるかを学ぶため', 'JSON で必須だから', 'プロンプトを隠すため'], a: 1,
        why: '終了トークンを学習していないと、モデルはラベルの後も生成を続けることがあります。' }
    ],
    tryit: {
      task: '同じ SFT ループを、マスク<b>なし</b>（7 トークンすべてを数える）とマスクありで、それぞれ 3 エポック実行します。両方の実行について、回答だけの損失と、最初のプロンプトトークンの確率を表示してください。何が変わりますか？',
      hint: '<code>z</code> をコピーし、<code>grad = -(1 - sig(z)) * m</code> で 3 回更新して最終的な <code>z</code> を返す <code>train(m)</code> を書きます。測定には毎回、回答のマスクを使います。',
      solution: [
        'import numpy as np',
        'sig = lambda z: 1 / (1 + np.exp(-z))',
        'z0 = np.array([.4, -1., .2, -.5,',
        '               -2.9, -1.4, -.8])',
        'ans = np.array([0] * 4 + [1] * 3)',
        'every = np.ones(7)',
        '',
        'def loss(z, m):',
        '    nll = -np.log(sig(z))',
        '    return (nll * m).sum() / m.sum()',
        '',
        'def train(m, lr=2.0, epochs=3):',
        '    z = z0.copy()',
        '    for _ in range(epochs):',
        '        z = z + lr * (1 - sig(z)) * m',
        '    return z',
        '',
        'for name, m in (("masked", ans),',
        '                ("no mask", every)):',
        '    z = train(m)',
        '    print(name, round(loss(z, ans), 2),',
        '          round(sig(z[0]), 2))',
        '# masked 0.2 0.6   -> prompt untouched',
        '# no mask 0.2 0.88 -> prompt learned too'
      ].join('\n'),
      lang: 'python'
    }
  }
});
