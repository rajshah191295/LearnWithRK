/* Neural Networks track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dropout-regularization': {
    quiz: [
      {
        q: 'The drop rate is p = 0.5 and six units draw u = [0.31, 0.72, 0.12, 0.55, 0.91, 0.08]. With <code>mask = u &gt;= p</code>, which units stay on?',
        o: ['Units 1, 3 and 6', 'Units 2, 4 and 5', 'All six units', 'Only unit 5'],
        a: 1,
        why: 'Only 0.72, 0.55 and 0.91 are ≥ 0.5, so units 2, 4 and 5 are kept. Units 1, 3 and 6 are dropped for this batch.'
      },
      {
        q: 'Why are the kept units multiplied by <code>1 / (1 − p)</code> during training?',
        o: [
          'So each unit’s expected value is the same in training and at test time',
          'To make the network train faster',
          'To push dropped units back to their old value',
          'Because the loss needs values above 1'
        ],
        a: 0,
        why: 'A unit is on with probability 1 − p. Dividing by 1 − p keeps its average unchanged, so the test-time network can use all units without any rescaling (“inverted dropout”).'
      },
      {
        q: 'What does <code>model.eval()</code> do to a dropout layer?',
        o: [
          'Drops twice as many units',
          'Keeps the last training mask',
          'Scales every unit by (1 − p)',
          'Turns dropout off: every unit is used and nothing is scaled'
        ],
        a: 3,
        why: 'At test time you want a stable prediction. With inverted dropout the scaling was already done in training, so eval mode simply passes the values through.'
      },
      {
        q: 'With a drop rate of p = 0.2, what factor are the kept units scaled by?',
        o: ['× 0.8', '× 1.2', '× 1.25', '× 5'],
        a: 2,
        why: '1 / (1 − 0.2) = 1 / 0.8 = 1.25.'
      }
    ],
    tryit: {
      task: 'Write <code>dropout(h, p, rng)</code> (inverted dropout). Then check two facts from the lesson with <code>h = [.8, .2, .5, .9, .4, .6]</code> and <code>w = [.5, -.3, .8, .4, -.6, .7]</code>: (1) the mean of <code>w @ dropout(h)</code> over 100,000 draws is close to <code>w @ h = 1.28</code>; (2) the exact mean over all 64 masks is 1.28.',
      hint: 'For the exact check, loop <code>k</code> from 0 to 63 and build the mask from the bits of <code>k</code>: <code>(k &gt;&gt; i) &amp; 1</code>. Each kept unit is multiplied by 2 when p = 0.5.',
      solution: [
        'import numpy as np',
        'rng = np.random.default_rng(0)',
        'h = np.array([.8, .2, .5, .9, .4, .6])',
        'w = np.array([.5, -.3, .8, .4, -.6, .7])',
        '',
        'def dropout(h, p, rng):',
        '    mask = rng.random(h.shape) >= p',
        '    return h * mask / (1 - p)',
        '',
        'zs = [w @ dropout(h, 0.5, rng)',
        '      for _ in range(100_000)]',
        'print(round(np.mean(zs), 2))   # ~1.28',
        '',
        'total = 0.0',
        'for k in range(64):',
        '    bits = [(k >> i) & 1 for i in range(6)]',
        '    m = np.array(bits)',
        '    total += w @ (h * m * 2)',
        'print(round(total / 64, 2))     # 1.28'
      ].join('\n'),
      lang: 'python'
    }
  },

  'overfitting-curves': {
    quiz: [
      {
        q: 'After 30 epochs, training loss is 0.45 and validation loss is 0.48, and both curves are flat. What is the most likely problem?',
        o: ['Overfitting', 'Underfitting', 'A learning rate that is far too high', 'Nothing — this is a perfect fit'],
        a: 1,
        why: 'Both losses are high and close together, so the model cannot even fit the training data. Try a bigger model, better features or longer training.'
      },
      {
        q: 'Validation losses by epoch are [0.40, 0.35, 0.33, 0.34, 0.36, 0.37]. With patience 2, at which epoch does early stopping stop, and which weights does it reload?',
        o: [
          'Stops at epoch 4, reloads epoch 2',
          'Stops at epoch 5, reloads epoch 5',
          'Stops at epoch 3, reloads epoch 2',
          'It never stops'
        ],
        a: 0,
        why: 'The best is 0.33 at epoch 2. Epoch 3 (0.34) and epoch 4 (0.36) do not improve, so the counter reaches 2 at epoch 4 and the loop stops. Then the epoch-2 checkpoint is restored.'
      },
      {
        q: 'Which of these does <b>not</b> help against overfitting?',
        o: ['Collecting more training data', 'Adding dropout', 'Early stopping', 'Making the model much bigger'],
        a: 3,
        why: 'A bigger model can memorise even more of the training set, which usually widens the gap. The other three all reduce overfitting.'
      },
      {
        q: 'You tuned many settings while watching the validation loss. Why should you still report the final score on a separate test set?',
        o: [
          'The test set is always bigger',
          'Validation loss cannot be computed after training',
          'Your choices were fitted to the validation set, so its score is now slightly optimistic',
          'The test set uses a different loss function'
        ],
        a: 2,
        why: 'Every decision based on validation results leaks a little information from it. An untouched test set gives an honest estimate of performance on new data.'
      }
    ],
    tryit: {
      task: 'Write <code>early_stop(val, patience, delta=0.0)</code> that walks through a list of validation losses and returns <code>(best_epoch, stop_epoch)</code>. Use <code>stop_epoch = None</code> if it never stops. Test with <code>[0.40, 0.35, 0.33, 0.34, 0.36, 0.37]</code> and patience 2.',
      hint: 'Keep <code>best</code>, <code>best_epoch</code> and a <code>wait</code> counter. Reset <code>wait</code> when <code>v &lt; best - delta</code>; otherwise add 1 and stop when it reaches <code>patience</code>.',
      solution: [
        'def early_stop(val, patience, delta=0.0):',
        '    best, best_ep, wait = 1e9, -1, 0',
        '    for epoch, v in enumerate(val):',
        '        if v < best - delta:',
        '            best, best_ep = v, epoch',
        '            wait = 0',
        '        else:',
        '            wait += 1',
        '            if wait >= patience:',
        '                return best_ep, epoch',
        '    return best_ep, None',
        '',
        'val = [0.40, 0.35, 0.33, 0.34, 0.36, 0.37]',
        'print(early_stop(val, 2))   # (2, 4)',
        'print(early_stop(val, 5))   # (2, None)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'lr-schedules': {
    quiz: [
      {
        q: 'Step decay starts at 0.1 and halves every 25 steps. What is the learning rate at step 60?',
        o: ['0.05', '0.025', '0.0125', '0.1'],
        a: 1,
        why: '60 // 25 = 2 halvings, so 0.1 × 0.5² = 0.025.'
      },
      {
        q: 'With a constant learning rate, the loss in the lesson stops falling at a “noise floor”. Why?',
        o: [
          'Each step is still large, so noisy gradients keep pushing the weights around the minimum',
          'The gradient becomes exactly zero',
          'The model has too few parameters',
          'The learning rate grows over time'
        ],
        a: 0,
        why: 'Mini-batch gradients are noisy. A fixed step size multiplies that noise by the same amount forever; shrinking the rate shrinks the jitter.'
      },
      {
        q: 'What is the main reason for a short <b>warmup</b> at the start of training?',
        o: [
          'To save memory',
          'To skip the first batches',
          'To make the final learning rate larger',
          'To avoid huge, unstable updates while the weights and optimizer statistics are still poor'
        ],
        a: 3,
        why: 'Early on, gradients can be large and Adam’s running averages are not yet reliable. Ramping the rate up over a few steps keeps training from blowing up.'
      },
      {
        q: 'Cosine decay goes from base = 0.1 to 0. What is the rate half-way through the decay (q = 0.5)?',
        o: ['0.025', '0.0707', '0.05', '0.1'],
        a: 2,
        why: 'base × ½(1 + cos(π·0.5)) = 0.1 × ½(1 + 0) = 0.05.'
      }
    ],
    tryit: {
      task: 'Write <code>warmup_cosine(t)</code> (base 0.1, total 100, warm 10) as in the lesson and print the rate at steps 0, 9, 10, 55 and 99. Then write <code>step_decay(t)</code> that halves every 25 steps and print it at 0, 25, 50 and 75.',
      hint: 'During warmup use <code>base * (t + 1) / warm</code>. After that, <code>q = (t - warm) / (total - warm)</code> and the rate is <code>base * 0.5 * (1 + cos(pi * q))</code>.',
      solution: [
        'import math',
        '',
        'base, total, warm = 0.1, 100, 10',
        '',
        'def warmup_cosine(t):',
        '    if t < warm:',
        '        return base * (t + 1) / warm',
        '    q = (t - warm) / (total - warm)',
        '    c = math.cos(math.pi * q)',
        '    return base * 0.5 * (1 + c)',
        '',
        'def step_decay(t):',
        '    return base * 0.5 ** (t // 25)',
        '',
        'for t in [0, 9, 10, 55, 99]:',
        '    print(t, round(warmup_cosine(t), 5))',
        '# 0.01, 0.1, 0.1, 0.05, 3e-05',
        'print([step_decay(t) for t in (0, 25)])',
        'print([step_decay(t) for t in (50, 75)])',
        '# [0.1, 0.05] then [0.025, 0.0125]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'embedding-layers': {
    quiz: [
      {
        q: 'An embedding layer has a vocabulary of 10,000 words and 64 numbers per word. How many weights does it hold?',
        o: ['10,064', '640,000', '64,000', '6,400,000'],
        a: 1,
        why: 'The table has one row per word: 10,000 × 64 = 640,000 weights.'
      },
      {
        q: 'What is <code>one_hot(ids) @ E</code> equal to?',
        o: ['The rows of E at those IDs', 'The sum of all rows of E', 'The transpose of E', 'A vector of zeros'],
        a: 0,
        why: 'A one-hot row has a single 1, so the matrix product picks exactly that row of E. The lookup <code>E[ids]</code> gives the same result without multiplying by zeros.'
      },
      {
        q: 'A batch contains only the IDs 1 and 3. Which rows of the embedding table get a non-zero gradient?',
        o: ['All rows', 'Only row 0', 'Every row except 1 and 3', 'Rows 1 and 3 only'],
        a: 3,
        why: 'The other rows were not used in the forward pass, so the loss does not depend on them and their gradient is zero. This is why embedding gradients are sparse.'
      },
      {
        q: 'After training on pairs of words that appear together, cos(cat, dog) is 1.00. What does this tell you?',
        o: [
          'The two rows are identical in every number',
          'The words have the same ID',
          'The two vectors point in the same direction, so the model treats the words as similar',
          'Training failed'
        ],
        a: 2,
        why: 'Cosine similarity measures direction only. Training pushed the rows of words that appear together to point the same way, because that lowers the loss.'
      }
    ],
    tryit: {
      task: 'Build the lesson’s 6 × 2 table <code>E</code>, check that <code>one_hot @ E</code> equals <code>E[[1, 3]]</code>, and write <code>most_similar(word, E, vocab)</code> that returns the other word with the highest cosine similarity. Try it on the trained table below.',
      hint: 'Divide each row by its length, <code>np.linalg.norm(E, axis=1)</code>; then all cosine scores are one matrix-vector product. Set the word’s own score to −inf before taking <code>argmax</code>.',
      solution: [
        'import numpy as np',
        '',
        'vocab = ["cat", "dog", "car",',
        '         "bus", "red", "blue"]',
        'E0 = np.array([[.3, -.2], [-.1, .4],',
        '               [.2, .3], [-.3, -.1],',
        '               [.1, -.4], [-.2, .1]])',
        'one_hot = np.eye(6)[[1, 3]]',
        'ok = np.allclose(one_hot @ E0, E0[[1, 3]])',
        'print(ok)                        # True',
        '',
        'def most_similar(word, E, vocab):',
        '    n = np.linalg.norm(E, axis=1)',
        '    U = E / n[:, None]',
        '    i = vocab.index(word)',
        '    s = U @ U[i]',
        '    s[i] = -np.inf',
        '    return vocab[int(np.argmax(s))]',
        '',
        '# rows after 20 steps (from the lesson)',
        'E = np.array([[2.92, .97], [2.90, .96],',
        '              [-2.29, 1.97], [-2.29, 1.98],',
        '              [-.62, -3.15], [-.61, -3.13]])',
        'print(most_similar("cat", E, vocab))  # dog',
        'print(most_similar("red", E, vocab))  # blue'
      ].join('\n'),
      lang: 'python'
    }
  }
});
