/* AI & Machine Learning track — quiz + Try-it for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "logistic-regression": {
    "quiz": [
      {
        "q": "In the lesson, what does the <b>sigmoid</b> do?",
        "o": [
          "Turns any score z into a number between 0 and 1",
          "Sorts the students by hours studied",
          "Chooses the learning rate",
          "Removes the students who overlap"
        ],
        "a": 0,
        "why": "<code>σ(z) = 1 / (1 + e<sup>−z</sup>)</code> maps any score into (0, 1), so the straight-line score can be read as a probability."
      },
      {
        "q": "With w = 0 and b = 0, what probability does the model give every student, and what is the log loss?",
        "o": [
          "0 for everyone, loss 0",
          "0.5 for everyone, loss 0.69",
          "1 for everyone, loss 0.25",
          "0.5 for everyone, loss 0"
        ],
        "a": 1,
        "why": "σ(0) = 0.5 for every student, and each one costs −log 0.5 ≈ 0.69, so the mean log loss is 0.69."
      },
      {
        "q": "The trained model has w = 2.48 and b = −6.80. Where is the decision boundary?",
        "o": [
          "At 2.48 hours",
          "At 6.80 hours",
          "At 0.5 hours",
          "At about 2.74 hours"
        ],
        "a": 3,
        "why": "p = 0.5 exactly when w·x + b = 0, so x = −b / w = 6.80 / 2.48 ≈ 2.74 hours."
      },
      {
        "q": "Why does the final log loss stop at about 0.25 instead of reaching 0?",
        "o": [
          "The learning rate is too small to finish",
          "A student with 2.5 hours passed and one with 3 hours failed, so no single S-curve fits every label",
          "The sigmoid cannot output values above 0.5",
          "Log loss can never go below 0.25"
        ],
        "a": 1,
        "why": "The classes overlap. Any boundary gets at least one of those two students wrong, so some loss always remains."
      }
    ],
    "tryit": {
      "task": "Use the trained model (w = 2.48, b = −6.80). Write <code>predict_proba(x)</code> and <code>predict(x, threshold)</code>, then print the accuracy on the ten students at threshold 0.5 and at 0.3. Which student changes, and why might a school prefer the lower threshold?",
      "hint": "A threshold of 0.3 moves the boundary left, to where σ(w·x + b) = 0.3. Compare <code>predict(hours, t) == passed</code> and take the mean.",
      "solution": "import numpy as np\n\nhours = np.array([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])\npassed = np.array([0, 0, 0, 0, 1, 0, 1, 1, 1, 1])\nw, b = 2.48, -6.80\n\ndef predict_proba(x):\n    return 1 / (1 + np.exp(-(w * x + b)))\n\ndef predict(x, threshold=0.5):\n    return (predict_proba(x) >= threshold).astype(int)\n\nfor t in (0.5, 0.3):\n    acc = (predict(hours, t) == passed).mean()\n    print(t, acc)          # 0.5 0.8   then   0.3 0.9",
      "lang": "python"
    }
  },
  "naive-bayes": {
    "quiz": [
      {
        "q": "Why is the method called <b>naive</b> Bayes?",
        "o": [
          "It ignores the class priors",
          "It assumes the words are independent of each other once the class is known",
          "It only works on short emails",
          "It needs no training data"
        ],
        "a": 1,
        "why": "Treating words as independent lets us multiply one likelihood per word. Real words are not independent, but the ranking usually still works."
      },
      {
        "q": "Ham has 20 word counts in total and the vocabulary has 6 words. “win” never appeared in ham. With Laplace smoothing, what is P(win | ham)?",
        "o": [
          "0",
          "1 / 20 = 0.050",
          "1 / 26 ≈ 0.038",
          "6 / 26 ≈ 0.231"
        ],
        "a": 2,
        "why": "(count + 1) / (total + vocabulary size) = (0 + 1) / (20 + 6) = 1 / 26 ≈ 0.038."
      },
      {
        "q": "The spam score is 0.00191 and the ham score is 0.00055. What is P(spam | email)?",
        "o": [
          "0.00191",
          "About 0.78",
          "About 0.22",
          "Exactly 0.50"
        ],
        "a": 1,
        "why": "Normalise: 0.00191 / (0.00191 + 0.00055) ≈ 0.78. The raw scores only matter relative to each other."
      },
      {
        "q": "Why does the code add <b>logarithms</b> instead of multiplying the probabilities?",
        "o": [
          "Logs make the classifier more accurate",
          "Logs remove the need for smoothing",
          "Multiplying hundreds of small numbers underflows to 0; adding logs keeps the same ranking safely",
          "Python cannot multiply floating-point numbers"
        ],
        "a": 2,
        "why": "log(a × b) = log a + log b, and log is increasing, so the larger log score is still the larger probability, without underflow."
      }
    ],
    "tryit": {
      "task": "Write <code>train(emails)</code> that counts words per class and documents per class, and <code>classify(text, ...)</code> that returns the best class using log scores and Laplace smoothing. Train on the five emails at the top of the solution and classify <code>\"free meeting\"</code>. Also print P(spam).",
      "hint": "Use <code>defaultdict(Counter)</code> for the word counts. The vocabulary is every word seen in any class. Score = log prior + Σ log((count + 1) / (total + |V|)).",
      "solution": "from collections import Counter, defaultdict\nimport math\n\nemails = [(\"win free money\", \"spam\"), (\"free money now\", \"spam\"),\n          (\"meeting report today\", \"ham\"), (\"lunch meeting\", \"ham\"),\n          (\"report due\", \"ham\")]\n\ndef train(emails):\n    counts, docs = defaultdict(Counter), Counter()\n    for text, label in emails:\n        docs[label] += 1\n        counts[label].update(text.split())\n    vocab = {w for c in counts.values() for w in c}\n    return counts, docs, vocab\n\ndef classify(text, counts, docs, vocab):\n    n = sum(docs.values())\n    scores = {}\n    for c in counts:\n        total = sum(counts[c].values())\n        s = math.log(docs[c] / n)\n        for w in text.split():\n            s += math.log((counts[c][w] + 1) / (total + len(vocab)))\n        scores[c] = s\n    return max(scores, key=scores.get), scores\n\ncounts, docs, vocab = train(emails)\nlabel, scores = classify(\"free meeting\", counts, docs, vocab)\np_spam = 1 / (1 + math.exp(scores[\"ham\"] - scores[\"spam\"]))\nprint(label, round(p_spam, 2))     # ham 0.43",
      "lang": "python"
    }
  },
  "svm": {
    "quiz": [
      {
        "q": "What are <b>support vectors</b>?",
        "o": [
          "All of the training points",
          "The points on the edges of the margin, which alone fix the boundary",
          "Only the misclassified points",
          "The weight vector w"
        ],
        "a": 1,
        "why": "Move or delete any other point and the boundary stays the same. Only the points that touch the margin hold it in place."
      },
      {
        "q": "The trained SVM has w = [1, 1]. How wide is the margin (the whole street)?",
        "o": [
          "1",
          "2",
          "2 / √2 ≈ 1.41",
          "0.5"
        ],
        "a": 2,
        "why": "Width = 2 / |w| = 2 / √(1² + 1²) ≈ 1.41, so each side of the line is about 0.71 from the nearest point."
      },
      {
        "q": "With f(x) = x₁ + x₂ − 6, how is the point (1, 4) classified?",
        "o": [
          "+1, because f = 5",
          "−1, because f = −1",
          "On the boundary, because f = 0",
          "+1, because f = 1"
        ],
        "a": 1,
        "why": "f = 1 + 4 − 6 = −1 &lt; 0, so the class is −1. It sits exactly on the blue edge of the street, so its hinge loss is 0."
      },
      {
        "q": "In a soft-margin SVM, what does a very <b>large C</b> do?",
        "o": [
          "Penalises violations heavily: a narrower margin that tries to fit every point, with a risk of overfitting",
          "Ignores all outliers",
          "Always makes the margin wider",
          "Switches the model to an RBF kernel"
        ],
        "a": 0,
        "why": "The objective is ½|w|² + C·Σ hinge. A large C makes each violation expensive, so the model accepts a narrow margin to avoid them."
      }
    ],
    "tryit": {
      "task": "Add the blue outlier (4.5, 4) to the data. Compute the total hinge loss for the lesson’s line (w = [1, 1], b = −6) and for the same line with a wider margin (w = [0.5, 0.5], b = −3). Then compare the soft-margin objective <code>½|w|² + C·Σ hinge</code> for C = 0.1 and C = 10. Which line wins each time?",
      "hint": "Hinge for every point at once: <code>np.maximum(0, 1 - y * (X @ w + b))</code>. Halving w and b keeps the same line but doubles the street width.",
      "solution": "import numpy as np\n\nX = np.array([[2, 3], [3, 2], [1, 2], [2, 1], [0.8, 3.4], [3.4, 0.6],\n              [4, 3], [3, 4], [5, 4], [4, 5], [6, 3], [3, 6], [5.5, 5.5],\n              [4.5, 4]])                     # last row: blue outlier\ny = np.array([-1] * 6 + [1] * 7 + [-1])\n\ndef hinge_total(w, b):\n    return np.maximum(0, 1 - y * (X @ w + b)).sum()\n\ndef objective(w, b, C):\n    return 0.5 * w @ w + C * hinge_total(w, b)\n\nnarrow = (np.array([1.0, 1.0]), -6.0)        # margin 1.41\nwide = (np.array([0.5, 0.5]), -3.0)          # same line, margin 2.83\nprint(hinge_total(*narrow), hinge_total(*wide))   # 3.5 4.35\nfor C in (0.1, 10):\n    print(C, objective(*narrow, C), objective(*wide, C))\n# C=0.1: wide wins (0.685 < 1.35); C=10: narrow wins (36 < 43.75)",
      "lang": "python"
    }
  },
  "pca": {
    "quiz": [
      {
        "q": "Why do we <b>centre</b> the data before PCA?",
        "o": [
          "So the covariance and the directions describe the spread around the mean, not the distance from the origin",
          "To make all values positive",
          "To sort the points",
          "Because eigenvectors need whole numbers"
        ],
        "a": 0,
        "why": "Covariance is measured around the mean. Without centring, the first direction would partly point from the origin to the cloud."
      },
      {
        "q": "The eigenvalues are 4.93 and 0.10. What share of the variance does PC1 keep?",
        "o": [
          "About 49%",
          "About 98%",
          "4.93%",
          "About 2%"
        ],
        "a": 1,
        "why": "4.93 / (4.93 + 0.10) ≈ 0.98. Keeping only PC1 loses about 2% of the variance."
      },
      {
        "q": "After projecting onto PC1, what is stored for each sample?",
        "o": [
          "Its two original features",
          "One number z, its position along PC1",
          "All eight z values",
          "Nothing; the sample is removed"
        ],
        "a": 1,
        "why": "Each 2-D point becomes one coordinate z = (x − mean) · pc1. Eight points go from 8 × 2 to 8 × 1 numbers."
      },
      {
        "q": "Feature A is a weight in grams (0–5000) and feature B the same weight in kilograms (0–5). Without scaling, PC1 will…",
        "o": [
          "point mostly along B",
          "be exactly diagonal",
          "point mostly along A, only because its numbers are bigger",
          "be undefined"
        ],
        "a": 2,
        "why": "PCA follows variance, and variance depends on units. Standardise features first so each one has a fair chance."
      }
    ],
    "tryit": {
      "task": "Write <code>pca(X, k)</code> that centres X, takes the eigenvectors of the covariance matrix, keeps the top k, and returns the projected data, the explained-variance ratio and the mean reconstruction error. Run it on the lesson’s eight points with k = 1, then get the same direction from <code>np.linalg.svd</code>.",
      "hint": "<code>np.linalg.eigh</code> returns eigenvalues in ascending order, so reverse them. Rebuild with <code>mean + Z @ W.T</code>. The sign of a component can flip; that is fine.",
      "solution": "import numpy as np\n\nX = np.array([[1.0, 1.4], [1.8, 1.6], [2.4, 2.9], [3.0, 2.6],\n              [3.6, 4.1], [4.4, 3.7], [5.0, 5.2], [5.8, 5.5]])\n\ndef pca(X, k):\n    mean = X.mean(axis=0)\n    Xc = X - mean\n    vals, vecs = np.linalg.eigh(Xc.T @ Xc / (len(X) - 1))\n    order = vals.argsort()[::-1]\n    vals, vecs = vals[order], vecs[:, order]\n    W = vecs[:, :k]\n    Z = Xc @ W\n    X_back = mean + Z @ W.T\n    ratio = vals[:k].sum() / vals.sum()\n    err = ((X - X_back) ** 2).sum(axis=1).mean()\n    return Z, ratio, err\n\nZ, ratio, err = pca(X, 1)\nprint(round(ratio, 3), round(err, 3))      # 0.98 0.087\n\n# the same direction from SVD of the centred data\nU, s, Vt = np.linalg.svd(X - X.mean(axis=0))\nprint(np.round(Vt[0], 2))                  # ±[0.73 0.68]\nprint(np.round(s ** 2 / (len(X) - 1), 2))  # [4.93 0.1]",
      "lang": "python"
    }
  }
});
