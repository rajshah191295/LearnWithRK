/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ab-test-analysis': {
    quiz: [
      { q: 'Page A converts 200 of 2,000 visitors and page B 240 of 2,000. What is the pooled rate used under H0?', o: ['10.0%', '11.0%', '12.0%', '22.0%'], a: 1,
        why: 'Under “no difference” both pages share one rate: (200 + 240) / (2,000 + 2,000) = 440 / 4,000 = 11.0%.' },
      { q: 'The test gives p = 0.043. Which statement is correct?', o: [
        'There is a 95.7% chance that B is better than A',
        'If there were no real difference, a gap this large or larger would appear about 4.3% of the time',
        'B converts 4.3% better than A',
        'The test must be repeated 43 times'], a: 1,
        why: 'A p-value is computed <b>assuming H0 is true</b>. It is not the probability that B is better, and it says nothing about the size of the lift.' },
      { q: 'The 95% interval for the lift is +0.06 to +3.94 points. What does it tell you that the p-value alone does not?', o: [
        'That the result is not significant',
        'That B is exactly 2 points better',
        'How large the real lift could be — anywhere from almost nothing to about 4 points',
        'That the sample was too large'], a: 2,
        why: 'The interval shows the size and the uncertainty. Here it barely clears zero, so the true gain could be tiny.' },
      { q: 'An analyst checks the dashboard every morning and stops the test on the first day p &lt; 0.05. What is the problem?', o: [
        'Nothing — stopping early saves traffic',
        'Repeated peeking makes a false “win” much more likely than 5%',
        'p-values can only be computed once a week',
        'It lowers the conversion rate of page B'], a: 1,
        why: 'Each look is another chance for noise to cross the line. Fix the sample size first, or use a sequential method built for repeated looks.' }
    ],
    tryit: {
      task: 'Write <code>ab_test(n_a, conv_a, n_b, conv_b)</code> that returns the lift, z and the two-sided p-value of a two-proportion z-test. Check it on 2,000/200 vs 2,000/240 (expect z ≈ 2.02, p ≈ 0.043), then try 500/50 vs 500/60. Is the same 2-point lift still significant?',
      hint: 'Pooled rate <code>p = (conv_a + conv_b) / (n_a + n_b)</code>, standard error <code>sqrt(p(1 − p)(1/n_a + 1/n_b))</code>, and <code>p_value = 2 * norm.sf(abs(z))</code>.',
      solution: [
        'from math import sqrt',
        'from scipy.stats import norm',
        '',
        'def ab_test(n_a, conv_a, n_b, conv_b):',
        '    p_a, p_b = conv_a / n_a, conv_b / n_b',
        '    p = (conv_a + conv_b) / (n_a + n_b)',
        '    se = sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))',
        '    z = (p_b - p_a) / se',
        '    return p_b - p_a, z, 2 * norm.sf(abs(z))',
        '',
        'print(ab_test(2000, 200, 2000, 240))  # (0.02, 2.02, 0.043)',
        'print(ab_test(500, 50, 500, 60))      # (0.02, 1.01, 0.31)  not significant'
      ].join('\n'),
      lang: 'python'
    }
  },

  'time-series-basics': {
    quiz: [
      { q: 'Why does a 7-day rolling mean show the trend of daily café sales so clearly?', o: [
        'It removes all missing days',
        'Each window holds exactly one of every weekday, so the weekly cycle cancels out',
        'It predicts the next 7 days',
        'It sorts the values before averaging'], a: 1,
        why: 'A window as long as the season contains each part of the cycle once, so the ups and downs average away and the slow trend is left.' },
      { q: 'What does <code>s.shift(7)</code> give for the first 7 rows?', o: ['Zeros', 'The last 7 values of the series', 'NaN, because there is no value 7 rows earlier', 'The same values as <code>s</code>'], a: 2,
        why: 'Shifting moves every value down 7 rows. The first 7 rows have no history, so they become NaN.' },
      { q: 'Why must the test set be the <b>last</b> 7 days instead of 7 random days?', o: [
        'Random days are harder to plot',
        'A forecast is used on the future; a random split lets the model learn from days after the ones it predicts',
        'pandas cannot shuffle dates',
        'The last days always have lower error'], a: 1,
        why: 'Shuffling leaks future information into training, so the score looks better than it will be in real use.' },
      { q: 'Training mean → MAE 15.1, last value → 16.1, same day last week → 7.4. What should a new model be compared against?', o: ['15.1', '16.1', '7.4', 'Zero'], a: 2,
        why: 'Always compare with the <b>strongest</b> simple baseline. A model that cannot beat “copy last week” (7.4) adds no value.' }
    ],
    tryit: {
      task: 'Given a list of daily sales that starts on a Monday, write <code>seasonal_naive_mae(sales, season=7, test=7)</code> that forecasts each of the last <code>test</code> days with the value one season earlier and returns the MAE. Compare it with “repeat the last training value”.',
      hint: 'For each test index <code>t</code> the seasonal forecast is <code>sales[t - season]</code>. The last training value is <code>sales[-test - 1]</code>.',
      solution: [
        'def seasonal_naive_mae(sales, season=7, test=7):',
        '    idx = range(len(sales) - test, len(sales))',
        '    return sum(abs(sales[t] - sales[t - season]) for t in idx) / test',
        '',
        'def last_value_mae(sales, test=7):',
        '    last = sales[-test - 1]',
        '    return sum(abs(v - last) for v in sales[-test:]) / test',
        '',
        'sales = [81, 73, 82, 85, 95, 119, 103, 89, 83, 84, 91, 106, 124, 114,',
        '         93, 91, 93, 96, 111, 129, 122, 101, 95, 102, 107, 115, 141, 126]',
        'print(round(seasonal_naive_mae(sales), 1))   # 7.4',
        'print(round(last_value_mae(sales), 1))       # 16.1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'customer-segmentation': {
    quiz: [
      { q: 'What are the two steps that k-means repeats?', o: [
        'Split the data, then merge the halves',
        'Assign each point to its nearest centre, then move each centre to the mean of its points',
        'Sort the points, then cut them into k equal groups',
        'Pick the farthest point, then delete it'], a: 1,
        why: 'Lloyd’s algorithm alternates assign and update until no point changes cluster.' },
      { q: 'Why scale recency (0–120 days) and frequency (0–30 orders) before k-means?', o: [
        'k-means only accepts numbers between 0 and 1',
        'Otherwise distances are dominated by the column with the biggest numbers',
        'Scaling makes the algorithm use fewer clusters',
        'It removes outliers'], a: 1,
        why: 'k-means uses Euclidean distance. Unscaled, a 30-day gap would count far more than a 10-order gap, so recency alone would decide the clusters.' },
      { q: 'Inertia for k = 1…5 is 30.0, 11.3, 2.43, 1.87, 1.33. Which k does the elbow method suggest?', o: ['1', '2', '3', '5'], a: 2,
        why: 'The big drops end at k = 3; after that extra clusters add little. k = 5 has the lowest inertia only because inertia always falls as k grows.' },
      { q: 'The lesson started from three customers in one corner and still found the right groups. Why do real runs use <code>n_init</code> &gt; 1 anyway?', o: [
        'To make the clusters bigger',
        'Because a bad start can end in a worse local optimum; several starts keep the best one',
        'Because one run never converges',
        'To change the number of clusters automatically'], a: 1,
        why: 'k-means only finds a local optimum. Running several starts (with k-means++ seeding) and keeping the lowest inertia protects against unlucky starts.' }
    ],
    tryit: {
      task: 'Write one k-means round by hand: given points and centres (lists of (x, y)), return the new labels and the new centres. Run it until the labels stop changing on the points <code>[(1,1), (1.5,2), (8,8), (9,8.5), (1,0.5), (8.5,9)]</code> starting from centres <code>[(1,1), (1.5,2)]</code>.',
      hint: 'Labels: for each point pick the index of the centre with the smallest squared distance. Centres: average the x and y of the points with each label.',
      solution: [
        'def step(points, centres):',
        '    d2 = lambda p, c: (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2',
        '    labels = [min(range(len(centres)), key=lambda k: d2(p, centres[k]))',
        '              for p in points]',
        '    new = []',
        '    for k, c in enumerate(centres):',
        '        mine = [p for p, l in zip(points, labels) if l == k]',
        '        new.append(tuple(sum(v) / len(mine) for v in zip(*mine)) if mine else c)',
        '    return labels, new',
        '',
        'pts = [(1, 1), (1.5, 2), (8, 8), (9, 8.5), (1, 0.5), (8.5, 9)]',
        'cen, old = [(1, 1), (1.5, 2)], None',
        'while True:',
        '    labels, cen = step(pts, cen)',
        '    if labels == old:',
        '        break',
        '    old = labels',
        'print(labels)   # [0, 0, 1, 1, 0, 1]  (centres ≈ (1.17, 1.17) and (8.5, 8.5))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sklearn-pipelines': {
    quiz: [
      { q: 'During <code>pipe.fit(X_train, y_train)</code>, where does the StandardScaler get its mean and std?', o: ['From X_test', 'From X_train only', 'From X_train and X_test together', 'It uses fixed values 0 and 1'], a: 1,
        why: 'Every step is fitted on the data passed to <code>fit</code> — the training rows. That is the point of a pipeline.' },
      { q: 'At <code>pipe.predict(X_test)</code>, what happens to a test age of 29?', o: [
        'The scaler is refitted on the test rows',
        'It is scaled with the train mean (38.5) and std (8.69) → −1.09',
        'It is left unscaled',
        'It is replaced by the median'], a: 1,
        why: '<code>predict</code> calls <code>transform</code>, never <code>fit</code>: (29 − 38.5) / 8.69 = −1.09.' },
      { q: 'A test row has plan = “enterprise”, which never appeared in training. With <code>OneHotEncoder(handle_unknown="ignore")</code> it becomes…', o: ['An error', '[0, 0, 0]', '[1, 1, 1]', 'NaN'], a: 1,
        why: 'Unknown categories are encoded as all zeros, so production does not crash on a new value.' },
      { q: 'Why is <code>StandardScaler().fit(X_all)</code> before splitting a leak?', o: [
        'It is slower',
        'The test rows change the mean and std the model is trained with, so the test score is too optimistic',
        'It changes the labels',
        'It removes the test rows'], a: 1,
        why: 'In the lesson the income mean moved from 51.0 to 55.1. Information from the test set reached training.' }
    ],
    tryit: {
      task: 'Build a pipeline for a frame with numeric columns <code>age</code>, <code>income</code> and a text column <code>plan</code>: median imputing + scaling for numbers, one-hot encoding (unknown-safe) for plan, then <code>LogisticRegression</code>. Score it with 5-fold cross-validation and save it with joblib.',
      hint: 'Use <code>make_pipeline(SimpleImputer(strategy="median"), StandardScaler())</code> for the numeric branch inside a <code>ColumnTransformer</code>, and pass the whole pipeline to <code>cross_val_score</code>.',
      solution: [
        'import joblib',
        'from sklearn.compose import ColumnTransformer',
        'from sklearn.impute import SimpleImputer',
        'from sklearn.linear_model import LogisticRegression',
        'from sklearn.model_selection import cross_val_score',
        'from sklearn.pipeline import Pipeline, make_pipeline',
        'from sklearn.preprocessing import OneHotEncoder, StandardScaler',
        '',
        'prep = ColumnTransformer([',
        '    ("num", make_pipeline(SimpleImputer(strategy="median"),',
        '                          StandardScaler()), ["age", "income"]),',
        '    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan"])])',
        'pipe = Pipeline([("prep", prep), ("model", LogisticRegression())])',
        '',
        'scores = cross_val_score(pipe, X_train, y_train, cv=5)',
        'print(scores.mean())',
        'pipe.fit(X_train, y_train)',
        'joblib.dump(pipe, "churn_pipe.joblib")'
      ].join('\n'),
      lang: 'python'
    }
  }
});
