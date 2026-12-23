/* Statistics track — practice for the ADVANCED lessons (advanced.js): 4 quiz questions + 1 Try-it each.
 * Format: { lessonId: { quiz: [{ q, o: [4 options], a: index, why }], tryit: { task, hint, solution, lang } } } */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'confidence-intervals': {
      quiz: [
        { q: 'One sample of n = 10 has s = 9.97. What is the standard error of its mean?', o: ['9.97', '3.15', '0.997', '31.5'], a: 1,
          why: 'SE = s / √n = 9.97 / √10 ≈ 3.15. The SD describes single values; the SE describes how much the mean would move between samples.' },
        { q: 'Why does the lesson use t* = 2.262 instead of 1.96?', o: ['The data are skewed', 'It wants a 99% interval', 'There are 20 samples', 'σ is unknown and is estimated by s from only 10 values (9 df)'], a: 3,
          why: 'Estimating σ from a small sample adds uncertainty, so the t distribution has heavier tails than the normal. With 9 df, the 97.5% point is 2.262.' },
        { q: 'Which sentence about the 95% CI [45.44, 59.70] is correct?', o: ['If we repeated the sampling many times, about 95% of the intervals built this way would contain μ', 'There is a 95% chance that μ lies in [45.44, 59.70]', '95% of the data lie in [45.44, 59.70]', 'A new sample mean will fall in it with 95% probability'], a: 0,
          why: 'μ is fixed, so this one interval either holds it or not. The 95% is a property of the method, as the 19-of-20 picture shows.' },
        { q: 'You want an interval half as wide, with the same confidence. What do you need?', o: ['Twice as many observations', 'A 90% level instead', 'About four times as many observations', 'Half the standard deviation of the population'], a: 2,
          why: 'The width scales with 1 / √n, so halving it needs √n twice as large: four times the data. (You cannot choose σ.)' }
      ],
      tryit: {
        task: 'Write <code>ci95(x)</code> that returns the 95% t-interval for the mean of a list. Check it on the lesson’s first sample: it should give about <b>[45.44, 59.70]</b>.',
        hint: 'SE is <code>stats.sem(x)</code> (it uses ddof = 1). The critical value is <code>stats.t.ppf(0.975, n - 1)</code>.',
        solution: [
          'import numpy as np',
          'from scipy import stats',
          '',
          'def ci95(x):',
          '    x = np.asarray(x, dtype=float)',
          '    n = len(x)',
          '    se = stats.sem(x)',
          '    t = stats.t.ppf(0.975, n - 1)',
          '    m = x.mean()',
          '    return m - t * se, m + t * se',
          '',
          'x = [45.4, 60.7, 50.7, 47.0, 54.3,',
          '     68.5, 51.6, 46.3, 65.4, 35.8]',
          'lo, hi = ci95(x)',
          'print(round(lo, 2), round(hi, 2))',
          '# 45.44 59.7'
        ].join('\n'),
        lang: 'python'
      }
    },

    'bootstrap': {
      quiz: [
        { q: 'How is one bootstrap resample of the 8 wait times made?', o: ['Draw 8 values without replacement', 'Draw 4 of the 8 values', 'Draw 8 values from the sample with replacement', 'Draw 8 values from a normal curve with the sample’s mean'], a: 2,
          why: 'With replacement, some values repeat and others are left out, so each resample is a slightly different “what-if” sample. Without replacement you would get the same 8 numbers every time.' },
        { q: 'What is the bootstrap standard error of the mean in the lesson?', o: ['The standard deviation of the 2000 resample means', 'The standard deviation of the 8 original values', 'The mean of the 2000 resample means', 'The range of the original data'], a: 0,
          why: 'The spread of the statistic across resamples estimates how much it would vary between real samples: about 2.09 minutes here.' },
        { q: 'How is the percentile 95% interval [6.25, 14.375] found?', o: ['x̄ ± 1.96 × SD of the data', 'The smallest and largest resample means', 'x̄ ± 2 × SE', 'The 2.5th and 97.5th percentiles of the resample means'], a: 3,
          why: 'Cut 2.5% off each tail of the bootstrap distribution. Unlike x̄ ± 2·SE, it can be lopsided when the statistic is skewed.' },
        { q: 'What is the main advantage of the bootstrap?', o: ['It removes bias from a bad sample', 'It works for statistics with no simple SE formula, such as a median or a ratio', 'It makes a small sample act like a large one', 'It never needs a computer'], a: 1,
          why: 'The same resample-recompute recipe works for any statistic. It cannot fix a biased sample or create information that the sample does not contain.' }
      ],
      tryit: {
        task: 'Bootstrap the <b>median</b> of the same 8 wait times with B = 5000 resamples. Print its standard error and a 95% percentile interval.',
        hint: 'Draw a (B, 8) array with <code>rng.choice(x, size=(B, len(x)))</code>, then take <code>np.median(..., axis=1)</code>.',
        solution: [
          'import numpy as np',
          '',
          'x = np.array([3, 5, 6, 7, 9, 12, 15, 22])',
          'rng = np.random.default_rng(1)',
          'B = 5000',
          'res = rng.choice(x, size=(B, len(x)))',
          'med = np.median(res, axis=1)',
          '',
          'se = med.std(ddof=1)',
          'lo, hi = np.percentile(med, [2.5, 97.5])',
          'print(np.median(x))   # 8.0',
          'print(se, lo, hi)'
        ].join('\n'),
        lang: 'python'
      }
    },

    'mle': {
      quiz: [
        { q: 'Ten flips give 7 heads and 3 tails. What is the likelihood L(p)?', o: ['p⁷ + (1 − p)³', '7 / 10 for every p', '(1 − p)⁷ · p³', 'p⁷ · (1 − p)³'], a: 3,
          why: 'Independent flips multiply: p for each head and (1 − p) for each tail. The fixed factor C(10, 7) would not move the maximum.' },
        { q: 'Why do we usually maximise log L instead of L?', o: ['It gives a different, better estimate', 'The log turns the product into a sum with the same maximum, and avoids tiny numbers', 'L cannot be computed', 'It makes the estimate unbiased'], a: 1,
          why: 'log is increasing, so both peak at the same p. Sums are easier to differentiate and do not underflow like products of many probabilities.' },
        { q: 'With k heads in n flips, what is the maximum likelihood estimate of p?', o: ['0.5', '(k + 1) / (n + 2)', 'k / n', 'k / (n − k)'], a: 2,
          why: 'Setting k/p − (n − k)/(1 − p) = 0 gives p̂ = k / n: here 7 / 10 = 0.7.' },
        { q: 'Training a classifier by minimising binary cross-entropy is the same as…', o: ['maximising the Bernoulli likelihood of the labels', 'minimising the squared error of the labels', 'maximising accuracy', 'a bootstrap of the training set'], a: 0,
          why: 'Mean BCE = −log L / n for Bernoulli labels, so the p that minimises it is the MLE. In the lesson, 6.11 / 10 = 0.611.' }
      ],
      tryit: {
        task: 'Eight wait times (minutes): <code>[2.1, 0.5, 3.4, 1.2, 0.8, 4.0, 1.5, 2.5]</code>. Assume an exponential model with rate λ. Find λ̂ by minimising the negative log-likelihood numerically, and compare it with 1 / mean.',
        hint: 'For the exponential, log L(λ) = n·log λ − λ·Σx. Use <code>optimize.minimize_scalar</code> with bounds such as (0.01, 5).',
        solution: [
          'import numpy as np',
          'from scipy import optimize',
          '',
          'x = np.array([2.1, 0.5, 3.4, 1.2,',
          '              0.8, 4.0, 1.5, 2.5])',
          'n = len(x)',
          '',
          'def nll(lam):',
          '    return -(n * np.log(lam)',
          '             - lam * x.sum())',
          '',
          'res = optimize.minimize_scalar(',
          '    nll, bounds=(0.01, 5),',
          '    method="bounded")',
          'print(round(res.x, 3))      # 0.5',
          'print(1 / x.mean())         # 0.5'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
