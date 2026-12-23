/* Data Science track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: '準備：クリーニングと pandas',
      rows: [
        ['欠損値', '<code>df.isna().sum()</code> で数える。外れ値を除いた後に <code>fillna(df[c].median())</code>'],
        ['重複', '<code>df.drop_duplicates()</code> は最初のコピーを残す。前後の行数を数える'],
        ['表記ゆれのあるテキスト', '<code>.str.lower()</code>、<code>.replace()</code> で別名を対応付け、その後 <code>.str.title()</code>'],
        ['ありえない値', '<code>df[df[c].between(lo, hi)]</code>。意図して決め、コードに書く'],
        ['選択と絞り込み', '<code>df["col"]</code> は Series。<code>df[df["units"] &gt; 3]</code> はブールマスクで絞り込む'],
        ['集約と結合', '<code>groupby(k).agg(total=("rev", "sum"))</code>。<code>merge(other, on=k)</code> で列を追加']
      ]
    },
    {
      h: '探索：1 つの問いに 1 つのグラフ',
      rows: [
        ['要約', '<code>describe()</code>：件数、平均、標準偏差、最小、四分位数、最大'],
        ['分布', 'ヒストグラム：形、歪み、外れ値'],
        ['カテゴリ', 'グループ別の平均や件数の棒グラフ'],
        ['関係', '2 つの数値列の散布図'],
        ['トレンド', '時間に沿った折れ線グラフ（時間順で）']
      ]
    },
    {
      h: '特徴量と検証',
      rows: [
        ['One-hot', '<code>pd.get_dummies(df["city"], prefix="city")</code> でカテゴリを 0/1 の列に変える'],
        ['スケーリング', '<code>StandardScaler</code>：z = (x − mean) / std。学習データだけで fit する'],
        ['日付とビン', '<code>.dt.dayofweek</code>、<code>.dt.month</code>。範囲には <code>pd.cut(age, bins)</code>'],
        ['ホールドアウト', '<code>train_test_split(X, y, test_size=0.2, stratify=y)</code>。テストセットに触れるのは 1 回だけ'],
        ['交差検証', '<code>cross_val_score(model, X, y, cv=5)</code>：平均 ± 標準偏差を報告する'],
        ['過学習/学習不足', '学習スコア ≫ 検証スコア = 過学習。両方とも低い = 学習不足']
      ]
    },
    {
      h: '評価',
      rows: [
        ['混同行列', '選んだしきい値での [[TN, FP], [FN, TP]]'],
        ['適合率（Precision）', 'TP / (TP + FP)：アラームのうち、本物はいくつか'],
        ['再現率（Recall）', 'TP / (TP + FN)：本物のケースのうち、捕捉できたのはいくつか'],
        ['F1', '適合率と再現率の調和平均'],
        ['しきい値', '下げると多く捕捉できる（再現率 ↑、適合率 ↓）。各ミスのコストで選ぶ'],
        ['ROC-AUC', 'ランダムな陽性がランダムな陰性より高いスコアになる確率。0.5 = スキルなし']
      ]
    },
    {
      h: '中級：実験、時系列、セグメント、パイプライン',
      rows: [
        ['A/B テスト', '2 つのコンバージョン率を z 検定で比べ、p 値と差の信頼区間を報告する'],
        ['有意性', 'p &lt; 0.05 は差が偶然だけによるとは考えにくいことを意味する。差の大きさや有用性については何も語らない'],
        ['時系列', 'トレンドと季節性を探す。移動平均はノイズを均し、ラグ特徴量は過去を使う'],
        ['時間による分割', '過去で学習し、未来でテストする。順序のあるデータは決してシャッフルしない'],
        ['k-means', '点を最も近い中心に割り当て、中心を平均に動かし、繰り返す。先に特徴量をスケーリングする'],
        ['パイプライン', '<code>Pipeline</code> / <code>ColumnTransformer</code> で前処理とモデルをつなぎ、すべてのステップが学習データだけから学習するようにする']
      ]
    },
    {
      h: '上級：チューニング、不均衡、説明可能性',
      rows: [
        ['グリッドとランダム', '同じ予算なら、ランダムのほうが各つまみでより多くの異なる値を試す。学習率は対数スケールでサンプリングする'],
        ['ベイズ最適化（TPE）', '過去の試行からスコア曲面をモデル化し、改善しそうな場所をサンプリングする'],
        ['正解率の罠', '95 / 5 のデータ：「常に 0」は正解率 0.95、再現率 0'],
        ['不均衡への対処', '<code>class_weight="balanced"</code>（w = n / (2 · n_class)）、アンダーサンプリング、または学習用分割だけに SMOTE'],
        ['PR-AUC', '平均適合率。スキルなしのベースライン = 陽性の割合'],
        ['SHAP', 'ベース値 + 符号付き SHAP 値 = この予測。平均 |SHAP| = グローバルな重要度']
      ]
    },
    {
      h: '実務編：仕事での分析',
      rows: [
        ['コホート', '登録月でグループ化。行 = コホート、列 = 登録からの月数。列どうしを比べる'],
        ['コホートとカレンダー', '新しい行が悪い = 加わった人が変わった。対角線が悪い = 全員に影響する出来事'],
        ['レートとミックス', 'レート = Σ 旧構成比 × Δ率。ミックス = Σ Δ構成比 × 新しい率。合計すると KPI の変化になる'],
        ['KPI の急変', 'まずデータのバグを疑う：行数、キーの一意性、タイムゾーン、最近の結合を比べる'],
        ['結合のファンアウト', '右側の重複キーが行をコピーする。<code>validate="many_to_one"</code> を使う'],
        ['1 枚のスライド', '結論から、相手の単位で、1 つのグラフ、確信度、明確な依頼、詳細は付録に']
      ]
    }
  ],
  project: {
    title: '定期購入ビジネスを最初から最後まで分析する',
    intro: 'トラック全体の内容を 1 つのデータセットで使います。スターターコードは、架空のミールキット定期購入ビジネス（登録、月次の利用、解約）を NumPy と pandas だけで生成するので、オフラインで動きます。それをクリーニングし、コホート表を作り、解約を正直にモデル化し、最後に 1 枚のスライドで提言をまとめます。',
    steps: [
      '<b>生成して確認する。</b>スターターを実行します。<code>customers</code> と <code>activity</code> に <code>info()</code>、<code>describe()</code>、<code>isna().sum()</code> を使います。',
      '<b>クリーニング。</b>生成器は、重複した顧客、欠損した年齢、ありえない年齢をいくつか加えます。それぞれの問題を意図して修正し、各ステップの後で行数を表示します。',
      '<b>探索。</b>問いごとに 1 つのグラフを描きます：月額支出の分布、チャネル別の解約率（棒グラフ）、月別の登録数（折れ線グラフ）。',
      '<b>コホート表。</b><code>pivot_table</code> を使って <code>activity</code> から継続率の三角表を作ります。継続率が悪いのはどのコホートで、どのチャネルから来ていますか？',
      '<b>KPI の動きを説明する。</b>最初の 3 か月と最後の 3 か月のコンバージョン率をチャネル別に比べ、変化をレート効果とミックス効果に分けます。',
      '<b>リークのない特徴量。</b>各月の初めの時点でわかっている特徴量だけを作ります（在籍期間、支出、それまでのチケット数）。各特徴量を、それが記録される日と一緒に列挙します。',
      '<b>解約をモデル化する。</b>スケーリング、one-hot エンコーディング、ロジスティック回帰を <code>Pipeline</code> に入れます。前半の月で学習し、最後の 3 か月でテストします。PR-AUC を解約率（スキルなしのベースライン）と並べて報告します。',
      '<b>チューニングと説明。</b><code>class_weight="balanced"</code> と、<code>C</code> に対する対数スケールの小さなランダムサーチを試します。係数の大きさで上位の特徴量を示します（木のモデルを使うなら SHAP 値で）。',
      '<b>1 枚のスライド。</b>見出しを金額や顧客数での提言として書き、グラフを 1 つ加え、確信度を伝え、明確な依頼で締めます。指標は付録に置きます。'
    ],
    starter: [
      'import numpy as np',
      'import pandas as pd',
      '',
      'rng = np.random.default_rng(0)',
      'N = 3000',
      'customers = pd.DataFrame({',
      '    "customer": np.arange(N),',
      '    "signup_month": rng.integers(1, 13, N),',
      '    "channel": rng.choice(["search", "social", "referral"], N, p=[.5, .3, .2]),',
      '    "age": rng.normal(38, 11, N).round(),',
      '    "spend": rng.gamma(4, 15, N).round(2),',
      '})',
      'customers.loc[rng.choice(N, 40), "age"] = np.nan          # 欠損',
      'customers.loc[rng.choice(N, 5), "age"] = 250              # ありえない値',
      'customers = pd.concat([customers, customers.sample(30, random_state=0)])  # 重複',
      '',
      '# 月次の解約確率はチャネルと支出で決まる',
      'base = customers["channel"].map({"search": .08, "social": .18, "referral": .05})',
      'churn_p = (base * np.where(customers["spend"] > 60, .7, 1.2)).to_numpy()',
      'rows = []',
      'for (cid, start), p in zip(customers[["customer", "signup_month"]].to_numpy(), churn_p):',
      '    for month in range(start, 13):',
      '        rows.append((cid, month))',
      '        if rng.random() < p:',
      '            break',
      'activity = pd.DataFrame(rows, columns=["customer", "month"]).drop_duplicates()',
      '',
      '# TODO 1: customers をクリーニング（重複、欠損した年齢とありえない年齢）',
      '# TODO 2: activity から継続率の三角表を作る',
      '# TODO 3: 月初にわかっている特徴量 + ラベル "churned next month"（翌月に解約）',
      '# TODO 4: Pipeline + 時間による分割（1-9 月で学習、10-12 月でテスト）、PR-AUC',
      'print(customers.shape, activity.shape)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>データチェック：</b>一意の ID、有効な年齢、行数を確かめるアサーション付きの <code>check(df)</code> 関数を書き、各ステップの後に実行します。',
      '<b>お金でターゲティング：</b>顧客を解約スコアで順位付けして十分位に分け、救えた顧客 1 人が $200 の価値なら、$15 の引き留めオファーに見合うのは何分位までかを求めます。',
      '<b>A/B テストの計画：</b>解約率の 2 ポイントの低下を検出するのに 1 グループあたり何人の顧客が必要かを見積もり、テストをシミュレーションします。',
      '<b>ダッシュボード：</b>各 KPI をチャネル別にトラフィック構成比の隣に、件数付きで表示する小さなノートブックのダッシュボードを作ります。'
    ]
  }
};
