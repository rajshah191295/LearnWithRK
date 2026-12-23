/* Data Science track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'data-cleaning': {
    quiz: [
      { q: 'The CSV has 8 rows and row 4 is an exact copy of row 1. How many rows are left after <code>drop_duplicates()</code>?', o: ['6', '7', '8', '4'], a: 1,
        why: '<code>drop_duplicates()</code> keeps the first copy and removes the repeat: 8 → 7.' },
      { q: 'Why is the median of the ages computed <b>after</b> removing the impossible age 250?', o: [
        'pandas cannot compute a median with outliers present',
        'So the bad value cannot shape the number used to fill the gaps',
        'Because the median is only defined for 4 values',
        'It does not matter when it is computed'], a: 1,
        why: 'Order matters: clean outliers first, then compute fill values from the data you trust.' },
      { q: 'The known ages left are 34, 28, 41 and 29. What does <code>fillna(df["age"].median())</code> put into the gaps?', o: ['33.0', '31.5', '34', '28'], a: 1,
        why: 'Sorted: 28, 29, 34, 41. With an even count the median is the mean of the two middle values: (29 + 34) / 2 = 31.5.' },
      { q: '“NY”, “new york” and “New York” appear in the city column. What does the lesson do first?', o: [
        'Drop every row with a city', 'Lower-case the text, map the alias “ny”, then Title Case it',
        'Replace the city with its row number', 'Fill the city with the median'], a: 1,
        why: 'Normalise the text, map known aliases, then put it back in one standard form so all three become “New York”.' }
    ],
    tryit: {
      task: 'Build the lesson’s 8-row customer table in pandas, then remove exact duplicates, normalise the city names, drop ages outside 0–120, and fill missing ages with the median of the remaining known ages. Print the row count after each step.',
      hint: 'Clean in the same order as the lesson: duplicates, text, outliers, then gaps. Keep <code>None</code> ages through the outlier filter.',
      solution: [
        'import pandas as pd',
        '',
        'df = pd.DataFrame({',
        '    "id": [1, 2, 3, 1, 4, 5, 6, 7],',
        '    "city": ["NY", "new york", "Boston", "NY", "New York", "boston", "Boston", "Chicago"],',
        '    "age": [34, None, 28, 34, 250, 41, None, 29]})',
        'print(len(df))                                   # 8',
        'df = df.drop_duplicates();             print(len(df))   # 7',
        'df["city"] = (df["city"].str.lower()',
        '              .replace({"ny": "new york"}).str.title())',
        'df = df[df["age"].between(0, 120) | df["age"].isna()]; print(len(df))  # 6',
        'df["age"] = df["age"].fillna(df["age"].median())      # 31.5',
        'print(df.isna().sum().sum())                           # 0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pandas-dataframes': {
    quiz: [
      { q: 'What does <code>df["units"]</code> return?', o: ['A DataFrame with one column', 'A Series: the values plus the same index', 'A Python list', 'A boolean mask'], a: 1,
        why: 'Single brackets with one name give a Series. Double brackets, <code>df[["units"]]</code>, would give a one-column DataFrame.' },
      { q: 'units = [4, 2, 6, 1, 7, 3]. Which rows does <code>df[df["units"] &gt; 3]</code> keep?', o: ['0, 2, 4', '1, 3, 5', '0, 2, 4, 5', 'All rows'], a: 0,
        why: 'The mask is True for 4, 6 and 7 — rows 0, 2 and 4. Their index labels stay the same.' },
      { q: 'Store A has revenue 20 in row 0 and 9 in row 3. What does <code>groupby("store").agg(total=("revenue", "sum"))</code> give for A?', o: ['20', '9', '29', '14.5'], a: 2,
        why: 'groupby splits the rows by store, then sum collapses each group to one row: 20 + 9 = 29.' },
      { q: 'What does <code>g.merge(stores, on="store")</code> do?', o: [
        'Stacks the two tables on top of each other', 'Matches rows by the store key and adds the region column',
        'Sorts g by store', 'Deletes stores that have no region'], a: 1,
        why: 'A merge is a join: rows with the same key are combined, bringing columns from both tables side by side.' }
    ],
    tryit: {
      task: 'Build the lesson’s DataFrame (store A,B,C,A,B,C; units 4,2,6,1,7,3; price 5,8,3,9,2,5). Add a revenue column, keep the rows with units &gt; 3, then total revenue per store and join in each store’s region (A North, B South, C North). Which region earns more in total?',
      hint: 'After the merge, group again by <code>region</code> and sum <code>total</code>.',
      solution: [
        'import pandas as pd',
        'df = pd.DataFrame({"store": list("ABCABC"),',
        '                   "units": [4, 2, 6, 1, 7, 3],',
        '                   "price": [5, 8, 3, 9, 2, 5]})',
        'df["revenue"] = df["units"] * df["price"]',
        'print(df[df["units"] > 3])          # rows 0, 2, 4',
        'g = df.groupby("store", as_index=False).agg(total=("revenue", "sum"))',
        'stores = pd.DataFrame({"store": ["A", "B", "C"],',
        '                       "region": ["North", "South", "North"]})',
        'm = g.merge(stores, on="store")      # A 29, B 30, C 33',
        'print(m.groupby("region")["total"].sum())   # North 62, South 30'
      ].join('\n'),
      lang: 'python'
    }
  },

  'eda-visualization': {
    quiz: [
      { q: 'You want to see how daily sales are <b>distributed</b>. Which chart fits?', o: ['Line chart', 'Histogram', 'Scatter plot', 'Pie chart'], a: 1,
        why: 'A histogram counts how many values fall in each bin, showing the shape, the centre and any lonely bars far away.' },
      { q: '<code>describe()</code> shows mean 67.08, 75% at about 80, and max 140. What should you suspect?', o: [
        'The data has no problems', 'An unusually high value worth checking', 'The mean is wrong', 'There are missing values'], a: 1,
        why: 'A max far above the 75th percentile points to an outlier — here day 9.' },
      { q: 'Which chart shows the relationship between temperature and sales?', o: ['Bar chart', 'Histogram', 'Scatter plot', 'Box of describe() numbers'], a: 2,
        why: 'Two numeric columns together → a scatter plot. In the lesson hotter days sell more, almost in a line.' },
      { q: 'Shop C has the highest mean, but one day (day 9, 140 sales) belongs to C. Why does this matter?', o: [
        'It does not: means ignore single days', 'One outlier can lift a group mean and lead to the wrong conclusion',
        'Bar charts cannot show outliers, so it is fine', 'It proves shop C is the best'], a: 1,
        why: 'Without day 9 shop C’s mean drops a lot. Check the spike (typo, holiday, real event?) before ranking shops.' }
    ],
    tryit: {
      task: 'With <code>sales = [34, 45, 38, 52, 60, 49, 70, 64, 140, 78, 90, 85]</code> and shops cycling A, B, C: compute the mean per shop with and without day 9 (the 140), and count how many values fall in each bin of 20 from 20 to 160.',
      hint: 'Shop of day index <code>k</code> is <code>"ABC"[k % 3]</code>. For bins use <code>pd.cut(..., bins=range(20, 161, 20), right=False)</code> or a simple loop.',
      solution: [
        'import pandas as pd',
        'sales = [34, 45, 38, 52, 60, 49, 70, 64, 140, 78, 90, 85]',
        'df = pd.DataFrame({"sales": sales,',
        '                   "shop": ["ABC"[k % 3] for k in range(12)]})',
        'print(df.groupby("shop")["sales"].mean())        # C is highest: 78',
        'print(df.drop(index=8).groupby("shop")["sales"].mean())  # C falls to 57.3',
        'bins = pd.cut(df["sales"], bins=range(20, 161, 20), right=False)',
        'print(bins.value_counts().sort_index())'
      ].join('\n'),
      lang: 'python'
    }
  },

  'feature-engineering': {
    quiz: [
      { q: 'Why is <code>city</code> one-hot encoded instead of mapped to 0, 1, 2?', o: [
        'One-hot uses less memory', 'Numbers 0, 1, 2 would invent an order (Lima &lt; Oslo &lt; Rome) that does not exist',
        'Models cannot read integers', 'It makes the table shorter'], a: 1,
        why: 'One binary column per city gives every city equal standing, with exactly one 1 per row.' },
      { q: 'Incomes are 40, 52, 60, 68, 80 (mean 60, population std 13.62). What is the scaled value of 40?', o: ['−20', '−1.47', '0.67', '−0.33'], a: 1,
        why: 'z = (x − mean) / std = (40 − 60) / 13.62 = −1.47.' },
      { q: 'With <code>pd.cut(age, bins=[0, 30, 50, 120], labels=False)</code>, which bin does age 30 fall into?', o: ['0', '1', '2', 'NaN'], a: 0,
        why: 'Bins are right-inclusive by default: (0, 30] contains 30, and that is bin 0.' },
      { q: 'Why extract day of week and month from a date string?', o: [
        'Dates cannot be stored in pandas', 'A model cannot use the raw text, but weekly and yearly patterns live in those parts',
        'To make the dataset smaller', 'Because StandardScaler needs them'], a: 1,
        why: 'The string “2024-03-09” means nothing to a model; “Saturday” and “March” can carry real signal.' }
    ],
    tryit: {
      task: 'Turn this raw frame into numeric features: one-hot <code>city</code>, z-score <code>income</code>, extract day of week and month from <code>date</code>, and bin <code>age</code> into (0,30], (30,50], (50,120]. Print <code>X.shape</code>.',
      hint: 'Use <code>pd.get_dummies(..., dtype=int)</code>, <code>StandardScaler</code> (or <code>(x - x.mean()) / x.std(ddof=0)</code>), <code>.dt.dayofweek</code>, <code>.dt.month</code> and <code>pd.cut(..., labels=False)</code>.',
      solution: [
        'import pandas as pd',
        'df = pd.DataFrame({',
        '    "city": ["Oslo", "Lima", "Rome", "Oslo", "Lima"],',
        '    "income": [40, 52, 60, 68, 80],',
        '    "date": ["2024-03-04", "2024-03-09", "2024-04-17", "2024-05-25", "2024-06-02"],',
        '    "age": [23, 35, 52, 30, 61]})',
        'X = pd.get_dummies(df["city"], prefix="city", dtype=int)',
        'inc = df["income"]',
        'X["income_z"] = (inc - inc.mean()) / inc.std(ddof=0)',
        'd = pd.to_datetime(df["date"])',
        'X["dow"], X["month"] = d.dt.dayofweek, d.dt.month',
        'X["age_bin"] = pd.cut(df["age"], bins=[0, 30, 50, 120], labels=False)',
        'print(X.shape)   # (5, 7)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cross-validation': {
    quiz: [
      { q: 'A deep tree scores 1.00 on its training rows and 0.75 on the test rows. What is happening?', o: [
        'The test set is broken', 'The tree memorised the training rows — it is overfitting',
        'The model is underfitting', 'Accuracy is the wrong word'], a: 1,
        why: 'A perfect training score with a much lower test score is the classic sign of overfitting. The training score is not an honest grade.' },
      { q: 'With 80 training rows and <code>cv=5</code>, how many rows does each fold validate on?', o: ['5', '16', '20', '64'], a: 1,
        why: '80 / 5 = 16. Each fold trains on the other 64 rows and scores the 16 it held out; every row is validated exactly once.' },
      { q: 'Why report CV as mean ± std (0.85 ± 0.064) instead of one test score?', o: [
        'It always gives a higher number', 'Five scores show both the typical result and how much it depends on the split',
        'The std is required by scikit-learn', 'It removes overfitting'], a: 1,
        why: 'One split can be lucky or unlucky. The spread tells you how much to trust the mean.' },
      { q: 'Polynomial degree 9 has train error ≈ 0 but higher validation error than degree 3. Which degree should you pick?', o: ['1', '3', '9', 'The one with the lowest training error'], a: 1,
        why: 'Pick the complexity where <b>validation</b> error is lowest. Degree 9 threads every training point and swings between them.' }
    ],
    tryit: {
      task: 'On any classification dataset (for example <code>load_breast_cancer</code>), compare a <code>DecisionTreeClassifier()</code> with <code>max_depth=3</code> and with no limit: print train accuracy, test accuracy and 5-fold CV mean ± std for each.',
      hint: 'Split once with <code>train_test_split(..., test_size=0.2, random_state=0)</code>, then run <code>cross_val_score</code> on the training part only.',
      solution: [
        'from sklearn.datasets import load_breast_cancer',
        'from sklearn.model_selection import train_test_split, cross_val_score',
        'from sklearn.tree import DecisionTreeClassifier',
        '',
        'X, y = load_breast_cancer(return_X_y=True)',
        'X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0)',
        'for depth in (3, None):',
        '    tree = DecisionTreeClassifier(max_depth=depth, random_state=0)',
        '    s = cross_val_score(tree, X_tr, y_tr, cv=5)',
        '    tree.fit(X_tr, y_tr)',
        '    print(depth, tree.score(X_tr, y_tr), tree.score(X_te, y_te),',
        '          round(s.mean(), 3), round(s.std(), 3))',
        '# the unlimited tree scores 1.0 on train but not on test'
      ].join('\n'),
      lang: 'python'
    }
  },

  'model-evaluation': {
    quiz: [
      { q: 'At threshold 0.5 the counts are TP 6, FP 3, FN 2, TN 9. What is the precision?', o: ['6 / 8 = 0.75', '6 / 9 = 0.67', '15 / 20 = 0.75', '9 / 12 = 0.75'], a: 1,
        why: 'Precision = TP / (TP + FP) = 6 / 9 = 0.67: of the rows predicted positive, how many really are.' },
      { q: 'A model always predicts 0 on data with 990 negatives and 10 positives. Accuracy is 0.99. What is its recall?', o: ['0.99', '0.50', '0.00', '1.00'], a: 2,
        why: 'It finds none of the 10 positives: recall = 0 / 10. High accuracy hides a useless model on imbalanced data.' },
      { q: 'Lowering the threshold from 0.5 to 0.3 usually…', o: [
        'raises precision and lowers recall', 'raises recall and lowers precision', 'changes nothing', 'raises the AUC'], a: 1,
        why: 'More rows are called positive, so more real positives are caught (recall 1.00) but more false alarms appear (precision 0.53).' },
      { q: 'AUC = 0.85 means…', o: [
        '85% of predictions are correct', 'a random positive gets a higher score than a random negative 85% of the time',
        'the best threshold is 0.85', 'recall is 0.85'], a: 1,
        why: 'AUC measures ranking across all thresholds: 82 of the 96 positive/negative pairs are ordered correctly.' }
    ],
    tryit: {
      task: 'Write <code>metrics(y_true, proba, t)</code> that returns TP, FP, FN, TN, accuracy, precision, recall and F1 at threshold <code>t</code>, without scikit-learn. Try t = 0.3, 0.5 and 0.7 on a small list and watch precision and recall trade places.',
      hint: 'A row is predicted positive when <code>p &gt;= t</code>. Guard the divisions when TP + FP or TP + FN is 0.',
      solution: [
        'def metrics(y_true, proba, t=0.5):',
        '    pred = [int(p >= t) for p in proba]',
        '    tp = sum(1 for y, p in zip(y_true, pred) if y == 1 and p == 1)',
        '    fp = sum(1 for y, p in zip(y_true, pred) if y == 0 and p == 1)',
        '    fn = sum(1 for y, p in zip(y_true, pred) if y == 1 and p == 0)',
        '    tn = len(y_true) - tp - fp - fn',
        '    prec = tp / (tp + fp) if tp + fp else 0.0',
        '    rec = tp / (tp + fn) if tp + fn else 0.0',
        '    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0',
        '    return tp, fp, fn, tn, (tp + tn) / len(y_true), prec, rec, f1',
        '',
        'y = [1, 1, 1, 0, 0, 0, 1, 0]',
        'p = [0.9, 0.6, 0.35, 0.55, 0.2, 0.4, 0.75, 0.1]',
        'for t in (0.3, 0.5, 0.7):',
        '    print(t, metrics(y, p, t))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
