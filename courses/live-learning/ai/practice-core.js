/* AI & Machine Learning track — quiz + Try-it for every Foundations lesson (scenes-a..d.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "gradient-descent": {
    "quiz": [
      {
        "q": "For <code>loss(w) = (w − 3)²</code> at w = −1, what is <code>grad(w)</code>?",
        "o": [
          "−8",
          "8",
          "16",
          "−4"
        ],
        "a": 0,
        "why": "grad(w) = 2·(w − 3) = 2·(−4) = −8. A negative slope means the loss goes down as w increases, so downhill is to the right."
      },
      {
        "q": "With lr = 0.25, where is w after one step from −1?",
        "o": [
          "−3",
          "0",
          "1",
          "2"
        ],
        "a": 2,
        "why": "w − lr·grad = −1 − 0.25·(−8) = −1 + 2 = 1."
      },
      {
        "q": "The learning rate stays at 0.25, yet the steps get smaller near w = 3. Why?",
        "o": [
          "The code lowers lr after each step",
          "The step is lr × gradient, and the gradient shrinks as the curve flattens",
          "Python rounds small numbers",
          "The loss function changes during training"
        ],
        "a": 1,
        "why": "Near the minimum the slope is close to 0, so lr × slope is small too. That is why descent slows down as it converges."
      },
      {
        "q": "What happens with lr = 1.0 on this loss?",
        "o": [
          "It reaches w = 3 in one step",
          "It bounces between −1 and 7 forever",
          "It slowly converges to 3",
          "It stops at w = 0"
        ],
        "a": 1,
        "why": "w − 1.0·2(w − 3) = 6 − w, so −1 → 7 → −1 … The loss stays at 16. Too large a step overshoots the valley."
      }
    ],
    "tryit": {
      "task": "Write <code>descend(lr, steps)</code> for the lesson’s loss, starting from w = −1, and print the path for lr = 0.25, 0.5, 1.0 and 1.1. Describe what each learning rate does.",
      "hint": "Each step is <code>w = w - lr * grad(w)</code>. Keep every w in a list so you can see the path.",
      "solution": "def grad(w):\n    return 2 * (w - 3)\n\ndef descend(lr, steps=5, w=-1.0):\n    path = [w]\n    for _ in range(steps):\n        w = w - lr * grad(w)\n        path.append(round(w, 3))\n    return path\n\nfor lr in (0.25, 0.5, 1.0, 1.1):\n    print(lr, descend(lr))\n# 0.25 creeps in, 0.5 lands on 3 in one step,\n# 1.0 bounces -1 <-> 7, 1.1 runs away",
      "lang": "python"
    }
  },
  "linear-regression": {
    "quiz": [
      {
        "q": "In the code, what is a <b>residual</b>?",
        "o": [
          "<code>pred − y</code>, the vertical gap between the line and a point",
          "The horizontal gap between two points",
          "The slope w",
          "The learning rate"
        ],
        "a": 0,
        "why": "Residuals are the dashed vertical lines in the animation. MSE is the mean of their squares."
      },
      {
        "q": "Why is the MSE 23.83 at the start (w = 0, b = 0)?",
        "o": [
          "It is a random starting value",
          "It is the variance of x",
          "The line predicts 0 everywhere, so the MSE is the mean of y², 143 / 6",
          "It is the sum of the y values"
        ],
        "a": 2,
        "why": "With pred = 0 every residual is −y. (9 + 4 + 16 + 25 + 25 + 64) / 6 = 143 / 6 ≈ 23.83."
      },
      {
        "q": "Which expression updates <b>b</b>?",
        "o": [
          "<code>2 · mean(err · x)</code>",
          "<code>2 · mean(err)</code>",
          "<code>mean(y)</code>",
          "<code>err²</code>"
        ],
        "a": 1,
        "why": "The derivative of MSE with respect to b is 2·mean(err), because b shifts every prediction by the same amount."
      },
      {
        "q": "The best line is y = 1.00·x + 1.00 with MSE 0.67. Why not 0?",
        "o": [
          "Gradient descent stopped too early",
          "The learning rate was too high",
          "There is a bug in the update",
          "The points do not lie on one straight line; the rest is noise a line cannot remove"
        ],
        "a": 3,
        "why": "After 2000 updates the line is the true least-squares optimum. The leftover error comes from the data, not from training."
      }
    ],
    "tryit": {
      "task": "Skip gradient descent: compute the best w and b for the lesson’s six points with the closed-form formula for one feature, print the MSE, and check the answer with <code>np.polyfit</code>.",
      "hint": "<code>w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²</code> and <code>b = ȳ − w·x̄</code>.",
      "solution": "import numpy as np\n\nx = np.array([1, 2, 3, 4, 5, 6])\ny = np.array([3, 2, 4, 5, 5, 8])\n\n# closed form for one feature\nw = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()\nb = y.mean() - w * x.mean()\nmse = ((w * x + b - y) ** 2).mean()\nprint(w, b, round(mse, 2))        # 1.0 1.0 0.67\n\nprint(np.polyfit(x, y, 1))        # [1. 1.]",
      "lang": "python"
    }
  },
  "knn": {
    "quiz": [
      {
        "q": "What does k-NN do at training time?",
        "o": [
          "Fits weights with gradient descent",
          "Just stores the labelled points",
          "Builds a decision tree",
          "Groups the points into clusters"
        ],
        "a": 1,
        "why": "k-NN is a “lazy” learner: all the work (distances, sorting, voting) happens when a new point is classified."
      },
      {
        "q": "For the query (5, 4) with k = 3, the votes are blue 2, amber 1. What is predicted?",
        "o": [
          "amber",
          "A tie",
          "blue",
          "Nothing, k is too small"
        ],
        "a": 2,
        "why": "The majority label of the k nearest neighbours wins, so the point is classified blue."
      },
      {
        "q": "Why is an <b>odd</b> k common when there are two classes?",
        "o": [
          "It avoids tied votes",
          "It makes the code faster",
          "<code>math.dist</code> needs an odd number",
          "It makes distances smaller"
        ],
        "a": 0,
        "why": "With two classes and an odd k, one class always has more votes."
      },
      {
        "q": "Features are age in years (20–60) and income in yen (2,000,000–9,000,000). What goes wrong without scaling?",
        "o": [
          "Age dominates the distance",
          "Income dominates the distance, so age barely matters",
          "Nothing; k-NN ignores units",
          "k must be made larger"
        ],
        "a": 1,
        "why": "Distances add raw differences. Income differences are millions, age differences are tens. Standardise features first."
      }
    ],
    "tryit": {
      "task": "Write <code>knn(points, query, k, weighted)</code> using the lesson’s twelve points. Check that k = 1, 3 and 5 all give blue for (5, 4). Then add a <b>distance-weighted</b> vote (each neighbour votes 1 / distance) and see how it changes the answer for (5, 4.5) with k = 5.",
      "hint": "Sort <code>(distance, label)</code> pairs and keep the first k. For the weighted vote, add <code>1 / d</code> to the label’s total instead of 1.",
      "solution": "from collections import Counter\nimport math\n\nblue = [(1.5, 5.5), (2.5, 6.5), (3, 4.5), (4.2, 5.2), (2, 3.5), (1, 6.8)]\namber = [(7, 2.2), (7.5, 1.4), (8.4, 3), (6.5, 4.8), (8.6, 1.2), (7.6, 5.6)]\npoints = [(p, \"blue\") for p in blue] + [(p, \"amber\") for p in amber]\n\ndef knn(points, query, k=3, weighted=False):\n    near = sorted((math.dist(p, query), l) for p, l in points)[:k]\n    votes = Counter()\n    for d, l in near:\n        votes[l] += 1 / (d + 1e-9) if weighted else 1\n    return votes.most_common(1)[0][0]\n\nfor k in (1, 3, 5):\n    print(k, knn(points, (5, 4), k))           # blue each time\nprint(knn(points, (5, 4.5), 5),                 # amber: 3 far ambers outvote\n      knn(points, (5, 4.5), 5, weighted=True))  # blue: 2 close blues win",
      "lang": "python"
    }
  },
  "k-means": {
    "quiz": [
      {
        "q": "Which two steps does k-means repeat?",
        "o": [
          "Sort and vote",
          "Assign each point to its nearest centroid, then move each centroid to the mean of its points",
          "Split and merge clusters",
          "A forward pass and a backward pass"
        ],
        "a": 1,
        "why": "Assignment uses <code>d.argmin(axis=1)</code>; the update uses the mean of each group."
      },
      {
        "q": "When does the loop in the lesson stop?",
        "o": [
          "After exactly 10 iterations every time",
          "When the loss reaches 0",
          "When two centroids meet",
          "When the new centroids equal the old ones (no point changes cluster), or after max_iter"
        ],
        "a": 3,
        "why": "<code>np.allclose(new_C, C)</code> means nothing moved, so further iterations would change nothing."
      },
      {
        "q": "Different starting centroids can give a worse result. What is the usual fix?",
        "o": [
          "k-means++ starting points and several restarts, keeping the run with the lowest inertia",
          "Always use a larger k",
          "Skip the mean step",
          "Give the points labels first"
        ],
        "a": 0,
        "why": "k-means only finds a local optimum. Smart starts plus restarts make a good answer very likely."
      },
      {
        "q": "Which data does k-means handle badly?",
        "o": [
          "Round blobs of similar size",
          "Long thin or ring-shaped clusters",
          "Exactly three clusters",
          "Points in two dimensions"
        ],
        "a": 1,
        "why": "It assigns by distance to a centre, so it assumes compact, roughly round groups. Rings and long shapes need other methods, such as DBSCAN."
      }
    ],
    "tryit": {
      "task": "Run k-means on the lesson’s 17 points twice: once from the lesson’s starting centroids and once from the bad start <code>[[1, 7], [1.5, 6], [6, 2]]</code>. Print the number of iterations, the final centroids and the <b>inertia</b> (the sum of squared distances to the assigned centroid). Which run is better?",
      "hint": "Inertia is <code>((X - C[labels]) ** 2).sum()</code>. Lower is better for the same k.",
      "solution": "import numpy as np\n\nX = np.array([[1.5, 6], [2.2, 7], [1, 7.4], [2.6, 6.2], [1.8, 5.2], [3, 7.3],\n              [6.5, 6.8], [7.4, 7.5], [7.8, 6.4], [6.8, 5.8], [8.4, 7.2],\n              [4.6, 2], [5.4, 1.2], [6, 2.4], [4.8, 0.9], [5.8, 3.2], [4.2, 3]])\n\ndef kmeans(X, C, max_iter=10):\n    for it in range(max_iter):\n        labels = np.linalg.norm(X[:, None] - C, axis=2).argmin(axis=1)\n        new_C = np.array([X[labels == j].mean(axis=0) for j in range(len(C))])\n        if np.allclose(new_C, C):\n            break\n        C = new_C\n    inertia = ((X - C[labels]) ** 2).sum()\n    return labels, C, inertia, it + 1\n\nfor start in ([[1, 4], [4.4, 6.6], [7.6, 2]], [[1, 7], [1.5, 6], [6, 2]]):\n    labels, C, inertia, iters = kmeans(X, np.array(start, float))\n    print(iters, np.round(C, 2).tolist(), round(inertia, 1))",
      "lang": "python"
    }
  },
  "decision-tree": {
    "quiz": [
      {
        "q": "Using the lesson’s tree, what is predicted for Sunny, Normal humidity, Strong wind?",
        "o": [
          "No",
          "Yes",
          "It depends on the wind",
          "Overcast"
        ],
        "a": 1,
        "why": "Outlook = Sunny → ask Humidity → Normal → leaf “Yes”. Wind is never asked on this path."
      },
      {
        "q": "How many questions does the tree ask for an <b>Overcast</b> day?",
        "o": [
          "0",
          "1",
          "2",
          "3"
        ],
        "a": 1,
        "why": "Only Outlook. The Overcast branch goes straight to the leaf “Yes”."
      },
      {
        "q": "During training, how is the question at each node chosen?",
        "o": [
          "At random",
          "Alphabetically",
          "The split that best separates the labels, for example the lowest Gini impurity or the highest information gain",
          "The feature with the most different values"
        ],
        "a": 2,
        "why": "The learner tries candidate splits and keeps the one that makes the child groups purest."
      },
      {
        "q": "A tree grown until every leaf is pure usually…",
        "o": [
          "overfits; limit its depth or prune it",
          "underfits",
          "becomes a linear model",
          "ignores all features"
        ],
        "a": 0,
        "why": "Pure leaves can memorise noise in the training data. Depth limits, a minimum leaf size or pruning help it generalise."
      }
    ],
    "tryit": {
      "task": "Write <code>gini(labels)</code> and <code>split_gini(groups)</code> (the size-weighted Gini of the child groups). The classic tennis data has 9 Yes and 5 No; splitting on Outlook gives Sunny 2 Yes / 3 No, Overcast 4 / 0, Rain 3 / 2. Compute the Gini before and after the split.",
      "hint": "Gini = 1 − Σ pᵢ². Weight each child by its share of the samples.",
      "solution": "from collections import Counter\n\ndef gini(labels):\n    n = len(labels)\n    return 1 - sum((c / n) ** 2 for c in Counter(labels).values())\n\ndef split_gini(groups):\n    n = sum(len(g) for g in groups)\n    return sum(len(g) / n * gini(g) for g in groups)\n\nplay = [\"Yes\"] * 9 + [\"No\"] * 5\nby_outlook = {\"Sunny\": [\"Yes\"] * 2 + [\"No\"] * 3,\n              \"Overcast\": [\"Yes\"] * 4,\n              \"Rain\": [\"Yes\"] * 3 + [\"No\"] * 2}\nprint(round(gini(play), 3))                           # 0.459\nprint(round(split_gini(list(by_outlook.values())), 3)) # 0.343",
      "lang": "python"
    }
  },
  "neural-network": {
    "quiz": [
      {
        "q": "What does each neuron compute?",
        "o": [
          "The largest of its inputs",
          "A random number",
          "A weighted sum of the previous layer plus a bias, then an activation",
          "The average of all weights"
        ],
        "a": 2,
        "why": "<code>z = W @ x + b</code>, then an activation such as ReLU."
      },
      {
        "q": "Neuron h2’s weighted sum is −0.09. What does ReLU output?",
        "o": [
          "−0.09",
          "0",
          "0.09",
          "1"
        ],
        "a": 1,
        "why": "ReLU = max(0, z), so any negative sum becomes 0."
      },
      {
        "q": "What does softmax guarantee about the outputs?",
        "o": [
          "They are probabilities that add up to 1",
          "They are whole numbers",
          "They can be any size",
          "They equal the weights"
        ],
        "a": 0,
        "why": "Softmax exponentiates and normalises the scores, so they are positive and sum to 1. Here “cat” gets 0.80."
      },
      {
        "q": "W1 has shape 4 × 3 and the input has 3 values. How many hidden neurons are there?",
        "o": [
          "3",
          "2",
          "12",
          "4"
        ],
        "a": 3,
        "why": "W1 @ x maps 3 inputs to 4 outputs: one row of W1 per hidden neuron."
      }
    ],
    "tryit": {
      "task": "Code a forward pass for a 2 → 3 → 2 network with the weights at the top of the solution, for the input x = [2, 1]. Print the hidden values, the probabilities and the predicted class. Which hidden neurons does ReLU switch off?",
      "hint": "W1 = [[0.5, −1], [1, 0.5], [−0.5, 0.5]], b1 = [0, 0.1, 0], W2 = [[1, 1, −1], [−1, 0.5, 1]], b2 = [0, 0].",
      "solution": "import numpy as np\n\ndef relu(z):\n    return np.maximum(0, z)\n\ndef softmax(z):\n    e = np.exp(z - z.max())\n    return e / e.sum()\n\nW1 = np.array([[0.5, -1.0], [1.0, 0.5], [-0.5, 0.5]])\nb1 = np.array([0.0, 0.1, 0.0])\nW2 = np.array([[1.0, 1.0, -1.0], [-1.0, 0.5, 1.0]])\nb2 = np.array([0.0, 0.0])\n\nx = np.array([2.0, 1.0])\nh = relu(W1 @ x + b1)\ny = softmax(W2 @ h + b2)\nprint(h, np.round(y, 3), y.argmax())",
      "lang": "python"
    }
  },
  "backpropagation": {
    "quiz": [
      {
        "q": "The network predicts y = 0.50 and the target is 1.0. What is the squared-error loss?",
        "o": [
          "0.5",
          "0.25",
          "−0.5",
          "1.0"
        ],
        "a": 1,
        "why": "(0.50 − 1.0)² = 0.25."
      },
      {
        "q": "What is <code>dy = 2·(y − t)</code> here?",
        "o": [
          "1.0",
          "0.5",
          "−1.0",
          "−0.5"
        ],
        "a": 2,
        "why": "2·(0.50 − 1.0) = −1.0. The negative sign says “increase y”."
      },
      {
        "q": "Why does the backward pass multiply by <code>(h &gt; 0)</code>?",
        "o": [
          "To normalise the gradient",
          "Because ReLU’s slope is 1 for positive inputs and 0 otherwise, so switched-off units pass no gradient",
          "To add random noise",
          "To drop half of the neurons"
        ],
        "a": 1,
        "why": "This is the chain rule through ReLU. A unit that output 0 did not affect y, so its weights get no gradient."
      },
      {
        "q": "In the lesson, a weight’s gradient equals…",
        "o": [
          "the weight itself",
          "the loss",
          "the error arriving at it × the value it carried forward",
          "the learning rate"
        ],
        "a": 2,
        "why": "For example <code>dW2 = dy * h</code>: the error times the input that flowed over that edge."
      }
    ],
    "tryit": {
      "task": "For x = [1, 0.5], target 1.0, W1 = [[0.4, 0.2], [−0.2, 0.6]] and W2 = [0.5, 0.5], compute the analytic gradient <code>dW1</code> as in the lesson. Then check one entry with a <b>numerical gradient</b>: nudge W1[0, 0] by a tiny eps and measure how the loss changes.",
      "hint": "Numerical gradient ≈ (loss(W1 + eps) − loss(W1)) / eps. It should match <code>dW1[0, 0]</code> to about 3 decimal places.",
      "solution": "import numpy as np\n\nx, t = np.array([1.0, 0.5]), 1.0\nW1 = np.array([[0.4, 0.2], [-0.2, 0.6]])\nW2 = np.array([0.5, 0.5])\n\ndef loss(W1, W2):\n    h = np.maximum(0, W1 @ x)\n    return (W2 @ h - t) ** 2\n\n# analytic gradients (as in the lesson)\nh = np.maximum(0, W1 @ x)\ny = W2 @ h\ndy = 2 * (y - t)\ndW2 = dy * h\ndz = dy * W2 * (h > 0)\ndW1 = np.outer(dz, x)\n\n# numeric check: nudge one weight by eps\neps = 1e-6\nW1p = W1.copy(); W1p[0, 0] += eps\nnum = (loss(W1p, W2) - loss(W1, W2)) / eps\nprint(round(y, 3), np.round(dW1, 3).tolist(), round(num, 3))",
      "lang": "python"
    }
  },
  "convolution": {
    "quiz": [
      {
        "q": "A 6 × 6 image, a 3 × 3 kernel, stride 1, no padding. What is the output size?",
        "o": [
          "6 × 6",
          "4 × 4",
          "3 × 3",
          "2 × 2"
        ],
        "a": 1,
        "why": "n − k + 1 = 6 − 3 + 1 = 4 in each direction."
      },
      {
        "q": "At position (0, 0) every pixel under the kernel is 10. What is the output?",
        "o": [
          "0",
          "30",
          "10",
          "−30"
        ],
        "a": 0,
        "why": "Each row gives 10·1 + 10·0 + 10·(−1) = 0, so the sum is 0. A flat area has no edge."
      },
      {
        "q": "Why is the output 30 where the edge is?",
        "o": [
          "The kernel adds up all nine pixels",
          "The +1 column sees bright pixels (10) and the −1 column sees dark ones (0): 3 rows × 10 = 30",
          "The stride is 3",
          "The image is padded with 10s"
        ],
        "a": 1,
        "why": "The left and right columns no longer cancel, so the difference across the edge shows up."
      },
      {
        "q": "Which kernel would detect <b>horizontal</b> edges?",
        "o": [
          "The same kernel turned 90°: rows [1, 1, 1], [0, 0, 0], [−1, −1, −1]",
          "A kernel of all ones",
          "A kernel of all zeros",
          "The same kernel with a larger stride"
        ],
        "a": 0,
        "why": "Rotating the kernel compares the rows above and below instead of the columns left and right."
      }
    ],
    "tryit": {
      "task": "Extend the lesson’s loop into <code>conv2d(img, k, stride, pad)</code>. Check the output shapes for stride 1, stride 2 and padding 1, and print the stride-2 result.",
      "hint": "Pad with <code>np.pad(img, pad)</code>. Output size = (n + 2p − k) // s + 1, and the patch for output (i, j) starts at (i·s, j·s).",
      "solution": "import numpy as np\n\ndef conv2d(img, k, stride=1, pad=0):\n    img = np.pad(img, pad)\n    n, f = img.shape[0], k.shape[0]\n    m = (n - f) // stride + 1          # (n + 2p - f) / s + 1\n    out = np.zeros((m, m))\n    for i in range(m):\n        for j in range(m):\n            r, c = i * stride, j * stride\n            out[i, j] = np.sum(img[r:r+f, c:c+f] * k)\n    return out\n\nimg = np.array([[10, 10, 10, 0, 0, 0]] * 6)\nk = np.array([[1, 0, -1]] * 3)\nprint(conv2d(img, k).shape, conv2d(img, k, stride=2).shape,\n      conv2d(img, k, pad=1).shape)     # (4, 4) (2, 2) (6, 6)\nprint(conv2d(img, k, stride=2))",
      "lang": "python"
    }
  },
  "cnn-pipeline": {
    "quiz": [
      {
        "q": "<code>Conv2D(8, 3)</code> on a 28 × 28 × 1 image gives…",
        "o": [
          "28 × 28 × 8",
          "26 × 26 × 8",
          "26 × 26 × 1",
          "13 × 13 × 8"
        ],
        "a": 1,
        "why": "Without padding, 28 − 3 + 1 = 26, and there is one feature map per filter: 8."
      },
      {
        "q": "<code>MaxPooling2D(2)</code> on 26 × 26 × 8 gives…",
        "o": [
          "13 × 13 × 8",
          "24 × 24 × 8",
          "26 × 26 × 4",
          "13 × 13 × 4"
        ],
        "a": 0,
        "why": "Pooling halves width and height and keeps the number of channels."
      },
      {
        "q": "How many numbers come out of <code>Flatten()</code>?",
        "o": [
          "676",
          "208",
          "1352",
          "10"
        ],
        "a": 2,
        "why": "13 × 13 × 8 = 1352."
      },
      {
        "q": "How many trainable parameters does <code>Dense(10)</code> have here?",
        "o": [
          "13,520",
          "13,530",
          "1,362",
          "10"
        ],
        "a": 1,
        "why": "1352 inputs × 10 outputs = 13,520 weights, plus 10 biases = 13,530."
      }
    ],
    "tryit": {
      "task": "Without TensorFlow, write small functions that track the shape and parameter count through a CNN: Conv2D(8, 3) → MaxPool(2) → Conv2D(16, 3) → MaxPool(2) → Flatten → Dense(10), for a 28 × 28 × 1 input. Print the final shape, the flatten size and the total parameters.",
      "hint": "A conv layer has filters × (k × k × channels_in) weights plus one bias per filter. Pooling has no parameters.",
      "solution": "def conv(shape, filters, k):\n    h, w, c = shape\n    params = filters * (k * k * c) + filters\n    return (h - k + 1, w - k + 1, filters), params\n\ndef pool(shape, p=2):\n    h, w, c = shape\n    return (h // p, w // p, c), 0\n\ndef dense(n_in, n_out):\n    return n_out * n_in + n_out\n\ns, p1 = conv((28, 28, 1), 8, 3)    # (26, 26, 8), 80\ns, _ = pool(s)                     # (13, 13, 8)\ns, p2 = conv(s, 16, 3)             # (11, 11, 16), 1168\ns, _ = pool(s)                     # (5, 5, 16)\nflat = s[0] * s[1] * s[2]          # 400\np3 = dense(flat, 10)               # 4010\nprint(s, flat, p1 + p2 + p3)       # 5258",
      "lang": "python"
    }
  },
  "word-embeddings": {
    "quiz": [
      {
        "q": "What does <b>cosine similarity</b> compare?",
        "o": [
          "The lengths of two vectors",
          "The direction of two vectors (the angle between them)",
          "How often two words appear",
          "The alphabetical order of two words"
        ],
        "a": 1,
        "why": "cos = a·b / (|a|·|b|). Vectors pointing the same way score close to 1, whatever their length."
      },
      {
        "q": "Which word is nearest to king − man + woman in the lesson?",
        "o": [
          "man",
          "king",
          "queen",
          "woman"
        ],
        "a": 2,
        "why": "The offset king − man means “royal”; adding it to woman lands at [6.2, 7.6], closest to queen (0.997)."
      },
      {
        "q": "Why does the code skip king, man and woman when searching?",
        "o": [
          "The result vector is usually closest to one of the input words, which would be a useless answer",
          "They are not in the vocabulary",
          "To save time",
          "Cosine is undefined for them"
        ],
        "a": 0,
        "why": "Without the skip, the analogy often returns “king” itself. Excluding the inputs is standard practice."
      },
      {
        "q": "How does word2vec place words in the space?",
        "o": [
          "By alphabetical order",
          "By hand, word by word",
          "By word length",
          "By training to predict words from their neighbouring words, so words used in similar contexts end up close"
        ],
        "a": 3,
        "why": "Words that appear in similar contexts get similar vectors, which is why “cat” and “dog” end up near each other."
      }
    ],
    "tryit": {
      "task": "Using the lesson’s toy vectors, write <code>nearest(v, skip, n)</code> and <code>analogy(a, b, c)</code> (“a is to b as c is to ?”). Print the three nearest words to “pear” and solve man : king :: woman : ?.",
      "hint": "Sort the words by cosine similarity, highest first. The analogy vector is <code>E[b] − E[a] + E[c]</code>.",
      "solution": "import numpy as np\n\nE = {\"cat\": [1.5, 7.5], \"dog\": [2.2, 8.0], \"horse\": [1.0, 6.4],\n     \"apple\": [8.0, 1.6], \"pear\": [7.4, 2.8], \"banana\": [8.8, 2.4],\n     \"king\": [7.0, 6.0], \"queen\": [5.6, 8.0],\n     \"man\": [5.0, 3.0], \"woman\": [4.2, 4.6]}\nE = {w: np.array(v) for w, v in E.items()}\n\ndef cos(a, b):\n    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\n\ndef nearest(v, skip=(), n=3):\n    ws = [w for w in E if w not in skip]\n    return sorted(ws, key=lambda w: -cos(v, E[w]))[:n]\n\ndef analogy(a, b, c):           # a is to b as c is to ?\n    return nearest(E[b] - E[a] + E[c], skip={a, b, c}, n=1)[0]\n\nprint(nearest(E[\"pear\"], skip={\"pear\"}))   # ['apple', 'banana', 'man']\nprint(analogy(\"man\", \"king\", \"woman\"))     # queen",
      "lang": "python"
    }
  },
  "rnn": {
    "quiz": [
      {
        "q": "What carries information from one step to the next in an RNN?",
        "o": [
          "The hidden state h",
          "The output y",
          "The vocabulary",
          "The learning rate"
        ],
        "a": 0,
        "why": "<code>h = tanh(Wx @ x + Wh @ h + b)</code> uses the previous h, so it acts as memory."
      },
      {
        "q": "Steps 3 and 4 both read “l”, but predict “l” and then “o”. Why?",
        "o": [
          "The weights change between steps",
          "The hidden state is different: it has seen “hel” versus “hell”",
          "The softmax is random",
          "The second “l” has a different one-hot vector"
        ],
        "a": 1,
        "why": "Same input, different memory, different output. That is the point of a recurrent network."
      },
      {
        "q": "Do the four copies of the cell in the unrolled picture have their own weights?",
        "o": [
          "Yes, one set per step",
          "Only Wh is shared",
          "No, they all share the same Wx, Wh and b",
          "Only during training"
        ],
        "a": 2,
        "why": "It is one cell reused at every step, so the model works for sequences of any length."
      },
      {
        "q": "Why do plain RNNs forget long-range context?",
        "o": [
          "The vocabulary is too small",
          "tanh outputs only positive values",
          "The hidden state is reset at each step",
          "The gradient is multiplied by Wh and tanh′ at every step back, so it shrinks fast (vanishing gradient)"
        ],
        "a": 3,
        "why": "In the lesson it falls from 1.00 to 0.04 in a few steps, so early inputs barely learn."
      }
    ],
    "tryit": {
      "task": "Simulate the vanishing gradient. If each step back multiplies the gradient by 0.35, how many steps until it falls below 0.01? Then compare the factors 0.35, 0.9 and 1.1 after 20 steps.",
      "hint": "Loop while the gradient is ≥ 0.01, multiplying by the factor and counting steps. A factor above 1 explodes instead.",
      "solution": "grad, factor, steps = 1.0, 0.35, 0\nwhile grad >= 0.01:\n    grad *= factor\n    steps += 1\nprint(steps, round(grad, 4))     # 5 0.0053\n\nfor f in (0.35, 0.9, 1.1):\n    print(f, f\"{f ** 20:.2g}\")   # vanishes, fades, explodes",
      "lang": "python"
    }
  },
  "lstm": {
    "quiz": [
      {
        "q": "The forget gate is 0.90 and the old cell state is 0.80. How much memory is kept?",
        "o": [
          "0.80",
          "0.72",
          "0.90",
          "0.10"
        ],
        "a": 1,
        "why": "f × c = 0.90 × 0.80 = 0.72."
      },
      {
        "q": "With input gate 0.27 and candidate 0.46, what is the new cell state?",
        "o": [
          "0.72",
          "0.12",
          "0.84",
          "1.18"
        ],
        "a": 2,
        "why": "c = f·c + i·g = 0.72 + 0.27 × 0.46 ≈ 0.72 + 0.12 = 0.84."
      },
      {
        "q": "Which gate decides how much of the memory to reveal as h?",
        "o": [
          "The forget gate",
          "The input gate",
          "The candidate",
          "The output gate"
        ],
        "a": 3,
        "why": "<code>h = o * tanh(c)</code>: the output gate scales what is read from the belt."
      },
      {
        "q": "Why does an LSTM keep information over long distances better than a plain RNN?",
        "o": [
          "The cell state is only scaled and added to, so memory and gradients pass through many steps",
          "It has more layers",
          "It uses ReLU",
          "It reads the sentence backwards"
        ],
        "a": 0,
        "why": "With a forget gate near 1, the belt keeps its value almost unchanged, and so does the gradient along it."
      }
    ],
    "tryit": {
      "task": "Write a scalar <code>lstm_step(c, zf, zi, zg, zo)</code> and reproduce the lesson’s numbers with c = 0.80 and pre-activations zf = 2.2, zi = −1.0, zg = 0.5, zo = 1.0. Then show how much of c = 0.95 survives 10 steps with the forget gate at 0.98.",
      "hint": "f, i and o use the sigmoid; g uses tanh. c = f·c + i·g and h = o·tanh(c).",
      "solution": "import math\n\ndef sigmoid(z):\n    return 1 / (1 + math.exp(-z))\n\ndef lstm_step(c, zf, zi, zg, zo):\n    f, i, o = sigmoid(zf), sigmoid(zi), sigmoid(zo)\n    g = math.tanh(zg)\n    c = f * c + i * g\n    h = o * math.tanh(c)\n    return round(f, 2), round(c, 2), round(h, 2)\n\nprint(lstm_step(0.80, 2.2, -1.0, 0.5, 1.0))\nc = 0.95\nfor _ in range(10):               # forget gate 0.98, nothing new\n    c = 0.98 * c\nprint(round(c, 3))                # 0.776",
      "lang": "python"
    }
  },
  "attention": {
    "quiz": [
      {
        "q": "In attention, what is the <b>query</b> of a word?",
        "o": [
          "What the word offers to others",
          "The content that gets mixed in",
          "What the word is looking for, compared with every key",
          "Its position number"
        ],
        "a": 2,
        "why": "Query = “what I look for”, key = “what I offer”, value = “what I pass on”."
      },
      {
        "q": "Why are the scores divided by √d?",
        "o": [
          "To make them whole numbers",
          "So dot products do not grow with the vector size and push softmax into extreme 0/1 weights",
          "To remove negative scores",
          "To sort the words"
        ],
        "a": 1,
        "why": "Large scores make softmax almost one-hot with tiny gradients. Scaling keeps training stable."
      },
      {
        "q": "After softmax, the weights for “it”…",
        "o": [
          "add up to 1; “cat” gets the largest share (0.51)",
          "are all equal",
          "can be negative",
          "add up to the number of words"
        ],
        "a": 0,
        "why": "Softmax turns the scores into a distribution, so the new vector is a weighted average."
      },
      {
        "q": "What is the new vector for “it”?",
        "o": [
          "The query of “it”",
          "The key of “cat”",
          "The largest score",
          "The weighted sum of all value vectors, <code>w @ V</code>"
        ],
        "a": 3,
        "why": "Each word contributes its value, scaled by its attention weight."
      }
    ],
    "tryit": {
      "task": "Write <code>attention(Q, K, V)</code> that handles many queries at once (one softmax per row). Run it on the small matrices in the hint and print the weights and the outputs.",
      "hint": "Q = [[1, 0], [0, 2]], K = [[1, 0], [0, 1], [1, 1]], V = [[10, 0], [0, 10], [5, 5]]. Use <code>axis=-1</code> in softmax so each row sums to 1.",
      "solution": "import numpy as np\n\ndef softmax(z):\n    e = np.exp(z - z.max(axis=-1, keepdims=True))\n    return e / e.sum(axis=-1, keepdims=True)\n\ndef attention(Q, K, V):\n    d = Q.shape[-1]\n    w = softmax(Q @ K.T / np.sqrt(d))   # one row per query\n    return w @ V, w\n\nQ = np.array([[1.0, 0.0], [0.0, 2.0]])\nK = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])\nV = np.array([[10.0, 0.0], [0.0, 10.0], [5.0, 5.0]])\nout, w = attention(Q, K, V)\nprint(np.round(w, 2))       # each row sums to 1\nprint(np.round(out, 2))",
      "lang": "python"
    }
  },
  "gan": {
    "quiz": [
      {
        "q": "What does the generator G take as input?",
        "o": [
          "A real digit",
          "Random noise z (16 numbers here)",
          "The discriminator’s weights",
          "A class label"
        ],
        "a": 1,
        "why": "<code>z = torch.randn(n, 16)</code>: G learns to turn noise into images."
      },
      {
        "q": "Why does the code use <code>D(fake.detach())</code> for the discriminator’s loss?",
        "o": [
          "Only to save memory",
          "To make the fakes look better",
          "So the discriminator’s loss does not push gradients into G",
          "Because D cannot read tensors"
        ],
        "a": 2,
        "why": "Detaching cuts the graph, so training D updates only D’s weights."
      },
      {
        "q": "What does the generator’s loss <code>bce(D(fake), ones)</code> mean?",
        "o": [
          "G wants D to label its fakes as real",
          "G wants D to be right",
          "G copies the real images",
          "G wants the noise to be 1"
        ],
        "a": 0,
        "why": "G is rewarded when D says “real” (1) for its fakes."
      },
      {
        "q": "At the end of training D answers about 0.5 for both real and fake. What does this mean?",
        "o": [
          "Training failed",
          "D is perfect",
          "G has collapsed to one image",
          "D can no longer tell them apart; it is guessing"
        ],
        "a": 3,
        "why": "An accuracy near 0.5 is a coin flip: the fakes look like real data to D."
      }
    ],
    "tryit": {
      "task": "Write <code>bce(p, target)</code> and reproduce the lesson’s first losses: D says 0.92 for a real digit and 0.08 for a fake. Then compute both losses at the balance point where D says 0.5 for both.",
      "hint": "bce(p, 1) = −log p and bce(p, 0) = −log(1 − p). loss_d = bce(real, 1) + bce(fake, 0); loss_g = bce(fake, 1).",
      "solution": "import math\n\ndef bce(p, target):\n    return -(target * math.log(p) + (1 - target) * math.log(1 - p))\n\nfor d_real, d_fake in ((0.92, 0.08), (0.5, 0.5)):\n    loss_d = bce(d_real, 1) + bce(d_fake, 0)\n    loss_g = bce(d_fake, 1)\n    print(round(loss_d, 2), round(loss_g, 2))\n# (0.17, 2.53) at the start; (1.39, 0.69) at the 50/50 balance",
      "lang": "python"
    }
  },
  "a-star": {
    "quiz": [
      {
        "q": "In A*, what is f = g + h?",
        "o": [
          "Steps taken so far plus an estimate of the steps left",
          "The number of walls",
          "The width of the grid",
          "Two estimates of the distance left"
        ],
        "a": 0,
        "why": "g is exact (the cost so far); h is the heuristic guess of the cost to the goal."
      },
      {
        "q": "Why must h never <b>overestimate</b> the distance left?",
        "o": [
          "To make the code shorter",
          "Otherwise A* can miss the real shortest path",
          "So f is always even",
          "To avoid using a heap"
        ],
        "a": 1,
        "why": "An admissible h guarantees that the first time the goal is popped, its path is optimal."
      },
      {
        "q": "What does A* become with h = 0?",
        "o": [
          "Depth-first search",
          "Greedy best-first search",
          "Dijkstra’s algorithm",
          "Random search"
        ],
        "a": 2,
        "why": "With no guess, it expands cells purely by cost so far, which is Dijkstra. It still finds the shortest path, but looks at more cells."
      },
      {
        "q": "Using Manhattan distance, what is h from (0, 0) to (3, 3)?",
        "o": [
          "3",
          "4.24",
          "9",
          "6"
        ],
        "a": 3,
        "why": "|3 − 0| + |3 − 0| = 6. Manhattan distance suits grids that only allow up, down, left and right moves."
      }
    ],
    "tryit": {
      "task": "Implement A* on the small text grid at the top of the solution (S = start, G = goal, # = wall). Return the path length and how many cells were expanded. Run it again with h = 0 (Dijkstra) and compare.",
      "hint": "Push <code>(g + h, cell)</code> on a heap, skip cells already closed, and stop when G is popped.",
      "solution": "from heapq import heappush, heappop\n\nGRID = [\"..........\",\n        \"S...#.....\",\n        \"....#....G\",\n        \"....#.....\",\n        \"..........\"]\n\ndef find(ch):\n    for r, row in enumerate(GRID):\n        if ch in row:\n            return (r, row.index(ch))\n\ndef neighbors(p):\n    r, c = p\n    for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):\n        inside = 0 <= nr < len(GRID) and 0 <= nc < len(GRID[0])\n        if inside and GRID[nr][nc] != \"#\":\n            yield (nr, nc)\n\ndef a_star(S, G, use_h=True):\n    h = lambda p: abs(p[0]-G[0]) + abs(p[1]-G[1]) if use_h else 0\n    pq, g, came, closed = [(h(S), S)], {S: 0}, {}, set()\n    while pq:\n        _, cur = heappop(pq)\n        if cur == G:\n            return g[G], len(closed)   # steps, cells expanded\n        if cur in closed:\n            continue\n        closed.add(cur)\n        for nb in neighbors(cur):\n            if g[cur] + 1 < g.get(nb, 99):\n                g[nb], came[nb] = g[cur] + 1, cur\n                heappush(pq, (g[nb] + h(nb), nb))\n\nS, G = find(\"S\"), find(\"G\")\nprint(a_star(S, G))               # (12, 27)\nprint(a_star(S, G, use_h=False))  # (12, 43): Dijkstra",
      "lang": "python"
    }
  },
  "q-learning": {
    "quiz": [
      {
        "q": "Q[(1,2), →] is 0, the reward is −10, the next state is terminal and α = 0.5. What is the new value?",
        "o": [
          "−10",
          "−5",
          "0",
          "5"
        ],
        "a": 1,
        "why": "Q += α·(r + γ·best − Q) = 0 + 0.5·(−10 + 0 − 0) = −5."
      },
      {
        "q": "With eps = 0.2, how does the agent pick actions?",
        "o": [
          "Always the best known action",
          "20% of the time a random action (explore), otherwise the best known one (exploit)",
          "Always at random",
          "The best action only 20% of the time"
        ],
        "a": 1,
        "why": "ε-greedy balances trying new things with using what the table already knows."
      },
      {
        "q": "Q[(0,2), →] = 5. Next episode, the step before it gives Q[(0,1), →] = 0 + 0.5·(0 + 0.9·5 − 0). What is it?",
        "o": [
          "4.5",
          "5",
          "2.25",
          "0.45"
        ],
        "a": 2,
        "why": "0.5 × 0.9 × 5 = 2.25. The reward leaks back one step per visit."
      },
      {
        "q": "What does γ = 0.9 mean for the converged values?",
        "o": [
          "Each step farther from the goal is worth 0.9 times as much",
          "The agent explores 90% of the time",
          "Learning is 90% done",
          "Rewards are 90% random"
        ],
        "a": 0,
        "why": "Future rewards are discounted. After training, the values fall by ×0.9 per step away from the goal."
      }
    ],
    "tryit": {
      "task": "Code Q-learning for a five-cell corridor: start at cell 0, +10 for reaching cell 4, actions left and right. After 300 episodes, print Q for “right” in cells 0–3 and the greedy policy. Do the values follow 10 × 0.9<sup>k</sup>?",
      "hint": "Use the lesson’s update. At the goal there is no next value, so use 0 for <code>best</code>. Seed <code>random</code> so the run is repeatable.",
      "solution": "import random\nfrom collections import defaultdict\n\nrandom.seed(0)\nN, GOAL = 5, 4                       # cells 0..4, reward +10 at cell 4\nACTS = (-1, +1)                      # left, right\nQ = defaultdict(float)\nalpha, gamma, eps = 0.5, 0.9, 0.2\n\ndef greedy(s):\n    return max(ACTS, key=lambda a: Q[s, a])\n\nfor episode in range(300):\n    s = 0\n    while s != GOAL:\n        a = random.choice(ACTS) if random.random() < eps else greedy(s)\n        s2 = min(max(s + a, 0), N - 1)\n        r = 10 if s2 == GOAL else 0\n        best = 0 if s2 == GOAL else max(Q[s2, b] for b in ACTS)\n        Q[s, a] += alpha * (r + gamma * best - Q[s, a])\n        s = s2\n\nprint([round(Q[s, +1], 2) for s in range(GOAL)])  # [7.29, 8.1, 9.0, 10.0]\nprint([greedy(s) for s in range(GOAL)])           # [1, 1, 1, 1]",
      "lang": "python"
    }
  }
});
