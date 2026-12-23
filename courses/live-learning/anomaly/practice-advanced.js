/* Anomaly Detection track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mahalanobis': {
    quiz: [
      {
        q: 'In the lesson, A = (7, 3) is <b>closer</b> to the centre than B = (9, 9) in Euclidean distance (2.83 vs 5.66). Why is A the anomaly?',
        o: [
          'A has a larger first coordinate',
          'A lies across the strong positive correlation, a direction where normal data barely spreads',
          'B is exactly on the χ² cut-off line',
          'Euclidean distance was computed wrongly'
        ],
        a: 1,
        why: 'With ρ = 0.9 the normal cloud is a thin ellipse along (1, 1). A’s offset (2, −2) cuts across it, so D² = 20.0. B’s offset (4, 4) runs along it, so D² is only 4.21.'
      },
      {
        q: 'What does Σ⁻¹ do inside D² = (x − μ)ᵀ Σ⁻¹ (x − μ)?',
        o: [
          'It removes the mean from the data',
          'It sorts the features by variance',
          'It rescales distance so steps along high-variance directions count less and steps across them count more',
          'It turns the distance into a probability'
        ],
        a: 2,
        why: 'Points with the same D lie on ellipses shaped like the data. Directions with large variance stretch the ellipse, so moving along them costs little.'
      },
      {
        q: 'Why is the cut-off taken from a <b>χ² distribution with 2 degrees of freedom</b>?',
        o: [
          'For Gaussian data in p dimensions, D² is a sum of p squared standard normals, so it follows χ² with p dof',
          'Because there are 2 new readings, A and B',
          'Because χ² is always used for outlier tests',
          'Because the covariance matrix has 2 rows of zeros'
        ],
        a: 0,
        why: 'Whitening makes the data standard normal in each of the p = 2 directions. Summing two squared standard normals gives χ²₂, whose 99th percentile is 9.21.'
      },
      {
        q: 'If Σ is the identity matrix, Mahalanobis distance becomes…',
        o: [
          'The sum of squared z-scores with correlation',
          'Undefined, because Σ cannot be inverted',
          'Always zero',
          'Plain Euclidean distance'
        ],
        a: 3,
        why: 'With Σ = I, Σ⁻¹ = I and D² = ‖x − μ‖². With a diagonal Σ, it is the sum of squared per-feature z-scores.'
      }
    ],
    tryit: {
      task: 'Write <code>mahal_flags(X, points, q=0.99)</code> that estimates μ and Σ from <code>X</code>, computes D² for each new point, and flags those above <code>chi2.ppf(q, df=p)</code>. Check by hand with μ = [5, 5], Σ = [[4, 3.6], [3.6, 4]]: A = (7, 3) should be flagged (D² = 20.0) and B = (9, 9) should not (D² ≈ 4.21).',
      hint: 'Use <code>np.cov(X, rowvar=False)</code> and <code>np.linalg.inv</code>. For one point, <code>d @ S_inv @ d</code> with <code>d = x - mu</code>.',
      solution: [
        'import numpy as np',
        'from scipy.stats import chi2',
        '',
        'def d2_all(points, mu, S):',
        '    S_inv = np.linalg.inv(S)',
        '    return [float((x - mu) @ S_inv @ (x - mu)) for x in points]',
        '',
        'def mahal_flags(X, points, q=0.99):',
        '    mu = X.mean(axis=0)',
        '    S = np.cov(X, rowvar=False)',
        '    cut = chi2.ppf(q, df=X.shape[1])',
        '    return [d > cut for d in d2_all(points, mu, S)]',
        '',
        '# hand check with the lesson\'s mu and Sigma',
        'mu = np.array([5.0, 5.0])',
        'S = np.array([[4.0, 3.6], [3.6, 4.0]])',
        'pts = [np.array([7.0, 3.0]), np.array([9.0, 9.0])]',
        'print(d2_all(pts, mu, S))  # [20.0, 4.21...]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cusum': {
    quiz: [
      {
        q: 'After the mean shifts from 10 to 11, why does the 3σ rule never fire?',
        o: [
          'The 3σ rule only works on decreasing values',
          'CUSUM disables the 3σ rule',
          'The shift is only 1σ, so single readings stay well below the 3σ limit of 13',
          'The readings are missing after t = 10'
        ],
        a: 2,
        why: 'Each reading after the shift is around 11 (the highest is 11.6). A point-by-point rule needs one reading above 13, which a small persistent shift almost never gives.'
      },
      {
        q: 'What is the role of the slack <code>k = 0.5</code> in <code>s = max(0, s + x − μ₀ − k)</code>?',
        o: [
          'It keeps normal noise around μ₀ from building up, so S stays near 0 while in control',
          'It sets the alarm threshold',
          'It is the size of the shift the method assumes is already there',
          'It resets S after an alarm'
        ],
        a: 0,
        why: 'A reading must beat μ₀ + k before it adds anything. The usual choice is k ≈ half the shift you want to detect: here half of 1σ.'
      },
      {
        q: 'After a shift of +1, each reading adds about how much to S?',
        o: ['About +1.5', 'About +0.5', 'About +1.0', 'Nothing, until the alarm'],
        a: 1,
        why: 'x − μ₀ − k ≈ 11 − 10 − 0.5 = 0.5. With h = 4 that needs about 8 average readings; noise made it faster here, and the alarm came at t = 15, the 6th reading after the shift.'
      },
      {
        q: 'What happens if you <b>lower h</b> from 4 to 2?',
        o: [
          'Fewer false alarms and slower detection',
          'Nothing changes because k decides everything',
          'S can now go negative',
          'Faster detection of real shifts, but more false alarms while in control'
        ],
        a: 3,
        why: 'h trades the average run length in control (time between false alarms) against the delay after a real shift.'
      }
    ],
    tryit: {
      task: 'The lesson’s CUSUM only sees <b>increases</b>. Write <code>cusum2(xs, mu0, k, h)</code> that also tracks a lower statistic for drops and returns a list of <code>(t, "up" or "down")</code> alarms, resetting the statistic that fired. Test it on <code>[10.1, 9.8, 10.2, 9.9, 9.1, 8.8, 9.2, 8.9, 9.0, 8.7, 8.6, 8.8]</code> with μ₀ = 10, k = 0.5, h = 4.',
      hint: 'The lower statistic is <code>lo = max(0, lo + mu0 - k - x)</code>: it grows when readings fall below μ₀ − k.',
      solution: [
        'def cusum2(xs, mu0, k, h):',
        '    hi = lo = 0.0',
        '    alarms = []',
        '    for t, x in enumerate(xs):',
        '        hi = max(0.0, hi + x - mu0 - k)',
        '        lo = max(0.0, lo + mu0 - k - x)',
        '        if hi > h:',
        '            alarms.append((t, "up"))',
        '            hi = 0.0',
        '        if lo > h:',
        '            alarms.append((t, "down"))',
        '            lo = 0.0',
        '    return alarms',
        '',
        'xs = [10.1, 9.8, 10.2, 9.9, 9.1, 8.8,',
        '      9.2, 8.9, 9.0, 8.7, 8.6, 8.8]',
        'print(cusum2(xs, 10.0, 0.5, 4.0))  # [(10, \'down\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'seasonal-decomposition': {
    quiz: [
      {
        q: 'Why did a global 3σ rule on the raw visits flag <b>nothing</b>?',
        o: [
          'The series had too few points',
          'The trend and the weekly pattern make the raw spread so wide that the odd days still fit inside it',
          'Visits cannot be negative',
          'The 3σ rule needs the data to be sorted first'
        ],
        a: 1,
        why: 'Busy Mondays, quiet Sundays and a rising trend all add to the raw standard deviation. A Saturday that looks like a Monday is still inside mean ± 3σ.'
      },
      {
        q: 'In an additive decomposition, what is the residual?',
        o: [
          'observed − trend − seasonal',
          'observed ÷ (trend × seasonal)',
          'trend − seasonal',
          'The weekly pattern averaged over all weeks'
        ],
        a: 0,
        why: 'What is left after removing the slow level and the repeating weekly shape is the surprise. Anomalies show up there.'
      },
      {
        q: 'Why does the lesson use <code>STL(..., robust=True)</code>?',
        o: [
          'It makes the decomposition run faster',
          'It removes the trend completely',
          'It down-weights outliers, so the anomalies do not leak into the trend and seasonal parts and hide themselves',
          'It is required when period = 7'
        ],
        a: 2,
        why: 'Without the robust option, a big spike pulls the fitted trend and seasonal parts towards it, which shrinks its own residual.'
      },
      {
        q: 'Saturday Jan 20 had <b>121</b> visits, a normal value for a Monday. What kind of anomaly is it?',
        o: [
          'A point anomaly: the value is extreme for the whole series',
          'A collective anomaly: a long run of odd values',
          'Not an anomaly, because 121 is a normal number of visits',
          'A contextual anomaly: normal in general, but very unusual for a Saturday'
        ],
        a: 3,
        why: 'The seasonal part expects Saturday to be about 10 visits below trend. 121 is only unusual in that context, so only the residual exposes it.'
      }
    ],
    tryit: {
      task: 'Write <code>robust_flags(resid, k=3)</code> that returns the indexes where |resid − median| &gt; k × 1.4826 × MAD. Test it on <code>[0.8, −1.1, 0.4, 1.3, −0.6, 14.9, 0.2, −0.9, 1.0, −0.3, −11.6, 0.6]</code>.',
      hint: 'Compute the median, then the median of the absolute deviations from it (MAD). Multiply MAD by 1.4826 to estimate σ.',
      solution: [
        'import numpy as np',
        '',
        'def robust_flags(resid, k=3):',
        '    r = np.asarray(resid, dtype=float)',
        '    med = np.median(r)',
        '    mad = np.median(np.abs(r - med))',
        '    rsd = 1.4826 * mad',
        '    return np.flatnonzero(np.abs(r - med) > k * rsd).tolist()',
        '',
        'resid = [0.8, -1.1, 0.4, 1.3, -0.6, 14.9,',
        '         0.2, -0.9, 1.0, -0.3, -11.6, 0.6]',
        'print(robust_flags(resid))  # [5, 10]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
