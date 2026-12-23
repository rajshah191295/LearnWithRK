/* AI track — quiz + Try-it for the existing ADVANCED lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gradient-boosting': {
    quiz: [
      { q: 'What does each new tree in gradient boosting learn to predict?', o: ['The original targets y', 'The residuals: what the ensemble so far still gets wrong', 'A random subset of the targets', 'The average of the previous trees'], a: 1,
        why: 'Each stump is fitted to <code>r = y − pred</code>, so it corrects the current mistakes.' },
      { q: 'The targets are 1, 2, 4, 6, 7, 10. What is the starting prediction F₀?', o: ['10', '1', '5.0, the mean', '0'], a: 2,
        why: 'Boosting for squared error starts from the constant that minimises it: the mean, 30 / 6 = 5.0.' },
      { q: 'With <code>lr = 0.5</code>, a tree predicts −2.67 for a point. How much does that point’s prediction change?', o: ['−1.33', '−2.67', '−5.33', '−0.5'], a: 0,
        why: 'Only a fraction is added: 0.5 × −2.67 ≈ −1.33. Small steps make the ensemble generalise better.' },
      { q: 'In the lesson, the training MSE went 9.33 → 4.00 → 1.98 → 0.77. What is the risk of adding many more rounds?', o: ['The MSE starts rising on the training data', 'The trees get deeper by themselves', 'Nothing: more rounds are always better', 'Overfitting: the trees start fitting noise, so test error can rise'], a: 3,
        why: 'Training error keeps falling, but test error eventually rises. Use a validation set and early stopping.' }
    ],
    tryit: {
      task: 'Write gradient boosting with depth-1 stumps in plain Python for <code>x = 1..6</code>, <code>y = [1, 2, 4, 6, 7, 10]</code> and <code>lr = 0.5</code>. Print the training MSE after each of 3 rounds. You should get 4.00, 1.98 and 0.77.',
      hint: 'A stump tries every split between neighbouring x values, predicts the mean residual on each side, and keeps the split with the smallest squared error.',
      solution: [
        'def fit_stump(xs, r):',
        '    best = None',
        '    for k in range(1, len(xs)):',
        '        th = (xs[k - 1] + xs[k]) / 2',
        '        left = [ri for x, ri in zip(xs, r) if x <= th]',
        '        right = [ri for x, ri in zip(xs, r) if x > th]',
        '        L, R = sum(left) / len(left), sum(right) / len(right)',
        '        sse = sum((ri - L) ** 2 for ri in left) + sum((ri - R) ** 2 for ri in right)',
        '        if best is None or sse < best[0]:',
        '            best = (sse, th, L, R)',
        '    _, th, L, R = best',
        '    return lambda x: L if x <= th else R',
        '',
        'xs, y, lr = [1, 2, 3, 4, 5, 6], [1, 2, 4, 6, 7, 10], 0.5',
        'pred = [sum(y) / len(y)] * len(y)',
        'for m in range(3):',
        '    r = [yi - pi for yi, pi in zip(y, pred)]',
        '    tree = fit_stump(xs, r)',
        '    pred = [pi + lr * tree(x) for pi, x in zip(pred, xs)]',
        '    mse = sum((yi - pi) ** 2 for yi, pi in zip(y, pred)) / len(y)',
        '    print(f"round {m + 1}: MSE {mse:.2f}")   # 4.00, 1.98, 0.77'
      ].join('\n'),
      lang: 'python'
    }
  },
  'regularization': {
    quiz: [
      { q: 'With λ = 0 the degree-7 polynomial has train MSE 0 but test MSE 0.531. What is happening?', o: ['Underfitting', 'Overfitting: it passes through every noisy point', 'The data has no noise', 'The learning rate is too high'], a: 1,
        why: 'Eight weights for eight points let the curve hit every point, noise included, with huge weights that wiggle between them.' },
      { q: 'What does the L2 penalty <code>λ‖w‖²</code> do?', o: ['Removes features with zero weight', 'Adds noise to the inputs', 'Keeps weights small, trading a little training fit for a smoother curve', 'Makes training faster'], a: 2,
        why: 'Large weights now cost something, so the fit gives up a little on train (0.056) and gains a lot on test (0.032).' },
      { q: 'With dropout p = 0.5, what happens to the kept units during training?', o: ['They are multiplied by 1/(1 − p) = 2', 'They are halved', 'They are unchanged', 'They are set to 1'], a: 0,
        why: 'Inverted dropout scales the survivors so the expected activation matches inference, when nothing is dropped.' },
      { q: 'What does <code>net.eval()</code> change for a dropout layer?', o: ['It drops more units', 'It freezes the weights', 'It picks one fixed mask', 'Every unit stays on and nothing is dropped or rescaled'], a: 3,
        why: 'Dropout is a training-time regulariser. At inference the full network runs, deterministically.' }
    ],
    tryit: {
      task: 'Fit the lesson’s degree-7 polynomial with ridge regression for λ in <code>[0, 1e-4, 1e-2, 1]</code> and print train and test MSE for each. Which λ gives the lowest test error?',
      hint: 'Solve <code>(XᵀX / n + λI) w = Xᵀy / n</code> with <code>np.linalg.solve</code>, where <code>X = np.vander(x, 8)</code>.',
      solution: [
        'import numpy as np',
        'x = np.linspace(0, 1, 8)',
        'noise = np.array([.1, -.2, .25, -.1, .15, -.25, .1, -.15])',
        'y = np.sin(2 * np.pi * x) + noise',
        'x_te = np.array([.07, .36, .64, .93])',
        'y_te = np.sin(2 * np.pi * x_te)',
        'X, X_te = np.vander(x, 8), np.vander(x_te, 8)',
        '',
        'def fit(lam):',
        '    A = X.T @ X / len(x) + lam * np.eye(8)',
        '    return np.linalg.solve(A, X.T @ y / len(x))',
        '',
        'for lam in [0, 1e-4, 1e-2, 1]:',
        '    w = fit(lam)',
        '    tr = ((X @ w - y) ** 2).mean()',
        '    te = ((X_te @ w - y_te) ** 2).mean()',
        '    print(f"lam={lam:g}  train {tr:.3f}  test {te:.3f}")',
        '# best test error at lam=1e-4 (0.032); too much lam underfits'
      ].join('\n'),
      lang: 'python'
    }
  },
  'diffusion': {
    quiz: [
      { q: 'In the forward process, what happens as t goes from 0 to T?', o: ['The image gets sharper', 'Noise is removed step by step', 'ᾱ<sub>t</sub> falls toward 0, so the image turns into pure noise', 'The image size shrinks'], a: 2,
        why: '<code>x_t = √ᾱ·x₀ + √(1−ᾱ)·ε</code>. As ᾱ goes to 0, almost nothing of x₀ is left.' },
      { q: 'What does the network learn to predict during training?', o: ['The clean image x₀ directly', 'The noise ε that was added', 'The time step t', 'The next pixel'], a: 1,
        why: 'The loss is <code>mean((model(x_t, t) − ε)²)</code>: predict the noise, then subtract it when sampling.' },
      { q: 'Why can training jump straight to any t instead of adding noise 1,000 times?', o: ['Because of the closed form x_t = √ᾱ<sub>t</sub>·x₀ + √(1−ᾱ<sub>t</sub>)·ε', 'Because T is small', 'Because the model is linear', 'It cannot: it must add noise step by step'], a: 0,
        why: 'Adding Gaussian noise many times is still Gaussian, so one formula gives x_t for any t.' },
      { q: 'Where does generation start?', o: ['From a training image', 'From a blank black image', 'From the last generated image', 'From fresh random noise x<sub>T</sub> ~ N(0, I)'], a: 3,
        why: 'Each sample starts from new noise, so the result is a new image, not a copy of a training example.' }
    ],
    tryit: {
      task: 'Build the lesson’s noise schedule (T = 1000, β from 1e-4 to 0.02) and write <code>q_sample(x0, t, eps)</code>. For a pixel with x₀ = 1 and ε = −0.6, print ᾱ<sub>t</sub> and x<sub>t</sub> at t = 0, 150, 400 and 999.',
      hint: '<code>abar = np.cumprod(1 - beta)</code>; then <code>x_t = sqrt(abar[t]) * x0 + sqrt(1 - abar[t]) * eps</code>.',
      solution: [
        'import numpy as np',
        'T = 1000',
        'beta = np.linspace(1e-4, 0.02, T)',
        'abar = np.cumprod(1 - beta)',
        '',
        'def q_sample(x0, t, eps):',
        '    return np.sqrt(abar[t]) * x0 + np.sqrt(1 - abar[t]) * eps',
        '',
        'for t in [0, 150, 400, 999]:',
        '    print(t, round(float(abar[t]), 5), round(float(q_sample(1.0, t, -0.6)), 3))',
        '# 150 -> abar 0.786, x_t 0.609 (mostly image)',
        '# 999 -> abar 0.00004, x_t -0.594 (almost pure noise)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
