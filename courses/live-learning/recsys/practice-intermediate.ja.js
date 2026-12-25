/* Recommender Systems track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * People, shops and figures are fictional examples (Hanamori Market, Aiko, Ben, Chen, Dai, Emi, Fumi).
 * Numbers come from the lessons' data; every solution runs with the Python standard library. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-user-knn': {
    quiz: [
      { q: 'Aiko は 4 品目、Ben は 6 品目すべてを評価しました。2人のピアソン類似度は何品目で計算しますか？', o: ['6：店の全品目', '4：2人とも評価した品目', '2：Ben だけが評価した品目', '10：2人の評価すべて'], a: 1,
        why: '類似度には<b>共通評価</b>品目（matcha、mochi、miso、tofu）だけを使います。空欄は何も語らないので、星 0 として数えてはいけません。' },
      { q: 'Ben の平均は 3.33 です。中心化すると、tofu に付けた 3 はいくつになりますか？', o: ['−0.33', '+0.33', '3.00', '0：平均に近いから'], a: 0,
        why: '3 − 3.33 = −0.33。甘い採点者にとって 3 はいつもより少し<b>下</b>で、それこそが中心化で見えるようにしたいことです。' },
      { q: 'Aiko との類似度：Ben 0.93、Dai 0.89、Chen −0.97、Emi −0.97。k = 2 のとき、Aiko の yuzu を予測するのは誰ですか？', o: ['Chen と Emi：|−0.97| が最大だから', '4人全員を同じ重みで', 'Ben と Dai', '最も似ている Ben だけ'], a: 2,
        why: 'yuzu を評価した人のうち<b>最も似た</b> k 人、Ben と Dai を使います。Chen と Emi は好みが逆で、使うなら符号に注意が必要で、たいてい精度を下げます。' },
      { q: '大規模な店で、ユーザーベース CF の本当の弱点はどれですか？', o: ['全商品の説明が必要', '甘く採点する人を扱えない', '近傍がちょうど2人のときしか動かない', '利用者ごとの評価が少なく、近傍はノイズが多く、探すのが高コストで、評価が増えるたびに変わる'], a: 3,
        why: 'それぞれ少しの評価しか持たない数百万人の利用者では、類似度は当てにならず高コストです。だから大きな店はふつうアイテムベース CF や行列分解を選びます。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> 新しい客 Fumi が matcha 5、mochi 5、miso 1、natto 1、tofu 2 と評価し、yuzu は未評価です。yuzu を評価した人のうち最も近い2人を見つけ、Fumi の yuzu の星を予測してください。',
      hint: 'yuzu を 0 にして Fumi を R に加え、mean() と sim() を再利用し、yuzu を評価した人を残して類似度で並べ、最後の2人を取ります。',
      solution: [
        'from math import sqrt',
        'R = {"Aiko": [5, 4, 1, 0, 0, 2],',
        '     "Ben":  [5, 5, 2, 4, 1, 3],',
        '     "Chen": [1, 2, 5, 2, 4, 5],',
        '     "Dai":  [4, 3, 1, 5, 2, 0],',
        '     "Emi":  [2, 0, 4, 1, 5, 4],',
        '     "Fumi": [5, 5, 1, 0, 1, 2]}',
        'def mean(u):',
        '    got = [x for x in R[u] if x]',
        '    return sum(got) / len(got)',
        'def sim(u, v):',
        '    co = [i for i in range(6) if R[u][i] and R[v][i]]',
        '    a = [R[u][i] - mean(u) for i in co]',
        '    b = [R[v][i] - mean(v) for i in co]',
        '    top = sum(x * y for x, y in zip(a, b))',
        '    return top / sqrt(sum(x * x for x in a) * sum(y * y for y in b))',
        'YUZU = 3',
        'cands = [(sim("Fumi", v), v) for v in R',
        '         if v != "Fumi" and R[v][YUZU]]',
        'nb = sorted(cands)[-2:]',
        'print([(v, round(s, 2)) for s, v in nb])   # Dai 0.77, Ben 0.96',
        'top = sum(s * (R[v][YUZU] - mean(v)) for s, v in nb)',
        'pred = mean("Fumi") + top / sum(abs(s) for s, _ in nb)',
        'print(round(pred, 2))                      # 4.06'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-item-knn': {
    quiz: [
      { q: 'Aiko の yuzu のスコアは、yuzu の近傍 matcha（0.81）と mochi（0.50）を使います。Aiko の評価は 5 と 4 です。スコアはいくつですか？', o: ['4.50', '4.62', '4.32', '5.00'], a: 1,
        why: '(0.81 × 5 + 0.50 × 4) ÷ (0.81 + 0.50) ≈ 4.62。4.32 は前のレッスンのユーザーベースの予測です。' },
      { q: 'アイテムベース CF のどの部分を、ふつうオフライン（例：毎晩）で計算しますか？', o: ['品目間の類似度と、各品目の上位 k 近傍リスト', '全利用者の全品目に対する最終スコア', '何もない：すべてページ表示時に計算する', '利用者どうしの類似度'], a: 0,
        why: '重いのは品目どうしの比較です。近傍リストを保存してしまえば、利用者の採点は本人の履歴を引くだけの素早い処理になります。' },
      { q: '2つの品目を比べる前に、なぜ<b>各利用者の</b>平均を引くのですか（調整コサイン）？', o: ['すべての類似度を正にするため', '品目には平均評価がないから', '甘い採点者が評価した品目どうしが、みな似て見えないようにするため', '表を対称にするため'], a: 2,
        why: '生の星はすべて正なので、普通のコサインではほぼ全ペアが似ていることになります。各人の癖を取り除くと「いつもより好きか嫌いか」だけが残ります。' },
      { q: 'ある店には利用者 2,000,000 人、品目 40,000 件があります。なぜアイテムベース CF の方が安定するのですか？', o: ['品目にはコールドスタート問題がない', '作り直す必要がまったくない', '使う評価が少ない', '各品目に多くの評価者がいるので、品目の近傍はゆっくりしか変わらずキャッシュできる'], a: 3,
        why: '評価 60,000,000 件は品目あたり約 1,500 件ですが、利用者あたりは 30 件だけです。長い品目ベクトルは評価が1つ増えてもほとんど動きません。ただし新しい品目にはコールドスタート問題が残ります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b>「これが好きな人はこちらも」の棚を作ります。品目 i の上位 k 個の正の近傍を返す <code>also_liked(i, k=2)</code> を書き、共通評価者が 4 人未満のペアは飛ばしてください。全品目の棚を表示します。',
      hint: 'isim() が類似度と共通評価者の数を返すようにし、数が少なすぎるか類似度が 0 以下のペアを飛ばしてから、残りを並べ替えます。',
      solution: [
        'from math import sqrt',
        'ITEMS = ["matcha", "mochi", "miso", "yuzu", "natto", "tofu"]',
        'R = {"Aiko": [5, 4, 1, 0, 0, 2], "Ben": [5, 5, 2, 4, 1, 3],',
        '     "Chen": [1, 2, 5, 2, 4, 5], "Dai": [4, 3, 1, 5, 2, 0],',
        '     "Emi": [2, 0, 4, 1, 5, 4]}',
        'M = {u: sum(r) / sum(1 for x in r if x) for u, r in R.items()}',
        'MIN_CO = 4',
        'def isim(i, j):',
        '    co = [u for u in R if R[u][i] and R[u][j]]',
        '    if len(co) < MIN_CO:',
        '        return None, len(co)',
        '    a = [R[u][i] - M[u] for u in co]',
        '    b = [R[u][j] - M[u] for u in co]',
        '    top = sum(x * y for x, y in zip(a, b))',
        '    return top / sqrt(sum(x * x for x in a) * sum(y * y for y in b)), len(co)',
        'def also_liked(i, k=2):',
        '    scored = []',
        '    for j in range(len(ITEMS)):',
        '        s, n = isim(i, j)',
        '        if j != i and s is not None and s > 0:',
        '            scored.append((s, ITEMS[j]))',
        '    best = sorted(scored, reverse=True)[:k]',
        '    return [(name, round(s, 2)) for s, name in best]',
        'for i, name in enumerate(ITEMS):',
        '    print(name, "->", also_liked(i))',
        '# matcha -> mochi 0.91, yuzu 0.81',
        '# mochi -> matcha 0.91 (mochi-yuzu has only 3 co-raters)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-mf': {
    quiz: [
      { q: '因子 k = 2 のとき、4 × 4 の Hanamori の表に対してモデルはいくつの数を学びますか？', o: ['16：4人 × 2 と 4品目 × 2', '32：セルごとに 2 つ', '12：既知の星ごとに 1 つ', '8：人と品目ごとに 1 つ'], a: 0,
        why: 'P は 4 × 2、Q も 4 × 2 なので合計 16 個です。ここでは 16 セルと同じ数ですが、実際の店の表と比べればはるかに少なく、この圧縮が一般的な好みを学ばせます。' },
      { q: '最初、Aiko の p = [1.0, 0.2]、matcha の q = [1.0, 0.3] です。予測される星はいくつですか？', o: ['1.20', '1.06', '1.30', '5.00'], a: 1,
        why: '内積：1.0 × 1.0 + 0.2 × 0.3 = 1.06。本当の星は 5 なので誤差 e は 3.94 で、SGD は2つのベクトルを大きくする方向に動かします。' },
      { q: '更新式の REG の項（λ = 0.02）は何をしますか？', o: ['学習を速くする', '空欄を埋める', '因子を少し 0 の方へ引き、少ない既知の星を丸暗記させない', '予測を整数の星に丸める'], a: 2,
        why: '正則化は大きな因子の値に罰則を与えます。これがないと、評価の少ない人や品目が極端なベクトルを持ち、自分の星には完全に合っても予測は下手になります。' },
      { q: '20 エポック後、12 個の既知の星での RMSE は 0.08 です。空欄について何が分かりますか？', o: ['空欄も同じくらい正確', '空欄はちょうど星 0.08 ずれている', '何もない：空欄は誤差なしで推測される', 'それだけではあまり分からない。学習から取り置いた星で誤差を測る'], a: 3,
        why: '学習誤差は、見たデータにモデルが合っていることを示すだけです。既知の星の一部を隠して学習し、その星での誤差を測って本当の精度を見積もります。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> モデルの汎化性能を確かめます。Ben の matcha（星 4）を隠し、残り 11 個の既知の星で 20 エポック学習してから、隠したセルの予測とその誤差を表示してください。',
      hint: '隠す (user, item) のペアを除いて学習リストを作り、同じ SGD ループを回してから dot(P[1], Q[0]) を 4 と比べます。',
      solution: [
        'R = [[5, 4, 0, 1], [4, 0, 1, 1], [1, 2, 4, 0], [0, 2, 5, 4]]',
        'P = [[1.0, 0.2], [0.8, 0.4], [0.3, 1.0], [0.2, 0.9]]',
        'Q = [[1.0, 0.3], [0.9, 0.2], [0.2, 1.0], [0.4, 0.8]]',
        'LR, REG = 0.05, 0.02',
        'TEST = (1, 0)                      # hide Ben\'s matcha (4)',
        'train = [(u, i) for u in range(4) for i in range(4)',
        '         if R[u][i] and (u, i) != TEST]',
        'def dot(p, q):',
        '    return p[0] * q[0] + p[1] * q[1]',
        'for epoch in range(20):',
        '    for u, i in train:',
        '        e = R[u][i] - dot(P[u], Q[i])',
        '        for f in range(2):',
        '            pu, qi = P[u][f], Q[i][f]',
        '            P[u][f] += LR * (e * qi - REG * pu)',
        '            Q[i][f] += LR * (e * pu - REG * qi)',
        'u, i = TEST',
        'guess = dot(P[u], Q[i])',
        'print(len(train), round(guess, 2), round(abs(R[u][i] - guess), 2))',
        '# 11 1.55 2.45: the known stars fit, the hidden one does not.',
        '# With so little data, held-out error is what tells the truth.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-implicit': {
    quiz: [
      { q: 'Aiko は matcha を2回閲覧し、1回カートに入れ、1回購入しました。重みが閲覧 1、カート 3、購入 5 のとき、r はいくつですか？', o: ['4', '8', '10', '21'], a: 2,
        why: '2 × 1 + 1 × 3 + 1 × 5 = 10。4 はイベントを数えただけ、21 は確信度 1 + 2 × 10 です。' },
      { q: 'α = 2 のとき、Aiko · matcha（r = 10）の確信度 c はいくつですか？', o: ['21', '11', '10', '1'], a: 0,
        why: 'c = 1 + α · r = 1 + 2 × 10 = 21。空欄も含め、すべてのセルは少なくとも c = 1 を持ちます。' },
      { q: 'Chen は yuzu に一度も反応していません。モデルはそのセルをどう扱うべきですか？', o: ['強い嫌い：p = 0 で確信度は高い', 'Chen を学習から外す', '平均の星で埋める', '弱い「たぶん違う」：p = 0 で c = 1'], a: 3,
        why: '未観測は嫌いではありません。Chen は yuzu を見ていないだけかもしれません。だから p = 0 でも確信度は最低にし、モデルが高く採点する余地を残します。' },
      { q: 'ネガティブサンプリングで Aiko の負例に yuzu が選ばれました。なぜそれがリスクなのですか？', o: ['抽出は、すべての空欄を使うより常に遅い', '抽出した未観測品は、ユーザーベース CF の予測どおり、本人が気に入る品かもしれない', '負例は誰も買っていない品でなければならない', 'yuzu の確信度は 0 だから'], a: 1,
        why: '抽出した負例は「たぶん負例」にすぎません。正例ごとに複数抽出し、人気度を考慮した抽出も検討し、取り置いた行動でモデルを評価します。' }
    ],
    tryit: {
      task: '<b>あなたならどうする？</b> マーケティング部は購入をもっと重視したいと考えています。重み 閲覧 1、カート 2、購入 8 と α = 1 を使い、利用者の品目を確信度の高い順に並べる <code>confident(user)</code> を書いてください。Dai のリストの1位は何ですか？',
      hint: 'その利用者について品目ごとに W[event] × 回数を合計し、0 でない r をそれぞれ 1 + α·r に変え、(確信度, 品目) のペアを降順に並べます。',
      solution: [
        'ITEMS = ["matcha", "mochi", "miso", "yuzu", "natto"]',
        'LOG = [(0, 0, "view", 2), (0, 0, "cart", 1), (0, 0, "buy", 1),',
        '       (0, 1, "view", 1), (1, 2, "view", 1), (1, 2, "buy", 1),',
        '       (1, 3, "view", 1), (2, 4, "view", 3), (2, 2, "cart", 1),',
        '       (3, 3, "cart", 1), (3, 3, "buy", 1), (3, 1, "view", 1)]',
        'W = {"view": 1, "cart": 2, "buy": 8}',
        'ALPHA = 1',
        'def confident(user):',
        '    r = [0] * len(ITEMS)',
        '    for u, i, ev, n in LOG:',
        '        if u == user:',
        '            r[i] += W[ev] * n',
        '    c = [(1 + ALPHA * x, ITEMS[i]) for i, x in enumerate(r) if x]',
        '    return sorted(c, reverse=True)',
        'for user, name in enumerate(["Aiko", "Ben", "Chen", "Dai"]):',
        '    print(name, confident(user))',
        '# Dai [(11, \'yuzu\'), (2, \'mochi\')]: yuzu tops the list'
      ].join('\n'),
      lang: 'python'
    }
  }
});
