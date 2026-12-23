/* AI & Machine Learning track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'How models learn',
      rows: [
        ['Loss', 'One number for how wrong the model is, e.g. MSE <code>mean((y − ŷ)²)</code> or log loss'],
        ['Gradient descent', '<code>w ← w − lr · ∂loss/∂w</code>: step downhill; too large a learning rate overshoots, too small crawls'],
        ['Linear regression', '<code>y = w·x + b</code>, fitted by minimising squared error'],
        ['Train / validation / test', 'Fit on train, tune on validation, report once on test'],
        ['Overfitting', 'Great on train, poor on new data; fix with more data, a simpler model or regularisation'],
        ['Underfitting', 'Poor even on train: the model is too simple or trained too briefly']
      ]
    },
    {
      h: 'Classic supervised models',
      rows: [
        ['k-NN', 'Vote of the k nearest labelled points; scale the features first'],
        ['Decision tree', 'Chain of yes/no splits chosen to make the groups purer (Gini or entropy)'],
        ['Logistic regression', '<code>p = σ(w·x + b)</code>, trained with log loss; a strong, explainable baseline'],
        ['Naive Bayes', 'Bayes’ rule with features assumed independent; fast for text, add-one smoothing for unseen words'],
        ['SVM', 'The separating line with the widest margin; only support vectors set it; kernels bend it'],
        ['Gradient boosting', 'Many small trees, each fitted to the residuals, added with a learning rate']
      ]
    },
    {
      h: 'Unsupervised learning',
      rows: [
        ['k-means', 'Assign points to the nearest centroid, move each centroid to its group’s mean, repeat'],
        ['Choosing k', 'Elbow of the inertia curve or the silhouette score; also ask what is useful'],
        ['PCA', 'Rotate onto the directions of largest variance and keep the first few components'],
        ['Explained variance', 'Share of total variance each component keeps; pick enough to reach e.g. 90–95%']
      ]
    },
    {
      h: 'Neural networks',
      rows: [
        ['Neuron', 'Weighted sum plus bias, then an activation such as ReLU <code>max(0, z)</code> or sigmoid'],
        ['Forward pass', 'Layer by layer from inputs to output'],
        ['Backpropagation', 'Chain rule from the loss back to every weight, then a gradient step'],
        ['L2 / weight decay', 'Adds <code>λ‖w‖²</code> to the loss so weights stay small'],
        ['Dropout', 'Zero units at random in training (scale survivors by <code>1/(1−p)</code>); all on at inference'],
        ['Early stopping', 'Stop when validation loss stops improving']
      ]
    },
    {
      h: 'Vision & sequences',
      rows: [
        ['Convolution', 'Slide a small filter, multiply and sum: a map of where a pattern appears'],
        ['CNN', 'Conv → ReLU → pool, repeated, then dense layers and softmax'],
        ['Word embedding', 'A dense vector per word; similar meanings sit close (cosine similarity)'],
        ['RNN', 'Reads one step at a time and carries a hidden state; struggles with long gaps'],
        ['LSTM', 'Cell state plus forget, input and output gates keep information over long sequences'],
        ['Attention', '<code>softmax(QKᵀ / √d) · V</code>: each token takes a weighted mix of the others']
      ]
    },
    {
      h: 'Generative, search & reinforcement',
      rows: [
        ['GAN', 'A generator forges, a discriminator judges; they train against each other'],
        ['Diffusion', 'Add noise step by step, train a network to predict the noise, then denoise from pure noise'],
        ['A*', 'Expand the node with the lowest <code>f = g + h</code>; optimal if h never overestimates'],
        ['Q-learning', '<code>Q ← Q + α(r + γ·max Q′ − Q)</code>; balance exploring and exploiting (ε-greedy)']
      ]
    },
    {
      h: 'Evaluation & real-world practice',
      rows: [
        ['Precision / recall', 'Precision: of those flagged, how many were right. Recall: of the real cases, how many were found'],
        ['Threshold', 'Turns a probability into an action; set it from costs and gains, not 0.5 by habit'],
        ['AUC', 'Chance a random positive scores above a random negative; threshold-free ranking quality'],
        ['Baseline', 'Always compare with something simple: most popular, majority class or logistic regression'],
        ['Leakage', 'A feature known only after the outcome, or test data seen in training; suspect near-perfect scores'],
        ['Time split', 'Train on the past, test on a later period, as the model will be used'],
        ['Cold start', 'No history for a new user or item; fall back to popular or content-based suggestions'],
        ['Choosing a model', 'Hard gates first (latency, explainability, budget), then value minus running cost']
      ]
    }
  ],
  project: {
    title: 'Build a churn predictor and decide who gets an offer',
    intro: 'Put the whole track together: train a logistic regression with gradient descent, test it honestly on a later month, compare it with a baseline, and choose the threshold that earns the most. The starter code uses only the Python standard library and makes its own synthetic customer data, so it runs anywhere.',
    steps: [
      '<b>Look at the data.</b> Run the starter. It creates 600 customers over 6 months with <code>tenure</code>, <code>logins</code>, <code>tickets</code> and a <code>churned</code> label. Print a few rows and the churn rate.',
      '<b>Split by time.</b> Train on months 1–4 and test on months 5–6. Do not split at random: the model will be used on future customers.',
      '<b>Check for leakage.</b> One column, <code>cancel_page_visits</code>, is only recorded in the customer’s last week. Explain why it must not be a feature, and leave it out.',
      '<b>Scale features.</b> Standardise each feature with the mean and standard deviation of the <b>training</b> rows only.',
      '<b>Train.</b> Fill in <code>train()</code>: logistic regression with gradient descent on log loss. Print the loss every 100 steps and check that it falls.',
      '<b>Baseline.</b> Compare with a one-rule baseline such as “churn if logins &lt; 5”. Your model should beat it on the test months.',
      '<b>Evaluate.</b> Compute precision, recall and accuracy at thresholds 0.3, 0.5 and 0.7.',
      '<b>Choose a threshold.</b> An offer costs $10, a kept customer is worth $120 and the offer works 50% of the time. Compute profit for every threshold from 0.05 to 0.95 and pick the best.',
      '<b>Write it up.</b> In five lines: the model, the honest test score, the baseline score, the chosen threshold and the expected profit per 100 customers.'
    ],
    starter: [
      'import math, random',
      '',
      'def make_data(n=600, seed=7):',
      '    rnd = random.Random(seed)',
      '    rows = []',
      '    for i in range(n):',
      '        tenure = rnd.randint(1, 36)          # months as a customer',
      '        logins = rnd.randint(0, 30)          # logins last month',
      '        tickets = rnd.randint(0, 5)          # support tickets',
      '        z = 1.5 - 0.08 * tenure - 0.15 * logins + 0.5 * tickets',
      '        churned = int(rnd.random() < 1 / (1 + math.exp(-z)))',
      '        rows.append(dict(month=1 + i % 6, tenure=tenure, logins=logins,',
      '                         tickets=tickets, churned=churned,',
      '                         cancel_page_visits=churned * rnd.randint(1, 4)))',
      '    return rows',
      '',
      'FEATURES = ["tenure", "logins", "tickets"]   # TODO: why not cancel_page_visits?',
      'rows = make_data()',
      'train_rows = [r for r in rows if r["month"] <= 4]',
      'test_rows = [r for r in rows if r["month"] > 4]',
      '',
      'def scaler(rows):',
      '    # TODO: return mean and std of each feature, from these rows only',
      '    return {f: (0.0, 1.0) for f in FEATURES}',
      '',
      'def sigmoid(z):',
      '    return 1 / (1 + math.exp(-z))',
      '',
      'def train(rows, stats, lr=0.1, steps=1000):',
      '    w, b = [0.0] * len(FEATURES), 0.0',
      '    # TODO: gradient descent on log loss; print the loss every 100 steps',
      '    return w, b',
      '',
      'def predict(r, w, b, stats):',
      '    x = [(r[f] - stats[f][0]) / stats[f][1] for f in FEATURES]',
      '    return sigmoid(sum(wi * xi for wi, xi in zip(w, x)) + b)',
      '',
      'def profit(probs, labels, t, cost=10, gain=60):',
      '    # TODO: gain per leaver caught minus cost per customer contacted',
      '    return 0',
      '',
      'stats = scaler(train_rows)',
      'w, b = train(train_rows, stats)',
      'probs = [predict(r, w, b, stats) for r in test_rows]',
      'labels = [r["churned"] for r in test_rows]',
      'print("test churn rate:", sum(labels) / len(labels))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Gradient boosting:</b> train boosted stumps on the same features and compare test AUC and profit with your logistic regression.',
      '<b>Calibration:</b> group test customers into 10 bins by predicted probability and compare the average prediction with the real churn rate in each bin.',
      '<b>Explain a prediction:</b> for one customer, show each feature’s contribution <code>wᵢ · xᵢ</code> to the score, as a reviewer would need.',
      '<b>Drift check:</b> make month 6 different (e.g. logins drop for everyone) and see how test scores and the best threshold move.'
    ]
  }
};
