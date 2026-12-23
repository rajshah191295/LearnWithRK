/* Statistics track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons
 * (regression inference, chi-square, power & sample size, one-way ANOVA). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'linear-regression-stats': {
    quiz: [
      {
        q: 'The ad-spend line has <b>R² = 0.86</b>. What does that mean?',
        o: [
          '86% of the weekly predictions are exactly right',
          'The slope of the line is 0.86',
          'There is an 86% chance that the relationship is real',
          'The line explains 86% of the variation in sales around their mean'
        ],
        a: 3,
        why: 'R² = 1 − SS_res / SS_tot = 1 − 13.92 / 99.66. It is the share of the total squared variation that the line accounts for.'
      },
      {
        q: 'Why does the standard error of the slope divide by <b>n − 2 = 8</b>?',
        o: [
          'Two parameters, the slope and the intercept, were estimated from the same data',
          'There are two variables, spend and sales',
          'The test is two-sided',
          'The first two weeks are left out of the fit'
        ],
        a: 0,
        why: 'Fitting two numbers uses up two degrees of freedom, so the residual variance is SS_res / (n − 2). The t-test then uses 8 df.'
      },
      {
        q: 'The 95% confidence interval for the slope is <b>[0.68, 1.35]</b>. Which conclusion is justified?',
        o: [
          'The true slope is exactly 1.02',
          'The slope is significantly different from 0 at the 5% level',
          'More ad spend causes more sales',
          'R² must be above 0.95'
        ],
        a: 1,
        why: '0 lies outside the 95% CI, which matches p &lt; 0.05 for H0: slope = 0. The data are observational, so the CI alone does not prove cause.'
      },
      {
        q: 'Which change would make the slope’s standard error <b>smaller</b>?',
        o: [
          'Running every week with spend close to $5.5k',
          'Using only the first five weeks',
          'Collecting more weeks over a wider range of spend',
          'Reporting the slope with more decimal places'
        ],
        a: 2,
        why: 'SE = √(SS_res / (n − 2) / Sxx). More points and a wider spread of x (a larger Sxx) both shrink it; spends bunched near the mean make Sxx tiny.'
      }
    ],
    tryit: {
      task: 'Rebuild the lesson’s numbers <b>without</b> <code>linregress</code>: compute the slope <code>Sxy / Sxx</code>, the intercept, the residuals, R², the slope’s SE, t and the 95% CI with numpy only. Check them against <code>stats.linregress</code>. Then predict sales at a spend of $12k and explain why you should not trust it much.',
      hint: '<code>sxx = ((x - x.mean())**2).sum()</code> and <code>sxy = ((x - x.mean()) * (y - y.mean())).sum()</code>. The critical value is <code>stats.t.ppf(0.975, n - 2)</code>.',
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
        '# 12 is outside the data (1..10):',
        '# extrapolation, so treat with care'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chi-square': {
    quiz: [
      {
        q: 'Rows total 80 (morning) and 80 (afternoon); 50 of the 160 orders are tea. What is the <b>expected</b> count for morning tea if time and drink are independent?',
        o: ['18', '25', '32', '40'],
        a: 1,
        why: 'E = row total × column total / n = 80 × 50 / 160 = 25. 18 is the observed count.'
      },
      {
        q: 'How many <b>degrees of freedom</b> does the 2 × 3 table have?',
        o: ['6', '5', '2', '1'],
        a: 2,
        why: 'df = (rows − 1) × (columns − 1) = 1 × 2 = 2. Once the totals are fixed, only two cells can vary freely.'
      },
      {
        q: 'Why do the two <b>juice</b> cells add 0 to χ²?',
        o: [
          'Juice is too rare to count',
          'They were left out of the test by mistake',
          'Cells with the smallest totals are always skipped',
          'Their observed counts equal the expected counts exactly (20 vs 20)'
        ],
        a: 3,
        why: '(O − E)² / E = (20 − 20)² / 20 = 0. Juice is bought equally at both times, just as independence predicts.'
      },
      {
        q: 'What does a chi-square test of independence need from the data?',
        o: [
          'Raw counts, each observation in exactly one cell, and expected counts of about 5 or more',
          'Percentages for each row',
          'Normally distributed measurements',
          'Equal row totals'
        ],
        a: 0,
        why: 'χ² compares counts. Percentages lose the sample size, and small expected counts make the chi-square curve a poor approximation.'
      }
    ],
    tryit: {
      task: 'An online shop checks whether <b>device</b> relates to <b>buying a plan</b>. Mobile: 30 bought, 70 did not. Desktop: 45 bought, 55 did not. Compute the expected counts and χ² by hand, then compare with <code>stats.chi2_contingency(obs, correction=False)</code> and with the default call (Yates’ correction).',
      hint: 'Use <code>np.outer(row, col) / n</code> for the expected table and <code>stats.chi2.sf(chi2, df)</code> for the p-value. A 2 × 2 table has df = 1.',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        '# rows: mobile, desktop',
        '# cols: bought, did not',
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
        'print(r.statistic, r.pvalue)  # same',
        'r = stats.chi2_contingency(obs)',
        'print(r.statistic, r.pvalue)  # 4.18, 0.041'
      ].join('\n'),
      lang: 'python'
    }
  },

  'power-sample-size': {
    quiz: [
      {
        q: 'What is the <b>power</b> of a test?',
        o: [
          'The chance of detecting a real effect of the planned size (1 − β)',
          'The chance that H0 is true',
          'The false-alarm rate α',
          'The size of the effect divided by σ'
        ],
        a: 0,
        why: 'Power is the green area: the share of the H1 curve beyond the critical value. The usual target is 80%.'
      },
      {
        q: 'With 20 users per group the power was 35%. The test comes out “not significant”. What is the right reading?',
        o: [
          'The change has no effect',
          'The change makes things worse',
          'α was set too low',
          'The study had little chance to find a +5 effect, so the result is inconclusive'
        ],
        a: 3,
        why: 'β = 65%: even if the effect is real, most studies of this size miss it. “No significant difference” here says very little.'
      },
      {
        q: 'The effect you want to detect is <b>half</b> as large. Roughly how many users do you need?',
        o: [
          'Twice as many',
          'Half as many',
          'About four times as many',
          'The same number'
        ],
        a: 2,
        why: 'n ∝ 1 / d². d = 0.5 needs 63 per group; d = 0.25 would need about 252 (and d = 0.2 needs 393).'
      },
      {
        q: 'Going from 20 to 64 users per group raised power from 35% to 81%. What changed on the chart?',
        o: [
          'α dropped from 5% to 1%',
          'Both curves got narrower (smaller SE), so the critical line moved in and more of H1 passed it',
          'The true effect grew from 5 to 8 minutes',
          'σ, the spread of individual users, fell'
        ],
        a: 1,
        why: 'SE = σ√(2/n) fell from 3.16 to 1.77. The critical value 1.96 · SE moved from 6.20 to 3.46, while H1 stayed centred on 5.'
      }
    ],
    tryit: {
      task: 'Write <code>n_per_group(delta, sigma, alpha=0.05, power=0.8)</code> using the normal formula. Check that it gives 63 for Δ = 5, σ = 10. Then <b>simulate</b>: run 2,000 experiments with 63 users per group (true difference 5) using <code>stats.ttest_ind</code> and count how often p &lt; 0.05. You should get close to 80%.',
      hint: 'Use <code>norm.ppf(1 - alpha / 2)</code> and <code>norm.ppf(power)</code>. For the simulation, draw <code>rng.normal(0, 10, n)</code> and <code>rng.normal(5, 10, n)</code> each time.',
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
        'print(n, hits / 2000)   # about 0.80'
      ].join('\n'),
      lang: 'python'
    }
  },

  'anova': {
    quiz: [
      {
        q: 'What does an F statistic close to <b>1</b> suggest?',
        o: [
          'The groups clearly differ',
          'The p-value is exactly 1',
          'The group means differ about as much as noise alone would make them',
          'A calculation error, because F must be above 2'
        ],
        a: 2,
        why: 'F = MS_between / MS_within. If all true means are equal, both estimate the same noise variance, so F is near 1.'
      },
      {
        q: 'Three designs with 6 users each. How many degrees of freedom are <b>within</b> groups?',
        o: ['2', '15', '17', '18'],
        a: 1,
        why: 'df_within = N − k = 18 − 3 = 15. df_between = k − 1 = 2, and df_total = N − 1 = 17.'
      },
      {
        q: 'ANOVA gives p = 0.0009. What should you do next?',
        o: [
          'Run a post-hoc test such as Tukey HSD to see which pairs differ',
          'Conclude that every design differs from every other',
          'Run the same ANOVA again to confirm',
          'Drop the group with the lowest mean and test again'
        ],
        a: 0,
        why: 'ANOVA only says “not all means are equal”. Tukey HSD found A vs B and C vs B significant, but not A vs C.'
      },
      {
        q: 'Why not just run three separate t-tests (A–B, A–C, B–C)?',
        o: [
          'A t-test cannot compare two means',
          'Three t-tests take too long to compute',
          'A t-test needs groups of different sizes',
          'Each test has its own 5% false-alarm risk, so the chance of at least one false alarm grows to about 14%'
        ],
        a: 3,
        why: '1 − 0.95³ ≈ 0.14. ANOVA asks one overall question at α = 0.05, and post-hoc methods like Tukey keep the family-wide error rate at 5%.'
      }
    ],
    tryit: {
      task: 'Compute the lesson’s ANOVA <b>by hand</b> with numpy: group means, grand mean, SS between, SS within, the mean squares, F and p (via <code>stats.f.sf</code>). Check against <code>stats.f_oneway</code>. Then check the identity SS_total = SS_between + SS_within.',
      hint: 'Stack the groups in a 3 × 6 array. <code>means[:, None]</code> lets you subtract each group’s own mean from its row.',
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
