/* Fine-Tuning track — practice for the real-world lessons (quiz + try it). Builder B. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ft-classifier': {
    quiz: [
      { q: 'Why split ticket data by date (train on Jan–Sep, test on October)?', o: ['It is faster', 'It matches real use and keeps repeated threads out of the test set', 'It gives more training data', 'Random splits are not allowed'], a: 1,
        why: 'The model will see future tickets. A time split tests exactly that and avoids near-copies of the same thread in train and test.' },
      { q: 'Overall accuracy is 93%, but “tech” recall is 82%. What does that tell you?', o: ['Nothing — 93% is good', 'One queue is weak; read its errors', 'The test set is too big', 'Lower the threshold'], a: 1,
        why: 'Averages hide weak classes. Per-class recall points at where to fix labels or add data.' },
      { q: 'With a 0.80 confidence threshold, 440 of 500 tickets are auto-routed with 432 correct. What is the auto-routed accuracy?', o: ['86.4%', '88.0%', '93.0%', '98.2%'], a: 3,
        why: '432 / 440 = 98.2%. The 60 unsure tickets go to a person instead of being guessed.' },
      { q: 'What should the fine-tuned classifier be compared against before launch?', o: ['Random guessing', 'A big model with a good prompt on the same test tickets', 'Its training accuracy', 'Last year’s ticket volume'], a: 1,
        why: 'The prompted model is the cheapest serious alternative. The fine-tune must beat it on the same held-out tickets.' }
    ],
    tryit: {
      task: 'Given predictions as <code>(queue, confidence, correct)</code> tuples, write <code>route_stats(preds, th)</code> that returns how many are auto-routed (confidence ≥ th) and the accuracy of those. Try th = 0.8 on <code>[("tech", .95, True), ("bill", .62, False), ("ship", .88, True), ("acct", .81, False), ("bill", .99, True)]</code>.',
      hint: 'Filter with <code>[p for p in preds if p[1] &gt;= th]</code>, then count the ones whose third item is True.',
      solution: [
        'def route_stats(preds, th):',
        '    auto = [p for p in preds if p[1] >= th]',
        '    ok = sum(1 for p in auto if p[2])',
        '    return len(auto), ok / len(auto)',
        '',
        'preds = [("tech", .95, True),',
        '         ("bill", .62, False),',
        '         ("ship", .88, True),',
        '         ("acct", .81, False),',
        '         ("bill", .99, True)]',
        'print(route_stats(preds, 0.8))',
        '# (4, 0.75)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ft-brand-voice': {
    quiz: [
      { q: 'What is fine-tuning good at in this case?', o: ['Knowing today’s prices', 'Tone, length, structure and sign-off — the voice', 'Looking up order status', 'Replacing the brand team'], a: 1,
        why: 'Fine-tuning shapes form and style. Facts that change belong in a lookup or retrieval at request time.' },
      { q: 'Why were 210 replies with prices removed from the training data?', o: ['They were too long', 'Prices go stale and the model would repeat old ones', 'They had typos', 'To make training faster'], a: 1,
        why: 'Whatever is in the training data can come back as a confident “fact”. Old prices would be stated as current.' },
      { q: 'The fine-tune passes every style check. Is that enough to ship?', o: ['Yes', 'No — also run a blind preference test with the people who own the brand', 'No — add more banned words', 'Yes, if accuracy is 100%'], a: 1,
        why: 'Rules catch obvious drift, but a reply can pass them and still sound wrong. People who own the voice make the final call.' },
      { q: 'How does the fine-tuned model get current prices?', o: ['Retrain it every day', 'A lookup puts today’s prices in the prompt', 'It guesses from the season', 'It never mentions prices'], a: 1,
        why: 'Look up the facts at request time and pass them in. The weights hold the style; the prompt holds the facts.' }
    ],
    tryit: {
      task: 'Write <code>checks(reply)</code> returning a dict with <code>"calm"</code> (at most one “!”) and <code>"signed"</code> (ends with <code>"— the TeaCo team"</code>), then compute the pass rate of each check over three replies of your choice.',
      hint: 'Use <code>reply.count("!")</code> and <code>reply.endswith(SIGN)</code>. Pass rate = sum of True values / number of replies.',
      solution: [
        'SIGN = "— the TeaCo team"',
        '',
        'def checks(reply):',
        '    return {"calm": reply.count("!") <= 1,',
        '            "signed": reply.endswith(SIGN)}',
        '',
        'replies = [',
        '    "Thanks! Back soon. " + SIGN,',
        '    "Great news!! It is back!",',
        '    "Your tea ships today. " + SIGN]',
        'rs = [checks(r) for r in replies]',
        'for k in rs[0]:',
        '    rate = sum(r[k] for r in rs) / len(rs)',
        '    print(k, round(rate, 2))',
        '# calm 0.67  signed 0.67'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ft-serving-cost': {
    quiz: [
      { q: 'A request has 1,800 input and 50 output tokens at $3 / $15 per 1M. What does it cost?', o: ['$0.00054', '$0.00615', '$0.0615', '$6.15'], a: 1,
        why: '(1,800 × 3 + 50 × 15) / 1,000,000 = (5,400 + 750) / 1M = $0.00615 — that is $6.15 per 1,000 requests.' },
      { q: 'Why does a fine-tuned model often need a much shorter prompt?', o: ['It has a bigger context window', 'The instructions and examples are learned into the weights', 'It ignores the prompt', 'Tokens are cheaper'], a: 1,
        why: 'The few-shot examples no longer need to be sent on every request, which cuts cost and time to first token.' },
      { q: 'Option B costs $120 a month plus $0.00032 per request; option A costs $0.00615 per request. Where do they break even?', o: ['About 2,000 requests a month', 'About 20,600 requests a month', 'About 206,000 requests a month', 'They never meet'], a: 1,
        why: '120 / (0.00615 − 0.00032) ≈ 20,583 requests a month. Below that, prompting is cheaper.' },
      { q: 'Which cost is easy to forget when choosing a fine-tune?', o: ['Output tokens', 'Re-tuning and re-evaluating when the base model is retired', 'Input tokens', 'The request count'], a: 1,
        why: 'A fine-tune is tied to its base model. When that model is retired you pay again for training, evals and checks.' }
    ],
    tryit: {
      task: 'Write <code>monthly(v)</code> for three options — A: <code>0.00615 × v</code>, B: <code>120 + 0.00032 × v</code>, C: <code>996</code> (flat) — and print the cheapest option for 5,000, 50,000 and 5,000,000 requests. Then add a rule: C is only possible up to 3,000,000 requests a month.',
      hint: 'Return a dict and use <code>min(m, key=m.get)</code>. For the cap, delete <code>"C"</code> from the dict when <code>v &gt; 3_000_000</code>.',
      solution: [
        'def monthly(v):',
        '    m = {"A": 0.00615 * v,',
        '         "B": 120 + 0.00032 * v,',
        '         "C": 996}',
        '    if v > 3_000_000:',
        '        del m["C"]   # one GPU is full',
        '    return m',
        '',
        'for v in [5_000, 50_000, 5_000_000]:',
        '    m = monthly(v)',
        '    best = min(m, key=m.get)',
        '    print(v, best, round(m[best]))',
        '# 5000 A 31',
        '# 50000 B 136',
        '# 5000000 B 1720'
      ].join('\n'),
      lang: 'python'
    }
  }
});
