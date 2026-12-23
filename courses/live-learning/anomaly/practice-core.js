/* Anomaly Detection track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons
 * (scenes.js). Every Try-it solution was run with numpy / pandas / scikit-learn and prints the values in
 * its comments. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'zscore-iqr': {
    quiz: [
      { q: 'Why does the lesson flag |z| > <b>2.5</b> instead of the usual 3 for its 12 readings?',
        o: ['2.5 is always the better cut', 'With n = 12 and population σ, |z| can never go above about 3.18, so 3 would almost never fire', 'numpy cannot compute z above 3', 'Latency data is always normal'], a: 1,
        why: 'With ddof = 0, the largest possible |z| is (n − 1) / √n = 11 / √12 ≈ 3.18. Small samples need a lower cut.' },
      { q: 'After adding 110 ms, the reading 45 drops from z = 2.88 to z = 0.48 and is missed. What is this effect called?',
        o: ['Swamping', 'Overfitting', 'Masking', 'Seasonality'], a: 2,
        why: 'A big outlier pulls the mean up and inflates σ, which hides (masks) the smaller outlier.' },
      { q: 'Q1 = 24.75 and Q3 = 29.25. What is the upper IQR fence?',
        o: ['29.25', '33.75', '36', '43.5'], a: 2,
        why: 'IQR = 29.25 − 24.75 = 4.5, and the upper fence is Q3 + 1.5 × 4.5 = 29.25 + 6.75 = 36.' },
      { q: 'Why did the IQR rule still flag both 45 and 110 after the big reading arrived?',
        o: ['Quartiles depend on the middle of the data, so one extreme value barely moves them', 'IQR uses a larger multiplier', 'IQR ignores the new reading', 'IQR always flags the top two values'], a: 0,
        why: 'The fences only moved from 18 … 36 to 17.5 … 37.5. The mean and σ, in contrast, are dragged by every extreme value.' }
    ],
    tryit: {
      task: 'Write <code>flags(x)</code> that returns the values flagged by |z| > 2.5 and by the IQR fences. Run it on the 12 readings, then again with 110 added, and compare.',
      hint: 'Use <code>x.std()</code> (population σ, as in the lesson) and <code>np.percentile(x, [25, 75])</code>. Return the flagged values with boolean masks.',
      solution: [
          'import numpy as np',
          '',
          'def flags(x, zcut=2.5):',
          '    x = np.asarray(x, dtype=float)',
          '    z = (x - x.mean()) / x.std()',
          '    q1, q3 = np.percentile(x, [25, 75])',
          '    iqr = q3 - q1',
          '    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr',
          '    return x[np.abs(z) > zcut], x[(x < lo) | (x > hi)]',
          '',
          'x = [21, 23, 24, 25, 25, 26, 27, 28, 29, 30, 32, 45]',
          'print(flags(x))            # z: [45]       IQR: [45]',
          'print(flags(x + [110]))    # z: [110]      IQR: [45 110]'
        ].join('\n'),
      lang: 'python'
    }
  },

  'isolation-forest': {
    quiz: [
      { q: 'Why does a random cut isolate point A in about 2 cuts but point P in about 8?',
        o: ['A has larger values', 'A is few and far from the rest, so a random cut soon separates it; P sits in a dense crowd', 'The trees are trained on A only', 'P has a missing feature'], a: 1,
        why: 'Anomalies are “few and different”. Random cuts reach empty space around them quickly, while dense points need many cuts.' },
      { q: 'The score is s = 2<sup>−E[h]/c</sup>. Point A scores 0.71 and P scores 0.40. Which reading is right?',
        o: ['Near 1 means anomaly; well below 0.5 means normal', 'Near 0 means anomaly', 'Both are anomalies because s > 0', 'The score is a probability of being normal'], a: 0,
        why: 'A short average path (small E[h]) pushes s toward 1. P’s long path gives a low score.' },
      { q: 'With 16 points and <code>contamination=0.125</code>, how many points does <code>predict</code> label −1?',
        o: ['1', '4', '8', '2'], a: 3,
        why: '0.125 × 16 = 2. Contamination only sets the threshold on the score; it does not change the trees.' },
      { q: 'In scikit-learn, what does <code>score_samples</code> return?',
        o: ['Path lengths in cuts', 'The labels −1 / 1', 'The <b>negated</b> anomaly score, so lower means more abnormal', 'Probabilities that sum to 1'], a: 2,
        why: 'That is why the lesson writes <code>s = -iso.score_samples(X)</code> to get “higher = more anomalous”.' }
    ],
    tryit: {
      task: 'Make 200 normal points around (5, 5) plus two loners at (9, 9) and (1, 9.5). Fit an <code>IsolationForest</code> and print the two most anomalous indices and the mean score of the normal points.',
      hint: 'Use <code>np.random.default_rng(0)</code>, stack the arrays with <code>np.vstack</code>, then sort <code>-iso.score_samples(X)</code> from high to low.',
      solution: [
          'import numpy as np',
          'from sklearn.ensemble import IsolationForest',
          '',
          'rng = np.random.default_rng(0)',
          'X = np.vstack([rng.normal(5, 0.8, size=(200, 2)),   # normal cluster',
          '               [[9.0, 9.0], [1.0, 9.5]]])           # two loners',
          'iso = IsolationForest(n_estimators=100, random_state=0).fit(X)',
          's = -iso.score_samples(X)          # higher = more anomalous',
          'top2 = np.argsort(s)[::-1][:2]',
          'print(sorted(top2.tolist()))       # [200, 201]: the loners',
          'print(s[:200].mean().round(2))     # normal points score lower'
        ].join('\n'),
      lang: 'python'
    }
  },

  'lof': {
    quiz: [
      { q: 'What does an LOF value close to <b>1</b> mean?',
        o: ['The point is the centre of a cluster', 'The point is as dense as its neighbours, so it is normal for its area', 'The point is an outlier', 'The point has exactly one neighbour'], a: 1,
        why: 'LOF compares the point’s local density with its neighbours’. A ratio near 1 means “like the neighbourhood”.' },
      { q: 'Why does a single global k-distance cutoff fail on this data?',
        o: ['It cannot be computed for k = 3', 'It ignores the dense cluster', 'Points in the sparse cluster are naturally far apart, so a cutoff that catches O also flags 5 normal sparse points', 'It only works in 1-D'], a: 2,
        why: 'O’s 3rd-neighbour distance (1.87) is smaller than an ordinary sparse point’s (2.79). Density must be judged locally.' },
      { q: 'O has lrd 0.606 and its neighbours have mean lrd 1.599. What is LOF(O)?',
        o: ['0.38', '1.00', '2.21', '2.64'], a: 3,
        why: 'LOF = mean lrd of neighbours ÷ own lrd = 1.599 / 0.606 ≈ 2.64, well above 1.5, so O is labelled −1.' },
      { q: 'Why does LOF use the reach-distance max(k_dist(o), d(p, o)) instead of the plain distance?',
        o: ['It smooths out very small distances inside dense groups, making densities more stable', 'It makes LOF faster than k-means', 'It turns distances into probabilities', 'It removes the need for k'], a: 0,
        why: 'Points very close to o all get at least o’s k-distance, so tiny random gaps do not create huge density swings.' }
    ],
    tryit: {
      task: 'Build a dense cluster around (2, 5), a sparse one around (8, 5) and one point at (3.5, 5) just outside the dense cluster. Fit <code>LocalOutlierFactor(n_neighbors=5)</code> and compare the extra point’s score with the median score of the sparse points.',
      hint: 'After <code>fit</code>, the scores are <code>-lof.negative_outlier_factor_</code>. The extra point is the last row.',
      solution: [
          'import numpy as np',
          'from sklearn.neighbors import LocalOutlierFactor',
          '',
          'rng = np.random.default_rng(1)',
          'dense = rng.normal([2, 5], 0.3, size=(30, 2))',
          'sparse = rng.normal([8, 5], 1.5, size=(30, 2))',
          'X = np.vstack([dense, sparse, [[3.5, 5.0]]])   # last: just outside dense',
          '',
          'lof = LocalOutlierFactor(n_neighbors=5)',
          'lof.fit(X)',
          'scores = -lof.negative_outlier_factor_',
          'print(scores[-1].round(2))                 # well above 1.5',
          'print(np.median(scores[30:60]).round(2))   # sparse points stay near 1',
          'print(int(np.argmax(scores)))              # 60: the point O'
        ].join('\n'),
      lang: 'python'
    }
  },

  'dbscan': {
    quiz: [
      { q: 'With <code>eps=1.0, min_samples=4</code>, when is a point a <b>core</b> point?',
        o: ['When it is in the middle of the plot', 'When at least 4 points, itself included, lie within distance 1.0', 'When it has exactly 4 neighbours', 'When it belongs to cluster 0'], a: 1,
        why: 'scikit-learn counts the point itself, so a point with 3 other points inside its eps-circle is core.' },
      { q: 'What is a <b>border</b> point?',
        o: ['A point inside a core point’s eps-circle that is not core itself; it joins but does not expand the cluster', 'A point on the edge of the plot', 'A noise point', 'A point in two clusters at once'], a: 0,
        why: 'Border points are reachable from a core point, so they get the cluster label, but growth only continues from core points.' },
      { q: 'In the lesson, a lone point lies inside border point 8’s circle but stays noise. Why?',
        o: ['It is too far from every point', 'eps is too large', 'Border points never expand a cluster, and no core point reaches it', 'Noise points are chosen at random'], a: 2,
        why: 'Reaching a point needs a chain through core points. Point 8 is only a border point, so the chain stops there.' },
      { q: 'What does label <b>−1</b> mean in <code>db.labels_</code>?',
        o: ['The first cluster', 'A core point', 'An error in the data', 'Noise: no cluster could reach the point — the anomalies'], a: 3,
        why: 'Clusters are numbered 0, 1, …; −1 marks points that belong to no dense region.' }
    ],
    tryit: {
      task: 'Use the lesson’s 21 points. Run <code>DBSCAN(eps=1.0, min_samples=4)</code> and count core, border and noise points. Then try <code>eps=1.5</code> and see what changes.',
      hint: 'Mark core points with <code>db.core_sample_indices_</code>. Noise is <code>labels_ == -1</code>; border is everything else that is not core.',
      solution: [
          'import numpy as np',
          'from sklearn.cluster import DBSCAN',
          '',
          'X = np.array([[1.6, 5.6], [2.2, 6.1], [2.4, 5.3], [1.8, 4.8], [2.9, 5.8],',
          '              [3.0, 4.9], [2.4, 4.4], [3.6, 5.4], [4.4, 5.9],',
          '              [6.4, 2.6], [7.0, 3.1], [7.2, 2.3], [6.6, 1.8], [7.8, 2.8],',
          '              [7.6, 1.6], [8.5, 3.2],',
          '              [5.2, 6.4], [8.8, 6.8], [4.8, 2.4], [1.0, 2.0], [9.2, 1.0]])',
          '',
          'for eps in (1.0, 1.5):',
          '    db = DBSCAN(eps=eps, min_samples=4).fit(X)',
          '    core = np.zeros(len(X), bool)',
          '    core[db.core_sample_indices_] = True',
          '    noise = db.labels_ == -1',
          '    border = ~core & ~noise',
          '    print(eps, "core", core.sum(), "border", border.sum(),',
          '          "noise", noise.sum())'
        ].join('\n'),
      lang: 'python'
    }
  },

  'one-class-svm': {
    quiz: [
      { q: 'What kind of training data does a One-Class SVM need?',
        o: ['Equal numbers of normal and anomalous points', 'Only anomalies', 'Normal behaviour only — no anomaly examples', 'Labelled time stamps'], a: 2,
        why: 'It learns a boundary around the normal region, so anything that lands outside can be called an anomaly.' },
      { q: 'A new point gets <code>decision_function = −0.294</code>. What does <code>predict</code> return?',
        o: ['−1, because it is outside the boundary', '1, because the value is small', '0', 'It depends on gamma only'], a: 0,
        why: 'A negative decision value means outside the learned boundary, so the label is −1 (anomaly). The inside point had +0.038.' },
      { q: 'What does <b>ν (nu)</b> control?',
        o: ['The width of the RBF kernel', 'The number of training epochs', 'The number of features', 'An upper bound on the share of training points allowed outside the boundary'], a: 3,
        why: 'ν = 0.1 lets at most about 10% of the training data fall outside (it is also a lower bound on the share of support vectors).' },
      { q: 'Raising ν from 0.1 to 0.3 in the lesson did what?',
        o: ['Made the boundary looser; no points fell outside', 'Made the boundary tighter; 4 of 20 training points fell outside', 'Removed all support vectors', 'Changed the kernel to linear'], a: 1,
        why: 'A larger ν allows more training points outside, so the boundary hugs the core of the data more tightly.' }
    ],
    tryit: {
      task: 'Fit a <code>OneClassSVM(kernel="rbf", gamma=0.3)</code> on 300 normal points for ν = 0.05, 0.1 and 0.3, and print the share of training points it puts outside the boundary each time.',
      hint: 'The share is <code>(oc.predict(X_train) == -1).mean()</code>. Compare it with ν.',
      solution: [
          'import numpy as np',
          'from sklearn.svm import OneClassSVM',
          '',
          'rng = np.random.default_rng(0)',
          'X_train = rng.normal(5, 1, size=(300, 2))',
          '',
          'for nu in (0.05, 0.1, 0.3):',
          '    oc = OneClassSVM(kernel="rbf", gamma=0.3, nu=nu).fit(X_train)',
          '    out = (oc.predict(X_train) == -1).mean()',
          '    print(nu, f"{out:.0%} of training points outside")'
        ].join('\n'),
      lang: 'python'
    }
  },

  'autoencoder': {
    quiz: [
      { q: 'In the lesson’s network, how many numbers does the code (bottleneck) hold?',
        o: ['8', '1', '3', '16'], a: 2,
        why: '<code>nn.Linear(8, 3)</code> squeezes the 8 inputs into 3 numbers, and <code>nn.Linear(3, 8)</code> rebuilds 8.' },
      { q: 'Why is the autoencoder trained on <b>normal</b> data only?',
        o: ['So it learns to rebuild normal shapes well and rebuilds unusual ones badly', 'Because anomalies make training slower', 'Because PyTorch needs balanced data', 'So the loss reaches zero'], a: 0,
        why: 'The reconstruction error is only a useful signal if the model has never learned how to rebuild the unusual pattern.' },
      { q: 'The threshold is the 99th percentile of training errors (0.18). Roughly what false-alarm rate does that give on normal data like the training set?',
        o: ['0%', 'About 1%', 'About 18%', 'About 50%'], a: 1,
        why: 'By definition about 1% of normal training windows have an error above their 99th percentile.' },
      { q: 'The odd reading gets MSE 8.05 while the normal one gets 0.0025. What made the error so large?',
        o: ['The input had more values', 'The learning rate was too high', 'The code had too many numbers', 'The model never learned a peak where the wave should dip, so it rebuilt a flat guess'], a: 3,
        why: 'Its code was close to zero and the output was nearly flat around 5, far from the 9.5 and 9.0 peak.' }
    ],
    tryit: {
      task: 'Without any deep-learning library, compute the reconstruction MSE for the lesson’s normal and odd readings (input and output values are given) and label each with the 0.18 threshold.',
      hint: 'MSE is the mean of the squared differences: <code>((x - x_hat) ** 2).mean()</code>.',
      solution: [
          'import numpy as np',
          '',
          'def mse(x, x_hat):',
          '    x, x_hat = np.asarray(x), np.asarray(x_hat)',
          '    return ((x - x_hat) ** 2).mean()',
          '',
          'x_n = [7.0, 8.4, 7.9, 5.6, 3.0, 1.6, 2.1, 4.4]',
          'r_n = [7.0, 8.5, 7.9, 5.6, 3.0, 1.5, 2.1, 4.4]',
          'x_a = [7.0, 8.4, 7.9, 5.6, 3.0, 9.5, 9.0, 4.4]',
          'r_a = [5.1, 4.9, 4.7, 4.7, 4.9, 5.1, 5.3, 5.3]',
          'thr = 0.18',
          '',
          'for name, x, r in [("normal", x_n, r_n), ("odd", x_a, r_a)]:',
          '    e = mse(x, r)',
          '    print(name, round(e, 4), "anomaly" if e > thr else "normal")',
          '# normal 0.0025 normal / odd 8.0475 anomaly'
        ].join('\n'),
      lang: 'python'
    }
  },

  'time-series': {
    quiz: [
      { q: 'Why are the rolling mean and σ <b>shifted by 1</b>?',
        o: ['To make the chart smoother', 'pandas needs it for <code>rolling</code>', 'So each reading is judged against the previous readings only, never against itself', 'To skip the first minute'], a: 2,
        why: 'If the 88% spike were inside its own window, it would raise the mean and σ and partly hide itself.' },
      { q: 'After the 88% spike, the band becomes very wide for about 10 minutes. Why?',
        o: ['The spike stays inside the 10-minute window and inflates σ', 'CPU really became more variable', 'The window size grew', 'Seasonality'], a: 0,
        why: 'Rolling σ uses every value in the window, so one spike lifts it to about 15 until it leaves the window.' },
      { q: 'How does the lesson detect the <b>level shift</b> at minute 32?',
        o: ['A z-score above 3', 'The 5-minute median is above the top of the band from 4 minutes earlier', 'The value equals last week’s', 'The rolling σ drops to zero'], a: 1,
        why: 'A median ignores single spikes, and comparing with the old band stops the band from simply absorbing the new level.' },
      { q: 'Why compare with <code>cpu.shift(7 * 24 * 60)</code>?',
        o: ['To smooth the data', 'To remove the trend', 'To fill missing minutes', 'It is the same minute one week earlier, so scheduled weekly jobs are expected, not anomalies'], a: 3,
        why: 'The rise to ~62% also happened last week, so the residual is near 0 and only the 88% spike remains a true anomaly.' }
    ],
    tryit: {
      task: 'Given 12 CPU readings with one spike, build a 5-minute rolling band (mean ± 3σ of the <b>previous</b> 5 readings) with pandas and list the minutes that break it. Then print σ right after the spike.',
      hint: 'Use <code>cpu.rolling(w).mean().shift(1)</code> and the same for <code>.std()</code>; compare the series with the upper and lower band.',
      solution: [
          'import pandas as pd',
          '',
          'cpu = pd.Series([40, 41, 39, 42, 40, 41, 40, 90, 41, 40, 39, 42])',
          'w = 5',
          'mu = cpu.rolling(w).mean().shift(1)',
          'sd = cpu.rolling(w).std().shift(1)',
          'spike = (cpu > mu + 3 * sd) | (cpu < mu - 3 * sd)',
          'print(list(cpu[spike].index))      # [7]',
          'print(round(sd[8], 1))             # sigma right after the spike'
        ].join('\n'),
      lang: 'python'
    }
  }
});
