/* Neural Networks track — "Go deeper" notes for every lesson (core + advanced).
 * Shape: window.LL_DEEPER = { sceneId: { facts: [[label, value]], pitfalls: [], uses: [], interview: [{ q, a }] } } */
window.LL_DEEPER = {
  /* ---------------- Brain ---------------- */
  'bio-neuron': {
    facts: [
      ['Neurons in a human brain', '≈ 86 billion, with roughly 10¹⁴–10¹⁵ synapses'],
      ['Parts', 'dendrites (inputs) → soma (integrates) → axon hillock (decides) → axon → terminals (outputs)'],
      ['Myelin', 'insulating sheath; signals jump between gaps (nodes of Ranvier), up to ~100 m/s'],
      ['Connections', 'a typical cortical neuron receives thousands of synaptic inputs']
    ],
    pitfalls: [
      'Myth: "we only use 10% of our brain" — imaging shows virtually all regions are active over a day.',
      'Neurons are not the only brain cells: glia are about as numerous and support, insulate and tune neurons.',
      'A neuron is not a simple on/off switch — dendrites themselves do non-linear computation.'
    ],
    uses: [
      'Neurology: demyelinating diseases such as multiple sclerosis slow or block axon signals.',
      'Connectomics: mapping every neuron and synapse (e.g. the full fruit-fly connectome).',
      'Neuromorphic chips (Intel Loihi, IBM TrueNorth) copy the neuron/synapse layout in silicon.'
    ],
    interview: [
      { q: 'Which part of a neuron decides whether it fires?', a: 'The <b>axon hillock</b>, where the summed input from the dendrites and soma is compared against the firing threshold.' },
      { q: 'Why is myelin important?', a: 'It insulates the axon so the signal jumps between nodes (saltatory conduction), making transmission much faster and more energy-efficient.' }
    ]
  },

  'action-potential': {
    facts: [
      ['Resting potential', 'about <b>−70 mV</b> (inside negative), kept by the Na⁺/K⁺ pump'],
      ['Threshold', 'about <b>−55 mV</b> at the axon hillock'],
      ['Spike', 'Na⁺ rushes in (to ≈ +40 mV), then K⁺ flows out; lasts ~1–2 ms, always the same size'],
      ['Refractory period', 'a few ms when the neuron cannot (absolute) or can barely (relative) fire again'],
      ['Code', 'intensity is carried by <b>firing rate</b> (and timing), not spike height']
    ],
    pitfalls: [
      'A stronger stimulus does not make a bigger spike — spikes are all-or-nothing; it makes more spikes.',
      'Sub-threshold inputs are not lost instantly: they leak away over time and can add up if they arrive close together.',
      'The leaky integrate-and-fire model is a simplification; real spikes involve many ion-channel types.'
    ],
    uses: [
      'EEG / ECG and nerve-conduction tests measure the summed electrical activity of many cells.',
      'Local anaesthetics block Na⁺ channels so pain signals never reach threshold.',
      'Spiking neural networks (SNNs) use leaky integrate-and-fire units on neuromorphic hardware.'
    ],
    interview: [
      { q: 'What does "all-or-nothing" mean for a spike?', a: 'Once the membrane crosses threshold the spike always has the same shape and size; below threshold, no spike occurs at all.' },
      { q: 'Describe the leaky integrate-and-fire model.', a: '<code>V</code> integrates input current while leaking back toward rest; when <code>V</code> crosses threshold it emits a spike and resets, then waits a refractory period.' },
      { q: 'How does the brain encode stimulus strength?', a: 'Mainly by <b>rate coding</b> — stronger inputs drive more spikes per second — and also by precise spike timing and by how many neurons fire.' }
    ]
  },

  'synapse': {
    facts: [
      ['Gap', 'synaptic cleft ≈ 20–40 nm wide'],
      ['Mechanism', 'spike → Ca²⁺ entry → vesicles release neurotransmitter → receptors open ion channels'],
      ['Excitatory', 'mostly <b>glutamate</b>; pushes the next neuron toward threshold (EPSP)'],
      ['Inhibitory', 'mostly <b>GABA</b> (and glycine); pushes it away from threshold (IPSP)'],
      ['Strength', 'set by release probability, receptor count and size — the biological "weight"']
    ],
    pitfalls: [
      'Most synapses are chemical, not electrical — the signal changes form (electrical → chemical → electrical).',
      'One spike rarely makes the next neuron fire; many coincident inputs are usually needed.',
      'Neurotransmitters are not "good" or "bad": the receptor decides the effect.'
    ],
    uses: [
      'Most psychiatric drugs act at synapses (e.g. SSRIs block serotonin reuptake).',
      'Anaesthetics and benzodiazepines boost GABA inhibition.',
      'Memristor arrays store synaptic weights in neuromorphic hardware.'
    ],
    interview: [
      { q: 'What is the artificial counterpart of synaptic strength?', a: 'The <b>weight</b> <code>w</code> on a connection; a negative weight plays the role of an inhibitory synapse.' },
      { q: 'Excitatory vs inhibitory synapse?', a: 'Excitatory input depolarises the receiving neuron toward threshold; inhibitory input hyperpolarises it, making a spike less likely.' }
    ]
  },

  'brain-learning': {
    facts: [
      ['Hebb\'s rule (1949)', '"cells that fire together wire together": <code>Δw ∝ x · y</code>'],
      ['LTP', 'long-term potentiation — repeated co-activation strengthens a synapse for hours to years'],
      ['LTD', 'long-term depression — weak or uncorrelated activity weakens it'],
      ['STDP', 'timing matters: pre-before-post strengthens, post-before-pre weakens']
    ],
    pitfalls: [
      'Pure Hebbian learning is unstable — weights only grow; brains also need decay, normalization or LTD.',
      'The brain is not believed to run exact backpropagation; its learning rules are mostly local.',
      'Myth: adults cannot form new connections — synaptic plasticity continues throughout life.'
    ],
    uses: [
      'Explains classical conditioning and associative memory (e.g. Pavlov\'s bell and food).',
      'Hopfield networks store memories with a Hebbian weight rule.',
      'On-chip STDP learning in neuromorphic processors.'
    ],
    interview: [
      { q: 'State Hebb\'s rule as a formula.', a: '<code>Δw = η · x · y</code>: the weight grows in proportion to the product of pre-synaptic and post-synaptic activity.' },
      { q: 'Why does Hebbian learning need LTD or normalization?', a: 'Without a weakening mechanism, correlated activity only increases weights, which grow without bound and saturate the network.' }
    ]
  },

  'brain-to-artificial': {
    facts: [
      ['Mapping', 'dendrites → inputs <code>x</code> · synapses → weights <code>w</code> · soma → sum <code>Σ wx + b</code> · hillock → activation <code>f</code> · axon → output'],
      ['Origin', 'McCulloch–Pitts neuron (1943), Rosenblatt\'s perceptron (1958)'],
      ['Power', 'brain ≈ <b>20 W</b>; training a large model can draw megawatts of GPU power'],
      ['Signals', 'brain: discrete spikes over time; ANN: continuous numbers in one pass']
    ],
    pitfalls: [
      'Artificial neurons are inspired by, not models of, real neurons — "neural" is an analogy.',
      'ANNs learn by global backpropagation; brains learn with local, mostly unsupervised rules.',
      'Bigger is not automatically brain-like: parameter counts and synapse counts measure different things.'
    ],
    uses: [
      'Deep learning in vision, speech and language all builds on this simplified neuron.',
      'Spiking neural networks try to keep more biology (time, spikes) for low-power hardware.',
      'Computational neuroscience uses ANNs as testable models of brain areas (e.g. visual cortex).'
    ],
    interview: [
      { q: 'Map the parts of a biological neuron onto an artificial one.', a: 'Inputs <code>x</code> ≈ dendrite signals, weights <code>w</code> ≈ synaptic strengths, the weighted sum plus bias ≈ soma integration, and the activation function ≈ the firing decision at the axon hillock.' },
      { q: 'Name two big differences between brains and ANNs.', a: 'Brains communicate with timed spikes and learn with local rules on about 20 W; ANNs pass continuous values layer by layer and learn by global gradient descent on power-hungry hardware.' }
    ]
  },

  /* ---------------- Artificial ---------------- */
  'artificial-neuron': {
    facts: [
      ['Formula', '<code>y = f(w · x + b)</code>'],
      ['Weights', 'how much each input matters (sign = excite / inhibit)'],
      ['Bias', 'shifts the threshold, so the neuron can fire even when all inputs are 0'],
      ['Geometry', '<code>w · x + b = 0</code> is a straight line / hyperplane — the decision boundary']
    ],
    pitfalls: [
      'Forgetting the bias forces the decision boundary through the origin.',
      'A single neuron is a linear classifier — it cannot solve XOR.',
      'Unscaled inputs let large-valued features dominate the weighted sum.'
    ],
    uses: [
      'Logistic regression is exactly one neuron with a sigmoid activation.',
      'The building block of every dense (fully connected) layer.',
      'The perceptron learning rule for linearly separable data.'
    ],
    interview: [
      { q: 'What does the bias do?', a: 'It shifts the decision boundary away from the origin — equivalently, it sets how much total input is needed before the neuron activates.' },
      { q: 'Is a single perceptron a universal classifier?', a: 'No. It draws one hyperplane, so it only separates linearly separable classes; XOR is the classic counter-example.' }
    ]
  },

  'activation-functions': {
    facts: [
      ['Step', '0/1; derivative 0 almost everywhere, so it cannot be trained by gradients'],
      ['Sigmoid', '<code>σ(z) = 1/(1 + e⁻ᶻ)</code>, range (0, 1), max derivative 0.25'],
      ['tanh', 'range (−1, 1), zero-centred, max derivative 1'],
      ['ReLU', '<code>max(0, z)</code>, derivative 0 or 1; cheap and the default for hidden layers']
    ],
    pitfalls: [
      'Without a non-linearity, any stack of layers collapses into one linear layer.',
      'Sigmoid/tanh saturate for large |z|: gradients vanish in deep stacks.',
      '"Dead ReLU": a unit stuck at z &lt; 0 outputs 0 and gets zero gradient forever — Leaky ReLU / GELU help.'
    ],
    uses: [
      'ReLU / GELU in hidden layers of CNNs and Transformers.',
      'Sigmoid for binary outputs and gates (LSTM gates); softmax for multi-class outputs.',
      'tanh in RNN hidden states and when outputs must lie in (−1, 1).'
    ],
    interview: [
      { q: 'Why do we need non-linear activations?', a: 'A composition of linear maps is linear, so without them a deep network can only represent a single linear function.' },
      { q: 'Why did ReLU replace sigmoid in hidden layers?', a: 'Its gradient is 1 for positive inputs, so it does not saturate and vanish like sigmoid (max 0.25), and it is very cheap to compute.' },
      { q: 'What is the derivative of the sigmoid?', a: '<code>σ\'(z) = σ(z)·(1 − σ(z))</code>.' }
    ]
  },

  'forward-pass': {
    facts: [
      ['One layer', '<code>H = f(X @ W + b)</code>'],
      ['Shapes', 'X: (batch, in) · W: (in, out) · b: (out,) broadcast → H: (batch, out)'],
      ['Parameters', 'a dense layer has <code>in·out + out</code> weights and biases'],
      ['Cost', 'about <code>batch·in·out</code> multiply-adds per layer — why GPUs matter']
    ],
    pitfalls: [
      'Shape mismatches: inner dimensions of the matrix product must agree.',
      'Mixing up W (in, out) vs (out, in) conventions — PyTorch\'s Linear stores (out, in) and computes <code>x @ W.T</code>.',
      'Forgetting the activation between layers silently makes the network linear.'
    ],
    uses: [
      'Inference: every prediction a deployed model makes is one forward pass.',
      'Batching many inputs into one matrix multiply for GPU throughput.',
      'The forward pass also caches activations needed later by backprop.'
    ],
    interview: [
      { q: 'Input batch (32, 784) into a dense layer with 128 units — shapes?', a: 'W is (784, 128), b is (128,), output is (32, 128); the layer has 784·128 + 128 = 100,480 parameters.' },
      { q: 'Why process a batch at once instead of one example at a time?', a: 'One large matrix multiply uses hardware far more efficiently than many small ones, and mini-batches give smoother gradient estimates.' }
    ]
  },

  'loss-function': {
    facts: [
      ['MSE', '<code>mean((ŷ − y)²)</code> — regression'],
      ['Binary cross-entropy', '<code>−[y·log p + (1−y)·log(1−p)]</code>'],
      ['Categorical CE', '<code>−log p<sub>true class</sub></code> after softmax'],
      ['Nice pairing', 'softmax + cross-entropy has gradient <code>p − y</code> w.r.t. the logits']
    ],
    pitfalls: [
      'Using MSE with sigmoid outputs for classification gives tiny gradients when very wrong.',
      'Computing <code>log(softmax)</code> naïvely overflows — use fused, numerically stable versions (e.g. <code>CrossEntropyLoss</code> on logits).',
      'A lower loss is not always higher accuracy; watch both, on validation data.'
    ],
    uses: [
      'Cross-entropy trains image classifiers and next-token prediction in LLMs.',
      'MSE / MAE / Huber for regression such as price or demand forecasting.',
      'Custom losses (focal loss, contrastive loss) for class imbalance or embeddings.'
    ],
    interview: [
      { q: 'Why cross-entropy instead of MSE for classification?', a: 'It punishes confident wrong answers heavily (−log p → ∞) and, with softmax, gives the clean gradient <code>p − y</code> that does not vanish when the model is badly wrong.' },
      { q: 'Cross-entropy loss if the true class gets p = 0.5?', a: '<code>−ln 0.5 ≈ 0.693</code>; at p = 0.9 it falls to about 0.105.' }
    ]
  },

  'nn-gradient-descent': {
    facts: [
      ['Update', '<code>w ← w − η · ∂L/∂w</code>'],
      ['Learning rate η', 'too small → slow; too large → overshoot or diverge'],
      ['Variants', 'batch, stochastic (1 example), mini-batch (typ. 32–1024)'],
      ['Landscape', 'neural losses are non-convex, but in practice SGD finds good minima']
    ],
    pitfalls: [
      'A learning rate that is too high makes the loss oscillate or blow up to NaN.',
      'Getting stuck is usually about saddle points and plateaus, not bad local minima, in high dimensions.',
      'Not shuffling the data between epochs biases mini-batch gradients.'
    ],
    uses: [
      'Every deep-learning framework\'s <code>optimizer.step()</code>.',
      'Learning-rate schedules (warm-up, cosine decay) in large-model training.',
      'Fine-tuning pre-trained models with a small η.'
    ],
    interview: [
      { q: 'What happens if the learning rate is too large?', a: 'Steps overshoot the minimum; the loss bounces around or diverges, often ending in NaN.' },
      { q: 'Why use mini-batches?', a: 'They are much cheaper than full-batch gradients, parallelise well on GPUs, and their noise can help escape sharp minima and saddle points.' }
    ]
  },

  'backprop-chain-rule': {
    facts: [
      ['Chain rule', '<code>∂L/∂w = ∂L/∂ŷ · ∂ŷ/∂z · ∂z/∂w</code>'],
      ['Local gradient', 'for <code>z = w·x + b</code>: ∂z/∂w = x, ∂z/∂b = 1, ∂z/∂x = w'],
      ['Cost', 'one backward pass ≈ 2× a forward pass, for <b>all</b> gradients at once'],
      ['Popularised', 'Rumelhart, Hinton & Williams, 1986']
    ],
    pitfalls: [
      'Gradients multiply through layers, so they can vanish (many factors &lt; 1) or explode (&gt; 1).',
      'In PyTorch, forgetting <code>optimizer.zero_grad()</code> accumulates gradients across steps.',
      'Backprop needs the forward activations, so training uses far more memory than inference.'
    ],
    uses: [
      'Automatic differentiation (autograd) in PyTorch, JAX and TensorFlow.',
      'Gradient checking with finite differences to debug custom layers.',
      'Saliency maps: gradients of the output w.r.t. the input pixels.'
    ],
    interview: [
      { q: 'Why is backprop efficient?', a: 'It reuses each layer\'s upstream gradient (reverse-mode autodiff), so all parameter gradients cost about one extra pass instead of one pass per parameter.' },
      { q: 'What is the gradient of the loss w.r.t. a weight in a linear unit?', a: 'The upstream gradient <code>∂L/∂z</code> times that weight\'s input <code>x</code>.' }
    ]
  },

  'training-loop': {
    facts: [
      ['One step', 'forward → loss → backward → <code>optimizer.step()</code> → zero grads'],
      ['Epoch', 'one full pass over the training set, in shuffled mini-batches'],
      ['Steps per epoch', '<code>ceil(N / batch_size)</code>'],
      ['Validation', 'held-out data checked each epoch to detect overfitting']
    ],
    pitfalls: [
      'Training loss falling while validation loss rises = overfitting — use early stopping or regularization.',
      'Forgetting <code>model.eval()</code> / <code>model.train()</code> switches dropout and batch-norm behaviour wrongly.',
      'Evaluating on the test set during tuning leaks information; keep it for the final report.'
    ],
    uses: [
      'Every model training script and framework <code>fit()</code> loop.',
      'Checkpointing the best-validation model.',
      'Early stopping and learning-rate schedules driven by validation metrics.'
    ],
    interview: [
      { q: 'Epoch vs iteration?', a: 'An iteration is one mini-batch update; an epoch is enough iterations to see every training example once.' },
      { q: 'How do you spot overfitting from curves?', a: 'Training loss keeps decreasing while validation loss flattens and then increases — the gap between them widens.' }
    ]
  },

  /* ---------------- Advanced ---------------- */
  'xor-hidden-layers': {
    facts: [
      ['XOR', 'output 1 when exactly one input is 1 — not linearly separable'],
      ['Solution shown', '<code>h₁ = step(x₁+x₂−0.5)</code> (OR), <code>h₂ = step(x₁+x₂−1.5)</code> (AND), <code>y = step(h₁−h₂−0.5)</code>'],
      ['History', 'Minsky &amp; Papert (1969) showed single-layer perceptrons cannot do XOR'],
      ['Universal approximation', 'one hidden layer with enough non-linear units can approximate any continuous function']
    ],
    pitfalls: [
      'Adding layers without non-linear activations does not help — still one line.',
      '"One hidden layer is enough in theory" can need exponentially many units; depth is usually far more efficient.',
      'The step function cannot be trained with gradients — real networks use sigmoid/ReLU to learn such weights.'
    ],
    uses: [
      'Any non-linear decision boundary (spirals, circles, image classes) needs hidden layers.',
      'Hidden units act as learned feature detectors (edges, shapes, concepts).',
      'Teaching example for why the 1980s backprop revival mattered.'
    ],
    interview: [
      { q: 'Why can\'t a single perceptron learn XOR?', a: 'It separates classes with one straight line, and no line puts (0,1) and (1,0) on one side with (0,0) and (1,1) on the other.' },
      { q: 'How many hidden neurons does XOR need?', a: 'Two are enough with a step or sigmoid activation: each draws one boundary line and the output combines them.' }
    ]
  },

  'optimizers': {
    facts: [
      ['SGD', '<code>w ← w − η·g</code>'],
      ['Momentum', '<code>v ← β·v + g ; w ← w − η·v</code> (β often 0.9)'],
      ['Adam', 'm, s = running means of g and g²; bias-corrected; <code>w ← w − η·m̂/(√ŝ + ε)</code>'],
      ['Adam defaults', 'β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸, η ≈ 10⁻³'],
      ['AdamW', 'Adam with decoupled weight decay — standard for Transformers']
    ],
    pitfalls: [
      'Comparing optimizers at one learning rate is unfair — each needs its own tuned η.',
      'Adam converges fast but plain SGD + momentum sometimes generalises better on vision tasks.',
      'Adding L2 to the loss in Adam is not the same as weight decay — use AdamW.'
    ],
    uses: [
      'AdamW for LLMs and Transformers; SGD + momentum for many CNNs (ResNets).',
      'RMSProp in reinforcement learning and RNNs.',
      'Paired with warm-up and cosine learning-rate schedules in large-scale training.'
    ],
    interview: [
      { q: 'Why does momentum help in a ravine?', a: 'Gradients across the ravine alternate in sign and cancel in the velocity, while gradients along it agree and accumulate, so it moves faster along the valley with less zig-zag.' },
      { q: 'What is bias correction in Adam?', a: 'm and s start at 0, so early averages are too small; dividing by <code>1 − βᵗ</code> rescales them to unbiased estimates.' },
      { q: 'How does Adam adapt the step per parameter?', a: 'It divides by √ŝ, the running RMS of that parameter\'s gradient, so steep (large-gradient) directions get small steps and flat directions get relatively large ones.' }
    ]
  },

  'init-normalization': {
    facts: [
      ['Xavier / Glorot', '<code>Var(W) = 2/(fan_in + fan_out)</code> (≈ 1/n) — for tanh / sigmoid'],
      ['He / Kaiming', '<code>Var(W) = 2/fan_in</code> — for ReLU, which zeros half the signal'],
      ['Per-layer gain', 'with ReLU the scale changes by ≈ <code>σ·√(n/2)</code> each layer'],
      ['BatchNorm', '<code>x̂ = (x − μ_B)/√(σ²_B + ε)</code>, then <code>y = γ·x̂ + β</code> (γ, β learned)'],
      ['Inference', 'BatchNorm uses running averages of μ and σ² collected during training']
    ],
    pitfalls: [
      'Initialising all weights to the same value (e.g. 0) makes every unit in a layer identical — symmetry is never broken.',
      'BatchNorm behaves badly with tiny batches; use LayerNorm or GroupNorm instead.',
      'Forgetting <code>model.eval()</code> makes BatchNorm use batch statistics at inference time.'
    ],
    uses: [
      '<code>nn.init.kaiming_normal_</code> for ReLU CNNs; Xavier for tanh layers.',
      'BatchNorm in CNNs (ResNet); LayerNorm in Transformers and RNNs.',
      'Normalization enables higher learning rates and much deeper networks.'
    ],
    interview: [
      { q: 'Why does He init use 2/n instead of 1/n?', a: 'ReLU zeros about half the pre-activations, halving the signal\'s second moment each layer; doubling the weight variance compensates.' },
      { q: 'Why are γ and β needed after normalizing?', a: 'Forcing mean 0 / std 1 could limit what a layer can express; the learned scale and shift let the network recover any distribution, including the original one.' },
      { q: 'BatchNorm vs LayerNorm?', a: 'BatchNorm normalizes each feature across the batch; LayerNorm normalizes across the features of each example, so it does not depend on batch size.' }
    ]
  }
};
