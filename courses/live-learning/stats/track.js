/* Statistics track — cheat sheet + mini project for all four levels (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Describing data',
      rows: [
        ['Mean', '<code>x̄ = Σx / n</code>: the balance point; pulled by outliers'],
        ['Median', 'Middle of the sorted data; robust to outliers. Prefer it for skewed data such as incomes or latency'],
        ['Variance / SD', '<code>s² = Σ(x − x̄)² / (n − 1)</code>; <code>np.std</code> uses ddof=0 by default, pandas uses ddof=1'],
        ['IQR', '<code>Q3 − Q1</code>; usual outlier fence is 1.5·IQR beyond the quartiles'],
        ['SD vs SE', 'SD = spread of the data; SE = <code>s / √n</code> = uncertainty of the mean']
      ]
    },
    {
      h: 'Probability & sampling',
      rows: [
        ['Normal 68–95–99.7', 'Share of values within 1, 2 and 3 SD of the mean'],
        ['z-score', '<code>z = (x − μ) / σ</code>: how many SDs from the mean'],
        ['Central limit theorem', 'Means of n draws are roughly normal with SD <code>σ / √n</code>, whatever the population shape'],
        ['Bayes', '<code>P(A|B) = P(B|A) · P(A) / P(B)</code>; with a rare condition most positives can be false'],
        ['Base rate', 'Always start from how common the thing is before the evidence']
      ]
    },
    {
      h: 'Testing',
      rows: [
        ['H0 / H1', 'Assume no effect (H0); ask how surprising the data would be if it were true'],
        ['p-value', 'P(data this extreme | H0). Not the chance that H0 is true'],
        ['Two-sample t-test', '<code>stats.ttest_ind(a, b)</code>; reject H0 when p &lt; α chosen in advance'],
        ['Chi-square', '<code>χ² = Σ (O − E)² / E</code>, <code>E = row × col / n</code>, df = (r − 1)(c − 1)'],
        ['One-way ANOVA', '<code>F = MS_between / MS_within</code>; then Tukey HSD for pairs'],
        ['Power', '<code>1 − β</code>, aim for 80%; n per group ≈ <code>2 (z₁₋α/₂ + z₁₋β)² / d²</code>, so half the effect needs 4× the users'],
        ['Many tests', 'P(≥ 1 false win) = <code>1 − (1 − α)<sup>m</sup></code>; correct with Holm or Bonferroni (α / m)']
      ]
    },
    {
      h: 'Estimation & intervals',
      rows: [
        ['95% CI for a mean', '<code>x̄ ± t*·s/√n</code>, t* with n − 1 df (2.262 for n = 10)'],
        ['Reading a CI', '95% of intervals built this way contain μ; not “95% chance μ is in this one”'],
        ['Width', 'Shrinks like <code>1/√n</code>: 4× the data halves it'],
        ['Bootstrap', 'Resample with replacement, recompute, read the spread: SE = SD of the resampled statistic, CI = 2.5th–97.5th percentiles'],
        ['MLE', 'Choose the parameter that makes the data most likely; coin: <code>p̂ = k / n</code>'],
        ['Loss = −log L', 'Minimising cross-entropy (or MSE with Gaussian noise) is maximum likelihood']
      ]
    },
    {
      h: 'Relationships & models',
      rows: [
        ['Pearson r', 'Strength of a straight-line trend, −1 to +1; <code>np.corrcoef(x, y)[0, 1]</code>'],
        ['Confounder', 'A third variable that drives both; adjust for it before claiming cause'],
        ['Least squares', '<code>b = Sxy / Sxx</code>, <code>a = ȳ − b·x̄</code>'],
        ['R²', '<code>1 − SS_res / SS_tot</code>: share of variation explained'],
        ['Slope test', '<code>t = b / SE(b)</code> on n − 2 df; 95% CI <code>b ± t*·SE</code>']
      ]
    },
    {
      h: 'Statistics at work',
      rows: [
        ['Primary metric', 'Pick one decision metric before an experiment; treat other “wins” as ideas for the next test'],
        ['Guardrail', 'A metric that must not get worse: the CI’s worst end must stay inside the agreed margin'],
        ['Survey weights', '<code>w = population share / reply share</code>; Kish <code>n_eff = (Σw)² / Σw²</code>; margin uses n_eff'],
        ['Prediction interval', 'One new value: <code>x̄ ± t·s·√(1 + 1/n)</code>. Wider than the CI for the mean'],
        ['Totals over L periods', 'Mean × L, SD × √L (independent periods)'],
        ['Newsvendor', 'Stock to the demand quantile at <code>c_under / (c_under + c_over)</code>'],
        ['Honest charts', 'Bars start at 0; give base rates with relative changes'],
        ['Simpson’s paradox', 'Group trends can reverse when pooled; compare within groups or on a common mix']
      ]
    }
  ],
  project: {
    title: 'Analyse a pricing experiment from start to finish',
    intro: 'Put the whole track into practice on one dataset. A fictional shop tested a new price page on two groups and recorded the order value of every visitor who bought, together with the device they used. You will describe the data, test the difference, put an interval around it with a formula and with the bootstrap, check the power, and look for a hidden mix before you write a one-paragraph decision. The starter code makes the data with a fixed seed, so you can run it with only numpy, pandas and scipy; swap in your own CSV later.',
    steps: [
      '<b>Describe.</b> For each group print n, mean, median, SD and IQR of <code>value</code>. Is the data skewed? Which centre would you report?',
      '<b>Plot.</b> Draw a histogram of each group (any plotting library). Note the shape before you test anything.',
      '<b>Test.</b> Run a two-sample t-test (Welch: <code>equal_var=False</code>) on the order values. State H0, H1, α = 0.05 and the decision in one sentence each.',
      '<b>Interval.</b> Compute a 95% CI for the difference in means with the formula <code>diff ± 1.96 · √(s₁²/n₁ + s₂²/n₂)</code>.',
      '<b>Bootstrap.</b> Resample each group with replacement 5,000 times and take the 2.5th and 97.5th percentiles of the difference in means. Do the same for the difference in <b>medians</b>. Compare with step 4.',
      '<b>Power.</b> Using the SD from step 1, how many buyers per group would you need for 80% power to detect a difference of 2 at α = 0.05? Was this test big enough?',
      '<b>Check the mix.</b> Split the results by <code>device</code>. Does the new page win on both mobile and desktop? Are the device mixes of the two groups the same? If not, compare on a common mix.',
      '<b>Many metrics.</b> Also test the share of orders above 50 and the share of mobile buyers (chi-square or a two-proportion z-test). Apply Holm to the three p-values and say which results survive.',
      '<b>Decide.</b> Write a short paragraph: the effect with its interval, the main risk, and whether you would ship the new page.'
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
      '# TODO 3: Welch t-test',
      '# TODO 4: formula CI for the difference',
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
      '# TODO 6: n per group for a difference of 2',
      '# TODO 7: df.pivot_table(index="group",',
      '#     columns="device", values="value")'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Peeking:</b> simulate 1,000 A/A tests (both groups from the same distribution) and check the t-test p-value after every 50 buyers. How often does at least one check fall below 0.05? Compare with 5%.',
      '<b>Log scale:</b> order values are skewed. Test the difference of <code>np.log(value)</code> and explain what the result means for the ratio of typical order values.',
      '<b>Regression adjustment:</b> fit <code>value ~ group + device</code> with least squares and compare the group effect with the raw difference.',
      '<b>Bayesian view:</b> put a normal prior on the difference and update it with the data; report the probability that the new page is better.'
    ]
  }
};
