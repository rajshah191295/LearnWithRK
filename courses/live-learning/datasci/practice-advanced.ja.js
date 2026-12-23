/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (hyperparameter tuning, imbalanced data, SHAP). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hyperparameter-tuning': {
    quiz: [
      { q: 'GridSearchCV が <code>max_depth</code> を [2, 5, 8]、学習率を 4 通り、<code>cv=5</code> で試します。（最後の再学習の前に）モデルを何回 fit しますか？', o: ['12', '17', '60', '7'], a: 2,
        why: '3 × 4 = 12 通りの組み合わせを、それぞれ 5 分割で fit します：12 × 5 = 60 回。' },
      { q: '<code>learning_rate</code> を <code>loguniform(1e-3, 1)</code> でサンプリングするのはなぜですか？', o: ['学習が速くなるから', '各桁（0.001、0.01、0.1、1）に試行が均等に割り当てられるから', '小さな学習率は決して役に立たないから', 'scikit-learn がそれを必須にしているから'], a: 1,
        why: '普通の一様スケールでは、ほぼすべてのサンプルが 0.1 と 1 の間に入ります。対数スケールなら、試行が桁全体に均等に広がります。' },
      { q: '同じ 12 回の予算で、ランダムサーチがグリッドに勝てることがあるのはなぜですか？', o: ['より多くの CPU コアを使うから', '各つまみについて 3〜4 個ではなく 12 個の異なる値を試すので、ピークの近くに当たりやすいから', '交差検証を無視するから', '常に全体の最良値を見つけるから'], a: 1,
        why: 'グリッドは常に 3 つの深さと 4 つの学習率しか試さず、ピークは格子線の間にありました。ランダムなサンプルなら、各軸をはるかに密にカバーできます。' },
      { q: 'チューニングで最良の CV スコアは 0.91 でした。新しいデータに対する正直な見積もりはどう得ますか？', o: ['0.91 を報告する：交差検証済みだから', 'テストセットで再びチューニングする', '選んだモデルを、取り分けたテストセットで 1 回だけ評価する', 'すべての試行のスコアを平均する'], a: 2,
        why: '多くの試行から最良のものを選ぶと、その CV スコアはやや楽観的になります。手つかずのテストセットが正直な数値をくれます。使うのは 1 回だけです。' }
    ],
    tryit: {
      task: '<code>random_search(n, seed)</code> を手で書いてください。<code>max_depth</code> を 1〜10 の整数で、<code>learning_rate</code> を 0.001〜1 の対数一様分布でサンプリングし、各組をレッスンの <code>score(d, lr)</code> 曲面で評価して、最良のスコアとそのパラメータを返します。n = 12、30、60 で比べましょう。',
      hint: '対数一様のサンプルには <code>10 ** rng.uniform(-3, 0)</code> を使います。ループしながら最良の <code>(score, params)</code> の組を保持します。',
      solution: [
        'import math, random',
        '',
        'def score(d, lr):   # デモ用の曲面：ピークは深さ 4、lr 0.25 付近',
        '    u = 3 * (math.log10(lr) + 3)',
        '    return 0.60 + 0.32 * math.exp(-((d - 4) ** 2 / 5 + (u - 7.2) ** 2 / 4))',
        '',
        'def random_search(n=12, seed=0):',
        '    rng = random.Random(seed)',
        '    best = (0.0, None)',
        '    for _ in range(n):',
        '        d = rng.randint(1, 10)',
        '        lr = 10 ** rng.uniform(-3, 0)     # 対数一様',
        '        s = score(d, lr)',
        '        if s > best[0]:',
        '            best = (s, (d, lr))',
        '    return best',
        '',
        'for n in (12, 30, 60):',
        '    s, (d, lr) = random_search(n)',
        '    print(n, round(s, 2), d, round(lr, 3))',
        '# 12 0.75 5 0.801',
        '# 30 0.86 3 0.257',
        '# 60 0.9 4 0.354'
      ].join('\n'),
      lang: 'python'
    }
  },
  'imbalanced-data': {
    quiz: [
      { q: 'テストセットに陰性が 95 件、陽性が 5 件あります。モデルは常に 0 を予測します。正解率と再現率はいくつですか？', o: ['0.95 と 0.95', '0.05 と 1.0', '0.95 と 0.0', '0.50 と 0.50'], a: 2,
        why: '95 件の陰性はすべて正解です（正解率 0.95）が、5 件の陽性は 1 つも捕捉しません（再現率 0）。' },
      { q: '陰性 285 件、陽性 15 件のとき、<code>class_weight="balanced"</code> は各陽性にどんな重みを与えますか？', o: ['10', '19', '0.53', '1'], a: 0,
        why: '重み = n_samples / (2 × n_class) = 300 / (2 × 15) = 10。陰性は 300 / 570 ≈ 0.53 になります。' },
      { q: 'SMOTE はどこに適用すべきですか？', o: ['分割前のデータセット全体に', 'テストセットだけに', '学習用分割だけに。たとえば fit 時に imblearn のパイプラインの中で', '予測の後、確率に対して'], a: 2,
        why: 'テストセットに合成の行があると、スコアが無意味になります。テストセットは本来の 95 / 5 の比率を保たなければなりません。' },
      { q: 'スキルなしのベースラインが陽性の割合（ここでは 0.05）に等しいのは、どの指標ですか？', o: ['正解率', 'ROC-AUC', 'PR-AUC（平均適合率）', '平均二乗誤差'], a: 2,
        why: 'ランダムな順位付けでは、どの再現率でも適合率が陽性率に等しくなるので、PR-AUC は 0.05 から始まります。ROC-AUC のベースラインは、不均衡の程度に関係なく 0.5 です。' }
    ],
    tryit: {
      task: '2 つのクラスの重みを返す <code>balanced_weights(n0, n1)</code> と、スコア順に並べた順位の中での陽性の位置（1 始まり）から AP を計算する <code>average_precision(ranks, n_pos)</code> を書いてください。レッスンの値で確認します：285 / 15、陽性の順位 1、2、4、7、15。',
      hint: 'AP は、各陽性の順位での適合率を陽性全体で平均したものです：順位 r にある k 番目の陽性の適合率は k / r です。',
      solution: [
        'def balanced_weights(n0, n1):',
        '    n = n0 + n1',
        '    return round(n / (2 * n0), 2), round(n / (2 * n1), 2)',
        '',
        'def average_precision(ranks, n_pos):',
        '    return sum((k + 1) / r',
        '               for k, r in enumerate(sorted(ranks))) / n_pos',
        '',
        'print(balanced_weights(285, 15))                 # (0.53, 10.0)',
        'print(round(average_precision([1, 2, 4, 7, 15], 5), 3))  # 0.731'
      ].join('\n'),
      lang: 'python'
    }
  },
  'shap': {
    quiz: [
      { q: 'ベース値 300、SHAP 値は +62、+41、−28、+12、−6 です。モデルの予測はいくつですか？', o: ['300', '381', '415', '149'], a: 1,
        why: 'SHAP は加法的です：300 + 62 + 41 − 28 + 12 − 6 = 381 で、モデルの予測にちょうど一致します。' },
      { q: '<b>ベース値</b> E[f(X)] とは何ですか？', o: ['最も安い住宅の価格', '背景（学習）データ全体でのモデルの平均予測', '線形回帰の切片', 'この住宅に対する予測'], a: 1,
        why: 'どの説明も平均予測から始まり、SHAP 値がそれをこの行の予測まで動かします。' },
      { q: 'この住宅では、<code>age = 45</code> の SHAP 値が −28 です。これは何を意味しますか？', o: ['古い住宅はすべて $28k 安くなる', '築年数が最も重要度の低い特徴量である', 'この住宅では、築年数が予測をベース値と比べて $28k 下げた', 'モデルにバグがある'], a: 2,
        why: 'ウォーターフォールは 1 行を説明するものです。同じ特徴量でも、ほかの行は異なる量だけ上げたり下げたりすることがあります。' },
      { q: 'グローバルな棒グラフが単純な平均ではなく<b>|SHAP| の平均</b>を使うのはなぜですか？', o: ['正の効果と負の効果が打ち消し合わないようにするため', 'SHAP 値は常に正だから', '数値を小さくするため', 'プロットで負の値を表示できないから'], a: 0,
        why: 'ある行は押し上げ、別の行は押し下げる特徴量は、モデルが大きく依存していても平均すると 0 になりかねません。' }
    ],
    tryit: {
      task: 'shap ライブラリを使わずに、（ウォーターフォールのように）特徴量を |SHAP| の順に表示して予測を返す <code>explain(base, values)</code> と、複数の行にわたる特徴量ごとの平均 |SHAP| を返す <code>global_importance(rows)</code> を書いてください。',
      hint: '<code>key=lambda kv: -abs(kv[1])</code> で並べ替えます。予測は <code>base + sum(values.values())</code> です。',
      solution: [
        'def explain(base, values):',
        '    for k, v in sorted(values.items(), key=lambda kv: -abs(kv[1])):',
        '        print(f"{k:>8} {v:+}")',
        '    return base + sum(values.values())',
        '',
        'def global_importance(rows):',
        '    return {k: sum(abs(r[k]) for r in rows) / len(rows) for k in rows[0]}',
        '',
        'x = {"sqft": 62, "dist_km": 41, "age": -28, "garage": 12, "beds": -6}',
        'print(explain(300, x))              # 381',
        'y = {"sqft": -30, "dist_km": 20, "age": 10, "garage": -4, "beds": 2}',
        'print(global_importance([x, y]))',
        '# {\'sqft\': 46.0, \'dist_km\': 30.5, \'age\': 19.0, \'garage\': 8.0, \'beds\': 4.0}'
      ].join('\n'),
      lang: 'python'
    }
  }
});
