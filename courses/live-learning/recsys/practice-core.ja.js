/* Recommender Systems track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Hanamori Market and its shoppers are fictional; all people, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-what': {
    quiz: [
      { q: '重みが閲覧 ×1、クリック ×2、カート ×4 のとき、Aiko は yuzu を 6 回閲覧し、1 回クリックし、1 回カートに入れました。スコアは？', o: ['8', '9', '12', '13'], a: 2,
        why: '6×1 + 1×2 + 1×4 = 12。matcha は 13（5 + 4 + 4）なので、yuzu は彼女の棚の 2 番目です。' },
      { q: 'あるユーザーに対するレコメンダーの出力は何ですか？', o: ['順位付けされた商品リストで、その上位 k 件が表示される', 'お店で一番の商品ひとつ', '似ている他のユーザーのリスト', 'そのユーザーが出したすべてのシグナルの表'], a: 0,
        why: 'シグナルが入り、商品ごとのスコアが出て、並べ替えられ、k 件で切られます。似たユーザーやシグナルは入力になりえますが、成果物は順位付けされた棚です。' },
      { q: 'なぜカート追加には閲覧より大きな重みを付けるのですか？', o: ['カート追加は少ないので、増やさないと数に入らないから', 'ほとんどのお店は閲覧を保存しないから', '意図のより強いしるしだから。閲覧はうっかりでも起きるが、うっかりカートに入れることはめったにない', '重みが大きい方がスコアを並べ替えやすいから'], a: 2,
        why: '重みは、各行動が関心についてどれだけ語るかを表します。珍しいことだけが理由ではありません。意味の薄い行動なら、珍しくても重みは小さくすべきです。' },
      { q: 'Aiko と Ben は同じコードから違う棚を受け取ります。なぜですか？', o: ['コードがユーザーごとに乱数のシードを使うから', 'シグナルが違うので、スコアと順位も違うから', 'Ben のカタログの方が商品が多いから', 'お店が Ben には古い商品を見せるから'], a: 1,
        why: '関数 <code>shelf()</code> は同じで、入力のシグナルだけが変わります。それがレコメンダーを個人向けにしているのです。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> Hanamori は 4 つ目のシグナル <b>ほしい物リスト</b>（重み 3）を追加します。<code>score()</code> を拡張し、次のシグナル <code>(views, clicks, carts, wishlists)</code> から Chen の上位 3 件の棚を表示してください：matcha (2, 0, 0, 1)、soba (5, 1, 0, 0)、mochi (1, 0, 1, 1)、miso (3, 2, 0, 0)、sencha (0, 0, 0, 2)。',
      hint: '<code>W</code> を 4 要素のタプル <code>(1, 2, 4, 3)</code> にすると、<code>zip()</code> が 4 つの回数と 4 つの重みを組にします。dict のキーをスコアの高い順に並べ、<code>[:3]</code> で切り出します。',
      solution: [
        'W = (1, 2, 4, 3)  # view, click, cart, wishlist',
        'CHEN = {"matcha": (2, 0, 0, 1), "soba": (5, 1, 0, 0),',
        '        "mochi": (1, 0, 1, 1), "miso": (3, 2, 0, 0),',
        '        "sencha": (0, 0, 0, 2)}',
        'def score(sig):',
        '    return sum(n * w for n, w in zip(sig, W))',
        's = {i: score(v) for i, v in CHEN.items()}',
        'print(sorted(s, key=s.get, reverse=True)[:3])',
        '# mochi 8, soba 7, miso 7 -> [\'mochi\', \'soba\', \'miso\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-matrix': {
    quiz: [
      { q: '買い物客 6 人 × 商品 8 点で、評価は 17 件。行列のスパース性は？', o: ['17%', '35.4%', '64.6%', '83%'], a: 2,
        why: '6 × 8 = 48 セル。埋まっているのは 17（35.4%）なので、1 − 17/48 = 64.6% が空白です。スパース性は空白の割合です。' },
      { q: 'Aiko は mochi を評価していません。モデルはこのセルをどう扱うべき？', o: ['星 0 として：彼女は好きではなかった', '不明として：単に見たことがないだけかもしれない', 'mochi の平均評価として', '発見を促すために星 5 として'], a: 1,
        why: '空白は「情報なし」の意味です。0 と書くと、彼女が mochi を嫌いだとモデルに教えてしまいます。平均で埋めるのはモデル上の選択であって、空白の意味ではありません。' },
      { q: '実際のお店にはユーザー 50,000 人、商品 12,000 点、評価 900,000 件があります。平均的なユーザーはおよそ何件評価していますか？', o: ['18', '75', '180', '1,800'], a: 0,
        why: '900,000 ÷ 50,000 = 1 人 18 件。12,000 商品のうちのそれだけなので、行列の 99.85% が空白になります。' },
      { q: '暗黙的シグナルはどれですか？', o: ['星 4 の評価', '低評価ボタン', '「甘すぎる」と書かれたレビュー', '料理動画を最後まで見ること'], a: 3,
        why: '暗黙的シグナルは観察された行動（閲覧、注文、視聴時間）です。評価、ボタン、レビューは明示的で、ユーザーが意見を述べています。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 新しい買い物客の Gen が <code>{"soba": 5, "miso": 4, "mochi": 2}</code> と評価しました。Gen を <code>R</code> に追加し、新しいスパース性と、まだ評価が 1 件だけの商品を表示してください。',
      hint: 'ユーザーは 7 人になったので 7 × 8 = 56 セルです。埋まったセルは <code>sum(len(r) for r in R.values())</code>、商品ごとの数は <code>sum(i in r for r in R.values())</code> で数えます。',
      solution: [
        'ITEMS = ["matcha", "sencha", "mochi", "yuzu",',
        '         "miso", "crackers", "soba", "umeboshi"]',
        'R = {"Aiko": {"matcha": 5, "sencha": 4, "yuzu": 5},',
        '     "Ben": {"miso": 4, "crackers": 4, "soba": 5},',
        '     "Chen": {"matcha": 5, "mochi": 3, "soba": 4},',
        '     "Dai": {"matcha": 4, "yuzu": 4, "umeboshi": 2},',
        '     "Emi": {"matcha": 5, "sencha": 5, "soba": 4},',
        '     "Fumi": {"matcha": 4, "miso": 3}}',
        'R["Gen"] = {"soba": 5, "miso": 4, "mochi": 2}',
        'cells = len(R) * len(ITEMS)              # 56',
        'filled = sum(len(r) for r in R.values())  # 20',
        'print(f"sparsity {1 - filled / cells:.1%}")  # 64.3%',
        'per = {i: sum(i in r for r in R.values()) for i in ITEMS}',
        'print([i for i, n in per.items() if n == 1])',
        '# [\'crackers\', \'umeboshi\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-popularity': {
    quiz: [
      { q: '順位は matcha、soba、yuzu、sencha、miso… Aiko はすでに matcha、sencha、yuzu を買っています。除外した後の上位 3 件は？', o: ['matcha, soba, yuzu', 'soba, miso, mochi', 'soba, sencha, miso', 'mochi, crackers, umeboshi'], a: 1,
        why: '順位リストをたどり、持っているものを飛ばします：matcha ✗、soba ✓、yuzu ✗、sencha ✗、miso ✓、mochi ✓。' },
      { q: '6 人中 4 人が、次の購入を上位 3 件の中に見つけました。的中率 @3 は？', o: ['4%', '50%', '58%', '67%'], a: 3,
        why: '4 ÷ 6 = 0.67。58% は、この 8 商品だけの小さなお店でランダムに 3 件選んだときに期待される的中率です。' },
      { q: '新しい深層学習モデルが同じテストで的中率 @3 = 61% を出しました。チームはどう結論すべき？', o: ['リリースする：深層学習の方が個人向けだから', '注文数で並べただけより悪いので、まだリリースしない', '人気度は個人向けではないので、テストが間違っているはず', '的中率では種類の違うモデルを比べられない'], a: 1,
        why: '61% は 67% のベースラインを下回っています。「注文数順」に負けるモデルは、コストが高い上にユーザーへのサービスも悪くなります。だからこそ、まずベースラインを測るのです。' },
      { q: '履歴のない新規訪問者に人気度が良い選択なのはなぜ？', o: ['そのユーザーについての情報が要らないから', '個人向けモデルより常に正確だから', '最新の商品をおすすめするから', '訪問者の位置情報を使うから'], a: 0,
        why: '履歴がなければ個人向けにするものがありません。人気商品は誰にとっても無難な推測なので、人気度はコールドスタートの標準的な代替手段です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 出来上がったリストではなく生のイベントログから注文数を数え、Fumi の上位 3 件の棚を作ってください（彼女は matcha と miso を購入済み）。ログ：matcha ×4、soba ×3、yuzu ×2、miso ×2、sencha ×1、crackers ×1。',
      hint: '<code>collections.Counter</code> ならリストを 1 行で数えられ、<code>most_common()</code> は回数順に並べた商品を返します。あとは Fumi が見たものを飛ばして 3 件残します。',
      solution: [
        'from collections import Counter',
        'LOG = ["matcha"] * 4 + ["soba"] * 3 + ["yuzu"] * 2 \\',
        '    + ["miso"] * 2 + ["sencha", "crackers"]',
        'counts = Counter(LOG)',
        'ranked = [item for item, _ in counts.most_common()]',
        'SEEN = {"matcha", "miso"}',
        'shelf = [i for i in ranked if i not in SEEN][:3]',
        'print(shelf)   # [\'soba\', \'yuzu\', \'sencha\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-content': {
    quiz: [
      { q: 'Aiko は matcha [1, 0, 0, 0, 1] と yuzu [0, 1, 0, 0, 1] が好きです。彼女のプロフィールは？', o: ['[1, 1, 0, 0, 2]', '[0.5, 0.5, 0, 0, 1]', '[1, 1, 0, 0, 1]', '[0.5, 0.5, 0, 0, 0.5]'], a: 1,
        why: 'プロフィールは好きなベクトルのタグごとの平均です：(1+0)/2、(0+1)/2、0、0、(1+1)/2。合計 [1, 1, 0, 0, 2] は同じ向きですが平均ではありません。' },
      { q: 'Aiko のプロフィールと miso [0, 0, 1, 0, 0] のコサイン類似度は 0 です。どういう意味？', o: ['miso が一番人気のない商品', 'miso は星 0 と評価された', 'miso は彼女が好きなものとタグを共有していない', '計算に失敗した'], a: 2,
        why: 'タグが重ならないので内積が 0 になり、角度は 90° です。人気や評価については何も言っていません。' },
      { q: '新しいお茶 hojicha が注文ゼロで入荷しました。今日 Aiko の棚に載せられるのはどの手法？', o: ['人気度。新商品には加点があるから', 'どちらも無理。新商品には 1 週間分のデータが必要', 'どちらも同じようにできる', 'コンテンツベース。必要なのは商品のタグだけだから'], a: 3,
        why: 'hojicha のタグ [1, 0, 0, 0, 1] で、すぐにコサイン 0.866 になります。人気度では注文 0 件で最下位です。' },
      { q: 'Aiko の棚はいつも贈答品とお茶ばかりで、しょっぱい物は一度も出ません。これを何と呼ぶ？', o: ['過剰特化、またはフィルターバブル', 'コールドスタート問題', '人気バイアス', 'スパース性'], a: 0,
        why: 'コンテンツベース・フィルタリングは、過去に好きだったものに似たものだけをおすすめします。コールドスタートはデータ不足、人気度バイアスはヘッドが支配することの話です。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> Ben は miso と soba（どちらも [0, 0, 1, 0, 0]）と crackers [0, 0, 1, 0, 1] が好きです。彼のプロフィールを作り、matcha、mochi、yuzu、umeboshi をコサイン類似度で順位付けしてください。',
      hint: '好きな 3 つのベクトルをタグごとに平均し、レッスンの <code>cos()</code> 関数を使い回します。同点が見やすいよう小数 3 桁に丸めます。',
      solution: [
        'from math import sqrt',
        'FEAT = {"matcha": [1, 0, 0, 0, 1], "mochi": [0, 1, 0, 0, 1],',
        '        "yuzu": [0, 1, 0, 0, 1], "umeboshi": [0, 0, 1, 1, 1]}',
        'LIKED = [[0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 1]]',
        'profile = [sum(v[k] for v in LIKED) / len(LIKED) for k in range(5)]',
        'def cos(a, b):',
        '    dot = sum(x * y for x, y in zip(a, b))',
        '    na = sqrt(sum(x * x for x in a))',
        '    nb = sqrt(sum(y * y for y in b))',
        '    return dot / (na * nb) if na and nb else 0.0',
        's = {i: round(cos(profile, v), 3) for i, v in FEAT.items()}',
        'print(sorted(s.items(), key=lambda kv: -kv[1]))',
        '# umeboshi 0.73, then matcha / mochi / yuzu 0.224'
      ].join('\n'),
      lang: 'python'
    }
  }
});
