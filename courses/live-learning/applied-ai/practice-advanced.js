/* Applied AI track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'churn-prediction': {
    quiz: [
      { q: 'Member A has churn risk 0.90, yearly value $100 and a 10% chance the offer works. The offer costs $20. What is the expected gain?',
        o: ['$90', '−$11', '$9', '$70'], a: 1,
        why: '0.90 × $100 × 0.10 = $9 expected saving, minus the $20 offer = −$11. The offer loses money on A.' },
      { q: 'Why can targeting the <b>riskiest</b> customers waste a retention budget?',
        o: ['Risky customers always stay anyway', 'The churn model is never accurate for them', 'Many of them will leave whatever you do, or are worth little', 'Offers are more expensive for risky customers'], a: 2,
        why: 'Risk alone ignores value and persuadability. A customer who is almost certainly leaving and would not respond to an offer gives a poor return.' },
      { q: 'What does <b>uplift</b> mean in a retention campaign?',
        o: ['The extra chance a customer stays because of the offer', 'The customer’s churn risk', 'The increase in price after renewal', 'The share of customers who open the email'], a: 0,
        why: 'Uplift is the causal effect of the treatment: P(stay with offer) − P(stay without offer).' },
      { q: 'How do you measure the real value of the campaign?',
        o: ['Count how many offers were sent', 'Compare churn in a random control group without offers to churn in the treated group', 'Check the churn model’s accuracy on last year’s data', 'Ask customers whether they liked the offer'], a: 1,
        why: 'Only a randomised control group shows how many customers would have stayed anyway, so the difference is the effect you caused.' }
    ],
    tryit: {
      task: 'Write <code>pick_offers(members, cost, budget)</code> that returns the ids of the members to target, ranked by expected gain = risk × value × uplift − cost, skipping members with gain ≤ 0. With the lesson’s data (risk = 0.10 + 0.02 × idle days), it should return <code>["B", "D", "C"]</code>.',
      hint: 'Compute the gain for each member, sort by gain descending, filter out gains ≤ 0, then slice to the budget.',
      solution: [
        'def pick_offers(members, cost=20, budget=3):',
        '    def gain(m):',
        '        risk = 0.10 + 0.02 * m["idle"]',
        '        return risk * m["value"] * m["uplift"] - cost',
        '    ranked = sorted(members, key=gain, reverse=True)',
        '    return [m["id"] for m in ranked if gain(m) > 0][:budget]',
        '',
        'rows = [("A", 40, 100, .10), ("B", 30, 600, .40), ("C", 25, 200, .30),',
        '        ("D", 15, 900, .35), ("E", 5, 300, .50), ("F", 35, 150, .20)]',
        'members = [dict(id=i, idle=d, value=v, uplift=u) for i, d, v, u in rows]',
        'print(pick_offers(members))     # [\'B\', \'D\', \'C\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'predictive-maintenance': {
    quiz: [
      { q: 'Why use a 7-day <b>rolling mean</b> of the vibration instead of the latest reading?',
        o: ['It is required by the sensor', 'It smooths out daily noise so a real change in level stands out', 'It makes the readings smaller', 'It predicts the exact failure day'], a: 1,
        why: 'Single readings jump around. Averaging over a window shows the underlying level, and the trend shows how fast it is changing.' },
      { q: 'A breakdown costs $20,000 and a planned repair $3,000. Above which failure probability is repairing worth it?',
        o: ['5%', '50%', '15%', '30%'], a: 2,
        why: 'Break-even when p × 20,000 = 3,000, so p = 3,000 / 20,000 = 15%.' },
      { q: 'If we wait until Saturday, there is a 6% chance the motor fails first. The Saturday repair costs $800. What is the expected cost?',
        o: ['$1,952', '$800', '$1,200', '$2,000'], a: 0,
        why: '0.06 × $20,000 + 0.94 × $800 = $1,200 + $752 = $1,952. (In the lesson the chance was 8%, giving $2,336.)' },
      { q: 'Why was Saturday cheaper than repairing today?',
        o: ['The motor is safer on weekends', 'The model is more accurate on Saturdays', 'Breakdowns cannot happen at weekends', 'The line is idle, so a planned repair costs far less, which outweighs the small extra risk of waiting'], a: 3,
        why: 'The planned cost drops from $3,000 to $800 at the weekend. Waiting adds 8% × $20,000 of risk, but the total is still the lowest.' }
    ],
    tryit: {
      task: 'Write <code>best_day(before, planned, breakdown)</code> that returns the index of the day with the lowest expected cost, plus that cost. Expected cost of day d = before[d] × breakdown + (1 − before[d]) × planned[d]. With the lesson’s data it should return <code>(5, 2336.0)</code>.',
      hint: 'Build the list of costs with <code>zip(before, planned)</code>, then use <code>min(range(len(cost)), key=cost.__getitem__)</code>.',
      solution: [
        'def best_day(before, planned, breakdown):',
        '    cost = [f * breakdown + (1 - f) * c',
        '            for f, c in zip(before, planned)]',
        '    d = min(range(len(cost)), key=cost.__getitem__)',
        '    return d, round(cost[d], 2)',
        '',
        'before = [0, .01, .02, .04, .06, .08, .12]',
        'planned = [3000] * 5 + [800] * 2',
        'print(best_day(before, planned, 20000))   # (5, 2336.0)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'dynamic-pricing': {
    quiz: [
      { q: 'Demand is rooms = 240 − 1.5 × price. How many rooms are booked at $100?',
        o: ['140', '90', '150', '60'], a: 1,
        why: '240 − 1.5 × 100 = 240 − 150 = 90 rooms.' },
      { q: 'Why does profit peak at a <b>higher</b> price ($100) than revenue ($80)?',
        o: ['Each room costs $40, so selling fewer rooms at a higher margin earns more', 'Revenue is always lower than profit', 'The demand curve is wrong above $80', 'Guardrails push prices up'], a: 0,
        why: 'Revenue ignores unit cost. With a $40 cost per room, the margin of each extra sale shrinks faster, so the best profit sits at a higher price.' },
      { q: 'Price elasticity at $100 is −1.67. What does that mean?',
        o: ['Raising the price by 1% raises bookings by 1.67%', 'The price can change by at most 1.67% per day', 'Raising the price by 1% loses about 1.67% of bookings', 'Profit falls by $1.67 per room'], a: 2,
        why: 'Elasticity = % change in quantity ÷ % change in price. |e| &gt; 1 means demand is elastic: bookings react strongly.' },
      { q: 'The best event price is $120 but yesterday’s price was $100, with a 10% daily change limit. What is today’s price?',
        o: ['$120', '$100', '$130', '$110'], a: 3,
        why: 'The guardrail caps the move at +10% of $100, so today is $110; tomorrow it can reach $120.' }
    ],
    tryit: {
      task: 'Write <code>best_price(a, b, cost, grid)</code> that returns the price in <code>grid</code> with the highest profit (price − cost) × (a + b × price). Then write <code>guard(new, old, lo, hi, step)</code>. Check: <code>best_price(240, -1.5, 40, range(70, 141, 10))</code> is 100, <code>best_price(300, -1.5, 40, …)</code> is 120, and <code>guard(120, 100, 70, 140, 0.10)</code> is 110.',
      hint: '<code>max(grid, key=lambda p: (p - cost) * (a + b * p))</code>. For the guard, clamp to [lo, hi] first, then to [old × (1 − step), old × (1 + step)].',
      solution: [
        'def best_price(a, b, cost, grid):',
        '    return max(grid, key=lambda p: (p - cost) * (a + b * p))',
        '',
        'def guard(new, old, lo=70, hi=140, step=0.10):',
        '    new = min(max(new, lo), hi)',
        '    return min(max(new, old * (1 - step)), old * (1 + step))',
        '',
        'grid = range(70, 141, 10)',
        'print(best_price(240, -1.5, 40, grid))   # 100',
        'print(best_price(300, -1.5, 40, grid))   # 120',
        'print(round(guard(120, 100), 2))         # 110.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
