/* AI track — quiz + Try-it for the REAL-WORLD lessons (realworld.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ai-churn-case': {
    quiz: [
      { q: 'An offer costs $10 and each leaver caught is worth $60. At threshold 0.3 you contact 9 members and catch 5 leavers. What is the profit?', o: ['$300', '$210', '$90', '$250'], a: 1,
        why: '60 × 5 − 10 × 9 = 300 − 90 = $210.' },
      { q: 'Why did the best threshold have <b>lower</b> accuracy than 0.5?', o: ['Accuracy was computed wrongly', 'Lower thresholds always give higher accuracy', 'Accuracy counts every error the same, but a missed leaver costs far more than a wasted offer', 'The model was retrained at 0.3'], a: 2,
        why: 'Accuracy treats a false alarm and a missed leaver as equal. The business does not, so the profit-maximising threshold accepts more false alarms.' },
      { q: 'What happens to <b>recall</b> as you lower the threshold?', o: ['It goes up or stays the same', 'It always goes down', 'It does not change', 'It equals precision'], a: 0,
        why: 'A lower threshold contacts more people, so it can only catch the same or more of the real leavers.' },
      { q: 'Before trusting the chosen threshold, what should Lumora do?', o: ['Nothing: the numbers are exact', 'Use 0.5, because it is standard', 'Raise the offer cost', 'Confirm it on new data, ideally with a control group that gets no offer'], a: 3,
        why: '12 members is a tiny sample, and offers change behaviour. Check on held-out months and measure real uplift with a control group.' }
    ],
    tryit: {
      task: 'Write <code>profit_curve(p, y, cost, gain)</code> that tries every distinct score in <code>p</code> as a threshold and returns the best <code>(threshold, profit)</code>. Profit is <code>gain × caught − cost × contacted</code>.',
      hint: 'Loop over <code>sorted(set(p), reverse=True)</code>. For each threshold count how many scores are ≥ it, and how many of those have <code>y == 1</code>.',
      solution: [
        'def profit_curve(p, y, cost, gain):',
        '    best = None',
        '    for t in sorted(set(p), reverse=True):',
        '        call = [pi >= t for pi in p]',
        '        n = sum(call)',
        '        tp = sum(c and yi for c, yi in zip(call, y))',
        '        profit = gain * tp - cost * n',
        '        if best is None or profit > best[1]:',
        '            best = (t, profit)',
        '    return best',
        '',
        'p = [.92, .85, .78, .71, .64, .55, .48, .41, .33, .26, .18, .09]',
        'y = [1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0]',
        'print(profit_curve(p, y, cost=10, gain=60))',
        '# (0.41, 220): finer than the 4 thresholds in the lesson'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ai-recommender': {
    quiz: [
      { q: 'In item-based filtering, when are two books “similar”?', o: ['They have similar titles', 'The same customers tend to buy both', 'They cost the same', 'They are in the same shop section'], a: 1,
        why: 'Similarity comes from co-purchases: the cosine between the two books’ buyer columns.' },
      { q: 'Viz has 3 buyers, DL has 2, and 2 customers bought both. What is their cosine similarity?', o: ['2 / 5 = 0.40', '2 / 3 = 0.67', '2 / √6 ≈ 0.82', '1.00'], a: 2,
        why: 'For 0/1 columns, cosine = shared / √(count₁ × count₂) = 2 / √(3 × 2) ≈ 0.82.' },
      { q: 'Why compare the recommender with a “most popular” list?', o: ['A model is only worth running if it beats a simple baseline', 'Popular lists are always wrong', 'To make the scores larger', 'Because cosine needs it'], a: 0,
        why: 'Best-sellers are cheap and often strong. Here the model reached 80% hit rate against 60%, so it earns its place.' },
      { q: 'A new customer has bought nothing yet. What does the code do?', o: ['Crashes with a division by zero', 'Recommends nothing', 'Shows random books', 'Falls back to the most popular books'], a: 3,
        why: 'All similarity scores are 0 for an empty history (cold start), so <code>recommend()</code> returns <code>popular()</code>.' }
    ],
    tryit: {
      task: 'Write <code>hit_rate(recs, test)</code>. <code>recs</code> maps each customer to their list of top-k suggestions, and <code>test</code> maps each customer to the book they actually bought next. Return the share of customers whose next book is in their list.',
      hint: 'Count <code>test[c] in recs[c]</code> over every customer in <code>test</code>, then divide by <code>len(test)</code>.',
      solution: [
        'def hit_rate(recs, test):',
        '    hits = sum(nxt in recs.get(c, []) for c, nxt in test.items())',
        '    return hits / len(test)',
        '',
        'recs = {"Gus": ["DL", "Stats"], "Hal": ["Viz", "DL"],',
        '        "Ivy": ["Cook", "Python"], "Jo": ["Viz", "Python"],',
        '        "Kim": ["Viz", "Stats"]}',
        'test = {"Gus": "DL", "Hal": "Viz", "Ivy": "Cook",',
        '        "Jo": "Viz", "Kim": "Cook"}',
        'print(hit_rate(recs, test))   # 0.8'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ai-leakage-debug': {
    quiz: [
      { q: 'Why was “collection calls” a leaky feature?', o: ['It had too many missing values', 'It is only recorded after a loan has already gone bad', 'It was not a number', 'It had too few distinct values'], a: 1,
        why: 'At application time no calls have happened yet. The feature secretly carries the answer.' },
      { q: 'Why did the random test split <b>not</b> reveal the problem?', o: ['The test set came from the same historical data, where calls were already filled in', 'The test set was too large', 'The model was overfitted', 'Accuracy cannot measure leakage'], a: 0,
        why: 'Train and test both held post-outcome values, so the leak worked on both. Only data shaped like real applications shows it.' },
      { q: 'Which of these is <b>also</b> a form of leakage?', o: ['Using fewer features', 'Training a smaller model', 'Fitting a scaler on the whole data set before splitting', 'Reporting precision and recall'], a: 2,
        why: 'Statistics from the test rows then flow into training. Fit preprocessing on the training split only.' },
      { q: 'After the fix, the model scores 83% on test and 83% live. What does that tell you?', o: ['The model is now overfitted', 'The offline score is now an honest estimate of production', 'You should add the calls feature back', 'Test and live sets are identical'], a: 1,
        why: 'Matching offline and live scores is what you want: a lower but true number you can plan with.' }
    ],
    tryit: {
      task: 'Write <code>leak_suspects(rows, target, known_at_decision)</code> that returns features <b>not</b> in <code>known_at_decision</code> which alone predict <code>target</code> with over 95% accuracy using the rule <code>value &gt; 0</code>.',
      hint: 'For each column other than the target, compute the share of rows where <code>(row[f] &gt; 0) == row[target]</code>.',
      solution: [
        'def leak_suspects(rows, target, known_at_decision):',
        '    feats = [f for f in rows[0] if f != target]',
        '    out = []',
        '    for f in feats:',
        '        acc = sum((r[f] > 0) == r[target] for r in rows) / len(rows)',
        '        if acc > 0.95 and f not in known_at_decision:',
        '            out.append((f, acc))',
        '    return out',
        '',
        'rows = [dict(late=0, calls=0, default=0), dict(late=3, calls=2, default=1),',
        '        dict(late=2, calls=1, default=1), dict(late=1, calls=0, default=0),',
        '        dict(late=1, calls=3, default=1), dict(late=1, calls=0, default=0)]',
        'print(leak_suspects(rows, "default", {"late"}))   # [(\'calls\', 1.0)]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ai-choose-model': {
    quiz: [
      { q: 'Which model had the highest AUC?', o: ['logreg', 'boosted', 'neural', 'They were equal'], a: 2,
        why: 'The neural network scored 0.89, just 0.01 above boosted trees. Rank alone did not decide the choice.' },
      { q: 'Why was the neural network ruled out before comparing value?', o: ['Its AUC was too low', 'It failed hard requirements: 65 ms p95 and no reasons for its flags', 'It was the most expensive', 'It was trained on different data'], a: 1,
        why: 'Gates come first: a model that breaks a hard limit is out whatever its score.' },
      { q: 'Each +0.01 AUC is worth $150 a month. Boosted gains 0.07 over logreg and costs $80 more a month. What is its net value?', o: ['$1,050', '$1,130', '$80', '$970'], a: 3,
        why: '7 × $150 = $1,050 of value, minus $80 extra running cost = $970 a month.' },
      { q: 'Why keep logistic regression after shipping boosted trees?', o: ['As a fallback and a baseline to compare against', 'Because it has the best AUC', 'To run both and average them', 'It is required by Python'], a: 0,
        why: 'A simple model is easy to switch to during outages or drift, and shows whether the complex one still adds value.' }
    ],
    tryit: {
      task: 'Write <code>choose(models, max_ms, value_per_point)</code>. Each model is a dict with <code>name, auc, ms, cost</code>. Drop models slower than <code>max_ms</code>, then return the name with the highest net value against the first model: <code>(auc − base_auc) × 100 × value_per_point − (cost − base_cost)</code>.',
      hint: 'Take <code>base = models[0]</code>, filter with a list comprehension, then use <code>max(ok, key=...)</code>.',
      solution: [
        'def choose(models, max_ms, value_per_point):',
        '    base = models[0]',
        '    def net(m):',
        '        gain = (m["auc"] - base["auc"]) * 100 * value_per_point',
        '        return round(gain - (m["cost"] - base["cost"]))',
        '    ok = [m for m in models if m["ms"] <= max_ms]',
        '    best = max(ok, key=net)',
        '    return best["name"], net(best)',
        '',
        'models = [dict(name="logreg", auc=0.81, ms=2, cost=40),',
        '          dict(name="boosted", auc=0.88, ms=9, cost=120),',
        '          dict(name="neural", auc=0.89, ms=65, cost=900)]',
        'print(choose(models, 50, 150))   # (\'boosted\', 970)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
