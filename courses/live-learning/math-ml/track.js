/* Math for ML track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All data and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Vectors & matrices',
      rows: [
        ['Dot product', '<code>u @ v</code> = Σ uᵢvᵢ = ‖u‖ ‖v‖ cos θ: length × agreement'],
        ['Cosine similarity', '<code>u @ v / (‖u‖ ‖v‖)</code>: 1 same direction, 0 unrelated, −1 opposite'],
        ['Matrix columns', 'Column k of M is where the k-th axis lands: M is a function on space'],
        ['Order matters', '<code>A @ B</code> means “B first, then A”; usually A @ B ≠ B @ A'],
        ['Determinant', 'Area scale of the map; 0 = space squashed, no inverse'],
        ['Shapes', '(n, k) @ (k, m) → (n, m); cost n × k × m multiply-adds']
      ]
    },
    {
      h: 'Calculus for training',
      rows: [
        ['Derivative', 'Slope at a point: ΔL ≈ L′(w) × Δw for small nudges'],
        ['Gradient', 'Vector of partial derivatives; points uphill'],
        ['Gradient descent', '<code>w = w - lr * grad</code>, repeated'],
        ['Learning rate', 'Too small: slow. Too big: bouncing or divergence (lr &lt; 2 ÷ curvature on a bowl)'],
        ['Chain rule', '∂L/∂w = product of local slopes along the path from L to w'],
        ['Check a derivative', '<code>(L(w+h) - L(w-h)) / (2*h)</code> with h ≈ 1e-5']
      ]
    },
    {
      h: 'Statistics & probability',
      rows: [
        ['Mean, variance, SD', 'Centre; mean squared deviation; its square root in the data’s unit'],
        ['ddof', 'NumPy divides by n (ddof=0); pandas and np.cov by n − 1'],
        ['z-score', '(x − mean) ÷ SD; fit the scaler on training data only'],
        ['Bayes’ rule', 'P(A | B) = P(B | A) P(A) ÷ P(B); with rare events, start from the base rate'],
        ['Precision / recall', 'TP ÷ (TP + FP) / TP ÷ (TP + FN); accuracy misleads on rare classes'],
        ['Standard error', '√(p(1 − p) ÷ n) for a rate; 95% interval ≈ estimate ± 1.96 SE']
      ]
    },
    {
      h: 'Probabilities from models',
      rows: [
        ['Softmax', 'exp(z) ÷ Σ exp(z): positive, sums to 1; subtract max(z) first'],
        ['Cross-entropy', '−log p(true class); confident and wrong is punished hard'],
        ['Gradient', 'softmax + cross-entropy → p − y'],
        ['Use logits', 'Framework losses take raw logits and apply a stable log-softmax inside'],
        ['Temperature', 'z ÷ T: T &gt; 1 flatter, T &lt; 1 sharper']
      ]
    },
    {
      h: 'Hard cases',
      rows: [
        ['PCA', 'Eigenvectors of the covariance; eigenvalue = variance along it; standardise first'],
        ['Condition number', 'Largest ÷ smallest curvature; big κ = zig-zag and slow descent'],
        ['Fixes for κ', 'Scale features, momentum, Adam, normalisation layers'],
        ['nan / inf', 'Causes: lr too big, log(0), exp overflow, bad records; find the first non-finite value'],
        ['Gradient clipping', 'If ‖g‖ &gt; c: g × c ÷ ‖g‖, same direction, capped length'],
        ['Peeking', 'Fix the sample size of an A/B test before it starts; do not stop at the first p &lt; 0.05']
      ]
    }
  ],
  project: {
    title: 'Logistic Regression From Scratch',
    intro: 'Build a tiny classifier with nothing but NumPy and the maths of this track: dot products, shapes, scaling, a sigmoid, cross-entropy, gradients and descent. The data is a fictional set of 400 online orders labelled “returned” or “kept”, with features on very different scales.',
    steps: [
      '<b>Look at the data.</b> Run the starter, print <code>X.shape</code>, the mean and SD of each column, and the share of returned orders (the base rate).',
      '<b>Split, then scale.</b> Keep the first 300 rows for training and the last 100 for testing. Compute the mean and SD on the training rows only and standardise both sets with them.',
      '<b>Predict.</b> Write <code>predict(X, w, b)</code> that returns <code>sigmoid(X @ w + b)</code>. Check the shapes: (300, 3) @ (3,) → (300,).',
      '<b>Loss and gradient.</b> Write the mean cross-entropy, clipping p to [1e-7, 1 − 1e-7]. Its gradient is <code>X.T @ (p - y) / n</code> for w and <code>(p - y).mean()</code> for b. Check one weight with a central difference.',
      '<b>Train.</b> Run gradient descent for 500 steps with lr = 0.5 and print the loss every 100 steps. Then try once without scaling and compare the loss curves.',
      '<b>Evaluate honestly.</b> On the test set, compute accuracy, precision and recall at the threshold 0.5, and compare accuracy with the “always predict kept” baseline.'
    ],
    starter: [
      'import numpy as np',
      'rng = np.random.default_rng(7)',
      'n = 400',
      'price = rng.uniform(500, 20_000, n)        # yen',
      'days = rng.integers(1, 15, n)             # delivery days',
      'items = rng.integers(1, 6, n)             # items in the order',
      'X = np.column_stack([price, days, items]).astype(float)',
      'logit = 0.00015 * price + 0.35 * days - 0.6 * items - 2.5',
      'y = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(float)',
      '',
      'def sigmoid(z):',
      '    return 1 / (1 + np.exp(-z))',
      '',
      'print(X.shape, y.mean().round(3))         # rows, base rate of returns'
    ].join('\n'),
    done: [
      'The scaler is fitted on the 300 training rows only, and the test set uses the same mean and SD.',
      'Every array has its shape written in a comment, and the code runs without shape errors.',
      'The analytic gradient matches a central-difference check to within 1e-4.',
      'The training loss falls steadily, and you can explain what happens without scaling.',
      'Test precision, recall and accuracy are printed next to the “always kept” baseline.'
    ],
    stretch: [
      'Plot precision and recall against the threshold and pick one with a cost for each kind of error.',
      'Add L2 regularisation (λ‖w‖²) and see how the weights and the test loss change.',
      'Extend to three classes with softmax and cross-entropy, using a stable log-softmax.',
      'Compare plain gradient descent with momentum on the unscaled data and count the steps each needs.'
    ]
  }
};
