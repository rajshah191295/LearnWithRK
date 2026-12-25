/* Math for ML track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lessons' fixed data. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'softmax-cross-entropy': {
    quiz: [
      { q: 'Logits [2.0, 1.0, 0.1] give softmax probabilities [0.659, 0.242, 0.099]. The true class is cat (the first). What is the cross-entropy loss?', o: ['0.659', '0.341', '0.417', '1.000'], a: 2,
        why: 'Cross-entropy with a one-hot label is −ln p(true class) = −ln 0.659 ≈ 0.417. 0.341 is 1 − p, which is the size of the gradient on cat, not the loss.' },
      { q: 'Which result does softmax([1000, 999, 998]) computed naively with exp give in float64?', o: ['[0.665, 0.245, 0.090]', '[nan, nan, nan], because exp(1000) overflows to inf', '[1, 0, 0]', '[0.333, 0.333, 0.333]'], a: 1,
        why: 'exp(1000) is far above the float64 limit (about 1.8 × 10³⁰⁸), so it becomes inf and inf ÷ inf = nan. Subtracting the max first gives [0.665, 0.245, 0.090].' },
      { q: 'What is the gradient of softmax + cross-entropy with respect to the logits?', o: ['p − y', 'y − p', '−log p', 'p × (1 − p)'], a: 0,
        why: 'For the combined softmax and cross-entropy, ∂loss/∂z = p − y: here [−0.341, 0.242, 0.099]. Gradient descent subtracts it, raising the true class’s logit.' },
      { q: 'Your model’s last layer already applies softmax, and you pass its output to a framework loss that expects logits. What goes wrong?', o: ['Nothing, the loss detects it', 'The loss becomes negative', 'The model trains faster', 'Softmax is applied twice: outputs are squashed towards uniform and training is weak or wrong'], a: 3,
        why: 'Losses such as PyTorch’s cross_entropy apply a log-softmax inside. Feed them raw logits; apply softmax yourself only when you need probabilities for display or decisions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A three-class model outputs logits [3.0, 1.0, 0.2] and the true class is the <b>second</b> one. Write a stable softmax, print the probabilities and the cross-entropy loss, then divide the logits by a temperature of 2 and print the new probabilities.',
      hint: 'Subtract the max logit before exp. Loss = −ln p[true]. Dividing logits by T &gt; 1 makes the distribution flatter.',
      solution: [
        'import numpy as np',
        'def softmax(z):',
        '    e = np.exp(z - z.max())             # stable',
        '    return e / e.sum()',
        'z = np.array([3.0, 1.0, 0.2])',
        'p = softmax(z)',
        'print(p.round(3))                     # [0.836 0.113 0.051]',
        'print(round(-np.log(p[1]), 3))        # 2.179: the model is quite wrong',
        'print(softmax(z / 2).round(3))        # [0.619 0.228 0.153] flatter'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pca-eigen': {
    quiz: [
      { q: 'The covariance matrix is [[3.125, 1.875], [1.875, 3.125]]. What does the off-diagonal 1.875 tell you?', o: ['The two features tend to rise and fall together', 'Each feature’s variance', 'The features are unrelated', 'The data has 1.875 outliers'], a: 0,
        why: 'Off-diagonal entries are covariances. Positive means the features move together; the diagonal holds the variances.' },
      { q: 'C @ [1, 1] = [5, 5]. What does that show?', o: ['[1, 1] is a data point', 'The determinant of C is 5', '[1, 1] is an eigenvector of C with eigenvalue 5: the variance along that direction', 'C is the identity matrix'], a: 2,
        why: 'C u = λ u means C only stretches u. For a covariance matrix, λ is the variance of the data projected onto u, and the largest one is PC1.' },
      { q: 'The eigenvalues are 5 and 1.25. What share of the variance does the first component explain?', o: ['50%', '80%', '25%', '100%'], a: 1,
        why: '5 ÷ (5 + 1.25) = 5 ÷ 6.25 = 0.8. Keeping only PC1 keeps 80% of the spread.' },
      { q: 'One feature is in yen (values in thousands), another in minutes (values around 15). What happens if you run PCA without scaling?', o: ['Nothing: PCA is scale-free', 'PCA will refuse to run', 'The minutes feature dominates PC1', 'PC1 will mostly follow the yen feature, only because of its unit'], a: 3,
        why: 'PCA maximises variance, and variance grows with the square of the unit. Standardise first unless the units really are comparable.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Four centred samples are [2, 2], [−2, −2], [1, −1] and [−1, 1]. Compute the covariance matrix (divide by n), its eigenvalues and eigenvectors, and the explained variance ratio. Then project the samples onto PC1.',
      hint: 'C = X.T @ X / len(X). np.linalg.eigh returns eigenvalues in ascending order, so PC1 is the last column of the eigenvector matrix.',
      solution: [
        'import numpy as np',
        'X = np.array([[2, 2], [-2, -2], [1, -1], [-1, 1]])',
        'C = X.T @ X / len(X)                  # [[2.5 1.5] [1.5 2.5]]',
        'vals, vecs = np.linalg.eigh(C)',
        'print(vals)                           # [1. 4.]',
        'print(vals / vals.sum())              # [0.2 0.8]',
        'u1 = vecs[:, 1]                       # ±[0.707 0.707]',
        'print((X @ u1).round(3))              # ±[ 2.828 -2.828  0.  0. ]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'conditioning-scaling': {
    quiz: [
      { q: 'L = ½(w₁² + 10·w₂²). What is the largest learning rate plain gradient descent can use without diverging?', o: ['Just under 0.2', 'Just under 1', 'Just under 2', 'Any value'], a: 0,
        why: 'The steepest curvature is 10, and stability needs lr &lt; 2 ÷ 10 = 0.2. The flat direction could take far more, but the steep one sets the cap.' },
      { q: 'What is the condition number of that loss?', o: ['1', '0.1', '10', '100'], a: 2,
        why: 'κ = largest ÷ smallest curvature = 10 ÷ 1 = 10. A round bowl has κ = 1.' },
      { q: 'Why did the path zig-zag?', o: ['The data had noise', 'In the steep direction each step overshoots and flips sign (×−0.8), while the flat direction barely moves (×0.82)', 'Momentum was too high', 'The minimum moved during training'], a: 1,
        why: 'With lr = 0.18: steep direction 1 − 0.18 × 10 = −0.8 (flip), flat direction 1 − 0.18 × 1 = 0.82 (crawl).' },
      { q: 'Rescaling w₂ made the bowl round. How many steps did it take to reach a loss below 0.001, compared with 24 before?', o: ['24', '12', '1', '3'], a: 3,
        why: 'With curvatures 1 and 1, lr = 0.9 shrinks every direction by 0.1 per step: 3 steps from a loss of 13.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A loss has curvatures 1 and 100: L = ½(w₁² + 100·w₂²). Using the <code>steps_to</code> function from the lesson, count the steps from (−4, 1) with lr = 0.019, then the steps after rescaling to a round bowl (start (−4, 10), lr = 0.9). What does the ratio say about poorly scaled features?',
      hint: 'The steep direction limits lr to below 2 ÷ 100 = 0.02. The flat direction then shrinks by only 1 − 0.019 = 0.981 per step.',
      solution: [
        'import numpy as np',
        'def steps_to(c, lr, w, tol=1e-3):',
        '    n = 0',
        '    while 0.5 * (c * w**2).sum() >= tol:',
        '        w, n = w - lr * c * w, n + 1',
        '    return n',
        'print(steps_to(np.array([1.0, 100.0]), 0.019, np.array([-4.0, 1.0])))  # 235',
        'print(steps_to(np.array([1.0, 1.0]), 0.9, np.array([-4.0, 10.0])))     # 3',
        '# kappa = 100 made plain GD about 80x slower; scale the features'
      ].join('\n'),
      lang: 'python'
    }
  }
});
