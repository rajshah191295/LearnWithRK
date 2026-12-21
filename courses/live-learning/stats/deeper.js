/* Statistics track — "Go deeper" notes for every lesson (core + advanced).
 * Shown by the engine in the collapsible panel under the player. HTML allowed. */
window.LL_DEEPER = {
  'descriptive-stats': {
    facts: [
      ['Mean', '<code>x̄ = Σxᵢ / n</code> — the balance point; pulled by outliers'],
      ['Sample variance', '<code>s² = Σ(xᵢ − x̄)² / (n − 1)</code> — unbiased for σ²'],
      ['Median', 'Middle of the sorted data; up to 50% of points can be wild before it breaks'],
      ['IQR', '<code>Q3 − Q1</code>; the usual outlier fence is 1.5·IQR beyond the quartiles'],
      ['ddof', '<code>np.std</code> defaults to ddof=0 (÷ n); <code>pandas .std()</code> to ddof=1 (÷ n − 1)']
    ],
    pitfalls: [
      'Reporting the <b>mean</b> of skewed data (incomes, latencies) — the median or percentiles describe a typical case better.',
      'Mixing numpy and pandas standard deviations: the same data give different numbers (ddof 0 vs 1).',
      'Confusing the <b>SD</b> (spread of the data) with the <b>standard error</b> s/√n (uncertainty of the mean).',
      'Summary stats hide shape: very different datasets can share mean and SD (Anscombe’s quartet) — plot first.'
    ],
    uses: [
      'Median house prices and household incomes in official statistics.',
      'Service dashboards tracking p50 / p95 / p99 latency instead of the mean.',
      'Data-quality checks: flag columns whose mean or SD drifts between batches.'
    ],
    interview: [
      { q: 'Why divide by n − 1 for the sample variance?', a: 'Deviations are measured from x̄, which is fitted to the same data, so they are systematically too small. Dividing by n − 1 (Bessel’s correction) makes s² an unbiased estimate of σ².' },
      { q: 'When would you report the median instead of the mean?', a: 'When the data are skewed or contain outliers, e.g. incomes or response times. The median is robust; the mean can be dragged far from the typical value by a few extremes.' }
    ]
  },

  'distributions': {
    facts: [
      ['Normal PDF', '<code>f(x) = e^(−(x−μ)²/2σ²) / (σ√(2π))</code>'],
      ['68–95–99.7', 'Share of a normal within 1σ, 2σ, 3σ of μ'],
      ['z-score', '<code>z = (x − μ) / σ</code>; turns any normal into N(0, 1)'],
      ['Skew', 'Right-skewed (e.g. lognormal): mean > median > mode']
    ],
    pitfalls: [
      'Assuming normality for heavy-tailed data (stock returns, insurance claims): 4σ+ events happen far more often than the bell predicts.',
      'Reading a density value as a probability — a PDF can exceed 1; probability is the <b>area</b> under it.',
      'Judging shape from a histogram with too few or too many bins; check with a Q-Q plot as well.'
    ],
    uses: [
      'Control charts in manufacturing flag points beyond ±3σ.',
      'Standardising features (z-scores) before distance-based or regularised models.',
      'Simple anomaly detection: alert when a metric’s z-score exceeds a threshold.'
    ],
    interview: [
      { q: 'Can a probability density be greater than 1?', a: 'Yes. Density is probability per unit of x; only the total area must equal 1. N(0, 0.1) has a peak density of about 3.99.' },
      { q: 'How would you check whether data are normal?', a: 'Plot a histogram and a Q-Q plot against the normal; points on a straight line suggest normality. Formal tests (Shapiro–Wilk) exist but flag trivial departures with large n.' }
    ]
  },

  'central-limit': {
    facts: [
      ['Statement', 'For i.i.d. draws with finite variance, <code>x̄ ≈ N(μ, σ²/n)</code> as n grows'],
      ['Standard error', '<code>SE = σ / √n</code> — halving it needs 4× the data'],
      ['How large n?', '≈30 is a rule of thumb; strongly skewed data need more'],
      ['Requires', 'Independence and finite variance (fails for Cauchy)']
    ],
    pitfalls: [
      'Thinking the CLT makes the <b>data</b> normal — it is about the distribution of the <b>sample mean</b>.',
      'Applying it to dependent data (time series, clustered users) — the effective n is smaller and SEs are too optimistic.',
      'Heavy tails or infinite variance (Cauchy, some power laws): averages never settle to a normal.'
    ],
    uses: [
      'Justifies normal-based confidence intervals and z / t tests on means.',
      'A/B testing conversion rates: the difference in proportions is approximately normal.',
      'Polling margins of error and Monte Carlo error bars.'
    ],
    interview: [
      { q: 'What does the central limit theorem say?', a: 'The mean of n independent draws from almost any distribution with finite variance is approximately normal for large n, centred at μ with standard deviation σ/√n.' },
      { q: 'Why does the spread shrink like 1/√n?', a: 'For independent draws Var(Σxᵢ) = nσ², so Var(x̄) = nσ²/n² = σ²/n and the SD of x̄ is σ/√n.' }
    ]
  },

  'bayes': {
    facts: [
      ['Bayes’ rule', '<code>P(A|B) = P(B|A)·P(A) / P(B)</code>'],
      ['Total probability', '<code>P(B) = Σ P(B|Aᵢ)·P(Aᵢ)</code>'],
      ['Posterior', 'posterior ∝ likelihood × prior'],
      ['Scene numbers', '1% prevalence, 90% sensitivity, 10% false-positive rate → P(sick | +) = 9/108 ≈ 8.3%']
    ],
    pitfalls: [
      '<b>Base-rate neglect</b>: ignoring how rare the condition is and trusting the test’s accuracy alone.',
      'Confusing P(A|B) with P(B|A) — the “prosecutor’s fallacy”.',
      'Using a prior of exactly 0 or 1: no amount of evidence can then move the posterior.'
    ],
    uses: [
      'Interpreting medical screening results and fraud alerts.',
      'Naive Bayes spam filters combining word likelihoods.',
      'Bayesian A/B testing and updating beliefs as data arrive.'
    ],
    interview: [
      { q: 'A test is 99% sensitive and 99% specific for a 1-in-10,000 disease. You test positive — how worried should you be?', a: 'Per million people: 99 true positives vs about 9,999 false positives, so P(sick | +) ≈ 99 / 10,098 ≈ 1%. The low base rate dominates.' },
      { q: 'Why is Naive Bayes called “naive”?', a: 'It assumes features are conditionally independent given the class, so the likelihood factorises into a product. The assumption is usually false but the classifier still ranks well.' }
    ]
  },

  'hypothesis-testing': {
    facts: [
      ['p-value', '<code>P(statistic at least as extreme | H0)</code>'],
      ['α', 'Type I error rate you accept, fixed before looking (often 0.05)'],
      ['Power', '<code>1 − β</code> = P(reject H0 | H1 true); grows with n and effect size'],
      ['Two-sample t', '<code>ttest_ind</code> pools variances by default; <code>equal_var=False</code> gives Welch’s test'],
      ['Scene', 't = 2.65, df = 14, p = 0.019 < 0.05 → reject H0']
    ],
    pitfalls: [
      '<b>p-hacking</b>: trying many metrics, subgroups or stopping times until p < 0.05. Test 20 true nulls at α = 0.05 and you expect one “win”.',
      'Reading p as P(H0 is true) or as the size of the effect.',
      'Statistical ≠ practical significance: huge samples make tiny, useless effects “significant” — report effect sizes and CIs.',
      'Peeking at a running A/B test and stopping when it first looks significant inflates false positives.'
    ],
    uses: [
      'A/B tests on product changes (conversion, time on page).',
      'Clinical trials with pre-registered hypotheses and α.',
      'Detecting regressions in model or system metrics after a release.'
    ],
    interview: [
      { q: 'Type I vs Type II error?', a: 'Type I: rejecting a true H0 (false positive), rate α. Type II: failing to reject a false H0 (false negative), rate β; power = 1 − β.' },
      { q: 'You test 10 metrics at α = 0.05. What is the problem and a fix?', a: 'The chance of at least one false positive is 1 − 0.95¹⁰ ≈ 40%. Correct for multiple comparisons, e.g. Bonferroni (α/10) or control the false discovery rate (Benjamini–Hochberg).' }
    ]
  },

  'correlation': {
    facts: [
      ['Pearson r', '<code>r = cov(x, y) / (sₓ·s_y)</code>, from −1 to +1'],
      ['Measures', 'Strength of <b>linear</b> association only'],
      ['r²', 'Share of variance in y explained by a straight-line fit on x'],
      ['Spearman ρ', 'Pearson r on ranks: captures any monotonic relationship']
    ],
    pitfalls: [
      'Inferring causation from correlation — a <b>confounder</b> (like temperature) can drive both variables.',
      '<b>Simpson’s paradox</b>: a trend in every subgroup can reverse when the groups are pooled.',
      'r = 0 does not mean independence: y = x² on symmetric x has r ≈ 0 yet is fully dependent.',
      'A single outlier or a restricted range can make r much larger or smaller.'
    ],
    uses: [
      'Feature screening and spotting redundant (collinear) features.',
      'Portfolio diversification: combining assets with low return correlation.',
      'Exploratory analysis before designing an experiment to test causation.'
    ],
    interview: [
      { q: 'How would you establish that X causes Y?', a: 'Run a randomised experiment so confounders balance out. Without one, use causal designs (difference-in-differences, instrumental variables, regression discontinuity) and adjust for known confounders.' },
      { q: 'Give an example of strong dependence with zero correlation.', a: 'x uniform on [−1, 1] and y = x²: y is a function of x, but the relationship is not linear, so Pearson r = 0.' },
      { q: 'What is Simpson’s paradox?', a: 'A relationship seen within each group reverses or vanishes when groups are combined, because group sizes differ and group membership is linked to both variables.' }
    ]
  },

  'confidence-intervals': {
    facts: [
      ['Mean, σ unknown', '<code>x̄ ± t*·s/√n</code>, with t* from t(df = n − 1)'],
      ['Critical values', 't* = 2.262 for n = 10; → 1.96 (z) as n grows'],
      ['Width', 'Shrinks like 1/√n: 4× the data halves the interval'],
      ['Meaning of 95%', 'Coverage of the <b>procedure</b> over repeated samples'],
      ['Link to tests', 'μ₀ outside the 95% CI ⇔ two-sided t-test rejects at α = 0.05']
    ],
    pitfalls: [
      'Saying “95% probability μ lies in [45.4, 59.7]” — μ is fixed; that interval either contains it or not (a Bayesian credible interval does make that claim).',
      'Confusing a CI for the mean with a <b>prediction interval</b> for a new observation, which is much wider.',
      'Concluding “no difference” because two CIs overlap — overlapping 95% CIs can still differ significantly.',
      'Ignoring assumptions: independent draws and an approximately normal x̄ (fine for large n by the CLT).'
    ],
    uses: [
      'Polls report a “margin of error” — the half-width of a 95% CI.',
      'A/B test dashboards show the uplift with its CI, not just a p-value.',
      'Error bars on model metrics across folds or seeds.'
    ],
    interview: [
      { q: 'Interpret a 95% confidence interval correctly.', a: 'If we repeated the sampling and built an interval the same way each time, about 95% of those intervals would contain the true parameter. It is a statement about the method, not this one interval.' },
      { q: 'How do you make a CI half as wide?', a: 'The width scales with 1/√n, so collect about four times as much data (or lower the confidence level, trading off coverage).' }
    ]
  },

  'bootstrap': {
    facts: [
      ['Recipe', 'Draw n values <b>with replacement</b>, compute the statistic, repeat B times'],
      ['Standard error', 'SD of the B bootstrap statistics (here ≈ 2.09)'],
      ['Percentile CI', '2.5th and 97.5th percentiles of the bootstrap statistics'],
      ['Left out', 'Each resample misses ≈ (1 − 1/n)ⁿ → e⁻¹ ≈ 36.8% of the original points'],
      ['SciPy', '<code>stats.bootstrap((x,), np.mean)</code> — BCa interval by default']
    ],
    pitfalls: [
      'Tiny samples: resampling can only reuse values you saw, so it cannot reveal tails you never observed.',
      'Statistics like the max or min: the bootstrap distribution is badly wrong at the extremes.',
      'Dependent data (time series, users with many events): resample blocks or clusters, not single rows.',
      'The simple percentile interval can be biased for skewed statistics; prefer BCa when it matters.'
    ],
    uses: [
      'CIs for medians, ratios, AUC or other metrics with no simple formula.',
      'Uncertainty for A/B test metrics such as revenue per user.',
      'Bagging and random forests: each tree is trained on a bootstrap resample (out-of-bag rows give a free validation set).'
    ],
    interview: [
      { q: 'Why resample with replacement?', a: 'Without replacement every resample of size n would be the original sample reordered, giving the same statistic. With replacement each resample mimics a fresh draw from the empirical distribution.' },
      { q: 'What fraction of rows are out-of-bag in a bootstrap sample?', a: 'Each row is missed with probability (1 − 1/n)ⁿ, which tends to e⁻¹ ≈ 36.8%, so about 63.2% of distinct rows appear.' }
    ]
  },

  'mle': {
    facts: [
      ['Definition', '<code>θ̂ = argmax Πᵢ p(xᵢ | θ) = argmax Σᵢ log p(xᵢ | θ)</code>'],
      ['Bernoulli', '<code>p̂ = k / n</code> (here 7/10); L(0.7) = 2.22×10⁻³'],
      ['Normal', '<code>μ̂ = x̄</code>, <code>σ̂² = Σ(x − x̄)² / n</code> (biased, divides by n)'],
      ['Losses', 'Bernoulli NLL = binary cross-entropy; Gaussian noise NLL ∝ MSE']
    ],
    pitfalls: [
      'Overfitting with little data: 3 heads in 3 flips gives p̂ = 1. Priors (MAP) or smoothing help.',
      'Treating L(p) as a probability distribution over p — it need not integrate to 1.',
      'Multiplying many small probabilities underflows to 0; always work with the log-likelihood.',
      'Complex models can have several local maxima; the optimiser may not find the global one.'
    ],
    uses: [
      'Logistic regression and neural classifiers trained with cross-entropy.',
      'Fitting distributions: <code>scipy.stats.norm.fit(data)</code> returns the MLE.',
      'Language models: next-token cross-entropy is the negative log-likelihood of the text.'
    ],
    interview: [
      { q: 'Why maximise the log-likelihood instead of the likelihood?', a: 'log is monotonic, so the argmax is the same, but it turns products into sums that are numerically stable and easier to differentiate.' },
      { q: 'How is MSE related to maximum likelihood?', a: 'If y = f(x) + ε with Gaussian ε of fixed variance, the negative log-likelihood is a constant plus Σ(y − f(x))² / 2σ², so minimising MSE is MLE.' },
      { q: 'MLE vs MAP?', a: 'MLE maximises p(data | θ). MAP maximises p(data | θ)·p(θ), adding a prior; with a Gaussian prior on weights this is L2 regularisation.' }
    ]
  }
};
