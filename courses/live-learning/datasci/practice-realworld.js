/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dsc-cohort-retention': {
    quiz: [
      { q: 'In a retention triangle, what does one <b>row</b> show?', o: ['All cohorts in one calendar month', 'One signup cohort followed month by month', 'All customers of one age group', 'The total number of active customers'], a: 1,
        why: 'A row is one cohort ageing. A column compares cohorts at the same age, and a diagonal is one calendar month.' },
      { q: 'Month-1 retention is 61–63% for January to March and 36–38% from April on. In April, older cohorts kept normal rates. What does this point to?', o: ['A site-wide outage in April', 'Random noise', 'A change in who signed up from April (a cohort effect)', 'A bug in the pivot table'], a: 2,
        why: 'An event that hit everyone would show up along the April diagonal. Here only the new rows are weak, so look at acquisition: the free-box promo.' },
      { q: 'March had 400 signups and 200 paying at month 2. April had 800 signups (all got a $20 free box) and 232 paying at month 2. What is the cost per <b>extra</b> paying customer?', o: ['$20', '$40', '$69', '$500'], a: 3,
        why: 'Extra payers: 232 − 200 = 32. Cost: 800 × $20 = $16,000. $16,000 / 32 = $500.' },
      { q: 'Why is the growing total of signups a misleading success metric here?', o: ['Signups are always counted twice', 'A big new cohort hides that each cohort keeps fewer customers', 'Signups cannot be grouped by month', 'Retention only matters for old customers'], a: 1,
        why: 'Totals mix cohorts of different sizes and ages. Cohort rates compare like with like.' }
    ],
    tryit: {
      task: 'Write <code>retention(active)</code> that takes a dict <code>{cohort: [customers at M0, M1, ...]}</code> and returns the same shape with each value divided by the cohort’s M0 count, rounded to 2 decimals. Then print the month-1 column.',
      hint: 'Loop over <code>active.items()</code>; the first number of each list is the cohort size.',
      solution: [
        'def retention(active):',
        '    return {c: [round(n / a[0], 2) for n in a]',
        '            for c, a in active.items()}',
        '',
        'active = {"Jan": [400, 248, 204], "Feb": [500, 315, 260],',
        '          "Mar": [400, 244, 200], "Apr": [800, 304, 232],',
        '          "May": [700, 252]}',
        'ret = retention(active)',
        'print({c: r[1] for c, r in ret.items()})',
        '# {\'Jan\': 0.62, \'Feb\': 0.63, \'Mar\': 0.61, \'Apr\': 0.38, \'May\': 0.36}'
      ].join('\n'),
      lang: 'python'
    }
  },
  'dsc-kpi-dashboard': {
    quiz: [
      { q: 'Conversion fell from 5.00% to 3.85%. What should you check <b>first</b>?', o: ['Whether checkout is broken', 'The numerator and denominator separately (orders and sessions)', 'Whether to retrain a model', 'The colour of the chart'], a: 1,
        why: 'Orders actually rose (250 → 308). The rate fell because sessions grew faster (5,000 → 8,000).' },
      { q: 'Every channel’s conversion rose, but the total fell. What is this called?', o: ['Simpson’s paradox, caused by a mix shift', 'Overfitting', 'Data leakage', 'Regression to the mean'], a: 0,
        why: 'The share of low-converting social traffic went from 20% to 50%, which pulls the blended rate down.' },
      { q: 'How is the <b>rate effect</b> computed in the lesson?', o: ['New shares × new rates', 'Old shares × (new rate − old rate), summed over channels', '(New share − old share) × old rate', 'Total orders ÷ total sessions'], a: 1,
        why: 'It answers: what if traffic had not changed? Rate effect + mix effect add up to the total change exactly.' },
      { q: 'What dashboard change prevents the next false alarm?', o: ['Show only the total conversion rate, bigger', 'Remove conversion from the dashboard', 'Show conversion by channel next to the traffic mix, with counts', 'Round the rate to whole percent'], a: 2,
        why: 'Segment rates plus the mix let readers see at once whether a move comes from performance or from traffic.' }
    ],
    tryit: {
      task: 'Write <code>decompose(w1, w2)</code>. Each week is a dict <code>{channel: (sessions, orders)}</code>. Return the total change in conversion, the rate effect and the mix effect, all in percentage points rounded to 2 decimals.',
      hint: 'Compute each channel’s rate <code>o / s</code> and share <code>s / total sessions</code> for both weeks. Rate = Σ share1 × (rate2 − rate1); mix = Σ (share2 − share1) × rate2.',
      solution: [
        'def decompose(w1, w2):',
        '    def stats(w):',
        '        tot = sum(s for s, o in w.values())',
        '        return {c: (s / tot, o / s) for c, (s, o) in w.items()}',
        '    a, b = stats(w1), stats(w2)',
        '    cr = lambda w: sum(o for s, o in w.values()) / sum(s for s, o in w.values())',
        '    rate = sum(a[c][0] * (b[c][1] - a[c][1]) for c in a)',
        '    mix = sum((b[c][0] - a[c][0]) * b[c][1] for c in a)',
        '    pp = lambda v: round(v * 100, 2)',
        '    return pp(cr(w2) - cr(w1)), pp(rate), pp(mix)',
        '',
        'w1 = {"search": (4000, 240), "social": (1000, 10)}',
        'w2 = {"search": (4000, 260), "social": (4000, 48)}',
        'print(decompose(w1, w2))   # (-1.15, 0.44, -1.59)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'dsc-data-quality': {
    quiz: [
      { q: 'Revenue jumps 25% overnight and nothing launched. What is the best first assumption?', o: ['It is a real business win: announce it', 'It may be a data issue: check row counts and keys first', 'The model needs retraining', 'Customers changed timezone'], a: 1,
        why: 'Sudden, unexplained jumps are usually pipeline changes. Prove the data is right before you explain the business.' },
      { q: 'An orders table is joined to an addresses table where some customers have two addresses. What happens to summed revenue?', o: ['Nothing, joins never change sums', 'It drops, because rows are removed', 'It grows, because those orders are copied once per address', 'It becomes NaN'], a: 2,
        why: 'This is a join fan-out: each matching address produces its own row, so the order amount is counted twice.' },
      { q: 'What does <code>merge(..., validate="many_to_one")</code> do?', o: ['Removes duplicate rows silently', 'Raises an error if a key on the right side appears more than once', 'Sorts the result', 'Makes the join faster'], a: 1,
        why: 'It checks the cardinality you expect. If the right table has duplicate keys, pandas stops with an error instead of multiplying rows.' },
      { q: 'Which check would have stopped this incident <b>before</b> the dashboard published?', o: ['A check that the dashboard loads', 'Row count after the join equals row count of orders, and order_id is unique', 'A spell check on column names', 'Checking that revenue is a number'], a: 1,
        why: '1,290 rows after the join versus 1,040 orders, or a non-unique order_id, would have failed loudly.' }
    ],
    tryit: {
      task: 'Write <code>check_join(left, right, key)</code> for lists of dicts. It returns the joined rows, but raises <code>ValueError</code> if any key appears more than once in <code>right</code> (a fan-out risk).',
      hint: 'Count keys in <code>right</code> with <code>collections.Counter</code>, then build a dict from key to row.',
      solution: [
        'from collections import Counter',
        '',
        'def check_join(left, right, key):',
        '    dup = [k for k, n in Counter(r[key] for r in right).items() if n > 1]',
        '    if dup:',
        '        raise ValueError(f"fan-out: {dup} appear more than once")',
        '    by_key = {r[key]: r for r in right}',
        '    return [{**l, **by_key.get(l[key], {})} for l in left]',
        '',
        'orders = [{"id": 1001, "customer": "c7", "amount": 40},',
        '          {"id": 1002, "customer": "c9", "amount": 55}]',
        'addr = [{"customer": "c7", "city": "Leeds"},',
        '        {"customer": "c9", "city": "York"},',
        '        {"customer": "c9", "city": "Hull"}]',
        'check_join(orders, addr, "customer")',
        '# ValueError: fan-out: [\'c9\'] appear more than once'
      ].join('\n'),
      lang: 'python'
    }
  },
  'dsc-presenting': {
    quiz: [
      { q: 'What should the <b>headline</b> of a decision slide be?', o: ['The topic, such as “Q2 cohort analysis”', 'The recommendation in one sentence', 'The name of the method', 'A list of every metric'], a: 1,
        why: 'Lead with the answer. The rest of the slide is evidence for it.' },
      { q: 'Which version uses the audience’s units?', o: ['Month-1 retention fell 25 points', 'p &lt; 0.05 on a two-proportion test', '+400 signups but only +32 paying customers, at $500 each', 'The pivot table has 21 cells'], a: 2,
        why: 'Leaders decide in money and customers. Percentage points and test statistics belong in the appendix.' },
      { q: 'Why does the slide say “one promo cohort at month 2; May at month 1 agrees”?', o: ['To fill space', 'To show how sure the analyst is and what supports the claim', 'To hide the weak data', 'Because the chart is wrong'], a: 1,
        why: 'Saying how much data stands behind a claim builds trust and tells the audience what could still change.' },
      { q: 'Where do the retention triangle and the query go?', o: ['In the headline', 'Nowhere: delete them', 'In an appendix, for anyone who asks', 'In the ask'], a: 2,
        why: 'Details still matter for checking the work, but they should not compete with the one message.' }
    ],
    tryit: {
      task: 'Write <code>summary(size, paid, promo, base, box_cost)</code> that returns a dict with a <code>headline</code> (extra signups, extra payers, cost per extra payer) and an <code>ask</code>, using the cohort numbers from the lesson.',
      hint: 'Extra signups = size[promo] − size[base]; extra payers = paid[promo] − paid[base]; cost = size[promo] × box_cost.',
      solution: [
        'def summary(size, paid, promo, base, box_cost):',
        '    extra_s = size[promo] - size[base]',
        '    extra_p = paid[promo] - paid[base]',
        '    per = size[promo] * box_cost / extra_p',
        '    return {',
        '        "headline": f"Stop the free box: +{extra_s} signups, "',
        '                    f"+{extra_p} payers, ${per:,.0f} each",',
        '        "ask": "End the promo; test a smaller offer",',
        '    }',
        '',
        'size = {"Mar": 400, "Apr": 800}',
        'paid = {"Mar": 200, "Apr": 232}   # paying at month 2',
        'print(summary(size, paid, "Apr", "Mar", 20)["headline"])',
        '# Stop the free box: +400 signups, +32 payers, $500 each'
      ].join('\n'),
      lang: 'python'
    }
  }
});
