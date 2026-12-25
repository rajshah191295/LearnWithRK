/* Experimentation & A/B Testing track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cuped': {
    quiz: [
      { q: 'CUPEDの良い共変量とは？', o: ['テスト中に測った任意の指標', '処置のフラグ', '割り当て前に測った同じ指標', 'テスト中のページビュー数'], a: 2,
        why: '結果と強く関係し、割り当て前に測ったものでなければなりません。そうすれば処置で変わることはありません。' },
      { q: '事前期間の相関は ρ = 0.66。CUPEDはおよそどれだけ分散を減らしますか？', o: ['66%', '約43% (ρ²)', '約34% (1 − ρ)', 'ρ = 1 でない限りゼロ'], a: 1,
        why: '減る分散の割合はおよそρ²。0.66² ≈ 0.43で、レッスンのとおりです。' },
      { q: 'CUPEDが処置効果を偏らせないのはなぜですか？', o: ['ランダム化で、共変量の平均が両群で期待値として等しくなるから', '外れ値を取り除くから', '群ごとに別のθを使うから', '対照群だけを変えるから'], a: 0,
        why: '調整は θ × (X − Xの平均) を引きます。X はランダム化で均等になるので、群の差の期待値は変わりません。' },
      { q: 'テストに履歴のない新規ユーザーが多くいます。CUPEDではどうなりますか？', o: ['テストに偏りが出る', 'CUPEDはまったく使えない', 'その人たちの結果は捨てられる', '分散は減らないが、推定は有効なまま'], a: 3,
        why: '履歴がなければ X に全体の平均（または目印）を使うので、調整は何もしません。効果が出るのは、役立つ事前期間のあるユーザーからです。' }
    ],
    tryit: {
      task: '<b>CUPEDを適用する。</b>レッスンの8人について、θ、調整後の値、前後の分散を計算します。そして1群31,231人必要だったテストが、CUPEDで1群何人になるかを表示します。',
      hint: 'θ = covariance(X, Y) ÷ variance(X)、調整値 = Y − θ (X − Xの平均)。サンプルサイズは分散に比例します。',
      solution: [
        'from statistics import mean, variance, covariance',
        'X = [1200, 3400, 800, 5200, 2600, 4100, 1800, 2900]',
        'Y = [2700, 2300, 2100, 3900, 3800, 3300, 2500, 2600]',
        'theta = covariance(X, Y) / variance(X)',
        'mx = mean(X)',
        'adj = [y - theta * (x - mx) for x, y in zip(X, Y)]',
        'ratio = variance(adj) / variance(Y)',
        'print(round(theta, 2), round(ratio, 2), round(31_231 * ratio))',
        '# 0.3 0.57 17664'
      ].join('\n'),
      lang: 'python'
    }
  },

  'multiple-testing': {
    quiz: [
      { q: '本当の効果がないテストで、独立な20指標を α = 5% で追います。少なくとも1つが有意に見える確率は？', o: ['5%', '約64%', '20%', '100%'], a: 1,
        why: '1 − 0.95²⁰ ≈ 0.64。どこかで偽の勝ちが出るほうがふつうです。' },
      { q: '6指標、5%のBonferroni。各p値に必要なしきい値は？', o: ['0.05', '0.30', '約0.0083', '0.01'], a: 2,
        why: 'Bonferroniはαを検定の数で割ります：0.05 ÷ 6 ≈ 0.0083。' },
      { q: 'Benjamini–Hochbergは何を抑えますか？', o: ['有意とした結果のうち、偽の発見が占める割合の期待値', '偽陽性が1つでも出る確率', '各検定の検出力', 'サンプルの比率'], a: 0,
        why: 'BHは偽発見率を抑えます。Bonferroniより緩いので、多くの指標をふるい分けるとき本当の効果をより多く見つけます。' },
      { q: '平坦な結果を30通りに切り分けたら、1つのセグメントで p = 0.01。次の一手は？', o: ['そのセグメントにリリースする', '全体の結果を勝ちとして報告する', 'そのセグメントをデータから外す', '新しい仮説として、もう一度テストする'], a: 3,
        why: '30通りに切れば、どこかで p = 0.01 が出ても驚きません。事前登録した新しいテストで確かめます。' }
    ],
    tryit: {
      task: '<b>p値を補正する。</b><code>{"orders": 0.001, "basket": 0.008, "repeat": 0.020, "clicks": 0.041, "reviews": 0.30, "refunds": 0.62}</code> について、補正なしの0.05、Bonferroni、Benjamini–Hochbergでの勝者を表示します。',
      hint: 'BH：小さい順に並べ、p ≤ i ÷ m × 0.05 となる最大の順位 i を探します。その順位までがすべて勝ちです。',
      solution: [
        'P = {"orders": 0.001, "basket": 0.008, "repeat": 0.020,',
        '     "clicks": 0.041, "reviews": 0.30, "refunds": 0.62}',
        'm, a = len(P), 0.05',
        'raw = [k for k, p in P.items() if p < a]',
        'bon = [k for k, p in P.items() if p < a / m]',
        'ranked = sorted(P.items(), key=lambda kv: kv[1])',
        'k = max([i for i, (_, p) in enumerate(ranked, 1) if p <= i / m * a], default=0)',
        'bh = [name for name, _ in ranked[:k]]',
        'print(raw, bon, bh, sep="\\n")',
        '# 4 winners · orders, basket · orders, basket, repeat'
      ].join('\n'),
      lang: 'python'
    }
  },

  'novelty-effects': {
    quiz: [
      { q: '既存ユーザーの上昇率が4週間で +9.0%、+4.5%、+2.0%、+1.8% でした。考えられる説明は？', o: ['薄れていく新奇効果', 'サンプル比率のずれ', '初頭効果', '1週目のユーザーが少なすぎた'], a: 0,
        why: '変更が新しくなくなるにつれて上昇率が下がります。安定した水準、約+1.8〜1.9%が続く効果です。' },
      { q: 'なぜ新規ユーザーと既存ユーザーを比べるのですか？', o: ['新規ユーザーのほうがよく買うから', '新規ユーザーには古い習慣がないので、その上昇率が長期の効果の手がかりになる', '既存ユーザーはランダム化されていないから', '新規ユーザーのほうが安くテストできるから'], a: 1,
        why: '古い版を見たことのないユーザーには何も「新しく」ないので、新奇効果も変化への抵抗も当てはまりません。' },
      { q: '新しい画面が −3.0% から始まり、4週目に +1.2% になりました。これは何ですか？', o: ['新奇効果', '失敗したテスト', '初頭効果（変化への抵抗）', 'のぞき見'], a: 2,
        why: '慣れたユーザーは覚え直す間は遅くなり、その後で良いデザインが勝ちます。' },
      { q: '通知を2倍にしたら、1週目のセッションは6%増えたが通知オフは40%増えました。何を判断の軸にすべきですか？', o: ['1週目のセッションだけ', '送った通知の数', '有意になった指標どれでも', '通知オフやその後の活動など長期の指標'], a: 3,
        why: '短期の得が長期の到達を損なうことがあります。長期の害へのガードレールがそれを防ぎます。' }
    ],
    tryit: {
      task: '<b>トレンドを見抜く。</b>既存ユーザーと新規ユーザーの週ごとの上昇率から、毎週の差と、差が初めて0.5ポイント未満になる週（新奇効果が消えた週）を表示します。',
      hint: '2つのリストをzipで組み、引き算し、条件付きのnext()で最初の週を探します。',
      solution: [
        'RETURNING = [9.0, 4.5, 2.0, 1.8]',
        'NEW_USERS = [1.9, 2.0, 1.8, 1.9]',
        'gaps = [round(r - n, 1) for r, n in zip(RETURNING, NEW_USERS)]',
        'settled = next(w for w, g in enumerate(gaps, 1) if abs(g) < 0.5)',
        'print(gaps, "settled in week", settled)',
        '# [7.1, 2.5, 0.2, -0.1] settled in week 3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
