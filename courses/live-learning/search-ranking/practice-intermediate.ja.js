/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lessons. All products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'precision-recall': {
    quiz: [
      { q: '上位 5 件に関連ありのアイテムが 3 件あります。Precision@5 は?', o: ['0.3', '0.5', '0.6', '3'], a: 2,
        why: 'Precision@5 = 上位 5 件中の関連あり ÷ 5 = 3 ÷ 5 = 0.6。' },
      { q: 'あるクエリには関連ありのアイテムがカタログに 5 件あり、上位 10 件にそのうち 4 件が入っています。Recall@10 は?', o: ['0.4', '0.5', '0.8', '1.0'], a: 2,
        why: 'Recall@10 = 4 ÷ 5 = 0.8。5 件目の関連ありのアイテムは 10 位より下にあります。' },
      { q: '3 つのクエリで、最初の関連ありの結果が 1 位、3 位、2 位でした。MRR は?', o: ['0.5', '0.611', '0.667', '2.0'], a: 1,
        why: '(1/1 + 1/3 + 1/2) ÷ 3 = (1 + 0.333 + 0.5) ÷ 3 ≈ 0.611.' },
      { q: 'k を 5 から 10 に上げます。普通は何が起きますか?', o: ['適合率も再現率も上がる', '再現率は上がるか変わらず、適合率は下がることが多い', '適合率が上がり、再現率が下がる', 'どちらも変わらない'], a: 1,
        why: '深く見れば関連ありのアイテムは増えるだけですが、関連なしのものも多く入ってきます。' }
    ],
    tryit: {
      task: '<code>precision_at(j, k)</code>、<code>recall_at(j, k, R)</code>、<code>reciprocal_rank(j)</code> を書いてください。<code>j = [0, 0, 1, 1, 0, 1, 0, 0]</code>、R = 4 で P@3、R@8、RR を表示します。',
      hint: 'sum(j[:k]) で上位 k 件の関連ありを数えます。RR は最初の 1 の位置 (1 始まり) の逆数です。',
      solution: [
        'def precision_at(j, k): return sum(j[:k]) / k',
        'def recall_at(j, k, R): return sum(j[:k]) / R',
        'def reciprocal_rank(j):',
        '    for i, rel in enumerate(j, start=1):',
        '        if rel: return 1 / i',
        '    return 0.0',
        'j = [0, 0, 1, 1, 0, 1, 0, 0]',
        'print(round(precision_at(j, 3), 3))   # 0.333',
        'print(recall_at(j, 8, 4))             # 0.75',
        'print(round(reciprocal_rank(j), 3))   # 0.333'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ndcg': {
    quiz: [
      { q: 'ゲイン = 2<sup>grade</sup> − 1 のとき、グレード 3 の結果のゲインは?', o: ['3', '6', '7', '8'], a: 2,
        why: '2³ − 1 = 7。グレード 1 の結果は 1 だけなので、優れた結果が支配的になります。' },
      { q: 'なぜ DCG を理想 DCG で割るのですか?', o: ['スコアを大きくするため', 'すべてのクエリを 0〜1 の尺度にそろえ、平均できるようにするため', '割引を取り除くため', 'DCG は負になりうるから'], a: 1,
        why: '生の DCG はクエリの良いアイテムの数に左右されます。nDCG = DCG ÷ IDCG ならクエリ間で比較できます。' },
      { q: '同じアイテムについて、ランカー A のグレードは [2, 3, 0, 1, 2]、ランカー B は [3, 2, 1, 2, 0] です。nDCG@5 が高いのはどちらですか?', o: ['A。1 位にグレード 2 があるから', 'B。グレード 3 の結果が 1 位にあるから', '同じ。グレードが同じだから', '計算できない'], a: 1,
        why: 'B は 0.987、A は 0.832。最大のゲイン (7) が、割引の最も小さい 1 位にあります。' },
      { q: '1 ÷ log₂(rank + 1) を使うと、2 位の割引は?', o: ['0.5', '0.631', '0.75', '1.0'], a: 1,
        why: '1 ÷ log₂(3) ≈ 1 ÷ 1.585 ≈ 0.631。' }
    ],
    tryit: {
      task: '指数ゲインの <code>ndcg_at(grades, k)</code> を書いてください。<code>[2, 3, 0, 1, 2]</code> が 0.832 になることを確かめ、次にこの 5 つのグレードでちょうど 1.0 になる並びを見つけましょう。',
      hint: 'DCG = Σ (2^g − 1) / log2(rank + 1)。理想の順はグレードを高い順に並べたものです。',
      solution: [
        'import math',
        'def dcg(gs):',
        '    return sum((2 ** g - 1) / math.log2(r + 1) for r, g in enumerate(gs, 1))',
        'def ndcg_at(grades, k):',
        '    ideal = sorted(grades, reverse=True)[:k]',
        '    return dcg(grades[:k]) / dcg(ideal)',
        'print(round(ndcg_at([2, 3, 0, 1, 2], 5), 3))   # 0.832',
        'print(ndcg_at([3, 2, 2, 1, 0], 5))             # 1.0'
      ].join('\n'),
      lang: 'python'
    }
  },
  'field-boosts': {
    quiz: [
      { q: 'フィールドの重みが等しいとき、「waterproof jacket」で d2 (Trail shell) が先頭になったのはなぜですか?', o: ['商品名が両方の語に一致した', '長い説明文が 2.8 を取り、d1 の強い商品名を上回った', '最も安い商品だから', 'ID が最も小さいから'], a: 1,
        why: '0.9 + 2.8 = 3.7 が d1 の 2.4 + 0.6 = 3.0 に勝ちました。説明文が支配しました。' },
      { q: '商品名の重みが 3 のとき、d1 (title 2.4、desc 0.6) のスコアは?', o: ['3.0', '7.2', '7.8', '9.0'], a: 2,
        why: '3 × 2.4 + 0.6 = 7.8.' },
      { q: 'title^10 で Jacket hanger が 2 位に跳ね上がりました。これは何を示していますか?', o: ['ブーストには効果がない', '大きすぎるブーストでは、1 語が一致しただけの短い商品名が勝つ', 'ハンガーは良い答えである', '説明文は削除すべきである'], a: 1,
        why: '商品名のスコアが説明文をかき消しました。どの商品が防水かを知っていた唯一のフィールドです。' },
      { q: 'ブーストの値はどう選ぶべきですか?', o: ['苦情が 1 件直るまで上げる', '他のサイトの値をまねる', '評価セットでいくつかの値を掃引し、最良の平坦な範囲から 1 つ選ぶ', '常に 10 を使う'], a: 2,
        why: '多くの評価済みクエリで各値を nDCG で測り、検証用セットを残し、オンラインで確かめます。' }
    ],
    tryit: {
      task: 'レッスンのフィールドごとのスコアとグレードを使い、商品名の重み 1, 2, 3, 5, 10 での順位と nDCG@4 を表示してください。1.0 になる重みはどれですか?',
      hint: 'score = w × title + desc。順位順のグレードに ndcg 関数を再利用します。理想のグレードは [3, 2, 2, 0] です。',
      solution: [
        'import math',
        'F = {"d1": (2.4, 0.6), "d2": (0.9, 2.8), "d3": (1.6, 0.9), "d4": (1.8, 0.0)}',
        'G = {"d1": 3, "d2": 2, "d3": 2, "d4": 0}',
        'dcg = lambda gs: sum((2 ** g - 1) / math.log2(r + 1) for r, g in enumerate(gs, 1))',
        'for w in (1, 2, 3, 5, 10):',
        '    order = sorted(F, key=lambda d: w * F[d][0] + F[d][1], reverse=True)',
        '    print(w, order, round(dcg([G[d] for d in order]) / dcg([3, 2, 2, 0]), 3))',
        '# weights 2 and 3 give 1.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
