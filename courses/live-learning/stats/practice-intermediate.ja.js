/* Statistics track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons
 * (regression inference, chi-square, power & sample size, one-way ANOVA). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'linear-regression-stats': {
    quiz: [
      {
        q: '広告費の直線は <b>R² = 0.86</b> です。これは何を意味しますか？',
        o: [
          '週ごとの予測の 86% がぴったり当たる',
          '直線の傾きが 0.86 である',
          '関係が本物である確率が 86% である',
          '直線が売上の平均まわりの変動の 86% を説明する'
        ],
        a: 3,
        why: 'R² = 1 − SS_res / SS_tot = 1 − 13.92 / 99.66。全体の 2 乗変動のうち、直線で説明できる割合です。'
      },
      {
        q: '傾きの標準誤差を <b>n − 2 = 8</b> で割るのはなぜですか？',
        o: [
          '傾きと切片の 2 つのパラメータを同じデータから推定したから',
          '広告費と売上という 2 つの変数があるから',
          '検定が両側検定だから',
          '最初の 2 週間を当てはめから除いたから'
        ],
        a: 0,
        why: '2 つの数を当てはめると自由度を 2 つ使うので、残差の分散は SS_res / (n − 2) です。t 検定も自由度 8 を使います。'
      },
      {
        q: '傾きの 95% 信頼区間は <b>[0.68, 1.35]</b> です。正しく言える結論はどれですか？',
        o: [
          '真の傾きはちょうど 1.02 である',
          '傾きは 5% 水準で 0 と有意に異なる',
          '広告費を増やすことが売上増の原因である',
          'R² は 0.95 を超えているはずである'
        ],
        a: 1,
        why: '0 が 95% CI の外にあることは、H0: 傾き = 0 に対する p &lt; 0.05 と一致します。データは観察データなので、CI だけでは因果は証明できません。'
      },
      {
        q: '傾きの標準誤差を<b>小さく</b>するのはどの変更ですか？',
        o: [
          '毎週の広告費を $5.5k 近くにそろえる',
          '最初の 5 週間だけを使う',
          'より広い広告費の範囲で週数を増やす',
          '傾きを小数点以下まで細かく報告する'
        ],
        a: 2,
        why: 'SE = √(SS_res / (n − 2) / Sxx)。点が増え、x の広がりが大きくなる（Sxx が大きくなる）と、どちらも SE は小さくなります。広告費が平均近くに集まると Sxx はとても小さくなります。'
      }
    ],
    tryit: {
      task: '<code>linregress</code> を<b>使わずに</b>レッスンの数値を再現しましょう：numpy だけで、傾き <code>Sxy / Sxx</code>、切片、残差、R²、傾きの SE、t、95% CI を計算します。<code>stats.linregress</code> と照合してください。次に広告費 $12k のときの売上を予測し、その値をあまり信用すべきでない理由を説明しましょう。',
      hint: '<code>sxx = ((x - x.mean())**2).sum()</code>、<code>sxy = ((x - x.mean()) * (y - y.mean())).sum()</code> です。臨界値は <code>stats.t.ppf(0.975, n - 2)</code> です。',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        'x = np.arange(1, 11)',
        'y = np.array([3.5, 4.2, 6.8, 5.1, 8.9,',
        '              7.2, 9.8, 12.6, 10.1, 13.0])',
        'n = len(x)',
        'dx, dy = x - x.mean(), y - y.mean()',
        'sxx = (dx**2).sum()',
        'b = (dx * dy).sum() / sxx       # 1.019',
        'a = y.mean() - b * x.mean()     # 2.513',
        'res = y - (a + b * x)',
        'ss_res = (res**2).sum()',
        'r2 = 1 - ss_res / (dy**2).sum() # 0.860',
        'se = np.sqrt(ss_res / (n-2) / sxx)',
        'tc = stats.t.ppf(0.975, n - 2)',
        'print(b / se, b - tc*se, b + tc*se)',
        'print(stats.linregress(x, y))',
        '',
        'print(a + b * 12)   # 14.75',
        '# 12 はデータの範囲（1..10）の外：',
        '# 外挿なので慎重に扱う'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chi-square': {
    quiz: [
      {
        q: '行合計は 80（午前）と 80（午後）、160 件の注文のうち 50 件が紅茶です。時間帯と飲み物が独立なら、午前の紅茶の<b>期待</b>度数はいくつですか？',
        o: ['18', '25', '32', '40'],
        a: 1,
        why: 'E = 行合計 × 列合計 / n = 80 × 50 / 160 = 25。18 は観測度数です。'
      },
      {
        q: '2 × 3 の表の<b>自由度</b>はいくつですか？',
        o: ['6', '5', '2', '1'],
        a: 2,
        why: 'df = (行数 − 1) × (列数 − 1) = 1 × 2 = 2。合計が決まると、自由に動けるセルは 2 つだけです。'
      },
      {
        q: '2 つの<b>ジュース</b>のセルが χ² に 0 しか加えないのはなぜですか？',
        o: [
          'ジュースは少なすぎて数えられないから',
          '誤って検定から外されたから',
          '合計が最も小さいセルは常に除かれるから',
          '観測度数が期待度数とちょうど等しいから（20 対 20）'
        ],
        a: 3,
        why: '(O − E)² / E = (20 − 20)² / 20 = 0。ジュースはどちらの時間帯にも同じだけ買われていて、独立性の予測どおりです。'
      },
      {
        q: 'カイ二乗独立性検定は、データに何を必要としますか？',
        o: [
          '生の度数、各観測がちょうど 1 つのセルに入ること、期待度数がおよそ 5 以上であること',
          '各行の割合',
          '正規分布に従う測定値',
          '等しい行合計'
        ],
        a: 0,
        why: 'χ² は度数を比べます。割合では標本サイズが失われ、期待度数が小さいとカイ二乗分布による近似が悪くなります。'
      }
    ],
    tryit: {
      task: 'オンラインショップが、<b>デバイス</b>と<b>プランの購入</b>に関係があるかを調べます。モバイル：購入 30、非購入 70。デスクトップ：購入 45、非購入 55。期待度数と χ² を手で計算し、<code>stats.chi2_contingency(obs, correction=False)</code> およびデフォルトの呼び出し（Yates の補正あり）と比べましょう。',
      hint: '期待度数の表には <code>np.outer(row, col) / n</code>、p 値には <code>stats.chi2.sf(chi2, df)</code> を使います。2 × 2 の表の df は 1 です。',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        '# 行：mobile、desktop',
        '# 列：bought、did not',
        'obs = np.array([[30, 70],',
        '                [45, 55]])',
        'row = obs.sum(axis=1)',
        'col = obs.sum(axis=0)',
        'exp = np.outer(row, col) / obs.sum()',
        'print(exp)   # [[37.5 62.5] [37.5 62.5]]',
        'chi2 = ((obs - exp)**2 / exp).sum()',
        'p = stats.chi2.sf(chi2, df=1)',
        'print(chi2, p)          # 4.8, 0.028',
        '',
        'r = stats.chi2_contingency(',
        '    obs, correction=False)',
        'print(r.statistic, r.pvalue)  # 同じ',
        'r = stats.chi2_contingency(obs)',
        'print(r.statistic, r.pvalue)  # 4.18, 0.041'
      ].join('\n'),
      lang: 'python'
    }
  },

  'power-sample-size': {
    quiz: [
      {
        q: '検定の<b>検出力</b>とは何ですか？',
        o: [
          '計画した大きさの本当の効果を検出できる確率（1 − β）',
          'H0 が真である確率',
          '誤警報率 α',
          '効果の大きさを σ で割った値'
        ],
        a: 0,
        why: '検出力は緑の面積、つまり H1 の曲線のうち臨界値を超える割合です。通常の目標は 80% です。'
      },
      {
        q: '1 群 20 人では検出力は 35% でした。検定結果は「有意でない」です。正しい読み方はどれですか？',
        o: [
          '変更には効果がない',
          '変更で状況が悪化する',
          'α の設定が低すぎた',
          '+5 の効果を見つけられる見込みが低い研究だったので、結論は出せない'
        ],
        a: 3,
        why: 'β = 65%：効果が本物でも、この規模の研究の大半はそれを見逃します。ここでの「有意差なし」はほとんど何も語りません。'
      },
      {
        q: '検出したい効果が<b>半分</b>の大きさです。必要なユーザー数はおよそ何倍ですか？',
        o: [
          '2 倍',
          '半分',
          '約 4 倍',
          '同じ人数'
        ],
        a: 2,
        why: 'n ∝ 1 / d²。d = 0.5 なら 1 群 63 人、d = 0.25 なら約 252 人（d = 0.2 なら 393 人）が必要です。'
      },
      {
        q: '1 群のユーザーを 20 人から 64 人に増やすと、検出力は 35% から 81% に上がりました。グラフでは何が変わりましたか？',
        o: [
          'α が 5% から 1% に下がった',
          '両方の曲線が細くなり（SE が小さくなり）、臨界線が内側に動いて H1 のより多くが線を越えた',
          '真の効果が 5 分から 8 分に増えた',
          '個々のユーザーのばらつき σ が小さくなった'
        ],
        a: 1,
        why: 'SE = σ√(2/n) は 3.16 から 1.77 に下がりました。臨界値 1.96 · SE は 6.20 から 3.46 に動き、H1 の中心は 5 のままです。'
      }
    ],
    tryit: {
      task: '正規近似の式を使って <code>n_per_group(delta, sigma, alpha=0.05, power=0.8)</code> を書きましょう。Δ = 5、σ = 10 で 63 になることを確認します。次に<b>シミュレーション</b>します：1 群 63 人（真の差は 5）の実験を <code>stats.ttest_ind</code> で 2,000 回行い、p &lt; 0.05 となる回数を数えます。80% に近い値になるはずです。',
      hint: '<code>norm.ppf(1 - alpha / 2)</code> と <code>norm.ppf(power)</code> を使います。シミュレーションでは毎回 <code>rng.normal(0, 10, n)</code> と <code>rng.normal(5, 10, n)</code> を引きます。',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        'from scipy.stats import norm',
        '',
        'def n_per_group(delta, sigma,',
        '                alpha=0.05, power=0.8):',
        '    z_a = norm.ppf(1 - alpha / 2)',
        '    z_b = norm.ppf(power)',
        '    d = delta / sigma',
        '    n = 2 * (z_a + z_b)**2 / d**2',
        '    return int(np.ceil(n))',
        '',
        'n = n_per_group(5, 10)        # 63',
        'rng = np.random.default_rng(7)',
        'hits = 0',
        'for _ in range(2000):',
        '    old = rng.normal(0, 10, n)',
        '    new = rng.normal(5, 10, n)',
        '    p = stats.ttest_ind(new, old).pvalue',
        '    hits += p < 0.05',
        'print(n, hits / 2000)   # 約 0.80'
      ].join('\n'),
      lang: 'python'
    }
  },

  'anova': {
    quiz: [
      {
        q: '<b>1</b> に近い F 統計量は何を示しますか？',
        o: [
          '群どうしがはっきり異なる',
          'p 値がちょうど 1 である',
          '群の平均の差がノイズだけで生じる程度である',
          'F は 2 を超えるはずなので計算ミスである'
        ],
        a: 2,
        why: 'F = MS_between / MS_within。真の平均がすべて等しければ、どちらも同じノイズの分散を推定するので、F は 1 に近くなります。'
      },
      {
        q: '3 つのデザインに各 6 人。群<b>内</b>の自由度はいくつですか？',
        o: ['2', '15', '17', '18'],
        a: 1,
        why: 'df_within = N − k = 18 − 3 = 15。df_between = k − 1 = 2、df_total = N − 1 = 17 です。'
      },
      {
        q: '分散分析で p = 0.0009 となりました。次に何をすべきですか？',
        o: [
          'Tukey HSD などの事後検定で、どのペアが異なるかを調べる',
          'どのデザインも互いに異なると結論づける',
          '確認のために同じ分散分析をもう一度行う',
          '平均が最も低い群を除いて検定し直す'
        ],
        a: 0,
        why: '分散分析がわかるのは「すべての平均が等しいわけではない」ことだけです。Tukey HSD では A 対 B と C 対 B が有意で、A 対 C は有意ではありませんでした。'
      },
      {
        q: '3 回の t 検定（A–B、A–C、B–C）を別々に行えばよいのでは？',
        o: [
          't 検定では 2 つの平均を比べられないから',
          't 検定を 3 回行うと計算に時間がかかりすぎるから',
          't 検定にはサイズの異なる群が必要だから',
          '検定ごとに 5% の誤警報リスクがあり、少なくとも 1 回誤警報が出る確率が約 14% に増えるから'
        ],
        a: 3,
        why: '1 − 0.95³ ≈ 0.14。分散分析は α = 0.05 で全体についての問いを 1 回だけ立て、Tukey などの事後検定はファミリー全体の誤り率を 5% に保ちます。'
      }
    ],
    tryit: {
      task: 'レッスンの分散分析を numpy で<b>手計算</b>しましょう：群の平均、総平均、群間 SS、群内 SS、平均平方、F と p（<code>stats.f.sf</code> を使う）。<code>stats.f_oneway</code> と照合します。さらに SS_total = SS_between + SS_within という恒等式を確かめましょう。',
      hint: '群を 3 × 6 の配列に積み重ねます。<code>means[:, None]</code> を使うと、各行からその群自身の平均を引けます。',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        'g = np.array([[62, 58, 65, 60, 63, 58],',
        '              [55, 52, 58, 54, 51, 54],',
        '              [60, 56, 59, 63, 57, 59]])',
        'k, n = g.shape',
        'means = g.mean(axis=1)    # 61 54 59',
        'grand = g.mean()          # 58',
        'ssb = (n * (means - grand)**2).sum()',
        'ssw = ((g - means[:, None])**2).sum()',
        'sst = ((g - grand)**2).sum()',
        'print(ssb, ssw, sst)      # 156 100 256',
        'F = (ssb / (k-1)) / (ssw / (k*n - k))',
        'p = stats.f.sf(F, k - 1, k*n - k)',
        'print(F, p)               # 11.7 0.00087',
        'print(stats.f_oneway(*g))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
