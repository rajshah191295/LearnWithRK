/* Anomaly Detection — "Go deeper" notes for every lesson (7 core + 3 advanced). */
window.LL_DEEPER = {
  'zscore-iqr': {
    facts: [
      ['Type', 'Unsupervised, univariate'],
      ['Cost', 'z: O(n) · quartiles: O(n log n) sort (O(n) selection)'],
      ['Rules', '|z| &gt; 3 (2.5 for small n) · fences Q1 − 1.5·IQR, Q3 + 1.5·IQR'],
      ['Assumes', 'z-score: roughly normal data · IQR: no distribution, robust to 25% contamination']
    ],
    pitfalls: [
      '<b>Masking</b>: large outliers inflate the mean and σ, hiding smaller ones — use median/MAD or IQR.',
      'With population σ, |z| can never exceed (n−1)/√n, so a 3σ rule is blind for n ≤ 10.',
      'Skewed data (amounts, latencies) produces many false flags on the long tail — log-transform first.',
      'Per-feature checks miss <b>multivariate</b> anomalies that are only odd in combination.'
    ],
    uses: [
      'Data cleaning before model training',
      'Simple guard rails on sensor readings and transaction amounts',
      'Dashboard KPI alerts with fixed thresholds'
    ],
    interview: [
      { q: 'Why is the IQR rule more robust than the z-score?', a: 'Quartiles ignore the extreme 25% on each side, so a few huge values barely move them; the mean and σ have a breakdown point of 0 — one value can drag them arbitrarily.' },
      { q: 'What is the modified z-score?', a: '<code>M = 0.6745·(x − median) / MAD</code>; Iglewicz and Hoaglin suggest flagging |M| &gt; 3.5. It is the robust version of z.' }
    ]
  },

  'isolation-forest': {
    facts: [
      ['Type', 'Unsupervised, tree ensemble'],
      ['Cost', 'Train O(t·ψ log ψ), score O(t log ψ) per point; ψ = <code>max_samples</code> (default min(256, n))'],
      ['Score', 's(x) = 2<sup>−E[h(x)] / c(ψ)</sup>: near 1 → anomaly, well below 0.5 → normal'],
      ['Key params', '<code>n_estimators</code>=100, <code>max_samples</code>, <code>contamination</code>, <code>max_features</code>'],
      ['Scaling', 'Not needed — cuts are per feature']
    ],
    pitfalls: [
      '<code>contamination</code> only sets the threshold; guessing it wrong over- or under-flags. Prefer ranking by score.',
      'Axis-parallel cuts create score artefacts along the axes; Extended Isolation Forest uses random hyperplanes.',
      'Many irrelevant features dilute the cuts — anomalies in a few dimensions get missed.',
      'In sklearn, <code>score_samples</code> returns the <b>negated</b> score: lower = more abnormal.'
    ],
    uses: [
      'Card and payment fraud screening',
      'Network intrusion and log anomaly detection',
      'Manufacturing and IoT telemetry outliers'
    ],
    interview: [
      { q: 'Why are anomalies isolated in fewer cuts?', a: 'They are few and lie in sparse regions, so a random split separates them from the rest early; dense normal points need many splits.' },
      { q: 'Why train each tree on a small subsample?', a: 'Subsampling (ψ ≈ 256) reduces swamping and masking by thinning dense clusters, and it makes training fast and independent of n.' },
      { q: 'What is c(n)?', a: 'The average path length of an unsuccessful BST search, <code>2H(n−1) − 2(n−1)/n</code>; it normalises depths so scores compare across sample sizes.' }
    ]
  },

  'lof': {
    facts: [
      ['Type', 'Unsupervised, density-based (local)'],
      ['Cost', 'O(n²) brute force; ≈ O(n log n) with a KD/ball tree in low dimensions'],
      ['Key param', '<code>n_neighbors</code> k (sklearn default 20)'],
      ['Reading', 'LOF ≈ 1 like its neighbours · LOF ≫ 1 outlier']
    ],
    pitfalls: [
      'Results depend strongly on k: too small is noisy, too large blurs small clusters together.',
      'Distance-based, so features must be <b>scaled</b>.',
      'For new data use <code>novelty=True</code> and <code>predict</code>; <code>fit_predict</code> only labels the training set.',
      'Distances concentrate in high dimensions, so densities become uninformative.'
    ],
    uses: [
      'Fraud detection across customer segments of different density',
      'Network intrusion detection',
      'Outlier removal in sensor networks'
    ],
    interview: [
      { q: 'Why LOF instead of a global kNN-distance rule?', a: 'It compares each point’s density to its neighbours’ density, so it handles clusters of different densities; a global distance cutoff flags whole sparse clusters.' },
      { q: 'What does the reachability distance do?', a: '<code>max(k-dist(o), d(p, o))</code> smooths distances for points very close to o, reducing statistical fluctuation in the local density.' }
    ]
  },

  'dbscan': {
    facts: [
      ['Type', 'Unsupervised clustering; noise (label −1) = anomalies'],
      ['Key params', '<code>eps</code> (radius) and <code>min_samples</code> (sklearn counts the point itself)'],
      ['Cost', '≈ O(n log n) with a spatial index, O(n²) worst case'],
      ['Strengths', 'Arbitrary cluster shapes, no need to choose the number of clusters']
    ],
    pitfalls: [
      'One global <code>eps</code> cannot fit clusters of different density — use HDBSCAN or OPTICS.',
      'Choose <code>eps</code> from the knee of a sorted k-distance plot, not by guessing.',
      'Unscaled features make <code>eps</code> meaningless along some axes.',
      'Border points reachable from two clusters are assigned by processing order.'
    ],
    uses: [
      'GPS and geospatial outlier removal',
      'Grouping network flows and flagging unusual ones',
      'Cleaning noisy clusters before downstream analysis'
    ],
    interview: [
      { q: 'Define core, border and noise points.', a: 'A core point has at least <code>min_samples</code> points within <code>eps</code>; a border point is within <code>eps</code> of a core point but not core itself; everything else is noise.' },
      { q: 'Why is DBSCAN better than k-means for anomalies?', a: 'k-means must assign every point to a cluster and assumes round clusters; DBSCAN explicitly leaves unreachable points as noise.' }
    ]
  },

  'one-class-svm': {
    facts: [
      ['Type', 'Novelty detection, trained on (mostly) normal data'],
      ['<code>nu</code>', 'Upper bound on the fraction of training outliers, lower bound on the fraction of support vectors'],
      ['<code>gamma</code>', 'RBF width: large → tight, wiggly boundary; small → smooth, loose'],
      ['Cost', 'Kernel training ≈ O(n²)–O(n³): impractical beyond tens of thousands of rows'],
      ['Output', '<code>decision_function</code> &lt; 0 → outlier (−1)']
    ],
    pitfalls: [
      'Very sensitive to feature <b>scaling</b> and to <code>gamma</code>.',
      'Contaminated training data pulls the boundary around the anomalies.',
      'No natural probability score; thresholds are hard to calibrate.',
      'For large data use <code>SGDOneClassSVM</code> with a kernel approximation (Nystroem).'
    ],
    uses: [
      'Machine health: learn normal vibration, flag new behaviour',
      'Intrusion detection trained on clean traffic',
      'Novelty detection in images or documents (on embeddings)'
    ],
    interview: [
      { q: 'What does <code>nu</code> control?', a: 'It bounds the fraction of training points allowed outside the boundary (and is a lower bound on the support-vector fraction), so it acts like an expected contamination rate.' },
      { q: 'One-class SVM vs SVDD?', a: 'Schölkopf’s OC-SVM separates data from the origin with a hyperplane in feature space; SVDD fits the smallest enclosing hypersphere. With an RBF kernel they are equivalent.' }
    ]
  },

  'autoencoder': {
    facts: [
      ['Type', 'Semi-supervised: train on normal data only'],
      ['Score', 'Reconstruction error (e.g. MSE) per sample'],
      ['Threshold', 'High percentile of errors on clean validation data'],
      ['Key params', 'Bottleneck size, depth, epochs, regularisation']
    ],
    pitfalls: [
      'A bottleneck that is too wide learns the identity and reconstructs anomalies too.',
      'Anomalies in the training set teach the model to reconstruct them.',
      'Unscaled inputs let one feature dominate the error.',
      'Concept drift raises errors on normal data — retrain and re-threshold periodically.'
    ],
    uses: [
      'Predictive maintenance from vibration or acoustic signals',
      'Fraud detection on transaction features',
      'Defect detection in images; log sequences with LSTM autoencoders'
    ],
    interview: [
      { q: 'Why does reconstruction error flag anomalies?', a: 'The network only learns to compress patterns present in normal data, so unfamiliar inputs reconstruct poorly and give a large error.' },
      { q: 'How do you pick the threshold without labels?', a: 'Use a high percentile (e.g. 99th) of errors on held-out normal data, then tune with any labelled incidents or the alert budget.' }
    ]
  },

  'time-series': {
    facts: [
      ['Type', 'Unsupervised, streaming'],
      ['Cost', 'O(1) amortised per point with rolling sums'],
      ['Key params', 'Window w, band width k·σ, seasonal lag'],
      ['Anomaly kinds', 'Point (spike), contextual (normal value at the wrong time), collective (level shift)']
    ],
    pitfalls: [
      'Exclude the current point from its own baseline (<code>shift(1)</code>), or spikes hide themselves.',
      'A spike inflates the rolling σ for a whole window — robust stats (median, MAD) avoid it.',
      'Ignoring seasonality turns every daily peak into an alert.',
      'Too-sensitive bands cause alert fatigue; tune to an alert budget.'
    ],
    uses: [
      'Infrastructure monitoring: CPU, latency, error rates',
      'Business KPIs: orders, sign-ups, revenue',
      'IoT sensor streams'
    ],
    interview: [
      { q: 'Point vs contextual vs collective anomaly?', a: 'A point anomaly is odd on its own; a contextual one is odd only for its time or context (high traffic at 3 a.m.); a collective one is a run of values that is odd together (a level shift).' },
      { q: 'How do you handle seasonality?', a: 'Compare against the same phase of the cycle (seasonal lag), or decompose the series and threshold the residual.' }
    ]
  },

  'mahalanobis': {
    facts: [
      ['Type', 'Unsupervised, parametric (elliptical / Gaussian assumption)'],
      ['Formula', 'D² = (x − μ)ᵀ Σ⁻¹ (x − μ)'],
      ['Threshold', 'If x ~ N(μ, Σ) in p dims, D² ~ χ²<sub>p</sub>; e.g. χ²<sub>2</sub>(0.99) = 9.21'],
      ['Cost', 'Fit O(n·p² + p³) · score O(p²) per point'],
      ['Special cases', 'Σ = I → Euclidean; diagonal Σ → sum of squared z-scores']
    ],
    pitfalls: [
      'The sample μ and Σ are themselves pulled by outliers — use a robust estimate (<code>MinCovDet</code>, <code>EllipticEnvelope</code>).',
      'Σ is singular when features are collinear or p ≥ n — use shrinkage (<code>LedoitWolf</code>) or a pseudo-inverse.',
      'Multimodal or strongly non-Gaussian data breaks the single-ellipse model.',
      'With estimated μ and Σ the χ² cutoff is only approximate for small n.'
    ],
    uses: [
      'Multivariate process monitoring (Hotelling’s T²)',
      'Fraud scoring over several correlated features',
      'Out-of-distribution detection on neural-network embeddings'
    ],
    interview: [
      { q: 'Why not Euclidean distance?', a: 'Euclidean distance ignores scale and correlation; Mahalanobis whitens the data so a step across the correlation counts far more than one along it.' },
      { q: 'Why is the threshold a χ² quantile?', a: 'For Gaussian data, Σ<sup>−1/2</sup>(x − μ) is standard normal in p dims, so D² is a sum of p squared standard normals: χ² with p degrees of freedom.' }
    ]
  },

  'cusum': {
    facts: [
      ['Type', 'Unsupervised, sequential (statistical process control)'],
      ['Statistic', 'S<sub>t</sub> = max(0, S<sub>t−1</sub> + x<sub>t</sub> − μ₀ − k); alarm when S<sub>t</sub> &gt; h'],
      ['Key params', 'k ≈ δ/2 (half the shift to detect), h ≈ 4–5σ'],
      ['Cost', 'O(1) time and memory per point'],
      ['Assumes', 'Known in-control mean μ₀ and σ, independent readings']
    ],
    pitfalls: [
      'A wrong baseline μ₀ or σ causes constant false alarms or missed shifts — estimate them on clean in-control data.',
      'Autocorrelated data inflates false alarms; model the series and run CUSUM on residuals.',
      'The upper statistic only sees increases — run a lower S⁻ too for two-sided detection.',
      'Without a reset after an alarm, one shift keeps alarming.'
    ],
    uses: [
      'Manufacturing quality control',
      'Detecting gradual latency or error-rate regressions after a deploy',
      'Concept-drift detection on model error streams (Page–Hinkley is a close cousin)'
    ],
    interview: [
      { q: 'CUSUM vs a Shewhart 3σ chart?', a: 'Shewhart judges each point alone, so it is good at big jumps but slow on small shifts; CUSUM accumulates evidence and detects shifts of about 1σ much sooner.' },
      { q: 'What is the average run length (ARL)?', a: 'The expected number of readings until an alarm: you want a long ARL in control (few false alarms) and a short one after a shift. k and h trade one against the other.' }
    ]
  },

  'seasonal-decomposition': {
    facts: [
      ['Type', 'Unsupervised; decomposition + residual thresholding'],
      ['Model', 'Additive y = trend + seasonal + residual (log y for multiplicative seasonality)'],
      ['STL params', '<code>period</code>, <code>seasonal</code> smoother length (odd, default 7), <code>robust=True</code> to down-weight outliers'],
      ['Residual rule', '|r − median| &gt; 3 · 1.4826 · MAD']
    ],
    pitfalls: [
      'A wrong <code>period</code> leaves the cycle in the residual and floods it with false alarms.',
      'Without <code>robust=True</code>, anomalies leak into the trend and seasonal parts and shrink their own residual.',
      'Several cycles (daily + weekly) need <code>MSTL</code>; holidays need calendar features.',
      'Estimates near the series ends are less stable — be careful when scoring the latest points.'
    ],
    uses: [
      'Web traffic, sales and sign-up KPIs with weekly cycles',
      'Infrastructure metrics with daily patterns',
      'Energy load monitoring; Twitter’s Seasonal Hybrid ESD works this way'
    ],
    interview: [
      { q: 'Why detect anomalies on the residual?', a: 'Trend and seasonality explain most of the variance, so a value can look normal in raw terms yet be far from what is expected for that day; the residual isolates that surprise.' },
      { q: 'STL vs classical <code>seasonal_decompose</code>?', a: 'Classical decomposition uses moving averages, a fixed seasonal pattern and leaves NaNs at the ends; STL uses LOESS, lets the season evolve, and has a robust mode.' },
      { q: 'Why scale MAD by 1.4826?', a: 'For normal data MAD ≈ 0.6745σ, so 1.4826·MAD estimates σ consistently while ignoring outliers.' }
    ]
  }
};
