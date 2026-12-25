/* Math for ML track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons (realworld.js).
 * Numbers match the lessons' fixed data. Kumo Pay, Hoshi Logistics, Sakura Mart and all figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fraud-base-rates': {
    quiz: [
      { q: '10,000 payments a day, 1% fraud, recall 90%, false-positive rate 5%. How many alerts a day?', o: ['90', '495', '585', '950'], a: 2,
        why: '90 caught (90% of 100) + 495 false alarms (5% of 9,900) = 585 alerts.' },
      { q: 'What is the precision of those alerts?', o: ['About 15%', '90%', '95%', '5%'], a: 0,
        why: '90 ÷ 585 ≈ 15.4%. High recall and a low false-positive rate still give low precision when the event is rare.' },
      { q: 'Why is 94.95% accuracy a misleading headline for this model?', o: ['Accuracy is computed wrongly', 'A model that never flags anything scores 99% accuracy, so accuracy says little for a rare event', 'Accuracy should be higher than recall', 'Accuracy only counts fraud cases'], a: 1,
        why: 'With 1% fraud, “always legit” is right 99% of the time. Report precision, recall and the counts instead.' },
      { q: 'A missed fraud costs ¥30,000 and a review ¥500. Plan A misses 10 and raises 585 alerts; plan B misses 25 and raises 174. Which is cheaper per day?', o: ['B, because its precision is higher', 'They cost the same', 'It cannot be computed', 'A: ¥592,500 against ¥837,000'], a: 3,
        why: 'A: 10 × 30,000 + 585 × 500 = 592,500. B: 25 × 30,000 + 174 × 500 = 837,000. Precision alone did not pick the cheaper plan.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A partner bank asks about a new model: 50,000 transactions a day, fraud rate 0.2%, recall 95%, false-positive rate 2%. A missed fraud costs about ¥20,000 and a review ¥400. Compute the daily alerts, the precision and the daily cost, and write one sentence for the bank’s operations lead.',
      hint: 'Build the tree with counts: fraud = 50,000 × 0.002. Alerts = TP + FP. Cost = missed × 20,000 + alerts × 400.',
      solution: [
        'n, base = 50_000, 0.002',
        'fraud = n * base                       # 100',
        'tp, fp = 0.95 * fraud, 0.02 * (n - fraud)   # 95, 998',
        'alerts = tp + fp                       # 1,093 a day',
        'print(round(tp / alerts, 3))           # 0.087: about 1 in 11.5 alerts is fraud',
        'print((fraud - tp) * 20_000 + alerts * 400)   # 537200.0 yen a day',
        '# "Plan for ~1,100 reviews a day; fewer than 1 in 10 will be fraud."'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nan-loss-incident': {
    quiz: [
      { q: 'The loss grows by the same factor (×1.44) every step, then becomes nan. What is the first suspect?', o: ['A learning rate that is too high', 'Too little training data', 'A model that is too small', 'A wrong random seed'], a: 0,
        why: 'Steady exponential growth is overshooting: on L = w², lr = 1.1 multiplies w by −1.2 and the loss by 1.44 each step. Lower the learning rate.' },
      { q: 'A row gives its true class a probability of exactly 0. What does −np.log(0.0) return, and what happens next?', o: ['0, and nothing happens', 'An error that stops the program at once', 'inf (with a warning); then 0 × inf in the backward pass gives nan', 'A very large but finite number'], a: 2,
        why: 'NumPy returns inf with a RuntimeWarning, so training keeps going. inf then turns into nan in the gradients and spreads to every weight.' },
      { q: 'A gradient [300, 400] is clipped to a maximum norm of 5. What is the result?', o: ['[5, 5]', '[3, 4]', '[300, 5]', '[0.6, 0.8]'], a: 1,
        why: 'The norm is 500, so the gradient is scaled by 5 ÷ 500: [3, 4]. The direction stays the same; only the length is capped.' },
      { q: 'After fixing an incident like this, which guard is most useful to add to the training loop?', o: ['Restart the job automatically whenever it fails', 'Remove every row that ever produced nan', 'Turn off the warnings', 'Assert the loss is finite each step and log the gradient norm, so the first bad step is caught'], a: 3,
        why: 'Guards make the next incident fast to diagnose: you stop at the first bad step and know which batch caused it. Automatic restarts hide a deterministic cause.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a function <code>safe_step(w, g, loss, lr, max_norm)</code> that raises an error when the loss is not finite, clips g to <code>max_norm</code>, and returns the updated weights. Test it with g = [0.6, 0.8] (no clipping), g = [30, 40] with max_norm 5, and a loss of inf.',
      hint: 'np.isfinite(loss) is False for nan and inf. Clip: if ‖g‖ &gt; max_norm, g = g × max_norm ÷ ‖g‖.',
      solution: [
        'import numpy as np',
        'def safe_step(w, g, loss, lr=0.1, max_norm=5.0):',
        '    if not np.isfinite(loss):',
        '        raise ValueError("non-finite loss: stop and save the batch")',
        '    norm = np.linalg.norm(g)',
        '    if norm > max_norm:',
        '        g = g * (max_norm / norm)',
        '    return w - lr * g',
        'w = np.zeros(2)',
        'print(safe_step(w, np.array([0.6, 0.8]), 1.0))    # [-0.06 -0.08]',
        'print(safe_step(w, np.array([30., 40.]), 1.0))    # [-0.3 -0.4] (clipped to [3, 4])',
        'safe_step(w, np.array([1., 1.]), np.inf)          # ValueError'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ab-test-uplift': {
    quiz: [
      { q: 'Control converts 200 of 5,000 visitors and the variant 230 of 5,000. What is the absolute uplift?', o: ['+15%', '+30 purchases per visitor', '+4.6 pt', '+0.6 percentage points'], a: 3,
        why: '4.6% − 4.0% = +0.6 pt. The +15% is the relative uplift (0.6 ÷ 4.0). Report both so nobody is misled.' },
      { q: 'The uplift is 1.48 standard errors from zero and p ≈ 0.14. What does the p-value mean here?', o: ['If the widget had no effect, a difference at least this large would appear about 14% of the time', 'There is a 14% chance the widget works', 'The uplift is 14%', 'The test has 14% power'], a: 0,
        why: 'A p-value is computed assuming no real effect. It is not the probability that the effect is real.' },
      { q: 'The 95% interval for the uplift is −0.20 to +1.40 pt. What is the right reading?', o: ['The widget has no effect', 'Inconclusive: the data fit no effect and also a sizeable win', 'The widget surely helps', 'The widget surely hurts'], a: 1,
        why: 'The interval contains zero and large positive values. “Not significant” is not “no effect”: the test was too small to tell.' },
      { q: 'The team checks the p-value every morning and plans to stop as soon as it drops below 0.05. What is the problem?', o: ['None, as long as the test is stopped early', 'The test becomes too long', 'Repeated looks give noise many chances to cross 0.05, so false positives rise well above 5%', 'The p-value cannot change over time'], a: 2,
        why: 'Peeking inflates the false-positive rate. Fix the sample size from a power calculation in advance, or use a method designed for sequential looks.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A second Sakura Mart test ran to its planned size: control 600 of 12,000 visitors, variant 690 of 12,000. Compute the rates, the pooled z-score, the two-sided p-value and the 95% interval for the uplift in points, and write the decision in one sentence.',
      hint: 'Pooled p = (600 + 690) ÷ 24,000. SE = √(p(1 − p) × 2 ÷ n). For the interval use √(SE_a² + SE_b²). Φ(x) = 0.5 × (1 + erf(x ÷ √2)).',
      solution: [
        'from math import sqrt, erf',
        'n = 12_000',
        'pa, pb = 600 / n, 690 / n              # 0.05, 0.0575',
        'p = (600 + 690) / (2 * n)',
        'z = (pb - pa) / sqrt(p * (1 - p) * 2 / n)   # 2.58',
        'phi = lambda x: 0.5 * (1 + erf(x / sqrt(2)))',
        'print(round(2 * (1 - phi(z)), 3))      # 0.01',
        'sd = sqrt(pa*(1-pa)/n + pb*(1-pb)/n)',
        'print(round(((pb-pa) - 1.96*sd) * 100, 2), round(((pb-pa) + 1.96*sd) * 100, 2))  # 0.18 1.32',
        '# Ship: +0.75 pt, interval 0.18 to 1.32 pt, clear of zero.'
      ].join('\n'),
      lang: 'python'
    }
  }
});
