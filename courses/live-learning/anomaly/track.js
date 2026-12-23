/* Anomaly Detection track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Statistical rules',
      rows: [
        ['Z-score', '<code>z = (x − μ) / σ</code>; flag |z| &gt; 3 (2.5 for small n). Assumes roughly normal data'],
        ['IQR fences', 'Flag below Q1 − 1.5·IQR or above Q3 + 1.5·IQR; no distribution assumed'],
        ['Robust z', '<code>(x − median) / (1.4826 · MAD)</code>; the outliers barely move the baseline'],
        ['Mahalanobis', '<code>D² = (x − μ)ᵀ Σ⁻¹ (x − μ)</code>; respects correlation. Cut-off χ²<sub>p</sub>, e.g. 9.21 for p = 2 at 99%'],
        ['Masking', 'A big outlier inflates μ and σ and hides itself and others; use robust statistics']
      ]
    },
    {
      h: 'Models',
      rows: [
        ['Isolation Forest', 'Random cuts isolate odd points in few splits; score near 1 = anomaly. No scaling needed'],
        ['LOF', 'Density compared with the k nearest neighbours: LOF ≈ 1 normal, LOF ≫ 1 outlier'],
        ['DBSCAN', '<code>eps</code> + <code>min_samples</code>; points no cluster reaches get label −1 (noise)'],
        ['One-Class SVM', 'Boundary around normal data; <code>nu</code> ≈ allowed outlier share, <code>gamma</code> = boundary tightness'],
        ['PCA reconstruction', 'Project onto the main components and back; a large reconstruction error breaks the pattern'],
        ['Autoencoder', 'Trained on normal data only; flag a high reconstruction error (threshold from a clean validation set)']
      ]
    },
    {
      h: 'Time series',
      rows: [
        ['Rolling band', 'Judge each reading against mean ± kσ of the last w points (and the same time last week)'],
        ['EWMA', '<code>m = α·x + (1 − α)·m</code>: forgets smoothly in O(1) memory; a rolling window forgets with a cliff'],
        ['CUSUM', '<code>S = max(0, S + x − μ₀ − k)</code>, alarm when S &gt; h; k ≈ shift / 2, h ≈ 4–5σ'],
        ['Change points', 'Binary segmentation: split where the error drops most, repeat while the gain beats a penalty'],
        ['STL', 'y = trend + seasonal + residual; flag the robust residual. <code>robust=True</code>, right <code>period</code>'],
        ['Anomaly kinds', 'Point (spike), contextual (normal value at the wrong time), collective (level shift)']
      ]
    },
    {
      h: 'Thresholds & evaluation',
      rows: [
        ['Confusion', 'Caught (TP), false alarm (FP), missed (FN), left alone (TN)'],
        ['Precision / recall', 'TP / (TP + FP): alerts that were real · TP / (TP + FN): incidents caught'],
        ['Accuracy trap', 'With 1% anomalies, “flag nothing” is 99% accurate; use precision, recall and PR curves'],
        ['F1 vs cost', 'F1 weighs both errors alike; with a cost per miss and per false alarm, minimise total cost'],
        ['Precision@k', 'Share of real cases in the top k scores; matches a review queue with fixed capacity'],
        ['Break-even', 'Review while hit rate &gt; cost per review ÷ loss per missed case']
      ]
    },
    {
      h: 'In production',
      rows: [
        ['Per-group baselines', '<code>groupby(key).transform(rz)</code>: compare each store, host or user with itself'],
        ['Alert hygiene', 'Persistence (2+ minutes), dedupe per (service, metric), group by dependency root'],
        ['Data first', 'Sentinel values (0, −1, 9999), units, gaps and logger status flags before any model'],
        ['Replay tests', 'Run past incidents through the detector in CI; it must alarm in time'],
        ['Drift', 'Normal changes: refit on recent clean data and watch the alarm rate (zero for too long is a warning too)'],
        ['Labels', 'Rare and late; review a small random sample to learn what the model misses']
      ]
    }
  ],
  project: {
    title: 'Build and tune a detector for a daily business metric',
    intro: 'Put the whole track into practice: generate a realistic daily metric with a trend, a weekly rhythm and a few planted incidents, then build a detector, measure it, and tune it the way a team would at work. The starter runs with NumPy only; add pandas, scikit-learn or statsmodels if you like.',
    steps: [
      '<b>Make the data.</b> Run the starter to create 120 days of orders for 3 stores of different sizes, with a weekly pattern, noise and 6 planted incidents (5 spikes and a slow drift). Keep the list of incident days as your labels.',
      '<b>Baseline rule.</b> Flag days with a plain z-score &gt; 3 over all stores together. Count how many incidents you catch and how many false alarms you get.',
      '<b>Per-store and robust.</b> Switch to a robust z-score (median and MAD) per store. Compare the counts with step 2.',
      '<b>Remove the season.</b> Subtract each store’s weekday median (or use STL with period 7) and score the residual instead. Which incidents appear now?',
      '<b>Catch the drift.</b> Run CUSUM on one store’s residual. Does it find the slow drift that the point rules miss? How many days after it started?',
      '<b>Evaluate.</b> For each method, report precision, recall and alerts per week against your labels. Put them in one small table.',
      '<b>Choose a threshold.</b> Assume a false alarm costs 1 hour of work and a missed incident costs 20 hours. Sweep the threshold and pick the one with the lowest total cost.',
      '<b>Add a replay test.</b> Write an <code>assert</code> that your final detector alarms on every planted incident within 2 days. Break the data on purpose (write 0 for a missing day) and check that the test or a data check catches it.'
    ],
    starter: [
      'import numpy as np',
      '',
      'rng = np.random.default_rng(7)',
      'DAYS, STORES = 120, {"big": 400, "mid": 150, "small": 40}',
      'WEEK = np.array([1.15, 1.0, 0.95, 0.95, 1.05, 0.85, 0.7])  # Mon..Sun',
      '',
      'def make_store(level):',
      '    t = np.arange(DAYS)',
      '    trend = level * (1 + 0.001 * t)',
      '    y = trend * WEEK[t % 7] * rng.normal(1, 0.05, DAYS)',
      '    return y.round()',
      '',
      'data = {s: make_store(lv) for s, lv in STORES.items()}',
      'INCIDENTS = {"big": [30, 95], "mid": [60], "small": [45, 100]}',
      'for s, days in INCIDENTS.items():',
      '    for d in days:',
      '        data[s][d] *= 1.6                   # spikes',
      'data["mid"][80:] *= 1 + 0.01 * np.arange(DAYS - 80)  # slow drift',
      'INCIDENTS["mid"].append(80)',
      '',
      'def robust_z(x):',
      '    med = np.median(x)',
      '    return (x - med) / (1.4826 * np.median(np.abs(x - med)))',
      '',
      'def evaluate(flags, labels, slack=2):',
      '    # TODO: count incidents caught within `slack` days,',
      '    # false alarms, precision and recall',
      '    return {}',
      '',
      'for s, y in data.items():',
      '    flags = np.flatnonzero(np.abs(robust_z(y)) > 3)',
      '    print(s, flags, INCIDENTS[s])  # TODO: evaluate()'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Multivariate:</b> add a second metric per store (refunds) that moves with orders, and compare per-metric z-scores with Mahalanobis distance on the pair.',
      '<b>Models:</b> score the residuals with Isolation Forest or LOF and compare their precision and recall with the robust z-score at the same number of alerts.',
      '<b>Alert hygiene:</b> turn daily flags into incidents by merging flags on consecutive days, and report pages per incident.',
      '<b>Streaming:</b> rewrite the detector to process one day at a time with an EWMA baseline, so it could run every night without reloading history.'
    ]
  }
};
