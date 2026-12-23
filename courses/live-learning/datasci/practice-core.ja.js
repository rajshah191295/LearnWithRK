/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'data-cleaning': {
    quiz: [
      { q: 'CSV は 8 行で、4 行目は 1 行目の完全なコピーです。<code>drop_duplicates()</code> の後に残るのは何行ですか？', o: ['6', '7', '8', '4'], a: 1,
        why: '<code>drop_duplicates()</code> は最初のコピーを残し、繰り返しを取り除きます：8 → 7。' },
      { q: '年齢の中央値を、ありえない年齢 250 を取り除いた<b>後に</b>計算するのはなぜですか？', o: [
        '外れ値があると pandas は中央値を計算できないから',
        '誤った値が、欠損を埋める数値に影響しないようにするため',
        '中央値は 4 つの値にしか定義されないから',
        'いつ計算しても変わらない'], a: 1,
        why: '順序が大切です：先に外れ値を片付け、それから信頼できるデータで補完値を計算します。' },
      { q: '残った既知の年齢は 34、28、41、29 です。<code>fillna(df["age"].median())</code> は欠損に何を入れますか？', o: ['33.0', '31.5', '34', '28'], a: 1,
        why: '並べると 28、29、34、41。個数が偶数なので、中央値は真ん中の 2 つの平均です：(29 + 34) / 2 = 31.5。' },
      { q: 'city 列に「NY」「new york」「New York」が現れます。レッスンでは最初に何をしますか？', o: [
        'city のある行をすべて削除する', 'テキストを小文字にし、別名「ny」を対応付けてから、単語の先頭を大文字にする',
        'city を行番号に置き換える', 'city を中央値で埋める'], a: 1,
        why: 'テキストを正規化し、既知の別名を対応付け、1 つの標準形に戻すので、3 つとも「New York」になります。' }
    ],
    tryit: {
      task: 'レッスンの 8 行の顧客テーブルを pandas で作り、完全な重複を取り除き、都市名を正規化し、0〜120 の範囲外の年齢を削除し、欠損した年齢を残った既知の年齢の中央値で埋めてください。各ステップの後に行数を表示します。',
      hint: 'レッスンと同じ順序でクリーニングします：重複、テキスト、外れ値、欠損の順です。外れ値のフィルターでは <code>None</code> の年齢を残します。',
      solution: [
        'import pandas as pd',
        '',
        'df = pd.DataFrame({',
        '    "id": [1, 2, 3, 1, 4, 5, 6, 7],',
        '    "city": ["NY", "new york", "Boston", "NY", "New York", "boston", "Boston", "Chicago"],',
        '    "age": [34, None, 28, 34, 250, 41, None, 29]})',
        'print(len(df))                                   # 8',
        'df = df.drop_duplicates();             print(len(df))   # 7',
        'df["city"] = (df["city"].str.lower()',
        '              .replace({"ny": "new york"}).str.title())',
        'df = df[df["age"].between(0, 120) | df["age"].isna()]; print(len(df))  # 6',
        'df["age"] = df["age"].fillna(df["age"].median())      # 31.5',
        'print(df.isna().sum().sum())                           # 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pandas-dataframes': {
    quiz: [
      { q: '<code>df["units"]</code> は何を返しますか？', o: ['1 列の DataFrame', 'Series：値と、同じインデックス', 'Python のリスト', 'ブールマスク'], a: 1,
        why: '1 つの名前を 1 重の角括弧で指定すると Series になります。2 重の角括弧 <code>df[["units"]]</code> なら 1 列の DataFrame になります。' },
      { q: 'units = [4, 2, 6, 1, 7, 3]。<code>df[df["units"] &gt; 3]</code> が残すのはどの行ですか？', o: ['0, 2, 4', '1, 3, 5', '0, 2, 4, 5', 'すべての行'], a: 0,
        why: 'マスクは 4、6、7 で True、つまり 0、2、4 行目です。インデックスのラベルはそのまま残ります。' },
      { q: '店舗 A の売上は 0 行目が 20、3 行目が 9 です。<code>groupby("store").agg(total=("revenue", "sum"))</code> は A に何を返しますか？', o: ['20', '9', '29', '14.5'], a: 2,
        why: 'groupby で行を店舗ごとに分け、sum で各グループを 1 行にまとめます：20 + 9 = 29。' },
      { q: '<code>g.merge(stores, on="store")</code> は何をしますか？', o: [
        '2 つのテーブルを縦に積み重ねる', 'store キーで行を対応付け、region 列を加える',
        'g を store で並べ替える', 'region のない店舗を削除する'], a: 1,
        why: 'merge は結合です：同じキーを持つ行がまとめられ、両方のテーブルの列が横に並びます。' }
    ],
    tryit: {
      task: 'レッスンの DataFrame（store A,B,C,A,B,C、units 4,2,6,1,7,3、price 5,8,3,9,2,5）を作ってください。revenue 列を加え、units &gt; 3 の行を残し、店舗ごとの売上合計を出して、各店舗の地域（A North、B South、C North）を結合します。合計の売上が多いのはどの地域ですか？',
      hint: 'merge の後、<code>region</code> で再びグループ化し、<code>total</code> を合計します。',
      solution: [
        'import pandas as pd',
        'df = pd.DataFrame({"store": list("ABCABC"),',
        '                   "units": [4, 2, 6, 1, 7, 3],',
        '                   "price": [5, 8, 3, 9, 2, 5]})',
        'df["revenue"] = df["units"] * df["price"]',
        'print(df[df["units"] > 3])          # 0、2、4 行目',
        'g = df.groupby("store", as_index=False).agg(total=("revenue", "sum"))',
        'stores = pd.DataFrame({"store": ["A", "B", "C"],',
        '                       "region": ["North", "South", "North"]})',
        'm = g.merge(stores, on="store")      # A 29, B 30, C 33',
        'print(m.groupby("region")["total"].sum())   # North 62, South 30'
      ].join('\n'),
      lang: 'python'
    }
  },

  'eda-visualization': {
    quiz: [
      { q: '日々の売上がどう<b>分布</b>しているかを見たいとします。合うグラフはどれですか？', o: ['折れ線グラフ', 'ヒストグラム', '散布図', '円グラフ'], a: 1,
        why: 'ヒストグラムは各ビンに入る値の数を数え、形、中心、離れたところにぽつんとある棒を示します。' },
      { q: '<code>describe()</code> が平均 67.08、75% 点が約 80、最大 140 を示しています。何を疑うべきですか？', o: [
        'データに問題はない', '確認すべき異常に高い値', '平均が間違っている', '欠損値がある'], a: 1,
        why: '75 パーセンタイルよりはるかに大きい最大値は、外れ値を示しています。ここでは 9 日目です。' },
      { q: '気温と売上の関係を示すグラフはどれですか？', o: ['棒グラフ', 'ヒストグラム', '散布図', 'describe() の数値の表'], a: 2,
        why: '2 つの数値列の組み合わせ → 散布図。レッスンでは暑い日ほど売れ、ほぼ一直線に並びます。' },
      { q: '店舗 C の平均が最も高いのですが、ある 1 日（9 日目、売上 140）は C の日です。なぜこれが重要なのですか？', o: [
        '重要ではない。平均は 1 日だけの値を無視する', '外れ値 1 つでグループの平均が上がり、誤った結論につながりうる',
        '棒グラフでは外れ値が見えないので問題ない', '店舗 C が最良であることの証明になる'], a: 1,
        why: '9 日目を除くと店舗 C の平均は大きく下がります。店舗を順位付けする前に、そのスパイク（入力ミス、祝日、本当の出来事？）を確認しましょう。' }
    ],
    tryit: {
      task: '<code>sales = [34, 45, 38, 52, 60, 49, 70, 64, 140, 78, 90, 85]</code> で、店舗が A、B、C の順に繰り返すとします。9 日目（140）を含む場合と除く場合の店舗ごとの平均を計算し、20 から 160 まで幅 20 の各ビンに入る値の数を数えてください。',
      hint: '日のインデックス <code>k</code> の店舗は <code>"ABC"[k % 3]</code> です。ビンには <code>pd.cut(..., bins=range(20, 161, 20), right=False)</code> か単純なループを使います。',
      solution: [
        'import pandas as pd',
        'sales = [34, 45, 38, 52, 60, 49, 70, 64, 140, 78, 90, 85]',
        'df = pd.DataFrame({"sales": sales,',
        '                   "shop": ["ABC"[k % 3] for k in range(12)]})',
        'print(df.groupby("shop")["sales"].mean())        # C が最大：78',
        'print(df.drop(index=8).groupby("shop")["sales"].mean())  # C は 57.3 に下がる',
        'bins = pd.cut(df["sales"], bins=range(20, 161, 20), right=False)',
        'print(bins.value_counts().sort_index())'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-engineering': {
    quiz: [
      { q: '<code>city</code> を 0、1、2 に対応付けずに one-hot エンコーディングするのはなぜですか？', o: [
        'One-hot のほうがメモリが少ないから', '0、1、2 という数値は、存在しない順序（Lima &lt; Oslo &lt; Rome）を作り出してしまうから',
        'モデルは整数を読めないから', '表が短くなるから'], a: 1,
        why: '都市ごとに 2 値の列を 1 つ用意すれば、どの都市も対等に扱われ、各行にはちょうど 1 つの 1 が入ります。' },
      { q: '収入は 40、52、60、68、80 です（平均 60、母標準偏差 13.62）。40 をスケーリングした値はいくつですか？', o: ['−20', '−1.47', '0.67', '−0.33'], a: 1,
        why: 'z = (x − mean) / std = (40 − 60) / 13.62 = −1.47。' },
      { q: '<code>pd.cut(age, bins=[0, 30, 50, 120], labels=False)</code> では、年齢 30 はどのビンに入りますか？', o: ['0', '1', '2', 'NaN'], a: 0,
        why: 'ビンはデフォルトで右端を含みます：(0, 30] は 30 を含み、それはビン 0 です。' },
      { q: '日付の文字列から曜日と月を取り出すのはなぜですか？', o: [
        'pandas には日付を保存できないから', 'モデルは生のテキストを使えないが、週や年のパターンはそれらの部分に宿っているから',
        'データセットを小さくするため', 'StandardScaler がそれを必要とするから'], a: 1,
        why: '文字列「2024-03-09」はモデルにとって何の意味もありませんが、「土曜日」や「3 月」は本物のシグナルを運べます。' }
    ],
    tryit: {
      task: 'この生のフレームを数値の特徴量に変えてください：<code>city</code> を one-hot、<code>income</code> を z スコア化、<code>date</code> から曜日と月を取り出し、<code>age</code> を (0,30]、(30,50]、(50,120] にビン分割します。<code>X.shape</code> を表示します。',
      hint: '<code>pd.get_dummies(..., dtype=int)</code>、<code>StandardScaler</code>（または <code>(x - x.mean()) / x.std(ddof=0)</code>）、<code>.dt.dayofweek</code>、<code>.dt.month</code>、<code>pd.cut(..., labels=False)</code> を使います。',
      solution: [
        'import pandas as pd',
        'df = pd.DataFrame({',
        '    "city": ["Oslo", "Lima", "Rome", "Oslo", "Lima"],',
        '    "income": [40, 52, 60, 68, 80],',
        '    "date": ["2024-03-04", "2024-03-09", "2024-04-17", "2024-05-25", "2024-06-02"],',
        '    "age": [23, 35, 52, 30, 61]})',
        'X = pd.get_dummies(df["city"], prefix="city", dtype=int)',
        'inc = df["income"]',
        'X["income_z"] = (inc - inc.mean()) / inc.std(ddof=0)',
        'd = pd.to_datetime(df["date"])',
        'X["dow"], X["month"] = d.dt.dayofweek, d.dt.month',
        'X["age_bin"] = pd.cut(df["age"], bins=[0, 30, 50, 120], labels=False)',
        'print(X.shape)   # (5, 7)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cross-validation': {
    quiz: [
      { q: '深い木が学習行では 1.00、テスト行では 0.75 のスコアになりました。何が起きていますか？', o: [
        'テストセットが壊れている', '木が学習行を丸暗記している、つまり過学習している',
        'モデルが学習不足になっている', '正解率という言葉が間違っている'], a: 1,
        why: '学習スコアが完璧でテストスコアがはるかに低いのは、過学習の典型的な兆候です。学習スコアは正直な成績ではありません。' },
      { q: '学習行が 80 で <code>cv=5</code> のとき、各分割で検証に使うのは何行ですか？', o: ['5', '16', '20', '64'], a: 1,
        why: '80 / 5 = 16。各分割は残りの 64 行で学習し、取り分けた 16 行でスコアを出します。どの行もちょうど 1 回ずつ検証に使われます。' },
      { q: 'CV を 1 つのテストスコアではなく平均 ± 標準偏差（0.85 ± 0.064）で報告するのはなぜですか？', o: [
        '常に高い数値になるから', '5 つのスコアで、典型的な結果と分割への依存度の両方がわかるから',
        'scikit-learn が標準偏差を必須にしているから', '過学習がなくなるから'], a: 1,
        why: '1 回の分割は運が良いことも悪いこともあります。ばらつきを見れば、平均をどこまで信頼できるかがわかります。' },
      { q: '9 次多項式は学習誤差 ≈ 0 ですが、検証誤差は 3 次より高くなりました。どの次数を選ぶべきですか？', o: ['1', '3', '9', '学習誤差が最も小さいもの'], a: 1,
        why: '<b>検証</b>誤差が最も小さくなる複雑さを選びます。9 次はすべての学習点を通り抜け、その間で大きく振れます。' }
    ],
    tryit: {
      task: '任意の分類データセット（たとえば <code>load_breast_cancer</code>）で、<code>max_depth=3</code> の <code>DecisionTreeClassifier()</code> と制限なしのものを比べてください：それぞれの学習正解率、テスト正解率、5 分割 CV の平均 ± 標準偏差を表示します。',
      hint: '<code>train_test_split(..., test_size=0.2, random_state=0)</code> で 1 回分割し、学習部分だけで <code>cross_val_score</code> を実行します。',
      solution: [
        'from sklearn.datasets import load_breast_cancer',
        'from sklearn.model_selection import train_test_split, cross_val_score',
        'from sklearn.tree import DecisionTreeClassifier',
        '',
        'X, y = load_breast_cancer(return_X_y=True)',
        'X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0)',
        'for depth in (3, None):',
        '    tree = DecisionTreeClassifier(max_depth=depth, random_state=0)',
        '    s = cross_val_score(tree, X_tr, y_tr, cv=5)',
        '    tree.fit(X_tr, y_tr)',
        '    print(depth, tree.score(X_tr, y_tr), tree.score(X_te, y_te),',
        '          round(s.mean(), 3), round(s.std(), 3))',
        '# 制限なしの木は学習では 1.0 だが、テストではそうならない'
      ].join('\n'),
      lang: 'python'
    }
  },

  'model-evaluation': {
    quiz: [
      { q: 'しきい値 0.5 での件数は TP 6、FP 3、FN 2、TN 9 です。適合率はいくつですか？', o: ['6 / 8 = 0.75', '6 / 9 = 0.67', '15 / 20 = 0.75', '9 / 12 = 0.75'], a: 1,
        why: '適合率 = TP / (TP + FP) = 6 / 9 = 0.67：陽性と予測した行のうち、本当に陽性だったのはいくつか。' },
      { q: '陰性 990 件と陽性 10 件のデータで、モデルが常に 0 を予測します。正解率は 0.99 です。再現率はいくつですか？', o: ['0.99', '0.50', '0.00', '1.00'], a: 2,
        why: '10 件の陽性を 1 つも見つけていません：再現率 = 0 / 10。不均衡データでは、高い正解率が役に立たないモデルを隠してしまいます。' },
      { q: 'しきい値を 0.5 から 0.3 に下げると、通常は…', o: [
        '適合率が上がり、再現率が下がる', '再現率が上がり、適合率が下がる', '何も変わらない', 'AUC が上がる'], a: 1,
        why: '陽性と判定される行が増えるので、本物の陽性をより多く捕捉します（再現率 1.00）が、誤報も増えます（適合率 0.53）。' },
      { q: 'AUC = 0.85 の意味は…', o: [
        '予測の 85% が正しい', 'ランダムな陽性がランダムな陰性より高いスコアになる確率が 85%',
        '最良のしきい値が 0.85', '再現率が 0.85'], a: 1,
        why: 'AUC はすべてのしきい値にわたる順位付けを測ります：陽性/陰性の 96 組のうち 82 組が正しい順序になっています。' }
    ],
    tryit: {
      task: 'scikit-learn を使わずに、しきい値 <code>t</code> での TP、FP、FN、TN、正解率、適合率、再現率、F1 を返す <code>metrics(y_true, proba, t)</code> を書いてください。小さなリストで t = 0.3、0.5、0.7 を試し、適合率と再現率が入れ替わる様子を観察します。',
      hint: '<code>p &gt;= t</code> のとき、その行は陽性と予測されます。TP + FP や TP + FN が 0 のときの割り算に注意しましょう。',
      solution: [
        'def metrics(y_true, proba, t=0.5):',
        '    pred = [int(p >= t) for p in proba]',
        '    tp = sum(1 for y, p in zip(y_true, pred) if y == 1 and p == 1)',
        '    fp = sum(1 for y, p in zip(y_true, pred) if y == 0 and p == 1)',
        '    fn = sum(1 for y, p in zip(y_true, pred) if y == 1 and p == 0)',
        '    tn = len(y_true) - tp - fp - fn',
        '    prec = tp / (tp + fp) if tp + fp else 0.0',
        '    rec = tp / (tp + fn) if tp + fn else 0.0',
        '    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0',
        '    return tp, fp, fn, tn, (tp + tn) / len(y_true), prec, rec, f1',
        '',
        'y = [1, 1, 1, 0, 0, 0, 1, 0]',
        'p = [0.9, 0.6, 0.35, 0.55, 0.2, 0.4, 0.75, 0.1]',
        'for t in (0.3, 0.5, 0.7):',
        '    print(t, metrics(y, p, t))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
