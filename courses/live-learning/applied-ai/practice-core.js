/* Applied AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'use-case-framing': {
    quiz: [
      { q: 'What should come <b>first</b> when framing an AI use case?', o: ['Choosing the model architecture', 'The business problem and the decision it affects', 'Collecting as much data as possible', 'Hiring a data science team'], a: 1,
        why: 'A model only creates value when it changes a decision. Start from the problem and the decision; the prediction, data and model follow from them.' },
      { q: 'CornerMart wants fewer empty shelves. Which is the best <b>success metric</b>?', o: ['Model accuracy on last year’s data', 'Number of features in the model', 'Stock-out rate and lost sales in dollars', 'Training time in minutes'], a: 2,
        why: 'The business cares about empty shelves and lost money. A model can score well on accuracy and still not move those numbers.' },
      { q: 'Why build a simple <b>baseline</b> (such as a 4-week average) first?', o: ['It sets the bar a model must beat to be worth its cost', 'Baselines are always more accurate than models', 'It removes the need for data', 'Regulators require it'], a: 0,
        why: 'The value of a model is its gain <i>over</i> the baseline. If the baseline is nearly as good, the model may not pay for itself.' },
      { q: 'At stake: $780,000. The baseline recovers 10%, the model 30%, and the model costs $90,000 a year. What is the net gain over the baseline?', o: ['$234,000', '$144,000', '$156,000', '$66,000'], a: 3,
        why: '$234,000 − $78,000 = $156,000 extra, minus $90,000 running cost = $66,000 a year.' }
    ],
    tryit: {
      task: 'Write <code>net_value(at_stake, base_pct, model_pct, run_cost)</code> that returns the yearly net gain of a model over the baseline. Check it with the lesson’s numbers ($780,000, 10%, 30%, $90,000 → 66,000). Then find the smallest <code>model_pct</code> (whole percent) at which the model breaks even.',
      hint: 'Net gain = at_stake × (model_pct − base_pct) − run_cost. Loop over percentages from base_pct upward and stop at the first one where the net gain is ≥ 0.',
      solution: [
        'def net_value(at_stake, base_pct, model_pct, run_cost):',
        '    return at_stake * (model_pct - base_pct) / 100 - run_cost',
        '',
        'print(net_value(780000, 10, 30, 90000))      # 66000.0',
        '',
        'pct = 10',
        'while net_value(780000, 10, pct, 90000) < 0:',
        '    pct += 1',
        'print(pct)    # 22: the model must recover at least 22%'
      ].join('\n'),
      lang: 'python'
    }
  },

  'recommendations': {
    quiz: [
      { q: 'In a user–item interaction matrix, what does a <b>column</b> represent?', o: ['One shopper’s purchases', 'One product and which shoppers bought it', 'The price of each product', 'The date of each purchase'], a: 1,
        why: 'Rows are users and columns are items. Comparing two columns shows how often the two items are bought by the same people.' },
      { q: 'Why divide the co-purchase count by <code>√(buyers_i × buyers_j)</code>?', o: ['To make the numbers negative', 'To count each shopper twice', 'So that very popular items do not look similar to everything', 'To sort items alphabetically'], a: 2,
        why: 'A best seller is bought together with almost anything. Dividing by popularity turns raw counts into a fair similarity (cosine).' },
      { q: 'A shopper bought a lamp and a bottle. How is their score for “tent” computed?', o: ['sim(tent, lamp) + sim(tent, bottle)', 'The number of tents in stock', 'The tent’s price × its rating', 'The average of all similarities in the matrix'], a: 0,
        why: 'The score adds the similarity of the candidate item to each item the user already has: 0.50 + 0.41 = 0.91 in the lesson.' },
      { q: 'A brand-new shopper has no history. What is a sensible first recommendation?', o: ['Nothing until they buy something', 'A random item', 'The items most similar to “nothing”', 'Popular items (best sellers)'], a: 3,
        why: 'This is the cold start problem: with no history all personal scores are 0, so fall back to popular or trending items.' }
    ],
    tryit: {
      task: 'Using the lesson’s matrix <code>R</code>, write <code>also_bought(R, item, k)</code> that returns the <code>k</code> items most similar to <code>item</code> (excluding itself). For the lamp (index 2) it should return <code>[1, 0]</code>: bag, then tent.',
      hint: 'Compute <code>S = (R.T @ R) / np.outer(n, n)</code> with <code>n = np.sqrt(R.sum(axis=0))</code>, set the diagonal to 0, then sort row <code>item</code> in descending order. Ties keep the lower index first with a stable sort.',
      solution: [
        'import numpy as np',
        '',
        'R = np.array([[1, 1, 1, 0, 1], [1, 1, 0, 0, 0], [0, 1, 0, 0, 1],',
        '              [0, 0, 0, 1, 1], [0, 1, 1, 0, 0]])',
        '',
        'def also_bought(R, item, k=2):',
        '    n = np.sqrt(R.sum(axis=0))',
        '    S = (R.T @ R) / np.outer(n, n)',
        '    np.fill_diagonal(S, 0)',
        '    return list(np.argsort(-S[item], kind="stable")[:k])',
        '',
        'print(also_bought(R, 2))     # [1, 0]: bag 0.71, tent 0.50'
      ].join('\n'),
      lang: 'python'
    }
  },

  'fraud-detection': {
    quiz: [
      { q: 'Only 3 of 24 payments are fraud. A model that <b>never</b> flags fraud is how accurate?', o: ['12.5%', '87.5%', '50%', '100%'], a: 1,
        why: 'It is right on all 21 good payments: 21 / 24 = 87.5%, yet it stops $0 of fraud. That is why accuracy misleads on rare events.' },
      { q: 'Lowering the threshold from 0.9 to 0.3 usually…', o: ['raises recall and lowers precision', 'raises both precision and recall', 'lowers both precision and recall', 'changes nothing'], a: 0,
        why: 'More payments are flagged, so more fraud is caught (recall up), but more good customers are flagged too (precision down).' },
      { q: 'At threshold 0.5 the model stops $1,280 of fraud with 4 false alarms at $60 each. What is the net value?', o: ['$1,280', '$1,520', '$1,040', '$240'], a: 2,
        why: '$1,280 − 4 × $60 = $1,280 − $240 = $1,040, the best of the three thresholds in the lesson.' },
      { q: 'Why sort the review queue by <code>score × amount</code>?', o: ['It is alphabetical', 'It puts the most money at risk first, so limited analyst time saves the most', 'It hides false alarms', 'It makes the model more accurate'], a: 1,
        why: 'Score × amount estimates the expected loss. A likely $820 fraud matters more than a likely $45 one.' }
    ],
    tryit: {
      task: 'Given <code>payments</code> as a list of <code>(score, amount, is_fraud)</code> and <code>ALARM_COST = 60</code>, write <code>best_threshold(payments, thresholds)</code> that returns the threshold with the highest net value (fraud $ stopped − false alarms × ALARM_COST). Test it on the small list in the hint.',
      hint: 'Test data: <code>[(0.95, 820, 1), (0.81, 210, 0), (0.72, 460, 1), (0.66, 900, 0), (0.6, 45, 0), (0.55, 120, 0), (0.45, 61, 0), (0.42, 38, 0), (0.38, 150, 1), (0.36, 95, 0), (0.33, 70, 0), (0.1, 30, 0)]</code> with thresholds <code>(0.9, 0.5, 0.3)</code>. Use <code>max(thresholds, key=net)</code>.',
      solution: [
        'ALARM_COST = 60',
        '',
        'def net(payments, t):',
        '    flagged = [p for p in payments if p[0] >= t]',
        '    saved = sum(amt for s, amt, f in flagged if f)',
        '    alarms = sum(1 for s, amt, f in flagged if not f)',
        '    return saved - alarms * ALARM_COST',
        '',
        'def best_threshold(payments, thresholds):',
        '    return max(thresholds, key=lambda t: net(payments, t))',
        '',
        'print(best_threshold(payments, (0.9, 0.5, 0.3)))   # 0.5  (820, 1040, 950)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
