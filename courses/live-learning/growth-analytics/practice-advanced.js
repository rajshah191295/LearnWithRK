/* Growth & Product Analytics track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional; prices are example prices. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ga-ab-test': {
    quiz: [
      { q: 'A converts at 10.0% and B at 11.5%, with p ≈ 0.03. What does the p-value mean?', o: ['There is a 97% chance B is better', 'B is 3% better', 'If B changed nothing, a gap this big would appear about 3% of the time', 'The test needs 3% more users'], a: 2,
        why: 'A p-value is about the data under "no difference". It is not the probability that B is better.' },
      { q: 'The 95% interval for B − A is +0.14 to +2.86 points. What is the honest summary?', o: ['B wins by exactly 1.5 points', 'B probably helps, but the lift could be tiny', 'The result is useless', 'B is worse'], a: 1,
        why: 'The interval excludes zero, so a real lift is likely, but anything from almost nothing to almost 3 points fits the data.' },
      { q: 'The team checks the test every day and stops on day 3 when p dips under 0.05. What is the problem?', o: ['Peeking inflates the chance of a false win', 'Nothing, faster is better', 'Day 3 is a weekend', 'p-values cannot change over time'], a: 0,
        why: 'With many looks, chance alone crosses 0.05 far more than 5% of the time. Fix the sample size or use a sequential method.' },
      { q: 'You planned a 50/50 split but got 4,300 vs 3,700 users. What is this?', o: ['A good sign of a big effect', 'Normal noise to ignore', 'A power problem', 'A sample ratio mismatch: investigate before trusting the result'], a: 3,
        why: 'With thousands of users a 50/50 split should be very close. A large imbalance usually means a bug in assignment or tracking.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A pricing-page test has A: 6,000 visitors, 300 purchases; B: 6,000 visitors, 354 purchases. Compute both rates, the z-score, the two-sided p-value and a 95% interval for the difference.',
      hint: 'Pooled rate for the standard error of z; unpooled rates for the interval. erfc(|z| / √2) gives the two-sided p-value.',
      solution: 'from math import sqrt, erfc\nnA, cA, nB, cB = 6000, 300, 6000, 354\npA, pB = cA / nA, cB / nB                    # 5.0% 5.9%\np = (cA + cB) / (nA + nB)\nz = (pB - pA) / sqrt(p * (1 - p) * (1 / nA + 1 / nB))\nprint(round(z, 2), round(erfc(abs(z) / sqrt(2)), 3))   # 2.17 0.03\nse = sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)\nprint(f"{pB - pA - 1.96 * se:.2%} to {pB - pA + 1.96 * se:.2%}")  # 0.09% to 1.71%',
      lang: 'python'
    }
  },
  'ga-ltv-cac': {
    quiz: [
      { q: '¥600 a month, 80% margin, 5% monthly churn. What is the simple LTV?', o: ['¥12,000', '¥9,600', '¥4,800', '¥600'], a: 1,
        why: 'Monthly margin ¥480 ÷ churn 0.05 = ¥9,600, the same as ¥480 × an average 20-month lifetime.' },
      { q: 'Influencer CAC is ¥7,200. What is its payback period?', o: ['15 months', '6.25 months', '12 months', '1.33 months'], a: 0,
        why: 'Payback = CAC ÷ monthly margin = ¥7,200 ÷ ¥480 = 15 months. 1.33 is the LTV/CAC ratio.' },
      { q: 'Which change raises LTV the most here?', o: ['Cutting CAC on search ads', 'Adding a new ad channel', 'Increasing referrals', 'Cutting monthly churn from 5% to 4%'], a: 3,
        why: 'Churn 4% gives ¥480 ÷ 0.04 = ¥12,000 (+25%). CAC changes affect the ratio, not the lifetime value itself.' },
      { q: 'Why can the simple formula overstate LTV?', o: ['It uses margin', 'It ignores CAC', 'It assumes churn stays flat, but early churn is usually higher', 'It counts months'], a: 2,
        why: 'Many products lose most users early. Summing real cohort margin over a capped horizon is more reliable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A language-learning app charges ¥980 a month with 70% margin and 6% monthly churn. Compute monthly margin, LTV, and for CACs of ¥4,000 and ¥9,000 the LTV/CAC ratio and payback months.',
      hint: 'LTV = monthly margin ÷ churn; payback = CAC ÷ monthly margin.',
      solution: 'price, margin, churn = 980, 0.70, 0.06\ncontrib = price * margin            # ¥686 per month\nltv = contrib / churn               # about ¥11,433\nprint(round(contrib), round(ltv))\nfor cac in (4000, 9000):\n    print(cac, round(ltv / cac, 2), round(cac / contrib, 1))\n# 4000 2.86 5.8 | 9000 1.27 13.1',
      lang: 'python'
    }
  },
  'ga-simpson': {
    quiz: [
      { q: 'Total conversion rose from 12.5% to 17.5%, but organic fell 20% → 19% and paid fell 5% → 4%. What happened?', o: ['A tracking bug', 'The product improved', 'The mix shifted toward organic users, who convert better', 'Paid users improved'], a: 2,
        why: 'Organic share went from 50% to 90%. A weighted average rises when weight moves to the better group, even if every group slips.' },
      { q: 'What is December\'s conversion on November\'s 50/50 mix?', o: ['11.5%', '17.5%', '12.5%', '19%'], a: 0,
        why: '0.5 × 19% + 0.5 × 4% = 11.5%: like for like, conversion fell one point.' },
      { q: 'What is this effect called?', o: ['Survivorship bias', 'Regression to the mean', 'The novelty effect', 'Simpson\'s paradox'], a: 3,
        why: 'Simpson\'s paradox: a trend inside every group reverses when the groups are combined with changing weights.' },
      { q: 'What should the monthly report show?', o: ['Only the headline total', 'The headline and a mix-adjusted, segmented view', 'Only the best segment', 'Nothing until the paradox goes away'], a: 1,
        why: 'Both numbers are true; together they show that the audience changed while the product slightly worsened.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Trial-to-paid by platform: Q1 iOS 2,000 trials / 400 paid, Android 2,000 / 200; Q2 iOS 1,000 / 190, Android 3,000 / 270. Print the totals, each platform\'s rate, and Q2 on Q1\'s mix. Did the product get better?',
      hint: 'Compute each segment rate, then weight Q2\'s rates by Q1\'s shares (50/50).',
      solution: 'Q1 = {"ios": (2000, 400), "android": (2000, 200)}\nQ2 = {"ios": (1000, 190), "android": (3000, 270)}\ntotal = lambda q: sum(c for _, c in q.values()) / sum(n for n, _ in q.values())\nprint(f"{total(Q1):.1%} -> {total(Q2):.1%}")   # 15.0% -> 11.5%\nfor p in Q1:\n    print(p, f"{Q1[p][1] / Q1[p][0]:.1%} -> {Q2[p][1] / Q2[p][0]:.1%}")\n# ios 20.0% -> 19.0% | android 10.0% -> 9.0%\nprint(f"{0.5 * 0.19 + 0.5 * 0.09:.1%}")        # 14.0%: both segments fell, mix made it look worse',
      lang: 'python'
    }
  }
});
