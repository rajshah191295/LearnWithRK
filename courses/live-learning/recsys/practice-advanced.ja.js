/* Recommender Systems track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers come from the lessons' fixed data (advanced.js). People, shops and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-metrics': {
    quiz: [
      { q: 'Aiko の上位 5 件は 1・3・4 位がヒットで、関連アイテムは 4 件でした。recall@5 はいくつですか？', o: ['0.60', '0.75', '0.80', '1.00'], a: 1,
        why: 'Recall@5 = ヒット数 ÷ 関連数 = 3 ÷ 4 = 0.75。0.60 は precision@5（ヒット 3 ÷ 5 枠）です。' },
      { q: '同じ 3 つのヒットが 3・4・5 位に移りました。何が変わりますか？', o: ['Precision@5 が下がる', 'Recall@5 が下がる', '平均適合率が 0.60 から 0.36 に下がり、適合率と再現率は変わらない', '何も変わらない: これらの指標は順序を見ない'], a: 2,
        why: '適合率と再現率はヒットを数えるだけです。AP は各ヒット位置での適合率（1/1, 2/3, 3/4 ではなく 1/3, 2/4, 3/5）を使うので、上位のヒットを高く評価します。' },
      { q: 'NDCG を求めるとき、なぜ DCG を IDCG で割るのですか？', o: ['関連アイテムの数や段階が違うユーザー間でスコアを比べられるようにするため', 'log の割引をなくすため', '段階的な関連度をヒット / ヒットなしに変えるため', 'DCG が負になることがあるため'], a: 0,
        why: 'IDCG はそのユーザーで可能な最良の DCG です（Aiko は 6.32）。割ると 0 から 1 の値になり、関連の強い商品が多いユーザーが平均を支配しません。' },
      { q: 'カタログは 1,200 件で、Aiko に関連するのは 4 件です。あるモデルはすべての商品を「関連なし」と予測します。正しいのはどれですか？', o: ['正解率 99.67% なので強いベースラインである', 'NDCG@5 は 1.0 である', '適合率は 0.9967 である', '正解率 99.67% でも再現率は 0。正解率はランキングには不適切な指標である'], a: 3,
        why: '関連アイテムは少ないので、正解率は簡単な「なし」の答えに支配されます。ランキング指標はリストの上位を見ますが、そこでモデルは何も見つけていません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>ndcg_at_k(ranked, grades, k)</code> を書きましょう。<code>grades</code> は商品から段階への対応です（ない場合は 0）。レッスンのデータで確かめ（<code>0.69</code> になるはず）、次に 1 位と 2 位を入れ替えて yuzu jam を先頭にします。NDCG@5 はいくつになり、なぜ下がるのでしょう？',
      hint: 'DCG は順位を 1 から数えて <code>grade / log2(rank + 1)</code> を足します。IDCG は段階を高い順に並べ、k 件で切った DCG です。',
      solution: [
        'from math import log2',
        '',
        'def dcg(gs):',
        '    return sum(g / log2(r + 1) for r, g in enumerate(gs, 1))',
        '',
        'def ndcg_at_k(ranked, grades, k):',
        '    got = dcg([grades.get(i, 0) for i in ranked[:k]])',
        '    best = dcg(sorted(grades.values(), reverse=True)[:k])',
        '    return got / best if best else 0.0',
        '',
        'held = {"matcha": 3, "umeboshi": 3, "soba": 2, "senbei": 1}',
        'top = ["matcha", "yuzu jam", "senbei", "soba", "miso"]',
        'print(round(ndcg_at_k(top, held, 5), 2))    # 0.69',
        'swap = ["yuzu jam", "matcha", "senbei", "soba", "miso"]',
        'print(round(ndcg_at_k(swap, held, 5), 2))   # 0.51',
        '# matcha（段階 3）が 2 位になったので、その利得は',
        '# 1 ではなく log2(3) = 1.58 で割られる'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-two-tower': {
    quiz: [
      { q: 'ランカーは 1 件あたり 0.08 ms かかります。1 リクエストで 2,000,000 件すべてを採点すると、どれだけかかりますか？', o: ['160 ms', '1,600 ms', '16,000 ms', '160,000 ms'], a: 3,
        why: '2,000,000 × 0.08 ms = 160,000 ms で、約 3 分です。取得した 500 件の候補なら 40 ms で、100 ms の予算に収まります。' },
      { q: 'ユーザーベクトルは u = (0.80, 0.60)、yuzu jam の商品ベクトルは (0.30, 0.90) です。候補取得のスコアはいくつですか？', o: ['0.78', '1.20', '0.54', '0.24'], a: 0,
        why: '内積: 0.80 × 0.30 + 0.60 × 0.90 = 0.24 + 0.54 = 0.78。0.24 と 0.54 はそれぞれ片方の項にすぎません。' },
      { q: 'ふつうリクエスト時に計算するのはどれですか？', o: ['カタログ全体の商品ベクトル', 'ANN インデックスそのもの', 'ユーザータワーによるユーザーベクトル', '先月の在庫切れ商品の一覧'], a: 2,
        why: '商品はゆっくり変わるので、ベクトルはオフラインで作ってインデックス化します。ユーザーベクトルは最新のセッションと状況に左右されるので、ユーザータワーはリクエストごとに動きます。' },
      { q: '良い商品がランカーまでほとんど届きません（候補取得の recall@500 が低い）。最も効くのはどれですか？', o: ['より大きなランカー', '候補取得の改善: タワーの改良、候補を増やす、取得元を追加する', 'ビジネスルールを増やす', 'レイテンシ予算を小さくする'], a: 1,
        why: 'ランカーは候補取得が渡したものを並べ替えるだけです。正しい商品が 500 件の候補に入っていなければ、どんなランカーでも取り戻せません。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> hojicha の在庫が戻りましたが、新しいルールで<b>お茶は 1 リストに最大 1 件</b>になりました。レッスンのベクトルとランカーを使ってパイプライン（内積で上位 4 件を取得 → ランキング → ルール適用）を書き、Aiko に表示されるものを出力しましょう。',
      hint: 'ランキング済みのリストを順にたどり、カテゴリごとに件数を数えます。カテゴリが上限に達したら、その商品は飛ばします。',
      solution: [
        'from math import exp',
        '',
        'items = {"hojicha": (0.90, 0.50), "matcha": (0.70, 0.70),',
        '         "sencha": (0.95, 0.20), "yuzu jam": (0.30, 0.90),',
        '         "senbei": (-0.20, 0.80), "soba": (0.50, -0.40)}',
        'cat = {"hojicha": "tea", "matcha": "tea", "sencha": "tea",',
        '       "yuzu jam": "pantry", "senbei": "snacks", "soba": "noodles"}',
        'ctr = {"hojicha": 1.0, "matcha": 4.0, "sencha": 0.8, "yuzu jam": 3.0}',
        'repeat = {"matcha": 1, "yuzu jam": 1}',
        'u = (0.80, 0.60)',
        '',
        'def score(i):',
        '    return sum(a * b for a, b in zip(u, items[i]))',
        '',
        'def rank(i):',
        '    z = -4 + 2 * score(i) + 0.5 * ctr[i] + repeat.get(i, 0)',
        '    return 1 / (1 + exp(-z))',
        '',
        'cands = sorted(items, key=score, reverse=True)[:4]',
        'ranked = sorted(cands, key=rank, reverse=True)',
        'MAX = {"tea": 1}',
        'seen, shown = {}, []',
        'for i in ranked:',
        '    c = cat[i]',
        '    if seen.get(c, 0) < MAX.get(c, 2):',
        '        shown.append(i)',
        '        seen[c] = seen.get(c, 0) + 1',
        'print(shown)   # [\'matcha\', \'yuzu jam\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-cold-start': {
    quiz: [
      { q: 'ブレンドは w = n ÷ (n + 10) を使います。10 回の行動の後、協調スコアの重みはいくつですか？', o: ['0.10', '0.50', '0.91', '1.00'], a: 1,
        why: '10 ÷ (10 + 10) = 0.50。n = K のとき、コンテンツと協調スコアは同じ重みです。' },
      { q: 'hojicha はコンテンツ 0.80・CF 0.30、kinako warabi はコンテンツ 0.40・CF 0.90 です。n = 10 でのブレンドスコアは？', o: ['hojicha 0.80、kinako warabi 0.40', 'hojicha 0.30、kinako warabi 0.90', 'hojicha 0.55、kinako warabi 0.65', 'どちらも 0.60'], a: 2,
        why: 'w = 0.5 のとき: hojicha 0.5 × 0.30 + 0.5 × 0.80 = 0.55、kinako warabi 0.5 × 0.90 + 0.5 × 0.40 = 0.65。両者が等しく（0.60）なるのは n ≈ 6.7 のときだけです。' },
      { q: 'sakura mochi が今日入荷し、クリックはまだありません。最初にすべきことは？', o: ['購入が 100 件になるまで表示しない', '来月までインデックスに入れない', '協調データが出るまで最下位にする', 'コンテンツで似た商品と結び付け、探索用のトラフィックを少し割り当てる'], a: 3,
        why: '表示されなければ新商品はクリックを集められず、いつまでも推薦されません。コンテンツ特徴量で似た商品の近くに置き、少しの探索枠で実際の反応を早く集めます。' },
      { q: '探索枠は 1 日 40,000 訪問の 5% を受け取ります。新商品は 1 日に何回表示されますか？', o: ['2,000', '200', '20,000', '1,200'], a: 0,
        why: '0.05 × 40,000 = 2,000 回。CTR 3% なら、1 日で CTR を約 ±0.75 ポイント（95%）まで絞り込めます。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>blend(content, cf, n, K)</code> と、kinako warabi が hojicha に勝つ<b>最小の整数 n</b> を返す関数を書きましょう（レッスンのスコアを使用）。K = 10 で確かめ（<code>7</code> になるはず）、次に K = 20 を試します。K が大きいと新規ユーザーにとって何を意味しますか？',
      hint: 'n を 0 から増やしながら 2 つのブレンドスコアを比べ、協調スコアで有利な商品が初めて勝った n で止めます。',
      solution: [
        'def blend(content, cf, n, K):',
        '    w = n / (n + K)',
        '    return w * cf + (1 - w) * content',
        '',
        'def first_flip(a, b, K):',
        '    n = 0',
        '    while blend(*b, n, K) <= blend(*a, n, K):',
        '        n += 1',
        '    return n',
        '',
        'hojicha, kinako = (0.80, 0.30), (0.40, 0.90)',
        'print(first_flip(hojicha, kinako, 10))   # 7',
        'print(first_flip(hojicha, kinako, 20))   # 14',
        '# K が大きいほど、協調スコアが主役になる前に',
        '# より多くの証拠を待つ'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-diversity': {
    quiz: [
      { q: 'λ = 0.7 で、rice crackers の関連度は 0.72、唯一の選択済み商品との類似度は 0.05 です。MMR スコアはいくつですか？', o: ['0.49', '0.50', '0.67', '0.36'], a: 0,
        why: '0.7 × 0.72 − 0.3 × 0.05 = 0.504 − 0.015 ≈ 0.49（丸める前の類似度では 0.490）。0.50 はペナルティを忘れています。' },
      { q: 'λ = 1 のとき MMR はどうなりますか？', o: ['最も多様な商品だけを選ぶ', '関連度だけで並べる: ただの上位 k 件', 'リストをシャッフルする', 'λ = 0.5 と同じ'], a: 1,
        why: '類似度の項に (1 − λ) = 0 が掛かるので、関連度だけが効きます。レッスンでは matcha 4 件になります。' },
      { q: '関連度のみ: 関連度の合計 3.69、ILD 0.05。MMR（λ = 0.7）: 3.40 と 0.70。正しい読み方は？', o: ['MMR が常に良い', '関連度が高いので、関連度のみが常に良い', 'MMR は関連度を約 8% 手放して多様性を大きく得る。どちらが良いかはオンラインテストで決める', 'ILD と関連度は比べられないので ILD は無視する'], a: 2,
        why: 'どちらのリストも妥当です。オフラインの数値はトレードオフを示し、どちらが良いかは実際のユーザー行動（クリック、購入、再訪問）が決めます。' },
      { q: 'なぜラウンド 4 で matcha powder が MMR のリストに入るのですか？', o: ['MMR は似た商品を 3 ラウンドだけ禁止する', '同点はランダムに決まる', '最後のラウンドで λ が変わる', '高い関連度（0.93）が勝つ。ほかの候補も選択済みの商品に似ているから'], a: 3,
        why: 'MMR は似た商品を禁止せず、ペナルティを課すだけです。ラウンド 4 では残りのどの商品も最大類似度が高いので、関連度で決まります。' }
    ],
    tryit: {
      task: '<b>あなたならどうしますか？</b> <code>mmr(items, sim, lam, k)</code> を書き、レッスンの候補 8 件に <b>λ = 0.84</b> で実行しましょう。どの 4 件が選ばれ、関連度の合計はいくつですか？ λ = 0.7 と比べましょう。',
      hint: '各ラウンドで、残りの商品を <code>lam * rel - (1 - lam) * max(sim to picked, default 0)</code> で採点し、最良の 1 件をリストに移します。',
      solution: [
        'from math import sqrt',
        '',
        'items = {"matcha latte": (.95, (1, .3, 0, .1)),',
        '         "matcha powder": (.93, (1, .1, 0, 0)),',
        '         "matcha cookies": (.91, (.9, .5, 0, .1)),',
        '         "matcha pudding": (.90, (.9, .6, 0, 0)),',
        '         "yuzu jam": (.80, (.1, .9, 0, .4)),',
        '         "hojicha": (.78, (.9, 0, .1, .3)),',
        '         "rice crackers": (.72, (0, .1, 1, .2)),',
        '         "soba": (.65, (0, 0, .8, .6))}',
        '',
        'def sim(a, b):',
        '    va, vb = items[a][1], items[b][1]',
        '    dot = sum(x * y for x, y in zip(va, vb))',
        '    n = sqrt(sum(x * x for x in va) * sum(y * y for y in vb))',
        '    return dot / n',
        '',
        'def mmr(items, sim, lam, k=4):',
        '    picked, left = [], list(items)',
        '    while len(picked) < k:',
        '        def gain(i):',
        '            near = max((sim(i, j) for j in picked), default=0)',
        '            return lam * items[i][0] - (1 - lam) * near',
        '        best = max(left, key=gain)',
        '        picked.append(best)',
        '        left.remove(best)',
        '    return picked',
        '',
        'for lam in (0.84, 0.7):',
        '    lst = mmr(items, sim, lam)',
        '    print(lam, lst, round(sum(items[i][0] for i in lst), 2))',
        '# 0.84: latte, powder, yuzu jam, cookies -> 3.59',
        '# 0.7:  latte, rice crackers, yuzu jam, powder -> 3.4'
      ].join('\n'),
      lang: 'python'
    }
  }
});
