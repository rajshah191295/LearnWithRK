/* Neural Networks track — quiz + Try-it for the real-world (pro) lessons in realworld.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'nn-debug-training': {
    quiz: [
      { q: 'A fresh binary classifier on balanced data starts with a loss of 8.06. What should it be near?', o: ['0', 'ln 2 ≈ 0.693', '1.0', '8, because the net is new'], a: 1,
        why: 'A healthy new model is unsure, so p ≈ 0.5 and the loss is about ln 2. A much higher first loss means the outputs are huge and confidently wrong.' },
      { q: 'The loss sits at exactly 0.693 for 100 steps. What does that tell you?', o: ['The model is nearly perfect', 'The learning rate is too small to matter', 'The model says p = 0.5 for every row: it learned nothing', 'The data has too many rows'], a: 2,
        why: '−ln(0.5) = 0.693. A loss frozen there means the output is stuck at 0.5, here because every hidden ReLU died.' },
      { q: 'Why did the raw <code>distance_m</code> column break training?', o: ['Its values are in the thousands, so its gradients and the first update were enormous', 'It has too few distinct values', 'Distances cannot be learned by a network', 'It was not sorted'], a: 0,
        why: 'A first-layer weight’s gradient is proportional to its input. Inputs around 10,000 gave a giant step that pushed every ReLU below zero.' },
      { q: 'Your model cannot overfit 8 training rows. What is the best next step?', o: ['Train on the full dataset for longer', 'Add dropout', 'Look for a bug in the data, loss or update step', 'Collect more data'], a: 2,
        why: 'A working pipeline can memorise a tiny batch. If it cannot, something is broken; more data or regularization will not fix that.' }
    ],
    tryit: {
      task: 'Write <code>sanity(X, first_loss, n_classes)</code> that returns a list of warnings: <code>"scale inputs"</code> if the largest column std is more than 100× the smallest, and <code>"first loss too high"</code> if the first loss is above 1.5 × ln(n_classes).',
      hint: 'Use <code>X.std(axis=0)</code> for the column stds and <code>np.log(n_classes)</code> for the expected first loss.',
      solution: [
        'import numpy as np',
        '',
        'def sanity(X, first_loss, n_classes):',
        '    warn = []',
        '    sd = X.std(axis=0)',
        '    if sd.max() / sd.min() > 100:',
        '        warn.append("scale inputs")',
        '    if first_loss > 1.5 * np.log(n_classes):',
        '        warn.append("first loss too high")',
        '    return warn',
        '',
        'X = np.array([[2400, 3], [38200, 16]])',
        'print(sanity(X, 8.06, 2))',
        '# [\'scale inputs\', \'first loss too high\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'nn-tabular-choice': {
    quiz: [
      { q: 'What makes a model bake-off fair?', o: ['Each model uses the split that suits it best', 'Same folds, same metric and similar tuning effort for every model', 'Only the newest model is tuned', 'Each model is tested on its own training data'], a: 1,
        why: 'Different folds or uneven tuning can make any model look better. Hold everything else fixed so only the model changes.' },
      { q: 'Trees average AUC 0.912 and the MLP 0.900. The MLP’s fold-to-fold std is 0.008, and trees win all 5 folds. What do you conclude?', o: ['The gap is likely real: it is larger than the spread and consistent', 'The gap is pure noise', 'The MLP is better because it is a neural network', 'You cannot compare AUC values'], a: 0,
        why: 'A gap bigger than the spread, won on every fold, is unlikely to be luck.' },
      { q: 'Which cost did the lesson weigh besides accuracy?', o: ['The number of code files', 'The model’s name', 'Tuning hours, hardware, latency and data preparation', 'How new the algorithm is'], a: 2,
        why: 'The MLP needed 90 GPU hours of tuning plus scaling and embeddings; the trees needed 7.8 CPU hours and no preparation.' },
      { q: 'When would a neural network become worth trying again for these claims?', o: ['Never: trees always win on any data', 'When free-text notes or photos are added to each claim', 'When the table has fewer rows', 'When the fraud rate drops'], a: 1,
        why: 'Networks shine when the data includes text, images or sequences, or with very large data and learned embeddings.' }
    ],
    tryit: {
      task: 'Write <code>compare(a, b)</code> for two lists of per-fold scores. Return <code>(gap, wins, real)</code>: the mean gap a − b, how many folds a wins, and <code>real</code> = True when the gap is larger than the std of b and a wins every fold.',
      hint: '<code>np.mean</code> and <code>np.std</code> do the statistics; count wins with <code>sum(x &gt; y for x, y in zip(a, b))</code>.',
      solution: [
        'import numpy as np',
        '',
        'def compare(a, b):',
        '    gap = float(np.mean(a) - np.mean(b))',
        '    wins = sum(x > y for x, y in zip(a, b))',
        '    real = bool(gap > np.std(b))',
        '    real = real and wins == len(a)',
        '    return round(gap, 3), wins, real',
        '',
        'trees = [.914, .909, .917, .906, .912]',
        'mlp = [.903, .889, .911, .893, .902]',
        'print(compare(trees, mlp))',
        '# (0.012, 5, True)'
      ].join('\n'),
      lang: 'python'
    }
  },
  'nn-small-data': {
    quiz: [
      { q: 'Training from scratch scores 100% on the 300 training photos and 64% on held-out photos. What happened?', o: ['Underfitting', 'The model memorised the training photos (overfitting)', 'The validation photos are mislabelled', 'The learning rate was too small'], a: 1,
        why: 'A large gap between training and held-out accuracy is the sign of overfitting: about 37,000 weights per photo is far too many.' },
      { q: 'A new head maps 512 features to 2 classes. How many weights does it train?', o: ['512', '1,024', '1,026', '514'], a: 2,
        why: '512 × 2 weights plus 2 biases = 1,026.' },
      { q: 'Which augmentation would be <b>wrong</b> for reading handwritten digits?', o: ['A small rotation of 5°', 'A slight change of brightness', 'A small crop', 'Flipping the image upside down'], a: 3,
        why: 'Turning a 6 upside down makes it look like a 9, so the label is no longer true. Augmentations must keep the label correct.' },
      { q: 'Why use a 10× smaller learning rate when fine-tuning the last block?', o: ['To change the useful pretrained features only gently', 'To make training faster', 'Because the head is frozen', 'To use less memory'], a: 0,
        why: 'Large updates would wipe out what the backbone learned from millions of photos. Small steps adapt it without destroying it.' }
    ],
    tryit: {
      task: 'Write <code>trainable(blocks, feat, n_cls, k)</code>: <code>blocks</code> lists the parameter counts of the backbone blocks, the head maps <code>feat</code> features to <code>n_cls</code> classes, and the last <code>k</code> blocks also train. Print the trainable weights and weights per photo for 300 photos, with 0 and with 1 block unfrozen.',
      hint: 'Head = feat × n_cls + n_cls. <code>blocks[len(blocks) - k:]</code> picks the last k blocks (an empty list when k is 0).',
      solution: [
        'def trainable(blocks, feat, n_cls, k):',
        '    head = feat * n_cls + n_cls',
        '    tail = blocks[len(blocks) - k:]',
        '    return head + sum(tail)',
        '',
        'B = [157504, 525568, 2099712, 8393728]',
        'for k in (0, 1):',
        '    n = trainable(B, 512, 2, k)',
        '    print(k, n, round(n / 300, 1))',
        '# 0 1026 3.4',
        '# 1 8394754 27982.5'
      ].join('\n'),
      lang: 'python'
    }
  },
  'nn-deploy-small': {
    quiz: [
      { q: 'A model has 24.6 million float32 weights. About how big is its file?', o: ['24.6 MB', '98.4 MB', '6.2 MB', '196.8 MB'], a: 1,
        why: 'float32 uses 4 bytes per weight: 24.6M × 4 = 98.4 MB.' },
      { q: 'In distillation, why soften the teacher’s probabilities with T = 4?', o: ['To make training faster', 'To hide the right answer', 'To reveal which wrong classes the teacher finds similar', 'To make the student bigger'], a: 2,
        why: 'At T = 1 the top class takes almost everything. Dividing logits by T shows the smaller probabilities, which carry the teacher’s extra knowledge.' },
      { q: 'Weights range from −1.27 to 0.907. What is the int8 scale with max|w| / 127?', o: ['0.01', '0.127', '1.27', '0.007'], a: 0,
        why: '1.27 / 127 = 0.01. Each weight becomes round(w / 0.01), for example 0.418 → 42.' },
      { q: 'The distilled fp32 student passes accuracy and latency but is 4.72 MB with a 2 MB limit. What fixes size with the least accuracy loss here?', o: ['Train it for longer', 'Go back to the teacher', 'Quantize it to int8, 4× smaller', 'Remove the output layer'], a: 2,
        why: 'int8 stores each weight in 1 byte instead of 4, giving 1.18 MB, and cost only 0.3 points of accuracy here.' }
    ],
    tryit: {
      task: 'Write <code>quantize(w)</code> and <code>dequantize(q, scale)</code> for int8 using scale = max|w| / 127. For the weights below, print the int8 values and the largest rounding error, and check that it is at most scale / 2.',
      hint: '<code>np.round(w / scale).astype(np.int8)</code> gives the integers; multiply back by <code>scale</code> to compare.',
      solution: [
        'import numpy as np',
        '',
        'def quantize(w):',
        '    scale = np.abs(w).max() / 127',
        '    q = np.round(w / scale).astype(np.int8)',
        '    return q, scale',
        '',
        'def dequantize(q, scale):',
        '    return q.astype(np.float32) * scale',
        '',
        'w = np.array([0.418, -1.27, 0.083,',
        '              0.907, -0.334, 0.596])',
        'q, s = quantize(w)',
        'err = np.abs(w - dequantize(q, s)).max()',
        'print(q)    # [42 -127 8 91 -33 60]',
        'print(round(err, 3), err <= s / 2)',
        '# 0.004 True'
      ].join('\n'),
      lang: 'python'
    }
  }
});
