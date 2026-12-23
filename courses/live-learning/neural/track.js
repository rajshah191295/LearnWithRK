/* Neural Networks track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations (brain + artificial networks), Intermediate,
 * Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The brain',
      rows: [
        ['Neuron', 'Dendrites receive signals, the cell body adds them up, the axon sends a spike onward'],
        ['Action potential', 'Resting at about −70 mV; past the threshold (about −55 mV) it fires an all-or-nothing spike'],
        ['Signal strength', 'Every spike is the same size; a stronger input means a higher spike <b>rate</b>'],
        ['Synapse', 'A chemical gap between neurons; its strength decides how much one neuron moves the next'],
        ['Hebbian learning', '“Fire together, wire together”: co-active neurons strengthen their synapse'],
        ['Brain → AI', 'Synapse strength → weight, adding up inputs → weighted sum, firing → activation']
      ]
    },
    {
      h: 'Building blocks',
      rows: [
        ['Artificial neuron', '<code>y = f(Σ wᵢ·xᵢ + b)</code>: weighted sum plus bias, then an activation f'],
        ['ReLU', '<code>max(0, z)</code>: cheap, slope 1 for z &gt; 0; a unit that is always negative is “dead”'],
        ['Sigmoid', '<code>1 / (1 + e^−z)</code>: squashes to (0, 1), used for a yes/no probability'],
        ['Why non-linear', 'Without activations, stacked layers collapse into one linear function'],
        ['Layer', '<code>h = f(X @ W + b)</code>; X (batch, in) @ W (in, out) gives (batch, out)'],
        ['Parameters', 'A dense layer has in × out weights + out biases']
      ]
    },
    {
      h: 'Learning',
      rows: [
        ['Loss', 'One number for “how wrong”: MSE for numbers, cross-entropy for classes'],
        ['Binary cross-entropy', '<code>−[y·ln p + (1 − y)·ln(1 − p)]</code>; a guess of 0.5 costs ln 2 ≈ 0.693'],
        ['Gradient descent', '<code>w ← w − lr · ∂L/∂w</code>, repeated'],
        ['Backpropagation', 'The chain rule: multiply local derivatives backwards from the loss to every weight'],
        ['Sigmoid + BCE', 'The output gradient simplifies to <code>∂L/∂z = ŷ − y</code>'],
        ['Training loop', 'forward → loss → backward → update, on mini-batches; one pass over the data = one epoch']
      ]
    },
    {
      h: 'Intermediate: generalizing',
      rows: [
        ['Overfitting', 'Training loss keeps falling while validation loss turns up: the model memorises'],
        ['Learning curves', 'Both losses high → underfit (bigger model); gap growing → overfit (regularize, more data, stop early)'],
        ['Early stopping', 'Keep the weights from the epoch with the best validation loss'],
        ['Dropout', 'While training, zero each unit with probability p and scale the rest by 1 / (1 − p); off at test time'],
        ['LR schedules', 'Warm up, then decay (step or cosine): big steps early, small steps to settle'],
        ['Embedding layer', 'A learnable table: an ID picks one row; vocab × dim parameters']
      ]
    },
    {
      h: 'Advanced: depth and stability',
      rows: [
        ['Hidden layers', 'Each hidden unit adds a boundary; XOR needs 2 (OR and AND), combined by the output'],
        ['Momentum', '<code>v ← β·v + g; w ← w − η·v</code>: side swings cancel, speed builds along the valley'],
        ['Adam', 'Running mean m and mean square s of g, bias-corrected; step <code>η·m̂ / (√ŝ + ε)</code>'],
        ['He / Xavier init', 'σ = √(2/n) for ReLU, √(1/n) for tanh: keeps activation scale steady across layers'],
        ['Vanish / explode', 'Badly scaled weights shrink or grow the signal by a constant factor per layer'],
        ['BatchNorm', '<code>γ·(x − μ) / √(σ² + ε) + β</code> per unit over the mini-batch']
      ]
    },
    {
      h: 'Real world',
      rows: [
        ['Debug checklist', 'Input stats → first loss ≈ ln C → overfit a tiny batch → then full training'],
        ['Scale inputs', 'Standardize with training-set mean and std; save them for serving'],
        ['Tables', 'Benchmark against boosted trees on the same folds; include tuning time, latency and prep'],
        ['Small data', 'Augment (label-safe), start pretrained, freeze, then fine-tune the last block at ~10× lower lr'],
        ['Model size', 'weights × bytes: fp32 = 4, fp16 = 2, int8 = 1'],
        ['Distillation', 'Student learns from the teacher’s soft labels at temperature T plus the true labels'],
        ['int8 quantization', '<code>q = round(w / s)</code>, <code>s = max|w| / 127</code>; error ≤ s / 2 per weight']
      ]
    }
  ],
  project: {
    title: 'Build, debug and shrink a tiny neural network in NumPy',
    intro: 'Put the whole track into practice with nothing but NumPy: build a small network that separates two interleaved “moons”, check it the way the Real-world lessons do, train it with a validation set and early stopping, compare it with a simple baseline, and finally shrink it to int8 and measure the cost.',
    steps: [
      '<b>Make the data.</b> The starter generates 400 noisy points in two moons and splits them into 300 for training and 100 for validation. Plot them if you can.',
      '<b>Initialize.</b> Fill in <code>init()</code> for a 2 → 16 → 1 network: He initialization for <code>W1</code> (σ = √(2/2)), small random <code>W2</code>, zero biases.',
      '<b>Forward pass.</b> <code>h = relu(X @ W1 + b1)</code>, <code>p = sigmoid(h @ W2 + b2)</code>. Return <code>p</code> and the values backward needs.',
      '<b>Sanity checks.</b> Print each column’s mean and std, and the first loss. It should be close to ln 2 = 0.693. Count how many hidden units fire on at least one row.',
      '<b>Backward pass.</b> Start from <code>dz2 = (p − y) / n</code> and apply the chain rule to get gradients for all four parameters. Check one weight’s gradient with a finite difference.',
      '<b>Overfit a tiny batch.</b> Train on 16 rows only. The loss must fall close to 0; if not, fix the bug before going on.',
      '<b>Train properly.</b> Mini-batches of 32, a learning rate you choose by trying 0.01, 0.1 and 1.0. Record training and validation loss every epoch and keep the weights from the best validation epoch.',
      '<b>Baseline.</b> Train a logistic regression (a network with no hidden layer) the same way. How much better is the network on validation, and why can the baseline not bend its boundary?',
      '<b>Shrink it.</b> Quantize <code>W1</code> and <code>W2</code> to int8 with <code>scale = max|w| / 127</code>, run the forward pass with the dequantized weights, and report the size in bytes and the change in validation accuracy.'
    ],
    starter: [
      'import numpy as np',
      'rng = np.random.default_rng(0)',
      '',
      'def moons(n):',
      '    t = rng.uniform(0, np.pi, n)',
      '    a = np.c_[np.cos(t), np.sin(t)]',
      '    b = np.c_[1-np.cos(t), .5-np.sin(t)]',
      '    X = np.r_[a, b]',
      '    X += rng.normal(0, 0.15, X.shape)',
      '    y = np.r_[np.zeros(n), np.ones(n)]',
      '    return X, y',
      '',
      'X, y = moons(200)',
      'idx = rng.permutation(len(y))',
      'tr, va = idx[:300], idx[300:]',
      '',
      'def init(n_in, n_hid):',
      '    # TODO: He W1, small W2, zero biases',
      '    return {}',
      '',
      'def forward(P, X):',
      '    # TODO: h = relu(X @ W1 + b1)',
      '    #       p = sigmoid(h @ W2 + b2)',
      '    return np.full(len(X), 0.5), None',
      '',
      'def bce(p, y, eps=1e-7):',
      '    p = np.clip(p, eps, 1 - eps)',
      '    ll = y*np.log(p) + (1-y)*np.log(1-p)',
      '    return -ll.mean()',
      '',
      'def backward(P, cache, y):',
      '    # TODO: chain rule, dz2 = (p - y) / n',
      '    return {}',
      '',
      '# 1. sanity checks before training',
      'print("mean", X[tr].mean(0).round(2))',
      'print("std ", X[tr].std(0).round(2))',
      'P = init(2, 16)',
      'p, cache = forward(P, X[tr])',
      'print("first loss", round(bce(p, y[tr]), 3),',
      '      "want", round(np.log(2), 3))',
      '# 2. TODO: overfit 16 rows to a loss near 0',
      '# 3. TODO: train with early stopping on va',
      '# 4. TODO: logistic regression baseline',
      '# 5. TODO: int8 weights, size and accuracy'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Dropout:</b> add dropout (p = 0.2) to the hidden layer during training only, and compare the gap between training and validation loss.',
      '<b>Optimizers:</b> replace plain gradient descent with momentum and then Adam, and plot the training loss of all three on the same axes.',
      '<b>Learning-rate schedule:</b> start at a high learning rate and halve it every 50 epochs. Does validation loss end lower?',
      '<b>Break it on purpose:</b> multiply the first column by 10,000 and watch the first loss and the dead units. Then fix it with standardization.'
    ]
  }
};
