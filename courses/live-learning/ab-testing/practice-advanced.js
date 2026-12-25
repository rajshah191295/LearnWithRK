/* Experimentation & A/B Testing track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'cuped': {
    quiz: [
      { q: 'What makes a good CUPED covariate?', o: ['Any metric measured during the test', 'The treatment flag', 'The same metric measured before assignment', 'The number of page views in the test'], a: 2,
        why: 'It must be strongly related to the outcome and measured before assignment, so the treatment cannot change it.' },
      { q: 'The pre-period correlation is ρ = 0.66. Roughly how much variance does CUPED remove?', o: ['66%', 'About 43% (ρ²)', 'About 34% (1 − ρ)', 'None, unless ρ = 1'], a: 1,
        why: 'The share of variance removed is about ρ². 0.66² ≈ 0.43, as in the lesson.' },
      { q: 'Why does CUPED not bias the treatment effect?', o: ['Randomisation makes the covariate’s mean equal across arms in expectation', 'It removes outliers', 'It uses a different θ per arm', 'It only changes the control arm'], a: 0,
        why: 'The adjustment subtracts θ × (X − mean X). Because X is balanced by randomisation, the expected difference between arms does not change.' },
      { q: 'A test has many brand-new users with no history. What happens with CUPED?', o: ['The test becomes biased', 'CUPED cannot be used at all', 'Their results are dropped', 'They get no variance reduction, but the estimate stays valid'], a: 3,
        why: 'With no history they get the overall mean as X (or an indicator), so the adjustment does nothing for them. The gain comes from users with a useful pre-period.' }
    ],
    tryit: {
      task: '<b>Apply CUPED.</b> For the eight users in the lesson, compute θ, the adjusted values and the variance before and after. Then print how many users per arm a test that needed 31,231 would need with CUPED.',
      hint: 'θ = covariance(X, Y) ÷ variance(X); adjusted = Y − θ (X − mean X). The sample size scales with the variance.',
      solution: [
        'from statistics import mean, variance, covariance',
        'X = [1200, 3400, 800, 5200, 2600, 4100, 1800, 2900]',
        'Y = [2700, 2300, 2100, 3900, 3800, 3300, 2500, 2600]',
        'theta = covariance(X, Y) / variance(X)',
        'mx = mean(X)',
        'adj = [y - theta * (x - mx) for x, y in zip(X, Y)]',
        'ratio = variance(adj) / variance(Y)',
        'print(round(theta, 2), round(ratio, 2), round(31_231 * ratio))',
        '# 0.3 0.57 17664'
      ].join('\n'),
      lang: 'python'
    }
  },

  'multiple-testing': {
    quiz: [
      { q: 'A test with no real effect tracks 20 independent metrics at α = 5%. What is the chance at least one looks significant?', o: ['5%', 'About 64%', '20%', '100%'], a: 1,
        why: '1 − 0.95²⁰ ≈ 0.64. A false win somewhere is more likely than not.' },
      { q: 'Six metrics, Bonferroni at 5%. What threshold does each p-value need?', o: ['0.05', '0.30', 'About 0.0083', '0.01'], a: 2,
        why: 'Bonferroni divides α by the number of tests: 0.05 ÷ 6 ≈ 0.0083.' },
      { q: 'What does Benjamini–Hochberg control?', o: ['The expected share of false finds among the results called significant', 'The chance of any false positive', 'The power of each test', 'The sample ratio'], a: 0,
        why: 'BH controls the false discovery rate. It is less strict than Bonferroni, so it finds more real effects when screening many metrics.' },
      { q: 'After slicing a flat result 30 ways, one segment shows p = 0.01. Best next step?', o: ['Ship to that segment', 'Report the overall result as a win', 'Drop the segment from the data', 'Treat it as a new hypothesis and test it again'], a: 3,
        why: 'With 30 slices, a p = 0.01 somewhere is not surprising. Confirm it in a new, pre-registered test.' }
    ],
    tryit: {
      task: '<b>Correct the p-values.</b> For <code>{"orders": 0.001, "basket": 0.008, "repeat": 0.020, "clicks": 0.041, "reviews": 0.30, "refunds": 0.62}</code>, print the winners at raw 0.05, with Bonferroni and with Benjamini–Hochberg.',
      hint: 'BH: sort ascending; find the largest rank i with p ≤ i ÷ m × 0.05; everything up to that rank is a win.',
      solution: [
        'P = {"orders": 0.001, "basket": 0.008, "repeat": 0.020,',
        '     "clicks": 0.041, "reviews": 0.30, "refunds": 0.62}',
        'm, a = len(P), 0.05',
        'raw = [k for k, p in P.items() if p < a]',
        'bon = [k for k, p in P.items() if p < a / m]',
        'ranked = sorted(P.items(), key=lambda kv: kv[1])',
        'k = max([i for i, (_, p) in enumerate(ranked, 1) if p <= i / m * a], default=0)',
        'bh = [name for name, _ in ranked[:k]]',
        'print(raw, bon, bh, sep="\\n")',
        '# 4 winners · orders, basket · orders, basket, repeat'
      ].join('\n'),
      lang: 'python'
    }
  },

  'novelty-effects': {
    quiz: [
      { q: 'Returning users show +9.0%, +4.5%, +2.0%, +1.8% over four weeks. What is the likely explanation?', o: ['A novelty effect that fades', 'A sample ratio mismatch', 'A primacy effect', 'Too few users in week 1'], a: 0,
        why: 'The lift falls as the change stops being new. The stable level, about +1.8–1.9%, is the lasting effect.' },
      { q: 'Why compare new users with returning users?', o: ['New users convert more', 'New users have no old habits, so their lift hints at the long-run effect', 'Returning users are not randomised', 'New users are cheaper to test'], a: 1,
        why: 'Nothing is “new” to a user who never saw the old version, so novelty and change aversion do not apply to them.' },
      { q: 'A new layout starts at −3.0% and reaches +1.2% by week 4. What is this?', o: ['A novelty effect', 'A failed test', 'A primacy effect (change aversion)', 'Peeking'], a: 2,
        why: 'Experienced users are slower at first while they relearn, then the better design wins.' },
      { q: 'Doubling notifications raised week-1 sessions by 6% but opt-outs by 40%. What should guide the decision?', o: ['Week-1 sessions only', 'The number of notifications sent', 'Whichever metric is significant', 'Long-term metrics such as opt-outs and later activity'], a: 3,
        why: 'A short-term gain can cost long-term reach. Guardrails for long-term harm protect against that.' }
    ],
    tryit: {
      task: '<b>Spot the trend.</b> Given weekly lifts for returning and new users, print the gap each week and the first week in which the gap is below 0.5 points (when novelty has worn off).',
      hint: 'Zip the two lists, subtract, and use next() with a condition to find the first week.',
      solution: [
        'RETURNING = [9.0, 4.5, 2.0, 1.8]',
        'NEW_USERS = [1.9, 2.0, 1.8, 1.9]',
        'gaps = [round(r - n, 1) for r, n in zip(RETURNING, NEW_USERS)]',
        'settled = next(w for w, g in enumerate(gaps, 1) if abs(g) < 0.5)',
        'print(gaps, "settled in week", settled)',
        '# [7.1, 2.5, 0.2, -0.1] settled in week 3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
