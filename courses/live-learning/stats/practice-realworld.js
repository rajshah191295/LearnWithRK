/* Statistics track — practice for the REAL-WORLD lessons (realworld.js): 4 quiz questions + 1 Try-it each.
 * Format: { lessonId: { quiz: [{ q, o: [4 options], a: index, why }], tryit: { task, hint, solution, lang } } } */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'st-ab-test-case': {
      quiz: [
        { q: 'Why does Kitebird choose conversion as the primary metric <b>before</b> the test starts?', o: ['So the decision rests on one test planned in advance, not on whichever metric looks best afterwards', 'Because conversion always has the smallest p-value', 'Because secondary metrics cannot be tested', 'To make the test finish sooner'], a: 0,
          why: 'If you pick the winner after looking, chance alone will hand you a “significant” metric. Fixing the primary metric first keeps the false-win rate at α.' },
        { q: 'Eight independent metrics are tested at α = 0.05 and the change really does nothing. What is the chance of at least one false win?', o: ['5%', '8%', 'About 34%', 'About 60%'], a: 2,
          why: '1 − 0.95⁸ ≈ 0.34. Every extra metric is another chance for luck.' },
        { q: 'Holm with α = 0.05 and m = 5 sorted p-values 0.004, 0.011, 0.020, 0.30, 0.60. Which metrics win?', o: ['Only the first', 'The first two', 'The first three', 'None'], a: 1,
          why: 'Limits are 0.05/5 = 0.010, 0.05/4 = 0.0125, 0.05/3 ≈ 0.0167, … 0.004 and 0.011 pass; 0.020 > 0.0167, so Holm stops there.' },
        { q: 'A guardrail allows refunds to rise by at most 0.5 pp. The test shows +0.1 pp, p = 0.48, 95% CI upper end +0.9 pp. What do you conclude?', o: ['Cleared: p > 0.05 means no harm', 'Cleared: +0.1 pp is below 0.5 pp', 'Failed: refunds rose significantly', 'Not cleared yet: a rise of up to 0.9 pp is still plausible, so collect more data'], a: 3,
          why: 'A guardrail asks “could it be bad?”, not “is it significantly bad?”. The worst plausible value, the CI’s upper end, must sit inside the margin.' }
      ],
      tryit: {
        task: 'Write <code>holm(pvals, alpha=0.05)</code> that takes a dict of metric → p-value and returns the list of metrics that win under the Holm correction. Test it on the lesson’s first three metrics plus <code>"time to pay": 0.09</code>, using m = 4.',
        hint: 'Sort the names by p-value. For the k-th name (k = 0, 1, …), stop as soon as <code>p &gt; alpha / (m - k)</code>.',
        solution: [
          'def holm(pvals, alpha=0.05):',
          '    m = len(pvals)',
          '    wins = []',
          '    order = sorted(pvals, key=pvals.get)',
          '    for k, name in enumerate(order):',
          '        if pvals[name] > alpha / (m - k):',
          '            break',
          '        wins.append(name)',
          '    return wins',
          '',
          'pv = {"conversion": 0.0038,',
          '      "add-on sales": 0.012,',
          '      "avg basket": 0.041,',
          '      "time to pay": 0.09}',
          'print(holm(pv))',
          '# [\'conversion\', \'add-on sales\']'
        ].join('\n'),
        lang: 'python'
      }
    },

    'st-survey-analysis': {
      quiz: [
        { q: 'A group is 10% of your customers but 40% of the survey replies. What weight does each of its replies get?', o: ['4', '0.4', '0.25', '2.5'], a: 2,
          why: 'Weight = population share ÷ reply share = 0.10 / 0.40 = 0.25. The group answered too often, so each reply counts less.' },
        { q: 'Why was the raw 66% satisfied misleading?', o: ['The survey had too few replies', 'Satisfaction scores were typed wrongly', 'New customers answered too often', 'Loyal customers answered far more often than their share, and they are the most satisfied'], a: 3,
          why: 'Loyal customers were 50% of replies but 20% of customers, and 80% of them are satisfied, so they pulled the raw share up.' },
        { q: 'After weighting, the margin of error grew from ±4.2 to ±5.6 pp. Why?', o: ['Unequal weights lower the effective sample size', 'Weighting adds new random noise to the answers', 'The weighted estimate is closer to 50%', 'Fewer people answered'], a: 0,
          why: 'With unequal weights a few replies carry more of the result. Kish’s n_eff = (Σw)² / Σw² fell from 500 to about 307.' },
        { q: 'What can weighting by customer segment <b>not</b> fix?', o: ['A segment that answered too often', 'Differences between people who reply and people who don’t inside the same segment', 'A raw share pulled up by one segment', 'A reply mix that differs from the CRM mix'], a: 1,
          why: 'Weighting only balances the variables you weight on. If unhappy new customers ignore surveys more than happy ones, segment weights cannot see it.' }
      ],
      tryit: {
        task: 'A survey has replies by region: north 200 (120 satisfied), south 100 (40), west 100 (70). The real customer mix is north 40%, south 40%, west 20%. Compute the raw share, the weighted share, the effective n and the 95% margin of error.',
        hint: 'Weight = real share ÷ reply share. Weighted share = Σ w·satisfied / Σ w·replies. n_eff = (Σ w·n)² / Σ w²·n.',
        solution: [
          'import numpy as np',
          '',
          'n = np.array([200, 100, 100])',
          'sat = np.array([120, 40, 70])',
          'pop = np.array([.4, .4, .2])',
          '',
          'raw = sat.sum() / n.sum()   # 0.575',
          'w = pop / (n / n.sum())     # .8 1.6 .8',
          'est = (w * sat).sum() / (w * n).sum()',
          'n_eff = ((w * n).sum() ** 2',
          '         / (w ** 2 * n).sum())',
          'moe = 1.96 * np.sqrt(',
          '    est * (1 - est) / n_eff)',
          'print(raw, est, n_eff, moe)',
          '# 0.575 0.54 357.1 0.052'
        ].join('\n'),
        lang: 'python'
      }
    },

    'st-forecast-uncertainty': {
      quiz: [
        { q: 'Why is the 95% prediction interval for next week much wider than a 95% CI for the mean?', o: ['It uses a higher confidence level', 'It also covers the noise of one single week, not just the uncertainty in the mean', 'It uses the normal instead of the t distribution', 'It is built from fewer weeks'], a: 1,
          why: 'The CI uses s/√n; the prediction interval uses s·√(1 + 1/n), because one week varies about as much as s around the mean.' },
        { q: 'Weekly demand has sd 10 and weeks are independent. The lead time is 9 weeks. What is the sd of total demand over the lead time?', o: ['30', '90', '10', 'About 3.3'], a: 0,
          why: 'Variances add: 9 × 10² = 900, so the sd is √900 = 30. The spread grows like √L, not L.' },
        { q: 'A lost sale costs 20 and a leftover unit costs 5. Which percentile of demand should you stock to?', o: ['The 50th', 'The 20th', 'The 95th', 'The 80th'], a: 3,
          why: 'Critical ratio = 20 / (20 + 5) = 0.8. Running out is four times as costly as a leftover, so you stock high.' },
        { q: 'Demand is roughly symmetric and you order exactly the point forecast. How often do you run out?', o: ['Almost never', 'About 5% of the time', 'About half the time', 'Always'], a: 2,
          why: 'The point forecast sits in the middle of the distribution, so demand is higher about 50% of the time.' }
      ],
      tryit: {
        task: 'A kettle sold <code>[40, 52, 47, 38, 55, 44, 49, 51]</code> units in the last 8 weeks. Lead time is 3 weeks, a lost sale costs 9 and a leftover 3. How many units should you order?',
        hint: 'mean × 3 and s × √3 give the lead-time demand. The critical ratio 9 / 12 = 0.75 gives z = <code>norm.ppf(0.75)</code>. Round up.',
        solution: [
          'import numpy as np',
          'from scipy import stats',
          '',
          'sales = np.array([40, 52, 47, 38,',
          '                  55, 44, 49, 51])',
          'mu, s = sales.mean(), sales.std(ddof=1)',
          'L = 3',
          'mu_L = L * mu               # 141',
          'sd_L = s * np.sqrt(L)       # 10.3',
          'cr = 9 / (9 + 3)            # 0.75',
          'z = stats.norm.ppf(cr)      # 0.674',
          'order = np.ceil(mu_L + z * sd_L)',
          'print(order)                # 148.0'
        ].join('\n'),
        lang: 'python'
      }
    },

    'st-misleading-stats': {
      quiz: [
        { q: 'Why should a bar chart start at zero?', o: ['Software requires it', 'It makes small numbers easier to read', 'Zero is the mean of the data', 'Readers compare bar lengths, so a cut axis exaggerates differences'], a: 3,
          why: 'On a 75–85% axis, 83% vs 78% became a bar 2.7× taller. From zero, the bars are nearly the same, which is the truth.' },
        { q: 'What is Simpson’s paradox?', o: ['Two variables are correlated without a causal link', 'A small sample gives an extreme result', 'A trend inside every group reverses when the groups are pooled', 'An average is pulled by outliers'], a: 2,
          why: 'Mosswell is better on city and on rural routes, yet worse overall, because it does mostly hard rural routes.' },
        { q: 'What is a fair way to compare the two partners?', o: ['Use the overall on-time rates', 'Compare within each route type, or apply both partners’ rates to the same route mix', 'Drop the rural routes', 'Compare the number of on-time deliveries'], a: 1,
          why: 'Holding the route mix fixed removes the mix effect: on a 50/50 mix Mosswell is 84.4% and Larkline 72.5%.' },
        { q: 'A headline says “late deliveries cut by 50%”. The rate went from 2% to 1%. What is the absolute change?', o: ['1 percentage point', '50 percentage points', '2 percentage points', '0.5 percentage points'], a: 0,
          why: 'Relative change is 50%, absolute change is 1 pp. Always give the base rate along with a relative change.' }
      ],
      tryit: {
        task: 'Two hospitals. A: mild cases 570 of 600 recover, severe 240 of 400. B: mild 196 of 200, severe 520 of 800. Compute each hospital’s overall recovery rate, the rates per severity, and the rates on a 50/50 mix. Which hospital is better?',
        hint: 'Build a DataFrame with one row per hospital and severity, then use <code>groupby</code>. For the 50/50 mix, average the two severity rates.',
        solution: [
          'import pandas as pd',
          '',
          'df = pd.DataFrame({',
          '    "hosp": ["A", "A", "B", "B"],',
          '    "sev": ["mild", "severe"] * 2,',
          '    "ok": [570, 240, 196, 520],',
          '    "n": [600, 400, 200, 800]})',
          'df["rate"] = df.ok / df.n',
          'g = df.groupby("hosp")[["ok", "n"]].sum()',
          'print(g.ok / g.n)      # A .81  B .716',
          'print(df.pivot(index="hosp",',
          '      columns="sev", values="rate"))',
          '# A .95 .60   B .98 .65',
          'print(df.groupby("hosp").rate.mean())',
          '# A .775  B .815 -> B is better'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
