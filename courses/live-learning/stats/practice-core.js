/* Statistics track — "Check yourself" quizzes and "Try it" tasks for the Foundations (core)
 * lessons. Questions are written from what each lesson's animation and code show. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'descriptive-stats': {
    quiz: [
      {
        q: 'The lesson adds an outlier, <b>17</b>, to <code>[3, 1, 4, 3, 7, 2, 5, 3]</code>. Which number stays at 3?',
        o: [
          'The mean',
          'The median',
          'The population standard deviation',
          'The sum of squared deviations'
        ],
        a: 1,
        why: 'The median only looks at the middle of the sorted values, so one extreme value barely moves it. The mean jumps from 3.5 to 5 and the SD from 1.73 to 4.55.'
      },
      {
        q: 'Why does <code>s.std()</code> in pandas give 1.85 while <code>np.std(x)</code> gives 1.73 for the same data?',
        o: [
          'pandas rounds the values before it computes',
          'numpy ignores the most common value',
          'pandas uses the median instead of the mean',
          'pandas divides by n − 1 (ddof=1); numpy divides by n (ddof=0)'
        ],
        a: 3,
        why: 'Both start from the same sum of squared deviations, 24. numpy gives √(24 / 8) = 1.73; pandas gives the sample SD √(24 / 7) = 1.85.'
      },
      {
        q: 'The lesson calls the mean the <b>balance point</b>. Why?',
        o: [
          'The deviations from it add up to zero, so the values on each side balance',
          'Exactly half of the values lie on each side of it',
          'It is the value that appears most often',
          'It is always one of the values in the data'
        ],
        a: 0,
        why: 'Negative deviations (left) and positive deviations (right) cancel exactly at the mean. “Half on each side” describes the median, and “most often” the mode.'
      },
      {
        q: 'What is the <b>mode</b> of <code>[3, 1, 4, 3, 7, 2, 5, 3]</code>?',
        o: ['3.5', '4', '3', '7'],
        a: 2,
        why: 'The mode is the most common value — the tallest stack of dots. 3 appears three times. 3.5 is the mean.'
      }
    ],
    tryit: {
      task: 'Write <code>describe(values)</code> <b>without numpy</b>. It returns the mean, the median, the population SD (÷ n) and the sample SD (÷ n − 1). Check it on <code>[3, 1, 4, 3, 7, 2, 5, 3]</code> (expect 3.5, 3, 1.73, 1.85), then add 17 and see which numbers move.',
      hint: 'Sort a copy for the median; with an even count, average the two middle values. Compute the squared deviations once and divide their sum by <code>n</code> or <code>n - 1</code>.',
      solution: [
        'def describe(values):',
        '    n = len(values)',
        '    mean = sum(values) / n',
        '    s = sorted(values)',
        '    mid = n // 2',
        '    if n % 2:',
        '        median = s[mid]',
        '    else:',
        '        median = (s[mid - 1] + s[mid]) / 2',
        '    ss = sum((v - mean)**2 for v in values)',
        '    pop_sd = (ss / n) ** 0.5',
        '    smp_sd = (ss / (n - 1)) ** 0.5',
        '    return mean, median, pop_sd, smp_sd',
        '',
        'x = [3, 1, 4, 3, 7, 2, 5, 3]',
        'print(describe(x))',
        '# (3.5, 3.0, 1.73.., 1.85..)',
        'print(describe(x + [17]))',
        '# (5.0, 3, 4.55.., 4.82..)  median holds'
      ].join('\n'),
      lang: 'python'
    }
  },

  'distributions': {
    quiz: [
      {
        q: 'Heights follow N(μ = 170, σ = 10). About what share lies between <b>150 and 190 cm</b>?',
        o: ['68.3%', '90%', '95.4%', '99.7%'],
        a: 2,
        why: '150–190 is μ ± 2σ, and about 95.4% of a normal distribution lies within 2σ. ±1σ gives 68.3% and ±3σ gives 99.7%.'
      },
      {
        q: 'What is the <b>z-score</b> of a 185 cm person in N(170, 10)?',
        o: ['1.5', '15', '0.933', '−1.5'],
        a: 0,
        why: 'z = (185 − 170) / 10 = 1.5: one and a half standard deviations above the mean. 0.933 is <code>norm.cdf(1.5)</code>, the share of people shorter.'
      },
      {
        q: 'The first 20 random heights made a lumpy histogram, but 1000 made a smooth bell. Why?',
        o: [
          'The random generator changed its seed',
          'The bins became narrower as more data came in',
          'σ grows when the sample grows',
          'Small samples are noisy; with more draws the histogram settles toward the true shape'
        ],
        a: 3,
        why: 'Every draw comes from the same N(170, 10). With few draws, chance dominates each bin; with many, the bin counts approach the true probabilities.'
      },
      {
        q: 'For the skewed income data, which statement is true?',
        o: [
          'The median is larger than the mean',
          'The mean is larger than the median, because the long right tail pulls it up',
          'The mean and median are equal, as in any distribution',
          'About 68% of incomes lie within one SD of the mean, by the normal rule'
        ],
        a: 1,
        why: 'A few very large incomes drag the mean (26,377) above the median (22,036). The 68-95-99.7 rule only holds for normal shapes.'
      }
    ],
    tryit: {
      task: 'Check the <b>68-95-99.7 rule</b> by simulation. Draw 100,000 heights from N(170, 10) with <code>default_rng(0)</code>, count the share within 1, 2 and 3 σ of the mean, and compare with <code>stats.norm.cdf</code>. Then find the share shorter than 185 cm both ways.',
      hint: 'A boolean array’s <code>.mean()</code> is the share of <code>True</code> values: <code>(np.abs(h - 170) &lt; 10).mean()</code>.',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        'rng = np.random.default_rng(0)',
        'h = rng.normal(170, 10, 100_000)',
        '',
        'for k in (1, 2, 3):',
        '    sim = (np.abs(h - 170) < k * 10).mean()',
        '    exact = (stats.norm.cdf(k)',
        '             - stats.norm.cdf(-k))',
        '    print(k, round(sim, 3), round(exact, 3))',
        '',
        'print((h < 185).mean())      # ≈ 0.933',
        'print(stats.norm.cdf(1.5))   # 0.933'
      ].join('\n'),
      lang: 'python'
    }
  },

  'central-limit': {
    quiz: [
      {
        q: 'A single fair die has a <b>flat</b> distribution. What shape do 10,000 means of 4 dice make?',
        o: [
          'Flat, like the die',
          'Skewed to the right',
          'The die’s shape, only narrower and taller at the ends',
          'A bell centred on 3.5'
        ],
        a: 3,
        why: 'High and low rolls tend to cancel inside each average, so means crowd near μ = 3.5 and form a bell — even though the die itself is flat.'
      },
      {
        q: 'One die has σ = 1.708. What is the <b>standard error</b> of the mean of 16 dice?',
        o: ['1.708', '0.427', '0.107', '0.854'],
        a: 1,
        why: 'SE = σ / √n = 1.708 / √16 = 1.708 / 4 = 0.427, close to the simulated 0.431. 0.854 is the value for n = 4.'
      },
      {
        q: 'You want the standard error of a sample mean to be <b>half</b> as large. What must you do?',
        o: [
          'Double the sample size',
          'Halve the sample size',
          'Quadruple the sample size',
          'Add two more observations'
        ],
        a: 2,
        why: 'SE shrinks like 1/√n. To halve it, √n must double, so n must become four times larger (4 → 16 in the lesson).'
      },
      {
        q: 'Which statement is <b>not</b> part of the central limit theorem?',
        o: [
          'Individual rolls become normally distributed if you roll many times',
          'Sample means are close to normal when n is large enough',
          'The sample means centre on the population mean μ',
          'The spread of the sample means is σ / √n'
        ],
        a: 0,
        why: 'The CLT is about <b>averages</b>. Single rolls stay flat no matter how many you make; only the distribution of the means becomes a bell.'
      }
    ],
    tryit: {
      task: 'Test the CLT on a <b>skewed</b> population. Use <code>rng.exponential(1.0, (10_000, n))</code> (μ = σ = 1) for n = 2, 10 and 50. For each n print the mean of the sample means, their SD next to 1/√n, and their skewness (<code>stats.skew</code>). Watch the skew shrink toward 0.',
      hint: 'Take <code>.mean(axis=1)</code> to get one mean per row. An exponential has skewness 2; the skewness of the means falls roughly like 2/√n.',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        'rng = np.random.default_rng(1)',
        'for n in (2, 10, 50):',
        '    x = rng.exponential(1.0, (10_000, n))',
        '    m = x.mean(axis=1)',
        '    print(n,',
        '          round(m.mean(), 3),',
        '          round(m.std(), 3),',
        '          round(1 / np.sqrt(n), 3),',
        '          round(stats.skew(m), 2))',
        '# the SD tracks 1/sqrt(n) and the skew',
        '# falls from about 1.3 toward 0.3'
      ].join('\n'),
      lang: 'python'
    }
  },

  'bayes': {
    quiz: [
      {
        q: 'Prevalence 1%, sensitivity 90%, false-positive rate 10%. Roughly what is P(sick | positive test)?',
        o: ['About 8%', '90%', '10%', 'About 50%'],
        a: 0,
        why: 'Of 1000 people, 9 sick people test positive and 99 healthy people do too. Only 9 of the 108 positives are sick: 9 / 108 ≈ 8.3%.'
      },
      {
        q: 'Why is P(sick | +) so low even though the test catches 90% of sick people?',
        o: [
          'The test must be faulty',
          'A sensitivity of 90% is too high to be trusted',
          'The 99 false positives from the large healthy group swamp the 9 true positives',
          'Bayes’ theorem only works with counts, not probabilities'
        ],
        a: 2,
        why: 'This is the base-rate effect: 10% of 990 healthy people is far more than 90% of 10 sick people.'
      },
      {
        q: 'In the lesson’s numbers, what is <b>P(+)</b>, the chance that a random person tests positive?',
        o: ['0.009', '0.108', '0.9', '0.099'],
        a: 1,
        why: 'P(+) = sens · prev + fpr · (1 − prev) = 0.9 · 0.01 + 0.1 · 0.99 = 0.009 + 0.099 = 0.108 — the 108 positives out of 1000.'
      },
      {
        q: 'Keep the same test, but the disease is now common: prevalence <b>10%</b>. What is P(sick | +)?',
        o: ['8.3%', '90%', '10%', '50%'],
        a: 3,
        why: 'Out of 1000: 100 sick → 90 true positives; 900 healthy → 90 false positives. 90 / 180 = 50%. The base rate changes everything.'
      }
    ],
    tryit: {
      task: 'Write <code>posterior(prev, sens, fpr)</code> that returns P(sick | +). Print it for prevalences 0.001, 0.01, 0.1 and 0.5. Then model a <b>second</b> positive test: use the first posterior as the new prior. (From 1%: 0.083 after one test, about 0.45 after two.)',
      hint: 'P(sick | +) = sens · prev / (sens · prev + fpr · (1 − prev)). For the second test, call the same function again with <code>prev</code> set to the first answer.',
      solution: [
        'def posterior(prev, sens, fpr):',
        '    tp = sens * prev',
        '    fp = fpr * (1 - prev)',
        '    return tp / (tp + fp)',
        '',
        'for prev in (0.001, 0.01, 0.1, 0.5):',
        '    p = posterior(prev, 0.90, 0.10)',
        '    print(prev, round(p, 3))',
        '',
        'p1 = posterior(0.01, 0.90, 0.10)',
        'p2 = posterior(p1, 0.90, 0.10)',
        'print(round(p1, 3), round(p2, 3))',
        '# 0.083 0.45'
      ].join('\n'),
      lang: 'python'
    }
  },

  'hypothesis-testing': {
    quiz: [
      {
        q: 'The layout test gives <b>p = 0.019</b>. What does that mean?',
        o: [
          'There is a 1.9% chance that H0 is true',
          'If H0 were true, data at least this extreme would turn up about 1.9% of the time',
          'There is a 98.1% chance the new layout is better',
          'The new layout adds 0.019 seconds on average'
        ],
        a: 1,
        why: 'A p-value is computed assuming H0. It measures how surprising the data are under H0 — not the probability that H0 is true.'
      },
      {
        q: 'Why does the lesson shade <b>both tails</b> of the t-curve for the p-value?',
        o: [
          'H1 is two-sided: the means could differ in either direction',
          'Because there are two groups of users',
          'Shading both tails doubles the power of the test',
          'Because the t statistic came out positive'
        ],
        a: 0,
        why: 'H1 says μ_new ≠ μ_old. A difference as large in the other direction would count as just as extreme, so both tails are added.'
      },
      {
        q: 'Suppose the test had given p = 0.12 with α = 0.05. What is the correct conclusion?',
        o: [
          'Accept H0: the two layouts are identical',
          'Reject H0',
          'Lower α to 0.01 and test again',
          'Fail to reject H0: the data do not show a difference, but that does not prove there is none'
        ],
        a: 3,
        why: 'Not rejecting H0 is not proof of no effect. The test may simply have too little data to detect a real difference.'
      },
      {
        q: 'With df = 14 the critical values are ±2.14. The observed t is 2.65. What follows?',
        o: [
          'p is larger than 0.05',
          'The t statistic must have been computed wrongly',
          'p is smaller than 0.05, so H0 is rejected at α = 0.05',
          'More degrees of freedom are needed before deciding'
        ],
        a: 2,
        why: 'A t beyond the critical value lands in the 5% rejection region, which is the same as p &lt; α. Here p = 0.019.'
      }
    ],
    tryit: {
      task: 'Recompute the lesson’s <b>pooled t statistic</b> by hand for <code>old</code> and <code>new</code> and check it against <code>stats.ttest_ind</code> (t = 2.65). Then run Welch’s test (<code>equal_var=False</code>) and a <b>permutation test</b>: shuffle the 16 values 10,000 times and count how often the mean difference is at least as extreme.',
      hint: 'Pooled variance: <code>sp2 = ((n1-1)*v1 + (n2-1)*v2) / (n1+n2-2)</code> with <code>ddof=1</code> variances; <code>t = diff / sqrt(sp2*(1/n1 + 1/n2))</code>. For the permutation test, use <code>rng.permutation</code> and split into the first 8 and last 8.',
      solution: [
        'import numpy as np',
        'from scipy import stats',
        '',
        'old = np.array([52, 48, 55, 50,',
        '                47, 53, 49, 51])',
        'new = np.array([56, 52, 59, 50,',
        '                55, 57, 51, 56])',
        'n1, n2 = len(new), len(old)',
        'v1 = new.var(ddof=1)',
        'v2 = old.var(ddof=1)',
        'sp2 = ((n1-1)*v1 + (n2-1)*v2) / (n1+n2-2)',
        'diff = new.mean() - old.mean()',
        't = diff / np.sqrt(sp2 * (1/n1 + 1/n2))',
        'print(round(t, 2))                # 2.65',
        'print(stats.ttest_ind(new, old))',
        'print(stats.ttest_ind(new, old,',
        '      equal_var=False))  # p = 0.019',
        '',
        'rng = np.random.default_rng(0)',
        'both = np.concatenate([new, old])',
        'hits = 0',
        'for _ in range(10_000):',
        '    s = rng.permutation(both)',
        '    d = s[:8].mean() - s[8:].mean()',
        '    hits += abs(d) >= abs(diff)',
        'print(hits / 10_000)   # about 0.03'
      ].join('\n'),
      lang: 'python'
    }
  },

  'correlation': {
    quiz: [
      {
        q: 'A scatter plot has <b>r = −0.80</b>. What does that describe?',
        o: [
          'A weak relationship',
          'Proof that x makes y go down',
          'A strong downward straight-line trend',
          'No relationship at all'
        ],
        a: 2,
        why: 'The sign gives the direction (down) and |r| near 1 means the points lie close to a straight line. It says nothing about cause.'
      },
      {
        q: 'Ice-cream sales and sunburn cases have r = 0.90, but only <b>0.02</b> once temperature is removed from both. What is the best conclusion?',
        o: [
          'Ice cream causes sunburn',
          'Sunburn makes people buy ice cream',
          'The first correlation must have been a calculation error',
          'Hot weather drives both; there is no direct link once temperature is held fixed'
        ],
        a: 3,
        why: 'Temperature is a confounder: it raises both variables (r = 0.97 and 0.93). After removing its effect, almost no correlation is left.'
      },
      {
        q: 'What is a <b>confounder</b>?',
        o: [
          'A third variable that affects both variables and creates a link between them',
          'A typing mistake in the data',
          'A variable whose correlation is exactly 0',
          'A single outlier far from the other points'
        ],
        a: 0,
        why: 'A confounder (like hot weather) is a common cause. It makes two variables move together even when neither affects the other.'
      },
      {
        q: 'The “no pattern” panel has r ≈ −0.01. What can an r near 0 still hide?',
        o: [
          'A strong straight-line relationship',
          'A strong curved relationship, such as a U shape',
          'Nothing — r = 0 proves the variables are independent',
          'A perfect negative trend'
        ],
        a: 1,
        why: 'Pearson r only measures <b>straight-line</b> trends. y = x² over a symmetric range has r ≈ 0 although y depends completely on x. Always plot the data.'
      }
    ],
    tryit: {
      task: 'Two short experiments. (1) Make <code>x = np.linspace(-3, 3, 61)</code> and <code>y = x**2</code>; print Pearson r — a perfect relationship with r ≈ 0. (2) Using the lesson’s 12 summer days, compute r(ice cream, sunburn), then the <b>partial</b> correlation: regress each on temperature with <code>np.polyfit</code> and correlate the residuals.',
      hint: 'Residuals: <code>col - np.polyval(np.polyfit(temp, col, 1), temp)</code>. Then <code>np.corrcoef(r1, r2)[0, 1]</code>.',
      solution: [
        'import numpy as np',
        '',
        'x = np.linspace(-3, 3, 61)',
        'print(np.corrcoef(x, x**2)[0, 1])  # ~0',
        '',
        'temp = np.array([14, 16, 18, 19, 21, 22,',
        '                 24, 25, 27, 28, 30, 32])',
        'ice = np.array([90, 170, 180, 230, 230,',
        '                230, 260, 260, 290, 310,',
        '                360, 400])',
        'burn = np.array([3, 2, 4, 5, 8, 7,',
        '                 6, 7, 8, 10, 9, 12])',
        '',
        'def resid(col):',
        '    b = np.polyfit(temp, col, 1)',
        '    return col - np.polyval(b, temp)',
        '',
        'print(np.corrcoef(ice, burn)[0, 1])  # 0.90',
        'r = np.corrcoef(resid(ice), resid(burn))',
        'print(r[0, 1])                        # 0.02'
      ].join('\n'),
      lang: 'python'
    }
  }
});
