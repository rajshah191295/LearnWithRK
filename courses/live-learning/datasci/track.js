/* Data Science track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Prepare: cleaning & pandas',
      rows: [
        ['Missing values', '<code>df.isna().sum()</code> to count; <code>fillna(df[c].median())</code> after removing outliers'],
        ['Duplicates', '<code>df.drop_duplicates()</code> keeps the first copy; count rows before and after'],
        ['Messy text', '<code>.str.lower()</code>, map aliases with <code>.replace()</code>, then <code>.str.title()</code>'],
        ['Impossible values', '<code>df[df[c].between(lo, hi)]</code>; decide on purpose and write it in code'],
        ['Select & filter', '<code>df["col"]</code> is a Series; <code>df[df["units"] &gt; 3]</code> filters with a boolean mask'],
        ['Group & join', '<code>groupby(k).agg(total=("rev", "sum"))</code>; <code>merge(other, on=k)</code> adds columns']
      ]
    },
    {
      h: 'Explore: one question, one chart',
      rows: [
        ['Summary', '<code>describe()</code>: count, mean, std, min, quartiles, max'],
        ['Distribution', 'Histogram: shape, skew, outliers'],
        ['Categories', 'Bar chart of a grouped mean or count'],
        ['Relationship', 'Scatter plot of two numeric columns'],
        ['Trend', 'Line chart over time, in time order']
      ]
    },
    {
      h: 'Features & validation',
      rows: [
        ['One-hot', '<code>pd.get_dummies(df["city"], prefix="city")</code> turns a category into 0/1 columns'],
        ['Scaling', '<code>StandardScaler</code>: z = (x − mean) / std, fitted on training data only'],
        ['Dates & bins', '<code>.dt.dayofweek</code>, <code>.dt.month</code>; <code>pd.cut(age, bins)</code> for ranges'],
        ['Hold-out', '<code>train_test_split(X, y, test_size=0.2, stratify=y)</code>; touch the test set once'],
        ['Cross-validation', '<code>cross_val_score(model, X, y, cv=5)</code>: report mean ± std'],
        ['Over/underfitting', 'Train score ≫ validation score = overfitting; both low = underfitting']
      ]
    },
    {
      h: 'Evaluate',
      rows: [
        ['Confusion matrix', '[[TN, FP], [FN, TP]] at a chosen threshold'],
        ['Precision', 'TP / (TP + FP): of the alarms, how many were real'],
        ['Recall', 'TP / (TP + FN): of the real cases, how many were caught'],
        ['F1', 'Harmonic mean of precision and recall'],
        ['Threshold', 'Lower it to catch more (recall ↑, precision ↓); pick it by the cost of each mistake'],
        ['ROC-AUC', 'Chance that a random positive scores above a random negative; 0.5 = no skill']
      ]
    },
    {
      h: 'Intermediate: experiments, time, segments, pipelines',
      rows: [
        ['A/B test', 'Compare two conversion rates with a z-test; report the p-value and a confidence interval for the difference'],
        ['Significance', 'p &lt; 0.05 means the gap is unlikely to be luck alone; it says nothing about how big or useful the gap is'],
        ['Time series', 'Look for trend and season; rolling means smooth noise; lag features use the past'],
        ['Time split', 'Train on the past, test on the future; never shuffle ordered data'],
        ['k-means', 'Assign points to the nearest centre, move centres to the mean, repeat; scale features first'],
        ['Pipelines', '<code>Pipeline</code> / <code>ColumnTransformer</code> chain preprocessing and model so every step learns from training data only']
      ]
    },
    {
      h: 'Advanced: tuning, imbalance, explainability',
      rows: [
        ['Grid vs random', 'Same budget: random tries more distinct values per knob; sample rates on a log scale'],
        ['Bayesian (TPE)', 'Models the score surface from past trials and samples where improvement is likely'],
        ['Accuracy trap', '95 / 5 data: “always 0” scores 0.95 accuracy and 0 recall'],
        ['Fix imbalance', '<code>class_weight="balanced"</code> (w = n / (2 · n_class)), undersampling, or SMOTE on the training split only'],
        ['PR-AUC', 'Average precision; no-skill baseline = share of positives'],
        ['SHAP', 'Base value + signed SHAP values = this prediction; mean |SHAP| = global importance']
      ]
    },
    {
      h: 'Real world: analysis at work',
      rows: [
        ['Cohorts', 'Group by signup month; rows = cohorts, columns = months since signup; compare columns'],
        ['Cohort vs calendar', 'Bad new rows = who joined changed; bad diagonal = an event hit everyone'],
        ['Rate vs mix', 'Rate = Σ old share × Δrate; mix = Σ Δshare × new rate; they add up to the KPI change'],
        ['KPI jump', 'Assume a data bug first: compare row counts, key uniqueness, timezones, recent joins'],
        ['Join fan-out', 'Duplicate keys on the right side copy rows; use <code>validate="many_to_one"</code>'],
        ['One slide', 'Answer first, their units, one chart, how sure you are, a clear ask, details in the appendix']
      ]
    }
  ],
  project: {
    title: 'Analyse a subscription business end to end',
    intro: 'Use the whole track on one dataset. The starter code generates a fictional meal-kit subscription business (signups, monthly activity and churn) with only NumPy and pandas, so it runs offline. You will clean it, build a cohort table, model churn honestly, and finish with a one-slide recommendation.',
    steps: [
      '<b>Generate and inspect.</b> Run the starter. Use <code>info()</code>, <code>describe()</code> and <code>isna().sum()</code> on <code>customers</code> and <code>activity</code>.',
      '<b>Clean.</b> The generator adds a few duplicate customers, missing ages and impossible ages. Fix each problem on purpose and print the row count after every step.',
      '<b>Explore.</b> Draw one chart per question: the distribution of monthly spend, churn rate by channel (bar), and signups per month (line).',
      '<b>Cohort table.</b> Build the retention triangle from <code>activity</code> with <code>pivot_table</code>. Which cohorts retain worse, and which channel do they come from?',
      '<b>Explain a KPI move.</b> Compare the conversion of the first and last three months by channel and split the change into a rate effect and a mix effect.',
      '<b>Features without leakage.</b> Build features known at the start of each month only (tenure, spend, tickets so far). List each feature with the day it is recorded.',
      '<b>Model churn.</b> Put scaling, one-hot encoding and a logistic regression in a <code>Pipeline</code>. Train on the early months and test on the last three. Report PR-AUC next to the churn rate (its no-skill baseline).',
      '<b>Tune and explain.</b> Try <code>class_weight="balanced"</code> and a small randomized search over <code>C</code> on a log scale. Show the top features by the size of their coefficients (or SHAP values if you use a tree model).',
      '<b>One slide.</b> Write the headline as a recommendation in money or customers, add one chart, say how sure you are, and end with a clear ask. Put the metrics in an appendix.'
    ],
    starter: [
      'import numpy as np',
      'import pandas as pd',
      '',
      'rng = np.random.default_rng(0)',
      'N = 3000',
      'customers = pd.DataFrame({',
      '    "customer": np.arange(N),',
      '    "signup_month": rng.integers(1, 13, N),',
      '    "channel": rng.choice(["search", "social", "referral"], N, p=[.5, .3, .2]),',
      '    "age": rng.normal(38, 11, N).round(),',
      '    "spend": rng.gamma(4, 15, N).round(2),',
      '})',
      'customers.loc[rng.choice(N, 40), "age"] = np.nan          # gaps',
      'customers.loc[rng.choice(N, 5), "age"] = 250              # impossible',
      'customers = pd.concat([customers, customers.sample(30, random_state=0)])  # dupes',
      '',
      '# monthly churn chance depends on channel and spend',
      'base = customers["channel"].map({"search": .08, "social": .18, "referral": .05})',
      'churn_p = (base * np.where(customers["spend"] > 60, .7, 1.2)).to_numpy()',
      'rows = []',
      'for (cid, start), p in zip(customers[["customer", "signup_month"]].to_numpy(), churn_p):',
      '    for month in range(start, 13):',
      '        rows.append((cid, month))',
      '        if rng.random() < p:',
      '            break',
      'activity = pd.DataFrame(rows, columns=["customer", "month"]).drop_duplicates()',
      '',
      '# TODO 1: clean customers (duplicates, missing and impossible ages)',
      '# TODO 2: cohort retention triangle from activity',
      '# TODO 3: features known at the start of a month + a label "churned next month"',
      '# TODO 4: Pipeline + time split (train months 1-9, test 10-12), PR-AUC',
      'print(customers.shape, activity.shape)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Data checks:</b> write a <code>check(df)</code> function with assertions for unique ids, valid ages and row counts, and run it after every step.',
      '<b>Targeting with money:</b> rank customers by churn score, cut them into deciles, and find how many deciles are worth a $15 retention offer if a saved customer is worth $200.',
      '<b>A/B test plan:</b> estimate how many customers per group you need to detect a 2-point drop in churn, then simulate the test.',
      '<b>Dashboard:</b> build a small notebook dashboard that shows each KPI by channel next to the traffic mix, with counts.'
    ]
  }
};
