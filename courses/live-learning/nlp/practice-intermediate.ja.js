/* NLP track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'subword-tokenization': {
    quiz: [
      { q: 'WordPiece は <code>"tokenizers"</code> を <code>token ##izer ##s</code> に分割します。<code>##</code> の意味は？', o: ['前のピースに空白なしで続く、単語の続きのピース', '語彙にない未知のピース', '2 回マージされたピース', '数値を表すピース'], a: 0,
        why: '<code>##</code> は単語の内側にあるピースを表します。付いていないピースは新しい単語の始まりなので、元のテキストを復元できます。' },
      { q: 'WordPiece はトークン化のとき、各ピースをどう選びますか？', o: ['学習した順にマージルールを再生する', '現在の位置から、語彙にある最長のピースを取る', '対数確率の合計が最も高い分割を選ぶ', '母音ごとに分割する'], a: 1,
        why: 'WordPiece は先頭からの貪欲な最長一致です。マージの再生は BPE、分割全体のスコア付けは Unigram です。' },
      { q: 'Unigram トークナイザーが 3 つの分割を −9.5、−10.0、−13.5 とスコア付けしました。どれを採用しますか？', o: ['−13.5（ピースが最も多い）', '−10.0（真ん中）', '−9.5（対数確率の合計が最も高い）', '毎回ランダムに 1 つ選ぶ'], a: 2,
        why: '対数確率は負の値で、0 に最も近い値が最も確率の高い分割です（ランダムなサンプリングは、学習時にサブワード正則化として意図的に使う場合だけです）。' },
      { q: '隠れ層サイズ 768 のまま、語彙を 30,522 から 250,002 ピースに増やしました。何が変わりますか？', o: ['単語がより多くのトークンに分かれる', 'モデルが珍しい単語を読めなくなる', '何も変わらない：語彙サイズはパラメータに影響しない', '系列は短くなるが、埋め込みテーブルが約 23M から約 192M 個の数値に増える'], a: 3,
        why: '埋め込みのパラメータ数 = 語彙サイズ × 隠れ層サイズ。語彙を大きくすると 1 単語あたりのトークンは減りますが、メモリを消費し、珍しいピースの学習例も少なくなります。' }
    ],
    tryit: {
      task: '<code>wordpiece(w, vocab)</code> を書いてください（貪欲な最長一致、単語の内側のピースには <code>##</code>、行き詰まったら <code>["[UNK]"]</code>）。<code>vocab = {"token", "##izer", "##s", "un", "##do"}</code> で、<code>"tokenizers"</code>、<code>"undo"</code>、<code>"redo"</code> をトークン化しましょう。',
      hint: 'インデックス <code>i</code> を保持します。最長のスライス <code>w[i:j]</code> から試して <code>j</code> を縮め、<code>i &gt; 0</code> のときは先頭に <code>"##"</code> を付けます。<code>j</code> が <code>i</code> に達したら、何も一致しなかったということです。',
      solution: [
        'def wordpiece(w, vocab):',
        '    out, i = [], 0',
        '    while i < len(w):',
        '        j = len(w)',
        '        while j > i:',
        '            p = ("##" if i else "") + w[i:j]',
        '            if p in vocab:',
        '                break',
        '            j -= 1',
        '        if j == i:',
        '            return ["[UNK]"]',
        '        out.append(p)',
        '        i = j',
        '    return out',
        '',
        'vocab = {"token", "##izer", "##s", "un", "##do"}',
        'print(wordpiece("tokenizers", vocab))',
        "# ['token', '##izer', '##s']",
        'print(wordpiece("undo", vocab))  # [\'un\', \'##do\']',
        'print(wordpiece("redo", vocab))  # [\'[UNK]\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'text-classification': {
    quiz: [
      { q: 'レッスンでは、billing の単語数は n = 7、語彙は V = 18 です。billing のチケットに「app」が一度も出てこない場合、P(“app” | billing) はいくつですか？', o: ['0', '1/7', '1/18', '1/25'], a: 3,
        why: 'ラプラススムージング：(0 + 1) / (7 + 18) = 1/25。+1 がなければ 0 になり、クラスが消えてしまいます。' },
      { q: 'コードはなぜ確率を掛ける代わりに <code>math.log</code> の値を足すのですか？', o: ['対数を使えば分類器の精度が上がるから', '対数を使えばスムージングが不要になるから', '小さな数を何個も掛けると 0.0 にアンダーフローするが、対数を足せば同じ順位を安全に保てるから', 'Python は分数を掛け算できないから'], a: 2,
        why: 'log(a × b) = log a + log b で、log は単調増加なので、合計が最大のクラスは積が最大のクラスと同じです。' },
      { q: 'ナイーブベイズの「ナイーブ」とはどういう意味ですか？', o: ['クラスの事前確率を無視する', 'クラスが分かれば、単語どうしを互いに独立とみなす', '2 クラスでしか使えない', '平滑化をまったく使わない'], a: 1,
        why: 'モデルは単語どうしが影響し合わないかのように、各単語の P(word | class) を掛け合わせます。現実には誤りですが、クラスの順位付けにはたいてい十分です。' },
      { q: 'スコアは billing −9.37、bug −10.18、login −10.76 です。予測されるクラスは？', o: ['billing', 'bug', 'login', 'なし：すべてのスコアが負だから'], a: 0,
        why: '対数確率は常に負の値で、最大（0 に最も近い）のものが勝ちます。確率に戻すと、billing は 59% です。' }
    ],
    tryit: {
      task: '6 件のチケットでレッスンのナイーブベイズを学習し、<code>"payment crash"</code> と <code>"wrong password"</code> を分類してください。次に学習用チケット <code>("refund failed", "billing")</code> を追加し、事前確率とスコアが変わるか確認しましょう。',
      hint: '<code>Counter</code> でクラスごとに単語を数えます。事前確率は、そのクラスのチケット数 ÷ 全チケット数です。スコア = log(prior) + Σ log((count + 1) / (n + V))。',
      solution: [
        'import math',
        'from collections import Counter',
        '',
        'def train(data):',
        '    cnt = {c: Counter() for _, c in data}',
        '    docs = Counter(c for _, c in data)',
        '    for text, c in data:',
        '        cnt[c].update(text.split())',
        '    V = len(set().union(*cnt.values()))',
        '    return cnt, docs, V',
        '',
        'def predict(x, cnt, docs, V):',
        '    total = sum(docs.values())',
        '    def lp(c):',
        '        n = sum(cnt[c].values())',
        '        s = math.log(docs[c] / total)',
        '        for w in x.split():',
        '            s += math.log((cnt[c][w] + 1) / (n + V))',
        '        return s',
        '    return max(cnt, key=lp)',
        '',
        'data = [("refund my payment", "billing"),',
        '        ("charged twice for payment", "billing"),',
        '        ("app crash on save", "bug"),',
        '        ("crash when i upload", "bug"),',
        '        ("reset my password", "login"),',
        '        ("cannot login password wrong", "login")]',
        'm = train(data)',
        'print(predict("payment crash", *m))   # billing',
        'print(predict("wrong password", *m))  # login',
        '',
        'm2 = train(data + [("refund failed", "billing")])',
        'print(m2[1]["billing"], m2[2])  # 3 19'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sequence-labeling': {
    quiz: [
      { q: '貪欲なデコードで <code>O I-ORG I-ORG O</code> が得られました。何が問題ですか？', o: ['問題ない。これが最良の系列', 'I-ORG が O の後に来ているので、エンティティに始まり（B-ORG）がない', 'O タグが多すぎる', 'I-ORG タグ 2 つは決して隣り合えない'], a: 1,
        why: 'BIO では、I- タグは同じ種類の B- タグか I- タグの後に続く必要があります。タグを 1 つずつ選ぶと、このルールが無視されます。' },
      { q: 'Viterbi の各セルには何が格納されますか？', o: ['放出スコアだけ', 'そのセルに入るパスの数', '文全体の確率', 'このトークンでこのタグに終わるパスの最良の合計スコアと、その来た元'], a: 3,
        why: '各セルへの最良の入り方（とバックポインタ）だけを残すことが、Viterbi を高速かつ厳密にしています。' },
      { q: '“Nimbus” の B-ORG：最良の前のセルは 2.0 の O、遷移 O → B-ORG は 0.0、放出は 0.8 です。セルのスコアは？', o: ['2.8', '0.8', '3.4', '1.8'], a: 0,
        why: 'セル = 前の最良 + 遷移 + 放出 = 2.0 + 0.0 + 0.8 = 2.8。' },
      { q: 'n 個のトークンと k 個のタグで、Viterbi はどれくらいの計算をしますか？', o: ['kⁿ（可能な系列ごとに 1 スコア）', 'n + k', '約 n × k²（各セルが前のタグをすべて調べる）', 'n² × k'], a: 2,
        why: 'セルは n × k 個あり、それぞれが前の k 個のタグを調べます。すべての系列を試すと kⁿ で、ここでは 81 ですが、長い文では天文学的な数になります。' }
    ],
    tryit: {
      task: 'プレーンな Python（リストのみ、NumPy なし）で、最良のパスとそのスコアを返す <code>viterbi(E, T, start)</code> を書いてください。レッスンの数値を使い、<code>[0, 1, 2, 0]</code> と <code>7.3</code> が得られることを確認しましょう。次に O → I-ORG と B-ORG → I-ORG を両方 0 にしてみてください。どのパスが勝ち、それは有効でしょうか？',
      hint: '<code>best</code>（タグごとに 1 スコア）と、バックポインタの行のリストを保持します。トークン t のタグ k ごとに、前のタグ j について <code>best[j] + T[j][k] + E[t][k]</code> の最大値を取ります。',
      solution: [
        'def viterbi(E, T, start):',
        '    K = len(start)',
        '    best = [start[k] + E[0][k] for k in range(K)]',
        '    back = []',
        '    for t in range(1, len(E)):',
        '        row, bp = [], []',
        '        for k in range(K):',
        '            s = [best[j] + T[j][k] + E[t][k]',
        '                 for j in range(K)]',
        '            j = s.index(max(s))',
        '            row.append(s[j]); bp.append(j)',
        '        best = row; back.append(bp)',
        '    path = [best.index(max(best))]',
        '    for bp in reversed(back):',
        '        path.insert(0, bp[path[0]])',
        '    return path, round(max(best), 2)',
        '',
        'E = [[2.0, 0.1, 0.0], [0.9, 0.8, 1.0],',
        '     [0.2, 0.3, 1.5], [2.0, 0.0, 0.2]]',
        'T = [[0.5, 0.0, -9], [0.0, -0.5, 1.0],',
        '     [0.0, -0.5, 0.5]]',
        'print(viterbi(E, T, [0, 0, -9]))',
        '# ([0, 1, 2, 0], 7.3)',
        '',
        'T[0][2] = T[1][2] = 0',
        'print(viterbi(E, T, [0, 0, -9]))',
        '# ([0, 2, 2, 0], 7.0)：また無効な O I I O'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nlp-metrics': {
    quiz: [
      { q: 'タガーが 5 個のエンティティを予測し、そのうち 3 個が正解と完全に一致しました。正解は 4 個です。適合率はいくつですか？', o: ['0.75', '0.67', '0.60', '0.80'], a: 2,
        why: '適合率 = TP / 予測数 = 3 / 5 = 0.60。再現率 = TP / 正解数 = 3 / 4 = 0.75。' },
      { q: '正解スパンは “Vela Corp”（ORG）で、モデルは “Vela”（ORG）と予測しました。完全一致のエンティティ F1 ではどう数えますか？', o: ['偽陽性 1 件と偽陰性 1 件', '種類が正しいので真陽性 1 件', '真陽性 0.5 件', '無視される'], a: 0,
        why: '完全一致には同じテキストと同じ種類が必要です。境界の誤りは二重に罰せられます：誤ったスパンが FP、見落とした正解スパンが FN です。' },
      { q: 'BLEU はなぜ n-gram のカウントをクリップするのですか？', o: ['BLEU を速くするため', '句読点を無視するため', 'BLEU を常に 0.5〜1 に収めるため', '“the the the the” のような出力が、よくある単語の繰り返しでユニグラム適合率を満点にできないようにするため'], a: 3,
        why: '各 n-gram は参照訳に現れる回数までしか数えません。“the” は 2 回なので、4/4 ではなく 2/4 です。' },
      { q: '参照訳は 6 語、出力は 5 語です。簡潔性ペナルティはどう働きますか？', o: ['何もしない：長い出力にだけ適用される', 'スコアに exp(1 − 6/5) ≈ 0.82 を掛ける', 'スコアに 0.2 を足す', '参照訳の最後の単語を取り除く'], a: 1,
        why: '適合率だけだと非常に短い出力が有利になるため、出力が参照訳より短いときに BLEU に exp(1 − ref/out) を掛けます。' }
    ],
    tryit: {
      task: '<code>"TYPE:text"</code> 形式の文字列の集合を受け取り、適合率、再現率、F1 を返す <code>prf(gold, pred)</code> を書いてください。次に <code>bleu2(out, ref)</code> を書き、<code>"the cat sat on the mat"</code> と <code>"a cat is on the mat"</code> を、レッスンの参照訳 <code>"the cat is on the mat"</code> に対してスコア付けしましょう。',
      hint: 'TP は <code>len(gold &amp; pred)</code> です。BLEU では <code>Counter</code> で n-gram を数えます。<code>(c &amp; r)</code> は各 n-gram の最小カウントを残すので、これがまさにクリップです。',
      solution: [
        'import math',
        'from collections import Counter',
        '',
        'def prf(gold, pred):',
        '    tp = len(gold & pred)',
        '    p, r = tp / len(pred), tp / len(gold)',
        '    f1 = 2 * p * r / (p + r) if tp else 0.0',
        '    return round(p, 2), round(r, 2), round(f1, 2)',
        '',
        'def grams(t, n):',
        '    return Counter(zip(*(t[i:] for i in range(n))))',
        '',
        'def bleu2(out, ref):',
        '    ps = []',
        '    for n in (1, 2):',
        '        c, r = grams(out, n), grams(ref, n)',
        '        ps.append(sum((c & r).values()) / sum(c.values()))',
        '    bp = min(1, math.exp(1 - len(ref) / len(out)))',
        '    return round(bp * math.sqrt(ps[0] * ps[1]), 2)',
        '',
        'ref = "the cat is on the mat".split()',
        'print(bleu2("the cat sat on the mat".split(), ref))',
        '# 0.71：ユニグラム 5/6、バイグラム 3/5、ペナルティなし',
        'print(bleu2("a cat is on the mat".split(), ref))',
        '# 0.82：ユニグラム 5/6、バイグラム 4/5'
      ].join('\n'),
      lang: 'python'
    }
  }
});
