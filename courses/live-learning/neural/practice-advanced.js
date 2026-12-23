/* Neural Networks track — quiz + Try-it for the existing advanced lessons in advanced.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'xor-hidden-layers': {
    quiz: [
      { q: 'Why can one step neuron never get all four XOR rows right?', o: ['Its weights are too small', 'It draws one straight line, and no line separates XOR’s 1s from its 0s', 'XOR needs a sigmoid instead of a step', 'It has no bias'], a: 1,
        why: 'The 1s sit at (0, 1) and (1, 0), the 0s at (0, 0) and (1, 1): diagonal corners. Every single line gets at most 3 of 4 right.' },
      { q: 'In the lesson, hidden neuron h₁ = step(x₁ + x₂ − 0.5). Which gate is it?', o: ['AND', 'XOR', 'OR', 'NOT'], a: 2,
        why: 'x₁ + x₂ − 0.5 &gt; 0 whenever at least one input is 1, so h₁ is OR. h₂ with bias −1.5 needs both inputs, so it is AND.' },
      { q: 'The output is y = step(h₁ − h₂ − 0.5). When is y = 1?', o: ['When h₁ = 1 and h₂ = 0', 'When both are 1', 'When both are 0', 'Always'], a: 0,
        why: '1 − 0 − 0.5 = 0.5 &gt; 0. With both on, 1 − 1 − 0.5 &lt; 0. So y is “OR but not AND”, which is XOR.' },
      { q: 'What does each hidden neuron add to the network?', o: ['More training data', 'A faster learning rate', 'A smaller loss by itself', 'A new feature: one more line the next layer can combine'], a: 3,
        why: 'Each hidden unit draws its own boundary. The next layer combines them into regions a single line cannot make.' }
    ],
    tryit: {
      task: 'Using the same two hidden neurons (OR and AND), choose new output weights and bias so the network computes <b>XNOR</b> (1 when both inputs are equal). Check all four rows.',
      hint: 'XNOR is the opposite of XOR: y = 1 when h₁ = h₂. Try flipping the signs of the output weights and bias.',
      solution: [
        'import numpy as np',
        'X = np.array([[0, 0], [0, 1],',
        '              [1, 0], [1, 1]])',
        'step = lambda z: (z > 0).astype(int)',
        '',
        'W1 = np.array([[1, 1], [1, 1]])',
        'b1 = np.array([-0.5, -1.5])   # OR, AND',
        'H = step(X @ W1 + b1)',
        '',
        'w2, b2 = np.array([-1, 1]), 0.5',
        'print(step(H @ w2 + b2))    # [1 0 0 1]'
      ].join('\n'),
      lang: 'python'
    }
  },
  'optimizers': {
    quiz: [
      { q: 'On the ravine loss ½(w₁² + 40·w₂²), why does plain SGD zig-zag?', o: ['The learning rate is zero', 'Adam is missing', 'The gradient is dominated by the steep w₂ direction, so it points across the valley', 'The loss has no minimum'], a: 2,
        why: 'The w₂ slope is 40× steeper, so each step mostly jumps from wall to wall while progress along w₁ is slow.' },
      { q: 'Momentum keeps v ← β·v + g. What happens to the side-to-side part of the gradient?', o: ['It alternates sign and mostly cancels out in v', 'It doubles every step', 'It is removed by bias correction', 'It becomes the learning rate'], a: 0,
        why: 'Swings left and right add with opposite signs. The steady push along the valley floor adds up, so speed builds there.' },
      { q: 'Why does Adam’s very first step move every parameter by about η?', o: ['Adam ignores the gradient', 'After bias correction m̂ = g and ŝ = g², so m̂ / √ŝ = ±1', 'Because ε is large', 'Because β₂ = 0.999 is close to 1'], a: 1,
        why: 'At t = 1 the corrected averages equal the first gradient and its square, so the ratio is just the sign of g.' },
      { q: 'What is the bias correction 1 / (1 − β^t) in Adam for?', o: ['It adds noise to escape local minima', 'It shrinks the learning rate over time', 'It clips large gradients', 'm and s start at 0, so early averages are too small; it scales them up'], a: 3,
        why: 'Running averages that start from zero are biased toward zero in the first steps. Dividing by 1 − β^t removes that bias.' }
    ],
    tryit: {
      task: 'Run SGD (lr 0.045) and momentum (lr 0.02, β 0.8) for 25 steps on <code>loss = ½·(w₁² + 40·w₂²)</code> from (−4.5, 0.8). Print both final losses. Then try β = 0.9 and explain what changes.',
      hint: 'The gradient is <code>A * w</code> with <code>A = [1, 40]</code>. Momentum: <code>v = b * v + g</code>, then <code>w = w - lr * v</code>.',
      solution: [
        'import numpy as np',
        'A = np.array([1.0, 40.0])',
        'loss = lambda w: 0.5 * (A * w * w).sum()',
        'w0 = np.array([-4.5, 0.8])',
        '',
        'w = w0.copy()',
        'for _ in range(25):',
        '    w = w - 0.045 * A * w',
        'print("sgd", round(loss(w), 3))   # 1.013',
        '',
        'def mom(b, lr=0.02):',
        '    w, v = w0.copy(), np.zeros(2)',
        '    for _ in range(25):',
        '        v = b * v + A * w',
        '        w = w - lr * v',
        '    return round(loss(w), 3)',
        '',
        'print("mom 0.8", mom(0.8))   # 0.052',
        'print("mom 0.9", mom(0.9))   # 1.225',
        '# 0.9 keeps too much speed and overshoots'
      ].join('\n'),
      lang: 'python'
    }
  },
  'init-normalization': {
    quiz: [
      { q: 'Weights drawn with σ = 0.05 in 10 ReLU layers of 100 units. What happens to the activations?', o: ['They stay near 1', 'They explode', 'They shrink about 0.35× per layer and vanish', 'They become negative'], a: 2,
        why: 'Each layer scales the signal by roughly σ·√(n/2) ≈ 0.35, so after 10 layers the std is around 10⁻⁵.' },
      { q: 'He initialization uses σ = √(2 / n). What is σ for a ReLU layer with n = 200 inputs?', o: ['0.01', '0.1', '0.2', '1.0'], a: 1,
        why: '√(2 / 200) = √0.01 = 0.1. It keeps the activation scale about the same from layer to layer.' },
      { q: 'BatchNorm sees one unit’s values 2, 6, 10, 14 in a batch (μ = 8, σ ≈ 4.47). What is x̂ for the value 14?', o: ['1.34', '6', '0.75', '3.13'], a: 0,
        why: '(14 − 8) / 4.47 ≈ 1.34. Normalized values have mean 0 and std 1.' },
      { q: 'Why does BatchNorm add a learned scale γ and shift β after normalizing?', o: ['To make the batch larger', 'To replace the learning rate', 'To store the running mean', 'So the network can still choose any mean and spread it needs'], a: 3,
        why: 'Forcing every unit to mean 0, std 1 would limit what the layer can express. γ and β let training set the best scale and shift.' }
    ],
    tryit: {
      task: 'Write <code>batch_norm(x, gamma, beta)</code> that normalizes each column of a batch over the rows. Check that the output columns have mean ≈ 0 and std ≈ 1 when gamma = 1, beta = 0, and print the result for <code>[2, 6, 10, 14]</code> with gamma = 2, beta = 1.',
      hint: 'Use <code>x.mean(axis=0)</code> and <code>x.var(axis=0)</code>, then <code>(x - mu) / np.sqrt(var + eps)</code>.',
      solution: [
        'import numpy as np',
        '',
        'def batch_norm(x, gamma, beta, eps=1e-5):',
        '    mu = x.mean(axis=0)',
        '    var = x.var(axis=0)',
        '    x_hat = (x - mu) / np.sqrt(var + eps)',
        '    return gamma * x_hat + beta',
        '',
        'rng = np.random.default_rng(0)',
        'z = rng.normal(5, 3, (64, 4))',
        'y = batch_norm(z, 1, 0)',
        'print(y.mean(0).round(3), y.std(0).round(3))',
        '',
        'a = np.array([2., 6., 10., 14.])',
        'print(batch_norm(a, 2.0, 1.0).round(2))',
        '# [-1.68  0.11  1.89  3.68]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
