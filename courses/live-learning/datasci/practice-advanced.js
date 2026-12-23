/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the Advanced lessons
 * (hyperparameter tuning, imbalanced data, SHAP). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hyperparameter-tuning': {
    quiz: [
      { q: 'GridSearchCV tries <code>max_depth</code> in [2, 5, 8] and 4 learning rates with <code>cv=5</code>. How many model fits does it run (before the final refit)?', o: ['12', '17', '60', '7'], a: 2,
        why: '3 × 4 = 12 combinations, and each one is fitted on 5 folds: 12 × 5 = 60 fits.' },
      { q: 'Why is <code>learning_rate</code> sampled with <code>loguniform(1e-3, 1)</code>?', o: ['It makes training faster', 'Each order of magnitude (0.001, 0.01, 0.1, 1) gets an equal share of the trials', 'Small rates are never useful', 'scikit-learn requires it'], a: 1,
        why: 'On a plain uniform scale almost every sample would fall between 0.1 and 1. A log scale spreads trials evenly across magnitudes.' },
      { q: 'With the same 12-fit budget, why can random search beat the grid?', o: ['It uses more CPU cores', 'It tries 12 different values of each knob instead of only 3 or 4, so it is more likely to land near the peak', 'It ignores cross-validation', 'It always finds the global best'], a: 1,
        why: 'The grid only ever tests 3 depths and 4 rates, and the peak lay between its lines. Random samples cover each axis much more densely.' },
      { q: 'Tuning reports a best CV score of 0.91. How do you get an honest estimate for new data?', o: ['Report 0.91: it is cross-validated', 'Tune again on the test set', 'Score the chosen model once on the held-out test set', 'Average the scores of all trials'], a: 2,
        why: 'Picking the best of many trials makes its CV score slightly optimistic. The untouched test set gives the honest number, used once.' }
    ],
    tryit: {
      task: 'Write <code>random_search(n, seed)</code> by hand. Sample <code>max_depth</code> as an integer 1–10 and <code>learning_rate</code> log-uniformly between 0.001 and 1, score each pair with the lesson’s <code>score(d, lr)</code> surface, and return the best score and its parameters. Compare n = 12, 30 and 60.',
      hint: 'For a log-uniform sample use <code>10 ** rng.uniform(-3, 0)</code>. Keep the best <code>(score, params)</code> pair as you loop.',
      solution: [
        'import math, random',
        '',
        'def score(d, lr):   # the demo surface: peak near depth 4, lr 0.25',
        '    u = 3 * (math.log10(lr) + 3)',
        '    return 0.60 + 0.32 * math.exp(-((d - 4) ** 2 / 5 + (u - 7.2) ** 2 / 4))',
        '',
        'def random_search(n=12, seed=0):',
        '    rng = random.Random(seed)',
        '    best = (0.0, None)',
        '    for _ in range(n):',
        '        d = rng.randint(1, 10)',
        '        lr = 10 ** rng.uniform(-3, 0)     # log-uniform',
        '        s = score(d, lr)',
        '        if s > best[0]:',
        '            best = (s, (d, lr))',
        '    return best',
        '',
        'for n in (12, 30, 60):',
        '    s, (d, lr) = random_search(n)',
        '    print(n, round(s, 2), d, round(lr, 3))',
        '# 12 0.75 5 0.801',
        '# 30 0.86 3 0.257',
        '# 60 0.9 4 0.354'
      ].join('\n'),
      lang: 'python'
    }
  },
  'imbalanced-data': {
    quiz: [
      { q: 'A test set has 95 negatives and 5 positives. A model always predicts 0. What are its accuracy and recall?', o: ['0.95 and 0.95', '0.05 and 1.0', '0.95 and 0.0', '0.50 and 0.50'], a: 2,
        why: 'It is right on all 95 negatives (accuracy 0.95) but catches none of the 5 positives (recall 0).' },
      { q: 'With 285 negatives and 15 positives, what weight does <code>class_weight="balanced"</code> give each positive?', o: ['10', '19', '0.53', '1'], a: 0,
        why: 'Weight = n_samples / (2 × n_class) = 300 / (2 × 15) = 10. Negatives get 300 / 570 ≈ 0.53.' },
      { q: 'Where should SMOTE be applied?', o: ['To the whole dataset before splitting', 'To the test set only', 'To the training split only, for example inside an imblearn pipeline at fit time', 'After predicting, to the probabilities'], a: 2,
        why: 'Synthetic rows in the test set would make the score meaningless. The test set must keep its real 95 / 5 ratio.' },
      { q: 'Which metric’s no-skill baseline equals the share of positives (0.05 here)?', o: ['Accuracy', 'ROC-AUC', 'PR-AUC (average precision)', 'Mean squared error'], a: 2,
        why: 'A random ranking has precision equal to the positive rate at every recall, so PR-AUC starts at 0.05. ROC-AUC’s baseline is 0.5 whatever the imbalance.' }
    ],
    tryit: {
      task: 'Write <code>balanced_weights(n0, n1)</code> that returns the two class weights, and <code>average_precision(ranks, n_pos)</code> that computes AP from the 1-based positions of the positives in a ranking sorted by score. Check them with the lesson: 285 / 15, and positives at ranks 1, 2, 4, 7, 15.',
      hint: 'AP is the mean, over the positives, of the precision at each positive’s rank: the k-th positive at rank r has precision k / r.',
      solution: [
        'def balanced_weights(n0, n1):',
        '    n = n0 + n1',
        '    return round(n / (2 * n0), 2), round(n / (2 * n1), 2)',
        '',
        'def average_precision(ranks, n_pos):',
        '    return sum((k + 1) / r',
        '               for k, r in enumerate(sorted(ranks))) / n_pos',
        '',
        'print(balanced_weights(285, 15))                 # (0.53, 10.0)',
        'print(round(average_precision([1, 2, 4, 7, 15], 5), 3))  # 0.731'
      ].join('\n'),
      lang: 'python'
    }
  },
  'shap': {
    quiz: [
      { q: 'Base value 300, SHAP values +62, +41, −28, +12 and −6. What does the model predict?', o: ['300', '381', '415', '149'], a: 1,
        why: 'SHAP is additive: 300 + 62 + 41 − 28 + 12 − 6 = 381, exactly the model’s prediction.' },
      { q: 'What is the <b>base value</b> E[f(X)]?', o: ['The price of the cheapest house', 'The model’s average prediction over the background (training) data', 'The intercept of a linear regression', 'The prediction for this house'], a: 1,
        why: 'Every explanation starts from the average prediction; the SHAP values move it to this row’s prediction.' },
      { q: 'For this house, <code>age = 45</code> has a SHAP value of −28. What does that mean?', o: ['Every old house is worth $28k less', 'Age is the least important feature', 'For this house, its age lowered the prediction by $28k compared with the base value', 'The model has a bug'], a: 2,
        why: 'A waterfall explains one row. The same feature can push other rows up or down by different amounts.' },
      { q: 'Why does the global bar chart use the <b>mean of |SHAP|</b> instead of the plain mean?', o: ['So positive and negative effects do not cancel out', 'Because SHAP values are always positive', 'To make the numbers smaller', 'Because the plot cannot show negatives'], a: 0,
        why: 'A feature that pushes some rows up and others down could average to zero even though the model relies on it heavily.' }
    ],
    tryit: {
      task: 'Without the shap library: write <code>explain(base, values)</code> that prints the features sorted by |SHAP| (as a waterfall does) and returns the prediction, and <code>global_importance(rows)</code> that returns the mean |SHAP| per feature over several rows.',
      hint: 'Sort with <code>key=lambda kv: -abs(kv[1])</code>. The prediction is <code>base + sum(values.values())</code>.',
      solution: [
        'def explain(base, values):',
        '    for k, v in sorted(values.items(), key=lambda kv: -abs(kv[1])):',
        '        print(f"{k:>8} {v:+}")',
        '    return base + sum(values.values())',
        '',
        'def global_importance(rows):',
        '    return {k: sum(abs(r[k]) for r in rows) / len(rows) for k in rows[0]}',
        '',
        'x = {"sqft": 62, "dist_km": 41, "age": -28, "garage": 12, "beds": -6}',
        'print(explain(300, x))              # 381',
        'y = {"sqft": -30, "dist_km": 20, "age": 10, "garage": -4, "beds": 2}',
        'print(global_importance([x, y]))',
        '# {\'sqft\': 46.0, \'dist_km\': 30.5, \'age\': 19.0, \'garage\': 8.0, \'beds\': 4.0}'
      ].join('\n'),
      lang: 'python'
    }
  }
});
