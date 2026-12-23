/* Statistics track — cheat sheet + mini project for all four levels (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'データを記述する',
      rows: [
        ['平均', '<code>x̄ = Σx / n</code>：釣り合いの点。外れ値に引っ張られる'],
        ['中央値', '並べ替えたデータの真ん中。外れ値に強い。収入やレイテンシのような歪んだデータではこちらを使う'],
        ['分散 / 標準偏差', '<code>s² = Σ(x − x̄)² / (n − 1)</code>。<code>np.std</code> の既定は ddof=0、pandas は ddof=1'],
        ['IQR', '<code>Q3 − Q1</code>。外れ値の目安は四分位点から 1.5·IQR 外側'],
        ['SD と SE', 'SD = データのばらつき。SE = <code>s / √n</code> = 平均の不確実性']
      ]
    },
    {
      h: '確率と標本抽出',
      rows: [
        ['正規分布 68–95–99.7', '平均から 1、2、3 SD 以内に入る値の割合'],
        ['z-score', '<code>z = (x − μ) / σ</code>：平均から SD いくつ分離れているか'],
        ['中心極限定理', 'n 個の平均は、母集団の形にかかわらず、SD <code>σ / √n</code> のほぼ正規分布になる'],
        ['ベイズ', '<code>P(A|B) = P(B|A) · P(A) / P(B)</code>。まれな状態では陽性の大半が偽陽性になりうる'],
        ['基準率', '証拠を見る前に、まずその事象がどのくらい一般的かから考える']
      ]
    },
    {
      h: 'テスト',
      rows: [
        ['H0 / H1', '効果なし（H0）を仮定し、それが正しければデータがどれほど意外かを問う'],
        ['p-value', 'P(これほど極端なデータ | H0)。H0 が正しい確率ではない'],
        ['2 標本 t 検定', '<code>stats.ttest_ind(a, b)</code>。事前に決めた α に対して p &lt; α なら H0 を棄却'],
        ['カイ二乗検定', '<code>χ² = Σ (O − E)² / E</code>、<code>E = row × col / n</code>、自由度 df = (r − 1)(c − 1)'],
        ['一元配置分散分析', '<code>F = MS_between / MS_within</code>。その後、ペアごとに Tukey HSD'],
        ['検出力', '<code>1 − β</code>、目標は 80%。1 群あたりの n ≈ <code>2 (z₁₋α/₂ + z₁₋β)² / d²</code>。効果が半分ならユーザーは 4 倍必要'],
        ['多重検定', 'P(偽の勝ち ≥ 1) = <code>1 − (1 − α)<sup>m</sup></code>。Holm か Bonferroni（α / m）で補正']
      ]
    },
    {
      h: '推定と区間',
      rows: [
        ['平均の 95% 信頼区間', '<code>x̄ ± t*·s/√n</code>、t* は自由度 n − 1（n = 10 なら 2.262）'],
        ['信頼区間の読み方', 'この方法で作った区間の 95% が μ を含む。「この区間に μ がある確率が 95%」ではない'],
        ['幅', '<code>1/√n</code> に比例して狭まる：データが 4 倍で幅は半分'],
        ['ブートストラップ', '復元抽出で再標本化し、再計算して、ばらつきを読む：SE = 再標本化した統計量の SD、信頼区間 = 2.5～97.5 パーセンタイル'],
        ['最尤推定（MLE）', 'データが最も起こりやすくなるパラメータを選ぶ。コインなら <code>p̂ = k / n</code>'],
        ['Loss = −log L', '交差エントロピー（またはガウスノイズでの MSE）の最小化は最尤推定と同じ']
      ]
    },
    {
      h: '関係とモデル',
      rows: [
        ['ピアソンの r', '直線的な傾向の強さ、−1 ～ +1。<code>np.corrcoef(x, y)[0, 1]</code>'],
        ['交絡因子', '両方に影響する第 3 の変数。因果を主張する前に調整する'],
        ['最小二乗法', '<code>b = Sxy / Sxx</code>, <code>a = ȳ − b·x̄</code>'],
        ['R²', '<code>1 − SS_res / SS_tot</code>：説明できた変動の割合'],
        ['傾きの検定', '自由度 n − 2 で <code>t = b / SE(b)</code>。95% 信頼区間は <code>b ± t*·SE</code>']
      ]
    },
    {
      h: '実務での統計',
      rows: [
        ['主要指標', '実験の前に判断用の指標を 1 つ選ぶ。他の「勝ち」は次のテストのアイデアとして扱う'],
        ['ガードレール', '悪化してはならない指標：信頼区間の最悪側の端が合意した許容幅の内側にあること'],
        ['アンケートの重み', '<code>w = population share / reply share</code>。Kish の <code>n_eff = (Σw)² / Σw²</code>。誤差範囲には n_eff を使う'],
        ['予測区間', '新しい 1 つの値：<code>x̄ ± t·s·√(1 + 1/n)</code>。平均の信頼区間より広い'],
        ['L 期間の合計', '平均 × L、SD × √L（各期間が独立な場合）'],
        ['新聞売り子問題', '<code>c_under / (c_under + c_over)</code> に当たる需要の分位点まで在庫を持つ'],
        ['誠実なグラフ', '棒は 0 から始める。相対的な変化には基準率を添える'],
        ['シンプソンのパラドックス', 'グループ内の傾向は合算すると逆転しうる。グループ内か共通の構成で比べる']
      ]
    }
  ],
  project: {
    title: '価格実験を最初から最後まで分析する',
    intro: 'コース全体の内容を 1 つのデータセットで実践します。架空のショップが新しい価格ページを 2 つのグループでテストし、購入した訪問者全員の注文金額と使用デバイスを記録しました。データを記述し、差を検定し、公式とブートストラップの両方で区間を付け、検出力を確認し、隠れた構成の違いを調べてから、1 段落の判断を書きます。スターターコードは固定シードでデータを作るので、numpy、pandas、scipy だけで実行できます。後で自分の CSV に差し替えてください。',
    steps: [
      '<b>記述する。</b>各グループについて <code>value</code> の n、平均、中央値、SD、IQR を出力します。データは歪んでいますか？ 中心としてどれを報告しますか？',
      '<b>可視化する。</b>各グループのヒストグラムを描きます（描画ライブラリは自由）。何かを検定する前に分布の形を確認しましょう。',
      '<b>検定する。</b>注文金額に 2 標本 t 検定（Welch：<code>equal_var=False</code>）を行います。H0、H1、α = 0.05、判断をそれぞれ 1 文で述べてください。',
      '<b>区間。</b>公式 <code>diff ± 1.96 · √(s₁²/n₁ + s₂²/n₂)</code> で平均の差の 95% 信頼区間を計算します。',
      '<b>ブートストラップ。</b>各グループを復元抽出で 5,000 回再標本化し、平均の差の 2.5 パーセンタイルと 97.5 パーセンタイルを求めます。<b>中央値</b>の差でも同じことをします。手順 4 と比べてください。',
      '<b>検出力。</b>手順 1 の SD を使い、α = 0.05 で差 2 を 80% の検出力で検出するには 1 群あたり何人の購入者が必要ですか？ このテストの規模は十分でしたか？',
      '<b>構成を確認する。</b>結果を <code>device</code> で分割します。新しいページはモバイルでもデスクトップでも勝っていますか？ 2 つのグループのデバイス構成は同じですか？ 違うなら共通の構成で比べます。',
      '<b>多数の指標。</b>50 を超える注文の割合とモバイル購入者の割合も検定します（カイ二乗検定または 2 群の比率の z 検定）。3 つの p 値に Holm を適用し、どの結果が残るかを述べてください。',
      '<b>判断する。</b>短い段落を書きます：区間付きの効果、主なリスク、新しいページをリリースするかどうか。'
    ],
    starter: [
      'import numpy as np',
      'import pandas as pd',
      'from scipy import stats',
      '',
      'rng = np.random.default_rng(7)',
      '',
      'def make(group, n, mob, mu_m, mu_d):',
      '    dev = rng.choice(["mobile", "desktop"],',
      '                     n, p=[mob, 1 - mob])',
      '    mu = np.where(dev == "mobile",',
      '                  mu_m, mu_d)',
      '    val = rng.lognormal(np.log(mu), 0.5)',
      '    return pd.DataFrame({',
      '        "group": group, "device": dev,',
      '        "value": val.round(2)})',
      '',
      'df = pd.concat([',
      '    make("old", 600, 0.3, 30, 48),',
      '    make("new", 600, 0.6, 32, 50)])',
      '',
      'g = df.groupby("group").value',
      'print(g.describe())',
      '',
      'old = df[df.group == "old"].value',
      'new = df[df.group == "new"].value',
      '',
      '# TODO 3: Welch の t 検定',
      '# TODO 4: 公式による差の信頼区間',
      '',
      'def boot_diff(a, b, stat, B=5000):',
      '    a, b = np.asarray(a), np.asarray(b)',
      '    na, nb = len(a), len(b)',
      '    ia = rng.integers(0, na, (B, na))',
      '    ib = rng.integers(0, nb, (B, nb))',
      '    d = (stat(b[ib], axis=1)',
      '         - stat(a[ia], axis=1))',
      '    return np.percentile(d, [2.5, 97.5])',
      '',
      '# TODO 5: boot_diff(old, new, np.mean)',
      '#         boot_diff(old, new, np.median)',
      '# TODO 6: 差 2 に必要な 1 群あたりの n',
      '# TODO 7: df.pivot_table(index="group",',
      '#     columns="device", values="value")'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>のぞき見：</b>1,000 回の A/A テスト（両群とも同じ分布から）をシミュレーションし、購入者 50 人ごとに t 検定の p 値を確認します。少なくとも 1 回の確認で 0.05 を下回る頻度は？ 5% と比べてください。',
      '<b>対数スケール：</b>注文金額は歪んでいます。<code>np.log(value)</code> の差を検定し、その結果が典型的な注文金額の比について何を意味するか説明してください。',
      '<b>回帰による調整：</b>最小二乗法で <code>value ~ group + device</code> を当てはめ、群の効果を未加工の差と比べます。',
      '<b>ベイズ的な見方：</b>差に正規事前分布を置き、データで更新します。新しいページの方が良い確率を報告してください。'
    ]
  }
};
