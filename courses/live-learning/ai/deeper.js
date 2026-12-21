/* AI & Machine Learning track — "Go deeper" notes for every lesson (core + advanced).
 * Shape: window.LL_DEEPER = { sceneId: { facts: [[label, value]], pitfalls: [], uses: [], interview: [{ q, a }] } } */
window.LL_DEEPER = {
  'gradient-descent': {
    facts: [
      ['Update rule', '<code>w ← w − η·∇L(w)</code>'],
      ['Key hyperparameter', 'learning rate η (often with a decay or warm-up schedule)'],
      ['Cost per step', 'full batch O(n·d); SGD / mini-batch O(b·d) with batch size b'],
      ['Convergence', 'convex + smooth L and small enough η → global minimum; non-convex → a stationary point']
    ],
    pitfalls: [
      'η too large overshoots or diverges; η too small crawls and stalls on plateaus.',
      'Badly scaled features make the loss surface elongated, so descent zig-zags — standardize inputs.',
      'Stopping on a fixed step count without watching the validation loss.'
    ],
    uses: [
      'Training virtually every neural network (SGD, Adam, RMSProp are all variants).',
      'Fitting logistic regression and other GLMs at scale.',
      'Matrix factorization for recommender systems.'
    ],
    interview: [
      { q: 'Batch vs stochastic vs mini-batch gradient descent?', a: 'Batch uses all data per step (exact but slow), SGD uses one sample (cheap, noisy), mini-batch uses b samples — the practical middle ground that also maps well to GPUs.' },
      { q: 'What does momentum add?', a: 'It keeps an exponentially decaying average of past gradients and steps along it, damping oscillations across steep directions and speeding progress along shallow ones.' },
      { q: 'Why can Adam converge faster than plain SGD?', a: 'Adam scales each parameter\'s step by a running estimate of its gradient\'s second moment, giving per-parameter adaptive learning rates plus momentum.' }
    ]
  },

  'linear-regression': {
    facts: [
      ['Model', '<code>ŷ = Xw + b</code>'],
      ['Loss', 'mean squared error <code>(1/n)·Σ(ŷ − y)²</code>'],
      ['Closed form', 'normal equation <code>w = (XᵀX)⁻¹Xᵀy</code>, O(n·d² + d³)'],
      ['Assumptions', 'linear relationship, independent errors, constant error variance, little multicollinearity']
    ],
    pitfalls: [
      'Outliers pull the line hard because errors are squared.',
      'Highly correlated features make coefficients unstable and hard to interpret — use ridge or drop features.',
      'Extrapolating far beyond the range of the training data.'
    ],
    uses: [
      'Forecasting sales or demand from a handful of drivers.',
      'Estimating effect sizes in economics and A/B analysis.',
      'A fast, interpretable baseline before trying complex models.'
    ],
    interview: [
      { q: 'Why minimize squared error?', a: 'It is differentiable with a closed-form solution, and it is the maximum-likelihood estimate if errors are Gaussian with constant variance.' },
      { q: 'When would you use gradient descent instead of the normal equation?', a: 'When d is large (inverting XᵀX costs O(d³)) or the data does not fit in memory; gradient descent scales to streaming mini-batches.' },
      { q: 'What does R² measure?', a: 'The fraction of the variance in y explained by the model: <code>1 − SS_res / SS_tot</code>.' }
    ]
  },

  'knn': {
    facts: [
      ['Training cost', 'O(1) — it just stores the data (a "lazy" learner)'],
      ['Prediction cost', 'O(n·d) brute force per query; KD-trees / approximate indexes speed this up'],
      ['Key hyperparameters', '<code>k</code>, the distance metric, uniform vs distance weighting'],
      ['Bias–variance', 'small k → low bias, high variance; large k → smoother, more bias']
    ],
    pitfalls: [
      'Unscaled features: a feature measured in thousands dominates the distance — standardize first.',
      'Choosing k: pick it by cross-validation, and prefer odd k for binary votes to avoid ties.',
      'Curse of dimensionality: in high dimensions all points become almost equally far apart.',
      'Memory and latency grow with the training set, since every query scans the data.'
    ],
    uses: [
      'Recommendation by finding similar users or items.',
      'Nearest-neighbour search over embeddings (semantic search, RAG retrieval).',
      'Missing-value imputation (KNNImputer).'
    ],
    interview: [
      { q: 'Why is k-NN called a lazy learner?', a: 'It builds no model at training time; all the work — computing distances and voting — happens at prediction time.' },
      { q: 'How does k affect the decision boundary?', a: 'k = 1 gives a jagged boundary that fits noise; larger k averages over more neighbours and smooths it, eventually underfitting.' }
    ]
  },

  'k-means': {
    facts: [
      ['Objective', 'minimize within-cluster sum of squares <code>Σ‖x − μ_c‖²</code> (inertia)'],
      ['Cost per iteration', 'O(n·k·d)'],
      ['Key hyperparameters', '<code>k</code>, initialization (k-means++), number of restarts <code>n_init</code>'],
      ['Assumptions', 'roughly spherical, similar-sized clusters under Euclidean distance']
    ],
    pitfalls: [
      'Converges to a local minimum that depends on initialization — use k-means++ and several restarts.',
      'k must be chosen up front: use the elbow method, silhouette score, or domain knowledge.',
      'Features must be scaled, and elongated or non-convex clusters get split wrongly.'
    ],
    uses: [
      'Customer segmentation.',
      'Colour quantization and image compression.',
      'Building visual-word vocabularies and coarse indexes for vector search (IVF).'
    ],
    interview: [
      { q: 'Is k-means guaranteed to converge?', a: 'Yes — each assignment and update step never increases inertia and there are finitely many partitions — but only to a local optimum.' },
      { q: 'What does k-means++ do?', a: 'It picks each new initial centre with probability proportional to its squared distance from the nearest centre already chosen, spreading the seeds out and giving better, more stable results.' }
    ]
  },

  'decision-tree': {
    facts: [
      ['Split criteria', 'Gini impurity or entropy (classification); MSE (regression)'],
      ['Training cost', 'about O(d · n log n) for a balanced tree'],
      ['Key hyperparameters', '<code>max_depth</code>, <code>min_samples_leaf</code>, <code>min_samples_split</code>, pruning <code>ccp_alpha</code>'],
      ['Assumptions', 'none about distribution; no feature scaling needed']
    ],
    pitfalls: [
      'Unlimited depth memorizes the training set — cap depth or prune.',
      'High variance: a small change in the data can produce a very different tree.',
      'Greedy splits are only locally optimal, and axis-aligned splits model diagonal boundaries poorly.'
    ],
    uses: [
      'Interpretable rules for credit and risk decisions.',
      'The building block of random forests and gradient-boosted trees.',
      'Quick exploratory analysis of which features matter.'
    ],
    interview: [
      { q: 'Gini vs entropy?', a: 'Both measure node impurity and usually pick similar splits; Gini is slightly cheaper since it avoids logarithms.' },
      { q: 'How do you stop a tree from overfitting?', a: 'Limit depth or leaf size, require a minimum impurity decrease, or grow fully and prune back with cost-complexity pruning.' }
    ]
  },

  'neural-network': {
    facts: [
      ['Layer', '<code>h = σ(W·x + b)</code>'],
      ['Activations', 'ReLU in hidden layers; softmax (classes) or linear (regression) at the output'],
      ['Forward cost', 'one matrix multiply per layer: O(Σ n_in·n_out) per example'],
      ['Universal approximation', 'one wide enough hidden layer can approximate any continuous function on a compact set']
    ],
    pitfalls: [
      'Without a non-linear activation, stacked layers collapse into a single linear map.',
      'Poor weight initialization makes activations explode or vanish — use He / Xavier init.',
      'Too many parameters for the data size overfits; regularize or get more data.'
    ],
    uses: [
      'Image, speech and text models.',
      'Tabular prediction when the data is large.',
      'Function approximators inside reinforcement learning agents.'
    ],
    interview: [
      { q: 'Why do we need non-linear activations?', a: 'A composition of linear layers is still linear, so the network could only learn linear functions no matter its depth.' },
      { q: 'Why is ReLU popular?', a: 'It is cheap and its gradient is 1 for positive inputs, which reduces vanishing gradients compared with sigmoid or tanh.' }
    ]
  },

  'backpropagation': {
    facts: [
      ['Idea', 'the chain rule applied backwards, layer by layer'],
      ['Cost', 'about the same as a forward pass (roughly 2×), regardless of parameter count'],
      ['Memory', 'activations from the forward pass are stored to compute gradients'],
      ['Output gradient', 'softmax + cross-entropy gives <code>∂L/∂z = p − y</code>']
    ],
    pitfalls: [
      'Vanishing gradients through many sigmoid/tanh layers — use ReLU, residual connections, normalization.',
      'Exploding gradients, especially in RNNs — clip the gradient norm.',
      'Forgetting <code>optimizer.zero_grad()</code> in PyTorch, so gradients accumulate across steps.'
    ],
    uses: [
      'Training every deep learning model.',
      'Saliency maps: gradients of the output with respect to the input.',
      'Automatic differentiation frameworks (PyTorch autograd, JAX).'
    ],
    interview: [
      { q: 'Why is reverse-mode autodiff used instead of forward mode?', a: 'There is one scalar loss and millions of parameters; reverse mode gets all those gradients in a single backward pass, while forward mode would need one pass per parameter.' },
      { q: 'What is the vanishing gradient problem?', a: 'Gradients are products of many per-layer derivatives; if those are below 1 (e.g. saturated sigmoids) the product shrinks exponentially and early layers barely learn.' }
    ]
  },

  'convolution': {
    facts: [
      ['Output size', '<code>(n + 2p − k) / s + 1</code> per side'],
      ['Parameters', '<code>k·k·C_in·C_out</code> (+ C_out biases), independent of image size'],
      ['Key hyperparameters', 'kernel size, stride, padding, dilation, number of filters'],
      ['Properties', 'local connectivity, weight sharing, translation equivariance']
    ],
    pitfalls: [
      'Most DL libraries compute cross-correlation (no kernel flip) and still call it convolution.',
      'Forgetting padding shrinks feature maps every layer.',
      'Each output only sees its receptive field — stack layers or dilate to see wider context.'
    ],
    uses: [
      'Edge, blur and sharpen filters in image processing.',
      'Feature extraction in CNNs for vision and audio spectrograms.',
      '1-D convolutions over time series and text.'
    ],
    interview: [
      { q: 'Why use convolutions instead of a fully-connected layer on images?', a: 'Weight sharing and local connectivity cut parameters by orders of magnitude and build in translation equivariance.' },
      { q: 'What is a 1×1 convolution for?', a: 'It mixes channels at each pixel — a cheap way to change channel count or add non-linearity (used in Inception and ResNet bottlenecks).' }
    ]
  },

  'cnn-pipeline': {
    facts: [
      ['Pipeline', 'conv → ReLU → pool, repeated, then flatten / global pool → dense → softmax'],
      ['Loss', 'cross-entropy for classification'],
      ['Max-pool 2×2', 'halves height and width, has no parameters'],
      ['Receptive field', 'grows with depth, so later layers detect larger, more abstract patterns']
    ],
    pitfalls: [
      'Training from scratch on a small dataset — fine-tune a pretrained backbone instead.',
      'Train/test preprocessing mismatch (normalization, resizing).',
      'Augmentations that change the label (e.g. flipping digits or text).'
    ],
    uses: [
      'Image classification and medical-image screening.',
      'Backbones for object detection and segmentation.',
      'Visual inspection in manufacturing.'
    ],
    interview: [
      { q: 'What does pooling buy you?', a: 'Smaller feature maps (less compute), a larger receptive field, and some invariance to small shifts.' },
      { q: 'Why do ResNets use skip connections?', a: 'The identity path lets gradients flow directly to early layers, so very deep networks train without degrading.' }
    ]
  },

  'word-embeddings': {
    facts: [
      ['Representation', 'a dense vector per word, typically 100–300 dims for word2vec / GloVe'],
      ['Similarity', 'cosine similarity <code>a·b / (‖a‖‖b‖)</code>'],
      ['word2vec training', 'skip-gram or CBOW with negative sampling'],
      ['Hypothesis', 'distributional: words in similar contexts have similar meanings']
    ],
    pitfalls: [
      'Static embeddings give one vector per word, so "bank" (river vs money) is conflated.',
      'Out-of-vocabulary words get no vector — subword models (fastText, BPE) help.',
      'Embeddings absorb social biases present in the training text.'
    ],
    uses: [
      'Semantic search and retrieval.',
      'Input features for text classifiers.',
      'Recommendations via item2vec-style embeddings.'
    ],
    interview: [
      { q: 'Why does king − man + woman ≈ queen work?', a: 'Consistent relationships show up as roughly constant offset directions in the vector space, so vector arithmetic can follow them.' },
      { q: 'Static vs contextual embeddings?', a: 'Static (word2vec, GloVe) assign one vector per word type; contextual models (BERT, GPT) compute a different vector for each occurrence from its surrounding text.' }
    ]
  },

  'rnn': {
    facts: [
      ['Recurrence', '<code>h_t = tanh(W_x·x_t + W_h·h_{t−1} + b)</code>'],
      ['Weights', 'the same weights are shared across all time steps'],
      ['Training', 'backpropagation through time (BPTT), often truncated'],
      ['Cost', 'O(T) sequential steps — cannot parallelize across time']
    ],
    pitfalls: [
      'Vanishing / exploding gradients make long-range dependencies hard to learn.',
      'Sequential computation is slow on GPUs compared with Transformers.',
      'Forgetting to reset or detach the hidden state between independent sequences.'
    ],
    uses: [
      'Character-level language models and text generation.',
      'Time-series forecasting and sensor streams.',
      'Speech recognition (historically).'
    ],
    interview: [
      { q: 'What is BPTT?', a: 'Unrolling the RNN across time steps and running ordinary backpropagation through the unrolled graph, summing gradients for the shared weights.' },
      { q: 'How do you handle exploding gradients?', a: 'Clip the gradient norm to a maximum value before the optimizer step.' }
    ]
  },

  'lstm': {
    facts: [
      ['Gates', 'forget <code>f</code>, input <code>i</code>, output <code>o</code> — sigmoids in [0, 1]'],
      ['Cell update', '<code>c_t = f ⊙ c_{t−1} + i ⊙ g</code>, <code>h_t = o ⊙ tanh(c_t)</code>'],
      ['Parameters', 'about 4× a vanilla RNN of the same hidden size'],
      ['Why it works', 'the additive cell path lets gradients flow across many steps']
    ],
    pitfalls: [
      'Still sequential, so slower than Transformers on long sequences.',
      'Forget-gate bias initialized near 0 can make it forget early; initializing it to 1 helps.',
      'Overfitting on small data — use dropout between layers.'
    ],
    uses: [
      'Time-series forecasting.',
      'Speech recognition and handwriting recognition.',
      'On-device sequence models where a small recurrent state is cheaper than attention.'
    ],
    interview: [
      { q: 'How does an LSTM reduce vanishing gradients?', a: 'The cell state is updated additively and scaled only by the forget gate, so when f ≈ 1 the gradient passes through almost unchanged.' },
      { q: 'LSTM vs GRU?', a: 'A GRU merges the forget and input gates into an update gate and has no separate cell state — fewer parameters and often similar accuracy.' }
    ]
  },

  'attention': {
    facts: [
      ['Formula', '<code>softmax(QKᵀ / √d_k)·V</code>'],
      ['Cost', 'O(n²·d) time and O(n²) memory in sequence length n'],
      ['Scaling', 'dividing by √d_k keeps logits from growing with dimension and saturating the softmax'],
      ['Multi-head', 'h parallel heads attend in different subspaces, then are concatenated']
    ],
    pitfalls: [
      'Quadratic cost limits context length — use FlashAttention, sparse or windowed attention.',
      'Forgetting the causal mask in decoders lets tokens peek at the future.',
      'Attention is permutation-invariant, so position must be added (sinusoidal, learned, RoPE).'
    ],
    uses: [
      'Transformers for language (GPT, BERT).',
      'Vision Transformers for images.',
      'Cross-attention in translation and text-to-image models.'
    ],
    interview: [
      { q: 'Why divide by √d_k?', a: 'With unit-variance entries the dot product has variance d_k; scaling keeps logits around unit size so the softmax is not saturated and gradients stay useful.' },
      { q: 'Self-attention vs cross-attention?', a: 'In self-attention Q, K and V come from the same sequence; in cross-attention Q comes from one sequence and K, V from another (e.g. decoder attending to encoder).' }
    ]
  },

  'gan': {
    facts: [
      ['Game', '<code>min_G max_D  E[log D(x)] + E[log(1 − D(G(z)))]</code>'],
      ['Generator loss', 'non-saturating form: maximize <code>log D(G(z))</code>'],
      ['Optimum', 'D = ½ everywhere when the generator matches the data distribution'],
      ['Key hyperparameters', 'learning rates of G and D, latent size, architecture (e.g. DCGAN)']
    ],
    pitfalls: [
      'Mode collapse: the generator produces only a few kinds of output.',
      'Unstable training when the discriminator gets too strong, starving G of gradient.',
      'No direct likelihood; quality is measured with metrics like FID.'
    ],
    uses: [
      'Image synthesis and super-resolution.',
      'Image-to-image translation (pix2pix, CycleGAN).',
      'Data augmentation and synthetic data.'
    ],
    interview: [
      { q: 'What is mode collapse?', a: 'The generator finds a few outputs that fool the discriminator and maps many different latent codes to them, losing diversity.' },
      { q: 'Why use the non-saturating generator loss?', a: 'Early on D easily rejects fakes, so <code>log(1 − D(G(z)))</code> has tiny gradients; maximizing <code>log D(G(z))</code> gives strong gradients instead.' }
    ]
  },

  'a-star': {
    facts: [
      ['Priority', '<code>f(n) = g(n) + h(n)</code>'],
      ['Optimality', 'admissible h (never overestimates) → optimal path (tree search); consistent h for graph search with a closed set'],
      ['Grid heuristics', 'Manhattan (4-way moves), octile / Euclidean (8-way)'],
      ['Complexity', 'worst case exponential in path length; very fast with a good heuristic']
    ],
    pitfalls: [
      'An inadmissible heuristic can return a suboptimal path.',
      'Ties on f broken badly expand far more nodes than needed.',
      'Memory: the open set can grow very large on big maps.'
    ],
    uses: [
      'Pathfinding for game characters and robots.',
      'Route planning in navigation systems.',
      'Puzzle solving (8-puzzle, Rubik-style search).'
    ],
    interview: [
      { q: 'What happens if h = 0?', a: 'A* becomes Dijkstra\'s algorithm: still optimal, but it explores uniformly in every direction.' },
      { q: 'Admissible vs consistent heuristic?', a: 'Admissible never overestimates the true cost to the goal; consistent also satisfies <code>h(n) ≤ c(n, n′) + h(n′)</code>, which implies admissibility and means nodes never need reopening.' }
    ]
  },

  'q-learning': {
    facts: [
      ['Update', '<code>Q(s,a) ← Q(s,a) + α·[r + γ·max_a′ Q(s′,a′) − Q(s,a)]</code>'],
      ['Type', 'model-free, off-policy temporal-difference learning'],
      ['Key hyperparameters', 'learning rate α, discount γ, exploration ε (often decayed)'],
      ['Convergence', 'to Q* in tabular settings if every state–action is visited infinitely often and α decays suitably']
    ],
    pitfalls: [
      'Too little exploration locks in a poor policy.',
      'Tabular Q-tables do not scale to large or continuous state spaces — use function approximation (DQN).',
      'The max operator overestimates values — Double Q-learning corrects it.'
    ],
    uses: [
      'Game-playing agents (DQN on Atari).',
      'Simple robot navigation and control.',
      'Resource allocation and scheduling simulations.'
    ],
    interview: [
      { q: 'Why is Q-learning off-policy?', a: 'Its target uses the greedy max over next actions regardless of the action the exploring behaviour policy actually takes next.' },
      { q: 'Q-learning vs SARSA?', a: 'SARSA is on-policy: it updates toward Q of the action actually taken next, so it learns the value of the exploring policy and tends to be more cautious.' }
    ]
  },

  'gradient-boosting': {
    facts: [
      ['Model', '<code>F_M(x) = F₀ + η·Σ h_m(x)</code>, each h_m a small tree'],
      ['Residual fit', 'each tree fits the negative gradient of the loss; for MSE that is exactly the residual <code>y − F</code>'],
      ['Key hyperparameters', 'n_estimators, learning_rate η, max_depth (3–8 typical), subsample, min_samples_leaf'],
      ['Cost', 'training is sequential over trees; prediction O(M · depth)']
    ],
    pitfalls: [
      'Too many trees with a high learning rate overfits — use early stopping on a validation set.',
      'Learning rate and n_estimators trade off: halve η and you need roughly twice as many trees.',
      'Trees cannot extrapolate beyond the range of target values seen in training.'
    ],
    uses: [
      'Tabular ML competitions and production models (XGBoost, LightGBM, CatBoost).',
      'Click-through-rate prediction and search ranking (LambdaMART).',
      'Credit scoring and fraud detection.'
    ],
    interview: [
      { q: 'Boosting vs bagging (random forest)?', a: 'Bagging trains deep trees independently on bootstrap samples and averages them to cut variance; boosting trains shallow trees sequentially, each correcting the current errors, which mainly cuts bias.' },
      { q: 'Why is it called gradient boosting?', a: 'Each new tree fits the negative gradient of the loss with respect to the current predictions — functional gradient descent. For squared error that gradient is the residual.' },
      { q: 'What does the learning rate (shrinkage) do?', a: 'It scales each tree\'s contribution, so many small steps are taken instead of a few large ones; this usually generalizes better at the cost of more trees.' }
    ]
  },

  'regularization': {
    facts: [
      ['L2 (ridge)', 'loss = MSE + λ‖w‖²; shrinks all weights toward 0'],
      ['L1 (lasso)', 'loss = MSE + λ‖w‖₁; drives some weights exactly to 0 (feature selection)'],
      ['Dropout', 'zero each unit with probability p in training; PyTorch scales survivors by 1/(1−p)'],
      ['Key hyperparameters', 'λ (or <code>weight_decay</code>), dropout rate p (0.1–0.5 typical)']
    ],
    pitfalls: [
      'Penalizing unscaled features unevenly — standardize before L1/L2.',
      'Forgetting <code>model.eval()</code> at inference leaves dropout on and makes predictions random.',
      'Tuning λ on the test set: choose it by cross-validation.',
      'With Adam, L2 in the loss is not the same as decoupled weight decay — use AdamW for the latter.'
    ],
    uses: [
      'Ridge / lasso regression on many correlated features.',
      'Weight decay when training almost every deep network.',
      'Dropout in fully-connected layers and Transformers.'
    ],
    interview: [
      { q: 'Why does L1 produce sparse weights but L2 does not?', a: 'The L1 penalty has a constant-magnitude gradient (a corner at 0), so small weights are pushed all the way to zero; the L2 gradient shrinks as the weight shrinks, so weights get small but rarely exactly zero.' },
      { q: 'Why scale activations during dropout?', a: 'To keep the expected activation the same in training and inference: inverted dropout multiplies kept units by 1/(1−p) during training; the original paper instead multiplied weights by (1−p) at test time.' },
      { q: 'How does regularization relate to bias and variance?', a: 'It constrains the model, adding a little bias in exchange for a larger drop in variance, which lowers test error when the model would otherwise overfit.' }
    ]
  },

  'diffusion': {
    facts: [
      ['Forward process', '<code>x_t = √ᾱ_t·x₀ + √(1−ᾱ_t)·ε</code>, ε ~ N(0, I), ᾱ_t = ∏(1 − β_s)'],
      ['Training loss', 'simple DDPM loss <code>‖ε − ε_θ(x_t, t)‖²</code> at a random t'],
      ['Key hyperparameters', 'T (e.g. 1000), β schedule (linear, cosine), sampler steps, guidance scale'],
      ['Sampling cost', 'one network call per step — DDIM and other samplers cut 1000 steps to 20–50']
    ],
    pitfalls: [
      'Slow generation: many sequential denoising steps.',
      'A schedule that destroys signal too fast or too slow hurts quality (cosine often beats linear for small images).',
      'Too high classifier-free guidance gives oversaturated, low-diversity images.'
    ],
    uses: [
      'Text-to-image models (Stable Diffusion, Imagen, DALL·E 2/3).',
      'Image inpainting, super-resolution and editing.',
      'Audio, video and molecule / protein structure generation.'
    ],
    interview: [
      { q: 'Why predict the noise ε instead of x₀ directly?', a: 'It is an equivalent reparameterization (x₀ can be recovered from x_t and ε), and Ho et al. found the ε-prediction loss trains more stably and gives better samples.' },
      { q: 'Diffusion vs GANs?', a: 'Diffusion trains with a simple, stable regression loss and covers the data distribution well (less mode collapse), but sampling needs many network evaluations, whereas a GAN generates in one pass.' },
      { q: 'What is latent diffusion?', a: 'Running the diffusion process in the compressed latent space of an autoencoder instead of pixel space, which makes high-resolution generation much cheaper (Stable Diffusion).' }
    ]
  }
};
