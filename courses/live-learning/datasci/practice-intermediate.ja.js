/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ab-test-analysis': {
    quiz: [
      { q: 'ページ A は訪問者 2,000 人中 200 人、ページ B は 2,000 人中 240 人がコンバージョンしました。H0 のもとで使うプール率はいくつですか？', o: ['10.0%', '11.0%', '12.0%', '22.0%'], a: 1,
        why: '「差がない」とすると、両ページは 1 つの率を共有します：(200 + 240) / (2,000 + 2,000) = 440 / 4,000 = 11.0%。' },
      { q: '検定の結果は p = 0.043 でした。正しい記述はどれですか？', o: [
        'B が A より良い確率は 95.7%',
        '本当の差がなければ、これと同じかそれ以上の差がおよそ 4.3% の確率で現れる',
        'B は A より 4.3% 多くコンバージョンする',
        'テストを 43 回繰り返す必要がある'], a: 1,
        why: 'p 値は<b>H0 が正しいと仮定して</b>計算されます。B のほうが良い確率ではなく、リフトの大きさについても何も語りません。' },
      { q: 'リフトの 95% 区間は +0.06 〜 +3.94 ポイントです。p 値だけではわからない何がわかりますか？', o: [
        '結果が有意でないこと',
        'B がちょうど 2 ポイント良いこと',
        '本当のリフトがどれくらいの大きさか。ほぼゼロから約 4 ポイントまでありうること',
        'サンプルが大きすぎたこと'], a: 2,
        why: '区間は大きさと不確かさを示します。ここではかろうじてゼロを上回っているだけなので、本当の改善はごくわずかかもしれません。' },
      { q: 'アナリストが毎朝ダッシュボードを確認し、p &lt; 0.05 になった最初の日にテストを止めます。何が問題ですか？', o: [
        '問題ない。早く止めればトラフィックを節約できる',
        '何度ものぞき見すると、偽の「勝ち」が 5% よりずっと起こりやすくなる',
        'p 値は週に 1 回しか計算できない',
        'ページ B のコンバージョン率が下がる'], a: 1,
        why: '確認するたびに、ノイズが基準を越えるチャンスが 1 回増えます。サンプルサイズを先に固定するか、繰り返しの確認を前提にした逐次検定を使いましょう。' }
    ],
    tryit: {
      task: '2 群の比率の z 検定で、リフト、z、両側 p 値を返す <code>ab_test(n_a, conv_a, n_b, conv_b)</code> を書いてください。2,000/200 対 2,000/240 で確認し（z ≈ 2.02、p ≈ 0.043 になるはず）、次に 500/50 対 500/60 を試します。同じ 2 ポイントのリフトでも有意でしょうか？',
      hint: 'プール率 <code>p = (conv_a + conv_b) / (n_a + n_b)</code>、標準誤差 <code>sqrt(p(1 − p)(1/n_a + 1/n_b))</code>、そして <code>p_value = 2 * norm.sf(abs(z))</code>。',
      solution: [
        'from math import sqrt',
        'from scipy.stats import norm',
        '',
        'def ab_test(n_a, conv_a, n_b, conv_b):',
        '    p_a, p_b = conv_a / n_a, conv_b / n_b',
        '    p = (conv_a + conv_b) / (n_a + n_b)',
        '    se = sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))',
        '    z = (p_b - p_a) / se',
        '    return p_b - p_a, z, 2 * norm.sf(abs(z))',
        '',
        'print(ab_test(2000, 200, 2000, 240))  # (0.02, 2.02, 0.043)',
        'print(ab_test(500, 50, 500, 60))      # (0.02, 1.01, 0.31)  有意ではない'
      ].join('\n'),
      lang: 'python'
    }
  },

  'time-series-basics': {
    quiz: [
      { q: '日々のカフェの売上で、7 日間の移動平均がトレンドをはっきり示すのはなぜですか？', o: [
        '欠けている日をすべて取り除くから',
        '各ウィンドウに各曜日がちょうど 1 つずつ入り、週の周期が打ち消されるから',
        '次の 7 日間を予測するから',
        '平均する前に値を並べ替えるから'], a: 1,
        why: '季節と同じ長さのウィンドウには周期の各部分が 1 回ずつ含まれるので、上下が平均で消え、ゆっくりしたトレンドが残ります。' },
      { q: '<code>s.shift(7)</code> は最初の 7 行に何を返しますか？', o: ['すべて 0', '系列の最後の 7 個の値', 'NaN。7 行前の値が存在しないから', '<code>s</code> と同じ値'], a: 2,
        why: 'シフトすると、すべての値が 7 行下に移動します。最初の 7 行には履歴がないので NaN になります。' },
      { q: 'テストセットが、ランダムな 7 日ではなく<b>最後の</b> 7 日でなければならないのはなぜですか？', o: [
        'ランダムな日はプロットしにくいから',
        '予測は未来に対して使うもの。ランダムに分割すると、予測対象より後の日からモデルが学習してしまうから',
        'pandas は日付をシャッフルできない',
        '最後の日はいつも誤差が小さいから'], a: 1,
        why: 'シャッフルすると未来の情報が学習に漏れるので、スコアが実際の運用時より良く見えてしまいます。' },
      { q: '学習データの平均 → MAE 15.1、最後の値 → 16.1、前週の同じ曜日 → 7.4。新しいモデルは何と比較すべきですか？', o: ['15.1', '16.1', '7.4', 'ゼロ'], a: 2,
        why: '常に<b>最も強い</b>単純なベースラインと比較します。「前週をコピー」（7.4）に勝てないモデルには価値がありません。' }
    ],
    tryit: {
      task: '月曜日から始まる日次売上のリストを受け取り、最後の <code>test</code> 日を 1 季節前の値で予測して MAE を返す <code>seasonal_naive_mae(sales, season=7, test=7)</code> を書いてください。「最後の学習値を繰り返す」と比較しましょう。',
      hint: '各テストインデックス <code>t</code> に対し、季節予測は <code>sales[t - season]</code> です。最後の学習値は <code>sales[-test - 1]</code> です。',
      solution: [
        'def seasonal_naive_mae(sales, season=7, test=7):',
        '    idx = range(len(sales) - test, len(sales))',
        '    return sum(abs(sales[t] - sales[t - season]) for t in idx) / test',
        '',
        'def last_value_mae(sales, test=7):',
        '    last = sales[-test - 1]',
        '    return sum(abs(v - last) for v in sales[-test:]) / test',
        '',
        'sales = [81, 73, 82, 85, 95, 119, 103, 89, 83, 84, 91, 106, 124, 114,',
        '         93, 91, 93, 96, 111, 129, 122, 101, 95, 102, 107, 115, 141, 126]',
        'print(round(seasonal_naive_mae(sales), 1))   # 7.4',
        'print(round(last_value_mae(sales), 1))       # 16.1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'customer-segmentation': {
    quiz: [
      { q: 'k-means が繰り返す 2 つのステップは何ですか？', o: [
        'データを分割し、半分ずつを結合する',
        '各点を最も近い中心に割り当て、各中心をその点の平均に動かす',
        '点を並べ替え、k 個の等しいグループに切る',
        '最も遠い点を選び、それを削除する'], a: 1,
        why: 'ロイドのアルゴリズムは、どの点もクラスタを変えなくなるまで割り当てと更新を交互に行います。' },
      { q: 'k-means の前に、最終注文からの日数（0〜120 日）と注文回数（0〜30 回）をスケーリングするのはなぜですか？', o: [
        'k-means は 0〜1 の数値しか受け付けないから',
        'そうしないと、数値が最も大きい列が距離を支配するから',
        'スケーリングするとクラスタ数が減るから',
        '外れ値を取り除くから'], a: 1,
        why: 'k-means はユークリッド距離を使います。スケーリングしないと、30 日の差は 10 回の注文の差よりはるかに大きく数えられ、最終注文からの日数だけでクラスタが決まってしまいます。' },
      { q: 'k = 1…5 のイナーシャは 30.0、11.3、2.43、1.87、1.33 です。エルボー法が示す k はどれですか？', o: ['1', '2', '3', '5'], a: 2,
        why: '大きな減少は k = 3 で終わり、それ以降はクラスタを増やしてもほとんど変わりません。k = 5 のイナーシャが最小なのは、k が増えるとイナーシャが必ず下がるからにすぎません。' },
      { q: 'レッスンでは同じ隅にいる 3 人の顧客から始めても、正しいグループが見つかりました。それでも実際の実行で <code>n_init</code> &gt; 1 を使うのはなぜですか？', o: [
        'クラスタを大きくするため',
        '悪い初期値だとより悪い局所最適に終わることがあり、何回か開始して最良のものを残すため',
        '1 回の実行では決して収束しないため',
        'クラスタ数を自動で変えるため'], a: 1,
        why: 'k-means は局所最適しか見つけません。（k-means++ による初期化で）何回か開始してイナーシャが最も小さいものを残せば、運の悪い初期値から守れます。' }
    ],
    tryit: {
      task: 'k-means の 1 ラウンドを手で書いてください。点と中心（(x, y) のリスト）を受け取り、新しいラベルと新しい中心を返します。点 <code>[(1,1), (1.5,2), (8,8), (9,8.5), (1,0.5), (8.5,9)]</code> に対し、中心 <code>[(1,1), (1.5,2)]</code> から始めて、ラベルが変わらなくなるまで実行します。',
      hint: 'ラベル：各点について、2 乗距離が最も小さい中心のインデックスを選びます。中心：各ラベルの点の x と y を平均します。',
      solution: [
        'def step(points, centres):',
        '    d2 = lambda p, c: (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2',
        '    labels = [min(range(len(centres)), key=lambda k: d2(p, centres[k]))',
        '              for p in points]',
        '    new = []',
        '    for k, c in enumerate(centres):',
        '        mine = [p for p, l in zip(points, labels) if l == k]',
        '        new.append(tuple(sum(v) / len(mine) for v in zip(*mine)) if mine else c)',
        '    return labels, new',
        '',
        'pts = [(1, 1), (1.5, 2), (8, 8), (9, 8.5), (1, 0.5), (8.5, 9)]',
        'cen, old = [(1, 1), (1.5, 2)], None',
        'while True:',
        '    labels, cen = step(pts, cen)',
        '    if labels == old:',
        '        break',
        '    old = labels',
        'print(labels)   # [0, 0, 1, 1, 0, 1]  （中心 ≈ (1.17, 1.17) と (8.5, 8.5)）'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sklearn-pipelines': {
    quiz: [
      { q: '<code>pipe.fit(X_train, y_train)</code> の間、StandardScaler は平均と標準偏差をどこから得ますか？', o: ['X_test から', 'X_train だけから', 'X_train と X_test の両方から', '固定値 0 と 1 を使う'], a: 1,
        why: '各ステップは <code>fit</code> に渡されたデータ、つまり学習行で fit されます。それがパイプラインの要点です。' },
      { q: '<code>pipe.predict(X_test)</code> のとき、テストの年齢 29 はどうなりますか？', o: [
        'スケーラーがテスト行で再学習される',
        '学習データの平均（38.5）と標準偏差（8.69）でスケーリングされる → −1.09',
        'スケーリングされないまま残る',
        '中央値に置き換えられる'], a: 1,
        why: '<code>predict</code> は <code>fit</code> ではなく <code>transform</code> を呼びます：(29 − 38.5) / 8.69 = −1.09。' },
      { q: 'テスト行の plan が「enterprise」で、学習時には一度も現れていません。<code>OneHotEncoder(handle_unknown="ignore")</code> では、これは…', o: ['エラーになる', '[0, 0, 0]', '[1, 1, 1]', 'NaN'], a: 1,
        why: '未知のカテゴリはすべて 0 としてエンコードされるので、新しい値が来ても本番環境は落ちません。' },
      { q: '分割前の <code>StandardScaler().fit(X_all)</code> がリークになるのはなぜですか？', o: [
        '遅くなるから',
        'テスト行がモデルの学習に使う平均と標準偏差を変えるので、テストスコアが楽観的になりすぎるから',
        'ラベルが変わるから',
        'テスト行が取り除かれるから'], a: 1,
        why: 'レッスンでは収入の平均が 51.0 から 55.1 に動きました。テストセットの情報が学習に届いたのです。' }
    ],
    tryit: {
      task: '数値列 <code>age</code>、<code>income</code> とテキスト列 <code>plan</code> を持つフレーム用のパイプラインを作ってください：数値には中央値による補完 + スケーリング、plan には（未知のカテゴリに安全な）one-hot エンコーディング、その後に <code>LogisticRegression</code>。5 分割交差検証でスコアを出し、joblib で保存します。',
      hint: '<code>ColumnTransformer</code> の中の数値の枝に <code>make_pipeline(SimpleImputer(strategy="median"), StandardScaler())</code> を使い、パイプライン全体を <code>cross_val_score</code> に渡します。',
      solution: [
        'import joblib',
        'from sklearn.compose import ColumnTransformer',
        'from sklearn.impute import SimpleImputer',
        'from sklearn.linear_model import LogisticRegression',
        'from sklearn.model_selection import cross_val_score',
        'from sklearn.pipeline import Pipeline, make_pipeline',
        'from sklearn.preprocessing import OneHotEncoder, StandardScaler',
        '',
        'prep = ColumnTransformer([',
        '    ("num", make_pipeline(SimpleImputer(strategy="median"),',
        '                          StandardScaler()), ["age", "income"]),',
        '    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan"])])',
        'pipe = Pipeline([("prep", prep), ("model", LogisticRegression())])',
        '',
        'scores = cross_val_score(pipe, X_train, y_train, cv=5)',
        'print(scores.mean())',
        'pipe.fit(X_train, y_train)',
        'joblib.dump(pipe, "churn_pipe.joblib")'
      ].join('\n'),
      lang: 'python'
    }
  }
});
