/* Neural Networks track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons
 * (the brain lessons in scenes-bio.js and the artificial-network lessons in scenes-ann.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  /* ---------------- The brain ---------------- */
  'bio-neuron': {
    quiz: [
      {
        q: 'Which part of a neuron <b>decides</b> whether it fires?',
        o: ['The dendrites', 'The axon hillock', 'The myelin sheath', 'The axon terminals'],
        a: 1,
        why: 'Dendrites receive, the soma adds up, and the axon hillock compares the total with the firing threshold (about −55 mV).'
      },
      {
        q: 'A neuron rests at −70 mV and receives inputs of +6, +5 and +7 mV. The threshold is −55 mV. What happens?',
        o: [
          'It fires: the total is −52 mV, which is above −55',
          'It stays silent: −70 is below −55',
          'It fires three separate spikes, one per input',
          'It becomes hyperpolarised'
        ],
        a: 0,
        why: '−70 + 6 + 5 + 7 = −52 mV. That is at or above −55 mV, so the axon hillock triggers a spike.'
      },
      {
        q: 'What do the <b>nodes of Ranvier</b> do?',
        o: [
          'They store neurotransmitter',
          'They connect two neurons chemically',
          'They add up incoming signals',
          'They are gaps in the myelin where the signal is renewed, so it jumps quickly along the axon'
        ],
        a: 3,
        why: 'Myelin insulates the axon; the small gaps between segments let the spike jump from node to node, which is much faster than a smooth spread.'
      },
      {
        q: 'Roughly how many neurons does a human brain have?',
        o: ['About 86 million', 'About 100 trillion', 'About 86 billion', 'About 10,000'],
        a: 2,
        why: 'About 86 billion neurons, each with roughly 1,000–10,000 synapses — around 100 trillion connections in total.'
      }
    ],
    tryit: {
      task: 'Write the lesson’s <code>Neuron</code> class with a <code>receive(inputs)</code> method that adds the inputs to <code>v</code> (starting at −70) and returns <code>"spike"</code> when <code>v &gt;= -55</code>. Test a fresh neuron with <code>[6, 5, 7]</code> and another with <code>[3, 4, 5]</code>.',
      hint: '−70 + 18 = −52 reaches the threshold; −70 + 12 = −58 does not. Create a new neuron for each test, because <code>v</code> keeps its value.',
      solution: [
        'class Neuron:',
        '    def __init__(self):',
        '        self.v = -70.0      # mV, rest',
        '        self.v_th = -55.0   # threshold',
        '',
        '    def receive(self, inputs):',
        '        self.v += sum(inputs)',
        '        if self.v >= self.v_th:',
        '            return "spike"',
        '        return None',
        '',
        'print(Neuron().receive([6, 5, 7]))  # spike',
        'print(Neuron().receive([3, 4, 5]))  # None'
      ].join('\n'),
      lang: 'python'
    }
  },

  'action-potential': {
    quiz: [
      {
        q: 'In the lesson’s model, a weak input of 12 mV never makes the neuron spike. Why?',
        o: [
          'The neuron is in its refractory period the whole time',
          'The leak pulls the voltage toward −70 + 12 = −58 mV, which is below the −55 mV threshold',
          'Inputs under 20 mV are ignored by the code',
          'The input lasts less than 1 ms'
        ],
        a: 1,
        why: 'With <code>v += dt*(v_rest − v + I)/tau</code> the voltage settles where v = v_rest + I = −58 mV. It never reaches −55, so no spike.'
      },
      {
        q: 'When the input gets stronger (20 → 35), what changes about the spikes?',
        o: [
          'They come more often; every spike still peaks at +40 mV',
          'They get wider',
          'They get taller',
          'They stop completely'
        ],
        a: 0,
        why: 'Spikes are all-or-nothing. Strength is coded in the <b>rate</b>: 3 spikes per 50 ms became 5 in the lesson.'
      },
      {
        q: 'Which ion flow drives the fast <b>rise</b> of a spike?',
        o: ['K⁺ flowing out', 'Cl⁻ flowing in', 'Ca²⁺ flowing out', 'Na⁺ flowing in'],
        a: 3,
        why: 'Na⁺ channels open and sodium rushes in, so the voltage shoots up. K⁺ flowing out then brings it back down (repolarisation).'
      },
      {
        q: 'What is the <b>refractory period</b>?',
        o: [
          'The time the input current is switched off',
          'The time a spike takes to reach the synapse',
          'A short time after a spike when the neuron cannot fire again',
          'The resting state before any input'
        ],
        a: 2,
        why: 'For about 2 ms after a spike (in the lesson’s model) the voltage is held at reset, so the next spike cannot start yet. This limits the maximum firing rate.'
      }
    ],
    tryit: {
      task: 'Write <code>count_spikes(I0, n_steps)</code> that runs the lesson’s leaky integrate-and-fire loop with a constant input <code>I0</code> for <code>n_steps</code> steps of 0.5 ms and returns the number of spikes. Try 12, 20 and 35 for 200 steps (100 ms).',
      hint: 'Copy the three branches from the lesson: refractory, threshold, and leak + input. Add 1 to a counter in the threshold branch.',
      solution: [
        'def count_spikes(I0, n_steps):',
        '    dt, tau = 0.5, 10.0',
        '    v, ref, n = -70.0, 0.0, 0',
        '    for _ in range(n_steps):',
        '        if ref > 0:',
        '            v, ref = -75.0, ref - dt',
        '        elif v >= -55.0:',
        '            v, ref = 40.0, 2.0',
        '            n += 1',
        '        else:',
        '            v += dt * (-70.0 - v + I0) / tau',
        '    return n',
        '',
        'for I0 in [12, 20, 35]:',
        '    print(I0, count_spikes(I0, 200))',
        '# 12 0 · 20 5 · 35 10'
      ].join('\n'),
      lang: 'python'
    }
  },

  'synapse': {
    quiz: [
      {
        q: 'What makes vesicles release neurotransmitter when a spike arrives at the axon terminal?',
        o: ['K⁺ leaving the cell', 'Ca²⁺ flowing into the terminal', 'The myelin sheath', 'The next neuron firing'],
        a: 1,
        why: 'The spike opens calcium channels; Ca²⁺ flows in and makes vesicles fuse with the membrane and release their transmitter into the cleft.'
      },
      {
        q: 'What does an <b>inhibitory</b> synapse (for example one using GABA) do?',
        o: [
          'It pushes the next neuron away from firing',
          'It makes the next neuron fire twice',
          'It blocks the spike in the sending axon',
          'It speeds up the spike'
        ],
        a: 0,
        why: 'Inhibitory synapses lower the next neuron’s voltage, so they count as negative inputs — later, negative weights.'
      },
      {
        q: 'The next neuron rests at −70 mV and gets +5, +8, +6 and −3 mV. The threshold is −55 mV. What happens?',
        o: [
          'The −3 input cancels everything',
          'It stays silent: −54 is below −55',
          'It fires only because of the +8 input',
          'It fires: −54 mV is above −55'
        ],
        a: 3,
        why: '−70 + 5 + 8 + 6 − 3 = −54 mV, which is above the −55 mV threshold, so the neuron fires.'
      },
      {
        q: 'In an artificial neural network, which number plays the role of synaptic strength?',
        o: ['The bias', 'The input', 'The weight', 'The learning rate'],
        a: 2,
        why: 'How much one input moves the neuron is its <b>weight</b>: positive for excitatory, negative for inhibitory. Learning changes these strengths.'
      }
    ],
    tryit: {
      task: 'Recreate the lesson: sum the four synapses into <code>v</code>, starting at −70, and print whether the neuron fires. Then make synapse D more inhibitory (−5 instead of −3) and check again.',
      hint: '−70 + 5 + 8 + 6 − 5 = −56, which is just below −55.',
      solution: [
        'def fires(syn, v=-70.0, th=-55.0):',
        '    for s in syn.values():',
        '        v += s',
        '    return v, v >= th',
        '',
        'syn = {"A": 5.0, "B": 8.0,',
        '       "C": 6.0, "D": -3.0}',
        'print(fires(syn))   # (-54.0, True)',
        '',
        'syn["D"] = -5.0',
        'print(fires(syn))   # (-56.0, False)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'brain-learning': {
    quiz: [
      {
        q: 'The bell’s weight starts at 0.1, with η = 0.2. Bell and food are given together and the dog salivates (y = 1). What is the bell weight after this trial?',
        o: ['0.1', '0.3', '0.2', '1.0'],
        a: 1,
        why: 'Δw = η · x · y = 0.2 · 1 · 1 = 0.2, so 0.1 + 0.2 = 0.3.'
      },
      {
        q: 'Why does the <b>light</b> synapse get weaker during these trials?',
        o: [
          'It was not used (x = 0), so the decay rule (LTD) lowers it by 0.1',
          'The light was on, but the dog did not respond',
          'Its weight was above the threshold',
          'Weights are always clipped to 0'
        ],
        a: 0,
        why: 'The line <code>w[x == 0] -= decay</code> weakens unused synapses: 0.4 → 0.3 → 0.2 → 0.1.'
      },
      {
        q: 'What is special about Hebbian learning compared with backpropagation?',
        o: [
          'It needs a labelled target for every example',
          'It changes every weight by the same amount',
          'It only works with negative weights',
          'It uses only local activity — no error signal or teacher'
        ],
        a: 3,
        why: 'A synapse strengthens when the neurons on both sides are active together. No global error is sent back through the network.'
      },
      {
        q: 'After three trials the bell weight is 0.7 and the threshold is 0.5. What happens when the bell rings alone?',
        o: ['Nothing — the food is missing', 'The light synapse fires', 'The dog salivates, because 0.7 ≥ 0.5', 'The weight resets to 0.1'],
        a: 2,
        why: 'Σ = 0.7 · 1 = 0.7 ≥ 0.5, so y = 1. The association between bell and food has been learned.'
      }
    ],
    tryit: {
      task: 'Run the lesson’s Hebbian loop, but after each trial test the bell alone. Print the trial number at which the bell alone first makes the dog salivate.',
      hint: 'After trial 1 the bell weight is 0.3 (no response); after trial 2 it is 0.5, and 0.5 ≥ 0.5.',
      solution: [
        'import numpy as np',
        '',
        '# inputs: bell, food, light',
        'w = np.array([0.1, 1.0, 0.4])',
        'theta, eta, decay = 0.5, 0.2, 0.1',
        'respond = lambda x: float(w @ x >= theta)',
        'bell = np.array([1, 0, 0])',
        '',
        'for trial in range(1, 6):',
        '    x = np.array([1, 1, 0])',
        '    y = respond(x)',
        '    w += eta * x * y',
        '    w[x == 0] -= decay',
        '    w = np.clip(w, 0, 1)',
        '    if respond(bell):',
        '        print("learned after trial", trial)',
        '        break                    # trial 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'brain-to-artificial': {
    quiz: [
      {
        q: 'In the artificial neuron, what do the <b>dendrites</b> become?',
        o: ['The weights w', 'The inputs x', 'The bias b', 'The activation f'],
        a: 1,
        why: 'Dendrites receive signals, so they map to the inputs x. Synaptic strengths become weights, the soma’s sum becomes Σ wᵢxᵢ + b, and firing becomes the activation.'
      },
      {
        q: 'With x = [0.9, 0.2, 0.6], w = [0.8, −0.5, 0.4] and b = −0.1, what is z = w · x + b?',
        o: ['0.76', '0.86', '0.66', '0.96'],
        a: 0,
        why: '0.72 − 0.10 + 0.24 − 0.1 = 0.76. Then sigmoid(0.76) ≈ 0.68.'
      },
      {
        q: 'Which part of the real neuron does the activation function stand for?',
        o: ['The myelin sheath', 'The cell nucleus', 'The synaptic cleft', 'The axon hillock’s threshold and firing'],
        a: 3,
        why: 'The hillock decides whether to fire; the activation turns the weighted sum into the neuron’s output in the same spirit.'
      },
      {
        q: 'Which statement about brains and artificial networks is true?',
        o: [
          'Both send continuous numbers between neurons',
          'Both learn only by backpropagation',
          'Real neurons send spikes and learn locally; artificial ones pass numbers and learn from a global error',
          'Artificial networks use less energy than the brain'
        ],
        a: 2,
        why: 'The artificial neuron copies the idea, not the biology. The brain runs on about 20 W; a single GPU uses hundreds of watts.'
      }
    ],
    tryit: {
      task: 'Compute the lesson’s neuron output y = sigmoid(w · x + b). Then make the second synapse excitatory (w₂ = +0.5 instead of −0.5) and compute y again.',
      hint: 'The second product changes from −0.10 to +0.10, so z grows by 0.2.',
      solution: [
        'import numpy as np',
        '',
        'f = lambda z: 1 / (1 + np.exp(-z))',
        'x = np.array([0.9, 0.2, 0.6])',
        'w = np.array([0.8, -0.5, 0.4])',
        'b = -0.1',
        'print(round(f(w @ x + b), 2))   # 0.68',
        '',
        'w[1] = 0.5',
        'print(round(w @ x + b, 2))      # 0.96',
        'print(round(f(w @ x + b), 2))   # 0.72'
      ].join('\n'),
      lang: 'python'
    }
  },

  /* ---------------- Artificial networks ---------------- */
  'artificial-neuron': {
    quiz: [
      {
        q: 'x = [1.0, 0.5, 0.8], w = [0.6, −0.9, 0.4], b = −0.1. What is the weighted sum z?',
        o: ['0.47', '0.37', '1.27', '−0.10'],
        a: 1,
        why: '0.60 − 0.45 + 0.32 = 0.47, plus the bias −0.1 gives z = 0.37.'
      },
      {
        q: 'What does the sigmoid activation do to z?',
        o: [
          'Squashes it into the range (0, 1)',
          'Rounds it to 0 or 1',
          'Sets negative values to 0 and keeps positive values',
          'Doubles it'
        ],
        a: 0,
        why: 'σ(z) = 1 / (1 + e<sup>−z</sup>) is always between 0 and 1; σ(0.37) = 0.591.'
      },
      {
        q: 'Weight w₂ changes from −0.9 to −0.2. Why does the output rise from 0.591 to 0.673?',
        o: [
          'The bias changed too',
          'Sigmoid always increases over time',
          'The input x₂ doubled',
          'The negative product −0.45 shrinks to −0.10, so z rises from 0.37 to 0.72'
        ],
        a: 3,
        why: 'Only one product changes: 0.5 × (−0.2) = −0.10. z = 0.60 − 0.10 + 0.32 − 0.10 = 0.72, and σ(0.72) = 0.673.'
      },
      {
        q: 'What does the <b>bias</b> do?',
        o: [
          'It multiplies every input',
          'It chooses the activation function',
          'It shifts the weighted sum up or down, whatever the inputs are',
          'It counts the inputs'
        ],
        a: 2,
        why: 'The bias is added after the products. It moves the point where the neuron switches on, like a threshold.'
      }
    ],
    tryit: {
      task: 'Write <code>neuron(x, w, b)</code> that returns <code>sigmoid(x @ w + b)</code>. Check the lesson’s result (0.591), then find the output when the bias is +0.2 instead of −0.1.',
      hint: 'With b = 0.2, z = 0.47 + 0.2 = 0.67.',
      solution: [
        'import numpy as np',
        '',
        'def sigmoid(z):',
        '    return 1 / (1 + np.exp(-z))',
        '',
        'def neuron(x, w, b):',
        '    return sigmoid(x @ w + b)',
        '',
        'x = np.array([1.0, 0.5, 0.8])',
        'w = np.array([0.6, -0.9, 0.4])',
        'print(round(neuron(x, w, -0.1), 3))  # 0.591',
        'print(round(neuron(x, w, 0.2), 3))   # 0.662'
      ].join('\n'),
      lang: 'python'
    }
  },

  'activation-functions': {
    quiz: [
      {
        q: 'What is ReLU(−0.5) and ReLU(2)?',
        o: ['−0.5 and 2', '0 and 2', '0 and 1', '−0.05 and 2'],
        a: 1,
        why: 'ReLU = max(0, z): negatives become 0, positives pass through. (−0.05 would be leaky ReLU with slope 0.1.)'
      },
      {
        q: 'Why does a network need non-linear activations between layers?',
        o: [
          'Without them, stacked layers collapse into a single linear layer',
          'To make the numbers smaller',
          'To avoid computing gradients',
          'Because matrix multiplication needs them'
        ],
        a: 0,
        why: 'W2(W1x) = (W2W1)x, so two linear layers act like one. In the lesson both gave 1.5; with ReLU in between the result became 2.0.'
      },
      {
        q: 'What is the largest value of the sigmoid’s slope σ′(z) = σ(z)(1 − σ(z))?',
        o: ['1', '0.5', '0.1', '0.25'],
        a: 3,
        why: 'At z = 0, σ = 0.5, so σ′ = 0.5 × 0.5 = 0.25. Small slopes like this, multiplied through many layers, make gradients vanish.'
      },
      {
        q: 'Which activation is the usual default for hidden layers today?',
        o: ['Step', 'Sigmoid', 'ReLU', 'No activation'],
        a: 2,
        why: 'ReLU is cheap and its slope is 1 for positive inputs, so gradients flow well. Sigmoid is mainly used for a yes/no output.'
      }
    ],
    tryit: {
      task: 'Implement step, sigmoid, tanh, ReLU and leaky ReLU for <code>z = [-2, -0.5, 1, 2]</code>. Then repeat the lesson’s collapse check: show that <code>W2 @ (W1 @ x)</code> equals <code>(W2 @ W1) @ x</code>, and that adding ReLU changes the answer.',
      hint: 'Use <code>np.maximum(0, z)</code> for ReLU and <code>np.where(z &gt; 0, z, 0.1 * z)</code> for leaky ReLU.',
      solution: [
        'import numpy as np',
        '',
        'z = np.array([-2, -0.5, 1, 2])',
        'print((z >= 0) * 1.0)',
        'print(1 / (1 + np.exp(-z)))',
        'print(np.tanh(z))',
        'print(np.maximum(0, z))',
        'print(np.where(z > 0, z, 0.1 * z))',
        '',
        'W1 = np.array([[1, -1], [2, 0]])',
        'W2 = np.array([[0.5, 1]])',
        'x = np.array([1, 2])',
        'print(W2 @ (W1 @ x), (W2 @ W1) @ x)',
        '# [1.5] [1.5]',
        'print(W2 @ np.maximum(0, W1 @ x))  # [2.]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'forward-pass': {
    quiz: [
      {
        q: 'X has shape (1, 2) and W1 has shape (2, 2). What is the shape of X @ W1?',
        o: ['(2, 2)', '(1, 2)', '(2, 1)', 'It is not allowed'],
        a: 1,
        why: 'The inner sizes match (2 and 2) and disappear; the outer sizes remain: (1, 2) @ (2, 2) → (1, 2).'
      },
      {
        q: 'A layer has 2 inputs and 3 hidden neurons. In the lesson’s convention, what is the shape of its weight matrix?',
        o: ['(2, 3)', '(3, 2)', '(1, 3)', '(3, 3)'],
        a: 0,
        why: 'Rows are inputs and columns are neurons, so W is (2, 3). Then (1, 2) @ (2, 3) → (1, 3), one value per hidden neuron.'
      },
      {
        q: 'In the lesson, Z1 = [0.8, 0.1]. What is H = relu(Z1)?',
        o: ['[0.8, 0]', '[0, 0]', '[1, 1]', '[0.8, 0.1]'],
        a: 3,
        why: 'Both values are positive, so ReLU leaves them unchanged.'
      },
      {
        q: 'You stack 4 examples into X, shape (4, 2). What shape does ŷ have at the end?',
        o: ['(1, 1)', '(4, 2)', '(4, 1)', '(2, 4)'],
        a: 2,
        why: 'The same code runs on every row at once: (4,2) @ (2,2) → (4,2), then (4,2) @ (2,1) → (4,1) — one prediction per example.'
      }
    ],
    tryit: {
      task: 'Write <code>forward(X)</code> with the lesson’s W1, b1, W2, b2. Run it on a batch of two examples, <code>[[1.0, 0.5], [0.0, 1.0]]</code>, and print the shape and values of the output.',
      hint: 'For the second row: Z1 = [0.5, 0.8], H = [0.5, 0.8], Z2 = 0.2 + 0.64 + 0.1 = 0.94.',
      solution: [
        'import numpy as np',
        '',
        'relu = lambda z: np.maximum(0, z)',
        'sigmoid = lambda z: 1 / (1 + np.exp(-z))',
        'W1 = np.array([[0.5, -0.3], [0.4, 0.8]])',
        'b1 = np.array([0.1, 0.0])',
        'W2 = np.array([[0.4], [0.8]])',
        'b2 = np.array([0.1])',
        '',
        'def forward(X):',
        '    H = relu(X @ W1 + b1)',
        '    return sigmoid(H @ W2 + b2)',
        '',
        'X = np.array([[1.0, 0.5], [0.0, 1.0]])',
        'y = forward(X)',
        'print(y.shape)          # (2, 1)',
        'print(y.round(4))       # 0.6225, 0.7191'
      ].join('\n'),
      lang: 'python'
    }
  },

  'loss-function': {
    quiz: [
      {
        q: 'The target is y = 1 and the prediction is ŷ = 0.6225. What is the binary cross-entropy?',
        o: ['0.1425', '0.4741', '0.3775', '0.6225'],
        a: 1,
        why: 'With y = 1 only −log ŷ remains: −log(0.6225) = 0.4741. (0.1425 is the squared error.)'
      },
      {
        q: 'The prediction is ŷ = 0.01 for a true 1. Which loss punishes this more?',
        o: [
          'Cross-entropy: −log(0.01) = 4.6',
          'MSE: (1 − 0.01)² = 0.98',
          'They are equal',
          'Neither — the prediction is close enough'
        ],
        a: 0,
        why: 'MSE can never exceed 1 here, but −log p grows without limit as p → 0. Cross-entropy punishes confident mistakes hardest.'
      },
      {
        q: 'What is the cross-entropy when the model predicts ŷ = 1 for a target of 1?',
        o: ['1', '0.5', '∞', '0'],
        a: 3,
        why: '−log(1) = 0: perfectly sure and right costs nothing.'
      },
      {
        q: 'Why is the loss reduced to <b>one number</b> (the mean over the batch)?',
        o: [
          'So it can be printed easily',
          'Because each example has the same loss',
          'Training needs a single value to minimise and to take gradients of',
          'To make the model faster at prediction time'
        ],
        a: 2,
        why: 'Gradient descent lowers one scalar. Averaging over the batch gives that number and keeps its size independent of the batch size.'
      }
    ],
    tryit: {
      task: 'Write <code>bce(y, p)</code> and <code>mse(y, p)</code>. For a target of 1, print both losses for p = 0.9, 0.5 and 0.1. Which one grows faster as p falls?',
      hint: 'Use <code>np.log</code>. For y = 1, BCE = −log p and MSE = (1 − p)².',
      solution: [
        'import numpy as np',
        '',
        'def bce(y, p):',
        '    return -(y * np.log(p)',
        '             + (1 - y) * np.log(1 - p))',
        '',
        'def mse(y, p):',
        '    return (y - p) ** 2',
        '',
        'for p in [0.9, 0.5, 0.1]:',
        '    print(p, round(bce(1, p), 3),',
        '          round(mse(1, p), 3))',
        '# 0.9 0.105 0.01',
        '# 0.5 0.693 0.25',
        '# 0.1 2.303 0.81   <- BCE grows faster'
      ].join('\n'),
      lang: 'python'
    }
  },

  'nn-gradient-descent': {
    quiz: [
      {
        q: 'At w6 = 0.8 the slope ∂L/∂w6 is 0.614 and lr = 1.0. What is the new w6?',
        o: ['1.414', '0.186', '0.614', '−0.614'],
        a: 1,
        why: 'w ← w − lr·∂L/∂w = 0.8 − 1.0 × 0.614 = 0.186. A positive slope means downhill is to the left.'
      },
      {
        q: 'Why do the steps get smaller near the minimum even though lr stays the same?',
        o: [
          'The slope gets flatter, and the step is lr × slope',
          'The code lowers lr automatically',
          'The loss becomes negative',
          'The batch gets smaller'
        ],
        a: 0,
        why: 'Near the bottom of the valley the gradient approaches 0, so lr × gradient shrinks too.'
      },
      {
        q: 'In the lesson, lr = 5 made w6 jump 0.8 → −2.271 → −0.079 → … What went wrong?',
        o: [
          'The learning rate was too small',
          'The data was not shuffled',
          'The gradient had the wrong sign',
          'The learning rate was so large that each step overshot the valley'
        ],
        a: 3,
        why: 'A step that is too big leaps over the minimum to the other side, again and again. lr = 0.1, by contrast, only crawled.'
      },
      {
        q: 'On a contour map of loss(w5, w6), which way does −gradient point?',
        o: [
          'Along the contour lines',
          'Straight uphill',
          'Straight downhill, at right angles to the contour lines',
          'Always toward (0, 0)'
        ],
        a: 2,
        why: 'The gradient is the direction of steepest increase, at right angles to the contours. Its negative is the steepest way down.'
      }
    ],
    tryit: {
      task: 'Minimise <code>L(w) = (w − 3)²</code> by gradient descent from w = 0. Run 20 steps with lr = 0.1 and print w. Then try lr = 1.1 and see what happens.',
      hint: 'The gradient is <code>2 * (w - 3)</code>. Each step with lr = 0.1 keeps 80% of the distance to 3; with lr = 1.1 the distance grows by 20% and flips sign.',
      solution: [
        'def descend(lr, steps=20, w=0.0):',
        '    for _ in range(steps):',
        '        grad = 2 * (w - 3)',
        '        w -= lr * grad',
        '    return w',
        '',
        'print(round(descend(0.1), 3))  # 2.965',
        'print(round(descend(1.1), 1))  # -112.0',
        '# lr = 1.1 overshoots more each step'
      ].join('\n'),
      lang: 'python'
    }
  },

  'backprop-chain-rule': {
    quiz: [
      {
        q: 'For a sigmoid output with cross-entropy loss, ∂L/∂z2 = (−1/ŷ) × ŷ(1 − ŷ). What does this simplify to when y = 1?',
        o: ['y / ŷ', 'ŷ − y', '1 − ŷ²', 'ŷ(1 − ŷ)'],
        a: 1,
        why: '(−1/ŷ) × ŷ(1 − ŷ) = −(1 − ŷ) = ŷ − 1 = ŷ − y. In the lesson: 0.6225 − 1 = −0.3775.'
      },
      {
        q: 'z2 = w5·h1 + w6·h2 + b2. What is ∂z2/∂w5?',
        o: ['h1', 'w5', 'h2', '1'],
        a: 0,
        why: 'Only the term w5·h1 contains w5, and its derivative is h1 (0.8 in the lesson). So ∂L/∂w5 = −0.3775 × 0.8 = −0.3020.'
      },
      {
        q: 'A ReLU neuron had z1 = −0.4 in the forward pass. What gradient flows back through it?',
        o: ['The same gradient', 'Half of it', 'The gradient times −0.4', 'Zero'],
        a: 3,
        why: 'relu′(z) is 0 for z &lt; 0, so the chain is multiplied by 0 and the weights into that neuron get no update from this example.'
      },
      {
        q: 'Why is backpropagation practical even for networks with millions of weights?',
        o: [
          'It only updates a few weights at random',
          'It does not need the forward pass',
          'It reuses each node’s local derivative, so one backward pass costs about as much as one forward pass',
          'It skips the hidden layers'
        ],
        a: 2,
        why: 'Gradients are passed backwards once, layer by layer, and shared by every weight that needs them, instead of being recomputed for each weight.'
      }
    ],
    tryit: {
      task: 'For one sigmoid neuron with BCE loss, x = [1.0, 0.5], w = [0.4, 0.8], b = 0.1 and y = 1, compute the gradient with the chain rule (<code>dz = p − y</code>, <code>dw = dz · x</code>). Check it against a numerical gradient <code>(L(w + ε) − L(w − ε)) / 2ε</code>.',
      hint: 'Change one weight at a time by ±1e-5 for the numerical check. Both results should agree to about 6 decimal places.',
      solution: [
        'import numpy as np',
        '',
        'x = np.array([1.0, 0.5])',
        'w = np.array([0.4, 0.8])',
        'b, y = 0.1, 1.0',
        '',
        'def loss(w):',
        '    p = 1 / (1 + np.exp(-(x @ w + b)))',
        '    return -np.log(p)',
        '',
        'p = 1 / (1 + np.exp(-(x @ w + b)))',
        'dw = (p - y) * x          # chain rule',
        '',
        'eps, num = 1e-5, np.zeros(2)',
        'for i in range(2):',
        '    e = np.zeros(2); e[i] = eps',
        '    d = loss(w + e) - loss(w - e)',
        '    num[i] = d / (2 * eps)',
        'print(dw.round(6), num.round(6))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'training-loop': {
    quiz: [
      {
        q: 'What are the four steps repeated for every mini-batch, in order?',
        o: [
          'loss → forward → update → backward',
          'forward → loss → backward → update',
          'backward → forward → loss → update',
          'update → forward → backward → loss'
        ],
        a: 1,
        why: 'Predict (forward), measure the error (loss), compute gradients (backward), then change the weights (update).'
      },
      {
        q: 'There are 60 training points and a batch size of 10. How many weight updates happen in 300 epochs?',
        o: ['1,800', '600', '300', '18,000'],
        a: 0,
        why: '60 / 10 = 6 updates per epoch, and 6 × 300 = 1,800 updates.'
      },
      {
        q: 'Training loss reached 0.016, but validation loss was lowest at epoch 11 (0.238) and then rose to 0.372. What does this show?',
        o: ['Underfitting', 'The learning rate is too small', 'A bug in the loss function', 'Overfitting'],
        a: 3,
        why: 'The model kept improving on the training points while getting worse on unseen points: it learned the training set too closely.'
      },
      {
        q: 'What is <b>early stopping</b>?',
        o: [
          'Stopping after the first epoch to save time',
          'Stopping when training loss reaches 0',
          'Keeping the weights from the epoch with the best validation loss',
          'Using smaller batches at the end'
        ],
        a: 2,
        why: 'Watch validation loss during training and keep (or go back to) the weights from its best epoch, before overfitting set in.'
      }
    ],
    tryit: {
      task: 'Train a single sigmoid neuron (logistic regression) on the AND table with mini-batch gradient descent: inputs <code>[[0,0],[0,1],[1,0],[1,1]]</code>, targets <code>[0,0,0,1]</code>, batch size 2, lr = 1.0, 500 epochs. Print the loss every 100 epochs and the final predictions.',
      hint: 'Inside the batch loop: <code>p = sigmoid(Xb @ w + b)</code>, <code>g = p - yb</code>, then <code>w -= lr * Xb.T @ g / bs</code> and <code>b -= lr * g.mean()</code>.',
      solution: [
        'import numpy as np',
        '',
        'X = np.array([[0, 0], [0, 1],',
        '              [1, 0], [1, 1]])',
        'y = np.array([0, 0, 0, 1])',
        'sig = lambda z: 1 / (1 + np.exp(-z))',
        'w, b, lr, bs = np.zeros(2), 0.0, 1.0, 2',
        '',
        'for epoch in range(500):',
        '    for i in range(0, 4, bs):',
        '        Xb, yb = X[i:i+bs], y[i:i+bs]',
        '        p = sig(Xb @ w + b)   # forward',
        '        g = p - yb            # backward',
        '        w -= lr * Xb.T @ g / bs  # update',
        '        b -= lr * g.mean()',
        '    if epoch % 100 == 0:',
        '        p = sig(X @ w + b)',
        '        L = -np.mean(y * np.log(p)',
        '            + (1 - y) * np.log(1 - p))',
        '        print(epoch, round(L, 3))',
        'print(sig(X @ w + b).round(2))',
        '# low, low, low, high'
      ].join('\n'),
      lang: 'python'
    }
  }
});
