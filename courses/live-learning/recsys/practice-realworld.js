/* Recommender Systems track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lesson data in realworld.js. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-ab-test': {
    quiz: [
      { q: 'Offline, NDCG@10 rose from 0.312 to 0.372 (+19.2%), but the online CTR lift was +10.0%. What is the most likely reason for the gap?',
        o: ['NDCG cannot be compared between two models', 'The log only reflects what the old model showed, and clicks are inflated by position bias', 'Online tests always show about half of the offline gain', 'The new model was slower, so users clicked less'], a: 1,
        why: 'Logged data is produced by the old system: items it never showed have no clicks, and top slots collect clicks for being on top. The offline score is a useful filter, but only the online test measures the real effect. There is no fixed “half” rule.' },
      { q: 'Arm A: 1,750 clicks in 35,000 sessions. Arm B: 1,925 clicks in 35,000 sessions. What is the relative lift of B?',
        o: ['+0.5%', '+5.5%', '+19.2%', '+10.0%'], a: 3,
        why: 'CTRs are 5.00% and 5.50%. The relative lift is 5.50 / 5.00 − 1 = +10.0%. The +0.5 is the absolute gap in percentage points, not the relative lift.' },
      { q: 'The sample size works out to 12.5 days at 2,500 sessions per arm a day. How long should the test run?',
        o: ['14 days: round up to two full weeks', 'Exactly 12.5 days', 'Until p first drops below 0.05', '7 days, then double the traffic'], a: 0,
        why: 'Round up to whole weeks so every weekday and weekend is covered equally. Stopping when p first dips under 0.05 is peeking, and the plan is fixed before the test starts.' },
      { q: 'On day 7 of a planned 14-day test, B leads and p = 0.041. What do you do?',
        o: ['Stop and ship B: it is significant', 'Stop and keep A: the effect is too small', 'Keep running to day 14 and decide then', 'Restart the test with a new user split'], a: 2,
        why: 'The 0.05 level only holds if you look once, at the planned end. Checking repeatedly and stopping at the first p < 0.05 makes false wins much more likely. In the lesson the test ran to day 14 (p = 0.003).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>decide(a, b, rev, p95)</code> for the end of a test. <code>a</code> and <code>b</code> are <code>(sessions, clicks)</code>, <code>rev</code> and <code>p95</code> are <code>(A, B)</code> pairs. Return <code>"ship B"</code> only if B is significantly better (two-sided p &lt; 0.05) <b>and</b> both guardrails hold (revenue per session no more than 1% lower, p95 latency no more than 50 ms higher). Try the lesson numbers, then revenue <code>(182, 178)</code>.',
      hint: 'Use the pooled rate <code>p = (ca + cb) / (sa + sb)</code> for the standard error, <code>z = (rb - ra) / se</code> and <code>math.erfc(abs(z) / math.sqrt(2))</code> for the two-sided p-value. Check the primary metric first, then the guardrails.',
      solution: [
        'import math',
        '',
        'def decide(a, b, rev, p95, alpha=0.05):',
        '    (sa, ca), (sb, cb) = a, b',
        '    ra, rb = ca / sa, cb / sb',
        '    p = (ca + cb) / (sa + sb)',
        '    se = math.sqrt(p * (1 - p) * (1 / sa + 1 / sb))',
        '    z = (rb - ra) / se',
        '    pval = math.erfc(abs(z) / math.sqrt(2))',
        '    if pval >= alpha or rb <= ra:',
        '        return "keep A", round(z, 2), round(pval, 3)',
        '    if rev[1] < 0.99 * rev[0] or p95[1] - p95[0] > 50:',
        '        return "keep A: guardrail", round(z, 2), round(pval, 3)',
        '    return "ship B", round(z, 2), round(pval, 3)',
        '',
        '# call it once, at the planned end of the test',
        'print(decide((35_000, 1_750), (35_000, 1_925), (182, 184), (210, 238)))',
        '# (\'ship B\', 2.97, 0.003)',
        'print(decide((35_000, 1_750), (35_000, 1_925), (182, 178), (210, 238)))',
        '# (\'keep A: guardrail\', 2.97, 0.003)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-feedback-loop': {
    quiz: [
      { q: 'After 6 popularity-only rounds the views were A 3,000, B 1,800, C 1,200 and 0 for the other five items. What is the catalogue coverage?',
        o: ['3%', '37.5%', '62.5%', '100%'], a: 1,
        why: '3 of the 8 items were ever shown: 3 / 8 = 37.5%. The five tail items had no views at all.' },
      { q: 'Item G has the best true CTR (9%) but stays last. Why?',
        o: ['Its CTR is too low to be ranked', 'The Gini coefficient pushes it down', 'Popular items are always better', 'It is never shown, so it can never collect the clicks that would raise its rank'], a: 3,
        why: 'The model ranks by clicks, and clicks only come from views. With zero views G has zero new clicks, so the loop never gives it a chance. This is the core of the feedback loop.' },
      { q: 'Slot 3 gets 200 of every 1,000 views (20%). With inverse propensity weighting, how much does one click in slot 3 count?',
        o: ['0.2', '2', '5', '20'], a: 2,
        why: 'The weight is 1 / P(seen) = 1 / 0.2 = 5. A click in slot 1 (50% of views) counts 1 / 0.5 = 2. Low-exposure clicks count more, to correct for how rarely they were shown.' },
      { q: 'With an exploration slot, coverage went from 37.5% to 100%, Gini from 0.70 to 0.575, and new clicks from 282 to 290. What does this show?',
        o: ['Exposure became more even, and here exploring did not cost clicks', 'Exploration always increases total clicks', 'A lower Gini means a lower CTR', 'Coverage does not matter once Gini is known'], a: 0,
        why: 'Every item was seen and views were spread more evenly. In this example the tail items it tried (like G and H) were good, so clicks even rose. In practice exploration can cost a little in the short term, so keep ε small and measure it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>report(seen)</code> that takes the views per item (a dict) and returns the catalogue coverage, the Gini of exposure and the share of views of the most-shown item. Run it on both runs from the lesson: popularity only, and with the exploration slot.',
      hint: 'Coverage is the share of items with views above 0. For Gini, sort the views and use <code>2 * sum((i + 1) * x) / (n * total) - (n + 1) / n</code>.',
      solution: [
        'def report(seen):',
        '    views = list(seen.values())',
        '    cover = sum(v > 0 for v in views) / len(views)',
        '    xs, n = sorted(views), len(views)',
        '    cum = sum((i + 1) * x for i, x in enumerate(xs))',
        '    gini = 2 * cum / (n * sum(xs)) - (n + 1) / n',
        '    top = max(views) / sum(views)',
        '    return round(cover, 3), round(gini, 3), round(top, 2)',
        '',
        'pop = {"A": 3000, "B": 1800, "C": 1200, "D": 0,',
        '       "E": 0, "F": 0, "G": 0, "H": 0}',
        'exp = {"A": 3000, "B": 1800, "C": 200, "D": 200,',
        '       "E": 200, "F": 200, "G": 200, "H": 200}',
        'print(report(pop))   # (0.375, 0.7, 0.5)',
        'print(report(exp))   # (1.0, 0.575, 0.5)',
        '# the top item still gets half of all views:',
        '# exploration spreads the rest, it does not flatten everything'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-japan-shop': {
    quiz: [
      { q: 'Sencha is in 5 baskets, and 3 of them also hold Wagashi. Wagashi is in 3 of all 8 baskets. What is the lift of Sencha → Wagashi?',
        o: ['0.6', '1.0', '1.6', '3.0'], a: 2,
        why: 'Confidence = 3 / 5 = 0.6. Wagashi’s usual rate = 3 / 8 = 0.375. Lift = 0.6 / 0.375 = 1.6: a Sencha buyer is 1.6 times as likely to buy Wagashi. 0.6 is the confidence, not the lift.' },
      { q: 'When should Hanamori Market run its A/B test?',
        o: ['In December, when traffic is highest', 'In a calm month such as October, both arms at the same time, then re-check at the next peak', 'Control in July and the new model in December', 'Over a long weekend, to finish quickly'], a: 1,
        why: 'Gift seasons change traffic and behaviour. Both arms must run at the same time; a calm month gives a clean read, and the team watches the model again at the next peak. Comparing different months confuses the season with the model.' },
      { q: 'Revenue per session rose from ¥96.00 to ¥104.94. With 1.2M sessions a month, about how much extra revenue is that per month?',
        o: ['About ¥10.7M', 'About ¥1.07M', 'About ¥8.9M', 'About ¥125.9M'], a: 0,
        why: '1,200,000 × (104.94 − 96.00) = 1,200,000 × 8.94 = ¥10,728,000, about ¥10.7M. This is an estimate at current traffic; seasons will move it.' },
      { q: 'Which approach to customers’ personal data fits the case best? (General education, not legal advice.)',
        o: ['Use all the data first, and write the privacy notice after launch', 'Point-programme data is outside privacy rules because members signed up', 'Share member purchase histories with partners to improve the recommendations', 'Collect only what the recommender needs, state the purpose of use, keep it secure, and check the details with a legal expert'], a: 3,
        why: 'As of 2026, Japan’s APPI applies to businesses that handle personal information, including loyalty-programme data. Designing for privacy from the start (minimal data, a stated purpose, security, care with third parties) is the sound path; a legal expert confirms the details.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>bought_together(baskets, item, k=3)</code> that returns the top <code>k</code> partner items for <code>item</code> with the count, confidence and lift. Run it on the 8 baskets from the lesson for <code>"sencha"</code>. Which partner would you show first, and which one should not be shown at all?',
      hint: 'Count every item over all baskets with <code>collections.Counter</code>. Keep the baskets that contain <code>item</code>, count their other items, then confidence = both / baskets with item and lift = confidence / (count of other / all baskets).',
      solution: [
        'from collections import Counter',
        '',
        'def bought_together(baskets, item, k=3):',
        '    n = len(baskets)',
        '    count = Counter(x for b in baskets for x in b)',
        '    has = [b for b in baskets if item in b]',
        '    pair = Counter(x for b in has for x in b if x != item)',
        '    rows = []',
        '    for other, both in pair.items():',
        '        conf = both / len(has)',
        '        lift = conf / (count[other] / n)',
        '        rows.append((other, both, round(conf, 2), round(lift, 2)))',
        '    rows.sort(key=lambda r: (-r[2], -r[3]))',
        '    return rows[:k]',
        '',
        'baskets = [{"sencha", "wagashi"}, {"sencha", "wagashi", "gift box"},',
        '           {"sencha", "gift box"}, {"rice", "miso"},',
        '           {"sencha", "wagashi"}, {"towels", "gift box"},',
        '           {"rice", "miso", "sencha"}, {"miso"}]',
        'for row in bought_together(baskets, "sencha"):',
        '    print(row)',
        '# (\'wagashi\', 3, 0.6, 1.6)   show first',
        '# (\'gift box\', 2, 0.4, 1.07)',
        '# (\'rice\', 1, 0.2, 0.8)      lift < 1: skip it'
      ].join('\n'),
      lang: 'python'
    }
  }
});
