/* Math for ML track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lessons' fixed data. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gradient-descent': {
    quiz: [
      { q: 'L(w) = (w − 3)² + 1, w = 0, learning rate 0.1. Where is w after one gradient-descent step?', o: ['0.6', '−0.6', '6.0', '0.1'], a: 0,
        why: 'L′(0) = 2 × (0 − 3) = −6. w ← 0 − 0.1 × (−6) = 0.6.' },
      { q: 'On this curve each step multiplies the distance to w = 3 by (1 − 2 × lr). What happens at lr = 1.0?', o: ['It reaches the minimum in one step', 'It converges slowly', 'It bounces between 0 and 6 for ever and the loss stays at 10', 'It diverges to infinity'], a: 2,
        why: '1 − 2 × 1.0 = −1: the same distance, on the other side, every step. Above 1.0 the factor is beyond −1 and the run diverges.' },
      { q: 'Your loss falls quickly at first, then rises step after step by about the same factor. What is the most likely cause?', o: ['Too few training rows', 'The learning rate is too high, so steps overshoot', 'The model is too small', 'The learning rate is too low'], a: 1,
        why: 'Growth by a steady factor is the signature of overshooting. Lower the learning rate (often by 10×) before anything else.' },
      { q: 'A model has two weights and the gradient at w = [0, 0] is [−6, 2]. With lr = 0.1, what is the new w?', o: ['[−0.6, 0.2]', '[0.6, 0.2]', '[−6, 2]', '[0.6, −0.2]'], a: 3,
        why: 'w − lr × ∇L = [0, 0] − 0.1 × [−6, 2] = [0.6, −0.2]. Every weight moves against its own slope.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For L(w) = 4(w − 1)², find by experiment the largest learning rate that still converges from w = 5, and explain it. Try lr = 0.05, 0.2, 0.25 and 0.3 for 20 steps each and print the final w.',
      hint: 'L′(w) = 8(w − 1), so one step multiplies the distance to 1 by (1 − 8 × lr). It must stay between −1 and 1.',
      solution: [
        'dL = lambda w: 8 * (w - 1)',
        'for lr in [0.05, 0.2, 0.25, 0.3]:',
        '    w = 5.0',
        '    for _ in range(20):',
        '        w = w - lr * dL(w)',
        '    print(lr, round(w, 4))',
        '# 0.05 -> 1.0001 (factor 0.6) · 0.2 -> 1.0001 (factor -0.6, zig-zags in)',
        '# 0.25 -> 5.0: bounces 5 / -3 (factor -1) · 0.3 -> 3347.7: blows up',
        '# stable for lr < 2 / 8 = 0.25'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chain-rule-backprop': {
    quiz: [
      { q: 'With x = 2, w = 0.5, b = 1 and target t = 4, what is the loss L = (w·x + b − t)²?', o: ['1', '2', '4', '16'], a: 2,
        why: 'Forward pass: w·x = 1, z = 2, e = 2 − 4 = −2, L = (−2)² = 4.' },
      { q: 'The backward pass reaches the multiply box u = w·x with ∂L/∂u = −4. What is ∂L/∂w?', o: ['−4', '−8', '−2', '8'], a: 1,
        why: 'The local slope of w·x with respect to w is x = 2, so ∂L/∂w = −4 × 2 = −8.' },
      { q: 'Why must the forward pass keep its intermediate values?', o: ['Local slopes need them, e.g. ∂(w·x)/∂w = x and ∂(e²)/∂e = 2e', 'To print them in the log', 'So the loss can be computed twice', 'They are not needed by the backward pass'], a: 0,
        why: 'The backward pass multiplies local slopes, and many depend on the forward values. That is also why training uses more memory than prediction.' },
      { q: 'After one step with lr = 0.05, w = 0.9 and b = 1.2. What is the new loss?', o: ['0', '4', '2', '1'], a: 3,
        why: 'z = 0.9 × 2 + 1.2 = 3.0; e = 3 − 4 = −1; L = 1. One step cut the loss from 4 to 1.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A neuron uses a squared loss on a <b>scaled</b> output: y = 3 × (w·x + b), L = (y − t)². With x = 1, w = 2, b = 0, t = 3, compute the forward values and ∂L/∂w and ∂L/∂b by the chain rule, then confirm both with a central difference.',
      hint: 'Boxes: u = w·x, z = u + b, y = 3z, e = y − t, L = e². The new box y = 3z has local slope 3. Check: (L(w + h) − L(w − h)) ÷ 2h.',
      solution: [
        'def L(w, b, x=1.0, t=3.0):',
        '    return (3 * (w * x + b) - t) ** 2',
        'w, b, x, t = 2.0, 0.0, 1.0, 3.0',
        'e = 3 * (w * x + b) - t                # y = 6, e = 3, L = 9',
        'dL_dz = 2 * e * 3                      # 18 (chain: 2e x 3)',
        'dL_dw, dL_db = dL_dz * x, dL_dz        # 18, 18',
        'h = 1e-5',
        'print((L(w + h, b) - L(w - h, b)) / (2 * h))   # 18.0',
        'print((L(w, b + h) - L(w, b - h)) / (2 * h))   # 18.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'scaling-statistics': {
    quiz: [
      { q: 'Delivery times are 12, 15, 9, 18 and 16 minutes. What is the variance (dividing by n)?', o: ['10', '14', '3.16', '50'], a: 0,
        why: 'Mean 14; deviations −2, 1, −5, 4, 2; squares 4, 1, 25, 16, 4 sum to 50; 50 ÷ 5 = 10. 3.16 is the standard deviation.' },
      { q: 'Why do we square the deviations before averaging them?', o: ['To make the numbers bigger', 'Because the plain deviations always sum to 0, so their average says nothing about spread', 'To change the unit to minutes', 'To remove outliers'], a: 1,
        why: 'Deviations from the mean cancel out exactly. Squaring removes the signs. The square root then brings the unit back (SD).' },
      { q: 'An order value of ¥4,200 with mean ¥3,000 and SD ¥800 has which z-score?', o: ['0.67', '1.2', '1.5', '4.2'], a: 2,
        why: 'z = (4,200 − 3,000) ÷ 800 = 1,200 ÷ 800 = 1.5: one and a half SDs above the mean.' },
      { q: 'A teammate standardises the whole dataset, then splits it into training and test sets. What is the problem?', o: ['None: the order does not matter', 'The model will train more slowly', 'The test set becomes too small', 'Test data influenced the mean and SD used in training: data leakage'], a: 3,
        why: 'Fit the scaler on the training rows only, then apply the same mean and SD to the test rows, as you will have to for live data.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Training rows of <code>distance_km</code> are [2, 4, 4, 5, 10]. Fit a standard scaler by hand (mean and SD with ddof = 0), transform the training rows, then transform two new rows, 3 km and 20 km, with the <b>training</b> statistics. Which new row would you flag?',
      hint: 'mean = sum ÷ n; SD = √(mean of squared deviations). z = (x − mean) ÷ SD. A |z| above about 3 deserves a look.',
      solution: [
        'import numpy as np',
        'train = np.array([2, 4, 4, 5, 10])',
        'mu, sd = train.mean(), train.std()     # 5.0, 2.683',
        'print(((train - mu) / sd).round(2))    # [-1.12 -0.37 -0.37  0.    1.86]',
        'new = np.array([3, 20])',
        'print(((new - mu) / sd).round(2))      # [-0.75  5.59]',
        '# 20 km is 5.6 SDs out: check it before trusting the prediction'
      ].join('\n'),
      lang: 'python'
    }
  }
});
