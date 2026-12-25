/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lessons. All products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dense-retrieval': {
    quiz: [
      { q: '「sneakers」のキーワード検索で何も見つからないのに、お店はランニングシューズを売っています。この問題を何と呼びますか?', o: ['位置バイアス', '語彙のずれ', 'キーワードの詰め込み', 'サンプル比率の不一致'], a: 1,
        why: '買い物客とカタログが同じものを別の言葉で呼んでいます。埋め込みは意味で一致させることで助けになります。' },
      { q: 'コサイン類似度が 1 とはどういう意味ですか?', o: ['ベクトルがまったく同じ方向を向いている', 'ベクトルが無関係である', 'ベクトルが逆方向を向いている', 'テキストの長さが同じである'], a: 0,
        why: 'コサインは角度を測ります。1 = 同じ方向、0 = 直角 (無関係)、−1 = 逆方向。' },
      { q: 'クエリ「sneakers」で「sneaker cleaner」が 3 位になったのはなぜですか?', o: ['商品名にクエリの語が含まれている', '商品の種類は違っても、ベクトルの意味が近い', 'クリック数が最も多い', 'ANN インデックスが故障した'], a: 1,
        why: '埋め込みが捉えるのは話題であって、正確な意図ではありません。意味が近くても正しい商品とは限りません。' },
      { q: 'HNSW などの ANN インデックスは、速さのために何を犠牲にしますか?', o: ['何も。常に厳密である', '少しの再現率: 本当の最近傍をいくつか取りこぼすことがある', '適合率のすべて', 'ベクトルを保存する機能'], a: 1,
        why: 'すべてのベクトルではなく近傍のグラフを探すので、本当の一致をいくつか取りこぼすことがあります。その再現率を測りましょう。' }
    ],
    tryit: {
      task: '<code>cos(a, b)</code> を書き、クエリベクトル <code>(0.95, 0.20)</code> でレッスンの商品名 5 件を順位付けしてください。次に新しい商品名「canvas trainers」を <code>(0.85, 0.35)</code> に追加し、どこに来るか確かめましょう。',
      hint: 'cos = (a0·b0 + a1·b1) ÷ (|a| × |b|)。math.hypot で 2 次元ベクトルの長さが得られます。',
      solution: [
        'import math',
        'VEC = {"running shoes": (0.90, 0.30), "trail running shoes": (0.80, 0.45),',
        '       "sneaker cleaner": (0.60, -0.10), "blue running jacket": (0.50, 0.80),',
        '       "rain jacket": (0.20, 0.95), "canvas trainers": (0.85, 0.35)}',
        'q = (0.95, 0.20)',
        'def cos(a, b):',
        '    return (a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))',
        'for t in sorted(VEC, key=lambda t: cos(q, VEC[t]), reverse=True):',
        '    print(round(cos(q, VEC[t]), 3), t)',
        '# canvas trainers lands at 0.983, second after running shoes'
      ].join('\n'),
      lang: 'python'
    }
  },
  'hybrid-rrf': {
    quiz: [
      { q: 'BM25 の生スコアとコサイン類似度を足すのが、結果の統合方法として悪いのはなぜですか?', o: ['遅すぎる', '尺度が違うので、BM25 (10 以上が多い) がコサイン (1 未満) を圧倒する', 'コサインは常に負である', 'BM25 のスコアは秘密である'], a: 1,
        why: '合計は BM25 の順位を再現するだけです。ベクトルの結果はほとんど何も変えません。' },
      { q: 'k = 60 のとき、あるリストで 1 位、別のリストで 2 位の文書の RRF スコアは?', o: ['1/1 + 1/2 = 1.5', '1/61 + 1/62 ≈ 0.0325', '1/60 + 1/60 ≈ 0.0333', '61 + 62 = 123'], a: 1,
        why: '各リストが 1 ÷ (k + rank) を加えます: 1/61 + 1/62 ≈ 0.01639 + 0.01613 ≈ 0.0325。' },
      { q: '文書が 1 つのリストだけに 1 位で出ています。もう一方のリストは何を加えますか?', o: ['1/60', '0', '1/61', 'リストの平均'], a: 1,
        why: 'リストにない文書は、そのリストから点を得ません。' },
      { q: '重み付きのスコア合成と比べた RRF の主な利点は?', o: ['スコアの正規化や重みの調整なしで、そこそこうまく機能する', '常により正確である', 'スコアより多くの情報を使う', '順位を必要としない'], a: 0,
        why: 'RRF は順位だけを使うので、スコアの尺度が違う検索同士でも頑健です。調整した合成が勝つこともありますが、評価セットが必要です。' }
    ],
    tryit: {
      task: '<code>rrf(*lists, k=60)</code> を書き、レッスンのリストを融合してください。次に k = 1 でもう一度融合して順位を比べましょう。どの文書が動きますか?',
      hint: '各リストを enumerate(lst, start=1) で回し、その文書のスコアに 1 / (k + rank) を加えます。',
      solution: [
        'def rrf(*lists, k=60):',
        '    score = {}',
        '    for lst in lists:',
        '        for rank, d in enumerate(lst, start=1):',
        '            score[d] = score.get(d, 0) + 1 / (k + rank)',
        '    return sorted(score, key=lambda d: (-score[d], d))',
        'bm25 = ["A", "B", "C", "D"]',
        'vec = ["C", "A", "E", "F"]',
        'print(rrf(bm25, vec))        # [A, C, B, E, D, F]',
        'print(rrf(bm25, vec, k=1))   # [A, C, B, E, D, F]: same here, but the gaps are much larger',
        '# with small k a single first place counts far more than agreement'
      ].join('\n'),
      lang: 'python'
    }
  },
  'learning-to-rank': {
    quiz: [
      { q: 'BM25 だけで並べたとき、グレードの異なる 6 組のペアのうち、逆順だったのは何組ですか?', o: ['0', '1', '3', '6'], a: 2,
        why: 'd1 の下の d3、d2 の下の d3、d2 の下の d4: 低いグレードが高いグレードより上にある 3 組です。' },
      { q: '重み [1.0, 0.2, 3.0, 0.5] のとき、d3 (bm25 0.70、title 1、ctr 0.18、in stock 1) のスコアは?', o: ['1.40', '1.90', '1.94', '2.10'], a: 2,
        why: '0.70 + 0.2 + 3.0 × 0.18 + 0.5 = 0.70 + 0.20 + 0.54 + 0.50 = 1.94.' },
      { q: 'ランキング学習モデルが上位 ~100 件の候補だけを再ランキングするのはなぜですか?', o: ['ユーザーは決してスクロールしないから', '特徴量と推論が高価で全文書には使えず、安価な第 1 段がすでに良い候補を見つけているから', 'BM25 がそれ以上返せないから', 'ディスク容量を節約するため'], a: 1,
        why: 'カスケードは、ユーザーに見えるものが変わる部分だけに高価な計算を使います。' },
      { q: 'ランキングの特徴量でのラベル漏れの例はどれですか?', o: ['BM25 スコアを使う', '同じセッションでそのアイテムが購入されたかどうかを使う', '商品の価格を使う', '商品名が一致するかどうかを使う'], a: 1,
        why: 'その情報は予測したい結果の後でしか分からないので、モデルはオフラインでは素晴らしく見え、本番で失敗します。' }
    ],
    tryit: {
      task: 'レッスンの特徴量とグレードを使って <code>wrong_pairs(order)</code> を書いてください。重み <code>[1, 0, 2, 0]</code> と <code>[1, 0.2, 3, 0.5]</code> を試しましょう。それぞれ何組のペアが逆順になりますか?',
      hint: '特徴量の重み付き和で文書を並べ替え、grade[order[i]] < grade[order[j]] となるペア (i < j) を数えます。',
      solution: [
        'X = {"d1": [0.90, 1, 0.10, 1], "d2": [0.85, 1, 0.02, 0],',
        '     "d3": [0.70, 1, 0.18, 1], "d4": [0.60, 0, 0.12, 1]}',
        'G = {"d1": 2, "d2": 0, "d3": 3, "d4": 1}',
        'def order(w):',
        '    return sorted(X, key=lambda d: sum(x * c for x, c in zip(X[d], w)), reverse=True)',
        'def wrong_pairs(o):',
        '    return sum(G[a] < G[b] for i, a in enumerate(o) for b in o[i + 1:])',
        'for w in ([1, 0, 2, 0], [1, 0.2, 3, 0.5]):',
        '    o = order(w)',
        '    print(w, o, wrong_pairs(o))',
        '# [1, 0, 2, 0]: d1 d3 d2 d4 -> 2 wrong;  learned: d3 d1 d4 d2 -> 0 wrong'
      ].join('\n'),
      lang: 'python'
    }
  }
});
