/* Anomaly Detection track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons
 * (intermediate.js). Every Try-it solution was run with numpy and prints the values in its comments. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewma-rolling': {
    quiz: [
      { q: 'The EWMA mean is m = 50 and α = 0.3. A reading of 90 arrives and is learned. What is the new m?',
        o: ['90', '62', '58', '70'], a: 1,
        why: 'm moves α of the way to the reading: 50 + 0.3 × (90 − 50) = 62. That is the 62.01 jump on the stage.' },
      { q: 'In the lesson, why does the rolling mean fall sharply at minute 13?',
        o: ['The EWMA resets it', 'The spike from minute 8 leaves the 5-value window', 'The readings at minute 13 are unusually low', 'The window grows to 10 values'], a: 1,
        why: 'A window of w = 5 counts the spike fully for 5 minutes (8–12) and then drops it all at once — the “cliff”.' },
      { q: 'You need a baseline over roughly the last 1,000 readings on a small device. What does an EWMA need to store?',
        o: ['1,000 readings', 'About 500 readings', 'Two numbers: the mean and the variance', 'Only the latest reading'], a: 2,
        why: 'An EWMA folds every reading into m and v as it arrives, so its memory does not depend on how much history it represents.' },
      { q: 'What does the gate (<code>continue</code> when |z| > 3) protect against?',
        o: ['Readings arriving out of order', 'The first readings having no variance yet', 'Overflow in the variance', 'The alerting value entering m and v, which widens the band and hides the next anomaly'], a: 3,
        why: 'Without the gate σ jumped to 18.35 and the 3σ band reached 117 ms. With it, m and σ stay at 50.01 and 1.03.' }
    ],
    tryit: {
      task: 'Write <code>ewma_alerts(x, alpha, warm, gate)</code> that returns the minutes that alert (|z| > 3 after <code>warm</code> readings). Use the lesson’s readings but put a second spike of 100 ms at minute 9. Compare the result with and without the gate.',
      hint: 'Copy the loop from the lesson. Compute z from m and v <b>before</b> updating them. When an alert fires, record t, and only skip the update if <code>gate</code> is true.',
      solution: [
          'import numpy as np',
          '',
          'def ewma_alerts(x, alpha=0.3, warm=5, gate=True):',
          '    m, v, alerts = x[0], 0.0, []',
          '    for t in range(1, len(x)):',
          '        d = x[t] - m',
          '        z = d / np.sqrt(v) if v else 0.0',
          '        if t >= warm and abs(z) > 3:',
          '            alerts.append(t)',
          '            if gate:',
          '                continue        # do not learn the alert',
          '        m += alpha * d',
          '        v = (1 - alpha) * (v + alpha * d * d)',
          '    return alerts',
          '',
          'x = [50, 52, 49, 51, 50, 48, 51, 50, 90, 100,',
          '     49, 51, 50, 52, 49, 50, 51, 50]',
          'print(ewma_alerts(x, gate=True))    # [8, 9]',
          'print(ewma_alerts(x, gate=False))   # [8]'
        ].join('\n'),
      lang: 'python'
    }
  },

  'alert-thresholds': {
    quiz: [
      { q: 'At threshold 0.6 there are 3 true alerts and 1 false alarm. What is the precision?',
        o: ['25%', '75%', '100%', '33%'], a: 1,
        why: 'Precision = TP / (TP + FP) = 3 / 4 = 75%: three of the four alerts were real.' },
      { q: 'What usually happens when you <b>lower</b> the threshold?',
        o: ['Recall goes up and precision tends to go down', 'Both precision and recall go up', 'Precision goes up and recall goes down', 'Nothing changes; only the scores matter'], a: 0,
        why: 'More windows alert, so more incidents are caught (recall up), but more normal windows alert too (precision down).' },
      { q: 'F1 chose 0.6, but the cost rule chose 0.4. Why can they disagree?',
        o: ['F1 ignores true positives', 'The cost rule ignores false alarms', 'F1 weighs a miss and a false alarm the same; the cost rule made a miss 10× worse', 'F1 only works for balanced data'], a: 2,
        why: 'F1 is a symmetric balance of precision and recall. When a missed incident is far more expensive, the cheaper choice alerts more.' },
      { q: 'With 4 incidents in 20 windows, a detector that <b>never</b> alerts has what accuracy and recall?',
        o: ['80% accuracy, 0% recall', '20% accuracy, 0% recall', '0% accuracy, 100% recall', '80% accuracy, 80% recall'], a: 0,
        why: 'It is right on the 16 normal windows (16/20 = 80%) but catches none of the incidents. Accuracy hides that, so use precision and recall.' }
    ],
    tryit: {
      task: 'Write <code>best_threshold(s, y, c_miss, c_false)</code> that tries every score as a threshold and returns the one with the lowest cost <code>c_miss·FN + c_false·FP</code>. Run it on the lesson’s 20 scores with costs (10, 1) and then (1, 1).',
      hint: 'Loop over <code>sorted(set(s), reverse=True)</code>; for each threshold build <code>alert = s &gt;= thr</code> and count FN and FP as in <code>confusion()</code>. Keep the lowest cost.',
      solution: [
          'import numpy as np',
          '',
          's = np.array([.93, .81, .72, .64, .58, .52, .47, .44, .41, .36,',
          '              .33, .30, .27, .24, .21, .18, .15, .12, .09, .05])',
          'y = np.array([1, 1, 0, 1, 0, 0, 1, 0, 0, 0,',
          '              0, 0, 0, 0, 0, 0, 0, 0, 0, 0])',
          '',
          'def best_threshold(s, y, c_miss, c_false):',
          '    best = None',
          '    for thr in sorted(set(s), reverse=True):',
          '        alert = s >= thr',
          '        fn = int((~alert & (y == 1)).sum())',
          '        fp = int((alert & (y == 0)).sum())',
          '        cost = c_miss * fn + c_false * fp',
          '        if best is None or cost < best[1]:',
          '            best = (float(thr), cost)',
          '    return best',
          '',
          'print(best_threshold(s, y, 10, 1))   # (0.47, 3)',
          'print(best_threshold(s, y, 1, 1))    # (0.81, 2)'
        ].join('\n'),
      lang: 'python'
    }
  },

  'pca-reconstruction': {
    quiz: [
      { q: 'What does the reconstruction error measure in this lesson?',
        o: ['The distance from the point to the mean μ', 'The squared distance from the point to the PC1 line', 'The point’s z-score on each feature', 'The share of variance on PC1'], a: 1,
        why: 'The point is projected onto PC1 and back; the squared gap between the point and its projection is the error.' },
      { q: 'Point Q has normal z-scores on both features, yet it is flagged. Why?',
        o: ['Its CPU is too high for its traffic, so it is far from the line', 'It lies outside the training range', 'Its request count is negative', 'The threshold is wrong'], a: 0,
        why: 'Each value alone is ordinary; the <b>combination</b> breaks the pattern that CPU rises with traffic. Error 4.10 ≫ 0.160.' },
      { q: 'Point R is extreme on both features but gets an error of 0.0001. What should you add to catch it?',
        o: ['More PCA components', 'A lower threshold', 'Nothing — R is always fine', 'A range or T² check on the position along the components'], a: 3,
        why: 'R follows the pattern, so the reconstruction error is tiny. A range check or Hotelling’s T² measures how far along the line it is.' },
      { q: 'You keep <b>k = 2</b> components on this 2-feature data. What happens to the errors?',
        o: ['They double', 'They are all zero, so nothing is ever flagged', 'Only Q is flagged', 'They become z-scores'], a: 1,
        why: 'With as many components as features, every point is rebuilt exactly. The model must compress to see what does not fit.' }
    ],
    tryit: {
      task: 'Build a small checker with numpy: fit PCA on the 14 training points, use the 99th percentile of their errors as the threshold, and also flag points outside the training range of either feature. Check Q = [4, 6.8], R = [11, 9.9] and a normal point [6, 5.8].',
      hint: 'Use <code>np.linalg.svd(X - mu)</code> and the lesson’s <code>recon_error</code>. For the range, compare with <code>X.min(axis=0)</code> and <code>X.max(axis=0)</code>.',
      solution: [
          'import numpy as np',
          '',
          'X = np.array([[2, 2.9], [3, 3], [3.5, 4], [4, 4], [4.5, 5.1],',
          '              [5, 4.7], [5.5, 5.5], [6, 5.3], [6.5, 6.6], [7, 6.6],',
          '              [7.5, 6.7], [8, 7.7], [8.5, 7.7], [9, 8.4]])',
          'mu = X.mean(axis=0)',
          '_, S, Vt = np.linalg.svd(X - mu)',
          'lo, hi = X.min(axis=0), X.max(axis=0)',
          '',
          'def recon_error(x, k=1):',
          '    xc = x - mu',
          '    proj = xc @ Vt[:k].T @ Vt[:k]',
          '    return ((xc - proj) ** 2).sum(axis=-1)',
          '',
          'thr = np.percentile(recon_error(X), 99)',
          '',
          'def check(p):',
          '    p = np.array(p)',
          '    if recon_error(p) > thr:',
          '        return "anomaly: breaks the pattern"',
          '    if (p < lo).any() or (p > hi).any():',
          '        return "anomaly: outside the trained range"',
          '    return "normal"',
          '',
          'for p in ([4, 6.8], [11, 9.9], [6, 5.8]):',
          '    print(p, check(p))'
        ].join('\n'),
      lang: 'python'
    }
  },

  'change-points': {
    quiz: [
      { q: 'What is the <b>cost</b> of one segment in this lesson?',
        o: ['The number of values in it', 'Its largest jump between two days', 'The sum of squared differences from the segment’s mean', 'Its mean'], a: 2,
        why: '<code>cost(s) = ((s − s.mean()) ** 2).sum()</code>. One mean per segment fits well only if the level is steady inside it.' },
      { q: 'With no split the cost is 211.4; the best split at τ = 8 gives 78.1. What is the gain, and is the split kept with penalty 10?',
        o: ['78.1, kept', '133.3, kept', '133.3, rejected', '289.5, kept'], a: 1,
        why: 'Gain = 211.4 − 78.1 = 133.3, which is more than the penalty of 10, so binary segmentation splits there.' },
      { q: 'You raise the penalty from 10 to 70. What happens?',
        o: ['Only the stronger change (τ = 8, gain 133.3) is kept', 'Both changes are kept', 'More change points are found', 'The segment means change'], a: 0,
        why: 'The second split had a gain of 64.0, now below the penalty, so only τ = 8 survives. A bigger penalty means fewer changes.' },
      { q: 'How is binary segmentation different from CUSUM in the Advanced level?',
        o: ['It needs a known in-control mean', 'It only finds increases', 'It reads one value at a time and alarms live', 'It works offline on the whole series and returns every change point'], a: 3,
        why: 'CUSUM is an online alarm. Binary segmentation looks back at finished data and explains where the level changed and to what.' }
    ],
    tryit: {
      task: 'Write <code>binseg(y, a, b, pen)</code> from the lesson and run it on the 24 days with penalties 0.2, 10, 70 and 150. How many change points does each find?',
      hint: '<code>best_split</code> tries every τ with at least 2 values on each side and returns the τ with the lowest total cost and its gain. Recurse on both sides only when the gain beats the penalty.',
      solution: [
          'import numpy as np',
          '',
          'y = np.array([20.8, 18.9, 20.4, 19.4, 21.2, 19.7, 20.5, 19.1,',
          '              26.3, 28.0, 26.6, 27.6, 25.8, 27.3, 27.9, 26.5,',
          '              23.6, 22.2, 24.1, 22.8, 22.0, 23.4, 23.7, 22.2])',
          '',
          'def cost(s):',
          '    return ((s - s.mean()) ** 2).sum()',
          '',
          'def best_split(y, a, b, m=2):',
          '    taus = range(a + m, b - m + 1)',
          '    c = [cost(y[a:t]) + cost(y[t:b]) for t in taus]',
          '    i = int(np.argmin(c))',
          '    return taus[i], cost(y[a:b]) - c[i]',
          '',
          'def binseg(y, a, b, pen):',
          '    if b - a < 4:',
          '        return []',
          '    tau, gain = best_split(y, a, b)',
          '    if gain <= pen:',
          '        return []',
          '    return binseg(y, a, tau, pen) + [tau] + binseg(y, tau, b, pen)',
          '',
          'for pen in (0.2, 10, 70, 150):',
          '    cps = binseg(y, 0, len(y), pen)',
          '    print(pen, len(cps), cps)',
          '# 0.2 8 [...]   10 2 [8, 16]   70 1 [8]   150 0 []'
        ].join('\n'),
      lang: 'python'
    }
  }
});
