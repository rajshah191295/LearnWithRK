/* Data Science track — "Go deeper" notes for every lesson (core + advanced).
 * Shown in the collapsible panel under the player: facts, pitfalls, uses, interview Q&A. */
window.LL_DEEPER = {
  'data-cleaning': {
    facts: [
      ['Find gaps', '<code>df.isna().sum()</code> per column'],
      ['Duplicates', '<code>drop_duplicates()</code> keeps the first copy by default'],
      ['Median vs mean', 'Median imputation is robust to outliers; the mean is pulled by them'],
      ['Rule of thumb', 'Fix types and text first, then outliers, then impute']
    ],
    pitfalls: [
      'Imputing (or computing the median) on the full dataset <b>before</b> the train/test split leaks test information — fit imputers on the training split only.',
      'Silently dropping every row with a NaN can remove most of the data and bias it toward “complete” records.',
      'Treating every extreme value as an error — some outliers are real (fraud, VIP customers) and are the signal.',
      'Cleaning by hand in a spreadsheet: the steps cannot be repeated on next month\'s data.'
    ],
    uses: [
      'Merging CRM exports where the same customer appears with different spellings',
      'Sensor data with dropouts and impossible readings',
      'Survey data with free-text answers that need normalising'
    ],
    interview: [
      { q: 'How would you handle missing values?', a: 'First ask <b>why</b> they are missing (random, or tied to the outcome). Then drop, impute (median/mode, model-based) or add a “was missing” indicator — and fit any imputer on training data only.' },
      { q: 'Why might median imputation be preferred to mean imputation?', a: 'The median is not dragged by outliers or skew, so it gives a more typical value for skewed columns like income or age.' }
    ]
  },

  'pandas-dataframes': {
    facts: [
      ['Column', '<code>df["col"]</code> → Series; <code>df[["a", "b"]]</code> → DataFrame'],
      ['Label vs position', '<code>.loc</code> uses labels, <code>.iloc</code> uses integer positions'],
      ['Split-apply-combine', '<code>groupby(...).agg(...)</code>'],
      ['Joins', '<code>merge(how="inner" | "left" | "right" | "outer")</code>']
    ],
    pitfalls: [
      'Chained assignment like <code>df[mask]["x"] = 0</code> may modify a copy — use <code>df.loc[mask, "x"] = 0</code>.',
      'Looping over rows with <code>iterrows()</code> is orders of magnitude slower than vectorised column maths.',
      'A merge on a non-unique key silently multiplies rows — check <code>len()</code> before and after, or pass <code>validate="one_to_one"</code>.'
    ],
    uses: [
      'Aggregating sales per store, region or month for reporting',
      'Joining transaction logs to customer and product tables before modelling',
      'Quick filtering and inspection in notebooks during analysis'
    ],
    interview: [
      { q: 'What is the difference between <code>loc</code> and <code>iloc</code>?', a: '<code>loc</code> selects by index/column <b>labels</b> (slices include the end); <code>iloc</code> selects by integer <b>position</b> (slices exclude the end).' },
      { q: 'How do <code>merge</code> and <code>concat</code> differ?', a: '<code>merge</code> joins tables on key columns like SQL; <code>concat</code> stacks frames along an axis without matching keys.' }
    ]
  },

  'eda-visualization': {
    facts: [
      ['Distribution', 'Histogram or box plot'],
      ['Compare groups', 'Bar chart of a statistic, or box plots per group'],
      ['Relationship', 'Scatter plot; <code>df.corr()</code> for linear association'],
      ['Trend', 'Line chart over time']
    ],
    pitfalls: [
      'Reading the mean alone — one outlier can move it a lot; check the median and the distribution.',
      'Treating correlation as causation, or missing non-linear relationships that a correlation of ~0 hides.',
      'Exploring the test set too: decisions inspired by it leak into the model.'
    ],
    uses: [
      'Spotting data-quality problems (impossible values, gaps) before modelling',
      'Choosing features and transformations (e.g. log for skewed amounts)',
      'Communicating findings to stakeholders with a few clear charts'
    ],
    interview: [
      { q: 'What do you look at first in a new dataset?', a: 'Shape, column types, missing values and summary statistics (<code>info()</code>, <code>describe()</code>), then the target\'s distribution and a few key relationships.' },
      { q: 'Why plot data instead of relying on summary statistics?', a: 'Very different datasets can share the same mean, variance and correlation (Anscombe\'s quartet); only a plot shows the shape.' }
    ]
  },

  'feature-engineering': {
    facts: [
      ['Categories', 'One-hot encoding: one 0/1 column per category'],
      ['Scaling', '<code>StandardScaler</code>: z = (x − mean) / std'],
      ['Dates', 'Extract day of week, month, hour, “days since …”'],
      ['Binning', '<code>pd.cut</code> turns a number into ordered buckets']
    ],
    pitfalls: [
      'Fitting the scaler (or encoder) on <b>all</b> data before splitting — the test set\'s mean and std leak into training. Fit on train, transform test.',
      'Label-encoding nominal categories as 0, 1, 2 for linear models invents an order that does not exist.',
      'Categories unseen in training crash <code>OneHotEncoder</code> at predict time unless <code>handle_unknown="ignore"</code>.',
      'Features computed with information from the future (e.g. a monthly total that includes later days).'
    ],
    uses: [
      'Customer churn models using tenure, usage trends and plan type',
      'Demand forecasting with calendar features (weekday, holidays, month)',
      'Credit scoring with ratios such as debt-to-income'
    ],
    interview: [
      { q: 'Which models need feature scaling?', a: 'Distance- and gradient-based models (k-NN, SVM, linear/logistic regression with regularisation, neural nets). Tree ensembles split on thresholds and are largely scale-invariant.' },
      { q: 'How do you avoid leakage when preprocessing?', a: 'Put the transformers in a scikit-learn <code>Pipeline</code> so they are fitted only on the training folds during cross-validation and on the training split at the end.' }
    ]
  },

  'cross-validation': {
    facts: [
      ['Hold-out', 'Typical 80 / 20 train / test split'],
      ['k-fold', 'Each row validates exactly once; report mean ± std of k scores'],
      ['Classification', '<code>StratifiedKFold</code> keeps class ratios in every fold'],
      ['Time series', '<code>TimeSeriesSplit</code>: always validate on later data']
    ],
    pitfalls: [
      'Preprocessing (scaling, imputing, feature selection) on the full data before CV — it must happen inside each fold, via a Pipeline.',
      'Tuning hyperparameters on the test set: it stops being an unbiased estimate. Tune with CV, test once.',
      'Shuffled k-fold on time series or grouped data (several rows per patient) — use <code>TimeSeriesSplit</code> or <code>GroupKFold</code>.'
    ],
    uses: [
      'Comparing models fairly on small datasets',
      'Hyperparameter search (<code>GridSearchCV</code> uses CV internally)',
      'Estimating how much a score varies, not just its average'
    ],
    interview: [
      { q: 'Why is training accuracy not a good estimate of performance?', a: 'The model has seen those rows and can memorise them; only rows it never trained on show how it generalises.' },
      { q: 'What does a large standard deviation across folds tell you?', a: 'The score depends heavily on which rows land in each fold — the model is unstable or the data is small/heterogeneous, so a single split would be unreliable.' },
      { q: 'What is nested cross-validation?', a: 'An inner CV loop tunes hyperparameters and an outer loop scores the whole tuning procedure, giving an unbiased estimate when you tune and evaluate on the same data.' }
    ]
  },

  'model-evaluation': {
    facts: [
      ['Precision', 'TP / (TP + FP) — of predicted positives, how many are right'],
      ['Recall', 'TP / (TP + FN) — of actual positives, how many are found'],
      ['F1', 'Harmonic mean of precision and recall'],
      ['ROC-AUC', 'Probability a random positive is ranked above a random negative']
    ],
    pitfalls: [
      'Reporting accuracy on imbalanced data: “always predict the majority” can look excellent.',
      'Keeping the default 0.5 threshold when the costs of false positives and false negatives differ.',
      'Choosing the threshold on the test set — pick it on validation data.'
    ],
    uses: [
      'Fraud and disease screening, where recall matters most',
      'Spam filtering, where precision matters (don\'t lose real mail)',
      'Ranking leads or alerts by score (ROC-AUC / PR-AUC)'
    ],
    interview: [
      { q: 'When would you prefer recall over precision?', a: 'When missing a positive is costly — cancer screening or fraud — and a few extra false alarms are acceptable.' },
      { q: 'ROC-AUC or PR-AUC for a rare positive class?', a: 'PR-AUC: ROC-AUC can stay high because the many true negatives keep the false-positive rate low, while PR-AUC exposes poor precision on the rare class.' }
    ]
  },

  'hyperparameter-tuning': {
    facts: [
      ['Grid search', 'Every combination: cost = product of list sizes × k folds'],
      ['Random search', 'Fixed budget <code>n_iter</code>; more distinct values per important knob'],
      ['Bayesian opt.', 'Surrogate model (GP, TPE) proposes the next promising point'],
      ['Scales', 'Learning rate, C, alpha: search on a <b>log</b> scale (<code>loguniform</code>)'],
      ['Refit', '<code>refit=True</code> retrains the best setting on all training data']
    ],
    pitfalls: [
      'Tuning against the test set — tune with CV on training data and score the test set once at the end.',
      'Reporting <code>best_score_</code> as final performance: it is optimistically biased by the selection; use a held-out test set or nested CV.',
      'Preprocessing outside the pipeline, so the scaler sees each validation fold during the search.',
      'Grids on a linear scale for learning rate or regularisation strength, wasting most points in one decade.'
    ],
    uses: [
      'Tuning gradient-boosting models (depth, learning rate, number of trees)',
      'Choosing regularisation strength for linear models',
      'AutoML tools and frameworks like Optuna for expensive deep-learning runs'
    ],
    interview: [
      { q: 'Why does random search often beat grid search at the same budget?', a: 'Usually only a few hyperparameters matter; a grid wastes trials repeating the same few values of them, while random sampling tries a new value of every knob on every trial (Bergstra &amp; Bengio, 2012).' },
      { q: 'What is the difference between a parameter and a hyperparameter?', a: 'Parameters (weights, split thresholds) are learned from data during <code>fit</code>; hyperparameters (depth, learning rate) are set before training and chosen by validation.' },
      { q: 'When is Bayesian optimisation worth it?', a: 'When each evaluation is expensive (minutes to hours) and the space is small-to-medium, so spending computation choosing the next point saves many fits.' }
    ]
  },

  'imbalanced-data': {
    facts: [
      ['Baseline', 'Majority-class accuracy = share of the majority (here 0.95)'],
      ['Balanced weights', 'w<sub>c</sub> = n_samples / (n_classes × n<sub>c</sub>)'],
      ['SMOTE', 'x<sub>new</sub> = x + λ·(x<sub>nn</sub> − x), λ ∈ [0, 1], among k minority neighbours'],
      ['PR-AUC baseline', 'A no-skill model scores the positive rate (0.05), not 0.5']
    ],
    pitfalls: [
      'Resampling <b>before</b> the train/test split (or before CV): synthetic copies of test-set neighbours leak into training and inflate scores. Resample only the training split, inside an imblearn <code>Pipeline</code>.',
      'Judging by accuracy — use precision, recall, F1, PR-AUC, and a confusion matrix.',
      'Forgetting that resampling and class weights shift predicted probabilities — recalibrate if you need true probabilities.',
      'A non-stratified split can leave a fold with almost no positives.'
    ],
    uses: [
      'Fraud detection (well under 1% fraudulent transactions)',
      'Medical screening for rare diseases',
      'Predictive maintenance: failures are rare events',
      'Churn and conversion prediction'
    ],
    interview: [
      { q: 'Your model has 99% accuracy on a 99 / 1 dataset. Is it good?', a: 'Not necessarily — predicting the majority class always gives 99%. Check recall and precision on the minority class and PR-AUC.' },
      { q: 'Oversampling vs undersampling?', a: 'Undersampling discards majority data (fast, but loses information); oversampling (random or SMOTE) keeps all data but can overfit duplicated or synthetic minority points. Class weights are often a simpler first try.' },
      { q: 'Why must SMOTE be applied only to training data?', a: 'The test set must reflect the real class distribution, and synthetic points built from test rows would leak information into training.' }
    ]
  },

  'shap': {
    facts: [
      ['Additivity', 'base value + Σ SHAP values = model output for that row'],
      ['Base value', 'E[f(X)]: average model output over the background / training data'],
      ['Origin', 'Shapley values from cooperative game theory (Lundberg &amp; Lee, 2017)'],
      ['TreeExplainer', 'Exact, fast SHAP for tree ensembles (polynomial time)'],
      ['Global', 'Mean |SHAP| per feature ranks importance across rows']
    ],
    pitfalls: [
      'Reading SHAP as causal: it explains what the <b>model</b> does, not what happens if you change the feature in the real world.',
      'Correlated features share or swap credit, so one of a correlated pair can look unimportant.',
      'For classifiers, SHAP values are often in <b>log-odds</b> units, not probability — check the output space before reading numbers.',
      'Explaining a model that leaks or overfits: SHAP will faithfully explain the wrong behaviour.'
    ],
    uses: [
      'Giving reasons for credit decisions (adverse-action explanations)',
      'Debugging models: spotting leaky or surprising features',
      'Explaining risk scores to clinicians or business users'
    ],
    interview: [
      { q: 'What property makes SHAP values “fair”?', a: 'They are the unique attribution satisfying efficiency (they sum to output − base value), symmetry, dummy (a feature that never changes the output gets 0) and additivity.' },
      { q: 'How does SHAP differ from impurity-based feature importance?', a: 'Impurity importance is global only and biased toward high-cardinality features; SHAP gives signed per-row attributions that also aggregate into a global ranking.' },
      { q: 'What does a negative SHAP value mean?', a: 'For this row, that feature\'s value moved the prediction <b>below</b> the base value (average prediction).' }
    ]
  }
};
